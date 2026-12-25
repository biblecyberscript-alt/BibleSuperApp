// Прокрутка управляет всем: у каждой секции есть высота data-h (в vh), прогресс 0…1 и ключевые кадры 3D-сцены.
import { createScene } from './scene.js';
import { ICONS } from './icons.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mob = () => innerWidth <= 820; let M = mob();
const ico = (n, a = '') => `<svg viewBox="0 0 24 24" data-i ${a}>${ICONS[n]}</svg>`;
$$('svg[data-i]').forEach(s => { s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = ICONS[s.dataset.i]; });

// Текст по словам
$$('[data-split]').forEach(e => { let i = 0; const t = e.textContent; const walk = n => { for (const c of [...n.childNodes]) if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/([ \n]+)/).forEach(w => { if (!w.trim()) return f.append(' '); const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = w; f.append(s); }); c.replaceWith(f); } else walk(c); }; walk(e); });

// ---------- Галерея «Как это работает?» ----------
const HOW = ['Открываете Мастерскую сообщества', 'Выбираете нужные инструменты', 'Открываете их во время чтения'];
const TRY = ['Иллюстрации', 'Библейские карты', 'Досье персонажей', 'Интерактивный путеводитель', 'Игровой режим'];
const crop = (n, y = 0) => `<img class="crop" src="img/${n}.webp" alt="" style="--y:${y}%" decoding="async">`;
const dev = (n, bg, r = 0) => `<img class="bgi" src="img/${bg}.webp" alt="" decoding="async"><div class="ph" style="--r:${r}deg"><img src="img/${n}.webp" alt="" decoding="async"></div>`;
const SL = [
  { c: 0, i: 0, h: crop('s-ws', 0), t: 's-ws' }, { c: 0, i: 1, h: dev('s-mine', 'i-c', -5), t: 's-mine' }, { c: 0, i: 2, h: dev('s-layers', 'i-d', 5), t: 's-layers' },
  { c: 1, i: 0, h: crop('s-dino', 60), t: 's-dino' }, { c: 1, i: 1, h: crop('s-cana', 0), t: 's-cana' }, { c: 1, i: 2, h: crop('s-mary', 45), t: 's-mary' }, { c: 1, i: 3, h: crop('s-guide', 0), t: 's-guide' }, { c: 1, i: 4, h: crop('s-card', 90), t: 's-card' },
  { c: 2, i: 0, h: crop('s-author', 0), t: 's-author' }, { c: 3, i: 0, k: 'clear', h: '<div class="sl ms clear"><h3>Наша миссия</h3><p>Объединить христианское сообщество в создании новых инструментов изучения Библии для новых поколений</p></div>' }];
$('#slides').innerHTML = SL.map(s => `<div class="sl ${s.k || ''}">${s.h}</div>`).join('');
$('#strip').innerHTML = SL.map(s => s.t ? `<div><img src="img/${s.t}.webp" alt="" loading="lazy"></div>` : '<div></div>').join('');
const li = a => '<ul>' + a.map((x, i) => `<li data-n="${i + 1}">${x}</li>`).join('') + '</ul>';
$('#cap').innerHTML = `<div><h3>Как это работает?</h3>${li(HOW)}</div><div><h3>Попробуйте уже в прототипе</h3>${li(TRY)}</div><div><h3>Через Мастерскую сообщества авторы смогут добавлять новые инструменты.</h3></div><div></div>`;
const sl = $$('#slides>.sl'), th = $$('#strip>div'), caps = $$('#cap>div'), frame = $('#frame'), howt = $('#howt');

// ---------- Чертежи вокруг основателя ----------
const N = (x, y, t) => `<text x="${x}" y="${y}">${t}</text>`;
const SK = [
  [6, 12, `<rect x="0" y="0" width="120" height="250" rx="20"/><rect x="150" y="14" width="120" height="250" rx="20" stroke-dasharray="4 5"/><rect x="300" y="28" width="120" height="250" rx="20"/><path d="M60-20V290M0-34h120M0-42v16M120-42v16"/>${N(0, -50, '71.6')}${N(300, 316, 'text')}`],
  [68, 9, `<circle cx="90" cy="90" r="88"/><circle cx="90" cy="90" r="54"/><path d="M90-20v220M-20 90h220M28 28l124 124M152 28 28 152"/><rect x="220" y="40" width="70" height="70" rx="16"/><rect x="310" y="40" width="70" height="70" rx="16"/><rect x="220" y="130" width="70" height="70" rx="16"/>${N(220, 26, 'layers')}`],
  [9, 60, `<path d="M0 60 150 0l150 60-150 60Z"/><path d="M0 100l150 60 150-60M0 140l150 60 150-60M0 180l150 60 150-60"/><path d="M150 0v-40M300 60h60"/>${N(330, 50, 'map')}${N(330, 150, 'text')}`],
  [70, 60, `<path d="M0 30C60 0 120 0 170 30c50-30 110-30 170 0v170c-60-30-120-30-170 0-50-30-110-30-170 0Z"/><path d="M170 30v170M26 62h110M26 88h110M26 114h84M204 62h110M204 88h110M204 114h84"/>${N(120, 244, 'John 1:1')}`]];
$('#sk').innerHTML = SK.map(([x, y, h]) => `<svg style="left:${x}%;top:${y}%" width="420" height="260" viewBox="0 0 420 260">${h}</svg>`).join('');
const sk = $$('#sk svg');

// ---------- «1+1» ----------
const kSvg = (st, c = '#b8e026') => `<svg class="key" style="${st}" viewBox="0 0 120 280" aria-hidden="true"><path fill="${c}" d="M32 0h56a32 32 0 0 1 32 32v48a32 32 0 0 1-14 26v0L76 120v52h30v24H76v18h40v28H76v18a16 16 0 0 1-32 0V120L14 106A32 32 0 0 1 0 80V32A32 32 0 0 1 32 0Z"/><path fill="none" stroke="#19252a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M60 42c-10-9-22-9-32-5v40c10-4 22-4 32 5 10-9 22-9 32-5V37c-10-4-22-4-32 5Zm0 0v40"/></svg>`;
const OUT = `<svg class="ill" viewBox="0 0 800 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">`;
const church = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-5-170h10v24h20v10H5v34l46 46V0h-102v-56l46-46v-34h-20v-10h20Z"/><path fill="#b8e026" d="M-14 0v-30a14 14 0 0 1 28 0V0Z"/></g>`;
$('#rail').innerHTML = [
  ['Как партнер вы получаете доступ к Мастерской.', '--c:linear-gradient(120deg,#16343a,#2f7f86)', '<img class="dev" src="img/s-games.webp" alt="" loading="lazy">'],
  ['Забираете подарочный ключ для близких.', '--c:#b8e026;--k:#10181b', kSvg('width:30%;left:36%;top:33%;transform:rotate(18deg)', '#f3f4e8')],
  ['Дарите доступ к Мастерской тем, кто рядом.', '', '<img class="ill" src="img/i-c.webp" alt="" loading="lazy" style="object-position:50% 40%"><div class="ill" style="background:linear-gradient(180deg,rgba(11,16,18,.82),transparent 60%)"></div>' + kSvg('width:11%;left:44%;top:55%;transform:rotate(-24deg)')],
  ['Мы удваиваем ключ по программе «1+1».', '--c:#24473a', kSvg('width:25%;left:20%;top:38%;transform:rotate(-14deg)') + kSvg('width:25%;left:54%;top:38%;transform:rotate(14deg)', '#f3f4e8')],
  ['Отправляем второй ключ церквям-партнёрам.', '--c:#d9e3bd;--k:#10181b', OUT + '<path d="M0 520C160 450 300 500 420 470s260-60 380-10v140H0Z" fill="#7d9a55"/><path d="M0 560c200-60 420-20 800-50v90H0Z" fill="#4f6f3a"/>' + church(190, 500, 1.15, '#24473a') + church(430, 486, .8, '#35604f') + church(650, 500, 1.35, '#19252a') + '<path d="M70 300C240 170 360 380 640 262" fill="none" stroke="#19252a" stroke-width="3" stroke-dasharray="3 10" stroke-linecap="round"/></svg>' + kSvg('width:7%;left:6%;top:42%;transform:rotate(70deg)')],
  ['Желающие получить ключ бесплатно пишут в церковь.', '--c:#19252a', '<img class="ill" src="img/w-key.webp" alt="" loading="lazy" style="inset:auto;left:19%;top:36%;width:62%;height:auto;border-radius:32px;box-shadow:0 40px 80px rgba(0,0,0,.5)">'],
].map(([t, c, h], i) => `<article style="${c}">${h}<h3>${t}</h3></article>`).join('');
const rail = $('#rail');

// ---------- Уровни ----------
const LV = [
  { n: 'Партнёр', p: '≈ $12/мес.', r: '1 000 ₽', f: 'Базовая поддержка разработки', a: '—', b: '—', k: 0 },
  { n: 'Партнёр «1+1»', p: '≈ $18/мес.', r: '1 500 ₽', f: 'Удвоение ключей по программе «1+1»', a: '1 ключ', b: '1 ключ', k: 2 },
  { n: 'Партнёр разработки', p: '≈ $37/мес.', r: '3 000 ₽', f: 'Максимальный вклад и ключи', a: '3 ключа', b: '3 ключа', k: 6 }];
let lv = 1; const tabs = $$('#tabs button');
const setLv = i => { lv = i; const l = LV[i]; tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
  $('#ld').innerHTML = `<div><h3>${l.n}</h3><p class="pr">${l.p}</p><p class="rb">${l.r}</p><p>${l.f}</p><a class="btn" href="#contacts" data-soon>Стать партнёром</a></div><div><ul><li>${ico('smartphone')}Мастерская: 30 дней / мес.</li><li>${ico('heart')}Ключи близким: ${l.a}</li><li>${ico('church')}Ключи в программу 1+1: ${l.b}</li></ul></div>`; };
tabs.forEach((t, i) => { t.onclick = () => setLv(i); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { setLv((lv + d + 3) % 3); tabs[lv].focus(); } }; }); setLv(1);
const row = (h, k, c = '') => `<div class="tr ${c}">${LV.map(l => `<div>${h ? `<small>${h}</small>` : ''}<b>${l[k]}</b></div>`).join('')}</div>`;
LV.forEach(l => { l.m = '30 дней / мес.'; l.pp = `${l.p} (${l.r})`; }); $('#tbl').innerHTML = row('', 'n', 'hd') + row('Ориентир', 'pp') + row('Фокус', 'f') + row('Ключи близким', 'a') + row('Ключи в программу 1+1', 'b') + row('Мастерская', 'm');

// ---------- Дорожная карта, контакты, меню ----------
const road = $$('#road li'), openR = x => road.forEach(l => { const o = l === x; l.classList.toggle('open', o); $('button', l).setAttribute('aria-expanded', o); });
road.forEach(l => { if (matchMedia('(hover:hover)').matches) l.onmouseenter = () => openR(l); $('button', l).onclick = () => openR(l); $('button', l).onfocus = () => openR(l); });
const say = t => $('#soon').textContent = t;
document.addEventListener('click', async e => { const a = e.target.closest('a[href^="#"],#share'); if (!a) return;
  if (a.id === 'share') { try { await navigator.clipboard.writeText(location.href.split('#')[0]); a.textContent = 'Ссылка скопирована'; } catch { a.textContent = 'Скопируйте адрес страницы из строки браузера'; } return; }
  e.preventDefault(); document.body.classList.remove('mo'); $('#menu').setAttribute('aria-expanded', false); if (a.hasAttribute('data-soon')) say('Ссылка для этой кнопки скоро появится здесь.');
  const id = a.getAttribute('href').slice(1), s = id === 'contacts' ? sec.final : sec[id]; if (s) scrollTo({ top: id === 'contacts' ? document.documentElement.scrollHeight : s.top + s.len * (LAND[id] || 0), behavior: Math.abs(s.top - scrollY) < innerHeight * 4 && !still ? 'smooth' : 'instant' }); });
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', document.body.classList.toggle('mo'));
const LAND = { problem: .06, lens: .08, founder: .14, roadmap: .5 };

// ---------- Обрез страниц: две половины раскрываются ----------
function pages() { $$('.pg').forEach((c, q) => { const w = c.width = Math.min(1800, innerWidth * 1.24 | 0), h = c.height = innerHeight * .62 | 0, k = c.getContext('2d'); let s = 9 + q; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const g = k.createLinearGradient(0, q ? 0 : h, 0, q ? h : 0); g.addColorStop(0, '#f0e2bd'); g.addColorStop(.18, '#cdb98c'); g.addColorStop(1, '#4e4330'); k.fillStyle = g; k.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += .9 + r() * 1.5) { const a = .08 + r() * .42; k.strokeStyle = r() < .72 ? `rgba(58,42,22,${a})` : `rgba(255,247,222,${a})`; k.lineWidth = .4 + r() * .9; k.beginPath(); k.moveTo(0, y); let v = y; for (let x = 0; x <= w; x += 90) { v += (r() - .5) * 1.1; k.lineTo(x, v + Math.sin(x * .004 + q) * 3); } k.stroke(); }
  for (let i = 0; i < 60; i++) { k.fillStyle = `rgba(30,20,8,${r() * .035})`; k.fillRect(r() * w, 0, 1 + r() * 160, h); }
  k.globalCompositeOperation = 'destination-out'; k.beginPath(); const e = q ? 0 : h, d = q ? 1 : -1; k.moveTo(0, e); for (let x = 0; x <= w; x += 14) k.lineTo(x, e + d * (2 + r() * 5 + 3 * Math.sin(x * .01))); k.lineTo(w, e); k.fill(); }); }

// ---------- Ключевые кадры сцены ----------
// [секция, прогресс, {значения}]; пропущенные значения берутся из предыдущего кадра. t:'cut' — резкая смена (когда сцены не видно)
const D0 = { tilt: 0, dx: 0, dy: 0, dz: 0, dim: 1, sun: 1, glow: 0, top: 0, edge: 0, shade: 0, px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, on: 0, ps: 1, pl: 1, sway: 0, brk: 0, bx: 0, flow: 0, port: 0, win: 0, stand: 0, sx: 0, sy: 0, globe: 0, gx: 0, gy: 0, key: 0, kx: 0, ky: 0, kr: 0, keys: 0, cx: 0, cy: 0, cz: 10, lens: 0 };
const KEYS = m => {
  const X = m ? 0 : 1, side = { tilt: 1.36, dx: 0, dy: m ? -.35 : -1.72, dz: m ? -3.2 : -.7 }, sx = m ? 0 : 1.62, up = { px: 0, py: .3, pz: m ? 1.42 : 1.86, rx: 1.3, ry: 0, rz: 0, on: 1 };
  return [
  ['hero', 0, { px: .3 * X, py: m ? -.24 : 0, pz: .13, on: 1, rz: -.05, ps: m ? .56 : .84, sway: 0 }],
  ['hero', .95, { dim: 0, sun: .75, glow: .25, px: 0, py: 0, pz: .4, on: 0, rz: 0, ps: m ? .72 : 1.02, sway: .4 }],
  ['problem', .06, { ry: -.42, rx: .06, glow: .5, sway: 1 }], ['problem', .2, { ry: .4 }], ['problem', .27, { ry: 3.0, rx: .2 }], ['problem', .34, { ry: 5.8, rx: .05, glow: .8 }], ['problem', .49, { ry: 6.283, rx: 0 }],
  ['problem', .68, { brk: 1, glow: 1 }], ['problem', 1, { brk: 1, ry: 6.283 }],
  ['solution', .2, { brk: 0, py: m ? -.22 : -.5, ps: m ? .62 : .8, ry: 6.283 }], ['solution', .32, { flow: 0, edge: 0 }], ['solution', .45, { flow: 1, edge: .9, glow: .6 }], ['solution', .86, { flow: 1, edge: .9 }], ['solution', 1, { flow: 0, edge: 0, ps: 0, glow: 1 }],
  ['how', .3, { ...side, ...up, dim: 1, sun: 1, ps: m ? .74 : 1, sway: 0, stand: 1, sx: 0, sy: m ? .15 : .16, glow: 1, lens: 1 }, 1], ['how', .97, {}],
  ['lens', .07, { win: 0, dim: 1, sx, px: sx }], ['lens', .16, { win: 1 }], ['lens', .74, { globe: 0, gx: m ? .55 : 2.85, gy: m ? 1.3 : .75 }], ['lens', .86, { globe: 1, sx: m ? 0 : .72, px: m ? 0 : .72 }], ['lens', .97, { win: 1, globe: 1 }],
  ['founder', 0, { win: .0, globe: 0, dim: 0, pl: 0, glow: .3, lens: 0 }], ['founder', .03, { ps: 0 }], ['founder', .1, { glow: 1 }],
  ['founder', .9, { tilt: .72, dx: 0, dy: -.35, dz: -.6, stand: 0, px: 0, py: m ? -1.25 : -.95, pz: .12, rx: 0, ry: 3.1416, rz: -.1, on: 1, ps: m ? .62 : .8 }, 1], ['founder', .99, { dim: 0, pl: 0 }],
  ['progress', .1, { dim: 1, pl: 1, glow: 0 }], ['progress', .3, { pz: 1.0, ry: 3.1416 }], ['progress', .52, { pz: 1.3, ry: 0, rx: .2 }], ['progress', .74, { pz: .14, rx: 0, rz: -.1 }], ['progress', .84, {}],
  ['roadmap', .1, { cz: 2.4, cy: m ? -.95 : -1.14, cx: .1, tilt: 1.15 }], ['roadmap', 1, { cx: .5, cz: 2.2 }], ['goal', 0, { cx: .55 }],
  ['goal', .5, { ...D0, dim: 0, ps: 0, glow: 0, top: 1 }, 1], ['costs', 0, { top: 1 }],
  ['invite', -.12, { key: m ? .72 : 1.12, kx: 0, ky: m ? -.3 : .1, kr: 0 }], ['invite', m ? .34 : .8, { key: m ? 0 : 1.12 }], ['invite', 1, { kr: 1.6, ky: .2 }], ['one', 0, { key: m ? 0 : .7, ky: 3.6 }], ['one', .05, { key: 0 }],
  ['one', .9, { ps: m ? .4 : .62, py: m ? -.3 : -.95, keys: 1, rx: .08, sway: 1, top: .5, glow: .3 }, 1], ['ways', 0, {}],
  ['faq', .5, { px: m ? 0 : 1.75, py: m ? -.42 : 0, pz: -.4, rx: 0, ry: m ? 0 : -.38, rz: .06, ps: m ? .6 : .92, top: 0, glow: 1, port: 0, keys: 0 }, 1], ['final', 0, { port: 1 }], ['final', 1, { port: 1 }]];
};
const sec = {}; let K = [], S3, ready = false, vh = innerHeight;
function layout() {
  M = mob(); vh = innerHeight; $$('section[data-h]').forEach(s => s.style.height = Math.round(+s.dataset.h * (M ? .82 : 1)) + 'vh');
  $$('main>section').forEach(s => { const r = s.getBoundingClientRect(), top = r.top + scrollY; sec[s.id] = { el: s, top, h: r.height, len: Math.max(r.height - vh, 1), pin: !!s.dataset.h }; });
  let p = { ...D0 }; K = KEYS(M).map(([id, f, v, cut]) => ({ y: sec[id].top + f * sec[id].len, v: p = { ...p, ...v }, cut })); K.sort((a, b) => a.y - b.y); pages();
}
const P = {}; function params(y) {
  let i = 0; while (i < K.length - 2 && K[i + 1].y <= y) i++;
  const a = K[i], b = K[i + 1]; let k = clamp((y - a.y) / Math.max(b.y - a.y, 1)); k = k * k * (3 - 2 * k); if (b.cut) k = k >= 1 ? 1 : 0;
  for (const n in D0) P[n] = lerp(a.v[n], b.v[n], k); P.A = a.v; P.B = b.v; P.k = k; if (a.v.stand !== b.v.stand) P.stand = k < 1 ? a.v.stand : b.v.stand;
}
const E3 = ['s-cov6', 's-peter', 's-map', 's-question', 's-game'], FAST = ['s-cov9', 's-tree', 's-jer', 's-plan', 's-moses', 's-games', 's-links', 's-chron'];
const S = { mx: 0, my: 0, y: 0, keys: 2, ma: 0, mb: 0, w: 0, rect: null }; let tx = 0, ty = 0;
addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

const ons = $$('[data-on]').map(e => ({ e, s: e.closest('section').id, r: e.dataset.on.split(',').map(Number), sp: e.hasAttribute('data-split') ? [e] : $$('[data-split]', e) }));
const free = $$('[data-split]').filter(e => !e.closest('[data-on]') && !e.closest('#pts'));
const io = new IntersectionObserver(l => l.forEach(x => x.target.classList.toggle('on', x.isIntersecting)), { rootMargin: '0px 0px -12% 0px' }); free.forEach(e => io.observe(e));
const arts = $$('#invite article'), pts = $$('#pts li'), fmt = $$('#fmt li'), dial = $$('#dial li'), pg = $$('.pg'), navA = $$('#nav a');
const prog = (id, y) => (y - sec[id].top) / sec[id].len;
let y = scrollY, last = 0, T = 0, dir = 1;

function dom(y) {
  for (const o of ons) { const f = prog(o.s, y), v = f >= o.r[0] && f <= o.r[1]; if (o.v !== v) { o.v = v; o.e.classList.toggle('on', v); o.sp.forEach(e => e.classList.toggle('on', v)); } }
  const at = id => { const s = sec[id]; return y > s.top - vh && y < s.top + s.h; };
  document.body.classList.toggle('atop', y < vh * .35);
  const cur = [...navA].reverse().find(a => y >= sec[a.hash.slice(1)].top - vh * .4); navA.forEach(a => a.classList.toggle('cur', a === cur));
  $('#tab').style.transform = `translateY(${clamp(y / (document.documentElement.scrollHeight - vh)) * (vh - 200)}px)`;
  const g = prog('goal', y), inLight = (g > .5 && y < sec.invite.top - 40) || (y > sec.faq.top - 40 && y < sec.final.top - 40); $('#top').classList.toggle('inv', inLight); $('#more').style.color = inLight ? '#10181b' : '';
  const pin = Object.values(sec).find(s => y >= s.top && y < s.top + s.h - vh * .9 && s.pin && s.len > vh); document.body.classList.toggle('nat', !pin && y > vh && y < sec.final.top - vh * .5 && dir > 0); $('#more').classList.toggle('no', !pin || (at('final') && y > sec.final.top));

  // экраны телефона
  const f2 = prog('problem', y), f3 = prog('solution', y);
  if (y < sec.problem.top - vh * .3) S3.setScreen('logo', E3[0], 0);
  else if (f2 < .56) { const q = clamp((f2 - .02) / .44) * 5, i = Math.min(4, q | 0), z = ss(.72, 1, q - i); S3.setScreen(E3[i], E3[Math.min(4, i + 1)], i < 4 ? z : 0); fmt.forEach((l, k) => l.classList.toggle('cur', k === Math.min(4, i + (z > .5 ? 1 : 0)))); }
  else if (f3 < .3) S3.setScreen('s-game', 's-game', 0);
  else if (f3 < 1.2) { const q = still ? f3 * 8 : T * 1.7, i = q | 0; S3.setScreen(FAST[i % 8], FAST[(i + 1) % 8], ss(.45, 1, q - i)); }
  else if (y < sec.founder.top) S3.setScreen('s-text', 's-text', 0); else if (y < sec.goal.top) S3.setScreen('s-home', 's-home', 0); else if (y < sec.ways.top) S3.setScreen('s-pack', 's-pack', 0); else S3.setScreen('s-cov12', 's-cov12', 0);

  // галерея
  S.rect.set(0, 0, 1, 1); const f = prog('how', y);
  if (f > -.12 && f < 1) {
    const W = innerWidth, a = ss(.0, .16, f), gone = ss(.14, .22, f), fw0 = M ? W * .84 : Math.min(vh * .7, W * .36), fh0 = M ? vh * .58 : vh * .8, tw = howt.firstChild.offsetWidth || 1;
    const x0 = lerp(W * 1.02, M ? W - tw - 16 : (W - tw) / 2, clamp((f + .06) / .13)); howt.style.transform = `translate(${lerp(x0, W * .03, gone)}px,${lerp(-50, -50, gone)}%) translateY(${lerp(0, -vh * .2, gone)}px) scale(${lerp(1, .15, gone)})`; $('.tick').style.opacity = 1 - ss(.12, .16, f); howt.style.transform += ``; howt.style.opacity = 1 - ss(.7, 1, gone);
    const n = SL.length, q = clamp((f - .15) / .68) * (n - 1), ex = ss(.94, 1, f), ap = ss(.03, .13, f), fw = lerp(lerp(fw0 * .5, fw0, ap), W, ex), fh = lerp(lerp(fw0 * .5, fh0, ap), vh, ex), my = M ? vh * .07 * (1 - ex) : 0;
    frame.style.cssText = `width:${fw}px;height:${fh}px;margin-top:${my}px;opacity:${ss(0, .03, f)};outline-color:rgba(243,244,232,${.7 * (1 - ex)});${f > .17 ? 'backdrop-filter:none;-webkit-backdrop-filter:none' : ''}`;
    const st = i => { const d = q - i, r = Math.round(d); return d - r === 0 ? d : r + Math.sign(d - r) * .5 * ss(0, 1, Math.abs(d - r) * 2) ; };
    sl.forEach((e, i) => { const d = i - q, k = Math.sign(d) * ss(.18, .82, Math.abs(d) % 1) + Math.trunc(d); e.style.transform = `translateX(${k * 100}%)`; e.style.visibility = Math.abs(k) < 1 && f > .1 ? 'visible' : 'hidden'; e.firstChild.style.translate = `${-k * 22}% 0`; if (i === n - 1) { e.style.opacity = 1 - ss(.0, .5, ex); const l = clamp(.5 + k * 1 - fw / W / 2 + (k * fw / W) - k, 0, 1); }
      const h = W * .145, tv = th[i], bw = h * .78 + 12; if (!M) { const c = i - q, off = c < 0 ? W / 2 - fw / 2 - 12 + (c) * bw - (c > -1 ? 0 : 0) : W / 2 + fw / 2 + 12 + (c - 1) * bw; tv.style.transform = `translateX(${off}px)`; tv.style.opacity = i === n - 1 ? 0 : .36 * ss(.13, .2, f) * (1 - ex) * clamp(Math.abs(c) * 1.5); } });
    sl[0].style.opacity = ss(.13, .17, f);
    const kl = (() => { const d = n - 1 - q; return Math.sign(d) * ss(.18, .82, Math.abs(d) % 1) + Math.trunc(d); })(), lx = W / 2 - fw / 2 + Math.max(kl, 0) * fw, cy = vh / 2 + my; if (kl < 1) S.rect.set(lx / W, 1 - (cy + fh / 2) / vh, (W / 2 + fw / 2) / W, 1 - (cy - fh / 2) / vh); else if (f > .0) S.rect.set(1, 0, 0, 1);
    const ci = SL[Math.round(q)], show = f > .17 && f < .9; caps.forEach((c, i) => { c.classList.toggle('on', show && i === ci.c); $$('li', c).forEach((l, j) => l.classList.toggle('cur', i === ci.c && j === ci.i)); });
  }

  // линзы
  const L = prog('lens', y); S.ma = 0; S.w = 0; { const c = [.19, .4, .62, .82, 1.02]; for (let i = 0; i < 5; i++) { const w = ss(c[i], c[i] + (i === 4 ? .02 : .06), L); if (w > 0) { S.ma = i; S.mb = (i + 1) % 5; S.w = w; if (i === 4 && w >= 1) { S.ma = 0; S.w = 0; } } } if (S.w >= 1 && S.mb) { S.ma = S.mb; S.w = 0; }
    const pn = ss(-.0, .07, L) * (1 - ss(1, 1.05, L)); $('#pane').style.transform = M ? `translateY(${(1 - pn) * 100}%)` : `translateX(${(pn - 1) * 101}%)`;
    const ai = L < .055 ? -1 : L < .43 ? 0 : L < .65 ? 1 : L < .85 ? 2 : 3; pts.forEach((p, i) => { const v = i === ai; if (p.v !== v) { p.v = v; p.classList.toggle('on', v); $$('[data-split]', p).forEach(e => e.classList.toggle('on', v)); } });
    const sh = $('#shield'); sh.style.setProperty('--p', ss(.23, .31, L)); sh.style.opacity = L > .22 ? 1 - ss(.36, .4, L) : 0; $('#scale').classList.toggle('on', L > .87 && L < 1.02); }
  { const r = prog('progress', y), m = prog('roadmap', y); if (m > -.45 && y < sec.goal.top + vh) { S.ma = 0; S.mb = 5; S.w = ss(-.4, .05, m); if (S.w >= 1) { S.ma = 5; S.w = 0; } P.shade = Math.max(P.shade, .42 * ss(-.2, .15, m)); } if (r > .15 && r < 1.3) P.shade = Math.max(P.shade, .16); }

  // основатель
  const F = prog('founder', y); if (F > -.2 && F < 1.1) {
    const ap = ss(-.02, .04, F), z = ss(.62, .76, F), out = ss(.94, 1, F), H = vh * (M ? .44 : .66), sc = lerp(1, M ? 1.72 : 1.32, z);
    $('#ph').style.transform = `translate(-50%,${M ? lerp(-56, -53, z) : -50}%) scale(${sc})`; $('#ph').style.opacity = ap * (1 - out); $('.who').style.opacity = 1 - ss(.6, .68, F); const w = $('#word'); w.style.opacity = ss(.7, .78, F) * (1 - out); w.style.scale = lerp(.86, 1, ss(.7, .84, F));
    sk.forEach((s, i) => { const c = (F * 3.2 + i * .37) % 1; s.style.opacity = ap * (1 - out) * .5 * ss(0, .25, c) * (1 - ss(.6, .95, c)); s.style.transform = `translate(${(c - .5) * 60 * (i % 2 ? 1 : -1)}px,${(c - .5) * -40}px) rotate(${(i % 3 - 1) * 4}deg)`; });
  }
  if (at('goal')) { const o = ss(.12, .5, g), kk = ss(.52, .66, g); pg[0].style.transform = `translateY(${-o * 48}vh) rotate(${-ss(.08, .42, g) * 24}deg)`; pg[1].style.transform = `translateY(${o * 48}vh) rotate(${ss(.08, .42, g) * 24}deg)`; pg.forEach(p => p.style.filter = `brightness(${lerp(.12, 1, ss(-.12, .1, g))})`); $('#goal .st').style.setProperty('--k', kk); $('.gx').style.opacity = ss(.5, .6, g); }
  if (at('one')) { const r = clamp((prog('one', y) - .02) / .94); rail.style.transform = `translateX(${-r * (rail.scrollWidth - innerWidth)}px)`; }
  if (at('invite')) arts.forEach(a => { const r = a.getBoundingClientRect(); a.classList.toggle('act', r.top < vh * .72 && r.bottom > vh * .22); });
  if (at('costs')) dial.forEach((d, i) => { let v = ((i / 6 + (still ? 0 : T * .045) + y * .00016) % 1 + 1) % 1; const u = v * 2 - 1; d.style.transform = `translate(-50%,-50%) translate(${Math.cos(u * 1.5) * 62 - 40}px,${u * 235}px) scale(${1 - Math.abs(u) * .12})`; d.style.opacity = 1 - ss(.82, 1, Math.abs(u)); });
  S.keys = LV[lv].k; S.lift = y > sec.one.top && y < sec.ways.top + vh ? Math.max(-1.3, (y - sec.levels.top) / vh) * 5.36 : 0;
}
function frameFn(now) {
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; T += dt; const ty0 = scrollY; if (Math.abs(ty0 - y) > 2) dir = Math.sign(ty0 - y); y = still || Math.abs(ty0 - y) > vh * 6 ? ty0 : lerp(y, ty0, 1 - Math.exp(-dt * 11)); if (Math.abs(ty0 - y) < .3) y = ty0;
  S.mx = lerp(S.mx, tx, .06); S.my = lerp(S.my, ty, .06); S.y = y; draw(dt); tune(now); if (!window.__hold) requestAnimationFrame(frameFn);
}
// 3D подключается поверх готовых кадров (#still). Если видеокарты нет или кадры идут медленно, остаются только они.
const nop = () => {}, STUB = { render: nop, resize: nop, setScreen: nop, load: nop };
const FORCE = /[?&]3d/.test(location.search), STILLS = [['hero', 0], ['problem', .03], ['problem', .14], ['problem', .2], ['problem', .32], ['problem', .42], ['problem', .85], ['solution', .6], ['how', .3], ['how', .995], ['lens', .12], ['lens', .34], ['lens', .6], ['lens', .78], ['lens', .95], ['founder', .3], ['progress', .5], ['roadmap', .6], ['invite', .3], ['one', .5], ['levels', 0], ['final', .6]];
let Q = 1, tuneAt = 0, tuneN = 0, live = false, low = false, stillN = -1;
const stillUrl = i => `img/still/${M || mob() ? 'm' : 'd'}-${String(i).padStart(2, '0')}.webp`;
function showStill() {
  if (live) return; let n = 0; STILLS.forEach(([id, f], i) => { const s = sec[id]; if (y >= s.top + s.len * f - vh * .45) n = i; });
  const box = $('#still'), lv = STILLS[n][0] === 'levels' ? Math.min(0, sec.levels.top - y) : 0; box.classList.toggle('lv', STILLS[n][0] === 'levels'); box.style.transform = lv ? `translateY(${lv}px)` : '';
  if (n === stillN) return; stillN = n;
  const im = new Image(); im.alt = ''; im.src = stillUrl(n);
  const put = () => { if (stillN !== n) return; box.append(im); requestAnimationFrame(() => im.classList.add('on')); setTimeout(() => { while (box.children.length > 1 && box.lastChild === im) box.firstChild.remove(); }, 700); };
  return im.decode().then(put, put);
}
function goLow() { if (low) return; low = true; live = false; S3 = STUB; document.body.classList.remove('live'); document.body.classList.add('low'); stillN = -1; showStill(); }
const fit = () => { // не больше ~3,2 млн точек, даже если окно просмотра очень высокое
  const w = innerWidth, h = Math.min(M || mob() ? $('#gl').clientHeight : innerHeight, 2400), d = Math.min(devicePixelRatio, mob() ? 1.6 : 1.75); S3.resize(w, h, Math.min(d, Math.sqrt(3.2e6 / (w * h))) * Q);
};
function tune(now) { // медленно: сначала уменьшаем разрешение 3D, затем переходим на готовые кадры
  if (!live || FORCE) return; const gap = now - tuneLast; tuneLast = now;
  if (!tuneAt || document.hidden || gap > 3000) { tuneAt = now; tuneN = 0; return; }
  tuneN++; const all = now - tuneAt; if (tuneN < 45 && (all < 1500 || tuneN < 4)) return;
  const ms = all / tuneN; tuneAt = now; tuneN = 0;
  if (ms > 110 || (ms > 45 && Q <= .5)) return goLow();
  if (ms > 24 && Q > .5) { Q = Math.max(.5, Q * .8); fit(); }
}
let tuneLast = 0;
function draw(dt) { params(y); dom(y); const hidden = (prog('goal', y) > 0 && y < sec.invite.top - vh) || (y > sec.levels.top + sec.levels.h - vh * .1 && y < sec.final.top - vh); if (!live) showStill(); else if (!hidden) S3.render(dt, P, S); }

(async () => {
  const pre = $('#pre'), p = v => pre.style.setProperty('--p', v), wait = ms => new Promise(r => setTimeout(r, ms)); p(.3); S3 = STUB;
  S.rect = { x: 0, y: 0, z: 1, w: 1, set(a, b, c, d) { this.x = a; this.y = b; this.z = c; this.w = d; } };
  await Promise.race([document.fonts.ready, wait(1500)]); p(.7);
  let lw = 0; const size = () => { if (innerWidth === lw && M && innerHeight < vh * 1.25 && innerHeight > vh * .8) return; lw = innerWidth; fit(); layout(); };
  size(); addEventListener('resize', size); new ResizeObserver(() => { if (ready) layout(); }).observe($('#levels')); ready = true; y = scrollY;
  window.__go = (v, dt = .016) => { window.__hold = true; scrollTo(0, v); y = scrollY; S.y = y; T += dt; draw(dt); return y; }; window.__sec = sec; window.__stills = STILLS;
  const first = showStill(); requestAnimationFrame(t => { last = t; frameFn(t); });
  await Promise.race([first, wait(2500)]); p(1); pre.classList.add('off');
  // Страница уже открыта и прокручивается; 3D собирается за ней
  await wait(FORCE ? 0 : 350);
  try {
    const el = $('#gl'); el.addEventListener('webglcontextlost', goLow); const R = await createScene(el, { mobile: M, still, force: FORCE });
    S3 = R; fit(); await Promise.all(E3.map(R.load)); await R.warm(); if (low) return;
    live = true; draw(.016); document.body.classList.add('live'); window.__live = true; tuneLast = performance.now(); setTimeout(() => { if (live) { $('#still').textContent = ''; stillN = -1; } }, 900);
    await wait(1200); for (const n of [...FAST, 's-text', 's-clean', 's-pack', 's-home', 's-cov12']) { await R.load(n); await wait(30); }
  } catch (e) { console.info('3D выключено, показаны готовые кадры:', e && e.message); goLow(); }
})();
