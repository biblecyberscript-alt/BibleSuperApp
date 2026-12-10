(function (BSA) {
  'use strict';
  const id = 'bsa.illustrations', open = 'page:illustrations';
  // Финальная серия: Аниме, Кубический мир (Minecraft), Лоу-поли и Кибердревность — все 21 глава; Динотопия — Ин 4.
  // Если у выбранного стиля нет картинки главы, берётся картинка другого стиля (обложка не пустеет).
  const ch = (style, skip) => { const m = {}; for (let n = 1; n <= 21; n++) if (!skip.includes(n)) m['JHN.' + n] = 'assets/ill/jhn' + n + '-' + style + '.webp'; return m; };
  // Безопасная зона каждой картинки по высоте [верх, низ] (доли 0–1): от макушек главных лиц до груди/рук.
  // Её UI не должен закрывать и не обрезать. focus = центр зоны. Одна раскадровка у Аниме, Кубического мира, Лоу-поли и Кибердревности.
  const SAFE = [[.29, .52], [.38, .58], [.30, .52], [.41, .58], [.28, .50], [.32, .62], [.30, .52], [.27, .55], [.36, .62], [.29, .52], [.30, .52],
    [.28, .56], [.28, .62], [.28, .55], [.30, .55], [.36, .56], [.27, .55], [.33, .58], [.20, .54], [.36, .60], [.28, .52]];
  const FOCUS = {}, SAFEZ = {};
  SAFE.forEach((z, i) => { SAFEZ['JHN.' + (i + 1)] = z; FOCUS['JHN.' + (i + 1)] = +((z[0] + z[1]) / 2).toFixed(3); });
  const builtIn = [{id: 'cyber', name: 'Кибердревность', hue: 76, focus: FOCUS, safe: SAFEZ, images: ch('cyber', [])},
    {id: 'anime', name: 'Аниме', hue: 205, focus: FOCUS, safe: SAFEZ, images: ch('anime', [])},
    {id: 'dino', name: 'Динотопия', hue: 30, focus: {'JHN.4': 0.40}, images: {'JHN.4': 'assets/ill/jhn4-dino.webp'}},
    {id: 'cube', name: 'Кубический мир', hue: 271, focus: FOCUS, safe: SAFEZ, images: ch('cube', [])},
    {id: 'lowpoly', name: 'Лоу-поли', hue: 160, focus: FOCUS, safe: SAFEZ, images: ch('lowpoly', [])}];
  function styles() {
    return builtIn.concat(BSA.extensions('illustrations.styles')).filter((s, i, all) =>
      all.findIndex(item => item.id === s.id) === i);
  }
  function illustration(chapterId) {
    const options = styles();
    const selected = options.find(s => s.id === BSA.settings.get(id, 'styleId', 'anime')) || options[0];
    const own = (selected.images || {})[chapterId], src = own ? selected : options.find(s => (s.images || {})[chapterId]) || selected;
    const f = src.focus, focus = typeof f === 'number' ? f : (f || {})[chapterId] || 0.5;
    const sz = (src.safe || {})[chapterId] || [focus - 0.11, focus + 0.11];
    const opened = BSA.state.readChapters.includes(chapterId);
    return {type: 'illustration', contentKind: 'interpretation', stub: true,
      title: 'Иллюстрация · Ин ' + chapterId.split('.')[1],
      styleId: selected.id, styles: options.map(({id, name}) => ({id, name})),
      safe: sz,  // зона, которую нельзя закрывать/обрезать: [верх, низ] долей высоты
      focus,  // сюжет картинки по высоте (0 — верх, 1 — низ): по нему кадрируются обложки
      image: (src.images || {})[chapterId] || null, placeholder: {hue: selected.hue || 0},
      caption: 'Пример иллюстрации главы в стиле «' + selected.name + '».',
      fragments: {open: Number(opened), total: 1}};
  }
  BSA.register({
    id, name: 'Иллюстрации', version: '1.0.0', kind: 'tool', levels: [1],
    requires: [], optionalDependencies: [], activation: ['onChapter:JHN', 'onPage:illustrations'],
    permissions: ['settings', 'progress'], contributes: {'chapter.header': {}, 'chapter.cover': {},
      'home.tiles': {}, pages: {}, library: {}, settings: {}}, extensionPoints: ['illustrations.styles'],
    contentKinds: ['interpretation'], ageRating: '0+', size: 'Лёгкий', author: 'BSA', trust: 'Прототип', stub: true
  }, {
    'chapter.header'({chapterId}) {
      if (chapterId) return {tab: {id: 'illustrations', label: 'Иллюстрация', icon: 'image', order: 10},
        block: illustration(chapterId)};
    },
    'chapter.cover'({chapterId}) {
      if (chapterId && BSA.settings.get(id, 'cover', false)) return {block: illustration(chapterId)};
    },
    'home.tiles'() {
      const {read, total} = BSA.progress.summary('JHN').chapters;
      return {id: 'illustrations', title: 'Иллюстрации', subtitle: 'Пример коллекции по главам', icon: 'image',
        progress: {value: read / total, label: read + '/' + total}, open};
    },
    pages() {
      const items = BSA.state.readChapters.map(chapterId => Object.assign({chapterId}, illustration(chapterId)));
      return {id: 'illustrations', title: 'Библиотека открытых иллюстраций', icon: 'image', kind: 'stub',
        sections: [{title: 'Пример коллекции прочитанных глав', items}]};
    },
    library() { return {id: 'illustrations', title: 'Иллюстрации', count: BSA.state.readChapters.length, open}; },
    settings() { return {fields: [
      {key: 'styleId', type: 'select', label: 'Стиль иллюстраций', options: styles().map(({id, name}) => ({id, name})), default: 'anime'},
      {key: 'cover', type: 'toggle', label: 'Обложка перед главой', default: false}]}; }
  });
})(window.BSA);
