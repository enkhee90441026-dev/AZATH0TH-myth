// Ажиллуулах: node --test "tests/*.test.mjs"
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const src = readFileSync(new URL("../app/core/merge.js", import.meta.url), "utf8");
const box = { module: {} }; vm.runInNewContext(src, box);
const { merge3, adopt } = box.module.exports;
const J = (x) => JSON.parse(JSON.stringify(x));
let n = 0; const uid = () => "c" + ++n;
const m3 = (b, m, t, st) => J(merge3(b, m, t, uid, st));
const base = { focus: "a", tasks: [{ id: "1", t: "нэг", col: "todo" }, { id: "2", t: "хоёр", col: "todo" }], journal: [{ id: "j1", t: "Өдөр", body: "эх" }], wwlog: { "2026-12-01": 100 }, goals: [{ id: "g", t: "TOPIK", steps: [{ t: "A", d: false }, { t: "B", d: false }] }] };

test("хоёр төхөөрөмж өөр өөр зүйл нэмэхэд хоёулаа үлдэнэ", () => {
  const a = J(base), b = J(base);
  a.tasks.unshift({ id: "3", t: "утаснаас" }); b.tasks.push({ id: "4", t: "компьютерээс" });
  assert.deepEqual(m3(base, a, b).tasks.map((x) => x.id), ["3", "1", "2", "4"]);
});
test("нэг тал устгаж, нөгөө нь хөндөөгүй бол устсан хэвээр", () => {
  const a = J(base), b = J(base); a.tasks = a.tasks.filter((x) => x.id !== "1"); b.focus = "z";
  const r = m3(base, a, b); assert.deepEqual(r.tasks.map((x) => x.id), ["2"]); assert.equal(r.focus, "z");
});
test("нэг тал устгаж, нөгөө нь зассан бол засвар үлдэнэ", () => {
  const a = J(base), b = J(base); a.tasks = a.tasks.filter((x) => x.id !== "1"); b.tasks[0].t = "зассан";
  assert.ok(m3(base, a, b).tasks.some((x) => x.t === "зассан"));
});
test("нэг мөрийн өөр өөр талбарын засвар нийлнэ", () => {
  const a = J(base), b = J(base); a.tasks[0].col = "done"; b.tasks[0].t = "шинэ нэр";
  assert.deepEqual(m3(base, a, b).tasks[0], { id: "1", t: "шинэ нэр", col: "done" });
});
test("нэг бичвэрийг хоёр тал зассан бол хуулбар үүсч, юу ч алга болохгүй", () => {
  const a = J(base), b = J(base), st = { copies: 0 }; a.journal[0].body = "утасны бичвэр"; b.journal[0].body = "компьютерийн бичвэр"; b.journal[0].pub = true;
  const r = m3(base, a, b, st); assert.equal(st.copies, 1); assert.equal(r.journal.length, 2);
  assert.equal(r.journal[0].body, "утасны бичвэр"); assert.equal(r.journal[1].body, "компьютерийн бичвэр");
  assert.notEqual(r.journal[1].id, "j1"); assert.equal(r.journal[1].pub, undefined, "хуулбар портфолиод гарах ёсгүй");
});
test("бичвэрийн төгсгөлд нэмсэн хувилбар нь уртыг нь авна", () => {
  const a = J(base), b = J(base), st = { copies: 0 }; a.journal[0].body = "эх. нэмэлт"; b.journal[0].body = "эх. нэмэлт бас нэмэлт";
  const r = m3(base, a, b, st); assert.equal(st.copies, 0); assert.equal(r.journal[0].body, "эх. нэмэлт бас нэмэлт");
});
test("өдрийн үгийн тоолуур хоёр талын нэмэгдлийг нийлүүлнэ", () => {
  const a = J(base), b = J(base); a.wwlog["2026-12-01"] = 150; b.wwlog["2026-12-01"] = 130; b.wwlog["2026-12-02"] = 9;
  assert.deepEqual(m3(base, a, b).wwlog, { "2026-12-01": 180, "2026-12-02": 9 });
});
test("id-гүй алхмууд нэрээрээ нийлнэ", () => {
  const a = J(base), b = J(base); a.goals[0].steps[0].d = true; b.goals[0].steps[1].d = true; b.goals[0].steps.push({ t: "C", d: false });
  assert.deepEqual(m3(base, a, b).goals[0].steps, [{ t: "A", d: true }, { t: "B", d: true }, { t: "C", d: false }]);
});
test("шифрлэгдсэн мөчийн түлхүүр, агуулга холилдохгүй", () => {
  const L = (x) => ({ id: "s", locked: true, t: "🔒", body: "", lock: { salt: "s" + x, iv: "i" + x, ct: "c" + x } });
  const r = m3({ journal: [L(0)] }, { journal: [L(1)] }, { journal: [L(2)] }, { copies: 0 });
  assert.equal(r.journal.length, 2); for (const j of r.journal) assert.equal(j.lock.iv.slice(1), j.lock.ct.slice(1));
});
test("өмнөх төлөв мэдэгдэхгүй бол нийлбэрийг авна", () => {
  const r = m3(undefined, { tasks: [{ id: "a" }] }, { tasks: [{ id: "b" }] }); assert.deepEqual(r.tasks.map((x) => x.id).sort(), ["a", "b"]);
});
test("санамсаргүй засваруудад аль ч талын шинэ мөр, засвар алга болохгүй", () => {
  for (let s = 1; s < 400; s++) {
    let x = s; const rnd = (k) => ((x = (x * 9301 + 49297) % 233280) / 233280 * k) | 0;
    const mk = () => { const o = J(base); for (let i = 0; i < 6; i++) { const k = rnd(4); if (k === 0) o.tasks.splice(rnd(o.tasks.length + 1), 0, { id: "n" + s + "-" + uid(), t: "x" }); if (k === 1 && o.tasks.length) o.tasks[rnd(o.tasks.length)].col = "c" + rnd(99); if (k === 2 && o.tasks.length > 1) o.tasks.push(o.tasks.shift()); if (k === 3) o.journal[0].body = "бичвэр " + uid(); } return o; };
    const a = mk(), b = mk(), r = m3(base, a, b, { copies: 0 }), ids = r.tasks.map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length); for (const o of [...a.tasks, ...b.tasks]) assert.ok(ids.includes(o.id));
    const bodies = r.journal.map((j) => j.body); for (const o of [a, b]) if (o.journal[0].body !== "эх") assert.ok(bodies.includes(o.journal[0].body));
  }
});
test("adopt нь хуучин объектыг хадгалж шинэ утгыг буулгана", () => {
  const cur = J(base), t1 = cur.tasks[0]; adopt(cur, { ...J(base), tasks: [{ id: "9", t: "шинэ" }, { id: "1", t: "өөр" }] });
  assert.equal(cur.tasks[1], t1); assert.deepEqual(J(t1), { id: "1", t: "өөр" }); assert.equal(cur.tasks.length, 2);
});
