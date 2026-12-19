const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [n, w, h] of [['d', 1440, 900], ['m', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(800);
    await p.evaluate(() => document.getElementById('problem').scrollIntoView());
    await p.evaluate(() => document.querySelectorAll('#problem .prc').forEach(c => c.classList.add('in')));
    await p.waitForTimeout(1500);
    const el = await p.$('#problem'); await el.screenshot({ path: '/tmp/shots/pr-' + n + '.jpg', quality: 80 });
  }
  await b.close();
})();
