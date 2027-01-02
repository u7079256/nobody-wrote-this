/* The page: the night of the film on its stage, three numbers, the other nights in the game, and twenty-one dry runs of the same street. */
(() => {
'use strict';
const { Live, Player, COL, BODIES, where, now, place, clamp, mix, zh, name, calm, el } = RING, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], H = document.documentElement;
const step = (x, a, b) => clamp((x - a) / (b - a), 0, 1), G = { street: window.DRYSTREET || NIGHTS[NIGHT].street }; let vh = innerHeight;
const script = (src, then) => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = then; document.body.append(s); };

/* ---------- 1: the stage ---------- */
const sec = $('#live'), stage = $('#live .stage'), open = $('.open'), filmB = $('#film'), WAY = .95; $('#into').onclick = () => { down(); hear(); };
/* the fourth night follows by itself only for him who has made the one click */
const FILMSEEN = () => { try { return localStorage.getItem('nwt-seen') === '1'; } catch { return false; } }, open4 = () => FILMSEEN() || !$('#after').hidden, shown = () => open4() ? STAGE : STAGE.filter(k => k !== 'n07'), after = id => { const L = shown(); return L[(L.indexOf(id) + 1) % L.length]; }, label = id => id === FIRST ? zh() ? '这一夜' : 'One night' : zh() ? `第${'一二三四'[LIVE.indexOf(id)]}夜` : `Night ${LIVE.indexOf(id) + 1}`;
/* one part alone, inside another page: ?only=stage | program | four | six | numbers (embed.js) */
const QS = new URLSearchParams(location.search), ONLY = QS.get('only'), SOLO = ONLY === 'stage' || ONLY === 'program'; if (ONLY) H.dataset.only = ONLY; let room = +QS.get('vh') || 0, inview = !ONLY || !window.IntersectionObserver, soloed = 0, round = null;
/* told to the page around: { ring: 1, ... } */
const say = m => { if (parent !== window) parent.postMessage(Object.assign({ ring: 1 }, m), '*'); }, full = () => document.fullscreenElement || document.webkitFullscreenElement;
/* where a night begins: a breath before the first thing that happens in it. Whose head: Noor's */
const good = () => Math.max(0, live.N.moments[0][0] - .5), HEAD = 'girl';
/* how high the stage stands inside another page (embed.js knows the same sum, so that nothing jumps before this page is there): W its width, V the height of the window around it */
const HIGH = (W, V, plain) => V < 560 && W > V * 1.15 ? clamp(V - 8, 300, 480) : W <= 760 ? Math.round(plain ? W * 9 / 16 + 182 : clamp(V - 100, W * 9 / 16 + 174 + 330, W * 9 / 16 + 174 + 440)) : Math.round(clamp(Math.min(W * .62, V - 62), 560, 1000));
/* full screen; a telephone that cannot do that gets the page of the night, at the same second */
const here = () => `night=${live.id}&t=${live.t.toFixed(1)}${live.who ? '&who=' + live.who : ''}${live.code ? '&code=1' : ''}`;
function big1() { if (full()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; } const f = stage.requestFullscreen || stage.webkitRequestFullscreen, on = document.fullscreenEnabled || document.webkitFullscreenEnabled; if (f && on) { const q = f.call(stage); if (q && q.catch) q.catch(() => { }); } else if (ONLY) { try { top.location.href = new URL('index.html#' + here(), location.href).href; } catch { } } }
/* out of the night: back to the page from which one came straight into it (it stands where it was left), else up to the first screen of this room */
let straight = 0; function leave() { if (full()) { big1(); return; } if (straight && history.length > 1) { history.back(); return; } live.stop(); live.held = 0; if (location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch { } scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); setTimeout(() => $('#into').focus({ preventScroll: true }), 700); }
const live = new Live(stage, { view: QS.get('mode'), high: l => ONLY === 'stage' && room && !full() ? HIGH(innerWidth, room, l.plain) : 0, label, nights: () => shown().map(id => [id, label(id)]), pick: id => on(id, 1), first: () => { live.jump(good()); live.choose(HEAD); }, big: big1, leave, sound: id => SOUND[id], viewed: (v, hand) => { say({ ringmode: v, ringhand: hand ? 1 : 0 }); if (v === 'inside') tell(); }, moved: () => tell(), next: () => STAGE.length > 1 ? on(after(live.id), 1) : live.play(), nextname: () => STAGE.length > 1 ? label(after(live.id)) : zh() ? '再看一遍' : 'Watch it again' });
if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !ONLY) $('.big').hidden = true;
for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, () => { stage.classList.toggle('whole', !!full()); $('.big').classList.toggle('on', !!full()); all(); });
if (ONLY && window.IntersectionObserver) new IntersectionObserver(e => { const q = e[e.length - 1]; inview = q.isIntersecting && (q.intersectionRatio > .4 || q.intersectionRect.height > (q.rootBounds ? q.rootBounds.height : 800) * .5); }, { threshold: [0, .1, .2, .3, .41, .5, .6, .8, 1] }).observe(stage);
function solo() { if (round && live.t > round[1]) live.jump(round[0]); if (soloed) return; soloed = 1; goto2({ night: QS.get('night'), t: QS.get('t'), who: QS.get('who'), n: QS.get('n') }, QS.get('hold') !== null); }
/* the first second of the stage stands there before it runs; it runs when it is in sight and stops when it is not, and does not begin again by itself once somebody has pressed pause */
function stand() { if (ONLY !== 'stage') return; live.came = 1; live.jump(QS.get('t') ? +QS.get('t') : good()); live.choose(QS.get('who') === null ? HEAD : COL[QS.get('who')] ? QS.get('who') : null); live.v.preload = 'auto'; live.frame(0, 1); }
/* a night by its number, 1 to 4, or by its name, n01 to n07 */
const nightOf = n => LIVE[+n - 1] || n;
function goto2(w, hold) {
  const n = nightOf(w.night); if (n && STAGE.includes(n) && n !== live.id) { on(n); const id = setInterval(() => { if (live.id === n) { clearInterval(id); goto2(Object.assign({}, w, { night: null, fresh: 1 }), hold); } }, 80); return; }
  live.came = 1; live.held = 0;
  if (ONLY === 'program') { const L = live.N.programs.filter(p => !p.call), p = L[Math.min(L.length - 1, +w.n || 0)]; live.mode = 'program'; live.lay(); const a = Math.max(0, p.asked || p.t - 4), b = Math.min(live.N.dur, Math.max(p.t + 7, Math.min(p.t + 15, ...[Math.max(p.t, ...(p.obey || []).map(o => o[2])) + 1.5]))); round = [a, b]; live.choose(p.side === 'gold' ? 'shift' : 'red'); live.jump(a); }
  else { if (w.t !== null && w.t !== undefined && w.t !== '') live.jump(+w.t); else if (w.fresh) live.jump(good()); if (w.who !== undefined && w.who !== null) live.choose(COL[w.who] ? w.who : null); }
  if (hold || calm && !w.play) { live.stop(); if (!hold) stage.classList.add('ready'); } else { live.play(); if (!live.plain) live.tell(); }
}
addEventListener('message', e => { const m = e.data; if (!m || !m.ring) return; if (m.lang) { H.lang = m.lang === 'zh' ? 'zh-CN' : 'en'; words(); } if (m.mode) live.view(m.mode); if (m.room) { room = m.room; all(); } if (m.go) { soloed = 1; goto2(Object.assign({ play: 1 }, m.go)); } if (m.sound && !live.loud && SOUND[live.id]) live.sound(true); if (m.stop) live.stop(); if (m.play) live.play(); if (m.full) big1(); });
function tell() { if (!ONLY || parent === window) return; if (ONLY === 'stage') { const h = room ? HIGH(innerWidth, room, live.plain) : 0; stage.style.height = h && !full() ? h + 'px' : ''; if (h && h !== tell.h) { tell.h = h; say({ ringheight: h }); } return; } if (SOLO) return; const e = ONLY === 'four' ? $('#four') : $('#count'), h = Math.ceil(e.getBoundingClientRect().height); if (h && h !== tell.h) { tell.h = h; say({ ringheight: h }); } }
function theatre(dt) { if (SOLO) { if (!inview && !full()) { if (live.on) { live.stop(); live.held = 1; } return; } solo(); live.frame(dt, 1); return; } if (ONLY) return; const r = sec.getBoundingClientRect(); const way = r.bottom > vh * .6 && live.p >= 1 ? 'night' : ''; if ((H.dataset.way || '') !== way) { if (way) H.dataset.way = way; else delete H.dataset.way; } if (r.bottom < vh * .25 || r.top > vh) { if (live.on) { live.stop(); live.held = 1; } return; } const p = calm ? (-r.top > vh * WAY * .5 ? 1 : 0) : clamp(-r.top / (vh * (WAY - .06)), 0, 1), o = 1 - step(p, .04, .5); if (open.o !== o) { open.o = o; open.style.opacity = o; open.style.visibility = o ? '' : 'hidden'; } live.frame(dt, p); }
/* somebody has pressed a button that leads into the night: then it is heard as well */
const hear = () => { if (SOUND[live.id] && !live.loud) live.sound(true); };
/* down onto the stage */
const down = how => scrollTo({ top: sec.getBoundingClientRect().top + scrollY + vh * WAY + 2, behavior: how || (calm ? 'auto' : 'smooth') });
/* the films: each in its place under the stage, the first one at the top, too. A place without its file does not show. */
const REEL = { FILM, FOURTH }, only = () => open.classList.add('nofilm');
function reel(k) {
  if (window.FILM) { window.FILM.open(k === 'FILM' ? 'ring' : 'uncut'); return; }
  const d = $('#show'), v = $('video', d); if (v.dataset.k !== k) { v.dataset.k = k; v.textContent = ''; v.src = REEL[k]; if (k === 'FILM') for (const l in SUBS) if (SUBS[l]) { const s = document.createElement('track'); s.kind = 'subtitles'; s.srclang = l; s.label = l === 'zh' ? '中文' : 'English'; s.src = SUBS[l]; v.append(s); } }
  v.poster = '../media/cab.jpg'; if (v.error) v.load(); d.showModal(); v.play().catch(() => { });
}
function places() {
  let n = 0; $$('.reel').forEach(b => { const k = b.dataset.film; b.hidden = !REEL[k]; b.onclick = () => reel(k); if (!REEL[k]) return; n++; const s = Math.round(LONG[k]); $('time', b).textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); });
  $('#films').hidden = !n; open.classList.toggle('nofilm', !REEL.FILM);
}
places(); filmB.onclick = () => reel('FILM');
/* what the film should tell first lies behind one click */
const after2 = $('#after'), foldB = $('#fold button'), toFour = () => $('#four').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
function unfold(go) { if (after2.hidden) { after2.hidden = false; $$('video[data-poster]', after2).forEach(v => { v.poster = v.dataset.poster; }); if (go) try { localStorage.setItem('nwt-seen', '1'); } catch { } $('#fold').classList.add('open'); foldB.setAttribute('aria-expanded', 'true'); load(); four.size(); if (A.ready) measure(); } if (go) toFour(); }
foldB.onclick = () => unfold(1);
$('#show').addEventListener('close', () => $('#show video').pause());

/* ---------- 2 and 3: its numbers, and the other nights ---------- */
function count() { const q = window.FOUR, z = zh(), m = Math.round(q.seconds / 60), k = q.asked.toLocaleString('en'); $('#count p').innerHTML = z ? `四个晚上，一共 <b>${m}</b>&nbsp;分钟。六个 AI 总共被问了 <b>${k}</b>&nbsp;次：现在怎么办？说了 <b>${q.lines}</b>&nbsp;句话，写了 <b>${q.programs}</b>&nbsp;段程序。` : `Four nights, <b>${m}</b>&nbsp;minutes. <b>${k}</b>&nbsp;times one of the six was asked: what&nbsp;now? They said <b>${q.lines}</b>&nbsp;lines and wrote <b>${q.programs}</b>&nbsp;programs.`; $$('#count .six li b').forEach((b, i) => { b.textContent = RING.nm(SIX[i]); }); }
/* the six step out of the steam */
const SIX = ['girl', 'big', 'medic', 'v', 'shift', 'red']; $('#count .six').innerHTML = SIX.map(k => `<li class="${k}" style="--c:${COL[k]}"><video muted playsinline preload="none" src="media/six/${k}.mp4"${calm ? ` poster="media/six/${k}.jpg"` : ''}></video><b></b></li>`).join(''); let out6 = 0;
function six() { if (out6 || calm || SOLO || ONLY === 'four') return; const r = $('#count .six').getBoundingClientRect(), V = $$('#count .six video'); if (r.top < vh * 1.8) V.forEach(v => { if (v.preload !== 'auto') v.preload = 'auto'; }); if (r.top < vh * .72 && r.bottom > 0) { out6 = 1; V.forEach((v, i) => { const q = v.play(); if (q) q.catch(() => { v.poster = `media/six/${SIX[i]}.jpg`; }); }); } }
const ol = $('#nights ol'); ol.innerHTML = LIVE.map(id => `<li data-id="${id}"><button type="button"><span class="still"><img src="media/${id}_tile.jpg" alt="" loading="lazy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2l17 10L5 22z"/></svg></span><em></em><q></q></button></li>`).join(''); $$('li', ol).forEach(l => { l.firstChild.onclick = () => on(l.dataset.id, 1); });
function tiles() { const z = zh(); $$('li', ol).forEach(l => { const id = l.dataset.id, W = (window.LIVEWORDS || {})[id], here = id === live.id; l.classList.toggle('is', here); $('em', l).textContent = label(id) + (here ? z ? '　就在上面' : ', on the stage above' : ''); $('q', l).textContent = W ? W.end[z ? 1 : 0] : ''; }); }
/* another night onto the stage */
const fetched = id => NIGHTS[id] && (window.LIVEWORDS || {})[id];
function on(id, go) { if (!fetched(id)) { let n = 2; const done = () => { if (!--n && NIGHTS[id]) on(id, go); }; script(`data/${id}.js`, done); script(`data/words_${id}.js`, done); return; } if (live.id !== id) { live.stop(); live.load(id); live.came = 1; say({ ringnight: id }); } count(); tiles(); if (go) { live.came = 1; live.jump(good()); live.held = 1; $('#live .bar').inert = false; $('#live .bar .go').focus({ preventScroll: true }); if (!ONLY && !full() && sec.getBoundingClientRect().top < -vh * WAY - vh * .1) down(); } }
/* the same night, four times */
const need = {}, four = new RING.Four($('#four'), { need: ids => ids.forEach(id => { if (!NIGHTS[id] && !need[id]) { need[id] = 1; script(`data/${id}.js`, () => {}); } }) });
/* the words of the others are small: they come as soon as the page stands */
function others() { for (const id of LIVE) if (!(window.LIVEWORDS || {})[id]) script(`data/words_${id}.js`, () => { tiles(); four.words(); }); }

/* ---------- 4: twenty-one dry runs ---------- */
const ORDER = ['ring_a1', 'ring_a2', 'ring_a3', 'ring_a4', 'ring_a5', 'ring_a6', 'keep7', 'ring_a8', 'ring_01', 'ring_02', 'ring_03', 'ring_04', 'ring_05', 'ring_06', 'ring_07', 'ring_08', 'ring_09', 'ring_10', 'ring_11', 'ring_12b', 'ring_13'], A = { clk: $('#again time'), sec: $('#again'), cv: $('.streets canvas'), ol: $('.streets ol'), rows: [], t: 0, on: false }; A.x = A.cv.getContext('2d');
function load() { if (A.asked) return; A.asked = 1; const miss = ORDER.filter(id => !NIGHTS[id]).map(id => `data/${id}.js`); if (!window.WORDS) miss.push('data/words.js'); let n = miss.length; for (const s of miss) script(s, () => { if (!--n) rows(); }); if (!n) rows(); }
function rows() {
  RING.seventh(); A.ol.textContent = ''; A.rows = ORDER.filter(id => NIGHTS[id]).map(id => { const N = RING.prepare(NIGHTS[id]), W = window.WORDS, D = W.door[id] || {}, whole = !!N.whole, door = whole ? 260.4 : N.shut, L = (whole ? N.lines : N.last).map((l, i) => Object.assign({ i }, l)).filter(l => BODIES.includes(l.who) && l.t <= door && l.t > door - 32), l = L[L.length - 1], say = D.say || [[l.who, l.text, whole ? W.lines[l.i] : W.last[id][l.i]]], shut = D.at || door, two = say.length > 1, kin = N.question.end, seat = whole ? 'girl' : N.seat, turned = !whole && !N.flyer.down;
    const li = el('li'), b = el('button'); b.type = 'button'; if (two) li.className = 'two'; b.innerHTML = `<span class="k"></span><span class="ws">${say.map(() => '<span class="w"><q></q><i></i></span>').join('')}</span><span class="s"></span>`; li.append(b); A.ol.append(li); b.onclick = () => show(N); return { id, N, li, b, shut, say, two, next: D.next, seat, turned, kin: kin.kin, up: kin.picked_up, no: ORDER.indexOf(id) + 1 }; });
  tags(); measure(); A.ready = 1;
}
/* the seat, and who sits in it */
const SITS = { girl: ['noor', 11, 4, 38, 50], big: ['sunday', 6, 1, 48, 56] }, chair = r => { const q = SITS[r.seat]; return `<svg viewBox="0 0 60 60" aria-hidden="true"><use href="#seat"/>${q ? `<use href="#${q[0]}" x="${q[1]}" y="${q[2]}" width="${q[3]}" height="${q[4]}"/>` : ''}</svg>`; };
function tags() { const z = zh(); for (const r of A.rows) { $('.k', r.b).textContent = r.no; r.b.setAttribute('aria-label', z ? `第 ${r.no} 次排练` : `Dry run ${r.no}`); $$('.w', r.b).forEach((w, i) => { const [who, en, cn] = r.say[i], s = z ? cn : en; $('q', w).textContent = s; w.classList.toggle('long', s.length > (z ? 20 : 42)); $('i', w).textContent = name(who); w.style.setProperty('--c', COL[who]); }); const e = $('.s', r.b); e.className = 's' + (r.seat ? ' in ' + r.seat : r.turned ? ' nope' : ''); e.style.setProperty('--c', COL[r.seat] || '#fff'); e.innerHTML = r.turned ? `<span>${z ? '没有落地' : 'Never landed'}</span>` : `<span>${r.seat ? name(r.seat) : z ? '空着' : 'Empty'}${r.kin ? `<small>${r.up ? z ? name(r.kin) + ' 接了' : name(r.kin) + ' picks up' : z ? '没有人接' : 'Nobody picks up'}</small>` : ''}</span>${chair(r)}`; } }
function measure() { const r = A.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); A.W = r.width; A.H = r.height; A.d = d; A.cv.width = r.width * d; A.cv.height = r.height * d; A.rows.forEach(q => { q.y = q.li.offsetTop; q.h = q.li.offsetHeight; }); A.dirty = 1; }
function again(dt) {
  if (after2.hidden || ONLY) return; const r = A.sec.getBoundingClientRect(); if (r.top < vh * 2.2) load(); if (!A.ready || r.bottom < 0 || r.top > vh) return; const b = A.cv.getBoundingClientRect(), seen = b.top < vh * .62 && b.bottom > vh * .2;
  if (seen && !A.begun) { A.begun = 1; A.dirty = 1; if (calm) $('#runall').hidden = false; else A.on = true; }
  /* when all the others are over the clock goes slower: one telephone still rings */
  if (A.on && seen) { A.t += dt * mix(24, 4, step(A.t, 283, 288)); A.dirty = 1; if (A.t > 299) { A.on = false; const e = A.rows.find(q => q.two) || A.rows[A.rows.length - 1], y0 = e.li.getBoundingClientRect().bottom; A.sec.classList.add('ran'); measure(); /* on a phone the rows grow now: what is being read stays where it is */ const y1 = e.li.getBoundingClientRect().bottom; if (Math.abs(y1 - y0) > 1) scrollBy({ top: y1 - y0, behavior: 'instant' }); } } if (!A.dirty) return; A.dirty = 0; const x = A.x; x.setTransform(A.d, 0, 0, A.d, 0, 0); x.clearRect(0, 0, A.W, A.H); A.clk.textContent = RING.clock(Math.min(A.t, 299)); for (const q of A.rows) line(x, q, A.t);
}
function line(x, q, t) {
  const N = q.N, y0 = q.y, h = q.h, W = A.W, end = t >= q.shut; if (q.end !== end) { q.end = end; q.li.classList.toggle('end', end); } if (q.two) q.li.classList.toggle('both', t >= q.next); x.fillStyle = '#29232f'; x.fillRect(0, y0 + h - 1, W, 1); const flash = t - q.shut, fade = q.two ? 1.8 : 5; if (end) { if (flash < fade && !calm) { x.globalAlpha = 1 - flash / fade; x.fillStyle = '#fff'; x.fillRect(0, y0, W, h - 1); x.globalAlpha = 1; } return; }
  const X0 = W > 760 ? W * .055 : 40, X = a => X0 + (a + 136) / 276 * (W - X0), Y = l => y0 + h * .1 + (l + 27) / 36 * h * .8; x.fillStyle = '#0f0d13'; x.fillRect(X0, Y(-21.5), W, Y(.3) - Y(-21.5)); const lit = N.card && t >= N.card.lit; x.fillStyle = lit ? '#FFC400' : '#5a450b'; for (const a of [97, 120]) for (let l = -20; l < 0; l += 5) x.fillRect(X(a) - 2, Y(l), 4, h * .055); x.lineCap = 'round';
  for (const id in N.machines) { const m = N.machines[id]; if (m.kind === 'av') continue; const p = where(m.tr, t, tmp); if (!p) continue; const s = now(m.side, t, 'none'), wr = now(m.state, t, 'ok') === 'wreck', c = Math.cos(p.yaw * Math.PI / 180), k = m.size[0] / 2; x.strokeStyle = wr ? '#3a3342' : s === 'red' ? '#FF0A2A' : s === 'gold' ? '#FFD94A' : '#6d6379'; x.lineWidth = Math.max(2, h * .055); const sn = Math.sin(p.yaw * Math.PI / 180); x.beginPath(); x.moveTo(X(p.a - c * k), Y(p.l + sn * k)); x.lineTo(X(p.a + c * k), Y(p.l - sn * k)); x.stroke(); }
  for (const id of ['shift', 'medic', 'v', 'big', 'girl']) { const P = N.people[id]; if (!P) continue; x.strokeStyle = COL[id]; x.lineWidth = 1.3; x.globalAlpha = .75; x.beginPath(); let on = 0; for (let k = 14; k >= 0; k--) { const p = where(P.tr, t - k * 1.3, tmp); if (!p) { on = 0; continue; } on ? x.lineTo(X(p.a), Y(p.l)) : x.moveTo(X(p.a), Y(p.l)); on = 1; } x.stroke(); x.globalAlpha = 1; const p = where(P.tr, t, tmp); if (p) { const g = RING.halo(COL[id]), s = h * .34; x.drawImage(g, X(p.a) - s, Y(p.l) - s, s * 2, s * 2); x.fillStyle = '#fff'; x.beginPath(); x.arc(X(p.a), Y(p.l), Math.max(1.6, h * .045), 0, 7); x.fill(); } }
  if (lit) { const c = place(N, G, 'card', t); if (c) { x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.globalAlpha = .9; x.beginPath(); x.moveTo(X(c.a), Y(c.l)); x.lineTo(X(c.a), y0); x.stroke(); x.globalAlpha = 1; } }
  const f = N.flyer; if (f && f.down && t > f.coming) { const g = clamp((t - f.coming) / (f.down - f.coming), 0, 1), o = clamp((t - f.leaves) / 7, 0, 1), s = mix(3, 1, g) * (1 + 2 * o) * h * .17; x.fillStyle = '#fff'; x.globalAlpha = (.35 + .65 * g) * (1 - o); x.fillRect(X(f.at[0]) - s * 1.6, Y(f.at[1]) - s * .8, s * 3.2, s * 1.6); x.globalAlpha = 1; }
  /* the white light where his phone is: it flares with the ring and stands still when he has picked up */
  const c = q.two && N.call; if (c && t >= c.rings[0]) { const up = t >= c.up, k = up ? 1 : Math.max(.2, 1 - (t - c.rings[c.rings.length - 1]) / 1.2), px = X(c.at[0]), py = Y(c.at[1]), s = h * (.3 + .5 * k); x.globalAlpha = k; x.drawImage(RING.halo('#ffffff'), px - s, py - s, s * 2, s * 2); x.fillStyle = '#fff'; x.fillRect(px - s * 1.5, py - .8, s * 3, 1.6); x.fillRect(px - .8, py - s, 1.6, s * 2); x.fillRect(px - 5, py - 3.4, 10, 6.8); x.globalAlpha = 1; }
}
const tmp = {};
$('#runall').onclick = $('#rerun').onclick = () => { $('#runall').hidden = true; A.sec.classList.remove('ran'); measure(); A.t = 0; A.on = true; A.begun = 1; A.dirty = 1; };

/* one of them, large */
const one = $('#one'); let big = null;
function show(N, at) { const from = at === undefined ? Math.max(0, (N.shut || 260.4) - 31) : at; big = new Player($('.player', one), N, G, { small: 1, t0: from }); one.showModal(); const w = $('.which', one); w.className = 'which'; big.row = A.rows.find(r => r.N === N); big.words(); big.size(); big.t = from; which(); big.play(); }
function which() { if (!big) return; const w = $('.which', one), r = big.row, z = zh(); w.innerHTML = (r.turned ? '' : chair(r)) + `<span>${z ? `第 ${r.no} 次：` : `Dry run ${r.no}: `}${r.turned ? z ? '没有落地' : 'never landed' : r.seat ? name(r.seat) : z ? '空着' : 'empty'}</span>`; }
one.addEventListener('close', () => { if (one.open) return; big = null; $('.player', one).textContent = ''; });
/* the third sentence opens the night in which he picks up, a breath before the ring */
const picked = () => { const r = A.rows.find(r => r.id === 'ring_12b'); if (r) show(r.N, 287); else { load(); setTimeout(picked, 150); } }; $('#picked').onclick = picked;
for (const b of $$('dialog .shut')) b.onclick = () => b.parentNode.close();

/* ---------- all of it together ---------- */
function words() { $('#lang').textContent = zh() ? 'EN' : '中文'; $('#lang').setAttribute('aria-label', zh() ? 'EN: switch to English' : '中文：切换到中文'); document.title = zh() ? '别接 LET IT RING' : 'LET IT RING'; $$('dialog .shut').forEach(b => { b.textContent = zh() ? '关上' : 'Close'; }); live.words(); count(); tiles(); four.words(); if (A.ready) tags(), measure(); if (big) big.words(), which(); }
$('#lang').onclick = () => { H.lang = zh() ? 'en' : 'zh-CN'; try { localStorage.setItem('drive-lang', zh() ? 'zh' : 'en'); } catch { } try { history.replaceState(null, '', location.pathname + location.hash); } catch { } words(); };
/* #t=195&who=girl&hold leads to one second, one head, standing still; night=n03 to another night */
function link() {
  const g = k => (new RegExp('(?:^|[#&])' + k + '=([\\w.]+)').exec(location.hash) || [])[1], t = g('t'), w = g('who'), n = nightOf(g('night')), m = g('mode'), night = /(^#|&)night\b/.test(location.hash); if (t === undefined && !night) return; if (m) live.view(m); if (g('code')) live.codes(true);
  if (n && STAGE.includes(n) && n !== live.id) { if (!fetched(n)) { on(n); const id = setInterval(() => { if (live.id === n) { clearInterval(id); link(); } }, 80); return; } on(n); }
  live.came = 1; down('instant'); live.jump(t === undefined ? good() : +t); live.choose(w ? COL[w] || w === 'all' ? w : null : t === undefined ? HEAD : null); live.held = !/hold/.test(location.hash) && !calm; if (!live.held) { live.stop(); if (calm && !/hold/.test(location.hash)) stage.classList.add('ready'); }
}
addEventListener('hashchange', link);
/* the way "Into the night" in the bar leads to this very page: also when the address does not change by it */
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-to=night]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.pathname !== location.pathname) return; e.preventDefault(); down(); hear(); });
if (ONLY === 'four') unfold();
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const p = big || (live.p >= 1 && sec.getBoundingClientRect().bottom > vh * .5 && !$('dialog[open]') ? live : null); if (!p) return; const T = e.target, btn = T.closest && T.closest('button,a'); if (e.key === ' ' && !btn) { e.preventDefault(); p.toggle(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); p.jump(p.t + (e.key === 'ArrowLeft' ? -5 : 5)); } else if (p === live && !live.plain && /^[1-6]$/.test(e.key)) { const w = ['girl', 'big', 'medic', 'v', 'shift', 'red'][+e.key - 1]; p.choose(p.who === w ? null : w); } else if (p === live && e.key === '0') p.choose(null); else if (p === live && e.key === 'Escape') { if (!live.shutMenus() && !full() && !ONLY) leave(); } });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(all, 90); });
function all() { if (ONLY === 'stage') tell(); vh = ONLY && !SOLO ? innerHeight : stage.clientHeight; if (!ONLY || SOLO) { live.lay(); live.words(); } four.size(); if (A.ready) measure(); if (big) big.size(); }
/* a slower machine gets fewer dots, not fewer pictures */
let last = 0, heavy = 0; function tick(ts) { requestAnimationFrame(tick); if (document.hidden) { last = ts; return; } const raw = (ts - last) / 1000, dt = Math.min(raw, .1); last = ts; if (raw < .5) { heavy = raw > .024 ? heavy + 1 : Math.max(0, heavy - .4); if (heavy > 26 && live.st.dpr > 1) { heavy = 0; live.st.dpr = Math.max(1, live.st.dpr - .5); live.st.size(); } }
  if (big) { big.frame(dt); const w = $('.which', one); w.classList.toggle('on', big.t >= (big.N.shut || 260.4)); return; } if (window.FILM && window.FILM.on) return; theatre(dt); four.frame(dt, vh); six(); if (ONLY) tell(); again(dt); }
window.RINGPAGE = { live, four, unfold, reel, on, down, A, get big() { return big; } };
live.load(NIGHT); words(); all(); if (!SOLO) others(); $('#into').classList.remove('due'); if (window.DUE) down(); try { const u = document.referrer && new URL(document.referrer); straight = u && u.origin === location.origin && u.pathname !== location.pathname && /(^#|&)(night|t)\b/.test(location.hash) ? 1 : 0; } catch { } stand(); say({ ringready: 1 }); (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { all(); link(); }); requestAnimationFrame(ts => { last = ts; tick(ts); });
})();
