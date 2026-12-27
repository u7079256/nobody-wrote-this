/* the two rooms to read. A night: what is lit, one head alone, half minutes, a link to every second, the raw record on demand. The programs: whose, which night. */
(() => {
  document.addEventListener('click', e => { const b = e.target.closest('.more'); if (b) b.parentElement.classList.add('open'); const s = e.target.closest('.see'); if (s) s.parentElement.classList.toggle('open'); });
  const press = (bs, on) => bs.forEach(b => b.setAttribute('aria-pressed', String(on(b))));

  /* a program in colours: what the language says, names, numbers, what is done, a note */
  const KW = new Set('def while for in if else elif not and or return break continue pass True False None is lambda'.split(' ')), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const paint = s => { let o = '', i = 0; const R = /(#[^\n]*)|('[^'\n]*'|"[^"\n]*")|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)\b(?=(\()?)/g; for (let m; (m = R.exec(s));) { const c = m[1] ? 'cc' : m[2] ? 'cs' : m[3] ? 'cn' : KW.has(m[4]) ? 'kw' : m[5] ? 'cf' : ''; o += esc(s.slice(i, m.index)) + (c ? `<span class="${c}">${esc(m[0])}</span>` : esc(m[0])); i = m.index + m[0].length; } return o + esc(s.slice(i)); };
  $$('pre.code:not(.told) code, .lines code').forEach(c => { if (!c.children.length) c.innerHTML = paint(c.textContent); });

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
  const body = document.body, secs = +N.dataset.secs, M = $$('.m[id]', N), T = M.map(m => +m.id.slice(1)), S = $$('.half', N), now = $('#now'), marks = $$('.ruler a'), KEY = 'nwt-seen', full = () => body.classList.contains('full');                     /* full: the raw record is open, every answer with its seconds and every line of the street */
  const kinds = $$('.kinds button'), ALL = 'abcde', heads = $$('[data-one]'), offs = $$('[data-off]'); let lit = ALL, one = '', here = 0, asked = false;
  const at = t => { let i = 0, j = T.length - 1; while (i < j) { const h = (i + j + 1) >> 1; if (T[h] <= t + .051) i = h; else j = h - 1; } return i; };
  const there = m => m && !m.hidden && (full() || !m.classList.contains('rw'));
  const near = t => { const i = at(t); if (there(M[i])) return M[i]; for (let k = 1; k < M.length; k++) { if (there(M[i + k])) return M[i + k]; if (there(M[i - k])) return M[i - k]; } return M[i]; };
  function go(t, ring) {
    const m = near(t), to = () => m.scrollIntoView({ block: 'start', behavior: 'instant' }); to(); requestAnimationFrame(() => { to(); setTimeout(() => { to(); place(); }, 90); });
    if (ring) { m.classList.remove('hit'); void m.offsetWidth; m.classList.add('hit'); setTimeout(() => m.classList.remove('hit'), 1800); }
  }
  const fromHash = () => { const m = /^#t([\d.]+)$/.exec(location.hash); return m ? +m[1] : null; };

  /* the honest line first; whoever says yes is not asked again */
  function enter(first) {
    body.classList.add('seen'); try { localStorage.setItem(KEY, '1'); } catch { } if (one || full()) sift(); if (full()) raw();
    const t = fromHash(); if (t !== null) go(t, true); else if (first) $('#read').scrollIntoView({ block: 'start', behavior: STREET.calm ? 'instant' : 'smooth' }); place();
  }

  /* what is lit: the first press leaves only that one, further ones add or take away, nothing left means everything */
  const kind = r => { const c = r.classList; return c.contains('raw') ? 'g' : c.contains('f') ? 'e' : c[0]; };
  const mine = r => { if (!one) return true; const p = r.dataset.p; return p !== undefined ? p.includes(one) || !p : r.classList.contains(one); };
  /* the way out of one head, at the foot: only while the row of the six is out of sight (in sight, that row says it and undoes it) */
  let row = false; const chip = () => offs.forEach(b => { b.hidden = row || b.dataset.off !== one; });
  if (window.IntersectionObserver) new IntersectionObserver(E => { row = E[E.length - 1].isIntersecting; chip(); }).observe($('.heads'));
  function sift() {
    for (const m of M) {
      let any = false;
      for (const d of m.children) if (d.tagName === 'DIV') for (const r of d.children) { const g = kind(r) === 'g', ok = (g ? full() : lit.includes(kind(r))) && mine(r); r.hidden = !ok; if (ok && (full() || !r.classList.contains('rw'))) any = true; }
      m.hidden = !any;
    }
    press(kinds, b => b.dataset.k === 'g' ? full() : lit.includes(b.dataset.k)); press(heads, b => b.dataset.one === one); chip(); if (scrollY > innerHeight * .8) go(here, false);
  }
  kinds.forEach(b => b.onclick = () => {
    const k = b.dataset.k; if (k === 'g') { const t = here; body.classList.toggle('full'); if (full()) raw(); sift(); if (scrollY > innerHeight * .8) go(t, false); return; }
    let next = lit === ALL ? k : lit.includes(k) ? lit.replace(k, '') : lit + k; if (!next || [...ALL].every(x => next.includes(x))) next = ALL; lit = next; sift();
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

  /* the raw answers come only when somebody asks for them */
  let got = 0; const L = { n: ['Noor', 'Noor'], s: ['Sunday', 'Sunday'], t: ['Teague', 'Teague'], v: ['V', 'V'], g: ['Night Shift', '夜班'], i: ['the red one', '红的那个'] }, clock = t => Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0');
  function raw() {
    if (got) return; got = 1; const s = document.createElement('script'); s.src = 'raw-' + N.dataset.n + '.js';
    s.onload = () => {
      for (const [t, w, f, k, x] of window.RAW) {
        const m = M[at(t)]; let u = $('.us', m); if (!u) { u = document.createElement('div'); u.className = 'us'; m.insertBefore(u, m.children[1] || null); } m.classList.remove('rw');
        const d = document.createElement('details'); d.className = 'raw rw ' + w; const h = document.createElement('summary'), b = document.createElement('b'), p = document.createElement('pre'), q = document.createElement('span');
        b.innerHTML = `<span class="en">${L[w][0]}</span><span class="zh">${L[w][1]}</span>`; const how = f !== null ? [`first word after ${f} s, whole after ${k} s`, `第一个字等了 ${f} 秒，${k} 秒答完`] : k !== null ? [`cut off after ${k} s`, `${k} 秒后被打断`] : ['the night ended first', '没答完，这一夜就结束了']; q.innerHTML = `<span class="en">asked at ${clock(t)}, ${how[0]}</span><span class="zh">${clock(t)} 提问，${how[1]}</span>`;
        h.append(b, q); p.textContent = x; if (/^code:\n/.test(x)) p.className = 'cd'; d.append(h, p); u.append(d);
      }
      sift();
    }; document.head.append(s);
  }
  STREET.on('lang', () => { const t = here; setTimeout(() => { sift(); if (scrollY > innerHeight * .8) go(t, false); }, 0); });

  one = { noor: 'n', sunday: 's', teague: 't', v: 'v', shift: 'g', red: 'i' }[new URLSearchParams(location.search).get('head')] || '';
  $('#on').onclick = () => enter(true); let seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch { }
  if (new URLSearchParams(location.search).has('raw')) body.classList.add('full'); if (seen || new URLSearchParams(location.search).has('seen')) enter(false);
})();
