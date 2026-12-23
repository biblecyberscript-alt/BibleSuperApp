(function (BSA) {
  'use strict';
  const id = 'bsa.illustrations', open = 'page:illustrations';
  // Финальная серия: Аниме, Кубический мир (Minecraft), Лоу-поли и Кибердревность — все 21 глава; Динотопия — Ин 4.
  // Если у выбранного стиля нет картинки главы, берётся картинка другого стиля (обложка не пустеет).
  const ch = (style, skip) => { const m = {}; for (let n = 1; n <= 21; n++) if (!skip.includes(n)) m['JHN.' + n] = 'assets/ill/jhn' + n + '-' + style + '.webp'; return m; };
  // Рамки сюжета каждой картинки (проценты): «все фигуры x0 y0 x1 y1  лица/центр tx0 ty0 tx1 ty1», главы 1–21 через «|».
  // По ним общий помощник (core: frame()) ставит картинку в любую рамку так, что сюжет не режется. Все картинки 720×1600.
  const BOXES = {
    anime: '3 27 98 62 47 28 92 45|47 40 97 75 50 41 94 57|10 28 94 80 19 28 80 45|9 39 89 66 12 39 85 53|5 26 81 69 36 26 75 45|18 29 98 80 26 53 70 75|2 27 95 80 8 28 92 45|2 29 85 77 10 29 80 52|14 33 90 69 22 33 74 51|2 30 93 75 58 31 91 48|3 30 97 79 18 31 86 47|22 27 95 80 36 28 68 46|3 26 93 77 28 26 90 55|2 31 96 70 12 32 90 50|4 31 76 82 24 30 76 50|3 29 95 71 8 37 46 57|0 17 98 70 50 17 82 34|0 28 96 81 40 37 80 55|8 26 92 70 30 27 70 52|22 42 92 62 23 43 65 61|0 25 99 79 24 26 92 48',
    cube: '5 31 97 63 42 31 93 48|44 42 99 76 45 43 92 59|7 34 93 80 17 34 84 50|6 37 94 72 10 38 90 54|6 27 87 70 40 27 78 46|10 29 95 80 22 53 66 77|2 31 97 81 9 31 91 50|2 30 89 78 12 31 80 53|12 34 87 69 22 34 75 52|2 31 95 77 58 31 92 49|3 32 98 79 20 33 88 50|20 29 95 80 36 29 70 47|2 26 95 77 28 26 92 55|2 33 97 71 10 33 90 52|4 31 75 84 22 31 72 50|4 36 96 73 9 39 46 58|0 18 98 70 48 18 81 35|0 31 97 83 40 36 79 56|7 27 90 74 30 27 70 52|20 44 94 64 20 44 66 62|0 26 99 80 22 27 92 50',
    lowpoly: '4 27 98 62 48 27 95 45|49 41 97 76 52 42 93 56|9 27 95 80 18 27 80 44|6 38 88 66 12 39 83 53|4 25 89 70 41 25 80 44|14 30 96 80 20 54 62 78|2 28 96 81 9 29 92 47|0 29 89 76 12 29 85 52|13 33 90 70 23 33 76 51|1 29 95 75 60 30 93 47|3 30 97 79 20 31 85 47|20 28 96 80 38 28 68 46|2 26 94 77 28 26 90 55|2 31 96 69 10 31 90 50|4 28 81 82 26 28 75 48|3 30 97 71 9 37 46 56|0 17 98 70 50 17 80 33|0 28 97 83 42 37 82 55|8 36 92 70 32 37 68 55|22 43 93 63 22 44 64 62|0 25 99 79 22 25 90 47',
    cyber: '6 31 97 63 48 31 93 48|45 41 98 76 47 42 95 56|11 26 94 78 23 26 82 42|4 39 96 74 9 39 88 53|4 25 81 69 38 25 74 44|3 30 98 80 15 53 66 77|1 28 94 81 9 28 90 46|2 29 85 76 10 29 82 52|13 33 92 69 24 33 75 50|1 29 95 75 58 30 93 47|3 30 97 79 20 30 85 47|20 27 95 80 40 28 68 45|1 25 93 77 28 26 90 55|2 31 97 70 12 31 92 50|5 29 74 84 25 29 72 48|3 30 97 71 8 37 44 56|2 17 98 70 48 17 80 33|0 28 97 83 44 36 80 55|5 26 95 72 30 26 70 51|20 42 97 63 20 45 63 63|0 25 99 80 22 26 92 47',
    dino: '|||5 37 93 75 12 38 85 52'};
  const boxOf = (style, n) => { const row = ((BOXES[style] || '').split('|')[n - 1] || '').split(' ').map(v => v / 100);
    return row.length === 8 ? {box: row.slice(0, 4), tight: row.slice(4)} : null; };
  window.BSA_ART = Object.assign(window.BSA_ART || {}, {w: 720, h: 1600,
    of(src) { const m = /assets\/ill\/jhn(\d+)-([a-z]+)\.webp/.exec(src || ''); return m ? boxOf(m[2], +m[1]) : null; }});
  // Головы главных фигур: «верх низ» в процентах высоты картинки, главы 1–21 через «|» (размечено по самим картинкам).
  // Главная ставит эту полосу между верхней строкой и номером главы. В гл. 6 — Иисус на воде (гребцы уходят за край).
  const HEADS = {
    anime: '28 36|42 49|28 35|42 48|25 31|53 59|28 35|31 45|34 41|30 37|31 37|28 34|27 40|29 38|29 35|31 47|18 34|31 43|28 38|40 43|27 38',
    lowpoly: '28 35|41 47|28 34|43 47|25 31|54 59|29 35|30 45|35 42|31 39|31 37|28 34|28 40|29 39|30 36|32 48|18 34|30 43|35 42|41 46|27 38',
    cube: '31 39|44 50|34 41|41 48|26 34|54 59|29 37|32 50|34 42|32 40|33 41|31 39|29 44|30 42|29 37|35 50|19 37|31 45|31 40|41 46|28 40',
    cyber: '32 39|42 48|30 37|40 47|26 32|54 59|28 35|30 45|36 44|30 37|30 38|29 35|27 40|29 39|27 34|33 48|18 34|30 43|27 37|42 47|27 38',
    dino: '|||38 45'};
  const headsOf = src => { const m = /assets\/ill\/jhn(\d+)-([a-z]+)\.webp/.exec(src || ''), r = m && ((HEADS[m[2]] || '').split('|')[m[1] - 1] || '');
    return r ? r.split(' ').map(v => v / 100) : null; };
  // safe и focus по высоте — из рамок (для тех, кто читает их из блока)
  const SAFEZ = {}, FOCUS = {};
  for (let n = 1; n <= 21; n++) { const t = boxOf('anime', n).tight; SAFEZ['JHN.' + n] = [t[1], t[3]]; FOCUS['JHN.' + n] = +((t[1] + t[3]) / 2).toFixed(3); }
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
      heads: headsOf((src.images || {})[chapterId]),  // полоса голов [верх, низ] для картинки на главной
      image: (src.images || {})[chapterId] || null,
      box: (window.BSA_ART.of((src.images || {})[chapterId]) || {}).box || null,      // все фигуры [x0,y0,x1,y1]
      tight: (window.BSA_ART.of((src.images || {})[chapterId]) || {}).tight || null,  // лица/центр для мелких превью
      placeholder: {hue: selected.hue || 0},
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
