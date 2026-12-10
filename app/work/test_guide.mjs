// Тест формата «Путеводитель» (bsa.research) на настоящих данных прототипа: node work/test_guide.mjs
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const source = path => readFileSync(new URL(path, root), 'utf8');
const scripts = ['data/john-v1.js', 'data/entities-v3.js', 'core/sdk.js', ...readdirSync(new URL('formats/', root), {withFileTypes: true})
  .filter(e => e.isDirectory()).map(e => 'formats/' + e.name + '/index.js').sort()];
const R = 'bsa.research', key = 'bsa.proto.v1';
const json = x => JSON.parse(JSON.stringify(x));
function memory() { const m = new Map(); return {getItem: k => m.get(k) || null, setItem: (k, v) => m.set(k, v), m}; }
function boot(storage = memory()) {
  const window = {localStorage: storage, console: {warn(msg, err) { throw err || Error(msg); }}};
  const ctx = vm.createContext({window, Date});
  for (const f of scripts) vm.runInContext(source(f), ctx, {filename: f});
  return {b: window.BSA, w: window, storage};
}
const z = (b, name, ctx) => json(b.zone(name, ctx)).filter(r => r.formatId === R);
const page = (b, ctx) => z(b, 'pages', ctx)[0];
const cmd = (b, name, p) => b.command(R, name, p);
let n = 0;
const check = (t, fn) => { fn(); n++; console.log('✓ ' + t); };

check('Независим от Карты и Досье, вход и первый шаг', () => {
  const {b} = boot();
  b.setEnabled('bsa.map', false); b.setEnabled('bsa.dossier', false);
  assert.equal(b.status(R).enabled, true);
  assert.equal(z(b, 'home.banners')[0].params.scene, 'onboard');
  const on = page(b, {page: 'scene', scene: 'onboard'});
  assert.equal(on.questions.length, 1);
  assert.ok(cmd(b, 'onboard', {answers: {read: 'never', like: 'who', time: '5'}}));
  const p = page(b);
  assert.equal(p.kind, 'guidePlan');
  assert.equal(p.title, 'План · Знакомство с Евангелием');
  assert.equal(p.next.stepId, 'step:1a');
  assert.equal(p.next.cta, 'Начать');
  assert.deepEqual(p.next.params, {verseId: 'JHN.1.1', stepId: 'step:1a'});
  assert.equal(p.areas.length, 6);
  assert.equal(p.areas[0].state, 'current');
  assert.ok(p.truths.items.every(t => t.line === null));
  const inl = z(b, 'reader.inline', {chapterId: 'JHN.1', mode: 'step', stepId: 'step:1a'});
  assert.equal(inl[0].before, 'JHN.1.1');
  assert.equal(inl[0].block.hook.theme.id, 'who');
  assert.equal(inl[0].block.hint, null, 'без Карты и Досье подсказки нет');
  assert.equal(inl[1].after, 'JHN.1.18');
  assert.equal(inl[1].block.next.stepId, 'step:1b');
  const foot = z(b, 'chapter.footer', {chapterId: 'JHN.1'})[0].block;
  assert.equal(foot.type, 'guidePath');
  assert.equal(foot.label, 'К плану');
  assert.equal(foot.events.length, 3);
  assert.ok(foot.events[0].people.includes('person:jesus-christ'));
});

check('Значки: в простом чтении «?» + «i», в шаге «?» + «i», не больше 2 на стих', () => {
  const {b} = boot();
  const read = z(b, 'reader.gutter', {chapterId: 'JHN.4'});
  assert.deepEqual(read.filter(r => r.mark.kind === 'question').map(r => r.verseId), ['JHN.4.9', 'JHN.4.29', 'JHN.4.50'], '«?» видны и в простом чтении (аудит пастора)');
  const step = z(b, 'reader.gutter', {chapterId: 'JHN.4', mode: 'step', stepId: 'step:4a'});
  assert.deepEqual(step.filter(r => r.mark.kind === 'question').map(r => r.verseId), ['JHN.4.9']);
  assert.deepEqual(step.filter(r => r.mark.kind === 'fact').map(r => r.verseId), ['JHN.4.6', 'JHN.4.9', 'JHN.4.20', 'JHN.4.27', 'JHN.4.46'], 'факты видны по всей главе');
  const q = step.find(r => r.mark.kind === 'question').mark;
  assert.equal(q.options.length, 2);
  assert.equal(q.own, true);
  assert.deepEqual(q.truth, {n: 1, line: null}, 'название будущей истины скрыто');
  const f = step.find(r => r.mark.kind === 'fact').mark;
  assert.ok(!('total' in f.event) && !('hidden' in f));
  for (let c = 1; c <= 21; c++) for (const mode of ['read', 'step']) {
    const per = {};
    z(b, 'reader.gutter', {chapterId: 'JHN.' + c, mode}).forEach(r => { per[r.verseId] = (per[r.verseId] || 0) + 1; });
    assert.ok(Object.values(per).every(x => x <= 2), 'глава ' + c);
  }
  b.settings.set(R, 'mascot', 'quiet');
  assert.ok(z(b, 'reader.gutter', {chapterId: 'JHN.4', mode: 'step'}).every(r => r.mark.kind === 'fact'));
  assert.equal(z(b, 'reader.inline', {chapterId: 'JHN.4', mode: 'step'}).length, 0);
});

check('Тема, ответ «Свои мысли», скрытие и удаление ответов', () => {
  const {b} = boot();
  cmd(b, 'onboard', {answers: {like: 'life'}});
  const qOf = () => z(b, 'reader.gutter', {chapterId: 'JHN.4', mode: 'step', stepId: 'step:4a'}).find(r => r.mark.kind === 'question').mark;
  assert.equal(qOf().theme.id, 'life');
  assert.ok(cmd(b, 'setTheme', {like: 'story'}));
  assert.equal(qOf().theme.id, 'story');
  assert.ok(cmd(b, 'answer', {questionId: 'q:4-9', option: 'own', text: 'Свой ответ'}));
  assert.equal(qOf().answered.text, 'Свой ответ');
  assert.equal(cmd(b, 'answer', {questionId: 'q:4-9', option: 'c'}), false);
  ['step:1a', 'step:1b', 'step:2', 'step:3', 'step:4a'].forEach(s => cmd(b, 'stepDone', {stepId: s}));
  const ch = page(b, {page: 'chronicle'});
  assert.equal(ch.answersHidden, true);
  const well = ch.chapters[0].events.find(e => e.id === 'ev:4-well');
  assert.equal(well.answer.text, 'Свой ответ');
  assert.ok(cmd(b, 'clearAnswers'));
  assert.equal(page(b, {page: 'chronicle'}).chapters[0].events.find(e => e.id === 'ev:4-well').answer, null);
});

check('Шаги → главы, истина 1, итог шага, факты только открытые', () => {
  const {b} = boot();
  cmd(b, 'onboard', {});
  cmd(b, 'stepDone', {stepId: 'step:1a'});
  assert.equal(b.state.readChapters.length, 0, 'глава не засчитана, пока не пройдены все её шаги');
  cmd(b, 'stepDone', {stepId: 'step:1b'});
  assert.deepEqual(json(b.state.readChapters), ['JHN.1']);
  cmd(b, 'stepDone', {stepId: 'step:2'});
  assert.equal(b.discoveries.list(R, 'truth').length, 0);
  cmd(b, 'stepDone', {stepId: 'step:3'});
  assert.deepEqual(json(b.discoveries.list(R, 'truth').map(d => d.id)), ['truth:love']);
  assert.deepEqual(json(b.discoveries.list(R, 'form').map(d => d.id)), ['heart']);
  const sum = z(b, 'reader.inline', {chapterId: 'JHN.3', mode: 'step', stepId: 'step:3'})[1].block;
  assert.equal(sum.truth.title, 'Бог любит людей');
  assert.ok(sum.truth.verse.text.startsWith('Ибо так возлюбил'));
  assert.deepEqual(sum.opened, []);
  assert.ok(cmd(b, 'openFact', {factId: 'bronze-serpent'}));
  assert.equal(cmd(b, 'openFact', {factId: 'bronze-serpent'}), false);
  assert.deepEqual(z(b, 'reader.inline', {chapterId: 'JHN.3', mode: 'step', stepId: 'step:3'})[1].block.opened.map(f => f.factId), ['bronze-serpent']);
  const p = page(b);
  assert.equal(p.truths.items[0].line, 'Бог любит людей');
  assert.equal(p.pendingTruths[0].id, 'truth:love');
  cmd(b, 'seen', {kind: 'scene', id: 'truth:love'});
  assert.equal(page(b).pendingTruths.length, 0);
  const q = z(b, 'reader.gutter', {chapterId: 'JHN.4', mode: 'step', stepId: 'step:4a'}).find(r => r.mark.kind === 'question').mark;
  assert.equal(q.truth.line, 'Бог любит людей');
  const night = page(b, {page: 'chronicle'}).chapters.find(c => c.chapter === 3).events.find(e => e.id === 'ev:3-night');
  assert.deepEqual(night.facts.map(f => f.factId), ['bronze-serpent']);
  assert.ok(!JSON.stringify(page(b, {page: 'chronicle'})).includes('hidden'));
});

check('Глава вне очереди, данные дальних глав, возврат после паузы', () => {
  const {b, storage} = boot();
  cmd(b, 'onboard', {});
  cmd(b, 'stepDone', {stepId: 'step:1a'});
  b.progress.markRead('JHN.7');
  assert.equal(page(b).next.stepId, 'step:1b', 'план не сдвигается');
  assert.ok(page(b).offPlan.some(o => o.chapterId === 'JHN.7'));
  const off = z(b, 'reader.inline', {chapterId: 'JHN.7'});
  assert.equal(off[0].block.offPlan.planAt.label, 'Ин 1:19–51');
  const f9 = z(b, 'chapter.footer', {chapterId: 'JHN.9'})[0].block;
  assert.notEqual(f9.empty, true, 'данные есть по всем главам 1–21');
  assert.ok(f9.events.length > 0);
  const st = JSON.parse(storage.getItem(key));
  st.storage[R].profile.lastRead = new Date(Date.now() - 13 * 3600 * 1000).toISOString();
  storage.setItem(key, JSON.stringify(st));
  const {b: b2} = boot(storage);
  const chip = z(b2, 'reader.inline', {chapterId: 'JHN.1', mode: 'step', stepId: 'step:1b'})[0].block;
  assert.equal(chip.hook, null);
  assert.equal(chip.welcome.last.title, 'Служители и Никодим', 'последнее событие прочитанной вне очереди Ин 7');
  assert.ok(cmd(b2, 'seen', {kind: 'welcome'}));
  assert.equal(z(b2, 'reader.inline', {chapterId: 'JHN.1', mode: 'step', stepId: 'step:1b'})[0].block.welcome, null);
});

check('Подсказка формата: один раз, только для включённых', () => {
  const {b} = boot();
  const hint = () => z(b, 'reader.inline', {chapterId: 'JHN.1', mode: 'step', stepId: 'step:1b'})[0].block.hint;
  const h = hint();
  assert.equal(h.formatId, 'bsa.map');
  assert.ok(h.text.length <= 60, h.text);
  cmd(b, 'seen', {kind: 'hint', id: 'bsa.map'});
  assert.equal(hint().formatId, 'bsa.dossier');
  b.setEnabled('bsa.dossier', false);
  assert.equal(hint(), null);
});

check('Досье v2: категории фактов с «N из M»', () => {
  const {b} = boot();
  const peter = z(b, 'entity.facts', {entityId: 'person:peter'})[0].block;
  const legacy = peter.categories.find(c => c.id === 'legacy');
  assert.deepEqual([legacy.open, legacy.total], [0, 5]);
  assert.equal(z(b, 'entity.facts', {entityId: 'person:samaritan-woman'}).length, 0);
  const sam = z(b, 'entity.facts', {entityId: 'place:samaria'})[0].block;
  assert.ok(sam.counter.total >= 3 && sam.counter.open === sam.counter.total, 'факты места всегда открыты');
  assert.deepEqual(sam.categories.map(c => c.id), ['power', 'faith', 'life', 'nature']);
  assert.ok(sam.categories.flatMap(c => c.items).every(i => i.src === 'scripture' ? i.ref : i.source), 'у факта места есть ссылка или источник');
  assert.ok(['jacobs-well', 'samaritan-water', 'mount-gerizim'].every(id => sam.categories.flatMap(c => c.items).some(i => i.factId === id)));
  const placeIds = Object.keys(b.entities.data().entities).filter(k => k.startsWith('place:'));
  assert.ok(placeIds.every(pid => z(b, 'entity.facts', {entityId: pid}).length), 'факты есть у всех мест');
  for (const p of ['jesus-christ', 'john-baptist', 'andrew', 'peter', 'philip-apostle', 'nathanael', 'nicodemus', 'mary-mother-jesus']) {
    const cats = z(b, 'entity.facts', {entityId: 'person:' + p})[0].block.categories;
    assert.ok(cats.every(c => c.total >= 1), p + ': все 4 категории');
  }
  // Факты Досье не выходят на поля и открываются чтением шага с их стихом.
  const gutterIds = [1, 2, 3, 4].flatMap(c => z(b, 'reader.gutter', {chapterId: 'JHN.' + c, mode: 'step'}).map(r => r.mark.id));
  assert.ok(!gutterIds.includes('andrew-bethsaida'));
  cmd(b, 'stepDone', {stepId: 'step:1b'});
  const andrew = z(b, 'entity.facts', {entityId: 'person:andrew'})[0].block;
  assert.ok(andrew.counter.open > 0);
  assert.ok(z(b, "entity.facts", {entityId: "person:nicodemus"})[0].block.counter.open === 0, "Ин 3 ещё не прочитана");
  assert.ok(andrew.categories.find(c => c.id === 'life').items.some(i => i.factId === 'andrew-bethsaida'));
  assert.equal(page(b, {page: 'chronicle'}).chapters[0].events.flatMap(e => e.facts).some(f => f.factId === 'andrew-bethsaida'), false, 'в Хронике только факты Путеводителя');
});

check('Данные: цитаты точны, пределы длины, якоря внутри событий', () => {
  const {w} = boot();
  const text = ref => { const [, c, v] = ref.split('.'); return w.BSA_TEXT.chapters[c - 1].verses[v - 1].t; };
  const src = source('formats/research/index.js');
  const grab = name => vm.runInNewContext('(' + src.split('const ' + name + ' = ')[1].split(/;\n/)[0] + ')');
  const EVENTS = grab('EVENTS'), QUESTIONS = grab('QUESTIONS'), STEPS = grab('STEPS'), facts = grab('facts');
  const inRef = (v, ref) => { const [, c, r] = ref.split('.'), [a, z2] = r.split('-').map(Number), [, vc, vv] = v.split('.'); return vc === c && +vv >= a && +vv <= z2; };
  for (const e of EVENTS) {
    assert.ok(e.key.text.length <= 60, e.id);
    assert.ok(text(e.key.ref).includes(e.key.text), 'ключевой стих ' + e.id);
    assert.ok(inRef(e.key.ref, e.ref), 'ключевой стих внутри события ' + e.id);
    assert.ok(e.thought.text.length <= 320, 'мысль ' + e.id);
    if (e.question) assert.ok(inRef(QUESTIONS[e.question].verseId, e.ref), 'вопрос внутри события ' + e.id);
  }
  for (const [qid, q] of Object.entries(QUESTIONS)) {
    assert.ok(text(q.verseId).includes(q.lines), 'маркер вопроса ' + qid);
    assert.equal(q.options.length, 2, qid);
    Object.values(q.themes || {}).forEach(t => assert.equal(t.options.length, 2, qid));
  }
  for (const s of STEPS) Object.values(s.hook).forEach(h => assert.ok(h.text.length <= 120 && h.text.includes('?'), s.id));
  for (const f of facts) {
    assert.ok(text(f.verseId).includes(f.phrase), 'фраза факта ' + f.factId);
    assert.ok(inRef(f.verseId, EVENTS.find(e => e.id === f.event).ref), 'факт внутри события ' + f.factId);
  }
  const perEvent = {};
  facts.forEach(f => { perEvent[f.event] = (perEvent[f.event] || 0) + 1; });
  assert.ok(Object.values(perEvent).every(x => x >= 1 && x <= 3));
});

check('Финал, после выбора, церкви-заглушка', () => {
  const {b} = boot();
  const fin = page(b, {page: 'scene', scene: 'finale'});
  assert.ok(fin.verse.text.includes('дабы вы уверовали'));
  assert.equal(fin.options.length, 3);
  assert.ok(cmd(b, 'choose', {choice: 'trust'}));
  assert.ok(page(b, {page: 'scene', scene: 'after'}).content.prayer);
  const c = page(b, {page: 'churches', query: 'алматы'});
  assert.equal(c.results.length, 1);
  assert.equal(c.stub, true);
  assert.ok(page(b, {page: 'churches', query: 'Тромсё'}).empty);
});

console.log('Пройдено проверок: ' + n);
