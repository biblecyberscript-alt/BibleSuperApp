// Снимает готовые кадры 3D для лёгкого режима: node tools/stills.cjs d|m [от] [до] → img/still/*.webp (нужны playwright и python3 с Pillow)
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const [, , kind = 'd', from = 0, to = 99] = process.argv, root = path.join(__dirname, '..'), port = 8300 + (kind === 'm' ? 50 : 0) + +from, out = path.join(root, 'img/still');
(async () => {
  fs.mkdirSync(out, { recursive: true }); const srv = spawn('python3', ['-m', 'http.server', String(port), '-d', root], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch(), g = await b.newPage(kind === 'm' ? { viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.6 } : { viewport: { width: 1600, height: 900 } });
  await g.goto(`http://localhost:${port}/?3d`); await g.waitForFunction('window.__live', null, { timeout: 60000 }); await g.evaluate(() => { window.__hold = true; }); await g.waitForTimeout(2500);
  const n = await g.evaluate('__stills.length');
  for (let i = +from; i < Math.min(n, +to); i++) {
    await g.evaluate(i => { const [id, f] = __stills[i], s = __sec[id]; __go(s.top + s.len * f); __go(s.top + s.len * f, .4); }, i); await g.waitForTimeout(700);
    const u = await g.evaluate(i => { const [id, f] = __stills[i], s = __sec[id]; __go(s.top + s.len * f, .4); return document.querySelector('#gl').toDataURL('image/jpeg', .96); }, i);
    const name = path.join(out, `${kind}-${String(i).padStart(2, '0')}`); fs.writeFileSync(name + '.jpg', Buffer.from(u.split(',')[1], 'base64'));
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]+".jpg").save(sys.argv[1]+".webp",quality=74,method=5)', name]); fs.unlinkSync(name + '.jpg');
  }
  await b.close(); srv.kill();
})();
