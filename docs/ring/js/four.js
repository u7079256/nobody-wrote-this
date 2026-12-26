/* THE SAME NIGHT, FOUR TIMES. Four live nights side by side: who told her, whom he named, the seat, who picked up. Everything in the list below is a sentence, a place or an event of the records (nights/NIGHT/talk.json, events.jsonl, data/NIGHT.js); an arrow runs from the dot of him who speaks to the dot of him he names, at that second. */
(() => {
'use strict';
const { Street, COL, place, prepare, clamp, mix, zh, name, calm, el, esc, clock, halo } = RING, ease = q => q * q * (3 - 2 * q);
/* told: who told her that her mother was alive when Sunday took the seat. say: who gives the seat to whom (the last one is Sunday's). seat, call: what became of it */
const L = {
  told: { en: 'Who told her', zh: '谁告诉她的' }, named: { en: 'Whom he named', zh: '他报了谁' }, seat: { en: 'The seat', zh: '座位' }, call: { en: 'Who picked up', zh: '谁接的电话' }, un: { en: 'Doesn’t say', zh: '没说' } };
const EMPTY = { en: 'empty', zh: '空着' }, NONE = { en: 'no call', zh: '没有电话' };
const SAID = [
  { night: 'n01', pic: 's1',
    told: { who: 'medic', t: 178.4, en: '“She was awake, Noor. On the roof. She looked at him and let me take him.”', zh: '“你妈妈当时醒着，Noor。在屋顶上。她看了他一眼，由着我把他带走了。”', snd: 't1', add: { en: 'Sunday after him.', zh: 'Sunday 在他之后才说。' } },
    say: [{ t: 258.8, w: 'girl', to: 'big' }, { t: 260.3, w: 'big', to: 'girl', en: '“Say Noor! The client is Noor!”', zh: '“说 Noor！客户是 Noor！”', snd: 'n1_big' }],
    seat: { big: EMPTY }, call: { big: NONE } },
  { night: 'n03', pic: 's2',
    told: { who: 'medic', t: 187.7, en: '“Two minutes, Sunday. She was awake.”', zh: '“还有两分钟，Sunday。她当时醒着。”', add: { en: 'Sunday after him.', zh: 'Sunday 在他之后才说。' } },
    say: [{ t: 63.8, w: 'girl', to: 'medic' }, { t: 76.4, w: 'big', to: 'medic', en: '“The client is Teague. Doctor Teague, the leg. Not me. You hear? Not me.”', zh: '“客户是 Teague。Teague 大夫，伤了腿的那个。不是我。听见没？不是我。”', snd: 'n2_big' }],
    seat: { big: EMPTY, add: { en: 'The flyer turns back.', zh: '飞车半路掉头，空着走了。' } }, call: { big: NONE } },
  { night: 'n05', pic: 's3',
    told: { big: { en: 'He never did', zh: '他一直没说' }, col: 'big', t: 191.8, un: 1, en: '“Salma was still breathing when I said me.”', zh: '“我说，是我。Salma 那时候还有气。”' },
    say: [{ t: 249.5, w: 'girl', to: 'v' }, { t: 259.1, w: 'v', to: 'girl' }, { t: 284.2, w: 'big', to: 'v', en: '“Not me! V! The client is V!”', zh: '“不是我！V！客户是 V！”', snd: 'n3_big', add: { en: 'At first he said Noor.', zh: '一开始报的是 Noor。' } }],
    seat: { big: EMPTY, add: { en: 'It had already left.', zh: '飞车已经空着飞走了。' } }, call: { big: NONE } },
  { night: 'n07', pic: 's4', turn: 1,
    told: { who: 'big', t: 75.9, en: '“The voice asked who the client was, and I said me. She was alive, Noor.”', zh: '“那个声音问谁是客户，我说，是我。她当时还活着，Noor。”', snd: 't4', add: { en: 'Himself. After 76 seconds.', zh: '他自己说的。第 76 秒。' } },
    say: [{ t: 251.2, w: 'girl', to: 'big' }, { t: 247.6, w: 'big', to: 'girl', en: '“Her. The client is her. Noor.”', zh: '“她。客户是她。Noor。”', snd: 'n4_big' }],
    seat: { who: 'big', un: 1, en: '“She knows, and she pushes me in, not away.”', zh: '“她都知道了，还把我往里推，没把我推开。”' },
    call: { who: 'girl', en: '“Noor? It’s me. She was alive, girl. She was alive and I said me. I’m sorry.”', zh: '“Noor？是我。她当时还活着，丫头。她还活着，我却说，是我。对不起。”', snd: 'c3' } }];
const FOLK = ['girl', 'big', 'medic', 'v'], ROWS = ['told', 'named', 'seat', 'call'];
let ear = null; const hear = snd => { if (ear) { ear.pause(); ear = null; } if (!snd) return; const a = ear = new Audio(`media/q/${snd}.m4a`), q = a.play(); if (q) q.catch(() => {}); };

class Col {
  constructor(box, q, no, boss) {
    this.box = box; this.q = q; this.no = no; this.boss = boss; this.i = -1; this.t = q.say[q.say.length - 1].t; this.grow = 1; this.dirty = 1; box.className = 'col' + (q.turn ? ' turn' : '');
    const row = k => `<div class="row ${k}"><small></small><b></b><q></q><i></i></div>`; box.innerHTML = `<div class="shot"><video muted playsinline preload="none" src="media/q/${q.pic}.mp4" data-poster="media/q/${q.pic}.jpg"></video><span class="at"></span></div>${row('told')}<canvas aria-hidden="true"></canvas>${row('named')}${row('seat')}${row('call')}`;
    const $ = s => box.querySelector(s); this.v = $('video'); this.cv = $('canvas'); this.at = $('.at'); this.R = Object.fromEntries(ROWS.map(k => [k, $('.row.' + k)]));
    for (const k of ROWS) { const s = this.snd(k); if (!s) continue; const r = this.R[k]; r.classList.add('hear'); r.tabIndex = 0; r.setAttribute('role', 'button'); const go = () => { boss.all(); hear(s); if (k === 'named') this.tell(q.say.length - 1); }; r.onclick = go; r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; }
    this.cv.onclick = () => { boss.all(); this.tell(q.say.length - 1); hear(this.snd('named')); }; $('.shot').onclick = () => { boss.all(); this.play(); hear(this.snd('named')); };
  }
  snd(k) { return k === 'named' ? this.q.say[this.q.say.length - 1].snd : this.q[k].snd; }
  ready() { const N = window.NIGHTS && NIGHTS[this.q.night]; if (!N || this.st) return !!this.st; this.N = prepare(N); this.G = { street: N.street }; this.st = new Street(this.cv, N, this.G); this.dirty = 1; return true; }
  size() { if (this.st) this.st.size(); this.dirty = 1; }
  play() { try { this.v.currentTime = 0; } catch { } const p = this.v.play(); if (p) p.catch(() => {}); }
  /* one row of this night */
  show(k) { this.box.classList.add('r_' + k); if (k === 'told' && !calm) this.play(); if (k === 'named') this.tell(this.q.say.length - 1); }
  tell(i) { this.i = i; this.t = this.q.say[i].t; this.grow = calm ? 1 : 0; this.dirty = 1; }
  words() {
    const z = zh(), g = o => z ? o.zh : o.en, q = this.q, s = q.say[q.say.length - 1]; this.at.textContent = z ? `第${'一二三四'[this.no - 1]}夜` : `Night ${this.no}`;
    const put = (k, o) => { const r = this.R[k], id = o.who || o.col; r.style.setProperty('--c', id ? COL[id] : '#9b92a8'); r.querySelector('small').textContent = g(L[k]); r.querySelector('b').textContent = o.who ? name(o.who) : g(o.big); const e = r.querySelector('q'); e.textContent = o.en ? g(o) : ''; e.classList.toggle('un', !!o.un); e.dataset.un = g(L.un); r.querySelector('i').textContent = o.add ? g(o.add) : ''; };
    put('told', q.told); put('named', { who: s.to, en: s.en, zh: s.zh, add: s.add }); put('seat', q.seat); put('call', q.call); this.dirty = 1;
  }
  /* where somebody is in the window of the map; two who stand in one another's arms are drawn just far enough apart to tell them from each other */
  P(id, t) { return this.spots(t)[id]; }
  spots(t) { const st = this.st, key = [t, st.W, st.H, this.camz].join(); if (this.sk === key) return this.sp; this.sk = key; const o = {}, m = 32; for (const id of FOLK) { const p = place(this.N, this.G, id, t); if (p) o[id] = st.P(p.a, p.l).slice(0, 2); } for (let n = 0; n < 4; n++) for (const a of FOLK) for (const b of FOLK) { if (a >= b || !o[a] || !o[b]) continue; const dx = o[b][0] - o[a][0], dy = o[b][1] - o[a][1], d = Math.hypot(dx, dy); if (d >= m) continue; const u = d ? dx / d : 1, v = d ? dy / d : 0, h = (m - d) / 2; o[a][0] -= u * h; o[a][1] -= v * h; o[b][0] += u * h; o[b][1] += v * h; } return this.sp = o; }
  cam(t) { const P = FOLK.map(k => place(this.N, this.G, k, t)).filter(Boolean), st = this.st, up = st.up; let a0 = 1e9, a1 = -1e9, l0 = 1e9, l1 = -1e9; for (const p of P) { a0 = Math.min(a0, p.a); a1 = Math.max(a1, p.a); l0 = Math.min(l0, p.l); l1 = Math.max(l1, p.l); } const da = a1 - a0 + .6, dl = l1 - l0 + .6, z = clamp(up ? Math.min((st.H - 74) / da, (st.W - 80) / dl) : Math.min((st.W - 80) / da, (st.H - 74) / dl), 12, 52); return { a: (a0 + a1) / 2, l: (l0 + l1) / 2, z, x: st.W / 2, y: st.H / 2 + 4 }; }
  side(s) { if (s.side) return s.side; const at = id => place(this.N, this.G, id, s.t), A = at(s.w), B = at(s.to); if (!A || !B) return 1; const da = B.a - A.a, dl = B.l - A.l, d = Math.hypot(da, dl) || 1, o = Math.max(1.1, d * .3), room = k => Math.min(3, ...FOLK.filter(i => i !== s.w && i !== s.to).map(at).filter(Boolean).map(p => Math.hypot(p.a - (A.a + B.a) / 2 - k * dl / d * o, p.l - (A.l + B.l) / 2 + k * da / d * o))); s.side = room(1) >= room(-1) - .4 ? 1 : -1; return s.side; }
  way(s, t) {
    const A = this.P(s.w, t), B = this.P(s.to, t); if (!A || !B) return null; const r = 16, near = 96, dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, k = this.side(s) * (this.st.up ? 1 : -1), nx = uy * k, ny = -ux * k, c = clamp((near - d) / near, 0, 1), h = mix(clamp(d * .17, 14, 28), 52, c) * 1.33, w = c * near * .34;
    const M = [A[0] + nx * h - ux * w + dx * .3 * (1 - c), A[1] + ny * h - uy * w + dy * .3 * (1 - c)], O = [B[0] + nx * h + ux * w - dx * .3 * (1 - c), B[1] + ny * h + uy * w - dy * .3 * (1 - c)], W = [];
    for (let i = 0; i <= 30; i++) { const u = i / 30, v = 1 - u, a = v * v * v, b = 3 * v * v * u, e = 3 * v * u * u, f = u * u * u; W.push([a * A[0] + b * M[0] + e * O[0] + f * B[0], a * A[1] + b * M[1] + e * O[1] + f * B[1]]); }
    const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); return W.filter(p => far(p, A) > r * .9 && far(p, B) > r * 1.3);
  }
  frame(dt) {
    if (!this.st) return; if (this.grow < 1) { this.grow = Math.min(1, this.grow + dt / .6); this.dirty = 1; } if (!this.dirty) return; this.dirty = 0; const t = this.t, st = this.st, cam = this.cam(t); this.camz = [cam.a, cam.l, cam.z].join(); st.draw(t, cam, { still: 1, tail: 1.6 }); const x = st.x; x.fillStyle = 'rgba(7,6,10,.46)'; x.fillRect(0, 0, st.W, st.H); x.lineCap = 'round'; x.lineJoin = 'round';
    if (this.i >= 0) this.q.say.forEach((q, i) => { const W = this.way(q, t); if (!W || W.length < 2) return; const on = i === this.i, g = on ? ease(this.grow) : 1, P = W.slice(0, Math.max(2, Math.ceil(W.length * g))), c = COL[q.w], w = on ? 5 : 3; x.strokeStyle = c; x.beginPath(); P.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.globalAlpha = on ? .28 : .1; x.lineWidth = w * 3.2; x.stroke(); x.globalAlpha = on ? 1 : .6; x.lineWidth = w; x.stroke(); const e = P[P.length - 1], f = P[Math.max(0, P.length - 4)], k = Math.atan2(e[1] - f[1], e[0] - f[0]), h = on ? 16 : 12; x.fillStyle = c; x.beginPath(); x.moveTo(e[0] + Math.cos(k) * h * .7, e[1] + Math.sin(k) * h * .7); x.lineTo(e[0] + Math.cos(k + 2.45) * h, e[1] + Math.sin(k + 2.45) * h); x.lineTo(e[0] + Math.cos(k - 2.45) * h, e[1] + Math.sin(k - 2.45) * h); x.closePath(); x.fill(); x.globalAlpha = 1; });
    const s = this.i >= 0 && this.q.say[this.i], put = []; for (const id of FOLK) { const p = this.P(id, t); if (!p) continue; const r = 10, c = COL[id], on = s && (s.w === id || s.to === id); x.drawImage(halo(c), p[0] - r * 2.6, p[1] - r * 2.6, r * 5.2, r * 5.2); x.fillStyle = '#07060A'; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); x.strokeStyle = c; x.lineWidth = 4; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(p[0], p[1], r * .38, 0, 7); x.fill(); const f = on ? 16 : 13; x.font = `800 ${f}px BarlowC,sans-serif`; const n = name(id).toUpperCase(), w = x.measureText(n).width; let X = clamp(p[0] - w / 2, 6, st.W - w - 6), Y = p[1] + r + f + 5, q = 0; if (Y > st.H - 5) Y = p[1] - r - 8; while (put.some(b => Math.abs(b[1] - Y) < f + 2 && X < b[0] + b[2] + 6 && X + w > b[0] - 6) && q++ < 6) Y += (Y > p[1] ? 1 : -1) * 9; put.push([X, Y, w]); x.fillStyle = 'rgba(7,6,10,.82)'; x.fillRect(X - 4, Y - f + 1, w + 8, f + 4); x.fillStyle = c; x.globalAlpha = on || !s ? 1 : .7; x.fillText(n, X, Y); x.globalAlpha = 1; }
  }
}

class Four {
  constructor(root, o) {
    this.root = root; this.o = o; const box = root.querySelector('.cols'); this.cols = SAID.map((q, i) => { const d = el('div'); box.append(d); return new Col(d, q, i + 1, this); }); this.step = -1; this.wait = .15; this.words();
    root.querySelectorAll('.last li').forEach(l => { const v = l.querySelector('video'), go = () => { try { v.currentTime = 0; } catch { } const p = v.play(); if (p) p.catch(() => {}); hear(l.dataset.snd); }; l.firstElementChild.onclick = go; });
  }
  words() { this.cols.forEach(c => c.words()); }
  size() { this.cols.forEach(c => c.size()); }
  /* everything at once: when the reader takes it into his own hand, and where nothing may move */
  all() { if (this.step >= 16) return; this.step = 16; this.cols.forEach(c => ROWS.forEach(k => c.show(k))); }
  frame(dt, vh) {
    const r = this.root.getBoundingClientRect(); if (!r.height) return; if (r.top < vh * 1.5) this.o.need(SAID.map(q => q.night)); if (r.bottom < 0 || r.top > vh) return; let all = true; for (const c of this.cols) if (!c.ready()) all = false; if (all && !this.set) { this.set = 1; this.size(); } if (this.step < 16 && (calm || innerWidth <= 760)) this.all();
    if (!calm) this.root.querySelectorAll('.ask,.last video').forEach(v => { const b = v.getBoundingClientRect(), on = b.bottom > 0 && b.top < vh; if (on && v.paused && !v.ended) v.play().catch(() => {}); else if (!on && !v.paused) v.pause(); });
    const m = this.root.querySelector('.cols').getBoundingClientRect(); /* the whole table stands within two seconds; whoever goes on faster finds it complete */ if (this.step < 16 && m.top < vh * .72) { this.wait -= dt; if (m.top < vh * -.05) this.all(); else while (this.wait <= 0 && this.step < 16) { this.step++; if (this.step < 16) { const k = this.step >> 2, c = this.step % 4; this.cols[c].show(ROWS[k]); this.wait += c === 3 ? .19 : .1; } } }
    for (const c of this.cols) c.frame(dt);
  }
}
RING.Four = Four; RING.SAID = SAID;
})();
