#!/usr/bin/env node
// Проверка плавности переходов: 390×844, процессор замедлен в 4 раза (CDP), медиана из 3 прогонов.
//   node tools/check_motion.mjs                     все переходы этой копии
//   node tools/check_motion.mjs --app ПАПКА/app     другая копия (для «до/после»)
//   node tools/check_motion.mjs --only door,diary   только названные
//   node tools/check_motion.mjs --vs ПАПКА/app      «до/после»: замеры чередуются, чтобы шум машины делился поровну
//   node tools/check_motion.mjs --leaks             память и утечки: 30 смен глав, 20 карточек
//   node tools/check_motion.mjs --frames ПАПКА      покадровые снимки каждого перехода (каждые 60 мс)
//   node tools/check_motion.mjs --reduced           то же с «уменьшить движение»: ещё и длина самой долгой анимации
//   node tools/check_motion.mjs --profile diary     на что уходит время одного перехода (стили, раскладка, функции)
//   node tools/check_motion.mjs --eye               «глазами»: настоящее нажатие мышью и кадры, которые выдал браузер
//       (снимки трассировки композитора): «нажатие → первый кадр движения» и «самый долгий промежуток во время движения».
//       Сочетается с --vs, --only, --runs; --strip ПАПКА сохраняет сами кадры (имя = миллисекунды после нажатия)
//   --runs N (3) · --jobs N (2) · --cpu N (4) · --dpr N (2) · --json ФАЙЛ
// Кадр = пауза между соседними requestAnimationFrame, пока идёт переход; longtask — задача дольше 50 мс.
// Замеры зависят от загрузки машины: сравнивайте «до» и «после» через --vs. Нужен Playwright.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf('--' + name); return i < 0 ? def : argv[i + 1]; };
const flag = name => argv.includes('--' + name);
const APP = resolve(opt('app', fileURLToPath(new URL('../app', import.meta.url))));
const VS = opt('vs', null);
const RUNS = +opt('runs', 3), JOBS = +opt('jobs', 2), CPU = +opt('cpu', 4), DPR = +opt('dpr', 2), WINDOW = +opt('window', 750);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
async function serve(dir) {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '') || 'index.html';
    try {
      const body = await readFile(join(dir, path));
      res.writeHead(200, { 'content-type': (TYPES[extname(path)] || 'application/octet-stream') + '; charset=utf-8' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}/`, server };
}

/* ---------- Сценарии: setup — прийти в исходный экран, act — одно нажатие, которое меряем ---------- */
const base = 'const W=t=>new Promise(r=>setTimeout(r,t)),U=BSA_UI,q=s=>document.querySelector(s),click=s=>{const e=typeof s==="string"?q(s):s;if(!e)throw new Error("нет "+s);e.click()};U.ui.onboarded=true;U.ui.coached=true;U.ui.styleHint=true;U.ui.vHint=true;';
const home = 'U.ui.tab="home";U.ui.bm={ch:4,v:1};U.render();';
const read = n => `U.goRead(${n});await W(450);`;
const scrollTo = y => `q("#rscroll").scrollTop=${y};await W(350);`;
const toEl = (sel, off = 200) => `{const s=q("#rscroll"),e=q('${sel}');if(!e)throw new Error('нет ${sel}');s.scrollTop+=e.getBoundingClientRect().top-s.getBoundingClientRect().top-${off};}await W(350);`;
// дневник — у читателя, который прошёл знакомство и прочитал 8 глав (иначе открылся бы экран знакомства)
const reader8 = 'BSA.command("bsa.research","onboard",{answers:{read:"some",like:"who",time:"5"}});for(let i=1;i<9;i++)BSA.progress.markRead("JHN."+i);U.gReset();';
const diary = reader8 + 'U.openTarget("page:research",{});await W(900);';
// на карту — из карточки места в тексте («На карте»)
const toMap = read(4) + toEl('.e.place') + 'click(".e.place");await W(1200);';
const scenarios = {
  home_read: ['Главная → чтение', home, 'click("[data-act=continue]")'],
  ch_next: ['Глава вперёд', read(4) + scrollTo(900), `click('.capsule [data-ch="5"]')`],
  ch_prev: ['Глава назад', read(5) + scrollTo(900), `click('.capsule [data-ch="4"]')`],
  door: ['«Дверь»', read(4) + toEl('#door', 40), 'click("#door .go")'],
  lib: ['Библиотека: открыть', read(4), 'click(".cover [data-act=chpick]")'],
  lib_back: ['Библиотека: назад', read(4) + 'click(".cover [data-act=chpick]");await W(600);', 'click(".ptop [data-act=back],[data-act=back]")'],
  tab_people: ['Лента: персонажи', read(4) + toEl('.rib', 120), `click('.rib [data-act=chtab][data-id=people]')`],
  tab_text: ['Лента: текст', read(4) + toEl('.rib', 120) + `click('.rib [data-act=chtab][data-id=people]');await W(500);`, `click('.rib [data-act=chtab][data-id=text]')`],
  view_open: ['Иллюстрация: открыть', read(4), 'click(".cover img.ill")'],
  view_close: ['Иллюстрация: закрыть', read(4) + 'click(".cover img.ill");await W(900);', 'click("[data-act=vclose]")'],
  place: ['Карточка места', read(4) + toEl('.e.place'), 'click(".e.place")'],
  person: ['Карточка человека', read(4) + toEl('.e.person'), 'click(".e.person")'],
  fact: ['Факт Путеводителя', read(9) + toEl('.gm.g[data-g=f]'), 'click(".gm.g[data-g=f]")'],
  question: ['Вопрос Путеводителя', read(16) + toEl('.gm.g[data-g=q]'), 'click(".gm.g[data-g=q]")'],
  next: ['«Дальше»', read(9) + toEl('.gm.g[data-g=f]') + 'click(".gm.g[data-g=f]");await W(900);', 'click(".gsh:not(.out) .gnext")'],
  diary: ['Полевой дневник', reader8 + read(9) + 'await W(1500);', 'U.openTarget("page:research",{})'],
  diary_tap: ['Дневник кнопкой из профиля', reader8 + 'U.ui.tab="profile";U.render();await W(900);q("[data-act=open][data-open=\\"page:research\\"]").scrollIntoView({block:"center"});await W(500);', 'click("[data-act=open][data-open=\\"page:research\\"]")'],
  page_back: ['Страница: назад', read(4) + 'click(".cover [data-act=search]");await W(700);', 'click("[data-act=back]")'],
  view_swipe: ['Из прокрученной: обложка', read(4) + scrollTo(200), 'click(".cover img.ill")'],
  map_open: ['Карта: открыть', toMap, `click('#layer [data-act=page][data-id=map]')`],
  map_back: ['Карта: назад', toMap + `click('#layer [data-act=page][data-id=map]');await W(2500);`, 'click(".mapscr [data-act=back]")'],
  diary_ch: ['Лист главы дневника', diary + '{const e=q(".gch[data-id=\\"3\\"]");e.scrollIntoView({block:"center"});}await W(350);', `click('.gch[data-id="3"]')`],
  nav_bible: ['Меню: Библия', home, 'click("#nav [data-id=bible]")'],
  nav_ws: ['Меню: Мастерская', home, 'click("#nav [data-id=workshop]")'],
  nav_prof: ['Меню: Профиль', home, 'click("#nav [data-id=profile]")'],
  nav_home: ['Меню: Главная', read(4), 'click("#nav [data-id=home]")'],
  layers: ['Слои', read(4), 'click(".cover [data-act=layers]")'],
  theme: ['Смена темы', read(4) + 'click(".cover [data-act=layers]");await W(400);click("#layer [data-act=aa]");await W(500);', `click('#layer [data-act=theme][data-id=light]')`]
};

/* ---------- «Глазами»: настоящее нажатие и кадры композитора ---------- */
// куда нажимать: тот же элемент, что в сценарии (click("…")); для вызовов из кода — подсказка здесь
const tapOf = name => { const m = /^click\((['"`])([\s\S]*)\1\)$/.exec(scenarios[name][2]); return m ? new Function('return ' + m[1] + m[2] + m[1])() : null; };
let judge = null;
// доля изменившихся точек кадра относительно первого (base) и предыдущего заметно отличавшегося
async function diffFrames(browser, list) {
  if (!judge) { judge = await browser.newPage(); }
  return judge.evaluate(async list => {
    const c = new OffscreenCanvas(195, 422), x = c.getContext('2d', { willReadFrequently: true });
    const read = async b64 => { const im = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + b64)).blob()); x.drawImage(im, 0, 0, 195, 422); return x.getImageData(0, 0, 195, 422).data; };
    const part = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 14) n++; return n / (a.length / 4); };
    let base = null, prev = null; const out = [];
    for (const b64 of list) { const d = await read(b64); if (!base) base = prev = d; out.push({ base: part(base, d), step: part(prev, d) }); prev = d; }
    return out;
  }, list);
}
async function eye(url, name, strip) {
  const [, setup] = scenarios[name], sel = tapOf(name);
  if (!sel) return null;
  const { ctx, page, errors } = await open(url);
  try {
    await page.evaluate(() => document.fonts.ready);
    await run(page, setup);
    await page.waitForTimeout(700);
    const at = await page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = Math.min(r.top + r.height / 2, innerHeight - 30), t = document.elementFromPoint(x, y);
      return { x, y, hit: !!t && (t === e || e.contains(t)) }; }, sel);
    if (!at) throw new Error('нет ' + sel);
    if (!at.hit) throw new Error('нажатие не попадает в ' + sel);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    const events = []; cdp.on('Tracing.dataCollected', e => events.push(...e.value));
    await cdp.send('Tracing.start', { categories: 'disabled-by-default-devtools.screenshot,blink.user_timing', transferMode: 'ReportEvents' });
    await page.evaluate(() => new Promise(done => {
      addEventListener('pointerup', e => performance.mark('tap', { startTime: e.timeStamp }), { capture: true, once: true });
      // точка в углу заставляет браузер выдать кадр «до нажатия»
      const dot = document.body.appendChild(document.createElement('i')); dot.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;background:#f0f;z-index:99999';
      dot.animate([{ opacity: 1 }, { opacity: 0 }], 200).onfinish = () => { dot.remove(); setTimeout(done, 120); };
    }));
    await page.mouse.click(at.x, at.y);
    await page.waitForTimeout(Math.max(1400, WINDOW));
    const end = new Promise(ok => cdp.once('Tracing.tracingComplete', ok)); await cdp.send('Tracing.end'); await end;
    const tap = events.find(e => e.name === 'tap'); if (!tap) throw new Error('нажатие не дошло');
    const shots = events.filter(e => e.name === 'Screenshot').sort((a, b) => a.ts - b.ts);
    const i0 = shots.findLastIndex(s => s.ts <= tap.ts);
    const list = shots.slice(Math.max(0, i0)), times = list.map(s => (s.ts - tap.ts) / 1000);
    const d = await diffFrames(browser, list.map(s => s.args.snapshot));
    if (strip) { await mkdir(join(strip, name), { recursive: true }); for (let i = 0; i < list.length; i++) await writeFile(join(strip, name, String(Math.round(times[i] + 1000)).padStart(5, '0') + '.jpg'), Buffer.from(list[i].args.snapshot, 'base64')); }
    // первый кадр движения: заметно (≥1,5 % точек) отличается от кадра до нажатия
    const k = d.findIndex((x, i) => times[i] > 0 && x.base > .015);
    if (k < 0) return { first: NaN, gap: NaN, error: errors[0] || 'движения не видно' };
    // конец движения — последний крупный шаг (≥2 % точек); внутри ищем самый долгий промежуток без нового кадра
    let last = k; d.forEach((x, i) => { if (i > k && x.step > .02 && times[i] < 1300) last = i; });
    let gap = 0, gapAt = 0, prev = times[k];
    for (let i = k + 1; i <= last; i++) if (d[i].step > .002) { if (times[i] - prev > gap) { gap = times[i] - prev; gapAt = prev; } prev = times[i]; }
    return { first: times[k], gap, gapAt, end: times[last], frames: last - k + 1, error: errors[0] };
  } catch (e) { return { first: NaN, gap: NaN, error: String(e.message || e).split('\n')[0] }; }
  finally { await ctx.close(); }
}
async function eyes() {
  const targets = [await serve(APP)];
  if (VS) targets.unshift(await serve(resolve(VS)));
  const res = {}, strip = opt('strip', null);
  for (let i = 0; i < RUNS; i++) for (const n of names) for (let k = 0; k < targets.length; k++) {
    const r = await eye(targets[k].url, n, strip && i === 0 ? join(strip, VS && k === 0 ? 'do' : 'posle') : null);
    if (r) ((res[n] ||= [])[k] ||= []).push(r);
  }
  const pad = (s, w) => String(s).padEnd(w), num = v => (Number.isFinite(v) ? String(Math.round(v)) : '—').padStart(5);
  const med = (list, f) => median(list.map(r => Number.isFinite(r[f]) ? r[f] : 9999));
  console.log('мс, медиана из ' + RUNS + ', CPU×' + CPU + '. «старт» — нажатие → первый кадр движения; «пауза» — самый долгий промежуток между кадрами во время движения; «конец» — движение улеглось');
  console.log(pad('Переход', 28) + (VS ? 'до: старт пауза конец │ после: ' : '') + 'старт пауза конец');
  const out = {};
  let slow = 0;
  for (const n of names) {
    if (!res[n]) continue;
    const rows = res[n].map(l => ({ first: med(l, 'first'), gap: med(l, 'gap'), gapAt: med(l, 'gapAt'), end: med(l, 'end'), error: l.find(r => r.error)?.error }));
    const cell = r => num(r.first) + num(r.gap) + num(r.end);
    const now = rows[rows.length - 1]; out[n] = { title: scenarios[n][0], runs: rows };
    if (now.first > 50) slow++;
    console.log(pad(scenarios[n][0], 28) + (VS ? '    ' + cell(rows[0]) + ' │       ' : '') + cell(now) + (now.first > 50 ? '  ✗' : '') + (rows.map(r => r.error).find(Boolean) ? '  ОШИБКА: ' + rows.map(r => r.error).find(Boolean) : ''));
  }
  console.log(`Переходов: ${Object.keys(out).length}, со стартом позже 50 мс: ${slow}.`);
  if (opt('json')) await writeFile(opt('json'), JSON.stringify(out, null, 1));
  targets.forEach(t => t.server.close());
}

const only = opt('only', '');
const names = only ? only.split(',') : Object.keys(scenarios);
for (const n of names) if (!scenarios[n]) { console.error('Нет сценария', n, '— есть:', Object.keys(scenarios).join(' ')); process.exit(2); }

const PROBE = `window.__measure=(act,ms)=>new Promise((done,fail)=>{
  const frames=[],tasks=[];let last=performance.now(),n=0,t0=null,anim=0;
  const look=()=>document.getAnimations().forEach(a=>{const e=a.effect&&a.effect.getComputedTiming();if(e&&isFinite(e.endTime))anim=Math.max(anim,e.endTime)});
  const po=new PerformanceObserver(l=>l.getEntries().forEach(e=>tasks.push(e)));po.observe({entryTypes:['longtask']});
  function f(){const now=performance.now();if(t0!=null)frames.push(now-last);last=now;
    if(++n===4)setTimeout(()=>{t0=performance.now();try{act()}catch(e){fail(e)}},0);
    if(t0!=null&&frames.length<4)look();
    if(t0!=null&&now-t0>ms){po.takeRecords().forEach(e=>tasks.push(e));po.disconnect();
      const lt=tasks.filter(e=>e.startTime>=t0-5).map(e=>e.duration);
      // первый кадр — отклик на нажатие (экран собирается), остальные — само движение
      return done({anim,max:Math.max(0,...frames),mid:Math.max(0,...frames.slice(1)),over:frames.filter(x=>x>50).length,task:Math.max(0,...lt)});}
    requestAnimationFrame(f);}
  requestAnimationFrame(f);});`;

const browser = await chromium.launch();
async function open(url) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: DPR, hasTouch: false, reducedMotion: flag('reduced') ? 'reduce' : 'no-preference' });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e.message || e).split('\n')[0]));
  await page.goto(url);
  return { ctx, page, errors };
}
const run = (page, code) => page.evaluate('(async()=>{' + base + code + '})()');

async function measure(url, name) {
  const [, setup, act] = scenarios[name];
  const { ctx, page, errors } = await open(url);
  try {
    await page.evaluate(() => document.fonts.ready);
    await run(page, setup);
    await page.waitForTimeout(600);   // дать улечься тому, что приложение делает само после открытия экрана
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    await page.evaluate(PROBE);
    const r = await page.evaluate('(()=>{' + base + `return __measure(()=>{${act}},${WINDOW})})()`);
    if (errors.length) r.error = errors[0];
    return r;
  } catch (e) { return { max: 0, over: 0, task: 0, error: String(e.message || e).split('\n')[0] }; }
  finally { await ctx.close(); }
}
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };

async function main() {
  const targets = [await serve(APP)];
  if (VS) targets.unshift(await serve(resolve(VS)));
  const jobs = [], results = {};
  for (let i = 0; i < RUNS; i++) for (const n of names) targets.forEach((t, k) => jobs.push({ n, k, url: t.url }));
  let next = 0;
  const started = Date.now();
  await Promise.all(Array.from({ length: JOBS }, async () => {
    while (next < jobs.length) {
      const j = jobs[next++];
      const r = await measure(j.url, j.n);
      ((results[j.n] ||= [])[j.k] ||= []).push(r);
    }
  }));
  const sum = list => ({ max: Math.round(median(list.map(r => r.max))), mid: Math.round(median(list.map(r => r.mid || 0))), over: median(list.map(r => r.over)), task: Math.round(median(list.map(r => r.task))), anim: Math.round(median(list.map(r => r.anim || 0))), error: list.find(r => r.error)?.error });
  const out = {};
  const pad = (s, w) => String(s).padEnd(w), num = s => String(s).padStart(5);
  console.log('мс, медиана из ' + RUNS + ', CPU×' + CPU + '. «кадр» — самый долгий; «в движ.» — самый долгий после первого (само движение); «>50» — сколько долгих кадров');
  console.log(pad('Переход', 26) + (VS ? '  до: кадр в движ.  >50  task │ после:' : '') + '  кадр в движ.  >50  task');
  let bad = 0;
  for (const n of names) {
    const rows = results[n].map(sum); out[n] = { title: scenarios[n][0], runs: rows };
    const cell = r => num(r.max) + '  ' + num(r.mid) + num(r.over) + num(r.task);
    const now = rows[rows.length - 1];
    if (now.max > 50) bad++;
    console.log(pad(scenarios[n][0], 26) + (VS ? '    ' + cell(rows[0]) + ' │       ' : '') + ' ' + cell(now) + (flag('reduced') ? '   движение ' + now.anim + ' мс' : '') + (now.max > 50 ? '  ✗' : '') + (rows.map(r => r.error).find(Boolean) ? '  ОШИБКА: ' + rows.map(r => r.error).find(Boolean) : ''));
  }
  console.log(`Переходов: ${names.length}, с кадром >50 мс: ${bad}. Заняло ${Math.round((Date.now() - started) / 1000)} с.`);
  if (opt('json')) await writeFile(opt('json'), JSON.stringify(out, null, 1));
  targets.forEach(t => t.server.close());
}

/* ---------- Память и утечки ---------- */
async function leaks() {
  const t = await serve(APP);
  const { ctx, page, errors } = await open('about:blank');
  // считаем живые таймеры и постоянные слушатели на window/document/#app
  await page.addInitScript(() => {
    const live = window.__timers = new Set(), st = window.setTimeout, ct = window.clearTimeout;
    window.setTimeout = (fn, ms, ...a) => { const id = st(function () { live.delete(id); if (typeof fn === 'function') fn(...a); }, ms); live.add(id); return id; };
    window.clearTimeout = id => { live.delete(id); ct(id); };
    window.__listeners = 0;
    const add = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (type, fn, o) { if (this === window || this === document || this.id === 'app') window.__listeners++; return add.call(this, type, fn, o); };
  });
  await page.goto(t.url);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Performance.enable');
  const snap = async label => {
    await page.waitForTimeout(3000);
    await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage');
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    const d = await page.evaluate(() => ({ anim: document.getAnimations().length, canvas: document.querySelectorAll('canvas').length, timers: __timers.size, global: __listeners, dom: document.getElementsByTagName('*').length, ghosts: document.querySelectorAll('.tghost,.screen.ghost,.tdim,.gsh.out').length }));
    const r = { этап: label, 'куча МБ': +(m.JSHeapUsedSize / 1048576).toFixed(1), 'узлы DOM': m.Nodes, слушатели: m.JSEventListeners, 'слушатели окна': d.global, таймеры: d.timers, анимации: d.anim, canvas: d.canvas, 'элементов': d.dom, 'призраки': d.ghosts };
    return r;
  };
  await run(page, read(1));
  const rows = [await snap('старт')];
  const chapters = async () => run(page, 'for(let i=0;i<30;i++){U.goRead(2+i%19);await W(260);const s=q("#rscroll");s.scrollTop=900;await W(40);}U.goRead(1);await W(300);');
  const cards = async () => run(page, 'U.goRead(4);await W(300);for(let i=0;i<20;i++){const e=document.querySelectorAll(".scr .e")[i%8];e.click();await W(250);const c=q("#layer [data-act=sclose]");if(c)c.click();await W(350);}U.goRead(1);await W(300);');
  await chapters(); rows.push(await snap('30 глав'));
  await cards(); rows.push(await snap('+20 карточек'));
  await chapters(); rows.push(await snap('ещё 30 глав'));
  await cards(); rows.push(await snap('ещё 20 карточек'));
  console.table(rows);
  if (errors.length) console.log('Ошибки:', errors.slice(0, 3).join(' | '));
  await ctx.close(); t.server.close();
}

/* ---------- Разбор одного перехода: на что уходит время (--profile имя) ---------- */
async function profile(name) {
  const t = await serve(APP), [, setup, act] = scenarios[name];
  const { ctx, page } = await open(t.url);
  await run(page, setup); await page.waitForTimeout(700);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  const events = []; cdp.on('Tracing.dataCollected', e => events.push(...e.value));
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,blink.user_timing', transferMode: 'ReportEvents' });
  await cdp.send('Profiler.start');
  await page.evaluate(PROBE);
  const r = await page.evaluate('(()=>{' + base + `return __measure(()=>{performance.mark('act');${act}},${WINDOW})})()`);
  const { profile: prof } = await cdp.send('Profiler.stop');
  const end = new Promise(ok => cdp.once('Tracing.tracingComplete', ok)); await cdp.send('Tracing.end'); await end;
  console.log(scenarios[name][0], r);
  // долгие задачи и что внутри них
  const mark = events.find(e => e.name === 'act'), t0 = mark ? mark.ts : 0;
  const main = events.filter(e => e.ph === 'X' && mark && e.pid === mark.pid && e.tid === mark.tid && e.ts >= t0 - 3000);
  const tasks = main.filter(e => e.name === 'RunTask' && e.dur > 16000).sort((a, b) => b.dur - a.dur).slice(0, 4);
  for (const task of tasks) {
    const inner = {};
    for (const e of main) if (e !== task && e.ts >= task.ts && e.ts + e.dur <= task.ts + task.dur && e.name !== 'RunTask') inner[e.name] = (inner[e.name] || 0) + e.dur / 1000;
    console.log(`задача ${(task.dur / 1000).toFixed(0)} мс на ${((task.ts - t0) / 1000).toFixed(0)}: ` + Object.entries(inner).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', '));
  }
  // самые дорогие функции (своё время)
  const self = new Map(), byId = new Map(prof.nodes.map(n => [n.id, n]));
  prof.samples.forEach((id, i) => { const c = byId.get(id).callFrame, k = `${c.functionName || '(анонимная)'} ${c.url.split('/').slice(-2).join('/')}:${c.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + (prof.timeDeltas[i] || 0) / 1000); });
  [...self].filter(([k]) => !/^\((idle|program)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, +opt('top', 14)).forEach(([k, v]) => console.log('  ' + v.toFixed(0).padStart(5) + '  ' + k));
  await ctx.close(); t.server.close();
}

/* ---------- Покадровый просмотр: движение ставится на паузу и прокручивается по 60 мс (--frames ПАПКА) ---------- */
async function frames(dir) {
  const t = await serve(APP);
  await mkdir(dir, { recursive: true });
  const times = opt('at', '0,60,120,180,240,300,380,700').split(',').map(Number);
  for (const n of names) {
    const [, setup, act] = scenarios[n];
    const { ctx, page, errors } = await open('about:blank');
    // пока снимаем, отложенные дела приложения ждут: иначе уборка после перехода придёт раньше снимков
    await page.addInitScript(() => { const st = window.setTimeout; window.__hold = false; window.__held = [];
      window.setTimeout = (fn, ms, ...a) => window.__hold && ms > 100 ? (__held.push(fn), 0) : st(fn, ms, ...a); });
    await page.goto(t.url);
    try {
      await run(page, setup); await page.waitForTimeout(800);
      await page.screenshot({ path: join(dir, `${n}_a.png`) });
      await run(page, `window.__hold=true;${act};await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));window.__anims=document.getAnimations();__anims.forEach(a=>{a.pause()});`);
      for (const ms of times) {
        await page.evaluate(ms => __anims.forEach(a => { a.currentTime = ms; }), ms);
        await page.screenshot({ path: join(dir, `${n}_t${String(ms).padStart(3, '0')}.png`) });
      }
      await page.evaluate(() => { window.__hold = false; __anims.forEach(a => a.play()); __held.forEach(f => setTimeout(f, 0)); });
      await page.waitForTimeout(900);
      await page.screenshot({ path: join(dir, `${n}_z.png`) });
      const focus = await page.evaluate(() => { const e = document.activeElement; return e && e !== document.body ? (e.tagName + ' ' + (e.getAttribute('aria-label') || e.className || e.textContent.slice(0, 30))) : '—'; });
      console.log(n, 'фокус после:', focus, errors.length ? 'ОШИБКА ' + errors[0] : '');
    } catch (e) { console.log(n, 'ОШИБКА', String(e.message || e).split('\n')[0]); }
    await ctx.close();
  }
  t.server.close();
}

await (flag('eye') ? eyes() : flag('leaks') ? leaks() : opt('frames') ? frames(opt('frames')) : opt('profile') ? profile(opt('profile')) : main());
await browser.close();
