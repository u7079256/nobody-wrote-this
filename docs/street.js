/* the page: two switches, lamps, loops, rain. Everything else hangs itself on STREET. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement;
const STREET = window.STREET = {
  get zh() { return H.lang !== 'en'; }, get deep() { return H.classList.contains('deep'); }, get calm() { return H.dataset.motion === 'calm'; }, frozen: false,
  say(name, detail) { document.dispatchEvent(new CustomEvent('street:' + name, { detail })); }, on(name, f) { document.addEventListener('street:' + name, e => f(e.detail)); }
};

/* ---------- the two switches ---------- */
function titles() { const m = $('#words'); if (!m) return; const w = JSON.parse(m.textContent)[STREET.zh ? 'zh' : 'en']; document.title = w.title; $('#lang').lang = STREET.zh ? 'en' : 'zh-CN'; }
function remember() {
  try { localStorage.setItem('drive-lang', STREET.zh ? 'zh' : 'en'); localStorage.setItem('nwt-depth', STREET.deep ? 'deep' : 'plain'); } catch { }
  const u = new URL(location); if (u.searchParams.has('lang')) u.searchParams.set('lang', STREET.zh ? 'zh' : 'en'); u.searchParams.delete('deep'); if (STREET.deep) u.searchParams.set('depth', 'deep'); else u.searchParams.delete('depth');
  try { history.replaceState(history.state, '', u); } catch { }
}
/* the page stays where it is while its texts change under it: whatever stood in the middle stands there again */
function keepPlace(f) {
  const mid = innerHeight * .4, near = $$('main h2, main h3, main .keep').map(e => [e, e.getBoundingClientRect().top]).filter(([e, t]) => e.offsetParent).sort((a, b) => Math.abs(a[1] - mid) - Math.abs(b[1] - mid))[0];
  f(); if (near && scrollY > 80) { const d = near[0].getBoundingClientRect().top - near[1]; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); }
}
let turning = 0;
function turnTo(f) {                                          // the plates in sight turn like the slats of a street billboard
  const P = STREET.calm ? [] : $$('[data-turn]').filter(e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.height; });
  if (!P.length || turning) { keepPlace(f); return; }
  turning = 1; P.forEach(e => e.classList.add('turn', 'away'));
  setTimeout(() => { keepPlace(f); P.forEach(e => { e.classList.remove('away'); e.classList.add('back'); }); setTimeout(() => { P.forEach(e => e.classList.remove('turn', 'back')); turning = 0; }, 320); }, 175);
}
function setDeep(d) { if (d === STREET.deep) return; turnTo(() => { H.classList.toggle('deep', d); marks(); remember(); STREET.say('depth', d); }); }
function setLang(zh) { if (zh === STREET.zh) return; turnTo(() => { H.lang = zh ? 'zh-CN' : 'en'; titles(); marks(); remember(); STREET.say('lang', zh ? 'zh' : 'en'); }); }
STREET.setDeep = setDeep; STREET.setLang = setLang;
/* language and depth go along to the next page: in the memory all pages share, and where there is none (a page opened from the disk) in the address. A page that comes back out of the browser's memory looks what was chosen meanwhile */
{
  const keep = (k, v) => { try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch { return false; } };
  const along = e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.hasAttribute('download') || a.protocol !== location.protocol || a.host !== location.host || a.getAttribute('href')[0] === '#' || !/(\.html|\/)$/.test(a.pathname)) return; const l = STREET.zh ? 'zh' : 'en', d = STREET.deep ? 'deep' : 'plain', ok = keep('drive-lang', l) && keep('nwt-depth', d); if (ok && location.protocol !== 'file:') return; const u = new URL(a.href); u.searchParams.set('lang', l); if (STREET.deep) u.searchParams.set('depth', d); a.href = u.href; };
  for (const k of ['pointerdown', 'mousedown', 'touchstart', 'focusin', 'click', 'contextmenu']) document.addEventListener(k, along, { capture: true, passive: true });
  /* a language in the address counts once: kept, it leaves the address, so that a later choice is not undone by it */
  if (new URLSearchParams(location.search).has('lang') && location.protocol !== 'file:' && keep('drive-lang', STREET.zh ? 'zh' : 'en')) { const u = new URL(location); u.searchParams.delete('lang'); try { history.replaceState(history.state, '', u); } catch { } }
  addEventListener('pageshow', e => { if (!e.persisted) return; try { const l = localStorage.getItem('drive-lang'), d = localStorage.getItem('nwt-depth'); if (l) setLang(l === 'zh'); if (d) setDeep(d === 'deep'); } catch { } });
}
function marks() { $$('#depth button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.d === '1') === STREET.deep))); }
$$('#depth button').forEach(b => b.onclick = () => setDeep(b.dataset.d === '1')); $('#lang').onclick = () => setLang(!STREET.zh); titles(); marks();

/* ---------- movement: the system proposes, the switch decides. Calm: pictures still run, rain falls thinner, nothing flashes or shakes ---------- */
$$('.motion').forEach(b => b.onclick = () => { const m = STREET.calm ? 'on' : 'calm'; H.dataset.motion = m; try { localStorage.setItem('nwt-motion', m); } catch { } motionMarks(); STREET.say('motion', m); });
function motionMarks() { $$('.motion').forEach(b => b.setAttribute('aria-pressed', String(!STREET.calm))); } motionMarks();

/* ---------- the lamp post has the colour of the place that stands in the middle; a toy of the street may take it over ---------- */
const LAMPS = $$('[data-light]').filter(e => e !== H); let taken = null, light = 'white';
const PLACES = $$('#page>header, #page section[id]'); let at = '';
function lampNow() { const mid = innerHeight * .52; let c = 'white', w = ''; for (const e of LAMPS) { const r = e.getBoundingClientRect(); if (r.top < mid && r.bottom > mid && r.height && r.left < innerWidth * .6 && r.right > innerWidth * .4) c = e.dataset.light; } for (const e of PLACES) { const r = e.getBoundingClientRect(); if (r.top < innerHeight * .8 && r.bottom > innerHeight * .2) w = e.id; } if (w !== at) H.dataset.at = at = w; setLight(taken || c); }
function setLight(c) { if (c === light) return; light = c; H.dataset.light = c; const p = $('#post'); if (p && !STREET.calm) { p.classList.remove('turns'); void p.offsetWidth; p.classList.add('turns'); } if (window.RAIN) RAIN.color(LIGHT[c]); STREET.say('light', c); }
const LIGHT = { red: '255,96,106', gold: '255,214,130', blue: '160,186,255' };
let lampTick = 0; addEventListener('scroll', () => { H.classList.add('walk'); H.classList.toggle('off', scrollY > 24); if (!lampTick) lampTick = requestAnimationFrame(() => { lampTick = 0; lampNow(); if (!STREET.calm) H.style.setProperty('--far', (-Math.min(6, scrollY / Math.max(1, H.scrollHeight - innerHeight) * 6)).toFixed(2) + 'vh'); }); }, { passive: true }); setTimeout(lampNow, 0); $$('.steps').forEach(s => s.addEventListener('scroll', lampNow, { passive: true }));
document.addEventListener('play:light', e => { taken = e.detail && e.detail.color || null; lampNow(); });
/* pictures run only while they are seen */
const loops = new Set(); let held = false;
const tall = v => { if (v.dataset.tall && innerWidth < 760) { v.dataset.src = v.dataset.tall + '.mp4'; v.dataset.poster = v.dataset.tall + '.jpg'; delete v.dataset.tall; } if (v.dataset.wide && innerWidth >= 1000) { v.dataset.src = v.dataset.wide + '.mp4'; v.dataset.poster = v.dataset.wide + '.jpg'; delete v.dataset.wide; } };
$$('video[data-tall],video[data-wide]').forEach(tall);
function run(v) { if (held || v.dataset.hold) return; if (v.dataset.poster && !v.poster) v.poster = v.dataset.poster; if (v.preload === 'none') v.preload = 'auto'; if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; } v.play().catch(() => { }); }
const loopEye = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { loops.add(v); run(v); } else { loops.delete(v); v.pause(); } }), { rootMargin: '12% 0px' });
STREET.watch = r => $$('video[data-loop]', r).forEach(v => { v.muted = true; loopEye.observe(v); }); STREET.watch(document);
STREET.run = run;
const nearEye = new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.unobserve(e.target); e.target.poster = e.target.dataset.poster; }), { rootMargin: '2200px 0px' }); $$('video[data-poster]').forEach(v => nearEye.observe(v));
/* the small pictures further down are fetched as soon as the first screen stands: nothing shows an empty frame */
addEventListener('scroll', () => setTimeout(() => $$('.step img[loading=lazy], .daylane img[loading=lazy]').forEach(i => { i.loading = 'eager'; }), 900), { once: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) loops.forEach(v => v.pause()); else loops.forEach(run); });

/* bought silence: everything stands still, also the drops in the air */
STREET.hold = yes => { held = yes; STREET.frozen = yes; if (yes) loops.forEach(v => v.pause()); else loops.forEach(run); H.classList.toggle('silent', yes); STREET.say('hold', yes); };

/* ---------- the name over the street comes when the big one has gone ---------- */
new IntersectionObserver(([e]) => H.classList.toggle('past', !e.isIntersecting), { rootMargin: '-60px 0px 0px' }).observe($('#top h1') || document.body);

/* ---------- rain: it falls on the things of the page and breaks there ---------- */
var RAIN = (() => {
  const c = $('#rain'); if (!c) return null; const x = c.getContext('2d'); let W, Q, D, drops = [], bits = [], roofs = [], last = 0, on = false, col = '226,236,240';
  const R = Math.random, make = first => { const z = R(); return { x: R() * W * 1.12, y: first ? R() * Q : -40 - R() * Q * .5, v: (760 + 900 * z) * D, l: (9 + 24 * z) * D, a: .05 + .17 * z * z, z }; };
  function size() { D = Math.min(devicePixelRatio || 1, 1.5); W = c.width = innerWidth * D | 0; Q = c.height = innerHeight * D | 0; const n = Math.min(170, 40 + innerWidth * innerHeight / 7600) * (STREET.calm ? .34 : 1) | 0; drops = Array.from({ length: n }, () => make(true)); look(); }
  function look() {                                           // what lies in the way: [left, right, top] of everything that says data-wet
    roofs = []; for (const e of wet) { const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || r.width < 8) continue; const up = parseFloat(e.dataset.wet) || 0; roofs.push([r.left * D, r.right * D, (r.top + up * r.height) * D]); }
  }
  let wet = $$('[data-wet]'), dirty = true; addEventListener('scroll', () => { dirty = true; }, { passive: true }); addEventListener('resize', size); STREET.wet = () => { wet = $$('[data-wet]'); dirty = true; };
  const slant = -.085;
  function frame(t) {
    if (!on) return; requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000); last = t; if (dirty) { look(); dirty = false; }
    x.clearRect(0, 0, W, Q); x.lineCap = 'round';
    for (const d of drops) {
      if (!STREET.frozen) {
        const y0 = d.y, q = STREET.calm ? .42 : 1; d.y += d.v * dt * q; d.x += d.v * slant * dt * q;
        if (d.z > .42 && !STREET.calm) for (const r of roofs) if (y0 < r[2] && d.y >= r[2] && d.x > r[0] && d.x < r[1]) {
          if (bits.length < 90) for (let k = 0; k < 3; k++) bits.push({ x: d.x, y: r[2], vx: (R() - .5) * 190 * D, vy: -(50 + R() * 130) * D, t: 0, a: d.a * 2.6 }); Object.assign(d, make()); break;
        }
        if (d.y - d.l > Q || d.x < -20) Object.assign(d, make());
      }
      x.strokeStyle = `rgba(${col},${d.a})`; x.lineWidth = (.7 + d.z * .9) * D; x.beginPath(); x.moveTo(d.x, d.y); const l = STREET.frozen ? d.l * .28 : d.l; x.lineTo(d.x - l * slant, d.y - l); x.stroke();
    }
    x.fillStyle = `rgb(${col})`; bits = bits.filter(b => (b.t += STREET.frozen ? 0 : dt) < .26);
    for (const b of bits) { if (!STREET.frozen) { b.vy += 900 * D * dt; b.x += b.vx * dt; b.y += b.vy * dt; } x.globalAlpha = Math.min(.8, b.a) * (1 - b.t / .26); x.fillRect(b.x, b.y, 1.6 * D, 1.6 * D); } x.globalAlpha = 1;
  }
  const go = v => { if (v && !on) { on = true; last = performance.now(); dirty = true; requestAnimationFrame(frame); } else if (!v) on = false; };
  size(); go(true); document.addEventListener('visibilitychange', () => go(!document.hidden));
  STREET.on('motion', size); return { color(c2) { col = c2 || '226,236,240'; }, go };
})();

/* the puppet: strings that hang from a script (or, turned over, from a tree of lines), and somebody who cuts them */
(() => {
  const P = $('.puppet'); if (!P) return; const box = $('.who', P), c = $('canvas', P), x = c.getContext('2d'), free = $('.free', P), rec = $('.rec', P), clock = $('.reclight', P);
  // where the strings hold her, in parts of the picture: read off the first frame
  const HOLD = JSON.parse(P.dataset.hold), AR = +P.dataset.ar || 16 / 9; let W = 0, Q = 0, D = 1, ropes = [], bits = [], state = 'puppet', seen = false, last = 0, t0 = 0;
  const place = ([u, v]) => { const f = Math.max(W / AR, Q), w = f * AR, [px, py] = getComputedStyle(free).objectPosition.split(' ').map(n => parseFloat(n) / 100); return [(W - w) * px + u * w, (Q - f) * py + v * f]; };
  function rope(a, b, n, slack) { const p = []; for (let i = 0; i <= n; i++) { const k = i / n; p.push({ x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, px: 0, py: 0 }); } p.forEach(q => { q.px = q.x; q.py = q.y; }); return { p, len: Math.hypot(b[0] - a[0], b[1] - a[1]) / n * (slack || 1.012), top: a, end: b }; }
  function hang() {
    ropes = []; bits = []; const N = HOLD.length;
    if (!STREET.deep) HOLD.forEach((h, i) => { const e = place(h), a = [W * (.5 + (i - (N - 1) / 2) * .115) + (e[0] - W / 2) * .35, -6]; const r = rope(a, e, 13); r.tag = i + 1; ropes.push(r); });
    else {                                                    // a tree: one root, forks, a line at the end of every branch
      const root = [W * .5, Q * .02], mid = [[W * .24, Q * .15], [W * .52, Q * .13], [W * .8, Q * .15]]; mid.forEach(m => ropes.push({ ...rope(root, m, 4), node: 1 }));
      HOLD.forEach((h, i) => { const m = mid[Math.min(2, Math.floor(i * 3 / N))]; ropes.push({ ...rope(m, place(h), 9), leaf: i + 1 }); });
      [[W * .08, Q * .33], [W * .38, Q * .30], [W * .93, Q * .32]].forEach((e, i) => ropes.push({ ...rope(mid[i], e, 5), dead: 1 }));
    }
    ropes.forEach(r => { r.a = r.b = true; });
  }
  function size() { const b = box.getBoundingClientRect(); if (!b.width) return; D = Math.min(devicePixelRatio || 1, 2); W = b.width; Q = b.height; c.width = W * D; c.height = Q * D; hang(); if (state !== 'puppet') ropes = []; }
  function cut() {
    const out = []; for (const r of ropes) { const n = r.p.length, k = Math.max(2, Math.floor(n * (.34 + Math.random() * .2))), up = { ...r, p: r.p.slice(0, k), b: false }, lo = { ...r, p: r.p.slice(k - 1).map(q => ({ ...q })), a: false, tag: 0, drop: t0 + 520 + Math.random() * 380 }; if (up.p.length > 1) { up.p[up.p.length - 1].py += 9; up.up = t0 + 260 + Math.random() * 200; } if (lo.p.length > 1) { lo.p[0].px += (Math.random() - .5) * 16; out.push(lo); } out.push(up); const q = r.p[k - 1]; for (let i = 0; i < 5; i++) bits.push({ x: q.x, y: q.y, vx: (Math.random() - .5) * 130, vy: -40 - Math.random() * 90, t: 0 }); }
    ropes = out;
  }
  function step(dt, t) {
    const g = 1500 * dt * dt; for (const r of ropes) {
      if (r.drop && t > r.drop) r.b = false; if (r.up && t > r.up) { r.a = false; r.p[0].py = r.p[0].y + 17; r.up = 0; r.gone = 1; }
      r.p.forEach((q, i) => { if ((i === 0 && r.a) || (i === r.p.length - 1 && r.b)) return; const vx = (q.x - q.px) * .985, vy = (q.y - q.py) * .985; q.px = q.x; q.py = q.y; q.x += vx + Math.sin(t / 700 + i * .5 + r.end[0]) * .035; q.y += vy + (r.gone ? -g * .2 : g); });
      for (let k = 0; k < 9; k++) for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], b = r.p[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = (d - r.len) / d, fa = i === 0 && r.a, fb = i + 1 === r.p.length - 1 && r.b; if (fa && fb) continue; const wa = fa ? 0 : fb ? 1 : .5, wb = fb ? 0 : fa ? 1 : .5; a.x += dx * m * wa; a.y += dy * m * wa; b.x -= dx * m * wb; b.y -= dy * m * wb; }
    }
    ropes = ropes.filter(r => r.a || r.b || r.p.some(q => q.y > -60 && q.y < Q + 60)); bits = bits.filter(b => (b.t += dt) < .5); bits.forEach(b => { b.vy += 600 * dt; b.x += b.vx * dt; b.y += b.vy * dt; });
  }
  function draw() {
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, Q); x.lineJoin = 'round'; const word = P.dataset[STREET.zh ? 'tagZh' : 'tagEn'], s = Math.max(.8, Math.min(1.25, W / 620));
    if (!STREET.deep && ropes.some(r => r.a && r.b)) { x.fillStyle = '#e9e2d0'; x.fillRect(W * .5 - W * .34, 0, W * .68, 8 * s); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(W * .5 - W * .34, 6 * s, W * .68, 2 * s); }
    for (const r of ropes) {
      x.beginPath(); r.p.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 4 * s; x.stroke(); x.strokeStyle = r.dead ? 'rgba(245,240,228,.4)' : '#f5f0e4'; x.lineWidth = 1.6 * s; x.stroke();
      if (r.b && !r.dead && !r.node) { const q = r.p[r.p.length - 1]; x.beginPath(); x.arc(q.x, q.y, 4.4 * s, 0, 7); x.fillStyle = '#f5f0e4'; x.fill(); x.strokeStyle = '#000'; x.lineWidth = 1; x.stroke(); }
      const plate = (q, ang, w, h, txt, on) => { x.save(); x.translate(q.x, q.y); x.rotate(ang); x.fillStyle = '#f5f0e4'; x.fillRect(-w / 2, -h / 2, w, h); x.fillStyle = '#0a0a0b'; x.font = `600 ${13 * s}px Plate, "PingFang SC", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, .5); x.restore(); };
      if (r.tag && r.p.length > 7) { const q = r.p[3 + (r.tag % 3)], n = r.p[4 + (r.tag % 3)]; plate(q, Math.atan2(n.y - q.y, n.x - q.x) - Math.PI / 2, 52 * s, 21 * s, word.replace('#', r.tag)); }
      if (r.node && r.b) plate(r.p[r.p.length - 1], 0, 30 * s, 20 * s, 'if'); if (r.leaf && r.p.length > 6) { const q = r.p[Math.floor(r.p.length * .55)]; plate(q, 0, 52 * s, 20 * s, word.replace('#', r.leaf)); } if (r.dead && r.b) plate(r.p[r.p.length - 1], 0, 52 * s, 20 * s, word.replace('#', '?'));
    }
    x.fillStyle = '#f5f0e4'; for (const b of bits) { x.globalAlpha = 1 - b.t / .5; x.fillRect(b.x, b.y, 2, 2); } x.globalAlpha = 1;
  }
  function frame(t) { if (!seen) return; requestAnimationFrame(frame); const dt = Math.min(.033, (t - last) / 1000); last = t; t0 = t; if (!STREET.frozen && (ropes.length || bits.length)) { step(dt, t); draw(); } else if (!ropes.length) x.clearRect(0, 0, c.width, c.height); if (state === 'rec') { const s = (t - recAt) / 1000; clock.textContent = `0:${String(Math.floor(s) % 60).padStart(2, '0')}`; } }
  let recAt = 0;
  function set(s) {
    if (s === state) return; const was = state; state = s; P.dataset.state = s;
    if (s === 'puppet') { free.dataset.hold = 1; free.pause(); try { free.currentTime = 0; } catch { } hang(); } else { delete free.dataset.hold; if (was === 'puppet') STREET.calm ? ropes = [] : cut(); if (s === 'free') STREET.run(free); }
    if (s === 'rec') { recAt = performance.now(); delete rec.dataset.hold; STREET.run(rec); free.pause(); } else { rec.dataset.hold = 1; rec.pause(); }
    draw();
  }
  free.dataset.hold = 1; rec.dataset.hold = 1; new ResizeObserver(size).observe(box); STREET.on('depth', () => { hang(); if (state !== 'puppet') ropes = []; draw(); }); STREET.on('lang', draw); if (document.fonts) document.fonts.ready.then(draw);
  $('.cut', P).onclick = () => { set('free'); const li = $$('.beats li', P)[1]; if (li) { const r = li.getBoundingClientRect(), off = innerWidth < 760 ? $('.hold', P).offsetHeight : 0; scrollBy({ top: r.top - off + 1, behavior: STREET.calm ? 'auto' : 'smooth' }); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = performance.now(); requestAnimationFrame(frame); choose(); } }).observe(box);
  const beats = $$('.beats li', P), order = ['puppet', 'free', 'rec']; let was = -1;
  const choose = () => { const line = innerHeight * (innerWidth < 760 ? .82 : .55); let k = 0; beats.forEach((b, i) => { if (b.getBoundingClientRect().top < line) k = i; }); if (k !== was) { was = k; set(order[k]); } };
  addEventListener('scroll', () => { if (seen) choose(); }, { passive: true });
})();

/* eleven seconds of six heads, as fast as they were: left of the white line it has happened */
(() => {
  $$('.chart').forEach(c => {
    const f = $('.field', c), s = $('.scroll', c), T = 11.4; let t0 = 0, on = false, hand = false; ['pointerdown', 'wheel', 'touchstart'].forEach(n => s.addEventListener(n, () => { hand = true; }, { passive: true }));
    const tick = now => { if (!on) return; const t = Math.min(T, (now - t0) / 1000); f.style.setProperty('--now', t / T * 100 + '%'); if (!hand && s.scrollWidth > s.clientWidth) s.scrollLeft = 96 + t / T * (s.scrollWidth - 96) - s.clientWidth * .62; if (t < T) requestAnimationFrame(tick); else { on = false; c.classList.add('done'); } };
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) { on = false; return; } if (STREET.calm || c.classList.contains('done')) { f.style.setProperty('--now', '100%'); return; } on = true; hand = false; t0 = performance.now() + 500; f.style.setProperty('--now', '0%'); requestAnimationFrame(tick); }, { threshold: .55 }).observe(c);
  });
})();

/* the other places of the street */

/* ---------- the cab comes once, stops, opens its door; then the way into the film is open ---------- */
$$('video[data-once]').forEach(v => {
  const box = v.closest('.cabin'); let gone = false; const open = () => box.classList.add('open');
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting || gone) return; gone = true; o.disconnect(); if (v.dataset.src) { v.src = v.dataset.src; v.preload = 'auto'; } v.muted = true; v.play().catch(open); v.addEventListener('timeupdate', () => { if (v.currentTime > 5.4) open(); }); v.addEventListener('ended', open); setTimeout(open, 9000); }, { threshold: .35 }).observe(box);
});

/* ---------- the films ---------- */
STREET.film = src => {
  if (!window.HTMLDialogElement) { location.href = src; return; }                       // an old telephone plays the file by itself
  let d = $('#cinema'); if (!d) { d = document.createElement('dialog'); d.id = 'cinema'; d.innerHTML = '<video controls playsinline></video><button type="button" class="shut"></button>'; const T = $('#over'); if (T) d.append(T.content.cloneNode(true)); document.body.append(d);
    /* the film has ended: the one that comes next, and the way on in this one. Nothing starts by itself; whoever seeks back sees the film again */
    const v = $('video', d), over = $('.over', d), show = on => { if (!over) return; over.hidden = !on; $('.fx-next', over).hidden = !on; $('.on', over).hidden = !/let_it_ring/.test(v.src); }; let end = false;
    v.addEventListener('ended', () => { end = true; try { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); else if (document.webkitFullscreenElement) document.webkitExitFullscreen(); else if (v.webkitDisplayingFullscreen) v.webkitExitFullscreen(); } catch { } show(true); }); for (const n of ['seeking', 'playing', 'emptied']) v.addEventListener(n, () => show(false));
    const shut = () => d.close(); $('.shut', d).onclick = shut; if (over) $('.on', over).onclick = shut;
    d.addEventListener('close', () => { v.pause(); show(false); STREET.say('film', false); loops.forEach(run); if (RAIN) RAIN.go(true); if (end && /let_it_ring/.test(v.src)) { if (STREET.openAfter) STREET.openAfter(); STREET.goTo($('#client') ? 'client' : 'four'); } end = false; }); }
  $('.shut', d).setAttribute('aria-label', STREET.zh ? '关上' : 'Close'); const v = $('video', d); v.poster = 'media/cab.jpg'; if (!v.src.endsWith(src)) v.src = src; else if (v.error) v.load(); d.showModal(); loops.forEach(x => x.pause()); if (RAIN) RAIN.go(false); STREET.say('film', true); v.play().catch(() => { });
};
document.addEventListener('click', e => { const b = e.target.closest('[data-play]'); if (b && b.dataset.play) { e.preventDefault(); STREET.film(b.dataset.play); } });
/* a jump lands on its place also when something above it is still growing: everything above is set up first, then it is corrected until it stands or the visitor moves himself */
STREET.goTo = id => { const t = document.getElementById(id); if (!t) return false; if (t.tagName === 'DETAILS') t.open = true; if (STREET.setUp) STREET.setUp(); const top = () => t.getBoundingClientRect().top - (id.startsWith('t-') ? 84 : /^t\d/.test(id) ? parseFloat(getComputedStyle(t).scrollMarginTop) || 0 : 0); scrollBy({ top: top(), behavior: 'instant' }); let mine = true; const free = STREET.free = () => { mine = false; }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, free, { once: true, passive: true })); [60, 200, 500, 1000, 1800, 2800].forEach(ms => setTimeout(() => { if (mine && Math.abs(top()) > 2) scrollBy({ top: top(), behavior: 'instant' }); }, ms)); return true; };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return; const id = a.getAttribute('href').slice(1), y = scrollY; if (id && STREET.goTo(id)) { e.preventDefault(); try { history.replaceState({ y }, ''); history.pushState(null, '', '#' + id); } catch { } } });
/* Back goes to where the button was pressed */
addEventListener('popstate', e => { if (STREET.free) STREET.free(); if (e.state && e.state.y !== undefined) scrollTo({ top: e.state.y, behavior: 'instant' }); else if (location.hash.length > 1) STREET.goTo(location.hash.slice(1)); });
if (location.hash.length > 1) addEventListener('load', () => STREET.goTo(location.hash.slice(1)));
(() => { const g = $('.gate button'), a = $('#after'); if (!g) return; const open = () => { g.setAttribute('aria-expanded', 'true'); a.hidden = false; $$('[data-after]').forEach(e => { e.hidden = false; }); STREET.watch(a); STREET.wet && STREET.wet(); STREET.say('watched', true); try { localStorage.setItem('nwt-seen', '1'); } catch { } }; STREET.openAfter = () => { if (a.hidden) open(); g.parentElement.hidden = true; }; g.onclick = () => { if (a.hidden) { open(); a.scrollIntoView({ behavior: STREET.calm ? 'auto' : 'smooth', block: 'start' }); } else { a.hidden = true; g.setAttribute('aria-expanded', 'false'); } }; })();

/* ---------- the same second, four nights: one clock for all four pictures ---------- */
(() => {
  const box = $('.same ol'); if (!box) return; const L = $$('li', box), V = L.map(l => $('video', l)), LEN = 5.5; let on = false, t0 = 0, last = -1;
  const tick = now => { if (!on) return; requestAnimationFrame(tick); if (STREET.frozen) { t0 += now - last; last = now; return; } last = now; let t = (now - t0) / 1000; if (t > LEN + .7) { t0 = now; t = 0; V.forEach(v => { try { v.currentTime = 0; } catch { } v.play().catch(() => { }); }); } L.forEach(l => { l.classList.toggle('said', t >= +l.dataset.at); $('time', l).textContent = '0:0' + Math.min(5, Math.floor(t)); }); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting === on) return; on = e.isIntersecting; if (!on) { V.forEach(v => v.pause()); return; } V.forEach(v => { if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; } v.muted = true; try { v.currentTime = 0; } catch { } v.play().catch(() => { }); }); t0 = last = performance.now(); requestAnimationFrame(tick); }, { threshold: .15 }).observe(box);
})();
$$('.morepairs').forEach(b => b.onclick = () => { $('.pairs').classList.add('all'); b.parentElement.remove(); });

/* ---------- six heads in a row of cells: one thinks, the others do not hear it ---------- */
(() => { const L = $$('.heads li'); if (!L.length) return; let i = -1, seen = false, hand = 0; const show = k => { i = k; L.forEach((l, n) => l.classList.toggle('on', n === k)); }; show(0); new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(L[0].parentElement); setInterval(() => { if (seen && !STREET.frozen && performance.now() - hand > 9000) show((i + 1) % L.length); }, 2900); L.forEach((l, k) => { l.onclick = () => { hand = performance.now(); show(k); }; }); })();

/* ---------- the waiter: the plan lies there, he comes, it burns ---------- */
(() => { const p = $('.pic.wait'); if (!p) return; const v = $('video', p); v.addEventListener('timeupdate', () => p.classList.toggle('came', v.currentTime > 2.1 && v.currentTime < 5.2)); })();

/* ---------- the machine that says hello to somebody who is dead ---------- */
(() => { const p = $('.pic.street'); if (!p) return; let T = []; $('.touch', p).onclick = () => { T.forEach(clearTimeout); p.classList.remove('hi', 'drop'); void p.offsetWidth; p.classList.add('hi'); if (window.PLAY && PLAY.sound) PLAY.sound.chime(); T = [setTimeout(() => p.classList.add('drop'), STREET.calm ? 300 : 1500), setTimeout(() => p.classList.remove('hi', 'drop'), 9000)]; }; })();

/* ---------- posters: leaf through, send one on ---------- */
(() => {
  const ol = $('.hoarding ol'); if (!ol) return; const all = () => $$('.poster', ol).filter(p => !p.hidden);
  $('.nextone').onclick = () => { const P = all(), right = ol.scrollLeft + ol.clientWidth, end = ol.scrollLeft > ol.scrollWidth - ol.clientWidth - 8; let k = end ? 0 : P.findIndex(p => p.offsetLeft + p.offsetWidth > right + 6); if (k < 0) k = 0; const wide = ol.clientWidth > P[k].offsetWidth * 1.7, b = STREET.calm ? 'auto' : 'smooth'; ol.scrollTo({ left: P[k].offsetLeft - (wide ? parseFloat(getComputedStyle(ol).paddingLeft) : (ol.clientWidth - P[k].offsetWidth) / 2), behavior: b }); const up = ol.getBoundingClientRect().top - 70; if (up < 0) scrollBy({ top: up, behavior: b }); P[k].classList.remove('new'); void P[k].offsetWidth; P[k].classList.add('new'); };
  ol.addEventListener('click', async e => { const b = e.target.closest('.send'); if (!b) return; const u = new URL(`things/${b.dataset.id}/${STREET.zh ? 'zh' : 'en'}.html`, location.href.split(/[?#]/)[0]).href, t = STREET.zh ? b.dataset.zh : b.dataset.en; try { if (navigator.share) { await navigator.share({ title: t, url: u }); return; } } catch (x) { if (x.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t + ' ' + u); note(b); } catch { prompt('', u); } });
  function note(b) { const w = JSON.parse($('#words').textContent)[STREET.zh ? 'zh' : 'en'].copied, o = b.innerHTML; b.textContent = w; setTimeout(() => { b.innerHTML = o; }, 1900); }
  const m = /^#t-(\w+)/.exec(location.hash); if (m) { const p = $('#t-' + m[1]); if (p && !p.hidden) setTimeout(() => ol.scrollTo({ left: p.offsetLeft - (ol.clientWidth - p.offsetWidth) / 2 }), 60); }
})();

/* ---------- the shop: the shutter goes up, behind it a wall of holographic vinyl (foil.js) ---------- */
(() => {
  const shop = $('.shop'); if (!shop) return; const sh = $('.shutter', shop), wall = $('#wall'); let W = null, asked = false;
  const load = () => { if (asked) return; asked = true; shop.classList.add('near'); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'foil/foil.css'; document.head.append(l); const s = document.createElement('script'); s.src = 'foil/foil.js'; s.onload = build; document.head.append(s); };
  const build = () => { if (!window.Foil) return; Foil.motion = STREET.calm ? 'calm' : 'full'; W = Foil.wall(wall, { sheet: $('.strip', shop), items: JSON.parse($('#stickers').textContent)[STREET.zh ? 'zh' : 'en'], store: 'nwt-wall', sound: false, say: t => { $('[aria-live]', wall).textContent = t; } }); STREET.wallOfStickers = W; cards(); };
  let CARDS = []; const cards = () => { CARDS.forEach(c => c.destroy && c.destroy()); const l = STREET.zh ? 'zh' : 'en'; CARDS = $$('.turncard').map(d => { d.textContent = ''; const w = d.dataset.card, u = x => `stickers/card_${w}_${x}.webp`; return Foil.card(d, { front: u('front_' + l), back: u('back_' + l), shine: u(STREET.zh ? 'zh_shine' : 'shine'), backShine: u(STREET.zh ? 'zh_back_shine' : 'back_shine'), alt: w, backAlt: w }); }); }; STREET.on('lang', () => { if (!window.Foil) return; if (W) { W.destroy(); $('.strip', shop).textContent = ''; } build(); });
  const open = () => { load(); shop.classList.add('open'); setTimeout(() => { sh.style.visibility = 'hidden'; }, 1200); }; sh.onclick = open;
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '700px 0px' }).observe(shop); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(open, 450); } }, { threshold: .45 }).observe(shop);
  STREET.on('motion', m => { if (window.Foil) Foil.motion = m === 'calm' ? 'calm' : 'full'; });
})();

/* ---------- the things that happen on this street: heads, client, telephone, silence, debt ---------- */
addEventListener('DOMContentLoaded', () => {
  const AFTER = JSON.parse(($('#words') || {}).textContent || '{}').after || [];
  const P = window.PLAY; if (!P) return; const T = STREET.toys = {}, opt = data => ({ lang: STREET.zh ? 'zh' : 'en', depth: STREET.deep ? 'deep' : 'plain', data }), seen = () => !($('#after') || { hidden: true }).hidden;
  const here = location.href.split(/[?#]/)[0], DATA = { heads: () => ({ after: seen(), only: ['soda', 'next_of_kin', 'let_it_ring', 'dinner_bill', 'what_is_a_mom', 'tin_can', 'noble', 'bus', 'sofa', ...(seen() ? AFTER : [])], start: 0 }), client: () => { let w; try { w = JSON.parse($('#clientwords').textContent); } catch { } return { words: w, get url() { return STREET.zh && /^https?:/.test(here) ? new URL('zh.html', here).href : here; }, site: /^https?:/.test(here) ? here.replace(/^https?:\/\//, '').replace(/index\.html$/, '').replace(/\/$/, '') : undefined }; }, pickup: () => ({ root: $('#page') || document.body, after: 0 }), debt: () => ({ after: 0, stay: 36e5 }) };
  const up = (n, el) => { if (!P[n] || T[n]) return; try { T[n] = P[n].mount(el, opt(DATA[n] ? DATA[n]() : {})); } catch (e) { console.warn('toy', n, e); } };
  $$('[data-toy]').forEach(e => new IntersectionObserver(([x], o) => { if (x.isIntersecting) { o.disconnect(); up(e.dataset.toy, e); } }, { rootMargin: '260px 0px' }).observe(e));
  /* once somebody walks on, the toys further down get ready before he is there */
  addEventListener('scroll', () => setTimeout(() => $$('[data-toy]').forEach(e => up(e.dataset.toy, e)), 1200), { once: true, passive: true });
  /* the arm rental comes once, after the film */
  const gd = $('#rent'), gp = $('#phone');
  if (gd) { up('debt', document.body); const put = () => { const d = $('body>.db'); if (d) { gd.classList.add('has'); gd.append(d); } }; new MutationObserver(put).observe(document.body, { childList: true }); const step = $('.step.street .txt') || gd; new IntersectionObserver(([x], o) => { if (x.isIntersecting && T.debt) { o.disconnect(); let been = false; try { been = !!localStorage.getItem('play.debt'); } catch { } if (!been) { T.debt.show(); put(); } } }, { threshold: .9 }).observe(step); }
  /* the telephone lies on the wet road of the first picture and rings after seven seconds, or when one comes back to it */
  if (gp) { up('pickup', gp); let on = true, first = true; new IntersectionObserver(([x]) => { on = x.isIntersecting; if (on && !first && T.pickup) T.pickup.ring(); }, { threshold: .6 }).observe(gp); const go = () => { if (on && !STREET.frozen && !document.hidden && T.pickup) { first = false; T.pickup.ring(); } else setTimeout(go, 1500); }; setTimeout(go, 6000); }
  STREET.setUp = () => $$('[data-toy]').forEach(e => up(e.dataset.toy, e));
  const all = f => Object.values(T).forEach(h => h && f(h)); STREET.on('lang', l => all(h => h.setLang && h.setLang(l))); STREET.on('depth', d => all(h => h.setDepth && h.setDepth(d ? 'deep' : 'plain'))); STREET.on('watched', () => T.heads && T.heads.setAfter && T.heads.setAfter(true));
  document.addEventListener('play:silence', e => STREET.hold(!!(e.detail && e.detail.on)));
  /* whom the visitor named, told again beside whom the six named */
  let name = null; document.addEventListener('play:client', e => { name = e.detail && e.detail.name || null; tellName(); }); const tellName = () => { const p = $('.yousaid'); if (!p) return; p.hidden = !name; if (name) p.textContent = JSON.parse($('#words').textContent)[STREET.zh ? 'zh' : 'en'].yousaid.replace('{name}', name); }; STREET.on('lang', tellName);
});

/* six heads on a telephone: the panel that opens stands under the bar, wherever the finger was */
document.addEventListener('click', e => { const f = e.target.closest('.hd-face'); if (!f || innerWidth >= 760) return; setTimeout(() => { const h = f.closest('.hd'), s = h && h.querySelector('.hd-stage'); if (!s || !h.classList.contains('has')) return; const t = s.getBoundingClientRect().top - 60; if (t < 0 || t > innerHeight * .3) scrollBy({ top: t, behavior: STREET.calm ? 'auto' : 'smooth' }); }, 90); });

{
  const W = new Map(), of = v => { let w = W.get(v); if (!w) W.set(v, w = { n: 0, t: 0 }); return w; };
  const again = v => { if (!v.error || !v.isConnected) return; const w = of(v), run = w.run; v.load(); if (w.t > 0 && !v.due) v.addEventListener('loadedmetadata', () => { if (v.currentTime < .1) v.currentTime = w.t; }, { once: true }); if (run) v.play().catch(() => { }); };
  document.addEventListener('timeupdate', e => { const v = e.target; if (v.tagName !== 'VIDEO' || !(v.currentTime > 0)) return; const w = of(v); w.src = v.currentSrc; w.t = v.currentTime; w.n = 0; }, true);
  document.addEventListener('error', e => { const v = e.target; if (!v || v.tagName !== 'VIDEO' || !v.error) return; const w = of(v); if (w.src !== v.currentSrc) { w.t = 0; w.src = v.currentSrc; } w.run = !v.paused; if (++w.n < 7) setTimeout(again, 900 * w.n, v); }, true);
  addEventListener('online', () => W.forEach((w, v) => { w.n = 0; again(v); }));
}
