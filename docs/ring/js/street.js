/* The street from straight above. Everything here is a function of the second: play, pull, jump and run backwards are the same thing. */
(() => {
'use strict';
const COL = { v: '#2FA8FF', shift: '#FFD94A', big: '#FF9A3C', girl: '#FF8570', medic: '#A9F5D3', red: '#FF0A2A', waiter: '#FFF0D8', street: '#C9BFD8', other: '#8C78B4' };
const SIX = ['v', 'shift', 'big', 'girl', 'medic', 'red'], CREW = ['v', 'shift', 'big', 'girl', 'medic'], BODIES = ['v', 'big', 'girl', 'medic'];
const TAU = Math.PI * 2, RAD = Math.PI / 180, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, q) => a + (b - a) * q;
const colour = id => COL[id] || (/^p\d|^e\d/.test(id) ? COL.other : COL.street);
function rnd(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

/* ---------- reading the record ---------- */
function open(k) {
  /* what flies faster than the record writes comes as single points: string them together */
  const J = []; for (const p of k) { const q = J[J.length - 1]; if (q && (p.length === 4 || q.one)) { const e = [0, 1, 2, 3].map(j => { let s = 0; for (let i = j; i < q.length; i += 4) s += q[i]; return s; }); if (p[0] - e[0] <= 4 && Math.hypot(p[1] - e[1], p[2] - e[2]) < 2600) { q.push(p[0] - e[0], p[1] - e[1], p[2] - e[2], p[3] - e[3], ...p.slice(4)); q.one = p.length === 4; continue; } } const c = p.slice(); c.one = p.length === 4; J.push(c); } k = J;
  return k.map(p => { const n = p.length >> 2, T = new Float32Array(n), A = new Float32Array(n), L = new Float32Array(n), Y = new Float32Array(n); let t = 0, a = 0, l = 0, y = 0;
    for (let i = 0; i < n; i++) { t += p[i * 4]; a += p[i * 4 + 1]; l += p[i * 4 + 2]; y += p[i * 4 + 3]; T[i] = t / 10; A[i] = a / 100; L[i] = l / 100; Y[i] = y; } return { T, A, L, Y, n, t0: T[0], t1: T[n - 1], c: 0 }; });
}
const seek = (p, t) => { let i = p.c; if (!(p.T[i] <= t && (i + 1 >= p.n || p.T[i + 1] >= t))) { let j = p.n - 1; i = 0; while (j - i > 1) { const h = (i + j) >> 1; if (p.T[h] <= t) i = h; else j = h; } p.c = i; } return i; };
function where(tr, t, o) {
  for (const p of tr) { if (t < p.t0 || t > p.t1) continue; const i = seek(p, t), j = Math.min(i + 1, p.n - 1), d = p.T[j] - p.T[i], q = d > 0 ? (t - p.T[i]) / d : 0;
    o = o || {}; o.a = mix(p.A[i], p.A[j], q); o.l = mix(p.L[i], p.L[j], q); o.yaw = mix(p.Y[i], p.Y[j], q); return o; }
  return null;
}
function now(list, t, none) { let x = none; for (const q of list) { if (q[0] > t) break; x = q[1]; } return x; }
function level(list, t) { let a = null; for (const q of list) { if (q[0] > t) return a ? mix(a[1], q[1], (t - a[0]) / (q[0] - a[0] || 1)) : 0; a = q; } return a ? a[1] : 0; }
function since(list, t) { let x = -1e9; for (const q of list) { if (q[0] > t) break; x = q[0]; } return t - x; }

function prepare(N) {
  if (N._ok) return N; N._ok = 1;
  for (const g of [N.people, N.machines]) for (const id in g) { g[id].id = id; g[id].tr = open(g[id].k); }
  for (const id in N.machines) { const m = N.machines[id]; m.blink = []; m.side = m.side || [[0, 'none']]; m.state = m.state || [[0, 'ok']]; }
  for (const h of N.hits || []) { const m = N.machines[h[2]]; if (h[1] === 'body' && m && now(m.side, h[0], 'none') === 'red' && N.people[h[3]]) m.blink.push(h[0]); }
  return N;
}
/* where something is that speaks, rings or carries */
function place(N, G, id, t) {
  if (!id) return null; let m;
  if (id === 'shift' || N.people[id]) { for (const q of N.inside || []) if (q[0] === id && q[1] === 'av' && q[2] <= t && t <= q[3]) return place(N, G, 'av', t); const p = N.people[id] && where(N.people[id].tr, t); if (p) return p; for (const q of N.inside || []) if (q[0] === id && q[2] <= t && t <= q[3]) return place(N, G, q[1], t); return null; }
  if (N.machines[id]) { const p = where(N.machines[id].tr, t); if (p && N.machines[id].h) p.h = level(N.machines[id].h, t); return p; }
  if (id === 'card') return cardAt(N, G, t);
  if (id === 'wrist') return place(N, G, 'big', t);
  if (id === 'call') return N.call ? { a: N.call.at[0], l: N.call.at[1] } : null;
  if (id === 'door') return { a: -20, l: 5.6 };
  if ((m = /^phone_(\w+)$/.exec(id))) return place(N, G, m[1], t);
  if (G.street.lamps[id]) return { a: G.street.lamps[id][0], l: G.street.lamps[id][1], h: 6 };
  for (const f of G.street.fix) if (f[0] === id) return { a: f[2], l: f[3] };
  if (id === 'vend90') return { a: -32.1, l: 5.4 };
  if (id === 'box' || N.things && N.things[id]) return thingAt(N, G, id, t);
  return null;
}
function held(N, G, list, t) { let x = null; for (const q of list) { if (q[0] > t) break; x = q; } if (!x) return null; return x[1] ? (x[1] === 'gone' ? null : place(N, G, x[1], t)) : { a: x[2], l: x[3], free: 1 }; }
const cardAt = (N, G, t) => N.card && N.card.hands ? held(N, G, N.card.hands, t) : null;
const thingAt = (N, G, id, t) => N.things && N.things[id] ? held(N, G, N.things[id].at, t) : null;

/* ---------- the houses, once ---------- */
let HOUSES = null;
function houses(G) {
  if (HOUSES) return HOUSES; HOUSES = []; let s = 7;
  for (const [a0, a1, l0, l1] of G.street.houses) { let a = a0; while (a < a1 - 1) { const r = rnd(++s); r(); let w = 9 + r() * 12; if (a1 - a - w < 8) w = a1 - a; const down = l0 > 0, h = 11 + r() * r() * 34 + (r() < .2 ? 10 : 0);
    const W = []; const cols = Math.max(2, Math.floor(w / 3.1)), rows = Math.floor((h - 4) / 3.5); for (let c = 0; c < cols; c++) for (let k = 0; k < rows; k++) if (r() < .2) W.push([a + (c + .5) * w / cols - .8, 4.2 + k * 3.5, r()]);
    HOUSES.push({ a0: a, a1: a + w, f: down ? l0 : l1, b: down ? l1 + 14 : l0 - 14, h, W, down, mid: a + w / 2, box: [r() * .5 + .1, r() * .4 + .2, r()], lamp: null }); a += w; } }
  for (const H of HOUSES) { let best = 1e9; for (const id in G.street.lamps) { const q = G.street.lamps[id], d = Math.abs(q[0] - H.mid) + (q[1] > -10 === H.down ? 0 : 60); if (d < best) { best = d; H.lamp = id; } } }
  return HOUSES;
}
const CUT = Array.from({ length: 9 }, (_, i) => { const r = rnd(40 + i); r(); return Array.from({ length: 9 }, (_, k) => { const w = k / 9 * TAU + r() * .4; const d = .78 + r() * .3; return [Math.cos(w) * d * 1.18, Math.sin(w) * d]; }); });
const BRUSH = Array.from({ length: 5 }, (_, i) => { const r = rnd(120 + i); r(); return Array.from({ length: 9 }, (_, k) => { const y = 3.4 + k * .85, w = (9 - k) * (.35 + r() * .5); return [-w / 2 + (r() - .5) * 3.4, y, w, .05 + r() * .13]; }); });
const STAR = Array.from({ length: 5 }, (_, i) => { const r = rnd(80 + i); r(); return Array.from({ length: 22 }, (_, k) => { const w = k / 22 * TAU; const d = k % 2 ? .28 + r() * .14 : .62 + r() * .6; return [Math.cos(w) * d, Math.sin(w) * d]; }); });

const glow = {};
function halo(c) { if (glow[c]) return glow[c]; const s = document.createElement('canvas'); s.width = s.height = 96; const x = s.getContext('2d'), g = x.createRadialGradient(48, 48, 2, 48, 48, 48); g.addColorStop(0, c + 'dd'); g.addColorStop(.22, c + '77'); g.addColorStop(.5, c + '22'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return glow[c] = s; }

/* ---------- outlines of machines, in metres, nose to +x ---------- */
const shapes = {};
function shape(m) {
  const L = m.size[0], W = m.size[1], key = m.kind + L + 'x' + W; if (shapes[key]) return shapes[key]; const p = new Path2D(), d = new Path2D(), x = L / 2, y = W / 2;
  if (m.kind === 'av') { p.moveTo(x, -.7); p.lineTo(x, .7); p.lineTo(x - 2.4, 1.6); p.lineTo(x - 3.2, y); p.lineTo(-x + 3, y); p.lineTo(-x + 2.6, 1.5); p.lineTo(-x, 1.2); p.lineTo(-x, -1.2); p.lineTo(-x + 2.6, -1.5); p.lineTo(-x + 3, -y); p.lineTo(x - 3.2, -y); p.lineTo(x - 2.4, -1.6); p.closePath(); d.rect(-1.6, -1.1, 3.4, 2.2); d.moveTo(x - 1.6, -.9); d.lineTo(x - 2.3, 0); d.lineTo(x - 1.6, .9); }
  else if (m.kind === 'truck') { p.rect(-x, -y, L - 2.7, W); p.moveTo(x - 2.4, -y + .1); p.lineTo(x - .3, -y + .1); p.lineTo(x, -y + .5); p.lineTo(x, y - .5); p.lineTo(x - .3, y - .1); p.lineTo(x - 2.4, y - .1); p.closePath(); for (let i = 1; i < 6; i++) { d.moveTo(-x + i * (L - 2.7) / 6, -y); d.lineTo(-x + i * (L - 2.7) / 6, y); } d.moveTo(x - .9, -y + .3); d.lineTo(x - .9, y - .3); }
  else { const n = m.kind === 'van' ? .25 : .5; p.moveTo(-x + .25, -y + .08); p.lineTo(x - .8, -y); p.lineTo(x - .1, -y + n); p.lineTo(x, 0); p.lineTo(x - .1, y - n); p.lineTo(x - .8, y); p.lineTo(-x + .25, y - .08); p.lineTo(-x, y - .45); p.lineTo(-x, -y + .45); p.closePath();
    d.moveTo(x * .42, -y + .3); d.lineTo(x * .3, 0); d.lineTo(x * .42, y - .3); d.moveTo(x * .1, -y + .42); d.lineTo(x * .06, y - .42); d.moveTo(-x * .52, -y + .4); d.lineTo(-x * .47, y - .4); d.moveTo(-x * .75, -y + .32); d.lineTo(-x * .7, y - .32); }
  return shapes[key] = { p, d, len: 2 * (L + W) };
}

class Street {
  constructor(canvas, N, G) { this.cv = canvas; this.x = canvas.getContext('2d', { alpha: false }); this.G = G; this.N = prepare(N); this.dpr = Math.min(devicePixelRatio || 1, 2); this.slow = 0; this.size(); }
  night(N) { this.N = prepare(N); }
  size() { const top = Math.min(devicePixelRatio || 1, 2); if (this.top !== top) this.dpr = this.top = top; const r = this.cv.getBoundingClientRect(); this.W = Math.max(1, r.width); this.H = Math.max(1, r.height); this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr); this.up = this.W < this.H * .82; }
  /* world to window. h = metres above the road */
  P(a, l, h) { const f = h ? this.Hc / (this.Hc - Math.min(h, this.Hc * (h > 60 ? .9 : .66))) : 1; return this.up ? [this.cx + (l - this.cl) * this.z * f, this.cy - (a - this.ca) * this.z * f] : [this.cx + (a - this.ca) * this.z * f, this.cy + (l - this.cl) * this.z * f]; }
  turn(yaw) { return this.up ? -yaw * RAD - Math.PI / 2 : -yaw * RAD; }
  poly(pts) { const x = this.x; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); }
  box(a0, a1, l0, l1, c) { const x = this.x, p = this.P(a0, l0), q = this.P(a1, l1); x.fillStyle = c; x.fillRect(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])); }
  seen(a, l, pad) { const p = this.P(a, l); return p[0] > -pad && p[1] > -pad && p[0] < this.W + pad && p[1] < this.H + pad; }

  draw(t, cam, o) {
    o = o || {}; const x = this.x, N = this.N, G = this.G, S = G.street, W = this.W, H = this.H, still = o.still;
    this.t = t; this.still = still; this.z = cam.z; this.ca = cam.a; this.cl = cam.l; this.cx = cam.x === undefined ? W / 2 : cam.x; this.cy = cam.y === undefined ? H / 2 : cam.y; this.Hc = Math.max(46, .66 * Math.max(W, H) / cam.z);
    this.tick = still ? 3 : Math.floor((o.clock === undefined ? performance.now() : o.clock) / 85);
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.lineJoin = 'round'; x.lineCap = 'round';
    x.fillStyle = '#07060A'; x.fillRect(0, 0, W, H);
    const lamps = N.whole ? S.lamps : null, quiet = N.silence && t >= N.silence[0] && t < N.silence[1];
    /* the ground */
    const vis = (this.up ? H : W) / cam.z, A0 = cam.a - vis * 1.1, A1 = cam.a + vis * 1.1;
    this.box(A0, A1, S.kerbs[0], 6, '#121016'); this.box(A0, A1, -28, S.kerbs[1], '#121016'); this.box(A0, A1, S.kerbs[1], S.kerbs[0], '#0A090D');
    if (o.nowalls) { this.box(A0, A1, 6, 40, '#07060A'); this.box(A0, A1, -60, -28, '#07060A'); }
    for (const [a0, a1] of [[-62, -48], [97, 120]]) this.box(a0, a1, -90, 60, '#0A090D');
    /* pools of light, cut as with a knife */
    let i = 0; if (lamps) for (const id in lamps) { const q = lamps[id], k = ++i; if (q[0] < A0 - 12 || q[0] > A1 + 12) continue; const s = this.lamp(q, t); if (s === 'off') continue; const into = q[1] > -10 ? -2.4 : 2.4;
      const [c1, c2] = quiet ? s === 'red' ? ['#1d060b', '#3c0a13'] : ['#17110a', '#2a1d0e'] : s === 'red' ? ['#560815', '#cf1028'] : s === 'gold' ? ['#2e2206', '#8a690d'] : t > 31 && t < 52 ? ['#0d1c2a', '#1f4660'] : ['#26160a', '#65390f'];
      if (s === 'gold') { const p = this.P(q[0], q[1] + into); x.fillStyle = quiet ? '#120d05' : '#1a1405'; x.strokeStyle = quiet ? '#7a6420' : '#FFD94A'; x.lineWidth = Math.max(1, cam.z * .09); x.beginPath(); x.arc(p[0], p[1], 5.6 * cam.z, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(p[0], p[1], 2.5 * cam.z, 0, TAU); x.stroke(); continue; }
      const cut = CUT[k % 9]; x.fillStyle = c1; this.poly(cut.map(c => this.P(q[0] + c[0] * 8.6, q[1] + into + c[1] * 6.6))); x.fill(); x.fillStyle = c2; this.poly(cut.map(c => this.P(q[0] + c[0] * 4, q[1] + into + c[1] * 3))); x.fill(); if (cam.z > 6) { x.strokeStyle = c2; const b = BRUSH[k % 5], far = into < 0 ? -1 : 1; for (const h of b) { const p = this.P(q[0] + h[0], q[1] + into + far * h[1]), e = this.P(q[0] + h[0] + h[2], q[1] + into + far * h[1]); x.lineWidth = h[3] * cam.z; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(e[0], e[1]); x.stroke(); } } }
    if (o.ride && cam.a > 150) this.roofs(A0, A1);
    /* lines on the road */
    x.strokeStyle = '#37313f'; x.lineWidth = Math.max(.8, cam.z * .09); x.beginPath(); for (const l of S.kerbs) for (const [a0, a1] of [[-200, -62], [-48, 97], [120, 190]]) { const p = this.P(a0, l), q = this.P(a1, l); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); } x.stroke();
    x.strokeStyle = '#544a2a'; x.lineWidth = Math.max(.7, cam.z * .1); x.setLineDash([cam.z * 2.4, cam.z * 3.6]); x.beginPath(); for (const l of [-5.7, -15.5]) { const p = this.P(-200, l), q = this.P(97, l), r = this.P(120, l), s = this.P(190, l); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.moveTo(r[0], r[1]); x.lineTo(s[0], s[1]); } x.stroke(); x.setLineDash([]);
    x.strokeStyle = '#4b4453'; x.lineWidth = Math.max(1.2, cam.z * .2); x.beginPath(); for (const [a0, a1, l] of S.rails) { const p = this.P(a0, l), q = this.P(a1, l); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); } x.stroke();
    /* four rows of yellow stripes at the big crossing */
    { const lit = N.card && t >= N.card.lit, c = lit ? '#FFC400' : '#6a5106', [a0, a1, l0, l1] = S.crossing; x.fillStyle = c; x.beginPath(); const bar = (p, q) => x.rect(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const alpha = o.cross === undefined ? 1 : o.cross; x.globalAlpha = alpha; if (alpha && a1 > A0 && a0 < A1) { for (let l = l0 + 1.4; l < l1 - 1; l += 2.1) { bar(this.P(a0 - 3.6, l), this.P(a0 + .4, l + 1.1)); bar(this.P(a1 - .4, l), this.P(a1 + 3.6, l + 1.1)); } for (let a = a0 + 1.6; a < a1 - 1; a += 2.1) { bar(this.P(a, l0 - 3), this.P(a + 1.1, l0 + 1)); bar(this.P(a, l1 - 1), this.P(a + 1.1, l1 + 3)); } } x.fill(); x.globalAlpha = 1; }
    /* things that stand on the pavement */
    x.lineWidth = Math.max(.8, cam.z * .06); for (const f of S.fix) { if (f[2] < A0 || f[2] > A1) continue; const br = N.whole && S.broken[f[0]] <= t; x.strokeStyle = br ? '#2b2530' : '#544c5e'; x.fillStyle = '#07060A'; const p = this.P(f[2] - f[4] / 2, f[3] - f[5] / 2), q = this.P(f[2] + f[4] / 2, f[3] + f[5] / 2), X = Math.min(p[0], q[0]), Y = Math.min(p[1], q[1]), w = Math.abs(q[0] - p[0]), h = Math.abs(q[1] - p[1]); x.beginPath(); if (br) { x.moveTo(X - 2, Y); x.lineTo(X + w * .6, Y + h); x.moveTo(X + w, Y - 1); x.lineTo(X + w * .3, Y + h * .7); x.moveTo(X + w * 1.2, Y + h); x.lineTo(X + w * .7, Y + h * .4); } else { x.rect(X, Y, w, h); x.fill(); } x.stroke(); }
    if (N.whole) this.pink(t);
    if (!o.nowalls) this.walls(t, A0, A1, lamps);
    if (lamps) for (const id in lamps) { const q = lamps[id]; if (q[0] < A0 || q[0] > A1) continue; const s = this.lamp(q, t); const b = this.P(q[0], q[1], 0), h = this.P(q[0], q[1] + (q[1] > -10 ? -1.6 : 1.6), 7); x.strokeStyle = '#3f3747'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(h[0], h[1]); x.stroke(); if (s === 'off') continue; x.fillStyle = s === 'red' ? '#ff5464' : s === 'gold' ? '#FFE98f' : t > 31 && t < 52 ? '#bfe6ff' : '#ffdca0'; const r = clamp(cam.z * .24, 1.6, 6); x.fillRect(h[0] - r, h[1] - r * .55, r * 2, r * 1.1); }
    /* the thirty seconds, and what is dark for one of them */
    if (quiet) { x.fillStyle = 'rgba(7,6,10,.42)'; x.fillRect(0, 0, W, H); }
    if (o.under) o.under(x, this);
    const f = o.focus || null, dark = f ? clamp(o.dark === undefined ? 1 : o.dark, 0, 1) : 0;
    const own = m => f === 'shift' ? now(m.side, t, 'none') === 'gold' : f === 'red' ? now(m.side, t, 'none') === 'red' : false;
    const M = Object.values(N.machines), P = Object.values(N.people);
    if (o.full) for (const id of CREW) this.way(id, t, f && f !== id ? .12 : .5, 1.1, 0);
    for (const m of M) if (!dark || !own(m)) this.machine(m, t);
    this.blows(t);
    for (const p of P) if (!CREW.includes(p.id) && !(dark && f === 'red' && this.isRed(p.id, t))) this.person(p, t);
    for (const id of CREW) if (id !== f && N.people[id]) { this.way(id, t, .9, 2.2, o.tail || 11); }
    for (const id of CREW) if (id !== f && N.people[id]) this.person(N.people[id], t);
    if (N.whole) this.bells(t);
    if (dark) { x.fillStyle = `rgba(7,6,10,${.84 * dark})`; x.fillRect(0, 0, W, H); for (const m of M) if (own(m)) this.machine(m, t); if (f === 'red' && lamps) this.eyes(t, lamps, A0, A1); if (o.room) { x.fillStyle = `rgba(7,6,10,${.85 * dark})`; this.poly(this.up ? [[0, H * .43], [W, H * .37], [W, H], [0, H]] : [[W * .49, 0], [W, 0], [W, H], [W * .43, H]]); x.fill(); } if (f === 'red') { for (const p of P) if (this.isRed(p.id, t)) this.person(p, t); } else { x.save(); if (o.room) { this.poly(this.up ? [[0, 0], [W, 0], [W, mix(H, H * .36, dark)], [0, mix(H, H * .42, dark)]] : [[0, 0], [mix(W, W * .485, dark), 0], [mix(W, W * .425, dark), H], [0, H]]); x.clip(); } this.way(f, t, .24, 1.2, 0); this.way(f, t, 1, 3, 14); x.restore(); if (N.people[f]) this.person(N.people[f], t, 1); } }
    { const hold = dark && N.card && N.card.hands ? now(N.card.hands, t) : f; this.card(t, dark && hold !== f ? 1 - .86 * dark : 1); } if (N.call) this.call(t); if (N.machines.av) this.flyer(N.machines.av, t, dark && !(o.ride && f === 'girl') ? 1 - .72 * dark : 1, o.ride || 0);
  }
  /* the roofs of the town under the flyer */
  roofs(A0, A1) { const x = this.x, s = 24, half = (this.up ? this.W : this.H) / this.z * .8; for (let i = Math.floor(Math.max(A0, 200) / s); i * s < A1; i++) for (let j = Math.floor((this.cl - half) / s); j * s < this.cl + half; j++) { const r = rnd((i * 73 + j * 151 + 9000) % 9973); r(); if (r() < .16) continue; const w = s * (.55 + r() * .4), d = s * (.5 + r() * .42), p = this.P(i * s, j * s), q = this.P(i * s + w, j * s + d); x.fillStyle = '#0c0a10'; x.strokeStyle = '#3a3344'; x.lineWidth = 1; x.beginPath(); x.rect(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])); x.fill(); x.stroke(); for (let n = 0; n < 4; n++) if (r() < .5) { const e = this.P(i * s + r() * w, j * s + d + 1.2); x.fillStyle = r() < .3 ? '#e3122b' : '#d99a4c'; x.fillRect(e[0], e[1], 5, 3); } } }
  lamp(q, t) { let s = 'on'; for (const c of q[2]) { if (c[0] > t) { const d = c[0] - t; if (!this.still && c[1] === 'red' && ((d < .66 && d > .5) || (d < .34 && d > .18))) return 'off'; break; } s = c[1]; } return s; }
  eyes(t, lamps, A0, A1) { const x = this.x; x.fillStyle = '#FF0A2A'; for (const id in lamps) { const q = lamps[id]; if (q[0] < A0 || q[0] > A1 || this.lamp(q, t) !== 'red') continue; const h = this.P(q[0], q[1] + (q[1] > -10 ? -1.6 : 1.6), 7); x.globalAlpha = .9; x.fillRect(h[0] - 4, h[1] - 2, 8, 4); x.globalAlpha = .5; const s = halo('#FF0A2A'); x.drawImage(s, h[0] - 26, h[1] - 26, 52, 52); } x.globalAlpha = 1; }
  pink(t) { const n = this.G.street.named[1]; if (!n || t < n[3] || t > 59.2) return; const x = this.x, p = this.P(n[1], n[2]), s = this.z * 3.4; x.fillStyle = '#5b1836'; this.poly([[p[0] - s * .55, p[1] + 2], [p[0] - s, p[1] - s * .9], [p[0] + s, p[1] - s * .9], [p[0] + s * .55, p[1] + 2]].map(q => this.up ? [p[0] - (p[1] - q[1]), p[1] + (q[0] - p[0])] : q)); x.fill(); x.fillStyle = '#FF4F9A'; const r = Math.max(3, this.z * .5); x.fillRect(p[0] - r, p[1] - r * .7, r * 2, r * 1.4); }
  walls(t, A0, A1, lamps) {
    const x = this.x, H = houses(this.G).filter(h => h.a1 > A0 && h.a0 < A1).sort((p, q) => Math.abs(q.mid - this.ca) - Math.abs(p.mid - this.ca)), warm = [], red = [], dim = [];
    const quad = (list, a0, a1, l, h0, h1) => { const p = this.P(a0, l, h0), q = this.P(a1, l, h0), r = this.P(a1, l, h1), s = this.P(a0, l, h1); list.push(p, q, r, s); };
    const flush = (list, c) => { if (!list.length) return; x.fillStyle = c; x.beginPath(); for (let i = 0; i < list.length; i += 4) { x.moveTo(list[i][0], list[i][1]); x.lineTo(list[i + 1][0], list[i + 1][1]); x.lineTo(list[i + 2][0], list[i + 2][1]); x.lineTo(list[i + 3][0], list[i + 3][1]); x.closePath(); } x.fill(); };
    for (const h of H) { const s = lamps ? this.lamp(lamps[h.lamp], t) : 'on', b = (y, z, k) => this.P(k ? h.a1 : h.a0, y, z), side = this.ca < h.mid ? 0 : 1;
      this.poly([b(h.f, 0, side), b(h.b, 0, side), b(h.b, h.h, side), b(h.f, h.h, side)]); x.fillStyle = '#0b0a0f'; x.fill();
      this.poly([b(h.f, 0, 0), b(h.f, 0, 1), b(h.f, h.h, 1), b(h.f, h.h, 0)]); x.fillStyle = s === 'red' ? '#1f0a10' : s === 'off' ? '#0d0b11' : '#1c1822'; x.fill();
      if (s !== 'off') { this.poly([b(h.f, 0, 0), b(h.f, 0, 1), b(h.f, 3.2, 1), b(h.f, 3.2, 0)]); x.fillStyle = s === 'red' ? '#5a0917' : s === 'gold' ? '#4a3c10' : '#2a2119'; x.fill(); }
      warm.length = red.length = dim.length = 0; for (const w of h.W) quad(s === 'red' ? red : s === 'off' ? (w[2] < .25 ? dim : []) : w[2] < .7 ? warm : dim, w[0], w[0] + 1.6, h.f, w[1], w[1] + 1.8); flush(warm, t > 31 && t < 52 ? '#8fc6e6' : '#d99a4c'); flush(red, '#e3122b'); flush(dim, '#4a3a3a');
      this.poly([b(h.f, h.h, 0), b(h.f, h.h, 1), b(h.b, h.h, 1), b(h.b, h.h, 0)]); x.fillStyle = '#08070B'; x.fill(); x.strokeStyle = s === 'red' ? '#4d1a24' : '#322c3a'; x.lineWidth = 1.2; x.stroke();
      const g = h.box, w = h.a1 - h.a0, D = (h.b - h.f); this.poly([[h.a0 + w * g[0], h.f + D * .12], [h.a0 + w * (g[0] + .3), h.f + D * .12], [h.a0 + w * (g[0] + .3), h.f + D * (.12 + g[1] * .3)], [h.a0 + w * g[0], h.f + D * (.12 + g[1] * .3)]].map(q => this.P(q[0], q[1], h.h + 2))); x.strokeStyle = '#241f2a'; x.stroke(); }
  }
  /* one burning wire along a path; the context stands in the thing's own metres, k = one pixel */
  wire(path, side, k, len, s, dead) {
    const x = this.x; if (dead) { x.strokeStyle = side === 'gold' ? '#7d6a26' : side === 'red' ? '#74101f' : '#3d3646'; x.lineWidth = 1.2 * k; x.setLineDash([7 * k, 5 * k]); x.stroke(path); x.setLineDash([]); return; }
    if (side === 'none') { x.strokeStyle = '#7d7390'; x.lineWidth = 1.3 * k; x.stroke(path); return; }
    const c = side === 'red' ? '#FF0A2A' : side === 'gold' ? '#FFD94A' : side; x.strokeStyle = c;
    if (s < .5) { const q = s / .5; x.setLineDash([len * q, len]); }
    else if (side === 'red') { x.setLineDash([9 * k, 2 * k, 15 * k, 1.5 * k, 5 * k, 3 * k]); x.lineDashOffset = (this.tick * 37 % 60) * k; }
    x.globalAlpha *= .26; x.lineWidth = 8 * k; x.stroke(path); x.globalAlpha /= .26; x.lineWidth = 3 * k; x.stroke(path); x.strokeStyle = side === 'red' ? '#ffb3a8' : '#fff7d6'; x.lineWidth = 1.1 * k; x.stroke(path); x.setLineDash([]); x.lineDashOffset = 0;
  }
  machine(m, t, ghost) {
    if (m.kind === 'av') return; const p = where(m.tr, t, this._m || (this._m = {})); if (!p || !this.seen(p.a, p.l, 90)) return; const x = this.x, h = m.h ? level(m.h, t) : 0, s = shape(m), st = now(m.state, t, 'ok'), side = now(m.side, t, 'none'), f = h ? this.Hc / (this.Hc - Math.min(h * 2.2, this.Hc * .6)) : 1, z = this.z * f, k = 1 / z, q = this.P(p.a, p.l, h * 2.2), w = this.turn(p.yaw);
    x.save();
    if (h > .25) { const g = this.P(p.a, p.l); x.save(); x.translate(g[0], g[1]); x.rotate(w); x.scale(this.z, this.z); x.fillStyle = side === 'red' ? '#2a030a' : '#000'; x.fill(s.p); x.restore(); }
    x.translate(q[0], q[1]); x.rotate(w); x.scale(z, z); if (h > .4) x.scale(1, 1 - Math.min(.5, h * .16));
    if (ghost !== undefined) { x.globalAlpha = ghost; x.strokeStyle = '#FF0A2A'; x.lineWidth = 1.4 * k; x.stroke(s.p); x.restore(); return; }
    const L = m.size[0] / 2, B = m.size[1] / 2; let beam = st !== 'wreck' && this.moving(m, t), flash = 0; if (!this.still) for (const b of m.blink) { const d = b - t; if ((d < .95 && d > .78) || (d < .6 && d > .42)) flash = 1; else if (d < .95 && d > 0) beam = 0; }
    if (beam || flash) { x.fillStyle = flash ? '#ff2438' : side === 'red' ? 'rgba(227,18,43,.34)' : side === 'gold' ? 'rgba(255,217,74,.2)' : 'rgba(255,236,200,.13)'; const r = flash ? 9 : 6.5; for (const y of [-B * .62, B * .62]) { x.beginPath(); x.moveTo(L - .1, y - .18); x.lineTo(L + r, y - 1.15); x.lineTo(L + r, y + 1.15); x.lineTo(L - .1, y + .18); x.fill(); } }
    x.fillStyle = '#07060A'; x.fill(s.p); const dead = st === 'wreck'; x.strokeStyle = dead ? '#2c2632' : side === 'none' ? '#4c4557' : side === 'red' ? '#7d0f20' : '#7d6a26'; x.lineWidth = 1 * k; x.stroke(s.d);
    const ago = since(m.side, t), first = m.side[0][0] === now2(m.side, t); if (!first && ago < .5) { let old = 'none'; for (const e of m.side) { if (e[0] + 1e-6 >= t - ago) break; old = e[1]; } this.wire(s.p, old, k, s.len, 9, dead); }
    this.wire(s.p, side, k, s.len, first ? 9 : ago, dead);
    if (!dead && side === 'red') { x.fillStyle = '#ff5464'; for (const y of [-B * .62, B * .62]) x.fillRect(L - .35, y - .2, .3, .4); }
    x.restore();
  }
  moving(m, t) { const a = where(m.tr, t, {}), b = where(m.tr, t - .3, {}); return a && b ? Math.hypot(a.a - b.a, a.l - b.l) > .25 : false; }
  isRed(id, t) { const p = this.N.people[id]; if (!p) return false; const r = p.red ? now(p.red, t, '') : ''; if (r === 'eyes') return true; for (const q of this.N.red || []) if (q.who === id && q.part === 'eyes' && q.t <= t && t < (q.end || 1e9)) return true; return false; }
  person(p, t, big) {
    const o = where(p.tr, t, this._p || (this._p = {})); if (!o || !this.seen(o.a, o.l, 40)) return; const st = p.state ? now(p.state, t, 'up') : 'up'; if (st === 'gone') return; for (const q of this.N.inside || []) if (q[0] === p.id && q[1] === 'av' && q[2] <= t && t <= q[3]) return;
    const x = this.x, crew = COL[p.id] && p.id !== 'waiter', red = this.isRed(p.id, t), c = red ? COL.red : colour(p.id), s = (crew ? Math.max(this.W < 760 ? 6.4 : 8.6, this.z * .4) : Math.max(3.6, this.z * .27)) * (p.id === 'big' ? 1.34 : p.id === 'girl' ? .86 : 1) * (big ? 1.25 : 1), q = this.P(o.a, o.l), lie = st === 'down' || st === 'out';
    if (crew || red) { const g = halo(crew && red ? COL.red : c), r = s * (crew ? 4.6 : 2.6); x.globalAlpha = crew ? .8 : .5; x.drawImage(g, q[0] - r, q[1] - r, r * 2, r * 2); x.globalAlpha = 1; }
    x.save(); x.translate(q[0], q[1]); x.rotate(this.turn(o.yaw) + (lie ? .5 : 0)); x.fillStyle = '#07060A'; x.beginPath();
    if (lie) x.ellipse(-s * 1.05, 0, s * 1.9, s * .8, 0, 0, TAU); else x.ellipse(0, 0, s * .66, s * 1.12, 0, 0, TAU);
    x.fill(); x.strokeStyle = c; x.globalAlpha = st === 'out' ? .45 : 1; x.lineWidth = crew ? Math.max(1.8, s * .24) : 1.2; if (red) { x.setLineDash([5, 1.6, 8, 1.4]); x.lineDashOffset = this.tick * 13 % 16; } x.stroke(); x.setLineDash([]);
    x.fillStyle = crew ? '#fff' : c; x.beginPath(); x.arc(lie ? s * .95 : s * .1, 0, s * (crew ? .46 : .4), 0, TAU); x.fill(); if (crew) { x.strokeStyle = red ? COL.red : COL[p.id]; x.lineWidth = Math.max(1, s * .16); x.stroke(); }
    if (p.id === 'big') { const arm = this.arms(t); if (arm) { x.strokeStyle = arm === 'red' ? '#FF0A2A' : '#FFD94A'; x.lineWidth = Math.max(2.4, s * .34); x.beginPath(); x.moveTo(s * .1, -s * 1.15); x.lineTo(s * 1.25, -s * .8); x.moveTo(s * .1, s * 1.15); x.lineTo(s * 1.25, s * .8); x.stroke(); } }
    if (p.id === 'shift') { x.strokeStyle = '#ff7ad9'; x.lineWidth = Math.max(1.4, s * .2); x.beginPath(); x.arc(s * .1, 0, s * .74, 0, TAU); x.stroke(); }
    x.restore(); x.globalAlpha = 1;
  }
  arms(t) { for (const q of this.N.in_the_arms || []) if (q.side === 'gold' && q.t <= t && t < Math.min(q.end || 1e9, 172.7)) return 'gold'; for (const q of this.N.red || []) if (q.who === 'big' && q.part === 'arms' && q.t <= t && t < (q.end || 1e9)) return 'red'; return ''; }
  way(id, t, alpha, w, tail) {
    const p = this.N.people[id]; if (!p) return; const x = this.x, from = tail ? t - tail : -1; x.strokeStyle = COL[id]; const steps = tail ? 5 : 1;
    for (let s = 0; s < steps; s++) { const a = tail ? from + tail * s / steps : -1, b = tail ? from + tail * (s + 1) / steps : t; x.globalAlpha = tail ? alpha * (s + 1) * (s + 1) / (steps * steps) : alpha; x.lineWidth = tail ? w * (.35 + .65 * (s + 1) / steps) : w; x.beginPath();
      for (const k of p.tr) { if (k.t1 < a || k.t0 > b) continue; let on = 0; const i0 = tail ? Math.max(0, seek({ T: k.T, n: k.n, c: 0 }, Math.max(a, k.t0))) : 0; const u = where([k], Math.max(a, k.t0), {}); if (u) { const q = this.P(u.a, u.l); x.moveTo(q[0], q[1]); on = 1; } for (let i = i0 + 1; i < k.n && k.T[i] < b; i++) { const q = this.P(k.A[i], k.L[i]); on ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); on = 1; } const v = where([k], Math.min(b, k.t1), {}); if (v && on) { const q = this.P(v.a, v.l); x.lineTo(q[0], q[1]); } }
      x.stroke(); }
    x.globalAlpha = 1;
  }
  blows(t) {
    const x = this.x, N = this.N; let i = 0;
    for (const h of N.hits || []) { i++; const d = t - h[0]; if (d < 0) break; const long = h[1] === 'blast' ? .7 : h[1] === 'shot' ? .12 : .2; if (d > long || !this.seen(h[5], h[6], 60)) continue; const p = this.P(h[5], h[6]), v = h[1] === 'blast' ? 46 : h[1] === 'body' ? 24 : clamp((h[4] || 4) * 1.5, 6, 30), r = v * (this.z / 14) * (h[1] === 'blast' ? .6 + d : 1) * (h[1] === 'cars' && h[4] < 5 ? .55 : 1); const st = STAR[(i + Math.floor(d * 16)) % 5]; x.fillStyle = h[1] === 'blast' ? (d < .12 ? '#fff' : '#FF7A1E') : h[1] === 'body' ? '#fff' : '#ffe9c4'; this.poly(st.map(q => [p[0] + q[0] * r, p[1] + q[1] * r])); x.fill(); if (h[1] === 'blast' && d > .06) { x.fillStyle = '#E3122B'; this.poly(st.map(q => [p[0] + q[0] * r * .55, p[1] + q[1] * r * .55])); x.fill(); } }
    for (const s of N.shots || []) { const d = t - s[0]; if (d < 0) break; if (d > .22) continue; const p = this.P(s[3], s[4]), q = this.P(s[5], s[6]); x.strokeStyle = '#fff'; x.globalAlpha = 1 - d / .22; x.lineWidth = d < .08 ? 2.6 : 1.2; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); x.globalAlpha = 1; }
  }
  bells(t) { const x = this.x, N = this.N; x.strokeStyle = '#9fd8f5'; for (const r of N.rings) { if (r.t > t) break; for (const a of r.at) { const d = t - a; if (d < 0) break; if (d > 1.5) continue; const o = r.what === 'box' ? thingAt(N, this.G, 'box', t) : place(N, this.G, r.who, t); if (!o || !this.seen(o.a, o.l, 60)) continue; const p = this.P(o.a, o.l); for (const s of [0, .16, .62, .78]) { const e = d - s; if (e < 0 || e > .6) continue; x.globalAlpha = (1 - e / .6) * .95; x.lineWidth = 2; x.beginPath(); x.arc(p[0], p[1], (r.what === 'box' ? 10 : 6) + e * (r.what === 'box' ? 130 : 70) * this.z / 14, 0, TAU); x.stroke(); } } }
    x.globalAlpha = 1; const b = t < 260 ? thingAt(N, this.G, 'box', t) : null; if (b && b.free) { const p = this.P(b.a, b.l), s = Math.max(4, this.z * .34); x.fillStyle = '#07060A'; x.strokeStyle = '#cfe9f8'; x.lineWidth = 1.2; x.beginPath(); x.rect(p[0] - s, p[1] - s * .7, s * 2, s * 1.4); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(p[0] - s * .45, p[1] - s * .4, s * .9, s * .8); }
    const m = t >= 172.7 ? thingAt(N, this.G, 'arms', t) : null; if (m && m.free) { const p = this.P(m.a, m.l), s = Math.max(5, this.z * .4); x.strokeStyle = t < 181 ? '#FF0A2A' : '#a99fb8'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(p[0] - s, p[1] - s * .5); x.lineTo(p[0] + s * .8, p[1] - s * .2); x.moveTo(p[0] - s * .8, p[1] + s * .6); x.lineTo(p[0] + s, p[1] + s * .3); x.stroke(); } }
  card(t, alpha) {
    const N = this.N, c = N.card; if (!c || (c.until && t > c.until + .4)) return; const o = cardAt(N, this.G, t); if (!o) return; const x = this.x, p = this.P(o.a, o.l, 1.2); if (t < c.lit) { x.fillStyle = '#e9e4da'; x.fillRect(p[0] + 5, p[1] - 9, 6, 4); return; }
    const beat = .5 + .5 * Math.max(0, Math.cos(((t - c.lit) * (now((c.heart || []).map(h => [h[0], h[2]]), t, 100) || 60) / 60) * TAU)), e = this.P(o.a, o.l, this.Hc * .9), g = t - c.lit; let q = g < .7 ? g / .7 : 1; const ex = mix(p[0], e[0], q * q), ey = mix(p[1], e[1], q * q);
    x.globalAlpha = alpha; x.strokeStyle = '#fff'; x.globalAlpha = .13 * alpha; x.lineWidth = 9 + 5 * beat; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(ex, ey); x.stroke(); x.globalAlpha = .92 * alpha; x.lineWidth = 1.5 + beat * .9; x.stroke(); x.globalAlpha = alpha; const r = 34 * (.7 + .3 * beat); x.drawImage(halo('#ffffff'), p[0] - r, p[1] - r, r * 2, r * 2); x.fillStyle = '#fff'; x.fillRect(p[0] - 7, p[1] - 4.5, 14, 9); x.globalAlpha = 1;
  }
  /* the last call: a white light where the phone lies. It flares with every ring and stands still once somebody has picked up */
  call(t) {
    const c = this.N.call; if (t < c.rings[0]) return; const x = this.x, p = this.P(c.at[0], c.at[1], 1.2), up = c.up && t >= c.up; let d = 9; for (const r of c.rings) if (r <= t) d = t - r; const k = up ? .86 + (this.still ? 0 : .14 * Math.sin(t * 5)) : Math.max(.16, d < 1.3 ? 1 - ((d % .65) / .65) * .8 : 0), r = this.z * (1.3 + 2.4 * k);
    x.globalAlpha = Math.min(1, k); x.drawImage(halo('#ffffff'), p[0] - r, p[1] - r, r * 2, r * 2); x.fillStyle = '#fff'; x.fillRect(p[0] - r * 1.25, p[1] - 1, r * 2.5, 2); x.fillRect(p[0] - 1, p[1] - r * 1.25, 2, r * 2.5); if (!up) { x.strokeStyle = '#fff'; x.lineWidth = 2; for (const s of [0, .16]) { const e = d - s; if (e > 0 && e < .9) { x.globalAlpha = 1 - e / .9; x.beginPath(); x.arc(p[0], p[1], 8 + e * 9 * this.z, 0, TAU); x.stroke(); } } } x.globalAlpha = 1; x.fillRect(p[0] - 7, p[1] - 4.5, 14, 9);
  }
  flyer(m, t, alpha, ride) {
    const p = where(m.tr, t, {}); if (!p) return; const x = this.x, h0 = ride ? 0 : level(m.h || [[0, 0]], t), h = Math.min(h0, this.Hc * .84), q = this.P(p.a, p.l, h), f = this.Hc / (this.Hc - h), z = ride || this.z * f, k = 1 / z, s = shape(m), g = this.P(p.a, p.l), far = h0 > this.Hc * .84 ? clamp(1 - (h0 - this.Hc * .84) / 24, 0, 1) * alpha : alpha; if (far <= 0) return;
    if (h0 < 45 && !ride) { x.globalAlpha = (1 - h0 / 45) * far; x.fillStyle = '#fff'; const r = (6 + h0 * .12) * this.z; this.poly(CUT[4].map(c => [g[0] + c[0] * r, g[1] + c[1] * r])); x.globalAlpha *= .86; x.fill(); }
    x.globalAlpha = far; x.save(); x.translate(q[0], q[1]); x.rotate(this.turn(p.yaw)); x.scale(z, z); x.fillStyle = h0 < 45 ? '#0b0a0f' : '#101417'; x.fill(s.p); x.fillStyle = '#dff6f2'; x.fill(s.d); x.strokeStyle = '#fff'; x.lineWidth = 3 * k; x.stroke(s.p); x.strokeStyle = '#49c8bd'; x.lineWidth = 1.4 * k; x.stroke(s.d); x.fillStyle = '#fff'; for (const [a, b] of [[2.6, -1.9], [2.6, 1.9], [-2.4, -1.9], [-2.4, 1.9]]) { x.beginPath(); x.arc(a, b, .42, 0, TAU); x.fill(); }
    for (const i of this.N.inside || []) if (i[1] === 'av' && COL[i[0]] && i[2] <= t && t <= i[3]) { x.fillStyle = '#07060A'; x.strokeStyle = COL[i[0]]; x.lineWidth = 3 * k; x.beginPath(); x.arc(.2, 0, .62, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(.2, 0, .24, 0, TAU); x.fill(); const g = halo(COL[i[0]]); x.drawImage(g, -2.6, -2.8, 5.6, 5.6); }
    x.restore(); x.globalAlpha = 1;
  }
}
const now2 = (list, t) => { let x = list[0][0]; for (const q of list) { if (q[0] > t) break; x = q[0]; } return x; };
window.RING = { Street, COL, SIX, CREW, BODIES, colour, where, now, level, place, prepare, clamp, mix, halo, shape };
})();
