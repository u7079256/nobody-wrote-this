/* the two rooms to read. A night: what is lit, one head alone, half minutes, a link to every second, the raw answers in the deep reading. The programs: whose, which night. */
(() => {
  document.addEventListener('click', e => { const b = e.target.closest('.more'); if (b) b.parentElement.classList.add('open'); const s = e.target.closest('.see'); if (s) s.parentElement.classList.toggle('open'); });
  const press = (bs, on) => bs.forEach(b => b.setAttribute('aria-pressed', String(on(b))));

  /* ---------- the programs ---------- */
  const whose = $$('[data-w]'), when = $$('[data-m]');
  if (whose.length) {
    let s = '', n = ''; const all = $('.progs').children;
    const show = () => { let c = 0; for (const p of all) { p.hidden = !!(s && p.dataset.s !== s) || !!(n && p.dataset.n !== n); c += !p.hidden; } $('#count').textContent = c; press(whose, b => b.dataset.w === s); press(when, b => b.dataset.m === n); };
    whose.forEach(b => b.onclick = () => { s = b.dataset.w; show(); }); when.forEach(b => b.onclick = () => { n = b.dataset.m; show(); });
    const q = new URLSearchParams(location.search); s = { gold: 'g', red: 'i' }[q.get('whose')] || ''; n = /^[1-4]$/.test(q.get('night') || '') ? q.get('night') : ''; if (s || n) show();
  }

  /* ---------- a night ---------- */
  const N = $('#night');
  if (!N) {                                                    // the cards: only the honest line in front of them
    const on = $('#on'), go = () => { document.body.classList.add('seen'); try { localStorage.setItem('nwt-seen', '1'); } catch { } const a = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (a) a.scrollIntoView({ block: 'start', behavior: 'instant' }); };
    if (on) { on.onclick = () => { go(); if (location.hash.length < 2) $('#read').scrollIntoView({ block: 'start', behavior: STREET.calm ? 'instant' : 'smooth' }); }; let s = false; try { s = localStorage.getItem('nwt-seen') === '1'; } catch { } if (s) go(); }
    return;
  }
  const body = document.body, secs = +N.dataset.secs, M = $$('.m[id]', N), T = M.map(m => +m.id.slice(1)), S = $$('.half', N), now = $('#now'), marks = $$('.ruler a'), KEY = 'nwt-seen';
  const kinds = $$('.kinds button'), ALL = 'abcdeg', heads = $$('[data-one]'), offs = $$('[data-off]'); let lit = ALL, one = '', here = 0, asked = false;
  const at = t => { let i = 0, j = T.length - 1; while (i < j) { const h = (i + j + 1) >> 1; if (T[h] <= t + .051) i = h; else j = h - 1; } return i; };
  const there = m => m && !m.hidden && (STREET.deep || !m.classList.contains('dp'));
  const near = t => { const i = at(t); if (there(M[i])) return M[i]; for (let k = 1; k < M.length; k++) { if (there(M[i + k])) return M[i + k]; if (there(M[i - k])) return M[i - k]; } return M[i]; };
  function go(t, ring) {
    const m = near(t), to = () => m.scrollIntoView({ block: 'start', behavior: 'instant' }); to(); requestAnimationFrame(() => { to(); setTimeout(() => { to(); place(); }, 90); });
    if (ring) { m.classList.remove('hit'); void m.offsetWidth; m.classList.add('hit'); setTimeout(() => m.classList.remove('hit'), 1800); }
  }
  const fromHash = () => { const m = /^#t([\d.]+)$/.exec(location.hash); return m ? +m[1] : null; };

  /* the honest line first; whoever says yes is not asked again */
  function enter(first) {
    body.classList.add('seen'); try { localStorage.setItem(KEY, '1'); } catch { } if (one) sift(); if (STREET.deep) raw();
    const t = fromHash(); if (t !== null) go(t, true); else if (first) $('#read').scrollIntoView({ block: 'start', behavior: STREET.calm ? 'instant' : 'smooth' }); place();
  }

  /* what is lit: the first press leaves only that one, further ones add or take away, nothing left means everything */
  const kind = r => { const c = r.classList; return c.contains('raw') ? 'g' : c.contains('f') ? 'e' : c[0]; };
  const mine = r => { if (!one) return true; const p = r.dataset.p; return p !== undefined ? p.includes(one) || !p : r.classList.contains(one); };
  function sift() {
    for (const m of M) {
      let any = false;
      for (const d of m.children) if (d.tagName === 'DIV') for (const r of d.children) { const ok = lit.includes(kind(r)) && mine(r); r.hidden = !ok; if (ok && (STREET.deep || !r.classList.contains('dp'))) any = true; if (r.classList.contains('raw')) r.open = lit === 'g'; }
      m.hidden = !any;
    }
    press(kinds, b => lit.includes(b.dataset.k)); press(heads, b => b.dataset.one === one); offs.forEach(b => b.hidden = b.dataset.off !== one); if (scrollY > innerHeight * .8) go(here, false);
  }
  kinds.forEach(b => b.onclick = () => {
    const k = b.dataset.k, full = STREET.deep ? ALL : ALL.replace('g', ''), cur = lit === ALL ? full : lit; let next = cur === full ? k : cur.includes(k) ? cur.replace(k, '') : cur + k;
    if (!next || [...full].every(x => next.includes(x))) next = ALL; lit = next; sift();
  });
  heads.forEach(b => b.onclick = () => { one = b.dataset.one === one ? '' : b.dataset.one; sift(); });
  offs.forEach(b => b.onclick = () => { one = ''; sift(); });
  /* a name in the record is a button too: only that head */
  N.addEventListener('click', e => { const b = e.target.closest('.m .us b'); if (!b || e.target.closest('summary,a,button')) return; const c = [...b.parentElement.classList].slice(1).find(x => /^[nstvgi]$/.test(x)); if (c) { one = one === c ? '' : c; here = +b.closest('.m').id.slice(1); sift(); go(here, false); } });

  /* where one is */
  function place() {
    asked = false; if (!body.classList.contains('seen')) return; const line = 130 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--second')) || 0); let s = S[0]; for (const x of S) { if (x.getBoundingClientRect().top < line) s = x; else break; }
    let m = null; for (const x of s.children) { if (x.tagName !== 'DIV' || x.hidden) continue; const r = x.getBoundingClientRect(); if (r.height && r.bottom > line) { m = x; break; } }
    if (m) here = +m.id.slice(1); now.style.left = here / secs * 100 + '%'; marks.forEach((a, i) => a.classList.toggle('at', i === Math.floor(here / 30)));
  }
  addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(place); } }, { passive: true });
  function jump(e, el) {
    e.preventDefault(); if (!body.classList.contains('seen')) return; const r = el.getBoundingClientRect(), t = Math.max(0, Math.min(secs, (e.clientX - r.left) / r.width * secs));
    try { history.replaceState(null, '', '#t' + T[at(t)].toFixed(1)); } catch { } go(t, true);
  }
  $('.ruler').addEventListener('click', e => { if (e.detail) jump(e, $('.ruler')); }); $('.bigstrip').addEventListener('click', e => jump(e, $('.bigstrip')));
  addEventListener('hashchange', () => { const t = fromHash(); if (t !== null && body.classList.contains('seen')) go(t, true); });

  /* the raw answers come only when somebody wants the deep reading */
  let got = 0; const L = { n: ['Noor', 'Noor'], s: ['Sunday', 'Sunday'], t: ['Teague', 'Teague'], v: ['V', 'V'], g: ['Night Shift', '夜班'], i: ['the red one', '红的那个'] }, clock = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0');
  function raw() {
    if (got) return; got = 1; const s = document.createElement('script'); s.src = 'raw-' + N.dataset.n + '.js';
    s.onload = () => {
      for (const [t, w, f, k, x] of window.RAW) {
        const m = M[at(t)]; let u = $('.us', m); if (!u) { u = document.createElement('div'); u.className = 'us'; m.insertBefore(u, m.children[1] || null); } m.classList.remove('dp');
        const d = document.createElement('details'); d.className = 'raw dp ' + w; const h = document.createElement('summary'), b = document.createElement('b'), p = document.createElement('pre'), q = document.createElement('span');
        b.innerHTML = `<span class="en">${L[w][0]}</span><span class="zh">${L[w][1]}</span>`; const how = f !== null ? [`first word after ${f} s, whole after ${k} s`, `第一个字等了 ${f} 秒，${k} 秒答完`] : k !== null ? [`cut off after ${k} s`, `${k} 秒后被打断`] : ['the night ended first', '没答完，这一夜就结束了']; q.innerHTML = `<span class="en">asked at ${clock(t)}, ${how[0]}</span><span class="zh">${clock(t)} 提问，${how[1]}</span>`;
        h.append(b, q); p.textContent = x; if (/^code:\n/.test(x)) p.className = 'cd'; d.append(h, p); u.append(d);
      }
      sift();
    }; document.head.append(s);
  }
  const back = () => { const t = here; if (!STREET.deep && lit !== ALL) lit = lit.replace('g', '') || ALL; setTimeout(() => { if (STREET.deep && body.classList.contains('seen')) raw(); sift(); if (scrollY > innerHeight * .8) go(t, false); }, 0); };
  STREET.on('depth', back); STREET.on('lang', back);

  one = { noor: 'n', sunday: 's', teague: 't', v: 'v', shift: 'g', red: 'i' }[new URLSearchParams(location.search).get('head')] || '';
  $('#on').onclick = () => enter(true); let seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch { }
  if (seen || new URLSearchParams(location.search).has('seen')) enter(false);
})();
