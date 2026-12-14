// Снимает экраны шоурила из живого прототипа: node landing/showreel/shoot.mjs [имена...]
// Результат — screens/<имя>.png (390×844 при масштабе 3 → 1170×2532, как у iPhone) и screens/<имя>.webp для frames.html.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { SCREENS, MAP, MASCOT } from './scenes.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const HERE = fileURLToPath(new URL('.', import.meta.url));
const APP = join(HERE, '..', '..', 'app');
const OUT = process.env.OUT || join(HERE, 'screens');
const SCALE = +(process.env.SCALE || 3);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
  try {
    // /__landing/… — файлы этой папки (маскот и т. п.), остальное — из app/
    const own = path.replace(/\\/g, '/').startsWith('__landing/');
    let body = await readFile(own ? join(HERE, path.replace(/^__landing[/\\]/, '')) : join(APP, path));
    // только для съёмки: открываем камеру карты, чтобы наклонить её (в самом приложении ничего не меняется)
    if (path.replace(/\\/g, '/') === 'map/index.html') body = body.toString().replace('window.BSAMap = {', 'window.__cam={cam,goal,invalidate};window.BSAMap = {');
    res.writeHead(200, { 'content-type': (TYPES[extname(path)] || 'application/octet-stream') + '; charset=utf-8' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const names = process.argv.slice(2).length ? process.argv.slice(2) : [...Object.keys(SCREENS), 'map'];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const n of names) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SCALE });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|fonts\.googleapis\.com|fonts\.gstatic\.com)/, r => r.abort());
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message || e).split('\n')[0]));
  if (n === 'map') {
    await pg.goto(BASE + 'map/index.html'); await pg.waitForTimeout(3000);
    await pg.evaluate(async m => {
      const M = window.BSAMap, C = window.__cam;
      m.regions.forEach((k, i) => M.select('region', k, null, false, i > 0, i > 0));
      M.view(m.view.x, m.view.z, m.view.dist);
      C.cam.tilt = C.goal.tilt = m.view.tilt; C.cam.yaw = C.goal.yaw = m.view.yaw; C.invalidate();
      await new Promise(r => setTimeout(r, 4000));
    }, MAP);
  } else {
    await pg.goto(BASE); await pg.waitForTimeout(400);
    await pg.evaluate('document.fonts.ready');
    try { await pg.evaluate('(async()=>{' + SCREENS[n] + MASCOT + '})()'); } catch (e) { errs.push('шаг: ' + e.message.split('\n')[0]); }
    await pg.waitForTimeout(500);
  }
  await pg.screenshot({ path: join(OUT, n + '.png') });
  console.log(errs.length ? '✗' : '✓', n, errs.join(' | '));
  await ctx.close();
}
await browser.close(); server.close();
