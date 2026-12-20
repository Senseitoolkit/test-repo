/* Question banks for Years 1 to 6. Each year keeps its own helpers inside its own function. */
"use strict";
window.MATHS = { years: [] };
(function () {

/* Shared helpers: random numbers, answer builders and all the pictures (inline SVG).
   Each topic file calls addTest({id, o, name, blurb, skills:[{n, d, h, g}]}).
   A skill's g() returns one question as plain data:
   { p:[prompt lines], pic, pic2 (picture once solved), a:answer spec, steps:[...], h (hint, optional) } */
const TESTS = [];
const addTest = (t) => TESTS.push(t);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[R(0, a.length - 1)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const INK = "#12343B";
const C = { sun: "#FFC93C", sky: "#8ECAE6", coral: "#E4572E", green: "#1F8A7D", violet: "#8E6BD1", leaf: "#3FA34D", pink: "#F29CB7", sand: "#FFE9A8" };
const NAMES = ["Eva", "Max", "Kim", "Tom", "Mia", "Ravi", "Aiko", "Sam", "Alex", "Mo", "Rosie", "Amir"];

/* ---------- answer builders ---------- */
const B = (a, n = 3) => ({ a, n });                       // a number box (a may be a list of accepted values)
const F = (n, d) => ({ f: [B(n, 2), B(d, 2)] });          // a fraction with two boxes
const FN = (n, d) => ({ f: [B(n, 2), d] });               // numerator box, fixed denominator
const FD = (n, d) => ({ f: [n, B(d, 2)] });               // fixed numerator, denominator box
const fill = (...rows) => ({ k: "fill", rows });
const choice = (opts, a, cols) => ({ k: "choice", opts, a, cols });
const picks = (opts, a, cols) => ({ k: "pick", opts, a, cols });
const order = (items, a, labels) => ({ k: "order", items, a, labels });
const match = (left, right, map) => ({ k: "match", left, right, map });
// build a shuffled multiple choice from a correct answer and wrong answers
function mc(right, wrong, cols) { const opts = shuffle([right, ...wrong]); return choice(opts, opts.indexOf(right), cols); }
const CMP = ["&lt;", "&gt;", "="];
const cmp = (x, y) => choice(CMP, x < y ? 0 : x > y ? 1 : 2, 3);
const cmpWord = (x, y) => (x < y ? "less than" : x > y ? "greater than" : "equal to");
const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const money = (p) => (p >= 100 ? `£${Math.floor(p / 100)}${p % 100 ? ` and ${p % 100}p` : ""}` : `${p}p`);
const poundRow = (p) => ["£", B(Math.floor(p / 100), 2), "and", B(p % 100, 2), "p"];

/* ---------- drawing basics ---------- */
const svg = (w, h, body, label, maxw) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label || "Picture"}" style="width:100%${maxw ? `;max-width:${maxw}px;margin:0 auto` : ""}">${body}</svg>`;
const tx = (x, y, t, s = 40, fill = "var(--ink)", anchor = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${anchor}" fill="${fill}">${t}</text>`;
const sfrac = (x, y, n, d, s = 34, fill = "var(--ink)") => tx(x, y - s * 0.22, n, s, fill) + `<line x1="${x - s * 0.55}" y1="${y}" x2="${x + s * 0.55}" y2="${y}" stroke="${fill}" stroke-width="3"/>` + tx(x, y + s * 0.92, d, s, fill);
// text that may be a fraction written "a/b"; y is the text baseline
const lab = (x, y, t, s, fill) => (/^[\d?]+\/\d+$/.test(t) ? sfrac(x, y - s * 0.32, t.split("/")[0], t.split("/")[1], s * 0.95, fill) : tx(x, y, t, s, fill));
const ln = (x1, y1, x2, y2, col = "var(--ink)", w = 4, extra = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" ${extra}/>`;
const big = (t) => `<div class="bignum">${t}</div>`;
const table = (head, rows) => `<div class="scroll"><table class="tbl"><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;

/* ---------- place value ---------- */
const counter = (x, y, v, r = 32) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${{ 100: "#3FA34D", 10: "#FFC93C", 1: "#E4572E" }[v]}" stroke="${INK}" stroke-width="2"/>` + tx(x, y + r * 0.3, v, r * 0.78, v === 10 ? INK : "#fff");
function pvChart(h, t, o) {
  let s = "";
  [["Hundreds", h, 100, "#CFE8C6"], ["Tens", t, 10, "#FFE9A8"], ["Ones", o, 1, "#F8B8A8"]].forEach(([nm, n, v, c], i) => {
    const x = i * 300;
    s += `<rect x="${x + 2}" y="2" width="296" height="64" fill="${c}" stroke="var(--ink)" stroke-width="3"/><rect x="${x + 2}" y="66" width="296" height="296" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + tx(x + 150, 47, nm, 34, INK);
    for (let k = 0; k < n; k++) s += counter(x + 62 + (k % 3) * 88, 116 + Math.floor(k / 3) * 90, v, 34);
  });
  return svg(900, 364, s, "A place value chart with counters in the hundreds, tens and ones columns", 620);
}
function counterSet(list, per = 8) {
  let s = "";
  list.forEach((v, i) => (s += counter(50 + (i % per) * 100, 50 + Math.floor(i / per) * 100, v, 40)));
  return svg(per * 100, Math.ceil(list.length / per) * 100, s, "Place value counters", per * 64);
}
const countersFor = (n) => [...Array(Math.floor(n / 100)).fill(100), ...Array(Math.floor(n / 10) % 10).fill(10), ...Array(n % 10).fill(1)];

/* ---------- number lines, bars, part-whole, columns ---------- */
function numLine({ min, max, step, labels, arrow }) {
  const X = (v) => 60 + (880 * (v - min)) / (max - min), n = Math.round((max - min) / step);
  let s = ln(60, 150, 940, 150);
  for (let i = 0; i <= n; i++) s += ln(X(min + i * step), 130, X(min + i * step), 170);
  labels.forEach(([v, t]) => (s += lab(X(v), 218, String(t), 38, "var(--ink)")));
  if (arrow !== undefined) s += `<rect x="${X(arrow) - 48}" y="6" width="96" height="62" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + ln(X(arrow), 70, X(arrow), 118, C.coral, 6) + `<polygon points="${X(arrow) - 13},112 ${X(arrow) + 13},112 ${X(arrow)},136" fill="${C.coral}"/>`;
  return svg(1000, 250, s, "A number line with an arrow pointing to one of the marks", 760);
}
// rows of cells {w:width share, t:text, c:colour, gap:true to leave a space}
function barModel(rows, maxw = 760) {
  let s = "";
  const full = Math.max(...rows.map((r) => r.reduce((a, c) => a + c.w, 0)));
  rows.forEach((row, r) => {
    let x = 10;
    row.forEach((c) => {
      const w = (980 * c.w) / full;
      if (!c.gap) { s += `<rect x="${x}" y="${10 + r * 100}" width="${w}" height="100" fill="${c.c || "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`; if (c.t !== undefined) s += lab(x + w / 2, 10 + r * 100 + 65, String(c.t), c.s || 42, c.c ? INK : c.col || "var(--ink)"); }
      x += w;
    });
  });
  return svg(1000, rows.length * 100 + 20, s, "A bar model", maxw);
}
function partWhole(w, l, r, unk) {
  const circ = (x, y, t, u, fillc) => `<circle cx="${x}" cy="${y}" r="86" fill="${fillc}" stroke="var(--ink)" stroke-width="5"${u ? ' stroke-dasharray="14 10"' : ""}/>` + lab(x, y + 14, String(t), 38, fillc === C.sun ? INK : "var(--ink)");
  return svg(700, 410, ln(350, 95, 150, 315, "var(--ink)", 5) + ln(350, 95, 550, 315, "var(--ink)", 5) + circ(350, 95, w, unk === "w", unk === "w" ? "var(--surface)" : C.sun) + circ(150, 315, l, unk === "l", "var(--surface)") + circ(550, 315, r, unk === "r", "var(--surface)"), "A part-whole model with one missing number", 470);
}
function column(a, b, op, res, resCol) {
  const cell = 84, cols = 4;
  let s = "";
  const row = (str, y, col) => { str = String(str); for (let i = 0; i < str.length; i++) s += tx((cols - str.length + i) * cell + cell / 2, y, str[i], 56, col || "var(--ink)"); };
  ["H", "T", "O"].forEach((h, i) => (s += tx((i + 1) * cell + cell / 2, 50, h, 36, "var(--muted)")));
  row(a, 140); row(b, 224); s += tx(cell / 2, 224, op, 56);
  s += ln(16, 248, cols * cell - 8, 248, "var(--ink)", 5) + ln(16, 342, cols * cell - 8, 342, "var(--ink)", 5);
  if (res !== undefined) row(res, 316, resCol);
  return svg(cols * cell, 356, s, "A calculation set out in hundreds, tens and ones columns", 290);
}

/* ---------- arrays and groups ---------- */
function dots(r, c, col = C.coral) {
  let s = "";
  for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += `<circle cx="${40 + j * 70}" cy="${40 + i * 70}" r="26" fill="${col}"/>`;
  return svg(c * 70 + 10, r * 70 + 10, s, "An array of counters in rows and columns", Math.min(560, c * 50));
}
function plates(n, per, col = C.leaf) {
  let s = "";
  const w = 220, cols = per <= 4 ? 2 : 3, rows = Math.ceil(per / cols);
  for (let i = 0; i < n; i++) {
    const cx = i * w + w / 2;
    s += `<ellipse cx="${cx}" cy="110" rx="102" ry="96" fill="var(--bg)" stroke="var(--ink)" stroke-width="4"/>`;
    for (let k = 0; k < per; k++) s += `<circle cx="${cx + ((k % cols) - (cols - 1) / 2) * 48}" cy="${110 + (Math.floor(k / cols) - (rows - 1) / 2) * 48}" r="19" fill="${col}"/>`;
  }
  return svg(n * w, 214, s, "Plates with the same number of counters on each", Math.min(760, n * 150));
}
function tensOnes(tens, ones, rows) { // a tens and ones chart with the same counters in each row
  let s = `<rect x="2" y="2" width="496" height="60" fill="#FFE9A8" stroke="var(--ink)" stroke-width="3"/><rect x="498" y="2" width="400" height="60" fill="#F8B8A8" stroke="var(--ink)" stroke-width="3"/>` + tx(250, 44, "Tens", 34, INK) + tx(698, 44, "Ones", 34, INK);
  for (let r = 0; r < rows; r++) {
    const y = 62 + r * 84;
    s += `<rect x="2" y="${y}" width="496" height="84" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><rect x="498" y="${y}" width="400" height="84" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>`;
    for (let k = 0; k < tens; k++) s += counter(48 + k * 66, y + 42, 10, 28);
    for (let k = 0; k < ones; k++) s += counter(544 + k * 66, y + 42, 1, 28);
  }
  return svg(900, 64 + rows * 84, s, "A tens and ones chart with equal rows of counters", 600);
}

/* ---------- fractions ---------- */
function fracBar(d, sh, col = C.coral, maxw = 640) {
  const w = 960 / d;
  let s = "";
  for (let i = 0; i < d; i++) s += `<rect x="${20 + i * w}" y="10" width="${w}" height="120" fill="${sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`;
  return svg(1000, 140, s, "A bar split into equal parts with some parts shaded", maxw);
}
function fracPie(d, sh, col = C.coral, maxw = 250) {
  let s = "";
  for (let i = 0; i < d; i++) {
    const a0 = (2 * Math.PI * i) / d - Math.PI / 2, a1 = (2 * Math.PI * (i + 1)) / d - Math.PI / 2;
    s += `<path d="M150 150 L${150 + 135 * Math.cos(a0)} ${150 + 135 * Math.sin(a0)} A135 135 0 0 1 ${150 + 135 * Math.cos(a1)} ${150 + 135 * Math.sin(a1)} Z" fill="${sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`;
  }
  return svg(300, 300, s, "A circle split into equal parts with some parts shaded", maxw);
}
const shaded = (d, n) => shuffle(range(0, d - 1)).slice(0, n).reduce((a, i) => ((a[i] = 1), a), Array(d).fill(0));
const firstN = (d, n) => range(0, d - 1).map((i) => (i < n ? 1 : 0));
function fracWall(dens) {
  let s = "";
  dens.forEach((d, r) => { for (let i = 0; i < d; i++) s += `<rect x="${10 + (i * 980) / d}" y="${10 + r * 80}" width="${980 / d}" height="80" fill="${[C.sand, "#CFE8C6", "#F8C8D8", C.sky][r % 4]}" stroke="var(--ink)" stroke-width="3"/>` + sfrac(10 + ((i + 0.5) * 980) / d, 10 + r * 80 + 38, 1, d, 26, INK); });
  return svg(1000, dens.length * 80 + 20, s, "A fraction wall", 760);
}

/* ---------- measures ---------- */
function jug(cap, level, step, labels, maxw = 230) {
  const top = 60, bot = 336, Y = (v) => bot - ((bot - top) * v) / cap;
  let s = `<rect x="63" y="${Y(level)}" width="174" height="${bot - Y(level) + 6}" fill="#6BB8E8"/><path d="M60 22 L60 330 Q60 345 75 345 L225 345 Q240 345 240 330 L240 22" fill="none" stroke="var(--ink)" stroke-width="6"/><path d="M240 80 Q300 80 300 135 L300 215 Q300 268 240 268" fill="none" stroke="var(--ink)" stroke-width="6"/>`;
  if (step) for (let v = step; v <= cap; v += step) s += ln(63, Y(v), v % (step * 5) === 0 || step * 5 > cap ? 108 : 90, Y(v), "var(--ink)", 3);
  (labels || []).forEach(([v, t]) => (s += tx(116, Y(v) + 9, t, 25, "var(--ink)", "start")));
  return svg(320, 360, s, "A measuring jug with some water in it", maxw);
}
function dial(total, major, minor, value, fmt) {
  const P = (v, r) => { const a = (2 * Math.PI * v) / total - Math.PI / 2; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; };
  let s = `<circle cx="200" cy="200" r="190" fill="var(--surface)" stroke="${C.violet}" stroke-width="12"/>`;
  for (let v = 0; v < total; v += minor) {
    const M = v % major === 0, [x1, y1] = P(v, 180), [x2, y2] = P(v, M ? 152 : 164);
    s += ln(x1, y1, x2, y2, "var(--ink)", M ? 4 : 2);
    if (M) { const [x, y] = P(v, 118); s += tx(x, y + 9, fmt(v), 25); }
  }
  const [x, y] = P(value, 146);
  s += ln(200, 200, x, y, C.coral, 7, 'stroke-linecap="round"') + `<circle cx="200" cy="200" r="12" fill="var(--ink)"/>`;
  return svg(400, 400, s, "Weighing scales with a pointer on the dial", 300);
}
function rulerPic(maxCm, body, extraH = 0, top = 70) { // a ruler from 0 to maxCm with something drawn above it
  const W = maxCm * 100 + 100, X = (k) => 50 + 100 * k;
  let t = `<rect x="2" y="${top + 2}" width="${W - 4}" height="156" rx="14" fill="#FFD75E" stroke="#C99700" stroke-width="3"/>`;
  for (let i = 0; i <= maxCm * 10; i++) { const x = 50 + 10 * i, len = i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 20; t += ln(x, top + 3, x, top + 3 + len, INK, i % 10 === 0 ? 3 : 1.5); }
  for (let k = 0; k <= maxCm; k++) t += tx(X(k), top + 120, k, 58, INK);
  return svg(W, top + 164 + extraH, body(X) + t, "Something lying above a centimetre ruler", maxCm < 12 ? 760 : 0);
}

/* ---------- money ---------- */
function coins(list, per = 6, maxw) {
  const st = (v) => (v >= 100 ? ["#E8C24A", "#A87A12"] : v >= 5 ? ["#D5DBDF", "#7F8C93"] : ["#C97B4A", "#8A4B25"]);
  let s = "", x = 0, y = 0;
  const W = per * 130;
  list.forEach((v) => {
    const w = v >= 500 ? 250 : 130;
    if (x + w > W) { x = 0; y += 130; }
    if (v >= 500) s += `<rect x="${x + 8}" y="${y + 18}" width="234" height="94" rx="8" fill="${v === 500 ? "#9AD4C8" : v === 1000 ? "#F2B872" : "#C9B3EA"}" stroke="${INK}" stroke-width="3"/>` + tx(x + 125, y + 82, "£" + v / 100, 46, INK);
    else { const r = v === 200 ? 58 : v === 100 || v === 50 ? 52 : v === 2 || v === 10 ? 46 : v === 20 ? 42 : 38, [f, b] = st(v); s += `<circle cx="${x + 65}" cy="${y + 65}" r="${r}" fill="${f}" stroke="${b}" stroke-width="5"/>` + tx(x + 65, y + 65 + r * 0.24, v >= 100 ? "£" + v / 100 : v + "p", r * 0.66, INK); }
    x += w;
  });
  return svg(W, y + 130, s, "Money: " + list.map((v) => (v >= 100 ? "£" + v / 100 : v + "p")).join(", "), maxw || per * 86);
}
// split an amount in pence into notes and coins, largest first
function coinsFor(p, kinds = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1]) { const out = []; kinds.forEach((k) => { while (p >= k) { out.push(k); p -= k; } }); return out; }

/* ---------- time ---------- */
const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
function clock(h, m, o = {}) {
  let s = `<circle cx="150" cy="150" r="142" fill="var(--surface)" stroke="${o.col || C.green}" stroke-width="10"/>`;
  for (let i = 0; i < 60; i++) { const a = (i * 6 * Math.PI) / 180, r1 = i % 5 ? 126 : 118; s += ln(150 + 134 * Math.sin(a), 150 - 134 * Math.cos(a), 150 + r1 * Math.sin(a), 150 - r1 * Math.cos(a), "var(--ink)", i % 5 ? 1.5 : 3.5); }
  for (let i = 0; i < 12; i++) { const a = (i * 30 * Math.PI) / 180; s += tx(150 + 96 * Math.sin(a), 150 - 96 * Math.cos(a) + (o.roman ? 7 : 9), o.roman ? ROMAN[i] : i || 12, o.roman ? 19 : 26); }
  const ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180, ma = (m * 6 * Math.PI) / 180;
  s += ln(150, 150, 150 + 62 * Math.sin(ha), 150 - 62 * Math.cos(ha), "var(--ink)", 9, 'stroke-linecap="round"') + ln(150, 150, 150 + 104 * Math.sin(ma), 150 - 104 * Math.cos(ma), C.coral, 5, 'stroke-linecap="round"') + `<circle cx="150" cy="150" r="8" fill="var(--ink)"/>`;
  return svg(300, 300, s, "An analogue clock", o.maxw || 230);
}
const hm = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
function timeWords(h, m) {
  const nx = (h % 12) + 1;
  if (m === 0) return `${h} o'clock`;
  if (m === 15) return `quarter past ${h}`;
  if (m === 30) return `half past ${h}`;
  if (m === 45) return `quarter to ${nx}`;
  return m < 30 ? `${m} minute${m === 1 ? "" : "s"} past ${h}` : `${60 - m} minute${m === 59 ? "" : "s"} to ${nx}`;
}
const DAYS = ["Mon", "Tue", "Wed", "Thur", "Fri", "Sat", "Sun"];
const DAYNAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
function calendar(start, days) {
  let s = "";
  DAYS.forEach((d, i) => (s += `<rect x="${i * 100 + 2}" y="2" width="100" height="60" fill="${C.violet}" stroke="var(--ink)" stroke-width="2"/>` + tx(i * 100 + 52, 43, d, 30, "#fff")));
  const rows = Math.ceil((start + days) / 7);
  for (let r = 0; r < rows; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c - start + 1; s += `<rect x="${c * 100 + 2}" y="${62 + r * 62}" width="100" height="62" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>` + (n >= 1 && n <= days ? tx(c * 100 + 52, 62 + r * 62 + 43, n, 30) : ""); }
  return svg(704, 64 + rows * 62, s, "A calendar page for one month", 560);
}

/* ---------- shapes ---------- */
const poly = (pts, fillc, sw = 4) => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fillc}" stroke="var(--ink)" stroke-width="${sw}" stroke-linejoin="round"/>`;
const regular = (n, cx, cy, r, rot = -90) => range(0, n - 1).map((i) => [+(cx + r * Math.cos(((rot + (360 * i) / n) * Math.PI) / 180)).toFixed(1), +(cy + r * Math.sin(((rot + (360 * i) / n) * Math.PI) / 180)).toFixed(1)]);
const shapeBox = (pts, fillc, label) => svg(200, 200, poly(pts, fillc), label || "A flat shape", 150);

/* ---------- statistics ---------- */
function pictogram(rows, sym, col) { // rows: [name, number of symbols (halves allowed)]
  const one = (x, y, half) => (sym === "star"
    ? `<polygon points="${regular(5, x, y, 26).map((p, i, a) => { const q = regular(5, x, y, 11, -54)[i]; return p.join(",") + " " + q.join(","); }).join(" ")}" fill="${col}" stroke="${INK}" stroke-width="2" ${half ? `clip-path="inset(0 50% 0 0)"` : ""}/>`
    : `<circle cx="${x}" cy="${y}" r="24" fill="${col}" stroke="${INK}" stroke-width="2" ${half ? `clip-path="inset(0 50% 0 0)"` : ""}/>`);
  let s = "";
  const W = 260 + 62 * Math.max(6, ...rows.map((r) => Math.ceil(r[1])));
  rows.forEach(([name, n], r) => {
    const y = r * 70;
    s += `<rect x="2" y="${y + 2}" width="240" height="70" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><rect x="242" y="${y + 2}" width="${W - 244}" height="70" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + tx(122, y + 49, name, 30);
    for (let k = 0; k < Math.floor(n); k++) s += one(284 + k * 62, y + 37, false);
    if (n % 1) s += one(284 + Math.floor(n) * 62, y + 37, true);
  });
  return svg(W, rows.length * 70 + 4, s, "A pictogram", 620);
}
const keyLine = (sym, col, text) => `<p class="help" style="text-align:center;font-size:1.1rem;color:var(--ink)"><b>Key</b> <svg viewBox="0 0 60 60" style="display:inline-block;width:34px;vertical-align:middle" aria-hidden="true">${sym === "star" ? `<polygon points="${regular(5, 30, 32, 26).map((p, i) => p.join(",") + " " + regular(5, 30, 32, 11, -54)[i].join(",")).join(" ")}" fill="${col}" stroke="${INK}" stroke-width="2"/>` : `<circle cx="30" cy="30" r="24" fill="${col}" stroke="${INK}" stroke-width="2"/>`}</svg> = ${text}</p>`;
function barChart(labels, values, step, top, yl, xl, cols) {
  const H = 400, x0 = 110, y0 = 30, W = Math.max(520, labels.length * 130), Y = (v) => y0 + H - (H * v) / top;
  let s = "";
  for (let v = 0; v <= top; v += step) s += ln(x0, Y(v), x0 + W, Y(v), "var(--line)", 2) + tx(x0 - 14, Y(v) + 10, v, 28, "var(--ink)", "end");
  labels.forEach((l, i) => {
    const bw = W / labels.length, x = x0 + i * bw + bw * 0.22;
    if (values[i] !== null) s += `<rect x="${x}" y="${Y(values[i])}" width="${bw * 0.56}" height="${Y(0) - Y(values[i])}" fill="${(cols || [C.sun, C.sky, C.leaf, C.coral, C.violet, C.pink])[i % 6]}" stroke="var(--ink)" stroke-width="3"/>`;
    s += tx(x0 + i * bw + bw / 2, y0 + H + 40, l, 28);
  });
  s += ln(x0, y0 - 10, x0, y0 + H, "var(--ink)", 4) + ln(x0, y0 + H, x0 + W + 10, y0 + H, "var(--ink)", 4) + tx(x0 + W / 2, y0 + H + 84, xl, 28, "var(--muted)") + `<text x="34" y="${y0 + H / 2}" font-size="28" text-anchor="middle" fill="var(--muted)" transform="rotate(-90 34 ${y0 + H / 2})">${yl}</text>`;
  return svg(x0 + W + 30, y0 + H + 100, s, "A bar chart", 640);
}


/* Shared helpers and pictures. */
const W_ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const W_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const words = (n) => (n < 20 ? W_ONES[n] : W_TENS[Math.floor(n / 10)] + (n % 10 ? "-" + W_ONES[n % 10] : ""));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const coinList = (l) => l.map((v) => (v >= 100 ? "£" + v / 100 : v + "p")).join(" + ");
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const side = (a, b, gap = 40) => `<div style="display:flex;gap:${gap}px;justify-content:center;align-items:flex-end;flex-wrap:wrap">${a}${b}</div>`;
const labelled = (label, pic) => `<div style="text-align:center"><div style="font-family:var(--display);font-weight:600;margin-bottom:6px">${label}</div>${pic}</div>`;
const y2time = (h, m) => { const nx = (h % 12) + 1; return m === 0 ? `${h} o'clock` : m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : m === 45 ? `quarter to ${nx}` : m < 30 ? `${m} past ${h}` : `${60 - m} to ${nx}`; };

/* ---------- number pictures ---------- */
function base10(t, o, scale = 1.25) {
  let s = "";
  for (let i = 0; i < t; i++) { const x = 6 + i * 36; s += `<rect x="${x}" y="6" width="28" height="220" fill="${C.sun}" stroke="${INK}" stroke-width="2"/>`; for (let k = 1; k < 10; k++) s += ln(x, 6 + k * 22, x + 28, 6 + k * 22, INK, 1.5); }
  const ox = 6 + t * 36 + (t ? 22 : 0);
  for (let k = 0; k < o; k++) s += `<rect x="${ox + (k % 3) * 36}" y="${198 - Math.floor(k / 3) * 36}" width="28" height="28" fill="${C.coral}" stroke="${INK}" stroke-width="2"/>`;
  const W = Math.max(70, ox + (o ? Math.min(o, 3) * 36 : 0) + 4);
  return svg(W, 232, s, "Base ten blocks: tens rods and ones cubes", W * scale);
}
function tenFrames(n, col = C.coral, frames) {
  const F = frames || Math.max(1, Math.ceil(n / 10)), per = 3, cw = 44;
  let s = "";
  for (let f = 0; f < F; f++) {
    const fx = 6 + (f % per) * (5 * cw + 24), fy = 6 + Math.floor(f / per) * (2 * cw + 20);
    for (let k = 0; k < 10; k++) { const x = fx + (k % 5) * cw, y = fy + Math.floor(k / 5) * cw; s += `<rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"/>`; if (f * 10 + k < n) s += `<circle cx="${x + cw / 2}" cy="${y + cw / 2}" r="16" fill="${col}"/>`; }
  }
  const cols = Math.min(F, per), rows = Math.ceil(F / per);
  return svg(cols * (5 * cw + 24) - 12, rows * (2 * cw + 20) - 8, s, "Ten frames with counters", cols * 215);
}
function tallySvg(n) {
  let s = "", x = 8;
  const mark = (i) => ln(x + i * 11, 6, x + i * 11, 40, "var(--ink)", 3.5, 'stroke-linecap="round"');
  for (let g = 0; g < Math.floor(n / 5); g++) { for (let i = 0; i < 4; i++) s += mark(i); s += ln(x - 6, 34, x + 39, 12, "var(--ink)", 3.5, 'stroke-linecap="round"'); x += 60; }
  for (let i = 0; i < n % 5; i++) s += mark(i);
  const W = Math.max(40, x + (n % 5) * 11 + 6);
  return `<svg viewBox="0 0 ${W} 46" style="display:inline-block;width:${W * 0.8}px;height:auto;vertical-align:middle" role="img" aria-label="Tally marks">${s}</svg>`;
}

/* ---------- measures ---------- */
function thermo(v, label) {
  const Y = (t) => 400 - t * 11.4;
  let s = `<rect x="84" y="30" width="34" height="392" rx="17" fill="var(--surface)" stroke="var(--ink)" stroke-width="4"/><circle cx="101" cy="425" r="30" fill="${C.coral}" stroke="var(--ink)" stroke-width="4"/><rect x="91" y="${Y(v)}" width="20" height="${420 - Y(v)}" fill="${C.coral}"/>`;
  for (let t = 0; t <= 30; t += 2) s += ln(62, Y(t), 84, Y(t), "var(--ink)", 2.5) + tx(54, Y(t) + 8, t, 22, "var(--ink)", "end");
  s += tx(128, 52, "°C", 24, "var(--ink)", "start");
  if (label) s += tx(101, 20, label, 22);
  return svg(190, 462, s, "A thermometer", 160);
}
function balance(l, r, down) {
  return svg(400, 230, `<g transform="rotate(${down === "l" ? -11 : 11} 200 150)"><rect x="40" y="143" width="320" height="14" rx="6" fill="#B07A3B" stroke="${INK}" stroke-width="2"/><text x="85" y="138" font-size="70" text-anchor="middle">${l}</text><text x="315" y="138" font-size="70" text-anchor="middle">${r}</text></g><polygon points="200,152 165,215 235,215" fill="#D9A04E" stroke="${INK}" stroke-width="3"/>`, "A balance with one object on each side", 340);
}
const emojiPic = (e) => `<div class="emoji" aria-hidden="true">${e}</div>`;

/* ---------- shapes ---------- */
const PAL = [[C.pink, "#F7C3D3", "#E77FA2"], [C.sky, "#BFE3F3", "#5FAFD6"], [C.sun, "#FFE08A", "#E0A800"], ["#B7DB8A", "#D4ECB5", "#8CBF55"], ["#C9B3EA", "#E0D2F5", "#A688D8"], ["#F4A261", "#F9C79A", "#D97E36"]];
const dsh = 'stroke-dasharray="8 8"';
function solidBody(kind, p) {
  const [m, l, d] = PAL[p % 6], k = (a, b, c, e) => ln(a, b, c, e, "var(--ink)", 3, dsh);
  switch (kind) {
    case "cube": return poly([[60, 90], [190, 90], [190, 220], [60, 220]], m) + poly([[60, 90], [110, 40], [240, 40], [190, 90]], l) + poly([[190, 90], [240, 40], [240, 170], [190, 220]], d);
    case "cuboid": return poly([[30, 120], [220, 120], [220, 220], [30, 220]], m) + poly([[30, 120], [70, 80], [260, 80], [220, 120]], l) + poly([[220, 120], [260, 80], [260, 180], [220, 220]], d);
    case "triangular prism": return poly([[150, 200], [260, 150], [210, 60], [100, 110]], l) + poly([[50, 200], [150, 200], [100, 110]], m) + k(50, 200, 160, 150) + k(160, 150, 260, 150) + k(160, 150, 210, 60);
    case "pyramid": return poly([[40, 190], [190, 190], [145, 40]], m) + poly([[190, 190], [250, 140], [145, 40]], d) + k(40, 190, 100, 140) + k(100, 140, 250, 140) + k(100, 140, 145, 40);
    case "cylinder": return `<path d="M80 60 L80 190 A70 24 0 0 0 220 190 L220 60" fill="${m}" stroke="var(--ink)" stroke-width="4"/><ellipse cx="150" cy="60" rx="70" ry="24" fill="${l}" stroke="var(--ink)" stroke-width="4"/>`;
    case "cone": return `<path d="M150 30 L75 195 A75 24 0 0 0 225 195 Z" fill="${m}" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><path d="M75 195 A75 24 0 0 1 225 195" fill="none" stroke="var(--ink)" stroke-width="2.5" ${dsh}/>`;
    case "sphere": return `<circle cx="150" cy="125" r="92" fill="${m}" stroke="var(--ink)" stroke-width="4"/><path d="M58 125 A92 26 0 0 0 242 125" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M58 125 A92 26 0 0 1 242 125" fill="none" stroke="var(--ink)" stroke-width="2.5" ${dsh}/>`;
  }
}
const solidPic = (kind, p, maxw = 210) => svg(300, 240, solidBody(kind, p), "A 3-D shape", maxw);
const FLAT = {
  triangle: { pts: regular(3, 100, 118, 88), n: 3 }, square: { pts: [[30, 30], [170, 30], [170, 170], [30, 170]], n: 4 }, rectangle: { pts: [[15, 55], [185, 55], [185, 145], [15, 145]], n: 4 },
  pentagon: { pts: regular(5, 100, 106, 88), n: 5 }, hexagon: { pts: regular(6, 100, 100, 88, 0), n: 6 }, octagon: { pts: regular(8, 100, 100, 88, 22.5), n: 8 },
};
const flatPic = (name, p, maxw = 170) => svg(200, 200, poly(FLAT[name].pts, PAL[p % 6][0]), "A flat shape", maxw);
// small shapes for patterns: kind, centre x, baseline y, colour
function glyph(kind, x, y, col) {
  const P = (pts) => poly(pts, col, 3);
  switch (kind) {
    case "circle": return `<circle cx="${x}" cy="${y - 34}" r="34" fill="${col}" stroke="var(--ink)" stroke-width="3"/>`;
    case "tri": return P([[x, y - 68], [x + 38, y], [x - 38, y]]);
    case "triDown": return P([[x - 38, y - 68], [x + 38, y - 68], [x, y]]);
    case "square": return P([[x - 33, y - 66], [x + 33, y - 66], [x + 33, y], [x - 33, y]]);
    case "tall": return P([[x - 16, y - 76], [x + 16, y - 76], [x + 16, y], [x - 16, y]]);
    case "wide": return P([[x - 40, y - 30], [x + 40, y - 30], [x + 40, y], [x - 40, y]]);
    case "bigTri": return P([[x, y - 84], [x + 34, y], [x - 34, y]]);
    case "smallTri": return P([[x, y - 30], [x + 22, y], [x - 22, y]]);
  }
}
const glyphPic = (kind, col, maxw = 110) => svg(100, 100, glyph(kind, 50, 92, col), "A shape", maxw);
function patternRow(kinds, cols) {
  let s = "";
  kinds.forEach((k, i) => (s += glyph(k, 55 + i * 100, 96, cols[i])));
  s += `<rect x="${12 + kinds.length * 100}" y="12" width="86" height="86" rx="12" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="9 8"/>` + tx(55 + kinds.length * 100, 72, "?", 46);
  return svg((kinds.length + 1) * 100 + 10, 110, s, "A repeating pattern of shapes with the next one missing", 700);
}

/* ---------- position ---------- */
function emojiGrid(cells, n = 3) { // cells: [[row, col, emoji]]
  let s = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) s += `<rect x="${3 + c * 110}" y="${3 + r * 110}" width="110" height="110" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>`;
  cells.forEach(([r, c, e]) => (s += `<text x="${58 + c * 110}" y="${82 + r * 110}" font-size="68" text-anchor="middle">${e}</text>`));
  return svg(n * 110 + 6, n * 110 + 6, s, "Animals on a grid", 330);
}
function lilyPads(rows, cols, things, arrow, labels) { // things: [[r,c,emoji]], arrow: [r,c1,c2], labels: [[r,c,letter]]
  let s = "";
  const X = (c) => 60 + c * 110, Y = (r) => 60 + r * 110;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<circle cx="${X(c)}" cy="${Y(r)}" r="48" fill="#A8D65A" stroke="#4E8F1E" stroke-width="4"/>`;
  (labels || []).forEach(([r, c, t]) => (s += tx(X(c), Y(r) + 16, t, 44, INK)));
  things.forEach(([r, c, e]) => (s += `<text x="${X(c)}" y="${Y(r) + 22}" font-size="62" text-anchor="middle">${e}</text>`));
  if (arrow) { const [r, c1, c2] = arrow, d = c2 > c1 ? 1 : -1; s += ln(X(c1) + d * 40, Y(r), X(c2) - d * 8, Y(r), INK, 6) + `<polygon points="${X(c2) + d * 12},${Y(r)} ${X(c2) - d * 14},${Y(r) - 15} ${X(c2) - d * 14},${Y(r) + 15}" fill="${INK}"/>`; }
  return svg(cols * 110 + 10, rows * 110 + 10, s, "A grid of lily pads", Math.min(620, cols * 105));
}
const turned = (e, deg, maxw = 150) => svg(200, 200, `<text x="100" y="100" font-size="120" text-anchor="middle" dominant-baseline="central" transform="rotate(${deg} 100 100)">${e}</text>`, "A picture of a toy", maxw);
const arrowAt = (cx, cy, rot, col, label) => `<g transform="rotate(${rot} ${cx} ${cy})">${poly([[cx, cy - 80], [cx + 45, cy - 20], [cx + 16, cy - 20], [cx + 16, cy + 75], [cx - 16, cy + 75], [cx - 16, cy - 20], [cx - 45, cy - 20]], col)}</g>` + tx(cx, cy + 135, label, 40);


/* Extra helpers and pictures for the Year 1 topics. */
const THINGS = [["🍎", "apple"], ["🍌", "banana"], ["🍐", "pear"], ["🍓", "strawberry", "strawberries"], ["🧁", "cake"], ["⭐", "star"], ["🐝", "bee"], ["🐸", "frog"], ["🦆", "duck"], ["🍪", "biscuit"], ["🌸", "flower"], ["🍊", "orange"], ["🎈", "balloon"], ["🚗", "car"], ["🍋", "lemon"], ["🐞", "ladybird"]];
const FRUITS = THINGS.filter((t) => ["apple", "banana", "pear", "strawberry", "orange", "lemon"].includes(t[1]));
const plural = (t) => t[2] || t[1] + "s";
const pl = (n, t) => `${n} ${n === 1 ? t[1] : plural(t)}`;
const an = (w) => (/^[aeiou]/.test(w) ? "an " : "a ") + w;
const ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const small = (pic, w) => (pic.startsWith("<svg") ? pic.replace(/max-width:[\d.]+px/, `max-width:${w}px`) : `<div style="flex:0 1 ${w}px;min-width:0;max-width:${w}px">${pic}</div>`);
const flexPart = (p) => { const m = /^<svg[^>]*max-width:([\d.]+)px/.exec(p); return m ? `<div style="flex:0 1 ${m[1]}px;min-width:0">${p}</div>` : p; };
const flexRow = (parts, gap = 28, align = "center") => `<div style="display:flex;gap:${gap}px;justify-content:center;align-items:${align}">${parts.map(flexPart).join("")}</div>`;
const ring = `<div style="font-size:2.6rem;line-height:1">○</div>`;
const twoNames = () => sample(NAMES, 2);

/* ---------- things to count ---------- */
function emojiList(list, per = 5, size = 62, cross = 0) { // pictures in rows; the last `cross` are crossed out
  const g = size * 1.3, cols = Math.min(list.length, per), rows = Math.ceil(list.length / per);
  let s = "";
  list.forEach((e, i) => {
    const x = g / 2 + (i % per) * g, y = size + Math.floor(i / per) * g;
    s += `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${e}</text>`;
    if (i >= list.length - cross) s += ln(x - size * 0.5, y + size * 0.12, x + size * 0.5, y - size * 0.85, C.coral, 6, 'stroke-linecap="round"');
  });
  return svg(cols * g, rows * g + size * 0.05, s, `${list.length} pictures to count`, Math.min(680, Math.round(cols * g)));
}
const emojiRow = (e, n, per = 5, size = 62, cross = 0) => emojiList(Array(n).fill(e), per, size, cross);
function rowsPic(rows, e) { // rows: [name, how many]; the pictures line up so the rows can be compared
  const g = 62;
  let s = "";
  rows.forEach(([nm, n], r) => { s += tx(8, 52 + r * 80, nm, 34, "var(--ink)", "start"); for (let i = 0; i < n; i++) s += `<text x="${170 + i * g}" y="${56 + r * 80}" font-size="48" text-anchor="middle">${e}</text>`; });
  const W = 150 + Math.max(...rows.map((r) => r[1])) * g;
  return svg(W, rows.length * 80, s, "Two rows of pictures to compare", Math.min(680, W));
}
function platePic(e, n) {
  const cols = Math.min(n, n <= 4 ? 2 : 3), rows = Math.ceil(n / cols);
  let s = `<ellipse cx="150" cy="105" rx="142" ry="98" fill="var(--bg)" stroke="var(--ink)" stroke-width="4"/>`;
  for (let k = 0; k < n; k++) s += `<text x="${150 + ((k % cols) - (cols - 1) / 2) * 74}" y="${105 + (Math.floor(k / cols) - (rows - 1) / 2) * 64 + 19}" font-size="54" text-anchor="middle">${e}</text>`;
  return svg(300, 210, s, `A plate with ${n} things on it`, 200);
}
function groupsPic(counts, col = C.leaf) { // rings with counters in them
  const w = 184;
  let s = "";
  counts.forEach((n, i) => {
    const cx = i * w + w / 2, cols = Math.min(n, n <= 4 ? 2 : 3), rows = Math.ceil(n / cols);
    s += `<ellipse cx="${cx}" cy="96" rx="84" ry="90" fill="var(--bg)" stroke="var(--ink)" stroke-width="4"/>`;
    for (let k = 0; k < n; k++) s += `<circle cx="${cx + ((k % cols) - (cols - 1) / 2) * 44}" cy="${96 + (Math.floor(k / cols) - (rows - 1) / 2) * 44}" r="17" fill="${col}"/>`;
  });
  return svg(counts.length * w, 192, s, "Groups of counters", Math.min(700, counts.length * 132));
}
function frame2(a, b, colA = C.coral, colB = C.sun) { // ten frames with counters in two colours
  const n = a + b, F = Math.max(1, Math.ceil(n / 10)), cw = 44;
  let s = "";
  for (let f = 0; f < F; f++) for (let k = 0; k < 10; k++) {
    const x = 6 + f * (5 * cw + 24) + (k % 5) * cw, y = 6 + Math.floor(k / 5) * cw, i = f * 10 + k;
    s += `<rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"/>`;
    if (i < n) s += `<circle cx="${x + cw / 2}" cy="${y + cw / 2}" r="16" fill="${i < a ? colA : colB}" stroke="${INK}" stroke-width="1.5"/>`;
  }
  return svg(F * (5 * cw + 24) - 12, 2 * cw + 12, s, "Ten frames with counters in two colours", F * 215);
}
function framesGrid(n, col = C.coral, per = 2, F) { // ten frames laid out `per` to a row
  F = F || Math.max(1, Math.ceil(n / 10));
  const cw = 44;
  let s = "";
  for (let f = 0; f < F; f++) for (let k = 0; k < 10; k++) {
    const x = 6 + (f % per) * (5 * cw + 24) + (k % 5) * cw, y = 6 + Math.floor(f / per) * (2 * cw + 20) + Math.floor(k / 5) * cw;
    s += `<rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"/>`;
    if (f * 10 + k < n) s += `<circle cx="${x + cw / 2}" cy="${y + cw / 2}" r="16" fill="${col}"/>`;
  }
  const cols = Math.min(F, per), rows = Math.ceil(F / per);
  return svg(cols * (5 * cw + 24) - 12, rows * (2 * cw + 20) - 8, s, "Ten frames with counters", cols * 215);
}
function numTrack(cells) { // null leaves an empty box
  let s = "";
  cells.forEach((c, i) => { s += `<rect x="${3 + i * 100}" y="3" width="100" height="100" fill="${c === null ? "var(--bg)" : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`; if (c !== null) s += tx(53 + i * 100, 70, c, 46); });
  return svg(cells.length * 100 + 6, 106, s, "A number track with some numbers missing", Math.min(720, cells.length * 92));
}
function hundredPart(start, rows, blanks) { // rows of ten from a hundred square; blanks: {number: letter}
  let s = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < 10; c++) {
    const n = start + r * 10 + c, x = 3 + c * 70, y = 3 + r * 70, bl = blanks[n];
    s += `<rect x="${x}" y="${y}" width="70" height="70" fill="${bl ? "var(--bg)" : "var(--surface)"}" stroke="var(--ink)" stroke-width="3"/>` + (bl ? tx(x + 35, y + 47, bl, 34, C.coral) : tx(x + 35, y + 46, n, 30));
  }
  return svg(706, rows * 70 + 6, s, "Part of a hundred square with two numbers missing", 660);
}
function numLineMarks(min, max, marks) { // a number line with lettered arrows
  const X = (v) => 60 + (880 * (v - min)) / (max - min);
  let s = ln(60, 150, 940, 150);
  for (let v = min; v <= max; v++) s += ln(X(v), 130, X(v), 170);
  s += tx(X(min), 218, min, 38) + tx(X(max), 218, max, 38);
  marks.forEach(([v, t]) => (s += `<circle cx="${X(v)}" cy="42" r="34" fill="${C.sun}" stroke="${INK}" stroke-width="3"/>` + tx(X(v), 56, t, 38, INK) + ln(X(v), 78, X(v), 118, C.coral, 6) + `<polygon points="${X(v) - 13},112 ${X(v) + 13},112 ${X(v)},136" fill="${C.coral}"/>`));
  return svg(1000, 250, s, "A number line with lettered arrows", 760);
}
function domino(a, b) {
  const P = [[], [[1, 1]], [[0, 0], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 0], [2, 0], [0, 2], [2, 2]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]];
  const half = (n, oy) => P[n].map(([c, r]) => `<circle cx="${45 + c * 35}" cy="${oy + 40 + r * 35}" r="13" fill="var(--ink)"/>`).join("");
  return svg(160, 310, `<rect x="5" y="5" width="150" height="300" rx="18" fill="var(--surface)" stroke="var(--ink)" stroke-width="5"/>` + ln(15, 155, 145, 155, C.coral, 4) + half(a, 5) + half(b, 155), `A domino with ${a} dots and ${b} dots`, 110);
}

/* ---------- length, mass and capacity ---------- */
function towers(hs, labels, cols) { // towers of cubes standing on a line
  const u = 40, H = Math.max(...hs) * u + 62, W = hs.length * 150;
  let s = ln(0, H - 46, W, H - 46, "var(--ink)", 4);
  hs.forEach((h, i) => { const x = 55 + i * 150; for (let k = 0; k < h; k++) s += `<rect x="${x}" y="${H - 48 - (k + 1) * u}" width="${u}" height="${u}" fill="${cols[i % cols.length]}" stroke="${INK}" stroke-width="2.5"/>`; s += tx(x + u / 2, H - 8, labels[i], 34); });
  return svg(W, H, s, "Towers of cubes", hs.length * 130);
}
function cubeTall(items) { // items: [emoji, height in cubes]; each object stands next to a tower of cubes
  const u = 40, H = Math.max(...items.map((i) => i[1])) * u + 14;
  let s = "", x = 20;
  items.forEach(([e, h]) => {
    for (let k = 0; k < h; k++) s += `<rect x="${x}" y="${H - 8 - (k + 1) * u}" width="${u}" height="${u}" fill="${C.leaf}" stroke="${INK}" stroke-width="2.5"/>`;
    const fs = h * u * 0.88;
    s += `<text x="${x + u + 14 + fs * 0.55}" y="${H - 8 - h * u * 0.12}" font-size="${fs}" text-anchor="middle">${e}</text>`;
    x += u + 14 + fs * 1.1 + 40;
  });
  return svg(x - 20, H, ln(0, H - 6, x - 20, H - 6, "var(--ink)", 4) + s, "Objects standing next to towers of cubes", Math.min(620, x - 20));
}
function sizePair(e1, s1, e2, s2) { // two pictures of different heights on the ground
  return svg(520, 240, ln(0, 226, 520, 226, "var(--ink)", 4) + `<text x="140" y="${222 - s1 * 0.1}" font-size="${s1}" text-anchor="middle">${e1}</text><text x="380" y="${222 - s2 * 0.1}" font-size="${s2}" text-anchor="middle">${e2}</text>`, "Two things of different heights", 420);
}
function sticks(lens, vert, cols) { // lettered sticks; vert: standing up, else lying down
  const n = lens.length, L = "ABCD";
  let s = "";
  if (vert) { s = ln(0, 300, n * 130, 300, "var(--ink)", 4); lens.forEach((l, i) => (s += `<rect x="${45 + i * 130}" y="${298 - l * 30}" width="40" height="${l * 30}" rx="8" fill="${cols[i]}" stroke="${INK}" stroke-width="3"/>` + tx(65 + i * 130, 344, L[i], 36))); return svg(n * 130, 354, s, "Sticks of different heights", n * 115); }
  lens.forEach((l, i) => (s += tx(22, 48 + i * 74, L[i], 36) + `<rect x="60" y="${18 + i * 74}" width="${l * 56}" height="38" rx="8" fill="${cols[i]}" stroke="${INK}" stroke-width="3"/>`));
  return svg(70 + Math.max(...lens) * 56, n * 74, s, "Sticks of different lengths", 560);
}
function unitBar(n, col, unit) { // an object n units long lying above a row of cubes or paper clips
  const u = 64;
  let s = `<rect x="4" y="6" width="${n * u}" height="44" rx="${unit === "clip" ? 22 : 8}" fill="${col}" stroke="${INK}" stroke-width="3"/>`;
  for (let k = 0; k < n; k++) s += unit === "clip" ? `<rect x="${9 + k * u}" y="72" width="${u - 10}" height="26" rx="13" fill="none" stroke="${INK}" stroke-width="4"/><rect x="${17 + k * u}" y="79" width="${u - 30}" height="12" rx="6" fill="none" stroke="${INK}" stroke-width="2.5"/>` : `<rect x="${4 + k * u}" y="64" width="${u}" height="48" fill="${C.sun}" stroke="${INK}" stroke-width="2.5"/>`;
  return svg(n * u + 8, 118, s, "An object lying above a row of equal units", Math.min(660, n * 68));
}
function twoOnCubes(a, b, c1, c2) { // two objects lying above one row of cubes
  const u = 60, n = a + b + 1;
  let s = `<rect x="4" y="6" width="${a * u}" height="44" rx="8" fill="${c1}" stroke="${INK}" stroke-width="3"/><rect x="${4 + (a + 1) * u}" y="6" width="${b * u}" height="44" rx="8" fill="${c2}" stroke="${INK}" stroke-width="3"/>`;
  for (let k = 0; k < n; k++) s += `<rect x="${4 + k * u}" y="62" width="${u}" height="48" fill="${C.sun}" stroke="${INK}" stroke-width="2.5"/>`;
  return svg(n * u + 8, 116, s, "Two objects lying above a row of cubes", Math.min(680, n * 62));
}
function cubeBalance(es, n) { // a level balance: objects on the left, n cubes on the right
  let s = `<rect x="20" y="150" width="460" height="14" rx="6" fill="#B07A3B" stroke="${INK}" stroke-width="2"/><polygon points="250,164 215,226 285,226" fill="#D9A04E" stroke="${INK}" stroke-width="3"/>`;
  es.forEach((e, i) => (s += `<text x="${es.length === 1 ? 120 : 75 + i * 90}" y="142" font-size="${es.length === 1 ? 84 : 72}" text-anchor="middle">${e}</text>`));
  for (let k = 0; k < n; k++) s += `<rect x="${300 + (k % 4) * 38}" y="${150 - 38 * (Math.floor(k / 4) + 1)}" width="38" height="38" fill="${C.sky}" stroke="${INK}" stroke-width="2.5"/>`;
  return svg(500, 232, s, "A level balance with cubes on one side", 380);
}
function massRows(items) { // rows: an object, an equals sign and the cubes that balance it
  let s = "";
  items.forEach(([e, n], r) => { const y = r * 84; s += `<text x="44" y="${y + 62}" font-size="58" text-anchor="middle">${e}</text>` + tx(112, y + 58, "=", 44); for (let k = 0; k < n; k++) s += `<rect x="${150 + k * 46}" y="${y + 20}" width="46" height="46" fill="${C.sky}" stroke="${INK}" stroke-width="2.5"/>`; });
  return svg(150 + Math.max(...items.map((i) => i[1])) * 46 + 6, items.length * 84, s, "Objects and the cubes that balance them", 480);
}
function glass(f) { // 0 empty, 1 nearly empty, 2 nearly full, 3 full
  const lv = [0, 0.18, 0.8, 0.97][f], y = 170 - 160 * lv, xl = 35 - (15 * (170 - y)) / 160;
  return svg(140, 180, (lv ? `<polygon points="${xl},${y} ${140 - xl},${y} 105,170 35,170" fill="#F4A93B"/>` : "") + `<path d="M20 10 L35 170 L105 170 L120 10" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/>`, "A glass", 84);
}

/* ---------- money ---------- */
function dotCounters(vals) { // round counters with dots: one dot is worth 1
  let s = "";
  vals.forEach((v, i) => {
    const cx = 60 + i * 130, cols = v > 5 ? 2 : 1, rows = v / cols;
    s += `<circle cx="${cx}" cy="60" r="54" fill="var(--surface)" stroke="var(--ink)" stroke-width="4"/>`;
    for (let k = 0; k < v; k++) s += `<circle cx="${cx + ((k % cols) - (cols - 1) / 2) * 22}" cy="${60 + (Math.floor(k / cols) - (rows - 1) / 2) * 18}" r="6.5" fill="var(--ink)"/>`;
  });
  return svg(vals.length * 130 - 10, 120, s, "Counters with dots on them", vals.length * 110);
}
function coinFrame(v, k) { // k coins of value v in a ten frame
  const col = v >= 100 ? ["#E8C24A", "#A87A12"] : v >= 5 ? ["#D5DBDF", "#7F8C93"] : ["#C97B4A", "#8A4B25"];
  let s = "";
  for (let i = 0; i < 10; i++) { const x = 4 + (i % 5) * 110, y = 4 + Math.floor(i / 5) * 110; s += `<rect x="${x}" y="${y}" width="110" height="110" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>`; if (i < k) s += `<circle cx="${x + 55}" cy="${y + 55}" r="42" fill="${col[0]}" stroke="${col[1]}" stroke-width="5"/>` + tx(x + 55, y + 66, v >= 100 ? "£" + v / 100 : v + "p", 30, INK); }
  return svg(558, 228, s, "Coins in a ten frame", 430);
}
const oneCoin = (v, w = 92) => coins([v], v >= 500 ? 2 : 1, v >= 500 ? Math.round(w * 1.7) : w);

/* ---------- shapes and fractions ---------- */
const flat1 = (name, p, maxw = 170) => (name === "circle" ? svg(200, 200, `<circle cx="100" cy="100" r="84" fill="${PAL[p % 6][0]}" stroke="var(--ink)" stroke-width="4"/>`, "A flat shape", maxw) : flatPic(name, p, maxw));
function glyphGrid(kinds, cols, per = 5) { // small shapes in rows
  let s = "";
  kinds.forEach((k, i) => (s += glyph(k, 55 + (i % per) * 104, 92 + Math.floor(i / per) * 104, cols[i])));
  return svg(Math.min(kinds.length, per) * 104 + 6, Math.ceil(kinds.length / per) * 104, s, "Some flat shapes", Math.min(kinds.length, per) * 96);
}
function cutPic(kind, col) { // a shape cut into parts by straight lines
  const L = (a, b, c, d) => ln(a, b, c, d, "var(--ink)", 4), circ = `<circle cx="100" cy="100" r="84" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`, rect = `<rect x="14" y="40" width="172" height="120" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`, sq = `<rect x="25" y="25" width="150" height="150" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`, tri = poly([[100, 20], [185, 172], [15, 172]], col);
  const body = {
    c2e: circ + L(100, 16, 100, 184), c2u: circ + L(60, 26, 60, 174), c4e: circ + L(100, 16, 100, 184) + L(16, 100, 184, 100), c4u: circ + L(60, 26, 60, 174) + L(16, 100, 184, 100), c3: circ + L(70, 22, 70, 178) + L(130, 22, 130, 178),
    r2e: rect + L(100, 40, 100, 160), r2u: rect + L(62, 40, 62, 160), r4e: rect + L(57, 40, 57, 160) + L(100, 40, 100, 160) + L(143, 40, 143, 160), r4u: rect + L(40, 40, 40, 160) + L(70, 40, 70, 160) + L(100, 40, 100, 160), r3e: rect + L(71, 40, 71, 160) + L(129, 40, 129, 160),
    s2e: sq + L(25, 25, 175, 175), s4e: sq + L(100, 25, 100, 175) + L(25, 100, 175, 100), t2e: tri + L(100, 20, 100, 172), t2u: tri + L(100, 20, 140, 172),
  }[kind];
  return svg(200, 200, body, "A shape cut into parts", 150);
}
function shadeGrid(r, c, n, col) { // a grid of squares with n coloured in
  const sh = shaded(r * c, n);
  let s = "";
  for (let i = 0; i < r * c; i++) s += `<rect x="${4 + (i % c) * 60}" y="${4 + Math.floor(i / c) * 60}" width="60" height="60" fill="${sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="3"/>`;
  return svg(c * 60 + 8, r * 60 + 8, s, "A shape made of squares with some coloured in", c * 46);
}
function coverPic(kind, col) { // a shape with part of it hidden behind a card
  const shape = { right: `<rect x="30" y="45" width="210" height="110" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`, curve: `<circle cx="140" cy="100" r="86" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`, point: poly([[26, 100], [250, 30], [250, 170]], col) }[kind];
  return svg(310, 200, shape + `<rect x="118" y="8" width="184" height="184" rx="12" fill="#EFE7D3" stroke="var(--ink)" stroke-width="4"/>` + tx(210, 122, "?", 70, "#9C8F6B"), "A shape partly hidden behind a card", 300);
}
function pathGrid(f, s2, dir) { // a path: f squares forwards (up the page), then s2 squares to the left or right
  const d = dir === "left" ? -1 : 1, u = 80, x0 = dir === "left" ? s2 * u + 4 : 4, y0 = f * u + 4;
  const cell = (cx, cy, e) => `<rect x="${x0 + cx * u}" y="${y0 - cy * u}" width="${u}" height="${u}" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + (e ? `<text x="${x0 + cx * u + u / 2}" y="${y0 - cy * u + 58}" font-size="52" text-anchor="middle">${e}</text>` : "");
  let s = cell(0, 0, "🧒");
  for (let k = 1; k <= f; k++) s += cell(0, k, "");
  for (let k = 1; k <= s2; k++) s += cell(d * k, f, k === s2 ? "🏠" : "");
  return svg((s2 + 1) * u + 8, (f + 1) * u + 8, s, "A path of squares from a child to a house", Math.min(520, (s2 + 1) * 74));
}


/* Year 1: Place value within 10 and 20; Addition and subtraction within 10 and 20 */
const pwPick = (w, l, r, u) => partWhole(u === "w" ? "?" : w, u === "l" ? "?" : l, u === "r" ? "?" : r, u);
const DOTS = [["🟡", "yellow"], ["🔵", "blue"], ["🔴", "red"], ["🟢", "green"]];

addTest({
  id: "place-value-10", o: 1, name: "Place value within 10",
  blurb: "Counting, reading and comparing numbers to 10.",
  skills: [
    { n: "Count objects", d: "How many are there?", h: "Point to each one as you count. Say one number for each.", g() {
      const t = pick(THINGS), n = R(3, 10);
      return { p: [`How many ${plural(t)} are there?`], pic: emojiRow(t[0], n), a: fill(["There are", B(n, 2), plural(t) + "."]), steps: ["Count each one once.", `Count: ${range(1, n).join(", ")}.`, `There are ${n} ${plural(t)}.`], ans: String(n) };
    } },
    { n: "Count one kind", d: "Find them, then count", h: "Only count the ones the question asks for.", g() {
      const [a, b, c] = sample(FRUITS, 3), na = R(2, 5), nb = R(1, 4), nc = R(1, 3);
      return { p: [`How many ${plural(a)} are there?`], pic: emojiList(shuffle([...Array(na).fill(a[0]), ...Array(nb).fill(b[0]), ...Array(nc).fill(c[0])]), 4), a: fill(["There are", B(na, 2), plural(a) + "."]), steps: [`Look for the ${plural(a)}. Do not count the other fruit.`, `Count them: ${range(1, na).join(", ")}.`, `There are ${na} ${plural(a)}.`], ans: String(na) };
    } },
    { n: "Number words", d: "Read numbers in words", h: "Say each word out loud. Which one is the number?", g() {
      const n = R(1, 10), others = sample(range(1, 10).filter((x) => x !== n), 3);
      return { p: [`Which card shows the number ${n}?`], a: mc(words(n), others.map(words), 4), steps: [`Say the number ${n} out loud.`, `The word for ${n} is ${words(n)}.`] };
    } },
    { n: "Fewer and more", d: "Compare two groups", h: "Count each group. The smaller number is fewer.", g() {
      const t = pick(THINGS), [x, y] = sample(range(1, 6), 2), few = Math.random() < 0.5, want = few ? Math.min(x, y) : Math.max(x, y);
      return { p: [`Which plate has ${few ? "fewer" : "more"} ${plural(t)}?`], a: choice([platePic(t[0], x), platePic(t[0], y)], x === want ? 0 : 1, 2), steps: [`One plate has ${x}. The other plate has ${y}.`, `${Math.min(x, y)} is less than ${Math.max(x, y)}.`, `The plate with ${want} has ${few ? "fewer" : "more"}.`], ans: `the plate with ${want}` };
    } },
    { n: "Greatest and smallest", d: "Compare numbers", h: "Think about counting. Numbers you say later are greater.", g() {
      const nums = sample(range(0, 10), 4), big = Math.random() < 0.5, ans = big ? Math.max(...nums) : Math.min(...nums);
      return { p: [`Which is the ${big ? "greatest" : "smallest"} number?`], a: choice(nums.map(String), nums.indexOf(ans), 4), steps: [`The numbers are ${nums.join(", ")}.`, big ? "The greatest number is the one you say last when you count." : "The smallest number is the one you say first when you count.", `The ${big ? "greatest" : "smallest"} number is ${ans}.`] };
    } },
    { n: "Number tracks", d: "Count on and count back", h: "Do the numbers go up or down? Keep counting the same way.", g() {
      const up = Math.random() < 0.5, s0 = up ? R(0, 5) : R(5, 10), seq = range(0, 5).map((i) => s0 + (up ? i : -i)), [i, j] = pick([[2, 3], [3, 4], [4, 5], [2, 4], [3, 5], [2, 5]]);
      return { p: ["Complete the number track.", "Write the missing numbers in order."], pic: numTrack(seq.map((v, k) => (k === i || k === j ? null : v))), a: fill([B(seq[i], 2), "and", B(seq[j], 2)]), steps: [`The numbers go ${up ? "up" : "down"} by 1 each time.`, `${up ? "Count on" : "Count back"}: ${seq.join(", ")}.`, `The missing numbers are ${seq[i]} and ${seq[j]}.`], ans: `${seq[i]} and ${seq[j]}` };
    } },
    { n: "One more, one less", d: "The number before and after", h: "One more is the next number when you count. One less is the number before.", g() {
      const a = R(1, 9), b = R(1, 9);
      return { p: ["Complete the sentences."], a: fill([`One more than ${a} is`, B(a + 1, 2)], ["One less than", B(b + 1, 2), `is ${b}`]), steps: [`One more means count on 1: ${a}, ${a + 1}.`, `One less than the number is ${b}, so the number is one more than ${b}.`, `One more than ${b} is ${b + 1}.`], ans: `${a + 1} and ${b + 1}` };
    } },
    { n: "Greater than, less than", d: "Write a number that fits", h: "Greater means bigger. Less means smaller.", g() {
      const a = R(2, 9), b = R(2, 9);
      return { p: ["Write a number to complete each sentence."], a: fill([`${a} is greater than`, B([a - 1, ...range(0, a - 2)], 2)], [B([b - 1, ...range(0, b - 2)], 2), `is less than ${b}`]), steps: [`${a} is greater than any number that comes before it: ${range(0, a - 1).join(", ")}.`, `The numbers less than ${b} are ${range(0, b - 1).join(", ")}.`, `One answer is ${a - 1} and ${b - 1}.`], ans: `a number less than ${a}, and a number less than ${b}` };
    } },
    { n: "Number lines", d: "Read the arrow", h: "Each mark is 1 more. Count along from 0.", g() {
      const v = R(1, 9);
      return { p: ["What number is the arrow pointing to?"], pic: numLine({ min: 0, max: 10, step: 1, labels: [[0, 0], [10, 10]], arrow: v }), a: fill([B(v, 2)]), steps: ["Each mark is 1 more.", `Count the marks from 0: ${range(0, v).join(", ")}.`, `The arrow is pointing to ${v}.`] };
    } },
  ],
});

addTest({
  id: "addition-subtraction-10", o: 2, name: "Addition and subtraction within 10",
  blurb: "Parts and wholes, number bonds, adding and taking away to 10.",
  skills: [
    { n: "Two groups", d: "How many altogether?", h: "Count each colour. Then count them all.", g() {
      const [c1, c2] = sample(DOTS, 2), a = R(2, 6), b = R(2, Math.min(6, 10 - a));
      return { p: ["Complete the sentences."], pic: emojiList([...Array(a).fill(c1[0]), ...Array(b).fill(c2[0])], 10, 54), a: fill(["There are", B(a, 2), `${c1[1]} counters.`], ["There are", B(b, 2), `${c2[1]} counters.`], ["There are", B(a + b, 2), "counters altogether."]), steps: [`Count the ${c1[1]} counters: ${a}.`, `Count the ${c2[1]} counters: ${b}.`, `${a} + ${b} = ${a + b}, so there are ${a + b} altogether.`], ans: `${a}, ${b} and ${a + b}` };
    } },
    { n: "Part-whole models", d: "Find the missing number", h: "The two parts make the whole.", g() {
      const w = R(4, 10), l = R(1, w - 1), r = w - l, u = pick(["w", "l", "r"]);
      return { p: ["Complete the part-whole model."], pic: pwPick(w, l, r, u), a: fill([B(u === "w" ? w : u === "l" ? l : r, 2)]), steps: u === "w" ? ["The two parts make the whole.", `${l} + ${r} = ${w}.`, `The whole is ${w}.`] : [`The whole is ${w}. One part is ${u === "l" ? r : l}.`, `${w} − ${u === "l" ? r : l} = ${u === "l" ? l : r}.`, `The missing part is ${u === "l" ? l : r}.`] };
    } },
    { n: "Ways to make a number", d: "Which pairs work?", h: "Add the two numbers. Do they make the whole?", g() {
      const w = R(5, 10), good = sample(range(0, w), 2), bad = sample(range(1, w - 1), 2), opts = shuffle([...good.map((x) => [x, w - x]), [bad[0], w - bad[0] + 1], [bad[1] + 1, w - bad[1] + 1]]);
      return { p: [`Which pairs of numbers make ${w}?`], a: picks(opts.map(([x, y]) => `${x} and ${y}`), opts.map(([x, y], i) => (x + y === w ? i : -1)).filter((i) => i >= 0), 2), steps: [...opts.map(([x, y]) => `${x} + ${y} = ${x + y}${x + y === w ? "" : `, not ${w}`}.`)], ans: opts.filter(([x, y]) => x + y === w).map(([x, y]) => `${x} and ${y}`).join("; ") };
    } },
    { n: "Bonds to 10", d: "Use a ten frame", h: "Count each colour. The frame holds 10.", g() {
      const a = R(1, 9), b = 10 - a;
      return { p: ["Complete the number sentence to match the ten frame."], pic: frame2(a, b), a: fill([`10 = ${a} +`, B(b, 2)]), steps: [`There are ${a} red counters.`, `There are ${b} yellow counters.`, `10 = ${a} + ${b}.`], ans: String(b) };
    } },
    { n: "Take away", d: "Count what is crossed out", h: "Crossed out means taken away. Count what is left.", g() {
      const t = pick(THINGS), n = R(4, 9), k = R(1, n - 1);
      return { p: ["Complete the subtraction to match the picture."], pic: emojiRow(t[0], n, 10, 56, k), a: fill([`${n} −`, B(k, 2), "=", B(n - k, 2)]), steps: [`There are ${n} ${plural(t)} to start with.`, `${k} ${k === 1 ? "is" : "are"} crossed out, so take away ${k}.`, `${n} − ${k} = ${n - k}.`], ans: `${n} − ${k} = ${n - k}` };
    } },
    { n: "Add more", d: "A number story", h: "Getting more means add. Count on from the first number.", g() {
      const t = pick(THINGS), nm = pick(NAMES), a = R(2, 7), b = R(1, Math.min(4, 10 - a));
      return { p: [`${nm} has ${pl(a, t)}.`, `${nm} gets ${b} more.`, `How many ${plural(t)} does ${nm} have now?`], pic: emojiRow(t[0], a, 10, 56), a: fill([B(a + b, 2)]), steps: ["Getting more means add.", `Count on ${b} from ${a}: ${range(a + 1, a + b).join(", ")}.`, `${a} + ${b} = ${a + b}.`] };
    } },
    { n: "How many are left?", d: "A number story", h: "Going away means take away. Count back.", g() {
      const a = R(4, 10), b = R(1, Math.min(5, a - 1));
      return { p: [`There are ${a} frogs on the log.`, `${b === 1 ? "1 frog jumps" : `${b} frogs jump`} off the log.`, "How many frogs are left?"], pic: emojiRow("🐸", a, 10, 56), a: fill([B(a - b, 2)]), steps: ["Jumping off means take away.", `Count back ${b} from ${a}: ${range(1, b).map((i) => a - i).join(", ")}.`, `${a} − ${b} = ${a - b}.`] };
    } },
    { n: "Domino facts", d: "Addition both ways round", h: "Count the dots on each half. You can add them in any order.", g() {
      const a = R(1, 6), b = R(1, 6);
      return { p: ["Complete the additions to match the domino."], pic: domino(a, b), a: fill([`${a} +`, B(b, 1), "=", B(a + b, 2)], [B(a + b, 2), `= ${b} +`, B(a, 1)]), steps: [`The domino has ${a} ${a === 1 ? "dot" : "dots"} and ${b} ${b === 1 ? "dot" : "dots"}.`, `${a} + ${b} = ${a + b}.`, `You can also write ${a + b} = ${b} + ${a}.`], ans: `${a} + ${b} = ${a + b} and ${a + b} = ${b} + ${a}` };
    } },
    { n: "Number line subtraction", d: "Jump back", h: "Start at the first number. Jump back one at a time.", g() {
      const nm = pick(NAMES), a = R(6, 10), b = R(2, 5);
      return { p: [`${nm} has ${a} sweets.`, `${nm} eats ${b} sweets.`, "Use the number line to find how many sweets are left."], pic: numLine({ min: 0, max: 10, step: 1, labels: range(0, 10).map((v) => [v, v]) }), a: fill([B(a - b, 2)]), steps: [`Start at ${a} on the number line.`, `Jump back ${b}: ${range(1, b).map((i) => a - i).join(", ")}.`, `${a} − ${b} = ${a - b}.`] };
    } },
  ],
});

addTest({
  id: "place-value-20", o: 4, name: "Place value within 20",
  blurb: "Tens and ones, number tracks and comparing numbers to 20.",
  skills: [
    { n: "Count to 20", d: "Ten and some more", h: "Start at 10 for the full group. Then count on.", g() {
      const t = pick(THINGS), n = R(11, 20);
      return { p: [`How many ${plural(t)} are there?`], pic: flexRow([emojiRow(t[0], 10, 5, 50), emojiRow(t[0], n - 10, 5, 50)], 44, "flex-start"), a: fill(["There are", B(n, 2), plural(t) + "."]), steps: ["The big group has 10.", `Count on from 10: ${range(11, n).join(", ")}.`, `There are ${n} ${plural(t)}.`], ans: String(n) };
    } },
    { n: "Numbers and pictures", d: "Match them up", h: "A full ten frame or a long rod is 10. Then count the ones.", g() {
      const nums = sample(range(11, 19), 3), ord = shuffle([0, 1, 2]);
      return { p: ["Match the pictures to the numbers."], a: match(nums.map((n, i) => small(i % 2 ? base10(1, n - 10) : framesGrid(n, C.coral, 1, 2), i % 2 ? 110 : 130)), ord.map((i, k) => (k % 2 ? words(nums[i]) : String(nums[i]))), nums.map((_, i) => ord.indexOf(i))), steps: nums.map((n) => `1 ten and ${n - 10} ${n === 11 ? "one" : "ones"} is ${n} (${words(n)}).`) };
    } },
    { n: "Part-whole models", d: "Ten and ones", h: "Numbers from 11 to 19 are 10 and some ones.", g() {
      const n = R(11, 19), u = pick(["w", "r", "r"]);
      return { p: ["Complete the part-whole model."], pic: pwPick(n, 10, n - 10, u), a: fill([B(u === "w" ? n : n - 10, 2)]), steps: u === "w" ? ["The two parts make the whole.", `10 + ${n - 10} = ${n}.`, `The whole is ${n}.`] : [`${n} is 1 ten and ${n - 10} ${n === 11 ? "one" : "ones"}.`, `${n} = 10 + ${n - 10}.`, `The missing part is ${n - 10}.`] };
    } },
    { n: "Number tracks", d: "Count on and back to 20", h: "Do the numbers go up or down? Keep counting the same way.", g() {
      const up = Math.random() < 0.5, s0 = up ? R(4, 13) : R(12, 20), seq = range(0, 7).map((i) => s0 + (up ? i : -i)), bl = pick([[2, 4, 5], [3, 5, 6], [2, 5, 7], [4, 6, 7], [3, 4, 7]]);
      return { p: ["Complete the number track.", "Write the missing numbers in order."], pic: numTrack(seq.map((v, k) => (bl.includes(k) ? null : v))), a: fill([B(seq[bl[0]], 2), ",", B(seq[bl[1]], 2), ",", B(seq[bl[2]], 2)]), steps: [`The numbers go ${up ? "up" : "down"} by 1 each time.`, `${up ? "Count on" : "Count back"}: ${seq.join(", ")}.`, `The missing numbers are ${bl.map((k) => seq[k]).join(", ")}.`], ans: bl.map((k) => seq[k]).join(", ") };
    } },
    { n: "One more, one less", d: "Numbers in words", h: "One more is the next number. One less is the number before.", g() {
      const a = R(11, 18), b = R(11, 19);
      return { p: ["Complete the sentences."], a: fill([B(a + 1, 2), `is one more than ${words(a)}.`], [`${b} is one less than`, B(b + 1, 2)]), steps: [`${cap(words(a))} is ${a}. One more than ${a} is ${a + 1}.`, `${b} is one less than the number, so the number is one more than ${b}.`, `One more than ${b} is ${b + 1}.`], ans: `${a + 1} and ${b + 1}` };
    } },
    { n: "Compare numbers", d: "Less than, greater than, equal", h: "Work out each number first. Then compare them.", g() {
      const x = R(8, 20), y = Math.random() < 0.25 ? x : R(8, 20);
      return { p: ["Which sign makes this correct?"], pic: flexRow([small(tenFrames(x, C.coral, 2), 230), ring, small(base10(Math.floor(y / 10), y % 10), y >= 20 ? 90 : 150)], 30), a: cmp(x, y), steps: [`The first number is ${x}.`, `The second number is ${y}.`, `${x} is ${cmpWord(x, y)} ${y}.`] };
    } },
    { n: "Number lines", d: "From 10 to 20", h: "Each mark is 1 more. Count on from 10.", g() {
      const v = R(11, 19);
      return { p: ["What number is the arrow pointing to?"], pic: numLine({ min: 10, max: 20, step: 1, labels: [[10, 10], [20, 20]], arrow: v }), a: fill([B(v, 2)]), steps: ["Each mark is 1 more.", `Count the marks from 10: ${range(10, v).join(", ")}.`, `The arrow is pointing to ${v}.`] };
    } },
    { n: "Order numbers", d: "Smallest to greatest", h: "Find the smallest number first. Then the next smallest.", g() {
      const nums = sample(range(5, 20), 4), ans = range(0, 3).sort((i, j) => nums[i] - nums[j]);
      return { p: ["Put the numbers in order.", "Start with the smallest number."], a: order(nums.map(String), ans, ["smallest", "greatest"]), steps: [`The smallest number is ${nums[ans[0]]}.`, `The greatest number is ${nums[ans[3]]}.`, `In order: ${ans.map((i) => nums[i]).join(", ")}.`] };
    } },
    { n: "Mystery number", d: "Greater than and less than", h: "Find the numbers that come between the two numbers.", g() {
      const nm = pick(NAMES), lo = R(8, 16), hi = lo + 3;
      return { p: [`${nm} says, "My number is less than ${hi} but greater than ${lo}."`, `What could ${nm}'s number be?`], a: fill([B([lo + 1, lo + 2], 2)]), steps: [`Greater than ${lo} means it comes after ${lo}.`, `Less than ${hi} means it comes before ${hi}.`, `It could be ${lo + 1} or ${lo + 2}.`], ans: `${lo + 1} or ${lo + 2}` };
    } },
  ],
});

addTest({
  id: "addition-subtraction-20", o: 5, name: "Addition and subtraction within 20",
  blurb: "Counting on, number bonds, doubles and taking away to 20.",
  skills: [
    { n: "Count on from 10", d: "Add some more", h: "Start at 10. Count on one for each extra button.", g() {
      const nm = pick(NAMES), b = R(2, 9);
      return { p: [`${nm} has 10 buttons.`, `${nm} adds ${b} more buttons.`, `How many buttons does ${nm} have in total?`], pic: flexRow([emojiRow("🔵", 10, 5, 48), emojiRow("🟡", b, 5, 48)], 44, "flex-start"), a: fill([B(10 + b, 2)]), steps: ["Start at 10 and count on.", `Count on ${b}: ${range(11, 10 + b).join(", ")}.`, `10 + ${b} = ${10 + b}.`] };
    } },
    { n: "Use a fact you know", d: "Add ones to a teen number", h: "Add the ones first. Then put the ten back.", g() {
      const a = R(1, 6), b = R(1, 8 - a);
      return { p: ["Complete the number sentences."], pic: frame2(10 + a, b, C.sun, C.coral), a: fill([`${a} + ${b} =`, B(a + b, 2)], [`1${a} + ${b} =`, B(10 + a + b, 2)]), steps: [`${a} + ${b} = ${a + b}.`, `1${a} is 10 more than ${a}, so the answer is 10 more.`, `1${a} + ${b} = ${10 + a + b}.`], ans: `${a + b} and ${10 + a + b}` };
    } },
    { n: "Match the additions", d: "Find equal totals", h: "Work out each addition. Match the ones with the same answer.", g() {
      const tots = sample(range(12, 20), 3), ord = shuffle([0, 1, 2]), L = tots.map((t) => { const x = R(2, 5); return [t - x, x]; }), Rr = tots.map((t) => { const x = R(6, 9); return [t - x, x]; });
      return { p: ["Match the additions that have the same total."], a: match(L.map(([x, y]) => `${x} + ${y}`), ord.map((i) => `${Rr[i][0]} + ${Rr[i][1]}`), tots.map((_, i) => ord.indexOf(i))), steps: tots.map((t, i) => `${L[i][0]} + ${L[i][1]} = ${t} and ${Rr[i][0]} + ${Rr[i][1]} = ${t}.`) };
    } },
    { n: "Bonds to 10 and 20", d: "Use one to find the other", h: "If you know the bond to 10, the bond to 20 has the same missing part.", g() {
      const a = R(1, 9);
      return { p: ["Complete the number sentences.", "Use the ten frames to help."], pic: frame2(10 + a, 10 - a, C.sun, C.coral), a: fill([`10 = ${a} +`, B(10 - a, 2)], [`20 = 1${a} +`, B(10 - a, 2)]), steps: [`${a} and ${10 - a} make 10.`, `1${a} is 10 more than ${a}, and 20 is 10 more than 10.`, `So 1${a} and ${10 - a} make 20.`], ans: `${10 - a} and ${10 - a}` };
    } },
    { n: "Doubles", d: "Add a number to itself", h: "Double means two lots of the same number.", g() {
      const n = R(1, 10);
      return { p: [`What is double ${n}?`], pic: flexRow([small(tenFrames(n, C.violet, 1), 215), small(tenFrames(n, C.violet, 1), 215)], 30), a: fill([`Double ${n} is`, B(2 * n, 2)]), steps: ["Double means add the number to itself.", `${n} + ${n} = ${2 * n}.`, `Double ${n} is ${2 * n}.`], ans: String(2 * n) };
    } },
    { n: "Take away from a teen number", d: "A number story", h: "Eating some means take away. Count back or cross them out.", g() {
      const nm = pick(NAMES), a = R(12, 19), b = R(3, 9);
      return { p: [`${nm} has ${a} strawberries.`, `${nm} eats ${b} strawberries.`, "How many strawberries are left?"], pic: emojiRow("🍓", a, 10, 48), a: fill([B(a - b, 2)]), steps: ["Eating some means take away.", `Count back ${b} from ${a}: ${range(1, b).map((i) => a - i).join(", ")}.`, `${a} − ${b} = ${a - b}.`] };
    } },
    { n: "Number line subtraction", d: "Jump back from 20", h: "Start at the first number. Jump back one at a time.", g() {
      const a = pick([20, 20, R(16, 19)]), b = R(2, a - 11);
      return { p: [`Use the number line to work out ${a} − ${b}`], pic: numLine({ min: 10, max: 20, step: 1, labels: range(10, 20).map((v) => [v, v]) }), a: fill([`${a} − ${b} =`, B(a - b, 2)]), steps: [`Start at ${a} on the number line.`, `Jump back ${b}: ${range(1, b).map((i) => a - i).join(", ")}.`, `${a} − ${b} = ${a - b}.`], ans: String(a - b) };
    } },
    { n: "How many more? How many fewer?", d: "Find the difference", h: "Line them up. Count the extra ones.", g() {
      const t = pick(THINGS), [n1, n2] = twoNames(), x = R(5, 9), y = R(2, x - 1), few = Math.random() < 0.5;
      return { p: ["Complete the sentence."], pic: rowsPic([[n1, x], [n2, y]], t[0]), a: fill(few ? [`${n2} has`, B(x - y, 2), `fewer ${plural(t)} than ${n1}.`] : [`${n1} has`, B(x - y, 2), `more ${plural(t)} than ${n2}.`]), steps: [`${n1} has ${x}. ${n2} has ${y}.`, `Find the difference: ${x} − ${y} = ${x - y}.`, few ? `${n2} has ${x - y} fewer than ${n1}.` : `${n1} has ${x - y} more than ${n2}.`], ans: String(x - y) };
    } },
    { n: "Fact families", d: "Add, then subtract", h: "Make 10 first. Then add the rest.", g() {
      const a = R(6, 9), b = R(11 - a, 9);
      return { p: ["Complete the number sentences."], pic: frame2(a, b, C.sky, C.violet), a: fill([`${a} + ${b} =`, B(a + b, 2)], [`${a + b} − ${b} =`, B(a, 2)]), steps: [`Make 10 first: ${a} + ${10 - a} = 10.`, `Then add the other ${b - (10 - a)}: ${a} + ${b} = ${a + b}.`, `${a}, ${b} and ${a + b} go together, so ${a + b} − ${b} = ${a}.`], ans: `${a + b} and ${a}` };
    } },
    { n: "How many went away?", d: "Find the missing number", h: "Start with how many there were. Take away how many are left.", g() {
      const a = R(11, 19), k = R(2, 8), c = a - k;
      return { p: [`First there were ${a} birds.`, "Then some birds flew away.", `Now there are ${c} birds.`, "How many birds flew away?"], pic: emojiRow("🐦", c, 10, 48), a: fill([B(k, 2), "birds flew away."]), steps: [`There were ${a} birds. Now there are ${c}.`, `${a} − ${c} = ${k}.`, `${k} birds flew away.`], ans: String(k) };
    } },
  ],
});


/* Year 1: Place value within 50 and 100; Multiplication and division; Fractions */
const tensList = (t) => range(1, t).map((i) => i * 10).join(", ");
const onesW = (o) => `${o} ${o === 1 ? "one" : "ones"}`;
function trackSkill(lo, hi, len, blanksSets) { // a number track counting on or back with boxes to fill
  const up = Math.random() < 0.5, s0 = up ? R(lo, hi - len + 1) : R(lo + len - 1, hi), seq = range(0, len - 1).map((i) => s0 + (up ? i : -i)), bl = pick(blanksSets), row = [];
  bl.forEach((k, i) => { if (i) row.push(","); row.push(B(seq[k], 3)); });
  return { p: ["Complete the number track.", "Write the missing numbers in order."], pic: numTrack(seq.map((v, k) => (bl.includes(k) ? null : v))), a: fill(row), steps: [`The numbers go ${up ? "up" : "down"} by 1 each time.`, `${up ? "Count on" : "Count back"}: ${seq.join(", ")}.`, `The missing numbers are ${bl.map((k) => seq[k]).join(" and ")}.`], ans: bl.map((k) => seq[k]).join(", ") };
}

addTest({
  id: "place-value-50", o: 6, name: "Place value within 50",
  blurb: "Counting in tens and ones, number lines and one more, one less to 50.",
  skills: [
    { n: "Count in tens", d: "Rows of ten", h: "Each row has 10. Count in tens.", g() {
      const t = R(2, 5);
      return { p: ["How many bees are there?"], pic: emojiRow("🐝", t * 10, 10, 40), a: fill(["There are", B(t * 10, 2), "bees."]), steps: ["There are 10 bees in each row.", `Count in tens: ${tensList(t)}.`, `There are ${t * 10} bees.`], ans: String(t * 10) };
    } },
    { n: "Number tracks", d: "Count on and back to 50", h: "Do the numbers go up or down? Keep counting the same way.", g() { return trackSkill(20, 50, 6, [[4, 5], [3, 4], [2, 4], [3, 5]]); } },
    { n: "Tens and pictures", d: "Match them up", h: "Count the full tens: 10, 20, 30, 40, 50.", g() {
      const ts = sample([2, 3, 4, 5], 3), ord = shuffle([0, 1, 2]);
      return { p: ["Match the pictures to the numbers."], a: match(ts.map((t, i) => small(i % 2 ? base10(t, 0) : framesGrid(t * 10, C.coral, 2), i % 2 ? 150 : 190)), ord.map((i) => String(ts[i] * 10)), ts.map((_, i) => ord.indexOf(i))), steps: ts.map((t) => `${t} tens: ${tensList(t)}.`) };
    } },
    { n: "Count tens and ones", d: "Ten frames", h: "Count the full ten frames in tens. Then count on the extra ones.", g() {
      const t = R(2, 4), o = R(1, 9), n = t * 10 + o;
      return { p: ["How many counters are there?"], pic: tenFrames(n), a: fill(["There are", B(n, 2), "counters."]), steps: [`There are ${t} full ten frames: ${tensList(t)}.`, `There ${o === 1 ? "is 1 more counter" : `are ${o} more counters`}.`, `${t * 10} + ${o} = ${n}.`], ans: String(n) };
    } },
    { n: "Tens and ones blocks", d: "What number is made?", h: "Each long rod is 10. Each small cube is 1.", g() {
      const nm = pick(NAMES), t = R(2, 4), o = R(1, 9), n = t * 10 + o;
      return { p: [`${nm} makes a number.`, `What number has ${nm} made?`], pic: base10(t, o), a: fill([B(n, 2)]), steps: [`There are ${t} tens: ${t * 10}.`, `There ${o === 1 ? "is 1 one" : `are ${o} ones`}.`, `${t * 10} + ${o} = ${n}.`] };
    } },
    { n: "Split into tens and ones", d: "Match the blocks", h: "Count the rods for the tens. Count the cubes for the ones.", g() {
      const t = R(2, 4), o = R(1, 9), n = t * 10 + o;
      return { p: ["Complete the number sentence to match the blocks."], pic: base10(t, o), a: fill([`${n} =`, B(t * 10, 2), "+", B(o, 1)]), steps: [`There are ${t} tens: ${t * 10}.`, `There ${o === 1 ? "is 1 one" : `are ${o} ones`}.`, `${n} = ${t * 10} + ${o}.`], ans: `${n} = ${t * 10} + ${o}` };
    } },
    { n: "Number lines", d: "Read the arrow", h: "Each mark is 1 more. Count on from the start.", g() {
      const d = pick([20, 30, 40]), v = d + R(1, 9);
      return { p: ["What number is the arrow pointing to?"], pic: numLine({ min: d, max: d + 10, step: 1, labels: [[d, d], [d + 10, d + 10]], arrow: v }), a: fill([B(v, 2)]), steps: ["Each mark is 1 more.", `Count ${v - d} ${v - d === 1 ? "mark" : "marks"} on from ${d}.`, `The arrow is pointing to ${v}.`] };
    } },
    { n: "Find numbers on a line", d: "Match letters to numbers", h: "Count the marks on from the start number.", g() {
      const d = pick([20, 30, 40]), vs = pick([[1, 4, 7], [2, 5, 8], [3, 6, 9], [1, 3, 6], [2, 6, 9], [1, 5, 8], [3, 5, 9], [2, 4, 7], [4, 6, 8]]).map((x) => d + x), ord = shuffle([0, 1, 2]);
      return { p: ["Match each letter to its number."], pic: numLineMarks(d, d + 10, vs.map((v, i) => [v, "ABC"[i]])), a: match(["A", "B", "C"], ord.map((i) => String(vs[i])), vs.map((_, i) => ord.indexOf(i))), steps: vs.map((v, i) => `${"ABC"[i]} is ${v - d} ${v - d === 1 ? "mark" : "marks"} after ${d}: ${v}.`) };
    } },
    { n: "1 less and 1 more", d: "Use the blocks", h: "1 less: take one cube away. 1 more: add one cube.", g() {
      const t = R(2, 4), o = R(1, 8), n = t * 10 + o;
      return { p: ["Write the numbers that are 1 less and 1 more."], pic: base10(t, o), a: fill(["1 less:", B(n - 1, 2)], ["1 more:", B(n + 1, 2)]), steps: [`The number is ${n}.`, `1 less than ${n} is ${n - 1}.`, `1 more than ${n} is ${n + 1}.`], ans: `${n - 1} and ${n + 1}` };
    } },
  ],
});

addTest({
  id: "place-value-100", o: 12, name: "Place value within 100",
  blurb: "Counting to 100, the hundred square, tens and ones, and comparing.",
  skills: [
    { n: "Count in tens", d: "Full ten frames", h: "Each full ten frame is 10. Count in tens.", g() {
      const t = R(5, 10);
      return { p: ["How many counters are there?"], pic: tenFrames(t * 10), a: fill(["There are", B(t * 10, 3), "counters."]), steps: ["Each ten frame is full, so each one has 10.", `Count in tens: ${tensList(t)}.`, `There are ${t * 10} counters.`], ans: String(t * 10) };
    } },
    { n: "Count tens and ones", d: "Ten frames", h: "Count the full ten frames in tens. Then count on the extra ones.", g() {
      const t = R(3, 6), o = R(1, 9), n = t * 10 + o;
      return { p: ["How many counters are there?"], pic: tenFrames(n, C.violet), a: fill(["There are", B(n, 2), "counters."]), steps: [`There are ${t} full ten frames: ${tensList(t)}.`, `There ${o === 1 ? "is 1 more counter" : `are ${o} more counters`}.`, `${t * 10} + ${o} = ${n}.`], ans: String(n) };
    } },
    { n: "Number tracks", d: "Count on and back to 100", h: "Do the numbers go up or down? Keep counting the same way.", g() { return trackSkill(50, 100, 7, [[4, 5], [3, 5], [5, 6], [3, 6], [2, 4]]); } },
    { n: "Hundred square", d: "Find the missing numbers", h: "Each row counts on in 1s. Look at the number just before the gap.", g() {
      const d = pick([40, 50, 60, 70]), pool = range(d + 2, d + 30).filter((n) => n % 10 !== 1 && n % 10 !== 0), a = pick(pool), b = pick(pool.filter((n) => Math.abs(n - a) > 1 && Math.floor((n - 1) / 10) !== Math.floor((a - 1) / 10))), [x, y] = [a, b].sort((p, q) => p - q);
      return { p: ["Here is part of a hundred square.", "What are the missing numbers A and B?"], pic: hundredPart(d + 1, 3, { [x]: "A", [y]: "B" }), a: fill(["A =", B(x, 3)], ["B =", B(y, 3)]), steps: ["Each row goes up in 1s.", `A comes after ${x - 1}, so A is ${x}.`, `B comes after ${y - 1}, so B is ${y}.`], ans: `A = ${x}, B = ${y}` };
    } },
    { n: "Before and after", d: "The next number and the one before", h: "After means count on 1. Before means count back 1.", g() {
      const a = R(51, 98), b = R(52, 99);
      return { p: ["Complete the sentences."], a: fill([`The number that comes after ${a} is`, B(a + 1, 3)], [`The number that comes before ${b} is`, B(b - 1, 2)]), steps: [`After ${a} comes ${a + 1}.`, `Before ${b} comes ${b - 1}.`], ans: `${a + 1} and ${b - 1}` };
    } },
    { n: "Part-whole models", d: "Tens and ones", h: "The two parts add up to the whole.", g() {
      const t = R(3, 9), o = R(1, 9), n = t * 10 + o, u = pick(["w", "l", "r"]);
      return { p: ["Complete the part-whole model."], pic: pwPick(n, t * 10, o, u), a: fill([B(u === "w" ? n : u === "l" ? t * 10 : o, 2)]), steps: u === "w" ? ["Add the parts to find the whole.", `${t * 10} + ${o} = ${n}.`, `The whole is ${n}.`] : [`${n} is ${t} tens and ${onesW(o)}.`, `${n} = ${t * 10} + ${o}.`, `The missing part is ${u === "l" ? t * 10 : o}.`] };
    } },
    { n: "Count in tens from any number", d: "What comes next?", h: "The tens go up by 1 each time. The ones stay the same.", g() {
      const s = R(1, 3) * 10 + pick([0, 0, R(1, 9)]), seq = range(0, 5).map((i) => s + i * 10);
      return { p: ["Work out the missing numbers."], a: fill([`${seq.slice(0, 4).join(", ")},`, B(seq[4], 2), ",", B(seq[5], 2)]), steps: ["The numbers go up by 10 each time.", `The tens digit goes up by 1. The ones digit stays as ${s % 10}.`, `The next numbers are ${seq[4]} and ${seq[5]}.`], ans: `${seq[4]} and ${seq[5]}` };
    } },
    { n: "1 more in pictures", d: "Choose the right picture", h: "Work out the number first. Then count the rods and cubes in each picture.", g() {
      const t = R(2, 4), o = R(1, 7), n = t * 10 + o, opts = shuffle([[t, o + 1], [t, o - 1], [t + 1, o]]);
      return { p: [`Which picture shows 1 more than ${n}?`], a: choice(opts.map(([a, b]) => base10(a, b, 0.6).replace(/viewBox="0 0 [\d.]+ 232"/, 'viewBox="0 0 330 232"').replace(/max-width:[\d.]+px/, "max-width:200px")), opts.findIndex(([a, b]) => a === t && b === o + 1), 3), steps: [`1 more than ${n} is ${n + 1}.`, `${n + 1} is ${t} tens and ${onesW(o + 1)}.`, "The right picture is shown in green."], ans: `the picture of ${n + 1}` };
    } },
    { n: "Compare with words", d: "Less than, greater than, equal to", h: "Work out each number. Look at the tens first.", g() {
      const t = R(2, 9), o = R(1, 9), n = t * 10 + o, kind = R(0, 2);
      let left, x, y, why;
      if (kind === 0) { x = t * 10; y = pick([n, n - o - R(1, 9), x]); left = `${t} tens`; why = `${t} tens is ${x}.`; }
      else if (kind === 1) { x = n; y = pick([n + 1, n - 1, n + 10 > 99 ? n - 10 : n + 10, (o * 10 + t)]); if (y === x) y = n + 1; left = String(n); why = `Compare the tens first, then the ones.`; }
      else { x = n; y = pick([n, n, o * 10 + t === n ? n + 1 : o * 10 + t]); left = `${t} tens and ${onesW(o)}`; why = `${t} tens and ${onesW(o)} is ${n}.`; }
      return { p: ["Choose the words to complete the sentence.", `${left} is ____ ${y}`], a: choice(["less than", "greater than", "equal to"], x < y ? 0 : x > y ? 1 : 2, 3), steps: kind === 1 ? [why, `${x} is ${cmpWord(x, y)} ${y}.`] : [why, `${x} is ${cmpWord(x, y)} ${y}.`, `${cap(left)} is ${cmpWord(x, y)} ${y}.`], ans: cmpWord(x, y) };
    } },
    { n: "Compare with signs", d: "Use the signs", h: "The open end of the sign faces the greater number.", g() {
      const t = R(1, 9), o = R(1, 9), a = pick([t * 10 + o, t, t * 10 + o]), b = pick([o * 10 + t, t * 10, a, R(10, 99)]);
      return { p: ["Which sign makes this correct?"], pic: big(`${a} ○ ${b}`), a: cmp(a, b), steps: [a === b ? "Both numbers are the same." : a < 10 || b < 10 ? "A number with no tens is less than a number with tens." : "Compare the tens first. If the tens are the same, compare the ones.", `${a} is ${cmpWord(a, b)} ${b}.`] };
    } },
  ],
});

addTest({
  id: "multiplication-division", o: 9, name: "Multiplication and division",
  blurb: "Equal groups, counting in 2s, 5s and 10s, arrays, sharing and doubles.",
  skills: [
    { n: "Equal groups", d: "Spot the equal groups", h: "Equal groups all have the same number in them.", g() {
      const k = R(2, 5), opts = shuffle([[k, k, k], [k, k + 1, k], [k - 1, k, k + 1]]), cols = sample([C.coral, C.leaf, C.violet, C.sky], 3);
      return { p: ["Which picture shows equal groups?"], a: choice(opts.map((o, i) => groupsPic(o, cols[i])), opts.findIndex((o) => o[0] === k && o[1] === k && o[2] === k), 1), steps: ["Equal groups all have the same number.", `One picture has ${k} in every group.`, "That picture is shown in green."], ans: `the picture with ${k} in every group` };
    } },
    { n: "Count in 5s", d: "Fingers on hands", h: "Each hand has 5 fingers. Count in 5s.", g() {
      const n = R(2, 6);
      return { p: ["How many fingers are there altogether?"], pic: emojiRow("🖐️", n, 6, 64), a: fill(["There are", B(5 * n, 2), "fingers altogether."]), steps: ["Each hand has 5 fingers.", `Count in 5s: ${range(1, n).map((i) => i * 5).join(", ")}.`, `There are ${5 * n} fingers altogether.`], ans: String(5 * n) };
    } },
    { n: "Count in 10s", d: "Full ten frames", h: "Each full ten frame has 10. Count in 10s.", g() {
      const n = R(2, 6);
      return { p: ["How many counters are there altogether?"], pic: tenFrames(n * 10, C.sun), a: fill(["There are", B(10 * n, 2), "counters altogether."]), steps: ["Each ten frame has 10 counters.", `Count in 10s: ${tensList(n)}.`, `There are ${10 * n} counters altogether.`], ans: String(10 * n) };
    } },
    { n: "Count in 2s", d: "Add equal groups", h: "There are 2 in each group. Count in 2s.", g() {
      const n = R(2, 5);
      return { p: ["Complete the addition to find how many counters there are altogether."], pic: groupsPic(Array(n).fill(2), C.coral), a: fill([`${Array(n).fill(2).join(" + ")} =`, B(2 * n, 2)]), steps: [`There are ${n} groups with 2 in each group.`, `Count in 2s: ${range(1, n).map((i) => i * 2).join(", ")}.`, `There are ${2 * n} counters altogether.`], ans: String(2 * n) };
    } },
    { n: "Groups, each group, altogether", d: "Describe equal groups", h: "Count the groups. Count how many in one group. Then count them all.", g() {
      const n = R(2, 4), per = pick([2, 5]);
      return { p: ["Complete the sentences."], pic: groupsPic(Array(n).fill(per), C.violet), a: fill(["There are", B(n, 1), "groups."], ["There are", B(per, 1), "counters in each group."], ["There are", B(n * per, 2), "counters altogether."]), steps: [`Count the groups: ${n}.`, `Each group has ${per} counters.`, `Count in ${per}s: ${range(1, n).map((i) => i * per).join(", ")}. There are ${n * per} altogether.`], ans: `${n} groups, ${per} in each, ${n * per} altogether` };
    } },
    { n: "Arrays", d: "Rows and columns", h: "Count how many are in one row. Each row has the same.", g() {
      const c = R(2, 6);
      return { p: ["Complete the sentences to match the array."], pic: dots(2, c), a: fill(["There are", B(2, 1), "rows."], ["There are", B(c, 1), "counters in each row."], [B(c, 1), "+", B(c, 1), "=", B(2 * c, 2)]), steps: ["There are 2 rows.", `Each row has ${c} counters.`, `${c} + ${c} = ${2 * c}.`], ans: `2 rows of ${c}: ${c} + ${c} = ${2 * c}` };
    } },
    { n: "Make equal groups", d: "How many groups?", h: "Count in equal steps until you reach the total.", g() {
      const nm = pick(NAMES), [per, k] = pick([[2, R(2, 6)], [5, R(2, 4)], [10, 2]]), total = per * k;
      return { p: [`${nm} has ${total} pencils.`, `${nm} puts ${per} pencils into each pot.`, `How many pots does ${nm} need?`], pic: emojiRow("✏️", total, 10, 44), a: fill([B(k, 2), "pots"]), steps: [`Put the pencils into groups of ${per}.`, `Count in ${per}s until you reach ${total}: ${range(1, k).map((i) => i * per).join(", ")}.`, `That is ${k} groups, so ${nm} needs ${k} pots.`], ans: `${k} pots` };
    } },
    { n: "Share equally", d: "Share between two", h: "Give one to each child in turn until they are all gone.", g() {
      const [n1, n2] = twoNames(), h = R(2, 6);
      return { p: [`${n1} and ${n2} share ${2 * h} sweets equally.`, "How many sweets does each child have?"], pic: emojiRow("🍬", 2 * h, 6, 52), a: fill(["Each child has", B(h, 2), "sweets."]), steps: [`Share the sweets one at a time: one for ${n1}, one for ${n2}.`, `${2 * h} shared between 2 is ${h} each.`, `Each child has ${h} sweets.`], ans: String(h) };
    } },
    { n: "Doubles", d: "Two equal groups", h: "Double means two groups of the same number.", g() {
      const n = R(1, 6);
      return { p: ["Complete the sentence to match the picture."], pic: groupsPic([n, n], C.sky), a: fill(["Double", B(n, 1), "is", B(2 * n, 2)]), steps: [`There are 2 groups of ${n}.`, `${n} + ${n} = ${2 * n}.`, `Double ${n} is ${2 * n}.`], ans: `Double ${n} is ${2 * n}` };
    } },
  ],
});

addTest({
  id: "fractions", o: 10, name: "Fractions",
  blurb: "Halves and quarters of shapes and of small numbers.",
  skills: [
    { n: "Cut in half", d: "Two equal parts", h: "Half means 2 equal parts. Are both parts the same size?", g() {
      const nT = R(1, 3), ks = shuffle([...sample(["c2e", "r2e", "t2e", "s2e"], nT), ...sample(["c2u", "r2u", "t2u"], 4 - nT)]), cols = sample(PAL.map((p) => p[0]), 4);
      return { p: ["Which shapes are cut in half?"], a: picks(ks.map((k, i) => cutPic(k, cols[i])), ks.map((k, i) => (k[2] === "e" ? i : -1)).filter((i) => i >= 0), 4), steps: ["Half means 2 equal parts.", "Check each shape: are the two parts the same size?", "The shapes cut in half are shown in green."] };
    } },
    { n: "Cut into quarters", d: "Four equal parts", h: "Quarters are 4 equal parts. Count the parts and check they match.", g() {
      const right = pick(["c4e", "s4e", "r4e"]), ks = shuffle([right, ...sample(["c2e", "c4u", "r4u", "c3", "r2e", "r3e"], 3)]), cols = sample(PAL.map((p) => p[0]), 4);
      return { p: ["Which shape is cut into quarters?"], a: choice(ks.map((k, i) => cutPic(k, cols[i])), ks.indexOf(right), 4), steps: ["Quarters are 4 equal parts.", "Count the parts in each shape. Are they all the same size?", "The shape cut into quarters is shown in green."] };
    } },
    { n: "Half of a number", d: "Share into 2 equal groups", h: "Share them into 2 equal groups. Count one group.", g() {
      const t = pick(THINGS), h = R(1, 6);
      return { p: [`Find half of the ${plural(t)}.`], pic: emojiRow(t[0], 2 * h, h, 54), a: fill([`Half of ${2 * h} is`, B(h, 2)]), steps: ["To find half, share into 2 equal groups.", `${2 * h} shared into 2 equal groups is ${h} in each group.`, `Half of ${2 * h} is ${h}.`], ans: String(h) };
    } },
    { n: "A quarter of a number", d: "Share into 4 equal groups", h: "Share them into 4 equal groups. Count one group.", g() {
      const t = pick(THINGS), q = R(1, 4);
      return { p: [`Find one-quarter of the ${plural(t)}.`], pic: emojiRow(t[0], 4 * q, 2 * q, 50), a: fill([`A quarter of ${4 * q} is`, B(q, 2)]), steps: ["To find a quarter, share into 4 equal groups.", `${4 * q} shared into 4 equal groups is ${q} in each group.`, `A quarter of ${4 * q} is ${q}.`], ans: String(q) };
    } },
    { n: "Half coloured in", d: "Find shapes with half shaded", h: "Count the squares. Half of them must be coloured.", g() {
      const nT = R(1, 3), grids = sample([[1, 2], [2, 2], [2, 3], [2, 4], [1, 4], [4, 2], [3, 2]], 4), flags = shuffle(range(0, 3).map((i) => i < nT)), cols = sample(PAL.map((p) => p[0]), 4);
      return { p: ["Which shapes have half coloured in?"], a: picks(grids.map(([r, c], i) => { const half = (r * c) / 2; return shadeGrid(r, c, flags[i] ? half : half + (half > 1 && Math.random() < 0.5 ? -1 : 1), cols[i]); }), range(0, 3).filter((i) => flags[i]), 4), steps: ["Half means 1 of 2 equal parts.", "Count the squares in each shape. Half of them must be coloured.", "The right shapes are shown in green."] };
    } },
    { n: "A quarter of equal groups", d: "Four groups", h: "Four equal groups make four quarters. One group is one-quarter.", g() {
      const k = R(1, 5);
      return { p: ["Complete the sentences."], pic: groupsPic(Array(4).fill(k), C.leaf), a: fill(["There are", B(4 * k, 2), "counters altogether."], ["One-quarter of", B(4 * k, 2), "is", B(k, 1)]), steps: [`Add the groups: ${Array(4).fill(k).join(" + ")} = ${4 * k}.`, "There are 4 equal groups, so each group is one-quarter.", `One-quarter of ${4 * k} is ${k}.`], ans: `${4 * k} altogether. One-quarter of ${4 * k} is ${k}` };
    } },
    { n: "Find the whole from a half", d: "Double it", h: "Half means 2 equal parts. You can see one part.", g() {
      const t = pick(FRUITS), h = R(1, 6);
      return { p: [`Here are half of the ${plural(t)} from a bowl.`, `How many ${plural(t)} are in the bowl altogether?`], pic: emojiRow(t[0], h, 6, 60), a: fill([B(2 * h, 2), plural(t)]), steps: ["Half means 2 equal parts.", `One part is ${h}, so the other part is ${h} too.`, `${h} + ${h} = ${2 * h}.`], ans: String(2 * h) };
    } },
    { n: "Find the whole from a quarter", d: "Four equal parts", h: "A quarter means 4 equal parts. You can see one part.", g() {
      const t = pick(FRUITS), q = R(1, 5);
      return { p: [`Here are a quarter of the ${plural(t)} from a bowl.`, `How many ${plural(t)} are in the bowl altogether?`], pic: emojiRow(t[0], q, 6, 60), a: fill([B(4 * q, 2), plural(t)]), steps: ["A quarter means 4 equal parts.", `Each part is ${q}.`, `${Array(4).fill(q).join(" + ")} = ${4 * q}.`], ans: String(4 * q) };
    } },
  ],
});


/* Year 1: Shape; Position and direction */
const SOLIDS = ["cube", "cuboid", "cylinder", "cone", "pyramid", "sphere"];
const SFACT = { cube: "A cube has 6 square faces.", cuboid: "A cuboid looks like a box. Its faces are rectangles.", cylinder: "A cylinder has 2 flat circle faces and 1 curved surface.", cone: "A cone has 1 flat circle face and a point.", pyramid: "A pyramid has triangle faces that meet at a point.", sphere: "A sphere is round like a ball." };
const FLATS = ["circle", "triangle", "square", "rectangle"];
const FFACT = { circle: "A circle has 1 curved side and no corners.", triangle: "A triangle has 3 straight sides and 3 corners.", square: "A square has 4 sides that are all the same length.", rectangle: "A rectangle has 4 sides. It has 2 long sides and 2 short sides." };
const PNAME = { circle: "circle", tri: "triangle", square: "square", tall: "rectangle" };
const PSETS = [["circle", "tri", "square"], ["tri", "circle"], ["square", "circle"], ["tall", "circle", "tri"], ["square", "tri"], ["tri", "tall", "square"]];
const TRIS = [[[100, 20], [185, 170], [15, 170]], [[20, 30], [180, 60], [60, 175]], [[25, 165], [25, 30], [175, 165]], [[15, 50], [185, 50], [100, 165]], [[30, 170], [170, 170], [150, 40]], [[20, 100], [180, 40], [150, 160]]];
const NOTTRI = [
  [(c) => poly([[35, 35], [165, 35], [165, 165], [35, 165]], c), "One shape has 4 sides."],
  [(c) => poly(regular(5, 100, 106, 86), c), "One shape has 5 sides."],
  [(c) => `<path d="M30 175 L170 175 A150 150 0 0 0 30 40 Z" fill="${c}" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/>`, "One shape has a curved side."],
  [(c) => poly([[30, 60], [150, 30], [180, 150], [50, 170]], c), "One shape has 4 sides."],
];
const TOYS1 = ["🐧", "⛄", "🏠", "🌲", "🧸"];
const OBJS = [["🪣", "bucket"], ["⚽", "ball"], ["🧸", "teddy"], ["🚗", "car"], ["🍎", "apple"], ["📕", "book"], ["🎩", "hat"], ["🌼", "flower"], ["🔔", "bell"], ["☂️", "umbrella"]];
const RACERS = [["🐢", "tortoise"], ["🐑", "sheep"], ["🦒", "giraffe"], ["🐕", "dog"], ["🐇", "rabbit"], ["🐈", "cat"], ["🐖", "pig"], ["🦆", "duck"]];

addTest({
  id: "shape", o: 3, name: "Shape",
  blurb: "Naming 3-D and 2-D shapes, sorting them and making patterns.",
  skills: [
    { n: "Name 3-D shapes", d: "Solid shapes", h: "Look at the faces. Are they flat or curved? What shape are they?", g() {
      const k = pick(SOLIDS);
      return { p: ["What is the name of this 3-D shape?"], pic: solidPic(k, R(0, 5)), a: mc(k, sample(SOLIDS.filter((x) => x !== k), 3), 2), steps: [SFACT[k], `The shape is ${an(k)}.`] };
    } },
    { n: "Find 3-D shapes", d: "Pick out one kind", h: "Think about what the shape looks like. Colour does not matter.", g() {
      const k = pick(SOLIDS), nT = R(1, 2), kinds = shuffle([...Array(nT).fill(k), ...sample(SOLIDS.filter((x) => x !== k), 4 - nT)]), cols = sample(range(0, 5), 4);
      return { p: [`Find all the ${k}s.`], a: picks(kinds.map((x, i) => solidPic(x, cols[i], 150)), kinds.map((x, i) => (x === k ? i : -1)).filter((i) => i >= 0), 4), steps: [SFACT[k], "Check each shape. The colour does not matter.", `The ${k}s are shown in green.`] };
    } },
    { n: "Name 2-D shapes", d: "Flat shapes", h: "Count the sides and the corners.", g() {
      const k = pick(FLATS);
      return { p: ["What is the name of this shape?"], pic: flat1(k, R(0, 5)), a: mc(k, FLATS.filter((x) => x !== k), 2), steps: [FFACT[k], `The shape is ${an(k)}.`] };
    } },
    { n: "Count shapes in a picture", d: "Squares and triangles", h: "Count one kind of shape at a time.", g() {
      const nS = R(2, 4), nT = R(2, 4), nC = R(0, 2), kinds = shuffle([...Array(nS).fill("square"), ...Array(nT).fill("tri"), ...Array(nC).fill("circle")]), cols = kinds.map(() => pick(PAL)[0]);
      return { p: ["Complete the sentences."], pic: glyphGrid(kinds, cols), a: fill(["There are", B(nS, 1), "squares."], ["There are", B(nT, 1), "triangles."]), steps: ["Count one kind of shape at a time.", `Squares have 4 equal sides. There are ${nS}.`, `Triangles have 3 sides. There are ${nT}.`], ans: `${nS} squares and ${nT} triangles` };
    } },
    { n: "Patterns", d: "What comes next?", h: "Say the pattern out loud. Which part repeats?", g() {
      const unit = pick(PSETS), cols = sample(PAL.map((p) => p[0]), unit.length), len = unit.length * 2 + R(0, unit.length - 1), next = len % unit.length;
      return { p: ["Which shape comes next in the pattern?"], pic: patternRow(range(0, len - 1).map((i) => unit[i % unit.length]), range(0, len - 1).map((i) => cols[i % unit.length])), a: choice(unit.map((k, i) => glyphPic(k, cols[i])), next, unit.length), steps: [`The pattern repeats: ${unit.map((k) => PNAME[k]).join(", ")}.`, `The last shape is ${an(PNAME[unit[(len - 1) % unit.length]])}.`, `Next comes ${an(PNAME[unit[next]])}.`], ans: an(PNAME[unit[next]]) };
    } },
    { n: "The wrong group", d: "Which shape does not belong?", h: "Find what is the same about most of the shapes.", g() {
      const [k, odd] = sample(SOLIDS, 2), kinds = shuffle([k, k, k, odd]), cols = sample(range(0, 5), 4);
      return { p: [`${pick(NAMES)} sorts some shapes into a group.`, "Which shape is in the wrong group?"], a: choice(kinds.map((x, i) => solidPic(x, cols[i], 150)), kinds.indexOf(odd), 4), steps: [`Three of the shapes are ${k}s.`, `One shape is ${an(odd)}.`, `The ${odd} is in the wrong group.`], ans: `the ${odd}` };
    } },
    { n: "Not a triangle", d: "Check the sides", h: "A triangle has 3 straight sides and 3 corners.", g() {
      const not = pick(NOTTRI), cols = sample(PAL.map((p) => p[0]), 4), opts = shuffle([...sample(TRIS, 3).map((t) => [(c) => poly(t, c), 1]), [not[0], 0]]);
      return { p: ["Which shape is not a triangle?"], a: choice(opts.map((o, i) => svg(200, 200, o[0](cols[i]), "A flat shape", 150)), opts.findIndex((o) => !o[1]), 4), steps: ["A triangle has 3 straight sides and 3 corners.", not[1], "That shape is not a triangle."] };
    } },
    { n: "Part of a shape", d: "What could it be?", h: "Look at the part you can see. Is it straight or curved? What are the corners like?", g() {
      const k = pick(["right", "curve", "point"]), ans = { right: [1, 2], curve: [0], point: [3] }[k];
      const st = { right: ["You can see straight sides and two square corners.", "A rectangle and a square both have square corners.", "It could be a rectangle or a square."], curve: ["You can see a curved edge.", "A circle is the only one of these shapes with a curved edge.", "It could be a circle."], point: ["You can see two straight sides that meet at a sharp point.", "A square and a rectangle have square corners. A circle is curved.", "It could be a triangle."] }[k];
      return { p: [`${pick(NAMES)} covers part of a shape.`, "Which shapes could it be?"], pic: coverPic(k, pick(PAL)[0]), a: picks(["circle", "rectangle", "square", "triangle"], ans, 4), steps: st, ans: ans.map((i) => ["circle", "rectangle", "square", "triangle"][i]).join(", ") };
    } },
  ],
});

addTest({
  id: "position-direction", o: 11, name: "Position and direction",
  blurb: "Turns, left and right, above and below, paths and 1st, 2nd, 3rd.",
  skills: [
    { n: "Turn a toy", d: "Quarter, half or full turn", h: "Where is the top of the toy pointing now?", g() {
      const e = pick(TOYS1), t = R(0, 2), deg = [pick([90, -90]), 180, 360][t];
      const st = [["The top of the toy now points to the side.", "That is a quarter turn."], ["The toy is now upside down.", "That is a half turn."], ["The toy looks the same as before.", "It has turned all the way round. That is a full turn."]][t];
      return { p: ["Choose a word to complete the sentence.", "The toy has turned a ____ turn."], pic: flexRow([small(labelled("before", turned(e, 0)), 150), small(labelled("after", turned(e, deg)), 150)], 50), a: choice(["quarter", "half", "full"], t, 3), steps: st, ans: ["quarter", "half", "full"][t] };
    } },
    { n: "Left and right", d: "Which side?", h: "Find both things. Which side is the first one on?", g() {
      const os = sample(OBJS, 3), [i, j] = sample([0, 1, 2], 2), w = i < j ? "left" : "right";
      return { p: ["Choose a word to complete the sentence.", `The ${os[i][1]} is to the ____ of the ${os[j][1]}.`], pic: emojiList(os.map((o) => o[0]), 3, 84), a: choice(["left", "right"], i < j ? 0 : 1, 2), steps: [`Find the ${os[i][1]} and the ${os[j][1]}.`, `The ${os[i][1]} is on the ${w} side of the ${os[j][1]}.`, `The ${os[i][1]} is to the ${w} of the ${os[j][1]}.`], ans: w };
    } },
    { n: "What is next to it?", d: "Use left and right", h: "Find the thing in the question first. Then look to that side.", g() {
      const os = sample(OBJS, 3), w = pick(["left", "right"]), ans = w === "left" ? 0 : 2, opts = shuffle([0, 1, 2]);
      return { p: [`What is to the ${w} of the ${os[1][1]}?`], pic: emojiList(os.map((o) => o[0]), 3, 84), a: choice(opts.map((i) => `the ${os[i][1]}`), opts.indexOf(ans), 3), steps: [`Find the ${os[1][1]}. It is in the middle.`, `Look to the ${w} of it.`, `The ${os[ans][1]} is to the ${w} of the ${os[1][1]}.`], ans: `the ${os[ans][1]}` };
    } },
    { n: "Above and below", d: "Higher or lower", h: "Above means higher up. Below means lower down.", g() {
      const fs = sample(FRUITS, 4), col = R(0, 1), top = Math.random() < 0.5, x = fs[col + (top ? 0 : 2)], y = fs[col + (top ? 2 : 0)], w = top ? "above" : "below";
      return { p: ["Choose a word to complete the sentence.", `The ${x[1]} is ____ the ${y[1]}.`], pic: emojiGrid(fs.map((f, i) => [Math.floor(i / 2), i % 2, f[0]]), 2), a: choice(["above", "below"], top ? 0 : 1, 2), steps: [`Find the ${x[1]} and the ${y[1]}.`, `The ${x[1]} is ${top ? "higher up" : "lower down"} than the ${y[1]}.`, `The ${x[1]} is ${w} the ${y[1]}.`], ans: w };
    } },
    { n: "Left, right, above, below", d: "Choose the right words", h: "Find both things. Then say where the first one is from the second.", g() {
      const W = ["above", "below", "to the left of", "to the right of"], P = [[0, 1], [2, 1], [1, 0], [1, 2]], os = sample(OBJS.slice(1), 3), ps = sample([0, 1, 2, 3], 3), k = R(0, 2);
      return { p: ["Choose the words to complete the sentence.", `The ${os[k][1]} is ____ the tree.`], pic: emojiGrid([[1, 1, "🌳"], ...os.map((o, i) => [P[ps[i]][0], P[ps[i]][1], o[0]])], 3), a: choice(W, ps[k], 2), steps: [`Find the ${os[k][1]} and the tree.`, ps[k] < 2 ? `The ${os[k][1]} is ${ps[k] === 0 ? "higher up" : "lower down"} than the tree.` : `The ${os[k][1]} is on the ${ps[k] === 2 ? "left" : "right"} side of the tree.`, `The ${os[k][1]} is ${W[ps[k]]} the tree.`], ans: W[ps[k]] };
    } },
    { n: "Describe a path", d: "Forwards, then turn", h: "Count the squares the child moves into. Do not count the square they start on.", g() {
      const nm = pick(NAMES), f = R(2, 4), s = R(2, 4), dir = pick(["left", "right"]);
      return { p: [`Describe ${nm}'s path to the house.`, `${nm} starts by walking up the page.`], pic: pathGrid(f, s, dir), a: fill(["Walk forwards", B(f, 1), "squares."], [`Turn ${dir}. Walk forwards`, B(s, 1), "squares."]), steps: [`${nm} moves ${f} squares forwards.`, `Then ${nm} turns ${dir}.`, `Then ${nm} moves ${s} squares forwards to reach the house.`], ans: `${f} forwards, turn ${dir}, ${s} forwards` };
    } },
    { n: "Turn an arrow", d: "Quarter, half or full turn", h: "Compare where the arrow points before and after.", g() {
      const b = R(0, 3), t = R(0, 2), turn = [pick([1, 3]), 2, 0][t], col = pick(PAL)[0], DIR = ["up", "right", "down", "left"], aft = (b + turn) % 4;
      const st = [[`Before, the arrow points ${DIR[b]}. After, it points ${DIR[aft]}.`, "It has turned to point to the side.", "That is a quarter turn."], [`Before, the arrow points ${DIR[b]}. After, it points ${DIR[aft]}.`, "It now points the opposite way.", "That is a half turn."], [`Before, the arrow points ${DIR[b]}. After, it still points ${DIR[aft]}.`, "It has turned all the way round to where it started.", "That is a full turn."]][t];
      return { p: ["What turn has the arrow made?"], pic: svg(460, 270, arrowAt(120, 110, b * 90, col, "before") + arrowAt(340, 110, aft * 90, col, "after"), "An arrow before and after a turn", 400), a: choice(["quarter turn", "half turn", "full turn"], t, 3), steps: st, ans: ["quarter turn", "half turn", "full turn"][t] };
    } },
    { n: "1st, 2nd, 3rd", d: "Places in a race", h: "1 is 1st, 2 is 2nd, 3 is 3rd and 4 is 4th.", g() {
      const rs = sample(RACERS, 4), places = shuffle([1, 2, 3, 4]), k = R(0, 3);
      let s = "";
      rs.forEach((r, i) => (s += `<text x="${70 + i * 140}" y="92" font-size="84" text-anchor="middle">${r[0]}</text><circle cx="${70 + i * 140}" cy="150" r="30" fill="${C.sun}" stroke="${INK}" stroke-width="3"/>` + tx(70 + i * 140, 163, places[i], 36, INK)));
      return { p: ["The animals have a race.", "The numbers show where they finish.", `The ${rs[k][1]} finishes ____`], pic: svg(560, 186, s, "Four animals, each with a number", 520), a: choice(["1st", "2nd", "3rd", "4th"], places[k] - 1, 4), steps: [`The ${rs[k][1]} has the number ${places[k]}.`, `${places[k]} is written as ${ORD[places[k]]}.`, `The ${rs[k][1]} finishes ${ORD[places[k]]}.`], ans: ORD[places[k]] };
    } },
    { n: "Count along a line", d: "Which one is 3rd?", h: "Start on the left. Count along: 1st, 2nd, 3rd...", g() {
      const os = sample(OBJS, 5), k = R(1, 5), opts = sample(range(0, 4).filter((i) => i !== k - 1), 3).concat(k - 1).sort((a, b) => a - b);
      return { p: ["Count from the left.", `Which object is ${ORD[k]}?`], pic: emojiList(os.map((o) => o[0]), 5, 72), a: choice(opts.map((i) => `the ${os[i][1]}`), opts.indexOf(k - 1), 2), steps: ["Start on the left and count along.", `${range(1, k).map((i) => `${ORD[i]} is the ${os[i - 1][1]}`).join(", ")}.`, `The ${ORD[k]} object is the ${os[k - 1][1]}.`], ans: `the ${os[k - 1][1]}` };
    } },
  ],
});


/* Year 1: Length and height; Mass and volume; Money; Time */
const cu = (n) => `${n} ${n === 1 ? "cube" : "cubes"}`;
const TALLPAIRS = [["🦒", "giraffe", "🐕", "dog"], ["🐄", "cow", "🐑", "sheep"], ["🐴", "horse", "🐔", "chicken"], ["🌳", "tree", "🌷", "flower"], ["🏠", "house", "🚗", "car"], ["🐘", "elephant", "🐈", "cat"]];
const LONGTHINGS = [["paintbrush", C.sky], ["pencil", C.sun], ["ribbon", C.pink], ["straw", C.coral], ["toy snake", C.leaf]];
const HEAVY1 = [["🍉", "melon", "🍎", "apple"], ["📚", "pile of books", "✏️", "pencil"], ["🧱", "brick", "🪶", "feather"], ["🍍", "pineapple", "🍋", "lemon"], ["🚗", "toy car", "🎈", "balloon"], ["🎃", "pumpkin", "🍓", "strawberry"]];
const MOBJ = [["🧸", "teddy"], ["⚽", "ball"], ["🚗", "toy car"], ["🍎", "apple"], ["📕", "book"], ["🧁", "cake"], ["🚌", "toy bus"], ["🍐", "pear"]];
const GLASSW = ["empty", "nearly empty", "nearly full", "full"];
const GLASSWHY = ["The glass with nothing in it is empty.", "The glass with only a little juice is nearly empty.", "The glass with juice almost to the top is nearly full.", "The glass with juice right to the top is full."];
const COINS8 = [1, 2, 5, 10, 20, 50, 100, 200];
const moneyPic = (l) => { const units = sum(l.map((v) => (v >= 500 ? 2 : 1))), per = Math.min(units, 4); return coins(l, per, per * 70); };
const FRAMECOMBOS = [[2, 5], [1, 10], [5, 2], [1, 5], [1, 2], [10, 2], [10, 5], [10, 10], [20, 5], [50, 2], [20, 10], [100, 2], [100, 5], [100, 10], [200, 5]];
const TRICKY = [[2, 5], [10, 20], [2, 20]];
const MORNING = [["🥣", "eat breakfast"], ["🏫", "go to school"], ["⏰", "wake up"], ["🚌", "catch the school bus"]];
const EVENING = [["🛏️", "go to bed"], ["📖", "read a bedtime story"], ["🍽️", "eat dinner"], ["🌙", "see the moon come out"]];
const BEFAFT = [
  ["", "I go to bed, I brush my teeth.", "before", "You brush your teeth first. Then you go to bed."],
  ["I put my shoes on", "I put on my socks.", "after", "Socks go on first. Then shoes."],
  ["I eat my breakfast", "I get out of bed.", "after", "You get out of bed first. Then you eat breakfast."],
  ["I wash my hands", "I eat my lunch.", "before", "You wash your hands first. Then you eat."],
  ["I put my coat on", "I go out in the rain.", "before", "The coat goes on first. Then you go out."],
  ["I dry myself", "I have a bath.", "after", "You have the bath first. Then you dry yourself."],
  ["", "I cross the road, I look both ways.", "before", "You look both ways first. Then you cross."],
  ["I fall asleep", "I get into bed.", "after", "You get into bed first. Then you fall asleep."],
];
const DURS = [["10 minutes", 10], ["15 minutes", 15], ["30 minutes", 30], ["45 minutes", 45], ["1 hour", 60], ["2 hours", 120]];
const TUNITS = [
  ["I can write my name in three ____", "seconds", "Writing your name is very quick."],
  ["My favourite film is about two ____ long.", "hours", "A film lasts a long time."],
  ["My favourite song is three ____ long.", "minutes", "A song is longer than a few seconds, but much shorter than an hour."],
  ["I brush my teeth for two ____", "minutes", "Brushing your teeth takes a little while."],
  ["I sleep for about ten ____ each night.", "hours", "A night's sleep lasts a long time."],
  ["I can clap my hands five times in five ____", "seconds", "Clapping is very quick."],
  ["The school day is about six ____ long.", "hours", "A school day lasts a long time."],
  ["It takes me about ten ____ to eat my lunch.", "minutes", "Lunch takes a little while."],
  ["I can hop across the room in four ____", "seconds", "Hopping across a room is very quick."],
];
const ZOO = ["going to the zoo", "going swimming", "visiting Grandma", "going to the park", "having a party"];

addTest({
  id: "length-height", o: 7, name: "Length and height",
  blurb: "Taller, shorter and longer, and measuring with cubes and a ruler.",
  skills: [
    { n: "Taller and shorter towers", d: "Compare two towers", h: "Count the cubes in each tower.", g() {
      const hs = sample(range(2, 6), 2), tall = Math.random() < 0.5, w = tall ? "taller" : "shorter", ai = hs[0] > hs[1] === tall ? 0 : 1;
      return { p: [`Which tower is ${w}?`], pic: towers(hs, ["A", "B"], sample([C.coral, C.sky, C.leaf, C.violet], 2)), a: choice(["A", "B"], ai, 2), steps: [`Tower A is ${hs[0]} cubes tall. Tower B is ${hs[1]} cubes tall.`, `${Math.max(...hs)} is more than ${Math.min(...hs)}.`, `Tower ${"AB"[ai]} is ${w}.`], ans: `Tower ${"AB"[ai]}` };
    } },
    { n: "Taller or shorter?", d: "Choose the right word", h: "Taller things reach higher up.", g() {
      const [te, tn, se, sn] = pick(TALLPAIRS), tallLeft = Math.random() < 0.5, aboutTall = Math.random() < 0.5, x = aboutTall ? tn : sn, y = aboutTall ? sn : tn, w = aboutTall ? "taller" : "shorter";
      return { p: ["Choose a word to complete the sentence.", `The ${x} is ____ than the ${y}.`], pic: tallLeft ? sizePair(te, 190, se, 90) : sizePair(se, 90, te, 190), a: choice(["taller", "shorter"], aboutTall ? 0 : 1, 2), steps: [`Look at the tops. The ${tn} reaches higher.`, `So the ${tn} is taller and the ${sn} is shorter.`, `The ${x} is ${w} than the ${y}.`], ans: w };
    } },
    { n: "Tallest and shortest", d: "Compare four candles", h: "They all stand on the same line. Look at the tops.", g() {
      const ls = sample(range(2, 9), 4), tall = Math.random() < 0.5, w = tall ? "tallest" : "shortest", ai = ls.indexOf(tall ? Math.max(...ls) : Math.min(...ls));
      return { p: [`Which candle is the ${w}?`], pic: sticks(ls, true, sample(PAL.map((p) => p[0]), 4)), a: choice(["A", "B", "C", "D"], ai, 4), steps: ["All the candles stand on the same line, so compare their tops.", `Candle ${"ABCD"[ai]} reaches the ${tall ? "highest" : "lowest"}.`, `Candle ${"ABCD"[ai]} is the ${w}.`], ans: `Candle ${"ABCD"[ai]}` };
    } },
    { n: "Longest and shortest", d: "Compare three pencils", h: "They all start in the same place. Look at where they end.", g() {
      const ls = sample(range(3, 9), 3), long = Math.random() < 0.5, w = long ? "longest" : "shortest", ai = ls.indexOf(long ? Math.max(...ls) : Math.min(...ls));
      return { p: [`Which pencil is the ${w}?`], pic: sticks(ls, false, sample(PAL.map((p) => p[0]), 3)), a: choice(["A", "B", "C"], ai, 3), steps: ["All the pencils start in the same place, so compare where they end.", `Pencil ${"ABC"[ai]} ${long ? "goes the furthest" : "stops first"}.`, `Pencil ${"ABC"[ai]} is the ${w}.`], ans: `Pencil ${"ABC"[ai]}` };
    } },
    { n: "Measure with paper clips", d: "How many long?", h: "Count the paper clips under the object.", g() {
      const [nm, col] = pick(LONGTHINGS), n = R(3, 9);
      return { p: ["Complete the sentence."], pic: unitBar(n, col, "clip"), a: fill([`The ${nm} is`, B(n, 2), "paper clips long."]), steps: [`The paper clips are lined up under the ${nm}.`, `Count the paper clips: ${range(1, n).join(", ")}.`, `The ${nm} is ${n} paper clips long.`], ans: `${n} paper clips` };
    } },
    { n: "Measure and compare with cubes", d: "How much longer?", h: "Count the cubes under each ribbon. Then find the difference.", g() {
      const b = R(2, 3), a = R(b + 2, 7);
      return { p: ["Complete the sentences."], pic: twoOnCubes(a, b, C.coral, C.sky), a: fill(["The red ribbon is", B(a, 1), "cubes long."], ["The blue ribbon is", B(b, 1), "cubes long."], ["The red ribbon is", B(a - b, 1), "cubes longer than the blue ribbon."]), steps: [`Count the cubes under the red ribbon: ${a}.`, `Count the cubes under the blue ribbon: ${b}.`, `${a} − ${b} = ${a - b}, so the red ribbon is ${a - b} cubes longer.`], ans: `${a} cubes, ${b} cubes, ${a - b} cubes longer` };
    } },
    { n: "True sentences", d: "Check each one", h: "Count the cubes next to each object. Then read each sentence slowly.", g() {
      const [h1, h2] = sample(range(2, 6), 2), d = Math.abs(h1 - h2), rel = h1 < h2 ? "shorter" : "taller";
      let f;
      do { f = [0, 1, 2].map(() => Math.random() < 0.5); } while (f.every((x) => x) || !f.some((x) => x));
      const opts = [`The tin is ${cu(f[0] ? h1 : h1 + 1)} tall.`, `The bottle is ${cu(f[1] ? h2 : h2 - 1)} tall.`, `The tin is ${cu(f[2] ? d : d + 1)} ${rel} than the bottle.`], nT = f.filter((x) => x).length;
      return { p: ["Which sentences are correct?"], pic: cubeTall([["🥫", h1], ["🧴", h2]]), a: picks(opts, [0, 1, 2].filter((i) => f[i]), 1), steps: [`The tin is ${cu(h1)} tall.`, `The bottle is ${cu(h2)} tall.`, `${Math.max(h1, h2)} − ${Math.min(h1, h2)} = ${d}, so the tin is ${cu(d)} ${rel} than the bottle.`], ans: `${nT} correct ${nT === 1 ? "sentence" : "sentences"}, shown in green` };
    } },
    { n: "Measure with a ruler", d: "Centimetres", h: "The brick starts at 0. Read the number where it ends.", g() {
      const len = R(2, 9), col = pick(PAL)[0];
      return { p: ["Complete the sentence."], pic: rulerPic(10, (X) => `<rect x="${X(0)}" y="14" width="${X(len) - X(0)}" height="46" rx="6" fill="${col}" stroke="${INK}" stroke-width="3"/>`), a: fill(["The brick is", B(len, 2), "cm long."]), steps: ["The brick starts at 0.", `It ends at ${len}.`, `The brick is ${len} cm long.`], ans: `${len} cm` };
    } },
    { n: "Not starting at 0", d: "True or false?", h: "Check where the brick starts. Count the jumps from the start to the end.", g() {
      const s = R(1, 3), len = R(3, 6), e = s + len, truth = Math.random() < 0.4, said = truth ? len : e, col = pick(PAL)[0];
      return { p: ["Is the sentence true or false?", `"The brick is ${said} cm long."`], pic: rulerPic(10, (X) => `<rect x="${X(s)}" y="14" width="${X(e) - X(s)}" height="46" rx="6" fill="${col}" stroke="${INK}" stroke-width="3"/>`), a: choice(["true", "false"], truth ? 0 : 1, 2), steps: [`The brick starts at ${s}, not at 0. It ends at ${e}.`, `Count the jumps from ${s} to ${e}: ${len}.`, `The brick is ${len} cm long, so the sentence is ${truth ? "true" : "false"}.`], ans: truth ? "true" : "false" };
    } },
  ],
});

addTest({
  id: "mass-volume", o: 8, name: "Mass and volume",
  blurb: "Heavier and lighter, measuring mass with cubes, and full and empty.",
  skills: [
    { n: "Heavier and lighter", d: "Read the balance", h: "The heavier side of the balance goes down.", g() {
      const [he, hn, le, ln2] = pick(HEAVY1), left = Math.random() < 0.5, heavy = Math.random() < 0.5, w = heavy ? "heavier" : "lighter", names = left ? [hn, ln2] : [ln2, hn], ans = heavy ? hn : ln2;
      return { p: [`Which object is ${w}?`], pic: left ? balance(he, le, "l") : balance(le, he, "r"), a: choice(names.map((n) => `the ${n}`), names.indexOf(ans), 2), steps: ["The heavier side of the balance goes down.", `The ${hn} side is down, so the ${hn} is heavier.`, `The ${ans} is ${w}.`], ans: `the ${ans}` };
    } },
    { n: "Mass in cubes", d: "A level balance", h: "When the balance is level, both sides have the same mass. Count the cubes.", g() {
      const [e, nm] = pick(MOBJ), n = R(2, 9);
      return { p: [`What is the mass of the ${nm}?`], pic: cubeBalance([e], n), a: fill([`The mass of the ${nm} is`, B(n, 2), "cubes."]), steps: ["The balance is level, so both sides have the same mass.", `Count the cubes: ${n}.`, `The mass of the ${nm} is ${cu(n)}.`], ans: cu(n) };
    } },
    { n: "Find the mass of one object", d: "Use two balances", h: "Find the mass of the first object. How many more cubes are needed when the second object is added?", g() {
      const [o1, o2] = sample(MOBJ, 2), a = R(2, 5), b = R(2, 4);
      return { p: [`What is the mass of the ${o2[1]}?`], pic: small(cubeBalance([o1[0]], a), 300) + small(cubeBalance([o1[0], o2[0]], a + b), 300), a: fill([`The mass of the ${o2[1]} is`, B(b, 2), "cubes."]), steps: [`The ${o1[1]} has a mass of ${a} cubes.`, `The ${o1[1]} and the ${o2[1]} together have a mass of ${a + b} cubes.`, `${a + b} − ${a} = ${b}, so the ${o2[1]} has a mass of ${b} cubes.`], ans: cu(b) };
    } },
    { n: "Lightest and heaviest", d: "Compare three objects", h: "Count the cubes for each object. More cubes means heavier.", g() {
      const os = sample(MOBJ, 3), ms = sample(range(2, 8), 3), heavy = Math.random() < 0.5, w = heavy ? "heaviest" : "lightest", ai = ms.indexOf(heavy ? Math.max(...ms) : Math.min(...ms));
      return { p: [`${pick(NAMES)} finds how many cubes balance each object.`, `Which object is the ${w}?`], pic: massRows(os.map((o, i) => [o[0], ms[i]])), a: choice(os.map((o) => `the ${o[1]}`), ai, 3), steps: [os.map((o, i) => `The ${o[1]} is ${cu(ms[i])}`).join(". ") + ".", `${heavy ? "The most" : "The fewest"} cubes is ${ms[ai]}.`, `The ${os[ai][1]} is the ${w}.`], ans: `the ${os[ai][1]}` };
    } },
    { n: "Full and empty", d: "Match the glasses", h: "Look at how high the juice comes up the glass.", g() {
      const fs = sample([0, 1, 2, 3], 3), ord = shuffle([0, 1, 2]);
      return { p: ["Match the glasses to the labels."], a: match(fs.map((f) => glass(f)), ord.map((i) => GLASSW[fs[i]]), fs.map((_, i) => ord.indexOf(i))), steps: fs.slice().sort((a, b) => a - b).map((f) => GLASSWHY[f]) };
    } },
    { n: "Capacity", d: "How many glasses fill it?", h: "Count the glasses. For 2 tanks you need the same number again.", g() {
      const nm = pick(NAMES), n = R(3, 6);
      return { p: [`${nm} uses all of these glasses of water to fill 1 fish tank.`, "Complete the sentences."], pic: emojiRow("🥛", n, 6, 58), a: fill(["1 fish tank holds", B(n, 2), "glasses of water."], ["2 fish tanks hold", B(2 * n, 2), "glasses of water."]), steps: [`Count the glasses: ${n}.`, "2 tanks need the same number again.", `${n} + ${n} = ${2 * n}.`], ans: `${n} glasses and ${2 * n} glasses` };
    } },
    { n: "Greater capacity", d: "Which holds more?", h: "Capacity is how much a container holds. More cups means it holds more.", g() {
      const [n1, n2] = twoNames(), [c1, c2] = pick([["bucket", "jug"], ["pan", "bowl"], ["bottle", "teapot"], ["vase", "mug"]]), [a, b] = sample(range(2, 9), 2), more = Math.random() < 0.6, w = more ? "greater" : "smaller", ai = a > b === more ? 0 : 1;
      return { p: [`${n1} says, "${a} cups of water fill the ${c1}."`, `${n2} says, "${b} cups of water fill the ${c2}."`, `Which container has the ${w} capacity?`], pic: flexRow([small(labelled(c1, emojiRow("☕", a, 5, 52)), 300), small(labelled(c2, emojiRow("☕", b, 5, 52)), 300)], 40, "flex-start"), a: choice([`the ${c1}`, `the ${c2}`], ai, 2), steps: ["Capacity is how much a container holds.", `${Math.max(a, b)} cups is more than ${Math.min(a, b)} cups.`, `The ${[c1, c2][ai]} has the ${w} capacity.`], ans: `the ${[c1, c2][ai]}` };
    } },
  ],
});

addTest({
  id: "money", o: 13, name: "Money",
  blurb: "Coins and notes, their values, and counting in 2s, 5s and 10s.",
  skills: [
    { n: "Counters with values", d: "Find the total", h: "Count the dots on one counter. Then count in steps of that number.", g() {
      const v = pick([1, 2, 5, 10]), k = R(2, 4);
      return { p: ["What is the total value of the counters?"], pic: dotCounters(Array(k).fill(v)), a: fill([B(k * v, 2)]), steps: [`Each counter has ${v} ${v === 1 ? "dot" : "dots"}, so each one is worth ${v}.`, `Count in ${v}s: ${range(1, k).map((i) => i * v).join(", ")}.`, `The total value is ${k * v}.`] };
    } },
    { n: "Coin values", d: "Match coins to values", h: "Read the number on each coin. Look for p or £.", g() {
      const vs = sample(COINS8, 3), ord = shuffle([0, 1, 2]);
      return { p: ["Match each coin to its value."], a: match(vs.map((v) => oneCoin(v)), ord.map((i) => (vs[i] >= 100 ? `${vs[i] / 100} ${vs[i] === 100 ? "pound" : "pounds"}` : `${vs[i]} ${vs[i] === 1 ? "penny" : "pence"}`)), vs.map((_, i) => ord.indexOf(i))), steps: vs.map((v) => (v >= 100 ? `£${v / 100} means ${v / 100} ${v === 100 ? "pound" : "pounds"}.` : `${v}p means ${v} ${v === 1 ? "penny" : "pence"}.`)) };
    } },
    { n: "Pounds and pence", d: "Sort the money", h: "Money worth pounds has £ on it. Money worth pence has p on it.", g() {
      const nP = R(1, 2), vs = shuffle([...sample([100, 200, 500, 1000], nP), ...sample([1, 2, 5, 10, 20, 50], 4 - nP)]), pounds = Math.random() < 0.5;
      return { p: [`Which of these are worth ${pounds ? "pounds" : "pence"}?`], a: picks(vs.map((v) => oneCoin(v, 84)), vs.map((v, i) => (v >= 100 === pounds ? i : -1)).filter((i) => i >= 0), 4), steps: ["Money worth pounds has £ on it.", "Money worth pence has p on it.", `The ones worth ${pounds ? "pounds" : "pence"} are shown in green.`], ans: vs.filter((v) => v >= 100 === pounds).map(money).join(", ") };
    } },
    { n: "Compare amounts", d: "Less than, greater than, equal", h: "Work out how much each side is worth. Then compare.", g() {
      let [l1, l2] = pick([[[200, 200, 200], [500]], [[1000, 1000], [2000]], [[100, 100, 100, 100, 100], [500]], [[200, 200], [500]], [[500, 500], [1000]], [[100, 100, 100], [200, 200]], [[1000], [500, 500, 500]], [[200, 200, 200, 200, 200], [1000]], [[500, 500, 500], [2000]], [[100, 100], [200]]]);
      if (Math.random() < 0.5) [l1, l2] = [l2, l1];
      const s1 = sum(l1), s2 = sum(l2);
      return { p: ["Which sign makes this correct?"], pic: flexRow([moneyPic(l1), ring, moneyPic(l2)], 24), a: cmp(s1, s2), steps: [`The first amount is ${money(s1)}.`, `The second amount is ${money(s2)}.`, `${money(s1)} is ${cmpWord(s1, s2)} ${money(s2)}.`] };
    } },
    { n: "Coins in a ten frame", d: "What are they worth altogether?", h: "Count in steps of the coin value. Which coin or note is worth the same?", g() {
      const [v, k] = pick(FRAMECOMBOS), total = v * k, opts = shuffle([total, ...sample([1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter((x) => x !== total && x !== v), 2)]);
      return { p: ["Which coin or note is worth the same as the coins in the ten frame?"], pic: coinFrame(v, k), a: choice(opts.map((x) => oneCoin(x, 84)), opts.indexOf(total), 3), steps: [`There are ${k} coins. Each one is worth ${money(v)}.`, `Count them up: ${range(1, k).map((i) => money(i * v)).join(", ")}.`, `Altogether that is ${money(total)}.`], ans: money(total) };
    } },
    { n: "Notes and coins", d: "How many coins make a note?", h: "Count in steps of the coin value until you reach the note.", g() {
      const [note, coin, k] = pick([[500, 100, 5], [1000, 100, 10], [1000, 200, 5], [2000, 200, 10]]);
      return { p: ["Complete the sentence."], pic: flexRow([oneCoin(note), oneCoin(coin)], 40), a: fill([`A ${money(note)} note is equal to`, B(k, 2), `${money(coin)} coins.`]), steps: [`Count in ${coin / 100}s until you reach ${note / 100}.`, `${range(1, k).map((i) => (i * coin) / 100).join(", ")}.`, `That is ${k} counts, so a ${money(note)} note is equal to ${k} ${money(coin)} coins.`], ans: `${k} coins` };
    } },
    { n: "Who has more money?", d: "Bigger is not always more", h: "A bigger coin is not always worth more. Read the number on each coin.", g() {
      const [n1, n2] = twoNames(), [a, b] = shuffle(Math.random() < 0.6 ? pick(TRICKY) : sample(COINS8, 2)), win = a > b ? n1 : n2;
      return { p: [`${n1} and ${n2} have one coin each.`, "Who has more money?"], pic: flexRow([small(labelled(n1, oneCoin(a)), 110), small(labelled(n2, oneCoin(b)), 110)], 60, "flex-end"), a: choice([n1, n2], a > b ? 0 : 1, 2), steps: [`${n1} has ${money(a)}. ${n2} has ${money(b)}.`, `${money(Math.max(a, b))} is worth more than ${money(Math.min(a, b))}.`, `${win} has more money.`], ans: win };
    } },
    { n: "How many coins?", d: "Count in 2s, 5s and 10s", h: "Count in steps of the coin value until you reach the total.", g() {
      const nm = pick(NAMES), [v, k] = pick([[2, R(2, 10)], [5, R(2, 6)], [10, R(2, 9)]]), total = v * k;
      return { p: [`${nm} has ${total}p in ${v}p coins.`, `How many ${v}p coins does ${nm} have?`], pic: oneCoin(v), a: fill([`${nm} has`, B(k, 2), `${v}p coins.`]), steps: [`Count in ${v}s until you reach ${total}.`, `${range(1, k).map((i) => i * v).join(", ")}.`, `That is ${k} counts, so ${nm} has ${k} coins.`], ans: `${k} coins` };
    } },
    { n: "Mystery coin", d: "Use the clues", h: "The pence coins are 1p, 2p, 5p, 10p, 20p and 50p. Which one fits both clues?", g() {
      const nm = pick(NAMES), P = [1, 2, 5, 10, 20, 50, 100], i = R(1, 5);
      return { p: [`${nm} has one coin.`, `${nm} says, "It is worth more than ${money(P[i - 1])} but less than ${money(P[i + 1])}."`, `What coin has ${nm} got?`], a: fill([`${nm} has a`, B(P[i], 2), "pence coin."]), steps: ["The coins are 1p, 2p, 5p, 10p, 20p, 50p, £1 and £2.", `Only one coin is between ${money(P[i - 1])} and ${money(P[i + 1])}.`, `${nm} has a ${P[i]}p coin.`], ans: `${P[i]}p` };
    } },
  ],
});

addTest({
  id: "time", o: 14, name: "Time",
  blurb: "O'clock and half past, days and months, and before and after.",
  skills: [
    { n: "O'clock", d: "Match clocks and times", h: "At o'clock the long hand points to 12. The short hand shows the hour.", g() {
      const hs = sample(range(1, 12), 3), ord = shuffle([0, 1, 2]);
      return { p: ["Match the clocks to the times."], a: match(hs.map((h) => clock(h, 0, { maxw: 110 })), ord.map((i) => `${words(hs[i])} o'clock`), hs.map((_, i) => ord.indexOf(i))), steps: hs.map((h) => `Long hand on 12, short hand on ${h}: ${words(h)} o'clock.`) };
    } },
    { n: "O'clock or half past", d: "Read the clock", h: "Long hand on 12 is o'clock. Long hand on 6 is half past.", g() {
      const h = R(1, 12), half = Math.random() < 0.6, right = half ? `half past ${h}` : `${h} o'clock`;
      const wrong = half ? [`${h} o'clock`, h === 6 ? "half past 7" : "half past 6"] : [`half past ${h}`, h === 12 ? "half past 1" : "half past 12"];
      return { p: ["What time does the clock show?"], pic: clock(h, half ? 30 : 0), a: mc(right, wrong, 3), steps: half ? ["The long hand points to 6, so it is half past.", `The short hand is just past ${h}.`, `The time is half past ${h}.`] : ["The long hand points to 12, so it is o'clock.", `The short hand points to ${h}.`, `The time is ${h} o'clock.`] };
    } },
    { n: "Tomorrow", d: "Days of the week", h: "Say the days in order. Tomorrow is the next day.", g() {
      const nm = pick(NAMES), d = R(0, 6), D = (k) => DAYNAMES[(d + k + 7) % 7];
      return { p: [`Today is ${D(0)}.`, `${nm} is ${pick(ZOO)} tomorrow.`, "What day will that be?"], a: mc(D(1), [D(0), D(-1), D(2)], 2), steps: [`Today is ${D(0)}.`, "Tomorrow is the next day.", `The day after ${D(0)} is ${D(1)}.`] };
    } },
    { n: "Yesterday and tomorrow", d: "Work out today first", h: "Yesterday was the day before today. Tomorrow is the day after today.", g() {
      const nm = pick(NAMES), d = R(0, 6), D = (k) => DAYNAMES[(d + k) % 7];
      return { p: [`${nm} says, "Yesterday was ${D(0)}."`, "What day is it tomorrow?"], a: mc(D(2), [D(0), D(1), D(3)], 2), steps: [`Yesterday was ${D(0)}, so today is ${D(1)}.`, `Tomorrow is the day after ${D(1)}.`, `Tomorrow is ${D(2)}.`] };
    } },
    { n: "Morning and evening", d: "When do you do it?", h: "Morning is the start of the day. Evening is the end of the day.", g() {
      const nM = R(1, 3), acts = shuffle([...sample(MORNING, nM).map((a) => [...a, 1]), ...sample(EVENING, 4 - nM).map((a) => [...a, 0])]), morn = Math.random() < 0.5, lst = (f) => acts.filter((a) => a[2] === f).map((a) => a[1]).join(", ");
      return { p: [`Which of these do you do in the ${morn ? "morning" : "evening"}?`], a: picks(acts.map((a) => `<span style="font-size:2rem;line-height:1.2">${a[0]}</span><br>${a[1]}`), acts.map((a, i) => (!!a[2] === morn ? i : -1)).filter((i) => i >= 0), 2), steps: [`Morning: ${lst(1)}.`, `Evening: ${lst(0)}.`, `The ${morn ? "morning" : "evening"} ones are shown in green.`], ans: lst(morn ? 1 : 0) };
    } },
    { n: "Before and after", d: "What happens first?", h: "Think about which thing you do first.", g() {
      const [pre, post, w, why] = pick(BEFAFT);
      return { p: ["Choose a word to complete the sentence.", `${pre ? pre + " " : ""}____ ${post}`], a: choice(pre ? ["before", "after"] : ["Before", "After"], w === "before" ? 0 : 1, 2), steps: [why, `The missing word is ${w}.`], ans: w };
    } },
    { n: "Longest and shortest time", d: "Minutes and hours", h: "1 hour is the same as 60 minutes.", g() {
      const ns = sample(NAMES, 3), ds = sample(DURS, 3), long = Math.random() < 0.6, w = long ? "longest" : "shortest", ms = ds.map((x) => x[1]), ai = ms.indexOf(long ? Math.max(...ms) : Math.min(...ms)), hrs = ds.filter((x) => x[1] >= 60);
      return { p: [`${ns[0]}, ${ns[1]} and ${ns[2]} play in the park.`, ...ns.map((n, i) => `${n} plays for ${ds[i][0]}.`), `Who plays for the ${w} time?`], a: choice(ns, ai, 3), steps: [hrs.length ? `${hrs.map((x) => `${cap(x[0])} is ${x[1]} minutes`).join(". ")}.` : "All the times are in minutes, so compare the numbers.", `The ${w} time is ${ds[ai][0]}.`, `${ns[ai]} plays for the ${w} time.`], ans: ns[ai] };
    } },
    { n: "Months of the year", d: "Before and after", h: "Say the months in order from January.", g() {
      const m = R(0, 11), aft = Math.random() < 0.5, M = (k) => MONTHS[(m + k + 12) % 12], right = M(aft ? 1 : -1);
      return { p: [`Which month comes ${aft ? "after" : "before"} ${M(0)}?`], a: mc(right, [M(aft ? -1 : 1), M(aft ? 2 : -2), M(aft ? 3 : -3)], 2), steps: [`Say the months in order: ${M(-1)}, ${M(0)}, ${M(1)}.`, `${right} comes ${aft ? "after" : "before"} ${M(0)}.`] };
    } },
    { n: "Seconds, minutes, hours", d: "Choose the right unit", h: "Seconds are very short. Minutes are longer. Hours are the longest.", g() {
      const [s, w, why] = pick(TUNITS);
      return { p: ["Choose a word to complete the sentence.", s], a: choice(["seconds", "minutes", "hours"], ["seconds", "minutes", "hours"].indexOf(w), 3), steps: ["Seconds are very short. Minutes are longer. Hours are the longest.", why, `The missing word is ${w}.`], ans: w };
    } },
  ],
});


MATHS.years.push({ year: 1, tests: TESTS.slice().sort((a, b) => a.o - b.o) });
})();
(function () {

/* Shared helpers: random numbers, answer builders and all the pictures (inline SVG).
   Each topic file calls addTest({id, o, name, blurb, skills:[{n, d, h, g}]}).
   A skill's g() returns one question as plain data:
   { p:[prompt lines], pic, pic2 (picture once solved), a:answer spec, steps:[...], h (hint, optional) } */
const TESTS = [];
const addTest = (t) => TESTS.push(t);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[R(0, a.length - 1)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const INK = "#12343B";
const C = { sun: "#FFC93C", sky: "#8ECAE6", coral: "#E4572E", green: "#1F8A7D", violet: "#8E6BD1", leaf: "#3FA34D", pink: "#F29CB7", sand: "#FFE9A8" };
const NAMES = ["Eva", "Max", "Kim", "Tom", "Mia", "Ravi", "Aiko", "Sam", "Alex", "Mo", "Rosie", "Amir"];

/* ---------- answer builders ---------- */
const B = (a, n = 3) => ({ a, n });                       // a number box (a may be a list of accepted values)
const F = (n, d) => ({ f: [B(n, 2), B(d, 2)] });          // a fraction with two boxes
const FN = (n, d) => ({ f: [B(n, 2), d] });               // numerator box, fixed denominator
const FD = (n, d) => ({ f: [n, B(d, 2)] });               // fixed numerator, denominator box
const fill = (...rows) => ({ k: "fill", rows });
const choice = (opts, a, cols) => ({ k: "choice", opts, a, cols });
const picks = (opts, a, cols) => ({ k: "pick", opts, a, cols });
const order = (items, a, labels) => ({ k: "order", items, a, labels });
const match = (left, right, map) => ({ k: "match", left, right, map });
// build a shuffled multiple choice from a correct answer and wrong answers
function mc(right, wrong, cols) { const opts = shuffle([right, ...wrong]); return choice(opts, opts.indexOf(right), cols); }
const CMP = ["&lt;", "&gt;", "="];
const cmp = (x, y) => choice(CMP, x < y ? 0 : x > y ? 1 : 2, 3);
const cmpWord = (x, y) => (x < y ? "less than" : x > y ? "greater than" : "equal to");
const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const money = (p) => (p >= 100 ? `£${Math.floor(p / 100)}${p % 100 ? ` and ${p % 100}p` : ""}` : `${p}p`);
const poundRow = (p) => ["£", B(Math.floor(p / 100), 2), "and", B(p % 100, 2), "p"];

/* ---------- drawing basics ---------- */
const svg = (w, h, body, label, maxw) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label || "Picture"}" style="width:100%${maxw ? `;max-width:${maxw}px;margin:0 auto` : ""}">${body}</svg>`;
const tx = (x, y, t, s = 40, fill = "var(--ink)", anchor = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${anchor}" fill="${fill}">${t}</text>`;
const sfrac = (x, y, n, d, s = 34, fill = "var(--ink)") => tx(x, y - s * 0.22, n, s, fill) + `<line x1="${x - s * 0.55}" y1="${y}" x2="${x + s * 0.55}" y2="${y}" stroke="${fill}" stroke-width="3"/>` + tx(x, y + s * 0.92, d, s, fill);
// text that may be a fraction written "a/b"; y is the text baseline
const lab = (x, y, t, s, fill) => (/^[\d?]+\/\d+$/.test(t) ? sfrac(x, y - s * 0.32, t.split("/")[0], t.split("/")[1], s * 0.95, fill) : tx(x, y, t, s, fill));
const ln = (x1, y1, x2, y2, col = "var(--ink)", w = 4, extra = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" ${extra}/>`;
const big = (t) => `<div class="bignum">${t}</div>`;
const table = (head, rows) => `<div class="scroll"><table class="tbl"><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;

/* ---------- place value ---------- */
const counter = (x, y, v, r = 32) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${{ 100: "#3FA34D", 10: "#FFC93C", 1: "#E4572E" }[v]}" stroke="${INK}" stroke-width="2"/>` + tx(x, y + r * 0.3, v, r * 0.78, v === 10 ? INK : "#fff");
function pvChart(h, t, o) {
  let s = "";
  [["Hundreds", h, 100, "#CFE8C6"], ["Tens", t, 10, "#FFE9A8"], ["Ones", o, 1, "#F8B8A8"]].forEach(([nm, n, v, c], i) => {
    const x = i * 300;
    s += `<rect x="${x + 2}" y="2" width="296" height="64" fill="${c}" stroke="var(--ink)" stroke-width="3"/><rect x="${x + 2}" y="66" width="296" height="296" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + tx(x + 150, 47, nm, 34, INK);
    for (let k = 0; k < n; k++) s += counter(x + 62 + (k % 3) * 88, 116 + Math.floor(k / 3) * 90, v, 34);
  });
  return svg(900, 364, s, "A place value chart with counters in the hundreds, tens and ones columns", 620);
}
function counterSet(list, per = 8) {
  let s = "";
  list.forEach((v, i) => (s += counter(50 + (i % per) * 100, 50 + Math.floor(i / per) * 100, v, 40)));
  return svg(per * 100, Math.ceil(list.length / per) * 100, s, "Place value counters", per * 64);
}
const countersFor = (n) => [...Array(Math.floor(n / 100)).fill(100), ...Array(Math.floor(n / 10) % 10).fill(10), ...Array(n % 10).fill(1)];

/* ---------- number lines, bars, part-whole, columns ---------- */
function numLine({ min, max, step, labels, arrow }) {
  const X = (v) => 60 + (880 * (v - min)) / (max - min), n = Math.round((max - min) / step);
  let s = ln(60, 150, 940, 150);
  for (let i = 0; i <= n; i++) s += ln(X(min + i * step), 130, X(min + i * step), 170);
  labels.forEach(([v, t]) => (s += lab(X(v), 218, String(t), 38, "var(--ink)")));
  if (arrow !== undefined) s += `<rect x="${X(arrow) - 48}" y="6" width="96" height="62" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + ln(X(arrow), 70, X(arrow), 118, C.coral, 6) + `<polygon points="${X(arrow) - 13},112 ${X(arrow) + 13},112 ${X(arrow)},136" fill="${C.coral}"/>`;
  return svg(1000, 250, s, "A number line with an arrow pointing to one of the marks", 760);
}
// rows of cells {w:width share, t:text, c:colour, gap:true to leave a space}
function barModel(rows, maxw = 760) {
  let s = "";
  const full = Math.max(...rows.map((r) => r.reduce((a, c) => a + c.w, 0)));
  rows.forEach((row, r) => {
    let x = 10;
    row.forEach((c) => {
      const w = (980 * c.w) / full;
      if (!c.gap) { s += `<rect x="${x}" y="${10 + r * 100}" width="${w}" height="100" fill="${c.c || "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`; if (c.t !== undefined) s += lab(x + w / 2, 10 + r * 100 + 65, String(c.t), c.s || 42, c.c ? INK : c.col || "var(--ink)"); }
      x += w;
    });
  });
  return svg(1000, rows.length * 100 + 20, s, "A bar model", maxw);
}
function partWhole(w, l, r, unk) {
  const circ = (x, y, t, u, fillc) => `<circle cx="${x}" cy="${y}" r="86" fill="${fillc}" stroke="var(--ink)" stroke-width="5"${u ? ' stroke-dasharray="14 10"' : ""}/>` + lab(x, y + 14, String(t), 38, fillc === C.sun ? INK : "var(--ink)");
  return svg(700, 410, ln(350, 95, 150, 315, "var(--ink)", 5) + ln(350, 95, 550, 315, "var(--ink)", 5) + circ(350, 95, w, unk === "w", unk === "w" ? "var(--surface)" : C.sun) + circ(150, 315, l, unk === "l", "var(--surface)") + circ(550, 315, r, unk === "r", "var(--surface)"), "A part-whole model with one missing number", 470);
}
function column(a, b, op, res, resCol) {
  const cell = 84, cols = 4;
  let s = "";
  const row = (str, y, col) => { str = String(str); for (let i = 0; i < str.length; i++) s += tx((cols - str.length + i) * cell + cell / 2, y, str[i], 56, col || "var(--ink)"); };
  ["H", "T", "O"].forEach((h, i) => (s += tx((i + 1) * cell + cell / 2, 50, h, 36, "var(--muted)")));
  row(a, 140); row(b, 224); s += tx(cell / 2, 224, op, 56);
  s += ln(16, 248, cols * cell - 8, 248, "var(--ink)", 5) + ln(16, 342, cols * cell - 8, 342, "var(--ink)", 5);
  if (res !== undefined) row(res, 316, resCol);
  return svg(cols * cell, 356, s, "A calculation set out in hundreds, tens and ones columns", 290);
}

/* ---------- arrays and groups ---------- */
function dots(r, c, col = C.coral) {
  let s = "";
  for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += `<circle cx="${40 + j * 70}" cy="${40 + i * 70}" r="26" fill="${col}"/>`;
  return svg(c * 70 + 10, r * 70 + 10, s, "An array of counters in rows and columns", Math.min(560, c * 50));
}
function plates(n, per, col = C.leaf) {
  let s = "";
  const w = 220, cols = per <= 4 ? 2 : 3, rows = Math.ceil(per / cols);
  for (let i = 0; i < n; i++) {
    const cx = i * w + w / 2;
    s += `<ellipse cx="${cx}" cy="110" rx="102" ry="96" fill="var(--bg)" stroke="var(--ink)" stroke-width="4"/>`;
    for (let k = 0; k < per; k++) s += `<circle cx="${cx + ((k % cols) - (cols - 1) / 2) * 48}" cy="${110 + (Math.floor(k / cols) - (rows - 1) / 2) * 48}" r="19" fill="${col}"/>`;
  }
  return svg(n * w, 214, s, "Plates with the same number of counters on each", Math.min(760, n * 150));
}
function tensOnes(tens, ones, rows) { // a tens and ones chart with the same counters in each row
  let s = `<rect x="2" y="2" width="496" height="60" fill="#FFE9A8" stroke="var(--ink)" stroke-width="3"/><rect x="498" y="2" width="400" height="60" fill="#F8B8A8" stroke="var(--ink)" stroke-width="3"/>` + tx(250, 44, "Tens", 34, INK) + tx(698, 44, "Ones", 34, INK);
  for (let r = 0; r < rows; r++) {
    const y = 62 + r * 84;
    s += `<rect x="2" y="${y}" width="496" height="84" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><rect x="498" y="${y}" width="400" height="84" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>`;
    for (let k = 0; k < tens; k++) s += counter(48 + k * 66, y + 42, 10, 28);
    for (let k = 0; k < ones; k++) s += counter(544 + k * 66, y + 42, 1, 28);
  }
  return svg(900, 64 + rows * 84, s, "A tens and ones chart with equal rows of counters", 600);
}

/* ---------- fractions ---------- */
function fracBar(d, sh, col = C.coral, maxw = 640) {
  const w = 960 / d;
  let s = "";
  for (let i = 0; i < d; i++) s += `<rect x="${20 + i * w}" y="10" width="${w}" height="120" fill="${sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`;
  return svg(1000, 140, s, "A bar split into equal parts with some parts shaded", maxw);
}
function fracPie(d, sh, col = C.coral, maxw = 250) {
  let s = "";
  for (let i = 0; i < d; i++) {
    const a0 = (2 * Math.PI * i) / d - Math.PI / 2, a1 = (2 * Math.PI * (i + 1)) / d - Math.PI / 2;
    s += `<path d="M150 150 L${150 + 135 * Math.cos(a0)} ${150 + 135 * Math.sin(a0)} A135 135 0 0 1 ${150 + 135 * Math.cos(a1)} ${150 + 135 * Math.sin(a1)} Z" fill="${sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`;
  }
  return svg(300, 300, s, "A circle split into equal parts with some parts shaded", maxw);
}
const shaded = (d, n) => shuffle(range(0, d - 1)).slice(0, n).reduce((a, i) => ((a[i] = 1), a), Array(d).fill(0));
const firstN = (d, n) => range(0, d - 1).map((i) => (i < n ? 1 : 0));
function fracWall(dens) {
  let s = "";
  dens.forEach((d, r) => { for (let i = 0; i < d; i++) s += `<rect x="${10 + (i * 980) / d}" y="${10 + r * 80}" width="${980 / d}" height="80" fill="${[C.sand, "#CFE8C6", "#F8C8D8", C.sky][r % 4]}" stroke="var(--ink)" stroke-width="3"/>` + sfrac(10 + ((i + 0.5) * 980) / d, 10 + r * 80 + 38, 1, d, 26, INK); });
  return svg(1000, dens.length * 80 + 20, s, "A fraction wall", 760);
}

/* ---------- measures ---------- */
function jug(cap, level, step, labels, maxw = 230) {
  const top = 60, bot = 336, Y = (v) => bot - ((bot - top) * v) / cap;
  let s = `<rect x="63" y="${Y(level)}" width="174" height="${bot - Y(level) + 6}" fill="#6BB8E8"/><path d="M60 22 L60 330 Q60 345 75 345 L225 345 Q240 345 240 330 L240 22" fill="none" stroke="var(--ink)" stroke-width="6"/><path d="M240 80 Q300 80 300 135 L300 215 Q300 268 240 268" fill="none" stroke="var(--ink)" stroke-width="6"/>`;
  if (step) for (let v = step; v <= cap; v += step) s += ln(63, Y(v), v % (step * 5) === 0 || step * 5 > cap ? 108 : 90, Y(v), "var(--ink)", 3);
  (labels || []).forEach(([v, t]) => (s += tx(116, Y(v) + 9, t, 25, "var(--ink)", "start")));
  return svg(320, 360, s, "A measuring jug with some water in it", maxw);
}
function dial(total, major, minor, value, fmt) {
  const P = (v, r) => { const a = (2 * Math.PI * v) / total - Math.PI / 2; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; };
  let s = `<circle cx="200" cy="200" r="190" fill="var(--surface)" stroke="${C.violet}" stroke-width="12"/>`;
  for (let v = 0; v < total; v += minor) {
    const M = v % major === 0, [x1, y1] = P(v, 180), [x2, y2] = P(v, M ? 152 : 164);
    s += ln(x1, y1, x2, y2, "var(--ink)", M ? 4 : 2);
    if (M) { const [x, y] = P(v, 118); s += tx(x, y + 9, fmt(v), 25); }
  }
  const [x, y] = P(value, 146);
  s += ln(200, 200, x, y, C.coral, 7, 'stroke-linecap="round"') + `<circle cx="200" cy="200" r="12" fill="var(--ink)"/>`;
  return svg(400, 400, s, "Weighing scales with a pointer on the dial", 300);
}
function rulerPic(maxCm, body, extraH = 0, top = 70) { // a ruler from 0 to maxCm with something drawn above it
  const W = maxCm * 100 + 100, X = (k) => 50 + 100 * k;
  let t = `<rect x="2" y="${top + 2}" width="${W - 4}" height="156" rx="14" fill="#FFD75E" stroke="#C99700" stroke-width="3"/>`;
  for (let i = 0; i <= maxCm * 10; i++) { const x = 50 + 10 * i, len = i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 20; t += ln(x, top + 3, x, top + 3 + len, INK, i % 10 === 0 ? 3 : 1.5); }
  for (let k = 0; k <= maxCm; k++) t += tx(X(k), top + 120, k, 58, INK);
  return svg(W, top + 164 + extraH, body(X) + t, "Something lying above a centimetre ruler", maxCm < 12 ? 760 : 0);
}

/* ---------- money ---------- */
function coins(list, per = 6, maxw) {
  const st = (v) => (v >= 100 ? ["#E8C24A", "#A87A12"] : v >= 5 ? ["#D5DBDF", "#7F8C93"] : ["#C97B4A", "#8A4B25"]);
  let s = "", x = 0, y = 0;
  const W = per * 130;
  list.forEach((v) => {
    const w = v >= 500 ? 250 : 130;
    if (x + w > W) { x = 0; y += 130; }
    if (v >= 500) s += `<rect x="${x + 8}" y="${y + 18}" width="234" height="94" rx="8" fill="${v === 500 ? "#9AD4C8" : v === 1000 ? "#F2B872" : "#C9B3EA"}" stroke="${INK}" stroke-width="3"/>` + tx(x + 125, y + 82, "£" + v / 100, 46, INK);
    else { const r = v === 200 ? 58 : v === 100 || v === 50 ? 52 : v === 2 || v === 10 ? 46 : v === 20 ? 42 : 38, [f, b] = st(v); s += `<circle cx="${x + 65}" cy="${y + 65}" r="${r}" fill="${f}" stroke="${b}" stroke-width="5"/>` + tx(x + 65, y + 65 + r * 0.24, v >= 100 ? "£" + v / 100 : v + "p", r * 0.66, INK); }
    x += w;
  });
  return svg(W, y + 130, s, "Money: " + list.map((v) => (v >= 100 ? "£" + v / 100 : v + "p")).join(", "), maxw || per * 86);
}
// split an amount in pence into notes and coins, largest first
function coinsFor(p, kinds = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1]) { const out = []; kinds.forEach((k) => { while (p >= k) { out.push(k); p -= k; } }); return out; }

/* ---------- time ---------- */
const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
function clock(h, m, o = {}) {
  let s = `<circle cx="150" cy="150" r="142" fill="var(--surface)" stroke="${o.col || C.green}" stroke-width="10"/>`;
  for (let i = 0; i < 60; i++) { const a = (i * 6 * Math.PI) / 180, r1 = i % 5 ? 126 : 118; s += ln(150 + 134 * Math.sin(a), 150 - 134 * Math.cos(a), 150 + r1 * Math.sin(a), 150 - r1 * Math.cos(a), "var(--ink)", i % 5 ? 1.5 : 3.5); }
  for (let i = 0; i < 12; i++) { const a = (i * 30 * Math.PI) / 180; s += tx(150 + 96 * Math.sin(a), 150 - 96 * Math.cos(a) + (o.roman ? 7 : 9), o.roman ? ROMAN[i] : i || 12, o.roman ? 19 : 26); }
  const ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180, ma = (m * 6 * Math.PI) / 180;
  s += ln(150, 150, 150 + 62 * Math.sin(ha), 150 - 62 * Math.cos(ha), "var(--ink)", 9, 'stroke-linecap="round"') + ln(150, 150, 150 + 104 * Math.sin(ma), 150 - 104 * Math.cos(ma), C.coral, 5, 'stroke-linecap="round"') + `<circle cx="150" cy="150" r="8" fill="var(--ink)"/>`;
  return svg(300, 300, s, "An analogue clock", o.maxw || 230);
}
const hm = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
function timeWords(h, m) {
  const nx = (h % 12) + 1;
  if (m === 0) return `${h} o'clock`;
  if (m === 15) return `quarter past ${h}`;
  if (m === 30) return `half past ${h}`;
  if (m === 45) return `quarter to ${nx}`;
  return m < 30 ? `${m} minute${m === 1 ? "" : "s"} past ${h}` : `${60 - m} minute${m === 59 ? "" : "s"} to ${nx}`;
}
const DAYS = ["Mon", "Tue", "Wed", "Thur", "Fri", "Sat", "Sun"];
const DAYNAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
function calendar(start, days) {
  let s = "";
  DAYS.forEach((d, i) => (s += `<rect x="${i * 100 + 2}" y="2" width="100" height="60" fill="${C.violet}" stroke="var(--ink)" stroke-width="2"/>` + tx(i * 100 + 52, 43, d, 30, "#fff")));
  const rows = Math.ceil((start + days) / 7);
  for (let r = 0; r < rows; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c - start + 1; s += `<rect x="${c * 100 + 2}" y="${62 + r * 62}" width="100" height="62" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>` + (n >= 1 && n <= days ? tx(c * 100 + 52, 62 + r * 62 + 43, n, 30) : ""); }
  return svg(704, 64 + rows * 62, s, "A calendar page for one month", 560);
}

/* ---------- shapes ---------- */
const poly = (pts, fillc, sw = 4) => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fillc}" stroke="var(--ink)" stroke-width="${sw}" stroke-linejoin="round"/>`;
const regular = (n, cx, cy, r, rot = -90) => range(0, n - 1).map((i) => [+(cx + r * Math.cos(((rot + (360 * i) / n) * Math.PI) / 180)).toFixed(1), +(cy + r * Math.sin(((rot + (360 * i) / n) * Math.PI) / 180)).toFixed(1)]);
const shapeBox = (pts, fillc, label) => svg(200, 200, poly(pts, fillc), label || "A flat shape", 150);

/* ---------- statistics ---------- */
function pictogram(rows, sym, col) { // rows: [name, number of symbols (halves allowed)]
  const one = (x, y, half) => (sym === "star"
    ? `<polygon points="${regular(5, x, y, 26).map((p, i, a) => { const q = regular(5, x, y, 11, -54)[i]; return p.join(",") + " " + q.join(","); }).join(" ")}" fill="${col}" stroke="${INK}" stroke-width="2" ${half ? `clip-path="inset(0 50% 0 0)"` : ""}/>`
    : `<circle cx="${x}" cy="${y}" r="24" fill="${col}" stroke="${INK}" stroke-width="2" ${half ? `clip-path="inset(0 50% 0 0)"` : ""}/>`);
  let s = "";
  const W = 260 + 62 * Math.max(6, ...rows.map((r) => Math.ceil(r[1])));
  rows.forEach(([name, n], r) => {
    const y = r * 70;
    s += `<rect x="2" y="${y + 2}" width="240" height="70" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><rect x="242" y="${y + 2}" width="${W - 244}" height="70" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + tx(122, y + 49, name, 30);
    for (let k = 0; k < Math.floor(n); k++) s += one(284 + k * 62, y + 37, false);
    if (n % 1) s += one(284 + Math.floor(n) * 62, y + 37, true);
  });
  return svg(W, rows.length * 70 + 4, s, "A pictogram", 620);
}
const keyLine = (sym, col, text) => `<p class="help" style="text-align:center;font-size:1.1rem;color:var(--ink)"><b>Key</b> <svg viewBox="0 0 60 60" style="display:inline-block;width:34px;vertical-align:middle" aria-hidden="true">${sym === "star" ? `<polygon points="${regular(5, 30, 32, 26).map((p, i) => p.join(",") + " " + regular(5, 30, 32, 11, -54)[i].join(",")).join(" ")}" fill="${col}" stroke="${INK}" stroke-width="2"/>` : `<circle cx="30" cy="30" r="24" fill="${col}" stroke="${INK}" stroke-width="2"/>`}</svg> = ${text}</p>`;
function barChart(labels, values, step, top, yl, xl, cols) {
  const H = 400, x0 = 110, y0 = 30, W = Math.max(520, labels.length * 130), Y = (v) => y0 + H - (H * v) / top;
  let s = "";
  for (let v = 0; v <= top; v += step) s += ln(x0, Y(v), x0 + W, Y(v), "var(--line)", 2) + tx(x0 - 14, Y(v) + 10, v, 28, "var(--ink)", "end");
  labels.forEach((l, i) => {
    const bw = W / labels.length, x = x0 + i * bw + bw * 0.22;
    if (values[i] !== null) s += `<rect x="${x}" y="${Y(values[i])}" width="${bw * 0.56}" height="${Y(0) - Y(values[i])}" fill="${(cols || [C.sun, C.sky, C.leaf, C.coral, C.violet, C.pink])[i % 6]}" stroke="var(--ink)" stroke-width="3"/>`;
    s += tx(x0 + i * bw + bw / 2, y0 + H + 40, l, 28);
  });
  s += ln(x0, y0 - 10, x0, y0 + H, "var(--ink)", 4) + ln(x0, y0 + H, x0 + W + 10, y0 + H, "var(--ink)", 4) + tx(x0 + W / 2, y0 + H + 84, xl, 28, "var(--muted)") + `<text x="34" y="${y0 + H / 2}" font-size="28" text-anchor="middle" fill="var(--muted)" transform="rotate(-90 34 ${y0 + H / 2})">${yl}</text>`;
  return svg(x0 + W + 30, y0 + H + 100, s, "A bar chart", 640);
}


/* Extra helpers and pictures for the Year 2 topics. */
const W_ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const W_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const words = (n) => (n < 20 ? W_ONES[n] : W_TENS[Math.floor(n / 10)] + (n % 10 ? "-" + W_ONES[n % 10] : ""));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const coinList = (l) => l.map((v) => (v >= 100 ? "£" + v / 100 : v + "p")).join(" + ");
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const side = (a, b, gap = 40) => `<div style="display:flex;gap:${gap}px;justify-content:center;align-items:flex-end;flex-wrap:wrap">${a}${b}</div>`;
const labelled = (label, pic) => `<div style="text-align:center"><div style="font-family:var(--display);font-weight:600;margin-bottom:6px">${label}</div>${pic}</div>`;
const y2time = (h, m) => { const nx = (h % 12) + 1; return m === 0 ? `${h} o'clock` : m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : m === 45 ? `quarter to ${nx}` : m < 30 ? `${m} past ${h}` : `${60 - m} to ${nx}`; };

/* ---------- number pictures ---------- */
function base10(t, o, scale = 1.25) {
  let s = "";
  for (let i = 0; i < t; i++) { const x = 6 + i * 36; s += `<rect x="${x}" y="6" width="28" height="220" fill="${C.sun}" stroke="${INK}" stroke-width="2"/>`; for (let k = 1; k < 10; k++) s += ln(x, 6 + k * 22, x + 28, 6 + k * 22, INK, 1.5); }
  const ox = 6 + t * 36 + (t ? 22 : 0);
  for (let k = 0; k < o; k++) s += `<rect x="${ox + (k % 3) * 36}" y="${198 - Math.floor(k / 3) * 36}" width="28" height="28" fill="${C.coral}" stroke="${INK}" stroke-width="2"/>`;
  const W = Math.max(70, ox + (o ? Math.min(o, 3) * 36 : 0) + 4);
  return svg(W, 232, s, "Base ten blocks: tens rods and ones cubes", W * scale);
}
function tenFrames(n, col = C.coral, frames) {
  const F = frames || Math.max(1, Math.ceil(n / 10)), per = 3, cw = 44;
  let s = "";
  for (let f = 0; f < F; f++) {
    const fx = 6 + (f % per) * (5 * cw + 24), fy = 6 + Math.floor(f / per) * (2 * cw + 20);
    for (let k = 0; k < 10; k++) { const x = fx + (k % 5) * cw, y = fy + Math.floor(k / 5) * cw; s += `<rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"/>`; if (f * 10 + k < n) s += `<circle cx="${x + cw / 2}" cy="${y + cw / 2}" r="16" fill="${col}"/>`; }
  }
  const cols = Math.min(F, per), rows = Math.ceil(F / per);
  return svg(cols * (5 * cw + 24) - 12, rows * (2 * cw + 20) - 8, s, "Ten frames with counters", cols * 215);
}
function tallySvg(n) {
  let s = "", x = 8;
  const mark = (i) => ln(x + i * 11, 6, x + i * 11, 40, "var(--ink)", 3.5, 'stroke-linecap="round"');
  for (let g = 0; g < Math.floor(n / 5); g++) { for (let i = 0; i < 4; i++) s += mark(i); s += ln(x - 6, 34, x + 39, 12, "var(--ink)", 3.5, 'stroke-linecap="round"'); x += 60; }
  for (let i = 0; i < n % 5; i++) s += mark(i);
  const W = Math.max(40, x + (n % 5) * 11 + 6);
  return `<svg viewBox="0 0 ${W} 46" style="display:inline-block;width:${W * 0.8}px;height:auto;vertical-align:middle" role="img" aria-label="Tally marks">${s}</svg>`;
}

/* ---------- measures ---------- */
function thermo(v, label) {
  const Y = (t) => 400 - t * 11.4;
  let s = `<rect x="84" y="30" width="34" height="392" rx="17" fill="var(--surface)" stroke="var(--ink)" stroke-width="4"/><circle cx="101" cy="425" r="30" fill="${C.coral}" stroke="var(--ink)" stroke-width="4"/><rect x="91" y="${Y(v)}" width="20" height="${420 - Y(v)}" fill="${C.coral}"/>`;
  for (let t = 0; t <= 30; t += 2) s += ln(62, Y(t), 84, Y(t), "var(--ink)", 2.5) + tx(54, Y(t) + 8, t, 22, "var(--ink)", "end");
  s += tx(128, 52, "°C", 24, "var(--ink)", "start");
  if (label) s += tx(101, 20, label, 22);
  return svg(190, 462, s, "A thermometer", 160);
}
function balance(l, r, down) {
  return svg(400, 230, `<g transform="rotate(${down === "l" ? -11 : 11} 200 150)"><rect x="40" y="143" width="320" height="14" rx="6" fill="#B07A3B" stroke="${INK}" stroke-width="2"/><text x="85" y="138" font-size="70" text-anchor="middle">${l}</text><text x="315" y="138" font-size="70" text-anchor="middle">${r}</text></g><polygon points="200,152 165,215 235,215" fill="#D9A04E" stroke="${INK}" stroke-width="3"/>`, "A balance with one object on each side", 340);
}
const emojiPic = (e) => `<div class="emoji" aria-hidden="true">${e}</div>`;

/* ---------- shapes ---------- */
const PAL = [[C.pink, "#F7C3D3", "#E77FA2"], [C.sky, "#BFE3F3", "#5FAFD6"], [C.sun, "#FFE08A", "#E0A800"], ["#B7DB8A", "#D4ECB5", "#8CBF55"], ["#C9B3EA", "#E0D2F5", "#A688D8"], ["#F4A261", "#F9C79A", "#D97E36"]];
const dsh = 'stroke-dasharray="8 8"';
function solidBody(kind, p) {
  const [m, l, d] = PAL[p % 6], k = (a, b, c, e) => ln(a, b, c, e, "var(--ink)", 3, dsh);
  switch (kind) {
    case "cube": return poly([[60, 90], [190, 90], [190, 220], [60, 220]], m) + poly([[60, 90], [110, 40], [240, 40], [190, 90]], l) + poly([[190, 90], [240, 40], [240, 170], [190, 220]], d);
    case "cuboid": return poly([[30, 120], [220, 120], [220, 220], [30, 220]], m) + poly([[30, 120], [70, 80], [260, 80], [220, 120]], l) + poly([[220, 120], [260, 80], [260, 180], [220, 220]], d);
    case "triangular prism": return poly([[150, 200], [260, 150], [210, 60], [100, 110]], l) + poly([[50, 200], [150, 200], [100, 110]], m) + k(50, 200, 160, 150) + k(160, 150, 260, 150) + k(160, 150, 210, 60);
    case "pyramid": return poly([[40, 190], [190, 190], [145, 40]], m) + poly([[190, 190], [250, 140], [145, 40]], d) + k(40, 190, 100, 140) + k(100, 140, 250, 140) + k(100, 140, 145, 40);
    case "cylinder": return `<path d="M80 60 L80 190 A70 24 0 0 0 220 190 L220 60" fill="${m}" stroke="var(--ink)" stroke-width="4"/><ellipse cx="150" cy="60" rx="70" ry="24" fill="${l}" stroke="var(--ink)" stroke-width="4"/>`;
    case "cone": return `<path d="M150 30 L75 195 A75 24 0 0 0 225 195 Z" fill="${m}" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><path d="M75 195 A75 24 0 0 1 225 195" fill="none" stroke="var(--ink)" stroke-width="2.5" ${dsh}/>`;
    case "sphere": return `<circle cx="150" cy="125" r="92" fill="${m}" stroke="var(--ink)" stroke-width="4"/><path d="M58 125 A92 26 0 0 0 242 125" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M58 125 A92 26 0 0 1 242 125" fill="none" stroke="var(--ink)" stroke-width="2.5" ${dsh}/>`;
  }
}
const solidPic = (kind, p, maxw = 210) => svg(300, 240, solidBody(kind, p), "A 3-D shape", maxw);
const FLAT = {
  triangle: { pts: regular(3, 100, 118, 88), n: 3 }, square: { pts: [[30, 30], [170, 30], [170, 170], [30, 170]], n: 4 }, rectangle: { pts: [[15, 55], [185, 55], [185, 145], [15, 145]], n: 4 },
  pentagon: { pts: regular(5, 100, 106, 88), n: 5 }, hexagon: { pts: regular(6, 100, 100, 88, 0), n: 6 }, octagon: { pts: regular(8, 100, 100, 88, 22.5), n: 8 },
};
const flatPic = (name, p, maxw = 170) => svg(200, 200, poly(FLAT[name].pts, PAL[p % 6][0]), "A flat shape", maxw);
// small shapes for patterns: kind, centre x, baseline y, colour
function glyph(kind, x, y, col) {
  const P = (pts) => poly(pts, col, 3);
  switch (kind) {
    case "circle": return `<circle cx="${x}" cy="${y - 34}" r="34" fill="${col}" stroke="var(--ink)" stroke-width="3"/>`;
    case "tri": return P([[x, y - 68], [x + 38, y], [x - 38, y]]);
    case "triDown": return P([[x - 38, y - 68], [x + 38, y - 68], [x, y]]);
    case "square": return P([[x - 33, y - 66], [x + 33, y - 66], [x + 33, y], [x - 33, y]]);
    case "tall": return P([[x - 16, y - 76], [x + 16, y - 76], [x + 16, y], [x - 16, y]]);
    case "wide": return P([[x - 40, y - 30], [x + 40, y - 30], [x + 40, y], [x - 40, y]]);
    case "bigTri": return P([[x, y - 84], [x + 34, y], [x - 34, y]]);
    case "smallTri": return P([[x, y - 30], [x + 22, y], [x - 22, y]]);
  }
}
const glyphPic = (kind, col, maxw = 110) => svg(100, 100, glyph(kind, 50, 92, col), "A shape", maxw);
function patternRow(kinds, cols) {
  let s = "";
  kinds.forEach((k, i) => (s += glyph(k, 55 + i * 100, 96, cols[i])));
  s += `<rect x="${12 + kinds.length * 100}" y="12" width="86" height="86" rx="12" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="9 8"/>` + tx(55 + kinds.length * 100, 72, "?", 46);
  return svg((kinds.length + 1) * 100 + 10, 110, s, "A repeating pattern of shapes with the next one missing", 700);
}

/* ---------- position ---------- */
function emojiGrid(cells, n = 3) { // cells: [[row, col, emoji]]
  let s = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) s += `<rect x="${3 + c * 110}" y="${3 + r * 110}" width="110" height="110" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>`;
  cells.forEach(([r, c, e]) => (s += `<text x="${58 + c * 110}" y="${82 + r * 110}" font-size="68" text-anchor="middle">${e}</text>`));
  return svg(n * 110 + 6, n * 110 + 6, s, "Animals on a grid", 330);
}
function lilyPads(rows, cols, things, arrow, labels) { // things: [[r,c,emoji]], arrow: [r,c1,c2], labels: [[r,c,letter]]
  let s = "";
  const X = (c) => 60 + c * 110, Y = (r) => 60 + r * 110;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<circle cx="${X(c)}" cy="${Y(r)}" r="48" fill="#A8D65A" stroke="#4E8F1E" stroke-width="4"/>`;
  (labels || []).forEach(([r, c, t]) => (s += tx(X(c), Y(r) + 16, t, 44, INK)));
  things.forEach(([r, c, e]) => (s += `<text x="${X(c)}" y="${Y(r) + 22}" font-size="62" text-anchor="middle">${e}</text>`));
  if (arrow) { const [r, c1, c2] = arrow, d = c2 > c1 ? 1 : -1; s += ln(X(c1) + d * 40, Y(r), X(c2) - d * 8, Y(r), INK, 6) + `<polygon points="${X(c2) + d * 12},${Y(r)} ${X(c2) - d * 14},${Y(r) - 15} ${X(c2) - d * 14},${Y(r) + 15}" fill="${INK}"/>`; }
  return svg(cols * 110 + 10, rows * 110 + 10, s, "A grid of lily pads", Math.min(620, cols * 105));
}
const turned = (e, deg, maxw = 150) => svg(200, 200, `<text x="100" y="100" font-size="120" text-anchor="middle" dominant-baseline="central" transform="rotate(${deg} 100 100)">${e}</text>`, "A picture of a toy", maxw);
const arrowAt = (cx, cy, rot, col, label) => `<g transform="rotate(${rot} ${cx} ${cy})">${poly([[cx, cy - 80], [cx + 45, cy - 20], [cx + 16, cy - 20], [cx + 16, cy + 75], [cx - 16, cy + 75], [cx - 16, cy - 20], [cx - 45, cy - 20]], col)}</g>` + tx(cx, cy + 135, label, 40);


/* Year 2: Place value; Addition and subtraction; Multiplication and division */
addTest({
  id: "place-value", o: 1, name: "Place value",
  blurb: "Tens and ones: counting, reading, writing and comparing numbers to 100.",
  skills: [
    { n: "Count in tens and ones", d: "How many altogether?", h: "Count the full tens first. Then count the extra ones.", g() {
      const t = R(1, 5), o = R(1, 9), n = t * 10 + o;
      return { p: ["How many counters are there altogether?"], pic: tenFrames(n), a: fill([B(n, 2)]), steps: [`There ${t === 1 ? "is 1 full ten frame" : `are ${t} full ten frames`}: ${t * 10}.`, `There ${o === 1 ? "is 1 more counter" : `are ${o} more counters`}.`, `${t * 10} + ${o} = ${n}.`] };
    } },
    { n: "Tens and ones blocks", d: "What number is shown?", h: "Each long rod is 10. Each small cube is 1.", g() {
      const t = R(1, 9), o = R(0, 9), n = t * 10 + o;
      return { p: ["What number is shown?"], pic: base10(t, o), a: fill([B(n, 2)]), steps: [`There ${t === 1 ? "is 1 ten" : `are ${t} tens`}: ${t * 10}.`, `There ${o === 1 ? "is 1 one" : `are ${o} ones`}.`, `${t * 10} + ${o} = ${n}.`] };
    } },
    { n: "Tens and ones sentences", d: "How many tens? How many ones?", h: "Count the long rods for the tens. Count the small cubes for the ones.", g() {
      const t = R(2, 9), o = R(1, 9), n = t * 10 + o;
      return { p: ["Complete the sentences."], pic: base10(t, o), a: fill(["There are", B(t, 1), "tens and", B(o, 1), "ones"], ["The number is", B(n, 2)]), steps: [`Count the rods: ${t} tens.`, `Count the cubes: ${o} one${o > 1 ? "s" : ""}.`, `${t} tens and ${o} one${o > 1 ? "s" : ""} make ${n}.`], ans: `${t} tens and ${o} ones. The number is ${n}` };
    } },
    { n: "Words and numerals", d: "Match them up", h: "Listen to the endings: -teen numbers are 13 to 19, -ty numbers are tens.", g() {
      const a = R(3, 9), nums = shuffle([10 + a, a * 10, a * 11]), ord = shuffle([0, 1, 2]);
      return { p: ["Match the numerals to the words."], a: match(nums.map(String), ord.map((i) => words(nums[i])), nums.map((_, i) => ord.indexOf(i))), steps: nums.map((n) => `${n} is ${words(n)}.`) };
    } },
    { n: "Part-whole models", d: "Split into tens and ones", h: "The two parts add up to the whole.", g() {
      const t = R(2, 9), o = R(1, 9), n = t * 10 + o, u = pick(["w", "l", "r"]);
      return { p: ["Complete the part-whole model."], pic: partWhole(u === "w" ? "?" : n, u === "l" ? "?" : t * 10, u === "r" ? "?" : o, u), a: fill([B(u === "w" ? n : u === "l" ? t * 10 : o, 2)]), steps: u === "w" ? ["Add the parts to find the whole.", `${t * 10} + ${o} = ${n}.`] : [`${n} is ${t} tens and ${o} ones.`, `${n} = ${t * 10} + ${o}.`, `The missing part is ${u === "l" ? t * 10 : o}.`] };
    } },
    { n: "Greatest and smallest", d: "Compare numbers", h: "Look at the tens first. If the tens are the same, look at the ones.", g() {
      const nums = sample(range(11, 99), 5), big = Math.random() < 0.6, ans = big ? Math.max(...nums) : Math.min(...nums);
      return { p: [`Which is the ${big ? "greatest" : "smallest"} number?`], a: choice(nums.map(String), nums.indexOf(ans), 5), steps: ["Compare the tens digits first.", `${ans} has ${big ? "the most" : "the fewest"} tens${nums.filter((x) => Math.floor(x / 10) === Math.floor(ans / 10)).length > 1 ? `, and ${big ? "the most" : "the fewest"} ones of the numbers with ${Math.floor(ans / 10)} tens` : ""}.`, `The ${big ? "greatest" : "smallest"} number is ${ans}.`] };
    } },
    { n: "Number lines to 100", d: "Where is the arrow?", h: "Each mark is 10. Is the arrow on a mark or halfway between?", g() {
      const half = Math.random() < 0.4, ans = half ? 10 * R(0, 9) + 5 : 10 * R(1, 9);
      return { p: ["What number is the arrow pointing to?"], pic: numLine({ min: 0, max: 100, step: 10, labels: [[0, 0], [100, 100]], arrow: ans }), a: fill([B(ans, 2)]), steps: ["There are 10 jumps from 0 to 100, so each jump is 10.", half ? `The arrow is halfway between ${ans - 5} and ${ans + 5}.` : "Count on in 10s from 0 to the arrow.", `The arrow is pointing to ${ans}.`] };
    } },
    { n: "Make the numbers equal", d: "How many more counters?", h: "Work out both numbers first.", g() {
      const t = R(1, 3), o = R(2, 8), n = t * 10 + o, d = R(1, Math.min(6, o + 3)), m = n - d;
      return { p: ["Jo and Ron each make a number.", "How many more counters does Ron need so that the numbers are equal?"], pic: side(labelled("Jo's number", base10(t, o)), labelled("Ron's number", tenFrames(m, C.coral, Math.ceil(n / 10)))), a: fill([B(d, 1)]), steps: [`Jo's number is ${n}.`, `Ron's number is ${m}.`, `${n} − ${m} = ${d}, so Ron needs ${d} more.`] };
    } },
    { n: "More or less", d: "Compare tens and ones", h: "Work out what each side is worth.", g() {
      for (;;) {
        const a = R(2, 6), b = a + pick([-2, -1, -1, 0]), c = R(10, 15);
        if (b < 1 || a * 10 === b * 10 + c) continue;
        const x = a * 10, y = b * 10 + c;
        return { p: ["Choose the word to complete the sentence.", `${a} tens is ▢ than ${b} ten${b > 1 ? "s" : ""} and ${c} ones.`], a: choice(["more", "less"], x > y ? 0 : 1, 2), steps: [`${a} tens = ${x}.`, `${b} ten${b > 1 ? "s" : ""} and ${c} ones = ${b * 10} + ${c} = ${y}.`, `${x} is ${x > y ? "more" : "less"} than ${y}.`] };
      }
    } },
  ],
});

addTest({
  id: "addition-subtraction", o: 2, name: "Addition and subtraction",
  blurb: "Number bonds, fact families and adding and subtracting numbers to 100.",
  skills: [
    { n: "Part-whole models", d: "Find the missing number", h: "The parts add up to the whole.", g() {
      const w = R(11, 20), a = R(3, w - 3), b = w - a, u = pick(["w", "l", "r"]);
      return { p: ["Complete the part-whole model."], pic: partWhole(u === "w" ? "?" : w, u === "l" ? "?" : a, u === "r" ? "?" : b, u), a: fill([B(u === "w" ? w : u === "l" ? a : b, 2)]), steps: u === "w" ? ["Add the parts to find the whole.", `${a} + ${b} = ${w}.`] : ["Whole − part = the other part.", `${w} − ${u === "l" ? b : a} = ${u === "l" ? a : b}.`] };
    } },
    { n: "Bar model fact families", d: "Addition and subtraction facts", h: "The two bottom parts are the same as the top bar.", g() {
      const b = R(3, 9), a = R(11, 20), w = a + b;
      return { p: ["Use the bar model to complete the number sentences."], pic: barModel([[{ w: 10, t: w, c: "#F7C3D3" }], [{ w: 6.5, t: a, c: C.sand }, { w: 3.5, t: b, c: "#CFE8C6" }]]), a: fill([`${b} +`, B(a, 2), `= ${w}`], [B(w, 2), "−", B(b, 2), `= ${a}`]), steps: [`The parts are ${a} and ${b}. The whole is ${w}.`, `${b} + ${a} = ${w}.`, `${w} − ${b} = ${a}.`], ans: `${b} + ${a} = ${w} and ${w} − ${b} = ${a}` };
    } },
    { n: "10 more and 10 less", d: "Change the tens", h: "The tens digit changes. The ones digit stays the same.", g() {
      const t = R(1, 8), o = R(1, 9), n = t * 10 + o;
      return { p: [`The number is ${n}.`, "Find 10 less and 10 more."], pic: base10(t, o), a: fill(["10 less:", B(n - 10, 2)], ["10 more:", B(n + 10, 2)]), steps: [`${n} has ${t} ten${t > 1 ? "s" : ""} and ${o} one${o > 1 ? "s" : ""}.`, `10 less: take away one ten. ${n} − 10 = ${n - 10}.`, `10 more: add one ten. ${n} + 10 = ${n + 10}.`], ans: `${n - 10} and ${n + 10}` };
    } },
    { n: "Add two numbers", d: "Use the tens and ones", h: "Add the ones. Then add the tens.", g() {
      for (;;) {
        const t1 = R(1, 4), o1 = R(1, 8), t2 = R(1, 4), o2 = R(1, 8), a = t1 * 10 + o1, b = t2 * 10 + o2, ex = o1 + o2 >= 10;
        if (ex && Math.random() < 0.6) continue;
        const [n1, n2] = sample(NAMES, 2);
        return { p: [`${n1} and ${n2} each make a number.`, "What is the total of their numbers?"], pic: side(labelled(n1, base10(t1, o1)), labelled(n2, base10(t2, o2))), a: fill([B(a + b, 2)]), steps: [`${n1}'s number is ${a}. ${n2}'s number is ${b}.`, `Add the ones: ${o1} + ${o2} = ${o1 + o2}.${ex ? " That is 1 ten and " + (o1 + o2 - 10) + " ones." : ""}`, `Add the tens: ${t1 * 10} + ${t2 * 10} = ${(t1 + t2) * 10}.`, `${(t1 + t2) * 10} + ${o1 + o2} = ${a + b}.`] };
      }
    } },
    { n: "Subtract across a ten", d: "Use a number line", h: "Jump back to the ten first. Then jump back the rest.", g() {
      const t = R(3, 9), o = R(2, 6), a = t * 10 + o, k = R(o + 1, 9);
      return { p: [`Use the number line to work out ${a} − ${k}`], pic: numLine({ min: a - 10, max: a, step: 1, labels: range(a - 10, a).map((v) => [v, v]) }), a: fill([`${a} − ${k} =`, B(a - k, 2)]), steps: [`Jump back ${o} to get to ${t * 10}.`, `${k} − ${o} = ${k - o}, so jump back ${k - o} more.`, `${t * 10} − ${k - o} = ${a - k}.`], ans: String(a - k) };
    } },
    { n: "Make 100", d: "Find the pair", h: "Look for ones digits that make 10, or two numbers that both end in 0.", g() {
      for (;;) {
        const x = 5 * R(3, 9), y = 100 - x, others = sample(range(3, 17).map((k) => 5 * k).filter((v) => v !== x && v !== y && v !== 50), 3), all = [x, y, ...others];
        if (x === y || others.some((v) => all.includes(100 - v))) continue;
        const opts = shuffle(all);
        return { p: ["Which two numbers total 100?"], a: picks(opts.map(String), [opts.indexOf(x), opts.indexOf(y)].sort(), 5), steps: [`${Math.min(x, y)} + ${Math.max(x, y)}: add the tens and the ones.`, `${Math.min(x, y)} + ${Math.max(x, y)} = 100.`, "No other pair makes 100."] };
      }
    } },
    { n: "Word problems", d: "Add or subtract?", h: "Does the amount get bigger or smaller?", g() {
      const name = pick(NAMES), th = pick(["grapes", "stickers", "marbles", "sweets"]);
      if (Math.random() < 0.4) {
        const a = 10 * R(2, 5) + R(1, 7), b = 10 * R(1, 3) + R(1, 9 - (a % 10));
        return { p: [`${name} has ${a} ${th}.`, `${name} gets ${b} more.`, `How many ${th} does ${name} have now?`], a: fill([B(a + b, 2)]), steps: ["Getting more means add.", `Add the ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}. Add the tens: ${a - (a % 10)} + ${b - (b % 10)} = ${a - (a % 10) + b - (b % 10)}.`, `${a} + ${b} = ${a + b}.`] };
      }
      const a = 10 * R(3, 8) + R(3, 9), b = 10 * R(1, Math.floor(a / 10) - 1) + R(1, (a % 10) - 1);
      return { p: [`${name} has ${a} ${th}.`, `${name} gives away ${b}.`, `How many ${th} are left?`], a: fill([B(a - b, 2)]), steps: ["Giving away means subtract.", `Subtract the ones: ${a % 10} − ${b % 10} = ${(a % 10) - (b % 10)}. Subtract the tens: ${a - (a % 10)} − ${b - (b % 10)} = ${a - (a % 10) - (b - (b % 10))}.`, `${a} − ${b} = ${a - b}.`] };
    } },
    { n: "Digit cards", d: "Complete the number sentence", h: "Look at the ones digits. What do they need to add up to?", g() {
      const d = R(3, 9), M = R(21, 88), N = d + M, others = sample(range(2, 9).filter((x) => x !== d), 2);
      return { p: ["Which digit card completes the number sentence?", `▢ + ${M} = ${N}`], a: mc(String(d), others.map(String), 3), steps: [`The missing number and ${M} must make ${N}.`, `${N} − ${M} = ${d}.`, `Check: ${d} + ${M} = ${N}.`] };
    } },
  ],
});

addTest({
  id: "multiplication-division", o: 5, name: "Multiplication and division",
  blurb: "Equal groups, arrays, sharing, odd and even numbers and the 2, 5 and 10 times tables.",
  skills: [
    { n: "Equal and unequal groups", d: "Spot the odd one out", h: "Count how many are in each group.", g() {
      const per = R(2, 6), odd = per + pick([-1, 1]), pos = R(0, 3), cols = shuffle([C.leaf, C.coral, C.violet, "#3A86C8"]);
      const opts = range(0, 3).map((i) => plates(1, i === pos ? odd : per, cols[i]));
      return { p: ["Which group is not equal to the others?"], a: choice(opts, pos, 4), steps: [`Three of the groups have ${per}.`, `One group has ${odd}.`, "That group is not equal to the others."] };
    } },
    { n: "Equal groups", d: "Add and multiply", h: "Count the groups. Each group has the same number.", g() {
      const per = pick([2, 5, 10, 3]), n = R(2, 5), tot = n * per;
      return { p: ["Complete the sentences to match the picture."], pic: per <= 6 ? plates(n, per) : barModel([range(1, n).map(() => ({ w: 1, t: per, c: C.sky }))]), a: fill(["There are", B(n, 1), `equal groups of ${per}`], [range(1, n).map(() => per).join(" + "), "=", B(tot, 2)], [B(n, 1), `× ${per} =`, B(tot, 2)]), steps: [`There are ${n} groups of ${per}.`, `${range(1, n).map(() => per).join(" + ")} = ${tot}.`, `${n} × ${per} = ${tot}.`], ans: `${n} groups, ${tot} in total` };
    } },
    { n: "Arrays", d: "Two multiplications", h: "Count the rows. Count how many are in each row.", g() {
      const r = R(2, 4), c = pick([2, 5, 10].filter((x) => x !== r)), N = r * c;
      return { p: ["Complete the two multiplications to match the array."], pic: dots(r, c), a: fill([`${r} ×`, B(c, 2), "=", B(N, 2)], [`${c} ×`, B(r, 1), "=", B(N, 2)]), steps: [`There are ${r} rows of ${c}.`, `${r} × ${c} = ${N}.`, `You can also see ${c} columns of ${r}: ${c} × ${r} = ${N}.`], ans: `${r} × ${c} = ${N} and ${c} × ${r} = ${N}` };
    } },
    { n: "Make equal groups", d: "How many groups?", h: "Count in steps of the group size until you reach the total.", g() {
      const g = pick([2, 5, 10]), q = R(2, 9), n = g * q, [th, box] = pick([["flowers", "pot"], ["apples", "bag"], ["pencils", "pot"], ["cakes", "box"]]), name = pick(NAMES);
      return { p: [`${name} has ${n} ${th}.`, `${name} puts ${g} ${th} into each ${box}.`, `How many ${box}${box === "box" ? "es" : "s"} does ${name} need?`], a: fill([B(q, 2)]), steps: [`Count in ${g}s until you reach ${n}.`, `${q} lots of ${g} make ${n}.`, `${n} ÷ ${g} = ${q}.`] };
    } },
    { n: "Share equally", d: "Write the division", h: "Total ÷ number of groups = how many each.", g() {
      const k = pick([2, 5, 10]), q = R(2, 6), n = k * q, th = pick(["crayons", "marbles", "stickers", "sweets"]);
      return { p: [`${cap(words(k))} children share ${n} ${th} equally.`, `Complete the division to show how many ${th} each child gets.`], a: fill([B(n, 2), "÷", B(k, 2), "=", B(q, 2)]), steps: [`There are ${n} ${th} to share.`, `They are shared between ${k} children.`, `${n} ÷ ${k} = ${q}.`], ans: `${n} ÷ ${k} = ${q}` };
    } },
    { n: "Odd and even", d: "Which is which?", h: "Even numbers can be put into pairs. Look at the ones digit.", g() {
      const odd = Math.random() < 0.5, good = 2 * R(5, 48) + (odd ? 1 : 0), wrong = [];
      while (wrong.length < 3) { const x = 2 * R(5, 48) + (odd ? 0 : 1); if (!wrong.includes(x)) wrong.push(x); }
      return { p: [`Which number is ${odd ? "odd" : "even"}?`], a: mc(String(good), wrong.map(String), 4), steps: ["Look at the ones digit.", odd ? "Odd numbers end in 1, 3, 5, 7 or 9." : "Even numbers end in 0, 2, 4, 6 or 8.", `${good} ends in ${good % 10}, so it is ${odd ? "odd" : "even"}.`] };
    } },
    { n: "Bar models", d: "2, 5 and 10 times tables", h: "Count in steps along the bar.", g() {
      const k = pick([2, 5, 10]), n = R(3, 9);
      return { p: ["Use the bar model to complete the multiplication."], pic: barModel([[{ w: n, t: "?" }], range(1, n).map(() => ({ w: 1, t: k, c: C.sky }))]), a: fill([`${n} × ${k} =`, B(n * k, 2)]), steps: [`There are ${n} parts and each part is ${k}.`, `Count in ${k}s, ${n} times.`, `${n} × ${k} = ${n * k}.`], ans: String(n * k) };
    } },
    { n: "Compare divisions", d: "Use <, > or =", h: "Work out each division first.", g() {
      const [N, ds] = pick([[20, [2, 5, 10]], [40, [5, 10]], [10, [2, 5, 10]], [30, [5, 10]], [50, [5, 10]], [60, [5, 10]]]), [a, b] = sample(ds, 2);
      return { p: ["Which sign makes this correct?", `${N} ÷ ${a} ▢ ${N} ÷ ${b}`], a: cmp(N / a, N / b), steps: [`${N} ÷ ${a} = ${N / a}.`, `${N} ÷ ${b} = ${N / b}.`, `${N / a} is ${cmpWord(N / a, N / b)} ${N / b}.`] };
    } },
    { n: "Coins and times tables", d: "How much in total?", h: "Count in 2s, 5s or 10s for each kind of coin. Then add.", g() {
      const [c1, c2] = sample([2, 5, 10], 2), n1 = R(2, 6), n2 = R(2, c2 === 10 ? 4 : 8), name = pick(NAMES);
      return { p: [`${name} has ${n1} ${c1}p coins and ${n2} ${c2}p coins.`, `How much money does ${name} have in total?`], pic: coins([...Array(n1).fill(c1), ...Array(n2).fill(c2)], 7), a: fill([B(n1 * c1 + n2 * c2, 3), "p"]), steps: [`${n1} × ${c1}p = ${n1 * c1}p.`, `${n2} × ${c2}p = ${n2 * c2}p.`, `${n1 * c1}p + ${n2 * c2}p = ${n1 * c1 + n2 * c2}p.`] };
    } },
  ],
});


/* Year 2: Shape; Position and direction */
const SOLID_FACT = {
  cube: "A cube has 6 square faces.", cuboid: "A cuboid has 6 rectangular faces.", cylinder: "A cylinder has 2 circular faces and a curved surface.", cone: "A cone has 1 circular face and comes to a point.",
  pyramid: "This pyramid has a square base and 4 triangular faces that meet at a point.", sphere: "A sphere is round like a ball.", "triangular prism": "A triangular prism has 2 triangular faces and 3 rectangular faces.",
};
const SOLID_KINDS = Object.keys(SOLID_FACT);
const GNAME = { circle: "circle", tri: "triangle", triDown: "upside-down triangle", square: "square", tall: "tall rectangle", wide: "wide rectangle", bigTri: "big triangle", smallTri: "small triangle" };
const GSETS = [["circle", "tri", "square"], ["tri", "triDown"], ["tall", "wide"], ["bigTri", "smallTri"], ["circle", "square"], ["square", "tri", "circle"]];
const symLine = (a, b, c, d) => ln(a, b, c, d, "var(--accent)", 5, 'stroke-dasharray="12 9"');
const SYM = [
  [(c) => poly([[25, 55], [175, 55], [175, 145], [25, 145]], c) + symLine(100, 25, 100, 175), 1], [(c) => poly([[25, 55], [175, 55], [175, 145], [25, 145]], c) + symLine(15, 151, 185, 49), 0], [(c) => poly([[25, 55], [175, 55], [175, 145], [25, 145]], c) + symLine(70, 25, 70, 175), 0],
  [(c) => `<circle cx="100" cy="100" r="72" fill="${c}" stroke="var(--ink)" stroke-width="4"/>` + symLine(100, 15, 100, 185), 1], [(c) => `<circle cx="100" cy="100" r="72" fill="${c}" stroke="var(--ink)" stroke-width="4"/>` + symLine(66, 15, 66, 185), 0],
  [(c) => poly([[100, 30], [170, 165], [30, 165]], c) + symLine(100, 12, 100, 185), 1], [(c) => poly([[35, 35], [35, 165], [170, 165]], c) + symLine(95, 15, 95, 185), 0],
  [(c) => poly([[40, 40], [160, 40], [160, 160], [40, 160]], c) + symLine(25, 25, 175, 175), 1], [(c) => poly([[40, 40], [160, 40], [160, 160], [40, 160]], c) + symLine(20, 100, 180, 100), 1],
  [(c) => poly([[40, 90], [100, 35], [160, 90], [160, 165], [40, 165]], c) + symLine(100, 15, 100, 185), 1], [(c) => poly([[40, 90], [100, 35], [160, 90], [160, 165], [40, 165]], c) + symLine(20, 112, 180, 112), 0],
];
const SOLID_PROPS = [["cube", "cube", 6, 12, 8], ["cuboid", "cuboid", 6, 12, 8], ["triangular prism", "triangular prism", 5, 9, 6], ["pyramid", "square-based pyramid", 5, 8, 5]];
const FACE_CLUES = [["cuboid", "4 rectangles and 2 squares"], ["square-based pyramid", "4 triangles and 1 square"], ["cube", "6 squares"], ["triangular prism", "2 triangles and 3 rectangles"], ["cylinder", "2 circles and a curved surface"], ["cone", "1 circle and a curved surface"]];
const SORTS = [["cubes", ["cube", "cube", "cube"], "Every shape in the group is a cube."], ["cuboids", ["cuboid", "cuboid", "cuboid"], "Every shape in the group is a cuboid."], ["cylinders", ["cylinder", "cylinder", "cylinder"], "Every shape in the group is a cylinder."], ["curved surfaces", ["cylinder", "cone", "sphere"], "A cylinder, a cone and a sphere all have a curved surface."]];
const an = (w) => (/^[aeiou]/.test(w) ? "an " : "a ") + w;

addTest({
  id: "shape", o: 3, name: "Shape",
  blurb: "Naming 2-D and 3-D shapes, counting sides, faces, edges and vertices, symmetry and patterns.",
  skills: [
    { n: "Name 3-D shapes", d: "What is it called?", h: "Look at the faces. Are they flat or curved? What shape are they?", g() {
      const k = pick(SOLID_KINDS);
      return { p: ["What is the name of this 3-D shape?"], pic: solidPic(k, R(0, 5)), a: mc(k, sample(SOLID_KINDS.filter((x) => x !== k), 3), 2), steps: [SOLID_FACT[k], `The shape is ${an(k)}.`] };
    } },
    { n: "Shape patterns", d: "What comes next?", h: "Find the part that repeats. Say the pattern out loud.", g() {
      const set = pick(GSETS), unit = set.length === 3 ? set : pick([[set[0], set[1]], [set[0], set[0], set[1]], [set[0], set[1], set[1]]]), L = R(unit.length * 2, unit.length * 2 + 2), cols = shuffle(PAL).map((p) => p[0]), col = (k) => cols[set.indexOf(k)];
      const seq = range(0, L - 1).map((i) => unit[i % unit.length]), next = unit[L % unit.length];
      return { p: ["Which shape comes next in the pattern?"], pic: patternRow(seq, seq.map(col)), a: choice(set.map((k) => glyphPic(k, col(k))), set.indexOf(next), set.length), steps: [`The pattern repeats: ${unit.map((k) => GNAME[k]).join(", ")}.`, `The last shape is ${an(GNAME[seq[L - 1]])}.`, `Next comes ${an(GNAME[next])}.`], ans: an(GNAME[next]) };
    } },
    { n: "Lines of symmetry", d: "Is the line correct?", h: "Imagine folding along the dashed line. Do the two halves match?", g() {
      const cols = shuffle(PAL).map((p) => p[0]), opts = shuffle([...sample(SYM.filter((s) => s[1]), R(1, 2)), ...sample(SYM.filter((s) => !s[1]), 2)]);
      return { p: ["Which shapes show a correct line of symmetry?"], a: picks(opts.map((o, i) => svg(200, 200, o[0](cols[i]), "A shape with a dashed line drawn across it", 160)), opts.map((o, i) => (o[1] ? i : -1)).filter((i) => i >= 0), 4), steps: ["A line of symmetry cuts a shape into two halves that match exactly.", "Imagine folding along the dashed line.", "If the halves fit on top of each other, the line is correct. The correct ones are shown in green."] };
    } },
    { n: "Sides and vertices", d: "Count them", h: "A vertex is a corner. Count each side and each corner once.", g() {
      const name = pick(Object.keys(FLAT)), n = FLAT[name].n;
      return { p: [`This is ${an(name)}.`, "Complete the sentences."], pic: flatPic(name, R(0, 5)), a: fill(["It has", B(n, 1), "sides"], ["It has", B(n, 1), "vertices"]), steps: [`Count the straight sides: ${n}.`, `Count the corners (vertices): ${n}.`, `${cap(an(name))} has ${n} sides and ${n} vertices.`], ans: `${n} sides and ${n} vertices` };
    } },
    { n: "Name 2-D shapes", d: "What is it called?", h: "Count the sides.", g() {
      const name = pick(Object.keys(FLAT)), n = FLAT[name].n;
      return { p: ["What is the name of this shape?"], pic: flatPic(name, R(0, 5)), a: mc(name, sample(Object.keys(FLAT).filter((x) => x !== name && !(n === 4 && FLAT[x].n === 4)), 3), 2), steps: [`The shape has ${n} sides.`, name === "square" ? "All 4 sides are the same length and it has square corners." : name === "rectangle" ? "It has 2 long sides, 2 short sides and square corners." : `A shape with ${n} sides is called ${an(name)}.`, `The shape is ${an(name)}.`] };
    } },
    { n: "Faces, edges and vertices", d: "Complete the table", h: "Faces are flat surfaces. Edges are where two faces meet. Vertices are corners.", g() {
      const [k, nm, f, e, v] = pick(SOLID_PROPS), given = R(0, 2), parts = [["Faces", f], ["Edges", e], ["Vertices", v]];
      return { p: [`Complete the facts about ${an(nm)}.`], pic: solidPic(k, R(0, 5), 230), a: fill(...parts.map(([t, val], i) => (i === given ? [`${t}: ${val}`] : [`${t}:`, B(val, 2)]))), steps: [`Faces are the flat surfaces. It has ${f}.`, `Edges are where two faces meet. It has ${e}.`, `Vertices are the corners. It has ${v}.`], ans: `${f} faces, ${e} edges and ${v} vertices` };
    } },
    { n: "Faces of 3-D shapes", d: "Which shape is it?", h: "Think about the flat faces of each shape. What shapes are they?", g() {
      const [k, clue] = pick(FACE_CLUES), name = pick(NAMES);
      return { p: [`${name} has a 3-D shape and looks at its faces.`, `${name} says, "There are ${clue}."`, `What is ${name}'s shape?`], a: mc(k, sample(FACE_CLUES.map((c) => c[0]).filter((x) => x !== k), 3), 2), steps: ["Think about the faces of each shape.", `${cap(an(k))} has ${clue}.`, `${name}'s shape is ${an(k)}.`] };
    } },
    { n: "Sorting shapes", d: "Choose the label", h: "What is the same about every shape in the group?", g() {
      const i = R(0, 3), [label, kinds, why] = SORTS[i], ps = sample([0, 1, 2, 3, 4, 5], 3);
      return { p: ["These shapes have been sorted into a group.", "Which label matches the group?"], pic: `<div style="display:flex;gap:8px;justify-content:center">${kinds.map((k, j) => solidPic(k, ps[j], 150)).join("")}</div>`, a: choice(SORTS.map((s) => s[0]), i, 2), steps: ["Look for what is the same about every shape.", why, `The label is "${label}".`] };
    } },
  ],
});

const ANIMALS = [["🐑", "sheep"], ["🐥", "chick"], ["🐝", "bee"], ["🐞", "ladybird"], ["🐄", "cow"], ["🐐", "goat"], ["🐴", "horse"], ["🐸", "frog"]];
const TOYS = ["🐧", "⛄", "🏠", "🌲", "🧸"];
const TURNW = ["quarter", "half", "three-quarter"];
const DIRS4 = ["up", "right", "down", "left"];
const miniArrow = (x, y, rot, col) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(0.5)">${poly([[0, -80], [45, -20], [16, -20], [16, 75], [-16, 75], [-16, -20], [-45, -20]], col)}</g>`;

addTest({
  id: "position-direction", o: 11, name: "Position and direction",
  blurb: "Above, below, left and right, moving on a grid, and quarter, half and three-quarter turns.",
  skills: [
    { n: "Above, below, left, right", d: "Where is it on the grid?", h: "Find both animals. Are they in the same row or the same column?", g() {
      for (;;) {
        const cells = sample(range(0, 8), 4).map((c, i) => ({ r: Math.floor(c / 3), c: c % 3, a: null, i })), ans = sample(ANIMALS, 4);
        cells.forEach((c, i) => (c.a = ans[i]));
        const pairs = [];
        cells.forEach((x) => cells.forEach((y) => { if (x !== y && (x.r === y.r || x.c === y.c)) pairs.push([x, y]); }));
        if (!pairs.length) continue;
        const [x, y] = pick(pairs), col = x.c === y.c, k = col ? (x.r < y.r ? 0 : 1) : x.c < y.c ? 2 : 3, W = ["above", "below", "to the left of", "to the right of"];
        return { p: ["Choose the words to complete the sentence.", `The ${x.a[1]} is ▢ the ${y.a[1]}.`], pic: emojiGrid(cells.map((c) => [c.r, c.c, c.a[0]])), a: choice(W, k, 2), steps: [`Find the ${x.a[1]} and the ${y.a[1]} on the grid.`, `They are in the same ${col ? "column" : "row"}.`, `The ${x.a[1]} is ${W[k]} the ${y.a[1]}.`] };
      }
    } },
    { n: "Describe a move", d: "How many and which way?", h: "Count the jumps, not the lily pads. Do not count the one it starts on.", g() {
      const k = R(1, 4), right = Math.random() < 0.5, c1 = right ? R(0, 5 - k) : R(k, 5), c2 = right ? c1 + k : c1 - k, say = (n, r) => `${n} to the ${r ? "right" : "left"}`;
      const opts = [say(k, right), say(k, !right), say(k + 1, right), say(k === 1 ? k + 2 : k - 1, right)];
      return { p: ["The arrow shows where the ladybird moves on the lily pads.", "How does the ladybird move?"], pic: lilyPads(1, 6, [[0, c1, "🐞"]], [0, c1, c2]), a: mc(opts[0], opts.slice(1), 2), steps: [`The arrow points to the ${right ? "right" : "left"}.`, `Count the jumps from one lily pad to the next: ${k}.`, `The ladybird moves ${say(k, right)}.`] };
    } },
    { n: "Move on a grid", d: "Where does it land?", h: "Start on the frog's lily pad. Count one jump for each lily pad it moves.", g() {
      for (;;) {
        const r = R(0, 2), c = R(0, 4), d = R(0, 3), k = R(1, 3), dr = [-1, 0, 1, 0][d], dc = [0, 1, 0, -1][d], r2 = r + dr * k, c2 = c + dc * k;
        if (r2 < 0 || r2 > 2 || c2 < 0 || c2 > 4) continue;
        const near = [];
        for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) if ((i === r || j === c) && !(i === r && j === c) && !(i === r2 && j === c2)) near.push([i, j]);
        const cand = [[r2, c2], ...sample(near, 3)].sort((a, b) => a[0] * 5 + a[1] - (b[0] * 5 + b[1])), idx = cand.findIndex((x) => x[0] === r2 && x[1] === c2), way = ["up", "to the right", "down", "to the left"][d];
        return { p: [`The frog moves ${k} lily pad${k > 1 ? "s" : ""} ${way}.`, "Which lily pad does the frog land on?"], pic: lilyPads(3, 5, [[r, c, "🐸"]], null, cand.map((x, i) => [x[0], x[1], "ABCD"[i]])), a: choice(["A", "B", "C", "D"], idx, 4), steps: ["Start on the frog's lily pad.", `Count ${k} jump${k > 1 ? "s" : ""} ${way}.`, `The frog lands on lily pad ${"ABCD"[idx]}.`] };
      }
    } },
    { n: "Turn a shape", d: "What will it look like?", h: "Clockwise is the way the hands of a clock move.", g() {
      const e = pick(TOYS), [deg, name, why] = pick([[90, "quarter turn clockwise", "the top of the toy now points to the right"], [180, "half turn", "the toy is now upside down"], [270, "quarter turn anticlockwise", "the top of the toy now points to the left"]]), ord = shuffle([0, 90, 180, 270]);
      return { p: ["Here is a toy.", `What will the toy look like after a ${name}?`], pic: turned(e, 0, 170), a: choice(ord.map((a) => turned(e, a)), ord.indexOf(deg), 4), steps: [deg === 180 ? "A half turn is two quarter turns." : `${deg === 90 ? "Clockwise" : "Anticlockwise"} is ${deg === 90 ? "the way" : "the opposite way to"} the hands of a clock.`, `After a ${name}, ${why}.`, "The right picture is shown in green."] };
    } },
    { n: "Turn back", d: "Undo a turn", h: "To undo a turn, turn the same amount the opposite way.", g() {
      const k = R(1, 3), cw = Math.random() < 0.5, T = (n, c) => `${TURNW[n - 1]} turn ${c ? "clockwise" : "anticlockwise"}`, right = T(k, !cw);
      const wrong = sample([[1, true], [2, true], [3, true], [1, false], [2, false], [3, false]].filter(([n, c]) => ((c ? n : -n) + (cw ? k : -k) + 8) % 4 !== 0), 3).map(([n, c]) => T(n, c));
      return { p: [`A toy makes a ${T(k, cw)}.`, "Which turn will get the toy back to where it started?"], a: mc(right, wrong, 1), steps: ["To undo a turn, turn the same amount the opposite way.", `The opposite of ${cw ? "clockwise" : "anticlockwise"} is ${cw ? "anticlockwise" : "clockwise"}.`, `A ${right} gets the toy back to the start.`] };
    } },
    { n: "Describe a turn", d: "Quarter, half or three-quarter?", h: "Count the quarter turns from A to B.", g() {
      const a = R(0, 3), q = R(1, 3), b = (a + q) % 4, cw = Math.random() < 0.5, n = cw ? q : 4 - q, T = ["quarter turn", "half turn", "three-quarter turn"];
      return { p: ["The arrow turns from position A to position B.", `How far has it turned ${cw ? "clockwise" : "anticlockwise"}?`], pic: svg(600, 310, arrowAt(150, 130, a * 90, C.sky, "A") + arrowAt(450, 130, b * 90, C.sun, "B"), "Two arrows labelled A and B pointing in different directions", 460), a: choice(T, n - 1, 3), steps: [`In A the arrow points ${DIRS4[a]}. In B it points ${DIRS4[b]}.`, `Turning ${cw ? "clockwise" : "anticlockwise"}, count the quarter turns from ${DIRS4[a]} to ${DIRS4[b]}: ${n}.`, `That is a ${T[n - 1]}.`] };
    } },
    { n: "Turning patterns", d: "Which way next?", h: "How much does the arrow turn each time?", g() {
      const start = R(0, 3), stepq = pick([1, 1, 3, 2]), L = R(4, 6), seq = range(0, L - 1).map((i) => (start + i * stepq) % 4), next = (start + L * stepq) % 4, col = pick(PAL)[0];
      let s = "";
      seq.forEach((d, i) => (s += miniArrow(55 + i * 100, 55, d * 90, col)));
      s += `<rect x="${12 + L * 100}" y="12" width="86" height="86" rx="12" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="9 8"/>` + tx(55 + L * 100, 72, "?", 46);
      const opts = stepq === 2 ? [seq[0], seq[1]] : [0, 1, 2, 3];
      return { p: ["The arrow turns the same amount each time.", "Which arrow comes next in the pattern?"], pic: svg((L + 1) * 100 + 10, 110, s, "A row of arrows that turn each time, with the next one missing", 700), a: choice(opts.map((d) => svg(100, 100, miniArrow(50, 50, d * 90, col), "An arrow", 100)), opts.indexOf(next), opts.length), steps: [`Each arrow is a ${stepq === 2 ? "half turn" : `quarter turn ${stepq === 1 ? "clockwise" : "anticlockwise"}`} from the one before.`, `The last arrow points ${DIRS4[seq[L - 1]]}.`, `The next arrow points ${DIRS4[next]}.`], ans: `the arrow pointing ${DIRS4[next]}` };
    } },
  ],
});


/* Year 2: Money; Length and height; Mass, capacity and temperature; Time */
const PENCE = [50, 20, 10, 5, 2, 1];
const coinRow = (list, maxw) => { const per = Math.max(1, Math.min(7, list.length)); return coins(list, per, Math.min(maxw || 999, per * 80)); };
const FRUIT = ["banana", "apple", "orange", "pear"];

addTest({
  id: "money", o: 4, name: "Money",
  blurb: "Counting coins and notes, making amounts, comparing money and finding change from £1.",
  skills: [
    { n: "Count coins", d: "How much money?", h: "Count in steps for coins that are the same. Start with the biggest coin.", g() {
      if (Math.random() < 0.5) { const c = pick([2, 5, 10]), n = R(3, c === 10 ? 9 : 7); return { p: ["How much money is there?"], pic: coinRow(Array(n).fill(c)), a: fill([B(n * c, 2), "p"]), steps: [`There are ${n} coins and each one is ${c}p.`, `Count in ${c}s: ${range(1, n).map((i) => i * c).join(", ")}.`, `There is ${n * c}p.`] }; }
      let list; do { list = sample([20, 10, 10, 5, 5, 2, 2, 2, 1], R(4, 6)).sort((x, y) => y - x); } while (sum(list) > 60);
      return { p: ["How much money is there?"], pic: coinRow(list), a: fill([B(sum(list), 2), "p"]), steps: ["Start with the biggest coins and count on.", `${coinList(list)} = ${sum(list)}p.`, `There is ${sum(list)}p.`] };
    } },
    { n: "Who has more?", d: "Compare two amounts", h: "Work out how much each person has. More coins does not always mean more money.", g() {
      const [n1, n2] = sample(NAMES, 2);
      for (;;) {
        const a = sample([50, 20, 20, 10], R(1, 2)), b = sample([20, 20, 10, 10, 5, 5], R(3, 4)).sort((x, y) => y - x), A = sum(a), Bv = sum(b);
        if (A === Bv) continue;
        return { p: [`${n1} and ${n2} have some money.`, "Who has more money?"], pic: side(labelled(n1, coinRow(a)), labelled(n2, coinRow(b)), 50), a: choice([n1, n2], A > Bv ? 0 : 1, 2), steps: [`${n1} has ${coinList(a)}${a.length > 1 ? ` = ${A}p` : ""}.`, `${n2} has ${coinList(b)} = ${Bv}p.`, `${Math.max(A, Bv)}p is more than ${Math.min(A, Bv)}p, so ${A > Bv ? n1 : n2} has more.`] };
      }
    } },
    { n: "Coins and notes", d: "Match the values", h: "Add up the pounds in each set.", g() {
      const sets = shuffle([[pick([[200, 200, 100], [200, 100, 100, 100]]), "£5"], [pick([[500, 500], [500, 200, 200, 100]]), "£10"], [pick([[1000, 1000], [1000, 500, 500]]), "£20"]]), ord = shuffle([0, 1, 2]);
      return { p: ["Match the money to its value."], a: match(sets.map(([l]) => coins(l, 4, 270)), ord.map((i) => sets[i][1]), sets.map((_, i) => ord.indexOf(i))), steps: sets.map(([l, v]) => `${coinList(l)} = ${v}.`) };
    } },
    { n: "Make an amount", d: "Which coins?", h: "Add up each set of coins, starting with the biggest.", g() {
      const t = R(23, 88), w1 = t + pick([-10, 10]), w2 = t + pick([-2, -1, 1, 2, 5]), P = (v) => coinRow(coinsFor(v, PENCE), 400);
      return { p: [`Which coins make ${t}p?`], a: mc(P(t), [P(w1), P(w2)], 1), steps: ["Add up each set of coins.", `${coinList(coinsFor(t, PENCE))} = ${t}p.`, "The right set is shown in green."] };
    } },
    { n: "How much more?", d: "Make £1", h: "£1 is 100p. Count up from what you have to 100.", g() {
      const name = pick(NAMES);
      let list; do { list = sample([50, 20, 20, 10, 10, 5], R(2, 4)).sort((x, y) => y - x); } while (sum(list) > 95 || sum(list) < 40);
      const s = sum(list);
      return { p: [`${name} needs £1 to buy a comic.`, `${name} has these coins.`, `How much more money does ${name} need?`], pic: coinRow(list), a: fill([B(100 - s, 2), "p"]), steps: [`${name} has ${coinList(list)} = ${s}p.`, "£1 is 100p.", `100 − ${s} = ${100 - s}, so ${name} needs ${100 - s}p more.`] };
    } },
    { n: "Part-whole models", d: "Parts of £1", h: "£1 is the same as 100p.", g() {
      const a = 5 * R(2, 18), flip = R(0, 1);
      return { p: ["Complete the part-whole model."], pic: partWhole("£1", flip ? "?" : `${a}p`, flip ? `${a}p` : "?", flip ? "l" : "r"), a: fill([B(100 - a, 2), "p"]), steps: ["£1 is the same as 100p.", `100 − ${a} = ${100 - a}.`, `The missing part is ${100 - a}p.`] };
    } },
    { n: "More than", d: "Add amounts of money", h: "More than means add.", g() {
      const a = 10 * R(3, 8), b = R(5, 19), [n1, n2] = sample(NAMES, 2);
      return { p: [`${n1} has ${a}p.`, `${n2} has ${b}p more than ${n1}.`, `How much money does ${n2} have?`], a: fill([B(a + b, 2), "p"]), steps: [`${b}p more than ${a}p means add.`, `${a} + ${b} = ${a + b}.`, `${n2} has ${a + b}p.`] };
    } },
    { n: "Different coins", d: "Use the clues", h: "Check both clues: are all four coins different, and is the total less than 60p?", g() {
      const name = pick(NAMES), ok = pick([[20, 10, 5, 2], [20, 10, 5, 1], [20, 10, 2, 1], [20, 5, 2, 1], [10, 5, 2, 1], [50, 5, 2, 1]]), rep = pick([[20, 20, 5, 2], [10, 10, 5, 1], [20, 5, 5, 2], [10, 2, 2, 1]]), big = pick([[50, 10, 5, 2], [50, 20, 2, 1], [50, 10, 2, 1], [50, 20, 5, 1]]);
      return { p: [`${name} has 4 different coins.`, `${name} has less than 60p.`, `Which coins could ${name} have?`], a: mc(coinRow(ok, 300), [coinRow(rep, 300), coinRow(big, 300)], 1), steps: [`${coinList(rep)}: two coins are the same, so this is not right.`, `${coinList(big)} = ${sum(big)}p, which is not less than 60p.`, `${coinList(ok)} = ${sum(ok)}p. All four coins are different and it is less than 60p.`] };
    } },
    { n: "Spend exactly £1", d: "Use a price list", h: "Look for two prices that add up to 100p.", g() {
      for (;;) {
        const x = 5 * R(5, 9), y = 100 - x, o1 = 5 * R(6, 17), o2 = 5 * R(6, 17), all = [x, y, o1, o2];
        if (new Set(all).size < 4 || [o1, o2].some((v) => all.includes(100 - v)) || x === 50) continue;
        const pr = shuffle(all), name = pick(NAMES);
        return { p: [`${name} buys 2 different pieces of fruit and spends exactly £1.`, `Which two does ${name} buy?`], pic: table(["Fruit", "Price"], FRUIT.map((f, i) => [f, pr[i] + "p"])), a: picks(FRUIT, [pr.indexOf(x), pr.indexOf(y)].sort(), 2), steps: ["£1 is 100p. Look for two prices that make 100p.", `${x}p + ${y}p = 100p.`, `${name} buys the ${FRUIT[Math.min(pr.indexOf(x), pr.indexOf(y))]} and the ${FRUIT[Math.max(pr.indexOf(x), pr.indexOf(y))]}.`] };
      }
    } },
    { n: "Change from £1", d: "How much is left?", h: "Find the total cost first. Then count up to 100p.", g() {
      const name = pick(NAMES), f = pick(FRUIT), two = Math.random() < 0.6, p = two ? 5 * R(4, 9) : 5 * R(7, 18), cost = two ? 2 * p : p;
      return { p: [`${cap(an(f))} costs ${p}p.`, `${name} buys ${two ? `2 ${f}s` : `1 ${f}`} and pays with a £1 coin.`, `How much change does ${name} get?`], a: fill([B(100 - cost, 2), "p"]), steps: [two ? `2 ${f}s cost ${p}p + ${p}p = ${cost}p.` : `The ${f} costs ${p}p.`, "£1 is 100p.", `100 − ${cost} = ${100 - cost}, so the change is ${100 - cost}p.`] };
    } },
  ],
});

const CM_M = [["🏠", "the height of a house", 1], ["🌳", "the height of a tree", 1], ["🚌", "the length of a bus", 1], ["🏊", "the length of a swimming pool", 1], ["✏️", "the length of a pencil", 0], ["🧸", "the height of a teddy bear", 0], ["🍐", "the height of a pear", 0], ["📕", "the width of a book", 0], ["🥄", "the length of a spoon", 0]];

addTest({
  id: "length-height", o: 6, name: "Length and height",
  blurb: "Measuring in centimetres and metres, ordering and comparing lengths, and solving length problems.",
  skills: [
    { n: "Measure with a ruler", d: "How long is it?", h: "Look at the number where the object ends.", g() {
      const n = R(3, 14), what = pick(["pencil", "chew bar", "straw", "crayon"]), col = pick([C.leaf, C.violet, C.coral, "#3A86C8"]);
      return { p: [`How long is the ${what}?`], pic: rulerPic(15, (X) => `<rect x="${X(0)}" y="12" width="${X(n) - X(0)}" height="48" rx="${what === "chew bar" ? 6 : 14}" fill="${col}" stroke="${INK}" stroke-width="3"/>`), a: fill([B(n, 2), "cm"]), steps: [`The ${what} starts at 0.`, `It ends at ${n}.`, `The ${what} is ${n} cm long.`] };
    } },
    { n: "Order heights", d: "Tallest to shortest", h: "Compare the tops of the shapes. They all start on the same line.", g() {
      const hs = sample([60, 90, 120, 150, 180, 210], 4), cols = shuffle(PAL).map((p) => p[0]);
      let s = ln(10, 240, 590, 240, "var(--ink)", 4);
      hs.forEach((h, i) => (s += `<rect x="${50 + i * 140}" y="${240 - h}" width="80" height="${h}" fill="${cols[i]}" stroke="var(--ink)" stroke-width="3"/>` + tx(90 + i * 140, 282, "ABCD"[i], 34)));
      const ans = [0, 1, 2, 3].sort((x, y) => hs[y] - hs[x]);
      return { p: ["Put the shapes in order from tallest to shortest."], pic: svg(600, 295, s, "Four shapes of different heights labelled A, B, C and D", 520), a: order(["A", "B", "C", "D"], ans, ["tallest", "shortest"]), steps: ["All the shapes stand on the same line, so compare their tops.", `${"ABCD"[ans[0]]} is the tallest and ${"ABCD"[ans[3]]} is the shortest.`, `In order: ${ans.map((i) => "ABCD"[i]).join(", ")}.`] };
    } },
    { n: "One and two", d: "Measure, then double", h: "Measure one first. Two of them is the same length added twice.", g() {
      const n = R(2, 7), what = pick(["domino", "cube", "brick"]);
      return { p: [`How long is one ${what}?`, `How long are two ${what}${what === "domino" ? "es" : "s"} end to end?`], pic: rulerPic(15, (X) => `<rect x="${X(0)}" y="8" width="${X(n) - X(0)}" height="54" rx="6" fill="var(--surface)" stroke="var(--ink)" stroke-width="4"/>` + (what === "domino" ? ln(X(n / 2), 8, X(n / 2), 62, "var(--accent)", 4) : "")), a: fill([`One ${what}:`, B(n, 1), "cm"], ["Two:", B(2 * n, 2), "cm"]), steps: [`One ${what} ends at ${n}, so it is ${n} cm long.`, `Two ${what}${what === "domino" ? "es" : "s"}: ${n} + ${n} = ${2 * n}.`, `Two are ${2 * n} cm long.`], ans: `${n} cm and ${2 * n} cm` };
    } },
    { n: "Centimetres or metres?", d: "Choose the unit", h: "Use centimetres for small things and metres for big things.", g() {
      const o = pick(CM_M);
      return { p: [`Which unit would you use to measure ${o[1]}?`], pic: emojiPic(o[0]), a: choice(["centimetres", "metres"], o[2], 2), steps: [o[2] ? "This is big. It is longer than a metre stick." : "This is small. It is shorter than a metre stick.", o[2] ? "Big things are measured in metres." : "Small things are measured in centimetres."] };
    } },
    { n: "Compare lengths", d: "Use <, > or =", h: "Remember that 1 metre is the same as 100 cm.", g() {
      const v = R(0, 3), n = R(2, 5), k = R(12, 95);
      const [l, r, x, y, why] = v === 0 ? ["100 cm", "one metre", 100, 100, "100 cm is exactly 1 metre."] : v === 1 ? [`${["", "", "two", "three", "four", "five"][n]} metres`, `${k} cm`, n * 100, k, `${n} metres is ${n * 100} cm.`] : v === 2 ? [`${k} cm`, `${n} m`, k, n * 100, `${n} m is ${n * 100} cm.`] : [`${n} m`, `${n * 100} cm`, n * 100, n * 100, `${n} m is ${n * 100} cm.`];
      return { p: ["Which sign makes this correct?", `${l} ▢ ${r}`], a: cmp(x, y), steps: ["1 metre = 100 cm.", why, `${x} cm is ${cmpWord(x, y)} ${y} cm.`] };
    } },
    { n: "Between two lengths", d: "How long could it be?", h: "It must be more than the short straw and less than the long straw.", g() {
      const a = R(4, 10), c = a + R(2, 5), ok = range(a + 1, c - 1), u = 44;
      let s = "";
      [["A", a, C.sun, `${a} cm`], ["B", (a + c) / 2, C.sky, "?"], ["C", c, "#B7DB8A", `${c} cm`]].forEach(([nm, len, col, t], i) => (s += tx(22, 62 + i * 90, nm, 36) + `<rect x="60" y="${38 + i * 90}" width="${len * u}" height="30" rx="8" fill="${col}" stroke="var(--ink)" stroke-width="3"/>` + tx(60 + (len * u) / 2, 28 + i * 90, t, 30)));
      return { p: ["Straw B is longer than straw A but shorter than straw C.", "How long could straw B be? Write one length that works."], pic: svg(60 + c * u + 20, 270, s, "Three straws labelled A, B and C. Straw B is between the other two in length", 600), a: fill([B(ok, 2), "cm"]), steps: [`Straw B is longer than ${a} cm.`, `Straw B is shorter than ${c} cm.`, `It could be ${ok.join(" cm or ")} cm.`], ans: ok.join(" cm or ") + " cm" };
    } },
    { n: "Folded in half", d: "Find the whole length", h: "Folding in half makes two equal parts. Measure one part and double it.", g() {
      const n = R(3, 7), what = pick(["ribbon", "paper strip", "envelope"]);
      return { p: [`The ${what} is folded in half.`, `How long is the whole ${what}?`], pic: rulerPic(15, (X) => `<rect x="${X(0)}" y="6" width="${X(n) - X(0)}" height="56" fill="${C.sand}" stroke="var(--ink)" stroke-width="4"/>` + ln(X(0), 6, X(n) - 40, 62, "var(--ink)", 2)), a: fill([B(2 * n, 2), "cm"]), steps: [`The folded ${what} is ${n} cm long.`, "That is half of the whole length.", `${n} + ${n} = ${2 * n}, so the whole ${what} is ${2 * n} cm long.`] };
    } },
    { n: "Length problems", d: "Add and subtract lengths", h: "Longer or altogether means add. Cut off or shorter means subtract.", g() {
      const name = pick(NAMES);
      if (Math.random() < 0.5) {
        const a = 10 * R(3, 6) + R(1, 6), b = 10 * R(1, 2) + R(1, 9 - (a % 10));
        return { p: [`${name} has a ribbon that is ${a} cm long.`, `A second ribbon is ${b} cm longer.`, "How long is the second ribbon?"], a: fill([B(a + b, 2), "cm"]), steps: ["Longer means add.", `${a} + ${b} = ${a + b}.`, `The second ribbon is ${a + b} cm long.`] };
      }
      const a = 10 * R(3, 8) + R(4, 9), b = 10 * R(1, 2) + R(1, (a % 10) - 1);
      return { p: [`${name} has a ribbon that is ${a} cm long.`, `${name} cuts off ${b} cm.`, "How long is the ribbon now?"], a: fill([B(a - b, 2), "cm"]), steps: ["Cutting off means subtract.", `${a} − ${b} = ${a - b}.`, `The ribbon is now ${a - b} cm long.`] };
    } },
  ],
});

const HEAVY = [["🍉", "melon", "🍊", "orange"], ["🍎", "apple", "🍓", "strawberry"], ["📚", "pile of books", "✏️", "pencil"], ["🍍", "pineapple", "🍒", "cherry"], ["🧱", "brick", "🪶", "feather"], ["🎃", "pumpkin", "🍐", "pear"]];
const ML_L = [["🥤", "a cup of juice", 0], ["☕", "a teacup", 0], ["🥄", "a spoon of medicine", 0], ["🧃", "a small juice carton", 0], ["🛁", "a bath", 1], ["🪣", "a bucket", 1], ["🐠", "a fish tank", 1], ["🏊", "a swimming pool", 1]];

addTest({
  id: "mass-capacity-temperature", o: 7, name: "Mass, capacity and temperature",
  blurb: "Heavier and lighter, grams and kilograms, millilitres and litres, and reading thermometers.",
  skills: [
    { n: "Heavier or lighter", d: "Read the balance", h: "The heavier side goes down.", g() {
      const [e1, n1, e2, n2] = pick(HEAVY), heavyLeft = Math.random() < 0.5, askHeavy = Math.random() < 0.5;
      return { p: ["Choose the word to complete the sentence.", `The ${askHeavy ? n1 : n2} is ▢ than the ${askHeavy ? n2 : n1}.`], pic: balance(heavyLeft ? e1 : e2, heavyLeft ? e2 : e1, heavyLeft ? "l" : "r"), a: choice(["heavier", "lighter"], askHeavy ? 0 : 1, 2), steps: ["The heavier side of the balance goes down.", `The ${n1} side is down, so the ${n1} is heavier.`, `The ${askHeavy ? n1 : n2} is ${askHeavy ? "heavier" : "lighter"} than the ${askHeavy ? n2 : n1}.`] };
    } },
    { n: "Millilitres or litres?", d: "Choose the unit", h: "Use millilitres for small amounts and litres for large amounts.", g() {
      const o = pick(ML_L);
      return { p: [`Which unit would you use to measure how much ${o[1]} holds?`], pic: emojiPic(o[0]), a: choice(["millilitres", "litres"], o[2], 2), steps: [o[2] ? `${cap(o[1])} holds a lot.` : `${cap(o[1])} holds only a little.`, o[2] ? "Large amounts are measured in litres." : "Small amounts are measured in millilitres."] };
    } },
    { n: "Mass of more than one", d: "Count in equal steps", h: "Add the same mass for each object.", g() {
      const m = pick([2, 5, 10]), k = R(2, 6), [e, what] = pick([["🧤", "glove"], ["🧊", "cube"], ["🍪", "biscuit"], ["🔑", "key"]]);
      return { p: [`One ${what} has a mass of ${m} g.`, `What is the mass of ${k} ${what}s?`], pic: emojiPic(e), a: fill([B(m * k, 2), "g"]), steps: [`Each ${what} is ${m} g.`, `Count in ${m}s, ${k} times: ${range(1, k).map((i) => i * m).join(", ")}.`, `${k} ${what}s have a mass of ${m * k} g.`] };
    } },
    { n: "Read scales in kilograms", d: "Then add some more", h: "The numbers go up in 2s. A mark between two numbers is the odd number in the middle.", g() {
      const v = Math.random() < 0.7 ? 2 * R(1, 8) : 2 * R(1, 7) + 1, add = R(2, 4), name = pick(["Mr Lee", "Miss Shah", "Mrs Jones"]);
      return { p: [`${name} weighs a bag.`, `Then ${name} adds another ${add} kg to the bag.`], pic: dial(22, 2, 1, v, (x) => x).replace("</svg>", tx(200, 262, "kg", 28, "var(--muted)") + "</svg>"), a: fill(["The bag has a mass of", B(v, 2), "kg"], ["With the extra, it is", B(v + add, 2), "kg"]), steps: ["The numbers on the scales go up in 2s.", v % 2 ? `The pointer is halfway between ${v - 1} kg and ${v + 1} kg, so it shows ${v} kg.` : `The pointer is on ${v} kg.`, `${v} + ${add} = ${v + add}, so the bag is now ${v + add} kg.`], ans: `${v} kg, then ${v + add} kg` };
    } },
    { n: "Read a thermometer", d: "What is the temperature?", h: "Look at the top of the red line. The numbers go up in 2s.", g() {
      const v = Math.random() < 0.7 ? 2 * R(1, 14) : 2 * R(1, 13) + 1;
      return { p: ["What temperature does the thermometer show?"], pic: thermo(v), a: fill([B(v, 2), "°C"]), steps: ["Find the top of the red line.", v % 2 ? `It is halfway between ${v - 1} and ${v + 1}.` : `It is level with ${v}.`, `The temperature is ${v} °C.`] };
    } },
    { n: "Warmer and colder", d: "Find the new temperature", h: "Warmer means add. Colder means subtract.", g() {
      const warm = Math.random() < 0.6, k = R(3, 9), v = warm ? 2 * R(2, 9) : 2 * R(6, 14);
      return { p: ["The thermometer shows the temperature yesterday.", `Today it is ${k} degrees ${warm ? "warmer" : "colder"}.`, "What is the temperature today?"], pic: thermo(v, "yesterday"), a: fill([B(warm ? v + k : v - k, 2), "°C"]), steps: [`Yesterday it was ${v} °C.`, `${warm ? "Warmer means add" : "Colder means subtract"}: ${v} ${warm ? "+" : "−"} ${k} = ${warm ? v + k : v - k}.`, `Today it is ${warm ? v + k : v - k} °C.`] };
    } },
    { n: "Volume problems", d: "How much is left?", h: "Drinking some means subtract.", g() {
      const name = pick(NAMES), x = 5 * R(3, 17), drink = pick(["juice", "milk", "water"]);
      return { p: [`${name} has 100 ml of ${drink}.`, `${name} drinks ${x} ml.`, `How much ${drink} does ${name} have left?`], a: fill([B(100 - x, 2), "ml"]), steps: ["Drinking some means subtract.", `100 − ${x} = ${100 - x}.`, `${name} has ${100 - x} ml left.`] };
    } },
    { n: "Compare containers", d: "How much more?", h: "Read each container first. The marks go up in 10 ml.", g() {
      const a = 10 * R(1, 7), b = a + 10 * R(1, Math.min(4, 9 - a / 10)), J = (v) => jug(100, v, 10, [[50, "50 ml"], [100, "100 ml"]], 190);
      return { p: ["How much water is in each container?", "How much more water is in container B?"], pic: side(labelled("A", J(a)), labelled("B", J(b)), 30), a: fill(["A:", B(a, 2), "ml"], ["B:", B(b, 3), "ml"], ["B has", B(b - a, 2), "ml more"]), steps: [`Each mark is 10 ml. Container A has ${a} ml.`, `Container B has ${b} ml.`, `${b} − ${a} = ${b - a}, so B has ${b - a} ml more.`], ans: `A ${a} ml, B ${b} ml, ${b - a} ml more` };
    } },
  ],
});

const Y2DUR = [["5 minutes", 5], ["10 minutes", 10], ["20 minutes", 20], ["a quarter of an hour", 15], ["half an hour", 30], ["45 minutes", 45], ["50 minutes", 50], ["one hour", 60], ["2 hours", 120], ["one day", 1440]];
const distinct = (a) => a.filter((x, i) => a.indexOf(x) === i);

addTest({
  id: "time", o: 9, name: "Time",
  blurb: "Telling the time to o'clock, half past, quarter past and quarter to, and to five minutes.",
  skills: [
    { n: "O'clock and half past", d: "Read the clock", h: "The long hand on 12 means o'clock. The long hand on 6 means half past.", g() {
      const h = R(1, 12), m = pick([0, 30]), o1 = (h % 12) + 1, o2 = m === 30 ? 6 : 12;
      const opts = distinct([y2time(h, m), y2time(h, 30 - m), y2time(o1, m), y2time(o2 === h ? ((h + 5) % 12) + 1 : o2, m)]);
      return { p: ["What time does the clock show?"], pic: clock(h, m), a: mc(opts[0], opts.slice(1), 2), steps: [m ? "The long hand points to 6, so it is half past." : "The long hand points to 12, so it is o'clock.", m ? `The short hand is halfway between ${h} and ${o1}.` : `The short hand points to ${h}.`, `The time is ${y2time(h, m)}.`] };
    } },
    { n: "Quarter past and quarter to", d: "Read the clock", h: "The long hand on 3 means quarter past. The long hand on 9 means quarter to.", g() {
      const h = R(1, 12), m = pick([15, 45]), nx = (h % 12) + 1, right = y2time(h, m), all = [`quarter past ${h}`, `quarter to ${nx}`, `quarter past ${nx}`, `quarter to ${h}`];
      return { p: ["What time does the clock show?"], pic: clock(h, m, { col: C.sky }), a: mc(right, all.filter((x) => x !== right), 2), steps: [m === 15 ? "The long hand points to 3, so it is quarter past." : "The long hand points to 9, so it is quarter to.", m === 15 ? `The short hand is just past ${h}.` : `The short hand is nearly at ${nx}.`, `The time is ${right}.`] };
    } },
    { n: "Five-minute times", d: "Pick the right clock", h: "Count in 5s from the 12 to where the long hand points.", g() {
      const h = R(1, 12), m = pick([5, 10, 20, 25, 35, 40, 50, 55]), Cl = (hh, mm) => clock(hh, mm, { maxw: 170, col: C.coral });
      return { p: [`Which clock shows ${y2time(h, m)}?`], a: mc(Cl(h, m), [Cl(h, 60 - m), Cl((h % 12) + 1, m)], 3), steps: [m < 30 ? `${m} past: the long hand has gone ${m} minutes past the 12. That is the number ${m / 5}.` : `${60 - m} to: the long hand has ${60 - m} minutes left before the 12. That is the number ${m / 5}.`, m < 30 ? `The short hand is just past ${h}.` : `The short hand is close to ${(h % 12) + 1}.`, "The right clock is shown in green."] };
    } },
    { n: "Tell the time", d: "To five minutes", h: "Count in 5s for the long hand. Past the 6, count how many minutes to the next hour.", g() {
      const h = R(1, 12), m = pick([5, 10, 20, 25, 35, 40, 50, 55]), nx = (h % 12) + 1, right = y2time(h, m);
      const opts = distinct([right, m < 30 ? `${m} to ${nx}` : `${60 - m} past ${h}`, y2time(nx, m), y2time(h, m < 30 ? m + 5 : m - 5)]).filter((x, i) => i === 0 || x !== right);
      return { p: ["What time does the clock show?"], pic: clock(h, m), a: mc(right, opts.slice(1), 2), steps: [`The long hand points to the ${m / 5}. Count in 5s: that is ${m} minutes past.`, m < 30 ? `The short hand is just past ${h}.` : `${m} minutes past is the same as ${60 - m} minutes to the next hour, which is ${nx}.`, `The time is ${right}.`] };
    } },
    { n: "Minutes and hours", d: "Facts about time", h: "There are 60 minutes in one hour.", g() {
      const [th, vb] = pick([["box", "fills"], ["toy", "makes"], ["card", "prints"]]), v = R(0, 3);
      if (v === 0) return { p: [`A machine ${vb} one ${th} every minute.`, `How many ${th}${th === "box" ? "es" : "s"} does it ${vb.slice(0, -1)} in one hour?`], a: fill([B(60, 2)]), steps: ["There are 60 minutes in one hour.", `One ${th} every minute means 60 ${th}${th === "box" ? "es" : "s"} in an hour.`] };
      if (v === 1) return { p: [`A machine ${vb} one ${th} every minute.`, `How many ${th}${th === "box" ? "es" : "s"} does it ${vb.slice(0, -1)} in half an hour?`], a: fill([B(30, 2)]), steps: ["There are 60 minutes in one hour.", "Half of 60 is 30, so half an hour is 30 minutes.", `It ${vb} 30 ${th}${th === "box" ? "es" : "s"}.`] };
      if (v === 2) return { p: ["How many minutes are there in a quarter of an hour?"], a: fill([B(15, 2)]), steps: ["There are 60 minutes in one hour.", "Half an hour is 30 minutes.", "A quarter of an hour is half of that: 15 minutes."] };
      return { p: ["How many hours are there in one day?"], a: fill([B(24, 2)]), steps: ["A day lasts from midnight to the next midnight.", "The hour hand goes round the clock twice: 12 + 12.", "There are 24 hours in a day."] };
    } },
    { n: "Order lengths of time", d: "Shortest to longest", h: "Change them all into minutes. One hour is 60 minutes.", g() {
      let it; do { it = sample(Y2DUR, 4); } while (!it.some((x) => !/^\d+ minutes$/.test(x[0])));
      const ans = [0, 1, 2, 3].sort((x, y) => it[x][1] - it[y][1]), sm = (t) => `<span style="font-size:1rem">${t}</span>`;
      return { p: ["Put the times in order from shortest to longest."], a: order(it.map((x) => sm(x[0])), ans, ["shortest", "longest"]), steps: [...it.filter((x) => !/^\d+ minutes$/.test(x[0]) && x[1] < 1440).map((x) => `${cap(x[0])} = ${x[1]} minutes.`), `Shortest to longest: ${ans.map((i) => it[i][0]).join(", ")}.`] };
    } },
    { n: "Match clocks and times", d: "O'clock, half past and quarters", h: "Look at the long hand first: 12, 3, 6 or 9?", g() {
      const hs = sample(range(1, 12), 3), ts = hs.map((h) => [h, pick([0, 15, 30, 45])]), ord = shuffle([0, 1, 2]);
      return { p: ["Match the clocks to the times."], a: match(ts.map(([h, m]) => clock(h, m, { maxw: 110 })), ord.map((i) => `<span style="font-size:1.05rem">${y2time(...ts[i])}</span>`), ts.map((_, i) => ord.indexOf(i))), steps: ts.map(([h, m]) => `Long hand on ${m ? m / 5 : 12}, short hand ${m === 0 ? "on" : m === 45 ? "nearly at" : "past"} ${m === 45 ? (h % 12) + 1 : h}: ${y2time(h, m)}.`) };
    } },
  ],
});


/* Year 2: Fractions; Statistics */
const rectParts = (cuts, col, sh) => svg(200, 150, range(0, cuts.length - 2).map((i) => `<rect x="${10 + 180 * cuts[i]}" y="15" width="${180 * (cuts[i + 1] - cuts[i])}" height="120" fill="${!sh || sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`).join(""), "A rectangle split into parts", 170);
const rectEq = (k, col, sh) => rectParts(range(0, k).map((i) => i / k), col, sh);
const rectUneq = (k, col, sh) => rectParts([0, ...range(1, k - 1).map((i) => (i + 1) / (k + 1)), 1], col, sh);
const triBands = (k, col) => svg(200, 150, poly([[100, 10], [190, 140], [10, 140]], col) + range(1, k - 1).map((i) => { const y = 10 + (130 * i) / k, hw = (90 * i) / k; return ln(100 - hw, y, 100 + hw, y); }).join(""), "A triangle split into parts", 170);
const gridEq = (col) => svg(200, 150, [[25, 10], [100, 10], [25, 75], [100, 75]].map(([x, y]) => `<rect x="${x}" y="${y}" width="75" height="65" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`).join(""), "A square split into parts", 170);
const pieP = (d, n, col) => fracPie(d, firstN(d, n), col, 150);
const FWORD = [[1, 2, "one-half"], [1, 3, "one-third"], [1, 4, "one-quarter"], [3, 4, "three-quarters"], [2, 4, "two-quarters"]];
const HALFQ = [[1, 2, 2, 4, "the same as", true], [2, 4, 1, 2, "the same as", true], [1, 4, 1, 2, "the same as", false], [3, 4, 1, 2, "the same as", false], [1, 2, 1, 4, "more than", true], [2, 4, 1, 2, "more than", false]];

addTest({
  id: "fractions", o: 8, name: "Fractions",
  blurb: "Equal parts, halves, thirds and quarters of shapes and of amounts.",
  skills: [
    { n: "Equal parts", d: "Find all of them", h: "Equal parts are all exactly the same size.", g() {
      const cols = shuffle(PAL).map((p) => p[0]), k = pick([2, 3, 4]);
      const yes = sample([(c) => rectEq(k, c), (c) => pieP(pick([2, 3, 4]), 9, c), (c) => gridEq(c)], 2), no = sample([(c) => rectUneq(pick([3, 4]), c), (c) => triBands(3, c), (c) => rectUneq(2, c)], 2), opts = shuffle([...yes.map((f) => [f, 1]), ...no.map((f) => [f, 0])]);
      return { p: ["Which shapes show equal parts?"], a: picks(opts.map(([f], i) => f(cols[i])), opts.map((o, i) => (o[1] ? i : -1)).filter((i) => i >= 0), 4), steps: ["Equal parts are all exactly the same size.", "Look at each shape. Are any parts bigger than the others?", "The shapes with equal parts are shown in green."] };
    } },
    { n: "Fractions in words", d: "Match them up", h: "The bottom number tells you the name: 2 is halves, 3 is thirds, 4 is quarters.", g() {
      const fs = sample(FWORD, 3), ord = shuffle([0, 1, 2]);
      return { p: ["Match the fractions to the words."], a: match(fs.map(([n, d]) => fr(n, d)), ord.map((i) => fs[i][2]), fs.map((_, i) => ord.indexOf(i))), steps: fs.map(([n, d, w]) => `${fr(n, d)} is ${w}.`) };
    } },
    { n: "Fractions and bar models", d: "Which bar shows it?", h: "Count the equal parts in each bar. That is the bottom number.", g() {
      const d = pick([2, 3, 4]), cols = shuffle(PAL).map((p) => p[0]), bar = (k, i) => fracBar(k, shaded(k, 1), cols[i], 380);
      return { p: [`Which bar model shows ${fr(1, d)}?`], a: mc(bar(d, 0), [2, 3, 4].filter((x) => x !== d).map((k, i) => bar(k, i + 1)), 1), steps: [`${fr(1, d)} means 1 out of ${d} equal parts.`, `Look for the bar with ${d} equal parts.`, "1 of its parts is shaded. It is shown in green."] };
    } },
    { n: "One part shaded", d: "Halves, thirds and quarters", h: "Count the equal parts. Is exactly one of them shaded?", g() {
      const d = pick([2, 3, 4]), cols = shuffle(PAL).map((p) => p[0]), od = d === 2 ? 3 : d - 1;
      const opts = shuffle([[pieP(d, 1, cols[0]), 1], [rectEq(d, cols[1], shaded(d, 1)), 1], [rectEq(d + 1, cols[2], shaded(d + 1, 1)), 0], [pick([rectUneq(Math.max(d, 3), cols[3], firstN(Math.max(d, 3), 1)), pieP(od, 1, cols[3])]), 0]]);
      return { p: [`Which shapes have ${fr(1, d)} shaded?`], a: picks(opts.map((o) => o[0]), opts.map((o, i) => (o[1] ? i : -1)).filter((i) => i >= 0), 4), steps: [`${fr(1, d)} means the shape has ${d} equal parts and 1 is shaded.`, "Check each shape: how many parts, and are they equal?", "The right shapes are shown in green."] };
    } },
    { n: "Fraction of a set", d: "Share into equal groups", h: "Share the counters into equal groups. The bottom number tells you how many groups.", g() {
      const [n, d] = pick([[1, 2], [1, 2], [1, 4], [1, 3], [3, 4]]), q = R(2, d === 2 ? 9 : 5), N = d * q, name = pick(NAMES);
      return { p: ["Here are some counters.", `${name} takes ${fr(n, d)} of the counters.`, `How many counters does ${name} take?`], pic: dots(d, q), a: fill([B(n * q, 2)]), steps: [`There are ${N} counters.`, `Share them into ${d} equal groups: ${N} ÷ ${d} = ${q}.`, n === 1 ? `${fr(1, d)} of ${N} is ${q}.` : `${fr(n, d)} is ${n} of those groups: ${n} × ${q} = ${n * q}.`] };
    } },
    { n: "Halves and quarters", d: "True or false?", h: "Use the bars. Is the same amount shaded in each?", g() {
      const [a, b, c, d, rel, t] = pick(HALFQ), name = pick(NAMES);
      return { p: [`${name} says, "${fr(a, b)} is ${rel} ${fr(c, d)}."`, `Is ${name} correct?`], pic: fracBar(b, firstN(b, a), C.sun, 480) + fracBar(d, firstN(d, c), C.sky, 480), a: choice(["yes", "no"], t ? 0 : 1, 2), steps: [`The top bar shows ${fr(a, b)} and the bottom bar shows ${fr(c, d)}.`, a / b === c / d ? "The same amount of each bar is shaded." : `${a / b > c / d ? "More" : "Less"} of the top bar is shaded.`, `${name} is ${t ? "correct" : "not correct"}.`] };
    } },
    { n: "Find the whole", d: "From a half or a quarter", h: "If you can see a half, there are 2 equal parts altogether.", g() {
      const [d, w] = pick([[2, "half"], [2, "half"], [4, "a quarter"], [3, "a third"]]), n = R(2, d === 2 ? 9 : 5), name = pick(NAMES), th = pick(["sweets", "stickers", "marbles"]);
      return { p: [`Here ${d === 2 ? "are half" : `is ${w}`} of ${name}'s ${th}.`, `How many ${th} does ${name} have altogether?`], pic: dots(1, n, pick([C.coral, C.violet, C.leaf])), a: fill([B(d * n, 2)]), steps: [`${cap(w)} of the ${th} is ${n}.`, `The whole is ${d} equal parts of ${n}.`, `${range(1, d).map(() => n).join(" + ")} = ${d * n}.`] };
    } },
    { n: "Three-quarters shaded", d: "Find all of them", h: "Three-quarters means 4 equal parts with 3 shaded.", g() {
      const cols = shuffle(PAL).map((p) => p[0]);
      const opts = shuffle([[pieP(4, 3, cols[0]), 1], [rectEq(4, cols[1], shaded(4, 3)), 1], [pick([pieP(3, 2, cols[2]), rectEq(3, cols[2], shaded(3, 2))]), 0], [pick([rectEq(4, cols[3], shaded(4, 1)), pieP(4, 2, cols[3])]), 0]]);
      return { p: [`Which shapes have ${fr(3, 4)} shaded?`], a: picks(opts.map((o) => o[0]), opts.map((o, i) => (o[1] ? i : -1)).filter((i) => i >= 0), 4), steps: [`${fr(3, 4)} means the shape has 4 equal parts and 3 are shaded.`, "Check each shape: does it have 4 equal parts? Are 3 shaded?", "The right shapes are shown in green."] };
    } },
  ],
});

/* ---------- statistics ---------- */
function tallyData() {
  const [head, names] = pick([["Hair colour", ["brown", "blonde", "black", "ginger"]], ["Pet", ["dog", "cat", "fish", "rabbit"]], ["Fruit", ["apple", "banana", "grapes", "orange"]]]), vals = [R(8, 14), R(5, 12), R(3, 9), R(1, 4)];
  return { head, names, vals, pic(hide) { return table([head, "Tally", "Number"], names.map((n, i) => [n, tallySvg(vals[i]), i === hide ? "?" : vals[i]])); } };
}
function blockData() {
  const names = sample(NAMES, 4), vals = sample(range(2, 12), 4);
  return { names, vals, pic: barChart(names, vals, 1, 12, "number of balls", "children") };
}
function y2picto(kind) {
  const eggs = kind === "eggs", names = eggs ? ["Monday", "Tuesday", "Wednesday", "Thursday"] : ["car", "cycle", "bus", "walk"], key = eggs ? 2 : pick([5, 10, 2]);
  const counts = sample(eggs ? [1, 1.5, 2, 2.5, 3, 3.5, 4] : [1, 2, 3, 4, 5, 6], 4), unit = eggs ? "eggs" : "children", col = eggs ? "#F4C9A0" : C.sun;
  return { names, key, counts, vals: counts.map((c) => c * key), unit, eggs, intro: eggs ? "The pictogram shows how many eggs some hens lay each day." : "The pictogram shows how children travel to school.",
    pic(hide) { return keyLine("dot", col, `${key} ${unit}`) + pictogram(names.map((n, i) => [n, i === hide ? 0 : counts[i]]), "dot", col); } };
}

addTest({
  id: "statistics", o: 10, name: "Statistics",
  blurb: "Tally charts, block diagrams and pictograms: reading them and answering questions.",
  skills: [
    { n: "Read a tally chart", d: "Count the tally marks", h: "Each bundle with a line across is 5. Count in 5s, then add the extra marks.", g() {
      const d = tallyData(), i = R(0, 2), v = d.vals[i], f = Math.floor(v / 5);
      return { p: ["The tally chart shows what the children in a class chose.", `What number is missing for ${d.names[i]}?`], pic: d.pic(i), a: fill([B(v, 2)]), steps: [f ? `There ${f === 1 ? "is 1 bundle" : `are ${f} bundles`} of 5: ${f * 5}.` : "There are no bundles of 5.", `There ${v % 5 === 1 ? "is 1 extra mark" : `are ${v % 5} extra marks`}.`, `${f * 5} + ${v % 5} = ${v}.`] };
    } },
    { n: "Tally chart totals", d: "How many altogether?", h: "Add all the numbers in the last column.", g() {
      const d = tallyData(), tot = sum(d.vals);
      return { p: ["The tally chart shows what the children in a class chose.", "How many children are there altogether?"], pic: d.pic(), a: fill([B(tot, 2)]), steps: ["Add all the numbers in the Number column.", `${d.vals.join(" + ")} = ${tot}.`, `There are ${tot} children altogether.`] };
    } },
    { n: "Read a block diagram", d: "Most and fewest", h: "The tallest bar shows the most. The shortest bar shows the fewest.", g() {
      const d = blockData(), most = Math.random() < 0.5, v = most ? Math.max(...d.vals) : Math.min(...d.vals), i = d.vals.indexOf(v);
      return { p: ["The block diagram shows how many balls each child gets through a hoop.", `Who gets the ${most ? "most" : "fewest"} balls through the hoop?`], pic: d.pic, a: choice(d.names, i, 2), steps: [`Look for the ${most ? "tallest" : "shortest"} bar.`, `${d.names[i]}'s bar goes up to ${v}.`, `${d.names[i]} gets the ${most ? "most" : "fewest"}.`] };
    } },
    { n: "Compare blocks", d: "How many more?", h: "Read both bars. Then find the difference.", g() {
      const d = blockData(), [i, j] = sample([0, 1, 2, 3], 2).sort((x, y) => d.vals[y] - d.vals[x]);
      return { p: ["The block diagram shows how many balls each child gets through a hoop.", `How many more balls does ${d.names[i]} get than ${d.names[j]}?`], pic: d.pic, a: fill([B(d.vals[i] - d.vals[j], 2)]), steps: [`${d.names[i]} gets ${d.vals[i]}. ${d.names[j]} gets ${d.vals[j]}.`, `${d.vals[i]} − ${d.vals[j]} = ${d.vals[i] - d.vals[j]}.`] };
    } },
    { n: "Read a pictogram", d: "Use the key", h: "Look at the key. Count in steps of that number.", g() {
      const d = y2picto("travel"), i = R(0, 3), c = d.counts[i];
      return { p: [d.intro, d.names[i] === "walk" ? "How many children walk to school?" : d.names[i] === "cycle" ? "How many children cycle to school?" : `How many children travel by ${d.names[i]}?`], pic: d.pic(), a: fill([B(d.vals[i], 2)]), steps: [`The key says one circle = ${d.key} children.`, `There ${c === 1 ? "is 1 circle" : `are ${c} circles`}. Count in ${d.key}s.`, `${c} × ${d.key} = ${d.vals[i]}.`] };
    } },
    { n: "Pictogram questions", d: "More than and altogether", h: "Work out the number for each row first.", g() {
      const d = y2picto("travel"), [i, j] = sample([0, 1, 2, 3], 2).sort((x, y) => d.vals[y] - d.vals[x]), by = (n) => (n === "walk" ? "walk" : n === "cycle" ? "cycle" : `travel by ${n}`), facts = d.names.map((n, k) => `${n}: ${d.vals[k]}`).join(", ") + ".";
      if (Math.random() < 0.6) return { p: [d.intro, `How many more children ${by(d.names[i])} than ${by(d.names[j])}?`], pic: d.pic(), a: fill([B(d.vals[i] - d.vals[j], 2)]), steps: [`One circle = ${d.key} children.`, `${cap(d.names[i])}: ${d.vals[i]}. ${cap(d.names[j])}: ${d.vals[j]}.`, `${d.vals[i]} − ${d.vals[j]} = ${d.vals[i] - d.vals[j]}.`] };
      return { p: [d.intro, "How many children are there altogether?"], pic: d.pic(), a: fill([B(sum(d.vals), 3)]), steps: [`One circle = ${d.key} children.`, facts, `${d.vals.join(" + ")} = ${sum(d.vals)}.`] };
    } },
    { n: "Half symbols", d: "Pictograms with a key of 2", h: "One circle is 2, so half a circle is 1.", g() {
      const d = y2picto("eggs"), halves = [0, 1, 2, 3].filter((k) => d.counts[k] % 1), i = halves.length ? pick(halves) : R(0, 3), c = d.counts[i];
      return { p: [d.intro, `How many eggs did the hens lay on ${d.names[i]}?`], pic: d.pic(), a: fill([B(d.vals[i], 2)]), steps: ["One circle = 2 eggs, so half a circle = 1 egg.", c % 1 ? `${Math.floor(c)} whole circle${Math.floor(c) === 1 ? "" : "s"} = ${Math.floor(c) * 2}, and the half circle = 1.` : `${c} circles = ${c} × 2.`, `The hens laid ${d.vals[i]} eggs.`] };
    } },
    { n: "Complete a pictogram", d: "How many symbols?", h: "Share the number into 2s. One left over is half a circle.", g() {
      const d = y2picto("eggs"), n = d.vals[3], w = Math.floor(n / 2), say = (x) => (x % 1 ? (Math.floor(x) ? `${Math.floor(x)} and a half` : "a half") : String(x)), right = say(n / 2);
      return { p: [d.intro, `On Thursday the hens lay ${n} egg${n === 1 ? "" : "s"}. How many circles should be drawn for Thursday?`], pic: d.pic(3), a: mc(right, distinct([n % 2 ? String(w || n + 1) : say(w + 0.5), String(n), String(w + 1)]).filter((x) => x !== right), 2), steps: ["One circle = 2 eggs, so half a circle = 1 egg.", n % 2 ? `${n} = ${w * 2} + 1, so draw ${w} whole circle${w === 1 ? "" : "s"} and 1 half circle.` : `${n} ÷ 2 = ${w}, so draw ${w} whole circle${w === 1 ? "" : "s"}.`, `Draw ${right} circle${n === 2 ? "" : "s"}.`] };
    } },
  ],
});


MATHS.years.push({ year: 2, tests: TESTS.slice().sort((a, b) => a.o - b.o) });
})();
(function () {

/* Shared helpers: random numbers, answer builders and all the pictures (inline SVG).
   Each topic file calls addTest({id, o, name, blurb, skills:[{n, d, h, g}]}).
   A skill's g() returns one question as plain data:
   { p:[prompt lines], pic, pic2 (picture once solved), a:answer spec, steps:[...], h (hint, optional) } */
const TESTS = [];
const addTest = (t) => TESTS.push(t);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[R(0, a.length - 1)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const INK = "#12343B";
const C = { sun: "#FFC93C", sky: "#8ECAE6", coral: "#E4572E", green: "#1F8A7D", violet: "#8E6BD1", leaf: "#3FA34D", pink: "#F29CB7", sand: "#FFE9A8" };
const NAMES = ["Eva", "Max", "Kim", "Tom", "Mia", "Ravi", "Aiko", "Sam", "Alex", "Mo", "Rosie", "Amir"];

/* ---------- answer builders ---------- */
const B = (a, n = 3) => ({ a, n });                       // a number box (a may be a list of accepted values)
const F = (n, d) => ({ f: [B(n, 2), B(d, 2)] });          // a fraction with two boxes
const FN = (n, d) => ({ f: [B(n, 2), d] });               // numerator box, fixed denominator
const FD = (n, d) => ({ f: [n, B(d, 2)] });               // fixed numerator, denominator box
const fill = (...rows) => ({ k: "fill", rows });
const choice = (opts, a, cols) => ({ k: "choice", opts, a, cols });
const picks = (opts, a, cols) => ({ k: "pick", opts, a, cols });
const order = (items, a, labels) => ({ k: "order", items, a, labels });
const match = (left, right, map) => ({ k: "match", left, right, map });
// build a shuffled multiple choice from a correct answer and wrong answers
function mc(right, wrong, cols) { const opts = shuffle([right, ...wrong]); return choice(opts, opts.indexOf(right), cols); }
const CMP = ["&lt;", "&gt;", "="];
const cmp = (x, y) => choice(CMP, x < y ? 0 : x > y ? 1 : 2, 3);
const cmpWord = (x, y) => (x < y ? "less than" : x > y ? "greater than" : "equal to");
const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const money = (p) => (p >= 100 ? `£${Math.floor(p / 100)}${p % 100 ? ` and ${p % 100}p` : ""}` : `${p}p`);
const poundRow = (p) => ["£", B(Math.floor(p / 100), 2), "and", B(p % 100, 2), "p"];

/* ---------- drawing basics ---------- */
const svg = (w, h, body, label, maxw) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label || "Picture"}" style="width:100%${maxw ? `;max-width:${maxw}px;margin:0 auto` : ""}">${body}</svg>`;
const tx = (x, y, t, s = 40, fill = "var(--ink)", anchor = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${anchor}" fill="${fill}">${t}</text>`;
const sfrac = (x, y, n, d, s = 34, fill = "var(--ink)") => tx(x, y - s * 0.22, n, s, fill) + `<line x1="${x - s * 0.55}" y1="${y}" x2="${x + s * 0.55}" y2="${y}" stroke="${fill}" stroke-width="3"/>` + tx(x, y + s * 0.92, d, s, fill);
// text that may be a fraction written "a/b"; y is the text baseline
const lab = (x, y, t, s, fill) => (/^[\d?]+\/\d+$/.test(t) ? sfrac(x, y - s * 0.32, t.split("/")[0], t.split("/")[1], s * 0.95, fill) : tx(x, y, t, s, fill));
const ln = (x1, y1, x2, y2, col = "var(--ink)", w = 4, extra = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" ${extra}/>`;
const big = (t) => `<div class="bignum">${t}</div>`;
const table = (head, rows) => `<div class="scroll"><table class="tbl"><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;

/* ---------- place value ---------- */
const counter = (x, y, v, r = 32) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${{ 100: "#3FA34D", 10: "#FFC93C", 1: "#E4572E" }[v]}" stroke="${INK}" stroke-width="2"/>` + tx(x, y + r * 0.3, v, r * 0.78, v === 10 ? INK : "#fff");
function pvChart(h, t, o) {
  let s = "";
  [["Hundreds", h, 100, "#CFE8C6"], ["Tens", t, 10, "#FFE9A8"], ["Ones", o, 1, "#F8B8A8"]].forEach(([nm, n, v, c], i) => {
    const x = i * 300;
    s += `<rect x="${x + 2}" y="2" width="296" height="64" fill="${c}" stroke="var(--ink)" stroke-width="3"/><rect x="${x + 2}" y="66" width="296" height="296" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + tx(x + 150, 47, nm, 34, INK);
    for (let k = 0; k < n; k++) s += counter(x + 62 + (k % 3) * 88, 116 + Math.floor(k / 3) * 90, v, 34);
  });
  return svg(900, 364, s, "A place value chart with counters in the hundreds, tens and ones columns", 620);
}
function counterSet(list, per = 8) {
  let s = "";
  list.forEach((v, i) => (s += counter(50 + (i % per) * 100, 50 + Math.floor(i / per) * 100, v, 40)));
  return svg(per * 100, Math.ceil(list.length / per) * 100, s, "Place value counters", per * 64);
}
const countersFor = (n) => [...Array(Math.floor(n / 100)).fill(100), ...Array(Math.floor(n / 10) % 10).fill(10), ...Array(n % 10).fill(1)];

/* ---------- number lines, bars, part-whole, columns ---------- */
function numLine({ min, max, step, labels, arrow }) {
  const X = (v) => 60 + (880 * (v - min)) / (max - min), n = Math.round((max - min) / step);
  let s = ln(60, 150, 940, 150);
  for (let i = 0; i <= n; i++) s += ln(X(min + i * step), 130, X(min + i * step), 170);
  labels.forEach(([v, t]) => (s += lab(X(v), 218, String(t), 38, "var(--ink)")));
  if (arrow !== undefined) s += `<rect x="${X(arrow) - 48}" y="6" width="96" height="62" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + ln(X(arrow), 70, X(arrow), 118, C.coral, 6) + `<polygon points="${X(arrow) - 13},112 ${X(arrow) + 13},112 ${X(arrow)},136" fill="${C.coral}"/>`;
  return svg(1000, 250, s, "A number line with an arrow pointing to one of the marks", 760);
}
// rows of cells {w:width share, t:text, c:colour, gap:true to leave a space}
function barModel(rows, maxw = 760) {
  let s = "";
  const full = Math.max(...rows.map((r) => r.reduce((a, c) => a + c.w, 0)));
  rows.forEach((row, r) => {
    let x = 10;
    row.forEach((c) => {
      const w = (980 * c.w) / full;
      if (!c.gap) { s += `<rect x="${x}" y="${10 + r * 100}" width="${w}" height="100" fill="${c.c || "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`; if (c.t !== undefined) s += lab(x + w / 2, 10 + r * 100 + 65, String(c.t), c.s || 42, c.c ? INK : c.col || "var(--ink)"); }
      x += w;
    });
  });
  return svg(1000, rows.length * 100 + 20, s, "A bar model", maxw);
}
function partWhole(w, l, r, unk) {
  const circ = (x, y, t, u, fillc) => `<circle cx="${x}" cy="${y}" r="86" fill="${fillc}" stroke="var(--ink)" stroke-width="5"${u ? ' stroke-dasharray="14 10"' : ""}/>` + lab(x, y + 14, String(t), 38, fillc === C.sun ? INK : "var(--ink)");
  return svg(700, 410, ln(350, 95, 150, 315, "var(--ink)", 5) + ln(350, 95, 550, 315, "var(--ink)", 5) + circ(350, 95, w, unk === "w", unk === "w" ? "var(--surface)" : C.sun) + circ(150, 315, l, unk === "l", "var(--surface)") + circ(550, 315, r, unk === "r", "var(--surface)"), "A part-whole model with one missing number", 470);
}
function column(a, b, op, res, resCol) {
  const cell = 84, cols = 4;
  let s = "";
  const row = (str, y, col) => { str = String(str); for (let i = 0; i < str.length; i++) s += tx((cols - str.length + i) * cell + cell / 2, y, str[i], 56, col || "var(--ink)"); };
  ["H", "T", "O"].forEach((h, i) => (s += tx((i + 1) * cell + cell / 2, 50, h, 36, "var(--muted)")));
  row(a, 140); row(b, 224); s += tx(cell / 2, 224, op, 56);
  s += ln(16, 248, cols * cell - 8, 248, "var(--ink)", 5) + ln(16, 342, cols * cell - 8, 342, "var(--ink)", 5);
  if (res !== undefined) row(res, 316, resCol);
  return svg(cols * cell, 356, s, "A calculation set out in hundreds, tens and ones columns", 290);
}

/* ---------- arrays and groups ---------- */
function dots(r, c, col = C.coral) {
  let s = "";
  for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += `<circle cx="${40 + j * 70}" cy="${40 + i * 70}" r="26" fill="${col}"/>`;
  return svg(c * 70 + 10, r * 70 + 10, s, "An array of counters in rows and columns", Math.min(560, c * 50));
}
function plates(n, per, col = C.leaf) {
  let s = "";
  const w = 220, cols = per <= 4 ? 2 : 3, rows = Math.ceil(per / cols);
  for (let i = 0; i < n; i++) {
    const cx = i * w + w / 2;
    s += `<ellipse cx="${cx}" cy="110" rx="102" ry="96" fill="var(--bg)" stroke="var(--ink)" stroke-width="4"/>`;
    for (let k = 0; k < per; k++) s += `<circle cx="${cx + ((k % cols) - (cols - 1) / 2) * 48}" cy="${110 + (Math.floor(k / cols) - (rows - 1) / 2) * 48}" r="19" fill="${col}"/>`;
  }
  return svg(n * w, 214, s, "Plates with the same number of counters on each", Math.min(760, n * 150));
}
function tensOnes(tens, ones, rows) { // a tens and ones chart with the same counters in each row
  let s = `<rect x="2" y="2" width="496" height="60" fill="#FFE9A8" stroke="var(--ink)" stroke-width="3"/><rect x="498" y="2" width="400" height="60" fill="#F8B8A8" stroke="var(--ink)" stroke-width="3"/>` + tx(250, 44, "Tens", 34, INK) + tx(698, 44, "Ones", 34, INK);
  for (let r = 0; r < rows; r++) {
    const y = 62 + r * 84;
    s += `<rect x="2" y="${y}" width="496" height="84" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><rect x="498" y="${y}" width="400" height="84" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>`;
    for (let k = 0; k < tens; k++) s += counter(48 + k * 66, y + 42, 10, 28);
    for (let k = 0; k < ones; k++) s += counter(544 + k * 66, y + 42, 1, 28);
  }
  return svg(900, 64 + rows * 84, s, "A tens and ones chart with equal rows of counters", 600);
}

/* ---------- fractions ---------- */
function fracBar(d, sh, col = C.coral, maxw = 640) {
  const w = 960 / d;
  let s = "";
  for (let i = 0; i < d; i++) s += `<rect x="${20 + i * w}" y="10" width="${w}" height="120" fill="${sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`;
  return svg(1000, 140, s, "A bar split into equal parts with some parts shaded", maxw);
}
function fracPie(d, sh, col = C.coral, maxw = 250) {
  let s = "";
  for (let i = 0; i < d; i++) {
    const a0 = (2 * Math.PI * i) / d - Math.PI / 2, a1 = (2 * Math.PI * (i + 1)) / d - Math.PI / 2;
    s += `<path d="M150 150 L${150 + 135 * Math.cos(a0)} ${150 + 135 * Math.sin(a0)} A135 135 0 0 1 ${150 + 135 * Math.cos(a1)} ${150 + 135 * Math.sin(a1)} Z" fill="${sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`;
  }
  return svg(300, 300, s, "A circle split into equal parts with some parts shaded", maxw);
}
const shaded = (d, n) => shuffle(range(0, d - 1)).slice(0, n).reduce((a, i) => ((a[i] = 1), a), Array(d).fill(0));
const firstN = (d, n) => range(0, d - 1).map((i) => (i < n ? 1 : 0));
function fracWall(dens) {
  let s = "";
  dens.forEach((d, r) => { for (let i = 0; i < d; i++) s += `<rect x="${10 + (i * 980) / d}" y="${10 + r * 80}" width="${980 / d}" height="80" fill="${[C.sand, "#CFE8C6", "#F8C8D8", C.sky][r % 4]}" stroke="var(--ink)" stroke-width="3"/>` + sfrac(10 + ((i + 0.5) * 980) / d, 10 + r * 80 + 38, 1, d, 26, INK); });
  return svg(1000, dens.length * 80 + 20, s, "A fraction wall", 760);
}

/* ---------- measures ---------- */
function jug(cap, level, step, labels, maxw = 230) {
  const top = 60, bot = 336, Y = (v) => bot - ((bot - top) * v) / cap;
  let s = `<rect x="63" y="${Y(level)}" width="174" height="${bot - Y(level) + 6}" fill="#6BB8E8"/><path d="M60 22 L60 330 Q60 345 75 345 L225 345 Q240 345 240 330 L240 22" fill="none" stroke="var(--ink)" stroke-width="6"/><path d="M240 80 Q300 80 300 135 L300 215 Q300 268 240 268" fill="none" stroke="var(--ink)" stroke-width="6"/>`;
  if (step) for (let v = step; v <= cap; v += step) s += ln(63, Y(v), v % (step * 5) === 0 || step * 5 > cap ? 108 : 90, Y(v), "var(--ink)", 3);
  (labels || []).forEach(([v, t]) => (s += tx(116, Y(v) + 9, t, 25, "var(--ink)", "start")));
  return svg(320, 360, s, "A measuring jug with some water in it", maxw);
}
function dial(total, major, minor, value, fmt) {
  const P = (v, r) => { const a = (2 * Math.PI * v) / total - Math.PI / 2; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; };
  let s = `<circle cx="200" cy="200" r="190" fill="var(--surface)" stroke="${C.violet}" stroke-width="12"/>`;
  for (let v = 0; v < total; v += minor) {
    const M = v % major === 0, [x1, y1] = P(v, 180), [x2, y2] = P(v, M ? 152 : 164);
    s += ln(x1, y1, x2, y2, "var(--ink)", M ? 4 : 2);
    if (M) { const [x, y] = P(v, 118); s += tx(x, y + 9, fmt(v), 25); }
  }
  const [x, y] = P(value, 146);
  s += ln(200, 200, x, y, C.coral, 7, 'stroke-linecap="round"') + `<circle cx="200" cy="200" r="12" fill="var(--ink)"/>`;
  return svg(400, 400, s, "Weighing scales with a pointer on the dial", 300);
}
function rulerPic(maxCm, body, extraH = 0, top = 70) { // a ruler from 0 to maxCm with something drawn above it
  const W = maxCm * 100 + 100, X = (k) => 50 + 100 * k;
  let t = `<rect x="2" y="${top + 2}" width="${W - 4}" height="156" rx="14" fill="#FFD75E" stroke="#C99700" stroke-width="3"/>`;
  for (let i = 0; i <= maxCm * 10; i++) { const x = 50 + 10 * i, len = i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 20; t += ln(x, top + 3, x, top + 3 + len, INK, i % 10 === 0 ? 3 : 1.5); }
  for (let k = 0; k <= maxCm; k++) t += tx(X(k), top + 120, k, 58, INK);
  return svg(W, top + 164 + extraH, body(X) + t, "Something lying above a centimetre ruler", maxCm < 12 ? 760 : 0);
}

/* ---------- money ---------- */
function coins(list, per = 6, maxw) {
  const st = (v) => (v >= 100 ? ["#E8C24A", "#A87A12"] : v >= 5 ? ["#D5DBDF", "#7F8C93"] : ["#C97B4A", "#8A4B25"]);
  let s = "", x = 0, y = 0;
  const W = per * 130;
  list.forEach((v) => {
    const w = v >= 500 ? 250 : 130;
    if (x + w > W) { x = 0; y += 130; }
    if (v >= 500) s += `<rect x="${x + 8}" y="${y + 18}" width="234" height="94" rx="8" fill="${v === 500 ? "#9AD4C8" : "#F2B872"}" stroke="${INK}" stroke-width="3"/>` + tx(x + 125, y + 82, "£" + v / 100, 46, INK);
    else { const r = v === 200 ? 58 : v === 100 || v === 50 ? 52 : v === 2 || v === 10 ? 46 : v === 20 ? 42 : 38, [f, b] = st(v); s += `<circle cx="${x + 65}" cy="${y + 65}" r="${r}" fill="${f}" stroke="${b}" stroke-width="5"/>` + tx(x + 65, y + 65 + r * 0.24, v >= 100 ? "£" + v / 100 : v + "p", r * 0.66, INK); }
    x += w;
  });
  return svg(W, y + 130, s, "Money: " + list.map((v) => (v >= 100 ? "£" + v / 100 : v + "p")).join(", "), maxw || per * 86);
}
// split an amount in pence into notes and coins, largest first
function coinsFor(p, kinds = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1]) { const out = []; kinds.forEach((k) => { while (p >= k) { out.push(k); p -= k; } }); return out; }

/* ---------- time ---------- */
const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
function clock(h, m, o = {}) {
  let s = `<circle cx="150" cy="150" r="142" fill="var(--surface)" stroke="${o.col || C.green}" stroke-width="10"/>`;
  for (let i = 0; i < 60; i++) { const a = (i * 6 * Math.PI) / 180, r1 = i % 5 ? 126 : 118; s += ln(150 + 134 * Math.sin(a), 150 - 134 * Math.cos(a), 150 + r1 * Math.sin(a), 150 - r1 * Math.cos(a), "var(--ink)", i % 5 ? 1.5 : 3.5); }
  for (let i = 0; i < 12; i++) { const a = (i * 30 * Math.PI) / 180; s += tx(150 + 96 * Math.sin(a), 150 - 96 * Math.cos(a) + (o.roman ? 7 : 9), o.roman ? ROMAN[i] : i || 12, o.roman ? 19 : 26); }
  const ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180, ma = (m * 6 * Math.PI) / 180;
  s += ln(150, 150, 150 + 62 * Math.sin(ha), 150 - 62 * Math.cos(ha), "var(--ink)", 9, 'stroke-linecap="round"') + ln(150, 150, 150 + 104 * Math.sin(ma), 150 - 104 * Math.cos(ma), C.coral, 5, 'stroke-linecap="round"') + `<circle cx="150" cy="150" r="8" fill="var(--ink)"/>`;
  return svg(300, 300, s, "An analogue clock", o.maxw || 230);
}
const hm = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
function timeWords(h, m) {
  const nx = (h % 12) + 1;
  if (m === 0) return `${h} o'clock`;
  if (m === 15) return `quarter past ${h}`;
  if (m === 30) return `half past ${h}`;
  if (m === 45) return `quarter to ${nx}`;
  return m < 30 ? `${m} minute${m === 1 ? "" : "s"} past ${h}` : `${60 - m} minute${m === 59 ? "" : "s"} to ${nx}`;
}
const DAYS = ["Mon", "Tue", "Wed", "Thur", "Fri", "Sat", "Sun"];
const DAYNAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
function calendar(start, days) {
  let s = "";
  DAYS.forEach((d, i) => (s += `<rect x="${i * 100 + 2}" y="2" width="100" height="60" fill="${C.violet}" stroke="var(--ink)" stroke-width="2"/>` + tx(i * 100 + 52, 43, d, 30, "#fff")));
  const rows = Math.ceil((start + days) / 7);
  for (let r = 0; r < rows; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c - start + 1; s += `<rect x="${c * 100 + 2}" y="${62 + r * 62}" width="100" height="62" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>` + (n >= 1 && n <= days ? tx(c * 100 + 52, 62 + r * 62 + 43, n, 30) : ""); }
  return svg(704, 64 + rows * 62, s, "A calendar page for one month", 560);
}

/* ---------- shapes ---------- */
const poly = (pts, fillc, sw = 4) => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fillc}" stroke="var(--ink)" stroke-width="${sw}" stroke-linejoin="round"/>`;
const regular = (n, cx, cy, r, rot = -90) => range(0, n - 1).map((i) => [+(cx + r * Math.cos(((rot + (360 * i) / n) * Math.PI) / 180)).toFixed(1), +(cy + r * Math.sin(((rot + (360 * i) / n) * Math.PI) / 180)).toFixed(1)]);
const shapeBox = (pts, fillc, label) => svg(200, 200, poly(pts, fillc), label || "A flat shape", 150);

/* ---------- statistics ---------- */
function pictogram(rows, sym, col) { // rows: [name, number of symbols (halves allowed)]
  const one = (x, y, half) => (sym === "star"
    ? `<polygon points="${regular(5, x, y, 26).map((p, i, a) => { const q = regular(5, x, y, 11, -54)[i]; return p.join(",") + " " + q.join(","); }).join(" ")}" fill="${col}" stroke="${INK}" stroke-width="2" ${half ? `clip-path="inset(0 50% 0 0)"` : ""}/>`
    : `<circle cx="${x}" cy="${y}" r="24" fill="${col}" stroke="${INK}" stroke-width="2" ${half ? `clip-path="inset(0 50% 0 0)"` : ""}/>`);
  let s = "";
  const W = 260 + 62 * Math.max(6, ...rows.map((r) => Math.ceil(r[1])));
  rows.forEach(([name, n], r) => {
    const y = r * 70;
    s += `<rect x="2" y="${y + 2}" width="240" height="70" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><rect x="242" y="${y + 2}" width="${W - 244}" height="70" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + tx(122, y + 49, name, 30);
    for (let k = 0; k < Math.floor(n); k++) s += one(284 + k * 62, y + 37, false);
    if (n % 1) s += one(284 + Math.floor(n) * 62, y + 37, true);
  });
  return svg(W, rows.length * 70 + 4, s, "A pictogram", 620);
}
const keyLine = (sym, col, text) => `<p class="help" style="text-align:center;font-size:1.1rem;color:var(--ink)"><b>Key</b> <svg viewBox="0 0 60 60" style="display:inline-block;width:34px;vertical-align:middle" aria-hidden="true">${sym === "star" ? `<polygon points="${regular(5, 30, 32, 26).map((p, i) => p.join(",") + " " + regular(5, 30, 32, 11, -54)[i].join(",")).join(" ")}" fill="${col}" stroke="${INK}" stroke-width="2"/>` : `<circle cx="30" cy="30" r="24" fill="${col}" stroke="${INK}" stroke-width="2"/>`}</svg> = ${text}</p>`;
function barChart(labels, values, step, top, yl, xl, cols) {
  const H = 400, x0 = 110, y0 = 30, W = Math.max(520, labels.length * 130), Y = (v) => y0 + H - (H * v) / top;
  let s = "";
  for (let v = 0; v <= top; v += step) s += ln(x0, Y(v), x0 + W, Y(v), "var(--line)", 2) + tx(x0 - 14, Y(v) + 10, v, 28, "var(--ink)", "end");
  labels.forEach((l, i) => {
    const bw = W / labels.length, x = x0 + i * bw + bw * 0.22;
    if (values[i] !== null) s += `<rect x="${x}" y="${Y(values[i])}" width="${bw * 0.56}" height="${Y(0) - Y(values[i])}" fill="${(cols || [C.sun, C.sky, C.leaf, C.coral, C.violet, C.pink])[i % 6]}" stroke="var(--ink)" stroke-width="3"/>`;
    s += tx(x0 + i * bw + bw / 2, y0 + H + 40, l, 28);
  });
  s += ln(x0, y0 - 10, x0, y0 + H, "var(--ink)", 4) + ln(x0, y0 + H, x0 + W + 10, y0 + H, "var(--ink)", 4) + tx(x0 + W / 2, y0 + H + 84, xl, 28, "var(--muted)") + `<text x="34" y="${y0 + H / 2}" font-size="28" text-anchor="middle" fill="var(--muted)" transform="rotate(-90 34 ${y0 + H / 2})">${yl}</text>`;
  return svg(x0 + W + 30, y0 + H + 100, s, "A bar chart", 640);
}


/* Place value; Addition and subtraction */
const W_ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const W_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function words(n) {
  const h = Math.floor(n / 100), r = n % 100;
  let s = h ? `${W_ONES[h]} hundred` : "";
  if (r) s += (h ? " and " : "") + (r < 20 ? W_ONES[r] : W_TENS[Math.floor(r / 10)] + (r % 10 ? "-" + W_ONES[r % 10] : ""));
  return s;
}
const THINGS = ["stickers", "marbles", "cards", "beads", "stamps"];

addTest({
  id: "place-value", o: 1, name: "Place value",
  blurb: "Hundreds, tens and ones: reading, writing, ordering and counting with numbers to 1,000.",
  skills: [
    { n: "Read a place value chart", d: "Hundreds, tens and ones", h: "Count the counters in each column.", g() {
      const h = R(1, 9), t = R(0, 9), o = R(0, 9), n = h * 100 + t * 10 + o;
      return { p: ["What number has been made?"], pic: pvChart(h, t, o), a: fill([B(n)]), steps: [`${h} hundred${h > 1 ? "s" : ""} = ${h * 100}.`, `${t} ten${t === 1 ? "" : "s"} = ${t * 10}.`, `${o} one${o === 1 ? "" : "s"} = ${o}.`, `${h * 100} + ${t * 10} + ${o} = ${n}.`] };
    } },
    { n: "Odd or even", d: "Look at the ones digit", h: "Look only at the ones digit.", g() {
      const n = R(101, 999), o = n % 10, odd = o % 2 === 1;
      return { p: ["Is this number odd or even?"], pic: big(n), a: choice(["odd", "even"], odd ? 0 : 1, 2), steps: [`Look at the ones digit. It is ${o}.`, odd ? "Odd numbers end in 1, 3, 5, 7 or 9." : "Even numbers end in 0, 2, 4, 6 or 8.", `So ${n} is ${odd ? "odd" : "even"}.`] };
    } },
    { n: "Digits and columns", d: "Which column is the digit in?", h: "The columns go hundreds, tens, ones from left to right.", g() {
      const [a, b, c] = sample(range(1, 9), 3), col = R(0, 2), nums = [a * 100 + b * 10 + c, b * 100 + a * 10 + c, b * 100 + c * 10 + a], name = ["hundreds", "tens", "ones"][col];
      return { p: [`Which number has the digit ${a} in the ${name} column?`], a: mc(String(nums[col]), nums.filter((_, i) => i !== col).map(String), 3), steps: ["The columns go hundreds, tens, ones.", `In ${nums[col]}, the ${name} digit is ${a}.`] };
    } },
    { n: "Counters", d: "What number do they make?", h: "Count the 100s, then the 10s, then the 1s. If there are none of one kind, write a zero.", g() {
      const h = R(1, 5), t = pick([0, R(1, 6), R(1, 6)]), o = pick([0, R(1, 5), R(1, 5)]), n = h * 100 + t * 10 + o;
      return { p: ["What number do the counters make?"], pic: counterSet(shuffle(countersFor(n))), a: fill([B(n)]), steps: [`There are ${h} hundreds counters: ${h * 100}.`, `There are ${t} tens counters: ${t * 10}.`, `There are ${o} ones counters: ${o}.`, `The number is ${n}.`] };
    } },
    { n: "Words and numerals", d: "Match them up", h: "Listen for the hundreds, then the tens, then the ones. No tens means a zero in the middle.", g() {
      const a = R(1, 9), b = pick(range(1, 9).filter((x) => x !== a)), nums = shuffle([a * 100 + a, a * 100 + a * 10, a * 100 + b * 10 + a]), ord = shuffle([0, 1, 2]);
      return { p: ["Match the words to the numerals."], a: match(nums.map(words), ord.map((i) => String(nums[i])), nums.map((_, i) => ord.indexOf(i))), steps: nums.map((n) => `${words(n)} is ${n}.`) };
    } },
    { n: "Number tracks", d: "Count in 10s and 100s", h: "How much do the numbers change each time?", g() {
      const s = pick([10, 10, 100]), up = Math.random() < 0.5, start = s === 10 ? (up ? R(105, 940) : R(150, 990)) : up ? R(101, 499) : R(501, 999), d = up ? s : -s, v = range(0, 4).map((i) => start + i * d);
      return { p: ["Complete the number track."], a: fill([`${v[0]}, &nbsp;${v[1]}, &nbsp;${v[2]},`, B(v[3]), ",", B(v[4])]), steps: [`The numbers go ${up ? "up" : "down"} in ${s}s.`, `${v[2]} ${up ? "+" : "−"} ${s} = ${v[3]}.`, `${v[3]} ${up ? "+" : "−"} ${s} = ${v[4]}.`], ans: `${v[3]} and ${v[4]}` };
    } },
    { n: "Digit cards", d: "Make numbers in a range", h: "Write all six numbers you can make first. Then check each one.", g() {
      for (;;) {
        const d = sample(range(1, 9), 3), perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => d[p[0]] * 100 + d[p[1]] * 10 + d[p[2]]).sort((x, y) => x - y), lo = 50 * R(3, 15), hi = lo + pick([200, 300]), ins = perms.filter((p) => p > lo && p < hi);
        if (ins.length < 1 || ins.length > 3) continue;
        const opts = shuffle(perms);
        return { p: [`Kim has the digit cards ${d.join(", ")}. She uses all three to make a number.`, `Which numbers are between ${lo} and ${hi}?`], a: picks(opts.map(String), ins.map((x) => opts.indexOf(x)), 3), steps: [`The six numbers are ${perms.join(", ")}.`, `The ones between ${lo} and ${hi}: ${ins.join(", ")}.`] };
      }
    } },
    { n: "10 or 100 more or less", d: "Find the new number", h: "Which digit changes: the tens or the hundreds?", g() {
      const amt = pick([10, 10, 100]), more = Math.random() < 0.5;
      let n = amt === 100 ? R(more ? 101 : 201, more ? 899 : 999) : R(105, 985);
      if (amt === 10 && Math.random() < 0.5) n = Math.floor(n / 100) * 100 + (more ? 90 : 0) + (n % 10);
      const ans = more ? n + amt : n - amt;
      return { p: [`What is ${amt} ${more ? "more" : "less"} than ${n}?`], a: fill([B(ans, 4)]), steps: [`${amt} ${more ? "more means add" : "less means subtract"} ${amt}.`, `${n} ${more ? "+" : "−"} ${amt} = ${ans}.`] };
    } },
    { n: "Number lines", d: "Where is the arrow pointing?", h: "Work out what each jump is worth first.", g() {
      const big100 = Math.random() < 0.35, min = big100 ? 0 : 100 * R(0, 8), max = big100 ? 1000 : min + 100, step = big100 ? 100 : 10, ans = min + step * R(1, 9);
      return { p: ["What number is the arrow pointing to?"], pic: numLine({ min, max, step, labels: [[min, min], [max, max]], arrow: ans }), a: fill([B(ans, 4)]), steps: [`There are 10 jumps from ${min} to ${max}, so each jump is ${step}.`, `Count on from ${min} in ${step}s.`, `The arrow is at ${ans}.`] };
    } },
    { n: "Tens and hundreds", d: "How many tens are in a number?", h: "Remember: 100 is the same as 10 tens.", g() {
      const h = R(1, 9), v = R(0, 2);
      if (v === 0) return { p: [`How many hundreds are there in ${h * 100}?`], a: fill([B(h)]), steps: [`${h * 100} is ${h} lots of 100.`, `There are ${h} hundreds.`] };
      if (v === 1) return { p: [`How many tens are there in ${h * 100}?`], a: fill([B(h * 10)]), steps: ["100 is 10 tens.", `${h * 100} is ${h} hundreds, so ${h} × 10 = ${h * 10} tens.`] };
      const hh = R(1, 3), t = R(1, 9);
      return { p: [`How many tens are there in ${hh * 100 + t * 10}?`], a: fill([B(hh * 10 + t)]), steps: [`${hh * 100} is ${hh * 10} tens.`, `${t * 10} is ${t} tens.`, `${hh * 10} + ${t} = ${hh * 10 + t} tens.`] };
    } },
  ],
});

addTest({
  id: "addition-subtraction", o: 2, name: "Addition and subtraction",
  blurb: "Adding and subtracting numbers up to three digits, in your head and in columns.",
  skills: [
    { n: "Part-whole with hundreds", d: "Find the missing part or whole", h: "The two parts add up to the whole.", g() {
      const W = 100 * R(3, 9), a = 100 * R(1, W / 100 - 1), b = W - a, u = pick(["w", "l", "r"]);
      return { p: ["Complete the part-whole model."], pic: partWhole(u === "w" ? "?" : W, u === "l" ? "?" : a, u === "r" ? "?" : b, u), a: fill([B(u === "w" ? W : u === "l" ? a : b)]), steps: u === "w" ? ["The parts add up to the whole.", `${a} + ${b} = ${W}.`] : ["Whole − part = the other part.", `${W} − ${u === "l" ? b : a} = ${u === "l" ? a : b}.`] };
    } },
    { n: "Add or subtract ones", d: "Short word problems", h: "Only the ones change, unless you cross a ten.", g() {
      const name = pick(NAMES), th = pick(THINGS), add = Math.random() < 0.6, k = R(3, 8), n = 100 * R(1, 8) + 10 * R(1, 8) + R(1, 9), ans = add ? n + k : n - k;
      return { p: [`${name} has ${n} ${th}.`, add ? `${name} gets ${k} more.` : `${name} gives away ${k}.`, `How many ${th} does ${name} have now?`], a: fill([B(ans)]), steps: [add ? `Getting more means add: ${n} + ${k}.` : `Giving away means subtract: ${n} − ${k}.`, `${n} ${add ? "+" : "−"} ${k} = ${ans}.`] };
    } },
    { n: "Number sentences", d: "Find the missing number", h: "The two numbers on the right must add up to the number on the left.", g() {
      const N = R(210, 990), k = pick([R(2, 9), 10 * R(1, 9)]), ans = N - k;
      return { p: ["Complete the number sentence."], a: fill([`${N} = ${k} +`, B(ans)]), steps: [`${k} and the missing number add up to ${N}.`, `${N} − ${k} = ${ans}.`], ans: String(ans) };
    } },
    { n: "Calculations", d: "Add and subtract in your head", h: "Split the numbers into tens and ones.", g() {
      const v = R(0, 2);
      if (v === 1) {
        const a = R(41, 98), b = R(12, a - 11), bt = b - (b % 10);
        return { p: ["Work out the calculation."], a: fill([`${a} − ${b} =`, B(a - b)]), steps: [`Subtract the tens first: ${a} − ${bt} = ${a - bt}.`, b % 10 ? `Then subtract the ones: ${a - bt} − ${b % 10} = ${a - b}.` : `There are no ones to subtract, so the answer is ${a - b}.`], ans: String(a - b) };
      }
      const a = v === 0 ? R(12, 59) : R(110, 190), b = v === 0 ? R(12, 39) : R(41, 95), at = a - (a % 10), bt = b - (b % 10);
      return { p: ["Work out the calculation."], a: fill([`${a} + ${b} =`, B(a + b)]), steps: [`Add the ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}.`, `Add the ${v === 0 ? "tens" : "hundreds and tens"}: ${at} + ${bt} = ${at + bt}.`, `${at + bt} + ${(a % 10) + (b % 10)} = ${a + b}.`], ans: String(a + b) };
    } },
    { n: "Subtract tens and hundreds", d: "Use the counters", h: "Which counters would you take away?", g() {
      const h = R(2, 5), t = R(3, 7), o = R(0, 4), n = h * 100 + t * 10 + o, hund = Math.random() < 0.4, k = hund ? R(1, h - 1) : R(1, t), amt = k * (hund ? 100 : 10), name = pick(NAMES);
      return { p: [`${name} makes this number.`, `${name} subtracts ${amt}.`, "What is the new number?"], pic: counterSet(countersFor(n), 9), a: fill([B(n - amt)]), steps: [`The counters show ${n}.`, `Subtracting ${amt} takes away ${k} of the ${hund ? "100" : "10"} counters.`, `${n} − ${amt} = ${n - amt}.`] };
    } },
    { n: "Column addition", d: "Add two 3-digit numbers", h: "Start with the ones. If you get 10 or more, exchange.", g() {
      for (;;) {
        const a = R(120, 780), b = R(115, 899 - a < 115 ? 115 : 899 - a), s = a + b, os = (a % 10) + (b % 10), c1 = os >= 10 ? 1 : 0, ts = (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) + c1, c2 = ts >= 10 ? 1 : 0;
        if (s > 999 || c1 + c2 === 0) continue;
        return { p: [`Work out ${a} + ${b}`], pic: column(a, b, "+"), pic2: column(a, b, "+", s, "var(--good)"), a: fill([B(s)]), steps: [`Ones: ${a % 10} + ${b % 10} = ${os}.${c1 ? ` Write ${os % 10} and exchange 10 ones for 1 ten.` : ""}`, `Tens: ${Math.floor(a / 10) % 10} + ${Math.floor(b / 10) % 10}${c1 ? " + 1" : ""} = ${ts}.${c2 ? ` Write ${ts % 10} and exchange 10 tens for 1 hundred.` : ""}`, `Hundreds: ${Math.floor(a / 100)} + ${Math.floor(b / 100)}${c2 ? " + 1" : ""} = ${Math.floor(a / 100) + Math.floor(b / 100) + c2}.`, `${a} + ${b} = ${s}.`] };
      }
    } },
    { n: "Bar models", d: "Find the whole or a part", h: "Is the missing number the whole bar or one of the parts?", g() {
      const whole = Math.random() < 0.5;
      let a, b, W;
      if (whole) { a = R(120, 480); b = R(115, 480); W = a + b; } else { W = R(320, 990); b = pick([100 * R(1, Math.floor(W / 100) - 1), 10 * R(3, 20)]); a = W - b; }
      const wd = (x) => Math.max(x, W * 0.28);
      return { p: ["Complete the bar model."], pic: barModel([[{ w: wd(a) + wd(b), t: whole ? "?" : W, c: whole ? null : C.sky }], [{ w: wd(a), t: a, c: C.sand }, { w: wd(b), t: whole ? b : "?", c: whole ? "#CFE8C6" : null }]]), a: fill([B(whole ? W : b)]), steps: whole ? ["The top bar is the whole. Add the two parts.", `${a} + ${b} = ${W}.`] : ["The bottom parts add up to the top bar.", `${W} − ${a} = ${b}.`] };
    } },
    { n: "Missing digits", d: "Complete a column addition", h: "Start with the ones column and work to the left.", g() {
      for (;;) {
        const x = R(120, 880), y = R(15, 99), z = x + y, xo = x % 10, yo = y % 10, xt = Math.floor(x / 10) % 10, yt = Math.floor(y / 10), c1 = xo + yo >= 10 ? 1 : 0, c2 = xt + yt + c1 >= 10 ? 1 : 0;
        if (z > 999) continue;
        const zs = String(z);
        return { p: ["Find the two missing digits."], pic: column(x, "?" + yo, "+", "?" + zs.slice(1), "var(--ink)"), pic2: column(x, y, "+", z, "var(--good)"), a: fill(["Middle row:", B(yt, 1)], ["Answer row:", B(+zs[0], 1)]), steps: [`Ones: ${xo} + ${yo} = ${xo + yo}${c1 ? ", so 1 ten is carried" : ""}.`, `Tens: ${xt} + ? ${c1 ? "+ 1 " : ""}ends in ${zs[1]}, so the missing digit is ${yt}.`, `Hundreds: ${Math.floor(x / 100)}${c2 ? " + 1" : ""} = ${zs[0]}.`, `The calculation is ${x} + ${y} = ${z}.`], ans: `${yt} and ${zs[0]}` };
      }
    } },
    { n: "Spot the mistake", d: "What went wrong?", h: "Check the ones column. Can you take the bottom digit from the top digit?", g() {
      for (;;) {
        const a = R(231, 987), b = R(13, 89), ao = a % 10, bo = b % 10, at = Math.floor(a / 10) % 10, bt = Math.floor(b / 10);
        if (ao >= bo || at <= bt) continue;
        const type = R(0, 1), wrong = type === 0 ? Math.floor(a / 100) * 100 + (at - bt) * 10 + (bo - ao) : a - b + 10;
        const opts = ["They took the smaller ones digit from the bigger one instead of exchanging.", "They exchanged a ten, but forgot to take it away from the tens.", "They added instead of subtracting."], ord = shuffle([0, 1, 2]);
        return { p: ["This subtraction has a mistake.", "What went wrong?"], pic: column(a, b, "−", wrong, "var(--accent)"), pic2: column(a, b, "−", a - b, "var(--good)"), a: choice(ord.map((i) => `<span style="font-size:1.05rem;font-family:var(--body);font-weight:500">${opts[i]}</span>`), ord.indexOf(type), 1), ans: false, steps: [`In the ones, ${ao} is less than ${bo}, so exchange 1 ten for 10 ones.`, `Ones: ${ao + 10} − ${bo} = ${ao + 10 - bo}.`, `Tens: there are now ${at - 1} tens. ${at - 1} − ${bt} = ${at - 1 - bt}.`, `The correct answer is ${a - b}, not ${wrong}.`] };
      }
    } },
    { n: "Quick mental methods", d: "Near numbers and nearly 100", h: "Look for a quick way. Are the numbers close together? Is one nearly 100?", g() {
      if (Math.random() < 0.5) {
        const hd = 100 * R(1, 8), a = hd + R(1, 5), b = hd - R(2, 6);
        return { p: ["Work this out in your head."], a: fill([`${a} − ${b} =`, B(a - b)]), steps: [`${a} and ${b} are close together, so count on from ${b}.`, `${b} + ${hd - b} = ${hd}, then ${hd} + ${a - hd} = ${a}.`, `${hd - b} + ${a - hd} = ${a - b}.`], ans: String(a - b) };
      }
      const n = R(115, 880), add = Math.random() < 0.6, ans = add ? n + 99 : n - 99;
      return { p: ["Work this out in your head."], a: fill([`${n} ${add ? "+" : "−"} 99 =`, B(ans)]), steps: ["99 is 1 less than 100.", `${add ? "Add" : "Subtract"} 100: ${n} ${add ? "+" : "−"} 100 = ${add ? n + 100 : n - 100}.`, add ? `That is 1 too many, so subtract 1: ${ans}.` : `That takes away 1 too many, so add 1 back: ${ans}.`], ans: String(ans) };
    } },
  ],
});


/* Multiplication and division A and B */
const TABLES = [2, 3, 4, 5, 8, 10];
const GROUPS = [["bags", "apples"], ["boxes", "pencils"], ["plates", "cakes"], ["children", "grapes"], ["jars", "sweets"]];

addTest({
  id: "multiplication-division-a", o: 3, name: "Multiplication and division A",
  blurb: "Multiples, equal groups, times tables facts and sharing into equal parts.",
  skills: [
    { n: "Multiples of 5 and 10", d: "Spot the multiple", h: "Look at the last digit.", g() {
      const m = pick([5, 10]), good = m === 5 ? 5 * R(1, 19) : 10 * R(1, 12);
      const wrong = [];
      while (wrong.length < 3) { const x = m === 10 && wrong.length === 0 ? 10 * R(1, 9) + 5 : R(11, 99); if (x % m && !wrong.includes(x)) wrong.push(x); }
      return { p: [`Which number is a multiple of ${m}?`], a: mc(String(good), wrong.map(String), 4), steps: [m === 5 ? "Multiples of 5 end in 5 or 0." : "Multiples of 10 end in 0.", `${good} ends in ${good % 10}, so it is a multiple of ${m}.`] };
    } },
    { n: "Equal groups", d: "Groups and totals", h: "Count the plates first. Then count how many are on one plate.", g() {
      const n = R(2, 5), per = R(2, 6);
      return { p: ["Complete the sentences to match the picture."], pic: plates(n, per), a: fill(["There are", B(n, 1), "equal groups of", B(per, 1)], ["There are", B(n * per, 2), "in total"]), steps: [`There are ${n} plates, so ${n} groups.`, `Each plate has ${per}.`, `${n} × ${per} = ${n * per} in total.`], ans: `${n} groups of ${per}, ${n * per} in total` };
    } },
    { n: "Multiplication problems", d: "How many altogether?", h: "Each means equal groups, so multiply.", g() {
      const [gs, th] = pick(GROUPS), b = pick(TABLES), a = R(2, 9);
      return { p: [`${a} ${gs} have ${b} ${th} each.`, `How many ${th} are there altogether?`], a: fill([B(a * b)]), steps: [`${a} groups of ${b} is ${a} × ${b}.`, `${a} × ${b} = ${a * b}.`] };
    } },
    { n: "Bar model", d: "Split into equal parts", h: "Count the equal parts, then divide.", g() {
      const k = pick([3, 4, 5, 8]), v = R(2, 10), tot = k * v;
      return { p: ["What number goes in each part of the bar model?"], pic: barModel([[{ w: k, t: tot, c: "#D9C7EE" }], range(1, k).map(() => ({ w: 1, t: "?" }))]), a: fill([B(v)]), steps: [`The bar is split into ${k} equal parts.`, `${tot} ÷ ${k} = ${v}.`, `Each part is ${v}.`] };
    } },
    { n: "Division problems", d: "Share into equal groups", h: "Sharing equally means divide.", g() {
      const k = pick(TABLES), q = R(2, 10), n = k * q;
      return { p: [`${n} children are put into ${k} equal teams.`, "How many children are there in each team?"], a: fill([B(q)]), steps: [`Sharing ${n} into ${k} equal teams is ${n} ÷ ${k}.`, `${k} × ${q} = ${n}, so ${n} ÷ ${k} = ${q}.`] };
    } },
    { n: "Equal statements", d: "Which ones match?", h: "Work out each one. Does it give the same answer?", g() {
      const a = pick([4, 6, 8]), b = pick([2, 3, 5].filter((x) => x !== a)), v = a * b;
      const yes = shuffle([[`${b} × ${a}`, v], [`${a - 1} × ${b} + ${b}`, v], [`${a} × ${b - 1} + ${a}`, v]]).slice(0, 2), no = shuffle([[`${a - 1} × ${b} + ${a}`, (a - 1) * b + a], [`${a} × ${b} + ${b}`, v + b], [`${a} + ${b}`, a + b]]).slice(0, 2), opts = shuffle([...yes, ...no]);
      return { p: [`Which of these are equal to ${a} × ${b}?`], a: picks(opts.map((o) => o[0]), opts.map((o, i) => (o[1] === v ? i : -1)).filter((i) => i >= 0), 2), steps: [`${a} × ${b} = ${v}.`, ...opts.map((o) => `${o[0]} = ${o[1]}${o[1] === v ? ", so it is equal." : ", so it is not equal."}`)] };
    } },
    { n: "Times as much", d: "Two-step problems", h: "Find the cost of the second thing first. Then add.", g() {
      const [x, y] = pick([["hat", "jumper"], ["pen", "book"], ["ball", "game"], ["cap", "coat"]]), k = pick([2, 3, 4, 5]), c = R(3, 9);
      return { p: [`A ${x} costs £${c}`, `A ${y} costs ${k} times as much as the ${x}.`, `How much do the ${x} and the ${y} cost altogether?`], pic: barModel([[{ w: 1, t: "£" + c, c: C.sand }, { w: k - 1, gap: true }], range(1, k).map(() => ({ w: 1, t: "£" + c, c: C.sky }))]), a: fill(["£", B(c + k * c)]), steps: [`The ${y} costs ${k} × £${c} = £${k * c}.`, `Altogether: £${c} + £${k * c} = £${c + k * c}.`] };
    } },
    { n: "Division facts", d: "Use your times tables", h: "Think: what times the number makes the total?", g() {
      const [N, ds] = pick([[20, [2, 4, 5, 10]], [24, [2, 3, 4, 8]], [30, [2, 3, 5, 10]], [40, [4, 5, 8, 10]], [16, [2, 4, 8]], [12, [2, 3, 4]], [32, [4, 8]], [60, [5, 10]]]), [a, b] = sample(ds, 2);
      return { p: ["Complete the divisions."], a: fill([`${N} ÷ ${a} =`, B(N / a, 2)], [B(N / b, 2), `= ${N} ÷ ${b}`]), steps: [`${a} × ${N / a} = ${N}, so ${N} ÷ ${a} = ${N / a}.`, `${b} × ${N / b} = ${N}, so ${N} ÷ ${b} = ${N / b}.`], ans: `${N / a} and ${N / b}` };
    } },
    { n: "Missing numbers", d: "Balance both sides", h: "Work out the side with no missing number first.", g() {
      for (;;) {
        const k = pick([2, 3, 4, 5]), x = R(2, 5), d = pick([2, 3, 4, 5, 8, 10]), v = x * k, N = v * d;
        if (N > 100) continue;
        return { p: ["Fill in the missing number."], a: fill([B(x, 2), `× ${k} = ${N} ÷ ${d}`]), steps: [`Work out the right-hand side: ${N} ÷ ${d} = ${v}.`, `So ? × ${k} = ${v}.`, `${v} ÷ ${k} = ${x}.`], ans: String(x) };
      }
    } },
    { n: "Missing digits", d: "Which numbers divide exactly?", h: "Count in steps of the number you are dividing by.", g() {
      const d = pick([3, 4]), t = R(1, 5), name = pick(NAMES), ok = range(0, 9).filter((u) => (10 * t + u) % d === 0);
      return { p: [`${name} divides a 2-digit number by ${d}. The answer is a whole number.`, `The number is ${t}▢. Which digits could be missing?`], a: picks(range(0, 9).map(String), ok, 5), steps: [`Count in ${d}s to find the multiples of ${d} from ${10 * t} to ${10 * t + 9}.`, `They are ${ok.map((u) => 10 * t + u).join(" and ")}.`, `So the missing digit could be ${ok.join(" or ")}.`] };
    } },
  ],
});

addTest({
  id: "multiplication-division-b", o: 4, name: "Multiplication and division B",
  blurb: "Multiplying by 10, related facts, and multiplying and dividing 2-digit numbers.",
  skills: [
    { n: "Multiples of 10", d: "Find all of them", h: "Multiples of 10 always end in 0.", g() {
      const a = R(2, 9), nums = shuffle([a * 10, a * 11, 100 + a, 100 + a * 10, a * 100]);
      return { p: ["Which numbers are multiples of 10?"], a: picks(nums.map(String), nums.map((n, i) => (n % 10 === 0 ? i : -1)).filter((i) => i >= 0), 5), steps: ["Multiples of 10 end in 0.", `${nums.filter((n) => n % 10 === 0).sort((x, y) => x - y).join(", ")} end in 0.`, `${nums.filter((n) => n % 10).join(" and ")} do not.`] };
    } },
    { n: "Multiply by 10", d: "Ten times bigger", h: "When you multiply by 10, every digit moves one place to the left.", g() {
      const n = R(11, 99);
      return Math.random() < 0.6
        ? { p: ["Work out the missing number."], a: fill([`${n} × 10 =`, B(n * 10)]), steps: ["Multiplying by 10 makes a number 10 times bigger.", "Each digit moves one place to the left, with a zero in the ones.", `${n} × 10 = ${n * 10}.`], ans: String(n * 10) }
        : { p: ["Work out the missing number."], a: fill([B(n, 2), `× 10 = ${n * 10}`]), steps: [`Something times 10 makes ${n * 10}.`, `${n * 10} is ${n} tens.`, `${n} × 10 = ${n * 10}.`], ans: String(n) };
    } },
    { n: "Arrays", d: "Multiplication and division facts", h: "Count the rows, then count how many are in one row.", g() {
      const r = R(2, 5), c = pick(range(3, 8).filter((x) => x !== r)), N = r * c;
      return { p: ["Complete the calculations to match the array."], pic: dots(r, c), a: fill([`${r} × ${c} =`, B(N, 2)], [B(N, 2), `÷ ${c} =`, B(r, 1)]), steps: [`There are ${r} rows of ${c}.`, `${r} × ${c} = ${N}.`, `So ${N} ÷ ${c} = ${r}.`], ans: `${N}, then ${N} ÷ ${c} = ${r}` };
    } },
    { n: "Related facts", d: "Use one fact to find another", h: "The second one is 10 times bigger than the first.", g() {
      const a = R(2, 9), b = pick([2, 3, 4, 5, 8]);
      return { p: ["Complete the multiplications."], a: fill([`${a} × ${b} =`, B(a * b, 2)], [`${a} × ${b * 10} =`, B(a * b * 10)]), steps: [`${a} × ${b} = ${a * b}.`, `${b * 10} is 10 times bigger than ${b}, so the answer is 10 times bigger.`, `${a} × ${b * 10} = ${a * b * 10}.`], ans: `${a * b} and ${a * b * 10}` };
    } },
    { n: "Multiply a 2-digit number", d: "No exchange", h: "Multiply the ones, then multiply the tens.", g() {
      const k = pick([2, 3, 4]), t = R(1, Math.floor(9 / k)), o = R(1, Math.floor(9 / k)), n = t * 10 + o;
      return { p: [`Work out ${k} × ${n}`], pic: tensOnes(t, o, k), a: fill([B(k * n)]), steps: [`${k} × ${o} ones = ${k * o} ones.`, `${k} × ${t} tens = ${k * t} tens, which is ${k * t * 10}.`, `${k * t * 10} + ${k * o} = ${k * n}.`] };
    } },
    { n: "Divide a 2-digit number", d: "Share tens and ones", h: "Share the tens equally, then share the ones.", g() {
      const d = pick([2, 3, 4]), qt = R(1, Math.floor(9 / d)), qo = R(1, Math.floor(9 / d)), q = qt * 10 + qo, n = d * q;
      return { p: [`Work out ${n} ÷ ${d}`], pic: tensOnes(qt, qo, d), a: fill([B(q)]), steps: [`Share the tens: ${qt * d} tens ÷ ${d} = ${qt} tens.`, `Share the ones: ${qo * d} ones ÷ ${d} = ${qo} ones.`, `${n} ÷ ${d} = ${q}.`] };
    } },
    { n: "Multiply with exchange", d: "Split into tens and ones", h: "Split the 2-digit number into tens and ones. Multiply each part, then add.", g() {
      for (;;) {
        const k = pick([3, 4, 5, 8]), n = R(13, 49), t = n - (n % 10), o = n % 10;
        if (k * o < 10) continue;
        return { p: [`Work out ${n} × ${k}`], a: fill([B(n * k)]), steps: [`Split ${n} into ${t} and ${o}.`, `${t} × ${k} = ${t * k}.`, `${o} × ${k} = ${o * k}.`, `${t * k} + ${o * k} = ${n * k}.`] };
      }
    } },
    { n: "Divide with a part-whole model", d: "Split the number first", h: "Divide each part, then add the two answers.", g() {
      const d = pick([2, 3, 4, 5, 8]), e = R(1, 9), n = 10 * d + e * d;
      return { p: [`Use the part-whole model to work out ${n} ÷ ${d}`], pic: partWhole(n, 10 * d, e * d), a: fill([B(10 + e)]), steps: [`${n} is split into ${10 * d} and ${e * d}.`, `${10 * d} ÷ ${d} = 10.`, `${e * d} ÷ ${d} = ${e}.`, `10 + ${e} = ${10 + e}.`] };
    } },
    { n: "Groups and left over", d: "How many altogether?", h: "Multiply to find how many are in the groups. Then add the ones left over.", g() {
      const g = pick([2, 3, 4, 5, 8, 10]), m = R(3, 9), r = R(1, g - 1), name = pick(NAMES), th = pick(["sweets", "marbles", "beads", "stickers"]);
      return { p: [`${name} puts ${th} into groups of ${g}.`, `${name} makes ${m} groups and has ${r} left over.`, `How many ${th} are there altogether?`], a: fill([B(m * g + r)]), steps: [`${m} groups of ${g} is ${m} × ${g} = ${m * g}.`, `Add the ${r} left over: ${m * g} + ${r} = ${m * g + r}.`] };
    } },
  ],
});


/* Fractions A and Fractions B */
const FCOLS = [C.pink, C.sun, C.sky, "#B7DB8A"];
const rectParts = (cuts, col) => svg(200, 150, range(0, cuts.length - 2).map((i) => `<rect x="${10 + 180 * cuts[i]}" y="15" width="${180 * (cuts[i + 1] - cuts[i])}" height="120" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`).join(""), "A rectangle split into parts", 170);
const rectEq = (k, col) => rectParts(range(0, k).map((i) => i / k), col);
const rectUneq = (k, col) => rectParts([0, ...range(1, k - 1).map((i) => (i + 1) / (k + 1)), 1], col);
const triBands = (k, col) => svg(200, 150, poly([[100, 10], [190, 140], [10, 140]], col) + range(1, k - 1).map((i) => { const y = 10 + (130 * i) / k, hw = (90 * i) / k; return ln(100 - hw, y, 100 + hw, y); }).join(""), "A triangle split into parts", 170);
const pieEq = (k, col) => fracPie(k, Array(k).fill(1), col, 150);
const ORD = ["", "", "half", "third", "quarter", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
function pwFrac() {
  const d = pick([4, 5, 6, 7, 8, 10]), a = R(1, d - 1), one = Math.random() < 0.5, u = pick(["l", "r"]), whole = one ? "1" : `${d}/${d}`;
  return { p: ["Complete the part-whole model."], pic: partWhole(whole, u === "l" ? "?" : `${a}/${d}`, u === "r" ? "?" : `${a}/${d}`, u), a: fill([F(d - a, d)]), steps: [one ? `The whole is 1, which is the same as ${fr(d, d)}.` : `The whole is ${fr(d, d)}.`, `${fr(d, d)} − ${fr(a, d)} = ${fr(d - a, d)}.`, `Check: ${a} + ${d - a} = ${d}.`] };
}

addTest({
  id: "fractions-a", o: 6, name: "Fractions A",
  blurb: "Equal parts, unit fractions, comparing and ordering, number lines and equivalent fractions.",
  skills: [
    { n: "Equal parts", d: "Which shape is split equally?", h: "Equal parts must all be the same size. Count them too.", g() {
      const n = pick([3, 4]), cols = shuffle(FCOLS), right = pick([rectEq, pieEq])(n, cols[0]);
      return { p: [`Which shape is split into ${n} equal parts?`], a: mc(right, [rectUneq(n, cols[1]), triBands(n, cols[2]), pick([rectEq, pieEq])(n === 3 ? pick([2, 4]) : pick([3, 5]), cols[3])], 4), steps: ["Equal parts are all exactly the same size.", `Count the parts. The right shape has ${n} parts.`, "All of its parts are the same size."] };
    } },
    { n: "Unit fractions", d: "Find all of them", h: "A unit fraction has 1 on the top.", g() {
      const ds = sample([3, 4, 5, 6, 8, 10], 5), nu = R(2, 3), opts = shuffle(ds.map((d, i) => (i < nu ? { u: 1, t: i === 0 && Math.random() < 0.6 ? `one ${ORD[d]}` : fr(1, d) } : { u: 0, t: fr(R(2, d - 1), d) })));
      return { p: ["Which of these are unit fractions?"], a: picks(opts.map((o) => o.t), opts.map((o, i) => (o.u ? i : -1)).filter((i) => i >= 0), 5), steps: ["A unit fraction has 1 as its numerator (the top number).", `The unit fractions are ${opts.filter((o) => o.u).map((o) => o.t).join(" and ")}.`] };
    } },
    { n: "Fraction shaded", d: "Write the fraction", h: "Count all the equal parts for the bottom number. Count the shaded parts for the top number.", g() {
      const pie = Math.random() < 0.5, d = pie ? R(3, 8) : R(3, 10), n = R(1, d - 1), sh = pie ? firstN(d, n) : shaded(d, n);
      return { p: ["What fraction of the shape is shaded?"], pic: pie ? fracPie(d, sh) : fracBar(d, sh), a: fill([F(n, d)]), steps: [`There are ${d} equal parts, so the denominator is ${d}.`, `${n} ${n === 1 ? "part is" : "parts are"} shaded, so the numerator is ${n}.`, `The fraction shaded is ${fr(n, d)}.`] };
    } },
    { n: "Order unit fractions", d: "Smallest to greatest", h: "Use the fraction wall. More parts means each part is smaller.", g() {
      const ds = sample([2, 3, 4, 5, 6, 8], 3), srt = ds.slice().sort((x, y) => x - y);
      return { p: ["Put the fractions in order from smallest to greatest."], pic: fracWall(srt), a: order(ds.map((d) => fr(1, d)), [0, 1, 2].sort((x, y) => ds[y] - ds[x])), steps: ["The more equal parts the whole is split into, the smaller each part is.", `${fr(1, srt[2])} is the smallest and ${fr(1, srt[0])} is the greatest.`, `In order: ${srt.slice().reverse().map((d) => fr(1, d)).join(", ")}.`] };
    } },
    { n: "Compare fractions", d: "Use <, > or =", h: "If the bottom numbers are the same, compare the top numbers.", g() {
      const v = R(0, 2);
      if (v === 0) { const d = R(4, 10), [a, b] = sample(range(1, d - 1), 2); return { p: ["Which sign makes this correct?", `${fr(a, d)} ▢ ${fr(b, d)}`], a: cmp(a, b), steps: ["The denominators are the same, so compare the numerators.", `${a} is ${cmpWord(a, b)} ${b}.`, `${fr(a, d)} ${CMP[a < b ? 0 : 1]} ${fr(b, d)}`] }; }
      if (v === 1) { const [a, b] = sample(range(2, 10), 2); return { p: ["Which sign makes this correct?", `${fr(a, a)} ▢ ${fr(b, b)}`], a: cmp(1, 1), steps: [`${fr(a, a)} is one whole.`, `${fr(b, b)} is one whole too.`, `${fr(a, a)} = ${fr(b, b)}`] }; }
      const [a, b] = sample([2, 3, 4, 5, 6, 8, 10], 2);
      return { p: ["Which sign makes this correct?", `${fr(1, a)} ▢ ${fr(1, b)}`], a: cmp(1 / a, 1 / b), steps: ["Both are unit fractions. More parts means smaller parts.", `${a < b ? b : a} parts are smaller than ${a < b ? a : b} parts.`, `${fr(1, a)} ${CMP[a > b ? 0 : 1]} ${fr(1, b)}`] };
    } },
    { n: "Part-whole models", d: "Fractions that make a whole", h: "The two parts must add up to the whole.", g: pwFrac },
    { n: "Missing numerators", d: "Between a fraction and 1", h: "Remember that 1 is the same as a fraction with equal top and bottom numbers.", g() {
      const d = R(5, 10), a = R(1, d - 3), ok = range(a + 1, d - 1);
      return { p: ["What could the missing numerator be?", "Write one number that works."], a: fill([fr(a, d), "&lt;", { f: [B(ok, 2), d] }, "&lt; 1"]), steps: [`The fraction is greater than ${fr(a, d)}, so the numerator is more than ${a}.`, `1 is the same as ${fr(d, d)}, so the numerator is less than ${d}.`, `It could be ${ok.join(" or ")}.`], ans: ok.join(" or ") };
    } },
    { n: "Fractions of a litre", d: "Which jug?", h: "Imagine the jug split into equal parts. How many parts are filled?", g() {
      const [n, d] = pick([[1, 2], [1, 3], [1, 4], [1, 5], [3, 4], [2, 3]]), others = sample([[1, 2], [1, 3], [1, 4], [1, 5], [3, 4], [2, 3], [9, 10]].filter(([x, y]) => Math.abs(x / y - n / d) > 0.07), 2), J = (x, y) => jug(1000, (1000 * x) / y, 0, [[1000, "1 litre"]], 170), word = n === 1 ? `one ${ORD[d]}` : `${["", "one", "two", "three"][n]} ${ORD[d]}s`;
      return { p: ["Each jug holds 1 litre when it is full.", `Which jug contains ${word} of a litre of water?`], a: mc(J(n, d), others.map(([x, y]) => J(x, y)), 3), steps: [`Imagine the jug split into ${d} equal parts.`, `${word[0].toUpperCase() + word.slice(1)} means ${n} of those parts ${n === 1 ? "is" : "are"} filled.`, "The right jug is shown in green."] };
    } },
    { n: "Fractions on a number line", d: "Where is the arrow?", h: "Count the jumps from 0 to 1. That is the bottom number.", g() {
      const d = pick([4, 5, 6, 8, 10]), k = R(1, d - 1);
      return { p: ["What fraction is the arrow pointing to?"], pic: numLine({ min: 0, max: 1, step: 1 / d, labels: [[0, 0], [1, 1]], arrow: k / d }), a: fill([F(k, d)]), steps: [`There are ${d} equal jumps from 0 to 1, so each jump is ${fr(1, d)}.`, `The arrow is ${k} jump${k > 1 ? "s" : ""} from 0.`, `It is pointing to ${fr(k, d)}.`] };
    } },
    { n: "Equivalent fractions", d: "Use bar models", h: "Line up the two bars. How many small parts match the shaded part?", g() {
      const d = pick([2, 3, 4, 5]), n = R(1, d - 1), m = pick([2, 3]), bars = (show) => fracBar(d, firstN(d, n), C.sun) + fracBar(d * m, firstN(d * m, show ? n * m : 0), "#B7DB8A");
      return { p: ["Use the bar models to complete the equivalent fraction."], pic: bars(false), pic2: bars(true), a: fill([fr(n, d), "=", FN(n * m, d * m)]), steps: [`The top bar has ${d} parts and the bottom bar has ${d * m} parts.`, `Each top part is the same as ${m} bottom parts.`, `${n} × ${m} = ${n * m}, so ${fr(n, d)} = ${fr(n * m, d * m)}.`], ans: fr(n * m, d * m) };
    } },
  ],
});

addTest({
  id: "fractions-b", o: 8, name: "Fractions B",
  blurb: "Fractions of a set, adding and subtracting fractions, and fractions of amounts.",
  skills: [
    { n: "Fraction of a set", d: "What fraction are circles?", h: "Count all the shapes for the bottom number.", g() {
      const a = R(1, 5), b = R(1, 5), tot = a + b, circ = Math.random() < 0.5, k = circ ? a : b;
      let s = "";
      for (let i = 0; i < a; i++) s += `<circle cx="${50 + i * 100}" cy="55" r="42" fill="${C.sky}" stroke="var(--ink)" stroke-width="4"/>`;
      for (let i = 0; i < b; i++) s += poly([[50 + (a + i) * 100, 10], [94 + (a + i) * 100, 96], [6 + (a + i) * 100, 96]], "#B7DB8A");
      return { p: [`What fraction of the shapes are ${circ ? "circles" : "triangles"}?`], pic: svg(tot * 100, 110, s, `${a} circles and ${b} triangles in a row`, tot * 70), a: fill([F(k, tot)]), steps: [`There are ${tot} shapes altogether, so the denominator is ${tot}.`, `${k} of them ${k === 1 ? "is a" : "are"} ${circ ? "circle" : "triangle"}${k === 1 ? "" : "s"}, so the numerator is ${k}.`, `The fraction is ${fr(k, tot)}.`] };
    } },
    { n: "Part-whole models", d: "Fractions that make a whole", h: "The two parts must add up to the whole.", g: pwFrac },
    { n: "Add fractions", d: "Same denominator", h: "The bottom number stays the same. Add the top numbers.", g() {
      const d = R(5, 10), a = R(1, d - 2), b = R(1, d - a - (Math.random() < 0.8 ? 1 : 0)) || 1;
      return { p: ["Complete the calculation.", "You can use the bar model to help."], pic: fracBar(d, firstN(d, 0)), pic2: fracBar(d, firstN(d, a + b), C.sun), a: fill([fr(a, d), "+", fr(b, d), "=", F(a + b, d)]), steps: ["The denominators are the same, so they stay the same.", `Add the numerators: ${a} + ${b} = ${a + b}.`, `${fr(a, d)} + ${fr(b, d)} = ${fr(a + b, d)}`], ans: fr(a + b, d) };
    } },
    { n: "Subtract fractions", d: "Same denominator", h: "The bottom number stays the same. Subtract the top numbers.", g() {
      const d = R(5, 10), a = R(3, d), b = R(1, a - 1);
      return { p: ["Complete the calculation.", "You can use the bar model to help."], pic: fracBar(d, firstN(d, a), C.sky), a: fill([fr(a, d), "−", fr(b, d), "=", F(a - b, d)]), steps: ["The denominators are the same, so they stay the same.", `Subtract the numerators: ${a} − ${b} = ${a - b}.`, `${fr(a, d)} − ${fr(b, d)} = ${fr(a - b, d)}`], ans: fr(a - b, d) };
    } },
    { n: "Fraction of an amount", d: "Unit fractions", h: "To find a unit fraction, divide by the bottom number.", g() {
      const d = pick([2, 3, 4, 5, 8, 10]), q = R(2, 9), N = d * q, name = pick(NAMES), th = pick(["grapes", "sweets", "stickers", "cherries"]);
      return { p: [`${name} has ${N} ${th}.`, `${name} gives away ${fr(1, d)} of them.`, `How many ${th} is that?`], a: fill([B(q)]), steps: [`To find ${fr(1, d)}, split ${N} into ${d} equal groups.`, `${N} ÷ ${d} = ${q}.`] };
    } },
    { n: "Make a whole", d: "What is missing?", h: "A whole has the same top and bottom number.", g() {
      const d = pick([5, 6, 8, 10, 10]), a = R(1, d - 1), add = Math.random() < 0.5;
      return { p: ["Complete the calculation."], pic: fracBar(d, firstN(d, a), C.sun), a: add ? fill([fr(a, d), "+", F(d - a, d), "=", fr(d, d)]) : fill(["1 −", F(d - a, d), "=", fr(a, d)]), steps: [`One whole is ${fr(d, d)}.`, add ? `${a} + ? = ${d}, so the missing numerator is ${d - a}.` : `${d} − ? = ${a}, so the missing numerator is ${d - a}.`, `The missing fraction is ${fr(d - a, d)}.`], ans: fr(d - a, d) };
    } },
    { n: "Compare amounts", d: "Fractions of the same number", h: "Work out each amount first. Then compare.", g() {
      const N = pick([12, 20, 24, 30, 40]), ds = [2, 3, 4, 5, 6, 8, 10].filter((d) => N % d === 0), mk = () => { const d = pick(ds), n = Math.random() < 0.3 && d > 2 ? R(2, d - 1) : 1; return { n, d, v: (N / d) * n }; }, x = mk();
      let y = mk(); while (y.d === x.d && y.n === x.n) y = mk();
      const how = (f) => (f.n === 1 ? `${fr(1, f.d)} of ${N}: ${N} ÷ ${f.d} = ${f.v}.` : `${fr(f.n, f.d)} of ${N}: ${N} ÷ ${f.d} = ${N / f.d}, then ${N / f.d} × ${f.n} = ${f.v}.`);
      return { p: ["Which sign makes this correct?", `${fr(x.n, x.d)} of ${N} ▢ ${fr(y.n, y.d)} of ${N}`], a: cmp(x.v, y.v), steps: [how(x), how(y), `${x.v} is ${cmpWord(x.v, y.v)} ${y.v}.`] };
    } },
    { n: "Two-step problems", d: "Fractions of what is left", h: "Work out how many are left after the first step.", g() {
      for (;;) {
        const N = pick([20, 24, 30, 40, 50, 60]), a = pick([2, 3, 4, 5, 10]), b = pick([2, 3, 4, 5, 10]);
        if (N % a) continue;
        const g1 = N / a, rem = N - g1;
        if (rem % b) continue;
        const g2 = rem / b, [n1, n2, n3] = sample(NAMES, 3);
        return { p: [`${n1} has a bag of ${N} marbles.`, `${n1} gives ${fr(1, a)} of the marbles to ${n2}.`, `Then ${n1} gives ${fr(1, b)} of the remaining marbles to ${n3}.`, `How many marbles does ${n1} have left?`], a: fill([B(rem - g2)]), steps: [`${fr(1, a)} of ${N} = ${N} ÷ ${a} = ${g1}.`, `Left after ${n2}: ${N} − ${g1} = ${rem}.`, `${fr(1, b)} of ${rem} = ${rem} ÷ ${b} = ${g2}.`, `Left at the end: ${rem} − ${g2} = ${rem - g2}.`] };
      }
    } },
  ],
});


/* Length and perimeter; Mass and capacity */
const LEN_UNITS = ["millimetres", "centimetres", "metres"];
const LEN_OBJECTS = [
  ["🐜", "the length of an ant", 0, "An ant is tiny."], ["🐞", "the length of a ladybird", 0, "A ladybird is tiny."], ["🐝", "the length of a bee", 0, "A bee is tiny."],
  ["✏️", "the length of a pencil", 1, "A pencil is hand-sized."], ["☕", "the height of a mug", 1, "A mug is hand-sized."], ["🍌", "the length of a banana", 1, "A banana is hand-sized."], ["📕", "the width of a book", 1, "A book is hand-sized."],
  ["🌳", "the height of a tree", 2, "A tree is big. It is much taller than you."], ["🚌", "the length of a bus", 2, "A bus is big."], ["🏠", "the height of a house", 2, "A house is big."], ["🚪", "the height of a door", 2, "A door is taller than you."],
];
const STORIES = [
  { a: "Ravi is {h} cm tall.", b: "His sister is {d} cm taller.", q: "How tall is Ravi's sister?", l1: "Ravi", l2: "Sister", word: "Taller", big: 0 },
  { a: "Aiko is {h} cm tall.", b: "Her dad is {d} cm taller.", q: "How tall is Aiko's dad?", l1: "Aiko", l2: "Dad", word: "Taller", big: 0 },
  { a: "Mia jumps {h} cm.", b: "Tom jumps {d} cm further.", q: "How far does Tom jump?", l1: "Mia", l2: "Tom", word: "Further", big: 0 },
  { a: "A red ribbon is {h} cm long.", b: "A blue ribbon is {d} cm longer.", q: "How long is the blue ribbon?", l1: "Red", l2: "Blue", word: "Longer", big: 1 },
  { a: "A green snake is {h} cm long.", b: "A brown snake is {d} cm longer.", q: "How long is the brown snake?", l1: "Green", l2: "Brown", word: "Longer", big: 1 },
];
const dashV = (x, y1, y2) => ln(x, y1, x, y2, "var(--accent)", 5, 'stroke-dasharray="14 10"');
function gridRect(w, h, show) {
  const cols = w + 4, rows = h + 2, W = cols * 100, H = rows * 100, rx = 200, ry = 100, rw = w * 100, rh = h * 100;
  let s = `<rect width="${W}" height="${H}" fill="var(--surface)"/><rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#8ECAE6" opacity=".55"/>`;
  for (let c = 0; c <= cols; c++) s += ln(c * 100, 0, c * 100, H, "var(--line)", 3);
  for (let r = 0; r <= rows; r++) s += ln(0, r * 100, W, r * 100, "var(--line)", 3);
  s += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="none" stroke="${show ? "var(--accent)" : "var(--ink)"}" stroke-width="${show ? 10 : 6}"/>`;
  const lb = (x, y, t, col) => `<rect x="${x - 84}" y="${y - 32}" width="168" height="64" rx="10" fill="var(--surface)"/>` + tx(x, y + 16, t, 46, col);
  s += lb(rx + rw / 2, 50, `${w} cm`, "var(--ink)") + lb(100, ry + rh / 2, `${h} cm`, "var(--ink)");
  if (show) s += lb(rx + rw / 2, H - 50, `${w} cm`, "var(--accent)") + lb(W - 100, ry + rh / 2, `${h} cm`, "var(--accent)");
  return svg(W, H, s, "A rectangle drawn on a centimetre grid with two sides labelled", cols * 62);
}

addTest({
  id: "length-perimeter", o: 5, name: "Length and perimeter",
  blurb: "Measuring in mm, cm and m, swapping between units, and finding the distance round a shape.",
  skills: [
    { n: "Measure a line", d: "Read a ruler from 0", h: "Look at the number where the line ends.", g() {
      const n = R(2, 14), p = (show) => rulerPic(15, (X) => ln(X(0), 44, X(n), 44, "var(--accent)", 14) + (show ? dashV(X(n), 0, 72) + `<circle cx="${X(n)}" cy="170" r="44" fill="none" stroke="var(--accent)" stroke-width="7"/>` : ""));
      return { p: ["How long is the line?"], pic: p(false), pic2: p(true), a: fill([B(n, 2), "cm"]), steps: ["The line starts at 0.", `It ends at ${n}.`, `So the line is ${n} cm long.`] };
    } },
    { n: "Choose the unit", d: "mm, cm or m?", h: "Ask yourself: is it tiny, hand-sized or big?", g() {
      const o = pick(LEN_OBJECTS);
      return { p: [`Which unit is best to measure ${o[1]}?`], pic: `<div class="emoji" aria-hidden="true">${o[0]}</div>`, a: choice(LEN_UNITS, o[2], 3), steps: [o[3], ["Tiny things are measured in millimetres.", "Hand-sized things are measured in centimetres.", "Big things are measured in metres."][o[2]]] };
    } },
    { n: "Measure an object", d: "When it does not start at 0", h: "It does not start at 0. Count the jumps from the start to the end.", g() {
      const a = R(1, 6), b = Math.min(15, a + R(2, 9)), name = pick(["crayon", "straw", "ribbon", "stick"]);
      const p = (show) => rulerPic(15, (X) => {
        let s = `<rect x="${X(a)}" y="14" width="${X(b) - X(a)}" height="46" rx="12" fill="var(--violet)"/>`;
        if (show) { s += dashV(X(a), 0, 72) + dashV(X(b), 0, 72); for (let i = a; i < b; i++) s += `<path d="M ${X(i) + 6} 240 Q ${X(i) + 50} 306 ${X(i) + 94} 240" fill="none" stroke="var(--accent)" stroke-width="6" stroke-linecap="round"/>` + tx(X(i) + 50, 328, i - a + 1, 40, "var(--accent)"); }
        return s;
      }, show ? 106 : 0);
      return { p: [`How long is the ${name}?`], pic: p(false), pic2: p(true), a: fill([B(b - a, 2), "cm"]), steps: [`The ${name} starts at ${a}, not 0.`, `It ends at ${b}.`, `Count the jumps: ${b} − ${a} = ${b - a}.`, `The ${name} is ${b - a} cm long.`] };
    } },
    { n: "Match equal lengths", d: "Swap between mm, cm and m", h: "Remember: 10 mm = 1 cm and 100 cm = 1 m. I kept the ones you got right.", g() {
      const ns = shuffle(range(1, 9)), P = shuffle([[ns[0], "cm"], [ns[1], "cm"], [ns[2], "m"], [ns[3], "m"]].map(([n, u]) => { const bigU = `${n} ${u}`, small = u === "cm" ? `${n * 10} mm` : `${n * 100} cm`, flip = Math.random() < 0.5; return { l: flip ? small : bigU, r: flip ? bigU : small, why: u === "cm" ? "every 1 cm is 10 mm" : "every 1 m is 100 cm" }; })), ord = shuffle([0, 1, 2, 3]);
      return { p: ["Match the measurements that are equal."], a: match(P.map((x) => x.l), ord.map((i) => P[i].r), P.map((_, i) => ord.indexOf(i))), steps: P.map((x) => `${x.l} = ${x.r}, because ${x.why}.`) };
    } },
    { n: "Bar models", d: "Parts that make 1 m", h: "Change 1 m into 100 cm first.", g() {
      const p = 5 * R(4, 16), side = R(0, 1), bar = (show) => { const known = { w: p, t: `${p} cm`, c: C.sky }, miss = { w: 100 - p, t: show ? `${100 - p} cm` : "?", col: show ? "var(--good)" : undefined }; return barModel([side ? [miss, known] : [known, miss], [{ w: 100, t: show ? "1 m = 100 cm" : "1 m", c: C.sun }]]); };
      return { p: ["Complete the bar model."], pic: bar(false), pic2: bar(true), a: fill([B(100 - p, 2), "cm"]), steps: ["1 m = 100 cm.", `${p} + ? = 100.`, `100 − ${p} = ${100 - p}.`, `The missing part is ${100 - p} cm.`] };
    } },
    { n: "Perimeter of a rectangle", d: "All the way round", h: "A rectangle has four sides. Add all of them.", g() {
      const w = R(3, 9), h = R(1, Math.min(5, w - 1)), P = 2 * (w + h);
      return { p: ["Calculate the perimeter of the rectangle."], pic: gridRect(w, h, false), pic2: gridRect(w, h, true), a: fill([B(P, 2), "cm"]), steps: [`Opposite sides are equal, so the sides are ${w}, ${h}, ${w} and ${h}.`, `${w} + ${h} + ${w} + ${h} = ${P}.`, `The perimeter is ${P} cm.`] };
    } },
    { n: "Order lengths", d: "Shortest to longest", h: "Change them all into the same unit before you compare.", g() {
      const a = R(1, 8), b = R(a + 1, 9), mm = b * 10 + a, cm = a * 10 + b, c = R(1, b - 1), items = shuffle([{ s: `${mm} mm`, v: mm }, { s: `${cm} cm`, v: cm * 10 }, pick([{ s: "1 m", v: 1000 }, { s: "2 m", v: 2000 }, { s: `${c} cm`, v: c * 10 }])]), ans = [0, 1, 2].sort((x, y) => items[x].v - items[y].v);
      return { p: ["Put the lengths in order from shortest to longest."], a: order(items.map((i) => i.s), ans, ["shortest", "longest"]), steps: [...items.filter((it) => !/ cm$/.test(it.s)).map((it) => (/ mm$/.test(it.s) ? `${it.s} = ${Math.floor(it.v / 10)} cm and ${it.v % 10} mm.` : `${it.s} = ${it.v / 10} cm.`)), `Shortest to longest: ${ans.map((i) => items[i].s).join(", ")}.`] };
    } },
    { n: "Part-whole models", d: "mm and cm together", h: "Make the units match first: 1 cm = 10 mm.", g() {
      const c = R(1, 7), flip = R(0, 1), kind = pick(["mm", "cm"]);
      let r = R(11, Math.min(49, 99 - 10 * c)); if (r % 10 === 0) r += 1;
      const Wm = 10 * c + r, known = kind === "mm" ? `${c} cm` : `${r} mm`, ans = kind === "mm" ? r : c;
      return { p: ["Complete the part-whole model."], pic: partWhole(`${Wm} mm`, flip ? `? ${kind}` : known, flip ? known : `? ${kind}`, flip ? "l" : "r"), a: fill([B(ans, 2), kind]), steps: kind === "mm" ? [`${c} cm = ${10 * c} mm.`, `${Wm} − ${10 * c} = ${r}.`, `The missing part is ${r} mm.`] : [`${Wm} − ${r} = ${10 * c} mm.`, `${10 * c} mm = ${c} cm.`, `The missing part is ${c} cm.`] };
    } },
    { n: "Equal perimeters", d: "Triangle and square", h: "Start with the shape you know. What is its perimeter?", g() {
      const tri = Math.random() < 0.65, side = tri ? pick([4, 8, 12, 16, 20]) : pick([3, 6, 9, 12]), ans = tri ? (side * 3) / 4 : (side * 4) / 3;
      const p = (show) => { const tl = tri ? `${side} cm` : show ? `${ans} cm` : "? cm", sl = tri ? (show ? `${ans} cm` : "? cm") : `${side} cm`; return svg(960, 380, poly([[170, 300], [470, 300], [320, 40]], C.green) + (tri ? tx(226, 180, tl, 42, "var(--ink)", "end") + tx(414, 180, tl, 42, "var(--ink)", "start") : "") + tx(320, 356, tl, 42, !tri && show ? "var(--good)" : "var(--ink)") + `<rect x="640" y="80" width="220" height="220" fill="${C.violet}" stroke="var(--ink)" stroke-width="4"/>` + tx(750, 356, sl, 42, tri && show ? "var(--good)" : "var(--ink)"), "A triangle with three equal sides and a square", 640); };
      return { p: ["The triangle and the square have the same perimeter.", tri ? "How long is one side of the square?" : "How long is one side of the triangle?"], pic: p(false), pic2: p(true), a: fill([B(ans, 2), "cm"]), steps: tri ? [`Triangle: ${side} + ${side} + ${side} = ${side * 3} cm.`, `The square has the same perimeter: ${side * 3} cm.`, `A square has 4 equal sides: ${side * 3} ÷ 4 = ${ans}.`, `One side of the square is ${ans} cm.`] : [`Square: ${side} + ${side} + ${side} + ${side} = ${side * 4} cm.`, `The triangle has the same perimeter: ${side * 4} cm.`, `The triangle has 3 equal sides: ${side * 4} ÷ 3 = ${ans}.`, `One side of the triangle is ${ans} cm.`] };
    } },
    { n: "Word problems", d: "Answer in m and cm", h: "Add the two lengths. Then split off 100 cm for each metre.", g() {
      const st = pick(STORIES);
      let h, d;
      do { h = st.big ? R(140, 190) : R(101, 135); d = st.big ? R(25, 65) : R(12, 58); } while ((h + d) % 100 < 2);
      const sum = h + d, m = Math.floor(sum / 100), cm = sum % 100, k = 600 / sum, w1 = h * k, w2 = d * k, f = (x) => x.replace("{h}", h).replace("{d}", d);
      const pic = svg(1000, 220, tx(0, 68, st.l1, 38, "var(--ink)", "start") + `<rect x="170" y="20" width="${w1}" height="76" fill="${C.sky}" stroke="var(--ink)" stroke-width="4"/>` + tx(170 + w1 / 2, 72, `${h} cm`, 38, INK) + tx(0, 178, st.l2, 38, "var(--ink)", "start") + `<rect x="170" y="130" width="${w1}" height="76" fill="${C.sky}" stroke="var(--ink)" stroke-width="4"/><rect x="${170 + w1}" y="130" width="${w2}" height="76" fill="${C.sun}" stroke="var(--ink)" stroke-width="4"/>` + tx(170 + w1 + w2 + 16, 182, `+ ${d} cm`, 38, "var(--accent)", "start"), "Two bars. The second bar is longer than the first", 760);
      return { p: [f(st.a), f(st.b), st.q], pic, a: fill([B(m, 1), "m and", B(cm, 2), "cm"]), steps: [`${st.word} means add: ${h} + ${d} = ${sum} cm.`, `Split off the hundreds: ${sum} cm = ${m * 100} cm + ${cm} cm.`, `${m * 100} cm = ${m} m, so the answer is ${m} m and ${cm} cm.`] };
    } },
  ],
});

const MC_UNITS = ["kg", "g", "l", "ml"];
const MC_OBJECTS = [
  ["☕", "the capacity of a teacup", 3, "Capacity is measured in litres or millilitres.", "A teacup holds only a little, so use millilitres."],
  ["🥄", "the capacity of a teaspoon", 3, "Capacity is measured in litres or millilitres.", "A teaspoon holds a tiny amount, so use millilitres."],
  ["🛁", "the capacity of a bath", 2, "Capacity is measured in litres or millilitres.", "A bath holds a lot of water, so use litres."],
  ["🪣", "the capacity of a bucket", 2, "Capacity is measured in litres or millilitres.", "A bucket holds a lot of water, so use litres."],
  ["🍎", "the mass of an apple", 1, "Mass is measured in kilograms or grams.", "An apple is light, so use grams."],
  ["✏️", "the mass of a pencil", 1, "Mass is measured in kilograms or grams.", "A pencil is very light, so use grams."],
  ["🍓", "the mass of a strawberry", 1, "Mass is measured in kilograms or grams.", "A strawberry is very light, so use grams."],
  ["🐕", "the mass of a dog", 0, "Mass is measured in kilograms or grams.", "A dog is heavy, so use kilograms."],
  ["🧒", "the mass of a child", 0, "Mass is measured in kilograms or grams.", "A child is heavy, so use kilograms."],
  ["🚲", "the mass of a bike", 0, "Mass is measured in kilograms or grams.", "A bike is heavy, so use kilograms."],
];

addTest({
  id: "mass-capacity", o: 7, name: "Mass and capacity",
  blurb: "Grams and kilograms, millilitres and litres: choosing units, reading scales and solving problems.",
  skills: [
    { n: "Choose the unit", d: "kg, g, l or ml?", h: "Is it about how heavy something is, or how much it holds? Then ask: big or small?", g() {
      const o = pick(MC_OBJECTS);
      return { p: [`Which unit would you use to measure ${o[1]}?`], pic: `<div class="emoji" aria-hidden="true">${o[0]}</div>`, a: choice(MC_UNITS, o[2], 4), steps: [o[3], o[4]] };
    } },
    { n: "Number lines to 100", d: "Read the scale", h: "Count the jumps from 0 to 100. What is each jump worth?", g() {
      const n = pick([2, 4, 5, 10]), step = 100 / n, ans = step * R(1, n - 1);
      return { p: ["What number is the arrow pointing to?"], pic: numLine({ min: 0, max: 100, step, labels: [[0, 0], [100, 100]], arrow: ans }), a: fill([B(ans)]), steps: [`There are ${n} equal jumps from 0 to 100.`, `100 ÷ ${n} = ${step}, so each jump is ${step}.`, `The arrow is at ${ans}.`] };
    } },
    { n: "Read scales in grams", d: "What is the mass?", h: "Find the two numbers the pointer is between. Each small mark is 5 g.", g() {
      const v = 5 * R(2, 19);
      return { p: ["What is the mass shown on the scales?"], pic: dial(100, 10, 5, v, (x) => `${x} g`), a: fill([B(v, 2), "g"]), steps: ["The numbers go up in 10 g. Each small mark is 5 g.", v % 10 ? `The pointer is halfway between ${v - 5} g and ${v + 5} g.` : `The pointer is on the ${v} g mark.`, `The mass is ${v} g.`] };
    } },
    { n: "Read scales in kg and g", d: "Kilograms and grams", h: "How many small jumps are there in each kilogram?", g() {
      const minor = pick([500, 250, 200]), per = 1000 / minor, kg = R(1, 3), k = R(1, per - 1), g = k * minor;
      return { p: ["What is the mass shown on the scales?"], pic: dial(4000, 1000, minor, kg * 1000 + g, (x) => `${x / 1000} kg`), a: fill([B(kg, 1), "kg and", B(g, 3), "g"]), steps: [`Each kilogram is split into ${per} equal parts.`, `1,000 g ÷ ${per} = ${minor} g, so each small mark is ${minor} g.`, `The pointer is ${k} mark${k > 1 ? "s" : ""} past ${kg} kg.`, `The mass is ${kg} kg and ${g} g.`] };
    } },
    { n: "Read a jug in ml", d: "How much water?", h: "The marks go up in 100 ml.", g() {
      const v = 100 * R(1, 9);
      return { p: ["How much water is in the jug?"], pic: jug(1000, v, 100, [[500, "500 ml"], [1000, "1 litre"]]), a: fill([B(v), "ml"]), steps: ["There are 10 marks up to 1 litre, so each mark is 100 ml.", v === 500 ? "The water is level with the 500 ml mark." : `Count ${v > 500 ? "on" : "up"} in 100s to the water level.`, `There is ${v} ml of water.`] };
    } },
    { n: "Read a jug in l and ml", d: "Litres and millilitres", h: "Count the marks above 1 litre. Each mark is 100 ml.", g() {
      const ml = 100 * R(1, 9);
      return { p: ["How much water is in the jug?"], pic: jug(2000, 1000 + ml, 100, [[1000, "1 litre"], [2000, "2 litres"]]), a: fill([B(1, 1), "l and", B(ml), "ml"]), steps: ["The water is above the 1 litre mark.", "There are 10 marks between 1 litre and 2 litres, so each mark is 100 ml.", `The water is ${ml / 100} mark${ml > 100 ? "s" : ""} above 1 litre.`, `There is 1 l and ${ml} ml of water.`] };
    } },
    { n: "Part-whole models", d: "Make 1 kg or 1 litre", h: "1 kg = 1,000 g and 1 litre = 1,000 ml.", g() {
      const [whole, tot, unit, eq] = pick([["1 kg", 1000, "g", "1 kg = 1,000 g."], ["1 litre", 1000, "ml", "1 litre = 1,000 ml."], ["1/2 litre", 500, "ml", "Half a litre = 500 ml."], ["1/2 kg", 500, "g", "Half a kilogram = 500 g."]]), a = 50 * R(1, tot / 50 - 1), flip = R(0, 1);
      return { p: ["Complete the part-whole model."], pic: partWhole(whole.replace("1/2", "½"), flip ? "?" : `${a} ${unit}`, flip ? `${a} ${unit}` : "?", flip ? "l" : "r"), a: fill([B(tot - a), unit]), steps: [eq, `${tot} − ${a} = ${tot - a}.`, `The missing part is ${tot - a} ${unit}.`] };
    } },
    { n: "Compare measures", d: "Use <, > or =", h: "Change both into the same unit first.", g() {
      if (Math.random() < 0.4) {
        const n = R(2, 9), [bigU, smallU, why] = pick([["litres", "millilitres", "A litre is much more than a millilitre."], ["kilograms", "grams", "A kilogram is much heavier than a gram."]]), sw = R(0, 1);
        return { p: ["Which sign makes this correct?", sw ? `${n} ${smallU} ▢ ${n} ${bigU}` : `${n} ${bigU} ▢ ${n} ${smallU}`], a: cmp(sw ? 0 : 1, sw ? 1 : 0), steps: ["The numbers are the same, so look at the units.", why, `${n} ${bigU} is ${n},000 ${smallU}.`] };
      }
      const [fs, fv, word] = pick([[fr(1, 4), 250, "A quarter"], [fr(1, 2), 500, "Half"], [fr(3, 4), 750, "Three quarters"]]), [bigU, smallU] = pick([["kg", "g"], ["litre", "ml"]]), other = fv + pick([-100, -50, 0, 0, 50, 100]);
      return { p: ["Which sign makes this correct?", `${fs} ${bigU} ▢ ${other} ${smallU}`], a: cmp(fv, other), steps: [`1 ${bigU} = 1,000 ${smallU}.`, `${word} of 1,000 is ${fv}, so ${fs} ${bigU} = ${fv} ${smallU}.`, `${fv} ${smallU} is ${cmpWord(fv, other)} ${other} ${smallU}.`] };
    } },
    { n: "Capacity problems", d: "How much is left?", h: "Find how much is poured out altogether. Then subtract from the full bottle.", g() {
      const [k, g] = pick([[3, 150], [4, 125], [2, 200], [4, 200], [3, 250], [5, 150], [3, 300], [2, 350], [4, 150], [3, 200]]), name = pick(NAMES), drink = pick(["orange juice", "apple juice", "milk", "lemonade"]);
      return { p: [`${name} has a 1 litre bottle of ${drink}.`, `${name} pours ${k} glasses. Each glass holds ${g} ml.`, `How much ${drink} is left in the bottle?`], a: fill([B(1000 - k * g), "ml"]), steps: ["1 litre = 1,000 ml.", `${k} glasses of ${g} ml: ${k} × ${g} = ${k * g} ml.`, `1,000 − ${k * g} = ${1000 - k * g} ml left.`] };
    } },
  ],
});


/* Money; Time */
const sum = (a) => a.reduce((x, y) => x + y, 0);
const coinList = (l) => l.map((v) => (v >= 100 ? "£" + v / 100 : v + "p")).join(" + ");
function menuTable() {
  const items = [["Milkshake", 5 * R(28, 38)], ["Water", 5 * R(20, 27)], ["Hot chocolate", 5 * R(40, 52)], ["Flapjack", pick([119, 129, 139, 149])], ["Brownie", 5 * R(13, 19)]];
  return { items, pic: table(["Menu", "Price"], items.map(([n, p]) => [n, money(p)])) };
}
const addSteps = (a, b) => { const pp = (a % 100) + (b % 100), pd = Math.floor(a / 100) + Math.floor(b / 100); return [`Add the pounds: £${Math.floor(a / 100)} + £${Math.floor(b / 100)} = £${pd}.`, `Add the pence: ${a % 100}p + ${b % 100}p = ${pp}p${pp >= 100 ? `, which is £1 and ${pp - 100}p` : ""}.`, `Altogether: ${money(a + b)}.`]; };
const SETS_YES = [[10, 10, 10, 10, 10, 10, 10, 10, 10, 10], [20, 20, 20, 20, 20], [50, 50], [50, 20, 20, 10], [50, 20, 20, 5, 5], [50, 10, 10, 10, 10, 10], [20, 20, 20, 20, 10, 10], [50, 20, 10, 10, 5, 5]];
const SETS_NO = [[20, 20, 20, 20, 5, 5], [50, 20, 10, 10, 5], [20, 20, 20, 20, 10, 5], [10, 10, 10, 10, 10, 10, 10, 10, 10], [50, 20, 20, 20], [50, 20, 20, 5], [50, 50, 10]];

addTest({
  id: "money", o: 9, name: "Money",
  blurb: "Counting pounds and pence, making amounts, adding and subtracting money and giving change.",
  skills: [
    { n: "Notes and coins", d: "How much money?", h: "Count the pounds first. Then count the pence.", g() {
      const pounds = [pick([500, 1000]), ...sample([200, 100, 100], R(1, 2))];
      let pence; do { pence = sample([50, 20, 20, 10, 10, 5], R(2, 4)); } while (sum(pence) >= 100);
      pence.sort((x, y) => y - x); pounds.sort((x, y) => y - x);
      const tot = sum(pounds) + sum(pence);
      return { p: ["How much money is there?"], pic: coins([...pounds, ...pence]), a: fill(poundRow(tot)), steps: [`Pounds: ${coinList(pounds)} = £${sum(pounds) / 100}.`, `Pence: ${coinList(pence)} = ${sum(pence)}p.`, `Altogether: ${money(tot)}.`] };
    } },
    { n: "Make an amount", d: "Which coins?", h: "Count the pounds first, then the pence.", g() {
      const t = 100 * R(2, 4) + 5 * R(3, 17), ks = [200, 100, 50, 20, 10, 5], w1 = t + pick([-10, 10]), w2 = t + pick([-100, 100]) + pick([0, 5]), P = (v) => coins(coinsFor(v, ks), 7, 380);
      return { p: [`Which set of coins makes ${money(t)}?`], a: mc(P(t), [P(w1), P(w2)], 1), steps: [`Count the pounds in each set, then the pence.`, `The right set is ${coinList(coinsFor(t, ks))}.`, `That makes ${money(t)}.`] };
    } },
    { n: "Spend and what is left", d: "Subtract money", h: "Find the total first. Then subtract what is spent.", g() {
      const list = [100, 100, ...sample([100, 50, 50, 20, 20, 10, 10, 5, 2, 2, 1], R(5, 8))].sort((x, y) => y - x), T = sum(list), name = pick(NAMES);
      let S; do { S = 100 + R(5, T - 120); } while (S % 100 > T % 100 && Math.random() < 0.7);
      return { p: [`${name} empties a money box.`, `${name} spends ${money(S)} on a present.`, "How much money is left?"], pic: coins(list, 6), a: fill(poundRow(T - S)), steps: [`Count the money box: ${money(T)}.`, `Subtract what is spent: ${money(T)} − ${money(S)}.`, `There is ${money(T - S) === "0p" ? "nothing" : money(T - S)} left.`] };
    } },
    { n: "Coins that make £1", d: "Find every set", h: "£1 is 100p. Add up each set.", g() {
      const opts = shuffle([...sample(SETS_YES, 2).map((s) => [s, 1]), ...sample(SETS_NO, R(1, 2)).map((s) => [s, 0])]);
      return { p: ["Which sets of coins total £1?"], a: picks(opts.map(([s]) => coins(s, 10, 520)), opts.map((o, i) => (o[1] ? i : -1)).filter((i) => i >= 0), 1), steps: ["£1 is the same as 100p.", ...opts.map(([s, y]) => `${coinList(s)} = ${sum(s)}p${y ? ", which is £1." : ", so it is not £1."}`)] };
    } },
    { n: "Count coins", d: "Pence into pounds", h: "Start with the biggest coins. Every 100p makes £1.", g() {
      let list; do { list = sample([50, 50, 50, 20, 20, 20, 10, 10, 5, 5, 2, 2, 1], R(6, 9)).sort((x, y) => y - x); } while (sum(list) < 105);
      const tot = sum(list);
      return { p: ["How much money is there altogether?"], pic: coins(list, 6), a: fill(poundRow(tot)), steps: ["Add the coins, starting with the biggest.", `${coinList(list)} = ${tot}p.`, `${tot}p = ${money(tot)}.`] };
    } },
    { n: "Menu: total cost", d: "Add two prices", h: "Add the pounds, then add the pence.", g() {
      const m = menuTable(), [x, y] = sample(m.items, 2);
      return { p: ["Here is part of a menu.", `What is the total cost of a ${x[0].toLowerCase()} and a ${y[0].toLowerCase()}?`], pic: m.pic, a: fill(poundRow(x[1] + y[1])), steps: [`${x[0]}: ${money(x[1])}. ${y[0]}: ${money(y[1])}.`, ...addSteps(x[1], y[1])] };
    } },
    { n: "Menu: money left", d: "Subtract a price", h: "Subtract the price from the money you start with.", g() {
      const m = menuTable(), x = pick(m.items), have = x[1] + 5 * R(8, 60), name = pick(NAMES);
      return { p: ["Here is part of a menu.", `${name} has ${money(have)} and buys a ${x[0].toLowerCase()}.`, `How much money does ${name} have left?`], pic: m.pic, a: fill(poundRow(have - x[1])), steps: [`A ${x[0].toLowerCase()} costs ${money(x[1])}.`, `${money(have)} − ${money(x[1])} = ${money(have - x[1])}.`] };
    } },
    { n: "Pounds and pence", d: "Convert between them", h: "£1 is 100p.", g() {
      const a = R(1, 9), b = R(5, 95), v = R(0, 2);
      if (v === 0) return { p: ["Complete the number sentence."], a: fill([`${money(a * 100 + b)} =`, B(a * 100 + b), "pence"]), steps: [`£${a} = ${a * 100}p.`, `${a * 100}p + ${b}p = ${a * 100 + b}p.`], ans: `${a * 100 + b} pence` };
      if (v === 1) return { p: ["Complete the number sentence."], a: fill([...poundRow(a * 100 + b), `= ${a * 100 + b} pence`]), steps: [`${a * 100 + b}p = ${a * 100}p + ${b}p.`, `${a * 100}p = £${a}.`, `So ${a * 100 + b} pence = ${money(a * 100 + b)}.`], ans: money(a * 100 + b) };
      return { p: ["Complete the number sentence."], a: fill([`£${a} =`, B(a * 100), "p"]), steps: ["£1 = 100p.", `${a} × 100 = ${a * 100}, so £${a} = ${a * 100}p.`], ans: `${a * 100}p` };
    } },
    { n: "Change", d: "From £5 or £10", h: "Count up from the price to the next pound, then on to the note.", g() {
      const note = pick([5, 10]), a = R(1, note - 2), b = 5 * R(2, 18), price = a * 100 + b, name = pick(NAMES), th = pick(["a sandwich", "a book", "a toy", "a comic"]);
      return { p: [`${name} buys ${th} for ${money(price)}.`, `How much change will ${name} get from £${note}?`], a: fill(poundRow(note * 100 - price)), steps: [`Count up from ${money(price)} to £${a + 1}: that is ${100 - b}p.`, `Count up from £${a + 1} to £${note}: that is £${note - a - 1}.`, `The change is ${money(note * 100 - price)}.`] };
    } },
    { n: "Twice as much", d: "Share a total cost", h: "Draw equal parts: one for the cheaper thing, more for the dearer thing.", g() {
      const [x, y] = pick([["toaster", "kettle"], ["scarf", "coat"], ["ball", "bat"], ["mug", "teapot"]]), k = pick([2, 2, 3]), c = R(7, 24), name = pick(["Miss Rose", "Mr Khan", "Mrs Lee"]);
      return { p: [`${name} buys a ${y} and a ${x}.`, `The ${y} costs ${k === 2 ? "twice" : "three times"} as much as the ${x}.`, `The total cost is £${(k + 1) * c}`, `How much does the ${y} cost?`], pic: barModel([range(1, k).map(() => ({ w: 1, t: y, c: C.sky, s: 32 })).concat(k === 2 ? [{ w: 1, gap: true }] : []).slice(0, k), [{ w: 1, t: x, c: C.sand, s: 32 }, { w: k - 1, gap: true }]]), a: fill(["£", B(k * c)]), steps: [`There are ${k + 1} equal parts: ${k} for the ${y} and 1 for the ${x}.`, `£${(k + 1) * c} ÷ ${k + 1} = £${c}, so the ${x} costs £${c}.`, `The ${y} costs ${k} × £${c} = £${k * c}.`] };
    } },
  ],
});

const AMPM = [
  ["I am eating my breakfast before school.", 0, "Breakfast before school is in the morning."], ["It is 5 o'clock in the afternoon.", 1, "The afternoon is after midday."],
  ["I am getting ready to go to school.", 0, "Getting ready for school happens in the morning."], ["I go to bed at 8 o'clock at night.", 1, "Night-time is after midday."],
  ["The sun is rising. It is 6 o'clock.", 0, "The sun rises in the morning."], ["School finishes at quarter past 3.", 1, "School finishes in the afternoon."],
  ["Morning playtime starts at half past 10.", 0, "Morning playtime is before midday."], ["We eat dinner at 6 o'clock in the evening.", 1, "The evening is after midday."],
  ["I am fast asleep. It is 2 o'clock in the morning.", 0, "Very early morning is after midnight and before midday."], ["After lunch, we have maths at 2 o'clock.", 1, "After lunch is in the afternoon."],
];
const DUR = [["half an hour", 30], ["a quarter of an hour", 15], ["three-quarters of an hour", 45], ["1 hour", 60], ["1 hour 10 minutes", 70], ["1 hour 1 minute", 61], ["1 and a half hours", 90], ["20 minutes", 20], ["35 minutes", 35], ["40 minutes", 40], ["50 minutes", 50], ["55 minutes", 55], ["65 minutes", 65], ["75 minutes", 75], ["100 minutes", 100]];
const MONTHS = { 28: ["February"], 30: ["April", "June", "September", "November"], 31: ["January", "March", "May", "July", "August", "October", "December"] };
const nth = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const timeRow = (h, m, tail) => [B(h, 2), ":", B(m, 2), ...(tail ? [tail] : [])];

addTest({
  id: "time", o: 10, name: "Time",
  blurb: "Telling the time, am and pm, how long things last, and reading a calendar.",
  skills: [
    { n: "am or pm", d: "Morning or afternoon?", h: "am is from midnight to midday. pm is from midday to midnight.", g() {
      const s = pick(AMPM);
      return { p: ["Is this time am or pm?", `"${s[0]}"`], a: choice(["am", "pm"], s[1], 2), steps: [s[2], s[1] ? "Times after midday are pm." : "Times before midday are am."] };
    } },
    { n: "Quarter past, half past, quarter to", d: "Pick the right clock", h: "The long hand shows the minutes. The short hand shows the hour.", g() {
      const h = R(1, 12), k = pick([15, 30, 45]), ch = k === 45 ? ((h + 10) % 12) + 1 : h, wrongH = k === 45 ? h : (h % 12) + 1, C3 = (hh, mm) => clock(hh, mm, { maxw: 170, col: C.sun });
      return { p: [`Which clock shows ${timeWords(ch, k)}?`], a: mc(C3(ch, k), [C3(wrongH, k), C3(ch, k === 30 ? 0 : 60 - k)], 3), steps: [k === 45 ? "Quarter to means the long hand points to the 9." : k === 15 ? "Quarter past means the long hand points to the 3." : "Half past means the long hand points to the 6.", k === 45 ? `The short hand is nearly at ${h}.` : `The short hand is just past ${h}${k === 30 ? `, halfway to ${(h % 12) + 1}` : ""}.`, "The right clock is shown in green."] };
    } },
    { n: "Analogue and digital", d: "Match the clocks", h: "Read the hour from the short hand, then count the minutes in 5s.", g() {
      const hs = sample(range(1, 12), 3), ts = hs.map((h, i) => [h, i === 0 ? R(1, 11) * 5 : R(1, 58)]), ord = shuffle([0, 1, 2]), rom = R(0, 2);
      return { p: ["Match the analogue clocks to the digital times."], a: match(ts.map(([h, m], i) => clock(h, m, { maxw: 110, roman: i === rom })), ord.map((i) => hm(...ts[i])), ts.map((_, i) => ord.indexOf(i))), steps: ts.map(([h, m]) => `Short hand past ${h}, long hand at ${m} minutes: ${hm(h, m)}.`) };
    } },
    { n: "Start and end times", d: "Add minutes", h: "Count on to the next o'clock first. Then add the minutes that are left.", g() {
      for (;;) {
        const h = R(1, 10), m = pick([10, 15, 20, 30, 40, 45, 50]), d = 5 * R(4, 11), e = m + d, h2 = h + Math.floor(e / 60), m2 = e % 60, ap = pick(["am", "pm"]), what = pick(["A TV programme", "A football match", "A swimming lesson", "A film"]);
        if (m2 < 10) continue;
        return { p: [`${what} starts at ${hm(h, m)} ${ap} and lasts for ${d} minutes.`, "What time does it end?"], a: fill(timeRow(h2, m2, ap)), steps: e >= 60 ? [`Count on to the next hour: ${hm(h, m)} + ${60 - m} minutes = ${h + 1}:00.`, `${d} − ${60 - m} = ${e - 60} minutes still to add.`, `It ends at ${hm(h2, m2)} ${ap}.`] : [`Add the minutes: ${m} + ${d} = ${e}.`, `It ends at ${hm(h2, m2)} ${ap}.`], ans: `${hm(h2, m2)} ${ap}` };
      }
    } },
    { n: "Order durations", d: "Shortest to longest", h: "Change them all into minutes. 1 hour is 60 minutes.", g() {
      let it; do { it = sample(DUR, 3); } while (new Set(it.map((x) => x[1])).size < 3 || !it.some((x) => !/^\d+ minutes$/.test(x[0])));
      const ans = [0, 1, 2].sort((x, y) => it[x][1] - it[y][1]), sm = (t) => `<span style="font-size:1.1rem">${t}</span>`;
      return { p: ["Put the lengths of time in order from shortest to longest."], a: order(it.map((x) => sm(x[0])), ans, ["shortest", "longest"]), steps: [...it.filter((x) => !/^\d+ minutes$/.test(x[0])).map((x) => `${x[0][0].toUpperCase() + x[0].slice(1)} = ${x[1]} minutes.`), `Shortest to longest: ${ans.map((i) => it[i][0]).join(", ")}.`] };
    } },
    { n: "Count back in time", d: "When did it start?", h: "Count back to the o'clock first. Then count back the minutes that are left.", g() {
      const h = R(7, 9), m = R(4, 16), w = R(m + 5, m + 25), m2 = 60 + m - w, name = pick(NAMES), c = (hh, mm) => clock(hh, mm, { col: C.sky });
      return { p: [`It takes ${name} ${w} minutes to walk to school.`, `${name} arrives at school at ${timeWords(h, m)}.`, `What time does ${name} leave home?`], pic: c(h, m), pic2: c(h - 1, m2), a: fill(timeRow(h - 1, m2)), steps: [`Count back ${m} minutes to ${h} o'clock.`, `${w} − ${m} = ${w - m} more minutes to count back.`, `60 − ${w - m} = ${m2}, so ${name} leaves at ${hm(h - 1, m2)}.`], ans: hm(h - 1, m2) };
    } },
    { n: "Calendars", d: "True or false?", h: "Find the date on the calendar and look at the top of its column.", g() {
      const start = R(0, 6), days = pick([28, 30, 30, 31, 31]), dayOf = (n) => (start + n - 1) % 7, v = R(0, 3), yes = Math.random() < 0.5;
      let s, t, why;
      if (v === 0) { const d = R(0, 6), cnt = range(1, days).filter((n) => dayOf(n) === d).length, say = yes ? cnt : cnt === 5 ? 4 : 5; s = `There are ${say} ${DAYNAMES[d]}s in this month.`; t = say === cnt; why = [`Count the dates in the ${DAYS[d]} column.`, `There are ${cnt} ${DAYNAMES[d]}s.`]; }
      else if (v === 1) { const n = R(8, days), d = yes ? dayOf(n) : (dayOf(n) + R(1, 6)) % 7; s = `The ${nth(n)} day of the month is a ${DAYNAMES[d]}.`; t = d === dayOf(n); why = [`Find ${n} on the calendar.`, `It is in the ${DAYS[dayOf(n)]} column, so the ${nth(n)} is a ${DAYNAMES[dayOf(n)]}.`]; }
      else if (v === 2) { const real = (dayOf(days) + 1) % 7, d = yes ? real : (real + R(1, 6)) % 7; s = `The first day of the next month will be a ${DAYNAMES[d]}.`; t = d === real; why = [`The last day, the ${nth(days)}, is a ${DAYNAMES[dayOf(days)]}.`, `The next day is a ${DAYNAMES[real]}.`]; }
      else { const mo = yes ? pick(MONTHS[days]) : pick(MONTHS[pick([28, 30, 31].filter((x) => x !== days))]); s = `This month could be ${mo}.`; t = MONTHS[days].includes(mo); why = [`This month has ${days} days.`, `${mo} has ${Object.keys(MONTHS).find((k) => MONTHS[k].includes(mo))} days${mo === "February" ? " (29 in a leap year)" : ""}.`]; }
      return { p: ["Is the statement true or false?", `"${s}"`], pic: calendar(start, days), a: choice(["true", "false"], t ? 0 : 1, 2), steps: [...why, `The statement is ${t ? "true" : "false"}.`] };
    } },
    { n: "Earliest time", d: "Which comes first in the day?", h: "am times come before pm times. Then compare the hours and minutes.", g() {
      const h = R(1, 11), ms = sample([0, 5, 10, 15, 25, 30, 40, 50, 55], 3), mix = Math.random() < 0.5, ap = pick(["am", "pm"]), lo = Math.min(...ms);
      const ts = ms.map((m) => ({ s: `${hm(h, m)} ${mix && m === lo ? "pm" : mix ? "am" : ap}`, v: m + (mix && m === lo ? 720 : 0) })), best = ts.reduce((a, b) => (b.v < a.v ? b : a));
      return { p: ["Which is the earliest time of day?"], a: choice(ts.map((t) => t.s), ts.indexOf(best), 3), steps: mix ? ["am times are in the morning, so they come before pm times.", `Compare the two am times: ${best.s} has fewer minutes past ${h}.`, `The earliest is ${best.s}.`] : [`They are all ${ap} and all start with ${h}.`, "Compare the minutes. The fewest minutes is the earliest.", `The earliest is ${best.s}.`] };
    } },
    { n: "Tell the time to the minute", d: "Read the clock", h: "Count round in 5s to the number before the long hand. Then count the small marks.", g() {
      const h = R(1, 12), m = R(10, 58), five = 5 * Math.floor(m / 5);
      return { p: ["What time does the clock show?"], pic: clock(h, m, { roman: Math.random() < 0.3 }), a: fill(timeRow(h, m)), steps: [`The short hand is past ${h}${m > 35 ? `, heading for ${(h % 12) + 1}` : ""}, so the hour is ${h}.`, m % 5 ? `The long hand: count in 5s to ${five}, then ${m - five} more small mark${m - five > 1 ? "s" : ""}. That is ${m} minutes.` : `The long hand: count in 5s to ${m} minutes.`, `The time is ${hm(h, m)}.`], ans: hm(h, m) };
    } },
  ],
});


/* Shape; Statistics */
const seg = (pts) => pts.map(([a, b, c, d]) => ln(a, b, c, d, "var(--ink)", 12, 'stroke-linecap="round"')).join("");
const LETTERS = {
  N: { s: seg([[25, 90, 25, 10], [25, 10, 75, 90], [75, 90, 75, 10]]), par: 1, perp: 0, why: "N has two upright lines that never meet" },
  Z: { s: seg([[20, 10, 80, 10], [80, 10, 20, 90], [20, 90, 80, 90]]), par: 1, perp: 0, why: "Z has a top line and a bottom line that never meet" },
  L: { s: seg([[28, 10, 28, 90], [28, 90, 80, 90]]), par: 0, perp: 1, why: "the two lines of L meet at a right angle" },
  T: { s: seg([[15, 10, 85, 10], [50, 10, 50, 90]]), par: 0, perp: 1, why: "the two lines of T meet at a right angle" },
  V: { s: seg([[15, 10, 50, 90], [50, 90, 85, 10]]), par: 0, perp: 0 },
  Y: { s: seg([[15, 10, 50, 50], [85, 10, 50, 50], [50, 50, 50, 90]]), par: 0, perp: 0 },
  O: { s: `<ellipse cx="50" cy="50" rx="34" ry="40" fill="none" stroke="var(--ink)" stroke-width="12"/>`, par: 0, perp: 0 },
};
const letterPic = (k) => svg(100, 100, LETTERS[k].s, "A capital letter", 110);
const HV = [ // shape, horizontal lines, vertical lines
  [[[100, 30], [180, 170], [20, 170]], 1, 0], [[[30, 30], [30, 170], [170, 170]], 1, 1], [[[25, 50], [175, 50], [175, 150], [25, 150]], 2, 2],
  [[[60, 50], [180, 50], [140, 150], [20, 150]], 2, 0], [[[100, 20], [170, 100], [100, 180], [30, 100]], 0, 0], [[[40, 90], [100, 30], [160, 90], [160, 170], [40, 170]], 1, 2],
  [[[40, 50], [130, 50], [175, 150], [40, 150]], 2, 1], [[[40, 30], [40, 170], [170, 100]], 0, 1], [[[100, 20], [160, 60], [160, 140], [100, 180], [40, 140], [40, 60]], 0, 2],
];
const NUMW = ["no", "one", "two"];
const POLYS = [
  [regular(3, 100, 115, 85), 3], [[[40, 40], [40, 160], [165, 160]], 3], [[[25, 55], [175, 55], [175, 145], [25, 145]], 4], [[[40, 40], [170, 60], [150, 160], [30, 130]], 4], [regular(4, 100, 100, 85), 4],
  [regular(5, 100, 105, 85), 5], [[[30, 60], [120, 30], [170, 100], [120, 170], [30, 140]], 5], [[[40, 90], [100, 30], [160, 90], [160, 170], [40, 170]], 5],
  [regular(6, 100, 100, 85, 0), 6], [[[30, 30], [110, 30], [110, 90], [170, 90], [170, 170], [30, 170]], 6], [[[60, 30], [150, 40], [180, 100], [140, 170], [50, 160], [20, 90]], 6],
  [regular(8, 100, 100, 85, 22.5), 8], [[[30, 30], [90, 30], [90, 70], [170, 70], [170, 130], [110, 130], [110, 170], [30, 170]], 8],
];
const POLYNAME = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 8: "octagon" };
const SCOLS = [C.pink, C.sun, C.sky, "#B7DB8A", "#D9C7EE", "#F4C9A0"];
const dashes = 'stroke-dasharray="8 8"';
const SOLIDS = [
  { n: "cube", f: 6, e: 12, v: 8, s: poly([[60, 90], [190, 90], [190, 220], [60, 220]], C.pink) + poly([[60, 90], [110, 40], [240, 40], [190, 90]], "#F7C3D3") + poly([[190, 90], [240, 40], [240, 170], [190, 220]], "#E77FA2") },
  { n: "cuboid", f: 6, e: 12, v: 8, s: poly([[30, 120], [220, 120], [220, 220], [30, 220]], C.sky) + poly([[30, 120], [70, 80], [260, 80], [220, 120]], "#BFE3F3") + poly([[220, 120], [260, 80], [260, 180], [220, 220]], "#5FAFD6") },
  { n: "triangular prism", f: 5, e: 9, v: 6, s: poly([[150, 200], [260, 150], [210, 60], [100, 110]], "#F5DC7A") + poly([[50, 200], [150, 200], [100, 110]], C.sun) + ln(50, 200, 160, 150, "var(--ink)", 3, dashes) + ln(160, 150, 260, 150, "var(--ink)", 3, dashes) + ln(160, 150, 210, 60, "var(--ink)", 3, dashes) },
  { n: "square-based pyramid", f: 5, e: 8, v: 5, s: poly([[40, 190], [190, 190], [145, 40]], "#B7DB8A") + poly([[190, 190], [250, 140], [145, 40]], "#8CBF55") + ln(40, 190, 100, 140, "var(--ink)", 3, dashes) + ln(100, 140, 250, 140, "var(--ink)", 3, dashes) + ln(100, 140, 145, 40, "var(--ink)", 3, dashes) },
];
const QUADS = {
  square: [[50, 50], [150, 50], [150, 150], [50, 150]], rectangle: [[20, 60], [180, 60], [180, 140], [20, 140]], parallelogram: [[60, 60], [180, 60], [140, 140], [20, 140]],
  trapezium: [[65, 60], [135, 60], [180, 140], [20, 140]], rhombus: [[100, 20], [155, 100], [100, 180], [45, 100]], "right-angled triangle": [[40, 40], [40, 160], [165, 160]], "equilateral triangle": regular(3, 100, 115, 85),
};
const CLUES = [
  { c: ["The sides of the shape are not all equal in length.", "The shape has 4 right angles."], r: "rectangle", w: ["square", "parallelogram", "trapezium"], why: "A rectangle has 4 right angles, with 2 long sides and 2 short sides." },
  { c: ["The shape has 4 equal sides.", "The shape has 4 right angles."], r: "square", w: ["rectangle", "rhombus", "parallelogram"], why: "A square has 4 equal sides and 4 right angles." },
  { c: ["The shape has 4 equal sides.", "The shape has no right angles."], r: "rhombus", w: ["square", "rectangle", "trapezium"], why: "This rhombus has 4 equal sides, but its corners are not square corners." },
  { c: ["The shape has exactly 1 pair of equal sides.", "The shape has no right angles."], r: "trapezium", w: ["square", "rectangle", "parallelogram"], why: "This trapezium has two equal sloping sides and no square corners." },
  { c: ["The shape has 3 sides.", "The shape has 1 right angle."], r: "right-angled triangle", w: ["equilateral triangle", "square", "rectangle"], why: "A right-angled triangle has 3 sides and one square corner." },
];
const DIRS = ["up", "right", "down", "left"];
const arrowAt = (cx, cy, rot, col, label) => `<g transform="rotate(${rot} ${cx} ${cy})">${poly([[cx, cy - 80], [cx + 45, cy - 20], [cx + 16, cy - 20], [cx + 16, cy + 75], [cx - 16, cy + 75], [cx - 16, cy - 20], [cx - 45, cy - 20]], col)}</g>` + tx(cx, cy + 135, label, 40);

addTest({
  id: "shape", o: 11, name: "Shape",
  blurb: "Lines, angles and turns, measuring, and the properties of 2-D and 3-D shapes.",
  skills: [
    { n: "Parallel and perpendicular", d: "Lines in letters", h: "Parallel lines never meet. Perpendicular lines meet at a right angle.", g() {
      const par = Math.random() < 0.5, good = pick(par ? ["N", "Z"] : ["L", "T"]), bad = sample(["V", "Y", "O", ...(par ? ["L", "T"] : ["N", "Z"])], 3);
      return { p: [`Which letter has ${par ? "parallel" : "perpendicular"} lines?`], a: mc(letterPic(good), bad.map(letterPic), 4), steps: [par ? "Parallel lines stay the same distance apart and never meet." : "Perpendicular lines meet at a right angle, like a square corner.", `The answer is ${good}: ${LETTERS[good].why}.`] };
    } },
    { n: "Horizontal and vertical", d: "Lines in shapes", h: "Horizontal lines go straight across. Vertical lines go straight up and down.", g() {
      const set = sample(HV, 4), [pts, h, v] = set[0], cols = shuffle(SCOLS);
      return { p: [`Which shape has ${NUMW[h]} horizontal line${h === 1 ? "" : "s"} and ${NUMW[v]} vertical line${v === 1 ? "" : "s"}?`], a: mc(shapeBox(pts, cols[0]), set.slice(1).map((s, i) => shapeBox(s[0], cols[i + 1])), 4), steps: ["Horizontal lines go straight across, like the horizon.", "Vertical lines go straight up and down.", "Sloping lines are neither. The right shape is shown in green."] };
    } },
    { n: "Angles", d: "Compare with a right angle", h: "A right angle is a square corner. Is this angle narrower or wider?", g() {
      const type = R(0, 2), ang = type === 0 ? R(5, 14) * 5 : type === 1 ? 90 : R(22, 32) * 5, t0 = R(0, 23) * 15, pt = (t, r) => [150 + r * Math.cos((t * Math.PI) / 180), 150 - r * Math.sin((t * Math.PI) / 180)], [x1, y1] = pt(t0, 125), [x2, y2] = pt(t0 + ang, 125), sm = (t) => `<span style="font-size:1.05rem">${t}</span>`;
      return { p: ["Is this angle less than, equal to or greater than a right angle?"], pic: svg(300, 300, ln(150, 150, x1, y1, "var(--ink)", 7, 'stroke-linecap="round"') + ln(150, 150, x2, y2, "var(--ink)", 7, 'stroke-linecap="round"') + `<circle cx="150" cy="150" r="9" fill="var(--accent)"/>`, "Two lines meeting at a point to make an angle", 250), a: choice([sm("less than a right angle"), sm("a right angle"), sm("greater than a right angle")], type, 3), steps: ["A right angle is a square corner, like the corner of a page.", ["This angle is narrower than a square corner.", "This angle fits a square corner exactly.", "This angle is wider than a square corner."][type], `It is ${["less than", "equal to", "greater than"][type]} a right angle.`], ans: ["less than a right angle", "a right angle", "greater than a right angle"][type] };
    } },
    { n: "Turns", d: "Clockwise and anticlockwise", h: "Clockwise is the way the hands of a clock move. Count the quarter turns.", g() {
      const a = R(0, 3), q = R(1, 3), b = (a + q) % 4, cw = Math.random() < 0.5, n = cw ? q : 4 - q, T = ["quarter turn", "half turn", "three-quarter turn"];
      return { p: ["The arrow turns from position A to position B.", `How far has it turned ${cw ? "clockwise" : "anticlockwise"}?`], pic: svg(600, 310, arrowAt(150, 130, a * 90, C.sky, "A") + arrowAt(450, 130, b * 90, C.sun, "B"), "Two arrows labelled A and B pointing in different directions", 460), a: choice(T, n - 1, 3), steps: [`In A the arrow points ${DIRS[a]}. In B it points ${DIRS[b]}.`, `Turning ${cw ? "clockwise" : "anticlockwise"}, count the quarter turns from ${DIRS[a]} to ${DIRS[b]}: ${n}.`, `That is a ${T[n - 1]}.`] };
    } },
    { n: "Measure to the nearest cm", d: "Which centimetre is closest?", h: "Find the two numbers the end is between. Which one is it closer to?", g() {
      const n = R(4, 10), off = pick([-0.4, -0.3, -0.2, 0.2, 0.3, 0.4]), L = n + off, lo = Math.floor(L);
      return { p: ["Measure the pencil to the nearest centimetre."], pic: rulerPic(11, (X) => `<rect x="${X(0)}" y="14" width="${X(L) - X(0) - 60}" height="44" fill="${C.leaf}" stroke="${INK}" stroke-width="3"/>` + poly([[X(L) - 60, 14], [X(L), 36], [X(L) - 60, 58]], "#F2D0A4", 3)), a: fill([B(n, 2), "cm"]), steps: [`The pencil ends between ${lo} cm and ${lo + 1} cm.`, `It is closer to ${n} cm.`, `To the nearest centimetre, the pencil is ${n} cm long.`] };
    } },
    { n: "Measure in cm and mm", d: "Use the small marks", h: "Count the whole centimetres. Then count the small marks after the last one.", g() {
      const c = R(2, 7), m = R(1, 9);
      return { p: ["How long is the line?"], pic: rulerPic(8, (X) => ln(X(0), 44, X(c + m / 10), 44, "var(--accent)", 12)), a: fill([B(c, 1), "cm and", B(m, 1), "mm"]), steps: [`The line goes past the ${c} cm mark.`, `Count the small marks after ${c}: there are ${m}. Each small mark is 1 mm.`, `The line is ${c} cm and ${m} mm long.`] };
    } },
    { n: "Name 2-D shapes", d: "Count the sides", h: "Count the straight sides of each shape.", g() {
      const n = pick([4, 5, 6, 6, 8]), yes = sample(POLYS.filter((p) => p[1] === n), 2), no = sample(POLYS.filter((p) => p[1] !== n), 3), opts = shuffle([...yes, ...no]), cols = shuffle(SCOLS);
      return { p: [`Which shapes are ${POLYNAME[n]}s?`], a: picks(opts.map((o, i) => shapeBox(o[0], cols[i])), opts.map((o, i) => (o[1] === n ? i : -1)).filter((i) => i >= 0), 5), steps: [`A${n === 8 ? "n" : ""} ${POLYNAME[n]} has ${n} straight sides.`, "Count the sides of each shape. The sides do not have to be the same length.", `Two of the shapes have ${n} sides. They are shown in green.`] };
    } },
    { n: "3-D shapes", d: "Faces, edges and vertices", h: "Faces are the flat surfaces. Edges are where two faces meet. Vertices are the corners.", g() {
      const s = pick(SOLIDS), given = R(0, 2), parts = [["Faces", s.f], ["Edges", s.e], ["Vertices", s.v]];
      return { p: [`Complete the facts about a ${s.n}.`], pic: svg(300, 240, s.s, `A ${s.n}`, 240), a: fill(...parts.map(([nm, v], i) => (i === given ? [`${nm}: ${v}`] : [`${nm}:`, B(v, 2)]))), steps: [`Faces are the flat surfaces. A ${s.n} has ${s.f}.`, `Edges are where two faces meet. It has ${s.e}.`, `Vertices are the corners. It has ${s.v}.`], ans: `${s.f} faces, ${s.e} edges and ${s.v} vertices` };
    } },
    { n: "Shape clues", d: "Which shape is it?", h: "Check each clue against every shape.", g() {
      const q = pick(CLUES), cols = shuffle(SCOLS);
      return { p: ["Which shape matches both clues?", ...q.c.map((c) => `<span style="font-size:.8em;color:var(--ink);font-family:var(--body);font-weight:500">• ${c}</span>`)], a: mc(shapeBox(QUADS[q.r], cols[0]), q.w.map((k, i) => shapeBox(QUADS[k], cols[i + 1])), 4), steps: ["Check the first clue against each shape, then the second.", q.why, `The shape is the ${q.r}.`], ans: `the ${q.r}` };
    } },
  ],
});

/* ---------- statistics data ---------- */
function pictoData(kind) {
  const names = kind === "farm" ? ["sheep", "goats", "cows", "chickens"] : ["apple juice", "orange juice", "milk", "water"], key = kind === "farm" ? 10 : 2;
  const counts = sample([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6], 4);
  return { names, key, counts, vals: counts.map((c) => c * key), sym: kind === "farm" ? "star" : "dot", col: kind === "farm" ? C.sun : C.sky, unit: kind === "farm" ? "animals" : "children",
    pic(hide) { return keyLine(this.sym, this.col, `${key} ${this.unit}`) + pictogram(names.map((n, i) => [n, i === hide ? 0 : counts[i]]), this.sym, this.col); } };
}
const halfStep = (d, c) => (c % 1 ? [`${Math.floor(c)} whole symbols = ${Math.floor(c)} × ${d.key} = ${Math.floor(c) * d.key}.`, `Half a symbol = ${d.key / 2}.`, `${Math.floor(c) * d.key} + ${d.key / 2} = ${c * d.key}.`] : [`${c} symbols = ${c} × ${d.key} = ${c * d.key}.`]);
function chartData() {
  const sports = Math.random() < 0.5, labels = sports ? sample(["football", "tennis", "netball", "rugby", "cricket", "running"], 4) : ["Mon", "Tue", "Wed", "Thur", "Fri"], step = sports ? 2 : 5, top = sports ? 16 : 30;
  const vals = sample(sports ? range(3, 16) : [5, 10, 15, 20, 25, 30], labels.length);
  return { sports, labels, step, top, vals, yl: "number of children", xl: sports ? "sport" : "day", what: sports ? "chose" : "went to breakfast club on", pic(hide) { return barChart(labels, vals.map((v, i) => (i === hide ? null : v)), step, top, this.yl, this.xl); } };
}

addTest({
  id: "statistics", o: 12, name: "Statistics",
  blurb: "Reading pictograms, bar charts and tables, and answering questions about the data.",
  skills: [
    { n: "Read a pictogram", d: "Use the key", h: "Look at the key. What is one symbol worth? What is half a symbol worth?", g() {
      const d = pictoData(pick(["farm", "drinks"])), i = R(0, 3);
      return { p: [d.unit === "animals" ? "The pictogram shows the animals on a farm." : "The pictogram shows the favourite drinks of a class.", d.unit === "animals" ? `How many ${d.names[i]} are there?` : `How many children chose ${d.names[i]}?`], pic: d.pic(), a: fill([B(d.vals[i])]), steps: [`The key says one symbol = ${d.key} ${d.unit}.`, ...halfStep(d, d.counts[i])] };
    } },
    { n: "Compare with a pictogram", d: "How many more? How many altogether?", h: "Work out each row first. Then compare or add.", g() {
      const d = pictoData("farm"), [i, j] = sample([0, 1, 2, 3], 2).sort((x, y) => d.vals[y] - d.vals[x]);
      if (Math.random() < 0.6) return { p: ["The pictogram shows the animals on a farm.", `How many more ${d.names[i]} are there than ${d.names[j]}?`], pic: d.pic(), a: fill([B(d.vals[i] - d.vals[j])]), steps: [`${d.names[i]}: ${d.vals[i]}. ${d.names[j]}: ${d.vals[j]}.`, `${d.vals[i]} − ${d.vals[j]} = ${d.vals[i] - d.vals[j]}.`] };
      return { p: ["The pictogram shows the animals on a farm.", "How many animals are there altogether?"], pic: d.pic(), a: fill([B(sum(d.vals))]), steps: [d.names.map((n, k) => `${n}: ${d.vals[k]}`).join(", ") + ".", `${d.vals.join(" + ")} = ${sum(d.vals)}.`] };
    } },
    { n: "Draw a pictogram row", d: "How many symbols?", h: "Divide by what one symbol is worth. An odd one out is half a symbol.", g() {
      const d = pictoData("drinks"), n = d.vals[3], w = Math.floor(n / 2), say = (x) => (x % 1 ? `${Math.floor(x)} and a half` : String(x)), right = say(n / 2);
      return { p: ["The pictogram shows the favourite drinks of a class.", `${n} children chose water. How many symbols should be drawn for water?`], pic: d.pic(3), a: mc(right, [n % 2 ? String(w) : say(w + 0.5), String(n), n % 2 ? String(w + 1) : String(w + 1)], 2), steps: [`One symbol = 2 children, so half a symbol = 1 child.`, n % 2 ? `${n} = ${w * 2} + 1, so draw ${w} whole symbols and 1 half symbol.` : `${n} ÷ 2 = ${w}, so draw ${w} whole symbols.`, `Draw ${right} symbols.`] };
    } },
    { n: "Pictogram sentences", d: "Most, least and more than", h: "Work out how many children each row shows.", g() {
      const d = pictoData("drinks"), ord = [0, 1, 2, 3].sort((x, y) => d.vals[y] - d.vals[x]), v = R(0, 2), facts = d.names.map((n, k) => `${n}: ${d.vals[k]}`).join(", ") + ".";
      if (v === 0) return { p: ["The pictogram shows the favourite drinks of a class.", "Which is the most popular drink?"], pic: d.pic(), a: choice(d.names, ord[0], 2), steps: [facts, `${d.names[ord[0]]} has the most, with ${d.vals[ord[0]]} children.`] };
      if (v === 1) return { p: ["The pictogram shows the favourite drinks of a class.", "Which is the least popular drink?"], pic: d.pic(), a: choice(d.names, ord[3], 2), steps: [facts, `${d.names[ord[3]]} has the fewest, with ${d.vals[ord[3]]} children.`] };
      const [i, j] = sample([0, 1, 2, 3], 2).sort((x, y) => d.vals[y] - d.vals[x]), diff = d.vals[i] - d.vals[j];
      return { p: ["The pictogram shows the favourite drinks of a class.", diff === 1 ? `1 more child likes ${d.names[i]} than likes which drink?` : `${diff} more children like ${d.names[i]} than like which drink?`], pic: d.pic(), a: choice(d.names, j, 2), steps: [facts, `${d.names[i]} has ${d.vals[i]}. ${d.vals[i]} − ${diff} = ${d.vals[j]}.`, `${d.names[j]} has ${d.vals[j]}.`] };
    } },
    { n: "Read a bar chart", d: "How tall is the bar?", h: "Look across from the top of the bar to the numbers at the side.", g() {
      const d = chartData(), i = R(0, d.labels.length - 1), v = d.vals[i];
      return { p: [`How many children ${d.what} ${d.labels[i]}?`], pic: d.pic(), a: fill([B(v, 2)]), steps: [`Find the bar for ${d.labels[i]}.`, v % d.step ? `The top of the bar is halfway between ${v - 1} and ${v + 1}.` : `The top of the bar is level with ${v}.`, `The answer is ${v}.`] };
    } },
    { n: "Compare bars", d: "How many more?", h: "Read both bars first. Then subtract.", g() {
      const d = chartData(), [i, j] = sample(range(0, d.labels.length - 1), 2).sort((x, y) => d.vals[y] - d.vals[x]);
      return { p: [`How many more children ${d.what} ${d.labels[i]} than ${d.labels[j]}?`], pic: d.pic(), a: fill([B(d.vals[i] - d.vals[j], 2)]), steps: [`${d.labels[i]}: ${d.vals[i]}. ${d.labels[j]}: ${d.vals[j]}.`, `${d.vals[i]} − ${d.vals[j]} = ${d.vals[i] - d.vals[j]}.`] };
    } },
    { n: "Complete a bar chart", d: "Use the clue", h: "Read the bar you can see. Then use the clue.", g() {
      const labels = sample(["football", "tennis", "netball", "rugby", "cricket", "running"], 4), k = pick([2, 3, 4]), base = R(2, Math.floor(16 / k)), vals = [R(5, 15), base, base * k, R(4, 14)], more = Math.random() < 0.35, extra = R(2, 6), target = more ? base + extra : base * k;
      return { p: [more ? `${labels[2][0].toUpperCase() + labels[2].slice(1)} has ${extra} more votes than ${labels[1]}.` : `${labels[2][0].toUpperCase() + labels[2].slice(1)} has ${k} times as many votes as ${labels[1]}.`, `How tall should the ${labels[2]} bar be?`], pic: barChart(labels, [vals[0], base, null, vals[3]], 2, 16, "number of children", "sport"), a: fill([B(target, 2)]), steps: [`The ${labels[1]} bar shows ${base}.`, more ? `${base} + ${extra} = ${target}.` : `${k} × ${base} = ${target}.`, `The ${labels[2]} bar should go up to ${target}.`] };
    } },
    { n: "Tables", d: "Read and compare", h: "Find the right row and the right column. For altogether, add along the row.", g() {
      const [x, y] = sample(["Cricket", "Swimming", "Netball", "Football", "Tennis"], 2), v = [[R(9, 21), R(9, 21)], [R(9, 21), R(9, 21)]], t = v.map(sum), pic = table(["", "Class 3A", "Class 3B"], [[x, ...v[0]], [y, ...v[1]]]), k = R(0, 2);
      if (k === 0) { const r = R(0, 1), c = R(0, 1); return { p: ["The table shows the sports two classes prefer.", `How many children in Class 3${"AB"[c]} prefer ${[x, y][r].toLowerCase()}?`], pic, a: fill([B(v[r][c], 2)]), steps: [`Find the ${[x, y][r]} row.`, `Look across to the Class 3${"AB"[c]} column.`, `The answer is ${v[r][c]}.`] }; }
      if (k === 1 && t[0] !== t[1]) { const hi = t[0] > t[1] ? 0 : 1, lo = 1 - hi; return { p: ["The table shows the sports two classes prefer.", `How many more children altogether prefer ${[x, y][hi].toLowerCase()} to ${[x, y][lo].toLowerCase()}?`], pic, a: fill([B(t[hi] - t[lo], 2)]), steps: [`${[x, y][hi]}: ${v[hi][0]} + ${v[hi][1]} = ${t[hi]}.`, `${[x, y][lo]}: ${v[lo][0]} + ${v[lo][1]} = ${t[lo]}.`, `${t[hi]} − ${t[lo]} = ${t[hi] - t[lo]}.`] }; }
      const c = R(0, 1);
      return { p: ["The table shows the sports two classes prefer.", `How many children are there in Class 3${"AB"[c]}?`], pic, a: fill([B(v[0][c] + v[1][c], 2)]), steps: [`Add the Class 3${"AB"[c]} column.`, `${v[0][c]} + ${v[1][c]} = ${v[0][c] + v[1][c]}.`] };
    } },
  ],
});


MATHS.years.push({ year: 3, tests: TESTS.slice().sort((a, b) => a.o - b.o) });
})();
(function () {

/* Shared helpers: random numbers, answer builders and all the pictures (inline SVG).
   Each topic file calls addTest({id, o, name, blurb, skills:[{n, d, h, g}]}).
   A skill's g() returns one question as plain data:
   { p:[prompt lines], pic, pic2 (picture once solved), a:answer spec, steps:[...], h (hint, optional) } */
const TESTS = [];
const addTest = (t) => TESTS.push(t);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[R(0, a.length - 1)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const INK = "#12343B";
const C = { sun: "#FFC93C", sky: "#8ECAE6", coral: "#E4572E", green: "#1F8A7D", violet: "#8E6BD1", leaf: "#3FA34D", pink: "#F29CB7", sand: "#FFE9A8" };
const NAMES = ["Eva", "Max", "Kim", "Tom", "Mia", "Ravi", "Aiko", "Sam", "Alex", "Mo", "Rosie", "Amir"];

/* ---------- answer builders ---------- */
const B = (a, n = 3) => ({ a, n });                       // a number box (a may be a list of accepted values)
const F = (n, d) => ({ f: [B(n, 2), B(d, 2)] });          // a fraction with two boxes
const FN = (n, d) => ({ f: [B(n, 2), d] });               // numerator box, fixed denominator
const FD = (n, d) => ({ f: [n, B(d, 2)] });               // fixed numerator, denominator box
const fill = (...rows) => ({ k: "fill", rows });
const choice = (opts, a, cols) => ({ k: "choice", opts, a, cols });
const picks = (opts, a, cols) => ({ k: "pick", opts, a, cols });
const order = (items, a, labels) => ({ k: "order", items, a, labels });
const match = (left, right, map) => ({ k: "match", left, right, map });
// build a shuffled multiple choice from a correct answer and wrong answers
function mc(right, wrong, cols) { const opts = shuffle([right, ...wrong]); return choice(opts, opts.indexOf(right), cols); }
const CMP = ["&lt;", "&gt;", "="];
const cmp = (x, y) => choice(CMP, x < y ? 0 : x > y ? 1 : 2, 3);
const cmpWord = (x, y) => (x < y ? "less than" : x > y ? "greater than" : "equal to");
const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const money = (p) => (p >= 100 ? `£${Math.floor(p / 100)}${p % 100 ? ` and ${p % 100}p` : ""}` : `${p}p`);
const poundRow = (p) => ["£", B(Math.floor(p / 100), 2), "and", B(p % 100, 2), "p"];

/* ---------- drawing basics ---------- */
const svg = (w, h, body, label, maxw) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label || "Picture"}" style="width:100%${maxw ? `;max-width:${maxw}px;margin:0 auto` : ""}">${body}</svg>`;
const tx = (x, y, t, s = 40, fill = "var(--ink)", anchor = "middle") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${anchor}" fill="${fill}">${t}</text>`;
const sfrac = (x, y, n, d, s = 34, fill = "var(--ink)") => tx(x, y - s * 0.22, n, s, fill) + `<line x1="${x - s * 0.55}" y1="${y}" x2="${x + s * 0.55}" y2="${y}" stroke="${fill}" stroke-width="3"/>` + tx(x, y + s * 0.92, d, s, fill);
// text that may be a fraction written "a/b"; y is the text baseline
const lab = (x, y, t, s, fill) => (/^[\d?]+\/\d+$/.test(t) ? sfrac(x, y - s * 0.32, t.split("/")[0], t.split("/")[1], s * 0.95, fill) : tx(x, y, t, s, fill));
const ln = (x1, y1, x2, y2, col = "var(--ink)", w = 4, extra = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" ${extra}/>`;
const big = (t) => `<div class="bignum">${t}</div>`;
const table = (head, rows) => `<div class="scroll"><table class="tbl"><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;

/* ---------- place value ---------- */
const counter = (x, y, v, r = 32) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${{ 100: "#3FA34D", 10: "#FFC93C", 1: "#E4572E" }[v]}" stroke="${INK}" stroke-width="2"/>` + tx(x, y + r * 0.3, v, r * 0.78, v === 10 ? INK : "#fff");
function pvChart(h, t, o) {
  let s = "";
  [["Hundreds", h, 100, "#CFE8C6"], ["Tens", t, 10, "#FFE9A8"], ["Ones", o, 1, "#F8B8A8"]].forEach(([nm, n, v, c], i) => {
    const x = i * 300;
    s += `<rect x="${x + 2}" y="2" width="296" height="64" fill="${c}" stroke="var(--ink)" stroke-width="3"/><rect x="${x + 2}" y="66" width="296" height="296" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + tx(x + 150, 47, nm, 34, INK);
    for (let k = 0; k < n; k++) s += counter(x + 62 + (k % 3) * 88, 116 + Math.floor(k / 3) * 90, v, 34);
  });
  return svg(900, 364, s, "A place value chart with counters in the hundreds, tens and ones columns", 620);
}
function counterSet(list, per = 8) {
  let s = "";
  list.forEach((v, i) => (s += counter(50 + (i % per) * 100, 50 + Math.floor(i / per) * 100, v, 40)));
  return svg(per * 100, Math.ceil(list.length / per) * 100, s, "Place value counters", per * 64);
}
const countersFor = (n) => [...Array(Math.floor(n / 100)).fill(100), ...Array(Math.floor(n / 10) % 10).fill(10), ...Array(n % 10).fill(1)];

/* ---------- number lines, bars, part-whole, columns ---------- */
function numLine({ min, max, step, labels, arrow }) {
  const X = (v) => 60 + (880 * (v - min)) / (max - min), n = Math.round((max - min) / step);
  let s = ln(60, 150, 940, 150);
  for (let i = 0; i <= n; i++) s += ln(X(min + i * step), 130, X(min + i * step), 170);
  labels.forEach(([v, t]) => (s += lab(X(v), 218, String(t), 38, "var(--ink)")));
  if (arrow !== undefined) s += `<rect x="${X(arrow) - 48}" y="6" width="96" height="62" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + ln(X(arrow), 70, X(arrow), 118, C.coral, 6) + `<polygon points="${X(arrow) - 13},112 ${X(arrow) + 13},112 ${X(arrow)},136" fill="${C.coral}"/>`;
  return svg(1000, 250, s, "A number line with an arrow pointing to one of the marks", 760);
}
// rows of cells {w:width share, t:text, c:colour, gap:true to leave a space}
function barModel(rows, maxw = 760) {
  let s = "";
  const full = Math.max(...rows.map((r) => r.reduce((a, c) => a + c.w, 0)));
  rows.forEach((row, r) => {
    let x = 10;
    row.forEach((c) => {
      const w = (980 * c.w) / full;
      if (!c.gap) { s += `<rect x="${x}" y="${10 + r * 100}" width="${w}" height="100" fill="${c.c || "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`; if (c.t !== undefined) s += lab(x + w / 2, 10 + r * 100 + 65, String(c.t), c.s || 42, c.c ? INK : c.col || "var(--ink)"); }
      x += w;
    });
  });
  return svg(1000, rows.length * 100 + 20, s, "A bar model", maxw);
}
function partWhole(w, l, r, unk) {
  const circ = (x, y, t, u, fillc) => `<circle cx="${x}" cy="${y}" r="86" fill="${fillc}" stroke="var(--ink)" stroke-width="5"${u ? ' stroke-dasharray="14 10"' : ""}/>` + lab(x, y + 14, String(t), 38, fillc === C.sun ? INK : "var(--ink)");
  return svg(700, 410, ln(350, 95, 150, 315, "var(--ink)", 5) + ln(350, 95, 550, 315, "var(--ink)", 5) + circ(350, 95, w, unk === "w", unk === "w" ? "var(--surface)" : C.sun) + circ(150, 315, l, unk === "l", "var(--surface)") + circ(550, 315, r, unk === "r", "var(--surface)"), "A part-whole model with one missing number", 470);
}
function column(a, b, op, res, resCol) {
  const cell = 84, cols = 4;
  let s = "";
  const row = (str, y, col) => { str = String(str); for (let i = 0; i < str.length; i++) s += tx((cols - str.length + i) * cell + cell / 2, y, str[i], 56, col || "var(--ink)"); };
  ["H", "T", "O"].forEach((h, i) => (s += tx((i + 1) * cell + cell / 2, 50, h, 36, "var(--muted)")));
  row(a, 140); row(b, 224); s += tx(cell / 2, 224, op, 56);
  s += ln(16, 248, cols * cell - 8, 248, "var(--ink)", 5) + ln(16, 342, cols * cell - 8, 342, "var(--ink)", 5);
  if (res !== undefined) row(res, 316, resCol);
  return svg(cols * cell, 356, s, "A calculation set out in hundreds, tens and ones columns", 290);
}

/* ---------- arrays and groups ---------- */
function dots(r, c, col = C.coral) {
  let s = "";
  for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += `<circle cx="${40 + j * 70}" cy="${40 + i * 70}" r="26" fill="${col}"/>`;
  return svg(c * 70 + 10, r * 70 + 10, s, "An array of counters in rows and columns", Math.min(560, c * 50));
}
function plates(n, per, col = C.leaf) {
  let s = "";
  const w = 220, cols = per <= 4 ? 2 : 3, rows = Math.ceil(per / cols);
  for (let i = 0; i < n; i++) {
    const cx = i * w + w / 2;
    s += `<ellipse cx="${cx}" cy="110" rx="102" ry="96" fill="var(--bg)" stroke="var(--ink)" stroke-width="4"/>`;
    for (let k = 0; k < per; k++) s += `<circle cx="${cx + ((k % cols) - (cols - 1) / 2) * 48}" cy="${110 + (Math.floor(k / cols) - (rows - 1) / 2) * 48}" r="19" fill="${col}"/>`;
  }
  return svg(n * w, 214, s, "Plates with the same number of counters on each", Math.min(760, n * 150));
}
function tensOnes(tens, ones, rows) { // a tens and ones chart with the same counters in each row
  let s = `<rect x="2" y="2" width="496" height="60" fill="#FFE9A8" stroke="var(--ink)" stroke-width="3"/><rect x="498" y="2" width="400" height="60" fill="#F8B8A8" stroke="var(--ink)" stroke-width="3"/>` + tx(250, 44, "Tens", 34, INK) + tx(698, 44, "Ones", 34, INK);
  for (let r = 0; r < rows; r++) {
    const y = 62 + r * 84;
    s += `<rect x="2" y="${y}" width="496" height="84" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><rect x="498" y="${y}" width="400" height="84" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>`;
    for (let k = 0; k < tens; k++) s += counter(48 + k * 66, y + 42, 10, 28);
    for (let k = 0; k < ones; k++) s += counter(544 + k * 66, y + 42, 1, 28);
  }
  return svg(900, 64 + rows * 84, s, "A tens and ones chart with equal rows of counters", 600);
}

/* ---------- fractions ---------- */
function fracBar(d, sh, col = C.coral, maxw = 640) {
  const w = 960 / d;
  let s = "";
  for (let i = 0; i < d; i++) s += `<rect x="${20 + i * w}" y="10" width="${w}" height="120" fill="${sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`;
  return svg(1000, 140, s, "A bar split into equal parts with some parts shaded", maxw);
}
function fracPie(d, sh, col = C.coral, maxw = 250) {
  let s = "";
  for (let i = 0; i < d; i++) {
    const a0 = (2 * Math.PI * i) / d - Math.PI / 2, a1 = (2 * Math.PI * (i + 1)) / d - Math.PI / 2;
    s += `<path d="M150 150 L${150 + 135 * Math.cos(a0)} ${150 + 135 * Math.sin(a0)} A135 135 0 0 1 ${150 + 135 * Math.cos(a1)} ${150 + 135 * Math.sin(a1)} Z" fill="${sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`;
  }
  return svg(300, 300, s, "A circle split into equal parts with some parts shaded", maxw);
}
const shaded = (d, n) => shuffle(range(0, d - 1)).slice(0, n).reduce((a, i) => ((a[i] = 1), a), Array(d).fill(0));
const firstN = (d, n) => range(0, d - 1).map((i) => (i < n ? 1 : 0));
function fracWall(dens) {
  let s = "";
  dens.forEach((d, r) => { for (let i = 0; i < d; i++) s += `<rect x="${10 + (i * 980) / d}" y="${10 + r * 80}" width="${980 / d}" height="80" fill="${[C.sand, "#CFE8C6", "#F8C8D8", C.sky][r % 4]}" stroke="var(--ink)" stroke-width="3"/>` + sfrac(10 + ((i + 0.5) * 980) / d, 10 + r * 80 + 38, 1, d, 26, INK); });
  return svg(1000, dens.length * 80 + 20, s, "A fraction wall", 760);
}

/* ---------- measures ---------- */
function jug(cap, level, step, labels, maxw = 230) {
  const top = 60, bot = 336, Y = (v) => bot - ((bot - top) * v) / cap;
  let s = `<rect x="63" y="${Y(level)}" width="174" height="${bot - Y(level) + 6}" fill="#6BB8E8"/><path d="M60 22 L60 330 Q60 345 75 345 L225 345 Q240 345 240 330 L240 22" fill="none" stroke="var(--ink)" stroke-width="6"/><path d="M240 80 Q300 80 300 135 L300 215 Q300 268 240 268" fill="none" stroke="var(--ink)" stroke-width="6"/>`;
  if (step) for (let v = step; v <= cap; v += step) s += ln(63, Y(v), v % (step * 5) === 0 || step * 5 > cap ? 108 : 90, Y(v), "var(--ink)", 3);
  (labels || []).forEach(([v, t]) => (s += tx(116, Y(v) + 9, t, 25, "var(--ink)", "start")));
  return svg(320, 360, s, "A measuring jug with some water in it", maxw);
}
function dial(total, major, minor, value, fmt) {
  const P = (v, r) => { const a = (2 * Math.PI * v) / total - Math.PI / 2; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; };
  let s = `<circle cx="200" cy="200" r="190" fill="var(--surface)" stroke="${C.violet}" stroke-width="12"/>`;
  for (let v = 0; v < total; v += minor) {
    const M = v % major === 0, [x1, y1] = P(v, 180), [x2, y2] = P(v, M ? 152 : 164);
    s += ln(x1, y1, x2, y2, "var(--ink)", M ? 4 : 2);
    if (M) { const [x, y] = P(v, 118); s += tx(x, y + 9, fmt(v), 25); }
  }
  const [x, y] = P(value, 146);
  s += ln(200, 200, x, y, C.coral, 7, 'stroke-linecap="round"') + `<circle cx="200" cy="200" r="12" fill="var(--ink)"/>`;
  return svg(400, 400, s, "Weighing scales with a pointer on the dial", 300);
}
function rulerPic(maxCm, body, extraH = 0, top = 70) { // a ruler from 0 to maxCm with something drawn above it
  const W = maxCm * 100 + 100, X = (k) => 50 + 100 * k;
  let t = `<rect x="2" y="${top + 2}" width="${W - 4}" height="156" rx="14" fill="#FFD75E" stroke="#C99700" stroke-width="3"/>`;
  for (let i = 0; i <= maxCm * 10; i++) { const x = 50 + 10 * i, len = i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 20; t += ln(x, top + 3, x, top + 3 + len, INK, i % 10 === 0 ? 3 : 1.5); }
  for (let k = 0; k <= maxCm; k++) t += tx(X(k), top + 120, k, 58, INK);
  return svg(W, top + 164 + extraH, body(X) + t, "Something lying above a centimetre ruler", maxCm < 12 ? 760 : 0);
}

/* ---------- money ---------- */
function coins(list, per = 6, maxw) {
  const st = (v) => (v >= 100 ? ["#E8C24A", "#A87A12"] : v >= 5 ? ["#D5DBDF", "#7F8C93"] : ["#C97B4A", "#8A4B25"]);
  let s = "", x = 0, y = 0;
  const W = per * 130;
  list.forEach((v) => {
    const w = v >= 500 ? 250 : 130;
    if (x + w > W) { x = 0; y += 130; }
    if (v >= 500) s += `<rect x="${x + 8}" y="${y + 18}" width="234" height="94" rx="8" fill="${v === 500 ? "#9AD4C8" : v === 1000 ? "#F2B872" : "#C9B3EA"}" stroke="${INK}" stroke-width="3"/>` + tx(x + 125, y + 82, "£" + v / 100, 46, INK);
    else { const r = v === 200 ? 58 : v === 100 || v === 50 ? 52 : v === 2 || v === 10 ? 46 : v === 20 ? 42 : 38, [f, b] = st(v); s += `<circle cx="${x + 65}" cy="${y + 65}" r="${r}" fill="${f}" stroke="${b}" stroke-width="5"/>` + tx(x + 65, y + 65 + r * 0.24, v >= 100 ? "£" + v / 100 : v + "p", r * 0.66, INK); }
    x += w;
  });
  return svg(W, y + 130, s, "Money: " + list.map((v) => (v >= 100 ? "£" + v / 100 : v + "p")).join(", "), maxw || per * 86);
}
// split an amount in pence into notes and coins, largest first
function coinsFor(p, kinds = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1]) { const out = []; kinds.forEach((k) => { while (p >= k) { out.push(k); p -= k; } }); return out; }

/* ---------- time ---------- */
const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
function clock(h, m, o = {}) {
  let s = `<circle cx="150" cy="150" r="142" fill="var(--surface)" stroke="${o.col || C.green}" stroke-width="10"/>`;
  for (let i = 0; i < 60; i++) { const a = (i * 6 * Math.PI) / 180, r1 = i % 5 ? 126 : 118; s += ln(150 + 134 * Math.sin(a), 150 - 134 * Math.cos(a), 150 + r1 * Math.sin(a), 150 - r1 * Math.cos(a), "var(--ink)", i % 5 ? 1.5 : 3.5); }
  for (let i = 0; i < 12; i++) { const a = (i * 30 * Math.PI) / 180; s += tx(150 + 96 * Math.sin(a), 150 - 96 * Math.cos(a) + (o.roman ? 7 : 9), o.roman ? ROMAN[i] : i || 12, o.roman ? 19 : 26); }
  const ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180, ma = (m * 6 * Math.PI) / 180;
  s += ln(150, 150, 150 + 62 * Math.sin(ha), 150 - 62 * Math.cos(ha), "var(--ink)", 9, 'stroke-linecap="round"') + ln(150, 150, 150 + 104 * Math.sin(ma), 150 - 104 * Math.cos(ma), C.coral, 5, 'stroke-linecap="round"') + `<circle cx="150" cy="150" r="8" fill="var(--ink)"/>`;
  return svg(300, 300, s, "An analogue clock", o.maxw || 230);
}
const hm = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
function timeWords(h, m) {
  const nx = (h % 12) + 1;
  if (m === 0) return `${h} o'clock`;
  if (m === 15) return `quarter past ${h}`;
  if (m === 30) return `half past ${h}`;
  if (m === 45) return `quarter to ${nx}`;
  return m < 30 ? `${m} minute${m === 1 ? "" : "s"} past ${h}` : `${60 - m} minute${m === 59 ? "" : "s"} to ${nx}`;
}
const DAYS = ["Mon", "Tue", "Wed", "Thur", "Fri", "Sat", "Sun"];
const DAYNAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
function calendar(start, days) {
  let s = "";
  DAYS.forEach((d, i) => (s += `<rect x="${i * 100 + 2}" y="2" width="100" height="60" fill="${C.violet}" stroke="var(--ink)" stroke-width="2"/>` + tx(i * 100 + 52, 43, d, 30, "#fff")));
  const rows = Math.ceil((start + days) / 7);
  for (let r = 0; r < rows; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c - start + 1; s += `<rect x="${c * 100 + 2}" y="${62 + r * 62}" width="100" height="62" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>` + (n >= 1 && n <= days ? tx(c * 100 + 52, 62 + r * 62 + 43, n, 30) : ""); }
  return svg(704, 64 + rows * 62, s, "A calendar page for one month", 560);
}

/* ---------- shapes ---------- */
const poly = (pts, fillc, sw = 4) => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fillc}" stroke="var(--ink)" stroke-width="${sw}" stroke-linejoin="round"/>`;
const regular = (n, cx, cy, r, rot = -90) => range(0, n - 1).map((i) => [+(cx + r * Math.cos(((rot + (360 * i) / n) * Math.PI) / 180)).toFixed(1), +(cy + r * Math.sin(((rot + (360 * i) / n) * Math.PI) / 180)).toFixed(1)]);
const shapeBox = (pts, fillc, label) => svg(200, 200, poly(pts, fillc), label || "A flat shape", 150);

/* ---------- statistics ---------- */
function pictogram(rows, sym, col) { // rows: [name, number of symbols (halves allowed)]
  const one = (x, y, half) => (sym === "star"
    ? `<polygon points="${regular(5, x, y, 26).map((p, i, a) => { const q = regular(5, x, y, 11, -54)[i]; return p.join(",") + " " + q.join(","); }).join(" ")}" fill="${col}" stroke="${INK}" stroke-width="2" ${half ? `clip-path="inset(0 50% 0 0)"` : ""}/>`
    : `<circle cx="${x}" cy="${y}" r="24" fill="${col}" stroke="${INK}" stroke-width="2" ${half ? `clip-path="inset(0 50% 0 0)"` : ""}/>`);
  let s = "";
  const W = 260 + 62 * Math.max(6, ...rows.map((r) => Math.ceil(r[1])));
  rows.forEach(([name, n], r) => {
    const y = r * 70;
    s += `<rect x="2" y="${y + 2}" width="240" height="70" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><rect x="242" y="${y + 2}" width="${W - 244}" height="70" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + tx(122, y + 49, name, 30);
    for (let k = 0; k < Math.floor(n); k++) s += one(284 + k * 62, y + 37, false);
    if (n % 1) s += one(284 + Math.floor(n) * 62, y + 37, true);
  });
  return svg(W, rows.length * 70 + 4, s, "A pictogram", 620);
}
const keyLine = (sym, col, text) => `<p class="help" style="text-align:center;font-size:1.1rem;color:var(--ink)"><b>Key</b> <svg viewBox="0 0 60 60" style="display:inline-block;width:34px;vertical-align:middle" aria-hidden="true">${sym === "star" ? `<polygon points="${regular(5, 30, 32, 26).map((p, i) => p.join(",") + " " + regular(5, 30, 32, 11, -54)[i].join(",")).join(" ")}" fill="${col}" stroke="${INK}" stroke-width="2"/>` : `<circle cx="30" cy="30" r="24" fill="${col}" stroke="${INK}" stroke-width="2"/>`}</svg> = ${text}</p>`;
function barChart(labels, values, step, top, yl, xl, cols) {
  const H = 400, x0 = 110, y0 = 30, W = Math.max(520, labels.length * 130), Y = (v) => y0 + H - (H * v) / top;
  let s = "";
  for (let v = 0; v <= top; v += step) s += ln(x0, Y(v), x0 + W, Y(v), "var(--line)", 2) + tx(x0 - 14, Y(v) + 10, v, 28, "var(--ink)", "end");
  labels.forEach((l, i) => {
    const bw = W / labels.length, x = x0 + i * bw + bw * 0.22;
    if (values[i] !== null) s += `<rect x="${x}" y="${Y(values[i])}" width="${bw * 0.56}" height="${Y(0) - Y(values[i])}" fill="${(cols || [C.sun, C.sky, C.leaf, C.coral, C.violet, C.pink])[i % 6]}" stroke="var(--ink)" stroke-width="3"/>`;
    s += tx(x0 + i * bw + bw / 2, y0 + H + 40, l, 28);
  });
  s += ln(x0, y0 - 10, x0, y0 + H, "var(--ink)", 4) + ln(x0, y0 + H, x0 + W + 10, y0 + H, "var(--ink)", 4) + tx(x0 + W / 2, y0 + H + 84, xl, 28, "var(--muted)") + `<text x="34" y="${y0 + H / 2}" font-size="28" text-anchor="middle" fill="var(--muted)" transform="rotate(-90 34 ${y0 + H / 2})">${yl}</text>`;
  return svg(x0 + W + 30, y0 + H + 100, s, "A bar chart", 640);
}


/* Shared helpers and pictures. */
const W_ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const W_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const words = (n) => (n < 20 ? W_ONES[n] : W_TENS[Math.floor(n / 10)] + (n % 10 ? "-" + W_ONES[n % 10] : ""));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const coinList = (l) => l.map((v) => (v >= 100 ? "£" + v / 100 : v + "p")).join(" + ");
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const side = (a, b, gap = 40) => `<div style="display:flex;gap:${gap}px;justify-content:center;align-items:flex-end;flex-wrap:wrap">${a}${b}</div>`;
const labelled = (label, pic) => `<div style="text-align:center"><div style="font-family:var(--display);font-weight:600;margin-bottom:6px">${label}</div>${pic}</div>`;
const y2time = (h, m) => { const nx = (h % 12) + 1; return m === 0 ? `${h} o'clock` : m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : m === 45 ? `quarter to ${nx}` : m < 30 ? `${m} past ${h}` : `${60 - m} to ${nx}`; };

/* ---------- number pictures ---------- */
function base10(t, o, scale = 1.25) {
  let s = "";
  for (let i = 0; i < t; i++) { const x = 6 + i * 36; s += `<rect x="${x}" y="6" width="28" height="220" fill="${C.sun}" stroke="${INK}" stroke-width="2"/>`; for (let k = 1; k < 10; k++) s += ln(x, 6 + k * 22, x + 28, 6 + k * 22, INK, 1.5); }
  const ox = 6 + t * 36 + (t ? 22 : 0);
  for (let k = 0; k < o; k++) s += `<rect x="${ox + (k % 3) * 36}" y="${198 - Math.floor(k / 3) * 36}" width="28" height="28" fill="${C.coral}" stroke="${INK}" stroke-width="2"/>`;
  const W = Math.max(70, ox + (o ? Math.min(o, 3) * 36 : 0) + 4);
  return svg(W, 232, s, "Base ten blocks: tens rods and ones cubes", W * scale);
}
function tenFrames(n, col = C.coral, frames) {
  const F = frames || Math.max(1, Math.ceil(n / 10)), per = 3, cw = 44;
  let s = "";
  for (let f = 0; f < F; f++) {
    const fx = 6 + (f % per) * (5 * cw + 24), fy = 6 + Math.floor(f / per) * (2 * cw + 20);
    for (let k = 0; k < 10; k++) { const x = fx + (k % 5) * cw, y = fy + Math.floor(k / 5) * cw; s += `<rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"/>`; if (f * 10 + k < n) s += `<circle cx="${x + cw / 2}" cy="${y + cw / 2}" r="16" fill="${col}"/>`; }
  }
  const cols = Math.min(F, per), rows = Math.ceil(F / per);
  return svg(cols * (5 * cw + 24) - 12, rows * (2 * cw + 20) - 8, s, "Ten frames with counters", cols * 215);
}
function tallySvg(n) {
  let s = "", x = 8;
  const mark = (i) => ln(x + i * 11, 6, x + i * 11, 40, "var(--ink)", 3.5, 'stroke-linecap="round"');
  for (let g = 0; g < Math.floor(n / 5); g++) { for (let i = 0; i < 4; i++) s += mark(i); s += ln(x - 6, 34, x + 39, 12, "var(--ink)", 3.5, 'stroke-linecap="round"'); x += 60; }
  for (let i = 0; i < n % 5; i++) s += mark(i);
  const W = Math.max(40, x + (n % 5) * 11 + 6);
  return `<svg viewBox="0 0 ${W} 46" style="display:inline-block;width:${W * 0.8}px;height:auto;vertical-align:middle" role="img" aria-label="Tally marks">${s}</svg>`;
}

/* ---------- measures ---------- */
function thermo(v, label) {
  const Y = (t) => 400 - t * 11.4;
  let s = `<rect x="84" y="30" width="34" height="392" rx="17" fill="var(--surface)" stroke="var(--ink)" stroke-width="4"/><circle cx="101" cy="425" r="30" fill="${C.coral}" stroke="var(--ink)" stroke-width="4"/><rect x="91" y="${Y(v)}" width="20" height="${420 - Y(v)}" fill="${C.coral}"/>`;
  for (let t = 0; t <= 30; t += 2) s += ln(62, Y(t), 84, Y(t), "var(--ink)", 2.5) + tx(54, Y(t) + 8, t, 22, "var(--ink)", "end");
  s += tx(128, 52, "°C", 24, "var(--ink)", "start");
  if (label) s += tx(101, 20, label, 22);
  return svg(190, 462, s, "A thermometer", 160);
}
function balance(l, r, down) {
  return svg(400, 230, `<g transform="rotate(${down === "l" ? -11 : 11} 200 150)"><rect x="40" y="143" width="320" height="14" rx="6" fill="#B07A3B" stroke="${INK}" stroke-width="2"/><text x="85" y="138" font-size="70" text-anchor="middle">${l}</text><text x="315" y="138" font-size="70" text-anchor="middle">${r}</text></g><polygon points="200,152 165,215 235,215" fill="#D9A04E" stroke="${INK}" stroke-width="3"/>`, "A balance with one object on each side", 340);
}
const emojiPic = (e) => `<div class="emoji" aria-hidden="true">${e}</div>`;

/* ---------- shapes ---------- */
const PAL = [[C.pink, "#F7C3D3", "#E77FA2"], [C.sky, "#BFE3F3", "#5FAFD6"], [C.sun, "#FFE08A", "#E0A800"], ["#B7DB8A", "#D4ECB5", "#8CBF55"], ["#C9B3EA", "#E0D2F5", "#A688D8"], ["#F4A261", "#F9C79A", "#D97E36"]];
const dsh = 'stroke-dasharray="8 8"';
function solidBody(kind, p) {
  const [m, l, d] = PAL[p % 6], k = (a, b, c, e) => ln(a, b, c, e, "var(--ink)", 3, dsh);
  switch (kind) {
    case "cube": return poly([[60, 90], [190, 90], [190, 220], [60, 220]], m) + poly([[60, 90], [110, 40], [240, 40], [190, 90]], l) + poly([[190, 90], [240, 40], [240, 170], [190, 220]], d);
    case "cuboid": return poly([[30, 120], [220, 120], [220, 220], [30, 220]], m) + poly([[30, 120], [70, 80], [260, 80], [220, 120]], l) + poly([[220, 120], [260, 80], [260, 180], [220, 220]], d);
    case "triangular prism": return poly([[150, 200], [260, 150], [210, 60], [100, 110]], l) + poly([[50, 200], [150, 200], [100, 110]], m) + k(50, 200, 160, 150) + k(160, 150, 260, 150) + k(160, 150, 210, 60);
    case "pyramid": return poly([[40, 190], [190, 190], [145, 40]], m) + poly([[190, 190], [250, 140], [145, 40]], d) + k(40, 190, 100, 140) + k(100, 140, 250, 140) + k(100, 140, 145, 40);
    case "cylinder": return `<path d="M80 60 L80 190 A70 24 0 0 0 220 190 L220 60" fill="${m}" stroke="var(--ink)" stroke-width="4"/><ellipse cx="150" cy="60" rx="70" ry="24" fill="${l}" stroke="var(--ink)" stroke-width="4"/>`;
    case "cone": return `<path d="M150 30 L75 195 A75 24 0 0 0 225 195 Z" fill="${m}" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><path d="M75 195 A75 24 0 0 1 225 195" fill="none" stroke="var(--ink)" stroke-width="2.5" ${dsh}/>`;
    case "sphere": return `<circle cx="150" cy="125" r="92" fill="${m}" stroke="var(--ink)" stroke-width="4"/><path d="M58 125 A92 26 0 0 0 242 125" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M58 125 A92 26 0 0 1 242 125" fill="none" stroke="var(--ink)" stroke-width="2.5" ${dsh}/>`;
  }
}
const solidPic = (kind, p, maxw = 210) => svg(300, 240, solidBody(kind, p), "A 3-D shape", maxw);
const FLAT = {
  triangle: { pts: regular(3, 100, 118, 88), n: 3 }, square: { pts: [[30, 30], [170, 30], [170, 170], [30, 170]], n: 4 }, rectangle: { pts: [[15, 55], [185, 55], [185, 145], [15, 145]], n: 4 },
  pentagon: { pts: regular(5, 100, 106, 88), n: 5 }, hexagon: { pts: regular(6, 100, 100, 88, 0), n: 6 }, octagon: { pts: regular(8, 100, 100, 88, 22.5), n: 8 },
};
const flatPic = (name, p, maxw = 170) => svg(200, 200, poly(FLAT[name].pts, PAL[p % 6][0]), "A flat shape", maxw);
// small shapes for patterns: kind, centre x, baseline y, colour
function glyph(kind, x, y, col) {
  const P = (pts) => poly(pts, col, 3);
  switch (kind) {
    case "circle": return `<circle cx="${x}" cy="${y - 34}" r="34" fill="${col}" stroke="var(--ink)" stroke-width="3"/>`;
    case "tri": return P([[x, y - 68], [x + 38, y], [x - 38, y]]);
    case "triDown": return P([[x - 38, y - 68], [x + 38, y - 68], [x, y]]);
    case "square": return P([[x - 33, y - 66], [x + 33, y - 66], [x + 33, y], [x - 33, y]]);
    case "tall": return P([[x - 16, y - 76], [x + 16, y - 76], [x + 16, y], [x - 16, y]]);
    case "wide": return P([[x - 40, y - 30], [x + 40, y - 30], [x + 40, y], [x - 40, y]]);
    case "bigTri": return P([[x, y - 84], [x + 34, y], [x - 34, y]]);
    case "smallTri": return P([[x, y - 30], [x + 22, y], [x - 22, y]]);
  }
}
const glyphPic = (kind, col, maxw = 110) => svg(100, 100, glyph(kind, 50, 92, col), "A shape", maxw);
function patternRow(kinds, cols) {
  let s = "";
  kinds.forEach((k, i) => (s += glyph(k, 55 + i * 100, 96, cols[i])));
  s += `<rect x="${12 + kinds.length * 100}" y="12" width="86" height="86" rx="12" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="9 8"/>` + tx(55 + kinds.length * 100, 72, "?", 46);
  return svg((kinds.length + 1) * 100 + 10, 110, s, "A repeating pattern of shapes with the next one missing", 700);
}

/* ---------- position ---------- */
function emojiGrid(cells, n = 3) { // cells: [[row, col, emoji]]
  let s = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) s += `<rect x="${3 + c * 110}" y="${3 + r * 110}" width="110" height="110" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>`;
  cells.forEach(([r, c, e]) => (s += `<text x="${58 + c * 110}" y="${82 + r * 110}" font-size="68" text-anchor="middle">${e}</text>`));
  return svg(n * 110 + 6, n * 110 + 6, s, "Animals on a grid", 330);
}
function lilyPads(rows, cols, things, arrow, labels) { // things: [[r,c,emoji]], arrow: [r,c1,c2], labels: [[r,c,letter]]
  let s = "";
  const X = (c) => 60 + c * 110, Y = (r) => 60 + r * 110;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<circle cx="${X(c)}" cy="${Y(r)}" r="48" fill="#A8D65A" stroke="#4E8F1E" stroke-width="4"/>`;
  (labels || []).forEach(([r, c, t]) => (s += tx(X(c), Y(r) + 16, t, 44, INK)));
  things.forEach(([r, c, e]) => (s += `<text x="${X(c)}" y="${Y(r) + 22}" font-size="62" text-anchor="middle">${e}</text>`));
  if (arrow) { const [r, c1, c2] = arrow, d = c2 > c1 ? 1 : -1; s += ln(X(c1) + d * 40, Y(r), X(c2) - d * 8, Y(r), INK, 6) + `<polygon points="${X(c2) + d * 12},${Y(r)} ${X(c2) - d * 14},${Y(r) - 15} ${X(c2) - d * 14},${Y(r) + 15}" fill="${INK}"/>`; }
  return svg(cols * 110 + 10, rows * 110 + 10, s, "A grid of lily pads", Math.min(620, cols * 105));
}
const turned = (e, deg, maxw = 150) => svg(200, 200, `<text x="100" y="100" font-size="120" text-anchor="middle" dominant-baseline="central" transform="rotate(${deg} 100 100)">${e}</text>`, "A picture of a toy", maxw);
const arrowAt = (cx, cy, rot, col, label) => `<g transform="rotate(${rot} ${cx} ${cy})">${poly([[cx, cy - 80], [cx + 45, cy - 20], [cx + 16, cy - 20], [cx + 16, cy + 75], [cx - 16, cy + 75], [cx - 16, cy - 20], [cx - 45, cy - 20]], col)}</g>` + tx(cx, cy + 135, label, 40);


/* More shared helpers and pictures. */
const THINGS = [["🍎", "apple"], ["🍌", "banana"], ["🍐", "pear"], ["🍓", "strawberry", "strawberries"], ["🧁", "cake"], ["⭐", "star"], ["🐝", "bee"], ["🐸", "frog"], ["🦆", "duck"], ["🍪", "biscuit"], ["🌸", "flower"], ["🍊", "orange"], ["🎈", "balloon"], ["🚗", "car"], ["🍋", "lemon"], ["🐞", "ladybird"]];
const FRUITS = THINGS.filter((t) => ["apple", "banana", "pear", "strawberry", "orange", "lemon"].includes(t[1]));
const plural = (t) => t[2] || t[1] + "s";
const pl = (n, t) => `${n} ${n === 1 ? t[1] : plural(t)}`;
const an = (w) => (/^[aeiou]/.test(w) ? "an " : "a ") + w;
const ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const small = (pic, w) => (pic.startsWith("<svg") ? pic.replace(/max-width:[\d.]+px/, `max-width:${w}px`) : `<div style="flex:0 1 ${w}px;min-width:0;max-width:${w}px">${pic}</div>`);
const flexPart = (p) => { const m = /^<svg[^>]*max-width:([\d.]+)px/.exec(p); return m ? `<div style="flex:0 1 ${m[1]}px;min-width:0">${p}</div>` : p; };
const flexRow = (parts, gap = 28, align = "center") => `<div style="display:flex;gap:${gap}px;justify-content:center;align-items:${align}">${parts.map(flexPart).join("")}</div>`;
const ring = `<div style="font-size:2.6rem;line-height:1">○</div>`;
const twoNames = () => sample(NAMES, 2);

/* ---------- things to count ---------- */
function emojiList(list, per = 5, size = 62, cross = 0) { // pictures in rows; the last `cross` are crossed out
  const g = size * 1.3, cols = Math.min(list.length, per), rows = Math.ceil(list.length / per);
  let s = "";
  list.forEach((e, i) => {
    const x = g / 2 + (i % per) * g, y = size + Math.floor(i / per) * g;
    s += `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${e}</text>`;
    if (i >= list.length - cross) s += ln(x - size * 0.5, y + size * 0.12, x + size * 0.5, y - size * 0.85, C.coral, 6, 'stroke-linecap="round"');
  });
  return svg(cols * g, rows * g + size * 0.05, s, `${list.length} pictures to count`, Math.min(680, Math.round(cols * g)));
}
const emojiRow = (e, n, per = 5, size = 62, cross = 0) => emojiList(Array(n).fill(e), per, size, cross);
function rowsPic(rows, e) { // rows: [name, how many]; the pictures line up so the rows can be compared
  const g = 62;
  let s = "";
  rows.forEach(([nm, n], r) => { s += tx(8, 52 + r * 80, nm, 34, "var(--ink)", "start"); for (let i = 0; i < n; i++) s += `<text x="${170 + i * g}" y="${56 + r * 80}" font-size="48" text-anchor="middle">${e}</text>`; });
  const W = 150 + Math.max(...rows.map((r) => r[1])) * g;
  return svg(W, rows.length * 80, s, "Two rows of pictures to compare", Math.min(680, W));
}
function platePic(e, n) {
  const cols = Math.min(n, n <= 4 ? 2 : 3), rows = Math.ceil(n / cols);
  let s = `<ellipse cx="150" cy="105" rx="142" ry="98" fill="var(--bg)" stroke="var(--ink)" stroke-width="4"/>`;
  for (let k = 0; k < n; k++) s += `<text x="${150 + ((k % cols) - (cols - 1) / 2) * 74}" y="${105 + (Math.floor(k / cols) - (rows - 1) / 2) * 64 + 19}" font-size="54" text-anchor="middle">${e}</text>`;
  return svg(300, 210, s, `A plate with ${n} things on it`, 200);
}
function groupsPic(counts, col = C.leaf) { // rings with counters in them
  const w = 184;
  let s = "";
  counts.forEach((n, i) => {
    const cx = i * w + w / 2, cols = Math.min(n, n <= 4 ? 2 : 3), rows = Math.ceil(n / cols);
    s += `<ellipse cx="${cx}" cy="96" rx="84" ry="90" fill="var(--bg)" stroke="var(--ink)" stroke-width="4"/>`;
    for (let k = 0; k < n; k++) s += `<circle cx="${cx + ((k % cols) - (cols - 1) / 2) * 44}" cy="${96 + (Math.floor(k / cols) - (rows - 1) / 2) * 44}" r="17" fill="${col}"/>`;
  });
  return svg(counts.length * w, 192, s, "Groups of counters", Math.min(700, counts.length * 132));
}
function frame2(a, b, colA = C.coral, colB = C.sun) { // ten frames with counters in two colours
  const n = a + b, F = Math.max(1, Math.ceil(n / 10)), cw = 44;
  let s = "";
  for (let f = 0; f < F; f++) for (let k = 0; k < 10; k++) {
    const x = 6 + f * (5 * cw + 24) + (k % 5) * cw, y = 6 + Math.floor(k / 5) * cw, i = f * 10 + k;
    s += `<rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"/>`;
    if (i < n) s += `<circle cx="${x + cw / 2}" cy="${y + cw / 2}" r="16" fill="${i < a ? colA : colB}" stroke="${INK}" stroke-width="1.5"/>`;
  }
  return svg(F * (5 * cw + 24) - 12, 2 * cw + 12, s, "Ten frames with counters in two colours", F * 215);
}
function framesGrid(n, col = C.coral, per = 2, F) { // ten frames laid out `per` to a row
  F = F || Math.max(1, Math.ceil(n / 10));
  const cw = 44;
  let s = "";
  for (let f = 0; f < F; f++) for (let k = 0; k < 10; k++) {
    const x = 6 + (f % per) * (5 * cw + 24) + (k % 5) * cw, y = 6 + Math.floor(f / per) * (2 * cw + 20) + Math.floor(k / 5) * cw;
    s += `<rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"/>`;
    if (f * 10 + k < n) s += `<circle cx="${x + cw / 2}" cy="${y + cw / 2}" r="16" fill="${col}"/>`;
  }
  const cols = Math.min(F, per), rows = Math.ceil(F / per);
  return svg(cols * (5 * cw + 24) - 12, rows * (2 * cw + 20) - 8, s, "Ten frames with counters", cols * 215);
}
function numTrack(cells) { // null leaves an empty box
  let s = "";
  cells.forEach((c, i) => { s += `<rect x="${3 + i * 100}" y="3" width="100" height="100" fill="${c === null ? "var(--bg)" : "var(--surface)"}" stroke="var(--ink)" stroke-width="4"/>`; if (c !== null) s += tx(53 + i * 100, 70, c, 46); });
  return svg(cells.length * 100 + 6, 106, s, "A number track with some numbers missing", Math.min(720, cells.length * 92));
}
function hundredPart(start, rows, blanks) { // rows of ten from a hundred square; blanks: {number: letter}
  let s = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < 10; c++) {
    const n = start + r * 10 + c, x = 3 + c * 70, y = 3 + r * 70, bl = blanks[n];
    s += `<rect x="${x}" y="${y}" width="70" height="70" fill="${bl ? "var(--bg)" : "var(--surface)"}" stroke="var(--ink)" stroke-width="3"/>` + (bl ? tx(x + 35, y + 47, bl, 34, C.coral) : tx(x + 35, y + 46, n, 30));
  }
  return svg(706, rows * 70 + 6, s, "Part of a hundred square with two numbers missing", 660);
}
function numLineMarks(min, max, marks) { // a number line with lettered arrows
  const X = (v) => 60 + (880 * (v - min)) / (max - min);
  let s = ln(60, 150, 940, 150);
  for (let v = min; v <= max; v++) s += ln(X(v), 130, X(v), 170);
  s += tx(X(min), 218, min, 38) + tx(X(max), 218, max, 38);
  marks.forEach(([v, t]) => (s += `<circle cx="${X(v)}" cy="42" r="34" fill="${C.sun}" stroke="${INK}" stroke-width="3"/>` + tx(X(v), 56, t, 38, INK) + ln(X(v), 78, X(v), 118, C.coral, 6) + `<polygon points="${X(v) - 13},112 ${X(v) + 13},112 ${X(v)},136" fill="${C.coral}"/>`));
  return svg(1000, 250, s, "A number line with lettered arrows", 760);
}
function domino(a, b) {
  const P = [[], [[1, 1]], [[0, 0], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 0], [2, 0], [0, 2], [2, 2]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]];
  const half = (n, oy) => P[n].map(([c, r]) => `<circle cx="${45 + c * 35}" cy="${oy + 40 + r * 35}" r="13" fill="var(--ink)"/>`).join("");
  return svg(160, 310, `<rect x="5" y="5" width="150" height="300" rx="18" fill="var(--surface)" stroke="var(--ink)" stroke-width="5"/>` + ln(15, 155, 145, 155, C.coral, 4) + half(a, 5) + half(b, 155), `A domino with ${a} dots and ${b} dots`, 110);
}

/* ---------- length, mass and capacity ---------- */
function towers(hs, labels, cols) { // towers of cubes standing on a line
  const u = 40, H = Math.max(...hs) * u + 62, W = hs.length * 150;
  let s = ln(0, H - 46, W, H - 46, "var(--ink)", 4);
  hs.forEach((h, i) => { const x = 55 + i * 150; for (let k = 0; k < h; k++) s += `<rect x="${x}" y="${H - 48 - (k + 1) * u}" width="${u}" height="${u}" fill="${cols[i % cols.length]}" stroke="${INK}" stroke-width="2.5"/>`; s += tx(x + u / 2, H - 8, labels[i], 34); });
  return svg(W, H, s, "Towers of cubes", hs.length * 130);
}
function cubeTall(items) { // items: [emoji, height in cubes]; each object stands next to a tower of cubes
  const u = 40, H = Math.max(...items.map((i) => i[1])) * u + 14;
  let s = "", x = 20;
  items.forEach(([e, h]) => {
    for (let k = 0; k < h; k++) s += `<rect x="${x}" y="${H - 8 - (k + 1) * u}" width="${u}" height="${u}" fill="${C.leaf}" stroke="${INK}" stroke-width="2.5"/>`;
    const fs = h * u * 0.88;
    s += `<text x="${x + u + 14 + fs * 0.55}" y="${H - 8 - h * u * 0.12}" font-size="${fs}" text-anchor="middle">${e}</text>`;
    x += u + 14 + fs * 1.1 + 40;
  });
  return svg(x - 20, H, ln(0, H - 6, x - 20, H - 6, "var(--ink)", 4) + s, "Objects standing next to towers of cubes", Math.min(620, x - 20));
}
function sizePair(e1, s1, e2, s2) { // two pictures of different heights on the ground
  return svg(520, 240, ln(0, 226, 520, 226, "var(--ink)", 4) + `<text x="140" y="${222 - s1 * 0.1}" font-size="${s1}" text-anchor="middle">${e1}</text><text x="380" y="${222 - s2 * 0.1}" font-size="${s2}" text-anchor="middle">${e2}</text>`, "Two things of different heights", 420);
}
function sticks(lens, vert, cols) { // lettered sticks; vert: standing up, else lying down
  const n = lens.length, L = "ABCD";
  let s = "";
  if (vert) { s = ln(0, 300, n * 130, 300, "var(--ink)", 4); lens.forEach((l, i) => (s += `<rect x="${45 + i * 130}" y="${298 - l * 30}" width="40" height="${l * 30}" rx="8" fill="${cols[i]}" stroke="${INK}" stroke-width="3"/>` + tx(65 + i * 130, 344, L[i], 36))); return svg(n * 130, 354, s, "Sticks of different heights", n * 115); }
  lens.forEach((l, i) => (s += tx(22, 48 + i * 74, L[i], 36) + `<rect x="60" y="${18 + i * 74}" width="${l * 56}" height="38" rx="8" fill="${cols[i]}" stroke="${INK}" stroke-width="3"/>`));
  return svg(70 + Math.max(...lens) * 56, n * 74, s, "Sticks of different lengths", 560);
}
function unitBar(n, col, unit) { // an object n units long lying above a row of cubes or paper clips
  const u = 64;
  let s = `<rect x="4" y="6" width="${n * u}" height="44" rx="${unit === "clip" ? 22 : 8}" fill="${col}" stroke="${INK}" stroke-width="3"/>`;
  for (let k = 0; k < n; k++) s += unit === "clip" ? `<rect x="${9 + k * u}" y="72" width="${u - 10}" height="26" rx="13" fill="none" stroke="${INK}" stroke-width="4"/><rect x="${17 + k * u}" y="79" width="${u - 30}" height="12" rx="6" fill="none" stroke="${INK}" stroke-width="2.5"/>` : `<rect x="${4 + k * u}" y="64" width="${u}" height="48" fill="${C.sun}" stroke="${INK}" stroke-width="2.5"/>`;
  return svg(n * u + 8, 118, s, "An object lying above a row of equal units", Math.min(660, n * 68));
}
function twoOnCubes(a, b, c1, c2) { // two objects lying above one row of cubes
  const u = 60, n = a + b + 1;
  let s = `<rect x="4" y="6" width="${a * u}" height="44" rx="8" fill="${c1}" stroke="${INK}" stroke-width="3"/><rect x="${4 + (a + 1) * u}" y="6" width="${b * u}" height="44" rx="8" fill="${c2}" stroke="${INK}" stroke-width="3"/>`;
  for (let k = 0; k < n; k++) s += `<rect x="${4 + k * u}" y="62" width="${u}" height="48" fill="${C.sun}" stroke="${INK}" stroke-width="2.5"/>`;
  return svg(n * u + 8, 116, s, "Two objects lying above a row of cubes", Math.min(680, n * 62));
}
function cubeBalance(es, n) { // a level balance: objects on the left, n cubes on the right
  let s = `<rect x="20" y="150" width="460" height="14" rx="6" fill="#B07A3B" stroke="${INK}" stroke-width="2"/><polygon points="250,164 215,226 285,226" fill="#D9A04E" stroke="${INK}" stroke-width="3"/>`;
  es.forEach((e, i) => (s += `<text x="${es.length === 1 ? 120 : 75 + i * 90}" y="142" font-size="${es.length === 1 ? 84 : 72}" text-anchor="middle">${e}</text>`));
  for (let k = 0; k < n; k++) s += `<rect x="${300 + (k % 4) * 38}" y="${150 - 38 * (Math.floor(k / 4) + 1)}" width="38" height="38" fill="${C.sky}" stroke="${INK}" stroke-width="2.5"/>`;
  return svg(500, 232, s, "A level balance with cubes on one side", 380);
}
function massRows(items) { // rows: an object, an equals sign and the cubes that balance it
  let s = "";
  items.forEach(([e, n], r) => { const y = r * 84; s += `<text x="44" y="${y + 62}" font-size="58" text-anchor="middle">${e}</text>` + tx(112, y + 58, "=", 44); for (let k = 0; k < n; k++) s += `<rect x="${150 + k * 46}" y="${y + 20}" width="46" height="46" fill="${C.sky}" stroke="${INK}" stroke-width="2.5"/>`; });
  return svg(150 + Math.max(...items.map((i) => i[1])) * 46 + 6, items.length * 84, s, "Objects and the cubes that balance them", 480);
}
function glass(f) { // 0 empty, 1 nearly empty, 2 nearly full, 3 full
  const lv = [0, 0.18, 0.8, 0.97][f], y = 170 - 160 * lv, xl = 35 - (15 * (170 - y)) / 160;
  return svg(140, 180, (lv ? `<polygon points="${xl},${y} ${140 - xl},${y} 105,170 35,170" fill="#F4A93B"/>` : "") + `<path d="M20 10 L35 170 L105 170 L120 10" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/>`, "A glass", 84);
}

/* ---------- money ---------- */
function dotCounters(vals) { // round counters with dots: one dot is worth 1
  let s = "";
  vals.forEach((v, i) => {
    const cx = 60 + i * 130, cols = v > 5 ? 2 : 1, rows = v / cols;
    s += `<circle cx="${cx}" cy="60" r="54" fill="var(--surface)" stroke="var(--ink)" stroke-width="4"/>`;
    for (let k = 0; k < v; k++) s += `<circle cx="${cx + ((k % cols) - (cols - 1) / 2) * 22}" cy="${60 + (Math.floor(k / cols) - (rows - 1) / 2) * 18}" r="6.5" fill="var(--ink)"/>`;
  });
  return svg(vals.length * 130 - 10, 120, s, "Counters with dots on them", vals.length * 110);
}
function coinFrame(v, k) { // k coins of value v in a ten frame
  const col = v >= 100 ? ["#E8C24A", "#A87A12"] : v >= 5 ? ["#D5DBDF", "#7F8C93"] : ["#C97B4A", "#8A4B25"];
  let s = "";
  for (let i = 0; i < 10; i++) { const x = 4 + (i % 5) * 110, y = 4 + Math.floor(i / 5) * 110; s += `<rect x="${x}" y="${y}" width="110" height="110" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>`; if (i < k) s += `<circle cx="${x + 55}" cy="${y + 55}" r="42" fill="${col[0]}" stroke="${col[1]}" stroke-width="5"/>` + tx(x + 55, y + 66, v >= 100 ? "£" + v / 100 : v + "p", 30, INK); }
  return svg(558, 228, s, "Coins in a ten frame", 430);
}
const oneCoin = (v, w = 92) => coins([v], v >= 500 ? 2 : 1, v >= 500 ? Math.round(w * 1.7) : w);

/* ---------- shapes and fractions ---------- */
const flat1 = (name, p, maxw = 170) => (name === "circle" ? svg(200, 200, `<circle cx="100" cy="100" r="84" fill="${PAL[p % 6][0]}" stroke="var(--ink)" stroke-width="4"/>`, "A flat shape", maxw) : flatPic(name, p, maxw));
function glyphGrid(kinds, cols, per = 5) { // small shapes in rows
  let s = "";
  kinds.forEach((k, i) => (s += glyph(k, 55 + (i % per) * 104, 92 + Math.floor(i / per) * 104, cols[i])));
  return svg(Math.min(kinds.length, per) * 104 + 6, Math.ceil(kinds.length / per) * 104, s, "Some flat shapes", Math.min(kinds.length, per) * 96);
}
function cutPic(kind, col) { // a shape cut into parts by straight lines
  const L = (a, b, c, d) => ln(a, b, c, d, "var(--ink)", 4), circ = `<circle cx="100" cy="100" r="84" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`, rect = `<rect x="14" y="40" width="172" height="120" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`, sq = `<rect x="25" y="25" width="150" height="150" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`, tri = poly([[100, 20], [185, 172], [15, 172]], col);
  const body = {
    c2e: circ + L(100, 16, 100, 184), c2u: circ + L(60, 26, 60, 174), c4e: circ + L(100, 16, 100, 184) + L(16, 100, 184, 100), c4u: circ + L(60, 26, 60, 174) + L(16, 100, 184, 100), c3: circ + L(70, 22, 70, 178) + L(130, 22, 130, 178),
    r2e: rect + L(100, 40, 100, 160), r2u: rect + L(62, 40, 62, 160), r4e: rect + L(57, 40, 57, 160) + L(100, 40, 100, 160) + L(143, 40, 143, 160), r4u: rect + L(40, 40, 40, 160) + L(70, 40, 70, 160) + L(100, 40, 100, 160), r3e: rect + L(71, 40, 71, 160) + L(129, 40, 129, 160),
    s2e: sq + L(25, 25, 175, 175), s4e: sq + L(100, 25, 100, 175) + L(25, 100, 175, 100), t2e: tri + L(100, 20, 100, 172), t2u: tri + L(100, 20, 140, 172),
  }[kind];
  return svg(200, 200, body, "A shape cut into parts", 150);
}
function shadeGrid(r, c, n, col) { // a grid of squares with n coloured in
  const sh = shaded(r * c, n);
  let s = "";
  for (let i = 0; i < r * c; i++) s += `<rect x="${4 + (i % c) * 60}" y="${4 + Math.floor(i / c) * 60}" width="60" height="60" fill="${sh[i] ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="3"/>`;
  return svg(c * 60 + 8, r * 60 + 8, s, "A shape made of squares with some coloured in", c * 46);
}
function coverPic(kind, col) { // a shape with part of it hidden behind a card
  const shape = { right: `<rect x="30" y="45" width="210" height="110" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`, curve: `<circle cx="140" cy="100" r="86" fill="${col}" stroke="var(--ink)" stroke-width="4"/>`, point: poly([[26, 100], [250, 30], [250, 170]], col) }[kind];
  return svg(310, 200, shape + `<rect x="118" y="8" width="184" height="184" rx="12" fill="#EFE7D3" stroke="var(--ink)" stroke-width="4"/>` + tx(210, 122, "?", 70, "#9C8F6B"), "A shape partly hidden behind a card", 300);
}
function pathGrid(f, s2, dir) { // a path: f squares forwards (up the page), then s2 squares to the left or right
  const d = dir === "left" ? -1 : 1, u = 80, x0 = dir === "left" ? s2 * u + 4 : 4, y0 = f * u + 4;
  const cell = (cx, cy, e) => `<rect x="${x0 + cx * u}" y="${y0 - cy * u}" width="${u}" height="${u}" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + (e ? `<text x="${x0 + cx * u + u / 2}" y="${y0 - cy * u + 58}" font-size="52" text-anchor="middle">${e}</text>` : "");
  let s = cell(0, 0, "🧒");
  for (let k = 1; k <= f; k++) s += cell(0, k, "");
  for (let k = 1; k <= s2; k++) s += cell(d * k, f, k === s2 ? "🏠" : "");
  return svg((s2 + 1) * u + 8, (f + 1) * u + 8, s, "A path of squares from a child to a house", Math.min(520, (s2 + 1) * 74));
}


/* Shared helpers and pictures for the Year 4, 5 and 6 topics. */
const nf = (n) => { const [i, d] = String(n).split("."); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d ? "." + d : ""); }; // 12,345
const dp = (x, k = 2) => Math.round(x * 10 ** k) / 10 ** k;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const pounds = (p) => "£" + (p / 100).toFixed(2);
const mix = (w, n, d) => `${w}${fr(n, d)}`;
const BX = (a, extra = 1) => B(a, String(Array.isArray(a) ? a[0] : a).length + extra);
const TF = (t) => choice(["true", "false"], t ? 0 : 1, 2);
const YN = (t) => choice(["yes", "no"], t ? 0 : 1, 2);
const numWords = (n) => { // whole numbers below ten million in words
  if (n < 100) return words(n);
  if (n < 1000) return `${W_ONES[Math.floor(n / 100)]} hundred${n % 100 ? " and " + words(n % 100) : ""}`;
  if (n < 1000000) return `${numWords(Math.floor(n / 1000))} thousand${n % 1000 ? (n % 1000 < 100 ? " and " : ", ") + numWords(n % 1000) : ""}`;
  return `${numWords(Math.floor(n / 1000000))} million${n % 1000000 ? (n % 1000000 < 100 ? " and " : ", ") + numWords(n % 1000000) : ""}`;
};
const PAL6 = ["#F28C5B", "#8ECAE6", "#9BD17C", "#C9A7EB", "#FFC93C", "#F291B5"];

/* ---------- number pictures ---------- */
const PVC = { M: ["Millions", 1000000], HTh: ["HTh", 100000], TTh: ["TTh", 10000], Th: ["Thousands", 1000], H: ["Hundreds", 100], T: ["Tens", 10], O: ["Ones", 1], Tth: ["Tenths", 0.1], Hth: ["Hundredths", 0.01], Thth: ["Thousandths", 0.001] };
function pvGrid(keys, counts) { // a place value chart with counters in each column
  const w = 190, cols = ["#D9C8F2", "#BFE3F5", "#CFE8C6", "#FFE9A8", "#F8B8A8", "#F5C6DA", "#D9C8F2"], rowsN = Math.max(1, ...counts.map((c) => Math.ceil(c / 3))), short = keys.length > 4;
  let s = "";
  keys.forEach((k, i) => {
    const x = i * w + 2, [nm, v] = PVC[k], t = nf(v), c = cols[(i + 7 - keys.length) % 7];
    s += `<rect x="${x}" y="2" width="${w}" height="56" fill="${c}" stroke="var(--ink)" stroke-width="3"/><rect x="${x}" y="58" width="${w}" height="${rowsN * 62 + 14}" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + tx(x + w / 2, 40, short ? k : nm, 28, INK);
    for (let j = 0; j < counts[i]; j++) s += `<circle cx="${x + 38 + (j % 3) * 57}" cy="${96 + Math.floor(j / 3) * 62}" r="26" fill="${c}" stroke="${INK}" stroke-width="2"/>` + tx(x + 38 + (j % 3) * 57, 96 + Math.floor(j / 3) * 62 + (t.length > 5 ? 4 : t.length > 3 ? 6 : 8), t, t.length > 6 ? 11 : t.length > 5 ? 12.5 : t.length > 3 ? 16 : t.length > 2 ? 20 : 24, INK);
  });
  return svg(keys.length * w + 4, rowsN * 62 + 76, s, "A place value chart with counters", Math.min(720, keys.length * 150));
}
function colCalc(rows, op, heads) { // a column calculation; rows are strings of equal length, "?" draws an empty box, the last row is the answer
  const n = rows[0].length, cell = 70, y0 = heads ? 56 : 12;
  let s = "";
  if (heads) heads.forEach((h, i) => (s += tx((i + 1) * cell + cell / 2, 36, h, 26, "var(--muted)")));
  rows.forEach((r, ri) => {
    const y = y0 + ri * 78 + (ri === rows.length - 1 ? 14 : 0);
    [...r].forEach((ch, i) => { const x = (i + 1) * cell; if (ch === "?") s += `<rect x="${x + 9}" y="${y + 6}" width="52" height="62" rx="8" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>`; else if (ch !== " ") s += tx(x + cell / 2, y + 58, ch, 54); });
    if (ri === rows.length - 2) s += tx(cell / 2, y + 58, op, 54) + ln(10, y + 85, (n + 1) * cell, y + 85, "var(--ink)", 5);
  });
  const H = y0 + rows.length * 78 + 22;
  return svg((n + 1) * cell + 10, H, s + ln(10, H - 4, (n + 1) * cell, H - 4, "var(--ink)", 5), "A calculation set out in columns", Math.min(400, (n + 1) * 60));
}
function nline({ min, max, n, labels = [], arrows = [], maxw = 760 }) { // n equal intervals; labels and arrows: [value, text]
  const X = (v) => 60 + (880 * (v - min)) / (max - min);
  let s = ln(40, 150, 960, 150);
  for (let i = 0; i <= n; i++) s += ln(60 + (880 * i) / n, 128, 60 + (880 * i) / n, 172);
  labels.forEach(([v, t]) => { const fs = String(t).length > 7 ? 26 : 32, hw = String(t).length * fs * 0.3 + 6; s += lab(Math.max(hw, Math.min(1000 - hw, X(v))), 222, String(t), fs); });
  arrows.forEach(([v, t]) => (s += `<rect x="${X(v) - 44}" y="8" width="88" height="56" rx="8" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>` + tx(X(v), 48, t, 32, C.coral) + ln(X(v), 64, X(v), 112, C.coral, 6) + `<polygon points="${X(v) - 13},106 ${X(v) + 13},106 ${X(v)},134" fill="${C.coral}"/>`));
  return svg(1000, 250, s, "A number line", maxw);
}
function hundredSq(n, col = C.coral, maxw = 230) { // a hundred square with n squares shaded, column by column
  let s = "";
  for (let i = 0; i < 100; i++) s += `<rect x="${2 + Math.floor(i / 10) * 30}" y="${2 + (i % 10) * 30}" width="30" height="30" fill="${i < n ? col : "var(--surface)"}" stroke="var(--ink)" stroke-width="1.5"/>`;
  return svg(304, 304, s + `<rect x="2" y="2" width="300" height="300" fill="none" stroke="var(--ink)" stroke-width="4"/>`, "A hundred square with some squares shaded", maxw);
}
function funcMachine(a, op, b) { // input -> operation -> output
  const box = (x, t, c) => `<rect x="${x}" y="30" width="170" height="100" rx="14" fill="${c}" stroke="var(--ink)" stroke-width="4"/>` + tx(x + 85, 96, t, 44, c === C.sun ? INK : "var(--ink)");
  const arr = (x) => ln(x, 80, x + 60, 80, "var(--ink)", 5) + `<polygon points="${x + 56},66 ${x + 56},94 ${x + 80},80" fill="var(--ink)"/>`;
  return svg(700, 160, tx(95, 22, "input", 24, "var(--muted)") + tx(605, 22, "output", 24, "var(--muted)") + box(10, a, "var(--surface)") + arr(186) + box(265, op, C.sun) + arr(441) + box(520, b, "var(--surface)"), "A function machine", 560);
}
function digital(t) { return svg(260, 110, `<rect x="4" y="4" width="252" height="102" rx="16" fill="#12343B" stroke="${INK}" stroke-width="4"/>` + tx(130, 80, t, 68, "#8EF0C0"), "A digital clock", 170); }

/* ---------- grids and shapes ---------- */
const rectCells = (x0, y0, w, h) => { const o = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.push([x0 + x, y0 + y]); return o; };
function blob(n, W, H) { // a random shape made of n joined squares that fits in a W by H box (top-left at 0,0)
  for (;;) {
    const cells = [[R(0, W - 1), R(0, H - 1)]], has = (x, y) => cells.some((c) => c[0] === x && c[1] === y);
    let guard = 0;
    while (cells.length < n && guard++ < 400) { const [x, y] = pick(cells), [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); if (x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H && !has(x + dx, y + dy)) cells.push([x + dx, y + dy]); }
    if (cells.length === n) { const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1])); return cells.map(([x, y]) => [x - mx, y - my]); }
  }
}
const shift = (cells, dx, dy) => cells.map(([x, y]) => [x + dx, y + dy]);
const cellsW = (cells) => Math.max(...cells.map((c) => c[0])) + 1;
const cellsH = (cells) => Math.max(...cells.map((c) => c[1])) + 1;
function cellsPerim(cells) { let p = 0; const has = (x, y) => cells.some((c) => c[0] === x && c[1] === y); cells.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (!has(x + dx, y + dy)) p++; })); return p; }
function sqGrid(w, h, shapes, maxw) { // a squared grid; shapes: {cells, col, label}
  const u = 50;
  let s = `<rect x="2" y="2" width="${w * u}" height="${h * u}" fill="var(--surface)"/>`;
  shapes.forEach((sh) => sh.cells.forEach(([x, y]) => (s += `<rect x="${2 + x * u}" y="${2 + y * u}" width="${u}" height="${u}" fill="${sh.col}"/>`)));
  for (let i = 0; i <= w; i++) s += ln(2 + i * u, 2, 2 + i * u, 2 + h * u, "var(--line)", 2);
  for (let j = 0; j <= h; j++) s += ln(2, 2 + j * u, 2 + w * u, 2 + j * u, "var(--line)", 2);
  shapes.forEach((sh) => {
    const has = (x, y) => sh.cells.some((c) => c[0] === x && c[1] === y);
    sh.cells.forEach(([x, y]) => { const X = 2 + x * u, Y = 2 + y * u; if (!has(x, y - 1)) s += ln(X, Y, X + u, Y, INK, 4); if (!has(x, y + 1)) s += ln(X, Y + u, X + u, Y + u, INK, 4); if (!has(x - 1, y)) s += ln(X, Y, X, Y + u, INK, 4); if (!has(x + 1, y)) s += ln(X + u, Y, X + u, Y + u, INK, 4); });
    if (sh.label) { const [x, y] = sh.cells[0]; s += `<circle cx="${2 + x * u + 25}" cy="${2 + y * u + 25}" r="19" fill="#fff" stroke="${INK}" stroke-width="2"/>` + tx(2 + x * u + 25, 2 + y * u + 35, sh.label, 28, INK); }
  });
  return svg(w * u + 4, h * u + 4, s, "Shapes drawn on a squared grid", maxw || Math.min(640, w * 44));
}
function polyLab(pts, labs, col = "#BFE3F5", maxw = 360, extra = "") { // a polygon with labelled sides; labs[i] labels the side from pts[i] to pts[i+1]
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), pad = 86, x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - 50, W = Math.max(...xs) - Math.min(...xs) + 2 * pad, H = Math.max(...ys) - Math.min(...ys) + 100, cx = sum(xs) / pts.length, cy = sum(ys) / pts.length;
  let s = `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${col}" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/>` + extra;
  pts.forEach((p, i) => {
    if (!labs[i]) return;
    const q = pts[(i + 1) % pts.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    const inside = (x, y) => { let c = false; for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) if (pts[a][1] > y !== pts[b][1] > y && x < ((pts[b][0] - pts[a][0]) * (y - pts[a][1])) / (pts[b][1] - pts[a][1]) + pts[a][0]) c = !c; return c; };
    if (inside(mx + nx * 6, my + ny * 6)) { nx = -nx; ny = -ny; }
    s += tx(mx + nx * (Math.abs(nx) > 0.5 ? 14 + String(labs[i]).length * 7 : 26), my + ny * 26 + 10, labs[i], 28);
  });
  return `<svg viewBox="${x0} ${y0} ${W} ${H}" role="img" aria-label="A shape with its sides labelled" style="width:100%;max-width:${maxw}px;margin:0 auto;display:block">${s}</svg>`;
}
const rectLab = (w, h, top, side, col, maxw) => polyLab([[0, 0], [w, 0], [w, h], [0, h]], [top, side, null, null], col, maxw);
function coordGrid({ min = 0, max = 10, pts = [], polys = [], lines = [], maxw = 430 }) { // pts: [x, y, label, colour]; polys: {pts, col, label}; lines: [x1, y1, x2, y2]
  const u = 50, n = max - min, o = 56, X = (x) => o + (x - min) * u, Y = (y) => 24 + (max - y) * u;
  let s = `<rect x="${o}" y="24" width="${n * u}" height="${n * u}" fill="var(--surface)"/>`;
  for (let v = min; v <= max; v++) s += ln(X(v), Y(min), X(v), Y(max), "var(--line)", 2) + ln(X(min), Y(v), X(max), Y(v), "var(--line)", 2);
  polys.forEach((p) => { s += `<polygon points="${p.pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}" fill="${p.col || C.sky}" fill-opacity=".6" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`; if (p.label) s += tx(X(sum(p.pts.map((q) => q[0])) / p.pts.length), Y(sum(p.pts.map((q) => q[1])) / p.pts.length) + 10, p.label, 28, INK); });
  s += ln(X(0), Y(min) + (min < 0 ? 0 : 0), X(0), Y(max) - 14, "var(--ink)", 4) + ln(X(min), Y(0), X(max) + 14, Y(0), "var(--ink)", 4) + tx(X(max) + 30, Y(0) + 8, "x", 26) + tx(X(0), Y(max) - 22 + 6, "y", 26);
  for (let v = min; v <= max; v++) { if (v !== 0 || min === 0) s += tx(X(v), Y(0) + 26, v === 0 && min < 0 ? "" : String(v).replace("-", "−"), 19); if (v !== 0) s += tx(X(0) - 10, Y(v) + 7, String(v).replace("-", "−"), 19, "var(--ink)", "end"); }
  lines.forEach(([a, b, c, d, col]) => (s += ln(X(a), Y(b), X(c), Y(d), col || C.coral, 5, 'stroke-dasharray="12 8"')));
  pts.forEach(([x, y, t, col]) => { s += `<circle cx="${X(x)}" cy="${Y(y)}" r="8" fill="${col || C.coral}" stroke="${INK}" stroke-width="2"/>`; if (t) s += `<text x="${X(x) + 12}" y="${Y(y) - 10}" font-size="26" font-weight="700" fill="var(--ink)" stroke="var(--surface)" stroke-width="5" paint-order="stroke">${t}</text>`; });
  return svg(o + n * u + 50, n * u + 60, s, "A coordinate grid", maxw);
}
function anglePic(deg, rot = 0, col = C.coral, t = "", maxw = 170) { // two arms from a point with the angle marked
  const cx = 150, cy = 150, L = 122, P = (a, r) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)], a1 = rot, a2 = rot + deg, [x1, y1] = P(a1, L), [x2, y2] = P(a2, L), [s1, t1] = P(a1, 40), [s2, t2] = P(a2, 40), [mx, my] = P(rot + deg / 2, 66);
  const mark = deg === 90 ? `<polygon points="${cx},${cy} ${P(a1, 30).join(",")} ${P(rot + 45, 42.4).join(",")} ${P(a2, 30).join(",")}" fill="${col}" fill-opacity=".5" stroke="${INK}" stroke-width="2.5"/>` : `<path d="M${cx} ${cy} L${s1} ${t1} A40 40 0 ${deg > 180 ? 1 : 0} 0 ${s2} ${t2} Z" fill="${col}" fill-opacity=".5" stroke="${INK}" stroke-width="2.5"/>`;
  return svg(300, 300, mark + ln(cx, cy, x1, y1, "var(--ink)", 5, 'stroke-linecap="round"') + ln(cx, cy, x2, y2, "var(--ink)", 5, 'stroke-linecap="round"') + (t ? tx(mx, my + 9, t, 26) : ""), "An angle", maxw);
}
function cuboidPic(w, d, h, col = C.sky, maxw) { // a cuboid made of unit cubes: w wide, d deep, h tall
  const u = 44, k = 22, ox = 6, oy = 6 + d * k + h * u, P = (pts, f, o) => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${f}" fill-opacity="${o}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  let s = "";
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) s += `<rect x="${ox + i * u}" y="${oy - (j + 1) * u}" width="${u}" height="${u}" fill="${col}" stroke="${INK}" stroke-width="2.5"/>`;
  for (let i = 0; i < w; i++) for (let z = 0; z < d; z++) { const x = ox + i * u + z * k, y = oy - h * u - z * k; s += P([[x, y], [x + u, y], [x + u + k, y - k], [x + k, y - k]], "#fff", 1) + P([[x, y], [x + u, y], [x + u + k, y - k], [x + k, y - k]], col, 0.45); }
  for (let z = 0; z < d; z++) for (let j = 0; j < h; j++) { const x = ox + w * u + z * k, y = oy - j * u - z * k; s += P([[x, y], [x + k, y - k], [x + k, y - k - u], [x, y - u]], col, 1) + P([[x, y], [x + k, y - k], [x + k, y - k - u], [x, y - u]], "#12343B", 0.22); }
  const W = w * u + d * k + 12, H = h * u + d * k + 12;
  return svg(W, H, s, `A cuboid made of small cubes`, maxw || Math.min(300, W * 0.9));
}

/* ---------- charts ---------- */
function lineGraph(xl, ys, { ymin = 0, ymax, ystep, xt = "", yt = "", minor = 0 }) { // xl: labels along the bottom; ys: one value for each label
  const H = 400, x0 = 110, y0 = 30, W = Math.max(540, (xl.length - 1) * 84), X = (i) => x0 + (i * W) / (xl.length - 1), Y = (v) => y0 + H - (H * (v - ymin)) / (ymax - ymin);
  let s = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="var(--surface)"/>`;
  if (minor) for (let v = ymin; v <= ymax + 1e-9; v += minor) s += ln(x0, Y(v), x0 + W, Y(v), "var(--line)", 1);
  for (let v = ymin; v <= ymax + 1e-9; v += ystep) s += ln(x0, Y(v), x0 + W, Y(v), "var(--line)", 2.5) + tx(x0 - 14, Y(v) + 9, dp(v), 26, "var(--ink)", "end");
  xl.forEach((l, i) => (s += ln(X(i), y0, X(i), y0 + H, "var(--line)", 2) + tx(X(i), y0 + H + 36, l, String(l).length > 5 ? 20 : 26)));
  s += ln(x0, y0 - 10, x0, y0 + H, "var(--ink)", 4) + ln(x0, y0 + H, x0 + W + 10, y0 + H, "var(--ink)", 4) + `<polyline points="${ys.map((v, i) => `${X(i)},${Y(v)}`).join(" ")}" fill="none" stroke="${C.coral}" stroke-width="5" stroke-linejoin="round"/>`;
  ys.forEach((v, i) => (s += `<circle cx="${X(i)}" cy="${Y(v)}" r="7" fill="${C.coral}" stroke="${INK}" stroke-width="2"/>`));
  s += tx(x0 + W / 2, y0 + H + 80, xt, 26, "var(--muted)") + `<text x="30" y="${y0 + H / 2}" font-size="26" text-anchor="middle" fill="var(--muted)" transform="rotate(-90 30 ${y0 + H / 2})">${yt}</text>`;
  return svg(x0 + W + 40, y0 + H + 96, s, "A line graph", 680);
}
function pieChart(parts, maxw = 330) { // parts: [label, fraction of the whole, colour]
  const cx = 200, cy = 200, r = 180, P = (a, q) => [cx + q * Math.cos(a), cy + q * Math.sin(a)];
  let s = "", a = -Math.PI / 2;
  parts.forEach(([t, f, col], i) => {
    const b = a + f * 2 * Math.PI, [x1, y1] = P(a, r), [x2, y2] = P(b, r), [mx, my] = P((a + b) / 2, r * 0.6);
    s += `<path d="M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${x2} ${y2} Z" fill="${col || PAL6[i % 6]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    String(t).split("|").forEach((line, k, arr) => (s += tx(mx, my + 8 + (k - (arr.length - 1) / 2) * 26, line, 22, INK)));
    a = b;
  });
  return svg(400, 400, s, "A pie chart", maxw);
}

/* ---------- helpers shared by the Year 5 and 6 topics ---------- */
const fx = (n, d) => ({ f: [n, d] }); // a fraction with no boxes, for use in an answer row
const BM = (p) => B((p / 100).toFixed(2), 6); // a box for an amount in pounds, such as 6.70
const D2 = (x) => B(String(dp(x, 3)), String(dp(x, 3)).length + 1); // a box for a decimal
const twoD = (n) => String(n).padStart(2, "0");
const sq = (n) => `${n} ${n === 1 ? "square" : "squares"}`;
const seqRow = (seq, blanks, f = nf) => { const row = []; seq.forEach((v, i) => { if (blanks.includes(i)) { row.push(BX(v)); if (i < seq.length - 1) row.push(","); } else row.push(f(v) + (i < seq.length - 1 ? "," : "")); }); return row; };
const co = (p) => `(${p[0]}, ${p[1]})`.replace(/-/g, "−");
const coRow = (t, p) => [`${t} (`, B(p[0], 2), ",", B(p[1], 2), ")"];
const move = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
const ptsW = (pts) => Math.max(...pts.map((p) => p[0]));
const ptsH = (pts) => Math.max(...pts.map((p) => p[1]));
const GSHAPES = [["square", [[0, 0], [3, 0], [3, 3], [0, 3]]], ["rectangle", [[0, 0], [4, 0], [4, 2], [0, 2]]], ["triangle", [[0, 0], [4, 0], [2, 3]]], ["parallelogram", [[0, 0], [3, 0], [5, 2], [2, 2]]], ["kite", [[2, 0], [4, 3], [2, 4], [0, 3]]], ["trapezium", [[0, 0], [5, 0], [4, 2], [1, 2]]]];
function transQ() { // shape A and its translation B on a 10 by 10 grid
  for (;;) {
    const [name, base] = pick(GSHAPES.slice(1)), A = move(base, R(0, 10 - ptsW(base)), R(0, 10 - ptsH(base))), dx = R(-6, 6), dy = R(-6, 6), Bp = move(A, dx, dy);
    if (dx && dy && Bp.every(([x, y]) => x >= 0 && x <= 10 && y >= 0 && y <= 10) && (Math.abs(dx) > ptsW(base) || Math.abs(dy) > ptsH(base))) return { name, A, B: Bp, dx, dy };
  }
}
const lettered = (pics, w = 150) => `<div style="display:grid;grid-template-columns:repeat(${pics.length === 4 ? 2 : pics.length},minmax(0,${w + 30}px));gap:6px 18px;justify-content:center">${pics.map((p, i) => `<div><div style="text-align:center;font-weight:700;font-size:1.2rem">${"ABCD"[i]}</div>${p}</div>`).join("")}</div>`;
const angleType = (d) => (d < 90 ? "acute" : d === 90 ? "right angle" : d < 180 ? "obtuse" : "reflex");
const toRoman = (n) => { let s = ""; [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].forEach(([v, r]) => { while (n >= v) { s += r; n -= v; } }); return s; };
const simp = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
const frT = (n, d) => `${n}/${d}`; // a fraction in plain text, for steps
const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const factorsOf = (n) => range(1, n).filter((i) => n % i === 0);
function thermoNeg(v, lo = -10, hi = 10) { // a thermometer that goes below zero
  const Y = (t) => 380 - ((t - lo) * 340) / (hi - lo);
  let s = `<rect x="104" y="24" width="34" height="376" rx="17" fill="var(--surface)" stroke="var(--ink)" stroke-width="4"/><circle cx="121" cy="408" r="30" fill="${C.coral}" stroke="var(--ink)" stroke-width="4"/><rect x="111" y="${Y(v)}" width="20" height="${404 - Y(v)}" fill="${C.coral}"/>`;
  for (let t = lo; t <= hi; t++) s += ln(t % 5 === 0 ? 76 : 88, Y(t), 104, Y(t), "var(--ink)", t === 0 ? 4 : 2.5) + (t % 5 === 0 || hi - lo <= 14 ? tx(70, Y(t) + 7, String(t).replace("-", "−"), 20, "var(--ink)", "end") : "");
  return svg(190, 446, s + tx(160, 40, "°C", 24), "A thermometer", 150);
}
function protractor(deg, flip) { // an angle measured with a protractor
  const cx = 250, cy = 250, r = 210, P = (a, q) => [cx + q * Math.cos((a * Math.PI) / 180), cy - q * Math.sin((a * Math.PI) / 180)];
  let s = `<path d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} Z" fill="#EAF6F6" stroke="var(--ink)" stroke-width="3"/>`;
  for (let a = 0; a <= 180; a += 5) { const [x1, y1] = P(a, r), [x2, y2] = P(a, a % 10 ? r - 10 : r - 20); s += ln(x1, y1, x2, y2, "var(--ink)", a % 10 ? 1.5 : 2.5); if (a % 10 === 0) { const [tx1, ty1] = P(a, r - 36); s += tx(tx1, ty1 + 6, flip ? 180 - a : a, 15); } }
  const arm = flip ? 180 - deg : deg, [ax, ay] = P(arm, r + 26), [bx, by] = P(flip ? 180 : 0, r + 26);
  return svg(500, 290, s + ln(cx, cy, ax, ay, C.coral, 5, 'stroke-linecap="round"') + ln(cx, cy, bx, by, C.coral, 5, 'stroke-linecap="round"') + `<circle cx="${cx}" cy="${cy}" r="6" fill="${INK}"/>`, "An angle measured with a protractor", 460);
}


{ const from = TESTS.length;
(function () {

/* Year 4: Place value; Addition and subtraction; Multiplication and division A and B */
const PLACE4 = ["thousands", "hundreds", "tens", "ones"];
const seqRow = (seq, blanks) => { const row = []; seq.forEach((v, i) => { if (blanks.includes(i)) row.push(BX(v)); else row.push(nf(v) + (i < seq.length - 1 ? "," : "")); if (blanks.includes(i) && i < seq.length - 1) row.push(","); }); return row; };

addTest({
  id: "place-value", o: 1, name: "Place value",
  blurb: "Numbers to 10,000: partitioning, number lines, rounding and digit values.",
  skills: [
    { n: "Partition numbers", d: "Thousands, hundreds, tens, ones", h: "Each digit has a value. Add the parts to make the whole number.", g() {
      const parts = [R(1, 9) * 1000, R(1, 9) * 100, R(1, 9) * 10, R(1, 9)], n = sum(parts), k = R(0, 3), row = [`${nf(n)} =`];
      parts.forEach((p, i) => { if (i) row.push("+"); row.push(i === k ? BX(p) : nf(p)); });
      return { p: ["Complete the number sentence."], a: fill(row), steps: [`${nf(n)} has ${String(n)[0]} thousands, ${String(n)[1]} hundreds, ${String(n)[2]} tens and ${String(n)[3]} ones.`, `The missing part is the ${PLACE4[k]}.`, `${nf(n)} = ${parts.map(nf).join(" + ")}.`], ans: nf(parts[k]) };
    } },
    { n: "Number lines to 10,000", d: "Read the arrow", h: "There are 10 equal jumps. Work out what each jump is worth.", g() {
      const min = R(1, 8) * 1000, k = R(1, 9), v = min + k * 100;
      return { p: ["What number is the arrow pointing to?"], pic: nline({ min, max: min + 1000, n: 10, labels: [[min, nf(min)], [min + 1000, nf(min + 1000)]], arrows: [[v, "?"]] }), a: fill([BX(v)]), steps: [`The line goes from ${nf(min)} to ${nf(min + 1000)} in 10 equal jumps.`, "Each jump is worth 100.", `Count ${k} ${k === 1 ? "jump" : "jumps"} of 100 from ${nf(min)}: ${nf(v)}.`], ans: nf(v) };
    } },
    { n: "Place value charts", d: "Read the counters", h: "Count the counters in each column. An empty column is a zero.", g() {
      const c = [R(1, 5), R(1, 5), R(1, 5), R(1, 5)]; c[R(1, 3)] = 0;
      const n = c[0] * 1000 + c[1] * 100 + c[2] * 10 + c[3];
      return { p: ["What number is shown on the place value chart?"], pic: pvGrid(["Th", "H", "T", "O"], c), a: fill([BX(n)]), steps: [`Thousands: ${c[0]}. Hundreds: ${c[1]}. Tens: ${c[2]}. Ones: ${c[3]}.`, "An empty column needs a zero as a place holder.", `The number is ${nf(n)}.`], ans: nf(n) };
    } },
    { n: "Value of a digit", d: "Match numbers to values", h: "Find where the digit is: thousands, hundreds, tens or ones.", g() {
      const d = R(2, 9), other = () => pick(range(0, 9).filter((x) => x !== d)), lead = () => pick(range(1, 9).filter((x) => x !== d)), places = sample([0, 1, 2, 3], 3);
      const nums = places.map((p) => { const ds = [lead(), other(), other(), other()]; ds[p] = d; return ds.join(""); }), ord = shuffle([0, 1, 2]);
      return { p: [`Each number has the digit ${d} in a different place.`, "Match the numbers to the values."], a: match(nums.map((x) => nf(x)), ord.map((i) => `${d} ${PLACE4[places[i]]}`), nums.map((_, i) => ord.indexOf(i))), steps: nums.map((x, i) => `In ${nf(x)}, the ${d} is in the ${PLACE4[places[i]]} place.`) };
    } },
    { n: "Digit cards", d: "Make a number that fits", h: "Check the thousands digit first. Then check the ones digit for odd or even.", g() {
      const ds = [...sample([2, 4, 6, 8], 2), ...sample([1, 3, 5, 7, 9], 2)], lead = pick(ds), even = Math.random() < 0.5, L2 = pick(ds.filter((x) => x !== lead));
      const mk = (L, okPar) => { const others = ds.filter((x) => x !== L), last = pick(others.filter((x) => (x % 2 === 0) === (okPar ? even : !even))), mid = shuffle(others.filter((x) => x !== last)); return Number([L, ...mid, last].join("")); };
      const right = mk(lead, true), wrong = [mk(lead, false), mk(L2, true), mk(L2, false)];
      return { p: [`Here are four digit cards: ${shuffle(ds).join(", ")}.`, `Which number is ${even ? "even" : "odd"} and between ${nf(lead * 1000)} and ${nf((lead + 1) * 1000)}?`], a: mc(nf(right), wrong.map(nf), 2), steps: [`A number between ${nf(lead * 1000)} and ${nf((lead + 1) * 1000)} has ${lead} thousands.`, `${even ? "Even numbers end in 0, 2, 4, 6 or 8" : "Odd numbers end in 1, 3, 5, 7 or 9"}.`, `${nf(right)} has ${lead} thousands and ends in ${right % 10}.`] };
    } },
    { n: "Rounding", d: "Nearest 10 and 1,000", h: "Look at the digit to the right of the place you are rounding to. 5 or more rounds up.", g() {
      const a = R(1, 9) * 10 + pick([1, 2, 3, 4, 6, 7, 8, 9]), b = R(1, 8) * 1000 + pick([R(100, 499), R(500, 999)]), c = R(1, 9) * 1000 + R(10, 99) * 10 + pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const r10 = (x) => Math.round(x / 10) * 10, r1000 = (x) => Math.round(x / 1000) * 1000;
      return { p: ["Complete the sentences."], a: fill([`${a} rounded to the nearest 10 is`, BX(r10(a))], [`${nf(b)} rounded to the nearest 1,000 is`, BX(r1000(b))], [`${nf(c)} rounded to the nearest 10 is`, BX(r10(c))]), steps: [`${a}: the ones digit is ${a % 10}, so round ${a % 10 >= 5 ? "up" : "down"} to ${r10(a)}.`, `${nf(b)}: the hundreds digit is ${Math.floor(b / 100) % 10}, so round ${b % 1000 >= 500 ? "up" : "down"} to ${nf(r1000(b))}.`, `${nf(c)}: the ones digit is ${c % 10}, so round ${c % 10 >= 5 ? "up" : "down"} to ${nf(r10(c))}.`], ans: `${r10(a)}, ${nf(r1000(b))} and ${nf(r10(c))}` };
    } },
    { n: "Number tracks", d: "Count in 25s, 50s, 100s and 1,000s", h: "Find the difference between two numbers that are next to each other.", g() {
      const step = pick([25, 50, 100, 1000]), up = Math.random() < 0.5, s0 = step === 1000 ? R(1, 3) * 1000 + R(1, 9) * 100 + (up ? 0 : 5000) : R(20, 80) * 100 + (up ? 0 : step * 5), seq = range(0, 5).map((i) => s0 + (up ? i : -i) * step), bl = pick([[2, 4], [3, 5], [2, 5], [3, 4]]);
      return { p: ["Complete the number track."], a: fill(seqRow(seq, bl)), steps: [`From ${nf(seq[0])} to ${nf(seq[1])} is ${step} ${up ? "more" : "less"}.`, `The numbers go ${up ? "up" : "down"} in ${nf(step)}s.`, `The missing numbers are ${bl.map((i) => nf(seq[i])).join(" and ")}.`], ans: bl.map((i) => nf(seq[i])).join(" and ") };
    } },
    { n: "Digit clues", d: "Find the mystery number", h: "Work through the clues one at a time. Use the digit sum last.", g() {
      const nm = pick(NAMES), a = R(1, 4), r1 = pick([["1 more than", 1], ["2 more than", 2], ["the same as", 0], ["double", a]]), b = a + r1[1], c = R(0, 9), d = R(0, 8), S = a + b + c + d, n = a * 1000 + b * 100 + c * 10 + d;
      return { p: [`${nm} makes a 4-digit number.`, `• The thousands digit is ${a}`, `• The hundreds digit is ${r1[0]} the thousands digit.`, `• The tens digit is ${c}`, `• The sum of all the digits is ${S}`, `What is ${nm}'s number?`], a: fill([BX(n)]), steps: [`The thousands digit is ${a}, so the hundreds digit is ${b}.`, `The tens digit is ${c}. So far the digits add up to ${a} + ${b} + ${c} = ${a + b + c}.`, `${S} − ${a + b + c} = ${d}, so the ones digit is ${d}. The number is ${nf(n)}.`], ans: nf(n) };
    } },
    { n: "Expanded form", d: "Watch for zeros", h: "A zero in the number means there is nothing to add for that place.", g() {
      const th = R(1, 9), t = R(1, 9), o = R(1, 9), n = th * 1000 + t * 10 + o;
      return { p: [`Which addition is equal to ${nf(n)}?`], a: mc(`${th},000 + ${t}0 + ${o}`, [`${th},000 + ${t}00 + ${o}`, `${th}00 + ${t}0 + ${o}`, `${th}0 + ${t}${o}`], 2), steps: [`${nf(n)} has ${th} thousands, 0 hundreds, ${t} tens and ${o} ones.`, `${th} thousands is ${th},000. ${t} tens is ${t}0.`, `${nf(n)} = ${th},000 + ${t}0 + ${o}.`] };
    } },
  ],
});

addTest({
  id: "addition-subtraction", o: 2, name: "Addition and subtraction",
  blurb: "Adding and subtracting 4-digit numbers, estimating and solving problems.",
  skills: [
    { n: "Add and subtract on a place value chart", d: "Change one column at a time", h: "Adding thousands only changes the thousands digit, and so on.", g() {
      const c = [R(1, 4), R(1, 5), R(1, 5), R(3, 5)], n = c[0] * 1000 + c[1] * 100 + c[2] * 10 + c[3], cols = sample([0, 1, 2, 3], 3), unit = ["thousand", "hundred", "ten", "one"], val = [1000, 100, 10, 1];
      let m = n; const lines = [], st = [];
      cols.forEach((k) => { const sub = k !== 0 && Math.random() < 0.5, d = sub ? R(1, c[k]) : R(1, 9 - c[k]), bef = m; m += (sub ? -d : d) * val[k]; lines.push(`• ${sub ? "Subtract" : "Add"} ${d} ${unit[k]}${d === 1 ? "" : "s"}.`); st.push(`${sub ? "Subtract" : "Add"} ${d} ${unit[k]}${d === 1 ? "" : "s"}: ${nf(bef)} ${sub ? "−" : "+"} ${nf(d * val[k])} = ${nf(m)}.`); });
      return { p: ["Here is a number on a place value chart.", ...lines, "What is the new number?"], pic: pvGrid(["Th", "H", "T", "O"], c), a: fill([BX(m)]), steps: [`The number on the chart is ${nf(n)}.`, st[0], st[1] + " " + st[2]], ans: nf(m) };
    } },
    { n: "Missing digits", d: "Column addition", h: "Work on one column at a time, starting with the ones.", g() {
      let a, b;
      do { a = R(1000, 8999); b = R(100, 899); } while (String(a).split("").some((d, i) => i > 0 && Number(d) + Number(String(b)[i - 1]) > 9));
      const c = a + b, [i, j] = sample([1, 2, 3], 2), A = String(a), Bs = " " + b, Cs = String(c), u = ["thousands", "hundreds", "tens", "ones"];
      return { p: ["Fill in the missing digits."], pic: colCalc([A.slice(0, i) + "?" + A.slice(i + 1), Bs, Cs.slice(0, j) + "?" + Cs.slice(j + 1)], "+", ["Th", "H", "T", "O"]), a: fill(["Missing digit in the top number:", B(Number(A[i]), 1)], ["Missing digit in the answer:", B(Number(Cs[j]), 1)]), steps: [`In the ${u[i]} column: ? + ${Bs[i]} = ${Cs[i]}, so the missing digit is ${A[i]}.`, `In the ${u[j]} column: ${A[j]} + ${Bs[j]} = ${Cs[j]}.`, `The calculation is ${nf(a)} + ${b} = ${nf(c)}.`], ans: `${A[i]} and ${Cs[j]}` };
    } },
    { n: "Column addition and subtraction", d: "4-digit numbers", h: "Line up the digits. Start with the ones and exchange when you need to.", g() {
      const a = R(1200, 5800), b = R(1100, 3900), c = R(3000, 9500), d = R(120, 990);
      return { p: ["Work out the calculations."], a: fill([`${nf(a)} + ${nf(b)} =`, BX(a + b)], [`${nf(c)} − ${d} =`, BX(c - d)]), steps: [`Set each calculation out in columns with the ones lined up.`, `${nf(a)} + ${nf(b)} = ${nf(a + b)}.`, `${nf(c)} − ${d} = ${nf(c - d)}.`], ans: `${nf(a + b)} and ${nf(c - d)}` };
    } },
    { n: "Which number fits?", d: "Greater than and less than", h: "Work out the calculation first. Then compare.", g() {
      const a = R(2000, 7000), b = R(101, 600), add = Math.random() < 0.5, v = add ? a + b : a - b, right = v - R(8, 300), wrong = [v + R(1, 40), v + R(60, 400), v + R(500, 1500)];
      return { p: ["Which number makes the statement correct?", `${nf(a)} ${add ? "+" : "−"} ${b} > ____`], a: mc(nf(right), wrong.map(nf), 2), steps: [`${nf(a)} ${add ? "+" : "−"} ${b} = ${nf(v)}.`, `The missing number must be less than ${nf(v)}.`, `${nf(right)} is less than ${nf(v)}.`] };
    } },
    { n: "Bar model problems", d: "Find the missing part", h: "Add the parts you know. Subtract from the total.", g() {
      const w = R(1200, 2900), m = R(1100, 2900), ch = R(400, 1900), t = w + m + ch;
      return { p: [`There are ${nf(t)} people in a village.`, `${nf(w)} are women, ${nf(m)} are men and the rest are children.`, "How many children are there?"], pic: barModel([[{ w: t, t: nf(t), c: C.sun }], [{ w, t: nf(w) }, { w: m, t: nf(m) }, { w: ch, t: "?" }]]), a: fill([BX(ch)]), steps: [`Add the women and the men: ${nf(w)} + ${nf(m)} = ${nf(w + m)}.`, `Subtract from the total: ${nf(t)} − ${nf(w + m)} = ${nf(ch)}.`, `There are ${nf(ch)} children.`], ans: nf(ch) };
    } },
    { n: "Sum and difference", d: "Share £1 unequally", h: "Take the extra away first. Share the rest equally. Then give the extra back.", g() {
      const [n1, n2] = twoNames(), d = R(2, 20) * 2, lo = (100 - d) / 2, hi = lo + d;
      return { p: [`${n1} and ${n2} have £1 between them.`, `${n1} has ${d}p more than ${n2}.`, "How much money do they each have?"], a: fill([`${n1}:`, B(hi, 2), "p"], [`${n2}:`, B(lo, 2), "p"]), steps: [`£1 is 100p. Take away the extra ${d}p: 100 − ${d} = ${100 - d}.`, `Share equally: ${100 - d} ÷ 2 = ${lo}. So ${n2} has ${lo}p.`, `${n1} has ${lo} + ${d} = ${hi}p.`], ans: `${n1} ${hi}p, ${n2} ${lo}p` };
    } },
    { n: "Equal calculations", d: "Use what you know", h: "You can add in any order. If one number goes up by 1, the other goes down by 1.", g() {
      const a = R(300, 800), b = R(150, 499);
      return { p: ["Complete the calculations."], a: fill([`${a} + ${b} = ${b} +`, BX(a)], [`${a + 1} + ${b} = ${a + 2} +`, BX(b - 1)]), steps: ["Addition can be done in any order.", `${a} + ${b} = ${b} + ${a}.`, `${a + 2} is 1 more than ${a + 1}, so the other number must be 1 less: ${b - 1}.`], ans: `${a} and ${b - 1}` };
    } },
    { n: "Estimate by rounding", d: "Round to the nearest 1,000", h: "Round each number to the nearest thousand first.", g() {
      const r = (x) => Math.round(x / 1000) * 1000, a = R(1, 5) * 1000 + pick([R(520, 980), R(20, 480)]), b = R(1, 4) * 1000 + pick([R(520, 980), R(20, 480)]);
      return { p: [`Estimate the answer to ${nf(a)} + ${nf(b)}`, "Round each number to the nearest 1,000 first."], a: fill([BX(r(a)), "+", BX(r(b)), "=", BX(r(a) + r(b))]), steps: [`${nf(a)} rounds to ${nf(r(a))}.`, `${nf(b)} rounds to ${nf(r(b))}.`, `${nf(r(a))} + ${nf(r(b))} = ${nf(r(a) + r(b))}, so the answer is about ${nf(r(a) + r(b))}.`], ans: nf(r(a) + r(b)) };
    } },
  ],
});

function coveredArray(r, c) { // an array of counters with a card hiding the middle
  let s = "";
  for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += `<circle cx="${40 + j * 62}" cy="${40 + i * 62}" r="24" fill="${C.coral}" stroke="${INK}" stroke-width="2"/>`;
  return svg(c * 62 + 18, r * 62 + 18, s + `<rect x="${75}" y="${75}" width="${(c - 1) * 62 - 8}" height="${(r - 1) * 62 - 8}" rx="10" fill="#EFE7D3" stroke="var(--ink)" stroke-width="4"/>`, "An array of counters with some of them covered", Math.min(520, c * 52));
}
const unitBar = (n, v, col) => barModel([range(1, n).map(() => ({ w: 1, t: v, c: col, s: 52 }))], Math.min(700, n * 74));

addTest({
  id: "multiplication-division-a", o: 4, name: "Multiplication and division A",
  blurb: "Times tables to 12 × 12, fact families, multiples and problems.",
  skills: [
    { n: "Bar models", d: "Groups of equal size", h: "Count the parts for the number of bags. The number inside is how many in each bag.", g() {
      const [a, b] = sample(range(3, 9), 2), opts = shuffle([[a, b], [b, a], [a, a]]);
      return { p: [`Which bar model shows ${a} bags of ${b} sweets?`], a: choice(opts.map(([n, v], i) => unitBar(n, v, PAL6[i])), opts.findIndex(([n, v]) => n === a && v === b), 1), steps: [`${a} bags means ${a} equal parts.`, `Each part is worth ${b}.`, `The bar with ${a} parts of ${b} is shown in green.`], ans: `the bar with ${a} parts of ${b}` };
    } },
    { n: "Fact families", d: "Multiply and divide", h: "One array gives two multiplications and two divisions.", g() {
      const r = R(2, 5), c = R(3, 9), p = r * c;
      return { p: [`Each box contains ${c} eggs. There are ${r} boxes.`, "Complete the fact family."], pic: dots(r, c, C.sun), a: fill([`${r} × ${c} =`, B(p, 2)], [`${c} ×`, B(r, 2), `= ${p}`], [`${p} ÷ ${r} =`, B(c, 2)], [`${p} ÷`, B(c, 2), `= ${r}`]), steps: [`${r} rows of ${c} is ${r} × ${c} = ${p}.`, `Multiplying in the other order gives the same answer: ${c} × ${r} = ${p}.`, `Dividing undoes multiplying: ${p} ÷ ${r} = ${c} and ${p} ÷ ${c} = ${r}.`], ans: `${p}, ${r}, ${c} and ${c}` };
    } },
    { n: "Times tables", d: "Up to 12 × 12", h: "Use a fact you know and build on it.", g() {
      const a = R(6, 12), b = R(6, 9), c = R(11, 12), d = R(3, 12);
      return { p: ["Work out the multiplications."], a: fill([`${a} × ${b} =`, B(a * b, 3)], [`${c} × ${d} =`, B(c * d, 3)]), steps: [`${a} × ${b} = ${a * b}.`, c === 11 ? `For 11 ×, work out 10 × ${d} = ${10 * d} and add one more ${d}.` : `For 12 ×, work out 10 × ${d} = ${10 * d} and add 2 × ${d} = ${2 * d}.`, `${c} × ${d} = ${c * d}.`], ans: `${a * b} and ${c * d}` };
    } },
    { n: "Multiples", d: "Find them all", h: "A multiple of a number is in its times table. Try dividing.", g() {
      const n = pick([3, 4, 6, 7, 8, 9]), nT = R(2, 3), good = [n * R(2, 12), n * R(13, 25), n * R(26, 40)].slice(0, nT), bad = [];
      while (bad.length < 5 - nT) { const x = R(10, 140); if (x % n && !bad.includes(x)) bad.push(x); }
      const opts = [...new Set([...good, ...bad])].sort((x, y) => x - y);
      return { p: [`Which numbers are multiples of ${n}?`], a: picks(opts.map(String), opts.map((x, i) => (x % n === 0 ? i : -1)).filter((i) => i >= 0), 5), steps: [`A multiple of ${n} can be divided by ${n} with nothing left over.`, opts.filter((x) => x % n === 0).map((x) => `${x} = ${n} × ${x / n}`).join(", ") + ".", `The other numbers are not in the ${n} times table.`], ans: opts.filter((x) => x % n === 0).join(", ") };
    } },
    { n: "Hidden arrays", d: "Rows times columns", h: "Count along the top row and down the first column.", g() {
      const r = R(3, 6), c = R(4, 8);
      return { p: ["Part of the array is covered.", "How many counters are in the whole array?"], pic: coveredArray(r, c), a: fill(["There are", B(r, 1), "rows and", B(c, 1), "columns."], [`${r} × ${c} =`, B(r * c, 2)]), steps: [`Count down the side: ${r} rows.`, `Count along the top: ${c} columns.`, `${r} × ${c} = ${r * c} counters.`], ans: `${r} × ${c} = ${r * c}` };
    } },
    { n: "Two-step problems", d: "Bags and mugs", h: "Work out the cost of the bags first. What is left is spent on mugs.", g() {
      const a = pick([11, 12]), b = pick([7, 8, 9]), k = R(3, 7), m = R(2, 6), T = a * k + b * m;
      return { p: [`A bag costs £${a} and a mug costs £${b}`, `Miss Fisher spends £${T} in total on bags and mugs.`, `She buys ${k} bags.`, "How many mugs does she buy?"], a: fill([B(m, 2), "mugs"]), steps: [`The bags cost ${k} × £${a} = £${a * k}.`, `That leaves £${T} − £${a * k} = £${b * m} for mugs.`, `£${b * m} ÷ £${b} = ${m} mugs.`], ans: `${m} mugs` };
    } },
    { n: "Product and sum", d: "Find the pair", h: "List pairs of numbers that multiply to make the product. Then check which pair adds to the sum.", g() {
      let x, y;
      do { x = R(2, 12); y = R(2, 12); } while (x >= y);
      const opts = [x, y];
      while (opts.length < 6) { const z = R(1, 12); if (!opts.includes(z)) opts.push(z); }
      opts.sort((p, q) => p - q);
      return { p: [`The product of two numbers is ${x * y}`, `The sum of the two numbers is ${x + y}`, "Which two numbers are they?"], a: picks(opts.map(String), [opts.indexOf(x), opts.indexOf(y)], 6), steps: ["Product means multiply. Sum means add.", `${x} × ${y} = ${x * y}.`, `${x} + ${y} = ${x + y}, so the numbers are ${x} and ${y}.`], ans: `${x} and ${y}` };
    } },
    { n: "Balance the calculation", d: "Both sides are equal", h: "Work out the side that has no missing number first.", g() {
      const a = R(3, 9), m = R(2, 3), c = R(2, 6), b = a * m;
      return { p: ["Work out the missing number."], a: fill([`${a} ×`, B(m * c, 2), `= ${b} × ${c}`]), steps: [`Work out the right-hand side: ${b} × ${c} = ${b * c}.`, `${a} × ? = ${b * c}.`, `${b * c} ÷ ${a} = ${m * c}.`], ans: String(m * c) };
    } },
    { n: "Sticker book", d: "How many more?", h: "Find how many pages are still empty. Multiply by the number on each page.", g() {
      const p = pick([6, 8, 12, 9]), N = R(12, 20), f = R(4, N - 3);
      return { p: [`A sticker book can fit ${p} stickers on each page.`, `${f} out of ${N} pages of the book are full of stickers.`, "How many more stickers are needed to complete the sticker book?"], a: fill([B((N - f) * p, 3)]), steps: [`${N} − ${f} = ${N - f} pages are empty.`, `Each page needs ${p} stickers.`, `${N - f} × ${p} = ${(N - f) * p} stickers.`] };
    } },
  ],
});

addTest({
  id: "multiplication-division-b", o: 5, name: "Multiplication and division B",
  blurb: "Multiplying and dividing by 10 and 100, written methods and remainders.",
  skills: [
    { n: "× and ÷ by 10 and 100", d: "Choose the card", h: "Multiplying makes the digits move left. Dividing makes them move right.", g() {
      const ops = ["× 10", "× 100", "÷ 10", "÷ 100"], k = R(0, 3), a = R(12, 98), st = k === 0 ? a : k === 1 ? a : k === 2 ? a * 10 : a * 100, en = k === 0 ? a * 10 : k === 1 ? a * 100 : a;
      return { p: ["Which card completes the calculation?", `${nf(st)} ____ = ${nf(en)}`], a: choice(ops, k, 4), steps: [`${nf(en)} is ${k < 2 ? "greater" : "smaller"} than ${nf(st)}, so ${k < 2 ? "multiply" : "divide"}.`, `The digits have moved ${k % 2 ? "two places" : "one place"}.`, `${nf(st)} ${ops[k]} = ${nf(en)}.`], ans: ops[k] };
    } },
    { n: "Multiply 2 digits by 1 digit", d: "Use tens and ones", h: "Multiply the tens, multiply the ones, then add.", g() {
      const a = R(23, 89), b = R(3, 8), t = Math.floor(a / 10) * 10, o = a % 10;
      return { p: ["Complete the multiplication."], a: fill([`${a} × ${b} =`, B(a * b, 3)]), steps: [`${t} × ${b} = ${t * b}.`, `${o} × ${b} = ${o * b}.`, `${t * b} + ${o * b} = ${a * b}.`], ans: String(a * b) };
    } },
    { n: "Multiply 3 digits by 1 digit", d: "Short multiplication", h: "Multiply the ones, then the tens, then the hundreds. Carry when you need to.", g() {
      const a = R(123, 489), b = R(3, 8), h = Math.floor(a / 100) * 100, t = Math.floor((a % 100) / 10) * 10, o = a % 10;
      return { p: ["Complete the multiplication."], a: fill([`${a} × ${b} =`, BX(a * b)]), steps: [`${h} × ${b} = ${nf(h * b)}.`, `${t} × ${b} = ${t * b} and ${o} × ${b} = ${o * b}.`, `${nf(h * b)} + ${t * b} + ${o * b} = ${nf(a * b)}.`], ans: nf(a * b) };
    } },
    { n: "Divide with a part-whole model", d: "Split into easy parts", h: "Split the number into a multiple of ten of the divisor and the rest. Divide each part.", g() {
      const d = pick([3, 4, 5, 6]), q = R(12, 19), n = d * q, big = d * 10, rest = n - big;
      return { p: ["Use the part-whole model to complete the division."], pic: partWhole(n, big, rest), a: fill([`${n} ÷ ${d} =`, B(q, 2)]), steps: [`${big} ÷ ${d} = 10.`, `${rest} ÷ ${d} = ${rest / d}.`, `10 + ${rest / d} = ${q}, so ${n} ÷ ${d} = ${q}.`], ans: String(q) };
    } },
    { n: "Division with remainders", d: "What is left over?", h: "Find the nearest multiple below the number. What is left is the remainder.", g() {
      const d = pick([3, 4, 5, 6]), q = R(11, 24), r = R(1, d - 1), n = d * q + r;
      return { p: ["Complete the division."], a: fill([`${n} ÷ ${d} =`, B(q, 2), "remainder", B(r, 1)]), steps: [`${d} × ${q} = ${d * q}.`, `${n} − ${d * q} = ${r} left over.`, `${n} ÷ ${d} = ${q} remainder ${r}.`], ans: `${q} remainder ${r}` };
    } },
    { n: "Missing numbers", d: "Balance both sides", h: "Work out the side that has no missing number first.", g() {
      const a = R(12, 98);
      return { p: ["Work out the missing number."], a: fill([`${nf(a * 100)} ÷ 10 =`, B(a, 3), "× 10"]), steps: [`${nf(a * 100)} ÷ 10 = ${nf(a * 10)}.`, `? × 10 = ${nf(a * 10)}.`, `${nf(a * 10)} ÷ 10 = ${a}.`], ans: String(a) };
    } },
    { n: "Is there enough money?", d: "Multiply, then compare", h: "Work out the total cost. Compare it with the money.", g() {
      const k = R(4, 8), price = R(215, 395), budget = Math.round((k * price) / 500) * 500 || 500, cost = k * price;
      return { p: [`Mr Rose has £${nf(budget)}`, `He wants to buy ${k} new paintings.`, `Each painting costs £${price}`, "Does Mr Rose have enough money?"], a: YN(cost <= budget), steps: [`${k} × £${price} = £${nf(cost)}.`, `£${nf(cost)} is ${cost <= budget ? "not more" : "more"} than £${nf(budget)}.`, cost <= budget ? "Yes, he has enough money." : "No, he does not have enough money."], ans: cost <= budget ? "yes" : "no" };
    } },
    { n: "Left over", d: "Use remainders", h: "Find a multiple near the numbers. Then add what is left over.", g() {
      const nm = pick(NAMES), d = pick([4, 6, 8]), r = R(1, d - 1), base = d * R(8, 14), right = base + r, start = right - R(0, 3), opts = range(start, start + 3);
      return { p: [`${nm} puts eggs into boxes of ${d}`, `${nm} has ${r} ${r === 1 ? "egg" : "eggs"} left over.`, `How many eggs could ${nm} have?`], a: choice(opts.map(String), opts.indexOf(right), 4), steps: [`${base} is a multiple of ${d}: ${d} × ${base / d} = ${base}.`, `${r} left over means ${r} more than a multiple of ${d}.`, `${base} + ${r} = ${right}.`], ans: String(right) };
    } },
    { n: "Find the multiplier", d: "Work backwards", h: "Look at the ones digits. Which times table fact ends in that digit?", g() {
      const a = R(124, 598), m = R(3, 9);
      return { p: ["Work out the missing number."], a: fill([`${a} ×`, B(m, 1), `= ${nf(a * m)}`]), steps: [`Estimate: ${Math.round(a / 100) * 100} × ${m} = ${nf(Math.round(a / 100) * 100 * m)}, which is close to ${nf(a * m)}.`, `Check: ${a} × ${m} = ${nf(a * m)}.`, `The missing number is ${m}.`], ans: String(m) };
    } },
  ],
});


/* Year 4: Fractions; Decimals A; Money */
const fx = (n, d) => ({ f: [n, d] }); // a fraction with no boxes, for use in an answer row
const BM = (p) => B((p / 100).toFixed(2), 6); // a box for an amount in pounds, such as 6.70
const D2 = (x) => B(String(dp(x, 3)), String(dp(x, 3)).length + 1);

addTest({
  id: "fractions", o: 7, name: "Fractions",
  blurb: "Fractions greater than 1, mixed numbers, equivalent fractions, adding and subtracting.",
  skills: [
    { n: "Fraction shaded", d: "Name the fraction", h: "The bottom number is how many equal parts. The top number is how many are shaded.", g() {
      const d = pick([5, 6, 7, 8, 9, 10]), n = R(2, d - 1);
      return { p: ["What fraction of the shape is shaded?"], pic: fracBar(d, shaded(d, n), pick(PAL6)), a: fill([FN(n, d)]), steps: [`The shape is split into ${d} equal parts.`, `${n} parts are shaded.`, `${n}/${d} of the shape is shaded.`], ans: `${n}/${d}` };
    } },
    { n: "Fractions on a number line", d: "Between 0 and 1", h: "Count the equal jumps between 0 and 1. That is the bottom number.", g() {
      const d = pick([4, 5, 6, 8, 10]), n = R(1, d - 1);
      return { p: ["What fraction is the arrow pointing to?"], pic: nline({ min: 0, max: 1, n: d, labels: [[0, 0], [1, 1]], arrows: [[n / d, "?"]] }), a: fill([FN(n, d)]), steps: [`There are ${d} equal jumps from 0 to 1, so each jump is 1/${d}.`, `The arrow is ${n} ${n === 1 ? "jump" : "jumps"} from 0.`, `The arrow is pointing to ${n}/${d}.`], ans: `${n}/${d}` };
    } },
    { n: "Part-whole models", d: "Fractions that make a whole", h: "The parts add up to the whole. One whole is the same as 5/5 or 8/8.", g() {
      const d = pick([5, 6, 7, 8, 9, 10]), a = R(1, d - 2), whole = Math.random() < 0.5, b = whole ? d - a : R(1, d - a - 1), w = a + b;
      return { p: ["Complete the part-whole model."], pic: partWhole(whole ? "1" : `${w}/${d}`, `${a}/${d}`, "?", "r"), a: fill([FN(b, d)]), steps: [whole ? `One whole is the same as ${d}/${d}.` : `The whole is ${w}/${d}.`, `One part is ${a}/${d}.`, `${w}/${d} − ${a}/${d} = ${b}/${d}.`], ans: `${b}/${d}` };
    } },
    { n: "Less than, equal to or greater than 1", d: "Sort fractions", h: "Compare the top and bottom numbers. If they are equal, the fraction is one whole.", g() {
      const d = pick([4, 5, 6, 7, 8, 10]), k = R(0, 2), n = k === 0 ? R(1, d - 1) : k === 1 ? d : R(d + 1, 2 * d - 1);
      return { p: ["Is the fraction less than, equal to or greater than one whole?"], pic: big(fr(n, d)), a: choice(["less than one whole", "equal to one whole", "greater than one whole"], k, 1), steps: [`${d}/${d} is one whole.`, `${n} is ${k === 0 ? "less than" : k === 1 ? "equal to" : "greater than"} ${d}.`, `${n}/${d} is ${["less than", "equal to", "greater than"][k]} one whole.`], ans: ["less than one whole", "equal to one whole", "greater than one whole"][k] };
    } },
    { n: "Count in fractions", d: "Go past one whole", h: "Keep adding one more part each time. After a whole, write a mixed number.", g() {
      const nm = pick(NAMES), d = pick([5, 6, 7, 8, 9]), W = { 5: "fifths", 6: "sixths", 7: "sevenths", 8: "eighths", 9: "ninths" }[d], term = (k) => `<span style="white-space:nowrap">${k < d ? fr(k, d) : k === d ? "1" : mix(1, k - d, d)}</span>`;
      return { p: [`${nm} is counting up in ${W}.`, `What number will ${nm} say next?`], pic: big(range(d - 2, d + 2).map(term).join(", &nbsp;") + ", &nbsp;?"), a: fill([B(1, 1), FN(3, d)]), steps: [`Each number is 1/${d} more than the one before.`, `The last number is 1 and 2/${d}.`, `One more ${W.slice(0, -1)} makes 1 and 3/${d}.`], ans: `1 and 3/${d}` };
    } },
    { n: "Mixed numbers and improper fractions", d: "Convert between them", h: "How many wholes can you make? What is left over?", g() {
      const d = pick([3, 4, 5, 6]), w = R(1, 3), r = R(1, d - 1), n = w * d + r, toMixed = Math.random() < 0.5;
      return toMixed
        ? { p: ["Write the improper fraction as a mixed number."], pic: big(fr(n, d)), a: fill([fx(n, d), "=", B(w, 1), FN(r, d)]), steps: [`${d}/${d} makes one whole.`, `${n} ÷ ${d} = ${w} remainder ${r}, so there are ${w} wholes and ${r} left over.`, `${n}/${d} = ${w} and ${r}/${d}.`], ans: `${w} and ${r}/${d}` }
        : { p: ["Write the mixed number as an improper fraction."], pic: big(mix(w, r, d)), a: fill([FN(n, d)]), steps: [`Each whole is ${d}/${d}.`, `${w} ${w === 1 ? "whole is" : "wholes are"} ${w} × ${d} = ${w * d} parts. Add the other ${r}.`, `${w} and ${r}/${d} = ${n}/${d}.`], ans: `${n}/${d}` };
    } },
    { n: "Equivalent fractions", d: "Use a fraction wall", h: "Find the fraction on the wall. Look straight down to see what lines up with it.", g() {
      const [a, m] = pick([[3, 4], [3, 2], [4, 3], [4, 2], [2, 4], [2, 3], [5, 2], [6, 2]]), b = a * m, k = R(1, a - 1) || 1;
      return { p: ["Use the fraction wall to complete the equivalent fraction."], pic: fracWall([1, a, b]), a: fill([fx(k, a), "=", FN(k * m, b)]), steps: [`Each 1/${a} is the same width as ${m}/${b}.`, `${k}/${a} is ${k} lots of ${m}/${b}.`, `${k}/${a} = ${k * m}/${b}.`], ans: `${k * m}/${b}` };
    } },
    { n: "Add and subtract fractions", d: "Same denominator", h: "Add or subtract the top numbers. The bottom number stays the same.", g() {
      const d = pick([5, 6, 7, 8, 9, 10]), a = R(d + 1, 2 * d - 1), b = R(1, d - 1), c = R(Math.ceil(d / 2) + 1, d - 1), e = R(d - c + 1, d - 1);
      return { p: ["Complete the calculations."], a: fill([fx(a, d), "−", fx(b, d), "=", FN(a - b, d)], [fx(c, d), "+", fx(e, d), "= 1 +", FN(c + e - d, d)]), steps: [`${a}/${d} − ${b}/${d}: subtract the top numbers. ${a} − ${b} = ${a - b}, so the answer is ${a - b}/${d}.`, `${c}/${d} + ${e}/${d} = ${c + e}/${d}.`, `${c + e}/${d} is one whole (${d}/${d}) and ${c + e - d}/${d} more.`], ans: `${a - b}/${d} and ${c + e - d}/${d}` };
    } },
    { n: "Mixed numbers on a number line", d: "Read the arrow", h: "Find the whole number just before the arrow. Then count the parts after it.", g() {
      const d = pick([4, 5, 2, 3]), w = R(1, 3), r = R(1, d - 1);
      return { p: ["What number is the arrow pointing to?", "Write your answer as a mixed number."], pic: nline({ min: 0, max: 4, n: 4 * d, labels: range(0, 4).map((v) => [v, v]), arrows: [[w + r / d, "?"]] }), a: fill([B(w, 1), FN(r, d)]), steps: [`There are ${d} equal jumps between each whole number, so each jump is 1/${d}.`, `The arrow is ${r} ${r === 1 ? "jump" : "jumps"} after ${w}.`, `The arrow is pointing to ${w} and ${r}/${d}.`], ans: `${w} and ${r}/${d}` };
    } },
  ],
});

addTest({
  id: "decimals-a", o: 8, name: "Decimals A",
  blurb: "Tenths and hundredths as fractions and decimals, and dividing by 10 and 100.",
  skills: [
    { n: "Hundredths", d: "Fractions and decimals of a hundred square", h: "Each small square is one hundredth. Count the full columns in tens.", g() {
      const n = R(3, 97);
      return { p: ["What fraction of the hundred square is shaded?", "Write it as a fraction and as a decimal."], pic: hundredSq(n, pick(PAL6)), a: fill(["Fraction:", FN(n, 100)], ["Decimal:", D2(n / 100)]), steps: [`${Math.floor(n / 10)} full columns of 10 and ${n % 10} more squares are shaded: ${n} squares.`, `${n} out of 100 is ${n}/100.`, `${n}/100 = ${dp(n / 100)}.`], ans: `${n}/100 and ${dp(n / 100)}` };
    } },
    { n: "Decimals on a place value chart", d: "Ones, tenths and hundredths", h: "Check which column the counters are in.", g() {
      const d = R(2, 9), k = R(0, 2), c = [0, 0, 0]; c[k] = d;
      const vals = [d, dp(d / 10), dp(d / 100)];
      return { p: ["What number is shown on the place value chart?"], pic: pvGrid(["O", "Tth", "Hth"], c), a: choice(vals.map(String), k, 3), steps: [`There are ${d} counters in the ${["ones", "tenths", "hundredths"][k]} column.`, k === 0 ? `${d} ones is ${d}.` : `${d} ${k === 1 ? "tenths" : "hundredths"} is ${d}/${k === 1 ? 10 : 100}.`, `The number is ${vals[k]}.`], ans: String(vals[k]) };
    } },
    { n: "Tenths on a number line", d: "Read the arrow", h: "Each jump is one tenth, which is 0.1", g() {
      const a = R(0, 3), k = R(1, 9), v = dp(a + k / 10, 1);
      return { p: ["What number is the arrow pointing to?"], pic: nline({ min: a, max: a + 1, n: 10, labels: [[a, a], [a + 0.5, a + 0.5], [a + 1, a + 1]], arrows: [[v, "?"]] }), a: fill([D2(v)]), steps: [`There are 10 equal jumps between ${a} and ${a + 1}, so each jump is 0.1.`, `The arrow is ${k} ${k === 1 ? "jump" : "jumps"} after ${a}.`, `The arrow is pointing to ${v}.`], ans: String(v) };
    } },
    { n: "Tenths and hundredths", d: "Make a decimal number", h: "Tenths go straight after the decimal point. Hundredths come next.", g() {
      const nm = pick(NAMES), t = R(1, 9), h = R(1, 9), v = dp(t / 10 + h / 100);
      return { p: [`${nm} uses place value counters to make a number.`, "Complete the sentences."], pic: pvGrid(["O", "Tth", "Hth"], [0, t, h]), a: fill(["There are", B(t, 1), "tenths and", B(h, 1), "hundredths."], [`${nm}'s number is`, D2(v)]), steps: [`Count the 0.1 counters: ${t} tenths.`, `Count the 0.01 counters: ${h} hundredths.`, `${t} tenths and ${h} hundredths is ${v}.`], ans: `${t} tenths, ${h} hundredths, ${v}` };
    } },
    { n: "Divide 1 digit by 10", d: "Ones become tenths", h: "Dividing by 10 moves each digit one place to the right.", g() {
      const nm = pick(NAMES), a = R(2, 9);
      return { p: [`${nm} writes ${a} on a place value chart.`, `${nm} divides the number by 10`, "What is the answer?"], pic: pvGrid(["O", "Tth", "Hth"], [a, 0, 0]), a: fill([`${a} ÷ 10 =`, D2(a / 10)]), steps: ["Dividing by 10 moves each digit one place to the right.", `${a} ones become ${a} tenths.`, `${a} ÷ 10 = ${dp(a / 10)}.`], ans: String(dp(a / 10)) };
    } },
    { n: "Divide by 10 and 100", d: "Complete the calculations", h: "÷ 10 moves digits one place right. ÷ 100 moves them two places right.", g() {
      const a = R(2, 9), b = R(12, 98), c = R(1, 9);
      return { p: ["Complete the calculations."], a: fill([`${a} ÷ 100 =`, D2(a / 100)], [`${b} ÷ 10 =`, D2(b / 10)], [B(c, 2), `÷ 100 = ${dp(c / 100)}`]), steps: [`${a} ÷ 100: the ${a} moves two places right. ${a} ÷ 100 = ${dp(a / 100)}.`, `${b} ÷ 10: each digit moves one place right. ${b} ÷ 10 = ${dp(b / 10)}.`, `${dp(c / 100)} is ${c} ${c === 1 ? "hundredth" : "hundredths"}, so ${c} ÷ 100 = ${dp(c / 100)}.`], ans: `${dp(a / 100)}, ${dp(b / 10)} and ${c}` };
    } },
    { n: "Divide 2 digits by 100", d: "Tens become tenths", h: "The tens digit becomes tenths. The ones digit becomes hundredths.", g() {
      const a = R(12, 98);
      return { p: [`What is ${a} ÷ 100?`], a: fill([`${a} ÷ 100 =`, D2(a / 100)]), steps: ["Dividing by 100 moves each digit two places to the right.", `${Math.floor(a / 10)} tens become ${Math.floor(a / 10)} tenths. ${a % 10} ones become ${a % 10} hundredths.`, `${a} ÷ 100 = ${dp(a / 100)}.`], ans: String(dp(a / 100)) };
    } },
    { n: "Fractions and decimals", d: "Hundredths both ways", h: "The digits after the decimal point tell you how many hundredths.", g() {
      const a = R(11, 99), b = R(1, 99);
      return { p: ["Complete the statements."], a: fill([`${dp(a / 100).toFixed(2)} =`, FN(a, 100)], [fx(b, 100), "=", D2(b / 100)]), steps: [`${dp(a / 100).toFixed(2)} is ${a} hundredths, so it is ${a}/100.`, `${b}/100 is ${b} hundredths.`, `${b}/100 = ${dp(b / 100)}.`], ans: `${a}/100 and ${dp(b / 100)}` };
    } },
  ],
});

const amt = (p) => `${Math.floor(p / 100)} pounds and ${p % 100} pence`;
const SHOP = ["Pasta", "Tomatoes", "Bread", "Ice-cream", "Soup", "Magazine", "Chicken", "Cheese", "Apples", "Rice", "Juice", "Eggs"];

addTest({
  id: "money", o: 9, name: "Money",
  blurb: "Pounds and pence as decimals, comparing, estimating and working out change.",
  skills: [
    { n: "Pounds and pence", d: "Write amounts as decimals", h: "There are 100 pence in £1. Write the pence after the decimal point.", g() {
      const a = R(2, 15), b = pick([R(11, 99), R(1, 9)]), p = a * 100 + b;
      return { p: ["Complete the number sentence."], pic: partWhole("£ ?", `£${a}`, `${b}p`, "w"), a: fill([`£${a} + ${b}p = £`, BM(p)]), steps: [`£${a} is the whole pounds.`, b < 10 ? `${b}p is less than 10p, so write a zero first: .0${b}` : `${b}p goes after the decimal point.`, `£${a} + ${b}p = ${pounds(p)}.`], ans: pounds(p) };
    } },
    { n: "Compare amounts", d: "Use the signs", h: "Compare the pounds first. If they are the same, compare the pence.", g() {
      const a = R(3, 14) * 100 + R(10, 99), b = pick([a, Math.floor(a / 100) * 100 + Number(String(a % 100).split("").reverse().join("")), a + pick([-6, 6, -40, 40])]), wordsForm = Math.random() < 0.5;
      return { p: ["Which sign makes this correct?"], pic: big(`${pounds(a)} &nbsp;○&nbsp; ${wordsForm ? amt(b) : pounds(b)}`), a: cmp(a, b), steps: [wordsForm ? `${amt(b)} is ${pounds(b)}.` : `Both amounts have ${a >= 1000 ? "a number of" : ""} pounds and pence. Compare the pounds first.`.replace("  ", " "), `${pounds(a)} is ${cmpWord(a, b)} ${pounds(b)}.`] };
    } },
    { n: "Count money", d: "Notes and coins", h: "Add the pounds first. Then add the pence.", g() {
      const p = pick([500, 1000, 1500, 0]) + R(1, 4) * 100 + pick([50, 70, 20, 25, 75, 60, 85, 35]), list = coinsFor(p);
      return { p: ["How much money is there?"], pic: coins(list, 6), a: fill(["£", BM(p)]), steps: [`Add the pounds: £${Math.floor(p / 100)}.`, `Add the pence: ${p % 100}p.`, `Altogether there is ${pounds(p)}.`], ans: pounds(p) };
    } },
    { n: "Change", d: "Subtract from £10 or £20", h: "Count up from the price to the next pound. Then count up to the note.", g() {
      const nm = pick(NAMES), note = pick([1000, 1000, 2000]), cost = R(2, note / 100 - 2) * 100 + pick([45, 55, 35, 65, 75, 25, 85, 15, 95]), item = pick(["book", "game", "T-shirt", "football", "puzzle"]), up = 100 - (cost % 100);
      return { p: [`${nm} has £${note / 100}`, `${nm} spends ${pounds(cost)} on a ${item}.`, `How much money does ${nm} have left?`], a: fill(["£", BM(note - cost)]), steps: [`Count up from ${pounds(cost)} to the next pound: ${up}p makes ${pounds(cost + up)}.`, `From ${pounds(cost + up)} to £${note / 100} is ${pounds(note - cost - up)}.`, `${pounds(note - cost - up)} + ${up}p = ${pounds(note - cost)}.`], ans: pounds(note - cost) };
    } },
    { n: "Estimate a total", d: "Round to the nearest pound", h: "Round each price to the nearest pound. Then add.", g() {
      const items = sample(SHOP, 4), ps = items.map(() => R(0, 3) * 100 + pick([5, 15, 20, 25, 75, 85, 95, 99, 80, 10])).map((p) => (p < 50 ? p + 100 : p)), r = ps.map((p) => Math.round(p / 100)), est = sum(r), lo = est - R(0, 3), opts = range(lo, lo + 3);
      return { p: ["Here is a receipt.", "What is the best estimate for the total cost?"], pic: table(["Item", "Price"], items.map((it, i) => [it, pounds(ps[i])])), a: choice(opts.map((x) => `£${x}`), opts.indexOf(est), 4), steps: [`Round each price to the nearest pound: ${r.map((x) => `£${x}`).join(", ")}.`, `Add them: ${r.join(" + ")} = ${est}.`, `The best estimate is £${est}.`], ans: `£${est}` };
    } },
    { n: "Order amounts", d: "Least to most", h: "Write each amount the same way first, as pounds with a decimal point.", g() {
      const ns = sample(NAMES, 3), base = R(5, 15) * 100, ps = [base + R(30, 60), base + R(1, 9), base + R(61, 99)], sh = shuffle([0, 1, 2]), vals = sh.map((i) => ps[i]), fmt = [(p) => pounds(p), (p) => amt(p), (p) => `${p}p`], ans = [0, 1, 2].sort((i, j) => vals[i] - vals[j]);
      return { p: [...ns.map((n, i) => `${n} has ${fmt[i](vals[i])}.`), "Put the children in order.", "Start with the child who has the least money."], a: order(ns, ans, ["least", "most"]), steps: [ns.map((n, i) => `${n}: ${pounds(vals[i])}`).join(". ") + ".", "They all have the same number of pounds, so compare the pence.", `In order: ${ans.map((i) => ns[i]).join(", ")}.`], ans: ans.map((i) => ns[i]).join(", ") };
    } },
    { n: "Money box", d: "Lots of the same coin", h: "Work out each kind of coin on its own. Then add them up.", g() {
      const nm = pick(NAMES), a = R(2, 8), b = R(2, 5), c = R(2, 4), small = pick([20, 10]), p = a * 50 + b * small + c * 100;
      return { p: [`${nm} empties a money box.`, `• There are ${a} 50p coins.`, `• There are ${b} ${small}p coins.`, `• There are ${c} £1 coins.`, "How much money is there altogether?"], a: fill(["£", BM(p)]), steps: [`${a} × 50p = ${pounds(a * 50)} and ${b} × ${small}p = ${pounds(b * small)}.`, `${c} × £1 = ${pounds(c * 100)}.`, `${pounds(a * 50)} + ${pounds(b * small)} + ${pounds(c * 100)} = ${pounds(p)}.`], ans: pounds(p) };
    } },
    { n: "How much more?", d: "Add amounts of money", h: "Add the pounds, then add the pence. 100p makes another pound.", g() {
      const [n1, n2] = twoNames(), a = R(3, 9) * 100 + pick([20, 35, 45, 60, 75, 85]), b = R(2, 6) * 100 + pick([30, 50, 80, 90, 40]);
      return { p: [`${n1} has ${pounds(a)}`, `${n2} has ${pounds(b)} more than ${n1}.`, `How much money does ${n2} have?`], a: fill(["£", BM(a + b)]), steps: [`More than means add: ${pounds(a)} + ${pounds(b)}.`, `Add the pounds: £${Math.floor(a / 100) + Math.floor(b / 100)}. Add the pence: ${(a % 100) + (b % 100)}p.`, `${pounds(a)} + ${pounds(b)} = ${pounds(a + b)}.`], ans: pounds(a + b) };
    } },
  ],
});


/* Year 4: Area; Length and perimeter; Time */
const twoShapes = (a, b, gap = 1) => { const A = blob(a, 4, 3), Bc = blob(b, 4, 3), wA = cellsW(A); return { A, B: shift(Bc, wA + gap + 1, 0), w: wA + gap + 1 + cellsW(Bc) + 2, h: Math.max(cellsH(A), cellsH(Bc)) + 2 }; };
const twoPic = (S, cols) => sqGrid(S.w, S.h, [{ cells: shift(S.A, 1, 1), col: cols[0], label: "A" }, { cells: shift(S.B, 1, 1), col: cols[1], label: "B" }]);
const half = fr(1, 2), quarter = fr(1, 4);
const twoD = (n) => String(n).padStart(2, "0");
const M30 = ["April", "June", "September", "November"];
const daysIn = (m) => (m === "February" ? 28 : M30.includes(m) ? 30 : 31);

addTest({
  id: "area", o: 3, name: "Area",
  blurb: "Counting squares to find and compare the areas of shapes.",
  skills: [
    { n: "Greater area", d: "Compare two shapes", h: "Area is the space inside a shape. Count the squares in each shape.", g() {
      const [a, b] = sample(range(5, 11), 2), S = twoShapes(a, b);
      return { p: ["Which shape has the greater area?"], pic: twoPic(S, sample(PAL6, 2)), a: choice(["A", "B"], a > b ? 0 : 1, 2), steps: [`Shape A covers ${a} squares.`, `Shape B covers ${b} squares.`, `${Math.max(a, b)} is more than ${Math.min(a, b)}, so shape ${a > b ? "A" : "B"} has the greater area.`], ans: `Shape ${a > b ? "A" : "B"}` };
    } },
    { n: "Count squares", d: "Find the area", h: "Count every square inside the shape. Mark them off as you count.", g() {
      const n = R(7, 14), cells = blob(n, 5, 4);
      return { p: ["What is the area of the shape?"], pic: sqGrid(cellsW(cells) + 2, cellsH(cells) + 2, [{ cells: shift(cells, 1, 1), col: pick(PAL6) }]), a: fill([B(n, 2), "squares"]), steps: ["Area is the number of squares inside the shape.", `Count the squares one row at a time.`, `The area is ${n} squares.`], ans: `${n} squares` };
    } },
    { n: "Area of a rectangle", d: "Rows of squares", h: "Count the squares in one row. Then count how many rows there are.", g() {
      const w = R(3, 7), h = R(2, 5);
      return { p: ["What is the area of the rectangle?"], pic: sqGrid(w + 2, h + 2, [{ cells: rectCells(1, 1, w, h), col: pick(PAL6) }]), a: fill([B(w * h, 2), "squares"]), steps: [`There are ${w} squares in each row.`, `There are ${h} rows.`, `${h} × ${w} = ${w * h} squares.`], ans: `${w * h} squares` };
    } },
    { n: "Match shapes to areas", d: "Count carefully", h: "Count the squares in each shape. Then find the matching label.", g() {
      const ns = sample(range(5, 12), 3), ord = shuffle([0, 1, 2]), cols = sample(PAL6, 3);
      return { p: ["Match each shape to its area."], a: match(ns.map((n, i) => { const c = blob(n, 4, 3); return sqGrid(cellsW(c) + 2, cellsH(c) + 2, [{ cells: shift(c, 1, 1), col: cols[i] }], 190); }), ord.map((i) => `${ns[i]} squares`), ns.map((_, i) => ord.indexOf(i))), steps: ["Count the squares inside each shape.", `The areas are ${ns.join(", ")} squares.`, "Each shape is matched to its number of squares."] };
    } },
    { n: "Compare areas", d: "Use the signs", h: "Count the squares in each shape first.", g() {
      const a = R(5, 11), b = Math.random() < 0.3 ? a : R(5, 11), S = twoShapes(a, b);
      return { p: ["Which sign compares the areas?", "area of A ____ area of B"], pic: twoPic(S, sample(PAL6, 2)), a: cmp(a, b), steps: [`Shape A has an area of ${a} squares.`, `Shape B has an area of ${b} squares.`, `${a} is ${cmpWord(a, b)} ${b}.`] };
    } },
    { n: "Make a rectangle", d: "Choose the right size", h: "Multiply the number of rows by the number in each row.", g() {
      const [w, h] = pick([[3, 6], [2, 9], [3, 5], [4, 5], [3, 8], [4, 6], [2, 7], [3, 4], [2, 8]]), n = w * h, wrong = [[w + 1, h], [w, h - 1], [w + 1, h + 1]];
      return { p: [`${pick(NAMES)} wants to draw a rectangle with an area of ${n} squares.`, "Which rectangle could it be?"], a: mc(`${w} rows of ${h} squares`, wrong.map(([x, y]) => `${x} rows of ${y} squares`), 2), steps: ["The area of a rectangle is rows × squares in each row.", `${w} × ${h} = ${n}.`, `${w} rows of ${h} squares has an area of ${n} squares.`] };
    } },
    { n: "Same area?", d: "Check a claim", h: "Shapes can look different and still have the same area. Count the squares.", g() {
      const nm = pick(NAMES), a = R(5, 10), same = Math.random() < 0.5, b = same ? a : a + pick([-1, 1]), S = twoShapes(a, b);
      return { p: [`${nm} says, "The shapes have the same area."`, `Is ${nm} correct?`], pic: twoPic(S, sample(PAL6, 2)), a: YN(same), steps: [`Shape A has an area of ${a} squares.`, `Shape B has an area of ${b} squares.`, same ? `Both areas are ${a} squares, so ${nm} is correct.` : `${a} and ${b} are different, so ${nm} is not correct.`], ans: same ? "yes" : "no" };
    } },
  ],
});

function regPic(n, s, col) { // a regular polygon with one side labelled
  const pts = regular(n, 110, 100, 78, n % 2 ? -90 : -90 + 180 / n);
  return svg(220, 216, poly(pts, col) + tx(110, 208, `${s} cm`, 26), `A regular shape with ${n} sides of ${s} cm`, 150);
}
const SHAPEN = { 3: "equilateral triangle", 4: "square", 5: "regular pentagon", 6: "regular hexagon", 8: "regular octagon" };

addTest({
  id: "length-perimeter", o: 6, name: "Length and perimeter",
  blurb: "Kilometres and metres, and the perimeter of rectangles and other shapes.",
  skills: [
    { n: "Metres and kilometres", d: "Make 1 km", h: "1 km is the same as 1,000 m.", g() {
      const a = R(1, 9) * 100 + pick([0, 0, 50]);
      return { p: ["Complete the bar model."], pic: barModel([[{ w: 1000, t: "1 km", c: C.sun }], [{ w: Math.max(a, 220), t: `${a} m` }, { w: Math.max(1000 - a, 220), t: "? m" }]]), a: fill([`${a} m +`, B(1000 - a, 3), "m = 1 km"]), steps: ["1 km = 1,000 m.", `1,000 − ${a} = ${1000 - a}.`, `${a} m + ${1000 - a} m = 1 km.`], ans: `${1000 - a} m` };
    } },
    { n: "Compare lengths", d: "Metres and kilometres", h: "Change every length into metres first.", g() {
      const T = pick([300, 400, 600, 700]), frac = pick([[half, 500], [quarter, 250]]);
      let opts;
      do { opts = sample([[`${T + 150} m`, T + 150], [`${frac[0]} km`, frac[1]], [`${R(2, 9) * 10} m`, 50], [`${R(2, 6)} km`, 5000], [`${T - 50} m`, T - 50]], 4); } while (!opts.some((o) => o[1] < T) || !opts.some((o) => o[1] >= T));
      return { p: [`Which lengths are less than ${T} m?`], a: picks(opts.map((o) => o[0]), opts.map((o, i) => (o[1] < T ? i : -1)).filter((i) => i >= 0), 4), steps: ["1 km = 1,000 m, so half a kilometre is 500 m and a quarter of a kilometre is 250 m.", "Change each length into metres.", `The lengths less than ${T} m are shown in green.`], ans: "shown in green" };
    } },
    { n: "Perimeter on a grid", d: "Count around the outside", h: "Perimeter is the distance all the way around. Count the sides of the squares on the edge.", g() {
      const w = R(2, 7), h = R(2, 5);
      return { p: ["Each square is 1 cm long.", "What is the perimeter of the rectangle?"], pic: sqGrid(w + 2, h + 2, [{ cells: rectCells(1, 1, w, h), col: pick(PAL6) }]), a: fill([B(2 * (w + h), 2), "cm"]), steps: [`The rectangle is ${w} cm long and ${h} cm wide.`, `Add all four sides: ${w} + ${h} + ${w} + ${h}.`, `The perimeter is ${2 * (w + h)} cm.`], ans: `${2 * (w + h)} cm` };
    } },
    { n: "Order perimeters", d: "Longest to shortest", h: "Add all four sides of each rectangle. Opposite sides are equal.", g() {
      let dims;
      do { dims = [[R(4, 9), R(2, 4)], [R(5, 12), R(2, 3)], [R(3, 6), R(3, 6)]]; } while (new Set(dims.map(([a, b]) => a + b)).size < 3);
      const per = dims.map(([a, b]) => 2 * (a + b)), ans = [0, 1, 2].sort((i, j) => per[j] - per[i]);
      return { p: ["Order the shapes from longest perimeter to shortest perimeter."], pic: dims.map(([a, b], i) => `<div style="display:flex;align-items:center;gap:10px;justify-content:center"><b style="font-size:1.3rem">${"ABC"[i]}</b><div style="flex:0 1 ${a * 22 + 170}px;min-width:0">${rectLab(a * 22, b * 22, `${a} cm`, `${b} cm`, PAL6[i], a * 22 + 170)}</div></div>`).join(""), a: order(["A", "B", "C"], ans, ["longest", "shortest"]), steps: dims.map(([a, b], i) => `${"ABC"[i]}: ${a} + ${b} + ${a} + ${b} = ${per[i]} cm.`), ans: ans.map((i) => "ABC"[i]).join(", ") };
    } },
    { n: "Regular polygons", d: "All sides are equal", h: "Multiply the side length by the number of sides.", g() {
      const P = pick([12, 18, 24, 20, 30]), all = [3, 4, 5, 6, 8].filter((n) => P % n === 0), good = sample(all, Math.min(2, all.length)).map((n) => [n, P / n]), bad = sample([3, 4, 5, 6, 8].filter((n) => !good.some((g) => g[0] === n)), 4 - good.length).map((n) => [n, P % n === 0 ? P / n + 1 : Math.round(P / n)]), opts = shuffle([...good, ...bad]);
      return { p: ["All the shapes are regular polygons.", `Which shapes have a perimeter of ${P} cm?`], a: picks(opts.map(([n, s], i) => regPic(n, s, PAL6[i])), opts.map(([n, s], i) => (n * s === P ? i : -1)).filter((i) => i >= 0), 4), steps: ["A regular polygon has equal sides, so perimeter = side length × number of sides.", opts.map(([n, s]) => `${n} × ${s} = ${n * s}`).join(", ") + ".", `The shapes with a perimeter of ${P} cm are shown in green.`], ans: good.map(([n, s]) => `${SHAPEN[n]} (${s} cm sides)`).join(", ") };
    } },
    { n: "Find a missing side", d: "Work backwards from the perimeter", h: "Half the perimeter is one length plus one width.", g() {
      const L = R(5, 12), W = R(2, L - 1), P = 2 * (L + W);
      return { p: [`A rectangle has a perimeter of ${P} cm.`, `The length of the rectangle is ${L} cm.`, "What is the width of the rectangle?"], pic: rectLab(L * 18, W * 18, `${L} cm`, "?", C.sky), a: fill([B(W, 2), "cm"]), steps: [`Half of the perimeter is one length plus one width: ${P} ÷ 2 = ${L + W}.`, `${L + W} − ${L} = ${W}.`, `The width is ${W} cm.`], ans: `${W} cm` };
    } },
    { n: "Kilometres and metres", d: "Find the difference", h: "Change both distances into metres first.", g() {
      const [n1, n2] = twoNames(), a = R(3, 6), b = R(1, 9) * 100, c = R(11, (a - 1) * 10 + 9) * 100, tot = a * 1000 + b;
      return { p: [`${n1} cycles ${a} km and ${b} m.`, `${n2} cycles ${nf(c)} m.`, `How much further does ${n1} cycle than ${n2}?`], a: fill([BX(tot - c), "m"]), steps: [`${a} km = ${nf(a * 1000)} m, so ${n1} cycles ${nf(tot)} m.`, `${nf(tot)} − ${nf(c)} = ${nf(tot - c)}.`, `${n1} cycles ${nf(tot - c)} m further.`], ans: `${nf(tot - c)} m` };
    } },
    { n: "Perimeter of an L-shape", d: "Find the missing sides first", h: "The sides going across must match. So must the sides going up and down.", g() {
      const W = R(6, 12), H = R(5, 10), a = R(2, W - 2), b = R(2, H - 2), k = 20;
      return { p: ["Work out the perimeter of the shape."], pic: polyLab([[0, 0], [(W - a) * k, 0], [(W - a) * k, b * k], [W * k, b * k], [W * k, H * k], [0, H * k]], [`${W - a} cm`, null, null, `${H - b} cm`, `${W} cm`, `${H} cm`], C.sand || "#F4E3B5", 380), a: fill([B(2 * (W + H), 2), "cm"]), steps: [`The missing side across is ${W} − ${W - a} = ${a} cm.`, `The missing side going down is ${H} − ${H - b} = ${b} cm.`, `Add all six sides: ${W - a} + ${b} + ${a} + ${H - b} + ${W} + ${H} = ${2 * (W + H)} cm.`], ans: `${2 * (W + H)} cm` };
    } },
    { n: "Possible perimeters", d: "Whole-number sides", h: "Perimeter = 2 × (length + width). Try each whole-number width.", g() {
      const s = R(3, 5), w1 = R(1, 4), w2 = R(5, 9), odd = 2 * (s + R(2, 8)) + 1, bigP = 2 * (s + R(10, 13)), opts = [odd, 2 * (s + w1), 2 * (s + w2), bigP].sort((x, y) => x - y);
      return { p: [`One side of a rectangle is ${s} m long.`, "Each side length is a whole number less than 10 m.", "Which perimeters are possible?"], pic: rectLab(200, 110, "?", `${s} m`, C.sky, 280), a: picks(opts.map((x) => `${x} m`), [opts.indexOf(2 * (s + w1)), opts.indexOf(2 * (s + w2))].sort((x, y) => x - y), 4), steps: [`The perimeter is 2 × (${s} + the other side), so it is always even.`, `With the other side from 1 m to 9 m, the perimeter is between ${2 * (s + 1)} m and ${2 * (s + 9)} m.`, `${2 * (s + w1)} m (other side ${w1} m) and ${2 * (s + w2)} m (other side ${w2} m) are possible.`], ans: `${2 * (s + w1)} m and ${2 * (s + w2)} m` };
    } },
  ],
});

addTest({
  id: "time", o: 10, name: "Time",
  blurb: "Analogue and digital clocks, the 24-hour clock, and units of time.",
  skills: [
    { n: "Analogue and digital", d: "Match the clocks", h: "The hour comes first on a digital clock. Then the minutes past the hour.", g() {
      let ts;
      do { ts = [0, 1, 2].map(() => [R(1, 12), pick([0, 15, 30, 45, 5, 10, 20, 25, 35, 40, 50, 55, R(1, 59)])]); } while (new Set(ts.map((t) => t.join(":"))).size < 3);
      const ord = shuffle([0, 1, 2]);
      return { p: ["Match the analogue clocks to the digital times."], a: match(ts.map(([h, m]) => clock(h, m, { maxw: 120 })), ord.map((i) => `${twoD(ts[i][0])}:${twoD(ts[i][1])}`), ts.map((_, i) => ord.indexOf(i))), steps: ts.map(([h, m]) => `The clock showing ${timeWords(h, m)} is ${twoD(h)}:${twoD(m)}.`) };
    } },
    { n: "Days in a month", d: "30, 31, 28 or 29", h: "30 days has September, April, June and November. All the rest have 31, except February.", g() {
      const [a, b] = sample(MONTHS.filter((m) => m !== "February"), 2);
      return { p: ["Complete the sentences."], a: fill([`${a} has`, B(daysIn(a), 2), "days."], [`${b} has`, B(daysIn(b), 2), "days."]), steps: ["April, June, September and November have 30 days.", "February has 28 days, or 29 in a leap year. All the other months have 31 days.", `${a} has ${daysIn(a)} days and ${b} has ${daysIn(b)} days.`], ans: `${daysIn(a)} and ${daysIn(b)}` };
    } },
    { n: "Later times", d: "Add minutes", h: "Count on to the next o'clock first. Then add what is left.", g() {
      const nm = pick(NAMES), h = R(1, 11), m = pick([10, 20, 25, 40, 50, 15, 45]), k = pick([25, 35, 45, 50, 55]), tot = h * 60 + m + k, h2 = Math.floor(tot / 60), m2 = tot % 60;
      return { p: [`${nm} leaves the house at ${timeWords(h, m)}.`, `${nm} arrives at the shop ${k} minutes later.`, `What time does ${nm} arrive?`, "Write the time as it looks on a digital clock."], pic: clock(h, m), a: fill([B(h2, 2), ":", B(twoD(m2), 2)]), steps: [`${cap(timeWords(h, m))} is ${h}:${twoD(m)}.`, m + k >= 60 ? `${60 - m} minutes takes you to ${h + 1}:00. That leaves ${k - (60 - m)} more minutes.` : `${m} + ${k} = ${m + k} minutes past ${h}.`, `${nm} arrives at ${h2}:${twoD(m2)}.`], ans: `${h2}:${twoD(m2)}` };
    } },
    { n: "Time facts", d: "Seconds, minutes, hours, days", h: "60 seconds = 1 minute. 60 minutes = 1 hour. 24 hours = 1 day.", g() {
      const [a, b] = sample([["seconds in a minute", 60], ["minutes in an hour", 60], ["minutes in half an hour", 30], ["minutes in a quarter of an hour", 15], ["hours in a day", 24], ["months in a year", 12], ["days in a week", 7], ["days in a year that is not a leap year", 365], ["seconds in half a minute", 30]], 2);
      return { p: ["Complete the sentences."], a: fill(["There are", B(a[1], 3), a[0] + "."], ["There are", B(b[1], 3), b[0] + "."]), steps: [`There are ${a[1]} ${a[0]}.`, `There are ${b[1]} ${b[0]}.`], ans: `${a[1]} and ${b[1]}` };
    } },
    { n: "24-hour clock", d: "Match the time", h: "After 12 noon, take away 12 to find the pm time.", g() {
      const h = R(13, 21), m = pick([0, 15, 30, 45]), part = h < 18 ? "afternoon" : "evening", opts = shuffle([[`${timeWords(h - 12, m)} in the ${part}`, 1], [`${h - 12}:${twoD(m)} am`, 0], [`${h - 12}:${twoD(m)} pm`, 1], [`${h - 10}:${twoD(m)} pm`, 0]]);
      return { p: ["Which times match the time on the digital clock?"], pic: digital(`${h}:${twoD(m)}`), a: picks(opts.map((o) => o[0]), opts.map((o, i) => (o[1] ? i : -1)).filter((i) => i >= 0), 2), steps: [`${h} is more than 12, so the time is after noon: pm.`, `${h} − 12 = ${h - 12}, so the time is ${h - 12}:${twoD(m)} pm.`, `That is ${timeWords(h - 12, m)} in the ${part}.`], ans: `${h - 12}:${twoD(m)} pm and ${timeWords(h - 12, m)} in the ${part}` };
    } },
    { n: "Seconds and minutes", d: "How many in the time?", h: "There are 60 seconds in 1 minute.", g() {
      const s = pick([10, 15, 20, 30]), k = R(3, 9), per = 60 / s;
      return { p: [`A machine makes one gadget every ${s} seconds.`, "Complete the sentences."], a: fill(["In 1 minute it makes", B(per, 2), "gadgets."], [`In ${k} minutes it makes`, B(per * k, 2), "gadgets."]), steps: [`1 minute = 60 seconds.`, `60 ÷ ${s} = ${per}, so it makes ${per} gadgets in 1 minute.`, `${per} × ${k} = ${per * k} gadgets in ${k} minutes.`], ans: `${per} and ${per * k}` };
    } },
    { n: "Compare lengths of time", d: "Hours and minutes", h: "Change hours into minutes: multiply by 60.", g() {
      const A = pick(["Miss Rose", "Mr Khan", "Miss Hill"]), Bn = pick(["Mrs Smith", "Mr Patel", "Mrs Jones"]), h = R(2, 4), m = R(1, 5) * 10, ta = h * 60 + m, tb = ta + pick([-40, -30, -20, 20, 30, 40, 50]), slow = ta > tb ? A : Bn;
      return { p: [`${A} and ${Bn} both go for a walk.`, `• ${A} takes ${h} hours and ${m} minutes.`, `• ${Bn} takes ${tb} minutes.`, `${slow} takes longer. How much longer?`], a: fill([B(Math.abs(ta - tb), 2), "minutes"]), steps: [`${h} hours = ${h * 60} minutes, so ${A} takes ${h * 60} + ${m} = ${ta} minutes.`, `${Bn} takes ${tb} minutes.`, `${Math.max(ta, tb)} − ${Math.min(ta, tb)} = ${Math.abs(ta - tb)} minutes.`], ans: `${Math.abs(ta - tb)} minutes` };
    } },
  ],
});


/* Year 4: Shape; Statistics; Position and direction */
const angleType = (d) => (d < 90 ? "acute" : d === 90 ? "right" : d < 180 ? "obtuse" : "reflex");
const lettered = (pics, w = 150) => `<div style="display:grid;grid-template-columns:repeat(${pics.length === 4 ? 2 : pics.length},minmax(0,${w + 30}px));gap:6px 18px;justify-content:center">${pics.map((p, i) => `<div><div style="text-align:center;font-weight:700;font-size:1.2rem">${"ABCD"[i]}</div>${p}</div>`).join("")}</div>`;
const SHAPE_TF = [
  ["All the sides of an isosceles triangle are equal.", 0, "An isosceles triangle has two equal sides. An equilateral triangle has three."],
  ["All the sides of an equilateral triangle are equal.", 1, "Equilateral means equal sides."],
  ["All the angles in a regular hexagon are equal.", 1, "A regular shape has equal sides and equal angles."],
  ["All the angles in a regular pentagon are equal.", 1, "A regular shape has equal sides and equal angles."],
  ["A scalene triangle can have a right angle.", 1, "A scalene triangle has three different side lengths. One of its angles can be a right angle."],
  ["An isosceles triangle can have a right angle.", 1, "A right-angled triangle can have two equal sides."],
  ["An equilateral triangle can have a right angle.", 0, "Every angle in an equilateral triangle is the same size, and it is smaller than a right angle."],
  ["A scalene triangle has two equal sides.", 0, "All three sides of a scalene triangle are different lengths."],
  ["A square is a regular quadrilateral.", 1, "A square has four equal sides and four equal angles."],
  ["An obtuse angle is smaller than a right angle.", 0, "An obtuse angle is greater than a right angle. An acute angle is smaller."],
  ["A rectangle has four right angles.", 1, "Every corner of a rectangle is a right angle."],
  ["A triangle can have two right angles.", 0, "If two angles were right angles, the sides would never meet."],
];
const QUAD4 = {
  square: [[40, 40], [160, 40], [160, 160], [40, 160]], rectangle: [[20, 55], [180, 55], [180, 145], [20, 145]], rhombus: [[100, 20], [170, 100], [100, 180], [30, 100]],
  parallelogram: [[55, 55], [185, 55], [145, 145], [15, 145]], trapezium: [[65, 55], [135, 55], [180, 145], [20, 145]], kite: [[100, 20], [155, 80], [100, 185], [45, 80]],
};
const QCLUES = [
  ["parallelogram", ["The sides of the shape are not all equal in length.", "The shape has no right angles.", "It has 2 pairs of parallel sides."]],
  ["rhombus", ["All the sides of the shape are equal in length.", "The shape has no right angles.", "It has 2 pairs of parallel sides."]],
  ["rectangle", ["The sides of the shape are not all equal in length.", "The shape has 4 right angles.", "It has 2 pairs of parallel sides."]],
  ["square", ["All the sides of the shape are equal in length.", "The shape has 4 right angles.", "It has 2 pairs of parallel sides."]],
  ["trapezium", ["The sides of the shape are not all equal in length.", "The shape has no right angles.", "It has exactly 1 pair of parallel sides."]],
  ["kite", ["It has 2 pairs of equal sides. The equal sides are next to each other.", "The shape has no right angles.", "It has no parallel sides."]],
];
const SYMS = [["square", QUAD4.square, 4], ["rectangle", QUAD4.rectangle, 2], ["rhombus", QUAD4.rhombus, 2], ["kite", QUAD4.kite, 1], ["parallelogram", QUAD4.parallelogram, 0], ["equilateral triangle", regular(3, 100, 112, 88), 3], ["isosceles triangle", [[100, 20], [160, 180], [40, 180]], 1], ["regular pentagon", regular(5, 100, 105, 85), 5], ["regular hexagon", regular(6, 100, 100, 85), 6]];
function symPic(left, right, w, h) { // a pattern on a grid with a mirror line down the middle
  const u = 44;
  let s = `<rect x="2" y="2" width="${2 * w * u}" height="${h * u}" fill="var(--surface)"/>`;
  left.forEach(([x, y]) => (s += `<rect x="${2 + x * u}" y="${2 + y * u}" width="${u}" height="${u}" fill="${C.sky}"/>`));
  right.forEach(([x, y]) => (s += `<rect x="${2 + (w + x) * u}" y="${2 + y * u}" width="${u}" height="${u}" fill="${C.sky}"/>`));
  for (let i = 0; i <= 2 * w; i++) s += ln(2 + i * u, 2, 2 + i * u, 2 + h * u, "var(--line)", 2);
  for (let j = 0; j <= h; j++) s += ln(2, 2 + j * u, 2 + 2 * w * u, 2 + j * u, "var(--line)", 2);
  return svg(2 * w * u + 4, h * u + 4, s + ln(2 + w * u, 0, 2 + w * u, h * u + 4, C.coral, 5, 'stroke-dasharray="10 7"'), "A pattern on a grid with a mirror line", 250);
}

addTest({
  id: "shape", o: 11, name: "Shape",
  blurb: "Angles, triangles, quadrilaterals and lines of symmetry.",
  skills: [
    { n: "Order angles", d: "Smallest to greatest", h: "Look at how far one line has turned from the other. A bigger turn is a greater angle.", g() {
      const degs = shuffle([R(20, 40), R(60, 80), R(100, 125), R(145, 165)]), ans = [0, 1, 2, 3].sort((i, j) => degs[i] - degs[j]);
      return { p: ["Here are four angles.", "Order the angles from smallest to greatest."], pic: lettered(degs.map((d) => anglePic(d, R(0, 3) * 20, C.sun, "", 170)), 170), a: order(["A", "B", "C", "D"], ans, ["smallest", "greatest"]), steps: ["The size of an angle is how much turn there is between the two lines.", `The smallest turn is ${"ABCD"[ans[0]]}. The greatest turn is ${"ABCD"[ans[3]]}.`, `In order: ${ans.map((i) => "ABCD"[i]).join(", ")}.`], ans: ans.map((i) => "ABCD"[i]).join(", ") };
    } },
    { n: "Acute, right or obtuse", d: "Name the angle", h: "Compare the angle with a right angle (a square corner).", g() {
      const k = R(0, 2), d = [R(25, 70), 90, R(110, 160)][k], names = ["acute angle", "right angle", "obtuse angle"];
      return { p: ["What type of angle is this?"], pic: anglePic(d, R(0, 8) * 20, pick(PAL6), "", 270), a: choice(names, k, 3), steps: ["A right angle is a quarter turn, like the corner of a square.", k === 0 ? "This angle is smaller than a right angle." : k === 1 ? "This angle is exactly a quarter turn." : "This angle is greater than a right angle but less than a straight line.", `It is ${an(names[k])}.`], ans: names[k] };
    } },
    { n: "True or false?", d: "Facts about shapes", h: "Think about what the name of the shape tells you.", g() {
      const [s, t, why] = pick(SHAPE_TF);
      return { p: ["Is the statement true or false?", s], a: TF(t), steps: [why, `The statement is ${t ? "true" : "false"}.`], ans: t ? "true" : "false" };
    } },
    { n: "Name the quadrilateral", d: "Use the clues", h: "Check each clue against each shape. Only one shape fits all three.", g() {
      const [name, clues] = pick(QCLUES), names = shuffle(Object.keys(QUAD4)).filter((n) => n !== name).slice(0, 3).concat(name).sort(), cols = sample(PAL6, 4);
      return { p: ["Which shape matches the description?", ...clues.map((c) => "• " + c)], a: choice(names.map((n, i) => `<div style="display:flex;flex-direction:column;align-items:center;width:100%">${svg(200, 200, poly(QUAD4[n], cols[i]), "A quadrilateral", 130)}<div>${n}</div></div>`), names.indexOf(name), 4), steps: [clues[0], clues[1] + " " + clues[2], `The shape is ${an(name)}.`], ans: an(name) };
    } },
    { n: "Lines of symmetry", d: "How many?", h: "A line of symmetry cuts a shape into two halves that match exactly when folded.", g() {
      const [name, pts, n] = pick(SYMS);
      return { p: [`How many lines of symmetry does this ${name} have?`], pic: svg(200, 200, poly(pts, pick(PAL6)), `A ${name}`, 190), a: fill([B(n, 1)]), steps: ["A line of symmetry is a fold line where both halves match exactly.", n === 0 ? "Folding a parallelogram along any line never makes the halves match." : `You can fold this ${name} in ${n} different ${n === 1 ? "way" : "ways"} so that the halves match.`, `It has ${n} ${n === 1 ? "line" : "lines"} of symmetry.`], ans: String(n) };
    } },
    { n: "Types of triangle", d: "Look at the sides", h: "Count how many sides are the same length.", g() {
      const k = R(0, 2), names = ["equilateral", "isosceles", "scalene"], a = R(4, 9), leg = a + R(1, 4), sides = k === 0 ? [a, a, a] : k === 1 ? [leg, leg, a] : [a + 5, a + 1, a + 3];
      const pts = k === 0 ? [[100, 20], [192, 180], [8, 180]] : k === 1 ? [[100, 10], [165, 180], [35, 180]] : [[40, 30], [200, 180], [10, 180]];
      return { p: ["What type of triangle is this?"], pic: polyLab(pts, [`${sides[0]} cm`, `${sides[2]} cm`, `${sides[1]} cm`], pick(PAL6), 300), a: choice(names, k, 3), steps: [`The sides are ${sides[0]} cm, ${sides[1]} cm and ${sides[2]} cm.`, k === 0 ? "All three sides are equal." : k === 1 ? "Exactly two sides are equal." : "All three sides are different.", `It is ${an(names[k])} triangle.`], ans: names[k] };
    } },
    { n: "Reflect a pattern", d: "Use the mirror line", h: "Each square must be the same distance from the mirror line on the other side.", g() {
      const w = 3, h = 4, key = (c) => c.map((p) => p.join(",")).sort().join("|");
      let left, mirror, copy, flipV;
      do { left = sample(rectCells(0, 0, w, h), R(4, 6)); mirror = left.map(([x, y]) => [w - 1 - x, y]); copy = left.map(([x, y]) => [x, y]); flipV = left.map(([x, y]) => [w - 1 - x, h - 1 - y]); } while (key(mirror) === key(copy) || key(mirror) === key(flipV) || key(copy) === key(flipV));
      const opts = shuffle([mirror, copy, flipV]);
      return { p: ["The pattern is reflected in the mirror line.", "Which picture shows the finished pattern?"], a: choice(opts.map((o) => symPic(left, o, w, h)), opts.indexOf(mirror), 3), steps: ["A reflection flips the pattern over the mirror line.", "Squares next to the mirror line stay next to it. Squares far away stay far away.", "The correct picture is shown in green."], ans: "shown in green" };
    } },
  ],
});

const DAYS5 = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const PETS = ["dog", "cat", "fish", "rabbit", "hamster", "bird"];
function pictoQ() { const key = pick([4, 8, 10, 20]), sy = pick(["circle", "star"]), col = pick(PAL6), halves = DAYS5.map(() => R(2, 11)), vals = halves.map((x) => (x * key) / 2); return { key, vals, pic: keyLine(sy, col, `${key} books`) + pictogram(DAYS5.map((d, i) => [d, halves[i] / 2]), sy, col) }; }
function heightData() { for (;;) { let h = pick([90, 95]); const ages = range(3, 11), hs = ages.map(() => (h += pick([5, 5, 5, 10]))); if (h <= 150) return { ages, hs }; } }

addTest({
  id: "statistics", o: 12, name: "Statistics",
  blurb: "Pictograms, bar charts, tables and line graphs.",
  skills: [
    { n: "Read a pictogram", d: "Use the key", h: "Check the key first. A half symbol is worth half as much.", g() {
      const q = pictoQ(), i = R(0, 4);
      return { p: ["The pictogram shows the number of books a shop sells.", `How many books are sold on ${DAYS5[i]}?`], pic: q.pic, a: fill([B(q.vals[i], 3), "books"]), steps: [`Each symbol stands for ${q.key} books. Half a symbol stands for ${q.key / 2}.`, `${DAYS5[i]} has ${dp(q.vals[i] / q.key, 1)} symbols.`, `${dp(q.vals[i] / q.key, 1)} × ${q.key} = ${q.vals[i]} books.`], ans: `${q.vals[i]} books` };
    } },
    { n: "Compare in a pictogram", d: "How many more?", h: "Work out each day first. Then find the difference.", g() {
      let q, i, j;
      do { q = pictoQ(); [i, j] = sample([0, 1, 2, 3, 4], 2); } while (q.vals[i] <= q.vals[j]);
      return { p: ["The pictogram shows the number of books a shop sells.", `How many more books are sold on ${DAYS5[i]} than on ${DAYS5[j]}?`], pic: q.pic, a: fill([B(q.vals[i] - q.vals[j], 3), "books"]), steps: [`Each symbol stands for ${q.key} books.`, `${DAYS5[i]}: ${q.vals[i]} books. ${DAYS5[j]}: ${q.vals[j]} books.`, `${q.vals[i]} − ${q.vals[j]} = ${q.vals[i] - q.vals[j]} more books.`], ans: `${q.vals[i] - q.vals[j]} books` };
    } },
    { n: "Read a bar chart", d: "Between the lines", h: "The scale goes up in 2s. A bar halfway between two lines is an odd number.", g() {
      const pets = sample(PETS, 5), vals = pets.map(() => R(2, 13)), i = R(0, 4);
      return { p: ["The bar chart shows the pets that children in a class have.", `How many children have a ${pets[i]}?`], pic: barChart(pets, vals, 2, 14, "number of children", "pet"), a: fill([B(vals[i], 2), "children"]), steps: ["The scale goes up in 2s.", vals[i] % 2 ? `The ${pets[i]} bar ends halfway between ${vals[i] - 1} and ${vals[i] + 1}.` : `The ${pets[i]} bar ends on the line for ${vals[i]}.`, `${vals[i]} children have a ${pets[i]}.`], ans: String(vals[i]) };
    } },
    { n: "Bar chart totals", d: "Add and compare bars", h: "Read each bar carefully. Then add or subtract.", g() {
      const pets = sample(PETS, 5), vals = pets.map(() => R(2, 13)), [i, j] = sample([0, 1, 2, 3, 4], 2), tot = Math.random() < 0.5;
      return { p: ["The bar chart shows the pets that children in a class have.", tot ? `How many children have a ${pets[i]} or a ${pets[j]}?` : `What is the difference between the number of children with a ${pets[i]} and with a ${pets[j]}?`], pic: barChart(pets, vals, 2, 14, "number of children", "pet"), a: fill([B(tot ? vals[i] + vals[j] : Math.abs(vals[i] - vals[j]), 2)]), steps: [`${cap(pets[i])}: ${vals[i]}. ${cap(pets[j])}: ${vals[j]}.`, tot ? `${vals[i]} + ${vals[j]} = ${vals[i] + vals[j]}.` : `${Math.max(vals[i], vals[j])} − ${Math.min(vals[i], vals[j])} = ${Math.abs(vals[i] - vals[j])}.`] };
    } },
    { n: "Read a table", d: "Rows and columns", h: "Find the row and the column you need. Where they meet is the number.", g() {
      const a = [0, 1, 2].map(() => R(45, 160)), b = [0, 1, 2].map(() => R(210, 390)), i = R(0, 2), j = R(0, 2);
      return { p: ["The table shows the number of people who went to the cinema on Sunday.", "Complete the sentences."], pic: table(["", "People at 1 pm", "People at 6 pm"], [0, 1, 2].map((k) => [`Screen ${k + 1}`, a[k], b[k]])), a: fill([`People in screen ${i + 1} at 6 pm:`, B(b[i], 3)], [`More people in screen ${j + 1} at 6 pm than at 1 pm:`, B(b[j] - a[j], 3)]), steps: [`Find the row for screen ${i + 1} and the 6 pm column: ${b[i]}.`, `Screen ${j + 1} had ${a[j]} people at 1 pm and ${b[j]} at 6 pm.`, `${b[j]} − ${a[j]} = ${b[j] - a[j]}.`], ans: `${b[i]} and ${b[j] - a[j]}` };
    } },
    { n: "Fewest and most in a table", d: "Compare a column", h: "Look down one column only. Compare the hundreds first.", g() {
      let b;
      do { b = [0, 1, 2].map(() => R(210, 390)); } while (new Set(b).size < 3);
      const a = [0, 1, 2].map(() => R(45, 160)), few = Math.random() < 0.5, i = b.indexOf(few ? Math.min(...b) : Math.max(...b));
      return { p: ["The table shows the number of people who went to the cinema on Sunday.", `Which screen had the ${few ? "fewest" : "most"} people at 6 pm?`], pic: table(["", "People at 1 pm", "People at 6 pm"], [0, 1, 2].map((k) => [`Screen ${k + 1}`, a[k], b[k]])), a: choice(["screen 1", "screen 2", "screen 3"], i, 3), steps: ["Look down the 6 pm column.", `The numbers are ${b.join(", ")}.`, `The ${few ? "smallest" : "greatest"} is ${b[i]}, so the answer is screen ${i + 1}.`], ans: `screen ${i + 1}` };
    } },
    { n: "Read a line graph", d: "Heights at different ages", h: "Go up from the age to the line. Then go across to read the height.", g() {
      const { ages, hs } = heightData(), i = R(0, 8);
      return { p: ["The graph shows the average heights of children between 3 and 11 years old.", `What is the average height of a ${ages[i]}-year-old?`], pic: lineGraph(ages, hs, { ymin: 90, ymax: 150, ystep: 10, minor: 5, xt: "age (years)", yt: "height (cm)" }), a: fill([B(hs[i], 3), "cm"]), steps: [`Find ${ages[i]} on the age axis and go up to the line.`, "Go across to the height axis. The small lines are 5 cm apart.", `The height is ${hs[i]} cm.`], ans: `${hs[i]} cm` };
    } },
    { n: "Line graph differences", d: "How much taller?", h: "Read both heights from the graph. Then subtract.", g() {
      const { ages, hs } = heightData(), i = R(0, 5), j = i + R(1, 3);
      return { p: ["The graph shows the average heights of children between 3 and 11 years old.", `What is the difference in height between a ${ages[i]}-year-old and a ${ages[j]}-year-old?`], pic: lineGraph(ages, hs, { ymin: 90, ymax: 150, ystep: 10, minor: 5, xt: "age (years)", yt: "height (cm)" }), a: fill([B(hs[j] - hs[i], 2), "cm"]), steps: [`A ${ages[i]}-year-old is ${hs[i]} cm tall.`, `A ${ages[j]}-year-old is ${hs[j]} cm tall.`, `${hs[j]} − ${hs[i]} = ${hs[j] - hs[i]} cm.`], ans: `${hs[j] - hs[i]} cm` };
    } },
  ],
});

const GSHAPES = [
  ["square", [[0, 0], [3, 0], [3, 3], [0, 3]]], ["rectangle", [[0, 0], [4, 0], [4, 2], [0, 2]]], ["triangle", [[0, 0], [4, 0], [2, 3]]], ["parallelogram", [[0, 0], [3, 0], [5, 2], [2, 2]]], ["kite", [[2, 0], [4, 3], [2, 4], [0, 3]]], ["trapezium", [[0, 0], [5, 0], [4, 2], [1, 2]]],
];
const move = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
const ptsW = (pts) => Math.max(...pts.map((p) => p[0]));
const ptsH = (pts) => Math.max(...pts.map((p) => p[1]));
const co = (p) => `(${p[0]}, ${p[1]})`;
const coRow = (lab2, p) => [`${lab2} (`, B(p[0], 2), ",", B(p[1], 2), ")"];
function transQ() { // shape A and its translation B on a 10 by 10 grid
  for (;;) {
    const [name, base] = pick(GSHAPES.slice(1)), A = move(base, R(0, 10 - ptsW(base)), R(0, 10 - ptsH(base))), dx = R(-6, 6), dy = R(-6, 6), Bp = move(A, dx, dy);
    if (dx && dy && Bp.every(([x, y]) => x >= 0 && x <= 10 && y >= 0 && y <= 10) && (Math.abs(dx) > ptsW(base) || Math.abs(dy) > ptsH(base))) return { name, A, B: Bp, dx, dy };
  }
}

addTest({
  id: "position-direction", o: 13, name: "Position and direction",
  blurb: "Coordinates in the first quadrant and translating points and shapes.",
  skills: [
    { n: "Read coordinates", d: "Along, then up", h: "Read along the x-axis first. Then read up the y-axis.", g() {
      let pts;
      do { pts = [0, 1, 2].map(() => [R(0, 10), R(0, 10)]); } while (new Set(pts.map(co)).size < 3 || pts.some(([x, y]) => x === y));
      return { p: ["Three points are plotted on the coordinate grid.", "Write the coordinates of each point."], pic: coordGrid({ pts: pts.map((p, i) => [p[0], p[1], "ABC"[i], PAL6[i]]) }), a: fill(...pts.map((p, i) => coRow("ABC"[i], p))), steps: pts.map((p, i) => `${"ABC"[i]} is ${p[0]} along and ${p[1]} up: ${co(p)}.`), ans: pts.map((p, i) => `${"ABC"[i]} ${co(p)}`).join(", ") };
    } },
    { n: "Find a point", d: "Which letter?", h: "The first number is how far along. The second number is how far up.", g() {
      let x, y;
      do { x = R(0, 10); y = R(0, 10); } while (x === y || Math.abs(x - y) < 2);
      const others = [[y, x], [x, y >= 5 ? y - 3 : y + 3], [x >= 5 ? x - 3 : x + 3, y]], all = shuffle([[x, y], ...others]);
      return { p: [`Which point has the coordinates ${co([x, y])}?`], pic: coordGrid({ pts: all.map((p, i) => [p[0], p[1], "ABCD"[i], PAL6[i]]) }), a: choice(["A", "B", "C", "D"], all.findIndex((p) => p[0] === x && p[1] === y), 4), steps: [`Go ${x} along the x-axis.`, `Then go ${y} up.`, `The point is ${"ABCD"[all.findIndex((p) => p[0] === x && p[1] === y)]}.`], ans: "ABCD"[all.findIndex((p) => p[0] === x && p[1] === y)] };
    } },
    { n: "Join the points", d: "Name the shape", h: "Imagine joining the points in order. Count the sides and look for equal or parallel sides.", g() {
      const [name, base] = pick(GSHAPES), pts = move(base, R(0, 10 - ptsW(base)), R(0, 10 - ptsH(base))), names = GSHAPES.map((g) => g[0]).filter((n) => n !== name), opts = shuffle([name, ...sample(names, 3)]);
      return { p: [`The points ${pts.map(co).join(", ")} are plotted and joined in order.`, "What shape is made?"], pic: coordGrid({ pts: pts.map((p) => [p[0], p[1], "", C.coral]) }), a: choice(opts, opts.indexOf(name), 2), steps: [`There are ${pts.length} points, so the shape has ${pts.length} sides.`, { square: "All four sides are the same length and the corners are right angles.", rectangle: "Opposite sides are equal and the corners are right angles.", triangle: "A shape with 3 sides is a triangle.", parallelogram: "It has two pairs of parallel sides but no right angles.", kite: "It has two pairs of equal sides that are next to each other.", trapezium: "It has exactly one pair of parallel sides." }[name], `The shape is ${an(name)}.`], ans: an(name) };
    } },
    { n: "Translate a point", d: "Left, right, up, down", h: "Left and right change the first number. Up and down change the second number.", g() {
      const p = [R(1, 6), R(1, 6)], q = [R(4, 9), R(2, 9)], u = R(1, 10 - p[1] > 4 ? 4 : 10 - p[1]), l = R(1, Math.min(4, q[0]));
      return { p: ["Work out the new coordinates."], a: fill([`${co(p)} translated ${u} ${u === 1 ? "square" : "squares"} up is (`, B(p[0], 2), ",", B(p[1] + u, 2), ")"], [`${co(q)} translated ${l} ${l === 1 ? "square" : "squares"} left is (`, B(q[0] - l, 2), ",", B(q[1], 2), ")"]), steps: [`Moving up changes the second number: ${p[1]} + ${u} = ${p[1] + u}. The point is ${co([p[0], p[1] + u])}.`, `Moving left changes the first number: ${q[0]} − ${l} = ${q[0] - l}. The point is ${co([q[0] - l, q[1]])}.`], ans: `${co([p[0], p[1] + u])} and ${co([q[0] - l, q[1]])}` };
    } },
    { n: "Describe a translation", d: "How far and which way?", h: "Pick one corner. Count how far it moves across, then how far it moves up or down.", g() {
      const t = transQ(), hx = t.dx > 0 ? "right" : "left", vy = t.dy > 0 ? "up" : "down";
      return { p: ["Complete the sentence to describe the translation from shape A to shape B."], pic: coordGrid({ polys: [{ pts: t.A, col: C.sky, label: "A" }, { pts: t.B, col: C.sun, label: "B" }] }), a: fill(["Shape A has been translated", B(Math.abs(t.dx), 1), `squares ${hx}`], ["and", B(Math.abs(t.dy), 1), `squares ${vy}.`]), steps: [`Pick a corner of shape A, such as ${co(t.A[0])}. It moves to ${co(t.B[0])}.`, `Across: from ${t.A[0][0]} to ${t.B[0][0]} is ${Math.abs(t.dx)} ${hx}.`, `Up or down: from ${t.A[0][1]} to ${t.B[0][1]} is ${Math.abs(t.dy)} ${vy}.`], ans: `${Math.abs(t.dx)} ${hx} and ${Math.abs(t.dy)} ${vy}` };
    } },
    { n: "Which direction?", d: "Left or right, up or down", h: "Look at where shape B is compared with shape A.", g() {
      const t = transQ(), hx = t.dx > 0 ? "right" : "left", vy = t.dy > 0 ? "up" : "down", opts = ["left and up", "left and down", "right and up", "right and down"];
      return { p: ["Shape A is translated to shape B.", `Shape A has been translated ${Math.abs(t.dx)} ${Math.abs(t.dx) === 1 ? "square" : "squares"} ____ and ${Math.abs(t.dy)} ${Math.abs(t.dy) === 1 ? "square" : "squares"} ____`], pic: coordGrid({ polys: [{ pts: t.A, col: C.sky, label: "A" }, { pts: t.B, col: C.sun, label: "B" }] }), a: choice(opts, opts.indexOf(`${hx} and ${vy}`), 2), steps: [`Shape B is to the ${hx} of shape A.`, `Shape B is ${vy === "up" ? "higher up" : "lower down"} than shape A.`, `The translation is ${Math.abs(t.dx)} squares ${hx} and ${Math.abs(t.dy)} squares ${vy}.`], ans: `${hx} and ${vy}` };
    } },
    { n: "Translate a vertex", d: "True or false?", h: "Work out where the vertex really moves to. Then compare.", g() {
      const t = transQ(), k = R(0, t.A.length - 1), truth = Math.random() < 0.5, said = truth ? t.B[k] : [t.A[k][0] + t.dx, t.A[k][1]], hx = t.dx > 0 ? "right" : "left", vy = t.dy > 0 ? "up" : "down";
      return { p: [`Shape A is translated ${Math.abs(t.dx)} ${Math.abs(t.dx) === 1 ? "square" : "squares"} ${hx} and ${Math.abs(t.dy)} ${Math.abs(t.dy) === 1 ? "square" : "squares"} ${vy}.`, "Is the statement true or false?", `"The vertex ${co(t.A[k])} on shape A is translated to ${co(said)}."`], pic: coordGrid({ polys: [{ pts: t.A, col: C.sky, label: "A" }] }), a: TF(truth), steps: [`${Math.abs(t.dx)} ${hx}: ${t.A[k][0]} ${t.dx > 0 ? "+" : "−"} ${Math.abs(t.dx)} = ${t.B[k][0]}.`, `${Math.abs(t.dy)} ${vy}: ${t.A[k][1]} ${t.dy > 0 ? "+" : "−"} ${Math.abs(t.dy)} = ${t.B[k][1]}.`, `The vertex moves to ${co(t.B[k])}, so the statement is ${truth ? "true" : "false"}.`], ans: truth ? "true" : "false" };
    } },
  ],
});

})();
MATHS.years.push({ year: 4, tests: TESTS.slice(from).sort((a, b) => a.o - b.o) }); }
{ const from = TESTS.length;
(function () {

/* Year 5: Place value; Addition and subtraction; Multiplication and division A and B */
const r10k = (x, k) => Math.round(x / k) * k;

addTest({
  id: "place-value", o: 1, name: "Place value",
  blurb: "Numbers to 1,000,000: partitioning, rounding, Roman numerals and number lines.",
  skills: [
    { n: "Place value charts", d: "Numbers to 100,000", h: "Count the counters in each column. An empty column is a zero.", g() {
      const c = [R(1, 6), R(0, 4), R(0, 4), R(0, 4), R(0, 4)]; c[R(1, 4)] = 0;
      const n = Number(c.join(""));
      return { p: ["What number is shown on the place value chart?"], pic: pvGrid(["TTh", "Th", "H", "T", "O"], c), a: fill([BX(n)]), steps: [`Ten-thousands: ${c[0]}. Thousands: ${c[1]}. Hundreds: ${c[2]}. Tens: ${c[3]}. Ones: ${c[4]}.`, "An empty column needs a zero as a place holder.", `The number is ${nf(n)}.`], ans: nf(n) };
    } },
    { n: "Partition numbers", d: "Complete the number sentence", h: "Each digit has a value. A zero digit adds nothing.", g() {
      const d = [R(1, 9), R(1, 9), R(1, 9), 0, R(1, 9)], vals = d.map((x, i) => x * 10 ** (4 - i)).filter((v) => v), n = sum(vals), k = R(0, vals.length - 1), row = [`${nf(n)} =`];
      vals.forEach((p, i) => { if (i) row.push("+"); row.push(i === k ? BX(p) : nf(p)); });
      return { p: ["Complete the number sentence."], a: fill(row), steps: [`${nf(n)} has ${d[0]} ten-thousands, ${d[1]} thousands, ${d[2]} hundreds, 0 tens and ${d[4]} ones.`, `The missing part is ${nf(vals[k])}.`, `${nf(n)} = ${vals.map(nf).join(" + ")}.`], ans: nf(vals[k]) };
    } },
    { n: "Play money", d: "Hundred-thousands, ten-thousands, thousands", h: "Count each kind of note. Write the digits in the right places.", g() {
      const c = [R(2, 6), R(1, 6), R(1, 6)], n = c[0] * 100000 + c[1] * 10000 + c[2] * 1000;
      return { p: ["In a game, each person starts with this play money.", "How much money does each person start with?"], pic: pvGrid(["HTh", "TTh", "Th"], c), a: fill(["£", BX(n)]), steps: [`${c[0]} × £100,000 = £${nf(c[0] * 100000)}.`, `${c[1]} × £10,000 = £${nf(c[1] * 10000)} and ${c[2]} × £1,000 = £${nf(c[2] * 1000)}.`, `Altogether: £${nf(n)}.`], ans: `£${nf(n)}` };
    } },
    { n: "Numbers that round to...", d: "Nearest 10 or 100", h: "Find the lowest and highest numbers that round to the target.", g() {
      const k = pick([10, 100]), t = R(12, 98) * 100 + (k === 10 ? R(1, 9) * 10 : 0), good = [t - R(1, k / 2), t + R(1, k / 2 - 1)], bad = [t + k / 2 + R(0, 3) * (k / 10 || 1), t - k / 2 - R(1, 4), Number(String(t - R(1, 4)).slice(1))], opts = shuffle([...good, ...sample(bad, 3)]);
      return { p: [`Which numbers round to ${nf(t)} to the nearest ${k}?`], a: picks(opts.map(nf), opts.map((x, i) => (r10k(x, k) === t ? i : -1)).filter((i) => i >= 0), 5), steps: [`Numbers from ${nf(t - k / 2)} up to ${nf(t + k / 2 - 1)} round to ${nf(t)}.`, `${nf(t + k / 2)} is exactly halfway to the next ${k}, so it rounds up.`, `${opts.filter((x) => r10k(x, k) === t).map(nf).join(" and ")} round to ${nf(t)}.`], ans: opts.filter((x) => r10k(x, k) === t).map(nf).join(", ") };
    } },
    { n: "Roman numerals", d: "Which is greater?", h: "I = 1, V = 5, X = 10, L = 50, C = 100. A smaller numeral before a larger one is subtracted.", g() {
      const a = pick([99, 49, 94, 119, 89, 44, 149, 199, 90]), b = a + pick([11, 1, 21, 6]);
      const [x, y] = shuffle([a, b]);
      return { p: ["Which number is greater?"], a: choice([toRoman(x), toRoman(y)], x > y ? 0 : 1, 2), steps: [`${toRoman(x)} = ${x}.`, `${toRoman(y)} = ${y}.`, `${Math.max(x, y)} is greater, so ${toRoman(Math.max(x, y))} is the greater number.`], ans: toRoman(Math.max(x, y)) };
    } },
    { n: "Number lines", d: "Read the arrow", h: "There are 10 equal jumps. Work out what one jump is worth.", g() {
      const big = Math.random() < 0.5, u = big ? 100000 : 10000, min = R(1, 8) * u, k = R(1, 9), v = min + (k * u) / 10;
      return { p: ["What number is the arrow pointing to?"], pic: nline({ min, max: min + u, n: 10, labels: [[min, nf(min)], [min + u, nf(min + u)]], arrows: [[v, "?"]] }), a: fill([BX(v)]), steps: [`The line goes from ${nf(min)} to ${nf(min + u)} in 10 equal jumps.`, `Each jump is worth ${nf(u / 10)}.`, `${k} ${k === 1 ? "jump" : "jumps"} from ${nf(min)} is ${nf(v)}.`], ans: nf(v) };
    } },
    { n: "Compare numbers", d: "Use the signs", h: "Work out each side first. Then compare from the largest place value.", g() {
      const t = R(0, 2);
      let L, Rt, x, y, why;
      if (t === 0) { const a = R(2, 5) * 10000, b = R(11, 19) * 1000; x = pick([a + b, a + b + 1000, a + b - 1000]); y = a + b; L = nf(x); Rt = `${nf(a)} + ${nf(b)}`; why = `${nf(a)} + ${nf(b)} = ${nf(y)}.`; }
      else if (t === 1) { x = pick([999999, 1000000, 500000, 600000]); y = pick([1000000, 500000]); L = nf(x); Rt = y === 1000000 ? "1 million" : "half a million"; why = `${Rt} is ${nf(y)}.`; }
      else { x = R(10000, 99999); y = pick([Number(String(x).split("").reverse().join("")), x + 90, x - 900]); if (y < 10000) y = x + 900; L = nf(x); Rt = nf(y); why = "Compare the ten-thousands first, then the thousands, and so on."; }
      return { p: ["Which sign makes the statement correct?"], pic: big(`${L} &nbsp;○&nbsp; ${Rt}`), a: cmp(x, y), steps: [why, `${nf(x)} is ${cmpWord(x, y)} ${nf(y)}.`] };
    } },
    { n: "Rounding", d: "Nearest 1,000 and 10,000", h: "Look at the digit to the right of the place you are rounding to.", g() {
      const n = R(12, 98) * 1000 + pick([R(100, 480), R(520, 980)]);
      return { p: [`Round ${nf(n)}`], a: fill(["To the nearest 1,000:", BX(r10k(n, 1000))], ["To the nearest 10,000:", BX(r10k(n, 10000))]), steps: [`Nearest 1,000: the hundreds digit is ${Math.floor(n / 100) % 10}, so round ${n % 1000 >= 500 ? "up" : "down"} to ${nf(r10k(n, 1000))}.`, `Nearest 10,000: the thousands digit is ${Math.floor(n / 1000) % 10}, so round ${n % 10000 >= 5000 ? "up" : "down"} to ${nf(r10k(n, 10000))}.`], ans: `${nf(r10k(n, 1000))} and ${nf(r10k(n, 10000))}` };
    } },
    { n: "Counting in powers of 10", d: "Find the missing number", h: "Find the difference between two numbers that are next to each other.", g() {
      const step = pick([1000, 5000, 10000, 50000, 100000]), s0 = R(11, 99) + pick([0, step]), seq = range(0, 4).map((i) => s0 + i * step), bl = [pick([1, 2, 3])];
      return { p: ["Fill in the missing number."], a: fill(seqRow(seq, bl)), steps: [`The numbers go up by ${nf(step)} each time.`, `${nf(seq[bl[0] - 1])} + ${nf(step)} = ${nf(seq[bl[0]])}.`], ans: nf(seq[bl[0]]) };
    } },
    { n: "Order numbers", d: "Smallest to greatest", h: "Write every number in digits first. Then compare the number of digits.", g() {
      const a = R(4, 9) * 100000, b = R(11, 59) * 1000, c = R(61, 99) * 1000, d = R(100, 399) * 1000 + R(100, 999);
      const items = shuffle([[`${nf(a)} kg`, a], [`${numWords(b)} kg`, b], [`${nf(c)} kg`, c], [`${nf(d)} kg`, d]]), ans = [0, 1, 2, 3].sort((i, j) => items[i][1] - items[j][1]);
      return { p: ["Put the masses in order, starting with the smallest."], a: order(items.map((i) => i[0]), ans, ["smallest", "greatest"]), steps: [`${cap(numWords(b))} is ${nf(b)}.`, "Numbers with fewer digits are smaller. If the digits match in number, compare from the left.", `In order: ${ans.map((i) => nf(items[i][1])).join(", ")}.`], ans: ans.map((i) => nf(items[i][1])).join(", ") };
    } },
    { n: "Digit clues", d: "Find the 5-digit number", h: "Use the clues to fill in the digits you know. Use the digit sum last.", g() {
      const nm = pick(NAMES), a = R(1, 3), b = a + 1, h = R(1, 6), S = a + b + h, n = a * 10000 + b * 1000 + h * 100, more = Math.random() < 0.5;
      return { p: [`${nm} makes a 5-digit number.`, `• The hundreds digit is ${h}`, "• There are no tens or ones.", "• The thousands digit is 1 more than the ten-thousands digit.", `• The sum of all the digits is ${S}`, `What is 10,000 ${more ? "more" : "less"} than ${nm}'s number?`], a: fill([BX(more ? n + 10000 : n - 10000)]), steps: [`The hundreds digit is ${h}, so the other two digits add up to ${S} − ${h} = ${a + b}.`, `They are 1 apart: ${a} and ${b}. The number is ${nf(n)}.`, `10,000 ${more ? "more" : "less"} is ${nf(more ? n + 10000 : n - 10000)}.`], ans: nf(more ? n + 10000 : n - 10000) };
    } },
  ],
});

addTest({
  id: "addition-subtraction", o: 2, name: "Addition and subtraction",
  blurb: "Adding and subtracting large numbers, inverse checks and multi-step problems.",
  skills: [
    { n: "Find the difference", d: "Subtract 4-digit numbers", h: "Difference means subtract the smaller from the larger. Count up or use columns.", g() {
      const a = R(1500, 1990), b = R(21, 29) * 100;
      return { p: [`Mr Khan's car costs £${nf(a)}`, `Mrs Trent's car costs £${nf(b)}`, "What is the difference between the cost of the two cars?"], a: fill(["£", BX(b - a)]), steps: [`Count up from ${nf(a)} to 2,000: ${2000 - a}.`, `Then from 2,000 to ${nf(b)}: ${b - 2000}.`, `${2000 - a} + ${b - 2000} = ${b - a}, so the difference is £${nf(b - a)}.`], ans: `£${nf(b - a)}` };
    } },
    { n: "Check with the inverse", d: "Is the answer right?", h: "Subtraction undoes addition. Subtract one number from the answer and see if you get the other.", g() {
      const nm = pick(NAMES), a = R(3, 6) * 100 + R(1, 9) * 10, b = R(11, 25) * 100 + R(1, 9) * 10, ok = Math.random() < 0.35, said = ok ? a + b : a + b + pick([-100, 100, 1000]);
      return { p: [`${nm} says, "${a} plus ${nf(b)} is equal to ${nf(said)}"`, `Use a subtraction to check. Is ${nm} correct?`], a: YN(ok), steps: [`${nf(said)} − ${a} = ${nf(said - a)}.`, ok ? `That matches ${nf(b)}.` : `That is not ${nf(b)}. The real total is ${nf(a + b)}.`, `${nm} is ${ok ? "correct" : "wrong"}.`], ans: ok ? "yes" : "no" };
    } },
    { n: "Bar models", d: "Three parts", h: "Add the parts you know. Subtract from the whole.", g() {
      const a = R(30, 80) * 100 + R(1, 9) * 10, b = R(3, 9) * 100 + R(1, 9) * 10, c = R(50, 120) * 100 + R(1, 9) * 10, t = a + b + c;
      return { p: ["Complete the bar model."], pic: barModel([[{ w: 10, t: nf(t), c: C.sun }], [{ w: 4, t: "?" }, { w: 3.4, t: nf(a) }, { w: 2.6, t: nf(b) }]]), a: fill([BX(c)]), steps: [`Add the parts you know: ${nf(a)} + ${nf(b)} = ${nf(a + b)}.`, `Subtract from the whole: ${nf(t)} − ${nf(a + b)} = ${nf(c)}.`], ans: nf(c) };
    } },
    { n: "Equal calculations", d: "Balance both sides", h: "If one number goes down by 1,000, the other must go up by 1,000.", g() {
      const a = R(10, 15) * 1000 + R(1, 9) * 100, b = R(3, 6) * 1000 + R(10, 90) * 10, d1 = pick([1000, -1000]), d2 = pick([200, 300, -200]);
      return { p: ["Complete the number sentences."], a: fill([`${nf(a)} + ${nf(b)} = ${nf(a - d1)} +`, BX(b + d1)], [`${nf(a)} + ${nf(b)} = ${nf(a + d2)} +`, BX(b - d2)]), steps: [`${nf(a - d1)} is ${nf(Math.abs(d1))} ${d1 > 0 ? "less" : "more"} than ${nf(a)}, so the other number is ${nf(Math.abs(d1))} ${d1 > 0 ? "more" : "less"}: ${nf(b + d1)}.`, `${nf(a + d2)} is ${Math.abs(d2)} ${d2 > 0 ? "more" : "less"} than ${nf(a)}, so the other number is ${Math.abs(d2)} ${d2 > 0 ? "less" : "more"}: ${nf(b - d2)}.`], ans: `${nf(b + d1)} and ${nf(b - d2)}` };
    } },
    { n: "Sequences", d: "The same step each time", h: "Subtract two neighbours to find the step.", g() {
      const up = Math.random() < 0.5, step = pick([900, 1100, 990, 1900, 800]), s0 = R(60, 85) * 1000 + R(1, 9) * 10 + R(1, 9) * 100, seq = range(0, 4).map((i) => s0 + (up ? i : -i) * step);
      return { p: [`The numbers in the sequence ${up ? "increase" : "decrease"} by the same amount each time.`, "Complete the sequence."], a: fill(seqRow(seq, [3, 4])), steps: [`${nf(Math.max(seq[0], seq[1]))} − ${nf(Math.min(seq[0], seq[1]))} = ${nf(step)}, so the step is ${nf(step)}.`, `${nf(seq[2])} ${up ? "+" : "−"} ${nf(step)} = ${nf(seq[3])}.`, `${nf(seq[3])} ${up ? "+" : "−"} ${nf(step)} = ${nf(seq[4])}.`], ans: `${nf(seq[3])} and ${nf(seq[4])}` };
    } },
    { n: "Two-step problems", d: "Visitors at a zoo", h: "Find the second number first. Then add the two together.", g() {
      const a = R(40, 55) * 1000 + R(100, 900), b = R(5, 12) * 1000 + pick([200, 500, 800]), sun = a + b, tot = a + sun;
      return { p: [`On Saturday, a zoo has ${nf(a)} visitors.`, `On Sunday, the zoo has ${nf(b)} more visitors than on Saturday.`, "How many visitors are there across the two days?"], a: fill([BX(tot)]), steps: [`Sunday: ${nf(a)} + ${nf(b)} = ${nf(sun)}.`, `Both days: ${nf(a)} + ${nf(sun)} = ${nf(tot)}.`, tot > 100000 ? "That is more than one hundred thousand." : "That is less than one hundred thousand."], ans: nf(tot) };
    } },
    { n: "Calculations", d: "Large numbers", h: "Line up the digits by place value. Exchange when you need to.", g() {
      const a = R(1, 5) * 10000, b = R(2100, 7900), c = R(101, 480) * 1000, d = R(2, 9) * 1000 + 500, e = R(110000, 240000) + R(1, 9), f = R(310000, 440000) + R(1, 9);
      return { p: ["Work out the calculations."], a: fill([`${nf(a)} − ${nf(b)} =`, BX(a - b)], [`${nf(c)} + ${nf(d)} =`, BX(c + d)], [`${nf(e)} + ${nf(f)} =`, BX(e + f)]), steps: [`${nf(a)} − ${nf(b)} = ${nf(a - b)}.`, `${nf(c)} + ${nf(d)} = ${nf(c + d)}.`, `${nf(e)} + ${nf(f)} = ${nf(e + f)}.`], ans: `${nf(a - b)}, ${nf(c + d)} and ${nf(e + f)}` };
    } },
    { n: "Missing numbers", d: "Work out one side first", h: "Work out the side with no missing number. Then use the inverse.", g() {
      const a = R(61, 69) * 1000 + R(100, 900), b = pick([3900, 4900, 2900]), t = a + b, x = R(8, 20) * 1000 + R(100, 990), start = t + x;
      return { p: ["Work out the missing number."], a: fill([`${nf(start)} −`, BX(x), `= ${nf(a)} + ${nf(b)}`]), steps: [`${nf(a)} + ${nf(b)} = ${nf(t)}.`, `${nf(start)} − ? = ${nf(t)}.`, `${nf(start)} − ${nf(t)} = ${nf(x)}.`], ans: nf(x) };
    } },
    { n: "Missing digits", d: "Column subtraction", h: "Work on one column at a time. Check whether an exchange is needed.", g() {
      let a, b;
      do { a = R(5000, 9999); b = R(1000, 4000); } while (String(a).split("").some((d, i) => Number(d) < Number(String(b)[i])));
      const c = a - b, [i, j] = sample([0, 1, 2, 3], 2), A = String(a), Bs = String(b), Cs = String(c).padStart(4, " ");
      return { p: ["Fill in the missing digits."], pic: colCalc([A.slice(0, i) + "?" + A.slice(i + 1), Bs.slice(0, j) + "?" + Bs.slice(j + 1), Cs], "−", ["Th", "H", "T", "O"]), a: fill(["Missing digit in the top number:", B(Number(A[i]), 1)], ["Missing digit in the second number:", B(Number(Bs[j]), 1)]), steps: [`In one column: ? − ${Bs[i]} = ${Cs[i].trim() || 0}, so the top digit is ${A[i]}.`, `In the other column: ${A[j]} − ? = ${Cs[j].trim() || 0}, so the digit is ${Bs[j]}.`, `The calculation is ${nf(a)} − ${nf(b)} = ${nf(c)}.`], ans: `${A[i]} and ${Bs[j]}` };
    } },
    { n: "Shape puzzles", d: "Find the hidden value", h: "The first two shapes appear in both sums. What has been added?", g() {
      const ab = R(8, 15) * 100, c = R(4, 9) * 100, a = R(2, ab / 100 - 2) * 100, b = ab - a;
      return { p: ["Each shape stands for a number.", `▲ + ■ = ${nf(ab)}`, `▲ + ■ + ● = ${nf(ab + c)}`, `▲ = ${a}`, "Work out ■ + ●"], a: fill([BX(b + c)]), steps: [`● = ${nf(ab + c)} − ${nf(ab)} = ${c}.`, `■ = ${nf(ab)} − ${a} = ${b}.`, `■ + ● = ${b} + ${c} = ${nf(b + c)}.`], ans: nf(b + c) };
    } },
  ],
});

addTest({
  id: "multiplication-division-a", o: 3, name: "Multiplication and division A",
  blurb: "Multiples, factors, primes, squares and cubes, and multiplying by 10, 100 and 1,000.",
  skills: [
    { n: "Multiples", d: "Use the rule", h: "Multiples of 5 end in 0 or 5. Multiples of 10 end in 0.", g() {
      const n = pick([5, 5, 3, 4, 9]), good = sample([n * R(3, 9), n * R(10, 30), n * R(31, 99), n * R(100, 160)], R(2, 3)), bad = [];
      while (bad.length < 6 - good.length) { const x = R(11, 800); if (x % n && !bad.includes(x)) bad.push(x); }
      const opts = [...new Set([...good, ...bad])].sort((x, y) => x - y);
      return { p: [`Which numbers are multiples of ${n}?`], a: picks(opts.map(nf), opts.map((x, i) => (x % n === 0 ? i : -1)).filter((i) => i >= 0), 3), steps: [{ 5: "Multiples of 5 end in 0 or 5.", 3: "A number is a multiple of 3 if its digits add up to a multiple of 3.", 4: "A number is a multiple of 4 if halving it gives an even number.", 9: "A number is a multiple of 9 if its digits add up to a multiple of 9." }[n], `${opts.filter((x) => x % n === 0).map((x) => `${x} = ${n} × ${x / n}`).join(", ")}.`], ans: opts.filter((x) => x % n === 0).join(", ") };
    } },
    { n: "Square numbers and multiples", d: "Sort numbers less than 50", h: "Square numbers: 1, 4, 9, 16, 25, 36, 49. Check each one against the times table.", g() {
      const m = pick([2, 3, 4, 6, 7]), sqs = [1, 4, 9, 16, 25, 36, 49], isSq = Math.random() < 0.5, isMul = Math.random() < 0.5, fits = (x) => sqs.includes(x) === isSq && (x % m === 0) === isMul, pool = range(2, 49), good = pool.filter(fits), bad = pool.filter((x) => !fits(x));
      if (!good.length) return { p: ["Which number is a square number?"], a: mc("36", ["35", "40", "48"], 4), steps: ["6 × 6 = 36."] };
      const right = pick(good), opts = shuffle([right, ...sample(bad, 3)]);
      return { p: [`Which number is ${isSq ? "a square number" : "not a square number"} and ${isMul ? `a multiple of ${m}` : `not a multiple of ${m}`}?`], a: choice(opts.map(String), opts.indexOf(right), 4), steps: ["The square numbers below 50 are 1, 4, 9, 16, 25, 36 and 49.", `${right} is ${sqs.includes(right) ? `a square number (${Math.sqrt(right)} × ${Math.sqrt(right)})` : "not a square number"}.`, `${right} is ${right % m === 0 ? `${m} × ${right / m}, so it is a multiple of ${m}` : `not in the ${m} times table`}.`], ans: String(right) };
    } },
    { n: "Divide using facts", d: "Related facts", h: "Use a times-table fact. Then make it 10 times bigger.", g() {
      const w = pick([3, 4, 6, 8, 12]), k = R(2, 9), tot = w * k * 10;
      return { p: [`One carton of juice is ${w} cm wide.`, `Sam makes a line of cartons ${tot} cm long.`, "How many cartons are in the line?"], a: fill([B(k * 10, 3)]), steps: [`${w * k} ÷ ${w} = ${k}.`, `${tot} is 10 times ${w * k}.`, `${tot} ÷ ${w} = ${k * 10} cartons.`] };
    } },
    { n: "Factors", d: "Find them all", h: "Factors come in pairs that multiply to make the number.", g() {
      const n = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40]), fs = factorsOf(n), good = sample(fs.filter((f) => f > 1 && f < n), 3), bad = sample(range(2, n - 1).filter((x) => n % x), 3), opts = [...good, ...bad].sort((x, y) => x - y);
      return { p: [`Which of these numbers are factors of ${n}?`], a: picks(opts.map(String), opts.map((x, i) => (n % x === 0 ? i : -1)).filter((i) => i >= 0), 3), steps: [`A factor of ${n} divides into ${n} exactly.`, `Factor pairs of ${n}: ${fs.slice(0, Math.ceil(fs.length / 2)).map((f) => `${f} × ${n / f}`).join(", ")}.`, `${good.sort((x, y) => x - y).join(", ")} are factors of ${n}.`], ans: good.sort((x, y) => x - y).join(", ") };
    } },
    { n: "Times as far", d: "Multiply, then compare", h: "Multiply by 10 first. Then subtract to find how much further.", g() {
      const [n1, n2] = twoNames(), a = R(3, 9) * 100, k = pick([10, 10, 100]);
      return { p: [`${n1} runs ${a} m.`, `${n2} runs ${k} times as far as ${n1}.`, `How much further does ${n2} run than ${n1}?`], a: fill([BX(a * k - a), "m"]), steps: [`${n2} runs ${a} × ${k} = ${nf(a * k)} m.`, `${nf(a * k)} − ${a} = ${nf(a * k - a)}.`, `${n2} runs ${nf(a * k - a)} m further.`], ans: `${nf(a * k - a)} m` };
    } },
    { n: "Prime numbers", d: "Exactly two factors", h: "A prime number has exactly two factors: 1 and itself.", g() {
      const p = pick([11, 13, 17, 19, 23, 29, 31, 37]), bad = sample([9, 15, 21, 25, 27, 33, 35, 39, 49, 51].filter((x) => Math.abs(x - p) < 22), 3), opts = [p, ...bad].sort((x, y) => x - y);
      return { p: ["Which number is a prime number?"], a: choice(opts.map(String), opts.indexOf(p), 4), steps: bad.sort((x, y) => x - y).map((x) => `${x} = ${factorsOf(x)[1]} × ${x / factorsOf(x)[1]}, so it is not prime.`).slice(0, 2).concat(`${p} can only be divided by 1 and ${p}, so it is prime.`), ans: String(p) };
    } },
    { n: "× and ÷ by 10, 100 and 1,000", d: "Choose the card", h: "Count how many places the digits have moved, and which way.", g() {
      const ops = ["× 10", "× 100", "÷ 10", "÷ 100"], k = R(0, 3), base = R(12, 98) * 10 + R(1, 9), f = [10, 100, 10, 100][k], lo = base * 10, hi = lo * f, st = k < 2 ? lo : hi, en = k < 2 ? hi : lo;
      return { p: ["Which card completes the calculation?", `${nf(st)} ____ = ${nf(en)}`], a: choice(ops, k, 4), steps: [`${nf(en)} is ${k < 2 ? "greater" : "smaller"} than ${nf(st)}, so ${k < 2 ? "multiply" : "divide"}.`, `The digits have moved ${f === 10 ? "one place" : "two places"}.`, `${nf(st)} ${ops[k]} = ${nf(en)}.`], ans: ops[k] };
    } },
    { n: "Cube numbers", d: "A number times itself twice", h: "Cube numbers: 1, 8, 27, 64, 125. For example 3 × 3 × 3 = 27.", g() {
      const cubes = [8, 27, 64, 125], c = pick(cubes), bad = sample([6, 9, 15, 16, 25, 36, 45, 60, 81, 100, 120].filter((x) => Math.abs(x - c) < 70), 3), opts = shuffle([c, ...bad]), r = Math.round(Math.cbrt(c));
      return { p: ["Which number is a cube number?"], a: choice(opts.map(String), opts.indexOf(c), 4), steps: ["A cube number is a whole number multiplied by itself, and by itself again.", `${r} × ${r} × ${r} = ${c}.`, `${c} is a cube number.`], ans: String(c) };
    } },
    { n: "Multiply by multiples of 10", d: "Pencils in a box", h: "Multiply by the tens digit, then make the answer 10 times bigger.", g() {
      const a = pick([20, 30, 40, 50]), b = R(23, 48);
      return { p: [`A pencil case contains ${a} pencils.`, `A box contains ${b} pencil cases.`, "How many pencils are there in a box?"], a: fill([BX(a * b)]), steps: [`${b} × ${a / 10} = ${(b * a) / 10}.`, `${a} is 10 times ${a / 10}, so make the answer 10 times bigger.`, `${b} × ${a} = ${nf(a * b)}.`], ans: nf(a * b) };
    } },
  ],
});

addTest({
  id: "multiplication-division-b", o: 5, name: "Multiplication and division B",
  blurb: "Written multiplication and division, including 2-digit by 2-digit and remainders.",
  skills: [
    { n: "Multiply and divide", d: "By a 1-digit number", h: "Set the calculation out carefully. Work from the ones for multiplying, from the left for dividing.", g() {
      const a = R(112, 432), m = R(3, 4), d = pick([3, 4, 6]), q = R(101, 132), e = R(1123, 1492), k = R(6, 8);
      return { p: ["Complete the calculations."], a: fill([`${a} × ${m} =`, BX(a * m)], [`${d * q} ÷ ${d} =`, BX(q)], [`${nf(e)} × ${k} =`, BX(e * k)]), steps: [`${a} × ${m} = ${nf(a * m)}.`, `${d * q} ÷ ${d} = ${q}.`, `${nf(e)} × ${k} = ${nf(e * k)}.`], ans: `${nf(a * m)}, ${q} and ${nf(e * k)}` };
    } },
    { n: "Division with remainders", d: "3-digit numbers", h: "Divide each digit in turn. Carry what is left to the next digit.", g() {
      const d = pick([4, 5, 6, 7]), q = R(112, 159), r = R(1, d - 1), n = d * q + r;
      return { p: ["Complete the division."], a: fill([`${n} ÷ ${d} =`, B(q, 3), "remainder", B(r, 1)]), steps: [`${d} × ${q} = ${d * q}.`, `${n} − ${d * q} = ${r} left over.`, `${n} ÷ ${d} = ${q} remainder ${r}.`], ans: `${q} remainder ${r}` };
    } },
    { n: "Missing digits", d: "Short multiplication", h: "Start with the ones column. Which digit makes the ones digit of the answer?", g() {
      const a = R(213, 398), m = R(3, 8), p = String(a * m), A = String(a), j = R(0, p.length - 2);
      return { p: ["Complete the multiplication."], pic: colCalc([(p.length > 3 ? " " : "") + A[0] + "?" + A[2], (p.length > 3 ? " " : "") + "  " + m, p.slice(0, j) + "?" + p.slice(j + 1)], "×"), a: fill(["Missing digit in the top number:", B(Number(A[1]), 1)], ["Missing digit in the answer:", B(Number(p[j]), 1)]), steps: [`Try the calculation: ${a} × ${m} = ${nf(a * m)}.`, `The missing digit in the top number is ${A[1]}.`, `The missing digit in the answer is ${p[j]}.`], ans: `${A[1]} and ${p[j]}` };
    } },
    { n: "Use the inverse", d: "Think of a number", h: "Division undoes multiplication.", g() {
      const nm = pick(NAMES), m = R(6, 9), x = R(13, 45);
      return { p: [`${nm} is thinking of a number.`, `${nm} multiplies the number by ${m} to get ${m * x}`, `What is ${nm}'s number?`], a: fill([B(x, 2)]), steps: ["To undo multiplying, divide.", `${m * x} ÷ ${m} = ${x}.`, `Check: ${x} × ${m} = ${m * x}.`] };
    } },
    { n: "Grid method", d: "2-digit × 2-digit", h: "Multiply each part of one number by each part of the other. Then add the four answers.", g() {
      const a = R(2, 6) * 10 + R(2, 9), b = 10 + R(2, 8), at = Math.floor(a / 10) * 10, ao = a % 10, bo = b % 10;
      return { p: [`Use the grid to work out ${a} × ${b}`], pic: table(["×", String(at), String(ao)], [["10", String(at * 10), "A"], [String(bo), "B", "C"]]), a: fill(["A =", B(ao * 10, 3), " B =", B(at * bo, 3), " C =", B(ao * bo, 2)], [`${a} × ${b} =`, BX(a * b)]), steps: [`A = 10 × ${ao} = ${ao * 10}. B = ${bo} × ${at} = ${at * bo}. C = ${bo} × ${ao} = ${ao * bo}.`, `Add all four parts: ${at * 10} + ${ao * 10} + ${at * bo} + ${ao * bo}.`, `${a} × ${b} = ${a * b}.`], ans: String(a * b) };
    } },
    { n: "Long multiplication problems", d: "Rows of seats", h: "Multiply by the ones, then by the tens. Add the two answers.", g() {
      const a = R(23, 68), b = R(24, 46);
      return { p: [`A theatre has ${a} rows of seats.`, `Each row has ${b} seats.`, "How many seats are there altogether?"], a: fill([BX(a * b)]), steps: [`${a} × ${b % 10} = ${a * (b % 10)}.`, `${a} × ${Math.floor(b / 10) * 10} = ${nf(a * Math.floor(b / 10) * 10)}.`, `${a * (b % 10)} + ${nf(a * Math.floor(b / 10) * 10)} = ${nf(a * b)} seats.`], ans: nf(a * b) };
    } },
    { n: "3-digit × 2-digit", d: "Digit cards", h: "Multiply by the ones, then by the tens. Remember the zero when multiplying by tens.", g() {
      const nm = pick(NAMES), a = R(124, 289), b = R(23, 48);
      return { p: [`${nm} uses digit cards to make two numbers and multiplies them together.`, `What is ${a} × ${b}?`], a: fill([BX(a * b)]), steps: [`${a} × ${b % 10} = ${nf(a * (b % 10))}.`, `${a} × ${Math.floor(b / 10) * 10} = ${nf(a * Math.floor(b / 10) * 10)}.`, `${nf(a * (b % 10))} + ${nf(a * Math.floor(b / 10) * 10)} = ${nf(a * b)}.`], ans: nf(a * b) };
    } },
    { n: "Two-step problems", d: "Jackets and skirts", h: "Find the cost of the jackets. Subtract. Then divide what is left.", g() {
      const j = R(45, 68), k = R(5, 8), s = R(21, 39), T = j * k + 3 * s;
      return { p: [`A jacket costs £${j}`, `${cap(words(k))} jackets and three skirts cost £${T}`, "How much does one skirt cost?"], a: fill(["£", B(s, 2)]), steps: [`The jackets cost ${k} × £${j} = £${j * k}.`, `The skirts cost £${T} − £${j * k} = £${3 * s}.`, `One skirt costs £${3 * s} ÷ 3 = £${s}.`], ans: `£${s}` };
    } },
    { n: "Undo a division", d: "Cards in boxes", h: "Multiply to find the shared cards. Then add the ones left over.", g() {
      const b = R(6, 9), per = R(34, 76), r = R(2, b - 1);
      return { p: [`Some cards are shared between ${b} boxes.`, `There are ${per} cards in each box and ${r} cards left over.`, "How many cards are there altogether?"], a: fill([B(b * per + r, 3)]), steps: [`${b} boxes of ${per} cards: ${b} × ${per} = ${b * per}.`, `Add the cards left over: ${b * per} + ${r}.`, `There are ${b * per + r} cards.`] };
    } },
    { n: "Multiply in a clever order", d: "Look for 100", h: "You can multiply in any order. 25 × 4 = 100.", g() {
      const n = R(23, 97), [a, b] = pick([[25, 4], [5, 20], [50, 2]]);
      return { p: ["Complete the multiplication."], a: fill([`${a} × ${n} × ${b} =`, BX(100 * n)]), steps: ["You can multiply in any order.", `${a} × ${b} = 100.`, `100 × ${n} = ${nf(100 * n)}.`], ans: nf(100 * n) };
    } },
  ],
});


/* Year 5: Fractions A; Fractions B; Decimals and percentages; Decimals; Negative numbers */
const mixT = (w, n, d) => (n ? (w ? `${w} and ${n}/${d}` : `${n}/${d}`) : `${w}`);
const mixRow = (w, n, d) => (n ? [B(w, 2), FN(n, d)] : [B(w, 2)]);
const FN3 = (n, d) => ({ f: [B(n, 3), d] });
const bigF = (parts) => big(parts.join(" &nbsp;"));
const frBars = (d, n, col) => range(0, Math.ceil(n / d) - 1).map((i) => fracBar(d, firstN(d, Math.min(d, n - i * d)), col, 420)).join('<div style="height:8px"></div>');

addTest({
  id: "fractions-a", o: 4, name: "Fractions A",
  blurb: "Equivalent fractions, mixed numbers, comparing, adding and subtracting fractions.",
  skills: [
    { n: "Equivalent fractions", d: "Use a diagram", h: "Both bars are the same length. See how many small parts match the shaded part.", g() {
      const d = pick([2, 3, 4, 5]), m = pick([2, 3]), n = R(1, d - 1), col = pick(PAL6);
      return { p: ["Use the diagram to complete the equivalent fraction."], pic: fracBar(d, firstN(d, n), col) + '<div style="height:10px"></div>' + fracBar(d * m, firstN(d * m, n * m), col), a: fill([fx(n, d), "=", FN(n * m, d * m)]), steps: [`The top bar shows ${n}/${d}.`, `In the bottom bar each part is split into ${m}, so ${n * m} of the ${d * m} parts are shaded.`, `${n}/${d} = ${n * m}/${d * m}.`], ans: `${n * m}/${d * m}` };
    } },
    { n: "Add fractions past one whole", d: "Same denominator", h: "Add the numerators. Then change the improper fraction into a mixed number.", g() {
      const d = pick([5, 6, 7, 8, 9]), a = R(Math.ceil(d / 2) + 1, d - 1), b = R(d - a + 1, d - 1), s = a + b;
      return { p: ["Work out the addition.", "Write your answer as a mixed number."], pic: bigF([fr(a, d), "+", fr(b, d)]), a: fill([B(1, 1), FN(s - d, d)]), steps: [`Add the numerators: ${a} + ${b} = ${s}, so the total is ${s}/${d}.`, `${d}/${d} makes one whole. ${s} − ${d} = ${s - d} left over.`, `${a}/${d} + ${b}/${d} = 1 and ${s - d}/${d}.`], ans: `1 and ${s - d}/${d}` };
    } },
    { n: "Complete equivalent fractions", d: "Multiply or divide top and bottom", h: "Whatever you do to the denominator, do the same to the numerator.", g() {
      const [n1, d1] = pick([[2, 7], [3, 7], [3, 5], [2, 5], [3, 4], [5, 6], [2, 3], [4, 9]]), k = pick([3, 4, 5, 6]), [n2, d2] = pick([[2, 3], [3, 5], [2, 7], [3, 4], [4, 5]]), m = pick([2, 3, 4, 5]);
      return { p: ["Complete the equivalent fractions."], a: fill([fx(n1 * k, d1 * k), "=", FN(n1, d1)], [fx(n2, d2), "=", FN(n2 * m, d2 * m)]), steps: [`${d1 * k} ÷ ${k} = ${d1}, so divide the numerator by ${k} too: ${n1 * k} ÷ ${k} = ${n1}.`, `${d2} × ${m} = ${d2 * m}, so multiply the numerator by ${m} too: ${n2} × ${m} = ${n2 * m}.`], ans: `${n1}/${d1} and ${n2 * m}/${d2 * m}` };
    } },
    { n: "Improper fractions to mixed numbers", d: "Use a bar model", h: "How many whole bars can you fill? How many parts are left?", g() {
      const d = pick([3, 4, 5]), w = R(1, 3), r = R(1, d - 1), n = w * d + r;
      return { p: ["Write the improper fraction as a mixed number."], pic: big(fr(n, d)) + frBars(d, n, pick(PAL6)), a: fill([fx(n, d), "=", B(w, 1), FN(r, d)]), steps: [`${d}/${d} makes one whole.`, `${n} ÷ ${d} = ${w} remainder ${r}.`, `${n}/${d} = ${w} and ${r}/${d}.`], ans: `${w} and ${r}/${d}` };
    } },
    { n: "Mixed numbers to improper fractions", d: "Count the parts", h: "Multiply the whole number by the denominator. Add the numerator.", g() {
      const d = pick([3, 4, 5, 6, 10]), w = d === 10 ? R(11, 19) : R(2, 6), r = R(1, d - 1), n = w * d + r;
      return { p: ["Convert the mixed number to an improper fraction."], pic: big(mix(w, r, d)), a: fill([FN3(n, d)]), steps: [`Each whole is ${d}/${d}.`, `${w} × ${d} = ${w * d}. Add the other ${r}: ${w * d} + ${r} = ${n}.`, `${w} and ${r}/${d} = ${n}/${d}.`], ans: `${n}/${d}` };
    } },
    { n: "Add fractions", d: "One denominator is a multiple of the other", h: "Change one fraction so both have the same denominator.", g() {
      const d = pick([2, 3, 4]), m = pick([2, 3]), D = d * m, a = R(1, d - 1), b = R(1, D - a * m - 1 > 0 ? D - a * m - 1 : 1);
      return { p: ["Work out the addition."], pic: fracBar(d, firstN(d, a), C.sky, 420) + '<div style="height:8px"></div>' + fracBar(D, firstN(D, b), C.sun, 420), a: fill([fx(a, d), "+", fx(b, D), "=", FN(a * m + b, D)]), steps: [`Change ${a}/${d} into ${frT(a * m, D)}: multiply top and bottom by ${m}.`, `${a * m}/${D} + ${b}/${D} = ${a * m + b}/${D}.`], ans: `${a * m + b}/${D}` };
    } },
    { n: "Compare fractions", d: "Use a fraction wall", h: "Find both fractions on the wall. The longer one is greater.", g() {
      const dens = pick([[2, 3, 6, 9], [2, 4, 5, 6], [3, 4, 6, 8]]), [d1, d2] = sample(dens, 2), n1 = R(1, d1), n2 = Math.random() < 0.25 && (n1 * d2) % d1 === 0 ? (n1 * d2) / d1 : R(1, d2);
      return { p: ["Which sign compares the fractions?", "You may use the fraction wall to help you."], pic: bigF([fr(n1, d1), "○", fr(n2, d2)]) + fracWall(dens), a: cmp(n1 * d2, n2 * d1), steps: [`Find ${n1}/${d1} and ${n2}/${d2} on the fraction wall.`, n1 * d2 === n2 * d1 ? "They are the same length." : `${n1 * d2 > n2 * d1 ? `${n1}/${d1}` : `${n2}/${d2}`} is longer.`, `${n1}/${d1} is ${cmpWord(n1 * d2, n2 * d1)} ${n2}/${d2}.`] };
    } },
    { n: "Who has more left?", d: "Compare what is left", h: "Work out what fraction each person has left. A bigger denominator means smaller parts.", g() {
      const [n1, n2] = twoNames(), [d1, d2] = sample([4, 5, 6, 8, 10], 2);
      return { p: [`${n1} and ${n2} have the same amount of juice in a carton.`, `• ${n1} drinks ${d1 - 1}/${d1} of the juice.`, `• ${n2} drinks ${d2 - 1}/${d2} of the juice.`, "Who has more juice left?"], a: choice([n1, n2], d1 < d2 ? 0 : 1, 2), steps: [`${n1} has 1/${d1} left. ${n2} has 1/${d2} left.`, `${Math.min(d1, d2)} parts are bigger than ${Math.max(d1, d2)} parts of the same whole.`, `1/${Math.min(d1, d2)} is greater, so ${d1 < d2 ? n1 : n2} has more left.`], ans: d1 < d2 ? n1 : n2 };
    } },
    { n: "Division as a fraction", d: "Write a mixed number", h: "Divide. The remainder becomes the numerator.", g() {
      const d = pick([3, 4, 5, 6, 7]), w = R(2, 5), r = R(1, d - 1), n = w * d + r;
      return { p: ["Complete the division.", "Write your answer as a mixed number."], a: fill([`${n} ÷ ${d} =`, B(w, 1), FN(r, d)]), steps: [`${n} ÷ ${d} = ${w} remainder ${r}.`, `The remainder ${r} is shared between ${d}, which is ${r}/${d}.`, `${n} ÷ ${d} = ${w} and ${r}/${d}.`], ans: `${w} and ${r}/${d}` };
    } },
    { n: "Subtract from a mixed number", d: "Different denominators", h: "Change to improper fractions with the same denominator. Then subtract.", g() {
      const d = pick([2, 3, 4, 5]), m = 2, D = d * m, w = R(1, 2), a = R(1, d - 1), b = R(a * m + 1, D - 1), tot = w * D + a * m - b, W = Math.floor(tot / D), rest = tot % D;
      return { p: ["Work out the subtraction.", `Give your answer as a mixed number with a denominator of ${D}, or as a fraction.`], pic: bigF([mix(w, a, d), "−", fr(b, D)]), a: fill(W ? [B(W, 1), FN(rest, D)] : [FN(rest, D)]), steps: [`${w} and ${a}/${d} = ${w} and ${a * m}/${D} = ${w * D + a * m}/${D}.`, `${w * D + a * m}/${D} − ${b}/${D} = ${tot}/${D}.`, `${tot}/${D} = ${mixT(W, rest, D)}.`], ans: mixT(W, rest, D) };
    } },
  ],
});

addTest({
  id: "fractions-b", o: 6, name: "Fractions B",
  blurb: "Multiplying fractions by whole numbers and finding fractions of amounts.",
  skills: [
    { n: "Multiplication as repeated addition", d: "Match them up", h: "4 × 1/5 means four lots of 1/5 added together.", g() {
      const d = pick([4, 5, 6, 7]), k = d === 4 ? 5 : pick([3, 4].filter((x) => x !== d - 1)), add = (n, den) => Array(n).fill(fr(1, den)).join(" + "), opts = shuffle([[k, d], [k + 1, d], [k, d + 1]]);
      return { p: ["Which addition matches the multiplication?"], pic: big(`${k} × ${fr(1, d)}`), a: choice(opts.map(([n, den]) => add(n, den)), opts.findIndex(([n, den]) => n === k && den === d), 1), steps: [`${k} × 1/${d} means ${k} lots of 1/${d}.`, `Count the fractions in each addition and check the denominator.`, `The addition with ${k} lots of 1/${d} is correct.`], ans: `${k} lots of 1/${d}` };
    } },
    { n: "Multiply a fraction by a whole number", d: "Use a bar model", h: "Multiply the numerator by the whole number. The denominator stays the same.", g() {
      const d = pick([7, 9, 11, 8]), n = R(1, 2), k = R(2, Math.floor((d - 1) / n));
      return { p: ["Use the bar model to help you complete the multiplication."], pic: big(`${k} × ${fr(n, d)}`) + fracBar(d, firstN(d, k * n), pick(PAL6)), a: fill([FN(k * n, d)]), steps: [`${k} lots of ${n}/${d}.`, `Multiply the numerator: ${k} × ${n} = ${k * n}.`, `${k} × ${n}/${d} = ${k * n}/${d}.`], ans: `${k * n}/${d}` };
    } },
    { n: "Multiply on a number line", d: "Past one whole", h: "Make equal jumps along the number line. Write the answer as a mixed number.", g() {
      const d = pick([4, 5, 6, 8]), n = R(1, 2), k = R(Math.ceil((d + 1) / n), Math.floor((2 * d - 1) / n)), t = k * n, r = t - d;
      return { p: ["Use the number line to help you complete the multiplication.", "Write your answer as a mixed number."], pic: big(`${k} × ${fr(n, d)}`) + nline({ min: 0, max: 2, n: 2 * d, labels: [[0, 0], [1, 1], [2, 2]] }), a: fill([B(1, 1), FN(r, d)]), steps: [`Each small jump on the line is 1/${d}.`, `${k} × ${n} = ${t}, so the answer is ${t}/${d}.`, `${t}/${d} = 1 and ${r}/${d}.`], ans: `1 and ${r}/${d}` };
    } },
    { n: "Mixed number answers", d: "Fraction × whole number", h: "Multiply the numerator. Then change the improper fraction to a mixed number.", g() {
      let d, n, k;
      do { d = pick([3, 4, 5, 6]); n = R(1, d - 1); k = R(4, 9); } while ((n * k) % d === 0 || n * k < d);
      const t = n * k, W = Math.floor(t / d), r = t % d;
      return { p: ["Complete the calculation.", "Write your answer as a mixed number."], pic: big(`${fr(n, d)} × ${k}`), a: fill([B(W, 1), FN(r, d)]), steps: [`${n} × ${k} = ${t}, so the answer is ${t}/${d}.`, `${t} ÷ ${d} = ${W} remainder ${r}.`, `${n}/${d} × ${k} = ${W} and ${r}/${d}.`], ans: `${W} and ${r}/${d}` };
    } },
    { n: "Fraction problems", d: "Bottles of juice", h: "Multiply the fraction by the number of bottles.", g() {
      const [n, d] = pick([[3, 4], [2, 3], [3, 5], [1, 4], [2, 5]]), k = pick([3, 5, 7, 9].filter((x) => (x * n) % d && x * n > d)), t = n * k, W = Math.floor(t / d), r = t % d;
      return { p: [`A bottle of orange juice contains ${n}/${d} of a litre.`, `How much orange juice will there be in ${k} bottles?`], a: fill([...mixRow(W, r, d), "litres"]), steps: [`${k} × ${n}/${d} = ${t}/${d}.`, `${t} ÷ ${d} = ${W} remainder ${r}.`, `There will be ${mixT(W, r, d)} litres.`], ans: `${mixT(W, r, d)} litres` };
    } },
    { n: "Multiply a mixed number", d: "Whole part and fraction part", h: "Multiply the whole number part. Multiply the fraction part. Then add.", g() {
      const d = pick([3, 4, 5]), w = R(1, 3), n = R(1, d - 1), k = R(2, 4), t = n * k, W = w * k + Math.floor(t / d), r = t % d;
      return { p: ["Complete the calculation.", "Write your answer as a mixed number or a whole number."], pic: big(`${mix(w, n, d)} × ${k}`), a: fill(mixRow(W, r, d)), steps: [`${w} × ${k} = ${w * k}.`, `${n}/${d} × ${k} = ${t}/${d}${t >= d ? ` = ${mixT(Math.floor(t / d), r, d)}` : ""}.`, `${w * k} + ${mixT(Math.floor(t / d), r, d)} = ${mixT(W, r, d)}.`], ans: mixT(W, r, d) };
    } },
    { n: "Fractions of amounts", d: "Unit and non-unit fractions", h: "Divide by the denominator to find one part. Multiply by the numerator.", g() {
      const d = pick([5, 6, 7, 8, 9]), q = R(6, 12), N = d * q, n = R(2, d - 1);
      return { p: ["Work out the fractions of amounts."], a: fill([fx(1, d), `of ${N} =`, B(q, 2)], [fx(n, d), `of ${N} =`, B(n * q, 3)]), steps: [`${N} ÷ ${d} = ${q}, so 1/${d} of ${N} is ${q}.`, `${n}/${d} is ${n} lots of 1/${d}.`, `${n} × ${q} = ${n * q}.`], ans: `${q} and ${n * q}` };
    } },
    { n: "Find the whole", d: "Work backwards", h: "Work out what fraction is left. Find one part, then the whole.", g() {
      const nm = pick(NAMES), d = pick([3, 4, 5]), q = R(4, 16), thing = pick(["grapes", "stickers", "sweets", "marbles"]);
      return { p: [`${nm} uses ${d - 1}/${d} of a bag of ${thing}.`, `There are ${q} ${thing} left.`, `How many ${thing} were there at the start?`], pic: barModel([range(1, d).map((i) => ({ w: 1, t: i === d ? String(q) : "", c: i === d ? undefined : C.sky }))], 560), a: fill([B(d * q, 3)]), steps: [`${d - 1}/${d} are used, so 1/${d} is left.`, `1/${d} of the bag is ${q}.`, `The whole bag is ${d} × ${q} = ${d * q}.`] };
    } },
    { n: "Find the missing amount", d: "A fraction of what?", h: "Find one part by dividing by the numerator. Then multiply by the denominator.", g() {
      const [n, d] = pick([[2, 6], [3, 8], [2, 5], [3, 4], [2, 3], [3, 5]]), q = pick([5, 10, 15, 20, 25, 12]);
      return { p: ["Work out the missing amount."], a: fill([fx(n, d), "of", B(d * q, 3), `= ${n * q}`]), steps: [`${n} parts are worth ${n * q}, so 1 part is ${n * q} ÷ ${n} = ${q}.`, `The whole is ${d} parts.`, `${d} × ${q} = ${d * q}.`], ans: String(d * q) };
    } },
    { n: "Fraction × amount", d: "Complete the multiplication", h: "Multiplying by a fraction is the same as finding that fraction of the amount.", g() {
      const [n, d] = pick([[6, 7], [7, 12], [5, 8], [4, 9], [5, 6]]), q = R(8, 12), N = d * q;
      return { p: ["Complete the multiplication."], a: fill([fx(n, d), `× ${N} =`, B(n * q, 3)]), steps: [`${n}/${d} × ${N} is the same as ${n}/${d} of ${N}.`, `${N} ÷ ${d} = ${q}.`, `${n} × ${q} = ${n * q}.`], ans: String(n * q) };
    } },
  ],
});

addTest({
  id: "decimals-percentages", o: 7, name: "Decimals and percentages",
  blurb: "Decimals to thousandths, rounding, percentages, and fractions, decimals and percentages together.",
  skills: [
    { n: "Decimals on a place value chart", d: "Decimal, fraction and rounding", h: "Count the counters in each column. To round to the nearest tenth, look at the hundredths.", g() {
      const t = R(1, 8), h = R(1, 9), v = dp(t / 10 + h / 100);
      return { p: ["Here is a number on a place value chart.", "Complete the sentences."], pic: pvGrid(["O", "Tth", "Hth"], [0, t, h]), a: fill(["As a decimal:", D2(v)], ["As a fraction:", FN(t * 10 + h, 100)], ["Rounded to the nearest tenth:", D2(dp(Math.round(v * 10) / 10, 1))]), steps: [`${t} tenths and ${h} hundredths is ${v}.`, `${v} is ${t * 10 + h} hundredths: ${t * 10 + h}/100.`, `The hundredths digit is ${h}, so round ${h >= 5 ? "up" : "down"} to ${dp(Math.round(v * 10) / 10, 1)}.`], ans: `${v}, ${t * 10 + h}/100 and ${dp(Math.round(v * 10) / 10, 1)}` };
    } },
    { n: "Value of a digit", d: "Tens, ones, tenths, hundredths", h: "Find the digit and check which side of the decimal point it is on.", g() {
      const d = R(2, 9), o = () => pick(range(1, 9).filter((x) => x !== d)), all = [[`0.${o()}${d}`, "hundredths"], [`0.${d}${o()}`, "tenths"], [`${d}.${o()}`, "ones"], [`${d}${o()}.${o()}`, "tens"]], three = sample(all, 3), ord = shuffle([0, 1, 2]);
      return { p: [`Each number has the digit ${d} in it.`, `Match each number to the value of the ${d}.`], a: match(three.map((x) => x[0]), ord.map((i) => `${d} ${three[i][1]}`), three.map((_, i) => ord.indexOf(i))), steps: three.map((x) => `In ${x[0]}, the ${d} is in the ${x[1]} place.`) };
    } },
    { n: "Percentages of a hundred square", d: "Per cent means out of 100", h: "Count the shaded squares. That number out of 100 is the percentage.", g() {
      const n = R(3, 97);
      return { p: ["Complete the sentences about the hundred square."], pic: hundredSq(n, pick(PAL6)), a: fill(["Percentage shaded:", B(n, 2), "%"], ["Fraction shaded:", FN(n, 100)]), steps: [`${n} squares out of 100 are shaded.`, `Per cent means out of 100, so ${n}% is shaded.`, `As a fraction that is ${n}/100.`], ans: `${n}% and ${n}/100` };
    } },
    { n: "Tenths and hundredths", d: "Split a fraction", h: "43 hundredths is 4 tenths and 3 hundredths.", g() {
      const t = R(1, 9), h = R(1, 9), t2 = R(1, 9), h2 = R(1, 9);
      return { p: ["Work out the missing numbers."], a: fill([fx(t * 10 + h, 100), "=", fx(t, 10), "+", FN(h, 100)], [FN(t2, 10), "+", fx(h2, 100), "=", fx(t2 * 10 + h2, 100)]), steps: [`${t * 10 + h}/100 is ${t} tenths and ${h} hundredths.`, `${t2 * 10 + h2}/100 is ${t2} tenths and ${h2} hundredths.`], ans: `${h}/100 and ${t2}/10` };
    } },
    { n: "Fractions as percentages", d: "Make the denominator 100", h: "Find an equivalent fraction with a denominator of 100.", g() {
      const [n, d] = pick([[1, 5], [1, 4], [1, 2], [1, 10], [3, 4], [2, 5], [3, 10], [1, 20], [3, 5], [7, 10]]), m = 100 / d;
      return { p: ["Complete the statement."], a: fill([fx(n, d), "=", B(n * m, 3), "%"]), steps: [`${d} × ${m} = 100, so multiply top and bottom by ${m}.`, `${n}/${d} = ${n * m}/100.`, `${n * m}/100 = ${n * m}%.`], ans: `${n * m}%` };
    } },
    { n: "Thousandths", d: "Fractions and decimals", h: "Thousandths have three digits after the decimal point.", g() {
      const n = R(101, 989), thing = pick([["people at a concert", "children"], ["books in a library", "story books"], ["cars in a car park", "red"]]);
      return { p: [`There are 1,000 ${thing[0]}.`, `${n} of them are ${thing[1]}.`, `What fraction are ${thing[1]}? Write it as a fraction and as a decimal.`], a: fill(["Fraction:", FN3(n, 1000)], ["Decimal:", D2(n / 1000)]), steps: [`${n} out of 1,000 is ${n}/1000.`, `${n} thousandths is written 0.${n}.`], ans: `${n}/1000 and ${dp(n / 1000, 3)}` };
    } },
    { n: "Thousandths of a kilometre", d: "Metres and what is left", h: "1 km = 1,000 m, so one thousandth of a kilometre is 1 metre.", g() {
      const nm = pick(NAMES), n = R(11, 98) * 10 + 5;
      return { p: [`${nm} is running a 1 km race.`, `${nm} has run ${n}/1000 of the race.`, "Complete the sentences."], a: fill([`${nm} has run`, B(n, 3), "m."], ["Fraction left to run:", FN3(1000 - n, 1000), "km"]), steps: ["1 km = 1,000 m.", `${n}/1000 of 1,000 m is ${n} m.`, `1,000 − ${n} = ${1000 - n}, so ${1000 - n}/1000 km is left.`], ans: `${n} m and ${1000 - n}/1000 km` };
    } },
    { n: "Order decimals", d: "Tallest to shortest", h: "Give every number the same number of decimal places. Then compare.", g() {
      const ns = sample(NAMES, 4), base = pick([1.3, 1.4, 1.2]), hs = shuffle([dp(base + 0.1), dp(base + R(1, 4) / 100), dp(base + R(5, 9) / 100), dp(base - R(1, 5) / 100)]), ans = [0, 1, 2, 3].sort((i, j) => hs[j] - hs[i]);
      return { p: ["The table shows the heights of four children.", "Put the children in order from the tallest to the shortest."], pic: table(["Name", "Height in metres"], ns.map((n, i) => [n, String(hs[i])])), a: order(ns, ans, ["tallest", "shortest"]), steps: [`Write each height with two decimal places: ${hs.map((h) => h.toFixed(2)).join(", ")}.`, "Compare the tenths first, then the hundredths.", `In order: ${ans.map((i) => `${ns[i]} (${hs[i].toFixed(2)})`).join(", ")}.`], ans: ans.map((i) => ns[i]).join(", ") };
    } },
    { n: "Between two decimals", d: "Find a number that fits", h: "Write both numbers with two decimal places. Find a number in between.", g() {
      const [n1, n2, n3] = sample(NAMES, 3), lo = dp(R(13, 15) / 10, 1), gap = R(3, 5), hi = dp(lo + gap / 100), ok = range(1, gap - 1).map((i) => dp(lo + i / 100));
      return { p: [`${n1} is ${lo} m tall. ${n2} is ${hi} m tall.`, `${n3} is taller than ${n1}, but shorter than ${n2}.`, `How tall could ${n3} be?`], a: fill([B(ok.map(String), 5), "m"]), steps: [`${lo} is the same as ${lo.toFixed(2)}.`, `The numbers between ${lo.toFixed(2)} and ${hi} are ${ok.join(", ")}.`, `${n3} could be ${ok[0]} m tall.`], ans: ok.map((x) => `${x} m`).join(" or ") };
    } },
    { n: "Percentages of amounts", d: "Money left", h: "Find what is left first. Per cent means out of 100.", g() {
      const nm = pick(NAMES), a = pick([55, 65, 45, 35]), b = 100 - a, pc = pick([24, 38, 15, 42, 30]);
      return { p: [`${nm} has £200`, `${nm} spends £${a} on a coat and £${b} on some trainers.`, `Then ${nm} spends ${pc}% of the remaining money on a computer game.`, `How much money does ${nm} have left?`], a: fill(["£", B(100 - pc, 2)]), steps: [`£${a} + £${b} = £100 spent, so £100 remains.`, `${pc}% of £100 is £${pc}.`, `£100 − £${pc} = £${100 - pc}.`], ans: `£${100 - pc}` };
    } },
  ],
});

addTest({
  id: "decimals", o: 12, name: "Decimals",
  blurb: "Adding and subtracting decimals, sequences, and multiplying and dividing by 10, 100 and 1,000.",
  skills: [
    { n: "Add and subtract tenths", d: "Juice in litres", h: "Think of the tenths as whole numbers, then put the decimal point back.", g() {
      const [n1, n2] = twoNames(), a = R(2, 6), b = R(a + 1, 9);
      return { p: [`${n1} has ${a / 10} litres of juice.`, `${n2} has ${b / 10} litres.`, "Complete the sentences."], a: fill(["Total:", D2((a + b) / 10), "litres"], [`${n2} has`, D2((b - a) / 10), `litres more than ${n1}.`]), steps: [`${a} tenths + ${b} tenths = ${a + b} tenths = ${dp((a + b) / 10)}.`, `${b} tenths − ${a} tenths = ${b - a} tenths = ${dp((b - a) / 10)}.`], ans: `${dp((a + b) / 10)} litres and ${dp((b - a) / 10)} litres` };
    } },
    { n: "Add decimals", d: "Hundredths and thousandths", h: "Line up the decimal points. Add each column, starting from the right.", g() {
      const a = R(11, 49), b = R(1, 6), c = R(11, 49), d = R(1, 3), x = dp(a / 100 + b / 1000, 3), y = dp(c / 100 + d / 1000, 3);
      return { p: ["Work out the addition."], pic: pvGrid(["O", "Tth", "Hth", "Thth"], [0, Math.floor(a / 10), a % 10, b]), a: fill([`${x} + ${y} =`, D2(x + y)]), steps: ["Line up the decimal points.", `Add the thousandths, then the hundredths, then the tenths.`, `${x} + ${y} = ${dp(x + y, 3)}.`], ans: String(dp(x + y, 3)) };
    } },
    { n: "Complements to 1", d: "Tenths and hundredths", h: "0.3 is 3 tenths. How many more tenths make 10 tenths?", g() {
      const t = R(1, 9), h = R(1, 9);
      return { p: ["Complete the number sentences."], pic: partWhole("1", String(t / 10), "?", "r"), a: fill([`${t / 10} +`, D2(1 - t / 10), "= 1"], [`0.0${h} +`, D2(1 - h / 100), "= 1"]), steps: [`${t} tenths + ${10 - t} tenths = 10 tenths = 1.`, `0.0${h} is ${h} hundredths. ${h} + ${100 - h} = 100 hundredths.`, `The missing numbers are ${dp(1 - t / 10)} and ${dp(1 - h / 100)}.`], ans: `${dp(1 - t / 10)} and ${dp(1 - h / 100)}` };
    } },
    { n: "Decimal perimeters", d: "Equilateral triangle", h: "All three sides are equal. Add the side length three times.", g() {
      const s = dp(R(21, 89) / 10, 1);
      return { p: ["Here is an equilateral triangle.", "Work out the perimeter of the triangle."], pic: polyLab([[100, 20], [192, 180], [8, 180]], [`${s} cm`, null, null], pick(PAL6), 300), a: fill([D2(s * 3), "cm"]), steps: ["An equilateral triangle has three equal sides.", `${s} + ${s} + ${s} = ${dp(s * 3)}.`, `The perimeter is ${dp(s * 3)} cm.`], ans: `${dp(s * 3)} cm` };
    } },
    { n: "Money problems", d: "Save, then spend", h: "Add what is saved. Then subtract what is spent.", g() {
      const nm = pick(NAMES), a = R(3, 6) * 100 + pick([85, 75, 65, 45]), b = R(2, 5) * 100 + pick([80, 70, 60, 90]), c = R(4, 6) * 100 + 99;
      return { p: [`${nm} has ${pounds(a)} in a money box.`, `${nm} saves another ${pounds(b)} and then buys a pencil case for ${pounds(c)}`, "How much is left in the money box?"], a: fill(["£", BM(a + b - c)]), steps: [`${pounds(a)} + ${pounds(b)} = ${pounds(a + b)}.`, `${pounds(a + b)} − ${pounds(c)}: subtract £${(c + 1) / 100} and add 1p back.`, `${pounds(a + b - c)} is left.`], ans: pounds(a + b - c) };
    } },
    { n: "Decimal sequences", d: "Find the rule", h: "Subtract one term from the next to find the rule.", g() {
      const step = dp(pick([24, 16, 12, 35, 18]) / 10, 1), s0 = dp(R(12, 68) / 10, 1), seq = range(0, 4).map((i) => dp(s0 + i * step, 1));
      return { p: ["Here is a sequence.", seq.join(", "), "Complete the sentences."], a: fill(["The rule is add", D2(step)], ["The next term is", D2(dp(seq[4] + step, 1))]), steps: [`${seq[1]} − ${seq[0]} = ${step}.`, `The rule is add ${step}.`, `${seq[4]} + ${step} = ${dp(seq[4] + step, 1)}.`], ans: `add ${step}; ${dp(seq[4] + step, 1)}` };
    } },
    { n: "Decimal word problems", d: "Two walks", h: "Find the second distance first. Then add.", g() {
      const [n1, n2] = twoNames(), a = dp(R(41, 79) / 10, 1), d = dp(R(111, 249) / 100, 2), b = dp(a - d, 2);
      return { p: [`${n1} and ${n2} both go for a walk.`, `• ${n1} walks ${a} km.`, `• ${n2} walks ${d} km less than ${n1}.`, "How far do they walk altogether?"], a: fill([D2(a + b), "km"]), steps: [`${n2} walks ${a} − ${d} = ${b} km.`, `${a} + ${b} = ${dp(a + b, 2)}.`, `They walk ${dp(a + b, 2)} km altogether.`], ans: `${dp(a + b, 2)} km` };
    } },
    { n: "× and ÷ by 10, 100 and 1,000", d: "Decimals", h: "Multiplying moves the digits to the left. Dividing moves them to the right.", g() {
      const a = dp(R(12, 98) / 1000, 3), b = dp(R(112, 989) / 100, 2), c = dp(R(12, 98) / 10, 1);
      return { p: ["Complete the calculations."], a: fill([`${a} × 10 =`, D2(a * 10)], [`${b} ÷`, B(10, 4), `= ${dp(b / 10, 3)}`], [`${c} ×`, B(1000, 4), `= ${nf(Math.round(c * 1000))}`]), steps: [`${a} × 10: each digit moves one place left. ${a} × 10 = ${dp(a * 10, 3)}.`, `${b} to ${dp(b / 10, 3)}: the digits have moved one place right, so divide by 10.`, `${c} to ${nf(Math.round(c * 1000))}: the digits have moved three places left, so multiply by 1,000.`], ans: `${dp(a * 10, 3)}, 10 and 1,000` };
    } },
  ],
});

addTest({
  id: "negative-numbers", o: 13, name: "Negative numbers",
  blurb: "Numbers below zero on thermometers and number lines, ordering and finding differences.",
  skills: [
    { n: "Read a thermometer", d: "Above and below zero", h: "Temperatures below zero are negative. Count down from 0.", g() {
      const v = pick([R(-9, -1), R(-9, -1), R(1, 9)]);
      return { p: ["What temperature is shown on the thermometer?"], pic: thermoNeg(v), a: fill([B(v, 2), "°C"]), steps: [v < 0 ? "The level is below 0, so the temperature is negative." : "The level is above 0, so the temperature is positive.", `Count ${Math.abs(v)} ${Math.abs(v) === 1 ? "mark" : "marks"} ${v < 0 ? "down" : "up"} from 0.`, `The temperature is ${String(v).replace("-", "−")} °C.`], ans: `${String(v).replace("-", "−")} °C` };
    } },
    { n: "Compare negative numbers", d: "Use the signs", h: "The further below zero a number is, the smaller it is.", g() {
      const x = pick([0, R(-9, -1), R(1, 9)]), y = pick([R(-15, -1), x - 10, -x]);
      const M = (n) => String(n).replace("-", "−");
      return { p: ["Which sign compares the numbers?"], pic: big(`${M(x)} &nbsp;○&nbsp; ${M(y)}`), a: cmp(x, y), steps: ["On a number line, numbers get smaller as you move to the left.", x === y ? "The numbers are the same." : `${M(Math.min(x, y))} is further to the left than ${M(Math.max(x, y))}.`, `${M(x)} is ${cmpWord(x, y)} ${M(y)}.`] };
    } },
    { n: "Number lines through zero", d: "Read the arrow", h: "Count back from 0: −1, −2, −3...", g() {
      const step = pick([1, 1, 10]), k = R(1, 5), v = -k * step;
      return { p: ["What number is the arrow pointing to?"], pic: nline({ min: -5 * step, max: 5 * step, n: 10, labels: [[-5 * step, `−${5 * step}`], [0, 0], [5 * step, 5 * step]], arrows: [[v, "?"]] }), a: fill([B(v, 3)]), steps: [`Each jump is worth ${step}.`, `The arrow is ${k} ${k === 1 ? "jump" : "jumps"} to the left of 0.`, `The arrow is pointing to −${k * step}.`], ans: `−${k * step}` };
    } },
    { n: "Sequences below zero", d: "Keep counting back", h: "Find the step. Keep subtracting it, even past zero.", g() {
      const step = pick([1, 2, 3, 4, 5]), s0 = R(0, step), seq = range(0, 5).map((i) => s0 + step * 2 - i * step);
      return { p: ["Continue the sequence."], a: fill([`${seq.slice(0, 3).join(", ")},`, B(seq[3], 3), ",", B(seq[4], 3), ",", B(seq[5], 3)]), steps: [`The numbers go down by ${step} each time.`, `${seq[2]} − ${step} = ${seq[3]}, then ${seq[3]} − ${step} = ${seq[4]}.`, `${seq[4]} − ${step} = ${seq[5]}.`].map((s) => s.replace(/(^|\D)-(\d)/g, "$1−$2")), ans: seq.slice(3).join(", ").replace(/-/g, "−") };
    } },
    { n: "Order negative numbers", d: "Ascending order", h: "Ascending means smallest first. The most negative number is the smallest.", g() {
      const nums = sample(range(-13, -1), 3).concat(sample(range(0, 22), 2)), sh = shuffle(nums), ans = [0, 1, 2, 3, 4].sort((i, j) => sh[i] - sh[j]);
      return { p: ["Write the numbers in ascending order."], a: order(sh.map((n) => String(n).replace("-", "−")), ans, ["smallest", "greatest"]), steps: ["Ascending order goes from the smallest to the greatest.", "Negative numbers are smaller than zero. The further from zero, the smaller they are.", `In order: ${ans.map((i) => String(sh[i]).replace("-", "−")).join(", ")}.`], ans: ans.map((i) => String(sh[i]).replace("-", "−")).join(", ") };
    } },
    { n: "Find the difference", d: "Across zero", h: "Count from the negative number up to zero. Then count on to the positive number.", g() {
      const a = pick([R(2, 20), R(21, 120)]), b = pick([a, R(2, 45)]);
      return { p: [`Find the difference between ${a} and −${b}`], pic: nline({ min: -b, max: a, n: 1, labels: [[-b, `−${b}`], [a, a]], arrows: [[0, "0"]] }), a: fill([B(a + b, 3)]), steps: [`From −${b} up to 0 is ${b}.`, `From 0 up to ${a} is ${a}.`, `${b} + ${a} = ${a + b}.`] };
    } },
    { n: "Temperature changes", d: "Warmer and cooler", h: "Warmer means count up. Cooler means count down.", g() {
      const a = R(-7, -3), up = R(2, 6), b = R(0, 3), down = R(b + 1, b + 5), M = (n) => String(n).replace("-", "−");
      return { p: [`At 4 am the temperature is ${M(a)} °C. At 8 am it is ${up} degrees warmer.`, `At 4 pm the temperature is ${b} °C. At 8 pm it is ${down} degrees cooler.`, "Complete the sentences."], a: fill(["Temperature at 8 am:", B(a + up, 2), "°C"], ["Temperature at 8 pm:", B(b - down, 2), "°C"]), steps: [`${M(a)} + ${up}: count up ${up} from ${M(a)} to reach ${M(a + up)}.`, `${b} − ${down}: count down ${down} from ${b} to reach ${M(b - down)}.`], ans: `${M(a + up)} °C and ${M(b - down)} °C` };
    } },
  ],
});


/* Year 5: Perimeter and area; Converting units; Volume */
const Lshape = (W, H, a, b, k = 20) => [[0, 0], [(W - a) * k, 0], [(W - a) * k, b * k], [W * k, b * k], [W * k, H * k], [0, H * k]];
const jugPic = (cap, level, step, every) => jug(cap, level, step, range(1, cap / every).map((i) => [i * every, `${i * every} ml`]), 250);

addTest({
  id: "perimeter-area", o: 8, name: "Perimeter and area",
  blurb: "Perimeter and area of rectangles and shapes made from rectangles.",
  skills: [
    { n: "Area and perimeter on a grid", d: "Count squares and edges", h: "Area is the squares inside. Perimeter is the distance around the outside.", g() {
      const W = R(4, 7), H = R(3, 5), a = R(1, W - 2), b = R(1, H - 2), cells = rectCells(0, 0, W, H).filter(([x, y]) => !(x >= W - a && y < b));
      return { p: ["Here is a shape on a centimetre-squared grid.", "Work out its area and its perimeter."], pic: sqGrid(W + 2, H + 2, [{ cells: shift(cells, 1, 1), col: pick(PAL6) }]), a: fill(["Area:", B(cells.length, 2), "cm²"], ["Perimeter:", B(cellsPerim(cells), 2), "cm"]), steps: [`Count the squares inside: ${cells.length} cm².`, "Count the edges all the way around the outside.", `The perimeter is ${cellsPerim(cells)} cm.`], ans: `${cells.length} cm² and ${cellsPerim(cells)} cm` };
    } },
    { n: "Same area or same perimeter?", d: "Compare two rectangles", h: "Work out the area and the perimeter of each rectangle.", g() {
      const [[a, b], [c, d]] = pick([[[2, 9], [3, 6]], [[2, 6], [3, 4]], [[2, 8], [4, 4]], [[3, 6], [4, 5]], [[2, 7], [4, 5]], [[3, 8], [4, 6]], [[2, 5], [3, 4]], [[1, 6], [2, 5]]]), askA = Math.random() < 0.5, truth = askA ? a * b === c * d : a + b === c + d;
      return { p: ["Here are two rectangles.", "Is the statement true or false?", `"The shapes have the same ${askA ? "area" : "perimeter"}."`], pic: flexRow([rectLab(a * 30, b * 30, `${a} cm`, `${b} cm`, C.sky, a * 30 + 170), rectLab(c * 30, d * 30, `${c} cm`, `${d} cm`, C.sun, c * 30 + 170)], 10), a: TF(truth), steps: [`Areas: ${a} × ${b} = ${a * b} cm² and ${c} × ${d} = ${c * d} cm².`, `Perimeters: ${2 * (a + b)} cm and ${2 * (c + d)} cm.`, `The ${askA ? "areas" : "perimeters"} are ${truth ? "the same" : "different"}, so the statement is ${truth ? "true" : "false"}.`], ans: truth ? "true" : "false" };
    } },
    { n: "Area of a rectangle", d: "Length × width", h: "Multiply the length by the width. Area is measured in square units.", g() {
      const a = R(6, 15), b = R(3, 9), u = pick(["cm", "m"]);
      return { p: ["Work out the area of the rectangle."], pic: rectLab(a * 20, b * 20, `${a} ${u}`, `${b} ${u}`, pick(PAL6), a * 20 + 170), a: fill([B(a * b, 3), `${u}²`]), steps: ["Area of a rectangle = length × width.", `${a} × ${b} = ${a * b}.`, `The area is ${a * b} ${u}².`], ans: `${a * b} ${u}²` };
    } },
    { n: "Unknown lengths", d: "Shapes made from rectangles", h: "Sides going across must match. So must the sides going up and down.", g() {
      const W = R(7, 14), H = R(6, 11), a = R(2, W - 3), b = R(2, H - 3);
      return { p: ["Here is a shape.", "Work out the perimeter of the shape."], pic: polyLab(Lshape(W, H, a, b), [`${W - a} cm`, `${b} cm`, null, null, `${W} cm`, `${H} cm`], C.sand, 380), a: fill([B(2 * (W + H), 2), "cm"]), steps: [`The unknown side across is ${W} − ${W - a} = ${a} cm.`, `The unknown side down is ${H} − ${b} = ${H - b} cm.`, `Add all six sides: ${W - a} + ${b} + ${a} + ${H - b} + ${W} + ${H} = ${2 * (W + H)} cm.`], ans: `${2 * (W + H)} cm` };
    } },
    { n: "Find a side from the perimeter", d: "Work backwards", h: "Add the sides you know. Subtract from the perimeter.", g() {
      const a = R(9, 16), b = R(15, 22), c = R(6, 12), P = 2 * a + b + c;
      return { p: [`The perimeter of the shape is ${P} m.`, "Work out the unknown length."], pic: polyLab([[40, 0], [200, 0], [240, 130], [0, 130]], ["?", `${a} m`, `${b} m`, `${a} m`], C.sky, 360), a: fill([B(c, 2), "m"]), steps: [`Add the sides you know: ${a} + ${a} + ${b} = ${2 * a + b}.`, `${P} − ${2 * a + b} = ${c}.`, `The unknown length is ${c} m.`], ans: `${c} m` };
    } },
    { n: "Area and perimeter together", d: "Choose the rectangle", h: "Check both the area and the perimeter of each rectangle.", g() {
      const [w, h, wrong] = pick([[2, 6, [[3, 4], [1, 12], [4, 4]]], [3, 5, [[1, 15], [4, 4], [2, 6]]], [2, 8, [[4, 4], [1, 16], [3, 7]]], [3, 6, [[2, 9], [1, 18], [4, 5]]], [2, 10, [[4, 5], [1, 20], [3, 9]]], [3, 8, [[4, 6], [2, 12], [5, 6]]]]);
      return { p: [`${pick(NAMES)} draws a rectangle with an area of ${w * h} squares and a perimeter of ${2 * (w + h)}.`, "Which rectangle is it?"], a: mc(`${w} by ${h}`, wrong.map(([x, y]) => `${x} by ${y}`), 2), steps: [`${w} × ${h} = ${w * h}, so the area is right.`, `${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}, so the perimeter is right.`, "The other rectangles have a different area or a different perimeter."] };
    } },
    { n: "Equal perimeters", d: "A square and a regular polygon", h: "Find the perimeter of the regular polygon. Then share it between the 4 sides of the square.", g() {
      const [n, nm] = pick([[5, "regular pentagon"], [6, "regular hexagon"], [8, "regular octagon"], [3, "equilateral triangle"]]), side = n === 6 ? R(1, 5) * 2 : n === 8 ? R(1, 6) : R(1, 4) * 4, P = n * side;
      return { p: [`The square and the ${nm} have the same perimeter.`, `The ${nm} has sides of ${side} cm.`, "What is the length of one side of the square?"], pic: regPic5(n, side), a: fill([B(P / 4, 2), "cm"]), steps: [`Perimeter of the ${nm}: ${n} × ${side} = ${P} cm.`, "The square has 4 equal sides.", `${P} ÷ 4 = ${P / 4} cm.`], ans: `${P / 4} cm` };
    } },
    { n: "Compound shapes", d: "Split into rectangles", h: "Split the shape into two rectangles. Find each area and add.", g() {
      const W = R(8, 14), H = R(6, 10), a = R(2, W - 3), b = R(2, H - 3);
      return { p: ["Work out the area of the shape."], pic: polyLab(Lshape(W, H, a, b), [`${W - a} cm`, `${b} cm`, null, null, `${W} cm`, `${H} cm`], pick(PAL6), 380), a: fill([B(W * H - a * b, 3), "cm²"]), steps: [`Split it into a top rectangle ${W - a} cm by ${b} cm and a bottom rectangle ${W} cm by ${H - b} cm.`, `${W - a} × ${b} = ${(W - a) * b} and ${W} × ${H - b} = ${W * (H - b)}.`, `${(W - a) * b} + ${W * (H - b)} = ${W * H - a * b} cm².`], ans: `${W * H - a * b} cm²` };
    } },
    { n: "Area problems", d: "Tins of paint", h: "Find the area. Divide by what one tin covers. Round up to a whole tin.", g() {
      const a = R(3, 6), b = R(5, 9), t = pick([4, 5, 6]), area = a * b, tins = Math.ceil(area / t);
      return { p: [`Mr Trent wants to paint a ${a} m by ${b} m wall.`, `One tin of paint will cover ${t} m²`, "How many tins of paint will Mr Trent need to buy?"], a: fill([B(tins, 2), "tins"]), steps: [`Area of the wall: ${a} × ${b} = ${area} m².`, `${area} ÷ ${t} = ${Math.floor(area / t)}${area % t ? ` remainder ${area % t}` : ""}.`, area % t ? `He needs one more tin for the rest: ${tins} tins.` : `He needs exactly ${tins} tins.`], ans: `${tins} tins` };
    } },
    { n: "Triangles in a row", d: "Perimeter of a joined shape", h: "Find the side of one triangle. Count how many sides are on the outside.", g() {
      const s = R(4, 9), n = R(3, 6);
      let pic = "";
      for (let i = 0; i < n; i++) { const x = 10 + i * 50, up = i % 2 === 0; pic += poly(up ? [[x, 100], [x + 100, 100], [x + 50, 14]] : [[x, 14], [x + 100, 14], [x + 50, 100]], PAL6[i % 6], 3); }
      return { p: [`An equilateral triangle has a perimeter of ${3 * s} cm.`, `${pick(NAMES)} uses ${n} of the triangles to make this shape.`, "What is the perimeter of the shape?"], pic: svg(n * 50 + 70, 114, pic, "Equilateral triangles joined in a row", Math.min(520, n * 90)), a: fill([B((n + 2) * s, 2), "cm"]), steps: [`One side of a triangle is ${3 * s} ÷ 3 = ${s} cm.`, `Count the sides on the outside of the shape: ${n + 2}.`, `${n + 2} × ${s} = ${(n + 2) * s} cm.`], ans: `${(n + 2) * s} cm` };
    } },
  ],
});
function regPic5(n, s) { const pts = regular(n, 110, 100, 78, n % 2 ? -90 : -90 + 180 / n); return flexRow([svg(220, 216, `<rect x="40" y="30" width="140" height="140" fill="${C.sky}" stroke="var(--ink)" stroke-width="4"/>` + tx(110, 204, "? cm", 26), "A square", 170), svg(220, 216, poly(pts, C.sun) + tx(110, 208, `${s} cm`, 26), "A regular polygon", 170)], 20); }

addTest({
  id: "converting-units", o: 14, name: "Converting units",
  blurb: "Metric units, time, inches and timetables.",
  skills: [
    { n: "Metric conversions", d: "Know the facts", h: "100 cm = 1 m. 1,000 ml = 1 litre. 10 mm = 1 cm. 1,000 g = 1 kg.", g() {
      const rows = sample([[`1 metre =`, 100, "centimetres"], [`1 litre =`, 1000, "millilitres"], [`1 kilogram =`, 1000, "grams"], [`1 kilometre =`, 1000, "metres"]], 2), c = R(2, 9);
      return { p: ["Complete the conversions."], a: fill([rows[0][0], B(rows[0][1], 4), rows[0][2]], [rows[1][0], B(rows[1][1], 4), rows[1][2]], [`${c} cm =`, B(c * 10, 3), "mm"]), steps: [`${rows[0][0]} ${nf(rows[0][1])} ${rows[0][2]}.`, `${rows[1][0]} ${nf(rows[1][1])} ${rows[1][2]}.`, `1 cm = 10 mm, so ${c} cm = ${c * 10} mm.`], ans: `${nf(rows[0][1])}, ${nf(rows[1][1])} and ${c * 10}` };
    } },
    { n: "Years and months", d: "How old?", h: "1 year = 12 months. Change the age into months first.", g() {
      const y = R(2, 4), m = R(13, y * 12 - 4), left = y * 12 - m;
      return { p: [`Today is Ben's ${["", "first", "second", "third", "fourth"][y]} birthday.`, `Ben's sister is ${m} months younger than Ben.`, "How old is Ben's sister in months?"], a: fill([B(left, 2), "months"]), steps: [`${y} years = ${y} × 12 = ${y * 12} months.`, `${y * 12} − ${m} = ${left}.`, `Ben's sister is ${left} months old.`], ans: `${left} months` };
    } },
    { n: "Bar models with units", d: "Make 1 kg or 1 litre", h: "1 kg = 1,000 g and 1 litre = 1,000 ml.", g() {
      const kg = Math.random() < 0.5, a = R(1, 9) * 100 + pick([0, 50, 25]), u = kg ? "g" : "ml";
      return { p: ["Complete the bar model."], pic: barModel([[{ w: 1000, t: kg ? "1 kg" : "1 litre", c: C.sun }], [{ w: Math.max(a, 240), t: `${a} ${u}` }, { w: Math.max(1000 - a, 240), t: `? ${u}` }]]), a: fill([B(1000 - a, 3), u]), steps: [`${kg ? "1 kg = 1,000 g" : "1 litre = 1,000 ml"}.`, `1,000 − ${a} = ${1000 - a}.`], ans: `${1000 - a} ${u}` };
    } },
    { n: "Compare measurements", d: "Use the signs", h: "Change both measurements into the same unit first.", g() {
      const t = R(0, 2);
      let L, Rt, x, y, why;
      if (t === 0) { const v = pick([0.5, 0.2, 0.8]), big2 = pick([["litres", "millilitres", 1000], ["kg", "g", 1000], ["m", "cm", 100]]); x = v * big2[2]; y = v; L = `${v} ${big2[0]}`; Rt = `${v} ${big2[1]}`; why = `${v} ${big2[0]} = ${x} ${big2[1]}.`; }
      else if (t === 1) { const g = R(11, 89) * 10, d = pick([-5, 5, 0, -50]); x = g; y = g + d; L = `${g / 1000} kg`; Rt = `${y} g`; why = `${g / 1000} kg = ${g} g.`; }
      else { const m = R(11, 49) * 10, d = pick([-30, 30, 0]); x = m; y = m + d; L = `${m / 100} m`; Rt = `${y} cm`; why = `${m / 100} m = ${m} cm.`; }
      return { p: ["Which sign compares the measurements?"], pic: big(`${L} &nbsp;○&nbsp; ${Rt}`), a: cmp(x, y), steps: [why, `${x} is ${cmpWord(x, y)} ${y}.`] };
    } },
    { n: "Minutes and seconds", d: "Add times together", h: "60 seconds = 1 minute. Add the seconds, then swap every 60 seconds for 1 minute.", g() {
      const ns = sample(NAMES, 3), t = [60 + R(35, 55), 120 + R(2, 20), 90], tot = sum(t);
      return { p: [`${ns[0]}, ${ns[1]} and ${ns[2]} run a relay race.`, `• ${ns[0]} takes 1 minute and ${t[0] - 60} seconds.`, `• ${ns[1]} takes 2 minutes and ${t[1] - 120} seconds.`, `• ${ns[2]} takes 1½ minutes.`, "How long did the team take to complete the relay?"], a: fill([B(Math.floor(tot / 60), 1), "minutes and", B(tot % 60, 2), "seconds"]), steps: [`1½ minutes = 1 minute and 30 seconds.`, `Add the minutes: 1 + 2 + 1 = 4. Add the seconds: ${t[0] - 60} + ${t[1] - 120} + 30 = ${tot - 240}.`, `${tot - 240} seconds = ${Math.floor((tot - 240) / 60)} minute and ${(tot - 240) % 60} seconds, so the total is ${Math.floor(tot / 60)} minutes and ${tot % 60} seconds.`], ans: `${Math.floor(tot / 60)} minutes and ${tot % 60} seconds` };
    } },
    { n: "Inches and centimetres", d: "Use a conversion fact", h: "Multiply or divide the fact by the same number on both sides.", g() {
      const k = pick([10, 100]), m = pick([2, 20, 3]);
      return { p: ["1 inch ≈ 2.54 cm", "Use the fact to complete the conversions."], a: fill([`${k} inches =`, D2(2.54 * k), "cm"], [B(m, 2), `inches = ${dp(2.54 * m, 2)} cm`]), steps: [`${k} inches is ${k} times as long: 2.54 × ${k} = ${dp(2.54 * k, 2)} cm.`, `${dp(2.54 * m, 2)} ÷ 2.54 = ${m}, so it is ${m} inches.`], ans: `${dp(2.54 * k, 2)} cm and ${m} inches` };
    } },
    { n: "Part-whole models with lengths", d: "Mixed units", h: "Change every length into the same unit before you add or subtract.", g() {
      const W = R(3, 6), a = R(11, 29) * 5, q = pick([[fr(1, 4), 25, "1/4"], [fr(1, 2), 50, "1/2"]]), rest = W * 100 - a - q[1];
      return { p: [`A ${W} m length of rope is cut into three parts.`, `The parts are ${a} cm, ${q[2]} m and one more part.`, "How long is the other part, in centimetres?"], a: fill([B(rest, 3), "cm"]), steps: [`${W} m = ${W * 100} cm and ${q[2]} m = ${q[1]} cm.`, `${a} + ${q[1]} = ${a + q[1]}.`, `${W * 100} − ${a + q[1]} = ${rest} cm.`], ans: `${rest} cm` };
    } },
    { n: "Mixed conversions", d: "Kilometres, litres, millimetres", h: "× 1,000 to change km to m or litres to ml. × 10 to change cm to mm.", g() {
      const a = dp(R(11, 98) / 10, 1), l = R(2, 9), mm = R(30, 60) * 10, cm = mm / 10 + R(8, 25);
      return { p: ["Complete the conversions."], a: fill([`${a} km =`, BX(Math.round(a * 1000)), "m"], [`${l} litres + ¼ litre =`, BX(l * 1000 + 250), "ml"], [`${mm} mm +`, B(cm * 10 - mm, 3), `mm = ${cm} cm`]), steps: [`${a} × 1,000 = ${nf(Math.round(a * 1000))} m.`, `${l} litres = ${nf(l * 1000)} ml and ¼ litre = 250 ml, so the total is ${nf(l * 1000 + 250)} ml.`, `${cm} cm = ${cm * 10} mm, and ${cm * 10} − ${mm} = ${cm * 10 - mm}.`], ans: `${nf(Math.round(a * 1000))}, ${nf(l * 1000 + 250)} and ${cm * 10 - mm}` };
    } },
    { n: "Timetables", d: "How long to wait?", h: "Find the next bus after the time given. Count on to it.", g() {
      const h0 = R(13, 15), m0 = pick([5, 15, 20, 25]), stops = ["Cheston", "Falkirk", "Lithe", "Minton"], off = [0, 35, 55, 105], t = (k, s) => { const v = (h0 + k) * 60 + m0 + off[s]; return `${Math.floor(v / 60)}:${twoD(v % 60)}`; }, s = R(0, 2), k = R(1, 2), dep = (h0 + k) * 60 + m0 + off[s], wait = pick([10, 25, 35, 40]), arr = dep - wait;
      return { p: ["Here is part of a bus timetable.", `Mrs Patel gets to the bus stop in ${stops[s]} at ${Math.floor(arr / 60) - 12}:${twoD(arr % 60)} pm.`, "How long will she have to wait for the next bus?"], pic: table(["", "Bus 1", "Bus 2", "Bus 3"], stops.map((st, i) => [st, t(0, i), t(1, i), t(2, i)])), a: fill([B(wait, 2), "minutes"]), steps: [`${Math.floor(arr / 60) - 12}:${twoD(arr % 60)} pm is ${Math.floor(arr / 60)}:${twoD(arr % 60)} on the 24-hour clock.`, `The next bus leaves ${stops[s]} at ${t(k, s)}.`, `From ${Math.floor(arr / 60)}:${twoD(arr % 60)} to ${t(k, s)} is ${wait} minutes.`], ans: `${wait} minutes` };
    } },
  ],
});

addTest({
  id: "volume", o: 15, name: "Volume",
  blurb: "Capacity of jugs and the volume of shapes made from cubes.",
  skills: [
    { n: "Read a jug", d: "Capacity and what is left", h: "Capacity is how much the jug holds when full. Read the scale for the juice.", g() {
      const nm = pick(NAMES), level = R(5, 10) * 50, out = R(4, level / 10 - 6) * 10 + pick([0, 10]);
      return { p: ["Here is a jug of orange juice.", `${nm} pours ${out} ml of juice into a cup.`, "Complete the sentences."], pic: jugPic(500, level, 50, 100), a: fill(["The capacity of the jug is", B(500, 3), "ml."], ["Juice left in the jug:", B(level - out, 3), "ml"]), steps: ["The scale goes up to 500 ml, so the capacity is 500 ml.", `There is ${level} ml of juice in the jug.`, `${level} − ${out} = ${level - out} ml.`], ans: `500 ml and ${level - out} ml` };
    } },
    { n: "Volume of a cuboid", d: "Count the cubes", h: "Count the cubes in one layer. Multiply by the number of layers.", g() {
      const w = R(2, 5), d = R(2, 3), h = R(2, 4);
      return { p: ["Here is a cuboid.", "What is its volume in cubes?"], pic: cuboidPic(w, d, h, pick(PAL6)), a: fill(["The cuboid has a volume of", B(w * d * h, 2), "cubes."]), steps: [`One layer has ${w} × ${d} = ${w * d} cubes.`, `There are ${h} layers.`, `${w * d} × ${h} = ${w * d * h} cubes.`], ans: `${w * d * h} cubes` };
    } },
    { n: "Order volumes", d: "Smallest to greatest", h: "Work out the number of cubes in each shape first.", g() {
      let dims;
      do { dims = [0, 1, 2, 3].map(() => [R(1, 4), R(1, 2), R(1, 3)]); } while (new Set(dims.map(([a, b, c]) => a * b * c)).size < 4 || dims.some(([a, b, c]) => a * b * c < 2));
      const vols = dims.map(([a, b, c]) => a * b * c), ans = [0, 1, 2, 3].sort((i, j) => vols[i] - vols[j]);
      return { p: ["Put the shapes in order from smallest to greatest volume."], pic: lettered(dims.map(([a, b, c], i) => cuboidPic(a, b, c, PAL6[i], 150)), 150), a: order(["A", "B", "C", "D"], ans, ["smallest", "greatest"]), steps: [`Volumes: ${vols.map((v, i) => `${"ABCD"[i]} = ${v}`).join(", ")} cubes.`, `In order: ${ans.map((i) => "ABCD"[i]).join(", ")}.`], ans: ans.map((i) => "ABCD"[i]).join(", ") };
    } },
    { n: "Compare volumes", d: "Use the signs", h: "Volume = cubes in one layer × number of layers.", g() {
      const A = [R(2, 4), R(1, 3), R(1, 3)], Bd = Math.random() < 0.3 ? shuffle(A.slice()) : [R(2, 4), R(1, 3), R(1, 3)], va = A[0] * A[1] * A[2], vb = Bd[0] * Bd[1] * Bd[2];
      return { p: ["Which sign compares the volumes of the shapes?", "volume of A ____ volume of B"], pic: lettered([cuboidPic(A[0], A[1], A[2], C.sky, 190), cuboidPic(Bd[0], Bd[1], Bd[2], C.sun, 190)], 190), a: cmp(va, vb), steps: [`A: ${A.join(" × ")} = ${va} cubes.`, `B: ${Bd.join(" × ")} = ${vb} cubes.`, `${va} is ${cmpWord(va, vb)} ${vb}.`] };
    } },
    { n: "Cubes made of cubes", d: "Cube numbers", h: "A cube has the same length, width and height: 2 × 2 × 2, 3 × 3 × 3...", g() {
      const good = sample([8, 27, 64, 125], 2), bad = sample([9, 16, 10, 30, 36, 50, 100, 12, 81], 2), opts = [...good, ...bad].sort((x, y) => x - y);
      return { p: [`${pick(NAMES)} wants to use small cubes to make a larger cube.`, "Which numbers of cubes could be used?"], a: picks(opts.map((x) => `${x} cubes`), opts.map((x, i) => (good.includes(x) ? i : -1)).filter((i) => i >= 0), 4), steps: ["A larger cube has equal length, width and height.", "2 × 2 × 2 = 8, 3 × 3 × 3 = 27, 4 × 4 × 4 = 64, 5 × 5 × 5 = 125.", `${good.sort((x, y) => x - y).join(" and ")} are cube numbers.`], ans: good.sort((x, y) => x - y).join(" and ") + " cubes" };
    } },
    { n: "Estimate capacity", d: "How full is the jug?", h: "If the jug is half full, the capacity is double what is in it.", g() {
      const [k, w] = pick([[2, "half"], [4, "one-quarter"], [3, "one-third"]]), l = R(1, 3);
      return { p: [`A jug contains ${l} ${l === 1 ? "litre" : "litres"} of orange juice.`, `The jug is ${w} full.`, "What is the capacity of the jug?"], pic: jug(k * l * 1000, l * 1000, 0, [], 200), a: fill([B(k * l, 2), "litres"]), steps: [`${cap(w)} of the jug is ${l} ${l === 1 ? "litre" : "litres"}.`, `The whole jug is ${k} times as much.`, `${k} × ${l} = ${k * l} litres.`], ans: `${k * l} litres` };
    } },
    { n: "How many more cubes?", d: "Compare two cuboids", h: "Find the volume of each cuboid. Then subtract.", g() {
      let A, Bd;
      do { A = [R(2, 3), R(1, 2), R(1, 3)]; Bd = [R(2, 4), R(2, 3), R(2, 3)]; } while (Bd[0] * Bd[1] * Bd[2] <= A[0] * A[1] * A[2]);
      const va = A[0] * A[1] * A[2], vb = Bd[0] * Bd[1] * Bd[2];
      return { p: ["How many more cubes have been used to make cuboid B than cuboid A?"], pic: lettered([cuboidPic(A[0], A[1], A[2], C.sky, 190), cuboidPic(Bd[0], Bd[1], Bd[2], C.sun, 190)], 190), a: fill([B(vb - va, 2), "cubes"]), steps: [`A: ${A.join(" × ")} = ${va} cubes.`, `B: ${Bd.join(" × ")} = ${vb} cubes.`, `${vb} − ${va} = ${vb - va} more cubes.`], ans: `${vb - va} cubes` };
    } },
    { n: "Filling cups", d: "Divide a volume", h: "Divide the amount in the jug by the capacity of one cup.", g() {
      const [tot, a, b] = pick([[300, 60, 50], [400, 80, 40], [600, 100, 75], [240, 60, 40], [600, 150, 100]]);
      return { p: [`A jug contains ${tot} ml of water.`, `A cup has a capacity of ${a} ml. A different cup has a capacity of ${b} ml.`, "Complete the sentences."], a: fill([`Number of ${a} ml cups that can be filled:`, B(tot / a, 2)], [`How many more ${b} ml cups can be filled:`, B(tot / b - tot / a, 2)]), steps: [`${tot} ÷ ${a} = ${tot / a} cups.`, `${tot} ÷ ${b} = ${tot / b} cups.`, `${tot / b} − ${tot / a} = ${tot / b - tot / a} more.`], ans: `${tot / a} and ${tot / b - tot / a}` };
    } },
  ],
});


/* Year 5: Statistics; Shape; Position and direction */
const HOURS = ["8 am", "9 am", "10 am", "11 am", "12 pm", "1 pm", "2 pm", "3 pm"];
function tempData() { // a day's temperatures that rise and then fall
  const s = R(3, 8), up = [s];
  for (let i = 1; i < 8; i++) up.push(Math.max(1, up[i - 1] + (i < 5 ? R(1, 3) : -R(1, 3))));
  return up;
}
const tempGraph = (ys) => lineGraph(HOURS, ys, { ymin: 0, ymax: Math.ceil((Math.max(...ys) + 1) / 2) * 2, ystep: 2, minor: 1, xt: "Time", yt: "Temperature (°C)" });
function raysPic(parts, labels) { // angles that meet at a point, drawn anticlockwise from a line pointing right
  const tot = sum(parts), flat = tot <= 180, cx = 190, cy = flat ? 196 : 190, L = 150, P = (a, r) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)];
  let s = "", at = 0;
  parts.forEach((d, i) => {
    const [x1, y1] = P(at, 34), [x2, y2] = P(at + d, 34), [mx, my] = P(at + d / 2, d < 40 ? 96 : 74);
    if (labels[i]) s += d === 90 ? `<polygon points="${cx},${cy} ${P(at, 26).join(",")} ${P(at + 45, 36.8).join(",")} ${P(at + 90, 26).join(",")}" fill="${PAL6[i % 6]}" fill-opacity=".55" stroke="${INK}" stroke-width="2"/>` : `<path d="M${cx} ${cy} L${x1} ${y1} A34 34 0 ${d > 180 ? 1 : 0} 0 ${x2} ${y2} Z" fill="${PAL6[i % 6]}" fill-opacity=".55" stroke="${INK}" stroke-width="2"/>`;
    if (labels[i] && d !== 90) s += tx(mx, my + 9, labels[i], 25);
    at += d;
  });
  at = 0;
  [0, ...parts].forEach((d) => { at += d; if (at < 360) { const [x, y] = P(at, L); s += ln(cx, cy, x, y, "var(--ink)", 5, 'stroke-linecap="round"'); } });
  return svg(380, flat ? 230 : 380, s + `<circle cx="${cx}" cy="${cy}" r="5" fill="${INK}"/>`, "Angles meeting at a point", flat ? 400 : 330);
}
const REGS = [["equilateral triangle", regular(3, 100, 112, 84)], ["square", [[26, 26], [174, 26], [174, 174], [26, 174]]], ["regular pentagon", regular(5, 100, 106, 86)], ["regular hexagon", regular(6, 100, 100, 88)], ["regular octagon", regular(8, 100, 100, 88, -67.5)]];
const IRREGS = [["rectangle", [[14, 56], [186, 56], [186, 144], [14, 144]]], ["right-angled triangle", [[20, 170], [180, 170], [20, 50]]], ["irregular pentagon", [[30, 170], [170, 170], [186, 90], [110, 24], [50, 80]]], ["irregular hexagon", [[20, 30], [110, 30], [110, 100], [180, 100], [180, 170], [20, 170]]], ["parallelogram", [[60, 50], [190, 50], [140, 150], [10, 150]]], ["kite", [[100, 12], [164, 76], [100, 188], [36, 76]]]];
const polyPic = (pts, col, w = 150) => svg(200, 200, poly(pts, col), "A polygon", w);
const SOLIDS = { cube: [6, 12, 8], cuboid: [6, 12, 8], "triangular prism": [5, 9, 6], pyramid: [5, 8, 5] };

addTest({
  id: "statistics", o: 9, name: "Statistics",
  blurb: "Line graphs, two-way tables and timetables.",
  skills: [
    { n: "Read a line graph", d: "Find a value", h: "Find the time on the bottom axis. Go up to the line, then across to read the temperature.", g() {
      const ys = tempData(), i = R(0, 7);
      return { p: ["The line graph shows the temperature in a garden during one day.", `What was the temperature at ${HOURS[i]}?`], pic: tempGraph(ys), a: fill([B(ys[i], 2), "°C"]), steps: [`Find ${HOURS[i]} on the time axis.`, "Go up to the line, then across to the temperature axis.", `The temperature was ${ys[i]} °C.`], ans: `${ys[i]} °C` };
    } },
    { n: "Compare readings", d: "Find the difference", h: "Read both values from the graph. Then subtract.", g() {
      let ys, i, j;
      do { ys = tempData(); [i, j] = sample(range(0, 7), 2).sort((a, b) => a - b); } while (ys[i] === ys[j]);
      const up = ys[j] > ys[i];
      return { p: ["The line graph shows the temperature in a garden during one day.", `How much ${up ? "warmer" : "cooler"} was it at ${HOURS[j]} than at ${HOURS[i]}?`], pic: tempGraph(ys), a: fill([B(Math.abs(ys[j] - ys[i]), 2), "°C"]), steps: [`At ${HOURS[i]} it was ${ys[i]} °C.`, `At ${HOURS[j]} it was ${ys[j]} °C.`, `${Math.max(ys[i], ys[j])} − ${Math.min(ys[i], ys[j])} = ${Math.abs(ys[j] - ys[i])} °C.`], ans: `${Math.abs(ys[j] - ys[i])} °C` };
    } },
    { n: "Highest and lowest points", d: "When was it warmest?", h: "The highest point on the line shows the greatest value.", g() {
      let ys;
      do { ys = tempData(); } while (ys.filter((v) => v === Math.max(...ys)).length > 1);
      const top = ys.indexOf(Math.max(...ys)), opts = sample(range(0, 7).filter((i) => i !== top), 3).concat(top).sort((a, b) => a - b);
      return { p: ["The line graph shows the temperature in a garden during one day.", "At what time was the temperature highest?"], pic: tempGraph(ys), a: choice(opts.map((i) => HOURS[i]), opts.indexOf(top), 4), steps: ["Look for the highest point on the line.", `It is above ${HOURS[top]}.`, `The temperature was highest at ${HOURS[top]} (${ys[top]} °C).`], ans: HOURS[top] };
    } },
    { n: "Count the readings", d: "Above or below a value", h: "Draw a line across at the value. Count the points above it.", g() {
      let ys, v, n;
      do { ys = tempData(); v = R(Math.min(...ys) + 1, Math.max(...ys) - 1); n = ys.filter((y) => y > v).length; } while (n < 1 || n > 7);
      return { p: ["The line graph shows the temperature in a garden. It was measured every hour.", `How many of the readings were above ${v} °C?`], pic: tempGraph(ys), a: fill([B(n, 1), "readings"]), steps: [`Imagine a line going across at ${v} °C.`, `The points above it are at ${HOURS.filter((_, i) => ys[i] > v).join(", ")}.`, `That is ${n} ${n === 1 ? "reading" : "readings"}.`], ans: String(n) };
    } },
    { n: "Two-way tables", d: "Find the missing numbers", h: "Each row and each column must add up to its total.", g() {
      const a = [R(8, 19), R(5, 15), R(3, 12)], b = [R(8, 19), R(5, 15), R(3, 12)], ta = sum(a), tb = sum(b), i = R(0, 2), j = R(0, 2), heads = ["Walk", "Car", "Bus"];
      return { p: ["The two-way table shows how children travel to school.", "Work out the missing numbers."], pic: table(["", ...heads, "Total"], [["Year 5", ...a.map((v, k) => (k === i ? "A" : v)), ta], ["Year 6", ...b.map((v, k) => (k === j ? "B" : v)), tb], ["Total", ...a.map((v, k) => v + b[k]), ta + tb]]), a: fill(["A =", B(a[i], 2)], ["B =", B(b[j], 2)]), steps: [`The Year 5 row adds up to ${ta}. ${ta} − ${a.filter((_, k) => k !== i).join(" − ")} = ${a[i]}.`, `The Year 6 row adds up to ${tb}. ${tb} − ${b.filter((_, k) => k !== j).join(" − ")} = ${b[j]}.`], ans: `A = ${a[i]} and B = ${b[j]}` };
    } },
    { n: "Use a two-way table", d: "Compare and total", h: "Find the right row and the right column. Read where they meet.", g() {
      const sports = sample(["Football", "Tennis", "Swimming", "Netball", "Hockey"], 3), g1 = sports.map(() => R(6, 24)), g2 = sports.map(() => R(6, 24)), k = R(0, 2);
      return { p: ["The two-way table shows the favourite sports of some children.", "Complete the sentences."], pic: table(["", "Girls", "Boys", "Total"], [...sports.map((s, i) => [s, g1[i], g2[i], g1[i] + g2[i]]), ["Total", sum(g1), sum(g2), sum(g1) + sum(g2)]]), a: fill([`Children who chose ${sports[k].toLowerCase()}:`, B(g1[k] + g2[k], 2)], ["Children asked altogether:", B(sum(g1) + sum(g2), 3)]), steps: [`Look along the ${sports[k]} row to the Total column: ${g1[k]} + ${g2[k]} = ${g1[k] + g2[k]}.`, `The bottom right number is the total of everyone: ${sum(g1) + sum(g2)}.`], ans: `${g1[k] + g2[k]} and ${sum(g1) + sum(g2)}` };
    } },
    { n: "Read a timetable", d: "How long is the journey?", h: "Read down one column. Count on from the start time to the end time.", g() {
      const stops = sample(["Ashby", "Brook Lane", "Castle Road", "Dale End", "Elm Park", "Ferry Hill"], 4), h0 = R(8, 10), m0 = pick([5, 12, 20, 35]), off = [0, R(8, 14), R(20, 30), R(38, 52)], T = (k, s) => { const v = h0 * 60 + m0 + k * 45 + off[s]; return `${twoD(Math.floor(v / 60))}:${twoD(v % 60)}`; }, [s1, s2] = sample([0, 1, 2, 3], 2).sort((a, b) => a - b), k = R(0, 2);
      return { p: ["Here is part of a bus timetable.", `How long does bus ${k + 1} take to travel from ${stops[s1]} to ${stops[s2]}?`], pic: table(["", "Bus 1", "Bus 2", "Bus 3"], stops.map((st, i) => [st, T(0, i), T(1, i), T(2, i)])), a: fill([B(off[s2] - off[s1], 2), "minutes"]), steps: [`Bus ${k + 1} leaves ${stops[s1]} at ${T(k, s1)}.`, `It arrives at ${stops[s2]} at ${T(k, s2)}.`, `From ${T(k, s1)} to ${T(k, s2)} is ${off[s2] - off[s1]} minutes.`], ans: `${off[s2] - off[s1]} minutes` };
    } },
    { n: "Choose the right bus", d: "Arrive on time", h: "Look along the row for the place. Find the last time that is not too late.", g() {
      const stops = sample(["Ashby", "Brook Lane", "Castle Road", "Dale End", "Elm Park", "Ferry Hill"], 3), h0 = R(8, 9), m0 = pick([10, 25, 40]), off = [0, R(12, 18), R(28, 40)], V = (k, s) => h0 * 60 + m0 + k * 40 + off[s], T = (v) => `${twoD(Math.floor(v / 60))}:${twoD(v % 60)}`, k = R(0, 2), by = V(k, 2) + R(2, 15), nm = pick(NAMES);
      return { p: ["Here is part of a bus timetable.", `${nm} needs to be in ${stops[2]} by ${T(by)}`, `What is the latest time ${nm} can leave ${stops[0]}?`], pic: table(["", "Bus 1", "Bus 2", "Bus 3"], stops.map((st, i) => [st, T(V(0, i)), T(V(1, i)), T(V(2, i))])), a: choice([0, 1, 2].map((i) => T(V(i, 0))), k, 3), steps: [`Look along the ${stops[2]} row for the last time that is ${T(by)} or earlier.`, `Bus ${k + 1} arrives at ${T(V(k, 2))}.`, `Bus ${k + 1} leaves ${stops[0]} at ${T(V(k, 0))}.`], ans: T(V(k, 0)) };
    } },
  ],
});

addTest({
  id: "shape", o: 10, name: "Shape",
  blurb: "Measuring and calculating angles, regular and irregular polygons and 3-D shapes.",
  skills: [
    { n: "Types of angle", d: "Acute, right, obtuse or reflex", h: "Acute is less than 90°. Obtuse is between 90° and 180°. Reflex is more than 180°.", g() {
      const deg = pick([R(4, 16) * 5, 90, R(20, 34) * 5, R(40, 66) * 5]), opts = ["acute", "right angle", "obtuse", "reflex"];
      return { p: ["What type of angle is this?"], pic: anglePic(deg, pick([0, 20, 90, 200]), pick(PAL6), "", 230), a: choice(opts, opts.indexOf(angleType(deg)), 2), steps: ["Compare the angle with a right angle (90°) and a straight line (180°).", deg < 90 ? "It is smaller than a right angle." : deg === 90 ? "It is exactly a quarter turn." : deg < 180 ? "It is bigger than a right angle but smaller than a straight line." : "It is bigger than a straight line.", `It is ${deg === 90 ? "a right angle" : `${an(angleType(deg))} angle`}.`], ans: angleType(deg) };
    } },
    { n: "Use a protractor", d: "Measure an angle", h: "Start at 0 on the line along the bottom. Read the scale where the other line crosses.", g() {
      const deg = pick(range(4, 32).filter((x) => x !== 18)) * 5;
      return { p: ["Use the protractor to measure the angle."], pic: protractor(deg, false), a: fill([B(deg, 3), "°"]), steps: ["One arm of the angle is on the 0 line.", "Follow the scale round from 0 to the other arm.", `The angle is ${deg}°.`], ans: `${deg}°` };
    } },
    { n: "Estimate angles", d: "Choose the best estimate", h: "Compare with a right angle (90°) and a straight line (180°).", g() {
      const deg = pick([30, 45, 60, 120, 135, 150]), opts = deg < 90 ? [deg, deg + 90, 180, 90] : [deg, deg - 90, 90, 180];
      const sh = shuffle(opts);
      return { p: ["Which is the best estimate for the size of this angle?"], pic: anglePic(deg, pick([0, 15, 180]), pick(PAL6), "", 230), a: choice(sh.map((x) => `${x}°`), sh.indexOf(deg), 4), steps: [deg < 90 ? "The angle is smaller than a right angle, so it is less than 90°." : "The angle is bigger than a right angle but less than a straight line, so it is between 90° and 180°.", `The only estimate that fits is ${deg}°.`], ans: `${deg}°` };
    } },
    { n: "Angles on a straight line", d: "They add up to 180°", h: "Angles on a straight line add up to 180°. Subtract the angle you know.", g() {
      const a = R(7, 29) * 5;
      return { p: ["Work out the size of the unknown angle."], pic: raysPic([a, 180 - a], [`${a}°`, "?"]), a: fill([B(180 - a, 3), "°"]), steps: ["Angles on a straight line add up to 180°.", `180 − ${a} = ${180 - a}.`, `The unknown angle is ${180 - a}°.`], ans: `${180 - a}°` };
    } },
    { n: "Angles around a point", d: "They add up to 360°", h: "Angles around a point add up to 360°. Add the angles you know, then subtract from 360.", g() {
      const a = R(12, 28) * 5, b = R(14, 26) * 5, c = 360 - a - b;
      return { p: ["Work out the size of the unknown angle."], pic: raysPic([a, b, c], [`${a}°`, `${b}°`, "?"]), a: fill([B(c, 3), "°"]), steps: ["Angles around a point add up to 360°.", `${a} + ${b} = ${a + b}.`, `360 − ${a + b} = ${c}°.`], ans: `${c}°` };
    } },
    { n: "Angles in a right angle", d: "They add up to 90°", h: "A right angle is 90°. Subtract the angle you know.", g() {
      const a = pick(range(4, 14)) * 5 + pick([0, 0, 2, 3]);
      return { p: ["The two angles make a right angle.", "Work out the size of the unknown angle."], pic: raysPic([a, 90 - a], [`${a}°`, "?"]), a: fill([B(90 - a, 2), "°"]), steps: ["A right angle is 90°.", `90 − ${a} = ${90 - a}.`, `The unknown angle is ${90 - a}°.`], ans: `${90 - a}°` };
    } },
    { n: "Regular and irregular polygons", d: "Equal sides and equal angles", h: "A regular polygon has all sides equal and all angles equal.", g() {
      const nr = R(1, 2), items = shuffle([...sample(REGS, nr).map((x) => [x, true]), ...sample(IRREGS, 4 - nr).map((x) => [x, false])]);
      return { p: ["Which of these polygons are regular?"], pic: lettered(items.map(([x], i) => polyPic(x[1], PAL6[i])), 150), a: picks(["A", "B", "C", "D"], items.map(([, r], i) => (r ? i : -1)).filter((i) => i >= 0), 4), steps: ["A regular polygon has all its sides the same length and all its angles the same size.", ...items.map(([x, r], i) => `${"ABCD"[i]} is ${an(x[0])}: ${r ? "regular" : "irregular"}.`)].slice(0, 5), ans: items.map(([, r], i) => (r ? "ABCD"[i] : "")).filter(Boolean).join(" and ") };
    } },
    { n: "Turns in degrees", d: "Quarter, half and full turns", h: "A full turn is 360°. A quarter turn is 90°.", g() {
      const rows = sample([["A quarter turn", 90], ["A half turn", 180], ["A three-quarter turn", 270], ["A full turn", 360], ["Two right angles", 180], ["Three right angles", 270]], 3);
      return { p: ["Complete the sentences."], a: fill(...rows.map(([t, v]) => [`${t} =`, B(v, 3), "°"])), steps: ["A full turn is 360° and a quarter turn (one right angle) is 90°.", ...rows.map(([t, v]) => `${t} is ${v}°.`)].slice(0, 4), ans: rows.map(([, v]) => `${v}°`).join(", ") };
    } },
    { n: "3-D shapes", d: "Faces, edges and vertices", h: "Faces are the flat surfaces. Edges are where two faces meet. Vertices are the corners.", g() {
      const kind = pick(Object.keys(SOLIDS)), [f, e, v] = SOLIDS[kind], nm = kind === "pyramid" ? "square-based pyramid" : kind;
      return { p: [`Here is a ${nm}.`, "Complete the table of its properties."], pic: solidPic(kind, R(0, 5)), a: fill(["Faces:", B(f, 2)], ["Edges:", B(e, 2)], ["Vertices:", B(v, 2)]), steps: [`Count the flat faces, including the ones you cannot see: ${f}.`, `Count the edges where two faces meet: ${e}.`, `Count the corners: ${v} vertices.`], ans: `${f} faces, ${e} edges and ${v} vertices` };
    } },
  ],
});

addTest({
  id: "position-direction", o: 11, name: "Position and direction",
  blurb: "Coordinates, translations and reflections.",
  skills: [
    { n: "Read coordinates", d: "Along, then up", h: "Read along the x-axis first. Then read up the y-axis.", g() {
      let pts;
      do { pts = [0, 1, 2].map(() => [R(0, 10), R(0, 10)]); } while (new Set(pts.map(co)).size < 3 || pts.some(([x, y]) => x === y) || pts.some((p, i) => pts.some((q, j) => i < j && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 3)));
      return { p: ["Three points are plotted on the coordinate grid.", "Write the coordinates of each point."], pic: coordGrid({ pts: pts.map((p, i) => [p[0], p[1], "ABC"[i], PAL6[i]]) }), a: fill(...pts.map((p, i) => coRow("ABC"[i], p))), steps: pts.map((p, i) => `${"ABC"[i]} is ${p[0]} along and ${p[1]} up: ${co(p)}.`), ans: pts.map((p, i) => `${"ABC"[i]} ${co(p)}`).join(", ") };
    } },
    { n: "Complete a rectangle", d: "Find the missing vertex", h: "Opposite sides of a rectangle are equal. Line the missing corner up with the others.", g() {
      const x1 = R(0, 5), y1 = R(0, 5), x2 = R(x1 + 2, 10), y2 = R(y1 + 2, 10), all = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], k = R(0, 3), shown = all.filter((_, i) => i !== k);
      return { p: ["Three vertices of a rectangle are plotted on the grid.", "What are the coordinates of the fourth vertex?"], pic: coordGrid({ pts: shown.map((p) => [p[0], p[1], "", C.coral]) }), a: fill(coRow("", all[k])), steps: [`The rectangle has vertical sides at x = ${x1} and x = ${x2}.`, `It has horizontal sides at y = ${y1} and y = ${y2}.`, `The missing corner is at ${co(all[k])}.`], ans: co(all[k]) };
    } },
    { n: "Translate a point", d: "Two moves", h: "Left and right change the first number. Up and down change the second number.", g() {
      const p = [R(2, 8), R(2, 8)], dx = pick([-1, 1]) * R(1, 2), dy = pick([-1, 1]) * R(1, 2), q = [p[0] + dx, p[1] + dy], hx = dx > 0 ? "right" : "left", vy = dy > 0 ? "up" : "down";
      return { p: [`The point ${co(p)} is translated ${sq(Math.abs(dx))} ${hx} and ${sq(Math.abs(dy))} ${vy}.`, "What are the coordinates of the new point?"], pic: coordGrid({ pts: [[p[0], p[1], "A", C.coral]] }), a: fill(coRow("", q)), steps: [`${cap(hx)} ${Math.abs(dx)}: ${p[0]} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${q[0]}.`, `${cap(vy)} ${Math.abs(dy)}: ${p[1]} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${q[1]}.`, `The new point is ${co(q)}.`], ans: co(q) };
    } },
    { n: "Describe a translation", d: "How far and which way?", h: "Pick one corner. Count how far it moves across, then how far it moves up or down.", g() {
      const t = transQ(), hx = t.dx > 0 ? "right" : "left", vy = t.dy > 0 ? "up" : "down";
      return { p: ["Complete the sentence to describe the translation from shape A to shape B."], pic: coordGrid({ polys: [{ pts: t.A, col: C.sky, label: "A" }, { pts: t.B, col: C.sun, label: "B" }] }), a: fill(["Shape A has been translated", B(Math.abs(t.dx), 1), `${hx}`], ["and", B(Math.abs(t.dy), 1), `${vy}.`]), steps: [`Pick a corner of shape A, such as ${co(t.A[0])}. It moves to ${co(t.B[0])}.`, `Across: from ${t.A[0][0]} to ${t.B[0][0]} is ${Math.abs(t.dx)} ${hx}.`, `Up or down: from ${t.A[0][1]} to ${t.B[0][1]} is ${Math.abs(t.dy)} ${vy}.`], ans: `${Math.abs(t.dx)} ${hx} and ${Math.abs(t.dy)} ${vy}` };
    } },
    { n: "Translate a shape", d: "Where does the vertex go?", h: "Every vertex moves the same distance in the same direction.", g() {
      const t = transQ(), k = R(0, t.A.length - 1), hx = t.dx > 0 ? "right" : "left", vy = t.dy > 0 ? "up" : "down";
      return { p: [`Shape A is translated ${sq(Math.abs(t.dx))} ${hx} and ${sq(Math.abs(t.dy))} ${vy}.`, `Where does the vertex at ${co(t.A[k])} move to?`], pic: coordGrid({ polys: [{ pts: t.A, col: C.sky, label: "A" }], pts: [[t.A[k][0], t.A[k][1], "", C.coral]] }), a: fill(coRow("", t.B[k])), steps: [`${Math.abs(t.dx)} ${hx}: ${t.A[k][0]} ${t.dx > 0 ? "+" : "−"} ${Math.abs(t.dx)} = ${t.B[k][0]}.`, `${Math.abs(t.dy)} ${vy}: ${t.A[k][1]} ${t.dy > 0 ? "+" : "−"} ${Math.abs(t.dy)} = ${t.B[k][1]}.`, `The vertex moves to ${co(t.B[k])}.`], ans: co(t.B[k]) };
    } },
    { n: "Reflect a point", d: "In a vertical mirror line", h: "The reflection is the same distance from the mirror line, on the other side.", g() {
      const m = R(4, 6), x = pick(range(0, 10).filter((v) => v !== m && 2 * m - v >= 0 && 2 * m - v <= 10)), y = R(1, 9), q = [2 * m - x, y];
      return { p: ["Point A is reflected in the dashed mirror line.", "What are the coordinates of the reflected point?"], pic: coordGrid({ pts: [[x, y, "A", C.coral]], lines: [[m, 0, m, 10]] }), a: fill(coRow("", q)), steps: [`A is ${sq(Math.abs(m - x))} from the mirror line.`, `The reflection is ${sq(Math.abs(m - x))} from the line on the other side: x = ${q[0]}.`, `The point stays at the same height, so it is ${co(q)}.`], ans: co(q) };
    } },
    { n: "Reflect a shape", d: "In a horizontal mirror line", h: "Each vertex moves straight across the mirror line. It stays the same distance from the line.", g() {
      const m = 5, [, base] = pick(GSHAPES.slice(0, 4)), A = move(base, R(0, 10 - ptsW(base)), R(6, 10 - ptsH(base) > 6 ? 10 - ptsH(base) : 6)), top = Math.random() < 0.5, S = top ? A : A.map(([x, y]) => [x, 10 - y]), k = R(0, S.length - 1), q = [S[k][0], 10 - S[k][1]];
      return { p: ["The shape is reflected in the dashed mirror line.", `Where does the vertex at ${co(S[k])} move to?`], pic: coordGrid({ polys: [{ pts: S, col: C.sky }], pts: [[S[k][0], S[k][1], "", C.coral]], lines: [[0, m, 10, m]] }), a: fill(coRow("", q)), steps: [`The vertex is ${sq(Math.abs(S[k][1] - m))} ${top ? "above" : "below"} the mirror line.`, `Its reflection is ${sq(Math.abs(S[k][1] - m))} ${top ? "below" : "above"} the line: y = ${q[1]}.`, `It stays in line, so it moves to ${co(q)}.`], ans: co(q) };
    } },
  ],
});

})();
MATHS.years.push({ year: 5, tests: TESTS.slice(from).sort((a, b) => a.o - b.o) }); }
{ const from = TESTS.length;
(function () {

/* Year 6: Place value; Addition, subtraction, multiplication and division; Ratio; Algebra */
const M = (n) => String(n).replace("-", "−");
const lcm = (a, b) => (a * b) / gcd(a, b);
const bigF = (parts) => big(parts.join(" &nbsp;"));
const FN3 = (n, d) => ({ f: [B(n, 3), d] });
const mixT = (w, n, d) => (n ? (w ? `${w} and ${n}/${d}` : `${n}/${d}`) : `${w}`);
const mixRow = (w, n, d) => (n ? (w ? [B(w, 2), FN(n, d)] : [FN(n, d)]) : [B(w, 2)]);
function raysPic(parts, labels) { // angles that meet at a point, drawn anticlockwise from a line pointing right
  const tot = sum(parts), flat = tot <= 180, cx = 190, cy = flat ? 196 : 190, L = 150, P = (a, r) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)];
  let s = "", at = 0;
  parts.forEach((d, i) => {
    const [x1, y1] = P(at, 34), [x2, y2] = P(at + d, 34), [mx, my] = P(at + d / 2, d < 40 ? 96 : 74);
    if (labels[i]) s += `<path d="M${cx} ${cy} L${x1} ${y1} A34 34 0 ${d > 180 ? 1 : 0} 0 ${x2} ${y2} Z" fill="${PAL6[i % 6]}" fill-opacity=".55" stroke="${INK}" stroke-width="2"/>` + tx(mx, my + 9, labels[i], 25);
    at += d;
  });
  at = 0;
  [0, ...parts].forEach((d) => { at += d; if (at < 360) { const [x, y] = P(at, L); s += ln(cx, cy, x, y, "var(--ink)", 5, 'stroke-linecap="round"'); } });
  return svg(380, flat ? 230 : 380, s + `<circle cx="${cx}" cy="${cy}" r="5" fill="${INK}"/>`, "Angles meeting at a point", flat ? 400 : 330);
}
function counters(a, b, ca = C.coral, cb = C.sky) { // a row of counters in two colours
  const n = a + b, per = Math.min(n, 10), rows = Math.ceil(n / per);
  let s = "";
  for (let i = 0; i < n; i++) s += `<circle cx="${30 + (i % per) * 52}" cy="${30 + Math.floor(i / per) * 52}" r="21" fill="${i < a ? ca : cb}" stroke="${INK}" stroke-width="3"/>`;
  return svg(per * 52 + 8, rows * 52 + 8, s, "Counters in two colours", Math.min(560, per * 56));
}
const bigN = () => R(1, 9) * 1000000 + R(0, 9) * 100000 + R(1, 9) * 10000 + R(0, 9) * 1000 + R(1, 9) * 100 + R(0, 9) * 10 + R(1, 9);

addTest({
  id: "place-value", o: 1, name: "Place value",
  blurb: "Numbers to ten million, rounding, comparing and negative numbers.",
  skills: [
    { n: "Place value charts", d: "Numbers to 10,000,000", h: "Count the counters in each column. An empty column needs a zero.", g() {
      const c = [R(1, 4), R(0, 4), R(1, 5), R(0, 4), R(0, 5), R(1, 4), R(0, 5)], n = c.reduce((s, v) => s * 10 + v, 0);
      return { p: ["What number is shown on the place value chart?"], pic: pvGrid(["M", "HTh", "TTh", "Th", "H", "T", "O"], c), a: fill([BX(n)]), steps: [`Millions: ${c[0]}. Hundred-thousands: ${c[1]}. Ten-thousands: ${c[2]}. Thousands: ${c[3]}.`, `Hundreds: ${c[4]}. Tens: ${c[5]}. Ones: ${c[6]}.`, `The number is ${nf(n)}.`], ans: nf(n) };
    } },
    { n: "Value of a digit", d: "Millions to ones", h: "Find the column the digit is in. That tells you its value.", g() {
      const ds = sample(range(1, 9), 7), n = ds.reduce((s, v) => s * 10 + v, 0), k = R(0, 4), v = ds[k] * 10 ** (6 - k), opts = shuffle([v, v * 10, v / 10, ds[k] * 10 ** (k < 3 ? 2 : 6)]);
      return { p: [`What is the value of the digit ${ds[k]} in the number ${nf(n)}?`], a: choice(opts.map(nf), opts.indexOf(v), 2), steps: [`The digit ${ds[k]} is in the ${["millions", "hundred-thousands", "ten-thousands", "thousands", "hundreds"][k]} column.`, `Its value is ${nf(v)}.`], ans: nf(v) };
    } },
    { n: "Numbers in words", d: "Write in digits", h: "Write the millions, then the thousands, then the rest. Use zeros as place holders.", g() {
      const n = R(1, 9) * 1000000 + pick([R(1, 9) * 100000 + R(1, 99) * 1000, R(1, 99) * 1000, R(101, 999) * 1000]) + pick([0, R(1, 99), R(1, 9) * 100 + R(0, 99)]);
      return { p: ["Write this number in digits.", cap(numWords(n))], a: fill([BX(n)]), steps: [`Millions: ${Math.floor(n / 1000000)}.`, `Thousands: ${Math.floor((n % 1000000) / 1000)}, written with three digits.`, `The number is ${nf(n)}.`], ans: nf(n) };
    } },
    { n: "Number lines", d: "Read the arrow", h: "Work out what each jump is worth. Count on from the start.", g() {
      const [lo, hi] = pick([[0, 1000000], [0, 10000000], [2000000, 3000000], [500000, 600000], [0, 100000]]), step = (hi - lo) / 10, k = R(1, 9), v = lo + k * step;
      return { p: ["What number is the arrow pointing to?"], pic: nline({ min: lo, max: hi, n: 10, labels: [[lo, nf(lo)], [hi, nf(hi)]], arrows: [[v, "?"]] }), a: fill([BX(v)]), steps: [`The line goes from ${nf(lo)} to ${nf(hi)} in 10 equal jumps.`, `Each jump is worth ${nf(step)}.`, `${k} ${k === 1 ? "jump" : "jumps"} from ${nf(lo)} is ${nf(v)}.`], ans: nf(v) };
    } },
    { n: "Compare numbers", d: "Use the signs", h: "Check how many digits each number has. Then compare from the left.", g() {
      const x = bigN(), y = pick([x + pick([-1, 1]) * 10 ** R(1, 5), Math.floor(x / 10), bigN(), x]);
      return { p: ["Which sign makes the statement correct?"], pic: big(`${nf(x)} &nbsp;○<br>${nf(y)}`), a: cmp(x, y), steps: [String(x).length !== String(y).length ? "The numbers have a different number of digits." : "Both numbers have the same number of digits, so compare from the left.", `${nf(x)} is ${cmpWord(x, y)} ${nf(y)}.`] };
    } },
    { n: "Order numbers", d: "Ascending order", h: "Ascending means smallest first. Compare the millions, then the hundred-thousands.", g() {
      const b = R(1, 8) * 1000000 + R(1, 8) * 100000, nums = shuffle([b + R(1, 9) * 1000, b + R(1, 9) * 10000 + R(1, 9) * 100, b - R(1, 9) * 10000, Math.floor(b / 10) + R(1, 999)]), ans = [0, 1, 2, 3].sort((i, j) => nums[i] - nums[j]);
      return { p: ["Put the numbers in ascending order."], a: order(nums.map(nf), ans, ["smallest", "greatest"]), steps: ["A number with fewer digits is smaller.", "For numbers with the same number of digits, compare from the left.", `In order: ${ans.map((i) => nf(nums[i])).join(", ")}.`], ans: ans.map((i) => nf(nums[i])).join(", ") };
    } },
    { n: "Rounding", d: "Any number", h: "Find the digit you are rounding to. Look at the digit to its right.", g() {
      const n = R(1, 8) * 1000000 + R(1, 8) * 100000 + R(1, 8) * 10000 + R(1, 9) * 1000 + R(0, 999), r = (k) => Math.round(n / k) * k;
      return { p: [`Round ${nf(n)}`], a: fill(["To the nearest 10,000:", BX(r(10000))], ["To the nearest 100,000:", BX(r(100000))], ["To the nearest million:", BX(r(1000000))]), steps: [`Nearest 10,000: the thousands digit is ${Math.floor(n / 1000) % 10}, so it rounds to ${nf(r(10000))}.`, `Nearest 100,000: the ten-thousands digit is ${Math.floor(n / 10000) % 10}, so it rounds to ${nf(r(100000))}.`, `Nearest million: the hundred-thousands digit is ${Math.floor(n / 100000) % 10}, so it rounds to ${nf(r(1000000))}.`], ans: `${nf(r(10000))}, ${nf(r(100000))} and ${nf(r(1000000))}` };
    } },
    { n: "Powers of 10", d: "More, less and times as big", h: "Adding 100,000 changes the hundred-thousands digit. Multiplying by 10 moves every digit one place left.", g() {
      const n = R(1, 8) * 100000 + R(1, 9) * 10000 + R(1, 9) * 1000 + R(0, 9) * 100, m = R(12, 98) * 100;
      return { p: ["Complete the sentences."], a: fill([`100,000 more than ${nf(n)} is`, BX(n + 100000)], [`10,000 less than ${nf(n)} is`, BX(n - 10000)], [`${nf(m)} × 100 =`, BX(m * 100)]), steps: [`Add 1 to the hundred-thousands digit: ${nf(n + 100000)}.`, `Take 1 from the ten-thousands digit: ${nf(n - 10000)}.`, `× 100 moves the digits two places left: ${nf(m * 100)}.`], ans: `${nf(n + 100000)}, ${nf(n - 10000)} and ${nf(m * 100)}` };
    } },
    { n: "Negative numbers", d: "Calculate through zero", h: "Count down to zero first. Then keep counting below zero.", g() {
      const a = R(2, 9), b = R(a + 2, a + 12), c = -R(3, 12), d = R(-c + 2, -c + 12);
      return { p: ["Complete the calculations."], pic: nline({ min: -15, max: 15, n: 30, labels: [[-15, "−15"], [-10, "−10"], [-5, "−5"], [0, 0], [5, 5], [10, 10], [15, 15]] }), a: fill([`${a} − ${b} =`, B(a - b, 3)], [`${M(c)} + ${d} =`, B(c + d, 3)], [`The difference between ${M(c)} and ${a} is`, B(a - c, 3)]), steps: [`${a} − ${b}: count back ${a} to zero, then ${b - a} more: ${M(a - b)}.`, `${M(c)} + ${d}: count on ${-c} to zero, then ${d + c} more: ${c + d}.`, `From ${M(c)} to 0 is ${-c}, and from 0 to ${a} is ${a}: ${-c} + ${a} = ${a - c}.`], ans: `${M(a - b)}, ${c + d} and ${a - c}` };
    } },
  ],
});

addTest({
  id: "four-operations", o: 2, name: "Addition, subtraction, multiplication and division",
  blurb: "Written methods, factors, multiples, primes, order of operations and multi-step problems.",
  skills: [
    { n: "Add and subtract integers", d: "Large numbers", h: "Line up the digits in columns. Start with the ones and exchange when you need to.", g() {
      const a = R(210000, 890000) + R(1, 9), b = R(31000, 98000) + R(1, 9), c = R(2, 8) * 100000, d = R(21000, 98000) + R(1, 9);
      return { p: ["Work out the calculations."], a: fill([`${nf(a)} + ${nf(b)} =`, BX(a + b)], [`${nf(c)} − ${nf(d)} =`, BX(c - d)]), steps: [`${nf(a)} + ${nf(b)} = ${nf(a + b)}.`, `${nf(c)} − ${nf(d)} = ${nf(c - d)}.`], ans: `${nf(a + b)} and ${nf(c - d)}` };
    } },
    { n: "Common factors", d: "Factors of both numbers", h: "List the factors of each number. Find the ones that are in both lists.", g() {
      const [a, b] = pick([[12, 18], [16, 24], [20, 30], [18, 27], [24, 36], [15, 45], [28, 42], [12, 30]]), fa = factorsOf(a), fb = factorsOf(b), com = fa.filter((x) => fb.includes(x) && x > 1), non = shuffle([...fa, ...fb].filter((x) => !(fa.includes(x) && fb.includes(x)))).slice(0, 2), good = sample(com, Math.min(2, com.length)), opts = [...new Set([...good, ...non, pick([5, 7, 11].filter((x) => a % x || b % x))])].sort((x, y) => x - y).slice(0, 5);
      return { p: [`Which of these numbers are common factors of ${a} and ${b}?`], a: picks(opts.map(String), opts.map((x, i) => (a % x === 0 && b % x === 0 ? i : -1)).filter((i) => i >= 0), 3), steps: [`Factors of ${a}: ${fa.join(", ")}.`, `Factors of ${b}: ${fb.join(", ")}.`, `From the list, ${opts.filter((x) => a % x === 0 && b % x === 0).join(" and ")} ${opts.filter((x) => a % x === 0 && b % x === 0).length === 1 ? "is in" : "are in"} both.`], ans: opts.filter((x) => a % x === 0 && b % x === 0).join(" and ") };
    } },
    { n: "Common multiples", d: "The lowest common multiple", h: "List the multiples of each number. Find the first one that is in both lists.", g() {
      const [a, b] = pick([[4, 6], [6, 8], [3, 5], [4, 10], [6, 9], [8, 12], [5, 6], [9, 12]]), l = lcm(a, b);
      return { p: [`What is the lowest common multiple of ${a} and ${b}?`], a: fill([B(l, 2)]), steps: [`Multiples of ${a}: ${range(1, l / a).map((i) => i * a).join(", ")}...`, `Multiples of ${b}: ${range(1, l / b).map((i) => i * b).join(", ")}...`, `The first number in both lists is ${l}.`] };
    } },
    { n: "Squares and cubes", d: "Use the index", h: "5² means 5 × 5. 2³ means 2 × 2 × 2.", g() {
      const a = R(3, 12), b = R(2, 5), c = R(4, 10);
      return { p: ["Work out the calculations."], a: fill([`${a}² =`, B(a * a, 3)], [`${b}³ =`, B(b ** 3, 3)], [`${c}² + ${b}³ =`, B(c * c + b ** 3, 3)]), steps: [`${a}² = ${a} × ${a} = ${a * a}.`, `${b}³ = ${b} × ${b} × ${b} = ${b ** 3}.`, `${c}² + ${b}³ = ${c * c} + ${b ** 3} = ${c * c + b ** 3}.`], ans: `${a * a}, ${b ** 3} and ${c * c + b ** 3}` };
    } },
    { n: "Long multiplication", d: "4-digit × 2-digit", h: "Multiply by the ones. Multiply by the tens (write a zero first). Add the two rows.", g() {
      const a = R(1203, 4879), b = R(2, 6) * 10 + R(2, 9);
      return { p: ["Work out the multiplication."], a: fill([`${nf(a)} × ${b} =`, BX(a * b)]), steps: [`${nf(a)} × ${b % 10} = ${nf(a * (b % 10))}.`, `${nf(a)} × ${b - (b % 10)} = ${nf(a * (b - (b % 10)))}.`, `${nf(a * (b % 10))} + ${nf(a * (b - (b % 10)))} = ${nf(a * b)}.`], ans: nf(a * b) };
    } },
    { n: "Long division", d: "Divide by a 2-digit number", h: "Write out the multiples of the divisor first. Then divide one step at a time.", g() {
      const d = pick([12, 13, 14, 15, 16, 18, 21, 24]), q = R(13, 39);
      return { p: ["Work out the division."], a: fill([`${d * q} ÷ ${d} =`, B(q, 2)]), steps: [`Multiples of ${d}: ${range(1, 5).map((i) => i * d).join(", ")}...`, `${d} × ${Math.floor(q / 10) * 10} = ${d * Math.floor(q / 10) * 10}, which leaves ${d * q - d * Math.floor(q / 10) * 10}.`, `${d * (q % 10)} ÷ ${d} = ${q % 10}, so the answer is ${q}.`], ans: String(q) };
    } },
    { n: "Division with remainders", d: "Decide what to do with the remainder", h: "Divide. If there is a remainder, think about whether you need one more.", g() {
      const d = pick([12, 15, 16, 24]), q = R(11, 28), r = R(1, d - 1), n = d * q + r, thing = pick([["eggs", "box", "boxes"], ["cakes", "tray", "trays"], ["pencils", "pack", "packs"]]);
      return { p: [`A factory packs ${n} ${thing[0]}.`, `Each ${thing[1]} holds ${d} ${thing[0]}.`, `How many ${thing[2]} are needed to pack all the ${thing[0]}?`], a: fill([B(q + 1, 2), thing[2]]), steps: [`${n} ÷ ${d} = ${q} remainder ${r}.`, `${q} ${thing[2]} are full and ${r} ${thing[0]} are left over.`, `One more ${thing[1]} is needed: ${q + 1} ${thing[2]}.`], ans: `${q + 1} ${thing[2]}` };
    } },
    { n: "Order of operations", d: "Brackets, then × and ÷, then + and −", h: "Do the brackets first. Then multiply and divide. Then add and subtract.", g() {
      const a = R(3, 12), b = R(2, 6), c = R(2, 6), d = R(12, 30), e = R(2, 5), f = R(2, 5);
      return { p: ["Work out the calculations."], a: fill([`${a} + ${b} × ${c} =`, B(a + b * c, 3)], [`(${a} + ${b}) × ${c} =`, B((a + b) * c, 3)], [`${d} − ${e * f * 2} ÷ ${e} =`, B(d - f * 2, 3)]), steps: [`Multiply first: ${b} × ${c} = ${b * c}. Then ${a} + ${b * c} = ${a + b * c}.`, `Brackets first: ${a} + ${b} = ${a + b}. Then ${a + b} × ${c} = ${(a + b) * c}.`, `Divide first: ${e * f * 2} ÷ ${e} = ${f * 2}. Then ${d} − ${f * 2} = ${d - f * 2}.`], ans: `${a + b * c}, ${(a + b) * c} and ${d - f * 2}` };
    } },
    { n: "Multi-step problems", d: "Find the change", h: "Work out the cost of each group of items. Add them. Subtract from the money paid.", g() {
      const nm = pick(NAMES), a = R(2, 4), x = pick([650, 725, 499, 850]), b = R(2, 3), y = pick([395, 480, 525]), cost = a * x + b * y, paid = Math.ceil(cost / 1000) * 1000 + pick([0, 1000]);
      return { p: [`${nm} buys ${a} books at ${pounds(x)} each and ${b} pens at ${pounds(y)} each.`, `${nm} pays with £${paid / 100}`, `How much change does ${nm} get?`], a: fill(["£", BM(paid - cost)]), steps: [`Books: ${a} × ${pounds(x)} = ${pounds(a * x)}. Pens: ${b} × ${pounds(y)} = ${pounds(b * y)}.`, `Total: ${pounds(a * x)} + ${pounds(b * y)} = ${pounds(cost)}.`, `Change: ${pounds(paid)} − ${pounds(cost)} = ${pounds(paid - cost)}.`], ans: pounds(paid - cost) };
    } },
    { n: "Use known facts", d: "Reason from a calculation", h: "See how the new calculation is different. One more lot? Ten times bigger?", g() {
      const a = R(23, 48), b = R(12, 29), p = a * b;
      return { p: [`${a} × ${b} = ${p}`, "Use this fact to complete the calculations."], a: fill([`${a} × ${b + 1} =`, BX(p + a)], [`${a * 10} × ${b} =`, BX(p * 10)], [`${p} ÷ ${a} =`, B(b, 2)]), steps: [`${a} × ${b + 1} is one more lot of ${a}: ${p} + ${a} = ${p + a}.`, `${a * 10} × ${b} is 10 times bigger: ${nf(p * 10)}.`, `Division is the inverse: ${p} ÷ ${a} = ${b}.`], ans: `${nf(p + a)}, ${nf(p * 10)} and ${b}` };
    } },
  ],
});

addTest({
  id: "ratio", o: 6, name: "Ratio",
  blurb: "Ratio language, simplifying ratios, scale factors and sharing in a ratio.",
  skills: [
    { n: "Write a ratio", d: "Compare two groups", h: "Count each colour. Write the numbers in the order asked, with a colon between them.", g() {
      const [a, b] = pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 5], [5, 3], [4, 3], [5, 2], [1, 4], [3, 7]]);
      return { p: ["Complete the ratio of red counters to blue counters."], pic: counters(a, b), a: fill(["red : blue =", B(a, 1), ":", B(b, 1)]), steps: [`There are ${a} red counters.`, `There are ${b} blue counters.`, `The ratio of red to blue is ${a} : ${b}.`], ans: `${a} : ${b}` };
    } },
    { n: "Ratio and fractions", d: "Part of the whole", h: "Add the two parts of the ratio to find the whole. That is the denominator.", g() {
      const [a, b] = pick([[2, 3], [3, 4], [1, 4], [2, 5], [3, 5], [1, 3], [4, 5], [3, 7]]);
      return { p: [`The ratio of red counters to blue counters is ${a} : ${b}`, "What fraction of the counters are red?"], pic: counters(a, b), a: fill([F(a, a + b)]), steps: [`For every ${a} red there are ${b} blue.`, `That is ${a + b} counters altogether.`, `${a} out of ${a + b} are red: ${a}/${a + b}.`], ans: `${a}/${a + b}` };
    } },
    { n: "Simplify ratios", d: "Divide both parts", h: "Divide both numbers by the same common factor. Keep going until you cannot divide again.", g() {
      const [a, b] = pick([[2, 3], [3, 4], [1, 4], [2, 5], [3, 5], [1, 3], [4, 5], [5, 6]]), k = pick([2, 3, 4, 5, 6]);
      return { p: ["Write the ratio in its simplest form."], a: fill([`${a * k} : ${b * k} =`, B(a, 1), ":", B(b, 1)]), steps: [`${a * k} and ${b * k} are both multiples of ${k}.`, `${a * k} ÷ ${k} = ${a} and ${b * k} ÷ ${k} = ${b}.`, `The simplest form is ${a} : ${b}.`], ans: `${a} : ${b}` };
    } },
    { n: "For every...", d: "Scale up a ratio", h: "Work out how many times bigger the first number is. Multiply the second number by the same amount.", g() {
      const [a, b] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 2], [5, 2]]), k = R(3, 9), [x, y] = pick([["boys", "girls"], ["cats", "dogs"], ["red beads", "blue beads"], ["adults", "children"]]);
      return { p: [`For every ${a} ${x} there are ${b} ${y}.`, `There are ${a * k} ${x}.`, `How many ${y} are there?`], pic: barModel([range(1, a).map(() => ({ w: 1, t: String(k), c: C.sky })), range(1, b).map(() => ({ w: 1, t: "?", c: C.sun }))], 80 * Math.max(a, b)), a: fill([B(b * k, 2), y]), steps: [`${a * k} ÷ ${a} = ${k}, so the ratio has been multiplied by ${k}.`, `Multiply the other part by ${k} too.`, `${b} × ${k} = ${b * k} ${y}.`], ans: `${b * k} ${y}` };
    } },
    { n: "Share in a ratio", d: "Find the value of one part", h: "Add the parts of the ratio. Divide the total by that number to find one part.", g() {
      const [n1, n2] = twoNames(), [a, b] = pick([[2, 3], [3, 5], [1, 4], [2, 5], [3, 4], [1, 3], [5, 3]]), part = pick([4, 5, 6, 8, 10, 12]), tot = part * (a + b);
      return { p: [`${n1} and ${n2} share £${tot} in the ratio ${a} : ${b}`, "How much does each person get?"], a: fill([`${n1}: £`, B(a * part, 3)], [`${n2}: £`, B(b * part, 3)]), steps: [`${a} + ${b} = ${a + b} equal parts.`, `One part is £${tot} ÷ ${a + b} = £${part}.`, `${n1}: ${a} × £${part} = £${a * part}. ${n2}: ${b} × £${part} = £${b * part}.`], ans: `£${a * part} and £${b * part}` };
    } },
    { n: "Scale factors", d: "Enlarge a shape", h: "Multiply every length by the scale factor.", g() {
      const w = R(2, 6), h = R(2, 5), k = R(2, 5);
      return { p: [`The rectangle is enlarged by a scale factor of ${k}`, "What are the length and width of the new rectangle?"], pic: rectLab(w * 34, h * 34, `${w} cm`, `${h} cm`, pick(PAL6), w * 34 + 190), a: fill(["Length:", B(Math.max(w, h) * k, 2), "cm"], ["Width:", B(Math.min(w, h) * k, 2), "cm"]), steps: [`A scale factor of ${k} makes every side ${k} times as long.`, `${Math.max(w, h)} × ${k} = ${Math.max(w, h) * k} cm.`, `${Math.min(w, h)} × ${k} = ${Math.min(w, h) * k} cm.`], ans: `${Math.max(w, h) * k} cm and ${Math.min(w, h) * k} cm` };
    } },
    { n: "Recipes", d: "Scale the amounts", h: "Find the amount for one person, or see how many times bigger the group is.", g() {
      const base = pick([2, 4, 5]), per = pick([30, 40, 50, 75, 60]), n = pick([3, 6, 7, 8, 10, 12].filter((x) => x !== base)), item = pick(["flour", "sugar", "butter", "rice"]);
      return { p: [`A recipe for ${base} people uses ${per * base} g of ${item}.`, `How much ${item} is needed for ${n} people?`], a: fill([B(per * n, 3), "g"]), steps: [`For 1 person: ${per * base} ÷ ${base} = ${per} g.`, `For ${n} people: ${per} × ${n} = ${per * n} g.`], ans: `${per * n} g` };
    } },
    { n: "Ratio problems", d: "Use the difference", h: "Find how many parts the difference is worth. Then find one part.", g() {
      const [a, b] = pick([[2, 5], [3, 5], [1, 4], [2, 7], [3, 7], [1, 3]]), part = R(3, 9), [x, y] = pick([["cats", "dogs"], ["apples", "pears"], ["cars", "bikes"]]);
      return { p: [`The ratio of ${x} to ${y} is ${a} : ${b}`, `There are ${(b - a) * part} more ${y} than ${x}.`, `How many ${x} are there?`], a: fill([B(a * part, 2), x]), steps: [`The difference is ${b} − ${a} = ${b - a} parts.`, `${b - a} parts = ${(b - a) * part}, so 1 part = ${part}.`, `${cap(x)}: ${a} × ${part} = ${a * part}.`], ans: `${a * part} ${x}` };
    } },
  ],
});

addTest({
  id: "algebra", o: 7, name: "Algebra",
  blurb: "Function machines, expressions, formulae and solving equations.",
  skills: [
    { n: "Function machines", d: "One step", h: "Do what the machine says to the input. To go backwards, use the inverse.", g() {
      const k = R(3, 9), add = Math.random() < 0.5, a = R(4, 12), op = add ? `+ ${k}` : `× ${k}`, f = (x) => (add ? x + k : x * k), b = R(13, 25);
      return { p: ["Here is a function machine.", "Complete the sentences."], pic: funcMachine("?", op, "?"), a: fill([`When the input is ${a}, the output is`, B(f(a), 3)], [`When the output is ${f(b)}, the input is`, B(b, 3)]), steps: [`${a} ${op} = ${f(a)}.`, `To find an input, use the inverse: ${f(b)} ${add ? "−" : "÷"} ${k} = ${b}.`], ans: `${f(a)} and ${b}` };
    } },
    { n: "Two-step function machines", d: "Multiply, then add", h: "Do the steps in order. To go backwards, undo the last step first.", g() {
      const m = R(2, 6), k = R(1, 9), a = R(3, 9), b = R(10, 15);
      return { p: [`A function machine multiplies the input by ${m} and then adds ${k}`, "Complete the sentences."], pic: `<div style="text-align:center;font-weight:700;font-size:1.3rem">input → × ${m} → + ${k} → output</div>`, a: fill([`When the input is ${a}, the output is`, B(a * m + k, 3)], [`When the output is ${b * m + k}, the input is`, B(b, 3)]), steps: [`${a} × ${m} = ${a * m}, then ${a * m} + ${k} = ${a * m + k}.`, `Work backwards: ${b * m + k} − ${k} = ${b * m}.`, `${b * m} ÷ ${m} = ${b}.`], ans: `${a * m + k} and ${b}` };
    } },
    { n: "Substitution", d: "Replace the letter with a number", h: "3n means 3 × n. Swap the letter for its value, then calculate.", g() {
      const n = R(3, 9), a = R(2, 6), b = R(1, 9), c = R(2, 5), d = R(11, 30);
      return { p: [`n = ${n}`, "Work out the value of each expression."], a: fill([`n + ${d} =`, B(n + d, 3)], [`${a}n + ${b} =`, B(a * n + b, 3)], [`${c}(n − 2) =`, B(c * (n - 2), 3)]), steps: [`n + ${d} = ${n} + ${d} = ${n + d}.`, `${a}n + ${b} = ${a} × ${n} + ${b} = ${a * n + b}.`, `${c}(n − 2) = ${c} × ${n - 2} = ${c * (n - 2)}.`], ans: `${n + d}, ${a * n + b} and ${c * (n - 2)}` };
    } },
    { n: "Formulae", d: "Use a formula in words and letters", h: "Put the numbers into the formula in place of the letters.", g() {
      const fixed = pick([3, 4, 5]), per = pick([2, 3]), h = R(2, 7), tot = R(4, 9);
      return { p: [`A taxi ride costs £${fixed} plus £${per} for every mile.`, `The formula is C = ${fixed} + ${per}m, where m is the number of miles.`, "Complete the sentences."], a: fill([`A ride of ${h} miles costs £`, B(fixed + per * h, 2)], [`A ride that costs £${fixed + per * tot} is`, B(tot, 2), "miles."]), steps: [`C = ${fixed} + ${per} × ${h} = ${fixed + per * h}.`, `For £${fixed + per * tot}: subtract ${fixed} to get ${per * tot}.`, `${per * tot} ÷ ${per} = ${tot} miles.`], ans: `£${fixed + per * h} and ${tot} miles` };
    } },
    { n: "One-step equations", d: "Find the value of the letter", h: "Use the inverse operation to find the unknown.", g() {
      const x = R(4, 19), a = R(5, 20), y = R(3, 12), m = R(3, 9), z = R(6, 20), s = R(2, 5);
      return { p: ["Solve the equations."], a: fill([`x + ${a} = ${x + a}, so x =`, B(x, 2)], [`${m}y = ${m * y}, so y =`, B(y, 2)], [`z − ${s} = ${z - s}, so z =`, B(z, 2)]), steps: [`x = ${x + a} − ${a} = ${x}.`, `y = ${m * y} ÷ ${m} = ${y}.`, `z = ${z - s} + ${s} = ${z}.`], ans: `x = ${x}, y = ${y} and z = ${z}` };
    } },
    { n: "Two-step equations", d: "Undo one step at a time", h: "Undo the adding or subtracting first. Then undo the multiplying.", g() {
      const x = R(2, 12), m = R(2, 6), k = R(1, 12), sub = Math.random() < 0.4 && m * x > k, rhs = sub ? m * x - k : m * x + k;
      return { p: ["Solve the equation."], pic: big(`${m}x ${sub ? "−" : "+"} ${k} = ${rhs}`), a: fill(["x =", B(x, 2)]), steps: [`${sub ? "Add" : "Subtract"} ${k} ${sub ? "to" : "from"} both sides: ${m}x = ${m * x}.`, `Divide both sides by ${m}: x = ${m * x} ÷ ${m}.`, `x = ${x}.`], ans: `x = ${x}` };
    } },
    { n: "Pairs of values", d: "Two unknowns", h: "Use the sum and the difference. Try pairs that add to the total.", g() {
      const b = R(2, 9), d = R(1, 8), a = b + d;
      return { p: ["a and b are whole numbers.", `a + b = ${a + b}`, `a − b = ${d}`, "Find the values of a and b."], a: fill(["a =", B(a, 2)], ["b =", B(b, 2)]), steps: [`Add the two totals: ${a + b} + ${d} = ${a + b + d}. That is two lots of a.`, `a = ${a + b + d} ÷ 2 = ${a}.`, `b = ${a + b} − ${a} = ${b}.`], ans: `a = ${a} and b = ${b}` };
    } },
    { n: "Form and solve", d: "Think of a number", h: "Write what happens to the number as an equation. Then work backwards.", g() {
      const nm = pick(NAMES), x = R(3, 15), m = pick([2, 3, 4, 5]), k = R(2, 12), word = { 2: "doubles it", 3: "multiplies it by 3", 4: "multiplies it by 4", 5: "multiplies it by 5" }[m];
      return { p: [`${nm} thinks of a number.`, `${nm} ${word} and then adds ${k}`, `The answer is ${m * x + k}`, `What number is ${nm} thinking of?`], a: fill([B(x, 2)]), steps: [`As an equation: ${m}n + ${k} = ${m * x + k}.`, `Subtract ${k}: ${m}n = ${m * x}.`, `Divide by ${m}: n = ${x}.`] };
    } },
  ],
});


/* Year 6: Fractions A; Fractions B; Decimals; Fractions, decimals and percentages */
const FRS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8], [7, 8], [3, 10], [7, 10]];
function fracPair(maxSum) { // two fractions with different denominators; maxSum limits their total
  for (;;) { const [a, b] = sample(FRS, 2), L = lcm(a[1], b[1]); if (a[1] !== b[1] && L <= 30 && (!maxSum || a[0] * (L / a[1]) + b[0] * (L / b[1]) < maxSum * L)) return [a, b, L]; }
}

addTest({
  id: "fractions-a", o: 3, name: "Fractions A",
  blurb: "Simplifying, comparing, ordering, and adding and subtracting fractions.",
  skills: [
    { n: "Simplify fractions", d: "Use the highest common factor", h: "Divide the numerator and the denominator by the same number.", g() {
      const [n, d] = pick(FRS), k = pick([2, 3, 4, 5, 6]);
      return { p: ["Write the fraction in its simplest form."], pic: big(fr(n * k, d * k)), a: fill([F(n, d)]), steps: [`${n * k} and ${d * k} can both be divided by ${k}.`, `${n * k} ÷ ${k} = ${n} and ${d * k} ÷ ${k} = ${d}.`, `${n * k}/${d * k} = ${n}/${d}.`], ans: `${n}/${d}` };
    } },
    { n: "Compare fractions", d: "Find a common denominator", h: "Change both fractions so they have the same denominator. Then compare the numerators.", g() {
      const [a, b, L] = fracPair(), x = a[0] * (L / a[1]), y = b[0] * (L / b[1]);
      return { p: ["Which sign compares the fractions?"], pic: bigF([fr(a[0], a[1]), "○", fr(b[0], b[1])]), a: cmp(x, y), steps: [`Use a common denominator of ${L}.`, `${a[0]}/${a[1]} = ${x}/${L} and ${b[0]}/${b[1]} = ${y}/${L}.`, `${x}/${L} is ${cmpWord(x, y)} ${y}/${L}.`] };
    } },
    { n: "Order fractions", d: "Smallest to greatest", h: "Give every fraction the same denominator. Then order the numerators.", g() {
      const D = pick([12, 24, 20]), pool = FRS.filter(([, d]) => D % d === 0);
      let fs;
      do { fs = sample(pool, 3); } while (new Set(fs.map(([n, d]) => (n * D) / d)).size < 3);
      const vals = fs.map(([n, d]) => (n * D) / d), ans = [0, 1, 2].sort((i, j) => vals[i] - vals[j]);
      return { p: ["Put the fractions in order, starting with the smallest."], pic: bigF(fs.map(([n, d]) => fr(n, d))), a: order(fs.map(([n, d]) => `${n}/${d}`), ans, ["smallest", "greatest"]), steps: [`Use a common denominator of ${D}.`, fs.map(([n, d], i) => `${n}/${d} = ${vals[i]}/${D}`).join(", ") + ".", `In order: ${ans.map((i) => `${fs[i][0]}/${fs[i][1]}`).join(", ")}.`], ans: ans.map((i) => `${fs[i][0]}/${fs[i][1]}`).join(", ") };
    } },
    { n: "Add fractions", d: "Different denominators", h: "Find a common denominator. Change both fractions. Add the numerators.", g() {
      const [a, b, L] = fracPair(1), x = a[0] * (L / a[1]), y = b[0] * (L / b[1]);
      return { p: ["Work out the addition."], a: fill([fx(a[0], a[1]), "+", fx(b[0], b[1]), "=", FN(x + y, L)]), steps: [`The lowest common denominator is ${L}.`, `${a[0]}/${a[1]} = ${x}/${L} and ${b[0]}/${b[1]} = ${y}/${L}.`, `${x}/${L} + ${y}/${L} = ${x + y}/${L}.`], ans: `${x + y}/${L}` };
    } },
    { n: "Subtract fractions", d: "Different denominators", h: "Find a common denominator. Change both fractions. Subtract the numerators.", g() {
      let a, b, L, x, y;
      do { [a, b, L] = fracPair(); x = a[0] * (L / a[1]); y = b[0] * (L / b[1]); } while (x <= y);
      return { p: ["Work out the subtraction."], a: fill([fx(a[0], a[1]), "−", fx(b[0], b[1]), "=", FN(x - y, L)]), steps: [`The lowest common denominator is ${L}.`, `${a[0]}/${a[1]} = ${x}/${L} and ${b[0]}/${b[1]} = ${y}/${L}.`, `${x}/${L} − ${y}/${L} = ${x - y}/${L}.`], ans: `${x - y}/${L}` };
    } },
    { n: "Add mixed numbers", d: "Wholes and fractions", h: "Add the whole numbers. Add the fractions. Put them together.", g() {
      const [a, b, L] = fracPair(1), x = a[0] * (L / a[1]), y = b[0] * (L / b[1]), w1 = R(1, 4), w2 = R(1, 4);
      return { p: ["Work out the addition.", `Give the fraction part with a denominator of ${L}`], pic: bigF([mix(w1, a[0], a[1]), "+", mix(w2, b[0], b[1])]), a: fill([B(w1 + w2, 1), FN(x + y, L)]), steps: [`Add the wholes: ${w1} + ${w2} = ${w1 + w2}.`, `Add the fractions: ${x}/${L} + ${y}/${L} = ${x + y}/${L}.`, `The answer is ${w1 + w2} and ${x + y}/${L}.`], ans: `${w1 + w2} and ${x + y}/${L}` };
    } },
    { n: "Subtract mixed numbers", d: "Wholes and fractions", h: "Subtract the whole numbers. Subtract the fractions. Put them together.", g() {
      let a, b, L, x, y;
      do { [a, b, L] = fracPair(); x = a[0] * (L / a[1]); y = b[0] * (L / b[1]); } while (x <= y);
      const w2 = R(1, 3), w1 = w2 + R(1, 4);
      return { p: ["Work out the subtraction.", `Give the fraction part with a denominator of ${L}`], pic: bigF([mix(w1, a[0], a[1]), "−", mix(w2, b[0], b[1])]), a: fill([B(w1 - w2, 1), FN(x - y, L)]), steps: [`Subtract the wholes: ${w1} − ${w2} = ${w1 - w2}.`, `Subtract the fractions: ${x}/${L} − ${y}/${L} = ${x - y}/${L}.`, `The answer is ${w1 - w2} and ${x - y}/${L}.`], ans: `${w1 - w2} and ${x - y}/${L}` };
    } },
    { n: "Fraction problems", d: "How much is left?", h: "Add the fractions that are used. Subtract the total from one whole.", g() {
      const nm = pick(NAMES);
      let a, b, L, x, y;
      do { [a, b, L] = fracPair(1); x = a[0] * (L / a[1]); y = b[0] * (L / b[1]); } while (a[0] !== 1 && b[0] !== 1);
      return { p: [`${nm} has a bag of flour.`, `${nm} uses ${a[0]}/${a[1]} of the flour for bread and ${b[0]}/${b[1]} for a cake.`, "What fraction of the flour is left?"], pic: bigF([fr(a[0], a[1]), "and", fr(b[0], b[1])]), a: fill([FN(L - x - y, L)]), steps: [`${a[0]}/${a[1]} + ${b[0]}/${b[1]} = ${x}/${L} + ${y}/${L} = ${x + y}/${L}.`, `One whole is ${L}/${L}.`, `${L}/${L} − ${x + y}/${L} = ${L - x - y}/${L}.`], ans: `${L - x - y}/${L}` };
    } },
  ],
});

addTest({
  id: "fractions-b", o: 4, name: "Fractions B",
  blurb: "Multiplying and dividing fractions, and fractions of amounts.",
  skills: [
    { n: "Multiply a fraction by a whole number", d: "Mixed number answers", h: "Multiply the numerator. Then change the improper fraction to a mixed number.", g() {
      let d, n, k;
      do { d = pick([3, 4, 5, 7, 8]); n = R(2, d - 1); k = R(3, 9); } while ((n * k) % d === 0 || gcd(n, d) > 1);
      const t = n * k, W = Math.floor(t / d), r = t % d;
      return { p: ["Work out the multiplication.", "Write your answer as a mixed number."], pic: big(`${fr(n, d)} × ${k}`), a: fill([B(W, 1), FN(r, d)]), steps: [`${n} × ${k} = ${t}, so the answer is ${t}/${d}.`, `${t} ÷ ${d} = ${W} remainder ${r}.`, `${n}/${d} × ${k} = ${W} and ${r}/${d}.`], ans: `${W} and ${r}/${d}` };
    } },
    { n: "Multiply fractions", d: "Fraction × fraction", h: "Multiply the numerators. Multiply the denominators.", g() {
      const [a, b] = sample(FRS.filter(([, d]) => d <= 6), 2);
      return { p: ["Work out the multiplication."], a: fill([fx(a[0], a[1]), "×", fx(b[0], b[1]), "=", { f: [B([a[0] * b[0], simp(a[0] * b[0], a[1] * b[1])[0]], 2), B([a[1] * b[1], simp(a[0] * b[0], a[1] * b[1])[1]], 2)] }]), steps: [`Multiply the numerators: ${a[0]} × ${b[0]} = ${a[0] * b[0]}.`, `Multiply the denominators: ${a[1]} × ${b[1]} = ${a[1] * b[1]}.`, `The answer is ${a[0] * b[0]}/${a[1] * b[1]}.`], ans: `${a[0] * b[0]}/${a[1] * b[1]}` };
    } },
    { n: "Divide a fraction by a whole number", d: "Share the numerator", h: "If the numerator can be shared equally, divide it. The denominator stays the same.", g() {
      const d = pick([5, 7, 9, 11, 13]), k = pick([2, 3, 4]), n = k * R(1, Math.floor((d - 1) / k));
      return { p: ["Work out the division."], pic: fracBar(d, firstN(d, n), pick(PAL6)), a: fill([fx(n, d), `÷ ${k} =`, FN(n / k, d)]), steps: [`${n} parts are shared into ${k} equal groups.`, `${n} ÷ ${k} = ${n / k}.`, `${n}/${d} ÷ ${k} = ${n / k}/${d}.`], ans: `${n / k}/${d}` };
    } },
    { n: "Divide any fraction", d: "Multiply the denominator", h: "Dividing by 3 makes each part 3 times smaller, so multiply the denominator by 3.", g() {
      const [n, d] = pick(FRS.filter(([, x]) => x <= 6)), k = pick([2, 3, 4, 5].filter((x) => n % x));
      return { p: ["Work out the division."], a: fill([fx(n, d), `÷ ${k} =`, FD(n, d * k)]), steps: [`${n} cannot be shared equally into ${k}, so make the parts smaller.`, `Multiply the denominator by ${k}: ${d} × ${k} = ${d * k}.`, `${n}/${d} ÷ ${k} = ${n}/${d * k}.`], ans: `${n}/${d * k}` };
    } },
    { n: "Fractions of amounts", d: "Divide, then multiply", h: "Divide by the denominator to find one part. Multiply by the numerator.", g() {
      const [n, d] = pick(FRS.filter(([x]) => x > 1)), q = pick([12, 15, 20, 24, 25, 30, 45]), u = pick(["kg", "km", "ml", "m"]);
      return { p: ["Work out the fraction of the amount."], a: fill([fx(n, d), `of ${d * q} ${u} =`, B(n * q, 3), u]), steps: [`${d * q} ÷ ${d} = ${q}.`, `${q} × ${n} = ${n * q}.`, `${n}/${d} of ${d * q} ${u} is ${n * q} ${u}.`], ans: `${n * q} ${u}` };
    } },
    { n: "Find the whole", d: "Work backwards", h: "Divide by the numerator to find one part. Multiply by the denominator.", g() {
      const [n, d] = pick(FRS.filter(([x]) => x > 1)), q = pick([6, 8, 9, 12, 15, 20]);
      return { p: ["Work out the missing number."], pic: barModel([range(1, d).map((i) => ({ w: 1, t: "", c: i <= n ? C.sky : undefined }))], 520), a: fill([fx(n, d), "of", B(d * q, 3), `= ${n * q}`]), steps: [`${n} parts are worth ${n * q}, so one part is ${n * q} ÷ ${n} = ${q}.`, `The whole is ${d} parts.`, `${d} × ${q} = ${d * q}.`], ans: String(d * q) };
    } },
    { n: "Fraction of a fraction", d: "Word problems", h: "Find the first fraction of the amount. Then find the fraction of that answer.", g() {
      const [n, d] = pick([[3, 5], [2, 3], [3, 4], [4, 5], [5, 6]]), [n2, d2] = pick([[1, 2], [1, 3], [1, 4]]), girls = n * d2 * R(2, 4), tot = (girls / n) * d;
      return { p: [`There are ${tot} children in a club.`, `${n}/${d} of the children are girls.`, `${n2}/${d2} of the girls wear glasses.`, "How many girls wear glasses?"], a: fill([B(girls / d2, 2), "girls"]), steps: [`${n}/${d} of ${tot}: ${tot} ÷ ${d} = ${tot / d}, and ${tot / d} × ${n} = ${girls} girls.`, `${n2}/${d2} of ${girls}: ${girls} ÷ ${d2} = ${girls / d2}.`, `${girls / d2} girls wear glasses.`], ans: `${girls / d2} girls` };
    } },
    { n: "Multiply a mixed number", d: "Whole part and fraction part", h: "Multiply the whole number part. Multiply the fraction part. Add the two answers.", g() {
      const d = pick([3, 4, 5]), w = R(1, 4), n = R(1, d - 1), k = R(2, 5), t = n * k, W = w * k + Math.floor(t / d), r = t % d;
      return { p: ["Work out the multiplication.", "Write your answer as a mixed number or a whole number."], pic: big(`${mix(w, n, d)} × ${k}`), a: fill(mixRow(W, r, d)), steps: [`${w} × ${k} = ${w * k}.`, `${n}/${d} × ${k} = ${t}/${d}${t >= d ? ` = ${mixT(Math.floor(t / d), r, d)}` : ""}.`, `${w * k} + ${mixT(Math.floor(t / d), r, d)} = ${mixT(W, r, d)}.`], ans: mixT(W, r, d) };
    } },
  ],
});

addTest({
  id: "decimals", o: 8, name: "Decimals",
  blurb: "Decimal place value, rounding, and multiplying and dividing decimals.",
  skills: [
    { n: "Decimal place value", d: "Tenths, hundredths, thousandths", h: "The first place after the point is tenths, then hundredths, then thousandths.", g() {
      const ds = sample(range(1, 9), 4), s = `${ds[0]}.${ds[1]}${ds[2]}${ds[3]}`, k = R(1, 3), names = ["tenths", "hundredths", "thousandths"], opts = [`${ds[k]} ones`, ...names.map((x) => `${ds[k]} ${x}`)];
      return { p: [`What is the value of the digit ${ds[k]} in ${s}?`], pic: pvGrid(["O", "Tth", "Hth", "Thth"], ds), a: choice(opts, k, 2), steps: [`The digit ${ds[k]} is ${["one place", "two places", "three places"][k - 1]} after the decimal point.`, `That is the ${names[k - 1]} column.`, `Its value is ${ds[k]} ${names[k - 1]}.`], ans: `${ds[k]} ${names[k - 1]}` };
    } },
    { n: "Round decimals", d: "Whole number, 1 and 2 decimal places", h: "Look at the digit after the place you are rounding to. 5 or more rounds up.", g() {
      const n = R(11, 98) + R(1, 8) / 10 + R(1, 8) / 100 + pick([1, 2, 3, 4, 6, 7, 8, 9]) / 1000, s = n.toFixed(3);
      return { p: [`Round ${s}`], a: fill(["To the nearest whole number:", B(Math.round(n), 3)], ["To 1 decimal place:", B(n.toFixed(1), 5)], ["To 2 decimal places:", B(n.toFixed(2), 6)]), steps: [`Nearest whole number: the tenths digit is ${s.split(".")[1][0]}, so it rounds to ${Math.round(n)}.`, `1 decimal place: the hundredths digit is ${s.split(".")[1][1]}, so it rounds to ${n.toFixed(1)}.`, `2 decimal places: the thousandths digit is ${s.split(".")[1][2]}, so it rounds to ${n.toFixed(2)}.`], ans: `${Math.round(n)}, ${n.toFixed(1)} and ${n.toFixed(2)}` };
    } },
    { n: "× and ÷ by 10, 100 and 1,000", d: "Move the digits", h: "Multiplying moves the digits to the left. Dividing moves them to the right.", g() {
      const a = R(102, 989) / 100, b = R(12, 98) / 10, c = R(3, 98);
      return { p: ["Complete the calculations."], a: fill([`${a} × 100 =`, D2(a * 100)], [`${b} ÷ 10 =`, D2(b / 10)], [`${c} ÷ 1,000 =`, D2(c / 1000)]), steps: [`× 100 moves the digits two places left: ${dp(a * 100, 3)}.`, `÷ 10 moves the digits one place right: ${dp(b / 10, 3)}.`, `÷ 1,000 moves the digits three places right: ${dp(c / 1000, 3)}.`], ans: `${dp(a * 100, 3)}, ${dp(b / 10, 3)} and ${dp(c / 1000, 3)}` };
    } },
    { n: "Multiply decimals", d: "By a whole number", h: "Use the whole-number fact. Then make the answer 10 or 100 times smaller.", g() {
      const a = R(2, 9), b = R(3, 9), c = R(12, 48), d = R(3, 7);
      return { p: ["Work out the multiplications."], a: fill([`0.${a} × ${b} =`, D2((a * b) / 10)], [`0.0${a} × ${b} =`, D2((a * b) / 100)], [`${c / 10} × ${d} =`, D2((c * d) / 10)]), steps: [`${a} × ${b} = ${a * b}, so 0.${a} × ${b} = ${dp((a * b) / 10)}.`, `0.0${a} × ${b} is 10 times smaller again: ${dp((a * b) / 100)}.`, `${c} × ${d} = ${c * d}, so ${c / 10} × ${d} = ${dp((c * d) / 10)}.`], ans: `${dp((a * b) / 10)}, ${dp((a * b) / 100)} and ${dp((c * d) / 10)}` };
    } },
    { n: "Divide decimals", d: "By a whole number", h: "Use the whole-number fact. Then make the answer 10 or 100 times smaller.", g() {
      const d = R(2, 9), q = R(2, 9), d2 = R(3, 8), q2 = pick(range(12, 39).filter((x) => x % 10));
      return { p: ["Work out the divisions."], a: fill([`${dp((d * q) / 10)} ÷ ${d} =`, D2(q / 10)], [`${dp((d * q) / 100)} ÷ ${d} =`, D2(q / 100)], [`${dp((d2 * q2) / 10)} ÷ ${d2} =`, D2(q2 / 10)]), steps: [`${d * q} ÷ ${d} = ${q}, so ${dp((d * q) / 10)} ÷ ${d} = ${q / 10}.`, `${dp((d * q) / 100)} ÷ ${d} is 10 times smaller again: ${q / 100}.`, `${d2 * q2} ÷ ${d2} = ${q2}, so ${dp((d2 * q2) / 10)} ÷ ${d2} = ${q2 / 10}.`], ans: `${q / 10}, ${q / 100} and ${q2 / 10}` };
    } },
    { n: "Decimals as fractions", d: "Simplest form", h: "Write the decimal over 10 or 100. Then simplify.", g() {
      const [n, d] = pick([[1, 5], [2, 5], [3, 5], [4, 5], [1, 4], [3, 4], [1, 20], [3, 20], [7, 20], [9, 20], [1, 25], [3, 25], [1, 2]]), v = n / d, hund = Math.round(v * 100);
      return { p: ["Write the decimal as a fraction in its simplest form."], pic: big(String(v)), a: fill([String(v), "=", F(n, d)]), steps: [`${v} is ${hund} hundredths: ${hund}/100.`, `Divide the top and bottom by ${100 / d}.`, `${v} = ${n}/${d}.`], ans: `${n}/${d}` };
    } },
    { n: "Fractions as decimals", d: "Divide the numerator by the denominator", h: "A fraction is a division. 3/8 means 3 ÷ 8.", g() {
      const [n, d] = pick([[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8], [7, 8], [1, 20], [3, 20], [7, 20]]);
      return { p: ["Write the fraction as a decimal."], pic: big(fr(n, d)), a: fill([D2(n / d)]), steps: [`${n}/${d} means ${n} ÷ ${d}.`, `${n} ÷ ${d} = ${dp(n / d, 3)}.`], ans: String(dp(n / d, 3)) };
    } },
    { n: "Decimal problems", d: "Money and measures", h: "Multiply to find the total. Check where the decimal point goes.", g() {
      const nm = pick(NAMES), p = pick([1.35, 2.45, 0.85, 1.75, 3.15, 0.65]), n = R(4, 9), paid = Math.ceil((p * n) / 5) * 5;
      return { p: [`A notebook costs £${p.toFixed(2)}`, `${nm} buys ${n} notebooks and pays with £${paid}`, `How much change does ${nm} get?`], a: fill(["£", BM(Math.round(paid * 100 - p * n * 100))]), steps: [`${n} × £${p.toFixed(2)} = £${(p * n).toFixed(2)}.`, `£${paid}.00 − £${(p * n).toFixed(2)} = £${(paid - p * n).toFixed(2)}.`], ans: `£${(paid - p * n).toFixed(2)}` };
    } },
  ],
});

const FDP = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [1, 25]];
addTest({
  id: "fdp", o: 9, name: "Fractions, decimals and percentages",
  blurb: "Equivalent fractions, decimals and percentages, and percentages of amounts.",
  skills: [
    { n: "Fractions, decimals and percentages", d: "Three ways to write the same amount", h: "Change the fraction to hundredths. Hundredths give you the decimal and the percentage.", g() {
      const [n, d] = pick(FDP), pc = (n * 100) / d;
      return { p: ["Complete the equivalent decimal and percentage."], pic: big(fr(n, d)), a: fill(["Decimal:", D2(pc / 100)], ["Percentage:", B(pc, 2), "%"]), steps: [`${n}/${d} = ${pc}/100.`, `${pc} hundredths is ${dp(pc / 100)} as a decimal.`, `${pc} out of 100 is ${pc}%.`], ans: `${dp(pc / 100)} and ${pc}%` };
    } },
    { n: "Order fractions, decimals and percentages", d: "Make them all the same", h: "Change every amount to a percentage. Then put them in order.", g() {
      let vals;
      do { vals = sample(range(1, 19), 4).map((x) => x * 5); } while (!FDP.some(([n, d]) => (n * 100) / d === vals[0]));
      const [fn, fd] = FDP.find(([n, d]) => (n * 100) / d === vals[0]), items = shuffle([[`${fn}/${fd}`, vals[0]], [String(vals[1] / 100), vals[1]], [`${vals[2]}%`, vals[2]], [String(vals[3] / 100), vals[3]]]), ans = [0, 1, 2, 3].sort((i, j) => items[i][1] - items[j][1]);
      return { p: ["Put the amounts in order, starting with the smallest."], a: order(items.map((x) => x[0]), ans, ["smallest", "greatest"]), steps: ["Change every amount to a percentage.", items.map((x) => `${x[0]} = ${x[1]}%`).join(", ") + ".", `In order: ${ans.map((i) => items[i][0]).join(", ")}.`], ans: ans.map((i) => items[i][0]).join(", ") };
    } },
    { n: "Easy percentages", d: "50%, 25%, 10% and 1%", h: "50% is a half. 25% is a quarter. 10% is one tenth. 1% is one hundredth.", g() {
      const N = pick([200, 400, 600, 800, 1200, 240, 360, 480]);
      return { p: [`Work out these percentages of ${nf(N)}`], a: fill(["50% =", B(N / 2, 3)], ["25% =", B(N / 4, 3)], ["10% =", B(N / 10, 3)], ["1% =", D2(N / 100)]), steps: [`50%: ${nf(N)} ÷ 2 = ${N / 2}.`, `25%: ${nf(N)} ÷ 4 = ${N / 4}.`, `10%: ${nf(N)} ÷ 10 = ${N / 10}.`, `1%: ${nf(N)} ÷ 100 = ${N / 100}.`], ans: `${N / 2}, ${N / 4}, ${N / 10} and ${N / 100}` };
    } },
    { n: "Percentages of amounts", d: "Build from 10% and 5%", h: "Find 10% first. Use it to build the percentage you need.", g() {
      const N = pick([80, 120, 160, 240, 300, 360, 420, 500]), pc = pick([15, 30, 35, 45, 60, 65, 70, 85]), ten = N / 10, tens = Math.floor(pc / 10), five = pc % 10 === 5;
      return { p: [`Work out ${pc}% of ${N}`], a: fill([B((N * pc) / 100, 3)]), steps: [`10% of ${N} is ${ten}.`, `${tens * 10}% is ${tens} × ${ten} = ${tens * ten}.${five ? ` 5% is half of 10%: ${ten / 2}.` : ""}`, five ? `${tens * ten} + ${ten / 2} = ${(N * pc) / 100}.` : `${pc}% of ${N} is ${(N * pc) / 100}.`] };
    } },
    { n: "Missing values", d: "Find the whole amount", h: "Use the percentage you know to find 100%.", g() {
      const [pc, k] = pick([[10, 10], [20, 5], [25, 4], [50, 2], [5, 20]]), part = pick([6, 8, 9, 12, 15, 18, 24]);
      return { p: ["Work out the missing number."], a: fill([`${pc}% of`, B(part * k, 3), `= ${part}`]), steps: [`${pc}% × ${k} = 100%.`, `So multiply ${part} by ${k}.`, `${part} × ${k} = ${part * k}.`], ans: String(part * k) };
    } },
    { n: "Compare amounts", d: "Fraction, decimal or percentage", h: "Change both amounts to percentages before you compare.", g() {
      const [n, d] = pick(FDP), a = (n * 100) / d, b = pick([a, a + 5, a - 5, a + 10, a - 15].filter((x) => x > 0 && x < 100)), asDec = Math.random() < 0.5;
      return { p: ["Which sign compares the amounts?"], pic: bigF([fr(n, d), "○", asDec ? String(b / 100) : `${b}%`]), a: cmp(a, b), steps: [`${n}/${d} = ${a}%.`, asDec ? `${b / 100} = ${b}%.` : `The other amount is already a percentage: ${b}%.`, `${a}% is ${cmpWord(a, b)} ${b}%.`] };
    } },
    { n: "Sale prices", d: "Percentage off", h: "Work out the discount. Subtract it from the price.", g() {
      const price = pick([40, 60, 80, 120, 200]), pc = pick([10, 15, 20, 25, 30]), off = (price * pc) / 100, item = pick(["coat", "bike helmet", "pair of trainers", "game"]);
      return { p: [`A ${item} costs £${price}`, `In a sale, there is ${pc}% off.`, "What is the sale price?"], a: fill(["£", B(price - off, 3)]), steps: [`10% of £${price} is £${price / 10}.`, pc === 10 ? `So the discount is £${off}.` : `${pc}% of £${price} is £${off}.`, `£${price} − £${off} = £${price - off}.`], ans: `£${price - off}` };
    } },
    { n: "Scores as percentages", d: "Out of 20, 25 or 50", h: "Change the score to a fraction out of 100.", g() {
      const d = pick([20, 25, 50, 10]), n = R(Math.ceil(d / 2), d - 1), nm = pick(NAMES);
      return { p: [`${nm} scores ${n} out of ${d} in a test.`, `What is ${nm}'s score as a percentage?`], a: fill([B((n * 100) / d, 2), "%"]), steps: [`${n} out of ${d} is ${n}/${d}.`, `Multiply the top and bottom by ${100 / d}: ${(n * 100) / d}/100.`, `The score is ${(n * 100) / d}%.`], ans: `${(n * 100) / d}%` };
    } },
  ],
});


/* Year 6: Converting units; Area, perimeter and volume; Statistics; Shape; Position and direction */
function polyAngles(pts, labs, col = C.sky, maxw = 360) { // a polygon with a label inside each corner
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), gx = sum(xs) / pts.length, gy = sum(ys) / pts.length, x0 = Math.min(...xs) - 30, y0 = Math.min(...ys) - 30, W = Math.max(...xs) - Math.min(...xs) + 60, H = Math.max(...ys) - Math.min(...ys) + 60;
  let s = `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${col}" fill-opacity=".55" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/>`;
  pts.forEach((p, i) => { if (!labs[i]) return; const dx = gx - p[0], dy = gy - p[1], L = Math.hypot(dx, dy) || 1, r = Math.min(62, L * 0.45); s += tx(p[0] + (dx / L) * r, p[1] + (dy / L) * r + 9, labs[i], 25); });
  return `<svg viewBox="${x0} ${y0} ${W} ${H}" role="img" aria-label="A shape with its angles labelled" style="width:100%;max-width:${Math.round(Math.min(maxw, W * 1.15))}px;margin:0 auto;display:block">${s}</svg>`;
}
function triPts(a, b) { // a triangle with angle a at the bottom left and angle b at the bottom right
  const rad = Math.PI / 180, AC = (340 * Math.sin(b * rad)) / Math.sin((a + b) * rad), h = AC * Math.sin(a * rad), k = Math.min(1, 250 / h);
  return [[0, 0], [340 * k, 0], [AC * Math.cos(a * rad) * k, -h * k]];
}
const dash = (x1, y1, x2, y2) => ln(x1, y1, x2, y2, "var(--ink)", 3, 'stroke-dasharray="9 7"');
function triArea(b, h, col) { const W = 280, H = 170, ax = pick([60, 110, 200]); return polyLab([[0, H], [W, H], [ax, 0]], [`${b} cm`, null, null], col, 380, dash(ax, 0, ax, H) + tx(ax + (ax > 150 ? -46 : 46), H / 2 + 24, `${h} cm`, 26)); }
function paraArea(b, h, col) { const W = 250, H = 150, s = 70; return polyLab([[s, 0], [W + s, 0], [W, H], [0, H]], [null, null, `${b} cm`, null], col, 400, dash(s, 0, s, H) + tx(s + 48, H / 2 + 10, `${h} cm`, 26)); }
function cuboidLab(l, w, h) { // a cuboid with its three lengths labelled
  const s = poly([[40, 90], [250, 90], [250, 220], [40, 220]], C.sky) + poly([[40, 90], [100, 40], [310, 40], [250, 90]], "#BFE3F3") + poly([[250, 90], [310, 40], [310, 170], [250, 220]], "#5FAFD6");
  return svg(420, 270, s + tx(145, 252, `${l} cm`, 26) + tx(336, 214, `${w} cm`, 26, "var(--ink)", "start") + tx(360, 110, `${h} cm`, 26, "var(--ink)", "start"), "A cuboid with its lengths labelled", 380);
}
function circlePic(t, isD) { return svg(260, 260, `<circle cx="130" cy="130" r="110" fill="${C.sun}" fill-opacity=".5" stroke="var(--ink)" stroke-width="4"/><circle cx="130" cy="130" r="5" fill="${INK}"/>` + ln(isD ? 20 : 130, 130, 240, 130, C.coral, 5) + tx(isD ? 130 : 186, 118, t, 26), "A circle", 230); }
const NETS_OK = [[[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]], [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [1, 3]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]]];
const NETS_NO = [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [2, 1]], [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]], [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]];
const netPic = (cells, col) => sqGrid(cellsW(cells), cellsH(cells), [{ cells, col }], 150);
const Q4 = () => [pick([-1, 1]) * R(1, 5), pick([-1, 1]) * R(1, 5)];
const g4 = (o) => coordGrid({ min: -5, max: 5, ...o });

addTest({
  id: "converting-units", o: 5, name: "Converting units",
  blurb: "Metric measures with decimals, miles and kilometres, and imperial measures.",
  skills: [
    { n: "Metric conversions", d: "Kilometres, kilograms and litres", h: "× 1,000 to change km to m, kg to g or litres to ml. ÷ 1,000 to go back.", g() {
      const a = R(12, 98) / 10, b = R(105, 995) * 10, c = R(2, 9) + pick([0.25, 0.5, 0.75, 0.05]);
      return { p: ["Complete the conversions."], a: fill([`${a} km =`, BX(Math.round(a * 1000)), "m"], [`${nf(b)} g =`, D2(b / 1000), "kg"], [`${c} litres =`, BX(Math.round(c * 1000)), "ml"]), steps: [`${a} × 1,000 = ${nf(Math.round(a * 1000))} m.`, `${nf(b)} ÷ 1,000 = ${dp(b / 1000, 3)} kg.`, `${c} × 1,000 = ${nf(Math.round(c * 1000))} ml.`], ans: `${nf(Math.round(a * 1000))} m, ${dp(b / 1000, 3)} kg and ${nf(Math.round(c * 1000))} ml` };
    } },
    { n: "Millimetres, centimetres and metres", d: "Convert lengths", h: "10 mm = 1 cm. 100 cm = 1 m. 1,000 mm = 1 m.", g() {
      const a = R(12, 98) / 10, b = R(105, 395), c = R(11, 49) / 10;
      return { p: ["Complete the conversions."], a: fill([`${a} cm =`, B(Math.round(a * 10), 3), "mm"], [`${b} cm =`, D2(b / 100), "m"], [`${c} m =`, BX(Math.round(c * 1000)), "mm"]), steps: [`${a} × 10 = ${Math.round(a * 10)} mm.`, `${b} ÷ 100 = ${b / 100} m.`, `${c} × 1,000 = ${nf(Math.round(c * 1000))} mm.`], ans: `${Math.round(a * 10)} mm, ${b / 100} m and ${nf(Math.round(c * 1000))} mm` };
    } },
    { n: "Miles and kilometres", d: "5 miles ≈ 8 km", h: "Work out how many lots of 5 miles (or 8 km) there are.", g() {
      const k = R(2, 9), j = pick(range(2, 12).filter((x) => x !== k));
      return { p: ["5 miles ≈ 8 kilometres", "Use this fact to complete the conversions."], a: fill([`${5 * k} miles ≈`, B(8 * k, 3), "km"], [`${8 * j} km ≈`, B(5 * j, 3), "miles"]), steps: [`${5 * k} miles is ${k} lots of 5 miles, so it is ${k} × 8 = ${8 * k} km.`, `${8 * j} km is ${j} lots of 8 km, so it is ${j} × 5 = ${5 * j} miles.`], ans: `${8 * k} km and ${5 * j} miles` };
    } },
    { n: "Imperial measures", d: "Feet, inches, pounds and ounces", h: "Use the facts given. Multiply to change to the smaller unit.", g() {
      const f = R(3, 9), i = R(1, 11), lb = R(2, 6), st = R(2, 9);
      return { p: ["1 foot = 12 inches", "1 pound = 16 ounces", "1 stone = 14 pounds", "Complete the conversions."], a: fill([`${f} feet ${i} inches =`, B(f * 12 + i, 3), "inches"], [`${lb} pounds =`, B(lb * 16, 3), "ounces"], [`${st} stone =`, B(st * 14, 3), "pounds"]), steps: [`${f} × 12 = ${f * 12}, and ${f * 12} + ${i} = ${f * 12 + i} inches.`, `${lb} × 16 = ${lb * 16} ounces.`, `${st} × 14 = ${st * 14} pounds.`], ans: `${f * 12 + i} inches, ${lb * 16} ounces and ${st * 14} pounds` };
    } },
    { n: "Compare measures", d: "Use the signs", h: "Change both measures into the same unit first.", g() {
      const [bigU, smallU, k] = pick([["km", "m", 1000], ["kg", "g", 1000], ["litres", "ml", 1000], ["m", "cm", 100]]), v = R(11, 89) / 10, base = Math.round(v * k), y = base + pick([0, k / 10, -k / 10, k / 100, -k / 100]) * pick([1, 5]);
      return { p: ["Which sign compares the measures?"], pic: big(`${v} ${bigU} &nbsp;○&nbsp; ${nf(y)} ${smallU}`), a: cmp(base, y), steps: [`${v} ${bigU} = ${nf(base)} ${smallU}.`, `${nf(base)} is ${cmpWord(base, y)} ${nf(y)}.`] };
    } },
    { n: "Measure problems", d: "Litres and millilitres", h: "Change litres to millilitres first. Then multiply and subtract.", g() {
      const nm = pick(NAMES), L = pick([1.5, 2, 2.5, 3]), n = R(4, 8), cupMl = pick([125, 150, 175, 200, 250].filter((x) => x * n < L * 1000));
      return { p: [`${nm} has a ${L}-litre bottle of juice.`, `${nm} pours ${n} glasses. Each glass holds ${cupMl} ml.`, "How much juice is left in the bottle?"], a: fill([B(L * 1000 - n * cupMl, 4), "ml"]), steps: [`${L} litres = ${nf(L * 1000)} ml.`, `${n} × ${cupMl} = ${nf(n * cupMl)} ml poured.`, `${nf(L * 1000)} − ${nf(n * cupMl)} = ${nf(L * 1000 - n * cupMl)} ml.`], ans: `${nf(L * 1000 - n * cupMl)} ml` };
    } },
    { n: "Add mixed units", d: "Kilograms and grams", h: "Change the grams to kilograms (or the other way) so the units match.", g() {
      const a = R(12, 48) / 10, g = R(2, 9) * 100 + pick([0, 50]);
      return { p: [`A parcel has a mass of ${a} kg.`, `A second parcel has a mass of ${g} g.`, "What is the total mass in kilograms?"], a: fill([D2(a + g / 1000), "kg"]), steps: [`${g} g = ${g / 1000} kg.`, `${a} + ${g / 1000} = ${dp(a + g / 1000, 3)}.`, `The total mass is ${dp(a + g / 1000, 3)} kg.`], ans: `${dp(a + g / 1000, 3)} kg` };
    } },
    { n: "Units of time", d: "Hours, minutes and seconds", h: "60 seconds = 1 minute. 60 minutes = 1 hour. 24 hours = 1 day.", g() {
      const m = R(2, 4) * 60 + R(5, 55), d = R(2, 6), s = R(3, 9);
      return { p: ["Complete the conversions."], a: fill([`${m} minutes =`, B(Math.floor(m / 60), 1), "hours", B(m % 60, 2), "minutes"], [`${d} days =`, B(d * 24, 3), "hours"], [`${s} minutes =`, B(s * 60, 3), "seconds"]), steps: [`${m} ÷ 60 = ${Math.floor(m / 60)} remainder ${m % 60}, so ${Math.floor(m / 60)} hours ${m % 60} minutes.`, `${d} × 24 = ${d * 24} hours.`, `${s} × 60 = ${s * 60} seconds.`], ans: `${Math.floor(m / 60)} hours ${m % 60} minutes, ${d * 24} hours and ${s * 60} seconds` };
    } },
  ],
});

addTest({
  id: "area-perimeter-volume", o: 10, name: "Area, perimeter and volume",
  blurb: "Areas of rectangles, triangles and parallelograms, and the volume of cuboids.",
  skills: [
    { n: "Shapes with the same area", d: "Length × width", h: "Work out the area of each rectangle. Pick the ones that match.", g() {
      const A = pick([24, 36, 48, 30, 40]), prs = factorsOf(A).filter((x) => x > 1 && x * x <= A).map((x) => [x, A / x]), good = sample(prs, 2), bad = sample(prs, 2).map(([x, y]) => [x + 1, y]).concat([[good[0][0], good[0][1] + 2]]).slice(0, 2), opts = shuffle([...good, ...bad]);
      return { p: [`Which of these rectangles have an area of ${A} cm²?`], a: picks(opts.map(([x, y]) => `${x} cm by ${y} cm`), opts.map(([x, y], i) => (x * y === A ? i : -1)).filter((i) => i >= 0), 2), steps: ["Area of a rectangle = length × width.", opts.map(([x, y]) => `${x} × ${y} = ${x * y}`).join(", ") + ".", `${opts.filter(([x, y]) => x * y === A).map(([x, y]) => `${x} cm by ${y} cm`).join(" and ")} ${opts.filter(([x, y]) => x * y === A).length > 1 ? "have" : "has"} an area of ${A} cm².`], ans: opts.filter(([x, y]) => x * y === A).map(([x, y]) => `${x} cm by ${y} cm`).join(" and ") };
    } },
    { n: "Area of a triangle", d: "Half of base × height", h: "Multiply the base by the perpendicular height. Then halve it.", g() {
      const b = R(3, 12) * 2, h = R(3, 12);
      return { p: ["Work out the area of the triangle."], pic: triArea(b, h, pick(PAL6)), a: fill([B((b * h) / 2, 3), "cm²"]), steps: ["Area of a triangle = base × height ÷ 2.", `${b} × ${h} = ${b * h}.`, `${b * h} ÷ 2 = ${(b * h) / 2} cm².`], ans: `${(b * h) / 2} cm²` };
    } },
    { n: "Area of a parallelogram", d: "Base × perpendicular height", h: "Multiply the base by the perpendicular height. Do not use the sloping side.", g() {
      const b = R(5, 14), h = R(3, 9);
      return { p: ["Work out the area of the parallelogram."], pic: paraArea(b, h, pick(PAL6)), a: fill([B(b * h, 3), "cm²"]), steps: ["Area of a parallelogram = base × perpendicular height.", `${b} × ${h} = ${b * h}.`, `The area is ${b * h} cm².`], ans: `${b * h} cm²` };
    } },
    { n: "Volume of a cuboid", d: "Length × width × height", h: "Multiply the length, the width and the height. Volume is measured in cubic units.", g() {
      const l = R(4, 12), w = R(2, 6), h = R(2, 8);
      return { p: ["Work out the volume of the cuboid."], pic: cuboidLab(l, w, h), a: fill([B(l * w * h, 3), "cm³"]), steps: ["Volume of a cuboid = length × width × height.", `${l} × ${w} = ${l * w}.`, `${l * w} × ${h} = ${l * w * h} cm³.`], ans: `${l * w * h} cm³` };
    } },
    { n: "Missing lengths", d: "Work back from the volume", h: "Multiply the two lengths you know. Divide the volume by that number.", g() {
      const l = R(4, 10), w = R(2, 6), h = R(2, 9);
      return { p: [`A cuboid has a volume of ${l * w * h} cm³`, `It is ${l} cm long and ${w} cm wide.`, "How tall is the cuboid?"], pic: cuboidLab(l, w, "?"), a: fill([B(h, 2), "cm"]), steps: [`${l} × ${w} = ${l * w}.`, `${l * w} × height = ${l * w * h}.`, `${l * w * h} ÷ ${l * w} = ${h} cm.`], ans: `${h} cm` };
    } },
    { n: "Area and perimeter", d: "Find the missing side first", h: "Divide the area by the side you know. Then add up all four sides.", g() {
      const a = R(3, 9), b = R(a + 1, 14);
      return { p: [`A rectangle has an area of ${a * b} cm²`, `One side is ${a} cm long.`, "What is the perimeter of the rectangle?"], pic: rectLab(b * 22, a * 22, "?", `${a} cm`, pick(PAL6), b * 22 + 180), a: fill([B(2 * (a + b), 2), "cm"]), steps: [`The other side is ${a * b} ÷ ${a} = ${b} cm.`, `Perimeter = ${a} + ${b} + ${a} + ${b}.`, `The perimeter is ${2 * (a + b)} cm.`], ans: `${2 * (a + b)} cm` };
    } },
    { n: "Compound shapes", d: "Split into rectangles", h: "Split the shape into two rectangles. Find each area and add.", g() {
      const W = R(8, 14), H = R(6, 10), a = R(2, W - 3), b = R(2, H - 3), k = 20, pts = [[0, 0], [(W - a) * k, 0], [(W - a) * k, b * k], [W * k, b * k], [W * k, H * k], [0, H * k]];
      return { p: ["Work out the area and the perimeter of the shape."], pic: polyLab(pts, [`${W - a} m`, `${b} m`, null, null, `${W} m`, `${H} m`], pick(PAL6), 380), a: fill(["Area:", B(W * H - a * b, 3), "m²"], ["Perimeter:", B(2 * (W + H), 2), "m"]), steps: [`Split it into ${W - a} m by ${b} m and ${W} m by ${H - b} m.`, `${(W - a) * b} + ${W * (H - b)} = ${W * H - a * b} m².`, `The perimeter is the same as a ${W} m by ${H} m rectangle: ${2 * (W + H)} m.`], ans: `${W * H - a * b} m² and ${2 * (W + H)} m` };
    } },
    { n: "Volume problems", d: "Compare two cuboids", h: "Work out both volumes. Then find the difference.", g() {
      const A = [R(5, 10), R(3, 6), R(2, 5)], s = R(3, 6), va = A[0] * A[1] * A[2], vb = s ** 3;
      return { p: [`A cuboid measures ${A[0]} cm by ${A[1]} cm by ${A[2]} cm.`, `A cube has sides of ${s} cm.`, "What is the difference between their volumes?"], a: fill([B(Math.abs(va - vb), 3), "cm³"]), steps: [`Cuboid: ${A[0]} × ${A[1]} × ${A[2]} = ${va} cm³.`, `Cube: ${s} × ${s} × ${s} = ${vb} cm³.`, `${Math.max(va, vb)} − ${Math.min(va, vb)} = ${Math.abs(va - vb)} cm³.`], ans: `${Math.abs(va - vb)} cm³` };
    } },
  ],
});

const PIEF = [[[1, 2], [1, 4], [1, 4]], [[1, 2], [1, 4], [1, 8], [1, 8]], [[1, 4], [1, 4], [1, 4], [1, 4]], [[1, 2], [1, 8], [1, 8], [1, 4]]];
const PIEN = ["Apple", "Banana", "Grapes", "Orange", "Pear", "Melon"];
addTest({
  id: "statistics", o: 11, name: "Statistics",
  blurb: "Line graphs, pie charts, circles and the mean.",
  skills: [
    { n: "Line graphs", d: "Read between the lines", h: "Read both values carefully. Each small line on the scale is worth 1.", g() {
      const wk = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"], ys = [R(2, 5)];
      for (let i = 1; i < 6; i++) ys.push(ys[i - 1] + R(1, 4));
      const [i, j] = sample(range(0, 5), 2).sort((a, b) => a - b);
      return { p: ["The line graph shows the height of a sunflower.", `How much did the sunflower grow between ${wk[i].toLowerCase()} and ${wk[j].toLowerCase()}?`], pic: lineGraph(wk, ys, { ymin: 0, ymax: Math.ceil((ys[5] + 1) / 5) * 5, ystep: 5, minor: 1, xt: "", yt: "Height (cm)" }), a: fill([B(ys[j] - ys[i], 2), "cm"]), steps: [`In ${wk[i].toLowerCase()} the height was ${ys[i]} cm.`, `In ${wk[j].toLowerCase()} the height was ${ys[j]} cm.`, `${ys[j]} − ${ys[i]} = ${ys[j] - ys[i]} cm.`], ans: `${ys[j] - ys[i]} cm` };
    } },
    { n: "Pie charts with fractions", d: "A fraction of the total", h: "Work out what fraction of the circle the sector is. Find that fraction of the total.", g() {
      const fs = pick(PIEF), names = sample(PIEN, fs.length), tot = pick([24, 48, 72, 96, 120]), k = R(0, fs.length - 1);
      return { p: [`The pie chart shows the favourite fruit of ${tot} children.`, `How many children chose ${names[k].toLowerCase()}?`], pic: pieChart(fs.map(([n, d], i) => [names[i], n / d])), a: fill([B(tot / fs[k][1], 2), "children"]), steps: [`The ${names[k].toLowerCase()} sector is 1/${fs[k][1]} of the circle.`, `1/${fs[k][1]} of ${tot} = ${tot} ÷ ${fs[k][1]}.`, `${tot / fs[k][1]} children chose ${names[k].toLowerCase()}.`], ans: `${tot / fs[k][1]} children` };
    } },
    { n: "Pie charts with percentages", d: "A percentage of the total", h: "Find 10% first. Use it to work out the percentage you need.", g() {
      const pcs = pick([[50, 30, 20], [40, 35, 25], [45, 30, 15, 10], [60, 25, 15], [35, 30, 20, 15]]), names = sample(["Walk", "Car", "Bus", "Bike", "Train"], pcs.length), tot = pick([200, 400, 600, 800]), k = R(0, pcs.length - 1);
      return { p: [`The pie chart shows how ${tot} children travel to school.`, `How many children travel by ${names[k].toLowerCase()}?`.replace("by walk", "on foot")], pic: pieChart(pcs.map((p, i) => [`${names[i]}|${p}%`, p / 100])), a: fill([B((tot * pcs[k]) / 100, 3), "children"]), steps: [`${names[k]} is ${pcs[k]}% of the chart.`, `10% of ${tot} is ${tot / 10}, and 1% is ${tot / 100}.`, `${pcs[k]}% of ${tot} is ${(tot * pcs[k]) / 100}.`], ans: `${(tot * pcs[k]) / 100} children` };
    } },
    { n: "Compare sectors", d: "How many more?", h: "Work out the number for each sector. Then subtract.", g() {
      const fs = pick([PIEF[0], PIEF[1], PIEF[3]]), names = sample(PIEN, fs.length), tot = pick([24, 48, 72, 96]), big1 = 0, k = R(1, fs.length - 1);
      return { p: [`The pie chart shows the favourite fruit of ${tot} children.`, `How many more children chose ${names[big1].toLowerCase()} than ${names[k].toLowerCase()}?`], pic: pieChart(fs.map(([n, d], i) => [names[i], n / d])), a: fill([B(tot / fs[big1][1] - tot / fs[k][1], 2), "children"]), steps: [`${names[big1]}: 1/${fs[big1][1]} of ${tot} = ${tot / fs[big1][1]}.`, `${names[k]}: 1/${fs[k][1]} of ${tot} = ${tot / fs[k][1]}.`, `${tot / fs[big1][1]} − ${tot / fs[k][1]} = ${tot / fs[big1][1] - tot / fs[k][1]}.`], ans: `${tot / fs[big1][1] - tot / fs[k][1]} children` };
    } },
    { n: "The mean", d: "Add, then divide", h: "Add all the numbers. Divide the total by how many numbers there are.", g() {
      const n = pick([4, 5]), m = R(5, 14);
      let v;
      do { v = range(1, n - 1).map(() => m + R(-4, 4)); v.push(m * n - sum(v)); } while (v[n - 1] < 1 || v[n - 1] > m + 8);
      v = shuffle(v);
      return { p: ["Work out the mean of these numbers.", v.join(", ")], a: fill([B(m, 2)]), steps: [`Add the numbers: ${v.join(" + ")} = ${m * n}.`, `There are ${n} numbers.`, `${m * n} ÷ ${n} = ${m}.`] };
    } },
    { n: "Find the total from the mean", d: "Mean × how many", h: "Multiply the mean by the number of values to find the total.", g() {
      const nm = pick(NAMES), n = pick([4, 5, 6]), m = R(6, 15);
      return { p: [`${nm} plays ${n} games.`, `${nm}'s mean score is ${m} points.`, `How many points does ${nm} score altogether?`], a: fill([B(m * n, 3), "points"]), steps: ["Mean = total ÷ number of values.", "So total = mean × number of values.", `${m} × ${n} = ${m * n} points.`], ans: `${m * n} points` };
    } },
    { n: "Missing value from the mean", d: "Work out the total first", h: "Find the total using the mean. Subtract the values you know.", g() {
      const m = R(6, 14);
      let v;
      do { v = [m + R(-4, 4), m + R(-4, 4), m + R(-4, 4)]; } while (4 * m - sum(v) < 1);
      return { p: [`The mean of four numbers is ${m}`, `Three of the numbers are ${v.join(", ")}`, "What is the fourth number?"], a: fill([B(4 * m - sum(v), 2)]), steps: [`The total of the four numbers is 4 × ${m} = ${4 * m}.`, `The three numbers add up to ${sum(v)}.`, `${4 * m} − ${sum(v)} = ${4 * m - sum(v)}.`] };
    } },
    { n: "Circles", d: "Radius and diameter", h: "The diameter goes all the way across. It is twice the radius.", g() {
      const r = R(3, 24), isD = Math.random() < 0.5;
      return { p: [isD ? `The diameter of the circle is ${2 * r} cm.` : `The radius of the circle is ${r} cm.`, isD ? "What is the radius?" : "What is the diameter?"], pic: circlePic(isD ? `${2 * r} cm` : `${r} cm`, isD), a: fill([B(isD ? r : 2 * r, 2), "cm"]), steps: ["The diameter is twice the radius.", isD ? `${2 * r} ÷ 2 = ${r}.` : `${r} × 2 = ${2 * r}.`, `The ${isD ? "radius" : "diameter"} is ${isD ? r : 2 * r} cm.`], ans: `${isD ? r : 2 * r} cm` };
    } },
  ],
});

addTest({
  id: "shape", o: 12, name: "Shape",
  blurb: "Measuring and calculating angles, angles in triangles and polygons, and nets.",
  skills: [
    { n: "Measure angles", d: "Use a protractor", h: "Start at 0 on the line along the bottom. Follow that scale round to the other arm.", g() {
      const deg = pick(range(4, 33).filter((x) => x !== 18)) * 5, flip = Math.random() < 0.5;
      return { p: ["Use the protractor to measure the angle."], pic: protractor(deg, flip), a: fill([B(deg, 3), "°"]), steps: ["One arm of the angle is on a 0 line.", "Follow the scale that starts at that 0 round to the other arm.", `The angle is ${deg}°.`], ans: `${deg}°` };
    } },
    { n: "Angles on a line and at a point", d: "180° and 360°", h: "Angles on a straight line add up to 180°. Angles around a point add up to 360°.", g() {
      if (Math.random() < 0.5) { const a = R(7, 20) * 5, b = R(6, Math.floor((150 - a) / 5)) * 5, c = 180 - a - b; return { p: ["Work out the size of the unknown angle."], pic: raysPic([a, b, c], [`${a}°`, "?", `${c}°`]), a: fill([B(b, 3), "°"]), steps: ["Angles on a straight line add up to 180°.", `${a} + ${c} = ${a + c}.`, `180 − ${a + c} = ${b}°.`], ans: `${b}°` }; }
      const a = R(14, 24) * 5, b = R(14, 24) * 5, c = R(10, 18) * 5, d = 360 - a - b - c;
      return { p: ["Work out the size of the unknown angle."], pic: raysPic([a, b, c, d], [`${a}°`, `${b}°`, `${c}°`, "?"]), a: fill([B(d, 3), "°"]), steps: ["Angles around a point add up to 360°.", `${a} + ${b} + ${c} = ${a + b + c}.`, `360 − ${a + b + c} = ${d}°.`], ans: `${d}°` };
    } },
    { n: "Vertically opposite angles", d: "Where two lines cross", h: "Vertically opposite angles are equal. Angles on a straight line add up to 180°.", g() {
      const a = pick(range(7, 29).filter((x) => x !== 18)) * 5;
      return { p: ["Two straight lines cross.", "Work out the sizes of angles x and y."], pic: raysPic([a, 180 - a, a, 180 - a], [`${a}°`, "y", "x", ""]), a: fill(["x =", B(a, 3), "°"], ["y =", B(180 - a, 3), "°"]), steps: [`x is vertically opposite the ${a}° angle, so x = ${a}°.`, `y is on a straight line with ${a}°.`, `y = 180 − ${a} = ${180 - a}°.`], ans: `x = ${a}° and y = ${180 - a}°` };
    } },
    { n: "Angles in a triangle", d: "They add up to 180°", h: "Add the two angles you know. Subtract from 180°.", g() {
      const a = R(7, 14) * 5, b = R(7, Math.min(14, Math.floor((150 - a) / 5))) * 5, c = 180 - a - b;
      return { p: ["Work out the size of the unknown angle."], pic: polyAngles(triPts(a, b), [`${a}°`, `${b}°`, "?"], pick(PAL6)), a: fill([B(c, 3), "°"]), steps: ["Angles in a triangle add up to 180°.", `${a} + ${b} = ${a + b}.`, `180 − ${a + b} = ${c}°.`], ans: `${c}°` };
    } },
    { n: "Isosceles triangles", d: "Two equal angles", h: "An isosceles triangle has two equal angles. Subtract the angle you know from 180°, then halve.", g() {
      const base = R(6, 13) * 5, top = 180 - 2 * base, askBase = Math.random() < 0.5;
      return { p: ["This triangle is isosceles. The two bottom angles are equal.", askBase ? "Work out the size of angle x." : "Work out the size of angle y."], pic: polyAngles(triPts(base, base), askBase ? ["x", "x", `${top}°`] : [`${base}°`, "", "y"], pick(PAL6)), a: fill([B(askBase ? base : top, 3), "°"]), steps: askBase ? [`The three angles add up to 180°, so the two equal angles add up to 180 − ${top} = ${2 * base}.`, `${2 * base} ÷ 2 = ${base}.`, `x = ${base}°.`] : [`The two bottom angles are equal, so both are ${base}°.`, `${base} + ${base} = ${2 * base}.`, `y = 180 − ${2 * base} = ${top}°.`], ans: `${askBase ? base : top}°` };
    } },
    { n: "Angles in a quadrilateral", d: "They add up to 360°", h: "Add the three angles you know. Subtract from 360°.", g() {
      const a = R(14, 22) * 5, b = R(14, 22) * 5, c = R(14, 22) * 5, d = 360 - a - b - c;
      return { p: ["Work out the size of the unknown angle.", "The diagram is not drawn accurately."], pic: polyAngles([[30, 40], [300, 20], [340, 210], [70, 230]], [`${a}°`, `${b}°`, `${c}°`, "?"], pick(PAL6)), a: fill([B(d, 3), "°"]), steps: ["Angles in a quadrilateral add up to 360°.", `${a} + ${b} + ${c} = ${a + b + c}.`, `360 − ${a + b + c} = ${d}°.`], ans: `${d}°` };
    } },
    { n: "Angles in polygons", d: "Split into triangles", h: "A polygon with n sides splits into n − 2 triangles. Each triangle has 180°.", g() {
      const [n, nm] = pick([[5, "pentagon"], [6, "hexagon"], [8, "octagon"]]), pts = regular(n, 130, 130, 110), tot = (n - 2) * 180;
      return { p: [`The ${nm} is split into triangles.`, "Complete the sentences."], pic: svg(260, 260, poly(pts, C.sun) + range(2, n - 2).map((i) => dash(pts[0][0], pts[0][1], pts[i][0], pts[i][1])).join(""), "A polygon split into triangles", 240), a: fill(["Number of triangles:", B(n - 2, 1)], ["Sum of the interior angles:", B(tot, 4), "°"], [`Each angle of a regular ${nm}:`, B(tot / n, 3), "°"]), steps: [`${cap(an(nm))} has ${n} sides, so it splits into ${n} − 2 = ${n - 2} triangles.`, `${n - 2} × 180 = ${tot}°.`, `${tot} ÷ ${n} = ${tot / n}°.`], ans: `${n - 2} triangles, ${nf(tot)}° and ${tot / n}°` };
    } },
    { n: "Nets of a cube", d: "Which one folds up?", h: "A cube has 6 square faces. Imagine folding the net. No two squares can land on the same face.", g() {
      const ok = pick(NETS_OK), items = shuffle([[ok, true], ...sample(NETS_NO, 3).map((x) => [x, false])]), k = items.findIndex((x) => x[1]);
      return { p: ["Which of these is a net of a cube?"], pic: lettered(items.map(([c], i) => netPic(c, PAL6[i])), 150), a: choice(["A", "B", "C", "D"], k, 4), steps: ["A net of a cube has 6 squares that fold up without overlapping.", "A block of 4 squares, or more than 4 in a row, cannot fold into a cube.", `Net ${"ABCD"[k]} folds to make a cube.`], ans: "ABCD"[k] };
    } },
  ],
});

addTest({
  id: "position-direction", o: 13, name: "Position and direction",
  blurb: "Coordinates in all four quadrants, translations and reflections.",
  skills: [
    { n: "The four quadrants", d: "Read coordinates", h: "Read along the x-axis first, then the y-axis. Left and down are negative.", g() {
      let pts;
      do { pts = [[R(1, 5), R(1, 5)], [-R(1, 5), R(1, 5)], [pick([-1, 1]) * R(1, 5), -R(1, 5)]]; } while (pts.some((p, i) => pts.some((q, j) => i < j && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 3)));
      pts = shuffle(pts);
      return { p: ["Write the coordinates of each point."], pic: g4({ pts: pts.map((p, i) => [p[0], p[1], "ABC"[i], PAL6[i]]) }), a: fill(...pts.map((p, i) => coRow("ABC"[i], p))), steps: pts.map((p, i) => `${"ABC"[i]}: ${Math.abs(p[0])} ${p[0] < 0 ? "left" : "right"} and ${Math.abs(p[1])} ${p[1] < 0 ? "down" : "up"}, so ${co(p)}.`), ans: pts.map((p, i) => `${"ABC"[i]} ${co(p)}`).join(", ") };
    } },
    { n: "Which quadrant?", d: "Signs of the coordinates", h: "First quadrant: both positive. Second: x negative. Third: both negative. Fourth: y negative.", g() {
      const p = Q4(), q = p[0] > 0 ? (p[1] > 0 ? 0 : 3) : p[1] > 0 ? 1 : 2, opts = ["first", "second", "third", "fourth"];
      return { p: [`In which quadrant is the point ${co(p)}?`], pic: g4({ maxw: 330 }), a: choice(opts, q, 2), steps: [`The x-coordinate is ${p[0] > 0 ? "positive" : "negative"}, so the point is to the ${p[0] > 0 ? "right" : "left"} of the y-axis.`, `The y-coordinate is ${p[1] > 0 ? "positive" : "negative"}, so the point is ${p[1] > 0 ? "above" : "below"} the x-axis.`, `That is the ${opts[q]} quadrant.`], ans: `${opts[q]} quadrant` };
    } },
    { n: "Complete a rectangle", d: "Find the missing vertex", h: "The missing corner lines up with one corner across and one corner up or down.", g() {
      const x1 = R(-5, -1), y1 = R(-5, -1), x2 = R(1, 5), y2 = R(1, 5), all = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], k = R(0, 3);
      return { p: ["Three vertices of a rectangle are plotted.", "What are the coordinates of the fourth vertex?"], pic: g4({ pts: all.filter((_, i) => i !== k).map((p) => [p[0], p[1], "", C.coral]) }), a: fill(coRow("", all[k])), steps: [`The vertical sides are at x = ${M(x1)} and x = ${x2}.`, `The horizontal sides are at y = ${M(y1)} and y = ${y2}.`, `The missing vertex is ${co(all[k])}.`], ans: co(all[k]) };
    } },
    { n: "Translate a point", d: "Across the axes", h: "Left and right change the x-coordinate. Up and down change the y-coordinate.", g() {
      let p, dx, dy;
      do { p = Q4(); dx = pick([-1, 1]) * R(2, 7); dy = pick([-1, 1]) * R(2, 7); } while (Math.abs(p[0] + dx) > 5 || Math.abs(p[1] + dy) > 5);
      const q = [p[0] + dx, p[1] + dy], hx = dx > 0 ? "right" : "left", vy = dy > 0 ? "up" : "down";
      return { p: [`Point A is translated ${Math.abs(dx)} squares ${hx} and ${Math.abs(dy)} squares ${vy}.`, "What are the coordinates of the new point?"], pic: g4({ pts: [[p[0], p[1], "A", C.coral]] }), a: fill(coRow("", q)), steps: [`A is at ${co(p)}.`, `${cap(hx)} ${Math.abs(dx)}: x = ${M(p[0])} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${M(q[0])}.`, `${cap(vy)} ${Math.abs(dy)}: y = ${M(p[1])} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${M(q[1])}. The point is ${co(q)}.`], ans: co(q) };
    } },
    { n: "Reflect a point", d: "In the x-axis or the y-axis", h: "Reflecting in the y-axis changes the sign of x. Reflecting in the x-axis changes the sign of y.", g() {
      const p = Q4(), inY = Math.random() < 0.5, q = inY ? [-p[0], p[1]] : [p[0], -p[1]];
      return { p: [`Point A is reflected in the ${inY ? "y" : "x"}-axis.`, "What are the coordinates of the reflected point?"], pic: g4({ pts: [[p[0], p[1], "A", C.coral]] }), a: fill(coRow("", q)), steps: [`A is at ${co(p)}.`, `A is ${sq(Math.abs(inY ? p[0] : p[1]))} from the ${inY ? "y" : "x"}-axis, so its reflection is ${sq(Math.abs(inY ? p[0] : p[1]))} on the other side.`, `Only the ${inY ? "x" : "y"}-coordinate changes sign: ${co(q)}.`], ans: co(q) };
    } },
    { n: "Reflect a shape", d: "Where does the vertex go?", h: "Each vertex moves straight across the mirror line. It stays the same distance from the line.", g() {
      const [, base] = pick(GSHAPES.slice(0, 3)), S = move(base, R(1, 5 - ptsW(base)), R(1, 5 - ptsH(base))), sx = pick([-1, 1]), sy = pick([-1, 1]), T = S.map(([x, y]) => [x * sx, y * sy]), inY = Math.random() < 0.5, k = R(0, T.length - 1), q = inY ? [-T[k][0], T[k][1]] : [T[k][0], -T[k][1]];
      return { p: [`The shape is reflected in the ${inY ? "y" : "x"}-axis.`, `Where does the vertex at ${co(T[k])} move to?`], pic: g4({ polys: [{ pts: T, col: C.sky }], pts: [[T[k][0], T[k][1], "", C.coral]] }), a: fill(coRow("", q)), steps: [`The vertex is ${sq(Math.abs(inY ? T[k][0] : T[k][1]))} from the ${inY ? "y" : "x"}-axis.`, `Its reflection is the same distance on the other side.`, `Only the ${inY ? "x" : "y"}-coordinate changes sign: ${co(q)}.`], ans: co(q) };
    } },
    { n: "Describe a translation", d: "From A to B", h: "Count how far across, then how far up or down.", g() {
      let p, q;
      do { p = Q4(); q = Q4(); } while (p[0] === q[0] || p[1] === q[1]);
      const dx = q[0] - p[0], dy = q[1] - p[1], dirs = ["left and up", "left and down", "right and up", "right and down"], dir = `${dx > 0 ? "right" : "left"} and ${dy > 0 ? "up" : "down"}`;
      return { p: ["Point A is translated to point B.", "Describe the translation."], pic: g4({ pts: [[p[0], p[1], "A", C.coral], [q[0], q[1], "B", C.sky]] }), a: fill(["Squares across:", B(Math.abs(dx), 2)], ["Squares up or down:", B(Math.abs(dy), 2)]), steps: [`A is at ${co(p)} and B is at ${co(q)}.`, `Across: from ${M(p[0])} to ${M(q[0])} is ${Math.abs(dx)} ${dx > 0 ? "right" : "left"}.`, `Up or down: from ${M(p[1])} to ${M(q[1])} is ${Math.abs(dy)} ${dy > 0 ? "up" : "down"}.`], ans: `${Math.abs(dx)} ${dx > 0 ? "right" : "left"} and ${Math.abs(dy)} ${dy > 0 ? "up" : "down"}` };
    } },
  ],
});

})();
MATHS.years.push({ year: 6, tests: TESTS.slice(from).sort((a, b) => a.o - b.o) }); }

MATHS.lib = { fr, range, sample };
})();
