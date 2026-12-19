const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [n, w, h] of [['d', 1440, 900], ['m', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(800);
    const top = await p.evaluate(() => document.getElementById('problem').getBoundingClientRect().top + scrollY);
    const H = await p.evaluate(() => document.getElementById('problem').offsetHeight);
    // прокручиваем, чтобы сработали появления и линия
    for (let y = top - h; y < top + H; y += 300) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(120); }
    await p.waitForTimeout(2200);
    for (let k = 0, y = top - 40; y < top + H; y += h, k++) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(500); await p.screenshot({ path: `/tmp/shots/pt-${n}${k}.jpg`, quality: 75 }); }
    // момент анимации: третья пара в процессе
    if (n === 'd') { await p.evaluate(() => { const c = document.querySelectorAll('#problem .pair')[1]; c.classList.remove('in'); c.scrollIntoView({block:'center'}); void c.offsetWidth; c.classList.add('in'); }); await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/shots/pt-anim.jpg', quality: 75 }); }
  }
  await b.close();
})();
