// AZATH0TH · Сануулгын цэвэр логик (Deno болон Node-д туршиж болохуйц, гадны хамааралгүй).
export function localParts(tz: string, now = new Date()) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short" });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(now)) p[x.type] = x.value;
  const hh = p.hour === "24" ? 0 : +p.hour;
  return { date: `${p.year}-${p.month}-${p.day}`, min: hh * 60 + +p.minute, dow: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday) };
}
const toMin = (s: string) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ""); return m ? +m[1] * 60 + +m[2] : null; };
type Msg = { type: string; title?: string; body?: string; url?: string; skip?: boolean };
// prefs: { moment, mt, workout, wt, wd:[0-6], daily, dt, capsule, otd, bday }
export function dueMessages(S: any, prefs: any, last: any, lp: { date: string; min: number; dow: number }): Msg[] {
  const out: Msg[] = [];
  const inWin = (t: string) => { const m = toMin(t); return m != null && lp.min >= m && lp.min < m + 15; };
  const sent = (k: string) => (last || {})[k] === lp.date;
  if (prefs.moment !== false && inWin(prefs.mt || "21:00") && !sent("moment")) {
    const has = (S.journal || []).some((j: any) => j.date === lp.date);
    out.push(has ? { type: "moment", skip: true } : { type: "moment", title: "☾ Өнөөдрийн мөч", body: "Өнөөдөр мөчөө үлдээгээгүй байна. Нэг зураг, нэг өгүүлбэр ч болно.", url: "app/#journal" });
  }
  if (prefs.workout && inWin(prefs.wt || "07:30") && !sent("workout") && (prefs.wd || [1, 3, 5]).includes(lp.dow)) {
    const done = ((S.fit || {}).logs || []).some((l: any) => l.d === lp.date);
    out.push(done ? { type: "workout", skip: true } : { type: "workout", title: "⚔ Дасгалын өдөр", body: "Өнөөдөр дасгалын өдөр. Бие чинь хийсэн бүхнийг чинь санадаг.", url: "app/#fit" });
  }
  if (prefs.daily !== false && inWin(prefs.dt || "09:00") && !sent("daily")) {
    const msgs: Msg[] = [];
    if (prefs.capsule !== false) {
      const c = (S.capsules || []).filter((x: any) => x.openAt === lp.date);
      if (c.length) msgs.push({ type: "daily", title: "✉ Капсул нээгдлээ", body: (c.length > 1 ? c.length + " капсул" : "«" + (c[0].t || "Ирээдүйн өөртөө") + "»") + " өнөөдөр нээгдлээ.", url: "app/#capsule" });
    }
    if (prefs.otd !== false) {
      const md = lp.date.slice(5), y = +lp.date.slice(0, 4);
      const L = (S.journal || []).filter((j: any) => j.date && j.date.slice(5) === md && +j.date.slice(0, 4) < y).sort((a: any, b: any) => (a.locked ? 1 : 0) - (b.locked ? 1 : 0) || b.date.localeCompare(a.date));
      if (L.length) { const j = L[0], n = y - +j.date.slice(0, 4); msgs.push({ type: "daily", title: "⟲ Энэ өдөр", body: n + " жилийн өмнө: " + (j.locked ? "🔒 түгжээтэй мөч" : (j.t || "нэгэн мөч")), url: "app/#journal" }); }
    }
    if (prefs.bday !== false) {
      const md = lp.date.slice(5);
      (S.people || []).filter((p: any) => p.bday && p.bday.slice(5) === md).forEach((p: any) => msgs.push({ type: "daily", title: "🎂 Төрсөн өдөр", body: (p.name || "Найз") + " өнөөдөр төрсөн өдөртэй.", url: "app/#people" }));
    }
    out.push(...(msgs.length ? msgs : [{ type: "daily", skip: true }]));
  }
  return out;
}
