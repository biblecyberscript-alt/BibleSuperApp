// «Путь» — силуэтная панорама (формат Исследование). Экраны AP1–AP7 холста 2XVUt4sGhnnkrhijbCQ1MG.
// Данные: journey из BSA.zone('pages',{page:'journey'}) — присылает приложение (postMessage) или считает сам в режиме разработки.
(function () {
  'use strict';
  const Q = new URLSearchParams(location.search);
  const VIEW = Q.get('view') || 'full', CH = +Q.get('ch') || 0, COVER = Q.get('node');
  const TSTOP = Q.has('t') ? +Q.get('t') : null;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SP = 640;                       // шаг между событиями на плане дороги, px
  const WALK = 0.42;                    // путник по ширине экрана
  const $ = id => document.getElementById(id);
  const cv = $('cv'), cx = cv.getContext('2d');
  if (VIEW === 'cover') document.documentElement.classList.add('cover');

  /* ---------- сцена: scene.js (силуэты, локации, небо по часам) ---------- */
  const S = window.PanoScene; S.setSP(SP); S.setWalk(WALK);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = t => t * t * (3 - 2 * t);
  const rgba = (c, a = 1) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  let J = null, N = [], W = 390, H = 844, HS = 610, DPR = 1;
  let cam = 0, camV = 0, tok = 0, startIdx = 0, mode = VIEW;
  let film = null, filmed = false, offY = 0;   // film — режим «Кино»: {from, to, xs, ts, dur, t0, moving}
  const kY = () => HS / 610;
  const rx = i => (i - cam) * SP + W * WALK;                 // экранный x события на плане дороги
  function setJourney(j) {
    J = j; N = j.nodes; S.init(N);
    startIdx = Math.max(0, N.findIndex(n => n.kind === 'john' && n.events && n.events.length));
    tok = j.token ? N.findIndex(n => n.id === j.token.node) : startIdx;
    if (tok < 0) tok = startIdx;
    if (COVER) { tok = Math.max(0, N.findIndex(n => n.id === COVER)); cam = tok; }
    else if (mode === 'end' && !filmed && j.read.includes(CH)) { filmed = true; startFilm(); }
    else if (!film) cam = mode === 'end' ? tok : j.finished ? finalIdx() : tok;
    ui(); draw();
  }
  const finalIdx = () => { const i = N.findIndex(n => (n.refs || []).some(r => r.ref.startsWith('JHN.21.1'))); return i < 0 ? N.length - 1 : i; };
  // Как выглядит событие i сейчас: lit — горит (0..1), ghost — «пройдено, не открыто».
  function look(i) {
    const n = N[i]; let st = n.state;
    if (!J.last && i < startIdx && n.kind === 'other') st = 'skipped';       // старт: синоптика до Ин 1:19 уже позади
    let lit = st === 'read' ? 1 : 0;
    if (film && i > film.from && i <= film.to && st === 'read') lit = clamp((cam - i + 0.25) / 0.35, 0, 1);
    return {lit, ghost: st === 'skipped'};
  }
  function draw(now = performance.now()) {
    if (!J) return;
    const wx = VIEW === 'cover' ? null : film ? W * WALK : rx(tok);
    S.draw(cx, {W, H, HS, DPR, offY, cam, look, now, view: VIEW,
      walker: wx != null && wx > -60 && wx < W + 60 ? wx : null, frame: Math.floor(Math.abs(cam * SP) / 26) % 6});
    facts();
  }
  S.onReady(() => draw());
  /* ---------- факты по пути ---------- */
  function facts() {
    const el = $('fact'); let best = null;
    for (let i = Math.max(0, Math.floor(cam) - 2); i <= Math.min(N.length - 1, Math.ceil(cam) + 2); i++) {
      const f = (N[i].facts || []).find(x => x.open); if (!f || look(i).lit < 0.5) continue;
      const x = rx(i) + 40; if (x > 40 && x < W - 40 && (!best || Math.abs(x - W / 2) < Math.abs(best.x - W / 2))) best = {x, i, f};
    }
    if (!best || VIEW === 'cover') { el.classList.remove('on'); return; }
    el.querySelector('span').textContent = best.f.title;
    el.style.left = clamp(best.x - 40, 12, W - 190) + 'px';
    el.style.top = Math.max(8, S.roadY(best.x) + offY - 190 * kY()) + 'px';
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
      const c = ids.reduce((m, i) => { const a = S.sky(i); return mixc(a.sky[1], a.sky[2], 0.85).map((v, q) => m[q] + v / ids.length); }, [0, 0, 0]);
      hz.addColorStop(clamp((acc0 + ids.length / 2) / N.length, 0, 1), rgba(c)); acc0 += ids.length; });
    g.fillStyle = hz; g.fillRect(0, 0, w, h);
    const top = g.createLinearGradient(0, 0, 0, h); top.addColorStop(0, 'rgba(8,13,17,.55)'); top.addColorStop(0.6, 'rgba(8,13,17,0)'); g.fillStyle = top; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0C1418'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 3) g.lineTo(x, h * 0.66 - (Math.sin(x / 23) * 0.5 + Math.sin(x / 9.7) * 0.3 + 0.8) * h * 0.14); g.lineTo(w, h); g.fill();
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
      const best = Math.round(cam + (e.clientX - W * WALK) / SP);
      if (best >= 0 && best < N.length && Math.abs(rx(best) - e.clientX) < SP * 0.5 && e.clientY > HS * 0.4 && e.clientY < HS + 40) tapNode(N[best]); camV = 0;
    }
    kick();
  });
  function tapNode(n) { const i = N.indexOf(n); send({kind: 'node', node: n.id, other: n.kind === 'other', colors: S.colors(i)}); }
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
    HS = VIEW === 'cover' ? 610 : compact ? Math.max(380, H * 1.15) : Math.max(420, H - 234);
    offY = VIEW === 'cover' ? H * 0.8 - 0.8 * 610 : compact ? H - 100 - 0.785 * HS : 0;   // кадр: дорога над подписью; в блоке — шире, с небом
    cv.width = W * DPR; cv.height = H * DPR;
    if (J) { ui(); draw(); }
  }
  addEventListener('resize', resize); resize();
  // мерцание звёзд — изредка, без нагрузки
  if (!RM) setInterval(() => { if (!J || film?.moving || drag || raf) return; const a = S.sky(cam); if (a.stars > 0.05 || a.storm > 0.05 || /lake|storm|river|feeding|coast|gerasa/.test(S.scene(Math.round(cam)))) draw(); }, 110);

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
      if (Q.get('at')) { const i = N.findIndex(n => String(n.n) === Q.get('at')); if (i >= 0) { cam = i; caption(); line(); draw(); } }   // кадр у раздела (для проверки)
    };
    next();
  }
  window.BSAPano = {seek: s => film && seek(s), state: () => ({cam, tok, view: VIEW, n: N.length}), nodes: () => N};
})();
