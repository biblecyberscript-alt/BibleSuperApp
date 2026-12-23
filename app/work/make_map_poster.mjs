// Снимок-заставка карты: app/assets/map/overture.webp — три кадра рядом: цветная, тёмная, светлая.
// Это первый кадр карты («Мир», без подписей): приложение показывает его сразу, пока строится живая карта.
// Заодно собирает app/map/land-v1.js — картинку ландшафта с функцией BSA_LAND для карточек мест.
// Запуск из корня репозитория после изменения вида карты:  node app/work/make_map_poster.mjs
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const APP = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); const b = await readFile(join(APP, p)); r.writeHead(200, { 'content-type': T[extname(p)] || 'text/html' }).end(b); } catch { r.writeHead(404).end(); } });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/map/index.html?inapp=1&grow=1&pal=`;
// исполняется в приложении (в файл land-v1.js попадает тело этой функции)
function runtime(D) {
  const RAD = Math.PI / 180, LIME = '#C5F45B';
  let uid = 0;
  const project = (lon, lat) => {   // та же проекция, что у карты: км на восток и на юг
    const p0 = D.proj.lat0 * RAD, lam = (lon - D.proj.lon0) * RAD, phi = lat * RAD, k = 2 * D.proj.R / (1 + Math.sin(p0) * Math.sin(phi) + Math.cos(p0) * Math.cos(phi) * Math.cos(lam));
    return [k * Math.cos(phi) * Math.sin(lam), -k * (Math.cos(p0) * Math.sin(phi) - Math.sin(p0) * Math.cos(phi) * Math.cos(lam))];
  };
  const inside = (rings, x, z) => { let on = false; for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) on = !on; return on; };
  const bbox = rings => { const b = [1e9, -1e9, 1e9, -1e9]; for (const r of rings) for (let i = 0; i < r.length; i += 2) { b[0] = Math.min(b[0], r[i]); b[1] = Math.max(b[1], r[i]); b[2] = Math.min(b[2], r[i + 1]); b[3] = Math.max(b[3], r[i + 1]); } return b; };
  const path = (rings, open) => rings.map(r => { let s = ''; for (let i = 0; i < r.length; i += 2) s += (i ? 'L' : 'M') + r[i] + ' ' + r[i + 1]; return open ? s : s + 'Z'; }).join('');
  function find(spec) {
    const s = String(spec || ''), m = /^pt:([\d.]+),([\d.]+)$/.exec(s);
    if (m) { const p = project(+m[1], +m[2]), reg = Object.keys(D.rings).find(id => inside(D.rings[id], p[0], p[1])); return { pt: p, reg: +reg || 0 }; }
    const i = s.indexOf(':'), type = s.slice(0, i), key = s.slice(i + 1);
    if (type === 'place' && D.places[key]) { const p = D.places[key]; return { pt: [p[0], p[1]], reg: p[2] }; }
    if (type === 'region' && D.regions[key]) return { own: D.rings[D.regions[key]] };
    if (type === 'unit' && D.units[key]) return { own: D.states[key] || [].concat(...D.units[key].map(id => D.rings[id] || [])) };
    if (type === 'area' && D.areas[key]) {
      const a = D.areas[key];
      if (D.rivers[key]) return { line: D.rivers[key] };
      const lake = D.lakes.find(r => { const b = bbox([r]); return Math.abs((b[0] + b[1]) / 2 - a[0]) < 14 && Math.abs((b[2] + b[3]) / 2 - a[1]) < 24; });
      if (lake && /sea|huleh/.test(key)) return { own: [lake] };
      if (key === 'mediterranean') return { at: [-75, -40], r: 120, open: true };   // море: кадр с берегом, без круга
      return { at: [a[0], a[1]], r: a[2] || 90, open: !a[2] };
    }
    return null;
  }
  // границы области, в которой лежит место (или самого контура): ближе этого кадр не подходит
  function area(spec) {
    const f = find(spec); if (!f) return null;
    if (f.own) return { b: bbox(f.own), d: path(f.own) };
    if (f.line) return { b: bbox(f.line) };
    if (f.at) return { b: [f.at[0] - f.r, f.at[0] + f.r, f.at[1] - f.r, f.at[1] + f.r] };
    const r = f.reg && D.rings[f.reg], p = f.pt, b = r ? bbox(r) : [p[0] - 45, p[0] + 45, p[1] - 45, p[1] + 45];
    return { b: [Math.min(b[0], p[0]), Math.max(b[1], p[0]), Math.min(b[2], p[1]), Math.max(b[3], p[1])], d: r ? path(r) : '', pt: p };
  }
  function svg(spec, o) {
    const f = find(spec); if (!f) return '';
    o = o || {}; const W = o.w || 390, H = o.h || 244, asp = W / H, id = 'land' + ++uid;
    // окно в км: место — в правой части кадра, область — вписана в правые 60 % ширины
    let vw, vh, x0, z0;
    const b = f.own ? bbox(f.own) : f.line ? bbox(f.line) : f.at ? [f.at[0] - f.r, f.at[0] + f.r, f.at[1] - f.r, f.at[1] + f.r] : null;
    if (b) {
      vw = Math.max((b[1] - b[0]) / 0.54, (b[3] - b[2]) / 0.74 * asp, 170); vh = vw / asp;
      vw = Math.min(vw, 720); vh = vw / asp;
      x0 = (b[0] + b[1]) / 2 - vw * 0.69; z0 = (b[2] + b[3]) / 2 - vh * 0.5;
      x0 = Math.max(-385, Math.min(345 - vw, x0)); z0 = Math.max(-355, Math.min(375 - vh, z0));   // не заезжать за край карты
    } else {   // точка: видна вся её область; у огромных областей — край не дальше 420 км
      const a = area(spec).b, p = f.pt, fit = Math.max((a[1] - a[0]) / 0.56, (a[3] - a[2]) / 0.78 * asp, 170);
      vw = Math.min(420, fit); vh = vw / asp;
      x0 = (a[0] + a[1]) / 2 - vw * 0.68; z0 = (a[2] + a[3]) / 2 - vh * 0.46;
      x0 = Math.min(p[0] - vw * 0.42, Math.max(p[0] - vw * 0.9, x0)); z0 = Math.min(p[1] - vh * 0.16, Math.max(p[1] - vh * 0.72, z0));
      x0 = Math.max(-385, Math.min(345 - vw, x0)); z0 = Math.max(-355, Math.min(375 - vh, z0));
    }
    const k = W / vw, px = v => +(v / k).toFixed(3);   // px → км этого окна
    const line = (d, col, w, extra) => '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"' + (extra || '') + '/>';
    const part = p => '<svg x="' + p.box[0] + '" y="' + p.box[2] + '" width="' + (p.box[1] - p.box[0]) + '" height="' + (p.box[3] - p.box[2]) + '" viewBox="0 ' + p.y + ' ' + p.w + ' ' + p.h + '" preserveAspectRatio="none"><use href="#' + id + 'i"/></svg>';
    let s = '<svg class="land" viewBox="' + [x0, z0, vw, vh].map(v => v.toFixed(2)).join(' ') + '" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true" style="display:block">' +
      '<defs><image id="' + id + 'i" href="' + D.img + '" width="' + D.W + '" height="' + D.H + '"/>' +
      '<linearGradient id="' + id + 'l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#081014" stop-opacity=".82"/><stop offset=".36" stop-color="#081014" stop-opacity=".56"/><stop offset=".68" stop-color="#081014" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081014" stop-opacity=".3"/><stop offset=".3" stop-color="#081014" stop-opacity="0"/><stop offset=".62" stop-color="#081014" stop-opacity="0"/><stop offset="1" stop-color="#081014" stop-opacity=".5"/></linearGradient></defs>' +
      '<rect x="' + x0 + '" y="' + z0 + '" width="' + vw + '" height="' + vh + '" fill="#0b1317"/>' +
      '<g style="filter:' + (o.light ? 'brightness(1.04)' : 'brightness(.92)') + '">' + D.parts.map(part).join('') + '</g>';
    const reg = f.reg && D.rings[f.reg];
    for (const i in D.rings) if (!f.own || f.own !== D.rings[i]) s += line(path(D.rings[i]), 'rgba(246,244,230,.22)', 1);
    if (reg) s += '<path d="' + path(reg) + '" fill="rgba(197,244,91,.11)" fill-rule="evenodd"/>' + line(path(reg), 'rgba(255,250,230,.8)', 1.5);
    if (f.own) s += '<path d="' + path(f.own) + '" fill="rgba(197,244,91,.2)" fill-rule="evenodd"/>' + line(path(f.own), 'rgba(197,244,91,.3)', 6) + line(path(f.own), LIME, 2);
    if (f.line) s += line(path(f.line, true), 'rgba(197,244,91,.3)', 8) + line(path(f.line, true), LIME, 2.5);
    if (f.at && !f.open) s += '<circle cx="' + f.at[0] + '" cy="' + f.at[1] + '" r="' + f.r + '" fill="rgba(197,244,91,.13)"/>' + line('M' + (f.at[0] - f.r) + ' ' + f.at[1] + 'a' + f.r + ' ' + f.r + ' 0 1 0 ' + 2 * f.r + ' 0a' + f.r + ' ' + f.r + ' 0 1 0 ' + -2 * f.r + ' 0', LIME, 1.5, ' stroke-dasharray="2 6"');
    if (f.pt) { const c = 'cx="' + f.pt[0] + '" cy="' + f.pt[1] + '"'; s += '<circle ' + c + ' r="' + px(21) + '" fill="rgba(197,244,91,.12)"/><circle ' + c + ' r="' + px(13) + '" fill="none" stroke="' + LIME + '" stroke-opacity=".7" stroke-width="' + px(1.5) + '"/><circle ' + c + ' r="' + px(6.5) + '" fill="' + LIME + '" stroke="#0e191d" stroke-width="' + px(3) + '"/>'; }
    const full = 'x="' + x0 + '" y="' + z0 + '" width="' + vw + '" height="' + vh + '"';
    return s + '<rect ' + full + ' fill="url(#' + id + 'l)"/><rect ' + full + ' fill="url(#' + id + 'b)"/></svg>';
  }
  return { svg, area, has: spec => !!find(spec) };
}
const W = 720, H = 844, PALS = ['color', 'graphite', 'parchment'], browser = await chromium.launch();
const shots = await Promise.all(PALS.map(async pal => {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto(url + pal); await page.waitForFunction(() => window.BSAMap && BSAMap.ready, null, { timeout: 90000 });
  await page.addStyleTag({ content: 'body *{visibility:hidden!important}#bsa-map,#bm-gl,.bm-flat,.bm-vig{visibility:visible!important}' });
  await page.waitForTimeout(5000);
  const png = (await page.screenshot()).toString('base64'); await page.close(); return png;
}));
const page = await browser.newPage();
const data = await page.evaluate(async ({ shots, W, H }) => {
  const c = Object.assign(document.createElement('canvas'), { width: W * 3, height: H }), g = c.getContext('2d');
  for (let i = 0; i < 3; i++) { const im = new Image(); im.src = 'data:image/png;base64,' + shots[i]; await im.decode(); g.drawImage(im, W * i, 0, W, H); }
  return c.toDataURL('image/webp', 0.8).split(',')[1];
}, { shots, W, H });
await mkdir(join(APP, 'assets/map'), { recursive: true });
await writeFile(join(APP, 'assets/map/overture.webp'), Buffer.from(data, 'base64'));
console.log('app/assets/map/overture.webp', Math.round(data.length * 0.75 / 1024), 'КБ');

// ---------- картинка ландшафта для карточек мест: app/map/land-v1.js ----------
// Те же цветные гексы, что на карте, сняты строго сверху (подробно — Святая земля, мельче — весь охват),
// плюс контуры областей и функция BSA_LAND.svg(место) — карточке не нужен ни WebGL, ни живая карта.
{
  const DETAIL = [-90, 110, -180, 70], DPPK = 6, WIDE = [-440, 400, -410, 430], WPPK = 1.2;
  const page = await browser.newPage({ viewport: { width: 390, height: H } });
  await page.goto(url + 'color');
  await page.waitForFunction(() => window.BSAMap && BSAMap.ready, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  const got = await page.evaluate(async ({ DETAIL, DPPK, WIDE, WPPK }) => {
    const data = BSAMap.landData(), shots = [BSAMap.landShot(DETAIL, DPPK), BSAMap.landShot(WIDE, WPPK)];
    const size = (b, k) => [Math.round((b[1] - b[0]) * k), Math.round((b[3] - b[2]) * k)], d = size(DETAIL, DPPK), w = size(WIDE, WPPK);
    const c = Object.assign(document.createElement('canvas'), { width: Math.max(d[0], w[0]), height: d[1] + w[1] }), g = c.getContext('2d');
    for (const [i, y] of [[0, 0], [1, d[1]]]) { const im = new Image(); im.src = shots[i]; await im.decode(); g.drawImage(im, 0, y); }
    let img; for (let q = 0.76; ; q -= 0.04) { img = c.toDataURL('image/webp', q); if (img.length * 0.75 < 260 * 1024 || q < 0.4) break; }
    return { data, img, W: c.width, H: c.height, parts: [{ box: WIDE, y: d[1], w: w[0], h: w[1] }, { box: DETAIL, y: 0, w: d[0], h: d[1] }] };
  }, { DETAIL, DPPK, WIDE, WPPK });
  const D = { ...got.data, img: got.img, W: got.W, H: got.H, parts: got.parts };
  const js = `// Сгенерировано app/work/make_map_poster.mjs — руками не править.
// Превью места для карточки: та же цветная карта с контуром области или государства и точкой.
// Контракт: BSA_LAND.svg(spec, {w, h, light}) → строка '<svg …>' (растянется на весь контейнер, slice) или '' — если место не найдено.
//   spec: 'place:capernaum' | 'region:galilee' | 'unit:u-judea' | 'area:jordan' | 'pt:35.285,32.213' (долгота,широта)
//   w, h — размер шапки в CSS-пикселях (по умолчанию 390×244); light — светлая тема.
// Точка и контур стоят в правой части, слева и снизу затемнение под светлый текст имени.
window.BSA_LAND=(function(D){${runtime.toString().replace(/^function runtime\(D\) \{/, '').replace(/\}$/, '')}})(${JSON.stringify(D)});
`;
  await writeFile(join(APP, 'map/land-v1.js'), js);
  // значок формата «Карта»: кусок той же карты у Галилейского моря с лаймовой меткой
  const icon = await page.evaluate(async src => {
    const im = new Image(); im.src = src; await im.decode(); const c = Object.assign(document.createElement('canvas'), { width: 192, height: 192 }), g = c.getContext('2d');
    g.drawImage(im, 395, 205, 430, 430, 0, 0, 192, 192);
    g.translate(150, 78); g.shadowColor = 'rgba(8,20,24,.55)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
    g.beginPath(); g.arc(-42, -20, 27, Math.PI * 0.86, Math.PI * 2.14); g.quadraticCurveTo(-26, 14, -42, 30); g.quadraticCurveTo(-58, 14, -67, -9); g.closePath(); g.fillStyle = '#C5F45B'; g.fill();
    g.shadowColor = 'transparent'; g.beginPath(); g.arc(-42, -20, 11, 0, 7); g.fillStyle = '#16252B'; g.fill();
    return c.toDataURL('image/webp', 0.88).split(',')[1];
  }, got.img);
  await writeFile(join(APP, 'assets/thumbs/map.webp'), Buffer.from(icon, 'base64'));
  console.log('app/map/land-v1.js', Math.round(js.length / 1024), 'КБ, из них картинка', Math.round(got.img.length * 0.75 / 1024), 'КБ');
  await page.close();
}
await browser.close(); srv.close();
