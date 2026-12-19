const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelectorAll('#problem .pscr').forEach(c => c.classList.add('in')));
  const top = await p.evaluate(() => document.getElementById('problem').getBoundingClientRect().top + scrollY);
  for (const [k, dy] of [['a', 0], ['b', 520], ['c', 760], ['d', 1500]]) {
    await p.evaluate(y => scrollTo(0, y), top + dy); await p.waitForTimeout(900);
    await p.screenshot({ path: '/tmp/shots/ps-' + k + '.jpg', quality: 75 });
  }
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await m.goto('http://localhost:8765/index.html'); await m.waitForTimeout(800);
  await m.evaluate(() => { document.getElementById('problem').scrollIntoView(); document.querySelectorAll('#problem .pscr').forEach(c => c.classList.add('in')); });
  await m.waitForTimeout(1200);
  await (await m.$('#problem')).screenshot({ path: '/tmp/shots/ps-m.jpg', quality: 75 });
  await b.close();
})();
