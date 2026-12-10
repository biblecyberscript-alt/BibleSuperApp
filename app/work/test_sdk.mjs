import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const source = path => readFileSync(new URL(path, root), 'utf8');
const scripts = ['core/sdk.js', ...readdirSync(new URL('formats/', root), {withFileTypes: true})
  .filter(entry => entry.isDirectory()).map(entry => 'formats/' + entry.name + '/index.js').sort()];
const key = 'bsa.proto.v1', map = 'bsa.map', dossier = 'bsa.dossier', research = 'bsa.research';
const game = 'bsa.game', illustrations = 'bsa.illustrations';
const json = x => JSON.parse(JSON.stringify(x));
function memory() {
  const values = new Map();
  return {getItem: k => values.get(k) || null, setItem: (k, v) => values.set(k, v)};
}
const place = 'place:sychar', peter = 'person:peter', route = 'route:test@JHN.4.3';
const fixture = {
  entities: {
    [place]: {type: 'place', name: 'Сихарь', short: 'Город Самарии'},
    'place:samaria': {type: 'place', name: 'Самария'},
    [peter]: {type: 'person', name: 'Пётр'},
    'group:disciples': {type: 'group', name: 'Ученики'}
  },
  mentions: [{v: 'JHN.4.9', e: place}, {v: 'JHN.4.9', e: place}, {v: 'JHN.4.20', e: place},
    {v: 'JHN.4.9', e: peter}, {v: 'JHN.14.1', e: peter}],
  routes: [{id: route, v: 'JHN.4.3', from: 'place:samaria', to: place, title: 'Путь к Сихарю'}],
  events: [{id: 'event:well', place, ref: 'JHN.4.1-42', title: 'Событие у колодца', participants: [peter, 'group:disciples']}],
  sections: []
};
function boot(storage = memory(), data = fixture, DateClass = Date, replacements = {}) {
  const window = {localStorage: storage, BSA_ENTITIES: data, console: {warn(message, err) { throw err || Error(message); }}};
  const sandbox = vm.createContext({window, Date: DateClass});
  for (const file of scripts) vm.runInContext(replacements[file] || source(file), sandbox, {filename: file});
  return window.BSA;
}
let count = 0;
function check(title, test) {
  test();
  count++;
  console.log('✓ ' + title);
}
const zone = (b, name, ctx) => json(b.zone(name, ctx));
const page = (b, id, ctx) => zone(b, 'pages', ctx).find(p => p.id === id);
const chapterId = 'JHN.4', verseId = 'JHN.4.9';
function extra(b, id, contributes, impl, fields = {}) {
  b.register(Object.assign({id, name: id, kind: 'extension', version: '1.0.0', levels: [1],
    requires: [], optionalDependencies: [], activation: [], permissions: [], contributes, extensionPoints: [],
    contentKinds: ['reference'], ageRating: '0+', size: 'Лёгкий', author: 'Тест', trust: 'Прототип'}, fields), impl);
}

check('Зависимости, приостановка и возобновление', () => {
  const b = boot(), updates = [];
  assert.equal(b.manifests().length, 6);
  // Путеводитель (bsa.research) независим, поэтому обязательные зависимости проверяем на тестовом пакете.
  const needs = 'test.needs';
  extra(b, needs, {pages: {}}, {pages: () => ({id: 'needs', title: 'Тест', kind: 'stub', sections: []})},
    {requires: [map, dossier]});
  assert.equal(b.status(needs).enabled, true);
  const stop = b.on('format:changed', ({id}) => updates.push(id));
  b.setEnabled(map, false);
  b.setEnabled(dossier, false);
  assert.deepEqual(json(b.setEnabled(needs, true).blockedBy.map(x => x.id)), [map, dossier]);
  assert.ok(b.status(needs).blockedBy.every(x => x.label && x.type === 'format'));
  assert.equal(page(b, 'needs'), undefined);
  assert.ok(updates.includes(needs));
  assert.equal(b.status(research).enabled, true);
  stop();
  b.setEnabled(map, true);
  assert.equal(b.status(needs).enabled, false);
  b.setEnabled(dossier, true);
  assert.equal(b.status(needs).enabled, true);
  b.setEnabled(needs, false);
  b.setInstalled(map, false);
  b.setInstalled(map, true);
  b.setEnabled(map, true);
  assert.equal(b.status(needs).enabled, false);
});

check('21 отдельная глава, баннер с замком и путь по книге', () => {
  const b = boot(), read = [];
  b.on('chapter:read', row => read.push(row.chapterId));
  assert.equal(b.progress.markRead('JHN.22'), false);
  for (let i = 1; i < 21; i++) assert.equal(b.progress.markRead('JHN.' + i), true);
  assert.equal(b.progress.markRead('JHN.20'), false);
  assert.equal(read.length, 20);
  assert.equal(b.status(game).blockedBy[0].type, 'progress');
  assert.deepEqual(zone(b, 'home.banners')[0].locked.progress, {read: 20, total: 21});
  assert.equal(page(b, 'game'), undefined);
  b.demo.enableAll();
  assert.equal(b.status(game).enabled, false);
  let s = b.progress.summary('JHN', 'JHN.20');
  assert.equal(s.journey[19].state, 'current');
  assert.equal(s.journey[20].state, 'open');
  b.progress.markRead('JHN.21');
  assert.equal(read.length, 21);
  assert.equal(b.status(game).enabled, true);
  assert.equal(zone(b, 'home.banners')[0].open, 'page:game');
  b.setEnabled(map, false);
  assert.equal(b.status(game).enabled, true);
  b.setEnabled(dossier, false);
  assert.equal(b.status(game).enabled, false);
});

check('Лимиты зон, сортировка и доступ к скрытым вкладам', () => {
  const b = boot();
  let tabs = b.zone('chapter.header', {chapterId});
  assert.deepEqual(json(tabs.map(r => r.tab.label)), ['Иллюстрация', 'Места']);
  assert.equal(tabs.overflow[0].tab.label, 'Персонажи');
  assert.deepEqual(json(tabs[1].block.items), [{entityId: place, verses: [verseId, 'JHN.4.20']}]);
  const places = [verseId, verseId, verseId, 'JHN.4.6', 'JHN.4.6'];
  extra(b, 'test.zones', {'reader.gutter': {}, 'verse.actions': {}, 'chapter.footer': {}, 'chapter.cover': {}, 'home.tiles': {}}, {
    'reader.gutter': () => places.map((v, i) => ({verseId: v, order: i})),
    'verse.actions': () => [1, 2, 3, 4].map(order => ({order})),
    'chapter.footer': () => [{}, {}, {}], 'chapter.cover': () => [{}, {}], 'home.tiles': () => [{}, {}]
  });
  const marks = b.zone('reader.gutter', {chapterId});
  assert.equal(marks.filter(m => m.verseId === verseId).length, 2);
  assert.equal(marks.overflow.filter(m => m.verseId === verseId).length, 3); // +«?» Путеводителя: вопросы видны в любой главе
  assert.ok(b.zone('reader.gutter', {verseId}).every(m => m.verseId === verseId));
  assert.equal(b.zone('verse.actions', {verseId}).length, 3);
  assert.equal(b.zone('chapter.footer').length, 2);
  assert.equal(b.zone('chapter.cover').length, 1);
  assert.equal(b.zone('home.tiles').filter(r => r.formatId === 'test.zones').length, 1);
  assert.deepEqual(zone(b, 'unknown'), []);
});

check('Подсветка, маршрут и дополнение Досье к карте', () => {
  const b = boot();
  assert.deepEqual(json(b.highlightTypes()), ['person', 'place', 'route']);
  assert.deepEqual(json(b.highlightTypes({entityId: 'place:unknown'})), []);
  assert.deepEqual(json(b.highlightTypes({entityId: 'group:disciples'})), []);
  assert.deepEqual(json(b.highlightTypes({routeId: route})), ['route']);
  assert.deepEqual(json(b.highlightTypes({verseId: 'JHN.4.3'})), ['route']);
  assert.deepEqual(json(b.highlightTypes({chapterId: 'JHN.14'})), ['person']);
  const r = zone(b, 'reader.entity', {routeId: route})[0];
  assert.equal(r.block.contentKind, 'reference');
  assert.deepEqual(r.block.path, ['place:samaria', place]);
  const layers = page(b, 'map', {eventId: 'event:well', avatarLimit: 1}).sections;
  const point = layers.find(s => s.id === 'events').items[0];
  assert.equal(point.avatars[0].entityId, peter);
  assert.equal(point.avatars[0].shape, 'circle');
  assert.equal(point.selected, true);
  assert.equal(point.overflow, 1);
  b.setEnabled(dossier, false);
  assert.deepEqual(json(b.highlightTypes()), ['place', 'route']);
  assert.ok(!page(b, 'map').sections.some(s => s.id === 'events'));
  assert.equal(zone(b, 'reader.entity', {entityId: peter}).length, 0);
  b.setEnabled(map, false);
  assert.deepEqual(json(b.highlightTypes()), []);
});

check('Вопрос → открытие → ачивка, карусель и дашборд', () => {
  const b = boot(), events = [];
  const listen = d => events.push(d.id);
  b.on('discovery', listen);
  const marks = zone(b, 'reader.gutter', {chapterId}).filter(m => m.mark.kind !== 'question'); // «?» Путеводителя видны в любой главе — здесь проверяем факты
  // Список фактов принадлежит формату; ядру важны порядок по стихам и вопрос у JHN.4.9.
  assert.deepEqual(marks.slice(0, 3).map(m => m.verseId), ['JHN.4.6', verseId, 'JHN.4.20']);
  const mark = marks[1].mark;
  assert.equal(mark.answer.contentKind, 'reference');
  assert.ok(mark.answer.sources.length && mark.answer.body.length && mark.phrase);
  const factId = mark.id;
  assert.equal(zone(b, 'reader.toast', {verseId, factId}).length, 0);
  const discovery = {formatId: research, kind: 'fact', id: factId};
  assert.ok(b.discoveries.report(discovery));
  assert.equal(b.discoveries.report(discovery), false);
  assert.equal(zone(b, 'reader.toast', {verseId, factId})[0].title, 'Факт открыт');
  const carousel = zone(b, 'entity.facts', {entityId: 'place:samaria', newFactId: factId})[0].block;
  assert.deepEqual(carousel.counter, {open: 9, total: 9});
  assert.equal(carousel.items[0].isNew, true);
  // Страницу и итог главы Путеводителя проверяет его тест work/test_guide.mjs.
  assert.ok(zone(b, 'chapter.footer', {chapterId}).length);
  b.off('discovery', listen);
  b.setEnabled(map, false);
  assert.ok(b.discoveries.report({formatId: dossier, kind: 'person', id: peter}));
  assert.deepEqual(events, [factId]);
  assert.equal(b.progress.summary('JHN').facts.open, 1);
  b.setEnabled(map, true);
  assert.equal(zone(b, 'entity.facts', {entityId: 'place:samaria'})[0].block.counter.open, 9);
});

check('Журнал Искр, дневной лимит по формату и смена суток UTC', () => {
  let today = '2026-11-20';
  class Day extends Date { constructor() { super(today + 'T12:00:00Z'); } }
  const store = memory(), b = boot(store, fixture, Day), awards = [];
  b.on('sparks', row => awards.push(row.n));
  assert.equal(b.sparks.award(map, -1, 'Пример'), 0);
  const limit = b.sparks.dailyLimit;
  assert.equal(b.sparks.award(map, limit - 1, 'Пример'), limit - 1);
  assert.equal(b.sparks.award(map, 4, 'Пример'), 1);
  assert.equal(b.discoveries.report({formatId: map, kind: 'place', id: place}), true);
  assert.equal(b.sparks.award(map, 1, 'Пример'), 0);
  assert.equal(b.sparks.award(dossier, 1, 'Пример'), 1);
  assert.deepEqual(awards, [limit - 1, 1, 1]);
  today = '2026-11-21';
  const restored = boot(store, fixture, Day);
  assert.equal(restored.discoveries.list(map, 'place').length, 1);
  assert.equal(restored.sparks.award(map, 2, 'Пример'), 2);
  assert.equal(restored.state.sparks.length, 4);
});

check('Стили, обложка и библиотека иллюстраций', () => {
  const store = memory(), b = boot(store);
  assert.equal(zone(b, 'chapter.cover', {chapterId}).length, 0);
  extra(b, 'test.style', {'illustrations.styles': {}}, {
    'illustrations.styles': () => ({id: 'ink', name: 'Тушь', images: {[chapterId]: 'media/ink.jpg'}})
  });
  b.settings.set(illustrations, 'styleId', 'ink');
  b.settings.set(illustrations, 'cover', true);
  const cover = zone(b, 'chapter.cover', {chapterId})[0].block;
  assert.equal(cover.styleId, 'ink');
  assert.equal(cover.contentKind, 'interpretation');
  assert.equal(cover.image, 'media/ink.jpg');
  b.progress.markRead(chapterId);
  assert.equal(page(b, 'illustrations').sections[0].items[0].fragments.open, 1);
  b.setEnabled('test.style', false);
  assert.equal(zone(b, 'chapter.cover', {chapterId})[0].block.styleId, 'cyber');
  assert.equal(boot(store).settings.get(illustrations, 'styleId'), 'ink');
});

check('Заместитель Пилата: экран, действия и сохранение по главам', () => {
  const store = memory(), b = boot(store);
  assert.equal(b.command(game, 'act', {chapterId, action: {t: 'tap'}}), false);
  b.demo.readAll();
  let section = page(b, 'game', {chapterId}).sections[0];
  assert.deepEqual(section.scales.map(m => m.label), ['Начальство', 'Казна', 'Порядок', 'Общины']);
  assert.equal(section.screen.kind, 'doc');
  assert.equal(b.command(game, 'act', {chapterId, action: {t: 'ledger', checked: []}}), false);
  assert.equal(b.command(game, 'act', {chapterId, action: {t: 'tap'}}), true);
  section = page(b, 'game', {chapterId}).sections[0];
  assert.equal(section.screen.kind, 'card');
  assert.ok(section.screen.who.portrait);
  const restored = boot(store);
  assert.equal(page(restored, 'game', {chapterId: 'JHN.5'}).sections[0].screen.kind, 'doc');
  restored.setEnabled(dossier, false);
  assert.equal(page(restored, 'game', {chapterId}), undefined);
  restored.setEnabled(dossier, true);
  assert.equal(page(restored, 'game', {chapterId}).sections[0].screen.kind, 'card');
  for (let n = 0; !page(restored, 'game', {chapterId}).sections[0].finished; n++) {
    assert.ok(n < 400);
    assert.ok(restored.command(game, 'choose', {chapterId, choice: 'no'}));
  }
  assert.equal(page(restored, 'game', {chapterId}).sections[0].screen.kind, 'finale');
});

check('Пустой справочник, недоступное хранилище, пресеты и сброс', () => {
  const broken = {getItem() { throw Error('Нет доступа'); }, setItem() { throw Error('Нет доступа'); }};
  const b = boot(broken, null);
  for (const name of ['reader.entity', 'search', 'entity.facts']) assert.deepEqual(zone(b, name, {entityId: peter, query: 'Пётр'}), []);
  assert.deepEqual(zone(b, 'chapter.header', {chapterId})[1].block.items, []);
  assert.equal(page(b, 'map').sections[0].items.length, 0);
  b.demo.preset('reader');
  assert.equal(b.zone('home.banners').length, 0);
  assert.equal(b.zone('chapter.header', {chapterId}).length, 0);
  b.demo.preset('full');
  assert.equal(b.status(research).enabled, true);
  assert.equal(b.status(game).enabled, false);
  const store = memory();
  store.setItem(key, '{');
  const persisted = boot(store);
  const start = json(persisted.state);
  persisted.demo.readAll();
  persisted.command(game, 'choose', {chapterId, cardId: 'gate', choice: 'no'});
  persisted.settings.set(illustrations, 'styleId', 'low-poly');
  persisted.setPreference('theme', 'dark');
  persisted.setPreference('onboarding', true);
  persisted.discoveries.report({formatId: map, kind: 'place', id: place});
  persisted.demo.disableAll();
  persisted.setInstalled(map, false);
  persisted.demo.reset();
  assert.deepEqual(json(persisted.state), start);
  assert.deepEqual(json(boot(store).state), start);
});
check('Замена пакета при прежнем вызове UI и сохранённых открытиях', () => {
  const store = memory(), old = boot(store);
  const showPlace = b => zone(b, 'reader.entity', {entityId: place})[0];
  const original = showPlace(old);
  old.discoveries.report({formatId: map, kind: 'place', id: place});
  const manifest = old.manifests().find(m => m.id === map);
  Object.assign(manifest, {version: '1.1.0', stub: false, contributes: {'reader.entity': {types: ['place']}, pages: {}}});
  function replacement(bsa, manifest) {
    bsa.register(manifest, {
      'reader.entity'({entityId}) {
        const e = bsa.entities.data().entities[entityId];
        if (!e || e.type !== 'place') return;
        return {types: ['place'], block: {type: 'placePreview', entityId, image: null,
          placeholder: {hue: 120}, title: e.name, subtitle: e.short, era: 'I век', tags: [],
          desc: 'Сихарь упомянут в рассказе о беседе у колодца.', sourceNote: 'Ин 4:5–6'},
          action: {label: 'Открыть на карте', open: 'page:map', params: {entityId}}};
      },
      pages() {
        return {id: 'map', title: 'Атлас Иоанна', kind: 'stub', icon: 'map', sections: []};
      }
    });
  }
  const newPackage = '(' + replacement.toString() + ')(window.BSA,' + JSON.stringify(manifest) + ');';
  const next = boot(store, fixture, Date, {'formats/map/index.js': newPackage});
  const updated = showPlace(next);
  assert.equal(next.status(research).enabled, true);
  assert.equal(next.discoveries.list(map, 'place')[0].id, place);
  assert.equal(updated.block.type, original.block.type);
  assert.deepEqual(updated.action, original.action);
  assert.equal(page(next, 'map').title, 'Атлас Иоанна');
  assert.equal(updated.block.stub, false);
  assert.notEqual(updated.block.desc, original.block.desc);
});
check('reader.inline: якорь, глава, лимиты; открытия truth/form без Искр', () => {
  const b = boot();
  const rows = [
    {before: 'JHN.1.19', block: {type: 'step'}}, {before: 'JHN.1.19', block: {type: 'dup'}},
    {after: 'JHN.1.18', block: {type: 'end'}}, {after: 'JHN.1.19', block: {type: 'a19'}},
    {block: {type: 'noanchor'}}, {before: 'JHN.1.5', after: 'JHN.1.6', block: {}},
    {after: 'JHN.4.26', block: {type: 'other'}},
    ...[1, 2, 3, 4, 5].map(n => ({after: 'JHN.1.' + (30 + n), block: {type: 'x' + n}}))];
  extra(b, 'test.inline', {'reader.inline': {}}, {'reader.inline': () => rows},
    {permissions: ['discoveries', 'sparks']});
  b.setEnabled(research, false); // свои блоки Путеводителя не смешиваем с тестовыми
  const raw = b.zone('reader.inline', {chapterId: 'JHN.1', mode: 'step'}), out = json(raw);
  out.overflow = json(raw.overflow);
  assert.equal(out.length, 6);
  assert.deepEqual(out.slice(0, 3).map(r => r.block.type), ['step', 'end', 'a19']);
  assert.deepEqual(out.overflow.map(r => r.block.type), ['dup', 'x4', 'x5']);
  assert.ok(out.every(r => r.formatId === 'test.inline'));
  assert.deepEqual(json(b.zone('reader.inline', {chapterId: 'JHN.4'})).map(r => r.block.type), ['other']);
  const before = b.progress.summary('JHN').sparks;
  assert.equal(b.discoveries.report({formatId: 'test.inline', kind: 'truth', id: 'truth:1'}), true);
  assert.equal(b.discoveries.report({formatId: 'test.inline', kind: 'form', id: 'form:1'}), true);
  assert.equal(b.discoveries.report({formatId: 'test.inline', kind: 'truth', id: 'truth:1'}), false);
  assert.equal(b.progress.summary('JHN').sparks, before);
  assert.equal(b.discoveries.list('test.inline', 'truth').length, 1);
});
console.log('Пройдено проверок: ' + count);
