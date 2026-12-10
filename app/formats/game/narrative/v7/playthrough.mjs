// Текст прохождения глазами игрока: node formats/game/narrative/v7/playthrough.mjs [seed] > файл.md
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
execSync('node "' + fileURLToPath(new URL('../../build7.mjs', import.meta.url)) + '" _check_index.js');
const store = {};
const BSA = { register() {}, storage: { get: (a, k, d) => store[k] ?? d, set: (a, k, v) => (store[k] = v, true) }, progress: { summary: () => ({ journey: [], chapters: { read: 21, total: 21 } }) } };
const ctx = { window: { BSA }, console };
vm.runInNewContext(readFileSync(new URL('../../_check_index.js', import.meta.url), 'utf8'), ctx);
const E = ctx.window.BSA_GAME;
let seed = +(process.argv[2] || 1) * 7919 + 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const s = E.session(), out = [];
const L = ['Рим', 'Храм', 'Народ', 'Казна'];
const bar = S => S.scales.map((v, i) => L[i] + ' ' + (v < 25 ? '▁' : v < 45 ? '▃' : v < 60 ? '▅' : v < 80 ? '▆' : '█')).join(' · ') + ' · кошель ' + S.purse;
let shift = 0;
for (let k = 0; k < 400 && s.screen.kind !== 'finale'; k++) {
  const sc = s.screen, S = s.S;
  if (S.shift !== shift) { shift = S.shift; out.push('\n## Смена ' + shift + (S.rule ? ' — «' + S.rule + '»' : '')); }
  let a;
  if (sc.kind === 'card') {
    out.push('\n**' + (sc.who ? sc.who.label : '') + (sc.cont ? ' (продолжает)' : '') + ':** ' + sc.text + (sc.quote ? '\n> ' + sc.quote.text + ' — ' + sc.quote.by : '') + (sc.ask ? '\n*' + sc.ask + '*' : ''));
    const side = rnd() < .5 ? 'left' : 'right';
    out.push('← ' + sc.left.label + ' / ' + sc.right.label + ' →   **выбор: ' + (side === 'left' ? sc.left.label : sc.right.label) + '**');
    a = { t: 'swipe', side };
  } else if (sc.kind === 'cutscene') { sc.panels.forEach(p => out.push('\n[кадр: ' + p.shows + '] ' + (p.by ? p.by + ': ' : '') + p.text)); a = { t: 'tap' }; }
  else if (sc.kind === 'ledger') {
    const ch = sc.items.filter(() => rnd() < .6).map(i => i.id);
    out.push('\n### Итог месяца ' + sc.home + '\nБыло ' + sc.start + '; жалованье +' + sc.salary + '; ' + sc.shiftMoney.map(m => m.label + ' ' + (m.amount > 0 ? '+' : '') + m.amount).join('; ') + (sc.rent ? '; ' + sc.rent.label + ' −' + sc.rent.due : '') + '; на руках ' + sc.budget +
      '\nНа дом: ' + sc.items.map(i => (ch.includes(i.id) ? '☑ ' : '☐ ') + i.label + ' ' + i.amount).join(', '));
    a = { t: 'ledger', checked: ch };
  } else { out.push('\n' + (sc.kind === 'home' ? '(дом) ' : sc.tone ? '(' + sc.tone + ') ' : '') + (sc.lines || []).map(l => (l.by ? l.by + ': ' : '') + l.text).join('\n') + (sc.quote ? '\n> ' + sc.quote.text + ' (' + sc.quote.ref + ')' : '')); a = { t: 'tap' }; }
  s.act(a);
  if (sc.kind === 'card') out.push('_' + bar(s.S) + '_');
}
out.push('\n## Финал: должность ' + s.S.post + ', решений ' + s.S.turns);
console.log(out.join('\n'));
