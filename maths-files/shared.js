"use strict";
/* Shared by the practice app and the test generator: year labels, colours, icons and answer helpers. */
const YEAR_INFO = {
  1: { label: "Year 1", grade: "K3", col: "amber", icon: "i-sprout" },
  2: { label: "Year 2", grade: "Grade 1", col: "indigo", icon: "i-shapes" },
  3: { label: "Year 3", grade: "Grade 2", col: "teal", icon: "i-ruler" },
  4: { label: "Year 4", grade: "Grade 3", col: "rose", icon: "i-grid" },
  5: { label: "Year 5", grade: "Grade 4", col: "violet", icon: "i-layers" },
  6: { label: "Year 6", grade: "Grade 5", col: "amber", icon: "i-trophy" },
};
const yearName = (y) => `${YEAR_INFO[y].label} (${YEAR_INFO[y].grade})`;
const YEARS = MATHS.years;
const yearOf = (y) => YEARS.find((x) => x.year === Number(y));
const testOf = (y, id) => { const yr = yearOf(y); return yr && yr.tests.find((t) => t.id === id); };
const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#${id}"/></svg>`;
function topicIcon(name) {
  const n = name.toLowerCase();
  if (/place value/.test(n)) return "i-hash";
  if (/fraction|decimal|percent/.test(n)) return "i-layers";
  if (/multiplication|division/.test(n)) return "i-x";
  if (/addition|subtraction/.test(n)) return "i-math";
  if (/negative/.test(n)) return "i-stairs";
  if (/ratio/.test(n)) return "i-scale";
  if (/algebra/.test(n)) return "i-puzzle";
  if (/money/.test(n)) return "i-tag";
  if (/time/.test(n)) return "i-timer";
  if (/mass|capacity|volume/.test(n)) return "i-box";
  if (/length|perimeter|area|height|units/.test(n)) return "i-ruler";
  if (/shape/.test(n)) return "i-shapes";
  if (/statistics/.test(n)) return "i-assess";
  if (/position/.test(n)) return "i-compass";
  return "i-math";
}

/* ---------- answers ---------- */
function boxes(a) { const out = []; a.rows.forEach((r) => r.forEach((t) => { if (t && typeof t === "object") { if (t.f) t.f.forEach((x) => { if (x && typeof x === "object") out.push(x); }); else out.push(t); } })); return out; }
const boxOk = (b, v) => v !== "" && v !== "." && v !== "-" && (Array.isArray(b.a) ? b.a.map(Number).includes(Number(v)) : Number(v) === Number(b.a));
const boxAns = (b) => String(Array.isArray(b.a) ? b.a[0] : b.a);
const isPic = (s) => /<svg|<img/.test(String(s));
function ansText(q) {
  if (q.ans === false) return null;
  if (q.ans) return q.ans;
  const a = q.a, plain = (s) => !isPic(s);
  switch (a.k) {
    case "fill": return a.rows.map((r) => r.map((t) => (typeof t !== "object" ? t : t.f ? MATHS.lib.fr(...t.f.map((x) => (typeof x === "object" ? boxAns(x) : x))) : boxAns(t))).join(" ")).join(" &nbsp;and&nbsp; ").replace(/£ /g, "£").replace(/(\d) p\b/g, "$1p");
    case "choice": return plain(a.opts[a.a]) ? a.opts[a.a] : null;
    case "pick": return a.a.every((i) => plain(a.opts[i])) ? a.a.map((i) => a.opts[i]).join(", ") : null;
    case "order": return a.a.every((i) => plain(a.items[i])) ? a.a.map((i) => a.items[i]).join(", ") : null;
    default: return null;
  }
}

/* ---------- a random number source that can be repeated from a code ---------- */
function seeded(seed, fn) {
  let s = seed >>> 0;
  const real = Math.random;
  Math.random = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = real; }
}
