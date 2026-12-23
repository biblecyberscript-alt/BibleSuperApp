const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
  const bad = new Set(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on('response', r => { if (r.status() >= 400) bad.add(r.status() + ' ' + r.url()); });
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8767/index.html'); await p.waitForTimeout(1500);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 350) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(200); }
  await p.evaluate(() => document.getElementById('how').scrollIntoView()); await p.waitForTimeout(70000);
  await p.screenshot({ path: '/tmp/shots/v2pub.jpg', quality: 70 });
  console.log([...bad].join('\n') || 'no 4xx', errs.slice(0,5).join('\n'));
  await b.close();
})();
