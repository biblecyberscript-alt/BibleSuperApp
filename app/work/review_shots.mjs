// Снимки главной и Мастерской для оценки дизайна (критик Codex Astra): node work/review_shots.mjs <папка>
// Каждый экран снимается сверху и после прокрутки, тёмная и светлая тема, телефон 390×844 @2x.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const APP = fileURLToPath(new URL('..', import.meta.url));
const OUT = process.argv[2] || 'review';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml' };
const srv = createServer(async (q, r) => { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html'; try { r.writeHead(200, { 'content-type': (T[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }).end(await readFile(join(APP, p))); } catch { r.writeHead(404).end(); } });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const U = `http://127.0.0.1:${srv.address().port}/`;
const SC = {
  home: "BSA_UI.ui.tab='home'; BSA_UI.render();",
  ws_mine: "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='mine'; BSA_UI.render();",
  ws_shop: "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='shop'; BSA_UI.render();",
  ws_pack: "BSA_UI.ui.tab='workshop'; BSA_UI.ui.wsTab='shop'; BSA_UI.render(); document.querySelector('.pack3').click();",
  ws_format: "BSA_UI.ui.tab='workshop'; BSA_UI.ui.stack=[{id:'format',params:{id:'bsa.map'}}]; BSA_UI.render();",
};
await mkdir(OUT, { recursive: true });
const b = await chromium.launch(); const errs = [];
for (const theme of ['dark', 'light']) for (const [n, js] of Object.entries(SC)) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(n + ': ' + e.message));
  await p.goto(U); await p.waitForTimeout(300);
  await p.evaluate("BSA_UI.ui.onboarded=true; BSA_UI.ui.theme='" + theme + "';" + js); await p.waitForTimeout(700);
  const f = join(OUT, n + '_' + theme);
  await p.screenshot({ path: f + '_1.png' });
  const more = await p.evaluate(() => { const s = [...document.querySelectorAll('.scroll,#hscroll')].filter(e => e.offsetParent && e.scrollHeight > e.clientHeight + 40).pop(); if (!s) return false; s.scrollTop = s.clientHeight * 0.8; return true; });
  if (more) { await p.waitForTimeout(400); await p.screenshot({ path: f + '_2.png' }); }
  await ctx.close();
}
await b.close(); srv.close();
console.log(errs.length ? errs : 'ok', OUT);
