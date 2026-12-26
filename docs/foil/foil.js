/* foil.js: stickers and cards of holographic vinyl. No libraries.

   Foil.sticker(el, {src, shine, alt, size})        a sticker inside el that shines, lifts its corner under the pointer
       -> {el, canvas, peel(k, dx, dy), bend(x, y), redraw(), destroy()}
   Foil.card(el, {front, back, shine, backShine, alt, backAlt})   a card that leans to the pointer and turns over with a tap
       -> {el, flip(), side(), set({front, back, shine}), destroy()}
   Foil.wall(el, {sheet, items, store, sound, say}) a wall to stick them on: peel, drag, stick, turn, scale, throw away
                                                    anywhere: true = they stick wherever the hand leaves them on the page, also beside the wall; the sheet lies at the top of it
       -> {add(id, x, y), clear(), count(), destroy()}
   Foil.tilt.state() / Foil.tilt.ask()              "off" | "ask" | "on"; ask() must be called from a tap (some telephones want that)

   How it is drawn: ONE hidden WebGL context paints each sticker, the result is copied into the sticker's own small canvas.
   So there may be any number of them, they scroll with the page, and only what is visible and changed is painted.
   Without WebGL (or if a picture may not be read) the picture itself stands there with a plain CSS shine. */
(function (root) {
  'use strict';
  var PI = Math.PI, doc = document;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function now() { return performance.now(); }
  function each(o, f) { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) f(k, o[k]); }
  function make(tag, cls, up) { var e = doc.createElement(tag); if (cls) e.className = cls; if (up) up.appendChild(e); return e; }
  var less = root.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function still() { return Foil.motion === 'calm' || (Foil.motion !== 'full' && less.matches); }          // still: nothing moves by itself; what the hand moves goes on moving
  var Q = { dpr: 2, skip: 1, sum: 0, frames: 0, ms: 0, was: null, rest: 0 };   // quality: falls by itself when the frames get long, and only if that helps

  // ------------------------------------------------------------------ the light: pointer, finger, tilt; a slow drift when nobody moves
  var L = { px: null, py: null, sx: 0, sy: 0, tx: 0, ty: 0, gx: 0, gy: 0, bx: null, by: null, on: false, last: -1e9, born: now(), vx: 0, vy: 0 };
  function point(e) { L.px = e.clientX; L.py = e.clientY; if (L.sx === 0 && L.sy === 0) { L.sx = L.px; L.sy = L.py; } L.last = now(); wake(); }
  addEventListener('pointermove', point, { passive: true }); addEventListener('pointerdown', function (e) { doc.documentElement.classList.remove('foil-keys'); point(e); }, { passive: true, capture: true });
  addEventListener('keydown', function (e) { if (!e.metaKey && !e.ctrlKey && !e.altKey) doc.documentElement.classList.add('foil-keys'); }, true);
  function tilted(e) {
    if (e.gamma == null) return;
    var g = clamp(e.gamma, -80, 80), b = clamp(e.beta, -90, 90), o = (screen.orientation && screen.orientation.angle) || root.orientation || 0, x = g, y = b;
    if (o === 90) { x = b; y = -g; } else if (o === -90 || o === 270) { x = -b; y = g; }
    if (L.bx == null) { L.bx = x; L.by = y; }
    L.bx += (x - L.bx) * .004; L.by += (y - L.by) * .004;                       // however the telephone is held: that is the middle, after a while
    L.gx = clamp((x - L.bx) / 24, -1.5, 1.5); L.gy = clamp((y - L.by) / 24, -1.5, 1.5); if (!L.on) { L.on = true; tilt.changed(); } L.last = now(); wake();
  }
  var DOE = root.DeviceOrientationEvent, tilt = {
    changed: function () {},
    state: function () { return L.on ? 'on' : DOE && typeof DOE.requestPermission === 'function' ? 'ask' : 'off'; },
    ask: function () { return DOE && DOE.requestPermission ? DOE.requestPermission().then(function (r) { if (r === 'granted') addEventListener('deviceorientation', tilted, { passive: true }); return r === 'granted'; }, function () { return false; }) : Promise.resolve(false); }
  };
  if (DOE && !DOE.requestPermission) addEventListener('deviceorientation', tilted, { passive: true });

  // ------------------------------------------------------------------ the painter
  var VS = 'attribute vec2 a;varying vec2 vP;uniform vec2 uFrom,uSize;void main(){vP=uFrom+(a*vec2(.5,-.5)+.5)*uSize;gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;varying vec2 vP;uniform sampler2D uArt,uShine,uSoft;',
    'uniform vec2 uE,uD,uT,uSh,uBend,uCut;uniform float uL,uR,uLift,uPx,uAsp,uGain,uCard,uShadow,uFlash;',
    '#define PI 3.14159265',
    'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'vec3 rainbow(float x){vec3 c=.5+.5*cos(6.28318*(x+vec3(0.,.34,.68)));return c*c*(3.-2.*c);}',
    // how much of the sticker lies at p
    'float al(vec2 p){vec2 q=vec2(p.x,p.y/uAsp);float in_=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);return in_*smoothstep(uCut.x,uCut.y,texture2D(uArt,q).a);}',
    // the same, out of focus: a copy of 48 pixels, read smoothly; shadows are made of it
    'float sl(vec2 p){vec2 q=vec2(p.x,p.y/uAsp)*42.+3.5;vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return texture2D(uSoft,(i+f-.5)/48.).a;}',
    'float soft(vec2 p){if(uL<=0.)return sl(p);float t=dot(p-uE,uD);if(t>=uL)return max(sl(p),sl(p+uD*(2.*uL-PI*uR-2.*t)));',
    ' if(t>uL-uR){float th=asin(clamp((uL-t)/uR,0.,1.));return max(sl(p+uD*(uL-uR*th-t)),sl(p+uD*(uL-uR*(PI-th)-t)))*clamp((t-uL+uR)/(uR*.35),0.,1.);}return 0.;}',
    'float cover(vec2 p){if(uL<=0.)return al(p);float t=dot(p-uE,uD);if(t>=uL)return max(al(p),al(p+uD*(2.*uL-PI*uR-2.*t)));',
    ' if(t>uL-uR){float th=asin(clamp((uL-t)/uR,0.,1.));return max(al(p+uD*(uL-uR*th-t)),al(p+uD*(uL-uR*(PI-th)-t)));}return 0.;}',
    // the printed side: art, and foil where the shine map says so. n = how the light meets it here
    'vec4 front(vec2 p,vec2 n){vec2 q=vec2(p.x,p.y/uAsp);vec4 c=texture2D(uArt,q);float a=al(p);if(a<=0.)return vec4(0.);',
    ' vec3 col=c.rgb/max(c.a,.02);float m=texture2D(uShine,q).r*uGain;vec2 u=p-vec2(.5,.5*uAsp);n+=uBend*dot(u,uBend)*2.2;',
    ' float ang=dot(n,vec2(.92,.62));float sw=dot(u,vec2(.80,.60));',
    ' float wob=.10*sin(6.28318*(u.x*1.4-u.y*.9)+ang*2.1);',
    ' vec3 rb=rainbow(sw*1.25+ang*1.05+wob);',                                                            // the colours a grating throws, and how they walk
    ' float b1=pow(max(1e-4,.5+.5*cos(6.28318*(sw*1.35-ang*.95+wob*.6))),2.4);',                                     // broad bands of light
    ' float b2=pow(max(1e-4,.5+.5*cos(6.28318*(dot(u,vec2(-.55,.83))*2.1+ang*1.3))),5.);',
    ' float lum=dot(col,vec3(.30,.59,.11));',
    ' col=mix(col,col*(.74+.62*b1),m*.7);',                                                                // metal: light and dark change places
    ' vec3 holo=rb*(.16+.62*b1+.42*b2)*m*(.34+.66*lum);',
    ' col=1.-(1.-col)*(1.-clamp(holo,0.,1.)*.92);',
    // the grain is rain: slanted drops, each with its own angle to the light
    ' vec2 r=vec2(p.x*58.+p.y*9.,p.y*9.);float k=floor(r.x);r.y+=h1(vec2(k,3.))*17.;vec2 ce=vec2(k,floor(r.y));vec2 f=fract(r);float h=h1(ce+7.);',
    ' float drop=smoothstep(.10,.42,f.x)*(1.-smoothstep(.58,.90,f.x))*smoothstep(.02,.20,f.y)*(1.-smoothstep(.45,1.,f.y));',
    ' float gl=pow(max(1e-4,cos(6.28318*(h+n.x*(.9+h)+n.y*(1.6-h)))),14.);col+=rainbow(h*1.7+ang*.6)*drop*gl*m*(.30+.45*lum);',
    // and dust
    ' vec2 d=floor(p*230.);float hd=h1(d+1.7);float dust=step(.80,hd)*pow(max(1e-4,cos(6.28318*(hd*53.+n.x*2.3-n.y*1.9))),40.);col+=mix(vec3(1.),rainbow(hd*9.),.45)*dust*m*.85;',
    // one streak of light over everything that is glossy, thin brother beside it
    ' float s=dot(u,vec2(.83,-.56))-n.x*.62+n.y*.34;float st=exp(-s*s/.0060)+.55*exp(-(s-.135)*(s-.135)/.00035);col+=st*(.05+.30*m)*(.55+.45*lum)*vec3(1.,.985,.95);',
    ' col+=uFlash*(.10+.55*m)*vec3(1.,.96,.88);',
    // the cut edge: vinyl has a thickness
    ' if(uCard<.5){vec2 e=normalize(vec2(-.6,-.8)+n*.5)*uPx*1.6;float ed=al(p-e)-al(p+e);col+=ed*.20;}',
    ' return vec4(clamp(col,0.,1.)*a,a);}',
    // the grey side: paper and glue, a breath of the picture shows through
    'vec4 back(vec2 p,float th){float a=al(p);if(a<=0.)return vec4(0.);vec2 q=vec2(p.x,p.y/uAsp);vec4 c=texture2D(uArt,q);float z=-cos(th);',
    ' float sh=.50+.44*z+.20*exp(-(th-2.25)*(th-2.25)/.06);vec3 col=vec3(.835,.826,.80)*sh;col*=1.-.10*(1.-dot(c.rgb,vec3(.333))/max(c.a,.02))*z;',
    ' col+=(h1(floor(p*420.))-.5)*.035;vec2 e=uD*uPx*2.;float rim=1.-min(al(p-e*1.4),al(p+e*1.4));col+=rim*.16;return vec4(clamp(col,0.,1.)*a,a);}',
    'vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}',
    'void main(){vec2 p=vP;vec4 o=vec4(0.);',
    ' if(uShadow>0.){vec2 so=uSh*(.006+uLift*.075);float bl=.007+uLift*.050;float s=0.;',
    '  if(uLift<.35){s=(cover(p-so)+cover(p-so+vec2(.75,-.6)*bl)+cover(p-so+vec2(-.6,.8)*bl)+cover(p-so-vec2(.8,.5)*bl))*.25;}',
    '  float far=smoothstep(0.,.35,uLift);if(far>0.)s=mix(s,(soft(p-so)+soft(p-so+vec2(.8,.3)*bl)+soft(p-so+vec2(-.7,.6)*bl)+soft(p-so-vec2(.1,.9)*bl))*.25,far);',
    '  o=vec4(0.,0.,0.,s*uShadow*mix(.80,.50,uLift));}',
    ' if(uL<=0.){gl_FragColor=over(front(p,uT),o);return;}',
    ' float t=dot(p-uE,uD);',
    ' if(t>=uL){vec4 f=front(p,uT);vec2 qs=p-uSh*uR*1.3-uD*uR*.5;float ts=dot(qs-uE,uD);float sh=0.;for(int i=0;i<3;i++){float j=(float(i)-1.)*uR*.8;sh+=sl(qs+uD*j+uD*(2.*uL-PI*uR-2.*(ts+j)));}',
    '  f.rgb*=1.-.17*sh-.30*exp(-(t-uL)/(uR*1.1))*step(.01,sh);o=over(f,o);',                              // the fold throws its shadow on what still sticks
    '  o=over(back(p+uD*(2.*uL-PI*uR-2.*t),PI),o);}',
    ' else if(t>uL-uR){float th=asin(clamp((uL-t)/uR,0.,1.));float aa=clamp((t-uL+uR)/uPx,0.,1.);',
    '  vec4 f=front(p+uD*(uL-uR*th-t),uT-uD*sin(th)*1.5);f.rgb*=1.-.45*sin(th);o=over(f*aa,o);',
    '  o=over(back(p+uD*(uL-uR*(PI-th)-t),PI-th)*aa,o);}',
    ' gl_FragColor=o;}'].join('\n');
  var G = null;
  function painter() {
    if (G !== null) return G;
    var c = make('canvas'), o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }, gl = null;
    c.width = c.height = 640;
    try { gl = Foil.noGL ? null : c.getContext('webgl2', o) || c.getContext('webgl', o); } catch (e) { gl = null; }
    if (!gl) return (G = false);
    G = { c: c, gl: gl, tex: {}, lost: false };
    if (!wire()) return (G = false);
    c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); G.lost = true; });
    c.addEventListener('webglcontextrestored', function () { G.lost = false; wire(); each(G.tex, function (k, t) { if (t.img) upload(t); }); all.forEach(function (i) { i.dirty = true; }); wake(); });
    return G;
  }
  function wire() {
    var gl = G.gl, p = gl.createProgram();
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn('foil', gl.getShaderInfoLog(x)); return null; } gl.attachShader(p, x); return x; }
    if (!sh(gl.VERTEX_SHADER, VS) || !sh(gl.FRAGMENT_SHADER, FS)) return false;
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    gl.useProgram(p); var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    G.u = {}; ['uFrom', 'uSize', 'uArt', 'uShine', 'uSoft', 'uE', 'uD', 'uT', 'uSh', 'uBend', 'uCut', 'uL', 'uR', 'uLift', 'uPx', 'uAsp', 'uGain', 'uCard', 'uShadow', 'uFlash'].forEach(function (n) { G.u[n] = gl.getUniformLocation(p, n); });
    gl.uniform1i(G.u.uArt, 0); gl.uniform1i(G.u.uShine, 1); gl.uniform1i(G.u.uSoft, 2); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); return true;
  }
  function asset(url) { var A = root.FOIL_ASSETS; if (!A || location.protocol !== 'file:') return url; var k = String(url).split('/').slice(-2).join('/'); return A[k] || url; }      // from a file on disk pictures may only be read out of foil_assets.js
  function picture(url) { return new Promise(function (ok, no) { var i = new Image(); if (/^https?:/.test(url) && url.indexOf(location.origin) !== 0) i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = no; i.src = asset(url); }); }
  function texture(url, w, grey) {                              // -> promise of {t, img, ow}; the picture is brought to the size it is shown at
    var k = url + '|' + w + (grey ? '|g' : ''); if (G.tex[k]) return G.tex[k].ready;
    var t = G.tex[k] = { url: url, w: w, grey: grey, uses: 0 };
    t.ready = picture(url).then(function (i) { t.img = i; upload(t); return t; }); t.ready.catch(function () { delete G.tex[k]; }); return t.ready;
  }
  function upload(t) {
    var gl = G.gl, i = t.img, w = i.naturalWidth, h = i.naturalHeight, s = i, tw = w, th = h;
    while (tw > t.w * 1.5) { tw = Math.max(t.w, Math.round(tw / 2)); th = Math.round(h * tw / w); var c = make('canvas'), x; c.width = tw; c.height = th; x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, tw, th); s = c; }      // no mipmaps: at a fold neighbouring pixels read far apart, a coarse level would draw a line there
    t.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !t.grey); var f = t.grey ? gl.LUMINANCE : gl.RGBA;
    gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, s);                              // throws if the picture may not be read: then the plain version stands in
    plainly(gl); if (t.grey) return;
    var q = s, n = tw, m, k; while (n > 100) { n = Math.round(n / 2); k = make('canvas'); k.width = n; k.height = Math.round(n * th / tw); m = k.getContext('2d'); m.imageSmoothingQuality = 'high'; m.drawImage(q, 0, 0, k.width, k.height); q = k; }        // halved step by step, so that it is soft and not coarse
    k = make('canvas'); k.width = k.height = 48; m = k.getContext('2d'); m.imageSmoothingQuality = 'high'; m.drawImage(q, 3, 3, 42, 42); t.s = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.s); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k); plainly(gl);
  }
  function plainly(gl) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }
  function hull(img) {                                          // where the sticker is: a grid of 64, and its rim
    var N = 64, c = make('canvas'); c.width = c.height = N; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, N, N); var d, on = new Uint8Array(N * N), rim = [], i, j;
    try { d = x.getImageData(0, 0, N, N).data; } catch (e) { return null; }
    for (i = 0; i < N * N; i++) on[i] = d[i * 4 + 3] > 150 ? 1 : 0;
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) if (on[j * N + i] && (!i || !j || i === N - 1 || j === N - 1 || !on[j * N + i - 1] || !on[j * N + i + 1] || !on[(j - 1) * N + i] || !on[(j + 1) * N + i])) rim.push([(i + .5) / N, (j + .5) / N]);
    return { at: function (x, y) { x = x * N | 0; y = y * N | 0; return x >= 0 && y >= 0 && x < N && y < N && !!on[y * N + x]; }, rim: rim,
      reach: function (dx, dy) { var m = -9; for (var i = 0; i < rim.length; i++) { var v = (rim[i][0] - .5) * dx + (rim[i][1] - .5) * dy; if (v > m) m = v; } return m; },
      edge: function (dx, dy) { for (var r = .74; r > 0; r -= .01) if (this.at(.5 + dx * r, .5 + dy * r)) return r; return .4; } };
  }

  // ------------------------------------------------------------------ one thing that shines
  var all = [], raf = 0, eye = root.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (e) { var i = e.target._foil; if (i) { i.seen = e.isIntersecting; i.dirty = true; } }); wake(); }, { rootMargin: '80px' }) : null;
  function Shine(host, o) {
    var s = this; s.host = host; s.o = o; s.M = o.margin; s.asp = o.asp || 1; s.canvas = make('canvas', 'foil-c', host); s.canvas.setAttribute('aria-hidden', 'true'); s.x2 = s.canvas.getContext('2d');
    s.P = { L: 0, r: .05, ex: 0, ey: 0, dx: 1, dy: 0, lift: 0, bx: 0, by: 0, flash: 0 }; s.turn = 0; s.scale = 1; s.size = 0; s.gain = o.gain == null ? 1 : o.gain; s.seen = !eye; s.dirty = true; s.ready = false; s.extra = [0, 0];
    host._foil = s; if (eye) eye.observe(host); all.push(s);
  }
  Shine.prototype = {
    load: function (src, shine, w) {
      var s = this; if (!painter()) return Promise.reject(new Error('no WebGL'));
      return Promise.all([texture(src, w), shine ? texture(shine, Math.min(w, 512), true) : null]).then(function (t) { s.art = t[0]; s.map = t[1]; s.ready = s.dirty = true; wake(); return s; });
    },
    fit: function () { var w = this.host.clientWidth; if (w && w !== this.size) { this.size = w; this.dirty = true; } return this.size; },
    margin: function (m) { if (m !== this.M) { this.M = m; this.dirty = true; } },
    place: function () { var r = this.host.getBoundingClientRect(); this.cx = r.left + r.width / 2; this.cy = r.top + r.height / 2; },
    light: function (t) {                                       // how the light meets this one: depends on where it hangs, on the pointer, on the telephone
      var vx = 0, vy = 0; if (L.px != null) { var k = Math.max(320, Math.min(760, innerWidth * .62)); vx = clamp((L.sx - this.cx) / k, -1.5, 1.5); vy = clamp((L.sy - this.cy) / k, -1.5, 1.5); } else { vx = (innerWidth * .4 - this.cx) / 900; vy = (innerHeight * .1 - this.cy) / 900; }
      vx += L.gx * 1.1 + L.vx + this.extra[0]; vy += L.gy * 1.1 + L.vy + this.extra[1]; var c = Math.cos(-this.turn), s = Math.sin(-this.turn); this.lx = vx * c - vy * s; this.ly = vx * s + vy * c;
    },
    paint: function () {
      if (!this.ready || !G || G.lost || !this.fit()) return; this.dirty = false;
      var gl = G.gl, u = G.u, P = this.P, M = this.M, d = Math.min(root.devicePixelRatio || 1, Q.dpr) * clamp(this.scale, .5, 2.4), S = this.size, w = Math.min(1200, Math.round(S * (1 + 2 * M) * d)), h = Math.round(w * (this.asp + 2 * M) / (1 + 2 * M)), c = this.canvas;
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } if (this.cssM !== M || this.cssS !== S) { this.cssM = M; this.cssS = S; c.style.width = S * (1 + 2 * M) + 'px'; c.style.height = S * (this.asp + 2 * M) + 'px'; c.style.left = c.style.top = -S * M + 'px'; }
      if (G.c.width < w) G.c.width = w; if (G.c.height < h) G.c.height = h;
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.art.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.map ? this.map.t : blank()); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.art.s);
      gl.uniform2f(u.uFrom, -M, -M); gl.uniform2f(u.uSize, 1 + 2 * M, this.asp + 2 * M); gl.uniform1f(u.uAsp, this.asp); gl.uniform1f(u.uPx, (1 + 2 * M) / w); gl.uniform2f(u.uCut, this.o.card ? -2 : .40, this.o.card ? -1 : .86);
      gl.uniform2f(u.uE, P.ex, P.ey); gl.uniform2f(u.uD, P.dx, P.dy); gl.uniform1f(u.uL, P.L); gl.uniform1f(u.uR, P.r); gl.uniform1f(u.uLift, P.lift); gl.uniform2f(u.uBend, P.bx, P.by); gl.uniform2f(u.uT, this.lx || 0, this.ly || 0);
      var a = -this.turn; gl.uniform2f(u.uSh, .45 * Math.cos(a) - .89 * Math.sin(a), .45 * Math.sin(a) + .89 * Math.cos(a)); gl.uniform1f(u.uGain, this.gain); gl.uniform1f(u.uCard, this.o.card ? 1 : 0); gl.uniform1f(u.uShadow, this.o.card || this.o.flat ? 0 : 1); gl.uniform1f(u.uFlash, P.flash);
      gl.drawArrays(gl.TRIANGLES, 0, 3); this.x2.globalCompositeOperation = 'copy'; this.x2.drawImage(G.c, 0, G.c.height - h, w, h, 0, 0, w, h);
    },
    destroy: function () { var i = all.indexOf(this); if (i >= 0) all.splice(i, 1); if (eye) eye.unobserve(this.host); this.canvas.remove(); this.host._foil = null; }
  };
  var _b = null; function blank() { if (_b && !G.lost) return _b; var gl = G.gl; _b = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, _b); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); return _b; }

  // ------------------------------------------------------------------ the clock: it runs only while something moves
  var jobs = [], t0 = 0, turnNo = 0;
  function wake() { if (!raf && !doc.hidden) raf = requestAnimationFrame(tick); }
  doc.addEventListener('visibilitychange', function () { t0 = 0; wake(); }); addEventListener('scroll', function () { L.moved = true; wake(); }, { passive: true, capture: true }); addEventListener('resize', function () { all.forEach(function (i) { i.dirty = true; }); wake(); });
  function run(ms, f, done) { if (still()) ms = Math.min(ms, 130); var s = now(), j = { stop: false }; if (!ms) { f(1); if (done) done(); return j; } jobs.push(function (t) { if (j.stop) return false; var k = clamp((t - s) / ms, 0, 1); f(k); if (k >= 1) { if (done) done(); return false; } return true; }); wake(); return j; }
  function tick(t) {
    raf = 0; var began = now(), dt = t0 ? t - t0 : 16.7; t0 = t; turnNo++; var more = false, i, s, live = [];
    var js = jobs; jobs = []; js.forEach(function (j) { if (j(began)) jobs.push(j); }); if (jobs.length) more = true;
    var idle = (began - L.last) / 1000, drift = !still() && idle > 2.5 && idle < 26 || (L.last < 0 && !still() && began - L.born < 26000);      // when nobody moves, the light wanders for a while, then everything rests
    var ax = drift ? Math.sin(began / 1500) * .34 : 0, ay = drift ? Math.cos(began / 2100) * .26 : 0, ox = L.sx, oy = L.sy, vx = L.vx, vy = L.vy;
    L.vx += (ax - L.vx) * .05; L.vy += (ay - L.vy) * .05; if (L.px != null) { L.sx += (L.px - L.sx) * .22; L.sy += (L.py - L.sy) * .22; }
    var moved = Math.abs(L.sx - ox) + Math.abs(L.sy - oy) > .15 || Math.abs(L.vx - vx) + Math.abs(L.vy - vy) > .0004 || began - L.last < 60 || L.moved; L.moved = false; if (moved || drift) more = true;
    for (i = 0; i < all.length; i++) { s = all[i]; if (s.seen && s.ready && !s.hidden) { live.push(s); if (moved || s.dirty) s.place(); } }
    var n = 0; for (i = 0; i < live.length; i++) { s = live[i]; if (s.dirty || s.active || (moved && (Q.skip < 2 || (i + turnNo) % Q.skip === 0))) { s.light(began); s.paint(); n++; } }
    Q.ms = Q.ms * .92 + (now() - began) * .08;
    if (n > 1 && dt < 120) {                                    // long frames: a little coarser, then every other one at a time. If that changes nothing the slowness is not ours (a machine that saves its battery): back again
      Q.sum += dt; if (++Q.frames >= 45) {
        var mean = Q.sum / Q.frames; Q.sum = Q.frames = 0;
        if (Q.was) { if (mean > Q.was.mean * .88) { Q.dpr = Q.was.dpr; Q.skip = Q.was.skip; Q.rest = began + 45000; } Q.was = null; }
        else if (mean > 21 && began > Q.rest && (Q.dpr > 1.25 || Q.skip < 3)) { Q.was = { mean: mean, dpr: Q.dpr, skip: Q.skip }; if (Q.dpr > 1.25) Q.dpr = Q.dpr > 1.6 ? 1.5 : 1.25; else Q.skip++; }
      }
    }
    if (more) wake(); else t0 = 0;
  }

  // ------------------------------------------------------------------ without WebGL: the picture, and a shine of CSS
  function plain(host, src, shine, cls, alt) {
    host.classList.add('foil-plain'); var i = make('img', 'foil-img ' + (cls || ''), host); i.src = asset(src); i.alt = alt || ''; i.draggable = false; var g = make('span', 'foil-css', host), m = asset(shine || ''); g.setAttribute('aria-hidden', 'true');
    if (m && (location.protocol !== 'file:' || m.indexOf('data:') === 0)) { g.style.webkitMaskImage = g.style.maskImage = 'url("' + m + '")'; } else g.classList.add('nomask');
    function f(e) { var r = host.getBoundingClientRect(); host.style.setProperty('--fx', ((e.clientX - r.left - r.width / 2) / 5).toFixed(1) + '%'); host.style.setProperty('--fy', ((e.clientY - r.top - r.height / 2) / 5).toFixed(1) + '%'); } addEventListener('pointermove', f, { passive: true });
    return { off: function () { removeEventListener('pointermove', f); i.remove(); g.remove(); }, img: i };
  }

  // ------------------------------------------------------------------ Foil.sticker
  function setPeel(s, k, ex, ey, dx, dy) {                     // k = how far the peeled corner has travelled, in widths of the sticker
    var P = s.P; if (k <= .001) { P.L = 0; } else { P.r = Math.min(.085, .006 + k * .16); P.L = (k + PI * P.r) / 2; } P.ex = ex; P.ey = ey; P.dx = dx; P.dy = dy; s.dirty = true; wake();
  }
  function sticker(host, o) {
    if (typeof host === 'string') host = doc.querySelector(host); host.classList.add('foil-s'); if (o.size) host.style.width = o.size + 'px';
    if (o.alt && !host.getAttribute('aria-label') && host.tagName !== 'BUTTON') { host.setAttribute('role', 'img'); host.setAttribute('aria-label', o.alt); }
    var s = new Shine(host, { margin: o.margin == null ? .10 : o.margin, flat: o.flat, gain: o.gain }), api = { el: host, canvas: s.canvas, shine: s, hull: null, plain: null };
    api.ready = s.load(o.src, o.shine, o.px || 512).then(function () { api.hull = hull(s.art.img); host.classList.add('is-foil'); return api; }).catch(function (e) { Foil.why = String(e); s.destroy(); api.shine = null; api.plain = plain(host, o.src, o.shine, '', ''); return api; });
    api.peel = function (k, dx, dy) { if (!api.shine) return; var q = Math.hypot(dx, dy) || 1; dx /= q; dy /= q; var h = api.hull ? api.hull.reach(-dx, -dy) : .42; setPeel(s, k, .5 - dx * h, .5 - dy * h, dx, dy); };
    api.bend = function (x, y) { s.P.bx = x; s.P.by = y; s.dirty = true; wake(); };
    api.redraw = function () { s.dirty = true; wake(); };
    api.destroy = function () { if (api.shine) s.destroy(); if (api.plain) api.plain.off(); host.classList.remove('foil-s', 'is-foil', 'foil-plain'); };
    if (o.corner !== false) {                                   // a corner looks up when the pointer comes
      var want = 0, is = 0, dx = -.7, dy = -.7, gx = dx, gy = dy, busy = false;
      var step = function () { if (api.held) { is = want = 0; return (busy = false); } is += (want - is) * .20; if (is < .02) { dx = gx; dy = gy; } dx += (gx - dx) * .18; dy += (gy - dy) * .18; var rest = Math.abs(want - is) < .002 && (want === 0 || Math.abs(gx - dx) + Math.abs(gy - dy) < .01); if (rest) is = want; api.peel(is, dx, dy); return (busy = !rest); };
      api.corner = function (k, x, y) { if (x != null) { gx = x; gy = y; } want = k; if (!busy && !api.held && (want || is)) { busy = true; jobs.push(step); wake(); } };
      host.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || api.held || !api.hull) return; if (doc.documentElement.classList.contains('foil-busy')) { api.corner(0); return; } var r = host.getBoundingClientRect(), a = -s.turn, x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, lx = x * Math.cos(a) - y * Math.sin(a), ly = x * Math.sin(a) + y * Math.cos(a), q = Math.hypot(lx, ly) || 1, far = q / (host.clientWidth * s.scale * .5); api.corner(far > .5 ? .17 : 0, far > .5 ? -lx / q : null, -ly / q); });
      host.addEventListener('pointerleave', function () { if (!api.held && api.hull) api.corner(0); });
    }
    return api;
  }

  // ------------------------------------------------------------------ Foil.card
  function card(host, o) {
    if (typeof host === 'string') host = doc.querySelector(host); host.classList.add('foil-card'); var asp = o.asp || 1.4; host.style.setProperty('--asp', asp);
    if (host.tagName !== 'BUTTON' && !host.hasAttribute('tabindex')) { host.tabIndex = 0; host.setAttribute('role', 'button'); }
    var body = make('span', 'foil-body', host), F = make('span', 'foil-face foil-front', body), B = make('span', 'foil-face foil-back', body), f = null, b = null, pf = null, pb = null, rot = 0, goal = 0, lx = 0, ly = 0, wx = 0, wy = 0, over = false, going = false, fade = 0, loadedBack = false, api = { el: host };
    function label() { var t = goal % 360 ? (o.backAlt || o.alt) : o.alt; host.setAttribute('aria-label', t || ''); host.setAttribute('aria-pressed', goal % 360 ? 'true' : 'false'); }
    function face(where, src, shine, big) { var s = new Shine(where, { margin: 0, card: true, asp: asp, gain: o.gain }), w = clamp(Math.round(host.clientWidth * Math.min(root.devicePixelRatio || 1, 2) * 1.1 * (big || 1)), 256, 1000); s.gone = null; if (big) s.scale = big; s.load(src, shine, w).catch(function (e) { Foil.why = String(e); s.destroy(); s.ready = false; s.gone = plain(where, src, shine); }); return s; }
    function second() { if (loadedBack) return; loadedBack = true; b = face(B, o.back, o.backShine, o.big); b.gain = o.backGain == null ? .55 : o.backGain; b.hidden = !(goal % 360); }
    function show() { var h = still() ? 0 : 1; body.style.transform = 'rotateX(' + (-ly * 13 * h).toFixed(2) + 'deg) rotateY(' + (rot + lx * 15 * h).toFixed(2) + 'deg)'; var a = rot * PI / 180, e = [lx * 1.05 + Math.sin(a) * 1.3, ly * 1.05]; var to = Math.cos(a + lx * .26 * h) >= 0; F.style.visibility = to ? 'visible' : 'hidden'; B.style.visibility = to ? 'hidden' : 'visible'; if (f) { f.extra = e; f.dirty = true; f.hidden = !to; } if (b) { b.extra = [-e[0], e[1]]; b.dirty = true; b.hidden = to; } }      // which side is seen is decided here, not every browser can be trusted with it
    function go() { if (going) return; going = true; jobs.push(function () { var k = .15; lx += (wx - lx) * k; ly += (wy - ly) * k; if (still() && rot !== goal) { fade = 1; rot = goal; } else rot += (goal - rot) * .13; if (fade > 0) { fade = Math.max(0, fade - .09); body.style.opacity = 1 - fade * .85; } if (Math.abs(goal - rot) < .05) rot = goal; show(); going = Math.abs(wx - lx) + Math.abs(wy - ly) > .002 || rot !== goal || fade > 0; return going; }); wake(); }
    host.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); over = true; wx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); wy = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); go(); }, { passive: true });
    host.addEventListener('pointerenter', second, { passive: true }); host.addEventListener('focus', second);
    host.addEventListener('pointerleave', function () { over = false; wx = wy = 0; go(); });
    api.flip = function () { second(); goal += 180; label(); go(); host.dispatchEvent(new CustomEvent('foil-flip', { bubbles: true, detail: { side: api.side() } })); return api.side(); };
    api.side = function () { return goal % 360 ? 'back' : 'front'; };
    api.set = function (n) { each(n, function (k, v) { o[k] = v; }); if (f) { f.destroy(); if (f.gone) f.gone.off(); } if (b) { b.destroy(); if (b.gone) b.gone.off(); } b = null; loadedBack = false; f = face(F, o.front, o.shine); if (goal % 360) second(); label(); show(); };
    api.destroy = function () { [f, b].forEach(function (s) { if (s) { s.destroy(); if (s.gone) s.gone.off(); } }); body.remove(); };
    host.addEventListener('click', api.flip); if (host.tagName !== 'BUTTON') host.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); api.flip(); } });
    f = face(F, o.front, o.shine); label(); show(); return api;
  }

  // ------------------------------------------------------------------ sounds, made here, only when asked for
  var AC = null; function noise(sec) { var n = AC.sampleRate * sec | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  function sound(kind, v) {
    try { AC = AC || new (root.AudioContext || root.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
    var t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); v = v == null ? 1 : v; s.connect(f); f.connect(g); g.connect(AC.destination);
    if (kind === 'stick') { s.buffer = noise(.12); f.type = 'lowpass'; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(260, t + .07); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.20 * v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .10); s.start(t); var o = AC.createOscillator(), h = AC.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(62, t + .07); h.gain.setValueAtTime(.16 * v, t); h.gain.exponentialRampToValueAtTime(.0001, t + .11); o.connect(h); h.connect(AC.destination); o.start(t); o.stop(t + .13); }
    else if (kind === 'peel') { s.buffer = noise(.05); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.value = 2100 + Math.random() * 2400; g.gain.setValueAtTime(.045 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .035); s.start(t); }
    else { s.buffer = noise(.3); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(2600, t + .22); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07 * v, t + .07); g.gain.exponentialRampToValueAtTime(.0001, t + .27); s.start(t); }
  }

  // ------------------------------------------------------------------ Foil.wall: peel, carry, stick, turn, scale, throw away
  function wall(host, o) {
    if (typeof host === 'string') host = doc.querySelector(host); var strip = typeof o.sheet === 'string' ? doc.querySelector(o.sheet) : o.sheet, store = o.store || 'foil-wall', items = {}, slots = {}, on = [], z = 10, layer = make('div', 'foil-layer', host), quiet = function () { return !(o.sound && o.sound()); }, W = function () { return host.clientWidth; }, H = function () { return host.clientHeight; }, base = function () { return o.size || clamp(Math.min(W(), 900) * .30, 104, 190); };
    function say(k, it) { if (o.say) o.say(k, it); }
    function keep() { try { localStorage.setItem(store, JSON.stringify(on.filter(function (s) { return !s.gone; }).map(function (s) { return { id: s.id, x: +(s.x / W()).toFixed(4), y: +(s.y / H()).toFixed(4), r: +s.r.toFixed(3), k: +s.k.toFixed(3) }; }))); } catch (e) { } if (o.change) o.change(on.length); }
    function put(s) { s.el.style.transform = 'translate3d(' + (s.x - s.b / 2).toFixed(2) + 'px,' + (s.y - s.b / 2).toFixed(2) + 'px,0) rotate(' + s.r.toFixed(4) + 'rad) scale(' + s.k.toFixed(4) + ')'; if (s.f.shine) { s.f.shine.turn = s.r; s.f.shine.scale = s.k; } }
    function lean(s) { s.f.canvas.style.transform = s.lean || s.sq ? 'perspective(' + s.b * 4 + 'px) rotateX(' + (-(s.ly || 0) * 1).toFixed(2) + 'deg) rotateY(' + ((s.lx || 0) * 1).toFixed(2) + 'deg) scale(' + (1 + (s.sq || 0)).toFixed(4) + ',' + (1 - (s.sq || 0) * .8).toFixed(4) + ')' : ''; }
    function spawn(id, x, y, r, k) {
      var it = items[id], el = make('button', 'foil-one', layer), b = base(), s = { id: id, el: el, x: x, y: y, r: r || 0, k: k || 1, b: b }; el.type = 'button'; el.style.width = b + 'px'; el.style.zIndex = ++z; el.setAttribute('aria-label', (o.name || '{}').replace('{}', it.alt || id)); el.setAttribute('aria-roledescription', 'sticker');
      s.f = sticker(el, { src: it.src, shine: it.shine, margin: .10, alt: '' }); el._one = s; put(s); s.f.ready.then(function () { put(s); s.f.redraw(); }); on.push(s); slot(id); hands(s); keysOf(s); return s;
    }
    function slot(id) { var q = slots[id]; if (!q) return; var out = on.some(function (s) { return s.id === id && !s.gone; }); q.classList.toggle('is-out', out); q.setAttribute('aria-disabled', out ? 'true' : 'false'); if (q._f && q._f.shine) { q._f.shine.hidden = out; q._f.redraw(); } }
    function order() {                                          // empty places wander to the end of the sheet, the next ones come up
      if (!strip) return; var all_ = Object.keys(slots).map(function (k) { return slots[k]; }), at = all_.map(function (q) { return q.offsetLeft; }), moved = false; all_.forEach(function (q) { var n = q.classList.contains('is-out') ? '1' : ''; if (q.style.order !== n) { q.style.order = n; moved = true; } }); if (!moved || still()) return;
      all_.forEach(function (q, i) { var d = at[i] - q.offsetLeft; if (!d) return; q.style.transition = 'none'; q.style.transform = 'translateX(' + d + 'px)'; requestAnimationFrame(function () { requestAnimationFrame(function () { q.style.transition = 'transform .42s cubic-bezier(.2,.8,.2,1)'; q.style.transform = ''; }); }); });
    }
    function drop(s) { s.gone = true; var i = on.indexOf(s); if (i >= 0) on.splice(i, 1); s.f.destroy(); s.el.remove(); slot(s.id); order(); keep(); }
    function away(s, vx, vy) {                                  // rolls up and is gone; the sheet has it again
      s.gone = true; s.f.held = true; if (!quiet()) sound('throw'); say('gone', items[s.id]); slot(s.id); var x = s.x, y = s.y, r = s.r, q = Math.hypot(vx, vy) || 1, d = [vx / q, vy / q]; if (s.f.shine) s.f.shine.margin(.5);
      run(560, function (k) { if (still()) { s.el.style.opacity = 1 - k; return; } s.x = x + vx * 420 * k; s.y = y + vy * 420 * k + 520 * k * k; s.r = r + (vx > 0 ? 1 : -1) * 2.4 * k; if (s.f.shine) { s.f.peel(Math.min(1.5, k * 2.2), d[0], d[1]); s.f.shine.P.lift = 1 - k * .4; } s.el.style.opacity = k > .75 ? (1 - k) * 4 : 1; put(s); }, function () { drop(s); });
    }
    function land(s, soft) {                                    // it sticks: squashed for a moment, a flash runs over the foil
      s.el.classList.remove('is-up'); var S = s.f.shine; s.x = clamp(s.x, 0, W()); var y0 = o.anywhere ? s.y : clamp(s.y, 0, H()), y1 = Math.min(under(s, y0), floor() - s.b * s.k * .38), l0 = S ? S.P.lift : 0; if (!quiet()) setTimeout(function () { sound('stick'); }, still() ? 0 : 60);
      run(330, function (k) { var d = clamp(k / .24, 0, 1), j = clamp((k - .2) / .8, 0, 1); s.y = mix(y0, y1, d); put(s); if (S) { S.P.lift = l0 * (1 - d) * (1 - d); S.P.bx *= .7; S.P.by *= .7; S.P.flash = k < .2 || still() ? 0 : (1 - j) * .55; S.dirty = true; } s.sq = k < .2 || still() ? 0 : Math.sin(j * PI * 2.5) * Math.exp(-j * 4) * .085; s.lx = (s.lx || 0) * .7; s.ly = (s.ly || 0) * .7; lean(s); }, function () { s.sq = s.lx = s.ly = 0; s.lean = false; lean(s); if (S) { S.P.lift = S.P.flash = S.P.bx = S.P.by = 0; S.active = false; S.margin(.10); S.dirty = true; } s.f.held = false; keep(); order(); if (!soft) say('stuck', items[s.id]); });
    }
    function floor() { return o.anywhere ? 1e9 : H() - (strip ? strip.offsetHeight : 0); }                 // nobody may stand in front of the sheet
    function under(s, y) {                                      // anywhere: inside the page, and not across the lower edge of the sheet
      if (!o.anywhere) return clamp(y, 0, H()); var top = host.getBoundingClientRect().top + scrollY, h = strip ? strip.offsetHeight : 0, half = s.b * s.k * .38; y = clamp(y, 60 - top, doc.documentElement.scrollHeight - top - half); return y > 0 && y < h + half ? h + half : y;
    }
    function local(s, x, y) { var c = Math.cos(-s.r), n = Math.sin(-s.r), dx = (x - s.x) / (s.b * s.k), dy = (y - s.y) / (s.b * s.k); return [dx * c - dy * n + .5, dx * n + dy * c + .5]; }
    function spot(e) { var r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

    // ---- fingers
    var act = null;                                             // the one in the hand: {s, ids: {pointer: [x, y]}, mode, ...}
    function begin(s, e, p) { act = { s: s, ids: {}, mode: 'wait', p0: p, g: [p[0] - s.x, p[1] - s.y], v: [0, 0], t: now(), last: p, tick: 0 }; act.ids[e.pointerId] = p; s.f.held = true; s.el.style.zIndex = ++z; if (s.f.shine) { s.f.shine.active = true; s.f.shine.margin(.5); } doc.documentElement.classList.add('foil-busy'); }
    function hands(s) {
      s.el.addEventListener('pointerdown', function (e) {
        if (e.button || s.gone) return; var p = spot(e), q = local(s, p[0], p[1]);
        if (act) { if (act.s === s || act.mode !== 'wait') { act.ids[e.pointerId] = p; pinch(); } e.preventDefault(); return; }
        if (s.f.hull && !s.f.hull.at(q[0], q[1])) {              // a hole in this one: whoever lies under it gets the finger
          var u = doc.elementsFromPoint(e.clientX, e.clientY).filter(function (n) { return n._one && n._one !== s && !n._one.gone; }).map(function (n) { return n._one; }).filter(function (n) { var l = local(n, p[0], p[1]); return !n.f.hull || n.f.hull.at(l[0], l[1]); })[0]; if (!u) return; s = u;
        }
        s.el.focus({ preventScroll: true }); begin(s, e, p);
      });
      s.el.addEventListener('wheel', function (e) { e.preventDefault(); if (e.shiftKey || e.altKey) s.r += (e.deltaY || e.deltaX) * .0022; else s.k = clamp(s.k * Math.exp(-e.deltaY * .0013), .45, 2.4); put(s); s.f.redraw(); clearTimeout(s.w); s.w = setTimeout(keep, 300); }, { passive: false });
      s.el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    }
    host.addEventListener('pointerdown', function (e) { if (act && e.pointerType === 'touch' && !act.ids[e.pointerId]) { act.ids[e.pointerId] = spot(e); pinch(); } });      // the second finger may land beside it
    function pinch() { var a = act, k = Object.keys(a.ids); if (k.length < 2) { a.two = null; var q = a.ids[k[0]]; if (q) a.g = [q[0] - a.s.x, q[1] - a.s.y]; return; } if (a.mode !== 'hand') loose(); var A = a.ids[k[0]], B = a.ids[k[1]]; a.two = { ids: k.slice(0, 2), d: Math.hypot(A[0] - B[0], A[1] - B[1]), a: Math.atan2(B[1] - A[1], B[0] - A[0]), r: a.s.r, k: a.s.k, m: [(A[0] + B[0]) / 2 - a.s.x, (A[1] + B[1]) / 2 - a.s.y] }; }
    function loose() {                                          // off the wall, into the hand
      var a = act, s = a.s, S = s.f.shine; a.mode = 'hand'; s.lean = true; s.el.classList.add('is-up'); slot(s.id); say('up', items[s.id]); if (!quiet()) sound('peel', 1.6);
      if (S) { var k0 = a.k || 0, l0 = S.P.lift, d = [S.P.dx, S.P.dy], e = [S.P.ex, S.P.ey]; a.roll = run(210, function (k) { var q = 1 - (1 - k) * (1 - k); S.P.lift = mix(l0, 1, q); setPeel(S, k0 * (1 - q), e[0], e[1], d[0], d[1]); }, function () { a.roll = null; }); }
      a.catch = 0; jobs.push(air); run(200, function (k) { a.catch = 1 - (1 - k) * (1 - k); });
    }
    function move(e) {
      if (!act || !act.ids[e.pointerId]) return; var a = act, s = a.s, p = spot(e), t = now(), dt = Math.max(4, t - a.t); a.ids[e.pointerId] = p;
      if (a.two) { var A = a.ids[a.two.ids[0]], B = a.ids[a.two.ids[1]]; if (A && B) { var d = Math.hypot(A[0] - B[0], A[1] - B[1]), g = Math.atan2(B[1] - A[1], B[0] - A[0]) - a.two.a, k = clamp(a.two.k * d / a.two.d, .45, 2.4), q = k / a.two.k, c = Math.cos(g), n = Math.sin(g), m = a.two.m; s.r = a.two.r + g; s.k = k; s.x = (A[0] + B[0]) / 2 - (m[0] * c - m[1] * n) * q; s.y = (A[1] + B[1]) / 2 - (m[0] * n + m[1] * c) * q; put(s); s.f.redraw(); } a.last = p; a.t = t; return; }
      a.v = [mix(a.v[0], (p[0] - a.last[0]) / dt, .35), mix(a.v[1], (p[1] - a.last[1]) / dt, .35)]; a.t = t; a.last = p; var D = [p[0] - a.p0[0], p[1] - a.p0[1]], far = Math.hypot(D[0], D[1]);
      if (a.mode === 'wait') { if (far < 5) return; a.mode = !s.f.shine ? 'go' : 'peel'; if (a.mode === 'go') loose(); else start(a, D, far); }
      if (a.mode === 'peel') {
        var c1 = Math.cos(-s.r), n1 = Math.sin(-s.r), l = [(D[0] * c1 - D[1] * n1) / (s.b * s.k), (D[0] * n1 + D[1] * c1) / (s.b * s.k)], q1 = Math.hypot(l[0], l[1]) || 1, u = [l[0] / q1, l[1] / q1], h = s.f.hull;
        a.d = a.d ? [mix(a.d[0], u[0], .25), mix(a.d[1], u[1], .25)] : u; var n2 = Math.hypot(a.d[0], a.d[1]) || 1; a.d = [a.d[0] / n2, a.d[1] / n2]; a.k = q1 * a.gain + .05;
        if (!a.near && h) { var R = h.reach(-a.d[0], -a.d[1]); a.E = [.5 - a.d[0] * R, .5 - a.d[1] * R]; }
        setPeel(s.f.shine, a.k, a.E[0], a.E[1], a.d[0], a.d[1]); s.f.shine.P.lift = Math.min(.25, a.k * .3); if (!quiet() && far - a.tick > 7) { a.tick = far; sound('peel'); }
        if (a.k > (a.near ? 1.02 : .86) || a.k > .62 && Math.hypot(a.v[0], a.v[1]) > 1.1) loose(); return;
      }
      if (a.mode === 'hand') carry(p);
    }
    function start(a, D, far) {                                 // which edge comes up first: the one under the finger if it is pulled inwards, else the one behind it
      var s = a.s, h = s.f.hull, q = local(s, a.p0[0], a.p0[1]), o1 = [q[0] - .5, q[1] - .5], n = Math.hypot(o1[0], o1[1]) || 1, c = Math.cos(-s.r), t = Math.sin(-s.r), l = [(D[0] * c - D[1] * t) / far, (D[0] * t + D[1] * c) / far], into = -(l[0] * o1[0] + l[1] * o1[1]) / n;
      a.near = into > .15 && n > .16; if (a.near) { var r = h ? h.edge(o1[0] / n, o1[1] / n) : .42; a.E = [.5 + o1[0] / n * r, .5 + o1[1] / n * r]; a.gain = 1.0; } else { a.gain = 1.9; a.E = [.5, .5]; }
      a.d = null; a.k = 0;
    }
    function carry(p) { var a = act, s = a.s, c = a.catch == null ? 1 : a.catch, x = p[0] - a.g[0], y = p[1] - a.g[1]; s.x = mix(s.x, x, Math.max(.35, c)); s.y = mix(s.y, y, Math.max(.35, c)); put(s); }
    function air() {                                            // in the hand the air bends it: the front edge flips up, the sheet leans
      if (!act || act.mode !== 'hand') return false; {
        var a = act, s = a.s, S = s.f.shine; if (now() - a.t > 50) a.v = [a.v[0] * .82, a.v[1] * .82]; if (a.catch < 1 && !a.two) carry(a.last); var vx = clamp(a.v[0], -2.4, 2.4), vy = clamp(a.v[1], -2.4, 2.4); s.lx = mix(s.lx || 0, vx * 9, .16); s.ly = mix(s.ly || 0, vy * 9, .16); if (!still()) lean(s);
        if (S && !a.roll && !still()) { var v = Math.hypot(vx, vy), c = Math.cos(-s.r), n = Math.sin(-s.r), d = v > .05 ? [-(vx * c - vy * n) / v, -(vx * n + vy * c) / v] : [S.P.dx, S.P.dy]; a.curl = mix(a.curl || 0, clamp(v * .15, 0, .26), .14); var m = Math.hypot(d[0], d[1]) || 1, R = s.f.hull ? s.f.hull.reach(-d[0] / m, -d[1] / m) : .42; setPeel(S, a.curl < .012 ? 0 : a.curl, .5 - d[0] / m * R, .5 - d[1] / m * R, d[0] / m, d[1] / m); S.P.bx = mix(S.P.bx, -d[0] * v * .5, .15); S.P.by = mix(S.P.by, -d[1] * v * .5, .15); }
        } return true;
    }
    function end(e) {
      if (!act || !act.ids[e.pointerId]) return; var a = act, s = a.s; delete a.ids[e.pointerId]; if (Object.keys(a.ids).length) { pinch(); return; } act = null; doc.documentElement.classList.remove('foil-busy');
      if (a.mode !== 'hand') {                                  // let go too early: it lays itself down again
        var S = s.f.shine, k0 = a.k || 0, d = a.d, E = a.E; if (S && k0) run(190, function (k) { setPeel(S, k0 * (1 - k) * (1 - k), E[0], E[1], d[0], d[1]); S.P.lift *= 1 - k; }, function () { land(s, true); if (a.fresh) drop(s); }); else { if (S) { S.active = false; S.margin(.10); } s.f.held = false; if (a.fresh) drop(s); } return;
      }
      if (a.roll) a.roll.stop = true; if (s.f.shine && !still()) { var P = s.f.shine.P, k1 = a.curl || 0; run(120, function (k) { setPeel(s.f.shine, k1 * (1 - k), P.ex, P.ey, P.dx, P.dy); }); }
      var v = now() - a.t > 90 ? [0, 0] : a.v, sp = Math.hypot(v[0], v[1]), fx = s.x + v[0] * 260, fy = s.y + v[1] * 260, out = fx < -10 || fy < -10 || fx > W() + 10 || fy > H() + 10, r = strip && strip.getBoundingClientRect(), hr = host.getBoundingClientRect(), sheet = r && s.y + hr.top > r.top + 6 && (!o.anywhere || s.y + hr.top < r.bottom) && s.x + hr.left > r.left && s.x + hr.left < r.right;
      var gone = s.x < -s.b * .2 || s.x > W() + s.b * .2 || !o.anywhere && (s.y < -s.b * .2 || s.y > H() + s.b * .2); if (o.anywhere) out = fx < -10 || fx > W() + 10 || fy + hr.top < 40 || fy + hr.top > innerHeight + 10;
      if (e.type !== 'pointercancel' && (gone || sheet || (out && sp > .9))) return away(s, clamp(v[0], -2, 2), clamp(v[1], -2, 2)); land(s);
    }
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', end); addEventListener('pointercancel', end);

    // ---- keys
    function keysOf(s) { s.el.addEventListener('keydown', function (e) { var d = e.shiftKey ? 48 : 14, k = e.key, hit = true; if (k === 'ArrowLeft') s.x -= d; else if (k === 'ArrowRight') s.x += d; else if (k === 'ArrowUp') s.y -= d; else if (k === 'ArrowDown') s.y += d; else if (k === '+' || k === '=') s.k = clamp(s.k * 1.1, .45, 2.4); else if (k === '-') s.k = clamp(s.k / 1.1, .45, 2.4); else if (k === ',' || k === 'q') s.r -= .12; else if (k === '.' || k === 'e') s.r += .12; else if (k === 'Delete' || k === 'Backspace') { var q = slots[s.id]; away(s, .4, -.6); if (q) q.focus(); e.preventDefault(); return; } else hit = false; if (hit) { e.preventDefault(); s.x = clamp(s.x, 0, W()); s.y = under(s, s.y); put(s); s.f.redraw(); clearTimeout(s.w); s.w = setTimeout(keep, 300); } }); }

    // ---- the sheet they come from
    (o.items || []).forEach(function (it) {
      items[it.id] = it; if (!strip) return; var q = make('button', 'foil-slot', strip), g = make('span', 'foil-ghost', q); q.type = 'button'; q.setAttribute('aria-label', (o.take || '{}').replace('{}', it.alt || it.id)); q.title = it.alt || ''; g.style.backgroundImage = 'url("' + asset(it.src) + '")'; var inner = make('span', 'foil-inner', q); q._f = sticker(inner, { src: it.src, shine: it.shine, margin: .10, alt: '', px: 256 }); slots[it.id] = q;
      var hold = null; q.addEventListener('pointerdown', function (e) { if (e.button || q.classList.contains('is-out')) return; hold = { id: e.pointerId, p: spot(e), t: now() }; });
      q.addEventListener('pointermove', function (e) {
        if (!hold || hold.id !== e.pointerId || act) return; var p = spot(e), dx = p[0] - hold.p[0], dy = p[1] - hold.p[1]; if (Math.hypot(dx, dy) < 5) return; if (e.pointerType === 'touch' && strip.scrollWidth > strip.clientWidth + 4 && Math.abs(dx) > Math.abs(dy) * 1.3) { hold = null; return; }
        try { q.releasePointerCapture(e.pointerId); } catch (x) { } var r = inner.getBoundingClientRect(), h = host.getBoundingClientRect(), s = spawn(it.id, r.left - h.left + r.width / 2, r.top - h.top + r.height / 2, 0, r.width / base()), P0 = hold.p; hold = null; q.classList.add('is-out'); s.fresh = true;
        begin(s, e, P0); act.fresh = true; s.f.ready.then(function () { if (act && act.s === s && s.f.shine) { s.f.shine.active = true; s.f.shine.margin(.5); } }); move(e); grow(s);
      });
      function off() { hold = null; } q.addEventListener('pointerup', off); q.addEventListener('pointercancel', off);
      q.addEventListener('click', function (e) { if (e.detail && now() - (q._t || 0) < 400) return; q._t = now(); if (q.classList.contains('is-out')) { var w = on.filter(function (s) { return s.id === it.id; })[0]; if (w) w.el.focus(); return; } var s = api.add(it.id); if (s) s.el.focus({ preventScroll: true }); });
    });
    function grow(s) { var a = act, k0 = s.k; jobs.push(function () { if (!act || act.s !== s) return false; if (act.mode !== 'hand') return true; act.fresh = false; s.k += (1 - s.k) * .16; put(s); return !(Math.abs(1 - s.k) < .01) && !act.two; }); }
    var api = {
      add: function (id, x, y, r, k) {                          // sticks one on the wall by itself (a tap, a key)
        if (!items[id] || on.some(function (s) { return s.id === id; })) return null; var w = W(), lies = strip ? strip.offsetHeight : 0, h = o.anywhere ? H() : H() - lies, top = o.anywhere ? lies + 14 : o.top == null ? 56 : o.top, b = base(), best = null, i; for (i = 0; x == null && i < 26; i++) { var px = b * .55 + Math.random() * Math.max(1, w - b * 1.1), py = top + b * .55 + Math.random() * Math.max(1, h - top - b * 1.1), d = on.reduce(function (m, s) { return Math.min(m, Math.hypot(s.x - px, s.y - py)); }, 1e4); if (!best || d > best[2]) best = [px, py, d]; }
        if (x == null) { x = best[0]; y = best[1]; } var s = spawn(id, x, y, r == null ? (Math.random() - .5) * .36 : r, k || 1); s.f.held = true; s.f.ready.then(function () { var S = s.f.shine; if (S) { S.margin(.3); S.P.lift = 1; S.active = true; } run(180, function (q) { s.k = (k || 1) * mix(1.22, 1, q * q); put(s); }, function () { land(s); }); }); return s;
      },
      /** one that sticks there already when the visitor comes; it is not remembered until he touches something */
      lay: function (id, x, y, r) { return items[id] && !on.some(function (s) { return s.id === id; }) ? spawn(id, x, y, r || 0, 1) : null; },
      clear: function () { on.slice().forEach(function (s, i) { setTimeout(function () { if (!s.gone) away(s, (Math.random() - .5) * 1.4, -.5 - Math.random() * .5); }, still() ? 0 : i * 45); }); }, count: function () { return on.length; }, all: function () { return on; }, lift: function (s, k, dx, dy) { if (s.f.shine) s.f.shine.margin(.5); s.f.held = true; s.f.peel(k, dx, dy); },
      destroy: function () { on.slice().forEach(function (s) { s.f.destroy(); }); layer.remove(); removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); }
    };
    var old = null; try { old = JSON.parse(localStorage.getItem(store) || 'null'); } catch (e) { } if (old && (old.length || o.anywhere)) old.forEach(function (q) { if (items[q.id]) spawn(q.id, q.x * W(), q.y * H(), q.r, q.k); }); else if (o.first) o.first(api); order();
    var w0 = W(), h0 = H(); addEventListener('resize', function () { var w = W(), h = H(), b = base(); if (w === w0 && Math.abs(h - h0) < 2) return; on.forEach(function (s) { s.x *= w / w0; s.y = o.anywhere && s.y < 0 ? s.y : o.anywhere && s.y > h0 ? s.y + h - h0 : s.y * h / h0; s.b = b; s.el.style.width = b + 'px'; put(s); s.f.redraw(); }); w0 = w; h0 = h; }); if (o.change) o.change(on.length); return api;
  }

  var Foil = root.Foil = { sticker: sticker, card: card, wall: wall, tilt: tilt, sound: sound, quality: Q, light: L, wake: wake, items: all, painter: painter, motion: 'auto', version: 1 };                 // motion: 'auto' asks the system, 'full' or 'calm' is the visitor's own word
  Foil.noGL = /[?&]nogl\b/.test(location.search);
})(window);
