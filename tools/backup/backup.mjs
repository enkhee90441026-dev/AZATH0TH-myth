#!/usr/bin/env node
// AZATH0TH · Supabase-ээс бүх өгөгдлийг нөөцлөх скрипт (Node 20+, гадны сангүй).
//   node backup.mjs           → backups/YYYY-MM-DD.json (ws-ийн бүх өгөгдөл + нийтийн хүснэгтүүд)
//   node backup.mjs --media   → дээрхээс гадна media/<bucket>/… хавтсанд Storage-ийн бүх файлыг татна
// Орчны хувьсагч: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (GitHub Secrets-ээс). Түлхүүрийг кодонд бүү бич.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const URL_ = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
if (!URL_ || !KEY) { console.error("SUPABASE_URL болон SUPABASE_SERVICE_ROLE_KEY шаардлагатай"); process.exit(1); }
const H = { apikey: KEY, ...(KEY.startsWith("eyJ") ? { Authorization: "Bearer " + KEY } : {}) };
const OUT = process.env.OUT_DIR || "backups";
const today = new Date().toISOString().slice(0, 10);

async function rest(table) {
  const r = await fetch(`${URL_}/rest/v1/${table}?select=*`, { headers: H });
  if (!r.ok) throw new Error(`${table}: ${r.status} ${await r.text()}`);
  return r.json();
}
async function list(bucket, prefix = "") {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const r = await fetch(`${URL_}/storage/v1/object/list/${bucket}`, { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ prefix, limit: 1000, offset, sortBy: { column: "name", order: "asc" } }) });
    if (!r.ok) throw new Error(`list ${bucket}/${prefix}: ${r.status}`);
    const items = await r.json();
    for (const it of items) {
      const p = prefix ? `${prefix}/${it.name}` : it.name;
      if (it.id === null || it.id === undefined) out.push(...(await list(bucket, p))); else out.push(p);
    }
    if (items.length < 1000) break;
  }
  return out;
}

const tables = {};
for (const t of ["ws", "public_items", "public_stats", "reminders"]) {
  try { tables[t] = await rest(t); } catch (e) { console.warn("⚠", e.message); tables[t] = []; }
}
tables.ws = tables.ws.map((r) => { let data = r.data; try { data = JSON.parse(r.data); } catch (_) {} return { ...r, data }; });
await mkdir(OUT, { recursive: true });
const file = join(OUT, `${today}.json`);
await writeFile(file, JSON.stringify({ exportedAt: new Date().toISOString(), source: URL_, tables }, null, 1));
console.log("✓", file, tables.ws.length, "workspace");

if (process.argv.includes("--media")) {
  let n = 0;
  for (const bucket of ["memories", "public"]) {
    let paths = [];
    try { paths = await list(bucket); } catch (e) { console.warn("⚠", e.message); continue; }
    for (const p of paths) {
      const r = await fetch(`${URL_}/storage/v1/object/${bucket}/${p.split("/").map(encodeURIComponent).join("/")}`, { headers: H });
      if (!r.ok) { console.warn("⚠", bucket, p, r.status); continue; }
      const dest = join("media", bucket, p);
      await mkdir(dirname(dest), { recursive: true });
      await writeFile(dest, Buffer.from(await r.arrayBuffer()));
      n++;
    }
  }
  console.log("✓ media", n, "файл");
}
