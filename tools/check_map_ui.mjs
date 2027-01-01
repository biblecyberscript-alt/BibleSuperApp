#!/usr/bin/env node
// Проверка экранов мест: открывает в настоящем браузере КАЖДЫЙ объект живой карты и каждое место Ин — шторку и полную
// карточку — и смотрит: есть описание, хроника (или честная строка), фактов не меньше двух, ничего не обрезано и не вылезает.
// Запуск: node tools/check_map_ui.mjs              (меньше минуты; код выхода 1, если что-то не так)
//         node tools/check_map_ui.mjs --w 360 --big 2 --light
//         BSA_LANG=en node tools/check_map_ui.mjs  — то же в английской версии
//         node tools/check_map_ui.mjs --shots DIR  — снимки самых длинных и самых коротких карточек
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const APP = fileURLToPath(new URL('../app/', import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const W = +arg('w', 390), H = +arg('h', 844), BIG = arg('big', '0'), LIGHT = process.argv.includes('--light'), SHOTS = arg('shots', '');
// Объекты, о которых письменных сведений мало: факты не выдумываем (см. EXCEPTIONS в check_places.mjs)
const FEW_FACTS = new Set(['place:nelkomia']);

const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); const b = await readFile(join(APP, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': T[extname(p)] || 'text/html' }).end(b); } catch { r.writeHead(404).end(); } });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const t0 = Date.now();
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: 'reduce' })).newPage();
if (process.env.BSA_LANG) await page.addInitScript(l => localStorage.setItem('bsa.lang', l), process.env.BSA_LANG);
const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 200)));
await page.goto(`http://127.0.0.1:${srv.address().port}/`);
await page.waitForFunction(() => window.BSA_UI);

// 1. карта открывается и отдаёт карточки всех своих объектов
await page.evaluate(([big, light]) => {
  const U = BSA_UI; U.ui.onboarded = true; BSA.demo.readAll(); BSA.setEnabled('bsa.map', true); if (light) U.ui.theme = 'light';
  U.ui.stack = [{ id: 'map', params: { id: '' } }]; U.render();
  if (+big) document.querySelector('.app').dataset.big = big;
}, [BIG, LIGHT]);
await page.waitForSelector('.maphost.ready', { timeout: 45000 });
const keys = await page.evaluate(async big => {
  const M = document.querySelector('.mapfull').contentWindow;
  let cards; const on = e => { if (e.data && e.data.type === 'bsa-map-select') cards = e.data.cards; }; addEventListener('message', on);
  M.BSAMap.select('region', 'galilee'); M.document.getElementById('bm-info').click();
  for (let i = 0; i < 200 && !cards; i++) await new Promise(r => setTimeout(r, 20));
  removeEventListener('message', on);
  M.postMessage({ bsaMapApp: { active: false } }, '*');   // дальше карта не нужна: не тратит кадры
  BSA_UI.ui.stack = []; BSA_UI.ui.tab = 'home'; BSA_UI.render();
  if (+big) document.querySelector('.app').dataset.big = big;
  window.__cards = cards;
  return Object.keys(cards);
}, BIG);

// 2. каждый объект: шторка и полная карточка
const run = () => page.evaluate(async keys => {
  const U = BSA_UI, M = document.querySelector('.mapfull').contentWindow, app = document.querySelector('.app');
  const tick = () => new Promise(r => setTimeout(r, 0));
  const open = async key => {
    const name = window.__cards[key].name; U.ui.stack = []; U.render();
    M.eval(`parent.postMessage({type:'bsa-map-select',key:${JSON.stringify(key)},cards:parent.__cards},'*')`);
    for (let i = 0; i < 100; i++) { await tick(); const s = app.querySelector('.layer .sheet'); if (s && !s.classList.contains('out') && s.querySelector('.desc')) return s; }
    throw Error('не открылась шторка: ' + key);
  };
  const clipped = root => {
    const bad = [], R = app.getBoundingClientRect();
    for (const el of root.querySelectorAll('h2,h3,h4,p,span,b,button,small,a,li,div.plrow')) {
      if (!el.offsetParent || el.closest('[hidden],.bars,.fc-pic,.phead svg,.sx,.sr-only')) continue;
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const s = getComputedStyle(el), clamp = s.webkitLineClamp !== 'none', dots = s.textOverflow === 'ellipsis';
      const t = el.textContent.trim().slice(0, 40), rc = el.getBoundingClientRect();
      if (s.display !== 'inline' && el.scrollWidth > el.clientWidth + 1 && s.overflowX !== 'visible' && !dots && !clamp) bad.push('обрезано по ширине: ' + t);
      if (s.display !== 'inline' && el.scrollHeight > el.clientHeight + 2 && s.overflowY !== 'visible' && !clamp) bad.push('обрезано по высоте: ' + t);
      // вылезает за край экрана (ленты и кнопки направлений прокручиваются — им можно)
      if (!el.closest('.fcrail,.fcf-chips') && (rc.right > R.right + 1 || rc.left < R.left - 1)) bad.push('за краем экрана: ' + t);
    }
    // текст карточки факта не выходит за свою карточку
    for (const c of root.querySelectorAll('.fcd:not([hidden])')) { const f = c.querySelector('.fc-foot'); if (f && f.getBoundingClientRect().bottom > c.getBoundingClientRect().bottom + 1) bad.push('подвал факта обрезан: ' + c.textContent.slice(0, 40)); }
    return bad;
  };
  const look = root => {
    const q = s => root.querySelector(s), tile = q('.ptile[data-id=plfacts] .hd, .ptile[data-id=plfacts]'), facts = tile ? +((tile.textContent.match(/(?:Факты о локации|Facts about the location)\s*(\d+)/) || [])[1] || 0) : 0;
    const h = [...root.querySelectorAll('.ptile')].map(x => x.textContent.trim());
    return { desc: (q('.desc') || { textContent: '' }).textContent.length, facts, chron: h.some(t => /^(Хроника|В тексте|В Библии|Chronicle|In the text|In the Bible)/.test(t)), bad: clipped(root) };
  };
  const out = [];
  for (const key of keys) {
    const sheet = await open(key), a = look(sheet);
    const id = sheet.querySelector('.pbody[data-place]').dataset.place;
    const name = window.__cards[key].name;
    sheet.closest('.layer').innerHTML = '';
    U.ui.stack = [{ id: 'place', params: { id } }]; U.render();
    const scr = app.querySelector(':scope > .screen'), b = look(scr);
    const len = scr.textContent.length;
    out.push({ key, id, name, len, sheet: a, full: b });
  }
  return out;
}, keys);

let out;
try { out = await run(); } catch (e) { console.error(String(e)); await browser.close(); srv.close(); process.exit(1); }
const fails = [];
for (const o of out) for (const [where, r] of [['шторка', o.sheet], ['карточка', o.full]]) {
  const p = [];
  if (r.desc < 20) p.push('нет описания');
  if (!r.chron) p.push('нет хроники');
  if (r.facts < 2 && !FEW_FACTS.has(o.key)) p.push('фактов ' + r.facts);
  p.push(...r.bad);
  if (p.length) fails.push(`${o.key} «${o.name}» (${where}): ${[...new Set(p)].slice(0, 4).join('; ')}`);
}
const areas = out.filter(o => !/^place:/.test(o.key)).length;
if (SHOTS) {
  await mkdir(SHOTS, { recursive: true });
  const by = out.filter((o, i) => out.findIndex(x => x.id === o.id) === i).sort((a, b) => a.len - b.len), pick = [...by.slice(0, 3), ...by.slice(-3)];
  for (const [i, o] of pick.entries()) {
    await page.evaluate(id => { BSA_UI.ui.stack = [{ id: 'place', params: { id } }]; BSA_UI.render(); }, o.id);
    await page.waitForTimeout(3500);   // схема в шапке — встроенная карта, ей нужно время
    await page.screenshot({ path: join(SHOTS, `${i < 3 ? 'short' : 'long'}${i % 3}.png`) });
  }
}
console.log(fails.slice(0, 40).join('\n'));
console.log(`Открыто объектов: ${out.length} (областей и природных: ${areas}, городов: ${out.length - areas}), ширина ${W}, крупность ${BIG}${LIGHT ? ', светлая' : ''}. Нарушений: ${fails.length}. ${((Date.now() - t0) / 1000).toFixed(0)} с`);
if (errors.length) console.log('Ошибки страницы:', errors.slice(0, 5));
await browser.close(); srv.close();
process.exit(fails.length || errors.length ? 1 : 0);
