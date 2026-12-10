(function (BSA) {
  'use strict';
  const id = 'bsa.dossier', open = 'page:dossier';
  const db = BSA.entities.data;
  const people = () => Object.entries(db().entities).filter(([, e]) => e.type === 'person');
  // Профили — из экспорта персонажей BSA (data/characters-v2.js, ред. 7): роль, описание, теги, связи по всей Библии
  // (family/ally/enemy/met), портреты в стиле BSA. У кого портрета нет — ядро рисует силуэт.
  const CH = window.BSA_CHARS || {};
  // Поправки родства для древа (только по тексту; в data/ не правим): [кто, с кем, подпись, как приходится «с кем» этому «кто», стих].
  // Связь добавляется в обе стороны (обратный вид kin — REV), повтор не создаётся.
  const REV = {parent: 'child', child: 'parent', spouse: 'spouse', sibling: 'sibling'};
  [['isaac', 'sarah', 'Мать', 'parent', 'Быт 21:2–3'], ['isaac', 'rebecca', 'Жена', 'spouse', 'Быт 24:67'], ['isaac', 'esau', 'Сын', 'child', 'Быт 25:25–28'],
   ['zechariah-baptist', 'elizabeth', 'Жена', 'spouse', 'Лк 1:5–7'],
   ['rebecca', 'bethuel', 'Отец', 'parent', 'Быт 24:15, 24'], ['rebecca', 'laban', 'Брат', 'sibling', 'Быт 24:29'],
   ['rebecca', 'esau', 'Сын', 'child', 'Быт 25:25'], ['rebecca', 'jacob-patriarch', 'Сын', 'child', 'Быт 25:26'],
   ['bethuel', 'laban', 'Сын', 'child', 'Быт 28:5'], ['laban', 'leah', 'Дочь', 'child', 'Быт 29:16, 23'], ['laban', 'rachel', 'Дочь', 'child', 'Быт 29:16–18']].forEach(([a, b, label, kin]) => {
    const add = (x, y, l, k) => { const r = (CH[x] || {}).rel; if (r && !r.some(z => z[0] === y && z[1] === 'family' && z[3] === k)) r.push([y, 'family', l, k]); };
    add(a, b, label, kin); add(b, a, '', REV[kin]);
  });
  // Подпись связи в «Ещё родство»: у тех, кто в «Библейских связях» стоит по роли (Корей «восстал против Моисея»), берём степень родства из rel
  Object.keys(CH).forEach(k => (CH[k].bl || []).forEach(l => {
    if (l[1] === 'family' || l[2] !== 'family') return;
    const r = (CH[k].rel || []).filter(z => z[0] === l[0] && z[1] === 'family' && z[2])[0];
    if (r) l.famVerb = r[2].split(/[;,]/)[0].trim().toLowerCase();
  }));
  const COLORS = {'jesus-christ': ['#22646B', '#1B4D53'], 'samaritan-woman': ['#7A3746', '#5C2C38'], 'mary-mother-jesus': ['#2E4A6E', '#243A55'],
    'peter': ['#5A3A6E', '#46304F'], 'andrew': ['#7A5A24', '#5C4520'], 'philip-apostle': ['#2F5E4E', '#264B3F'],
    'john-baptist': ['#7A4128', '#5C3220'], 'judas-iscariot': ['#4E5E2E', '#3E4A26'], 'moses': ['#6E5A2E', '#55462A']};
  const hash = key => [...key].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const keyOf = entityId => String(entityId).split(':')[1];
  // Аватар: фон светлее шапки и своя обводка того же оттенка, чтобы портрет не сливался и персонажи различались по цвету.
  // Оттенки без тёплых 15–45° (сливаются с кожей и волосами) и без лаймового (акцент).
  const HUES = [0, 55, 100, 125, 150, 170, 188, 200, 215, 232, 250, 270, 290, 310, 335];
  const hsl = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
    return '#' + f(0) + f(8) + f(4); };
  function hueOf(hex) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
    return d ? (60 * (mx === r ? (g - b) / d + 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4)) % 360 : 0;
  }
  function toneOf(key) {
    const h = COLORS[key] ? hueOf(COLORS[key][0]) : HUES[hash(key) % HUES.length], a = h > 15 && h < 45 ? (h < 30 ? 0 : 55) : h;
    return {color: COLORS[key] || [hsl(h, .32, .26), hsl(h, .3, .21)], avatarBg: hsl(a, .34, .44), ring: hsl(a, .55, .74)};
  }
  // Рост фигуры на портрете для масштаба бюстов (утверждено: взрослый 1, юноша 0,88, ребёнок 0,72)
  const STATURE = {youth: .88, child: .72};
  // «Библейские связи»: общие группы в постоянном порядке, особые (только у некоторых героев) — последними.
  const GENERAL = ['family', 'companions', 'ministers', 'met', 'adversaries'], SPECIAL = ['twelve', 'army', 'court'];
  // Порядок групп: общие по кругу так, чтобы соседями шли группы с общими людьми (cat2), затем особые.
  function linkOrder(bl) {
    const has = new Set(bl.map(x => x[1])), w = {}, add = (a, b) => { if (a && b && a !== b) { w[a + b] = (w[a + b] || 0) + 1; w[b + a] = (w[b + a] || 0) + 1; } };
    bl.forEach(x => add(x[1], x[2]));
    const gen = GENERAL.filter(g => has.has(g)), order = gen.length ? [gen[0]] : [];
    while (order.length < gen.length) {
      const last = order[order.length - 1], rest = gen.filter(g => !order.includes(g));
      order.push(rest.reduce((b, g) => (w[last + g] || 0) > (w[last + b] || 0) ? g : b, rest[0]));
    }
    return order.concat(SPECIAL.filter(g => has.has(g)));
  }
  // Антиспойлер: стих связи из Ин → его глава; иначе — первая глава Ин, где упомянуты оба (кто есть в Ин); никого — 0.
  let FIRST = null;
  function firstCh(id) {
    if (!FIRST) { FIRST = {}; (db().mentions || []).forEach(m => { const n = +m.v.split('.')[1]; if (!(FIRST[m.e] <= n)) FIRST[m.e] = n; }); }
    return FIRST[id] || 0;
  }
  const seenCh = (hero, other) => Math.max(firstCh(hero), firstCh(other));
  function linkCh(hero, other, ref) {
    const m = /^Ин (\d+):/.exec(ref || '');
    return m ? Math.max(+m[1], seenCh(hero, other)) : seenCh(hero, other);
  }
  function portrait(entityId) {
    const key = keyOf(entityId), c = CH[key], person = db().entities[entityId];
    if (!c && (!person || person.type !== 'person')) return;
    return Object.assign({entityId, title: c ? c.n : person.name, image: c && c.p || null, avatar: null,
      placeholder: {hue: 32}, shape: 'circle', stature: STATURE[c && c.st] || 1}, toneOf(key));
  }
  const idOf = k => db().entities['group:' + k] ? 'group:' + k : 'person:' + k;
  // Родословное древо вокруг персонажа: поколения ±2 (gen — относительно героя, 0 — его ряд), через супругов не дальше одного шага,
  // группы не входят. Раскладку рисует интерфейс; edges: parent (from — родитель), spouse, sibling; soft — связь «названа/по чтению».
  const STEP = {parent: -1, child: 1, spouse: 0, sibling: 0};
  // Пол персонажей семьи (по родословию Theographic и тексту): для подписей родства в древе; нет в списке — нейтральная форма.
  const SEX = {}; 'aaron abihu abinadab-david abishai abraham absalom adonijah amasa amnon amoz amram andrew annas asahel asher benjamin bethuel caiaphas clopas dan daniel-david david eleazar-aaron eliab-david eliada eliezer-moses eliphelet-david eliphelet-david-2 elishama-david elishama-david-2 elzaphan ephraim esau gad-jacob gershom-moses haran-terah hebron-kohath hobab ibhar isaac isaiah ishbak ishmael issachar ithamar ithre-am izhar jacob-father-joseph jacob-patriarch james-brother-jesus james-zebedee japhia jesse jesus-christ jethro joab john-baptist john-zebedee jokshan jonah-father-peter jonathan joseph-husband-mary joseph-son-jacob joses-brother-jesus judah-jacob judas-iscariot jude-brother-jesus kohath korah laban lazarus-bethany levi-jacob lot maher-shalal-hash-baz malchus malchus-relative manasseh medan midian mishael-uzziel moses nadab nahor-terah naphtali nathan-son-david nepheg nepheg-izhar nethanel-david nogah ozem peter pharaoh-solomon phinehas pontius-pilate raddai rehabiah rehoboam reuben saul-king shammah-david shear-jashub shebuel-moses shephatiah shimea shobab shuah simeon-jacob simon-brother-jesus simon-father-judas sithri solomon terah uzziel zebedee zebulun zechariah-baptist zichri-izhar zimran'.split(' ').forEach(k => SEX[k] = 'm'); 'abigail-carmel abigail-david-sister abital ahinoam-jezreel basemath-solomon bathsheba bilhah dinah eglah elisheba elizabeth hagar haggith iscah jochebed keturah leah maacah-david martha mary-bethany mary-clopas mary-mother-jesus michal milcah miriam naamah-ammonite peter-mother-in-law pharaoh-daughter-moses pharaoh-daughter-solomon pilate-wife rachel rebecca sarah tamar-david taphath zebedee-wife zeruiah zilpah zipporah'.split(' ').forEach(k => SEX[k] = 'f');
  function familyTree(entityId, limit = 40) {
    const gen = {[keyOf(entityId)]: 0}, viaSpouse = {}, queue = [keyOf(entityId)], edges = {};
    while (queue.length) {
      const k = queue.shift();
      if (viaSpouse[k]) continue;
      for (const [t, type, , kin = ''] of (CH[k] || {}).rel || []) {
        const kind = kin.replace('~', ''), soft = kin.endsWith('~');
        if (type !== 'family' || !(kind in STEP) || idOf(t).startsWith('group:') || !CH[t]) continue;
        const g = gen[k] + STEP[kind];
        if (Math.abs(g) > 2) continue;
        if (!(t in gen)) {
          if (Object.keys(gen).length >= limit) continue;
          gen[t] = g; viaSpouse[t] = kind === 'spouse'; queue.push(t);
        }
        const [a, b] = kind === 'child' ? [k, t] : kind === 'parent' ? [t, k] : [k, t].sort();
        const e = edges[a + '|' + b] = edges[a + '|' + b] || {from: 'person:' + a, to: 'person:' + b, kind: kind === 'child' ? 'parent' : kind, soft};
        e.soft = e.soft && soft;
      }
    }
    if (Object.keys(gen).length < 2) return null;
    return {nodes: Object.keys(gen).map(k => Object.assign({gen: gen[k], sex: SEX[k]}, portrait('person:' + k))), edges: Object.values(edges)};
  }
  BSA.register({
    id, name: 'Персонажи', version: '1.0.0', kind: 'tool', levels: [1, 2],
    requires: [], optionalDependencies: ['bsa.map'], activation: ['onChapter:JHN', 'onEntity:person', 'onPage:dossier'],
    permissions: ['entities', 'discoveries', 'sparks'], contributes: {'chapter.header': {},
      'reader.entity': {types: ['person']}, 'home.tiles': {}, 'verse.actions': {}, pages: {}, search: {}, library: {},
      'map.layers': {}, 'map.eventParticipants': {}, 'dossier.portraits': {}},
    extensionPoints: ['dossier.portraits'], contentKinds: ['reference'],
    ageRating: '0+', size: 'Лёгкий', author: 'BSA', trust: 'Прототип', stub: true
  }, {
    'chapter.header'(ctx) {
      return {tab: {id: 'people', label: 'Персонажи', icon: 'person', order: 30},
        block: {type: 'entityList', entityType: 'person', items: BSA.entities.list('person', ctx)}};
    },
    'reader.entity'({entityId}) {
      const avatar = portrait(entityId);
      if (!avatar) return;
      const e = db().entities[entityId] || {}, c = CH[keyOf(entityId)] || {};
      return {types: ['person'], block: Object.assign({type: 'personPreview', subtitle: c.r || e.short || 'Персонаж',
        tags: c.t || [], desc: c.o || e.short || '', nameNote: c.nn || '',
        // без спойлеров: descEarly — описание к первой главе персонажа в Ин; desc целиком — после главы descFullFrom
        descEarly: c.de || null, descFullFrom: c.df || 0,
        // kin (только у family): parent/child/spouse/sibling/other — кем приходится связанный; soft — «назван», «по чтению», приёмный
        relations: (c.rel || []).map(([k, type, label, kin]) => Object.assign({type, label},
          kin ? {kin: kin.replace('~', ''), soft: kin.endsWith('~')} : {}, portrait(idOf(k)) || {entityId: idOf(k)})),
        familyTree: familyTree(entityId),
        // links: прямые связи из текста со стихом; cat — группа, cat2 — вторая (или null), verb — подпись, ref — стих (Синодальный)
        // Антиспойлер (0 — фон из других книг): seen — с какой главы Ин видно самого человека в связях (оба уже упомянуты);
        // ch — с какой главы можно показать подпись и стих (глава стиха из Ин, иначе = seen)
        links: (c.bl || []).map(([k, cat, cat2, verb, ref], i) => Object.assign({cat, cat2, verb, famVerb: c.bl[i].famVerb, ref,seen: seenCh(entityId, idOf(k)), ch: linkCh(entityId, idOf(k), ref),
          special: SPECIAL.includes(cat)}, portrait(idOf(k)) || {entityId: idOf(k)})),
        linkOrder: linkOrder(c.bl || []),
        sourceNote: e.firstRef || ''}, avatar),
        action: {label: 'Открыть карточку', open, params: {entityId}}};
    },
    'verse.actions'(ctx) {
      if (!ctx.verseId) return;
      const item = BSA.entities.list('person', ctx)[0];
      if (item) return {title: 'Открыть карточку', icon: 'person', open, params: {entityId: item.entityId}};
    },
    'home.tiles'() {
      const n = BSA.discoveries.list(id, 'person').length, total = people().length;
      return {id: 'dossier', title: 'Персонажи', subtitle: 'Люди Евангелия', icon: 'person',
        progress: {value: total ? n / total : 0, label: n + '/' + total}, open};
    },
    pages({entityId}) {
      return {id: 'dossier', title: 'Библиотека персонажей', icon: 'person', kind: 'stub',
        sections: [{title: 'Пример каталога персонажей', items: people().map(([key]) =>
          Object.assign({selected: key === entityId}, portrait(key)))}]};
    },
    library() { return {id: 'dossier', title: 'Персонажи', count: BSA.discoveries.list(id, 'person').length, open}; },
    search({query}) {
      if (!query || !query.trim()) return [];
      return people().filter(([, e]) => e.name.toLowerCase().includes(query.trim().toLowerCase()))
        .map(([entityId, e]) => ({title: e.name, open, params: {entityId}}));
    },
    'dossier.portraits'({entityId}) { return portrait(entityId); },
    'map.layers'({chapterId}) {
      const items = db().events.filter(e => !chapterId || e.ref.startsWith(chapterId + '.'))
        .map(e => ({eventId: e.id, title: e.title, ref: e.ref, place: e.place}));
      return {id: 'events', title: 'События и участники', items};
    },
    'map.eventParticipants'({eventId}) {
      const event = db().events.find(e => e.id === eventId);
      if (!event) return [];
      const entities = db().entities;
      return event.participants.filter(key => entities[key]).map(key => portrait(key) ||
        {entityId: key, title: entities[key].name, shape: 'circle', image: null, placeholder: {hue: 170}});
    }
  });
})(window.BSA);
