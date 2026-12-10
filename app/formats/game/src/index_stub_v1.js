(function (BSA) {
  'use strict';
  const id = 'bsa.game', open = 'page:game';
  const scales = [{id: 'faith', label: 'Вера', icon: 'menorah'}, {id: 'people', label: 'Народ', icon: 'person'},
    {id: 'treasury', label: 'Казна', icon: 'bag'}, {id: 'rome', label: 'Рим', icon: 'sword'}];
  const cards = [
    {id: 'gate', title: 'У ворот', person: 'person:peter', ref: 'JHN.18.15-16',
      question: 'Пример. Оставить у ворот человека, чтобы встретить опоздавших?',
      yes: [1, 2, -1, -1], no: [0, -1, 1, 1]},
    {id: 'fire', title: 'Огонь во дворе', person: 'person:peter', ref: 'JHN.18.18',
      question: 'Пример. Выделить дрова тем, кто греется во дворе?',
      yes: [0, 2, -2, 0], no: [-1, -1, 1, 0]},
    {id: 'court', title: 'У претории', person: 'person:pontius-pilate', ref: 'JHN.18.28-29',
      question: 'Пример. Позвать глашатая к собравшимся снаружи?',
      yes: [1, 1, -1, 1], no: [0, -1, 1, -1]}
  ];
  const banner = {id: 'game', title: 'Заместитель Пилата', subtitle: 'Пример игры по мотивам Ин 18'};
  function game(chapterId) {
    const choices = BSA.storage.get(id, chapterId, []);
    const meters = scales.map((scale, i) => Object.assign({}, scale, {value: choices.reduce((value, choice, turn) =>
      value + cards[turn][choice][i], 50)}));
    const deck = cards.map(c => Object.assign({}, c, {sourceNote: 'Игровой сюжет по мотивам Ин 18', contentKind: 'game',
      stub: true, avatar: BSA.extensions('dossier.portraits', {entityId: c.person})[0] || null}));
    return {title: 'Пример партии', chapterId, scales: meters, items: deck, command: 'choose',
      choices, index: choices.length, finished: choices.length === cards.length};
  }
  BSA.register({
    id, name: 'Игровой режим', version: '1.0.0', kind: 'tool', levels: [3],
    requires: ['bsa.dossier'], requiresProgress: 'JHN', optionalDependencies: [],
    activation: ['onPage:game'], permissions: ['storage', 'progress'],
    contributes: {'home.banners': {lockedBanner: Object.assign({cta: 'Условия открытия', open: 'format:' + id}, banner)},
      'home.tiles': {}, pages: {}}, extensionPoints: [], contentKinds: ['game'],
    ageRating: '12+', size: 'Лёгкий', author: 'BSA', trust: 'Прототип', stub: true
  }, {
    'home.banners'() { return Object.assign({cta: 'Играть', open}, banner); },
    'home.tiles'() {
      const {read, total} = BSA.progress.summary('JHN').chapters;
      return {id: 'game', title: banner.title, subtitle: banner.subtitle, icon: 'cards',
        progress: {value: read / total, label: read + '/' + total}, open};
    },
    pages({chapterId = 'JHN.18'}) {
      if (!BSA.progress.summary('JHN').journey.some(step => step.chapterId === chapterId)) return;
      return {id: 'game', title: banner.title, icon: 'cards', kind: 'stub', sections: [game(chapterId)]};
    },
    commands: {
      choose({chapterId, cardId, choice}) {
        if (!BSA.progress.summary('JHN').journey.some(step => step.chapterId === chapterId) ||
            !['yes', 'no'].includes(choice)) return false;
        const choices = BSA.storage.get(id, chapterId, []);
        const next = cards[choices.length];
        if (!next || next.id !== cardId) return false;
        return BSA.storage.set(id, chapterId, choices.concat(choice));
      }
    }
  });
})(window.BSA);
