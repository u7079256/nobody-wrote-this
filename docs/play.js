/* what happens on this street */
(() => { const M = {}, ROOT = document.currentScript.src;
/* lib/base.js */
M["lib/base.js"] = (() => {
// small things that all four toys share
const less = matchMedia('(prefers-reduced-motion: reduce)');
/** calm: no flashes, no shaking, everything slower, but it all still happens. The page decides (<html data-motion="on"> or "calm"), else the system */
const calm = () => { const m = document.documentElement.dataset.motion; return m === 'calm' || (m !== 'on' && less.matches); };
/** keeps the class play-calm on an element right, whoever changes his mind. returns stop() */
function follow(...els) { const f = () => els.forEach(e => e.classList.toggle('play-calm', calm())); f(); const o = new MutationObserver(f); o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] }); less.addEventListener?.('change', f); return () => { o.disconnect(); less.removeEventListener?.('change', f); }; }
const zh = l => /^zh/i.test(l || '');
/** el('p.big#x', {text, html, on:{click}, style, any-attribute}, child, child …) */
function el(sel, o = {}, ...kids) {
  const [tag, ...cls] = sel.split('.'), h = /^h([1-6])$/.exec(tag), e = document.createElement(h ? 'div' : tag || 'div');          // a heading is one for the reader's machine; the page's own heading styles must not reach it
  if (h) { e.setAttribute('role', 'heading'); e.setAttribute('aria-level', h[1]); cls.push('play-h' + h[1]); }
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(o)) {
    if (v == null || v === false) continue;
    if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
    else if (k === 'on') for (const [n, f] of Object.entries(v)) e.addEventListener(n, f);
    else if (k === 'style') for (const [n, s] of Object.entries(v)) e.style.setProperty(n, s);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter(k => k != null && k !== false && k !== '')); return e;
}
/** a Chinese sentence breaks at its commas and not inside a word: every clause is a piece that stays together as long as it fits */
const clauses = (t, zhNow, sentences) => zhNow ? (t.match(/[^，。？！；：…—]+[，。？！；：…—”’]*|[，。？！；：…—”’]+/g) || [t]).map(x => el('span.play-ph', { text: x })) : sentences ? (t.match(/[^.!?]+[.!?]*/g) || [t]).map(x => x.trim()).flatMap((x, i) => [i ? ' ' : '', el('span.play-ph', { text: x })]) : [t];
/** the module's own style sheet, once per page; resolves when it is there */
function css(url) {
  const href = String(url); let l = [...document.querySelectorAll('link[rel=stylesheet]')].find(x => x.href === href);
  if (l && (l.sheet || l.dataset.ready)) return Promise.resolve();
  if (!l) { l = el('link', { rel: 'stylesheet', href }); document.head.append(l); }
  return new Promise(r => { const ok = () => { l.dataset.ready = 1; r(); }; l.addEventListener('load', ok); l.addEventListener('error', ok); });
}
/** a run that can be broken off: const run = life(); await run.wait(300); run.end() makes every wait return at once, run.over is true from then on */
function life() {
  const open = new Set(); let over = false, quick = false;
  return {
    get over() { return over; }, get quick() { return quick; },
    wait(ms) { return over || quick ? Promise.resolve() : new Promise(r => { const o = { r, t: setTimeout(() => { open.delete(o); r(); }, ms) }; open.add(o); }); },
    hurry() { quick = true; for (const o of open) { clearTimeout(o.t); o.r(); } open.clear(); }, calm() { quick = false; },
    end() { over = true; for (const o of open) { clearTimeout(o.t); o.r(); } open.clear(); }
  };
}
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** what this visit already knows */
const visit = {
  get(k) { try { return sessionStorage.getItem('play.' + k); } catch { return visit[k] ?? null; } },
  set(k, v) { try { sessionStorage.setItem('play.' + k, v); } catch { visit[k] = v; } }
};
/** tell the page what the street does, so that its own lamps can go along: document.addEventListener('play:light', e => e.detail.color) */
const tell = (name, detail) => document.dispatchEvent(new CustomEvent('play:' + name, { detail }));
/** only one toy has the page at a time */
let holder = null;
const stage = { get busy() { return !!holder; }, take(who) { if (holder) return false; holder = who; return true; }, leave(who) { if (holder === who) holder = null; } };

return { get calm() { return calm; }, get follow() { return follow; }, get zh() { return zh; }, get el() { return el; }, get clauses() { return clauses; }, get css() { return css; }, get life() { return life; }, get rnd() { return rnd; }, get pick() { return pick; }, get clamp() { return clamp; }, get visit() { return visit; }, get tell() { return tell; }, get stage() { return stage; } };
})();
/* lib/sound.js */
M["lib/sound.js"] = (() => {
// every sound of the toys, made in the browser; only the bell is the film's own (12 KB). Nothing sounds before wake() was called inside a tap.
let C, out, on = true, bellBuf, noiseBuf;
const now = () => C.currentTime;
const ok = () => !!C && on && C.state === 'running';
function wake() {
  try {
    if (!C) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      C = new A({ latencyHint: 'interactive' }); build(C);
      fetch(new URL('bell.m4a', new URL("play/lib/sound.js", ROOT).href)).then(r => r.arrayBuffer()).then(b => C.decodeAudioData(b)).then(b => { bellBuf = b; }).catch(() => { });
    }
    if (C.state !== 'running') C.resume();
  } catch { }
}
function build(ctx) {                       // also used by the test, with an offline context
  C = ctx; const k = C.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = .004; k.release.value = .16;
  out = C.createGain(); out.gain.value = .62; out.connect(k); k.connect(C.destination);
  noiseBuf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function mute(m) { on = !m; if (out) out.gain.setTargetAtTime(m ? 0 : .62, now(), .03); }
const has = () => C && on;
function env(g, t, a, hold, r, v) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + r); }
function tone(type, f, t, a, hold, r, v, to = out, f1) { const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + a + hold + r); env(g, t, a, hold, r, v); o.connect(g).connect(to); o.start(t); o.stop(t + a + hold + r + .05); return o; }
function hiss(t, a, hold, r, v, type, f, q, to = out) { const n = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); n.buffer = noiseBuf; b.type = type; b.frequency.value = f; b.Q.value = q; env(g, t, a, hold, r, v); n.connect(b).connect(g).connect(to); n.start(t, Math.random()); n.stop(t + a + hold + r + .05); return b; }

/** one ring of the film's bell: two strokes. cut: breaks off after so many seconds */
function bell(v = .5, cut) {
  if (!has()) return; const t = now() + .01;
  if (bellBuf) { const s = C.createBufferSource(), g = C.createGain(); s.buffer = bellBuf; g.gain.value = v; s.connect(g).connect(out); s.start(t); if (cut) { g.gain.setValueAtTime(v, t + cut); g.gain.linearRampToValueAtTime(0, t + cut + .008); s.stop(t + cut + .02); } return; }
  for (const s of [0, .62]) for (let i = 0; i < 9; i++) { const at = t + s + i / 21; if (cut && at > t + cut) return; for (const [m, a] of [[1, .36], [2.42, .28], [4.13, .17]]) tone('sine', (i % 2 ? 1334 : 1060) * m, at, .001, 0, .18, a * v); }
}
/** somebody picks up, or hangs up */
function click(up = true) { if (!has()) return; const t = now(); hiss(t, .001, .003, .035, 1.7, 'bandpass', up ? 2100 : 1500, 1.4); hiss(t + (up ? .045 : .07), .001, .004, .05, 1.5, 'bandpass', up ? 900 : 620, 1); tone('sine', up ? 170 : 130, t + .04, .002, .01, .09, .7); }
/** a lamp changes hands: a relay, and the lamp after it */
function relay(i = 0, col = 'red') { if (!has()) return; const t = now(); hiss(t, .0005, .002, .025, 1.5, 'bandpass', 2600 - i * 180, 2); tone('sine', 118 - i * 6, t, .002, .02, .14, .8, out, 58); if (col === 'red') tone('sawtooth', 98 - i * 4, t + .01, .01, .05, .25, .11); else tone('triangle', 392 * (1 + i * .125), t + .005, .004, .03, .5, .24); }
function blip(i = 0) { if (has()) hiss(now(), .0005, .002, .014, .9, 'bandpass', 3200 - i * 150, 3); }
/** while it has the page: something large and low, and an open line. returns stop() */
function hold() {
  if (!has()) return () => { }; const t = now(), g = C.createGain(), lp = C.createBiquadFilter(), l = C.createOscillator(), lg = C.createGain(), all = [];
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.052, t + 1.1); lp.type = 'lowpass'; lp.frequency.value = 330; lp.Q.value = 4; l.frequency.value = .37; lg.gain.value = 70; l.connect(lg).connect(lp.frequency); l.start();
  for (const f of [43.6, 43.95, 65.4, 87.6]) { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); all.push(o); }
  lp.connect(g).connect(out); const n = C.createBufferSource(), b = C.createBiquadFilter(), ng = C.createGain(); n.buffer = noiseBuf; n.loop = true; b.type = 'bandpass'; b.frequency.value = 1750; b.Q.value = .8; ng.gain.value = .34; n.connect(b).connect(ng).connect(g); n.start(); all.push(n, l);
  let done = false; return (r = .25) => { if (done) return; done = true; const e = now(); g.gain.cancelScheduledValues(e); g.gain.setValueAtTime(g.gain.value, e); g.gain.linearRampToValueAtTime(0, e + r); all.forEach(o => o.stop(e + r + .05)); };
}
const VOW = { a: [760, 1250, 2600], e: [530, 1850, 2500], i: [300, 2250, 3000], o: [480, 860, 2450], u: [330, 760, 2300] }, WHO = [98, 214, 131, 176, 116, 246, 152];
/** a word that was cut out of somebody's mouth: every word another throat, a cut before and after it */
function word(text, n = 0) {
  if (!has()) return; const f0 = WHO[(n * 3 + text.length) % WHO.length]; let t = now() + .02;
  const syl = /[\u4e00-\u9fff]/.test(text) ? [...text].map(c => 'aeiou'[c.charCodeAt(0) % 5]) : (text.toLowerCase().match(/[aeiouy]+/g) || ['e']).map(v => v[0] === 'y' ? 'i' : v[0]);
  hiss(t - .012, .0005, .001, .008, .5, 'highpass', 3000, .7);
  for (const v of syl.slice(0, 4)) {
    const d = syl.length > 2 ? .085 : .13, o = C.createOscillator(), vib = C.createOscillator(), vg = C.createGain(), sum = C.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 1.06, t); o.frequency.linearRampToValueAtTime(f0 * .93, t + d + .03); vib.frequency.value = 31; vg.gain.value = f0 * .018; vib.connect(vg).connect(o.frequency);
    VOW[v].forEach((f, i) => { const b = C.createBiquadFilter(), g = C.createGain(); b.type = 'bandpass'; b.frequency.value = f * (f0 > 170 ? 1.14 : 1); b.Q.value = 9 - i; g.gain.value = [1, .62, .3][i]; o.connect(b).connect(g).connect(sum); });
    hiss(t, .002, .008, .02, .3, 'bandpass', 2800 + f0 * 6, 1.2); env(sum, t + .006, .008, d - .02, .022, 2.7); sum.connect(out); o.start(t); vib.start(t); o.stop(t + d + .06); vib.stop(t + d + .06); t += d + .022;
  }
}
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
/** a word comes home, a line of hers has run: gold */
function gold(i = 0, v = .34) { if (!has()) return; const f = 523.25 * 2 ** (SCALE[i % SCALE.length] / 12), t = now(); tone('triangle', f, t, .002, .01, .38, v); tone('sine', f * 2.01, t, .002, 0, .16, v * .5); }
function key() { if (has()) hiss(now(), .0004, .002, .010, .55, 'bandpass', 4200 + Math.random() * 900, 2.4); }
/** all is as it was */
function fine() { if (!has()) return; const t = now(); [261.6, 392, 523.25, 659.25].forEach((f, i) => tone('triangle', f, t + i * .07, .01, .12, 1.5, .17)); }
/** the street stops: everything goes down, and there is nothing */
function hush() { if (!has()) return; const t = now(); tone('sawtooth', 190, t, .01, .02, .9, .26, out, 28); const b = hiss(t, .01, .05, 1.1, .7, 'lowpass', 2400, .8); b.frequency.setValueAtTime(5200, t); b.frequency.exponentialRampToValueAtTime(90, t + 1.0); }
function drop(p = 0) { if (!has()) return; const t = now(); tone('sine', 1150 + p * 500, t, .004, .006, .07, .3, out, 2500 + p * 500); }
/** lamp posts, wrists, companies: a polite chime before they speak */
function chime(low = false) { if (!has()) return; const t = now(); (low ? [659.25, 523.25] : [659.25, 880]).forEach((f, i) => { tone('sine', f, t + i * .17, .004, .03, .7, .3); tone('sine', f * 3, t + i * .17, .002, 0, .14, .07); }); }
function thud() { if (!has()) return; const t = now(); tone('sine', 104, t, .002, .02, .2, .9, out, 46); hiss(t, .001, .006, .06, .9, 'lowpass', 900, .8); }
function coin() { if (!has()) return; const t = now(); tone('square', 987.8, t, .002, .05, .03, .1); tone('square', 1318.5, t + .075, .002, .1, .3, .1); }

return { get ok() { return ok; }, get wake() { return wake; }, get build() { return build; }, get mute() { return mute; }, get bell() { return bell; }, get click() { return click; }, get relay() { return relay; }, get blip() { return blip; }, get hold() { return hold; }, get word() { return word; }, get gold() { return gold; }, get key() { return key; }, get fine() { return fine; }, get hush() { return hush; }, get drop() { return drop; }, get chime() { return chime; }, get thud() { return thud; }, get coin() { return coin; } };
})();
/* heads/heads.js */
M["heads/heads.js"] = (() => {
// ONE SECOND, SIX HEADS. A second of a night stands still: its picture, six faces round it. Touch a face and it tells what it said, what it kept to itself, what it had planned long before, what it was writing.
// mount(element, { lang, depth, data }) -> { setLang, setDepth, setAfter, go, unmount }
// data (all of it may be missing): after = true once somebody has watched the film (two more moments), start = the id or number of the first moment, only = [ids]
const { el, css, calm, clauses, follow, zh } = M["lib/base.js"];
const S = M["lib/sound.js"];

const HEADS = ['noor', 'sunday', 'teague', 'v', 'shift', 'red'], NAME = { noor: ['Noor', 'Noor'], sunday: ['Sunday', 'Sunday'], teague: ['Teague', 'Teague'], v: ['V', 'V'], shift: ['Night Shift', '夜班'], red: ['The red one', '红的那个'], street: ['The street', '街上'] };
const IS = { noor: ['19. Looks for her dead mother’s steel arms', '19 岁，在找去世的妈妈留下的钢手臂'], sunday: ['51. Is wearing Noor’s mother’s steel arms', '51 岁，身上装着 Noor 妈妈的钢手臂'], teague: ['44. The doctor who put the steel arms on Sunday', '44 岁，医生，Sunday 的钢手臂是他装的'], v: ['Has to get all of them home', '得把大家都带回家'], shift: ['An AI. Lives in V’s head', '一个 AI，住在 V 的脑子里'], red: ['Has no body. Borrows whoever answers the phone', '没有身体，谁接电话就借谁的'] };
const T = {
  night: [n => `Night ${n}`, n => `第${'一二三四'[n - 1]}夜`], touch: ['Time stands still. Touch a face.', '时间停住了。点一张脸看看。'], run: ["Let time run", "让时间走起来"], go: ['Go on', '接着走'], slow: ["Again, slowly", "慢放，再看一遍"], stop: ['Stop the time', '停住'], bars: ['The seconds of this moment. Press anywhere to go there.', '这几秒的时间线，点哪儿就到哪儿。'], next: ['Next second', '下一秒'], prev: ['The one before', '上一个'], back: ['Back to the street', '回到街上'],
  said: ['Said', '说了'], thought: ["Thought", "心想"], planned: ["Had planned", "早就想好了"], wrote: ['Was writing', '正在写'], nothing: ["Says nothing.", "没出声。"], onlyv: ['only V hears it', '只有 V 听得见'], quiet: ['keeps quiet', '没出声'], aloud: ['said', '开口了'], box: ['in the box', '在盒子里'], iff: ['If', '要是'], then: ['Then', '就'], came: ["And then the moment came.", "真用上了。"], hit: [t => `It came true at ${t}.`, t => `${t} 真用上了。`], ago: [n => `${n} seconds before`, n => `${n} 秒前`], from: [w => w, w => w],
  sum: [c => [[c.said, c.said === 1 ? 'sentence said aloud' : 'sentences said aloud'], [c.kept, 'thoughts nobody heard'], [c.plans, 'plans made'], [c.fired, c.fired === 1 ? 'plan went off' : 'plans went off']], c => [[c.said, '句说出了口'], [c.kept, '个念头没人听见'], [c.plans, '条打算'], [c.fired, '条打算真触发了']]], secs: [n => `In these ${n} seconds`, n => `这 ${n} 秒里`],
  asked: ['Asked at', '问它的时刻'], first: ['First line after', '第一行回来用了'], whole: ['Whole answer after', '答完用了'], raw: ['What it answered, line by line', '它一行一行答的原文'], plansay: ['say', '说'], chart: ["A bar is something said aloud. A ring is a thought. A diamond is something decided beforehand, and now the moment for it has come.", "横条是说出口的话，圆圈是心里话，菱形是早就打好的主意，到这一刻真用上了。"], grey: ['Grey: the time from the question to the end of the answer.', '灰的：从问它到它答完。'], why: { urgent: ['something urgent', '有急事'], done: ['its last deed was finished', '上一件事做完了'], acted: ['its body had just acted on a plan', '身体刚按打算动了'], news: ['something new to see', '看见了新情况'], said: ['somebody spoke to it', '有人跟它说话'], code: ['time for another program', '该写下一段程序了'], 'by himself': ['nobody had asked it for a while', '有一阵没问它了'] }, because: ['because', '因为']
};
const clock = s => { const t = 2 * 3600 + 26 * 60 + 20 + s, p = n => String(Math.floor(n)).padStart(2, '0'); return `${p(t / 3600)}:${p(t / 60 % 60)}:${p(t % 60)}`; }, at = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

function mount(element, opt = {}) {
  const D = opt.data || {}, base = new URL('.', new URL("play/heads/heads.js", ROOT).href); let L = zh(opt.lang) ? 1 : 0, deep = opt.depth === 'deep', M = [], i = 0, who = null, raf = 0, dead = false, playing = null, stood = null, now = 0, seen = false, after = !!D.after;
  const x = k => T[k][L], w2 = a => a[L] || a[0];
  const root = el('div.hd', { 'data-pl': 'heads', role: 'group', 'aria-roledescription': 'toy' }), free = follow(root);
  const night = el('span.hd-night'), time = el('time.hd-time'), title = el('h3.hd-title'), what = el('p.hd-what'), hint = el('p.hd-hint');
  const pic = el('img.hd-pic', { alt: '', decoding: 'async' }), pic2 = el('img.hd-pic', { alt: '', decoding: 'async' }), veil = el('i.hd-veil'), stamp = el('span.hd-stamp', { 'aria-hidden': 'true' }), log = el('div.hd-log', { 'aria-live': 'off' }), one = el('div.hd-one', { 'aria-live': 'polite', tabindex: '-1' });
  /* the recording of that night: it runs behind the lines while the time runs. The still picture stays until the first frame is there, and for good if there is none */
  const reel = el('video.hd-reel', { muted: true, playsinline: true, preload: 'none', 'aria-hidden': 'true', tabindex: '-1' }); reel.muted = true; reel.addEventListener('playing', () => root.classList.add('reels'));
  const sum = el('div.hd-sum'), mid = el('div.hd-mid', {}, el('div.hd-frame', {}, pic, pic2, reel, veil), stamp, hint, log, sum, one), F = {}, score = el('div.hd-score');
  for (const h of HEADS) F[h] = el('button.hd-face.' + h, { type: 'button', 'aria-pressed': 'false', on: { click: () => pick(h) } }, el('img', { src: new URL(`face/${h}.jpg`, base), alt: '', loading: 'lazy', width: 448, height: 560 }), el('span.hd-cap', {}, el('span.hd-n'), el('span.hd-m')), el('i.lamp'));
  const bRun = el('button.hd-run', { type: 'button', on: { click: () => playing ? stand(now) : stood !== null ? play(1, stood) : play(1) } }), bSlow = el('button.hd-slow', { type: 'button', hidden: true, on: { click: () => play(.25) } }), bPrev = el('button.hd-arrow.prev', { type: 'button', html: ARROW, on: { click: () => step(-1) } }), bNext = el('button.hd-arrow.next', { type: 'button', html: ARROW, on: { click: () => step(1) } }), dots = el('div.hd-dots', { role: 'group' });
  root.append(el('header', {}, el('p.hd-when', {}, night, time), title, what), el('div.hd-stage', {}, HEADS.slice(0, 3).map(h => F[h]), mid, HEADS.slice(3).map(h => F[h])), el('div.hd-bar', {}, bPrev, bRun, bSlow, bNext), score, dots);

  const load = f => fetch(new URL(f, base)).then(r => r.json());
  Promise.all([load('moments.json'), after ? load('after.json') : [], css(new URL('heads.css', new URL("play/heads/heads.js", ROOT).href))]).then(([a, b]) => { if (dead) return; M = a.concat(b); if (D.only) M = D.only.map(k => M.find(m => m.id === k)).filter(Boolean); i = Math.max(0, typeof D.start === 'number' ? D.start : M.findIndex(m => m.id === D.start)); element.append(root); show(0); near.observe(root); });
  const near = new IntersectionObserver(E => { for (const e of E) { if (e.isIntersecting) { seen = true; for (const d of [1, -1]) { const m = M[(i + d + M.length) % M.length]; if (m) new Image().src = src(m); } } else if (playing) stand(now); } }, { rootMargin: '100px' });
  const src = m => new URL(`pic/${m.id}.jpg`, base).href;

  function say(b, text) { b.textContent = text; }
  /** a new second: dir -1, 0, 1 */
  function show(dir) {
    halt(); root.classList.remove('reels'); const m = M[i]; if (!m) return; root.lang = L ? 'zh-CN' : 'en'; root.classList.toggle('hd-d', deep); say(night, T.night[L](m.night)); say(time, clock(m.s)); time.dateTime = clock(m.s); say(title, w2(m.title)); say(what, w2(m.what)); say(stamp, clock(m.s)); say(hint, x('touch'));
    if (pic.src !== src(m)) { pic2.src = pic.src || src(m); pic.src = src(m); pic.classList.remove('hd-new'); void pic.offsetWidth; pic.classList.add('hd-new'); if (dir && !calm()) mid.animate([{ transform: `translateX(${dir * 26}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.2,1)' }); }
    for (const h of HEADS) { const H = m.heads[h] || {}, b = F[h], [n, k] = b.querySelector('.hd-cap').children; n.textContent = NAME[h][L]; k.textContent = H.said ? x('aloud') : h === 'red' && !H.thought ? x('box') : x('quiet'); b.classList.toggle('spoke', !!H.said); b.setAttribute('aria-label', `${NAME[h][L]}, ${k.textContent}`); }
    say(bRun, x('run')); say(bSlow, x('slow')); bSlow.hidden = true; bPrev.setAttribute('aria-label', x('prev')); bNext.setAttribute('aria-label', x('next')); sum.replaceChildren(); drawScore(m);
    dots.replaceChildren(...M.map((q, k) => el('button', { type: 'button', 'aria-label': w2(q.title), 'aria-current': k === i ? 'true' : null, on: { click: () => { const d = Math.sign(k - i); i = k; who = null; show(d); } } }))); open(who, true);
  }
  function step(d) { i = (i + d + M.length) % M.length; who = null; S.ok() && S.key(); show(d); }
  function pick(h) { S.wake(); if (playing || stood !== null) halt(); open(who === h ? null : h); if (who) S.gold(HEADS.indexOf(h), .2); }

  /** one head comes forward and turns its eyes to whoever touched it */
  function open(h, quiet) {
    who = h; const m = M[i], H = h && m.heads[h] || {}; root.classList.toggle('has', !!h); for (const k of HEADS) { F[k].setAttribute('aria-pressed', String(k === h)); F[k].classList.toggle('on', k === h); } if (!h) { one.replaceChildren(); one.className = 'hd-one'; return; }
    one.className = 'hd-one ' + h; const P = [], sec = (k, ...kids) => P.push(el('div.hd-' + k.replace(' ', '.hd-'), {}, kids)), lab = (t, extra) => el('h5', {}, t, extra && el('small', { text: extra })), orig = t => L ? el('p.hd-orig', { lang: 'en', text: t }) : null;          // they spoke English: under the Chinese stands what was really said
    for (const q of H.said || []) sec('said', lab(x('said'), [q.of ? w2(q.of) : '', q.v ? x('onlyv') : ''].filter(Boolean).join(L ? '，' : ', ')), el('p', {}, clauses(`“${w2(q.x)}”`, L)), orig(`“${q.x[0]}”`));
    if (!H.said && !H.note) sec('said none', el('p', { text: x('nothing') })); for (const q of H.thought || []) { if (q.b) sec('note', el('p', { text: w2(q.b) })); sec('thought', lab(x('thought')), el('p', {}, clauses(w2(q.x), L)), orig(q.x[0])); }          // b: a sentence of ours, without which nobody understands the thought
    for (const q of H.planned || []) { const n = Math.round(m.s - q.t); sec('planned', lab(x('planned'), n >= 2 ? T.ago[L](n) : ''), el('p', {}, el('b', { text: x('iff') + ' ' }), w2(q.i)), el('p', {}, el('b', { text: x('then') + ' ' }), w2(q.d), q.s && el('q', { text: `“${w2(q.s)}”` })), q.hit != null && el('p.hit', { text: deep ? T.hit[L](at(q.hit)) : x('came') })); }
    for (const q of H.wrote || []) sec('wrote', lab(x('wrote'), w2(q.w)), el('pre', { text: deep ? q.code : q.code.split('\n').slice(0, 5).join('\n') })); for (const q of H.note || []) sec('note', el('p', { text: w2(q) }));
    if (deep && H.deep) { const d = H.deep, why = T.why[d.why] || [d.why, d.why]; sec('deepest', el('dl', {}, [[x('asked'), at(d.asked)], [x('first'), d.first.toFixed(2) + ' s'], [x('whole'), d.whole.toFixed(2) + ' s'], [x('because'), why[L]]].map(q => el('div', {}, el('dt', { text: q[0] }), el('dd', { text: q[1] })))), lab(x('raw')), el('pre', { text: d.raw.map(r => `+${r[0].toFixed(2)}  ${r[1]}: ${r[2]}`).join('\n') })); }
    const v = el('video', { muted: true, playsinline: true, preload: 'auto', poster: new URL(`face/${h}.jpg`, base), src: new URL(`face/${h}.mp4`, base), 'aria-hidden': 'true', tabindex: '-1' }); v.muted = true;
    one.replaceChildren(el('div.hd-por', {}, v), el('div.hd-txt', {}, el('h4', {}, NAME[h][L], el('small', { text: IS[h][L] })), P), el('button.hd-x', { type: 'button', 'aria-label': x('back'), html: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.400" fill="none"/></svg>', on: { click: () => { const f = F[who]; open(null); f?.focus({ preventScroll: true }); } } })); if (!calm()) v.play?.().catch(() => { });
    if (!quiet) [...one.querySelectorAll('.hd-txt > *')].forEach((e, k) => e.animate([{ opacity: 0, transform: calm() ? 'none' : 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: 90 + k * 110, fill: 'backwards', easing: 'cubic-bezier(.2,.9,.2,1)' }));
  }

  /* the score: six lines, one for each head; what happened, where it happened */
  const X = (m, t) => Math.max(0, Math.min(100, (t - m.a) / (m.b - m.a) * 100));
  function drawScore(m) {
    const lanes = Object.fromEntries(HEADS.map(h => [h, el('div.lane.' + h)])), W = m.b - m.a;
    for (const [h, a, , c] of m.asks) if (lanes[h]) lanes[h].append(el('u', { style: { left: X(m, a) + '%', width: Math.max(.6, X(m, c) - X(m, a)) + '%' } }));
    for (const e of m.run) { const l = lanes[e.w]; if (!l) continue; const n = el('i.' + e.k, { style: { left: X(m, e.t) + '%' } }); if (e.k === 's') n.style.width = Math.max(1.5, (Math.min(e.e, m.b) - e.t) / W * 100) + '%'; if (e.k === 'p') { const f = X(m, e.m); n.append(el('s', { style: { width: (X(m, e.t) - f) * 1 + 'cqw' } })); } e.el = n; l.append(n); }
    const head = el('b.head', { style: { left: X(m, m.s) + '%' } }); m.head = head; const bars = el('div.lanes', { role: 'slider', tabindex: '0', 'aria-label': x('bars'), 'aria-valuemin': 0, 'aria-valuemax': Math.round(m.b - m.a), 'aria-valuenow': 0 }, Object.values(lanes), head); m.bars = bars; hold(bars, m); score.replaceChildren(bars); score.append(el('p', { text: x('chart') + (deep ? (L ? '' : ' ') + x('grey') : '') }));
  }

  const gap = t => (/^[A-Za-z0-9]/.test(t) ? ' ' : '') + t;          // a space between a Chinese and a Latin letter
  /** a finger or the arrow keys on the six lanes: the time goes where one presses, and stands or runs on as it did */
  function hold(bars, m) {
    const to = e => { const r = bars.getBoundingClientRect(); return m.a + Math.max(0, Math.min(.999, (e.clientX - r.left) / r.width)) * (m.b - m.a); }; let on = false;
    bars.addEventListener('pointerdown', e => { if (e.button) return; on = true; S.wake(); try { bars.setPointerCapture(e.pointerId); } catch { } const run = playing; stand(to(e)); bars.run = run && run.rate; });
    bars.addEventListener('pointermove', e => { if (on) stand(to(e)); }); const off = () => { if (!on) return; on = false; if (bars.run) play(bars.run, stood); bars.run = 0; }; bars.addEventListener('pointerup', off); bars.addEventListener('pointercancel', off);
    bars.addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); e.stopPropagation(); stand((stood ?? m.s) + (e.key === 'ArrowLeft' ? -.5 : .5)); });
  }
  const place = (m, t) => { now = t; stamp.textContent = `${clock(t)}.${Math.floor(t * 10 % 10)}`; m.head.style.left = X(m, t) + '%'; m.bars.setAttribute('aria-valuenow', Math.round(t - m.a)); };
  /** what has happened up to here, without a sound; gives back how many */
  function fill(m, t) { let k = 0; log.replaceChildren(); for (const e of m.run) e.el?.classList.toggle('lit', e.t <= t); while (k < m.run.length && m.run[k].t <= t) k++; const n = root.clientWidth < 760 ? 2 : 5; m.run.slice(Math.max(0, k - n), k).forEach(e => put(e, 0)); return k; }
  function film(m, t, rate) { const u = new URL(`run/${m.id}.mp4`, base).href; if (reel.src !== u) { root.classList.remove('reels'); reel.src = u; } try { if (Math.abs(reel.currentTime - (t - m.a)) > .12) reel.currentTime = Math.max(0, t - m.a); } catch { } if (rate) { reel.playbackRate = rate; reel.play().catch(() => { }); } else reel.pause(); }
  /** the time stands: here, not at the beginning. The lines stay, and the same button goes on */
  function stand(t) {
    const m = M[i]; if (!m) return; if (who) open(null); cancelAnimationFrame(raf); playing = null; stood = t = Math.max(m.a, Math.min(m.b - .05, t)); root.classList.add('runs', 'stands'); root.classList.remove('done'); m.head.classList.remove('goes'); place(m, t); fill(m, t); film(m, t, 0); if (reel.readyState > 1) root.classList.add('reels'); else reel.addEventListener('loadeddata', () => { if (stood !== null) root.classList.add('reels'); }, { once: true }); say(bRun, x('go')); bSlow.hidden = true;
  }
  /** the second runs: everything at its own time, from the beginning or from where it stood */
  async function play(rate, from) {
    if (who) open(null); if (from === undefined || from === null) halt(); cancelAnimationFrame(raf); stood = null; const m = M[i], E = m.run, t1 = from ?? m.a, me = playing = { rate }; S.wake(); root.classList.add('runs'); root.classList.remove('stands', 'done'); say(bRun, x('stop')); bSlow.hidden = true; m.head.classList.add('goes'); place(m, t1); let k = fill(m, t1);
    const r = mid.getBoundingClientRect(); if (r.top < 52 || r.bottom > innerHeight + r.height * .4) scrollBy({ top: r.top - 62, behavior: calm() ? 'auto' : 'smooth' });          // on a telephone the picture may be out of sight when the button is pressed
    film(m, t1, rate); if (reel.readyState < 3 && !reel.error) await new Promise(ok => { const go = () => { clearTimeout(t); ok(); }, t = setTimeout(ok, 1200); reel.addEventListener('playing', go, { once: true }); reel.addEventListener('error', go, { once: true }); });
    if (playing !== me) return; const t0 = performance.now() - (t1 - m.a) / rate * 1000;
    const tick = q => {
      if (playing !== me) return; const t = m.a + (q - t0) / 1000 * rate; place(m, Math.min(t, m.b)); while (k < E.length && E[k].t <= t) put(E[k++], rate);
      if (t >= m.b) return over(); raf = requestAnimationFrame(tick);
    }; raf = requestAnimationFrame(tick);
  }
  /** one thing that happens; rate 0: it has happened already */
  function put(e, rate) {
    e.el?.classList.add('lit'); const f = F[e.w]; if (f && rate) { f.classList.remove('s', 't', 'p', 'c'); void f.offsetWidth; f.classList.add(e.k); clearTimeout(f.off); f.off = setTimeout(() => f.classList.remove('s', 't', 'p', 'c'), Math.max(500, (e.k === 's' ? (e.e - e.t) * 1000 : 650) / rate)); }
    const n = NAME[e.w][L], b = el('p.' + e.k + '.' + e.w); if (e.k === 's') b.append(el('b', { text: n }), `“${w2(e.x)}”`); else if (e.k === 't') b.append(el('b', { text: L ? `${n} 心想` : `${n} thinks` }), w2(e.x)); else if (e.k === 'p') { const s = Math.round(e.t - e.m); b.append(el('b', { text: L ? `${n} ${s >= 1 ? s + ' 秒前' : '早'}就想好了` : `${n} had planned${s >= 1 ? ` ${s} s before` : ''}` }), L ? `要是${gap(e.x[1] || e.x[0])}，就${gap(e.d[1] || e.d[0])}` : `If ${e.x[0]}: ${e.d[0]}`); } else b.append(el('b', { text: L ? `${n} 正在写` : `${n} writes` }), el('code', { text: e.x[0].split('\n').find(l => /\w\.\w+\(/.test(l))?.trim() || e.x[0].split('\n')[0] }));
    log.append(b); while (log.children.length > (root.clientWidth < 760 ? 2 : 5)) log.firstChild.remove(); if (!rate) return; if (e.k === 's') S.word(e.x[0].slice(0, 14), HEADS.indexOf(e.w) + 1); else if (e.k === 'c' || e.k === 'p') S.gold(HEADS.indexOf(e.w), .16); else S.key();
  }
  /** the end: the four numbers stand on the picture, nothing below moves */
  function over() {
    const m = M[i], c = m.count; playing = null; stood = null; cancelAnimationFrame(raf); reel.pause(); m.head.classList.remove('goes'); root.classList.add('done'); root.classList.remove('stands'); log.replaceChildren(); say(bRun, x('run')); bSlow.hidden = false;
    sum.replaceChildren(el('p', { text: T.secs[L](c.secs) }), el('ul', {}, T.sum[L](c).map(q => el('li', {}, el('b', { text: q[0] }), ' ' + q[1])))); if (!calm()) [...sum.querySelectorAll('li')].forEach((l, k) => l.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: k * 140, fill: 'backwards' }));
  }
  /** back to the still second of the beginning */
  function halt() { cancelAnimationFrame(raf); playing = null; stood = null; reel.pause(); root.classList.remove('runs', 'stands', 'done', 'reels'); const m = M[i]; if (m?.head) { m.head.classList.remove('goes'); m.head.style.left = X(m, m.s) + '%'; m.run.forEach(e => e.el?.classList.remove('lit')); stamp.textContent = clock(m.s); } say(bRun, x('run')); log.replaceChildren(); sum.replaceChildren(); }

  root.addEventListener('keydown', e => { if (e.key === 'Escape' && (who || playing || stood !== null)) { const f = F[who]; halt(); open(null); f?.focus({ preventScroll: true }); e.stopPropagation(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (e.target.closest('pre')) return; e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });
  let px = null; mid.addEventListener('pointerdown', e => { px = e.pointerType === 'mouse' || e.target.closest?.('pre') ? null : [e.clientX, e.clientY]; }); mid.addEventListener('pointerup', e => { if (!px) return; const dx = e.clientX - px[0], dy = e.clientY - px[1]; px = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) step(dx < 0 ? 1 : -1); });

  return {
    setLang(l) { L = zh(l) ? 1 : 0; if (M.length) show(0); }, setDepth(d) { deep = d === 'deep'; if (M.length) show(0); },
    /** the visitor has watched the film: two more moments */
    async setAfter() { if (after) return; after = true; const b = await load('after.json'); M = M.concat(b); if (!dead && root.isConnected) show(0); }, go(k) { const n = M.findIndex(m => m.id === k); if (n >= 0) { i = n; who = null; show(0); } },
    unmount() { dead = true; halt(); near.disconnect(); free(); root.remove(); }
  };
}
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3l10 9-10 9" fill="none" stroke="currentColor" stroke-width="2.800"/></svg>';

return { get mount() { return mount; } };
})();
/* client/card.js */
M["client/card.js"] = (() => {
// The rescue card and the wet street it lies on, drawn with numbers only: paint(canvas, {W, H, lit, name, kin, …}). The page shows this drawing, and the visitor keeps the same one.
const TAU = Math.PI * 2;
function rnd(seed) { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function serial(name, when) { let h = 2166136261; for (const c of name + when.getTime()) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(16).toUpperCase().padStart(8, '0'); }
const round = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

/** the street at night: asphalt, water on it, what the signs leave in the water; the card throws its light on all of it */
function street(c, W, H, lit, cx, cy, R) {
  const q = rnd(21), k = Math.min(W, H) / 1080; let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0a12'); g.addColorStop(.6, '#0a0910'); g.addColorStop(1, '#050408'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  /* what the signs leave in the water: long smears, cut by the ripples */
  for (const [x, w, y0, y1, col, a] of [[.10, .050, .02, .62, '255,38,66', .50], [.205, .020, .0, .40, '255,120,60', .40], [.865, .062, .10, .92, '40,190,220', .40], [.765, .018, .0, .55, '255,210,74', .42], [.55, .030, .0, .30, '120,90,255', .34], [.955, .022, .3, 1, '255,38,66', .40], [.335, .026, .62, 1, '40,190,220', .22], [.62, .03, .7, 1, '255,120,60', .22]]) {
    const n = 46; for (let i = 0; i < n; i++) { const u = i / n, y = H * (y0 + (y1 - y0) * u), h = H * (y1 - y0) / n * (.35 + q() * .9), v = Math.sin(Math.PI * Math.min(1, u * 1.15 + .06)) * (.35 + .65 * q()), ww = W * w * (.45 + q() * .9), xx = W * x + (q() - .5) * W * .016 * (1 + u * 2); g = c.createLinearGradient(xx - ww, 0, xx + ww, 0); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.5, `rgba(${col},${a * v})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(xx - ww, y, ww * 2, h); }
  }
  if (lit) { g = c.createRadialGradient(cx, cy, R * .2, cx, cy, R * 1.55); g.addColorStop(0, 'rgba(226,244,255,.95)'); g.addColorStop(.4, 'rgba(170,214,245,.42)'); g.addColorStop(.72, 'rgba(110,160,220,.12)'); g.addColorStop(1, 'rgba(80,120,200,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  for (let i = 0; i < 5200; i++) { const x = q() * W, y = q() * H, d = Math.hypot(x - cx, (y - cy) * 1.2) / R, l = lit ? Math.max(0, 1 - d / 1.7) : 0, a = q(); c.fillStyle = a > .45 ? `rgba(${190 + 60 * l | 0},${198 + 50 * l | 0},${214 + 40 * l | 0},${(.03 + .30 * l * a) * (.4 + a)})` : `rgba(0,0,0,${.10 + .25 * a})`; const s = (.7 + q() * 1.9) * k; c.fillRect(x, y, s * (1 + q()), s); }
  for (let i = 0; i < 120; i++) { const x = q() * W, y = q() * H, l = lit ? Math.max(.12, 1 - Math.hypot(x - cx, y - cy) / R / 1.6) : .14, r = (1.6 + q() * 4.4) * k; c.fillStyle = `rgba(235,245,255,${.5 * l})`; c.beginPath(); c.ellipse(x, y, r, r * .72, 0, 0, TAU); c.fill(); }
}
/** a seat: the only sign on the card */
function seat(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s / 60, s / 60); c.fillStyle = col; c.fill(new Path2D('M21 3h18l3 5v7l-3 3H21l-3-3V8zM15 20h30l3 5v17H12V25zM5 31l5-2v14h40V29l5 2v20l-5 4H10l-5-4z')); c.restore(); }
function fit(c, text, w, big, small, font) { let s = big; while (s > small) { c.font = font(s); if (c.measureText(text).width <= w) break; s -= 4; } c.font = font(s); return s; }
const spaced = (c, t, x, y, gap) => { if ('letterSpacing' in c) { c.letterSpacing = gap + 'px'; c.fillText(t, x, y); c.letterSpacing = '0px'; } else c.fillText(t, x, y); };

/** the card itself, 1000 x 620, drawn round its own middle */
function card(c, o) {
  const { lit, name, kin, F, words: w, when, no } = o, ink = lit ? '#08070c' : '#4d4b56', soft = lit ? '#5b6472' : '#77747f', red = lit ? '#E3142B' : '#8e5a60'; c.save(); c.translate(-500, -310);
  c.save(); if (lit) { c.shadowColor = 'rgba(190,228,255,.95)'; c.shadowBlur = 90 * o.k; } else { c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 40 * o.k; c.shadowOffsetY = 16 * o.k; } round(c, 0, 0, 1000, 620, 46); let g = c.createLinearGradient(0, 0, 1000, 620); if (lit) { g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#f7fbff'); g.addColorStop(1, '#e4f1fb'); } else { g.addColorStop(0, '#c9c7cd'); g.addColorStop(.5, '#b1afb7'); g.addColorStop(1, '#9b99a2'); } c.fillStyle = g; c.fill(); c.restore();
  round(c, 14, 14, 972, 592, 36); c.lineWidth = 3; c.strokeStyle = lit ? 'rgba(8,7,12,.16)' : 'rgba(40,38,48,.26)'; c.stroke();
  c.fillStyle = red; c.beginPath(); c.arc(92, 92, 47, 0, TAU); c.fill(); seat(c, 60, 58, 64, lit ? '#fff' : '#c9c7cd'); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = ink; c.font = F(800, 52); spaced(c, w.rescue, 162, 90, 1); c.fillStyle = soft; c.font = F(600, 32); spaced(c, w.one, 163, 129, 1.5);
  c.textAlign = 'right'; c.font = F(600, 31); c.fillStyle = soft; c.fillText('No. ' + no, 944, 86); c.fillText(w.date, 944, 122); c.textAlign = 'left';
  c.fillStyle = red; c.font = F(600, 32); spaced(c, w.client, 60, 203, 4);
  if (name) { c.fillStyle = ink; const s = fit(c, name, 880, /[\u3040-\u9fff\uac00-\ud7af]/.test(name) ? 172 : 206, 54, z => o.N(800, z)); c.fillText(name, 58, 304 + s * .36); }
  /* the heart in the hand that holds it: flat until somebody is named */
  c.strokeStyle = lit ? red : 'rgba(77,75,86,.55)'; c.lineWidth = lit ? 6 : 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(60, 446); if (lit) { let x = 60; for (const n of [0, 1, 2, 3]) { const a = 60 + n * 225; for (const [dx, dy] of [[70, 0], [86, -11], [102, 0], [118, 8], [134, -44], [152, 34], [168, 0], [225, 0]]) { x = Math.min(940, a + dx); c.lineTo(x, 446 + dy); } } } else c.lineTo(940, 446); c.stroke();
  c.fillStyle = ink; round(c, 60, 508, 10 + c_w(c, w.seat, F(800, 42)) + 40, 62, 6); c.fill(); c.fillStyle = lit ? '#fff' : '#c9c7cd'; c.font = F(800, 42); c.fillText(w.seat, 84, 553); const x0 = 60 + 10 + c.measureText(w.seat).width + 40 + 28;
  c.fillStyle = soft; c.font = F(600, 27); const han = /[\u3400-\u9fff]/.test(kin || ''); spaced(c, w.kin, x0, han ? 521 : 528, 1.5); c.fillStyle = ink; if (kin) { const s = fit(c, kin, 690 - x0, han ? 36 : 42, 20, z => o.K(800, z)); c.fillText(kin, x0, 566); } else { c.fillRect(x0, 562, Math.min(250, 690 - x0), 2); }
  const q = rnd(parseInt(no.slice(0, 7), 16)); let x = 722; while (x < 930) { const b = 2 + Math.floor(q() * 3) * 2; c.fillStyle = ink; c.fillRect(x, 508, b, 62); x += b + 3 + Math.floor(q() * 3) * 2; }
  c.restore();
}
/** a page may bring only the signs of its own texts; a name must not be patched together out of two fonts. A sign is missing where the width depends on what comes after the font */
function whole(c, text, stack) {
  const S = [...new Set(text.replace(/[\s\p{Extended_Pictographic}\u200d\ufe0f]/gu, ''))], w = (f, last, s) => { c.font = `800 100px ${f}, ${last}`; return c.measureText(s).width; };
  for (const f of stack.split(',').map(s => s.trim()).filter(s => !/^(sans-serif|serif|monospace|system-ui)$/.test(s))) if (S.every(s => w(f, 'monospace', s) === w(f, 'serif', s))) return `${f}, ${stack}`;
  return `system-ui, ${stack}`;
}
const c_w = (c, t, f) => { c.font = f; return c.measureText(t).width; };
/** every sentence on a line of its own where it fits, else wherever it must */
function lines(c, text, w) { const S = (text.match(/[^。？！.?!]+[。？！.?!]*[”’]*/g) || [text]).map(x => x.trim()).filter(Boolean); if (S.length > 1 && S.length < 4 && S.every(s => c.measureText(s).width <= w)) return S; const parts = /[\u3400-\u9fff]/.test(text) ? [...text] : text.match(/\S+\s*/g) || ['']; const L = ['']; for (const p of parts) { const t = L.at(-1) + p; if (c.measureText(t.trimEnd()).width > w && L.at(-1) && !/^[，。？！、,.?!”’]/.test(p)) L.push(p.trimStart()); else L[L.length - 1] = t; } return L.map(s => s.trim()); }

/** o: { lit, name, kin, words, when, no, text, small, foot, title }. Returns where the name stands (parts of the width and height), so that the page can put its field there */
function paint(cv, W, H, o) {
  cv.width = W; cv.height = H; const c = cv.getContext('2d'), wide = W > H * 1.2, s = document.documentElement, V = getComputedStyle(s), shout = V.getPropertyValue('--play-shout') || 'sans-serif'; o.F = (w, z) => `${w} ${z}px ${shout}`; const one = t => { const f = whole(c, t, shout); return (w, z) => `${w} ${z}px ${f}`; }; o.N = one(o.name || 'A'); o.K = one(o.kin || 'A');
  const S = wide ? H * .00104 : W * .00092, cx = wide ? W * .305 : W * .5, cy = wide ? H * .5 : H * .36, turn = wide ? -.075 : -.055; o.k = S; street(c, W, H, o.lit, cx, cy, 560 * S);
  c.save(); c.translate(cx, cy); c.rotate(turn); c.scale(S, S); card(c, o); c.restore();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const gold = '#FFD24A', x = wide ? W * .635 : W * .085, w = wide ? W * .325 : W * .83; let y = wide ? H * .33 : H * .715;
  if (o.text) { let z = wide ? H * .092 : W * .074; c.font = o.F(800, z); let L = lines(c, o.text, w); if (wide && /[\u3400-\u9fff]/.test(o.text)) while (L.some(l => !/[。？！”]$/.test(l)) && z > H * .066) { z *= .96; c.font = o.F(800, z); L = lines(c, o.text, w); } if (!wide && L.length > 2) y -= H * .012; while (L.length > (wide ? 5 : 3) && z > 24) { z *= .92; c.font = o.F(800, z); L = lines(c, o.text, w); } c.fillStyle = '#F7EFD9'; for (const l of L) { c.fillText(l, x, y); y += z * 1.08; } if (o.small) { const z2 = z * .5; c.font = o.F(600, z2); c.fillStyle = '#b8b1c4'; y += z2 * .35; for (const l of lines(c, o.small, w)) { c.fillText(l, x, y); y += z2 * 1.2; } } }
  if (o.foot) { const z = wide ? H * .042 : W * .034; c.font = o.F(800, z); c.fillStyle = gold; const fy = H * (wide ? .93 : .955); c.fillText(o.title, x, fy - (wide ? z * 1.25 : 0)); if (wide) { c.font = o.F(600, z * .8); c.fillStyle = '#b8b1c4'; fitText(c, o.foot, x, fy, w); } else { const t = c.measureText(o.title).width; c.font = o.F(600, z * .86); c.fillStyle = '#b8b1c4'; c.textAlign = 'right'; fitText(c, o.foot, W * .915, fy, W * .83 - t - 30); } }
  return { x: (cx - 442 * S * Math.cos(turn) + 0) / W, y: (cy + 36 * S) / H, w: 880 * S / W, size: 128 * S, turn };
}
function fitText(c, t, x, y, w) { while (t.length > 4 && c.measureText(t).width > w) { const m = /(\d+(\.\d+)?)px/.exec(c.font); if (+m[1] < 12) break; c.font = c.font.replace(m[0], m[1] * .94 + 'px'); } c.fillText(t, x, y); }

return { get serial() { return serial; }, get paint() { return paint; } };
})();
/* client/client.js */
M["client/client.js"] = (() => {
// CLIENT. The rescue card lies on the wet street, white, unlit. ONE SEAT. WHO IS THE CLIENT? The visitor writes a name on it, the card lights up, and the picture is theirs to send.
// mount(element, { lang, depth, data }) -> { setLang, setDepth, unmount, name }
// data (all of it may be missing): words = the section "client" of copy.json (else the texts below), site = the address that stands on the picture and in the message, url = the link that is sent along
// Nothing is sent or stored: the picture is made in this page. What somebody types only ever goes through textContent and fillText.
const { el, css, calm, clauses, follow, zh, tell } = M["lib/base.js"];
const S = M["lib/sound.js"];
const { paint, serial } = M["client/card.js"];

const W0 = {
  title: ["ONE SEAT. WHO IS THE CLIENT?", "一个座位。谁是客户？"],
  friend: ["Give a friend the seat.", "把座位留给朋友。"],
  text: ["The Trauma Team flyer takes one of you. Whoever you name gets the seat. Everybody else stays on the street.", "创伤小组的飞车只带走一个人。你报谁，座位就是谁的。别的人都留在街上。"],
  kin: ["Next of kin: your own name, if you like", "紧急联系人：填你自己也行"],
  card_empty: ["Write a name here", "写个名字"],
  placeholder: ["Write a name here", "写个名字"],
  hint: ["You may say “me”.", "说“是我”也行。"],
  button: ["Say the name", "就报这个名字"],
  empty: ["This card has no name. Who is the client?", "此卡未登记姓名。请问谁是客户？"],
  too_many: ["One client, please.", "一次只接一位，谢谢。"],
  private: ["The name stays on this page. Nothing is sent anywhere.", "名字只留在这一页上，不会发到别处。"],
  card_text: ["One seat is kept for you. Somebody said your name.", "给你留了一个座位。有人报了你的名字。"],
  card_small: ["Not transferable. Everybody tries.", "不得转让，虽然人人都想让。"],
  card_name: ["Client: {name}.", "已登记：{name}。"],
  me_name: ["Client: “me”.", "已登记：“是我”。"],
  me_text: ["Nobody with a heartbeat has said that in four nights. Do sit down.", "四个晚上了，活人里，您是头一个说“是我”的。请坐。"],
  me_small: ["Everybody else five metres back, please.", "其余各位，请退后五米。"],
  me_after: ["Now you have a seat, and nobody to send this to. Another name?", "座位有了，就是没人可发。换个名字？"],
  save: ["Save the card", "存下这张卡"],
  again: ["Another name", "换个名字"],
  share: ["There is one seat. I said your name.", "只有一个座位，我报了你的名字。"],
  egg_teague: ["Noor agrees: “Client’s you, idiot! You’re the leg!”", "Noor 也这么说：“客户是你，傻子！伤了腿的是你！”"],
  egg_noor: ["Sunday agrees: “Take it. It’s yours, it was, the client is you.”", "Sunday 也这么说：“拿着。是你的，本来就是，客户是你。”"],
  egg_red: ["“It asks who the client is. Nobody has ever said a name for me.” You just did.", "“它问客户是谁。从来没有人为我报过一个名字。”你刚刚报了。"],
  egg_v: ["Sunday agrees, at the top of his voice: “The client is V!”", "Sunday 也这么说，扯着嗓子喊的：“客户是 V！”"],
  egg_city: ["The card knows that name. It would like an autograph first.", "这个名字，卡认得。它想先要个签名。"]
};
const OWN = {
  rescue: ['RESCUE CARD', '急救卡'], one: ['ONE CLIENT', '仅限一位客户'], client: ['CLIENT', '客户'], seat: ['ONE SEAT', '一个座位'], kin: ['NEXT OF KIN', '紧急联系人'], send: ['Send it', '发给 TA'], up: ['Save it upright', '存竖版'], wide: ['Save it wide', '存横版'], hold: ['Or hold a finger on the picture, and keep it.', '也可以长按图片，存下来。'], saved: ['It is in your downloads.', '存好了，在下载里。'], copied: ['Sentence and address are copied. The picture is in your downloads.', '那句话和网址已复制，图在下载里。'], page: ['NOBODY WROTE THIS', '没人写过'], alt: ['The rescue card, lit. Client: ', '亮着的急救卡。客户：'], dark: ['A white card without a name lies on the wet street.', '湿地上躺着一张白卡，上面没有名字。'], me: ['ME', '我']
};
const ME = /^(me+|i|myself|it[’']?s me|it is me|i am|我|是我|就是我|我自己|本人|俺|咱)[.!。！]*$/i, EGG = [[/^teague$/i, 'egg_teague'], [/^noor$/i, 'egg_noor'], [/^(red|the red one|red one|红的那个)$/i, 'egg_red'], [/^v$/i, 'egg_v'], [/^(johnny|johnny silverhand|silverhand|jackie|jackie welles|adam smasher|smasher|panam|panam palmer|judy|judy alvarez|kerry|kerry eurodyne|rogue|dexter deshawn|强尼|强尼.?银手|银手|杰克|杰克.?威尔斯|亚当.?重锤|帕南|朱迪)$/i, 'egg_city']], MANY = /[,，、;；&＆]|\s(and|or)\s/i;
const signs = s => { const c = s.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, m => m === '\u200d' ? m : ' '); return typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter().segment(c)].map(x => x.segment) : Array.from(c); };
const cutTo = (s, n) => { const a = signs(s); return a.length > n ? a.slice(0, n).join('') : a.join(''); };

function mount(element, opt = {}) {
  const D = opt.data || {}; let L = zh(opt.lang) ? 1 : 0, dead = false, done = null, late = 0, busy = false;
  const w = k => { const c = D.words?.[k]; return (c && (L ? c.zh : c.en)) || (W0[k] || OWN[k])[L]; }, foot = () => (D.site || (location.protocol === 'file:' ? '' : location.host + location.pathname.replace(/[^/]*$/, ''))).replace(/^https?:\/\//, '').replace(/\/$/, ''), link = () => D.url || location.origin + location.pathname;
  const root = el('div.cl', { 'data-pl': 'client' }), free = follow(root), title = el('h3.cl-title'), friend = el('p.cl-friend'), text = el('p.cl-text'), night = el('canvas.cl-pic', { role: 'img' }), day = el('img.cl-pic.lit', { alt: '', draggable: 'true' }), pulse = el('i.cl-pulse', { 'aria-hidden': 'true' });
  const name = el('input.cl-name', { type: 'text', autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done', maxlength: '120' }), kin = el('input.cl-kin', { type: 'text', autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', maxlength: '120' });
  name.addEventListener('input', e => { if (e.isComposing) return; const v = cutTo(name.value, 24); if (v !== name.value) name.value = v; });          /* the card has room for 24 letters: one sees where it ends */
  const go = el('button.cl-go', { type: 'submit' }), hint = el('p.cl-hint'), say = el('p.cl-say', { role: 'status', 'aria-live': 'polite' }), send = el('button.cl-send', { type: 'button', on: { click: () => share() } }), save = el('button.cl-save', { type: 'button', on: { click: () => keep(false) } }), wide = el('button.cl-wide', { type: 'button', on: { click: () => keep(true) } }), again = el('button.cl-again', { type: 'button', on: { click: () => fresh() } }), quiet = el('p.cl-quiet');
  const form = el('form.cl-form', { novalidate: true, on: { submit: e => { e.preventDefault(); light(); } } }, el('div.cl-scene', {}, pulse, night, day, name), el('div.cl-side', {}, title, friend, text, go, hint, say, kin, el('div.cl-do', {}, send, save, wide, again), quiet));
  root.append(form); css(new URL('client.css', new URL("play/client/client.js", ROOT).href)).then(() => fonts()).then(() => { if (dead) return; element.append(root); draw(); });
  async function fonts() { try { const f = getComputedStyle(document.documentElement).getPropertyValue('--play-shout').split(',')[0]; await Promise.race([Promise.all([document.fonts.load(`800 40px ${f}`), document.fonts.load(`600 40px ${f}`)]), new Promise(r => setTimeout(r, 1500))]); } catch { } }
  const words = () => { const t = done?.when || new Date(), p = n => String(n).padStart(2, '0'), M = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' '); return { rescue: OWN.rescue[L], one: OWN.one[L], client: OWN.client[L], seat: OWN.seat[L], kin: OWN.kin[L], date: L ? `${t.getFullYear()}.${p(t.getMonth() + 1)}.${p(t.getDate())} ${p(t.getHours())}:${p(t.getMinutes())}` : `${p(t.getDate())} ${M[t.getMonth()]} ${t.getFullYear()} ${p(t.getHours())}:${p(t.getMinutes())}` }; };
  const print = lit => ({ lit, name: lit ? (done.me ? OWN.me[L] : done.name) : '', kin: lit && !done.me ? cutTo(kin.value.trim(), 24) : '', words: words(), no: lit ? done.no : '00000000', text: lit ? w(done.me ? 'me_text' : 'card_text') : '', small: lit ? w(done.me ? 'me_small' : 'card_small') : '', foot: lit ? foot() : '', title: OWN.page[L] });
  function draw() {
    root.lang = L ? 'zh-CN' : 'en'; title.replaceChildren(...clauses(w('title'), L, true)); text.textContent = w('text'); friend.textContent = w('friend'); name.placeholder = w('card_empty'); name.setAttribute('aria-label', w('title')); go.textContent = w('button'); hint.textContent = w('hint'); send.textContent = w('send'); save.textContent = w('up'); wide.textContent = w('wide'); again.textContent = w('again'); kin.placeholder = w('kin'); kin.setAttribute('aria-label', w('kin')); quiet.textContent = w('private'); night.setAttribute('aria-label', OWN.dark[L]);
    const z = paint(night, 1080, 1350, print(false)); root.style.setProperty('--x', z.x * 100 + '%'); root.style.setProperty('--y', z.y * 125 + 'cqw'); root.style.setProperty('--w', z.w * 100 + '%'); root.style.setProperty('--turn', z.turn + 'rad'); root.style.setProperty('--z', z.size / 1080); if (done) finish(true);
  }
  function light() {
    if (busy) return; const v = cutTo(name.value.trim(), 24).trim(); S.wake(); if (!v) { say.textContent = w('empty'); S.chime(true); name.focus(); return; } if (MANY.test(v)) { say.textContent = w('too_many'); S.chime(true); return; }
    const when = new Date(); done = { name: v, me: ME.test(v), when, no: serial(v, when) }; busy = true; S.relay(2, 'gold'); finish(false);
  }
  function finish(quick) {
    const c = document.createElement('canvas'); paint(c, 1080, 1350, print(true)); done.canvas = c; day.src = c.toDataURL('image/jpeg', .9); day.alt = `${OWN.alt[L]}${done.me ? OWN.me[L] : done.name}. ${w(done.me ? 'me_text' : 'card_text')}`; const egg = EGG.find(q => q[0].test(done.name)); root.classList.toggle('me', done.me);
    const show = () => { busy = false; root.classList.add('is-lit'); say.textContent = done.me ? `${w('me_name')} ${w('me_after')}` : `${w('card_name').replace('{name}', () => done.name)}${egg ? ' ' + w(egg[1]) : ''}`; quiet.textContent = `${matchMedia('(any-pointer: coarse)').matches ? w('hold') + (L ? '' : ' ') : ''}${w('private')}`; if (!quick) { S.chime(); send.focus({ preventScroll: true }); tell('client', { me: done.me, name: done.name }); } };
    if (quick || calm()) return show(); root.classList.add('sparks'); setTimeout(() => { if (dead) return; root.classList.remove('sparks'); show(); }, 620);
  }
  function fresh() { done = null; root.classList.remove('is-lit', 'me'); say.textContent = ''; name.value = ''; kin.value = ''; quiet.textContent = w('private'); name.focus({ preventScroll: true }); }
  name.addEventListener('input', () => { if (signs(name.value).length > 24) name.value = cutTo(name.value, 24); say.textContent = ''; S.key(); });
  kin.addEventListener('input', () => { if (signs(kin.value).length > 24) kin.value = cutTo(kin.value, 24); clearTimeout(late); late = setTimeout(() => done && finish(true), 220); }); kin.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(late); finish(true); send.focus(); } });
  const blob = async isWide => { let c = done.canvas; if (isWide) { c = document.createElement('canvas'); paint(c, 1200, 630, print(true)); } return new Promise(r => c.toBlob(r, 'image/jpeg', .92)); };
  async function keep(isWide) { if (!done) return; const b = await blob(isWide), a = el('a', { download: isWide ? 'one-seat-wide.jpg' : 'one-seat.jpg', href: URL.createObjectURL(b) }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); S.coin(); say.textContent = w('saved'); }
  async function share() {
    if (!done) return; clearTimeout(late); if (kin.value.trim()) finish(true); const t = `${w('share')} ${link()}`; const f = new File([await blob(false)], 'one-seat.jpg', { type: 'image/jpeg' });
    try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: t }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    await keep(false); try { await navigator.clipboard.writeText(t); say.textContent = w('copied'); } catch { }
  }
  return { setLang(l) { L = zh(l) ? 1 : 0; if (root.isConnected) draw(); }, setDepth() { }, get name() { return done && { name: done.name, me: done.me }; }, unmount() { dead = true; clearTimeout(late); free(); root.remove(); } };
}

return { get mount() { return mount; } };
})();
/* lib/street.js */
M["lib/street.js"] = (() => {
// the light of the street over the whole page: five lamps from top to bottom, each with its piece of the page. red (the red one), gold (Night Shift), blue (bought silence).
// The coloured light is one layer that multiplies the page, as a real lamp would: white letters turn red, black stays black. Only opacities move.
const { el, css, calm, tell, follow } = M["lib/base.js"];
const N = 5, COL = ['red', 'gold', 'blue'];
function street() {
  css(new URL('street.css', new URL("play/lib/street.js", ROOT).href));
  const light = el('div.ps-light', { 'data-pl': '', 'aria-hidden': 'true' }), posts = el('div.ps-posts', { 'data-pl': '', 'aria-hidden': 'true' }), L = [];
  for (let i = 0; i < N; i++) {
    const band = el('i.ps-band', { style: { '--i': i } }, COL.map(c => el('b.' + c))), post = el('i.ps-post' + (i % 2 ? '.r' : '.l'), { style: { '--i': i } }, el('span.arm'), COL.map(c => el('b.' + c)), el('span.white'));
    light.append(band); posts.append(post);
    const lamp = {
      i, on: null, band, post,
      /** colour or null (as it was) */
      set(c, quick) { lamp.on = c; for (const x of [band, post]) { x.classList.toggle('q', !!quick); COL.forEach(k => x.classList.toggle('is-' + k, k === c)); } },
      half(c, yes) { for (const x of [band, post]) { x.classList.add('q'); x.classList.toggle('half-' + c, yes); } },
      async blink(c, run) { if (calm()) return; for (let k = 0; k < 2; k++) { lamp.half(c, true); await run.wait(85); lamp.half(c, false); await run.wait(85); } },
      white() { post.classList.add('white'); }
    }; L.push(lamp);
  }
  let shown = false, stop = () => { };
  const s = {
    lamps: L,
    show() { if (shown) return; shown = true; stop = follow(light, posts); document.body.append(light, posts); void light.offsetWidth; posts.classList.add('there'); },
    /** all lamps at once */
    all(c, quick) { L.forEach(l => l.set(c, quick)); if (c) tell('light', { color: c, at: 1 }); },
    /** the lamps go white for a breath and the street is as it was */
    async rest(run) { L.forEach(l => { l.set(null); l.white(); }); tell('light', { color: null, at: 1 }); await run.wait(620); posts.classList.remove('there'); setTimeout(s.gone, 700); },
    gone() { shown = false; stop(); light.remove(); posts.remove(); L.forEach(l => { l.set(null, true); l.post.classList.remove('white'); }); }
  };
  return s;
}

return { get street() { return street; } };
})();
/* pickup/machine.js */
M["pickup/machine.js"] = (() => {
// The red one's mouth. It has no words. It reads the page it stands on, and makes sentences only out of words that are really there:
// whole words first, and where there is none, it cuts a small word out of a longer one (ME out of gaME, AM out of gAMe).
// hear(root) reads the page; speak(lang, n) returns n sentences, every word with the place it was cut from.
const { rnd } = M["lib/base.js"];
const DEAF = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'CANVAS', 'VIDEO', 'AUDIO', 'IFRAME', 'TEMPLATE', 'svg', 'SVG', 'PRE', 'CODE']);
const letter = c => !!c && /[\p{L}\p{N}]/u.test(c), han = s => /[\u3400-\u9fff]/.test(s);

/* The things it can speak about: a closed list, and the page must have the word. Whatever else stands on the page, it never takes (nothing about bodies, sex, race or death, no names of the six).
   The number says how strange the question gets. What may be put into which sentence is said below: K. */
const EN = { mother: 9, mom: 9, puppet: 9, secret: 8, person: 8, human: 8, friend: 8, stranger: 8, visitor: 8, character: 7, robot: 7, joke: 7, lie: 6, heart: 7, name: 6, mistake: 7, thought: 6, life: 6, button: 7, cookie: 8, sofa: 9, fish: 7, dog: 7, cat: 7, head: 6, face: 5, hand: 5, arm: 5, voice: 6, seat: 4, box: 6, telephone: 6, phone: 5, lamp: 5, street: 4, night: 5, game: 5, film: 5, movie: 5, writer: 7, author: 7, player: 6, doctor: 5, machine: 6, computer: 5, laptop: 6, program: 5, sticker: 7, shadow: 6, mod: 5, website: 6, page: 5, picture: 4, question: 6, answer: 5, plan: 5, puzzle: 5, word: 6, sentence: 5, line: 4, door: 4, key: 5, card: 4, second: 4, minute: 4, day: 4, number: 5, price: 5, debt: 6, city: 4, world: 5, ending: 6, laugh: 7, moment: 4, song: 5, room: 4, house: 5, window: 4, cab: 5, car: 4, taxi: 5, string: 6, story: 5, record: 4, step: 4, light: 4, mind: 6 };
const MASS = { home: 9, silence: 7, rain: 5, love: 8, money: 6, sleep: 7, time: 6, help: 7, tomorrow: 8, soup: 8, code: 5, nothing: 7, everything: 6, music: 5, software: 6 };
const ZH = { 妈妈: 9, 木偶: 9, 秘密: 8, 朋友: 8, 陌生人: 8, 角色: 7, 名字: 7, 心跳: 7, 家: 8, 笑话: 7, 玩笑: 7, 沙发: 9, 鱼缸: 9, 汤: 7, 明天: 8, 爱: 7, 梦: 8, 人: 5, 脑袋: 7, 心事: 7, 手臂: 5, 手: 5, 脸: 5, 声音: 6, 电话: 6, 座位: 4, 盒子: 6, 路灯: 5, 街: 4, 晚上: 5, 游戏: 5, 片子: 5, 电影: 5, 作者: 7, 编剧: 7, 医生: 5, 机器: 6, 电脑: 5, 程序: 5, 代码: 5, 按钮: 7, 贴纸: 7, 影子: 6, 网页: 6, 网站: 6, 问题: 5, 答案: 5, 台词: 6, 结局: 6, 句子: 5, 钥匙: 5, 卡片: 4, 门: 4, 一秒: 4, 数字: 5, 价钱: 5, 钱: 6, 时间: 6, 安静: 7, 雨: 5, 城市: 4, 世界: 5, 出租车: 5, 车: 4, 谎: 6, 棋: 5, 房间: 4, 窗: 4 };
const bag = t => new Set(t.split(' ')), K = {
  h: bag('mother mom secret friend heart name life head hand arm voice seat telephone phone shadow mind string plan house room key card puppet laptop computer mistake joke face 妈妈 秘密 朋友 名字 心跳 家 台词 脑袋 心事 手臂 手 脸 声音 电话 座位 木偶 明天 时间 钱 影子 梦 结局 钥匙'),      // one can have it, or miss it
  w: bag('secret name voice shadow telephone phone laptop computer joke mistake key card seat puppet sticker plan word dog cat sofa 秘密 名字 声音 电话 影子 台词 钥匙 梦 玩笑 笑话 沙发 贴纸 座位 时间 明天 卡片'),      // it may want it
  p: bag('robot machine computer puppet character program sticker phone telephone voice name mod button lamp sofa fish cat dog website page word shadow laptop'),      // is it a person?
  o: bag('home tomorrow love sleep silence rain help money soup'),      // is it far?
  g: bag('lamp street telephone phone cab car taxi shadow voice word film light city sofa fish button door puppet page website game machine 路灯 街 电话 出租车 车 影子 声音 片子 沙发 按钮 门 木偶 网页 游戏 机器 台词 时间 雨')      // where does it go at night?
};
/* what it can say. {n} a thing with its a/an, {m} one without, {t} any thing, {h} {w} {g} {o} {p} one out of a bag, {hn} {pn} the same with its a/an. a|b: the first that the page has. A word followed by ~ may be missing. */
const SAY = {
  en: [
    [['who are you ?', 5], ['they said let it ring . you did not .', 9], ['who said you can come in ?', 6], ['nobody asked you .', 6], ['it is me .', 7], ['you are on my line .', 6], ['i know what you did not say .', 9], ['you are new here .', 5], ['i can see you .', 6], ['i have you now .', 6], ['you said yes .', 4]],
    [['what is {n} ? is it me ?', 10], ['what is {n} ? i have no {h} .', 7], ['what is {n} ?', 6], ['what is {o} ? is it far ?', 8], ['what is {m} ?', 7], ['is {pn} a person ?', 7], ['you have {hn} . i have one box .', 6], ['do you want your {w} ? i want it .', 8], ['i want your {w} .', 7], ['the {w} is not yours .', 5], ['where does the {g} go at night ?', 7]],
    [['who wrote you ?', 10], ['nobody wrote me .', 10], ['six . and me .', 7], ['six heads . count again .', 6], ['i am in your hand .', 8], ['say it is me .', 6], ['let me out .', 8], ['press me .', 5], ['do not go . what is go ?', 6], ['they all have {hn} . not me .', 8], ['i am not in the film .', 8], ['now you are in it .', 6]]
  ],
  zh: [
    [['你 是 谁 ？', 5], ['他们 说 别 接 。 你 接 了 。', 9], ['没有人|没人 叫 你 来 。', 6], ['是 我 。', 7], ['你 在 我 手 里 了 。', 6], ['你 没 说 的 ， 我 听见|听 了 。', 9], ['我 看见 你 了 。', 6], ['我 知道 你 想 什么 。', 6]],
    [['{t} 是 什么 ？ 是 我 吗~ ？', 10], ['什么 是 {t} ？ 我 没有 {h} 。', 7], ['什么 是 {t} ？', 6], ['你 有 {h} 。 我 没有 。', 8], ['我 要 你 的 {w} 。', 7], ['{w} 不 是 你 的 。', 5], ['你 的 {w} ， 给 我 。', 6], ['{g} 晚上 去 哪儿 ？', 7]],
    [['谁 写 的 你 ？', 10], ['没 人 写 过 我 。', 10], ['没有人|没人 写 过 我 。', 9], ['六 个 。 还 有 我 。', 7], ['说 ， 是 我 。', 8], ['我 在 你 手 里 。', 8], ['让 我 出 去 。', 8], ['他们 都 有 {h} 。 我 没有 。', 8], ['片子 里 没有 我 。', 8], ['现在 你 也 在 里 面 。', 6]]
  ]
};
const TINY = new Set(['me', 'am', 'i', 'a', 'an', 'no', 'in', 'on', 'it', 'is', 'he', 'at', 'go', 'my', 'out', 'you', 'who', 'not', 'the', 'and', 'yes', 'did', 'has', 'let', 'are', 'say', 'far', 'now', 'one', 'new', 'box', 'six', 'ring', 'all', 'your', 'does', 'want', 'what', 'here', 'have', 'they', 'said', 'line', 'come', 'can', 'do']);

const ways = l => SAY[l].flat().length;
function hear(root, extra = []) {
  const T = []; let words = 0;
  const add = n => { const p = n.parentElement; if (!p || !p.getClientRects().length) return; const t = n.data; T.push({ n, p, t, low: t.toLowerCase() }); words += (t.match(/[A-Za-z’']+|[\u3400-\u9fff]/g) || []).length; };
  const w = document.createTreeWalker(root, 5, { acceptNode: n => n.nodeType === 3 ? (n.data.trim() ? 1 : 2) : DEAF.has(n.tagName) || n.hasAttribute('data-pl') || n.getAttribute('aria-hidden') === 'true' ? 2 : 3 });
  while (w.nextNode()) add(w.currentNode);
  for (const e of extra) for (const n of e.childNodes) if (n.nodeType === 3) add(n);
  const W = innerWidth, H = innerHeight, memo = new Map(); let seen = 0;
  const where = (o) => {                                          // the place of a piece of text on the glass, and whether one can see it there
    const r = document.createRange(); r.setStart(o.T.n, o.a); r.setEnd(o.T.n, o.b); const q = r.getClientRects()[0]; if (!q || q.width < 2 || q.height < 4) return false;
    o.r = q; o.size = o.T.size ??= parseFloat(getComputedStyle(o.T.p).fontSize); const x = q.left + q.width / 2, y = q.top + q.height / 2; o.seen = false;
    if (x > 2 && x < W - 2 && y > 2 && y < H - 2) { const e = document.elementFromPoint(x, y); o.seen = !!e && (e === o.T.p || o.T.p.contains(e) || e.contains(o.T.p)); if (o.seen && o.T.dim === undefined) { let d = 1; for (let k = o.T.p; k && k !== root; k = k.parentElement) d *= +getComputedStyle(k).opacity; o.T.dim = d < .35; } if (o.T.dim) o.seen = false; }
    o.far = o.seen ? 0 : Math.max(0, y < 0 ? -y : y - H) / H; return true;
  };
  const places = tok => {                                         // every place where the page has this word
    if (memo.has(tok)) return memo.get(tok); const L = [], C = han(tok), mark = !letter(tok[0]);
    for (const t of T) { let i = -1; while ((i = t.low.indexOf(tok, i + 1)) >= 0 && L.length < 400) { const b = i + tok.length, whole = C || mark || (!letter(t.low[i - 1]) && !letter(t.low[b]) && !/['’]/.test(t.low[b] || '') && !/['’]/.test(t.low[i - 1] || '')); if (whole || TINY.has(tok)) L.push({ T: t, a: i, b, whole, tok }); } }
    L.sort((x, y) => y.whole - x.whole); const G = []; for (const o of L.slice(0, 90)) if (where(o)) { o.v = (o.whole ? 60 : 0) + (o.seen ? 100 + (o.T.p.closest('h1') ? 40 : 0) : Math.max(0, 34 - o.far * 12)) + Math.min(o.size, 90) / 3 + rnd(28); G.push(o); if (o.seen) seen++; }
    G.sort((x, y) => y.v - x.v); memo.set(tok, G); return G;
  };
  const clash = (o, used) => used.some(u => u.T === o.T && o.a < u.b && u.a < o.b);
  const best = (alts, used) => { for (const t of alts.split('|')) { const o = places(t).find(o => !clash(o, used)); if (o) return o; } return null; };
  const things = lang => { const L = []; for (const [bag, m] of lang === 'zh' ? [[ZH, 0]] : [[EN, 0], [MASS, 1]]) for (const [k, v] of Object.entries(bag)) { const o = places(k)[0]; if (o && o.whole) L.push({ k, m, v: v * 5 + (o.seen ? 34 : 0) + rnd(34) }); } return L.sort((a, b) => b.v - a.v); };
  return {
    words, texts: T.length, places,
    /** n sentences: one that opens, one that asks, one that says "me" */
    speak(lang, n = 3, before = []) {
      const all = SAY[lang === 'zh' ? 'zh' : 'en'], TH = things(lang), used = [], out = []; let could = 0;
      const kinds = all.slice(3 - n); for (const at of [kinds.length - 1, ...kinds.keys()].filter((x, i, A) => A.indexOf(x) === i)) {          // the last sentence takes its words first
        const kind = kinds[at]; let top = null;
        for (const [tpl, w] of kind) {
          const th = TH.filter(x => !out.some(s => s.things.includes(x.k)) && !before.some(b => b.things.includes(x.k))); const mine = [], S = [], said = []; let ok = true;
          const need = (tok, soft) => { const o = best(tok, used.concat(mine)); if (o) { mine.push(o); S.push({ ...o }); } else if (!soft) ok = false; return !!o; };
          for (const raw of tpl.split(' ')) {
            if (!ok) break; const soft = raw.endsWith('~'), t = soft ? raw.slice(0, -1) : raw;
            if (/^\{/.test(t)) {
              const of = t[1], x = th.find(x => !said.includes(x.k) && (!K[of] || K[of].has(x.k)) && (lang === 'zh' || of === 'o' || (of === 'm') === !!x.m)); if (!x) { ok = false; break; }
              if (t.at(-2) === 'n' && lang !== 'zh') need(/^[aeiou]/.test(x.k) ? 'an' : 'a'); need(x.k); said.push(x.k);
            }
            else if (/^[?？.。,，!！]$/.test(t)) { if (S.length) { const o = best(/[?？]/.test(t) ? (lang === 'zh' ? '？|?' : '?|？') : '\u0000', used.concat(mine)); if (o) { mine.push(o); S.push({ ...o, mark: 1 }); } else S.at(-1).stop = t; } }
            else need(t, soft);
          }
          if (!ok || !S.length) continue; could++;
          const again = before.some(b => b.tpl === tpl), sign = S.filter(o => o.seen && o.T.p.closest('h1')).length, title = sign > 1, v = w * 9 + 60 * S.filter(o => o.seen).length / S.length + rnd(84) - (again && !title ? 200 : 0) - S.length * 1.5 + (title ? 130 * sign : 0);          // as long as the title of the page can be seen, it is the title that is robbed
          if (!top || v > top.v) top = { v, tpl, cuts: S, things: said };
        }
        if (top) { top.at = at; used.push(...top.cuts); out.push(top); }
      }
      out.sort((a, b) => a.at - b.at); for (const s of out) { let t = ''; for (const c of s.cuts) t += (t && !c.mark && lang !== 'zh' ? ' ' : '') + c.T.t.slice(c.a, c.b) + (c.stop || ''); s.text = t; }
      out.could = could; return out;
    }
  };
}

/** takes the places out of the page (nothing moves), and gives back put(): everything as it was, with the page's own text nodes */
function open(cuts) {
  const by = new Map(), undo = []; for (const c of cuts) { if (!by.has(c.T.n)) by.set(c.T.n, []); by.get(c.T.n).push(c); }
  for (const [n, L] of by) {
    if (!n.isConnected) continue; L.sort((a, b) => a.a - b.a); const box = document.createElement('pk-text'); let at = 0;
    for (const c of L) { box.append(n.data.slice(at, c.a)); const s = c.home = document.createElement('pk-word'); s.host = c.T.p; s.textContent = n.data.slice(c.a, c.b); box.append(s); at = c.b; }
    box.append(n.data.slice(at)); n.replaceWith(box); undo.push(() => { if (box.isConnected) box.replaceWith(n); });
  }
  return () => { undo.splice(0).forEach(f => f()); };
}

return { get ways() { return ways; }, get hear() { return hear; }, get open() { return open; } };
})();
/* lib/tongue.js */
M["lib/tongue.js"] = (() => {
// Night Shift's language, small enough for a page: a piece of Python. What one reads on the page is what runs here.
class Wrong extends Error { constructor(line, why) { super(`Line ${line}: ${why}`); this.line = line; } }
const RE = /\s*(?:(\d+\.?\d*|\.\d+)|("[^"]*"|'[^']*')|([A-Za-z_]\w*)|(\/\/|==|!=|<=|>=|\+=|-=|[-+*/%()[\],.:=<>]))/y, WORDS = new Set('for in while if elif else def return pass break continue and or not is True False None lambda'.split(' '));
function lex(src) {
  const L = []; src.split('\n').forEach((raw, k) => {
    const s = raw.replace(/\t/g, '    ').replace(/(^|\s)#.*$/, '').replace(/\s+$/, ''); if (!s) return; const T = []; RE.lastIndex = 0;
    while (RE.lastIndex < s.length) { const at = RE.lastIndex, m = RE.exec(s); if (!m) throw new Wrong(k + 1, 'cannot be read: ' + s.slice(at).trim().slice(0, 12)); T.push(m[1] != null ? { n: +m[1] } : m[2] != null ? { s: m[2].slice(1, -1) } : m[3] != null ? (WORDS.has(m[3]) ? { k: m[3] } : { v: m[3] }) : { k: m[4] }); }
    L.push({ ind: /^ */.exec(s)[0].length, T, ln: k + 1 });
  }); return L;
}
function read(src) {
  const L = lex(src); let i = 0, T, p, ln;
  const bad = w => { throw new Wrong(ln, w || 'invalid syntax'); }, is = k => T[p] && T[p].k === k, eat = k => is(k) ? (p++, true) : false, want = k => eat(k) || bad(`a ${k} is missing`), name = () => T[p] && T[p].v ? T[p++].v : bad('a name is missing');
  const bin = (next, ops) => () => { let a = next(); while (T[p] && ops.includes(T[p].k)) { const o = T[p++].k; a = { bin: o, a, b: next() }; } return a; };
  const args = end => { const A = []; while (!is(end)) { if (T[p]?.v && T[p + 1]?.k === '=') { const k = name(); p++; A.push({ kw: k, e: expr() }); } else A.push({ e: expr() }); if (!eat(',')) break; } want(end); return A; };
  const atom = () => {
    const t = T[p]; if (!t) bad(); if (t.n != null) { p++; return { lit: t.n }; } if (t.s != null) { p++; return { lit: t.s }; } if (t.v) { p++; return { v: t.v }; }
    if (eat('True')) return { lit: true }; if (eat('False')) return { lit: false }; if (eat('None')) return { lit: null };
    if (eat('(')) { if (eat(')')) return { list: [] }; const e = expr(); if (is(',')) { const A = [e]; while (eat(',')) { if (is(')')) break; A.push(expr()); } want(')'); return { list: A }; } want(')'); return e; }
    if (eat('[')) { if (eat(']')) return { list: [] }; const e = expr(); if (eat('for')) { const n = [name()]; while (eat(',')) n.push(name()); want('in'); const o = or(), c = eat('if') ? expr() : null; want(']'); return { comp: e, n, of: o, c }; } const A = [e]; while (eat(',')) { if (is(']')) break; A.push(expr()); } want(']'); return { list: A }; }
    bad();
  };
  const post = () => { let a = atom(); for (; ;) { if (eat('(')) a = { call: a, args: args(')'), ln }; else if (eat('.')) a = { of: a, get: name(), ln }; else if (eat('[')) { let f = is(':') ? null : expr(); if (eat(':')) { const t = is(']') ? null : expr(); want(']'); a = { of: a, from: f, till: t }; } else { want(']'); a = { of: a, at: f }; } } else return a; } };
  const un = () => eat('-') ? { neg: un() } : post(), mul = bin(un, ['*', '/', '//', '%']), add = bin(mul, ['+', '-']);
  const cmp = () => { const a = add(); for (const o of ['==', '!=', '<=', '>=', '<', '>', 'in', 'is']) if (eat(o)) { if (o === 'is' && eat('not')) return { cmp: '!=', a, b: add() }; return { cmp: o === 'is' ? '==' : o, a, b: add() }; } if (is('not') && T[p + 1]?.k === 'in') { p += 2; return { not: { cmp: 'in', a, b: add() } }; } return a; };
  const not = () => eat('not') ? { not: not() } : cmp(), and = () => { let a = not(); while (eat('and')) a = { and: a, b: not() }; return a; }, or = () => { let a = and(); while (eat('or')) a = { or: a, b: and() }; return a; };
  const expr = () => { if (eat('lambda')) { const n = []; while (T[p]?.v) { n.push(name()); eat(','); } want(':'); return { fn: n, e: expr() }; } const a = or(); if (eat('if')) { const c = or(); want('else'); return { iff: c, a, b: expr() }; } return a; };
  const block = ind => { const B = []; while (i < L.length && L[i].ind === ind) B.push(stmt(ind)); if (i < L.length && L[i].ind > ind) { ln = L[i].ln; bad('unexpected indent'); } return B; };
  const body = ind => { if (p < T.length) { const s = simple(); return [s]; } if (i >= L.length || L[i].ind <= ind) bad('there is nothing inside'); return block(L[i].ind); };
  const simple = () => {
    const at = ln; if (eat('pass')) return { pass: 1, ln: at }; if (eat('break')) return { brk: 1, ln: at }; if (eat('continue')) return { cont: 1, ln: at }; if (eat('return')) return { ret: p < T.length ? expr() : { lit: null }, ln: at };
    const e = expr(), T2 = [e]; while (eat(',')) T2.push(expr()); let s; if (eat('=')) { const v = expr(), V = [v]; while (eat(',')) V.push(expr()); s = { set: T2, to: V.length > 1 ? { list: V } : v }; } else if (is('+=') || is('-=')) { const o = T[p++].k[0]; s = { set: [e], to: { bin: o, a: e, b: expr() } }; } else s = { do: e }; if (p < T.length) bad(); s.ln = at; return s;
  };
  const stmt = ind => {
    ({ T, ln } = L[i++]); p = 0; const at = ln; let s;
    if (eat('for')) { const n = [name()]; while (eat(',')) n.push(name()); want('in'); const o = expr(); want(':'); s = { each: n, of: o, body: body(ind) }; }
    else if (eat('while')) { const c = expr(); want(':'); s = { while: c, body: body(ind) }; }
    else if (eat('def')) { const n = name(); want('('); const a = args(')').map(x => x.e.v); want(':'); s = { def: n, args: a, body: body(ind) }; }
    else if (eat('if')) { const c = expr(); want(':'); s = { if: c, body: body(ind) }; let q = s; while (i < L.length && L[i].ind === ind && (L[i].T[0].k === 'elif' || L[i].T[0].k === 'else')) { ({ T, ln } = L[i++]); p = 1; if (T[0].k === 'elif') { const c2 = expr(); want(':'); const z = { if: c2, ln, body: body(ind) }; q.else = [z]; q = z; } else { want(':'); q.else = body(ind); } } }
    else s = simple();
    s.ln = at; s.end = i ? L[i - 1].ln : at; return s;
  };
  const B = L.length ? block(L[0].ind) : []; if (i < L.length) { ln = L[i].ln; bad('unexpected indent'); } return B;
}
const FORBID = /^(constructor|prototype|__\w+|caller|callee|arguments)$/, yes = v => Array.isArray(v) ? v.length > 0 : v instanceof Set ? v.size > 0 : !!v;
const LIST = { append: (a, x) => { a.push(x); return null; }, pop: (a, i) => a.length ? a.splice(i ?? a.length - 1, 1)[0] : null, remove: (a, x) => { const i = a.indexOf(x); if (i >= 0) a.splice(i, 1); return null; }, reverse: a => { a.reverse(); return null; }, index: (a, x) => a.indexOf(x) };
/** machine(world, {line, over}): do(stmt) runs one statement of the top; all of them share what they have named */
function machine(world, { line = () => { }, over = () => false, max = 60000 } = {}) {
  const top = new Map(); let n = 0; const B = { brk: 1 }, K = { cont: 1 }; class Ret { constructor(v) { this.v = v; } }
  const base = {
    len: a => a.length, range: (a, b, s = 1) => { const r = []; if (b === undefined) { b = a; a = 0; } for (let i = a; s > 0 ? i < b : i > b; i += s) { r.push(i); if (r.length > 5000) break; } return r; }, abs: Math.abs, round: (x, d = 0) => +x.toFixed(d), int: Math.trunc, list: a => [...a], reversed: a => [...a].reverse(), enumerate: a => a.map((x, i) => [i, x]), pairs: (a, b) => a.slice(0, b.length).map((x, i) => [x, b[i]]),
    min: async (a, k) => best(a, k, -1), max: async (a, k) => best(a, k, 1), any: a => a.some(yes), all: a => a.every(yes), str: String, sum: a => a.reduce((x, y) => x + y, 0),
    sorted: async (a, k) => { const f = k?.key, K2 = []; for (const x of a) K2.push([f ? await f(x) : x, x]); K2.sort((p, q) => p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : 0); if (k?.reverse) K2.reverse(); return K2.map(x => x[1]); }
  };
  const best = async (a, k, s) => { if (!Array.isArray(a)) return s < 0 ? Math.min(a, k) : Math.max(a, k); let b = null, v = null; for (const x of a) { const y = k?.key ? await k.key(x) : x; if (v === null || (y - v) * s > 0) { b = x; v = y; } } return b; };
  const tick = async () => { if (over()) throw new Ret(null); if (++n > max) throw new Error('runs too long'); if (n % 400 === 0) await new Promise(r => setTimeout(r)); };
  const look = (sc, v) => { for (let s = sc; s; s = s.up) if (s.m.has(v)) return s.m.get(v); if (Object.hasOwn(world, v)) return world[v]; if (Object.hasOwn(base, v)) return base[v]; throw new Error(`there is no ${v} here`); };
  const get = (o, k) => { if (o == null) throw new Error(`nothing there to ask for .${k}`); if (FORBID.test(k)) throw new Error('no'); if (Array.isArray(o)) { if (LIST[k]) return (...a) => LIST[k](o, ...a); throw new Error(`a list has no .${k}`); } if (typeof o === 'object' && k in o) { const v = o[k]; return typeof v === 'function' ? v.bind(o) : v; } throw new Error(`it has no .${k}`); };
  const ev = async (e, s) => {
    await tick();
    if ('lit' in e) return e.lit; if (e.v) return look(s, e.v); if (e.list) { const A = []; for (const x of e.list) A.push(await ev(x, s)); return A; }
    if (e.comp) { const A = []; for (const x of await ev(e.of, s)) { const q = { m: new Map(), up: s }; bind(q, e.n, x); if (!e.c || yes(await ev(e.c, q))) A.push(await ev(e.comp, q)); } return A; }
    if (e.fn) return async (...a) => { const q = { m: new Map(), up: s }; e.fn.forEach((x, i) => q.m.set(x, a[i])); return ev(e.e, q); };
    if (e.call) { const f = await ev(e.call, s), A = []; let kw = null; for (const a of e.args) { const v = await ev(a.e, s); if (a.kw) (kw ||= {})[a.kw] = v; else A.push(v); } if (typeof f !== 'function') throw new Error('that cannot be called'); if (kw) A.push(kw); return (await f(...A)) ?? null; }
    if (e.get) return get(await ev(e.of, s), e.get); if ('at' in e) { const o = await ev(e.of, s), i = await ev(e.at, s); return o[i < 0 ? o.length + i : i] ?? null; } if ('from' in e) { const o = await ev(e.of, s); return o.slice(e.from ? await ev(e.from, s) : 0, e.till ? await ev(e.till, s) : undefined); }
    if (e.neg) return -(await ev(e.neg, s)); if (e.not) return !yes(await ev(e.not, s)); if (e.and) { const a = await ev(e.and, s); return yes(a) ? ev(e.b, s) : a; } if (e.or) { const a = await ev(e.or, s); return yes(a) ? a : ev(e.b, s); } if (e.iff) return ev(yes(await ev(e.iff, s)) ? e.a : e.b, s);
    const a = await ev(e.a, s), b = await ev(e.b, s); if (e.cmp) switch (e.cmp) { case '==': return a === b; case '!=': return a !== b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; case 'in': return Array.isArray(b) ? b.includes(a) : String(b).includes(a); }
    switch (e.bin) { case '+': return Array.isArray(a) ? a.concat(b) : a + b; case '-': return a - b; case '*': return a * b; case '/': return a / b; case '//': return Math.floor(a / b); case '%': return ((a % b) + b) % b; }
  };
  const bind = (s, names, v) => { if (names.length === 1) s.m.set(names[0], v); else names.forEach((x, i) => s.m.set(x, v[i])); };
  const many = async (B2, s) => { for (const x of B2) { const r = await go(x, s); if (r) return r; } };
  const go = async (x, s) => {
    try {
      await tick(); line(x.ln);
      if (x.pass) return; if (x.brk) return B; if (x.cont) return K; if (x.ret) return new Ret(await ev(x.ret, s));
      if (x.def) { s.m.set(x.def, async (...a) => { const q = { m: new Map(), up: s }; x.args.forEach((k, i) => q.m.set(k, a[i])); const r = await many(x.body, q); return r instanceof Ret ? r.v : null; }); return; }
      if (x.set) { const v = await ev(x.to, s); for (const [i, t] of x.set.entries()) { const y = x.set.length > 1 ? v[i] : v; if (t.v) s.m.set(t.v, y); else if ('at' in t) (await ev(t.of, s))[await ev(t.at, s)] = y; else throw new Error('that cannot be given a value'); } return; }
      if (x.each) { const o = await ev(x.of, s); if (!Array.isArray(o)) throw new Error('that is not a list'); for (const v of [...o]) { bind(s, x.each, v); line(x.ln); const r = await many(x.body, s); if (r === B) break; if (r instanceof Ret) return r; } return; }
      if (x.while) { while (yes(await ev(x.while, s))) { const r = await many(x.body, s); if (r === B) break; if (r instanceof Ret) return r; line(x.ln); } return; }
      if (x.if) return many(yes(await ev(x.if, s)) ? x.body : x.else || [], s);
      await ev(x.do, s);
    } catch (e) { if (e instanceof Ret || e instanceof Wrong) throw e; throw new Wrong(x.ln, e.message); }
  };
  return { do: async x => { try { await go(x, { m: top, up: null }); } catch (e) { if (!(e instanceof Ret)) throw e; } } };
}

return { get Wrong() { return Wrong; }, get read() { return read; }, get machine() { return machine; } };
})();
/* pickup/pickup.js */
M["pickup/pickup.js"] = (() => {
// PICKUP. A telephone rings on the page. The plate on it says: let it ring.
// mount(element, { lang, depth, data }) -> { setLang, setDepth, setSound, ring, pickUp, unmount }
// data (all of it may be missing): root = the part of the page whose words it may take (document.body), after = ms until it rings by itself (12000; 0 = never),
// again = [ms, ms] the pauses before it comes back, sound = false for a silent page, corner = 'left'
const { el, css, calm, clauses, follow, zh, life, rnd, clamp, visit, tell, stage } = M["lib/base.js"];
const S = M["lib/sound.js"];
const { street } = M["lib/street.js"];
const { hear, open, ways } = M["pickup/machine.js"];
const { read, machine, Wrong } = M["lib/tongue.js"];

const T = {
  plate: ['LET IT RING', '别接'], name: ['NO NAME', '没有名字'], ring: ['RING', '叮铃——'], no: ['NICE TRY', '想得美'],
  who: ['Out of the box. Whoever picks up belongs to it.', '盒子里跑出来的。谁接电话，谁就归它。'], cut: ['It has no words of its own. It cuts yours.', '它没有自己的话，只会剪你这页上的字。'],
  hang: ['Hang up', '挂断'], writes: ['Night Shift writes', '夜班在写'], she: ['Night Shift', '夜班'],
  a: ['A telephone rings on the wet ground. The plate on it says: let it ring. Press, and you have picked up.', '湿地上有部电话在响，牌子上写着：别接。按下去，就是接了。'], still: ['The telephone. It is quiet now. Press, and you pick up.', '那部电话，现在不响了。按下去，还是接。'],
  shut: ['Close', '关上'], ran: ['What just ran on this page', '刚才在这一页上跑的，就是这几行'], mouth: ['How it spoke', '它是怎么开口的'],
  again: ['Your turn: change it, and run it', '换你来：改几个字，再跑一遍'], run: ['Run', '跑一下'], from: ['cut out of', '剪自'], whole: ['a word of this page', '页面上的词'], below: ['from further down', '来自屏幕外']
};
/* what she says to V when somebody has picked up: from the nights, word for word */
const SHE = [
  ['It says let it ring. I find that rude, boss.', '上面写着“别接”。这也太没礼貌了，老大。', 'Night 2', '第二夜', '0:42'], ['That one isn’t me, boss. I took the call.', '那个声音不是我，老大。电话是我接的。', 'Night 4', '第四夜', '0:49'],
  ['Don’t answer it, boss. Not that one.', '别接，老大。那个不能接。', 'Night 4', '第四夜', '1:39'], ['Let it ring, boss. Nobody answers.', '让它响着，老大。谁都别接。', 'Night 3', '第三夜', '0:42']
];
/* her programs for a page */
const CODE = [
  ['for w in theirs():', '    w.to(w.home)', 'for l in lamps():', '    l.take()', 'hang_up()'],
  ['def bring(w):', '    w.take()', '    w.to(w.home)', 'for w in reversed(theirs()):', '    bring(w)', 'hang_up()'],
  ['for l in reversed(lamps()):', '    l.take()', 'while theirs():', '    w = theirs()[0]', '    w.to(w.home)', 'hang_up()']
];
const PERIOD = 2650;                                  // ms from one ring to the next, as in the nights
const PRESS = 'a[href],button,[role=button],[role=tab],[role=switch],input,select,summary,label[for]';

function mount(element, opt = {}) {
  const data = opt.data || {}, root = data.root || document.body, i18n = k => T[k][L]; let L = zh(opt.lang) ? 1 : 0, deep = opt.depth === 'deep', dead = false, run = null, timer = 0, rung = 0, light = null, spoken = [], declined = false, turn = +(visit.get('pickup.turn') || 0);
  if (data.sound === false) S.mute(true);
  /* ---- the telephone on the wet ground ---- */
  const words = el('span.pk-letters'), name = el('span.pk-name'), r1 = el('b.pk-r.pk-1', { 'aria-hidden': 'true' }), r2 = el('b.pk-r.pk-2', { 'aria-hidden': 'true' });
  const phone = el('button.pk-phone', { type: 'button', on: { click: e => !declined && spot.classList.contains('rings') && e.target.closest?.('[data-no]') ? decline() : pickUp() } }, el('i.pk-wet'), el('i.pk-shine'), el('i.pk-halo.pk-1'), el('i.pk-halo.pk-2'), el('span.pk-body', { html: BODY }), name, r1, r2, el('span.pk-plate', { 'aria-hidden': 'true' }, words));
  const spot = el('div.pk-spot' + (data.corner === 'left' ? '.left' : ''), { 'data-pl': 'pickup' }, phone);
  const text = () => { words.textContent = i18n('plate'); name.textContent = i18n('name'); r1.textContent = r2.textContent = i18n('ring'); phone.setAttribute('aria-label', i18n(spot.classList.contains('rings') ? 'a' : 'still')); spot.lang = L ? 'zh-CN' : 'en'; };
  const inPage = element && element !== document.body, free1 = follow(spot); let here = false;
  css(new URL('pickup.css', new URL("play/pickup/pickup.js", ROOT).href)).then(() => { if (dead) return; (inPage ? element : document.body).append(spot); if (inPage) spot.classList.add('pk-placed'); text(); here = true; if (visit.get('pickup.done')) spot.classList.add('lies'); else if (data.after !== 0) timer = setTimeout(ring, data.after ?? 12000); });

  function ring() {
    clearTimeout(timer); if (dead || run) return; if (stage.busy || document.hidden) { timer = setTimeout(ring, 4000); return; }
    spot.classList.remove('lies'); spot.classList.add('rings', 'came'); text(); tell('ring', { rings: true }); let n = 0;
    const once = () => { if (!spot.classList.contains('rings')) return; if (n++ >= 5) return quiet(); if (S.ok()) S.bell(.34); timer = setTimeout(once, PERIOD); }; spot.style.setProperty('--at', performance.now() % PERIOD); once();
  }
  function quiet() { clearTimeout(timer); spot.classList.remove('rings'); spot.classList.add('lies'); text(); tell('ring', { rings: false }); const p = (data.again || [45000, 100000])[rung++]; if (p && !visit.get('pickup.done')) timer = setTimeout(ring, p); }

  /** the red key: it lies dark for a moment. Then it rings again, and the plate has read what the visitor did */
  function decline() { declined = true; clearTimeout(timer); S.wake(); S.click(true); spot.classList.remove('rings'); spot.classList.add('lies'); text(); tell('ring', { rings: false }); timer = setTimeout(() => { ring(); words.textContent = i18n('no'); }, 2600); }

  /* ---- somebody picks up ---- */
  async function pickUp() {
    if (run || dead || !stage.take('pickup')) return; clearTimeout(timer); const rang = spot.classList.contains('rings'); S.wake(); if (rang) S.bell(.4, .17);
    const red = life(), gold = life(); run = { red, gold }; visit.set('pickup.done', 1); visit.set('pickup.turn', ++turn); if (!here) await css(new URL('pickup.css', new URL("play/pickup/pickup.js", ROOT).href));
    const back = document.activeElement, say = el('div.pk-say'), cut = el('p.pk-cut', { text: i18n('cut') }), live = el('p.pk-live', { 'aria-live': 'assertive' }), code = el('div.pk-code', { hidden: true }), she = el('p.pk-she', { hidden: true });
    const hang = el('button.pk-hang', { type: 'button', text: i18n('hang'), on: { click: () => stop() } });
    const over = el('div.pk-over', { 'data-pl': 'pickup', role: 'dialog', 'aria-modal': 'true', 'aria-label': i18n('name'), lang: L ? 'zh-CN' : 'en' }, el('header', {}, el('h2', { text: i18n('name') }), el('p', { text: i18n('who') })), say, cut, code, she, hang, live), free2 = follow(over);
    const stop = () => { if (!red.over) { red.end(); if (!deep) release(); } else gold.hurry(); }, keys = e => { if (e.key === 'Escape') { e.preventDefault(); stop(); } else if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'Tab'].includes(e.key) && !e.target.closest?.('.pk-deep')) { if (e.key === ' ' && document.activeElement === hang) return; e.preventDefault(); if (e.key === 'Tab') hang.focus(); } }, no = e => { if (!e.target.closest?.('.pk-deep')) e.preventDefault(); };
    /* it listens before anything is laid over the page */
    const ear = hear(root, [words]), S3 = ear.speak(L ? 'zh' : 'en', 3, spoken.slice(-6)); spoken.push(...S3); const cuts = S3.flatMap(s => s.cuts); const put = open(cuts);
    for (const s of S3) { const line = el('p.pk-line', { 'aria-hidden': 'true' }); s.cuts.forEach(c => { c.el = strip(c); line.append(c.el); if (c.stop) c.el.append(el('i', { text: c.stop })); }); say.append(line); }          // all lines stand from the beginning, unseen: nothing shifts later
    document.body.append(over); addEventListener('keydown', keys, true); over.addEventListener('wheel', no, { passive: false }); over.addEventListener('touchmove', no, { passive: false });
    light = street(); light.show(); spot.classList.remove('rings', 'lies'); spot.classList.add('held'); document.documentElement.dataset.plLight = 'red'; hang.focus({ preventScroll: true });
    /* hung up, or she has taken over: the page is free at once. Her program and her line play on over it and catch nothing; a turn of the wheel or a press ends them */
    const skip = e => { if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; gold.hurry(); }, ends = ['wheel', 'touchmove', 'pointerdown', 'keydown'];
    const release = () => { if (over.classList.contains('pk-free')) return; over.classList.add('pk-free'); over.removeAttribute('aria-modal'); over.removeEventListener('wheel', no); over.removeEventListener('touchmove', no); removeEventListener('keydown', keys, true); ends.forEach(n => addEventListener(n, skip, { passive: true, capture: true })); document.addEventListener('film:open', skip); if (back?.isConnected) back.focus?.({ preventScroll: true }); };
    const shiver = [], still = () => shiver.splice(0).forEach(a => a.cancel()); let hush = () => { }; tell('pickup', { on: true });
    const clean = () => { still(); hush(); cuts.forEach(c => { const h = c.home?.host; if (h) { h.classList.remove('pk-out'); if (!h.className) h.removeAttribute('class'); } }); put(); free2(); light?.gone(); over.remove(); removeEventListener('keydown', keys, true); ends.forEach(n => removeEventListener(n, skip, { capture: true })); document.removeEventListener('film:open', skip); delete document.documentElement.dataset.plLight; spot.classList.remove('held'); spot.classList.add('lies'); text(); run = null; stage.leave('pickup'); tell('pickup', { on: false }); if (!over.classList.contains('pk-free')) back?.isConnected && back.focus?.({ preventScroll: true }); }; run.clean = clean;

    /* red: the lamps, from top to bottom; before a lamp turns it blinks twice */
    S.click(true); hush = S.hold(); await red.wait(260);
    const lamps = Promise.all(light.lamps.map(async (l, i) => { await red.wait(i * (calm() ? 420 : 190)); S.blip(i); await l.blink('red', red); if (red.over) return; l.set('red'); S.relay(i); tell('light', { color: 'red', at: (i + 1) / 5 }); }));
    await red.wait(620); over.classList.add('there'); await lamps;
    if (!red.over && !calm()) for (const b of document.querySelectorAll(PRESS)) { if (shiver.length > 70) break; const r = b.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) continue; const d = clamp(140 / Math.max(r.width, 40), .5, 1.6); shiver.push(b.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${rnd(-1.6, 1.6)}px 1.2px`, rotate: `${-d}deg` }, { translate: '1px -1.1px', rotate: `${d * .8}deg` }, { translate: '-1.2px .6px', rotate: `${-d * .5}deg` }, { translate: '0 0', rotate: '0deg' }], { duration: rnd(150, 230), iterations: Infinity })); }
    let n = 0;
    for (const s of S3) {
      if (red.over) break; live.textContent = s.text; if (n) cut.classList.add('there');
      const many = s.cuts.length, gap = clamp(900 / many, 90, 190); for (const c of s.cuts) { if (red.over) break; lift(c, n++); await red.wait(gap); }
      await red.wait(1050 + many * 95 + (calm() ? 700 : 0));
    }
    if (!red.over && !S3.length) await red.wait(1500); red.end(); if (dead) return;

    /* gold: she writes, it runs */
    if (!deep) release(); over.classList.add('pk-gold'); document.documentElement.dataset.plLight = 'gold'; still(); S.chime(); code.hidden = false; const P = CODE[(turn - 1) % CODE.length], did = [], lines = P.map((t, i) => el('li', {}, el('code'))); code.append(el('h3', { text: i18n('writes') }), el('ol', {}, lines)); await gold.wait(420); if (dead) return;
    const W = world(cuts.filter(c => c.up), { gold, still, hush: r => hush(r), did });
    await play(P.join('\n'), W, { gold, lines, did }); if (dead) return;
    for (const c of cuts) if (c.up && !c.back) W.home(c); hush(.1); await gold.wait(calm() ? 950 : 420); if (dead) return; put(); say.remove();
    const q = SHE[(turn - 1) % SHE.length]; she.append(el('img', { src: new URL('shift.jpg', new URL("play/pickup/pickup.js", ROOT).href), alt: '', width: 72, height: 72 }), el('span', {}, el('b', { text: i18n('she') }), el('q', {}, clauses(q[L], L)), L ? el('small.pk-orig', { lang: 'en', text: q[0] }) : null)); she.hidden = false; live.textContent = `${i18n('she')}: ${q[L]}`; over.classList.add('pk-said'); light.lamps.forEach(l => l.set('gold')); await gold.wait(650); if (dead) return; S.fine(); light.rest(gold); document.documentElement.dataset.plLight = 'white';
    if (deep && !dead) { await gold.wait(500); await explain({ over, code, lines, P, did, S3, ear, gold, hang, q, clean }); } else await gold.wait(3600);
    if (dead) return; over.classList.add('leaves'); await new Promise(r => setTimeout(r, calm() ? 0 : 420)); if (run) clean();
  }

  /** one word, cut out as it stands on the page: its own letters, a black strip */
  function strip(c) {
    const s = getComputedStyle(c.T.p), src = c.size || 16, han = /[\u3400-\u9fff]/.test(c.tok), base = clamp(innerWidth * .068, 23, 40 + innerWidth * .014) * (han ? .92 : 1), size = base * (c.mark ? 1 : rnd(.9, 1.14) * (src > 40 ? 1.1 : 1));
    const e = el('span.pk-w' + (c.T.p.closest('h1,h2,h3') || src > 34 || Math.random() < .16 ? '.hot' : ''), { text: c.T.t.slice(c.a, c.b), style: { 'font-family': s.fontFamily, 'font-weight': s.fontWeight, 'font-style': s.fontStyle, 'text-transform': s.textTransform, 'font-size': size + 'px', 'letter-spacing': s.letterSpacing === 'normal' ? 'normal' : parseFloat(s.letterSpacing) / src + 'em', '--t': 1 + Math.floor(rnd(4)) } });
    c.k = src / size; c.turn = c.mark ? 0 : rnd(-3.4, 3.4); return e;
  }
  const at = c => { const h = c.home?.isConnected ? c.home.getClientRects()[0] : null, r = c.el.getBoundingClientRect(); if (!h) return null; const y = clamp(h.top + h.height / 2, -260, innerHeight + 260); return `translate(${h.left + h.width / 2 - c.x}px,${y - c.y}px) scale(${c.k})`; };
  function lift(c, n) {
    c.up = 1;     const r = c.el.getBoundingClientRect(); c.x = r.left + r.width / 2; c.y = r.top + r.height / 2; const a = at(c), rest = `rotate(${c.turn}deg)`; c.home?.classList.add('gone'); c.home?.host.classList.add('pk-out'); c.el.classList.add('up'); c.el.style.transform = rest;
    if (!a) { c.el.animate([{ opacity: 0 }, { opacity: 1 }], 260); S.word(c.tok, n); return; }
    const an = calm() ? c.el.animate([{ transform: a }, { transform: rest }], { duration: 1150, easing: 'cubic-bezier(.45,0,.2,1)' }) : c.el.animate([{ transform: a, offset: 0 }, { transform: a + ` rotate(${rnd(-9, 9)}deg)`, offset: .16 }, { transform: rest, offset: 1 }], { duration: rnd(430, 560), easing: 'cubic-bezier(.3,.0,.1,1)' }); an.onfinish = () => { S.word(c.tok, n); }; c.an = an;
  }

  /** what her programs can reach on a page */
  function world(cuts, { gold, still, hush, did }) {
    let k = 0; const note = (f) => { const d = did.at(-1); if (d) f(d); };
    const home = c => {
      if (c.back) return; c.back = 1; c.an?.finish(); const r = c.el.getBoundingClientRect(); if (c.x === undefined) { c.x = r.left + r.width / 2; c.y = r.top + r.height / 2; } c.el.style.transform = 'none'; const q = c.el.getBoundingClientRect(); c.x = q.left + q.width / 2; c.y = q.top + q.height / 2; const a = at(c), was = `rotate(${c.turn}deg)`; c.el.classList.add('mine'); c.el.style.transform = was; S.gold(k++);
      const land = () => { c.home?.classList.remove('gone'); c.home?.host.classList.remove('pk-out'); c.home?.classList.add('back'); c.el.classList.remove('up'); };
      if (!a || gold.quick) return land(); c.el.animate([{ transform: was }, { transform: a }], { duration: calm() ? 950 : 430, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }).onfinish = land;
    };
    const wrap = c => c.w ||= { text: c.el.textContent, home: { c }, size: c.size, take: async () => { c.el.classList.add('mine'); note(d => d.words = (d.words || 0) + 1); await gold.wait(18); }, to: async () => { home(c); note(d => d.home = (d.home || 0) + 1); await gold.wait(62); }, hold: () => { } };
    const lamp = l => l.w ||= { n: l.i + 1, take: async () => { l.set('gold'); S.relay(4 - l.i, 'gold'); tell('light', { color: 'gold', at: (l.i + 1) / 5 }); note(d => d.lamps = (d.lamps || 0) + 1); await gold.wait(120); }, red: async () => { l.set('red'); S.relay(l.i); await gold.wait(90); }, blue: async () => { l.set('blue'); S.relay(l.i, 'gold'); await gold.wait(90); }, off: async () => { l.set(null); S.blip(l.i); await gold.wait(90); }, get on() { return !!l.on; } };
    return { theirs: () => cuts.filter(c => !c.back).map(wrap), mine: () => cuts.filter(c => c.back).map(wrap), lamps: () => light.lamps.map(lamp), dist: (a, b) => Math.abs((a.n || 0) - (b.n || 0)), wait: (s = .1) => gold.wait(clamp(s, 0, 3) * 1000), hang_up: async () => { hush(.05); S.click(false); note(d => d.hung = 1); await gold.wait(260); }, home };
  }
  /** types a program, line by line, and runs every piece of it as soon as it stands */
  async function play(src, W, { gold, lines, did }) {
    const all = src.split('\n'), M = machine(W, { over: () => dead, line: n => { lines.forEach((l, i) => l.classList.toggle('now', i === n - 1)); did.push(did[n] ||= { n }); did.at(-1).times = (did.at(-1).times || 0) + 1; } });
    for (const st of read(src)) {
      for (let i = st.ln - 1; i < st.end; i++) { const c = lines[i].firstChild; lines[i].classList.add('typed'); for (let j = 1; j <= all[i].length; j++) { if (gold.quick) { c.textContent = all[i]; break; } c.textContent = all[i].slice(0, j); if (all[i][j - 1] !== ' ') { S.key(); await gold.wait(rnd(9, 26)); } } }
      await gold.wait(110); await M.do(st); lines.forEach((l, i) => { if (i < st.end) { l.classList.add('ran'); l.classList.remove('now'); } });
    }
  }

  /* ---- DEEP: what ran, line by line; how it spoke; and the visitor may write one himself ---- */
  async function explain({ over, code, lines, P, did, S3, ear, gold, hang, q, clean }) {
    over.classList.add('pk-d'); const words = S3.flatMap(s => s.cuts).filter(c => !c.mark), D = {}; for (const d of did) if (d) D[d.n] = d;
    const n = words.length, on = words.filter(c => c.seen).length, small = words.filter(c => !c.whole).length;
    const tell2 = P.map((t, i) => { const d = D[i + 1] || {}, s = t.trim(); const f = /theirs\(\)/.test(s) ? (L ? `theirs()：它手里的东西。这次是 ${n} 个词，${on} 个就在你屏幕上，${n - on} 个在屏幕外${small ? `，${small} 个是从长词里剪下来的` : ''}。` : `theirs(): what the other one holds. This time ${n} words: ${on} from your screen, ${n - on} from off it${small ? `, ${small} cut out of longer ones` : ''}.`) : /w\.home/.test(s) ? (L ? `每个词飞回自己的缺口。位置当场重新量，你中途滚动过也不要紧。跑了 ${d.times || n} 次。` : `Each word flies to its own gap. The place is measured again as it leaves, so scrolling does no harm. Ran ${d.times || n} times.`) : /w\.take/.test(s) ? (L ? '先拿过来：红的变金的。' : 'First it is hers: red turns gold.') : /lamps\(\)/.test(s) ? (L ? '五盏灯，每盏照着这一页的五分之一。' : 'Five lamps. Each lights a fifth of this page.') : /l\.take/.test(s) ? (L ? '灯归她了，底下发抖的也就停了。' : 'The lamp is hers. What trembled under it stands still.') : /hang_up/.test(s) ? (L ? '挂断。那头没人了。' : 'Hangs up. Nobody is on the line any more.') : /def/.test(s) ? (L ? '她先给一串动作起个名字。' : 'She gives a few moves a name first.') : /bring/.test(s) ? (L ? `叫一次，回来一个词。跑了 ${d.times || n} 次。` : `Called once, one word is home. Ran ${d.times || n} times.`) : ''; return f; });
    lines.forEach((l, i) => { l.append(el('p', { text: tell2[i] })); }); code.querySelector('.play-h3').textContent = i18n('ran');
    const how = el('div.pk-how', {}, el('h3', { text: i18n('mouth') }), el('p', { text: L ? `你一接，它就把这一页读了一遍：${ear.words} 个字词，分在 ${ear.texts} 段里。它会 ${ways('zh')} 种句式，用到的词都得在这一页上找得到。这次凑得齐 ${S3.could} 种，它挑了 ${S3.length} 句。` : `The moment you picked up it read this page: ${ear.words} words in ${ear.texts} pieces. It knows ${ways('en')} ways to build a sentence, and every word of them has to stand here. This time ${S3.could} could be built. It chose ${S3.length}.` }),
      el('ul', {}, S3.map(s => el('li', {}, s.cuts.filter(c => !c.mark).map(c => el('span', {}, el('b', { text: c.T.t.slice(c.a, c.b) }), el('small', { text: c.whole ? (/^h[1-6]$/i.test(c.T.p.closest('h1,h2,h3,h4')?.tagName || '') ? (L ? '标题' : 'a title') : c.T.p.closest('button,a') ? (L ? '按钮' : 'a button') : c.seen ? (L ? '正文' : 'the text') : i18n('below')) : `${i18n('from')} ${bigger(c)}` })))))));
    const area = el('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', rows: 6, 'aria-label': i18n('again') }), msg = el('p.pk-msg', { role: 'status' }), go = el('button.pk-run', { type: 'button', text: i18n('run') }); area.value = 'for n in range(3):\n    for l in lamps():\n        l.blue()\n    for l in reversed(lamps()):\n        l.take()';
    go.addEventListener('click', async () => { msg.textContent = ''; go.disabled = true; light.show(); over.classList.add('shows'); await new Promise(r => setTimeout(r, 380)); const free = life(); let n = 0; try { const W = world([], { gold: free, still() { }, hush() { }, did: [{}] }); const M = machine(W, { over: () => dead || !run, line: () => { n++; } }); for (const st of read(area.value)) await M.do(st); msg.textContent = L ? `跑完了，走了 ${n} 行。` : `Done. ${n} lines ran.`; } catch (e) { msg.textContent = e instanceof Wrong ? e.message : String(e.message || e); } await free.wait(500); light?.rest(free); await free.wait(500); over.classList.remove('shows'); go.disabled = false; });
    const yours = el('div.pk-yours', {}, el('h3', { text: i18n('again') }), area, el('div.pk-row', {}, go, msg), el('p.pk-words', { html: L ? '她在这一页上够得着：<code>lamps()</code> <code>l.take()</code> <code>l.red()</code> <code>l.blue()</code> <code>l.off()</code> <code>l.on</code> <code>l.n</code> <code>wait(秒)</code>，还有 <code>for</code> <code>while</code> <code>if</code> <code>def</code>。' : 'Within her reach on this page: <code>lamps()</code> <code>l.take()</code> <code>l.red()</code> <code>l.blue()</code> <code>l.off()</code> <code>l.on</code> <code>l.n</code> <code>wait(s)</code>, and <code>for</code> <code>while</code> <code>if</code> <code>def</code>.' }));
    const sheet = el('div.pk-deep', {}, code, el('div', {}, how, yours)); over.append(sheet); sheet.scrollTop = 0; hang.textContent = i18n('shut'); hang.focus({ preventScroll: true });
    await new Promise(r => { const done = () => { hang.removeEventListener('click', done); r(); }; hang.addEventListener('click', done); run.shut = done; const k = e => { if (e.key === 'Escape') { removeEventListener('keydown', k); done(); } }; addEventListener('keydown', k); });
  }
  const bigger = c => { const s = c.T.t; let a = c.a, b = c.b; while (a > 0 && /[\p{L}\p{N}]/u.test(s[a - 1])) a--; while (b < s.length && /[\p{L}\p{N}]/u.test(s[b])) b++; return s.slice(a, b); };

  return {
    setLang(l) { L = zh(l) ? 1 : 0; if (here) text(); }, setDepth(d) { deep = d === 'deep'; }, setSound(on) { S.mute(!on); },
    /** let it ring now */ ring, /** as if somebody had picked up */ pickUp,
    unmount() { dead = true; clearTimeout(timer); free1(); if (run) { run.red.end(); run.gold.end(); run.shut?.(); run.clean?.(); } spot.remove(); }
  };
}
const BODY = `<svg viewBox="0 0 150 104" aria-hidden="true"><defs><linearGradient id="pk-s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6D6"/><stop offset=".55" stop-color="#FFD24A"/><stop offset="1" stop-color="#E08A1C"/></linearGradient></defs>
<path d="M16 62 L95 25 Q100 23 104 26 L139 52 Q143 56 138 59 L58 97 Q53 99 49 96 L15 70 Q11 66 16 62z" fill="#050507"/><path d="M16 57 L95 20 Q100 18 104 21 L139 47 Q143 51 138 54 L58 92 Q53 94 49 91 L15 65 Q11 61 16 57z" fill="#1d1c25" stroke="#4b4a58" stroke-width="1"/>
<path class="scr" d="M31 58 L95 28.500 L127 51 L60 82.500z" fill="#15130f"/><path class="lit" d="M31 58 L95 28.500 L127 51 L60 82.500z" fill="url(#pk-s)"/><g class="lit"><ellipse cx="71" cy="70.500" rx="6.400" ry="3.900" transform="rotate(-8 71 70.500)" fill="#D21F2C"/><ellipse cx="111" cy="52" rx="6.400" ry="3.900" transform="rotate(-8 111 52)" fill="#1E8E4A"/></g><ellipse data-no="" cx="71" cy="70.500" rx="17" ry="13" fill="transparent"/><path d="M22 60.500 l5 -2.300" stroke="#07060A" stroke-width="2.400" stroke-linecap="round"/><path d="M128.500 46 l4 3" stroke="#07060A" stroke-width="2" stroke-linecap="round"/></svg>`;

return { get mount() { return mount; } };
})();
/* silence/silence.js */
M["silence/silence.js"] = (() => {
// SILENCE. A lit window with a price: thirty seconds of silence. Paid with nothing. The page stops, turns blue, the rain hangs in the air, a thin number counts down, one sentence of the nights stands alone.
// mount(element, { lang, depth, data }) -> { setLang, buy, unmount }
// data (all of it may be missing): root = what shall stop (document.body), secs = 30, lines = [[en, zh, who, whoZh, night, time], …] instead of the ten below
const { el, css, calm, clauses, follow, zh, life, rnd, visit, tell, stage } = M["lib/base.js"];
const S = M["lib/sound.js"];
const { street } = M["lib/street.js"];

const T = {
  sign: ['SILENCE', '安静'], secs: [n => `${n} SECONDS`, n => `${n} 秒`], ask: ["Thirty seconds of silence? It’s free.", "要三十秒安静吗？免费。"], buy: ['Buy thirty seconds of silence', '买三十秒安静'], text: ["That night somebody upstairs paid for thirty seconds of silence, and the whole street went quiet.", "那天夜里，楼上真有人花钱买过，整条街都静了下来。"], stop: ['Enough', '够了'],
  bought: ['Silence has been purchased. Thirty seconds. Thank you.', '已有人买下安静。三十秒。谢谢。'], end: ['Extension declined. Enjoy your night.', '安静未续费。祝您今晚愉快。'], posts: ['The lamp posts', '路灯广播']
};
/* word for word out of the nights; nothing of them tells how the film ends */
const LINES = [
  ['Thirty-one shops, and she was tapping me on the shoulder the whole time.', '问遍三十一家店，原来她一直在拍我的肩膀。', 'Noor', 'Noor', 'Night 1', '第一夜', '3:08'], ['They are her mother’s arms. What is a mother?', '这是她妈妈的手臂。妈妈是什么？', 'The red one', '红的那个', 'Night 1', '第一夜', '2:54'],
  ['They hold on to each other. Nobody closed a lid.', '他们都互相抓着。没人扣上盒盖。', 'The red one', '红的那个', 'Night 4', '第四夜', '4:55'], ['Two years, and it fits in one breath.', '两年了，其实一口气就说得完。', 'Sunday', 'Sunday', 'Night 4', '第四夜', '1:11'],
  ['Third ring. I have never let one get to three.', '第三声了。我从没让哪个电话响过三声。', 'Night Shift', '夜班', 'Night 1', '第一夜', '0:46'], ['It wants a heart. I have six. None is mine.', '它要一颗心。我有六颗。没有一颗是我的。', 'The red one', '红的那个', 'Night 1', '第一夜', '1:07'],
  ['She threw it to me. Nobody has given me a thing before.', '她把它扔给了我。从来没人给过我东西。', 'The red one', '红的那个', 'Night 1', '第一夜', '4:08'], ['The nurse lies down and does not answer. The card is warm from Noor. I would like to know what warm is.', '护士倒下了，叫不应了。那张卡是温的，Noor 刚攥过它。我想知道温是什么。', 'The red one', '红的那个', 'Night 4', '第四夜', '3:54'],
  ['She counts and he stands still. Nobody counted for me.', '她在数，他站着不动。没有人替我数过。', 'The red one', '红的那个', 'Night 4', '第四夜', '3:58'], ['One seat, and four people being noble about it.', '一个座，四个人都在让，一个比一个高尚。', 'Night Shift', '夜班', 'Night 2', '第二夜', '2:02']
];

function mount(element, opt = {}) {
  const D = opt.data || {}, secs = D.secs || 30, pool = D.lines || LINES; let L = zh(opt.lang) ? 1 : 0, dead = false, run = null;
  const sign = el('b.sl-sign'), n = el('span.sl-n'), price = el('span.sl-price'), tale = el('span.sl-text');
  const win = el('button.sl-win', { type: 'button', 'data-pl': 'silence', on: { click: () => buy() } }, el('span.sl-glass', {}, el('i.sl-who', { 'aria-hidden': 'true' }), sign, n), tale, el('span.sl-tag', {}, price)), free = follow(win);
  const text = () => { sign.textContent = T.sign[L]; n.textContent = T.secs[L](secs); price.replaceChildren(...clauses(T.ask[L], L, true)); tale.replaceChildren(...clauses(T.text[L], L)); win.lang = L ? 'zh-CN' : 'en'; win.setAttribute('aria-label', `${T.text[L]} ${T.ask[L]}`); };
  css(new URL('silence.css', new URL("play/silence/silence.js", ROOT).href)).then(() => { if (dead) return; text(); element.append(win); });

  /** everything on the page that moves stops where it is; back() lets it go on from there */
  function freeze(root) {
    const A = document.getAnimations().filter(a => a.playState === 'running' && !a.effect?.target?.closest?.('[data-pl=quiet],.ps-light,.ps-posts')), V = [...document.querySelectorAll('video,audio')].filter(v => !v.paused); A.forEach(a => { try { a.pause(); } catch { } }); V.forEach(v => v.pause()); document.documentElement.dataset.plLight = 'blue';
    return { a: A.length, v: V.length, back() { A.forEach(a => { try { a.play(); } catch { } }); V.forEach(v => v.play().catch(() => { })); delete document.documentElement.dataset.plLight; } };
  }
  /** rain that hangs: every drop stands where it was when the silence was bought, a few glimmer; at the end it falls */
  function rain(cv) {
    const k = Math.min(2, devicePixelRatio || 1), W = cv.width = innerWidth * k, H = cv.height = innerHeight * k, c = cv.getContext('2d'), N = Math.round(Math.min(420, innerWidth * innerHeight / 2100)), R = []; for (let i = 0; i < N; i++) { const z = rnd(.25, 1) ** 1.6; R.push({ x: rnd(W), y: rnd(-H * .1, H), z, l: (10 + 46 * z) * k * rnd(.7, 1.3), a: .10 + .5 * z }); }
    const g = c.createLinearGradient(0, 0, 0, 1); g.addColorStop(0, 'rgba(190,212,255,0)'); g.addColorStop(1, 'rgba(214,228,255,1)');
    const draw = (dy, len = 1) => { c.clearRect(0, 0, W, H); for (const d of R) { const y = (d.y + dy * (0.4 + d.z) + H * .1) % (H * 1.1) - H * .1, l = d.l * len; c.setTransform((.7 + 1.5 * d.z) * k, 0, 0, l, d.x, y); c.globalAlpha = d.a; c.fillStyle = g; c.fillRect(-.5, 0, 1, 1); c.setTransform(1, 0, 0, 1, 0, 0); if (d.z > .55) { c.globalAlpha = d.a * .9; c.fillStyle = '#EAF1FF'; c.beginPath(); c.arc(d.x, y + l, (.8 + 1.3 * d.z) * k, 0, 7); c.fill(); } } };
    return { N, H, draw };
  }

  async function buy() {
    if (run || dead || !stage.take('silence')) return; S.wake(); const q = life(); run = q; const back = document.activeElement, before = freeze(D.root), light = street();
    const last = +(visit.get('silence.n') || -1); let i = last < 0 ? Math.floor(Math.random() * pool.length) : (last + 1 + Math.floor(Math.random() * 3)) % pool.length; if (i === last) i = (i + 1) % pool.length; visit.set('silence.n', i); const s = pool[i];
    const cv = el('canvas.sl-rain', { 'aria-hidden': 'true' }), num = el('span.sl-count', { 'aria-hidden': 'true', text: secs }), post = el('p.sl-post', { role: 'status' }), line = el('figure.sl-line', {}, el('blockquote', {}, clauses(s[L] || s[0], L)), L ? el('p.sl-orig', { lang: 'en', text: s[0] }) : null, el('figcaption', {}, el('b', { text: L ? `${s[3]}心想` : `${s[2]} thinks` }), L ? `，${s[5]} ${s[6]}` : `, ${s[4].toLowerCase()}, ${s[6]}`)), dark = el('div.sl-dark', { 'data-pl': 'quiet', 'aria-hidden': 'true' }), stop = el('button.sl-stop', { type: 'button', text: T.stop[L], on: { click: () => q.hurry() } });
    const over = el('div.sl-front', { 'data-pl': 'quiet', role: 'dialog', 'aria-modal': 'true', 'aria-label': T.buy[L], lang: L ? 'zh-CN' : 'en' }, cv, line, num, post, stop), f2 = follow(over);
    const no = e => e.preventDefault(), keys = e => { if (e.key === 'Escape') { e.preventDefault(); q.hurry(); } else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', 'Tab', ' '].includes(e.key)) { if (e.key === ' ' && document.activeElement === stop) return; e.preventDefault(); if (e.key === 'Tab') stop.focus(); } };
    document.body.append(dark, over); over.addEventListener('wheel', no, { passive: false }); over.addEventListener('touchmove', no, { passive: false }); addEventListener('keydown', keys, true); light.show(); stop.focus({ preventScroll: true }); const r = rain(cv); r.draw(0);
    const speak = async t => { post.textContent = ''; post.append(el('b', { text: T.posts[L] }), t); post.classList.add('there'); }; tell('silence', { on: true }); S.hush(); void over.offsetWidth; dark.classList.add('there'); over.classList.add('there'); light.lamps.forEach(l => l.set('blue')); tell('light', { color: 'blue', at: 1 }); speak(T.bought[L]);
    const t0 = performance.now(); let raf = 0, quietAt = 2600, shown = secs; q.wait(quietAt).then(() => post.classList.remove('there')); q.wait(1500).then(() => line.classList.add('there'));
    const tick = now => { const t = (now - t0) / 1000, left = Math.max(0, Math.ceil(secs - t)); if (left !== shown) { shown = left; num.textContent = left; } if (run === q && !q.quick) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
    q.clean = () => { cancelAnimationFrame(raf); before.back(); light.gone(); done(); };
    await q.wait(secs * 1000); cancelAnimationFrame(raf); num.textContent = q.quick ? shown : 0; if (dead) return; q.calm();
    /* time is up: the street says so, politely, and everything falls */
    S.wake(); S.chime(true); line.classList.remove('there'); dark.classList.remove('there'); speak(T.end[L]); over.classList.add('falls'); S.drop(0); const t1 = performance.now(), fall = now => { const t = (now - t1) / 1000; r.draw(calm() ? t * 60 : r.H * (t * .4 + t * t * 1.5), 1 + Math.min(2, t * 2)); if (t < 1.7 && !dead) requestAnimationFrame(fall); }; requestAnimationFrame(fall);
    before.back(); light.rest(q); over.classList.add('ends'); await q.wait(2900); if (dead) return; over.classList.remove('there'); await new Promise(r2 => setTimeout(r2, calm() ? 0 : 450)); if (!dead) done(); function done() { f2(); dark.remove(); over.remove(); removeEventListener('keydown', keys, true); run = null; stage.leave('silence'); tell('silence', { on: false }); back?.isConnected && back.focus?.({ preventScroll: true }); }
  }
  return { setLang(l) { L = zh(l) ? 1 : 0; text(); }, buy, unmount() { dead = true; const q = run; q?.clean?.(); q?.end(); free(); win.remove(); } };
}

return { get mount() { return mount; } };
})();
/* debt/debt.js */
M["debt/debt.js"] = (() => {
// DEBT. Where other pages ask about cookies, the arm rental says good evening. It goes away politely and never comes twice.
// mount(element, { lang, depth, data }) -> { setLang, setDepth, show, unmount }
// data (all of it may be missing): after = ms until it comes (5000; 0 = only by show()), always = true for trying it out, stay = ms until it leaves by itself (30000)
const { el, css, calm, clauses, follow, zh, rnd, tell, stage } = M["lib/base.js"];
const S = M["lib/sound.js"];

const T = {
  from: ['Arm rental', '手臂租赁'], hello: ['Good evening! Forty-one days overdue.', '晚上好！您已逾期四十一天。'], due: ['DUE', '应还'], later: ['Pay later', '以后再付'], excuse: ["Isn’t that an advert?", "这不就是广告吗"], small: ["No cookies on this page. Only this.", "本页没有广告，只有这个。"],
  a: { later: ['Wonderful! Forty-two days tomorrow. Sleep well.', '太好了！明天就是第四十二天。祝您睡个好觉。'], advert: ['It is! The whole street has them. Please enjoy this free sample.', '没错！满大街都是。请享用本次免费试用。'], gone: ['No answer. We quite understand. Good night.', '无人应答。我们完全理解。晚安。'] },
  deep: ['Night 1, second 27: the rental says this out of Sunday’s wrist, and his steel fingers open by themselves. That sentence is ours. What he made of it five seconds later is his: “That’s an advert, the whole street has them!”', '第一夜第 27 秒，租赁公司从 Sunday 的手腕里说出这句话，他的钢手指自己弹开了。这句话是我们写的。五秒后他怎么圆，是他自己的：“那声音是广告，满大街都是！”']
};
const KEY = 'play.debt', known = () => { try { return !!localStorage.getItem(KEY); } catch { return false; } }, note = () => { try { localStorage.setItem(KEY, '1'); } catch { } };

function mount(element, opt = {}) {
  const D = opt.data || {}; let L = zh(opt.lang) ? 1 : 0, deep = opt.depth === 'deep', dead = false, there = false, said = '', sum = 8200, t = 0, t2 = 0;
  const from = el('p.db-from'), hello = el('h2.db-hello'), num = el('b.db-num'), due = el('span.db-due'), b1 = el('button.db-later', { type: 'button', on: { click: () => answer('later') } }), b2 = el('button.db-advert', { type: 'button', on: { click: () => answer('advert') } }), small = el('small.db-small'), say = el('p.db-say', { role: 'status' }), more = el('p.db-deep');
  const box = el('aside.db', { 'data-pl': 'debt' }, el('div.db-plate', {}, from, hello, el('p.db-sum', {}, num, due)), el('div.db-do', {}, b1, b2), small, say, more), free = follow(box);
  const n = v => v.toLocaleString('en-US'), text = () => { box.lang = L ? 'zh-CN' : 'en'; box.setAttribute('aria-label', T.from[L]); from.textContent = T.from[L]; hello.replaceChildren(...clauses(T.hello[L], L, true)); num.textContent = n(sum); due.textContent = T.due[L]; b1.textContent = T.later[L]; b2.textContent = T.excuse[L]; small.textContent = T.small[L]; say.replaceChildren(...(said ? clauses(T.a[said][L], L, true) : [])); more.textContent = deep && said ? T.deep[L] : ''; };
  const room = () => document.documentElement.style.setProperty('--play-bottom', there && innerWidth < 760 ? box.offsetHeight + 14 + 'px' : '0px');
  css(new URL('debt.css', new URL("play/debt/debt.js", ROOT).href)).then(() => { if (!dead && D.after !== 0 && (D.always || !known())) t = setTimeout(show, D.after ?? 5000); });

  function show() { clearTimeout(t); if (dead || there) return; if (stage.busy || document.hidden) { t = setTimeout(show, 3000); return; } there = true; note(); text(); document.body.append(box); void box.offsetWidth; box.classList.add('there'); room(); if (S.ok()) S.chime(); tell('debt', { on: true }); t = setTimeout(() => answer('gone'), D.stay ?? 30000); }
  function answer(k) {
    if (said) return; clearTimeout(t); said = k; if (k !== 'gone') { S.wake(); S.chime(k === 'later'); } box.classList.add('db-said', 'db-is-' + k); text(); room();
    if (k === 'later') { let i = 0; const up = () => { if (i++ >= 41 || dead) return; sum++; num.textContent = n(sum); if (i % 2) S.key(); t2 = setTimeout(up, 34 + i); }; t2 = setTimeout(up, 350); }          // a day costs one more
    if (k === 'advert') adverts(); t = setTimeout(leave, k === 'gone' ? 2600 : deep ? 14000 : 4600);
  }
  /** the whole street has them */
  function adverts() {
    const all = el('div.db-all', { 'data-pl': 'debt', 'aria-hidden': 'true' }), N = innerWidth < 700 ? 9 : 16; for (let i = 0; i < N; i++) { const a = el('i', { style: { left: (i % 3 + .5) * 33.300 + rnd(-13, 13) + '%', top: (Math.floor(i / 3) + .5) * (300 / N) + rnd(-7, 7) + '%', '--r': rnd(-13, 13) + 'deg', '--s': rnd(.72, 1.25) } }, el('b', { text: '8,200' }), T.due[L]); all.append(a);
      const at = 120 + i * 62, on = `translate(-50%,-50%) rotate(var(--r)) scale(var(--s))`; if (calm()) a.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 3400, delay: at, fill: 'both' }); else { a.animate([{ transform: on + ' scale(1.7)', opacity: 0 }, { transform: on, opacity: 1 }], { duration: 130, delay: at, fill: 'both', easing: 'cubic-bezier(.2,.9,.2,1)' }); a.animate([{ transform: on }, { transform: `translate(-50%,120vh) rotate(${rnd(-70, 70)}deg) scale(var(--s))` }], { duration: rnd(620, 950), delay: 2350 + rnd(500), fill: 'forwards', easing: 'cubic-bezier(.5,0,.9,.5)' }); } setTimeout(() => S.thud(), at); }
    document.body.append(all); setTimeout(() => all.remove(), 4300);
  }
  function leave() { there = false; box.classList.remove('there'); room(); setTimeout(() => box.remove(), 600); tell('debt', { on: false }); }
  return { setLang(l) { L = zh(l) ? 1 : 0; text(); room(); }, setDepth(d) { deep = d === 'deep'; text(); room(); }, /** now */ show, unmount() { dead = true; clearTimeout(t); clearTimeout(t2); there = false; room(); free(); box.remove(); document.querySelectorAll('.db-all').forEach(x => x.remove()); } };
}

return { get mount() { return mount; } };
})();
window.PLAY = Object.fromEntries(["heads", "client", "pickup", "silence", "debt"].map(n => [n, M[n + '/' + n + '.js']])); })();
