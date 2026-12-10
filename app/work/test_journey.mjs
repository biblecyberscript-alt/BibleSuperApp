// Тест «Пути» формата Исследование на настоящих данных: node work/test_journey.mjs
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const source = path => readFileSync(new URL(path, root), 'utf8');
const scripts = ['data/john-v1.js', 'data/entities-v3.js', 'core/sdk.js', ...readdirSync(new URL('formats/', root), {withFileTypes: true})
  .filter(e => e.isDirectory()).map(e => 'formats/' + e.name + '/index.js').sort()];
function boot() {
  const values = new Map();
  const window = {localStorage: {getItem: k => values.get(k) || null, setItem: (k, v) => values.set(k, v)},
    console: {warn(m, err) { throw err || Error(m); }}};
  window.window = window;
  const ctx = vm.createContext({window});
  for (const f of scripts) vm.runInContext(source(f), ctx, {filename: f});
  return window.BSA;
}
const page = (BSA, ctx = {}) => BSA.zone('pages', Object.assign({page: 'journey'}, ctx)).find(p => p.id === 'journey').journey;
const json = x => JSON.parse(JSON.stringify(x));
let n = 0;
const check = (title, fn) => { fn(); n++; console.log('✓ ' + title); };

check('пусто: всё в тумане, дальше Ин 1', () => {
  const j = page(boot());
  assert.equal(j.last, null);
  assert.equal(j.next.label, 'Ин 1');
  assert.ok(j.next.minutes > 0);
  assert.equal(j.token, null);
  assert.ok(j.nodes.every(x => x.kind === 'john' ? ['next', 'hidden'].includes(x.state) : x.state === 'ahead-other'));
  assert.equal(j.stages.length, 7);
  for (let c = 1; c <= 21; c++) assert.ok(j.nodes.some(x => x.chapter === c), 'нет узла главы ' + c);
});

check('Ин 1–4, затем Ин 10: пропуск, синоптика, этап 2 пройден', () => {
  const BSA = boot();
  [1, 2, 3, 4].forEach(c => BSA.progress.markRead('JHN.' + c));
  let j = page(BSA, {chapterId: 'JHN.4'});
  assert.equal(j.last, 4);
  assert.equal(j.next.label, 'Ин 5');
  assert.equal(j.stageDone.id, 'passover-1');
  const at = ref => j.nodes.find(x => x.refs.some(r => r.ref.startsWith(ref)));
  assert.equal(j.token.place, 'place:cana');
  assert.equal(at('MAT.3.13').state, 'skipped');
  assert.equal(at('LUK.4.16').state, 'ahead-other');
  assert.equal(at('LUK.4.16').label, 'Лк 4:16');
  assert.equal(at('LUK.4.16').placeName, 'Назарет');
  const well = at('JHN.4.5');
  assert.equal(well.facts.length, 3);
  assert.equal(well.label, 'Ин 4');
  assert.ok(well.facts.every(f => !f.open && f.question));
  const temple = j.nodes.find(x => x.id === 'event:jhn-2-temple');
  assert.equal(j.nodes.find(x => x.id === temple.dispute.pair).dispute.pair, temple.id);
  assert.equal(j.stub, false);
  assert.ok(j.segments.some(s => s.role === 'past' && s.chapter === 4));
  assert.ok(j.segments.some(s => s.role === 'pastOld'));

  BSA.progress.markRead('JHN.10');
  j = page(BSA);
  assert.equal(j.last, 10);
  assert.equal(j.next.label, 'Ин 11');
  assert.deepEqual(json(j.gaps.map(g => [g.label, g.events > 0])), [['Ин 5–9', true]]);
  assert.equal(j.nodes.find(x => x.id === 'event:jhn-5-bethesda').state, 'gap');
  assert.equal(j.nodes.find(x => x.refs.some(r => r.ref.startsWith('LUK.4.16'))).state, 'skipped');
  assert.equal(j.stage, 'dedication');
  assert.equal(j.stageDone, null);
  assert.ok(j.segments.every(s => s.role !== 'past' || s.chapter === 10));
});

check('финал: всё прочитано', () => {
  const BSA = boot();
  BSA.demo.readAll();
  const j = page(BSA);
  assert.equal(j.finished, true);
  assert.equal(j.next, null);
  assert.ok(j.stages.every(s => s.done));
  assert.ok(j.nodes.filter(x => x.kind === 'john').every(x => x.state === 'read'));
});

check('map.journey: только JSON, держатель — Карта', () => {
  const BSA = boot();
  BSA.progress.markRead('JHN.1');
  const impl = BSA.zone('pages', {page: 'journey'}).find(p => p.id === 'journey');
  assert.ok(impl);
  // Карта пока не объявила точку — объявляем её тестовым держателем.
  BSA.register({id: 'test.holder', name: 'Держатель', version: '1.0.0', kind: 'tool', levels: [1], requires: [],
    optionalDependencies: [], activation: [], permissions: [], contributes: {}, extensionPoints: ['map.journey'],
    contentKinds: ['reference']}, {});
  BSA.setInstalled('test.holder', true); BSA.setEnabled('test.holder', true);
  const row = BSA.extensions('map.journey', {chapterId: 'JHN.1'}).find(r => r.id === 'journey');
  assert.ok(row, 'нет вклада map.journey');
  assert.ok(row.segments.length && row.nodes.length && row.token);
  assert.ok(row.nodes.every(x => x.title && (x.label || x.kind === 'other')));
  assert.equal(JSON.stringify(json(row)), JSON.stringify(row));
});

check('Исследование выключено — пути нет', () => {
  const BSA = boot();
  BSA.setEnabled('bsa.research', false);
  assert.equal(BSA.zone('pages', {page: 'journey'}).find(p => p.id === 'journey'), undefined);
});
console.log(n + '/' + n);
