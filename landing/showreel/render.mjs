// Рендер кадров frames.html в PNG: node landing/showreel/render.mjs [id...]
// Кадр 1600×1000 CSS-пикселей при масштабе 2 → 3200×2000 PNG в out/ (или OUT=папка).
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const OUT = process.env.OUT || fileURLToPath(new URL('out', import.meta.url));
const SCALE = +(process.env.SCALE || 2);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  try { res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }).end(await readFile(join(ROOT, path))); }
  catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL_ = `http://127.0.0.1:${server.address().port}/landing/showreel/frames.html`;
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: SCALE });
pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(URL_ + '?still=1&f=hero');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : await pg.evaluate('window.FRAMES');
for (const id of ids) {
  await pg.goto(`${URL_}?still=1&f=${id}`);
  await pg.evaluate('document.fonts.ready');
  await pg.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
  await pg.waitForTimeout(300);
  const n = String(ids.indexOf(id)).padStart(2, '0');
  await pg.locator('.stage').screenshot({ path: join(OUT, `${id}.png`) });
  console.log('✓', id);
}
const { writeFile } = await import('node:fs/promises');
await writeFile(join(OUT, 'captions.json'), JSON.stringify(await pg.evaluate('window.CAPTIONS'), null, 2));
console.log('✓ captions.json');
await browser.close(); server.close();
