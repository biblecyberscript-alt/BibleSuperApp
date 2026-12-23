// Снимок-заставка карты: app/assets/map/overture.webp — левая половина графит, правая пергамент.
// Это кадр начала пролёта (только рельеф, без подписей): приложение показывает его сразу, пока строится живая карта.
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
const url = `http://127.0.0.1:${srv.address().port}/map/index.html?inapp=1&view=over&still=1&chn=4&pal=`;
const W = 720, H = 844, browser = await chromium.launch(), shots = [];
for (const pal of ['graphite', 'parchment']) {
  const page = await browser.newPage({ viewport: { width: 390, height: H }, deviceScaleFactor: 1 });
  await page.goto(url + pal); await page.waitForTimeout(6000);
  const to = await page.evaluate(() => BSAMap.state().cam);   // поза обзора на телефоне
  await page.setViewportSize({ width: W, height: H });
  await page.addStyleTag({ content: 'body *{visibility:hidden!important}#bsa-map,#bm-gl,.bm-vig{visibility:visible!important}' });
  await page.waitForTimeout(800);
  await page.evaluate(p => BSAMap.pose(p), { x: to.x + 4, z: to.z + to.dist * 0.04, dist: to.dist * 1.32, tilt: 6, yaw: 0 });   // начало пролёта (app/97-overture.js)
  await page.waitForTimeout(2500);
  shots.push((await page.screenshot()).toString('base64'));
  await page.close();
}
const page = await browser.newPage();
const data = await page.evaluate(async ({ shots, W, H }) => {
  const c = Object.assign(document.createElement('canvas'), { width: W * 2, height: H }), g = c.getContext('2d');
  for (let i = 0; i < 2; i++) { const im = new Image(); im.src = 'data:image/png;base64,' + shots[i]; await im.decode(); g.drawImage(im, W * i, 0, W, H); }
  return c.toDataURL('image/webp', 0.8).split(',')[1];
}, { shots, W, H });
await mkdir(join(APP, 'assets/map'), { recursive: true });
await writeFile(join(APP, 'assets/map/overture.webp'), Buffer.from(data, 'base64'));
console.log('app/assets/map/overture.webp', Math.round(data.length * 0.75 / 1024), 'КБ');
await browser.close(); srv.close();
