// Проверка экранов в настоящем браузере: node work/test_screens.mjs [шаги...]
// Шаги берутся из work/shots_v3.py (один список и для снимков, и для проверки). Для каждого шага открываем
// прототип в размере телефона, выполняем шаг и считаем ошибкой любую ошибку JS на странице или в самом шаге.
// Снимков не делает (с SHOTS=<папка> — сохраняет снимок каждого шага, чтобы сравнить «до» и «после» правки). Нужен Playwright: npm i playwright && npx playwright install chromium.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
// BSA_LANG=en — те же шаги в английской версии; ошибкой считается и русский текст на экране.
// PART=1/3 — только первая треть шагов (чтобы запускать части одновременно).
const { chromium } = createRequire(import.meta.url)('playwright');

const APP = fileURLToPath(new URL('..', import.meta.url));
const PY = process.env.PYTHON || (process.platform === 'win32' ? 'py' : 'python3');
const STEPS = JSON.parse(execFileSync(PY, [join(APP, 'work', 'shots_v3.py'), '--json'], { encoding: 'utf8' }));
const LANG = process.env.BSA_LANG || 'ru', [PART, OF] = (process.env.PART || '1/1').split('/').map(Number);
const names = (process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(STEPS)).filter((_, i) => i % OF === PART - 1);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
  try {
    const body = await readFile(join(APP, path));
    res.writeHead(200, { 'content-type': (TYPES[extname(path)] || 'application/octet-stream') + '; charset=utf-8' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL_ = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch();
const failed = [];
for (const n of names) {
  if (!(n in STEPS)) { failed.push(n); console.log('✗', n, '— нет такого шага'); continue; }
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());  // внешние шрифты не нужны и не должны мешать
  if (LANG !== 'ru') await ctx.addInitScript(l => { try { localStorage.setItem('bsa.lang', l); } catch (e) {} }, LANG);
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message || e).split('\n')[0]));
  await pg.goto(URL_);
  await pg.waitForTimeout(300);
  try { if (STEPS[n]) await pg.evaluate('(async()=>{' + STEPS[n] + '})()'); }
  catch (e) { errs.push('шаг: ' + String(e.message || e).split('\n')[0]); }
  await pg.waitForTimeout(150);
  if (LANG === 'en') {
    const ru = await pg.evaluate(() => (document.body.innerText.match(/.{0,30}[А-Яа-яЁё]{2,}.{0,30}/g) || []).filter(t => !/^Русский$/.test(t.trim())));
    if (ru.length) errs.push('русский текст: ' + ru[0]);
  }
  if (process.env.SHOTS) await pg.screenshot({ path: join(process.env.SHOTS, n + '.png') });  // для сравнения «до/после»
  if (errs.length) { failed.push(n); console.log('✗', n, errs.slice(0, 2).join(' | ')); }
  await ctx.close();
}
await browser.close();
server.close();
console.log(`Экранов: ${names.length}, с ошибками: ${failed.length}`);
if (failed.length) { console.log('Упали:', failed.join(' ')); process.exitCode = 1; }
