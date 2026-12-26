/* the technical room: the contents know where one is; one answer runs as fast as it came; the seconds can be read off */
(() => {
  /* ---------- contents ---------- */
  const toc = $('#toc'), A = $$('a', toc), S = A.map(a => document.getElementById(a.hash.slice(1))); let now = -1, tick = 0;
  const where = () => {
    tick = 0; const line = innerHeight * .36; let k = -1; S.forEach((s, i) => { if (s && s.getBoundingClientRect().top < line) k = i; });
    if (scrollY + innerHeight > H.scrollHeight - 60) k = A.length - 1; if (k === now) return; now = k;
    A.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const a = A[k], b = $('div', toc); if (a) b.scrollTo({ left: a.offsetLeft - b.clientWidth / 2 + a.offsetWidth / 2, behavior: STREET.calm ? 'auto' : 'smooth' });
  };
  addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(where); }, { passive: true }); addEventListener('resize', where); where();

  /* ---------- one answer: five seconds are five seconds ---------- */
  const wf = $('#wf'); if (wf) {
    const R = $$('li', wf), T0 = +wf.dataset.from, T1 = +wf.dataset.to; let t0 = 0, on = false, been = false;
    const step = n => { if (!on) return; const t = T0 + (n - t0) / 1000; wf.style.setProperty('--now', Math.min(100, Math.max(0, (t - T0) / (T1 - T0) * 100)) + '%'); R.forEach(r => r.classList.toggle('on', t >= +r.dataset.t)); if (t < T1 + .4) requestAnimationFrame(step); else { on = false; wf.classList.remove('runs'); } };
    const go = () => { t0 = performance.now() + 250; R.forEach(r => r.classList.remove('on')); if (!on) { on = true; wf.classList.add('runs'); requestAnimationFrame(step); } };
    $('.again', wf).onclick = go; new IntersectionObserver(([e], o) => { if (!e.isIntersecting || been) return; been = true; o.disconnect(); if (!STREET.calm) setTimeout(go, 500); }, { threshold: innerWidth < 760 ? .3 : .5 }).observe(wf);
  }

  /* ---------- how long it takes: press or point at a column, or go with the arrow keys ---------- */
  const box = $('.secs'), tip = box && $('.tip', box); if (box) $$('li', box).forEach(li => {
    const [b, n] = JSON.parse(li.dataset.b), all = +li.dataset.n, plot = $('.plot', li), hov = $('.hov', li); let k = n.indexOf(Math.max(...n));
    const show = i => {
      k = Math.max(0, Math.min(n.length - 1, i)); hov.hidden = tip.hidden = false; hov.style.left = k / n.length * 100 + '%'; hov.style.width = 100 / n.length + '%'; const f = x => x.toFixed(1), part = n[k] / all;
      tip.textContent = tip.dataset[STREET.zh ? 'zh' : 'en'].replace('{a}', f(k * b)).replace('{b}', f((k + 1) * b)).replace('{n}', n[k]).replace('{p}', n[k] && part < .01 ? '<1' : Math.round(part * 100));
      const r = plot.getBoundingClientRect(), q = box.getBoundingClientRect(), x = r.left - q.left + (k + .5) / n.length * r.width; tip.style.left = Math.min(q.width - tip.offsetWidth - 8, Math.max(8, x + 12)) + 'px'; tip.style.top = r.top - q.top - tip.offsetHeight + 14 + 'px';
    };
    const near = e => { const r = plot.getBoundingClientRect(); let i = Math.floor((e.clientX - r.left) / r.width * n.length); for (let d = 0; d < n.length; d++) { if (n[i + d]) { i += d; break; } if (n[i - d]) { i -= d; break; } } show(i); }, off = () => { hov.hidden = tip.hidden = true; };
    plot.addEventListener('pointermove', near); plot.addEventListener('pointerdown', near); plot.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') off(); });
    li.addEventListener('focus', () => { if (li.matches(':focus-visible')) show(k); }); li.addEventListener('blur', off);
    li.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); let i = k + d; while (i > 0 && i < n.length - 1 && !n[i]) i += d; if (n[i]) show(i); });
  });

  /* a program in colours: what the language says, names, numbers, what is done, a note */
  const KW = new Set('def while for in if else elif not and or return break continue pass True False None is lambda'.split(' ')), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const paint = s => { let o = '', i = 0; const R = /(#[^\n]*)|('[^'\n]*'|"[^"\n]*")|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)\b(?=(\()?)/g; for (let m; (m = R.exec(s));) { const c = m[1] ? 'cc' : m[2] ? 'cs' : m[3] ? 'cn' : KW.has(m[4]) ? 'kw' : m[5] ? 'cf' : ''; o += esc(s.slice(i, m.index)) + (c ? `<span class="${c}">${esc(m[0])}</span>` : esc(m[0])); i = m.index + m[0].length; } return o + esc(s.slice(i)); };
  $$('.src code').forEach(c => { c.innerHTML = paint(c.textContent); });

  /* whoever has seen the ending on the first page sees here, too, what belongs behind it */
  try { if (localStorage.getItem('nwt-seen')) $$('[data-after]').forEach(e => { e.hidden = false; }); } catch { }
})();
