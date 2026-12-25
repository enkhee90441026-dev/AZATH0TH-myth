// AZATH0TH · Supabase нөөцлөгч (Node 20+, гадны сан хэрэггүй)
//  node backup.mjs            → backups/YYYY-MM-DD.json (ws, public_items, public_stats, reminders)
//  node backup.mjs --media    → дээрх + media/<bucket>/… хавтсанд Storage-ийн бүх файлыг татна
// Орчны хувьсагч: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (GitHub Secrets-ээс). Түлхүүрийг кодонд бүү бич.
//
// Дутуу нөөцийг бүтэн мэт харуулахгүй:
//  - ws (бүх өгөгдөл) уншигдахгүй эсвэл хоосон бол файл огт үүсгэхгүй, 1 кодоор дуусна;
//  - бусад хүснэгт, зураг дутвал авсан хэсгээ хадгалж, дутууг "missing"-д нэрлээд 2 кодоор дуусна (Action улаан болно).
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const URL_ = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
if (!URL_ || !KEY) { console.error("SUPABASE_URL болон SUPABASE_SERVICE_ROLE_KEY шаардлагатай"); process.exit(1); }
const H = { apikey: KEY, ...(KEY.startsWith("eyJ") ? { Authorization: "Bearer " + KEY } : {}) };
const OUT = process.env.OUT_DIR || "backups";
const RETRY = +(process.env.RETRY_MS || 3000);
const today = new Date().toISOString().slice(0, 10);

// Сүлжээ тасрах, серверийн түр алдаанд 3 удаа оролдоно
async function call(url, opt = {}) {
  for (let i = 0; ; i++) {
    let r, err;
    try { r = await fetch(url, { ...opt, headers: { ...H, ...(opt.headers || {}) } }); if (r.ok) return r; err = new Error(`${r.status} ${(await r.text()).slice(0, 200)}`); } catch (e) { err = e; }
    if (i >= 2 || (r && r.status < 500 && r.status !== 429)) throw err;
    await new Promise((f) => setTimeout(f, RETRY * (i + 1)));
  }
}
// Хүснэгтийг хуудаслаж бүтнээр нь уншина; сервер хэлсэн тооноос дутуу ирвэл алдаа
const TABLES = { ws: "user_id", public_items: "id", public_stats: "user_id,key", reminders: "user_id" };
async function rest(table) {
  const rows = []; let total = Infinity;
  while (rows.length < total) {
    const r = await call(`${URL_}/rest/v1/${table}?select=*&order=${TABLES[table]}&limit=1000&offset=${rows.length}`, { headers: { Prefer: "count=exact" } });
    const page = await r.json(), n = +((r.headers.get("content-range") || "").split("/")[1]);
    if (!Number.isFinite(n)) throw new Error("мөрийн тоо ирсэнгүй");
    total = n; rows.push(...page);
    if (!page.length && rows.length < total) throw new Error(`${total} мөрөөс ${rows.length} нь ирлээ`);
  }
  return rows;
}
async function list(bucket, prefix = "") {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const r = await call(`${URL_}/storage/v1/object/list/${bucket}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefix, limit: 1000, offset, sortBy: { column: "name", order: "asc" } }) });
    const items = await r.json();
    for (const it of items) {
      const p = prefix ? `${prefix}/${it.name}` : it.name;
      if (it.id === null || it.id === undefined) out.push(...(await list(bucket, p))); else out.push(p);
    }
    if (items.length < 1000) break;
  }
  return out;
}

const tables = {}, missing = [];
for (const t of Object.keys(TABLES)) {
  try { tables[t] = await rest(t); } catch (e) {
    if (t === "ws") { console.error(`✖ ws уншигдсангүй: ${e.message}. Нөөц үүсгэсэнгүй.`); process.exit(1); }
    console.error(`⚠ ${t} уншигдсангүй: ${e.message}`); missing.push(t);
  }
}
if (!tables.ws.length) { console.error("✖ ws хоосон ирлээ (түлхүүр эсвэл төсөл буруу байж магадгүй). Нөөц үүсгэсэнгүй."); process.exit(1); }
tables.ws = tables.ws.map((r) => { let data = r.data; try { data = JSON.parse(r.data); } catch (_) { missing.push("ws: JSON биш мөр"); } return { ...r, data }; });
await mkdir(OUT, { recursive: true });
const file = join(OUT, `${today}.json`);
await writeFile(file, JSON.stringify({ exportedAt: new Date().toISOString(), source: URL_, missing, tables }, null, 1));
console.log("✓", file, tables.ws.length, "workspace");

if (process.argv.includes("--media")) {
  let n = 0;
  for (const bucket of ["memories", "public"]) {
    let paths = [];
    try { paths = await list(bucket); } catch (e) { console.error(`⚠ ${bucket} жагсаалт ирсэнгүй: ${e.message}`); missing.push(bucket); continue; }
    for (const p of paths) {
      try {
        const r = await call(`${URL_}/storage/v1/object/${bucket}/${p.split("/").map(encodeURIComponent).join("/")}`);
        const dest = join("media", bucket, p);
        await mkdir(dirname(dest), { recursive: true });
        await writeFile(dest, Buffer.from(await r.arrayBuffer()));
        n++;
      } catch (e) { console.error(`⚠ ${bucket}/${p} татагдсангүй: ${e.message}`); missing.push(`${bucket}/${p}`); }
    }
  }
  console.log("✓ media", n, "файл");
}
if (missing.length) { console.error(`✖ Нөөц дутуу: ${missing.join(", ")}`); process.exit(2); }
