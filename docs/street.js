/* the page: two switches, lamps, loops, rain. Everything else hangs itself on STREET. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement;
const STREET = window.STREET = {
  get zh() { return H.lang !== 'en'; }, get calm() { return H.dataset.motion === 'calm'; }, frozen: false,
  say(name, detail) { document.dispatchEvent(new CustomEvent('street:' + name, { detail })); }, on(name, f) { document.addEventListener('street:' + name, e => f(e.detail)); }
};

/* ---------- the language ---------- */
function titles() { const m = $('script#words,#pagewords'); if (!m) return; const w = JSON.parse(m.textContent)[STREET.zh ? 'zh' : 'en']; document.title = w.title; $('#lang').lang = STREET.zh ? 'en' : 'zh-CN'; }
function remember() {
  try { localStorage.setItem('drive-lang', STREET.zh ? 'zh' : 'en'); } catch { }
  const u = new URL(location); if (u.searchParams.has('lang')) u.searchParams.set('lang', STREET.zh ? 'zh' : 'en');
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
function setLang(zh) { if (zh === STREET.zh) return; turnTo(() => { H.lang = zh ? 'zh-CN' : 'en'; titles(); remember(); STREET.say('lang', zh ? 'zh' : 'en'); }); }
STREET.setLang = setLang;
/* the language goes along to the next page: in the memory all pages share, and where there is none (a page opened from the disk) in the address. A page that comes back out of the browser's memory looks what was chosen meanwhile */
{
  const keep = (k, v) => { try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch { return false; } };
  const along = e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.hasAttribute('download') || a.protocol !== location.protocol || a.host !== location.host || a.getAttribute('href')[0] === '#' || !/(\.html|\/)$/.test(a.pathname)) return; const l = STREET.zh ? 'zh' : 'en', ok = keep('drive-lang', l); if (ok && location.protocol !== 'file:') return; const u = new URL(a.href); u.searchParams.set('lang', l); a.href = u.href; };
  for (const k of ['pointerdown', 'mousedown', 'touchstart', 'focusin', 'click', 'contextmenu']) document.addEventListener(k, along, { capture: true, passive: true });
  /* a language in the address counts once: kept, it leaves the address, so that a later choice is not undone by it */
  if (new URLSearchParams(location.search).has('lang') && location.protocol !== 'file:' && keep('drive-lang', STREET.zh ? 'zh' : 'en')) { const u = new URL(location); u.searchParams.delete('lang'); try { history.replaceState(history.state, '', u); } catch { } }
  addEventListener('pageshow', e => { if (!e.persisted) return; try { const l = localStorage.getItem('drive-lang'); if (l) setLang(l === 'zh'); } catch { } });
}
$('#lang').onclick = () => setLang(!STREET.zh); titles();

/* ---------- movement: the system proposes, the switch decides. Calm: the pictures behind the page stand still, rain falls thinner, nothing flashes or shakes ---------- */
$$('.motion').forEach(b => b.onclick = () => { const m = STREET.calm ? 'on' : 'calm'; H.dataset.motion = m; try { localStorage.setItem('nwt-motion', m); } catch { } motionMarks(); STREET.say('motion', m); });
function motionMarks() { $$('.motion').forEach(b => b.setAttribute('aria-pressed', String(!STREET.calm))); } motionMarks();

/* ---------- the lamp post has the colour of the place that stands in the middle; a toy of the street may take it over ---------- */
const LAMPS = $$('[data-light]').filter(e => e !== H); let taken = null, light = '';
const LIGHT_OF = { white: 'cyan', gold: 'magenta', blue: 'violet' };                    /* cyan, magenta, violet, red; the old names go on working */
const PLACES = $$('#page>header, #page section[id]'); let at = '';
function lampNow() { const mid = innerHeight * .52; let c = 'cyan', w = ''; for (const e of LAMPS) { const r = e.getBoundingClientRect(); if (r.top < mid && r.bottom > mid && r.height && r.left < innerWidth * .6 && r.right > innerWidth * .4) c = e.dataset.light; } for (const e of PLACES) { const r = e.getBoundingClientRect(); if (r.top < innerHeight * .8 && r.bottom > innerHeight * .2) w = e.id; } if (w !== at) H.dataset.at = at = w; setLight(taken || c); }
function setLight(c) { c = LIGHT_OF[c] || c; if (c === light) return; const first = !light; light = c; H.dataset.light = c; const p = $('#post'); if (p && !first && !STREET.calm) { p.classList.remove('turns'); void p.offsetWidth; p.classList.add('turns'); } if (window.RAIN) RAIN.color(LIGHT[c]); STREET.say('light', c); }
const LIGHT = { cyan: '190,240,248', magenta: '255,176,214', violet: '186,178,255', red: '255,96,106' };
let lampTick = 0; addEventListener('scroll', () => { H.classList.add('walk'); H.classList.toggle('off', scrollY > 24); if (!lampTick) lampTick = requestAnimationFrame(() => { lampTick = 0; lampNow(); if (!STREET.calm) H.style.setProperty('--far', (-Math.min(6, scrollY / Math.max(1, H.scrollHeight - innerHeight) * 6)).toFixed(2) + 'vh'); }); }, { passive: true }); setTimeout(lampNow, 0); $$('.steps').forEach(s => s.addEventListener('scroll', lampNow, { passive: true }));
document.addEventListener('play:light', e => { taken = e.detail && e.detail.color || null; lampNow(); });
/* pictures run only while they are seen */
const loops = new Set(); let held = false;
const tall = v => { if (v.dataset.tall && innerWidth < 760) { v.dataset.src = v.dataset.tall + '.mp4'; v.dataset.poster = v.dataset.tall + '.jpg'; delete v.dataset.tall; } if (v.dataset.wide && innerWidth >= 1000) { v.dataset.src = v.dataset.wide + '.mp4'; v.dataset.poster = v.dataset.wide + '.jpg'; delete v.dataset.wide; } };
$$('video[data-tall],video[data-wide]').forEach(tall);
function run(v) { if (held || v.dataset.hold) return; if (v.dataset.poster && !v.poster) v.poster = v.dataset.poster; if (STREET.calm) { v.pause(); return; } if (v.preload === 'none') v.preload = 'auto'; if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; } v.play().catch(() => { }); }
const loopEye = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { loops.add(v); run(v); } else { loops.delete(v); v.pause(); } }), { rootMargin: '12% 0px' });
STREET.watch = r => $$('video[data-loop]', r).forEach(v => { v.muted = true; loopEye.observe(v); }); STREET.watch(document);
STREET.run = run;
const nearEye = new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; o.unobserve(e.target); e.target.poster = e.target.dataset.poster; }), { rootMargin: '2200px 0px' }); $$('video[data-poster]').forEach(v => nearEye.observe(v));
/* the small pictures further down are fetched as soon as the first screen stands: nothing shows an empty frame */
addEventListener('scroll', () => setTimeout(() => $$('.step img[loading=lazy], .daylane img[loading=lazy]').forEach(i => { i.loading = 'eager'; }), 900), { once: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) loops.forEach(v => v.pause()); else loops.forEach(run); });
STREET.on('motion', () => loops.forEach(run));                 /* calm: they stop where they are; on: they go on */

/* bought silence: everything stands still, also the drops in the air */
STREET.hold = yes => { held = yes; STREET.frozen = yes; if (yes) loops.forEach(v => v.pause()); else loops.forEach(run); H.classList.toggle('silent', yes); STREET.say('hold', yes); };

/* ---------- the name over the street comes when the big one has gone ---------- */
new IntersectionObserver(([e]) => H.classList.toggle('past', !e.isIntersecting), { rootMargin: '-60px 0px 0px' }).observe($('#top h1') || document.body);

/* ---------- rain: it falls on the things of the page and breaks there ---------- */
var RAIN = (() => {
  const c = $('#rain'); if (!c) return null; const x = c.getContext('2d'); let W, Q, D, drops = [], bits = [], roofs = [], last = 0, on = false, col = '190,240,248';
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
  STREET.on('motion', size); return { color(c2) { col = c2 || '190,240,248'; }, go };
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
  const box = v.closest('.cabin'); let gone = false; const open = () => box.classList.add('open'); if (STREET.calm) { open(); return; }
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting || gone) return; gone = true; o.disconnect(); if (v.dataset.src) { v.src = v.dataset.src; v.preload = 'auto'; } v.muted = true; v.play().catch(open); v.addEventListener('timeupdate', () => { if (v.currentTime > 5.4) open(); }); v.addEventListener('ended', open); setTimeout(open, 9000); }, { threshold: .35 }).observe(box);
});

/* ---------- the films: the player is a thing of its own (src/player/); while it is open the street stands still, and after LET IT RING the way goes on ---------- */
STREET.film = (k, o) => window.FILM && FILM.open(/uncut/.test(k) ? 'uncut' : /let_it/.test(k) ? 'ring' : k, o);
document.addEventListener('film:open', () => { loops.forEach(x => x.pause()); held = true; if (RAIN) RAIN.go(false); STREET.say('film', true); });
document.addEventListener('film:close', e => { held = STREET.frozen; STREET.say('film', false); if (!held) loops.forEach(run); if (RAIN) RAIN.go(true); if (e.detail.ended && e.detail.id === 'ring' && $('#after')) { if (STREET.openAfter) STREET.openAfter(); STREET.goTo(e.detail.way ? 'client' : 'ending'); } });
/* a jump lands on its place also when something above it is still growing: everything above is set up first, then it is corrected until it stands or the visitor moves himself */
STREET.goTo = id => { const t = document.getElementById(id); if (!t) return false; if (t.tagName === 'DETAILS') t.open = true; if (STREET.setUp) STREET.setUp(); const top = () => t.getBoundingClientRect().top - (id.startsWith('t-') ? Math.max(84, parseFloat(getComputedStyle(t).scrollMarginTop) || 0) : id === 'film' ? 48 : parseFloat(getComputedStyle(t).scrollMarginTop) || 0); scrollBy({ top: top(), behavior: 'instant' }); let mine = true; const free = STREET.free = () => { mine = false; }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, free, { once: true, passive: true })); [60, 200, 500, 1000, 1800, 2800].forEach(ms => setTimeout(() => { if (mine && Math.abs(top()) > 2) scrollBy({ top: top(), behavior: 'instant' }); }, ms)); return true; };
/* a way inside this page: the browser goes there and remembers it (Back is its own again), then the place is set right while things above it still grow */
document.addEventListener('click', e => { const a = e.target.closest('a[href*="#"]'); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || a.host !== location.host || a.pathname !== location.pathname || a.hash.length < 2) return; const id = decodeURIComponent(a.hash.slice(1)); if (document.getElementById(id)) setTimeout(() => STREET.goTo(id), 0); });
addEventListener('popstate', () => { if (STREET.free) STREET.free(); });
if (location.hash.length > 1) addEventListener('load', () => STREET.goTo(location.hash.slice(1)));
(() => { const g = $('.gate button'), a = $('#after'); if (!g) return; const open = () => { g.setAttribute('aria-expanded', 'true'); a.hidden = false; $$('[data-after]').forEach(e => { e.hidden = false; }); STREET.watch(a); STREET.wet && STREET.wet(); STREET.say('watched', true); try { localStorage.setItem('nwt-seen', '1'); } catch { } }; STREET.openAfter = () => { if (a.hidden) open(); g.parentElement.hidden = true; }; g.onclick = () => { if (a.hidden) { open(); $('#ending').scrollIntoView({ behavior: STREET.calm ? 'auto' : 'smooth', block: 'start' }); } else { a.hidden = true; g.setAttribute('aria-expanded', 'false'); } }; })();

/* ---------- the same second, four nights: one clock for all four pictures ---------- */
(() => {
  const box = $('.same ol'); if (!box) return; const L = $$('li', box), V = L.map(l => $('video', l)), LEN = 5.5; let on = false, t0 = 0, last = -1;
  const tick = now => { if (!on) return; requestAnimationFrame(tick); if (STREET.frozen) { t0 += now - last; last = now; return; } last = now; let t = (now - t0) / 1000; if (t > LEN + .7) { t0 = now; t = 0; V.forEach(v => { try { v.currentTime = 0; } catch { } v.play().catch(() => { }); }); } L.forEach(l => { l.classList.toggle('said', t >= +l.dataset.at); $('time', l).textContent = '0:0' + Math.min(5, Math.floor(t)); }); };
  const go = yes => { on = false; V.forEach(v => v.pause()); if (!yes) return; if (STREET.calm) { L.forEach(l => { l.classList.add('said'); $('time', l).textContent = '0:0' + Math.round(+l.dataset.at); }); return; } on = true; V.forEach(v => { if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; } v.muted = true; try { v.currentTime = 0; } catch { } v.play().catch(() => { }); }); t0 = last = performance.now(); requestAnimationFrame(tick); }; let here = false; new IntersectionObserver(([e]) => { if (e.isIntersecting !== here) go(here = e.isIntersecting); }, { threshold: .15 }).observe(box); STREET.on('motion', () => go(here));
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
  ol.addEventListener('click', async e => { const b = e.target.closest('.send'); if (!b) return; const u = new URL(`things/${b.dataset.id}/${STREET.zh ? 'zh' : 'en'}.html`, new URL('.', $('script[src*="street.js"]').src)).href, t = STREET.zh ? b.dataset.zh : b.dataset.en; try { if (navigator.share) { await navigator.share({ title: t, url: u }); return; } } catch (x) { if (x.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t + ' ' + u); note(b); } catch { prompt('', u); } });
  function note(b) { const w = JSON.parse($('script#words,#pagewords').textContent)[STREET.zh ? 'zh' : 'en'].copied, o = b.innerHTML; b.textContent = w; setTimeout(() => { b.innerHTML = o; }, 1900); }
  const m = /^#t-(\w+)/.exec(location.hash); if (m) { const p = $('#t-' + m[1]); if (p && !p.hidden) setTimeout(() => ol.scrollTo({ left: p.offsetLeft - (ol.clientWidth - p.offsetWidth) / 2 }), 60); }
})();

/* ---------- the things that happen on this street: heads, client, telephone, silence, debt ---------- */
addEventListener('DOMContentLoaded', () => {
  const AFTER = JSON.parse(($('script#words,#pagewords') || {}).textContent || '{}').after || [];
  const P = window.PLAY; if (!P) return; const T = STREET.toys = {}, opt = data => ({ lang: STREET.zh ? 'zh' : 'en', depth: document.body.classList.contains('how') ? 'deep' : 'plain', data }), seen = () => !($('#after') || { hidden: true }).hidden;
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
  const all = f => Object.values(T).forEach(h => h && f(h)); STREET.on('lang', l => all(h => h.setLang && h.setLang(l))); STREET.on('watched', () => T.heads && T.heads.setAfter && T.heads.setAfter(true));
  document.addEventListener('play:silence', e => STREET.hold(!!(e.detail && e.detail.on)));
  /* whom the visitor named, told again beside whom the six named */
  let name = null; document.addEventListener('play:client', e => { name = e.detail && e.detail.name || null; tellName(); }); const tellName = () => { const p = $('.yousaid'); if (!p) return; p.hidden = !name; if (name) p.textContent = JSON.parse($('script#words,#pagewords').textContent)[STREET.zh ? 'zh' : 'en'].yousaid.replace('{name}', name); }; STREET.on('lang', tellName);
});

/* six heads on a telephone: the panel that opens stands under the bar, wherever the finger was */
document.addEventListener('click', e => { const f = e.target.closest('.hd-face'); if (!f || innerWidth >= 760) return; setTimeout(() => { const h = f.closest('.hd'), s = h && h.querySelector('.hd-stage'); if (!s || !h.classList.contains('has')) return; const t = s.getBoundingClientRect().top - 60; if (t < 0 || t > innerHeight * .3) scrollBy({ top: t, behavior: STREET.calm ? 'auto' : 'smooth' }); }, 90); });

/* the main page: the stage, somebody on strings, the stickers, the six cards, the wall that can be sent on */

/* ---------- THE STAGE: ring/ itself inside this page (ring/embed.js, RingPart: it brings its own switch, its bar and its height along). It comes when somebody walks towards it, never with the first screen. Here: the four nights under it ---------- */
(() => {
  const sec = $('#night'), box = $('#stage'); if (!sec || !box) return; const knobs = $$('[data-night]', sec), wait = $('.n-wait span', box), full = $('.n-full a', sec);
  let part = null, loud = false, asked = false, night = 'n08', due = null, since = 0, was = false, eye = 0;
  /* whoever is led here stands square before the stage, so that the picture and its controls are in one window; the sign above it stays in sight where there is room for both */
  const aim = () => { const m = parseFloat(getComputedStyle(box).scrollMarginTop) || 0, a = box.getBoundingClientRect(), up = a.top - sec.getBoundingClientRect().top; sec.style.scrollMarginTop = (innerHeight - m - a.height >= up - 12 ? m - 12 : m - up) + 'px'; };
  aim(); if (window.ResizeObserver) { const o = new ResizeObserver(aim); o.observe(sec); o.observe(box); } addEventListener('resize', aim);
  const live = () => { try { return part.frame.contentWindow.RINGPAGE.live; } catch { return null; } }, name = id => { const n = 1 + ['n01', 'n03', 'n05', 'n07'].indexOf(id); return !n ? STREET.zh ? '这一夜马上就来' : 'The night is coming up' : STREET.zh ? `第${'一二三四'[n - 1]}夜马上就来` : `Night ${n} is coming up`; };
  const mark = () => knobs.forEach(k => { const n = k.dataset.night; k.setAttribute('aria-pressed', String(n === (due || night))); k.classList.toggle('is-due', !!due && n === due); });
  /* somebody pressed: the picture says so in the same moment, the stage follows as soon as the night is there */
  function call(n) { due = n; since = performance.now(); wait.textContent = name(n); box.dataset.state = 'coming'; mark(); clearTimeout(eye); look(); }
  function look() { if (!due) return; const l = live(), t = performance.now() - since; if (l ? l.id === due && t > 260 && (!l.v || l.v.readyState > 1 || t > 7000) : t > 7000) { night = due; due = null; box.dataset.state = 'on'; mark(); return; } eye = setTimeout(look, 90); }
  /* the heading goes with the switch: what they hid is dark while only the video is shown */
  const seen = v => { v = v === 'plain' ? 'plain' : 'inside'; if (sec.dataset.view === v) return; sec.dataset.view = v; clearTimeout(seen.t); sec.classList.toggle('catches', v === 'inside' && !STREET.calm); seen.t = setTimeout(() => sec.classList.remove('catches'), 900); };
  try { if (localStorage.getItem('nwt-stage') === 'plain') sec.dataset.view = 'plain'; } catch { }
  const news = (what, v) => { if (what === 'ready' && loud && part) part.sound(); if (what === 'mode') seen(v); if (what === 'night' && !due) { night = v; mark(); } };
  function make() {
    if (asked) return; asked = true; call(due || night); const s = document.createElement('script'); s.src = 'ring/embed.js'; s.onerror = () => { asked = false; due = null; box.dataset.state = 'far'; mark(); };
    s.onload = () => { const n = due || night; part = STREET.stage = RingPart(box, { part: 'stage', night: n, mode: 'inside', auto: STREET.calm ? 0 : 1, lang: STREET.zh ? 'zh' : 'en', now: 1, on: news }); if (window.FILM && FILM.on) { was = true; part.stop(); } }; document.head.append(s);
  }
  addEventListener('scroll', () => { if (!asked && box.getBoundingClientRect().top < innerHeight * 1.7) make(); }, { passive: true });
  $$('a[href="#night"]').forEach(a => ['pointerover', 'touchstart', 'focus', 'click'].forEach(n => a.addEventListener(n, make, { passive: true })));
  /* this button promises the thoughts: whatever was chosen at the switch before, it opens with map and thoughts */
  $$('a[href="#night"]').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('nwt-stage', 'inside'); } catch { } seen('inside'); if (part) part.mode('inside'); /* whoever presses wants to hear them, too */ loud = true; if (part) part.sound(); }));
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); make(); } }, { threshold: .08 }).observe(box);
  knobs.forEach(k => { k.onclick = () => {
    const n = k.dataset.night; if (part) { call(n); part.go({ night: n, t: 0, who: k.dataset.who }); } else { night = n; if (asked) call(n); else make(); }
    const top = box.getBoundingClientRect().top - (parseFloat(getComputedStyle(box).scrollMarginTop) || 0); if (Math.abs(top) > 60) scrollBy({ top, behavior: STREET.calm ? 'auto' : 'smooth' });
  }; });
  /* the large room opens at the same night, the same second, the same head */
  for (const n of ['pointerdown', 'focus', 'click']) full.addEventListener(n, () => { if (part) full.setAttribute('href', part.href()); });
  /* while a film plays the stage stands still */
  document.addEventListener('film:open', () => { const l = live(); was = !!part && (!l || l.on); if (part) part.stop(); }); document.addEventListener('film:close', () => { if (was && part && !STREET.calm) part.play(); });
  STREET.on('lang', l => { if (part) part.lang(l); if (due) wait.textContent = name(due); }); STREET.on('motion', m => { if (part) m === 'calm' ? part.stop() : part.play(); });
})();

/* ---------- strings that hang from a script, and somebody who cuts them. Whoever walks past without cutting sees them cut all the same ---------- */
(() => {
  const P = $('.strings'); if (!P) return; const box = $('.who', P), c = $('canvas', P), x = c.getContext('2d'), free = $('.free', P), told = $('.told', P);
  const HOLD = JSON.parse(P.dataset.hold), AR = +P.dataset.ar; let W = 0, Q = 0, D = 1, ropes = [], bits = [], seen = false, last = 0, t0 = 0, done = false;
  const place = ([u, v]) => { const f = Math.max(W / AR, Q), w = f * AR, [px, py] = getComputedStyle(free).objectPosition.split(' ').map(n => parseFloat(n) / 100); return [(W - w) * px + u * w, (Q - f) * py + v * f]; };
  const rope = (a, b, n) => { const p = []; for (let i = 0; i <= n; i++) { const k = i / n, X = a[0] + (b[0] - a[0]) * k, Y = a[1] + (b[1] - a[1]) * k; p.push({ x: X, y: Y, px: X, py: Y }); } return { p, len: Math.hypot(b[0] - a[0], b[1] - a[1]) / n * 1.012, end: b, a: true, b: true }; };
  const hang = () => { bits = []; const N = HOLD.length; ropes = done ? [] : HOLD.map((h, i) => { const e = place(h); return { ...rope([W * (.5 + (i - (N - 1) / 2) * .115) + (e[0] - W / 2) * .35, -6], e, 13), tag: i + 1 }; }); };
  const size = () => { const b = box.getBoundingClientRect(); if (!b.width) return; D = Math.min(devicePixelRatio || 1, 2); W = b.width; Q = b.height; c.width = W * D; c.height = Q * D; hang(); draw(); };
  function snap() {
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
    if (ropes.some(r => r.a && r.b)) { x.fillStyle = '#e9e2d0'; x.fillRect(W * .16, 0, W * .68, 8 * s); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(W * .16, 6 * s, W * .68, 2 * s); }
    for (const r of ropes) {
      x.beginPath(); r.p.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 4 * s; x.stroke(); x.strokeStyle = '#f5f0e4'; x.lineWidth = 1.6 * s; x.stroke();
      if (r.b) { const q = r.p[r.p.length - 1]; x.beginPath(); x.arc(q.x, q.y, 4.4 * s, 0, 7); x.fillStyle = '#f5f0e4'; x.fill(); x.strokeStyle = '#000'; x.lineWidth = 1; x.stroke(); }
      if (r.tag && r.p.length > 7) { const q = r.p[3 + (r.tag % 3)], n = r.p[4 + (r.tag % 3)]; x.save(); x.translate(q.x, q.y); x.rotate(Math.atan2(n.y - q.y, n.x - q.x) - Math.PI / 2); x.fillStyle = '#f5f0e4'; x.fillRect(-26 * s, -10.5 * s, 52 * s, 21 * s); x.fillStyle = '#0a0a0b'; x.font = `600 ${13 * s}px Plate, "PingFang SC", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(word.replace('#', r.tag), 0, .5); x.restore(); }
    }
    x.fillStyle = '#f5f0e4'; for (const b of bits) { x.globalAlpha = 1 - b.t / .5; x.fillRect(b.x, b.y, 2, 2); } x.globalAlpha = 1;
  }
  function frame(t) { if (!seen) return; requestAnimationFrame(frame); const dt = Math.min(.033, (t - last) / 1000); last = t; t0 = t; if (!STREET.frozen && !(STREET.calm && !done) && (ropes.length || bits.length)) { step(dt, t); draw(); } }
  function cut() { if (done) return; done = true; if (STREET.calm) { ropes = []; draw(); } else snap(); P.dataset.state = 'free'; delete free.dataset.hold; STREET.run(free); }
  new ResizeObserver(size).observe(box); STREET.on('lang', draw); if (document.fonts) document.fonts.ready.then(draw);
  $('.cut', P).onclick = () => { cut(); const h = $('.next h3', told); h.setAttribute('tabindex', '-1'); setTimeout(() => h.focus({ preventScroll: true }), 60); const r = told.getBoundingClientRect(), top = box.getBoundingClientRect().top - 56; if (r.bottom > innerHeight && top > 0) scrollBy({ top: Math.min(r.bottom - innerHeight + 24, top), behavior: STREET.calm ? 'auto' : 'smooth' }); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = performance.now(); requestAnimationFrame(frame); } }).observe(box);
  addEventListener('scroll', () => { if (done) return; const r = P.getBoundingClientRect(); if (r.height && r.top + r.height * .5 < innerHeight * .26) cut(); }, { passive: true });
})();

/* ---------- once the film has been watched: what stood in for the fourth night goes ---------- */
STREET.on('watched', () => $$('[data-before]').forEach(e => { e.hidden = true; }));
/* somebody has picked up the telephone: now the question makes sense how that is done */
document.addEventListener('play:pickup', e => { const q = $('#q-phone'); if (q && !(e.detail && e.detail.on)) q.hidden = false; });

/* ---------- to a friend: one line of text and the address of this page. Where nothing can be sent both are copied, and the button says so ---------- */
const HOMEPAGE = () => { const u = location.href.split(/[?#]/)[0]; return /^https?:/.test(u) ? new URL(STREET.zh ? 'zh.html' : './', u).href : u; }, sayOf = (b, n) => b.dataset[n + (STREET.zh ? 'Zh' : 'En')];
const COPYLINE = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
(() => {
  const b = $('.h-send'); if (!b) return; const s = $('span', b), was = s.innerHTML; let back = 0;
  b.onclick = async () => {
    const t = `${sayOf(b, 'line')} ${HOMEPAGE()}`; if (navigator.share) try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; }
    if (!await COPYLINE(t)) { prompt('', t); return; } s.textContent = sayOf(b, 'done'); clearTimeout(back); back = setTimeout(() => { s.innerHTML = was; }, 3200);
  };
})();

/* ---------- the stickers: they lie above the wall, a few stick already; a finger may stick them anywhere on this page ---------- */
(() => {
  const shop = $('.h-shop'); if (!shop) return; const wall = $('#wall'), strip = $('.strip', shop); let W = null, asked = false, CARDS = [];
  const load = () => { if (asked) return; asked = true; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'foil/foil.css'; document.head.append(l); const s = document.createElement('script'); s.src = 'foil/foil.js'; s.onload = build; document.head.append(s); };
  const items = () => JSON.parse($('#stickers').textContent)[STREET.zh ? 'zh' : 'en'];
  const FIRST = [['let_it_ring', .13, .42, -.12], ['sofa', .36, .60, .09], ['night_shift', .63, .40, -.05], ['nobody_wrote_this', .86, .56, .13]];
  const build = () => {
    if (!window.Foil) return; Foil.motion = STREET.calm ? 'calm' : 'full';
    W = Foil.wall(wall, { sheet: strip, items: items(), store: 'nwt-wall', anywhere: true, sound: false, say: t => { $('[aria-live]', wall).textContent = t; }, first: api => { const w = wall.clientWidth, top = strip.offsetHeight, h = wall.clientHeight - top; FIRST.slice(w < 760 ? 1 : 0).forEach(([id, x, y, r], i) => api.lay(id, w * (w < 760 ? .2 + i * .3 : x), top + h * y, r)); } }); STREET.wallOfStickers = W; cards();
  };
  /* six cards: the button has the name of whoever is on it */
  function cards() { CARDS.forEach(c => c.destroy && c.destroy()); const l = STREET.zh ? 'zh' : 'en'; CARDS = $$('.turncard').map(d => { d.textContent = ''; const w = d.dataset.card, u = n => `stickers/card_${w}_${n}.webp`, name = d.dataset[l]; return Foil.card(d, { front: u('front_' + l), back: u('back_' + l), shine: u(STREET.zh ? 'zh_shine' : 'shine'), backShine: u(STREET.zh ? 'zh_back_shine' : 'back_shine'), alt: name, backAlt: name, big: innerWidth >= 1240 ? 1.65 : 1 }); }); }
  /* the backs are there before somebody turns a card, and a card that has come closer does not take the press meant for its neighbour */
  { const ol = $('.h-cards ol'), got = new Set(), fetch1 = () => { const l = STREET.zh ? 'zh' : 'en'; $$('.turncard').forEach(d => { const u = `stickers/card_${d.dataset.card}_back_${l}.webp`; if (!got.has(u)) { got.add(u); new Image().src = u; } }); }; let close = false;
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); close = true; fetch1(); } }, { rootMargin: '900px 0px' }).observe(ol); STREET.on('lang', () => { if (close) fetch1(); });
    ol.addEventListener('click', e => { const from = e.target.closest('li'); if (!e.detail || !from || !from.querySelector('[aria-pressed=true]')) return; const r = ol.getBoundingClientRect(), x = e.clientX - r.left + ol.scrollLeft, y = e.clientY - r.top, to = $$('li', ol).find(l => { const a = l.offsetLeft - (ol === l.offsetParent ? 0 : ol.offsetLeft), b = l.offsetTop - (ol === l.offsetParent ? 0 : ol.offsetTop); return x >= a && x < a + l.offsetWidth && y >= b && y < b + l.offsetHeight; }); if (!to || to === from) return; e.stopPropagation(); e.preventDefault(); from.querySelector('button').click(); to.querySelector('button').click(); }, true); }
  STREET.on('lang', () => { if (!window.Foil) return; if (W) { W.destroy(); strip.textContent = ''; } build(); });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '1400px 0px' }).observe(shop);
  STREET.on('motion', m => { if (window.Foil) Foil.motion = m === 'calm' ? 'calm' : 'full'; });

  /* the wall as one picture: to a friend where the telephone can do that, else into the downloads */
  const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  async function picture() {
    const w = wall.clientWidth, h = wall.clientHeight, k = Math.max(1, 1440 / w), c = document.createElement('canvas'), x = c.getContext('2d'), sheet = $('.sheet', wall).offsetHeight, H2 = h - sheet; c.width = w * k; c.height = (H2 + 46) * k; x.scale(k, k); x.fillStyle = '#101014'; x.fillRect(0, 0, w, H2 + 46);
    const bg = await pic('media/wall.jpg'), f = Math.max(w / bg.width, h / bg.height); x.save(); x.beginPath(); x.rect(0, 0, w, H2); x.clip(); x.drawImage(bg, (w - bg.width * f) / 2, (h - bg.height * f) * .3 - sheet, bg.width * f, bg.height * f);
    const by = Object.fromEntries(items().map(i => [i.id, i.src])); for (const s of W.all().slice().sort((a, b) => a.el.style.zIndex - b.el.style.zIndex)) { if (s.gone || s.y < sheet || s.y > h) continue; const i = await pic(by[s.id]), b = s.b * s.k; x.save(); x.translate(s.x, s.y - sheet); x.rotate(s.r); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 8; x.shadowOffsetY = 3; x.drawImage(i, -b / 2, -b / 2 * i.height / i.width, b, b * i.height / i.width); x.restore(); } x.restore();
    x.fillStyle = '#050506'; x.fillRect(0, H2, w, 46); x.fillStyle = '#F5F0E4'; x.textBaseline = 'middle'; x.font = '800 22px Street, StreetHan, "PingFang SC", sans-serif'; const name = STREET.zh ? '没人写过' : 'NOBODY WROTE THIS'; x.fillText(name, 14, H2 + 24); const n = x.measureText(name).width; x.font = '600 14px Plate, "PingFang SC", sans-serif'; x.fillStyle = 'rgba(245,240,228,.8)'; if (/^https?:/.test(location.protocol)) x.fillText((location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, ''), 28 + n, H2 + 25);
    return new Promise(r => c.toBlob(r, 'image/jpeg', .92));
  }
  const b = $('.sendwall'); if (b) b.onclick = async () => {
    if (!W || b.disabled) return; b.disabled = true; const was = b.innerHTML;
    try {
      const file = new File([await picture()], STREET.zh ? '没人写过.jpg' : 'nobody-wrote-this.jpg', { type: 'image/jpeg' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: `${sayOf(b, 'line')} ${HOMEPAGE()}` });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); b.textContent = await COPYLINE(`${sayOf(b, 'line')} ${HOMEPAGE()}`) ? sayOf(b, 'done') : b.dataset[STREET.zh ? 'zh' : 'en']; await new Promise(r => setTimeout(r, 3400)); }
    } catch (e) { if (e.name !== 'AbortError') console.warn('wall', e); } b.innerHTML = was; b.disabled = false;
  };
})();

/* THE WAY BACK: every link with data-back leads to the very place one left (ways.py makes them; anybody may use it: <a data-back href="../index.html">).
   When the page it leads to lies behind this one in the same tab, the browser goes back to it, however many steps that are (places inside a page, a film that was opened, other rooms). The tab's history does not grow, so nobody walks in circles.
   When it does not lie there (one came from outside), the link is a link: to the top, or to where that page was left last in this tab.
   A stop of the history: its page, its film (the player lays one on top, src/player), its place. Kept in sessionStorage, one tab one list. */
(() => {
  if (window.top !== window) return;                                                                          // a part of a page inside another one
  const H = document.documentElement, KEY = 'nwt-ways', page = u => { try { return new URL(u, location.href).pathname.replace(/index\.html$/, ''); } catch { return ''; } }, me = page(location.href);
  const nav = window.navigation && navigation.entries && navigation.currentEntry ? navigation : null;             // newer browsers know their stops; for the others each one gets a number (history.state.nwt)
  const read = () => { let W; try { W = JSON.parse(sessionStorage.getItem(KEY)); } catch { } W = W || {}; W.at = W.at || {}; W.last = W.last || {}; return W; }, write = W => { try { sessionStorage.setItem(KEY, JSON.stringify(W)); } catch { } };
  const push = history.pushState, put = history.replaceState, num = () => { const s = history.state; return s && typeof s.nwt === 'number' ? s.nwt : null; };

  /* this stop: its name in the list. A new one without a number gets it: how far it is from the first, also over pages that are not ours. From the fiftieth on the browser drops the oldest and the length stands still: off counts on */
  function stop(W) {
    if (nav) return nav.currentEntry ? nav.currentEntry.key : '';
    let n = num(); if (n === null) {
      if (history.length === 1) { W.at = {}; W.off = 0; } n = history.length - 1 + (W.off || 0); if (history.length >= 50 && W.now != null && n <= W.now) { W.off = (W.off || 0) + W.now + 1 - n; n = W.now + 1; }
      for (const k of Object.keys(W.at)) if (+k >= n) delete W.at[k]; try { put.call(history, Object.assign({}, history.state, { nwt: n }), ''); } catch { }
    }
    W.now = n; return String(n);
  }
  /* the place on the page: how far down, and the nearest part of the page with its distance, for a page that has another length when one comes back (another language, pictures that have come) */
  const parts = () => [...document.querySelectorAll('main :is(section,article,header,h1,h2,h3,[id]),#page :is(section,header,h1,h2,h3)')], top = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
  const loose = e => { for (; e && e !== document.body; e = e.parentElement) if (/sticky|fixed/.test(getComputedStyle(e).position)) return true; return false; };
  function place() {
    const y = Math.round(scrollY), o = { y, h: H.scrollHeight, w: innerWidth }; if (y < 4) return o;
    const L = parts(), line = y + innerHeight * .4, near = L.map((e, i) => e.offsetParent ? [Math.abs(top(e) - line), i] : null).filter(Boolean).sort((a, b) => a[0] - b[0]).slice(0, 12).find(([, i]) => !loose(L[i]));
    if (near) { const e = L[near[1]]; o.i = near[1]; o.n = L.length; if (e.id) o.id = e.id; o.off = Math.round(top(e) - y); } return o;
  }
  const where = o => { if (o.y < 4 || o.off === undefined || o.w === innerWidth && Math.abs(H.scrollHeight - o.h) < 3) return o.y; const L = o.id ? null : parts(), e = o.id ? document.getElementById(o.id) : L.length === o.n ? L[o.i] : null; return e && e.offsetParent ? top(e) - o.off : o.y; };

  /* before one leaves, and whenever a stop comes or changes */
  /* measured while the page stands still, and at every press: in the moment in which it goes away a page may already be laid out differently (seen in Chrome with Chinese text: 64 px), and one would come back to the wrong line */
  let good = null, rest = 0; addEventListener('scroll', () => { clearTimeout(rest); rest = setTimeout(() => { good = place(); }, 220); }, { passive: true });
  function note(leave, now) { const W = read(), k = stop(W); if (!k) return; const s = W.at[k] = W.at[k] || {}; s.p = me; s.f = history.state && history.state.film ? 1 : 0; if (leave) { if (now || !good || good.y !== Math.round(scrollY) || good.w !== innerWidth) good = place(); s.o = W.last[me] = good; } const K = Object.keys(W.at); for (const x of K.slice(0, Math.max(0, K.length - 90))) delete W.at[x]; write(W); }
  history.pushState = function (s, t, u) { note(true); if (s && s.nwt != null) { s = Object.assign({}, s); delete s.nwt; } push.call(history, s, t, u); note(); };
  history.replaceState = function (s, t, u) { const n = num(); put.call(history, n === null ? s : Object.assign({}, s, { nwt: n }), t, u); note(); };
  addEventListener('hashchange', () => note()); addEventListener('popstate', () => note(), true); let away = false;
  addEventListener('pagehide', () => { if (!away) note(true); away = true; }); document.addEventListener('visibilitychange', () => { if (document.hidden && !away) note(true); });        // between leaving and coming back a page out of the memory may stand at the top for a moment: that is no place to remember

  /* one has come: by the browser's way back, by ours, or by a link that is a way back. The page is held at the place while its parts still grow, until somebody touches it */
  let held = 0;
  function hold(o) {
    const me = ++held, off = () => { if (held === me) held++; }, t0 = performance.now(); for (const k of ['wheel', 'touchstart', 'pointerdown', 'mousedown', 'keydown']) addEventListener(k, off, { once: true, passive: true, capture: true });
    let end = t0 + 2600; if (document.readyState !== 'complete') { end = t0 + 9000; addEventListener('load', () => { end = performance.now() + 1600; }, { once: true }); }
    const step = () => { if (held !== me) return; if (!H.classList.contains('film-on')) { const y = Math.max(0, Math.min(where(o), H.scrollHeight - innerHeight)); if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: 'instant' }); } if (performance.now() < end) setTimeout(step, 80); }; step();
  }
  function come(again) {
    const W = read(), k = stop(W), due = W.due, s = W.at[k]; delete W.due; write(W); let type = ''; try { type = performance.getEntriesByType('navigation')[0].type; } catch { }
    const o = due && due.p === me && Date.now() - due.t < 60000 ? W.last[me] : again || type === 'back_forward' ? s && s.p === me && s.o : null; note(); if (o) hold(o);
  }
  addEventListener('pageshow', e => { if (e.persisted) come(true); away = false; }); come(false);

  /* the stops of this tab before this one, the nearest first */
  function before() {
    if (nav) return nav.entries().slice(0, nav.currentEntry.index).reverse().map(e => ({ k: e.key, p: page(e.url), go: () => { const r = nav.traverseTo(e.key); for (const x of ['committed', 'finished']) if (r[x]) r[x].catch(() => { }); } }));
    const W = read(), n = +stop(W); return Object.keys(W.at).map(Number).filter(k => k < n).sort((a, b) => b - a).map(k => ({ k: String(k), p: W.at[k].p, go: () => history.go(k - n) }));
  }
  /* the button names where one really came from, when that is one of the pages it knows (data-from, ways.py): whoever opened a night from how/ goes back to how/, to the line where one was. That page then does not stand in the bar a second time */
  function name() {
    const from = (before().find(b => b.p !== me) || {}).p; if (!from) return;
    for (const a of document.querySelectorAll('a[data-back][data-from]')) {
      let F; try { F = JSON.parse(a.dataset.from); } catch { continue; } const k = Object.keys(F).find(k => page(k) === from.replace(/night-\d(\.html)?$/, '')), en = a.querySelector('.fx-en'), zh = a.querySelector('.fx-zh');
      if (!k || !en || !zh || page(a.href) === page(k)) continue; a.href = page(k) === from ? k : from; [en.textContent, zh.textContent] = F[k]; a.setAttribute('aria-label', `Back to: ${F[k][0]} / 返回：${F[k][1]}`);
      if (/how\/index\.html$/.test(k)) for (const h of document.querySelectorAll('#topbar [data-to=how]')) h.style.display = 'none';
    }
  }
  name(); if (document.readyState === 'loading') addEventListener('DOMContentLoaded', name);
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; note(true, true);
    if (a.dataset.back === undefined || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target) return;
    const to = page(a.href), W = read(), s = before().find(b => b.p === to && !(W.at[b.k] || {}).f), link = () => { if (!a.hash) { const W = read(); W.due = { p: to, t: Date.now() }; write(W); } };
    if (!s) { link(); return; }
    e.preventDefault(); let gone = false; addEventListener('pagehide', () => { gone = true; }, { once: true }); s.go(); setTimeout(() => { if (!gone) { link(); location.href = a.href; } }, 3000);      // a browser that does not go: the link does
  }, true);
})();

/* THE BAR (src/topbar.html; the way back at its left: 9_back.js): the sheet of a narrow window, the place one is in, language and motion inside the three rooms, the keyboard goes along to where a way leads, and Back finds the place again */
(() => {
  const H = document.documentElement, bar = document.getElementById('topbar'); if (!bar) return;
  const $ = s => bar.querySelector(s), more = $('.tb-more'), menu = $('.tb-menu'), lang = $('.tb-lang'), motion = $('.motion'), room = bar.classList.contains('tb-room');
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch { } }, calm = () => H.dataset.motion === 'calm';

  /* the sheet */
  const open = (yes, back) => { more.classList.toggle('on', yes); menu.setAttribute('aria-expanded', String(yes)); if (!yes && back) menu.focus({ preventScroll: true }); };
  menu.onclick = () => open(!more.classList.contains('on'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && more.classList.contains('on')) { e.stopPropagation(); open(false, true); } }, true);
  addEventListener('pointerdown', e => { if (more.classList.contains('on') && !bar.contains(e.target)) open(false); }, true);
  bar.addEventListener('focusout', e => { if (more.classList.contains('on') && e.relatedTarget && !bar.contains(e.relatedTarget)) open(false); });
  more.addEventListener('click', e => { if (e.target.closest('a')) open(false); });

  /* where one is: the way that leads to the part in the middle of the window is lit */
  const ways = [...more.querySelectorAll('a[data-to]')], here = () => { let to = H.dataset.way || (document.body.matches('.how,.room') ? 'how' : ''); if (!to && !room) for (const a of ways) { const e = a.pathname === location.pathname && a.hash && document.getElementById(a.hash.slice(1)); if (!e) continue; const r = e.getBoundingClientRect(); if (r.top < innerHeight * .5 && r.bottom > innerHeight * .5) to = a.dataset.to; } for (const a of ways) if ((a.dataset.to === to) !== a.hasAttribute('aria-current')) a.toggleAttribute('aria-current', a.dataset.to === to); };
  let due = 0; addEventListener('scroll', () => { if (!due) due = setTimeout(() => { due = 0; here(); }, 120); }, { passive: true }); new MutationObserver(here).observe(H, { attributes: true, attributeFilter: ['data-way'] }); setTimeout(here, 0);

  /* a way inside the page: the keyboard goes along, to the heading of the place. After Back, and when a page is opened at a place, the place is found again once everything stands */
  const spot = () => { let e; try { e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { } return e; };
  const stand = e => { const h = e && (e.querySelector('h1,h2,h3') || e); if (!h || /^(A|BUTTON|INPUT)$/.test(h.tagName)) return; if (!h.hasAttribute('tabindex')) { h.setAttribute('tabindex', '-1'); h.style.outline = 'none'; } h.focus({ preventScroll: true }); };
  if (!room) {
    document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || a.pathname !== location.pathname || a.host !== location.host || a.hash.length < 2) return; const t = document.getElementById(decodeURIComponent(a.hash.slice(1))); if (t) setTimeout(stand, 60, t); });
    /* the browser puts the page back by itself; only when it comes to rest somewhere else (parts of the page have grown meanwhile) it is helped */
    const left = new Map(); let last = location.href; const note = () => left.set(last, scrollY);
    addEventListener('scroll', () => { if (location.href === last) note(); }, { passive: true });
    addEventListener('popstate', () => { const u = location.href, y = left.get(u), e = spot(); last = u; const go = () => { if (location.href !== u) return; const to = y !== undefined ? y : e ? e.getBoundingClientRect().top + scrollY - 56 : 0; if (Math.abs(scrollY - to) > 90) scrollTo({ top: to, behavior: 'instant' }); }; setTimeout(go, 60); });
    addEventListener('hashchange', () => { last = location.href; });
  }

  if (!room) return;
  /* ---------- inside a room: its own buttons are out of sight, the bar presses them ---------- */
  const own = document.getElementById('lang'); if (own) { own.hidden = true; own.tabIndex = -1; own.style.setProperty('display', 'none', 'important'); lang.onclick = () => own.click(); }
  motion.setAttribute('aria-pressed', String(!calm()));
  motion.onclick = () => { store('nwt-motion', calm() ? 'on' : 'calm'); location.reload(); };                     /* a room reads it once, when it opens; the page comes back at the same place */
})();

{
  const W = new Map(), of = v => { let w = W.get(v); if (!w) W.set(v, w = { n: 0, t: 0 }); return w; };
  const again = v => { if (!v.error || !v.isConnected) return; const w = of(v), run = w.run; v.load(); if (w.t > 0 && !v.due) v.addEventListener('loadedmetadata', () => { if (v.currentTime < .1) v.currentTime = w.t; }, { once: true }); if (run) v.play().catch(() => { }); };
  document.addEventListener('timeupdate', e => { const v = e.target; if (v.tagName !== 'VIDEO' || !(v.currentTime > 0)) return; const w = of(v); w.src = v.currentSrc; w.t = v.currentTime; w.n = 0; }, true);
  document.addEventListener('error', e => { const v = e.target; if (!v || v.tagName !== 'VIDEO' || !v.error) return; const w = of(v); if (w.src !== v.currentSrc) { w.t = 0; w.src = v.currentSrc; } w.run = !v.paused; if (++w.n < 7) setTimeout(again, 900 * w.n, v); }, true);
  addEventListener('online', () => W.forEach((w, v) => { w.n = 0; again(v); }));
}
