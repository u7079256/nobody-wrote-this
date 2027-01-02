/* One part of the ring room inside another page: an iframe that behaves. One script, one call.

   THE STAGE ON THE MAIN PAGE
     <div id="stage"></div>                                          (no height of its own, no overflow: the stage brings its height along)
     <script src="ring/embed.js"></script>
     const stage = RingPart(document.querySelector('#stage'), { part: 'stage', night: 'n01', mode: 'inside', auto: 1, lang: 'en',
       on: (what, value) => { ... } });

   What it does by itself: it is fetched when it comes near (nothing before), stands there with its first second, runs without sound when it is in sight, stops when it is not; wheel and finger go on moving the page; its height follows the window and the switch. Its own head holds the switch
   "Just the video / With map and thoughts", its own bar holds play, the line of the night, programs, speed, sound (if there is some) and full screen: the page puts none of these beside it. It begins half a second before the first thing that happens in the night, in Noor's head.
   What was chosen at the switch by hand is kept (localStorage nwt-stage) and wins over mode.

   ORDERS  stage.go({ night: 'n03' })      another night: from its good second, whoever is chosen stays chosen, and it runs. Also { t: 101 }, { who: 'big' | '' }, or all three
           stage.mode('plain' | 'inside')  as if by the switch, but not kept
           stage.lang('en' | 'zh')         stage.play()   stage.stop()   stage.full()
           stage.href()                    the address of the same night, second and head in the large room, for the one quiet link: a.onclick = () => { a.href = stage.href(); }
   NEWS    on('night', 'n03')  a night has come onto the stage (mark its picture)      on('mode', 'plain')      on('ready')      on('height', 838)
   n07 is the night with the ending: ask for it only after "I have watched it".

   OPTIONS part: stage | program | four | six | numbers. night, t (second), who (girl big medic v shift red), n (which program), lang, mode, auto (0: it stands still until somebody presses), hold (the same), height (a fixed one, CSS), now (fetch it at once), title.
   Gives back { frame, go, mode, lang, play, stop, full, href }. */
(() => {
  'use strict';
  const base = (document.currentScript && document.currentScript.src || 'ring/embed.js').replace(/embed\.js.*$/, ''), GROW = { four: 1, six: 1, numbers: 1 }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  /* the height before the page inside has told it: the same sum as HIGH in js/page.js */
  const HIGH = (W, V, plain) => V < 560 && W > V * 1.15 ? clamp(V - 8, 300, 480) : W <= 760 ? Math.round(plain ? W * 9 / 16 + 182 : clamp(V - 100, W * 9 / 16 + 174 + 330, W * 9 / 16 + 174 + 440)) : Math.round(clamp(Math.min(W * .62, V - 62), 560, 1000));
  window.RingPart = (el, o) => {
    const f = document.createElement('iframe'), q = new URLSearchParams(), part = (o = o || {}).part || 'stage', stage = part === 'stage' && !o.height; let ready = 0, late = [], last = {}, kept; try { kept = localStorage.getItem('nwt-stage'); } catch { }
    const say = m => { if (!ready) { late.push(m); return; } try { f.contentWindow.postMessage(Object.assign({ ring: 1 }, m), '*'); } catch { } }, tell = (k, v) => { if (o.on) o.on(k, v); };
    q.set('only', part); for (const k of ['night', 't', 'who', 'n', 'lang', 'depth', 'mode', 'hold']) if (o[k] !== undefined && o[k] !== false && o[k] !== null) q.set(k, o[k] === true ? '1' : o[k]); if (o.auto === 0 || o.auto === false) q.set('hold', '1');
    let V = innerHeight, W = innerWidth; if (stage) q.set('vh', V);
    f.title = o.title || 'Let it ring'; f.allow = 'autoplay; fullscreen'; f.setAttribute('allowfullscreen', ''); f.style.cssText = 'display:block;width:100%;border:0;background:#04060C;color-scheme:dark;height:' + (o.height || (stage ? HIGH(el.clientWidth || W, V, (kept || o.mode) === 'plain') + 'px' : GROW[part] ? '600px' : '100%'));
    addEventListener('message', e => { const m = e.data; if (!m || e.source !== f.contentWindow) return; if (m.ringready) { ready = 1; el.classList.add('is-here'); const L = late; late = []; L.forEach(say); tell('ready'); } if (m.ringheight && !o.height) { f.style.height = m.ringheight + 'px'; tell('height', m.ringheight); stick(1); } if (m.ringnight) { last.night = m.ringnight; tell('night', m.ringnight); } if (m.ringmode) tell('mode', m.ringmode); if (m.ringhand && stage) setTimeout(square, 30); });
    /* a telephone's own bars come and go while one scrolls: only another width, or a really other height, counts */
    if (stage) addEventListener('resize', () => { if (innerWidth === W && Math.abs(innerHeight - V) < 130) return; W = innerWidth; V = innerHeight; if (ready) say({ room: V }); });
    /* the bar with play and the line of the night is always in reach: while the stage reaches below the window it stands at the window's lower edge */
    const stick = again => { if (!stage || !ready) return; const q = f.getBoundingClientRect(), d = document.fullscreenElement || document.webkitFullscreenElement ? 0 : Math.max(0, Math.round(q.bottom - innerHeight)); if (q.top > innerHeight || d === last.over && !again) return; last.over = d; const l = live(); if (l && l.lift) l.lift(d); };
    /* somebody pressed the switch: the stage stands square in the window, so that the picture and its bar are both there */
    const square = () => { const top = el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0); if (Math.abs(top) > 24) scrollBy({ top, behavior: document.documentElement.dataset.motion === 'calm' || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' }); };
    if (stage) { addEventListener('scroll', () => stick(), { passive: true }); addEventListener('resize', () => setTimeout(stick, 200, 1)); document.addEventListener('fullscreenchange', () => setTimeout(stick, 60, 1)); setInterval(stick, 700); }
    const load = () => { if (!f.src) f.src = base + 'index.html?' + q; }; el.append(f);
    if (o.now || !window.IntersectionObserver) load(); else { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '700px 0px' }); io.observe(f); }
    const live = () => { try { return f.contentWindow.RINGPAGE.live; } catch { return null; } };
    return { frame: f, lang: lang => say({ lang }), go: go => { load(); say({ go }); }, mode: mode => say({ mode }), sound: () => say({ sound: 1 }), play: () => say({ play: 1 }), stop: () => say({ stop: 1 }), full: () => say({ full: 1 }),
      href: () => { const l = live(); return base + 'index.html#night=' + (l ? `${l.id}&t=${l.t.toFixed(1)}${l.who ? '&who=' + l.who : ''}${l.code ? '&code=1' : ''}` : o.night || 'n01'); } };
  };
})();
