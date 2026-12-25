// AZATH0TH · Web Push сануулга.
//  GET                         → { publicKey }  (VAPID түлхүүрийг анх удаа өөрөө үүсгээд app_secrets-д хадгална)
//  POST {action:"cron"}        → pg_cron 15 минут тутам дуудна (x-cron-secret толгойгоор шалгана)
//  POST {action:"test"}        → нэвтэрсэн хэрэглэгчид туршилтын мэдэгдэл илгээнэ (Authorization: Bearer <JWT>)
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2.119.0";
import { dueMessages, localParts } from "./logic.ts";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const SUBJECT = "https://enkhee90441026-dev.github.io/AZATH0TH-myth/";

async function secret(k: string) { const { data } = await admin.from("app_secrets").select("v").eq("k", k).maybeSingle(); return data?.v as string | undefined; }
async function vapid() {
  let pub = await secret("vapid_public"), priv = await secret("vapid_private");
  if (!pub || !priv) {
    const k = webpush.generateVAPIDKeys();
    await admin.from("app_secrets").upsert([{ k: "vapid_public", v: k.publicKey }, { k: "vapid_private", v: k.privateKey }], { onConflict: "k", ignoreDuplicates: true });
    pub = await secret("vapid_public"); priv = await secret("vapid_private");
  }
  webpush.setVapidDetails(SUBJECT, pub!, priv!);
  return pub!;
}
async function sendTo(userId: string, msgs: { title?: string; body?: string; url?: string }[]) {
  const { data: subs } = await admin.from("push_subs").select("endpoint,p256dh,auth").eq("user_id", userId);
  let sent = 0;
  for (const s of subs || []) {
    for (const m of msgs) {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(m), { TTL: 43200 }); sent++; }
      catch (e) { const code = (e as { statusCode?: number }).statusCode; if (code === 404 || code === 410) { await admin.from("push_subs").delete().eq("endpoint", s.endpoint); break; } }
    }
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method === "GET") return json({ publicKey: await vapid() });
    const body = await req.json().catch(() => ({}));
    if (body.action === "cron") {
      const cs = await secret("cron_secret");
      if (!cs || req.headers.get("x-cron-secret") !== cs) return json({ error: "unauthorized" }, 401);
      await vapid();
      const { data: rows } = await admin.from("reminders").select("user_id,tz,prefs,last_sent");
      let total = 0, failed = 0;
      for (const r of rows || []) try {
        const lp = localParts(r.tz || "Asia/Seoul");
        const { data: w } = await admin.from("ws").select("data").eq("user_id", r.user_id).maybeSingle();
        let S: any = {};
        try { S = JSON.parse(w?.data || "{}"); } catch (_) { S = {}; }
        const msgs = dueMessages(S, r.prefs || {}, r.last_sent || {}, lp);
        if (!msgs.length) continue;
        const real = msgs.filter((m) => !m.skip);
        if (real.length) total += await sendTo(r.user_id, real);
        const last = { ...(r.last_sent || {}) };
        for (const m of msgs) last[m.type] = lp.date;
        await admin.from("reminders").update({ last_sent: last }).eq("user_id", r.user_id);
      } catch (e) { failed++; console.error("reminder failed", String((e as Error)?.message || e)); } // нэг хүний буруу тохиргоо бусдыг зогсоохгүй
      return json({ ok: true, sent: total, failed });
    }
    if (body.action === "test") {
      const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: u } = await admin.auth.getUser(token);
      if (!u?.user) return json({ error: "unauthorized" }, 401);
      await vapid();
      const sent = await sendTo(u.user.id, [{ title: "AZATH0TH", body: "Сануулга ажиллаж байна ✠", url: "app/" }]);
      return json({ sent });
    }
    return json({ error: "bad_request" }, 400);
  } catch (e) {
    return json({ error: "server", message: String((e as Error)?.message || e) }, 500);
  }
});
