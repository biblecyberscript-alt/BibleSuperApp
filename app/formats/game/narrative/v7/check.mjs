// Проверка v7: node formats/game/narrative/v7/check.mjs [партий]
// 1) данные: ссылки, длины, запрещённые слова, подписи ответов; 2) случайные партии через движок доходят до финала.
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
const D = new URL('./data/', import.meta.url);
const read = n => JSON.parse(readFileSync(new URL(n + '.json', D), 'utf8').replace(/^﻿/, ''));
const common = read('common');
const shifts = [1, 2, 3, 4].filter(n => existsSync(new URL('S' + n + '.json', D))).map(n => read('S' + n));
const errs = [], warn = [];
const BAN = /ведомост|отч[её]т|документ|табел|смет|оформ|штраф|взятк|пропуск|расписк|бюрократ|начальник|совещан|зарплат|налогов|должност|договор|-ция\b|окей|ок\b/i;
const ids = new Set(), chars = common.characters || {};
const texts = [];
for (const sh of shifts) for (const c of sh.cards || []) {
  if (ids.has(c.id)) errs.push('повтор id ' + c.id); ids.add(c.id);
  const sp = c.speaker; if (typeof sp === 'string' && !chars[sp]) errs.push(c.id + ': нет персонажа ' + sp);
  const isCard = !c.kind || c.kind === 'card';
  if (isCard) {
    for (const s of ['left', 'right']) {
      const ch = c[s]; if (!ch) { errs.push(c.id + ': нет ' + s); continue; }
      if (!ch.label || ch.label.split(/\s+/).length > 2) errs.push(c.id + '.' + s + ': подпись не 1–2 слова: ' + ch.label);
      if (ch.outcome) errs.push(c.id + '.' + s + ': есть outcome');
      if (ch.next && !shifts.some(x => x.cards.some(y => y.id === ch.next))) errs.push(c.id + ': нет next ' + ch.next);
      if (ch.purse && !ch.money) warn.push(c.id + '.' + s + ': деньги без подписи money');
    }
    if ((c.text || '').length > 260) errs.push(c.id + ': text > 260 (' + c.text.length + ')');
    else if ((c.text || '').length > 200) warn.push(c.id + ': text > 200');
    if ((c.ask || '').length > 90) warn.push(c.id + ': ask > 90');
    const L = c.left?.effects || {}, R = c.right?.effects || {};
    const cost = e => Object.values(e).some(v => v < 0) || false;
    if (!c.cont && c.left && c.right && !cost(L) && !cost(R) && !(c.left.purse < 0) && !(c.right.purse < 0)) warn.push(c.id + ': ни у одной стороны нет цены');
  }
  JSON.stringify(c, (k, v) => { if (['text', 'ask', 'label'].includes(k) && typeof v === 'string') texts.push([c.id, v]); if (k === 'lines' || k === 'preLines' || k === 'panels') (v || []).forEach(l => texts.push([c.id, typeof l === 'string' ? l : l.text || l.caption || ''])); return v; });
}
for (const [cid, t] of texts) { const m = BAN.exec(t); if (m) errs.push(cid + ': запрещённое слово «' + m[0] + '» — ' + t.slice(0, 70)); }
for (const [k, ch] of Object.entries(chars)) for (const f of ch.facts || []) if ((f.text || '').length > 90) warn.push('факт ' + k + ' > 90: ' + f.text);
// партии
const store = {};
const BSA = { register(m, i) { BSA.impl = i; }, storage: { get: (a, k, d) => store[k] ?? d, set: (a, k, v) => (store[k] = v, true) },
  progress: { summary: () => ({ journey: [{ chapterId: 'JHN.18' }], chapters: { read: 21, total: 21 } }) } };
const ctx = { window: { BSA }, console };
const { execSync } = await import('node:child_process');
const tmp = new URL('../../_check_index.js', import.meta.url);
const { fileURLToPath } = await import('node:url'); execSync('node "' + fileURLToPath(new URL('../../build7.mjs', import.meta.url)) + '" _check_index.js');
vm.runInNewContext(readFileSync(tmp, 'utf8'), ctx);
const E = ctx.window.BSA_GAME;
const N = +(process.argv[2] || 2000), posts = {}, turns = [], seen = new Set();
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let g = 0; g < N; g++) {
  const s = E.session(); let k = 0;
  while (s.screen.kind !== 'finale') {
    if (++k > 400) { errs.push('партия ' + g + ' зациклилась на ' + s.screen.kind + ' ' + (s.screen.id || '')); break; }
    const sc = s.screen; if (sc.id) seen.add(sc.id);
    const a = sc.input === 'swipe' ? { t: 'swipe', side: rnd() < .5 ? 'left' : 'right' } : sc.input === 'ledger' ? { t: 'ledger', checked: sc.items.filter(() => rnd() < .6).map(i => i.id) } : { t: 'swipe', side: 'right' };
    if (!s.act(a)) { errs.push('действие отклонено на ' + sc.kind); break; }
  }
  posts[s.S.post] = (posts[s.S.post] || 0) + 1; turns.push(s.S.turns);
}
const unseen = [...ids].filter(i => !seen.has(i) && !/home$|ending/.test(i));
console.log('Смен:', shifts.length, '· карт:', ids.size, '· партий:', N);
console.log('Должность в конце:', Object.entries(posts).map(([p, n]) => p + ' ' + Math.round(100 * n / N) + '%').join(', '));
console.log('Решений: мин', Math.min(...turns), 'среднее', (turns.reduce((a, b) => a + b, 0) / N).toFixed(1), 'макс', Math.max(...turns));
if (unseen.length) warn.push('ни разу не показаны: ' + unseen.join(', '));
console.log('\nОшибки (' + errs.length + '):\n' + [...new Set(errs)].slice(0, 40).join('\n'));
console.log('\nЗамечания (' + warn.length + '):\n' + [...new Set(warn)].slice(0, 40).join('\n'));
process.exit(errs.length ? 1 : 0);
