/* One part of this page inside another page. One script, one call:
     <script src="ring/embed.js"></script>
     RingPart(document.querySelector('#here'), { part: 'stage', night: 'n01', t: 100, who: 'girl', lang: 'zh' })
   part: stage | program | four | six | numbers. The rest is optional: night, t (second), who, n (which program), lang, depth, hold, height.
   Gives back { frame, lang('en'|'zh'), go({ night, t, who, n }), play(), stop() }. */
(() => {
  'use strict';
  const base = (document.currentScript && document.currentScript.src || 'ring/embed.js').replace(/embed\.js.*$/, ''), GROW = { four: 1, six: 1, numbers: 1 };
  window.RingPart = (el, o) => {
    const f = document.createElement('iframe'), q = new URLSearchParams(), part = (o = o || {}).part || 'stage', say = m => { try { f.contentWindow.postMessage(Object.assign({ ring: 1 }, m), '*'); } catch { } };
    q.set('only', part); for (const k of ['night', 't', 'who', 'n', 'lang', 'depth', 'hold']) if (o[k] !== undefined && o[k] !== false && o[k] !== null) q.set(k, o[k] === true ? '1' : o[k]);
    f.src = base + 'index.html?' + q; f.loading = o.now ? 'eager' : 'lazy'; f.title = o.title || 'Let it ring'; f.allow = 'autoplay; fullscreen'; f.style.cssText = 'display:block;width:100%;border:0;background:#07060A;height:' + (o.height || (GROW[part] ? '600px' : '100%'));
    if (GROW[part] && !o.height) addEventListener('message', e => { if (e.source === f.contentWindow && e.data && e.data.ringheight) f.style.height = e.data.ringheight + 'px'; });
    el.append(f); return { frame: f, lang: lang => say({ lang }), go: w => say({ go: w }), play: () => say({ play: 1 }), stop: () => say({ stop: 1 }) };
  };
})();
