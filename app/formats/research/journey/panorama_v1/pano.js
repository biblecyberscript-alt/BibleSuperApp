// «Путь» — силуэтная панорама (формат Исследование). Экраны AP1–AP7 холста 2XVUt4sGhnnkrhijbCQ1MG.
// Данные: journey из BSA.zone('pages',{page:'journey'}) — присылает приложение (postMessage) или считает сам в режиме разработки.
(function () {
  'use strict';
  const Q = new URLSearchParams(location.search);
  const VIEW = Q.get('view') || 'full', CH = +Q.get('ch') || 0, COVER = Q.get('node');
  const TSTOP = Q.has('t') ? +Q.get('t') : null;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SP = 150;                       // шаг между событиями на ближнем плане, px
  const WALK = 0.44;                    // путник по ширине экрана
  const $ = id => document.getElementById(id);
  const cv = $('cv'), cx = cv.getContext('2d');
  if (VIEW === 'cover') document.documentElement.classList.add('cover');

  /* ---------- атмосферы: небо (верх, середина, горизонт), планы от дальнего к переднему, дымка, звёзды, свет окон ---------- */
  const PAL = {
    dawn:    {sky: ['#1A2638', '#4E5470', '#D9977A'], pl: ['#666A7E', '#4C5063', '#323645', '#141920'], haze: '#C98C78', stars: 0.25, glow: 0.8, sun: 'low'},
    morning: {sky: ['#5D93B8', '#A5C6D6', '#F0D9B0'], pl: ['#8C9FA6', '#6B8086', '#485A5F', '#1D292C'], haze: '#E6D2B0', stars: 0, glow: 0.25, sun: 'mid'},
    noon:    {sky: ['#4686B6', '#93BEDA', '#E6DEC2'], pl: ['#A3AFA6', '#7E8D85', '#55655D', '#232E2A'], haze: '#E8E0C8', stars: 0, glow: 0.12, sun: 'high'},
    dusk:    {sky: ['#0C151B', '#4B4E52', '#C48155'], pl: ['#665C56', '#5E5652', '#3E4549', '#0C1418'], haze: '#D9A06A', stars: 0.6, glow: 1, sun: 'set'},
    night:   {sky: ['#060B12', '#0E1A28', '#22314A'], pl: ['#2A3344', '#1E2735', '#141C27', '#080D12'], haze: '#3B4C66', stars: 1, glow: 1, sun: 'moon'},
    dark:    {sky: ['#120E0D', '#2A1C17', '#4A2A20'], pl: ['#2E2622', '#231D1A', '#181412', '#0A0807'], haze: '#5A3426', stars: 0, glow: 0.55, sun: 'none'}
  };
  // Мягкая смена суток там, где текст молчит: цикл по порядку событий (Кана, § 38 — сумерки, как на утверждённом экране).
  const CYCLE = ['noon', 'noon', 'noon', 'noon', 'dusk', 'dusk', 'dusk', 'night', 'night', 'night', 'dawn', 'dawn', 'morning', 'morning'];

  /* ---------- пейзажи по месту ---------- */
  const LAND = {
    lake: ['galilee-sea', 'capernaum', 'capernaum-synagogue', 'bethsaida', 'gennesaret', 'tiberias', 'tiberias-outskirts', 'magdala', 'decapolis'],
    river: ['jordan', 'bethabara', 'aenon', 'salim'],
    desert: ['judean-desert', 'egypt'],
    city: ['jerusalem', 'jerusalem-temple', 'temple-treasury', 'solomons-portico', 'bethesda', 'sheep-gate', 'siloam', 'praetorium', 'gabbatha', 'high-priest-courtyard', 'zion', 'kidron'],
    garden: ['kidron-garden', 'mt-olives', 'jesus-tomb', 'lazarus-tomb'],
    golgotha: ['golgotha'],
    village: ['nazareth', 'cana', 'nain', 'bethany', 'bethlehem', 'sychar', 'jacobs-well', 'emmaus', 'ephraim', 'samaria', 'arimathea'],
    mountain: ['mt-hermon', 'caesarea-philippi', 'philip'],
    coast: ['phoenicia'],
    oasis: ['jericho']
  };
  const LANDP = {   // farAmp, snow, midAmp, nearAmp, water, dune
    hills:    [1, 0, 1, 1, 0, 0], village: [1, 0, 1, 1, 0, 0], city: [0.9, 0, 0.55, 0.7, 0, 0], garden: [1, 0, 1, 0.9, 0, 0],
    golgotha: [0.9, 0, 0.6, 1.2, 0, 0], lake: [0.85, 0, 0.7, 0.25, 1, 0], river: [0.9, 0, 0.8, 0.5, 0.7, 0],
    desert:   [0.55, 0, 0.45, 0.6, 0, 1], mountain: [1.8, 1, 1.2, 1.1, 0, 0], coast: [1.1, 0, 0.8, 0.3, 1, 0], oasis: [0.6, 0, 0.5, 0.7, 0, 0.6]
  };
  const landOf = place => { const k = String(place || '').split(':')[1] || ''; for (const l in LAND) if (LAND[l].includes(k)) return l; return 'hills'; };

  /* ---------- утилиты ---------- */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = t => t * t * (3 - 2 * t);
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgba = (c, a = 1) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function rnd(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const LAT = {};   // решётка шума: считается один раз на зерно
  const lat = (i, s) => { const a = LAT[s] || (LAT[s] = new Float32Array(8192).fill(-1)), k = ((i % 8192) + 8192) % 8192; return a[k] >= 0 ? a[k] : (a[k] = (hash(s + ':' + i) % 10000) / 10000); };
  function noise(x, s) { const i = Math.floor(x), f = x - i; return lat(i, s) + (lat(i + 1, s) - lat(i, s)) * sstep(f); }
  const fbm = (x, s) => noise(x, s) * 0.62 + noise(x * 2.3, s + 'b') * 0.27 + noise(x * 5.1, s + 'c') * 0.11;

  /* ---------- состояние ---------- */
  let J = null, N = [], W = 390, H = 844, HS = 610, DPR = 1;
  let cam = 0, camV = 0, tok = 0, startIdx = 0, mode = VIEW, palAt = [], landAt = [];
  let film = null, filmed = false, GLOW = 1, offY = 0;   // film — режим «Кино»: {from, to, xs, ts, dur, t0, moving}
  const nodeTod = i => N[i].tod || (!J.last && i <= startIdx + 1 ? 'dawn' : CYCLE[(i + 9) % CYCLE.length]);   // старт — предрассветный Иордан (AP6)

  function setJourney(j) {
    J = j; N = j.nodes;
    palAt = N.map((n, i) => PAL[nodeTod(i)] || PAL.dusk);
    palAt = palAt.map(p => ({sky: p.sky.map(hex), pl: p.pl.map(hex), haze: hex(p.haze), stars: p.stars, glow: p.glow, sun: p.sun}));
    landAt = N.map(n => LANDP[landOf(n.place)]);
    startIdx = Math.max(0, N.findIndex(n => n.kind === 'john' && n.events && n.events.length));
    tok = j.token ? N.findIndex(n => n.id === j.token.node) : startIdx;
    if (tok < 0) tok = startIdx;
    if (COVER) { tok = Math.max(0, N.findIndex(n => n.id === COVER)); cam = tok; }
    else if (mode === 'end' && !filmed && j.read.includes(CH)) { filmed = true; startFilm(); }
    else if (!film) cam = mode === 'end' ? tok : j.finished ? finalIdx() : tok;
    ui(); draw();
  }
  const finalIdx = () => { const i = N.findIndex(n => (n.refs || []).some(r => r.ref.startsWith('JHN.21.1'))); return i < 0 ? N.length - 1 : i; };

  /* ---------- атмосфера в точке камеры ---------- */
  function palMix(u) {
    const i = clamp(Math.floor(u), 0, N.length - 1), k = clamp(i + 1, 0, N.length - 1), t = sstep(clamp(u - i, 0, 1));
    const a = palAt[i], b = palAt[k];
    return {sky: a.sky.map((c, m) => mixc(c, b.sky[m], t)), pl: a.pl.map((c, m) => mixc(c, b.pl[m], t)), haze: mixc(a.haze, b.haze, t),
      stars: a.stars + (b.stars - a.stars) * t, glow: a.glow + (b.glow - a.glow) * t, sun: t < 0.5 ? a.sun : b.sun, sunT: t < 0.5 ? 1 - t * 2 : t * 2 - 1};
  }
  function landMix(u) {
    const i = clamp(Math.floor(u), 0, N.length - 1), k = clamp(i + 1, 0, N.length - 1), t = sstep(clamp(u - i, 0, 1));
    return landAt[i].map((v, m) => v + (landAt[k][m] - v) * t);
  }

  /* ---------- планы ---------- */
  const PL = [   // f — параллакс, y — линия гребня (доля высоты сцены), a — амплитуда, sc — масштаб шума
    {f: 0.3, y: 0.585, a: 46, sc: 1 / 120, s: 'far'},
    {f: 0.55, y: 0.655, a: 24, sc: 1 / 90, s: 'mid'},
    {f: 0.8, y: 0.715, a: 16, sc: 1 / 70, s: 'near'},
    {f: 1, y: 0.82, a: 9, sc: 1 / 60, s: 'fg'}];
  const sxOf = (u, f) => (u - cam) * SP * f + W * WALK;             // экранный x события u на плане f
  const uOf = (sx, f) => cam + (sx - W * WALK) / (SP * f);          // событие под экранным x на плане f
  const kY = () => HS / 610;
  function ridgeY(p, sx) {
    const P = PL[p], u = uOf(sx, P.f), wx = u * SP * P.f, L = landMix(u), k = kY();
    let amp = P.a * k, y = P.y * HS;
    if (p === 0) { amp *= L[0]; y -= (L[0] - 1) * 18 * k; }
    if (p === 1) amp *= L[2];
    if (p === 2) { amp *= L[3]; y += L[4] * 26 * k; }
    let h = fbm(wx * P.sc, P.s);
    if (p === 0 && L[1] > 0.01) h = h * (1 - L[1]) + Math.pow(fbm(wx * P.sc * 1.4, 'peak'), 2.2) * 1.6 * L[1];
    if (L[5] > 0.01 && p > 0) h = h * (1 - L[5]) + (0.5 + 0.5 * Math.sin(wx / 46)) * 0.5 * L[5];
    return y - h * amp;
  }
  function fillRidge(p, col) {
    cx.beginPath(); cx.moveTo(-4, HS + 400);
    for (let x = -4; x <= W + 8; x += 5) cx.lineTo(x, ridgeY(p, x));
    cx.lineTo(W + 8, HS + 400); cx.closePath(); cx.fillStyle = rgba(col); cx.fill();
  }

  /* ---------- декорации ---------- */
  function glow(x, y, r, a) {
    if (a <= 0.01) return;
    const g = cx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(242,190,110,' + 0.55 * a + ')'); g.addColorStop(1, 'rgba(242,190,110,0)');
    cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const WIN = a => 'rgba(246,207,134,' + a + ')';
  function house(x, y, w, h, col, lit, R) {
    cx.fillStyle = col; cx.fillRect(x, y - h, w, h); cx.fillRect(x - 1, y - h - 2, w + 2, 2);
    if (lit > 0.02 && R() > 0.25) { cx.fillStyle = WIN(lit); cx.fillRect(x + w * 0.3, y - h * 0.62, Math.max(2, w * 0.2), Math.max(2.5, h * 0.25)); }
  }
  function palm(x, y, s, col) {
    cx.fillStyle = col; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + 3 * s, y - 30 * s, x + 6 * s, y - 60 * s); cx.lineTo(x + 8 * s, y - 60 * s); cx.quadraticCurveTo(x + 5 * s, y - 30 * s, x + 3 * s, y); cx.fill();
    const tx = x + 7 * s, ty = y - 61 * s;
    for (let k = 0; k < 7; k++) { const a = -Math.PI + k * Math.PI / 6; cx.beginPath(); cx.moveTo(tx, ty); cx.quadraticCurveTo(tx + Math.cos(a) * 14 * s, ty + Math.sin(a) * 10 * s - 6 * s, tx + Math.cos(a) * 24 * s, ty + Math.sin(a) * 6 * s + 8 * s); cx.lineWidth = 3 * s; cx.strokeStyle = col; cx.stroke(); }
  }
  function olive(x, y, s, col) {
    cx.fillStyle = col; cx.fillRect(x - 1.2 * s, y - 10 * s, 2.4 * s, 10 * s);
    cx.beginPath(); cx.arc(x - 5 * s, y - 13 * s, 6 * s, 0, 7); cx.arc(x + 4 * s, y - 15 * s, 7 * s, 0, 7); cx.arc(x, y - 19 * s, 6 * s, 0, 7); cx.fill();
  }
  function boat(x, y, s, col) {
    cx.fillStyle = col; cx.beginPath(); cx.moveTo(x - 14 * s, y); cx.lineTo(x + 14 * s, y); cx.lineTo(x + 10 * s, y + 5 * s); cx.lineTo(x - 10 * s, y + 5 * s); cx.fill();
    cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x, y - 18 * s); cx.lineTo(x + 9 * s, y - 2 * s); cx.closePath(); cx.fill();
  }
  function walls(x, y, w, s, col, lit, R) {
    cx.fillStyle = col; cx.fillRect(x, y - 14 * s, w, 14 * s);
    for (let t = 0; t <= w; t += 22 * s) cx.fillRect(x + t - 3 * s, y - 22 * s, 7 * s, 22 * s);
    for (let t = 2 * s; t < w; t += 6 * s) cx.fillRect(x + t, y - 16 * s, 3 * s, 2 * s);
    if (lit > 0.02) for (let t = 10 * s; t < w; t += 15 * s) if (R() > 0.4) { cx.fillStyle = WIN(lit); cx.fillRect(x + t, y - 10 * s, 2.4 * s, 3 * s); cx.fillStyle = col; }
  }
  function temple(x, y, s, col, lit) {
    cx.fillStyle = col; cx.fillRect(x - 26 * s, y - 16 * s, 52 * s, 16 * s); cx.fillRect(x - 14 * s, y - 34 * s, 28 * s, 18 * s); cx.fillRect(x - 16 * s, y - 36 * s, 32 * s, 3 * s);
    if (lit > 0.02) { cx.fillStyle = WIN(lit); cx.fillRect(x - 3 * s, y - 28 * s, 6 * s, 12 * s); }
  }
  function crosses(x, y, s, col) {
    cx.fillStyle = col;
    [[-14, 0.75], [0, 1], [14, 0.75]].forEach(([dx, k]) => { cx.fillRect(x + dx * s - 1 * s, y - 26 * s * k, 2 * s, 26 * s * k); cx.fillRect(x + dx * s - 6 * s * k, y - 21 * s * k, 12 * s * k, 2 * s); });
  }
  function tomb(x, y, s, col) {
    cx.fillStyle = col; cx.beginPath(); cx.moveTo(x - 22 * s, y); cx.quadraticCurveTo(x - 18 * s, y - 24 * s, x + 4 * s, y - 26 * s); cx.quadraticCurveTo(x + 24 * s, y - 20 * s, x + 24 * s, y); cx.fill();
    cx.beginPath(); cx.arc(x + 14 * s, y - 7 * s, 7 * s, 0, 7); cx.fill();
  }
  function reeds(x, y, s, col) { cx.strokeStyle = col; cx.lineWidth = 1.2 * s; for (let k = -3; k <= 3; k++) { cx.beginPath(); cx.moveTo(x + k * 3 * s, y); cx.quadraticCurveTo(x + k * 3 * s + 2 * s, y - 8 * s, x + k * 4 * s, y - (14 + (k & 1) * 4) * s); cx.stroke(); } }
  function fire(x, y, s, lit) { if (lit <= 0.02) return; glow(x, y - 4 * s, 22 * s, lit); cx.fillStyle = WIN(lit); cx.beginPath(); cx.moveTo(x - 3 * s, y); cx.quadraticCurveTo(x, y - 10 * s, x + 3 * s, y); cx.fill(); }
  function dashBox(x, y, w, h) { cx.save(); cx.setLineDash([1.5, 1.5]); cx.strokeStyle = 'rgba(242,246,248,0.38)'; cx.lineWidth = 1; cx.strokeRect(x, y - h, w, h); cx.restore(); }
  function qmark(x, y) {
    cx.save(); cx.globalAlpha = 0.6; cx.setLineDash([1.5, 1.5]); cx.strokeStyle = 'rgba(242,246,248,0.5)'; cx.beginPath(); cx.arc(x, y, 7, 0, 7); cx.stroke(); cx.setLineDash([]);
    cx.fillStyle = 'rgba(242,246,248,0.75)'; cx.font = '700 9px Roboto,system-ui'; cx.textAlign = 'center'; cx.fillText('?', x, y + 3.2); cx.restore();
  }

  // Как выглядит событие i сейчас: lit — горит (0..1), ghost — пунктир «пройдено, не открыто».
  function look(i) {
    const n = N[i]; let st = n.state;
    if (!J.last && i < startIdx && n.kind === 'other') st = 'skipped';       // старт: синоптика до Ин 1:19 уже позади
    let lit = st === 'read' ? 1 : 0;
    if (film && i > film.from && i <= film.to && st === 'read') lit = clamp((cam - i + 0.25) / 0.35, 0, 1);
    return {lit, ghost: st === 'skipped'};
  }
  function decor(i, p, col, s) {
    const n = N[i], P = PL[p], x = sxOf(i, P.f) + (p === 3 ? 74 * s : 0);
    if (x < -90 || x > W + 90) return;
    const y = ridgeY(p, x) + 2, R = rnd(hash(n.id + p)), land = landOf(n.place), lk = look(i), lit = lk.lit * GLOW;
    const big = p === 3;
    if (lk.ghost) cx.globalAlpha = 0.55;
    if (lit > 0.02) glow(x, y - 10 * s, (big ? 70 : 30) * s, lit * (big ? 0.95 : 0.8));
    if (land === 'city') { walls(x - 40 * s, y, 80 * s, s, col, lit, R); if (/temple|treasury|portico/.test(n.place)) temple(x, y - 12 * s, s, col, lit); }
    else if (land === 'golgotha') crosses(x, y - 2 * s, s, col);
    else if (land === 'garden') { olive(x - 16 * s, y, s, col); olive(x + 12 * s, y, s * 0.85, col); if (/tomb/.test(n.place)) tomb(x + 2 * s, y, s * 0.8, col); else fire(x - 2 * s, y, s, lit); }
    else if (land === 'lake' || land === 'coast') { boat(x + 18 * s, y + (p === 2 ? 10 : 4) * s, s * 0.9, col); house(x - 22 * s, y, 12 * s, 9 * s, col, lit, R); house(x - 9 * s, y, 9 * s, 7 * s, col, lit, R); }
    else if (land === 'river') { reeds(x - 18 * s, y, s, col); reeds(x + 20 * s, y, s * 0.8, col); fire(x, y, s, lit); }
    else if (land === 'desert') { cx.fillStyle = col; cx.beginPath(); cx.ellipse(x - 10 * s, y, 9 * s, 4 * s, 0, Math.PI, 0); cx.fill(); fire(x + 8 * s, y, s, lit); }
    else if (land === 'mountain') { cx.fillStyle = col; cx.beginPath(); cx.moveTo(x - 14 * s, y); cx.lineTo(x - 4 * s, y - 12 * s); cx.lineTo(x + 6 * s, y); cx.fill(); fire(x + 12 * s, y, s, lit); }
    else if (land === 'oasis') { palm(x - 18 * s, y, s * 0.6, col); palm(x + 16 * s, y, s * 0.5, col); house(x - 6 * s, y, 12 * s, 9 * s, col, lit, R); }
    else { const k = land === 'village' ? (big ? 5 : 3) + (R() * 3 | 0) : 1 + (R() * 2 | 0); for (let h = 0; h < k; h++) house(x - 20 * s + h * 11 * s + R() * 3, y, (8 + R() * 6) * s, (6 + R() * 6) * s, col, lit, R); if (land === 'hills') olive(x + 22 * s, y, s * 0.8, col); }
    if (big && (land === 'village' || land === 'hills' || land === 'oasis')) palm(x + 44 * s, y, s * 0.9, col);
    if (lk.ghost) { cx.globalAlpha = 1; dashBox(x - 4 * s, y, 8 * s, 14 * s); if (p === 2) qmark(x, y - 30 * s); }
  }

  function walker(x, y, s, col, moving, t) {
    const b = moving ? Math.sin(t / 110) * 1.2 : 0;
    cx.fillStyle = 'rgba(0,0,0,0.35)'; cx.beginPath(); cx.ellipse(x, y + 2, 14 * s, 3 * s, 0, 0, 7); cx.fill();
    cx.fillStyle = col; cx.beginPath(); cx.arc(x, y - 26 * s + b, 4 * s, 0, 7); cx.fill();
    cx.beginPath(); cx.moveTo(x - 6 * s, y); cx.lineTo(x - 3 * s, y - 21 * s + b); cx.lineTo(x + 3 * s, y - 21 * s + b); cx.lineTo(x + 7 * s, y); cx.fill();
    cx.strokeStyle = col; cx.lineWidth = 1.6 * s; cx.beginPath(); cx.moveTo(x + 8 * s, y + 2); cx.lineTo(x + 11 * s, y - 30 * s + b); cx.stroke();
  }

  /* ---------- кадр ---------- */
  const STARS = Array.from({length: 70}, (_, k) => { const R = rnd(k * 977 + 13); return [R(), R() * 0.62, R() * 0.9 + 0.4, R()]; });
  function draw(now = performance.now()) {
    if (!J) return;
    const pal = palMix(cam), k = kY();
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cx.clearRect(0, 0, W, H);
    cx.setTransform(DPR, 0, 0, DPR, 0, offY * DPR);
    GLOW = pal.glow * 0.7 + 0.3;
    // небо
    const sky = cx.createLinearGradient(0, 0, 0, PL[1].y * HS);
    sky.addColorStop(0, rgba(pal.sky[0])); sky.addColorStop(0.55, rgba(pal.sky[1])); sky.addColorStop(1, rgba(pal.sky[2]));
    cx.fillStyle = sky; cx.fillRect(0, -offY, W, HS + 40 + offY);
    if (pal.stars > 0.02) { cx.fillStyle = '#F2F6F8'; for (const [sx, sy, r, ph] of STARS) { cx.globalAlpha = pal.stars * (0.35 + 0.35 * Math.sin(now / 900 + ph * 9)); cx.beginPath(); cx.arc(((sx * W * 1.4 - cam * 2) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2, sy * HS, r * 0.7, 0, 7); cx.fill(); } cx.globalAlpha = 1; }
    // солнце / луна
    if (pal.sun === 'set') moon(0.22 * W, 0.32 * HS, k, pal);
    const sp = {low: [0.78, 0.56], mid: [0.74, 0.3], high: [0.66, 0.14], set: [0.77, 0.62], moon: [0.22, 0.2]}[pal.sun];
    if (sp) {
      const x = sp[0] * W, y = sp[1] * HS, g = cx.createRadialGradient(x, y, 0, x, y, (pal.sun === 'moon' ? 40 : pal.sun === 'set' ? 150 : 90) * k);
      g.addColorStop(0, pal.sun === 'moon' ? 'rgba(233,226,207,0.25)' : 'rgba(246,209,149,0.6)'); g.addColorStop(1, 'rgba(246,209,149,0)');
      cx.fillStyle = g; cx.fillRect(0, 0, W, HS);
      cx.fillStyle = pal.sun === 'moon' ? 'rgba(233,226,207,0.9)' : 'rgba(250,228,180,0.85)';
      cx.beginPath(); cx.arc(x, y, (pal.sun === 'moon' ? 9 : pal.sun === 'set' ? 0 : 8) * k, 0, 7); cx.fill();
      if (pal.sun === 'moon') { cx.fillStyle = rgba(pal.sky[1]); cx.beginPath(); cx.arc(x + 5 * k, y - 3 * k, 8 * k, 0, 7); cx.fill(); }
    }
    // дальний план + дымка
    fillRidge(0, pal.pl[0]);
    for (let i = Math.floor(uOf(-80, PL[0].f)); i <= uOf(W + 80, PL[0].f); i++) if (N[i] && landOf(N[i].place) === 'mountain') {   // снег
      const x = sxOf(i, PL[0].f), y = ridgeY(0, x); cx.fillStyle = 'rgba(235,238,240,0.5)'; cx.beginPath(); cx.moveTo(x - 9, y + 6); cx.lineTo(x, y - 1); cx.lineTo(x + 9, y + 6); cx.fill(); }
    haze(PL[0].y * HS - 30 * k, 70 * k, pal.haze, 0.32);
    // средний план с дальними огнями
    fillRidge(1, pal.pl[1]);
    each(1, i => decor(i, 1, rgba(mixc(pal.pl[1], [0, 0, 0], 0.12)), 0.55 * k));
    // вода (озеро, река, море) — между средним и ближним планом
    water(pal, k);
    haze(PL[1].y * HS - 10 * k, 50 * k, pal.haze, 0.22);
    // ближний план: каждое событие
    fillRidge(2, pal.pl[2]);
    each(2, i => decor(i, 2, rgba(mixc(pal.pl[2], [0, 0, 0], 0.18)), 0.8 * k));
    // передний план: ключевые события крупно
    fillRidge(3, pal.pl[3]);
    const fgc = rgba(mixc(pal.pl[3], [0, 0, 0], 0.3));
    each(3, i => { const x0 = sxOf(i, 1), R = rnd(hash(N[i].id + 'veg')), l = landOf(N[i].place);   // растительность переднего плана
      if (l === 'city' || l === 'lake' || l === 'river') return;
      const x = x0 + 30 + R() * 50, y = ridgeY(3, x) + 4; if (R() < 0.55) (l === 'oasis' || l === 'desert' ? palm : olive)(x, y, (l === 'oasis' || l === 'desert' ? 1.1 : 1.6) * k, fgc); });
    each(3, i => { if (N[i].key) decor(i, 3, fgc, (/^city|golgotha/.test(landOf(N[i].place)) ? 1.05 : 1.6) * k); });
    // путник
    const wx = film ? W * WALK : sxOf(tok, 1);
    if (VIEW !== 'cover' && wx > -30 && wx < W + 30) walker(wx, ridgeY(3, wx) + 10 * k, 1.05 * k, '#070D10', !!film && film.moving, now);
    facts();
  }
  function moon(x, y, k, pal) { cx.fillStyle = 'rgba(233,226,207,0.85)'; cx.beginPath(); cx.arc(x, y, 8 * k, 0, 7); cx.fill(); cx.fillStyle = rgba(mixc(pal.sky[0], pal.sky[1], 0.4)); cx.beginPath(); cx.arc(x + 4.5 * k, y - 3 * k, 7 * k, 0, 7); cx.fill(); }
  function each(p, fn) { const a = Math.floor(uOf(-100, PL[p].f)), b = Math.ceil(uOf(W + 100, PL[p].f)); for (let i = Math.max(0, a); i <= Math.min(N.length - 1, b); i++) fn(i); }
  function haze(y, h, c, a) { const g = cx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, rgba(c, 0)); g.addColorStop(1, rgba(c, a)); cx.fillStyle = g; cx.fillRect(0, y, W, h); }
  const wc = document.createElement('canvas'), wx2 = wc.getContext('2d');
  function water(pal, k) {
    const y = (PL[1].y + 0.012) * HS, h = Math.ceil(38 * k), mask = cx.createLinearGradient(0, 0, W, 0); let any = false;
    for (let x = 0; x <= W; x += 12) { const w = landMix(uOf(x, PL[2].f))[4]; any = any || w > 0.03; mask.addColorStop(x / W, 'rgba(0,0,0,' + w + ')'); }
    if (!any) return;
    if (wc.width !== W * DPR || wc.height !== h * DPR) { wc.width = W * DPR; wc.height = h * DPR; } else wx2.clearRect(0, 0, W, h); wx2.setTransform(DPR, 0, 0, DPR, 0, 0);
    const g = wx2.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgba(mixc(pal.sky[2], pal.haze, 0.3), 0.85)); g.addColorStop(1, rgba(pal.pl[2], 0.9));
    wx2.fillStyle = g; wx2.fillRect(0, 0, W, h);
    wx2.fillStyle = rgba(pal.sky[2], 0.35); for (let r = 4; r < h; r += 5) wx2.fillRect(((r * 37) % 60) - 30, r, W + 60, 0.7);   // блики
    wx2.globalCompositeOperation = 'destination-in'; wx2.fillStyle = mask; wx2.fillRect(0, 0, W, h); wx2.globalCompositeOperation = 'source-over';
    cx.drawImage(wc, 0, y, W, h);
  }
  /* ---------- факты по пути ---------- */
  function facts() {
    const el = $('fact'); let best = null;
    each(2, i => { const f = (N[i].facts || []).find(x => x.open); if (f && look(i).lit > 0.5) { const x = sxOf(i, PL[2].f); if (x > 40 && x < W - 40 && (!best || Math.abs(x - W / 2) < Math.abs(best.x - W / 2))) best = {x, i, f}; } });
    if (!best || VIEW === 'cover') { el.classList.remove('on'); return; }
    el.querySelector('span').textContent = best.f.title;
    el.style.left = clamp(best.x - 40, 12, W - 190) + 'px';
    el.style.top = Math.max(8, ridgeY(2, best.x) + offY - 92 * kY()) + 'px';
    el.classList.add('on');
  }

  /* ---------- интерфейс ---------- */
  const STAGES = () => J.stages;
  const chapterFirst = c => N.findIndex(n => n.kind === 'john' && n.chapter === c);
  const chapterPlace = c => { const ns = N.filter(n => n.kind === 'john' && n.chapter === c); const n = ns.find(x => x.key && x.placeName) || ns.find(x => x.placeName); return n ? n.placeName : ''; };
  const stageOfIdx = i => J.stages.findIndex(s => s.id === N[i].stage);
  const cap1 = s => s.toUpperCase();
  function ui() {
    if (VIEW === 'cover') return;
    const empty = !J.last, fin = J.finished && mode !== 'end';
    $('intro').style.display = empty ? 'flex' : 'none';
    $('cap').style.display = empty || fin ? 'none' : 'flex';
    $('final').style.display = fin ? 'flex' : 'none';
    $('line').style.display = fin ? 'none' : 'flex';
    $('cta').style.display = fin || !J.next ? 'none' : 'flex';
    if (H >= 520) document.documentElement.style.setProperty('--botH', fin ? '360px' : '300px');
    if (J.next) $('cta').innerHTML = (empty ? 'Начать · ' : 'Дальше · ') + J.next.label + (J.next.minutes ? ' <i>· ~' + J.next.minutes + ' мин</i>' : '');
    if (fin) {
      const john = N.filter(n => n.kind === 'john').length;
      $('fk').textContent = 'ИН 21 · ЭТАП 7 / 7';
      $('fs').textContent = '21 глава и ' + john + ' событий';
      $('fa').textContent = john + ' событий · ' + J.stages.length + ' этапов';
      $('fo').textContent = 'Ещё ' + (N.length - john) + ' событий';
    }
    if (mode === 'end') $('done').textContent = 'Глава ' + CH + ' прочитана';
    line(); caption(); stagesList();
  }
  function caption() {
    if (!J || VIEW === 'cover') return;
    const i = clamp(Math.round(cam), 0, N.length - 1), n = N[i], el = $('cap');
    if (film) { // в «Кино» подпись только у ключевых событий
      const k = N.findIndex((x, m) => x.key && m > film.from && m <= film.to && Math.abs(m - cam) < 0.6);
      el.style.opacity = k < 0 ? 0 : 1; if (k < 0) return; return fillCap(N[k]);
    }
    el.style.opacity = 1; fillCap(n);
    const away = Math.abs(cam - tok) > 1.5 && J.last;
    $('here').style.display = away ? 'flex' : 'none';
  }
  function fillCap(n) {
    const el = $('cap');
    el.querySelector('b').textContent = n.title;
    el.querySelector('.ref').textContent = (n.refs || []).map(r => r.label).join(' · ') || '';
    el.querySelector('.pl').textContent = n.placeName || '';
    el.classList.toggle('dim', n.state !== 'read');
    el.dataset.node = n.id;
  }
  // Линия снизу: отрезок от чекпоинта прочитанной главы до следующего, точки — события.
  function line() {
    const svg = $('lsvg'), empty = !J.last;
    let a, b, la, lb;
    if (empty) { a = 0; b = Math.max(chapterFirst(2), startIdx + 1); la = 'МФ МК ЛК · ' + N.slice(0, startIdx).filter(n => n.kind === 'other').length; lb = 'ИН 2 · ' + J.stages[1].title; }
    else if (J.finished || !J.next) { a = chapterFirst(J.last); b = N.length - 1; la = 'ИН ' + J.last + ' · ' + chapterPlace(J.last); lb = ''; }
    else { const nx = +J.next.chapterId.split('.')[1]; a = chapterFirst(J.last); b = chapterFirst(nx); if (b <= a) b = Math.min(N.length - 1, tok + 6); la = 'ИН ' + J.last + ' · ' + chapterPlace(J.last); lb = 'ИН ' + nx + ' · ' + chapterPlace(nx); }
    if (a < 0) a = 0;
    const L = 16, R = W - 16, X = i => L + (R - L) * (i - a) / Math.max(1, b - a);
    const cur = empty ? startIdx : (film ? clamp(cam, a, b) : tok);
    let s = '<defs><radialGradient id="g2"><stop offset="0" stop-color="#F2BE6E" stop-opacity=".5"/><stop offset="1" stop-color="#F2BE6E" stop-opacity="0"/></radialGradient></defs>';
    s += '<path d="M' + L + ' 12H' + X(cur) + '" stroke="' + (empty ? 'rgba(242,246,248,.35)' : '#B8E026') + '" stroke-width="2" stroke-linecap="round"' + (empty ? ' stroke-dasharray="1.5 3"' : '') + '/>';
    s += '<path d="M' + X(cur) + ' 12H' + R + '" stroke="rgba(242,246,248,.22)" stroke-width="2" stroke-linecap="round"/>';
    const step = Math.max(1, Math.ceil((b - a) / 34));
    for (let i = a; i <= b; i += step) {
      const x = X(i), lk = look(i);
      if (i === b && !empty) { s += '<circle cx="' + x + '" cy="12" r="5" fill="#19252A" stroke="#F2F6F8" stroke-width="1.6"/>'; continue; }
      if (lk.lit > 0.5 && i <= cur) s += '<circle cx="' + x + '" cy="12" r="8" fill="url(#g2)"/><circle cx="' + x + '" cy="12" r="3" fill="#B8E026"/>';
      else s += '<circle cx="' + x + '" cy="12" r="3" fill="#19252A" stroke="rgba(242,246,248,' + (i < cur ? .55 : .35) + ')" stroke-dasharray="1.5 1.5"/>';
    }
    s += '<circle cx="' + X(cur) + '" cy="12" r="12" fill="url(#g2)"/><circle cx="' + X(cur) + '" cy="12" r="6" fill="#B8E026" stroke="#19252A" stroke-width="2"/>';
    svg.setAttribute('viewBox', '0 0 ' + W + ' 24'); svg.innerHTML = s;
    $('cpA').textContent = la; $('cpB').textContent = lb;
    const si = empty ? 0 : stageOfIdx(Math.round(film ? cam : tok));
    $('stg').textContent = 'Этап ' + (si + 1) + ' / ' + J.stages.length + ' · ' + J.stages[si].title;
    $('pos').textContent = (empty ? 0 : Math.round(film ? cam : tok) + 1) + ' / ' + N.length;
  }
  // AP5: хронология целиком.
  function stagesList() {
    const ul = $('stages'), cur = Math.max(0, J.stages.findIndex(x => x.current));
    ul.innerHTML = J.stages.map((s, k) => {
      const cnt = N.filter(n => n.stage === s.id).length, cls = s.done ? 'done' : k === cur ? 'cur' : '';
      const ch = 'ИН ' + s.from + (s.to > s.from ? '–' + s.to : '');
      return '<li class="' + cls + '" data-stage="' + k + '"><span class="dot"></span><div><strong>' + s.title + '</strong><small>' + ch + ' · ' + cnt + ' событий</small></div><em>' + (s.done ? 'пройден' : k === cur ? 'текущий' : 'впереди') + '</em></li>';
    }).join('');
    $('shpos').textContent = (J.last ? tok + 1 : 0) + ' / ' + N.length;
    $('rng').max = N.length - 1;
  }
  function strip() {
    const c = $('strip'), r = c.getBoundingClientRect(), d = DPR; c.width = r.width * d; c.height = r.height * d;
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    const w = r.width, h = r.height, X = i => (i + 0.5) / N.length * w;
    const hz = g.createLinearGradient(0, 0, w, 0);   // атмосфера пути — плавно, без полос
    let acc0 = 0;   // цвет этапа — среднее атмосфер его событий, стоп в середине этапа
    J.stages.forEach(st => { const ids = N.map((n, i) => n.stage === st.id ? i : -1).filter(i => i >= 0);
      const c = ids.reduce((m, i) => mixc(palAt[i].sky[1], palAt[i].sky[2], 0.85).map((v, q) => m[q] + v / ids.length), [0, 0, 0]);
      hz.addColorStop(clamp((acc0 + ids.length / 2) / N.length, 0, 1), rgba(c)); acc0 += ids.length; });
    g.fillStyle = hz; g.fillRect(0, 0, w, h);
    const top = g.createLinearGradient(0, 0, 0, h); top.addColorStop(0, 'rgba(8,13,17,.55)'); top.addColorStop(0.6, 'rgba(8,13,17,0)'); g.fillStyle = top; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0C1418'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 3) g.lineTo(x, h * 0.68 - fbm(x / 26, 'strip') * h * 0.28); g.lineTo(w, h); g.fill();
    for (let i = 0; i < N.length; i++) if (look(i).lit > 0.5) { g.fillStyle = 'rgba(246,207,134,.9)'; g.fillRect(X(i) - 0.6, h * 0.74, 1.2, 1.6); }
    let acc = 0; g.fillStyle = 'rgba(242,246,248,.25)'; J.stages.forEach(s => { acc += N.filter(n => n.stage === s.id).length; g.fillRect(acc / N.length * w, 4, 1, h - 8); });
    if (J.last) { g.fillStyle = '#B8E026'; g.fillRect(X(tok) - 1, 2, 2, h - 4); }
  }
  function openSheet(on) {
    const sh = $('sheet');
    if (on) { sh.classList.add('on'); requestAnimationFrame(() => { sh.classList.add('open'); strip(); $('rng').value = Math.round(cam); }); }
    else { sh.classList.remove('open'); setTimeout(() => sh.classList.remove('on'), 300); }
  }

  /* ---------- «Кино»: от прошлой точки до новой (AP2) ---------- */
  function startFilm() {
    const prev = J.read.filter(c => c < CH);
    let from = prev.length ? N.reduce((m, n, i) => n.kind === 'john' && n.chapter === Math.max(...prev) ? i : m, -1) : startIdx - 1;
    const to = tok;
    if (from >= to) from = Math.max(0, to - 3);
    from = Math.max(from, to - 60);                       // длинный прыжок — не дольше ~14 с
    // профиль скорости: замедление у ключевых событий, мягкий старт и посадка
    const STEP = 0.02, xs = [], ts = []; let t = 0;
    for (let u = from; u <= to + 1e-6; u += STEP) {
      let w = 1; for (let i = Math.ceil(from); i <= to; i++) if (N[i].key) w = Math.min(w, 0.3 + 0.7 * clamp(Math.abs(u - i) / 0.5, 0, 1));
      const e = Math.min(u - from, to - u); w *= 0.25 + 0.75 * sstep(clamp(e / 0.8, 0, 1));
      xs.push(u); ts.push(t); t += STEP / w;
    }
    const dur = clamp(2.5 + (to - from) * 0.55, 4, 14), scale = dur / t;
    film = {from, to, xs, ts: ts.map(v => v * scale), dur, t0: performance.now(), moving: true};
    cam = from;
    if (RM) seek(dur); else if (TSTOP != null) seek(TSTOP); else requestAnimationFrame(tick);
  }
  function seek(sec) {
    const {xs, ts, dur} = film; sec = clamp(sec, 0, dur);
    let k = ts.findIndex(v => v >= sec); if (k < 0) k = ts.length - 1;
    const a = Math.max(0, k - 1), f = ts[k] === ts[a] ? 0 : (sec - ts[a]) / (ts[k] - ts[a]);
    cam = xs[a] + (xs[k] - xs[a]) * f; film.moving = sec < dur;
    if (!film.moving) { $('done').classList.add('on'); cam = film.to; film = null; }
    line(); caption(); draw();
  }
  function tick(now) { if (!film) return; const sec = (now - film.t0) / 1000; seek(sec); if (film) requestAnimationFrame(tick); }

  /* ---------- ввод ---------- */
  let drag = null, raf = 0;
  function loop() { raf = 0; if (Math.abs(camV) > 0.0004) { cam = clamp(cam + camV, 0, N.length - 1); camV *= 0.92; raf = requestAnimationFrame(loop); } caption(); line(); draw(); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  cv.addEventListener('pointerdown', e => { if (film) { seek(film.dur); return; } if (!J || VIEW === 'cover') return; $('done').classList.remove('on'); drag = {x: e.clientX, c: cam, t: e.timeStamp, moved: false, lx: e.clientX, lt: e.timeStamp}; camV = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true;
    cam = clamp(drag.c - dx / SP, 0, N.length - 1); camV = -(e.clientX - drag.lx) / SP / Math.max(1, (e.timeStamp - drag.lt) / 16); drag.lx = e.clientX; drag.lt = e.timeStamp; kick();
  });
  cv.addEventListener('pointerup', e => {
    if (!drag) return; const d = drag; drag = null;
    if (!d.moved && document.documentElement.classList.contains('compact')) { send({kind: 'open'}); return; }   // блок в итоге главы → «Весь путь»
    if (!d.moved) { // нажатие по событию ближнего плана
      let best = -1, bd = 46; each(2, i => { const dd = Math.abs(sxOf(i, PL[2].f) - e.clientX); if (dd < bd) { bd = dd; best = i; } });
      if (best >= 0 && e.clientY > HS * 0.45 && e.clientY < HS) tapNode(N[best]); camV = 0;
    }
    kick();
  });
  function tapNode(n) { const i = N.indexOf(n), p = palAt[i]; send({kind: 'node', node: n.id, other: n.kind === 'other', colors: [rgba(mixc(p.sky[2], p.pl[2], 0.45)), rgba(p.pl[3])]}); }
  function send(msg) { msg.type = 'bsa-journey-tap'; if (parent !== window) parent.postMessage(msg, '*'); else console.log('tap', msg); }
  document.addEventListener('click', e => {
    if (film && !e.target.closest('[data-tap]')) { seek(film.dur); return; }
    const t = e.target.closest('[data-tap]'); if (t) { const k = t.dataset.tap; send(k === 'next' ? {kind: k, chapterId: J.next && J.next.chapterId} : {kind: k}); return; }
    if (e.target.closest('#cap')) { const n = N.find(x => x.id === $('cap').dataset.node); if (n) tapNode(n); return; }
    if (e.target.closest('#line')) return openSheet(true);
    if (e.target.closest('#here')) { camV = 0; animTo(tok); return; }
    const li = e.target.closest('[data-stage]'); if (li) { const s = J.stages[+li.dataset.stage]; const i = N.findIndex(n => n.stage === s.id); openSheet(false); animTo(i); return; }
    if (e.target.id === 'sheet') openSheet(false);
  });
  $('rng').addEventListener('input', e => { cam = +e.target.value; caption(); line(); draw(); });
  function animTo(i) {
    const a = cam, t0 = performance.now(), d = RM ? 0 : clamp(Math.abs(i - a) * 60, 300, 1400);
    const step = now => { const t = d ? clamp((now - t0) / d, 0, 1) : 1; cam = a + (i - a) * sstep(t); caption(); line(); draw(); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------- размер ---------- */
  function resize() {
    DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    const compact = VIEW !== 'cover' && H < 520; document.documentElement.classList.toggle('compact', compact);
    HS = VIEW === 'cover' || compact ? 610 : Math.max(420, H - 234);
    offY = VIEW === 'cover' ? H * 0.8 - 0.8 * 610 : compact ? H - 104 - 0.82 * 610 : 0;   // кадр: передний план над подписью
    cv.width = W * DPR; cv.height = H * DPR;
    if (J) { ui(); draw(); }
  }
  addEventListener('resize', resize); resize();
  // мерцание звёзд — изредка, без нагрузки
  if (!RM) setInterval(() => { if (J && !film?.moving && !drag && !raf && palMix(cam).stars > 0.05) draw(); }, 120);

  /* ---------- данные ---------- */
  addEventListener('message', e => { const d = e.data || {}; if (d.type === 'bsa-journey' && d.journey) setJourney(d.journey); });
  if (parent !== window) parent.postMessage({type: 'bsa-panorama-ready', view: VIEW}, '*');
  else devLoad();
  // Режим разработки: своё ядро в памяти, состояние приложения не трогаем. ?read=1-4,10 или ?read=all.
  function devLoad() {
    const mem = {}, store = {getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; }};
    try { Object.defineProperty(window, 'localStorage', {value: store, configurable: true}); } catch (_) { return; }
    const root = '../../../../', files = ['data/john-v1.js', 'data/entities-v2.js', 'core/sdk.js', 'formats/map/index.js', 'formats/dossier/index.js', 'formats/research/index.js'];
    const next = () => {
      const f = files.shift();
      if (f) { const s = document.createElement('script'); s.src = root + f; s.onload = next; s.onerror = next; document.head.appendChild(s); return; }
      const B = window.BSA, r = Q.get('read') || '';
      const list = r === 'all' ? Array.from({length: 21}, (_, i) => i + 1) : r.split(',').flatMap(p => { const [x, y] = p.split('-').map(Number); return x ? Array.from({length: (y || x) - x + 1}, (_, i) => x + i) : []; });
      list.forEach(c => B.progress.markRead('JHN.' + c));
      const page = B.zone('pages', Object.assign({page: 'journey'}, CH ? {chapterId: 'JHN.' + CH} : {})).find(p => p.id === 'journey');
      if (page) setJourney(page.journey);
    };
    next();
  }
  window.BSAPano = {seek: s => film && seek(s), state: () => ({cam, tok, view: VIEW, n: N.length})};
})();
