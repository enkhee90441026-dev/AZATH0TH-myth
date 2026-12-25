// AZATH0TH · AI туслах. Claude API түлхүүр зөвхөн энд (Edge Function secret: ANTHROPIC_API_KEY), frontend-д хэзээ ч байхгүй.
// Зөвхөн эзэмшигч (app_secrets.owner_id, 006_hardening.sql) дуудна: өөр хүн бүртгүүлсэн ч таны API кредитийг зарцуулж чадахгүй.
// Хэрэглэгчийн өөрийн ws өгөгдлийг RLS-ээр уншаад, хураангуйлж Claude-д өгнө.
// ДАРААЛАЛ: эхлээд 006_hardening.sql-ийг ажиллуулаад дараа нь энэ функцийг deploy хийнэ.
//  POST { q, today }             → өгөгдлөөс асуултад монголоор хариулна
//  POST { mode:"muse", prompt }  → Муза (зохиолын туслах): өгөгдөл нэмэлгүйгээр prompt-ыг шууд дамжуулна
import Anthropic from "npm:@anthropic-ai/sdk@1.8.0";
import { createClient } from "npm:@supabase/supabase-js@2.119.0";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const MODEL = "claude-opus-5-5";
const SYS = `Чи AZATH0TH хувийн workspace-ийн туслах. Хэрэглэгчийн <my_data> доторх өөрийнх нь өгөгдөлд л тулгуурлан монгол хэлээр (кирилл) товч, тодорхой хариул.
- Тоо, нийлбэр, огноог өгөгдлөөс өөрөө тооцоол. Мөнгийг ₩-ээр бич.
- Өгөгдөлд байхгүй зүйлийг бүү зохио — «өгөгдөлд алга» гэж шууд хэл, юуг бүртгэвэл хариулж болохыг санал болго.
- 🔒 гэж тэмдэглэсэн мөчүүд шифрлэгдсэн, агуулгыг нь мэдэхгүй.
- Шаардлагатай бол ## гарчиг, - жагсаалт бүхий богино Markdown ашигла.`;

const cut = (s: unknown, n: number) => { const t = String(s ?? "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n) + "…" : t; };
function buildContext(S: any) {
  const L: string[] = [];
  const tx = ((S.money || {}).tx || []).slice().sort((a: any, b: any) => String(b.d).localeCompare(String(a.d))).slice(0, 3000);
  L.push(`## МӨНГӨ (огноо|in=орлого/out=зарлага|дүн ₩|ангилал|тэмдэглэл) — ${tx.length} бүртгэл`);
  tx.forEach((t: any) => L.push([t.d, t.type === "in" ? "in" : "out", t.amt, t.cat, cut(t.note, 60)].join("|")));
  const J = (S.journal || []).slice().sort((a: any, b: any) => String(b.date).localeCompare(String(a.date))).slice(0, 900);
  L.push(`\n## МӨЧ / ТЭМДЭГЛЭЛ (огноо|сэтгэл|гарчиг|газар|цуглуулга|зураг|бичвэр) — ${J.length}`);
  J.forEach((j: any) => L.push(j.locked ? `${j.date}|🔒` : [j.date, j.mood, cut(j.t, 80), cut(j.place, 50), (j.cols || []).join(","), (j.photos || []).length, cut(j.body, 220)].join("|")));
  const ww: Record<string, number> = {};
  Object.entries(S.wwlog || {}).forEach(([d, n]) => { const m = d.slice(0, 7); ww[m] = (ww[m] || 0) + (+(n as number) || 0); });
  L.push(`\n## БИЧСЭН ҮГ сараар`); Object.entries(ww).sort().forEach(([m, n]) => L.push(`${m}|${n}`));
  L.push(`\n## ЗОХИОЛЫН ТӨСЛҮҮД (нэр|төлөв|үг|зорилт)`); (S.projects || []).forEach((p: any) => L.push([cut(p.t, 60), p.status, p.words || 0, p.target || ""].join("|")));
  const F = ((S.fit || {}).logs || []).slice().sort((a: any, b: any) => String(b.d).localeCompare(String(a.d))).slice(0, 1500);
  L.push(`\n## ДАСГАЛ (огноо|төрөл|нэр|км|мин|сет×давталт|кг)`); F.forEach((l: any) => L.push([l.d, l.kind, cut(l.name, 40), l.km || "", l.min || "", l.sets && l.reps ? l.sets + "×" + l.reps : "", l.kg || ""].join("|")));
  const W = S.words || [];
  if (W.length) {
    const wm: Record<string, number> = {}; W.forEach((w: any) => { const m = String(w.d || "").slice(0, 7) || "?"; wm[m] = (wm[m] || 0) + 1; });
    L.push(`\n## СОЛОНГОС ҮГИЙН САН (түүх): нийт ${W.length}, цээжилсэн ${W.filter((w: any) => (w.box || 0) >= 5).length}. Сараар нэмсэн:`);
    Object.entries(wm).sort().forEach(([m, n]) => L.push(`${m}|${n}`));
  }
  L.push(`\n## ЗОРИЛГО`); (S.goals || []).forEach((g: any) => L.push(`${cut(g.t, 80)} — ${(g.steps || []).filter((s: any) => s.d).length}/${(g.steps || []).length} алхам`));
  L.push(`\n## МӨРӨӨДӨЛ`); (S.dream || []).filter((d: any) => d.type === "goal").forEach((d: any) => L.push(`${cut(d.t, 80)}|${d.done ? "биелсэн " + (d.doneAt || "") : "хүлээгдэж буй"}|${d.by || ""}`));
  L.push(`\n## АМЬДРАЛЫН TIMELINE (нэр|төлөв|огноо|газар)`); (S.life || []).forEach((l: any) => L.push([cut(l.t, 60), l.status, l.date || l.when || "", cut(l.place, 40)].join("|")));
  const T = S.tasks || [];
  L.push(`\n## ДААЛГАВАР: нийт ${T.length}, дууссан ${T.filter((t: any) => t.col === "done").length}. Нээлттэй:`); T.filter((t: any) => t.col !== "done").slice(0, 80).forEach((t: any) => L.push(`${cut(t.t, 80)}|${t.due || ""}`));
  L.push(`\n## ХЭВШИЛ (нэр|сүүлийн 90 хоногт биелүүлсэн өдөр)`);
  const since = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10);
  (S.habits || []).forEach((h: any) => L.push(`${cut(h.t, 60)}|${Object.keys(h.days || {}).filter((d) => d >= since && h.days[d]).length}`));
  return L.join("\n").slice(0, 160000);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "bad_request" }, 400);
  try {
    const auth = req.headers.get("Authorization") || "";
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: u } = await sb.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
    if (!u?.user) return json({ error: "unauthorized" }, 401);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: owner } = await admin.from("app_secrets").select("v").eq("k", "owner_id").maybeSingle();
    if (!owner?.v) return json({ error: "no_owner" }, 503);
    if (owner.v !== u.user.id) return json({ error: "not_owner" }, 403);
    const key = Deno.env.get("ANTHROPIC_API_KEY");
    if (!key) return json({ error: "no_key" }, 503);
    const body = await req.json().catch(() => ({}));
    let system = SYS, content: any[];
    if (body.mode === "muse") {
      const prompt = String(body.prompt || "").slice(0, 200000);
      if (!prompt) return json({ error: "bad_request" }, 400);
      system = "Reply in natural Mongolian (Cyrillic) unless the task asks otherwise.";
      content = [{ type: "text", text: prompt }];
    } else {
      const q = String(body.q || "").slice(0, 2000).trim();
      if (!q) return json({ error: "bad_request" }, 400);
      const { data: row } = await sb.from("ws").select("data").eq("user_id", u.user.id).maybeSingle();
      let S: any = {}; try { S = JSON.parse(row?.data || "{}"); } catch (_) { S = {}; }
      content = [
        { type: "text", text: "<my_data>\n" + buildContext(S) + "\n</my_data>", cache_control: { type: "ephemeral" } },
        { type: "text", text: `Өнөөдөр: ${cut(body.today, 20) || new Date().toISOString().slice(0, 10)}\nАсуулт: ${q}` },
      ];
    }
    const client = new Anthropic({ apiKey: key });
    const msg = await client.beta.messages.create({
      model: MODEL, max_tokens: 8000, output_config: { effort: "medium" },
      betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
      system, messages: [{ role: "user", content }],
    } as any);
    if (msg.stop_reason === "refusal") return json({ error: "refused" }, 200);
    const text = msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
    if (msg.stop_reason === "max_tokens") return json(text ? { text: text + "\n\n> Хариулт хэт урт болж энд тасарлаа. Асуултаа жижиг хэсэгт хувааж асуугаарай.", truncated: true } : { error: "too_long" });
    return json({ text });
  } catch (e) {
    const st = (e as { status?: number }).status;
    if (st === 401 || st === 403) return json({ error: "bad_key" }, 502);
    if (st === 429) return json({ error: "rate_limited" }, 429);
    if (st && st >= 500) return json({ error: "overloaded" }, 503);
    return json({ error: "server", message: String((e as Error)?.message || e).slice(0, 300) }, 500);
  }
});
