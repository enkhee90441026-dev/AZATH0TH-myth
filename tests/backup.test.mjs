// Нөөцлөгчийг хуурамч серверийн эсрэг бодитоор ажиллуулж шалгана.
import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const SCRIPT = process.env.BACKUP_SCRIPT || fileURLToPath(new URL("../tools/backup/backup.mjs", import.meta.url));

function server(cfg) {
  const s = http.createServer((q, a) => {
    const u = new URL(q.url, "http://x"), J = (c, o, h = {}) => { a.writeHead(c, { "content-type": "application/json", ...h }); a.end(JSON.stringify(o)); };
    let m;
    if ((m = u.pathname.match(/^\/rest\/v1\/(\w+)/))) {
      const code = cfg.fail?.[m[1]]; if (code) return J(code, { message: "permission denied for table " + m[1] });
      const all = cfg.tables?.[m[1]] || [], off = +(u.searchParams.get("offset") || 0), lim = Math.min(cfg.maxRows || 1000, +(u.searchParams.get("limit") || 1000)), p = all.slice(off, off + lim);
      return J(200, p, { "content-range": `${p.length ? off + "-" + (off + p.length - 1) : "*"}/${/count=exact/.test(q.headers.prefer || "") ? all.length : "*"}` });
    }
    if ((m = u.pathname.match(/^\/storage\/v1\/object\/list\/(\w+)/))) { q.resume(); return cfg.fail?.["list:" + m[1]] ? J(500, {}) : J(200, (cfg.files?.[m[1]] || []).map((name) => ({ name, id: "x" }))); }
    if ((m = u.pathname.match(/^\/storage\/v1\/object\/(\w+)\/(.+)/))) { if (cfg.fail?.["file:" + m[2]]) return J(500, {}); a.writeHead(200); return a.end("BYTES"); }
    J(404, {});
  });
  return new Promise((r) => s.listen(0, "127.0.0.1", () => r({ url: "http://127.0.0.1:" + s.address().port, close: () => s.close() })));
}
async function run(cfg, args = []) {
  const s = await server(cfg), cwd = mkdtempSync(join(tmpdir(), "azbak-"));
  const p = spawn(process.execPath, [SCRIPT, ...args], { cwd, env: { PATH: process.env.PATH, SUPABASE_URL: s.url, SUPABASE_SERVICE_ROLE_KEY: "test-key-not-real", RETRY_MS: "1" } });
  let log = ""; p.stdout.on("data", (d) => (log += d)); p.stderr.on("data", (d) => (log += d));
  const code = await new Promise((r) => p.on("close", r)); s.close();
  const dir = join(cwd, "backups"), f = existsSync(dir) ? readdirSync(dir) : [];
  return { code, log, cwd, files: f, json: f.length ? JSON.parse(readFileSync(join(dir, f[0]), "utf8")) : null };
}
const ws = [{ user_id: "u", rev: "r", data: JSON.stringify({ tasks: [{ id: "1" }] }) }];

test("бүх хүснэгт уншигдвал бүтэн нөөц үүсгэж, амжилттай дуусна", async () => {
  const r = await run({ tables: { ws, public_items: [{ id: "a" }] } });
  assert.equal(r.code, 0, r.log); assert.deepEqual(r.json.tables.ws[0].data.tasks, [{ id: "1" }]); assert.deepEqual(r.json.missing, []);
});
test("үндсэн өгөгдөл уншигдахгүй бол хоосон файл үүсгэхгүй, алдаагаар дуусна", async () => {
  const r = await run({ tables: { ws }, fail: { ws: 500 } }); assert.notEqual(r.code, 0); assert.deepEqual(r.files, []);
});
test("үндсэн өгөгдөл хоосон ирвэл (буруу түлхүүр) амжилт гэж мэдээлэхгүй", async () => {
  const r = await run({ tables: { ws: [] } }); assert.notEqual(r.code, 0); assert.deepEqual(r.files, []);
});
test("туслах хүснэгт уншигдахгүй бол үлдсэнийг нь хадгалаад, дутууг нэрлэж, алдаагаар дуусна", async () => {
  const r = await run({ tables: { ws }, fail: { public_items: 403 } });
  assert.notEqual(r.code, 0); assert.equal(r.json.tables.ws.length, 1); assert.ok(!("public_items" in r.json.tables)); assert.deepEqual(r.json.missing, ["public_items"]);
});
test("серверийн хуудасны хязгаараас олон мөр бүгд татагдана", async () => {
  const r = await run({ maxRows: 100, tables: { ws, public_items: Array.from({ length: 250 }, (_, i) => ({ id: "i" + i })) } });
  assert.equal(r.code, 0, r.log); assert.equal(r.json.tables.public_items.length, 250);
});
test("медиа файл татагдаагүй бол нэрийг нь хэлж, алдаагаар дуусна", async () => {
  const r = await run({ tables: { ws }, files: { memories: ["a.webp", "b.webp"] }, fail: { "file:b.webp": 1 } }, ["--media"]);
  assert.notEqual(r.code, 0); assert.match(r.log, /b\.webp/); assert.ok(existsSync(join(r.cwd, "media", "memories", "a.webp")));
});
