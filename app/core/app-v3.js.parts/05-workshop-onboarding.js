  /* ---------- Мастерская: магазин форматов ---------- */
  var WSCAT = [['all', 'Все'], ['study', 'Изучение'], ['art', 'Иллюстрации'], ['maps', 'Карты'], ['games', 'Игры'], ['audio', 'Аудио'], ['make', 'Творчество']];
  // Паспорт каждого живого формата: цвет, обещание одной строкой, размер его файлов в прототипе
  var IDN = {
    'bsa.illustrations': { c: '#8A5A2B', p: 'Каждая глава — картиной в нескольких стилях', size: '18 МБ', cat: 'art' },
    'bsa.map': { c: '#245A6E', p: 'Места и пути из текста на одной карте', size: '5 МБ', cat: 'maps' },
    'bsa.dossier': { c: '#4A3F78', p: 'Кто перед вами и с кем связан', size: '6 МБ', cat: 'study' },
    'bsa.research': { c: '#1F5A4C', p: 'Вопросы и исторический контекст по ходу главы', size: '1 МБ', cat: 'study' },
    'bsa.keyverses': { c: '#6E5720', p: 'Главные стихи глав отмечены прямо в тексте', size: '12 КБ', cat: 'study' },
    'bsa.game': { c: '#5C2024', p: 'Игра 16+: день в Кесарии, у каждого решения есть цена', size: '3 МБ', cat: 'games' }
  };
  // Идеи «скоро»: что даст формат, кто предложил, цвет обложки
  var SOONINFO = {
    faudio: ['Чтение вслух', 'Глава голосом, строка подсвечивается', 'Даниил К.', 'audio', '#4A2F55'],
    fchrono: ['Хронология', 'События глав на одной линии времени', 'Мария С.', 'study', '#2B3E5C'],
    flex: ['Оригинал', 'Греческое слово под пальцем и его значения', 'Команда BSA', 'study', '#3D4A2A'],
    fmusic: ['Музыка', 'Песни и хоралы к отдельным сценам', 'Команда BSA', 'audio', '#5A2F3F'],
    fquiz: ['Квиз для группы', 'Вопросы для встречи по главе', 'Лидер Артём', 'games', '#6A4A1E'],
    fnotes: ['Заметки', 'Свои пометки на полях стиха', 'Команда BSA', 'make', '#2F4F55'],
    fcards: ['Открытки со стихом', 'Открытка из стиха и картины за минуту', 'Аня Л.', 'make', '#5A3A4A'],
    ffeast: ['Праздники', 'Пасха, Кущи, Обновление: что это за дни', 'Команда BSA', 'study', '#6A3E1E'],
    ftree: ['Родословие', 'Семьи героев на одном древе', 'Команда BSA', 'study', '#34503A'],
    ftr: ['Переводы', 'Два перевода рядом, строка к строке', 'Мария С.', 'study', '#33415E'],
    fpod: ['Подкаст', 'Разговор о главе в дороге', 'Даниил К.', 'audio', '#3F3560'],
    ffriend: ['Вдвоём', 'Читать главу вместе с другом', 'Лидер Артём', 'games', '#2F5257'],
    fjournal: ['Дневник', 'Одна мысль в день о прочитанном', 'Аня Л.', 'make', '#50452A'],
    fcomic: ['Комиксы', 'Сцены главы кадрами', 'Аня Л.', 'art', '#62302A'],
    fmem: ['Запомнить', 'Стих наизусть за несколько подходов', 'Команда BSA', 'study', '#2E4A44']
  };
  var PACKS = [
    { id: 'youth', name: 'Молодёжка: старт', by: 'Лидер Артём', bg: '#2E4A22', items: ['bsa.research', 'bsa.map', 'bsa.dossier', 'fquiz'], desc: 'Набор для первой встречи молодёжной группы: вопросы по главе, карта, люди и квиз на десять минут.' },
    { id: 'deep', name: 'Глубже в текст', by: 'Мария С.', bg: '#22324F', items: ['bsa.keyverses', 'bsa.dossier', 'flex', 'ftr'], desc: 'Для тех, кто читает медленно: ключевые стихи, люди главы, оригинал и переводы рядом.' },
    { id: 'kids', name: 'Читаем с детьми', by: 'Команда BSA', off: true, bg: '#4F2E3E', items: ['bsa.illustrations', 'bsa.map', 'faudio', 'fcomic'], desc: 'Картины, карта, чтение вслух и комиксы: глава запоминается образом.' }
  ];
  function isLive(k) { return k.indexOf('bsa.') === 0; }
  function fmtIc(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0] || SOON2.filter(function (x) { return x[0] === k; })[0]; return k === 'bsa.game' ? 'fgame' : k === 'bsa.keyverses' ? 'star' : !l ? 'plus' : isLive(l[0]) ? l[1] : l[0]; }
  function fmtName(k) { if (isLive(k)) return FMT[k].name; return SOONINFO[k] ? SOONINFO[k][0] : k; }
  // Обложка формата — из настоящих материалов самого формата
  function fcv(k, cls) {
    var art = '';
    if (!isLive(k)) return '<span class="ws-cv soon ' + (cls || '') + '" style="--c:' + SOONINFO[k][4] + '">' + I(k, 22, 'currentColor', 1.7) + '</span>';
    if (k === 'bsa.illustrations') { var b = ill(ui.ch) || ill(1); art = b && b.image ? '<img src="' + b.image + '" alt="" loading="lazy">' : ''; }
    else if (k === 'bsa.map') art = '<img src="assets/thumbs/' + (/hero/.test(cls || '') ? 'map-cover.webp' : 'map.svg') + '" alt="" loading="lazy">';
    else if (k === 'bsa.dossier') art = '<span class="ws-faces">' + ['nicodemus', 'jesus-christ', 'samaritan-woman'].map(function (p) { return '<img src="assets/chars/' + p + '.webp" alt="" loading="lazy">'; }).join('') + '</span>';
    else if (k === 'bsa.research') art = '<img src="assets/home/guide.webp" alt="" loading="lazy" class="ws-road"><span class="ws-mas">' + MASCOT(64, 'joy') + '</span>';
    else if (k === 'bsa.keyverses') art = '<span class="ws-kvart"><i></i><i></i><i class="k"></i><i class="k"></i><i></i></span>';
    else art = '<img src="formats/game/assets/cover.webp" alt="" loading="lazy" class="ws-pil">';
    return '<span class="ws-cv f-' + k.slice(4) + ' ' + (cls || '') + '" style="--c:' + IDN[k].c + '">' + art + '</span>';
  }
  /* Живой образец: настоящий стих, и на нём — пометки включённых форматов */
  var wsLay = null;
  function lpFresh(k) { return wsLay && wsLay.fid === k && Date.now() - wsLay.t < 1500 ? ' lay' : ''; }
  function lpv(on, opt) {
    opt = opt || {};
    var p = on['bsa.dossier'], m = on['bsa.map'], r = on['bsa.research'], il = on['bsa.illustrations'], kv = on['bsa.keyverses'], gm = on['bsa.game'];
    var id = opt.verse || 'JHN.4.9', v = VERSE[id] || VERSE['JHN.4.9'], t = esc(v.t);
    if (id === 'JHN.4.9') t = t.replace('Женщина Самарянская', '<span class="ws-m' + (p ? ' on' + lpFresh('bsa.dossier') : '') + '">Женщина Самарянская</span>').replace('Самарянки?', '<span class="ws-m place' + (m ? ' on' + lpFresh('bsa.map') : '') + '">Самарянки?</span>');
    var h = '<div class="ws-lp' + (kv ? ' kv' + lpFresh('bsa.keyverses') : '') + '">';
    if (il) { var b = ill(chOf(id)) || ill(1); if (b && b.image) h += '<div class="ws-lp-ill' + lpFresh('bsa.illustrations') + '"><img src="' + b.image + '" alt=""></div>'; }
    h += '<p><sup>' + ref(v.id).replace('Ин ', '') + '</sup>' + t + (r ? '<span class="ws-q' + lpFresh('bsa.research') + '" aria-label="Вопрос на полях">?</span>' : '') + '</p>';
    var x = '';
    if (p && id === 'JHN.4.9') x += '<span class="ws-chip' + lpFresh('bsa.dossier') + '"><img src="assets/chars/samaritan-woman.webp" alt="">Самарянка · кто она</span>';
    if (m && id === 'JHN.4.9') x += '<span class="ws-chip' + lpFresh('bsa.map') + '"><i>' + I('pin', 14, 'currentColor', 2) + '</i>Сихарь · колодец Иакова</span>';
    if (r && id === 'JHN.4.9') x += '<span class="ws-chip wide guide' + lpFresh('bsa.research') + '">' + MASCOT(24) + '<span class="sr-only">Путеводитель спрашивает: </span>Что тебе легче: заговорить с незнакомцем или подождать?</span>';
    if (kv) x += '<span class="ws-chip' + lpFresh('bsa.keyverses') + '"><i>' + I('star', 14, 'currentColor', 2) + '</i>' + (opt.verse === 'JHN.4.14' ? 'Ключевой стих' : 'Ключевые стихи главы: 4:14, 4:24') + '</span>';
    if (gm) x += '<span class="ws-chip wide' + lpFresh('bsa.game') + '"><i>' + I('game', 14, 'currentColor', 2) + '</i>Игра «Заместитель Пилата»: эта сцена глазами помощника префекта</span>';
    return h + (x ? '<div class="ws-lpx">' + x + '</div>' : '') + '</div>';
  }
  function lpOn() { var o = {}; Object.keys(IDN).forEach(function (k) { if (H.status(k).enabled && k !== 'bsa.game') o[k] = true; }); return o; }
  var DEMO = [['bsa.dossier', 'Люди'], ['bsa.map', 'Место'], ['bsa.research', 'Вопрос'], ['bsa.illustrations', 'Картина']];
  function wsDemo() {
    var d = ui.wsDemo || (ui.wsDemo = { 'bsa.dossier': true, 'bsa.research': true });
    return '<section class="ws-demo" aria-labelledby="wsDemoH"><h2 id="wsDemoH">Текст тот же.<br>Слои — ваши.</h2>' + lpv(d) +
      '<div class="ws-lpt" role="group" aria-label="Примерить слой">' + DEMO.map(function (x) { return '<button class="' + (d[x[0]] ? 'on' : '') + '" aria-pressed="' + !!d[x[0]] + '" data-lpt="' + x[0] + '">' + I(fmtIc(x[0]), 16, 'currentColor', 2) + x[1] + '</button>'; }).join('') + '</div></section>';
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-lpt]'); if (!t) return;
    var k = t.dataset.lpt, d = ui.wsDemo || (ui.wsDemo = {}); d[k] = !d[k]; wsLay = { fid: k, t: Date.now() };
    var box = t.closest('.ws-demo'), lp = box && box.querySelector('.ws-lp'); if (!lp) return;
    lp.outerHTML = lpv(d); t.classList.toggle('on', d[k]); t.setAttribute('aria-pressed', !!d[k]);
  });
  function fmtOpen(k) { return 'data-act="page" data-id="format" data-p="' + k + '"'; }
  function wsRow(k) {
    var st = H.status(k), I0 = IDN[k];
    return '<li class="ws-row"><button class="ws-open" ' + fmtOpen(k) + '>' + fcv(k) + '<span class="ws-t"><b>' + FMT[k].name + '</b><span>' + I0.p + '</span><em>' + I('shield', 12, 'currentColor', 2.2) + 'Команда BSA · ' + I0.size + '</em></span></button>' +
      (st.wanted ? '<span class="ws-got">' + I('check', 16, 'currentColor', 2.6) + '<span>Стоит</span></span>' : '<button class="ws-add" data-act="lswitch2" data-id="' + k + '" aria-label="Добавить: ' + FMT[k].name + '">Добавить</button>') + '</li>';
  }
  // Авторы, кроме команды, придуманы — это видно прямо рядом с именем
  function byline(a) { return esc(a) + (a === 'Команда BSA' ? '' : ' <i class="ws-ex">пример</i>'); }
  function soonRow(k) {
    var s = SOONINFO[k];
    return '<li class="ws-row"><button class="ws-open" data-act="toast" data-msg="' + esc(soonMsg(s[0])) + '">' + fcv(k) + '<span class="ws-t"><b>' + s[0] + '</b><span>' + s[1] + '</span><em>' + byline(s[2]) + '</em></span></button>' + wantBtn(k) + '</li>';
  }
  /* «Хочу»: отметка интереса к идее, остаётся на устройстве */
  function wanted() { return SOON2.filter(function (x) { return (ui.want || {})[x[0]]; }).map(function (x) { return x[0]; }); }
  function wantInner(on) { return (on ? I('check', 14, 'currentColor', 3) + 'Жду' : 'Хочу'); }
  function wantBtn(k) { var on = !!(ui.want || {})[k]; return '<button class="ws-want' + (on ? ' on' : '') + '" data-act="want" data-id="' + k + '" aria-pressed="' + on + '" aria-label="Хочу формат: ' + esc(SOONINFO[k][0]) + '">' + wantInner(on) + '</button>'; }
  function wantNote() { var n = wanted().length; return n ? 'Вы отметили ' + n : 'Отметьте, что нужно вам'; }
  function toggleWant(k, bt) {
    var w = ui.want || (ui.want = {}); if (w[k]) delete w[k]; else w[k] = 1; saveUi();
    app.querySelectorAll('.ws-want[data-id="' + k + '"]').forEach(function (b) { var on = !!w[k]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = wantInner(on); });
    var h = app.querySelector('.ws-wantn'); if (h) h.textContent = wantNote();
    if (w[k] && bt && bt.animate && !reduced()) bt.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: 180, easing: EASE_IN });
  }
  // Живое мини-превью идеи: показывает на настоящем тексте главы, что формат сделал бы
  function mini(k) {
    var face = function (p) { return '<img src="assets/chars/' + p + '.webp" alt="" loading="lazy">'; };
    var m = {
      faudio: '<span class="vl">Иисус говорит ей: <u>дай Мне пить</u></span><span class="eq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>',
      fchrono: '<span class="tl"><i></i><b style="--x:0">Кана<em>2:1</em></b><b style="--x:1">Храм<em>2:14</em></b><b style="--x:2">Колодец<em>4:6</em></b></span>',
      flex: '<span class="gr">λόγος</span><span class="mean">слово · речь · смысл</span><span class="rf">1:1</span>',
      fmusic: '<span class="staff"><i></i><i></i><i></i><i></i><i></i><b style="--x:14%;--y:52%"></b><b style="--x:36%;--y:36%"></b><b style="--x:58%;--y:44%"></b><b style="--x:80%;--y:20%"></b></span>',
      fquiz: '<span class="qz"><em>Сколько водоносов стояло в Кане?</em><span><b>Три</b><b>Шесть</b></span></span>',
      fnotes: '<span class="nt"><span>«пойди, сын твой здоров»</span><b>перечитать вечером</b></span>',
      fcards: '<span class="pc">' + '<img src="assets/ill/jhn4-anime.webp" alt="" loading="lazy" data-noart>' + '<b>«источником воды, текущей в жизнь вечную»</b></span>',
      ffeast: '<span class="fs"><b>Пасха<em>2:13</em></b><b>Кущи<em>7:2</em></b><b>Обновление<em>10:22</em></b></span>',
      ftree: '<span class="tr">' + face('martha') + face('lazarus-bethany') + face('mary-bethany') + '<i></i><em>Марфа, Лазарь и Мария</em></span>',
      ftr: '<span class="tw"><span><em>Синодальный</em>В начале было Слово</span><span><em>Греческий</em>Ἐν ἀρχῇ ἦν ὁ λόγος</span></span>',
      fpod: '<span class="pd"><i>' + I('right', 18, 'currentColor', 3) + '</i><span><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></span></span>',
      ffriend: '<span class="ch">' + face('andrew') + '<b>Дочитали до 4:26?</b><b>Да, давай дальше</b></span>',
      fjournal: '<span class="jr"><em>сегодня</em><b>«Он пробыл там два дня»</b></span>',
      fcomic: '<span class="cm"><i></i><i></i><i></i></span>',
      fmem: '<span class="mm">Я свет <b></b>;<em>8:12</em></span>'
    };
    return '<span class="ws-mini m-' + k + '" aria-hidden="true">' + m[k] + '</span>';
  }
  function ideaCard(k) {
    var s = SOONINFO[k];
    return '<li class="ws-idea" style="--c:' + s[4] + '"><button class="ws-ip" data-act="toast" data-msg="' + esc(soonMsg(s[0])) + '">' + mini(k) + '<b>' + s[0] + '</b><span>' + s[1] + '</span></button><div class="ws-if"><em>' + byline(s[2]) + '</em>' + wantBtn(k) + '</div></li>';
  }
  var IDEA_GROUPS = [['study', 'Изучение'], ['audio', 'Слушать'], ['make', 'Творчество'], ['games', 'Вместе'], ['art', 'Картинки']];
  function ideas(cat, soon) {
    if (!soon.length) return '';
    var h = '<section class="ws-ideas" id="wsIdeas"><div class="ws-h"><h2>Идеи сообщества</h2><span class="ws-wantn" role="status">' + wantNote() + '</span></div>';
    var grid = function (list) { return '<ul class="ws-grid">' + list.map(ideaCard).join('') + '</ul>'; };
    if (cat !== 'all') h += grid(soon);
    else if (!ui.soonAll) h += grid(['faudio', 'fcards', 'fchrono', 'flex']) + '<button class="ws-cta" data-act="soonall">Все ' + soon.length + ' ' + plural(soon.length, 'идея', 'идеи', 'идей') + I('right', 17, 'currentColor', 2.2) + '</button>';
    else h += IDEA_GROUPS.map(function (g) { return '<h3 class="ws-gh">' + g[1] + '</h3>' + grid(soon.filter(function (k) { return SOONINFO[k][3] === g[0]; })); }).join('');
    return h + '</section>';
  }
  function fan(items) { return '<span class="ws-fan">' + items.slice(0, 4).map(function (k) { return fcv(k, 'mini'); }).join('') + '</span>'; }
  /* ---------- Витрины: каждый живой формат можно попробовать, не выходя из каталога ---------- */
  var WT_MAP = [['Сихарь', 'place-sychar', 'JHN.4.5'], ['Кана', 'place-cana', 'JHN.2.1'], ['Капернаум', 'place-capernaum', 'JHN.6.59'], ['Дорога в Галилею', 'route-judea-galilee-jhn-4-3', 'JHN.4.3']];
  var WT_DOS = ['person:lazarus-bethany', 'person:mary-bethany', 'person:martha'];
  function wt() { return ui.wsTry || (ui.wsTry = { ill: -1, map: 0, dos: 0, q: -1, kv: true }); }
  function wtChips(key, names, on, label) { return '<div class="wt-chips" role="group" aria-label="' + label + '">' + names.map(function (x, i) { return '<button data-try="' + key + '" data-k="' + i + '" class="' + (i === on ? 'on' : '') + '" aria-pressed="' + (i === on) + '">' + esc(x) + '</button>'; }).join('') + '</div>'; }
  function wtIll() {
    var st = styleSet(4), l = st ? st.list : [], k = wt().ill < 0 ? (st ? st.k : 0) : Math.min(wt().ill, l.length - 1);
    if (!l.length) { var b = ill(4); return b && b.image ? '<div class="wt-pic"><img src="' + b.image + '" alt="Картина к Ин 4" loading="lazy"></div>' : '<p class="wt-note">Картины появятся, когда формат включён.</p>'; }
    return '<div class="wt-pic"><img src="' + l[k].image + '" alt="Ин 4 в стиле «' + esc(l[k].name) + '»" loading="lazy" decoding="async"></div>' + wtChips('ill', l.map(function (x) { return x.name; }), k, 'Стиль картины') + '<p class="wt-note">Одна сцена у колодца в разных стилях. Это художественный образ, не реконструкция.</p>';
  }
  function wtMap() {
    var k = wt().map, m = WT_MAP[k], v = VERSE[m[2]];
    return '<div class="wt-pic map"><img src="assets/map/' + m[1] + '.webp" alt="Карта: ' + esc(m[0]) + '" loading="lazy" decoding="async"></div>' + wtChips('map', WT_MAP.map(function (x) { return x[0]; }), k, 'Место на карте') +
      '<button class="wt-verse" data-act="goverse" data-id="' + m[2] + '"><em>' + ref(m[2]) + '</em><span>' + esc(v ? v.t : '') + '</span></button>';
  }
  function wtDos() {
    var k = wt().dos, id = WT_DOS[k], v = VERSE['JHN.11.1'], t = v.t, out = '', at = 0;
    (MENT['JHN.11.1'] || []).slice().sort(function (a, b) { return a.s - b.s; }).forEach(function (m) {
      var i = WT_DOS.indexOf(m.e); if (i < 0) return;
      out += esc(t.slice(at, m.s)) + '<button class="wt-name' + (i === k ? ' on' : '') + '" data-try="dos" data-k="' + i + '" aria-pressed="' + (i === k) + '">' + esc(t.slice(m.s, m.s + m.l)) + '</button>'; at = m.s + m.l;
    });
    var e = ent(id), slug = id.split(':')[1], c = (window.BSA_CHARS || {})[slug] || {}, about = String(c.o || e.short || '').replace(/\s*\([^)]*\d[^)]*\)/g, '').split(/\.\s/)[0].replace(/\.$/, '') + '.';
    return '<p class="wt-text"><sup>11:1</sup>' + out + esc(t.slice(at)) + '</p><div class="wt-who"><img src="assets/chars/' + slug + '.webp" alt="" loading="lazy" decoding="async"><span><b>' + esc(e.name) + '</b><span>' + lr(esc(about)) + '</span><button data-act="ent" data-id="' + id + '">Открыть карточку' + I('right', 16, 'currentColor', 2.4) + '</button></span></div>';
  }
  function wtGuide() {
    var k = wt().q;
    return '<div class="wt-guide"><img src="assets/guide/w2-think.webp" alt="" loading="lazy" decoding="async"><div class="wt-say"><b>Путеводитель</b><p>' + OBQ.q + '</p></div></div>' + wtChips('q', OBQ.o, k, 'Ваш ответ') +
      (k < 0 ? '<p class="wt-note">Правильного ответа нет. Это проба: выбор здесь не сохраняется.</p>' : '<div class="wt-reply" role="status"><p>' + OBQ.a + '</p><em>' + OBQ.s + '</em></div>');
  }
  function wtKv() {
    var on = wt().kv, why = (((window.BSA_KEYVERSES || {})[4] || []).filter(function (x) { return x[0] === 14; })[0] || [])[1] || '';
    return '<div class="wt-page' + (on ? ' on' : '') + '">' + [13, 14, 15].map(function (n) { var v = VERSE['JHN.4.' + n]; return '<p' + (n === 14 ? ' class="kv"' : '') + '><sup>' + n + '</sup>' + esc(v.t) + (n === 14 && why ? '<span class="why">Ключевой стих · ' + esc(why) + '</span>' : '') + '</p>'; }).join('') + '</div>' + wtChips('kv', ['Только текст', 'С отметкой'], on ? 1 : 0, 'Отметка ключевого стиха');
  }
  function wtGame() {
    var st = H.status('bsa.game');
    return '<button class="wt-poster" ' + fmtOpen('bsa.game') + '><img src="formats/game/assets/cover.webp" alt="" loading="lazy" decoding="async"><span><b>Кесария, 29 год. Вы — заместитель Пилата</b><em>Художественная игра по Ин 18 · 16+</em></span></button>' + fmtInside('bsa.game') +
      '<button class="wt-play" data-act="' + (st.wanted ? 'fmtopen' : 'lswitch2') + '" data-id="bsa.game">' + (st.wanted ? 'Играть' : 'Добавить игру') + I('arrow', 18, 'currentColor', 2.4) + '</button>';
  }
  var WT = [['bsa.illustrations', wtIll], ['bsa.map', wtMap], ['bsa.dossier', wtDos], ['bsa.research', wtGuide], ['bsa.game', wtGame], ['bsa.keyverses', wtKv]];
  function wtSection(x) {
    var k = x[0], on = H.status(k).wanted;
    return '<section class="wt wt-' + k.slice(4) + '" data-wt="' + k + '" style="--c:' + IDN[k].c + '"><header class="wt-h"><button class="wt-name-h" ' + fmtOpen(k) + '><h3>' + FMT[k].name + I('right', 18, 'currentColor', 2.4) + '</h3><span>' + IDN[k].p + '</span></button>' +
      (on ? '<span class="wt-got">' + I('check', 15, 'currentColor', 3) + 'Стоит</span>' : '<button class="wt-add" data-act="lswitch2" data-id="' + k + '" aria-label="Добавить: ' + FMT[k].name + '">Добавить</button>') + '</header><div class="wt-stage">' + x[1]() + '</div></section>';
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-try]'); if (!t) return;
    var key = t.dataset.try, k = +t.dataset.k, s = wt(), box = t.closest('.wt'); if (!box) return;
    var was = key === 'kv' ? (s.kv ? 1 : 0) : s[key]; if (key === 'kv') s.kv = k === 1; else s[key] = k;
    if (was === k) return;
    var stage = box.querySelector('.wt-stage'), sect = WT.filter(function (x) { return x[0] === box.dataset.wt; })[0];
    var fk = document.activeElement === t;
    stage.style.minHeight = stage.offsetHeight + 'px'; stage.innerHTML = sect[1](); stage.style.minHeight = '';
    if (fk) { var nb = stage.querySelector('[data-try="' + key + '"][data-k="' + k + '"]'); if (nb) nb.focus({ preventScroll: true }); }
    artScan(stage);
    if (reduced()) return;
    var target = stage.querySelector(key === 'q' ? '.wt-reply' : key === 'dos' ? '.wt-who' : key === 'kv' ? '.why' : '.wt-pic img');
    if (target && target.animate) target.animate([{ opacity: 0, transform: key === 'ill' || key === 'map' ? 'scale(1.03)' : 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: EASE_IN });
  });
  function wsShop() {
    var cat = ui.wsCat || 'all';
        var soon = SOON2.map(function (x) { return x[0]; }).filter(function (k) { return cat === 'all' || SOONINFO[k][3] === cat; });
    var h = '<div class="ws-cats" role="group" aria-label="Категории">' + WSCAT.map(function (c) { return '<button class="' + (cat === c[0] ? 'on' : '') + '" aria-pressed="' + (cat === c[0]) + '" data-act="wscat" data-id="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    var tries = WT.filter(function (x) { return IDN[x[0]] && (cat === 'all' || IDN[x[0]].cat === cat); });
    if (cat === 'all') h += wsDemo();
    if (tries.length) h += (cat === 'all' ? '<div class="ws-h wt-top"><h2>Попробуйте прямо здесь</h2><span>' + tries.length + ' ' + plural(tries.length, 'формат', 'формата', 'форматов') + '</span></div>' : '') + '<div class="wt-grid">' + tries.map(wtSection).join('') + '</div>';
    if (cat === 'all') h += '<div class="ws-h"><h2>Сборки</h2><span>Набор форматов одним нажатием</span></div><div class="ws-packs">' + PACKS.map(function (p) {
      return '<button class="ws-pack" style="--c:' + p.bg + '" data-act="page" data-id="pack" data-p="' + p.id + '">' + fan(p.items) + '<span class="t"><b>' + esc(p.name) + '</b><span>' + p.items.length + ' ' + plural(p.items.length, 'формат', 'формата', 'форматов') + ' · ' + byline(p.by) + '</span></span>' + I('right', 18, 'currentColor', 2) + '</button>';
    }).join('') + '</div>';
    h += ideas(cat, soon);
    if (!tries.length && !soon.length) h += '<p class="ws-empty">В этой категории пока пусто. Может быть, первым станет ваш формат.</p>';
    h += '<div class="ws-auth"><button data-act="page" data-id="author"><span class="ws-ai">' + I('plus', 22, 'currentColor', 2.2) + '</span><span><b>Стать автором</b><span>Черновик своего формата — на этом устройстве</span></span>' + I('right', 18, 'currentColor', 2) + '</button>' +
      '<button data-act="page" data-id="qr"><span class="ws-ai">' + I('qr', 22, 'currentColor', 2) + '</span><span><b>Добавить по QR</b><span>Как это будет работать на встрече</span></span>' + I('right', 18, 'currentColor', 2) + '</button></div>';
    return h + '<p class="ws-note">Сборки, идеи и авторы с пометкой «пример» придуманы, чтобы показать, как может выглядеть открытая Мастерская.</p>';
  }
  function pagePack(id) {
    var p = PACKS.filter(function (x) { return x.id === id; })[0]; if (!p) return titled('Сборка', '');
    var avail = p.items.filter(isLive), onN = avail.filter(function (k) { return H.status(k).wanted; }).length, soonN = p.items.length - avail.length;
    var lay = {}; avail.forEach(function (k) { lay[k] = true; });
    var rows = p.items.map(function (k) {
      return isLive(k) ? '<li class="ws-row"><button class="ws-open" ' + fmtOpen(k) + '>' + fcv(k) + '<span class="ws-t"><b>' + FMT[k].name + '</b><span>' + IDN[k].p + '</span></span></button>' + (H.status(k).wanted ? '<span class="ws-got">' + I('check', 16, 'currentColor', 2.6) + '<span>Стоит</span></span>' : '') + '</li>' : soonRow(k);
    }).join('');
    return shell('<div class="ws-phead" style="--c:' + p.bg + '">' + fan(p.items) + '<span>Сборка · ' + byline(p.by) + '</span><h1>' + esc(p.name) + '</h1><p>' + esc(p.desc) + '</p></div>' +
      '<div class="ws-h"><h2>Как изменится стих</h2></div><div class="ws-pad">' + lpv(lay) + '</div>' +
      '<div class="ws-h"><h2>В наборе</h2>' + (soonN ? '<span>' + soonN + ' из ' + p.items.length + ' — пока идеи</span>' : '') + '</div><ul class="ws-list">' + rows + '</ul>' + (soonN ? '<p class="ws-note">Форматы с кнопкой «Хочу» ещё не сделаны. Отметка сохраняется только на этом устройстве.</p>' : ''),
      { fix: (onN < avail.length ? '<button class="btn w" data-act="packadd" data-id="' + p.id + '">Подключить ' + (avail.length - onN) + ' ' + plural(avail.length - onN, 'формат', 'формата', 'форматов') + '</button>' : '<div class="pkdone">' + I('check', 18, 'currentColor', 2.4) + 'Всё доступное подключено</div>') });
  }
  /* Стать автором: три шага и черновик идеи, который остаётся на устройстве */
  function pageAuthor() {
    var d = ui.authorDraft;
    var steps = [['Опишите идею', 'Что формат добавит к стиху и кому он поможет. Это можно сделать уже сейчас, ниже.'], ['Соберите пакет', 'Данные с привязкой к стихам, обложка, источники и настройки. Приложение расставит пометки по местам.'], ['Проверка редакции', 'Планируется так: текст Писания не изменён, у фактов есть источники — и формат попадает в каталог.']];
    var h = '<div class="ws-phead author"><span>Мастерская · для авторов</span><h1>Стать автором</h1><p>Формат — это слой поверх текста: карта, игра, картины, план чтения. Сам текст формат не меняет.</p></div>' +
      '<ol class="ws-steps">' + steps.map(function (s, i) { return '<li><em>' + (i + 1) + '</em><span><b>' + s[0] + '</b><span>' + s[1] + '</span></span></li>'; }).join('') + '</ol>';
    if (d) h += '<div class="ws-h"><h2>Ваш черновик</h2><span>Только на этом устройстве</span></div><ul class="ws-list soon"><li class="ws-row"><span class="ws-open">' + '<span class="ws-cv soon" style="--c:#2F4F55">' + I('plus', 22) + '</span><span class="ws-t"><b>' + esc(d.name) + '</b><span>' + esc(d.what) + '</span><em>Ваш формат · так выглядела бы строка в каталоге</em></span></span></li></ul><p class="ws-note">Отправка на проверку появится вместе с открытой Мастерской. Черновик можно изменить ниже.</p>';
    h += '<form class="ws-form" onsubmit="return false"><label for="waName">Название формата</label><input id="waName" maxlength="40" placeholder="Например: Дороги апостолов" value="' + esc(d ? d.name : '') + '"><label for="waWhat">Что он добавит к тексту</label><textarea id="waWhat" rows="3" maxlength="140" placeholder="Например: у стихов о пути — значок с расстоянием и временем дороги">' + esc(d ? d.what : '') + '</textarea></form>';
    return shell(h, { fix: '<button class="btn w" data-wa="save">' + (d ? 'Обновить черновик' : 'Сохранить черновик') + '</button>' });
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-wa]'); if (!t) return;
    var n = document.getElementById('waName'), w = document.getElementById('waWhat');
    if (!n.value.trim() || !w.value.trim()) { toast('Заполните название и одну строку о формате'); (n.value.trim() ? w : n).focus(); return; }
    ui.authorDraft = { name: n.value.trim(), what: w.value.trim() }; saveUi(); render(); toast('Черновик сохранён на этом устройстве');
    var sc = app.querySelector('.screen .scroll'); if (sc) sc.scrollTo({ top: 260, behavior: 'smooth' });
  });
  // QR: камеры в прототипе нет — показываем, как это будет, и ведём в сборку
  function pageQR() {
    var cells = '', s = 7;
    for (var y = 0; y < 17; y++) for (var x = 0; x < 17; x++) { s = (s * 137 + 29) % 1009; var corner = (x < 5 && y < 5) || (x > 11 && y < 5) || (x < 5 && y > 11); if (!corner && s % 2) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>'; }
    [[0, 0], [12, 0], [0, 12]].forEach(function (c) { cells += '<path d="M' + c[0] + ' ' + c[1] + 'h5v5h-5zM' + (c[0] + 1) + ' ' + (c[1] + 1) + 'v3h3v-3zM' + (c[0] + 2) + ' ' + (c[1] + 2) + 'h1v1h-1z" fill-rule="evenodd"/>'; });
    return shell('<div class="ws-phead author"><span>Мастерская</span><h1>Добавить по QR</h1><p>Так это задумано: лидер показывает код на встрече, вы наводите камеру — и набор встаёт в приложение.</p></div><div class="ws-qr"><svg viewBox="-1 -1 19 19" role="img" aria-label="Пример QR-кода">' + cells + '</svg><span>Пример кода сборки «Молодёжка: старт»</span></div><p class="ws-note">В прототипе камера не включается, а код на картинке — пример. Саму сборку можно открыть кнопкой ниже.</p>',
      { fix: '<button class="btn w" data-act="page" data-id="pack" data-p="youth">Открыть эту сборку</button>' });
  }
  function fmtFind(q) {
    var all = Object.keys(IDN).map(function (k) { return [k, fmtIc(k), FMT[k].name, k === 'bsa.game' ? 'Игра · Команда BSA' : 'Официальный формат']; }).concat(SOON2.map(function (x) { return [x[0], x[0], SOONINFO[x[0]][0], 'Идея · скоро']; }))
      .concat(PACKS.map(function (p) { return ['pack:' + p.id, 'fws', p.name, 'Сборка · ' + p.by + (p.by === 'Команда BSA' ? '' : ' (пример)')]; }));
    return all.filter(function (x) { return x[2].toLowerCase().indexOf(q) >= 0; }).slice(0, 6).map(function (x) {
      var act = x[0].indexOf('pack:') === 0 ? 'data-act="page" data-id="pack" data-p="' + x[0].slice(5) + '"' : isLive(x[0]) ? fmtOpen(x[0]) : 'data-act="toast" data-msg="' + esc(soonMsg(x[2])) + '"';
      return '<button class="erow" ' + act + '><span class="evi">' + I(x[1], 20) + '</span><span class="t"><b>' + esc(x[2]) + '</b><span>' + esc(x[3]) + '</span></span></button>';
    });
  }
  /* ---------- Встреча: один стих (Ин 4:9) всё время на экране, слои приходят вокруг него ---------- */
  var onb = 0;
  var OB = [
    ['Библия.<br>Слово в слово.', 'Текст не меняется ни на букву. Всё остальное — рядом с ним.', 'Дальше'],
    ['Имена и места —<br>под пальцем', 'Подчёркнутое в тексте открывается одним нажатием.', 'Дальше'],
    ['Кто перед вами', 'Карточка человека: что о нём сказано в Писании и что известно из истории.', 'Дальше'],
    ['Где это было', 'Колодец Иакова у Сихаря: путь из Иудеи в Галилею шёл через Самарию.', 'Дальше'],
    ['Вопрос —<br>и ваш ответ', 'Без экзаменов и оценок. Выберите, что ближе вам.', 'Дальше'],
    ['Выберите слои', 'Любой можно убрать или вернуть позже. Текст останется.', 'Открыть приложение']
  ];
  var OBQ = { q: 'Что тебе легче: заговорить с незнакомцем или ждать, пока заговорят с тобой?', o: ['Заговорить', 'Подождать'], a: 'Женщина удивлена: «Иудеи с Самарянами не сообщаются» (4:9). Паломники из Галилеи шли через Самарию, и по дороге бывали стычки.', s: 'Иосиф Флавий, Иудейские древности 20.6.1' };
  function obSel() { return ui.onbSel || LIVE2.filter(function (x) { return H.on(x[0]); }).map(function (x) { return x[0]; }); }
  function obBuild(d) {
    var v = VERSE['JHN.4.9'], t = esc(v.t).replace('Женщина Самарянская', '<span class="ws-m ob-p">Женщина Самарянская</span>').replace('Самарянки?', '<span class="ws-m place ob-pl">Самарянки?</span>');
    var st = styleSet(4), pic = st && st.list.length ? (st.list.filter(function (s) { return s.id === 'anime'; })[0] || st.list[0]).image : 'assets/ill/jhn4-anime.webp';
    d.innerHTML = '<div class="ob-top"><button class="ob-aa" data-act="onbfs" aria-pressed="false" aria-label="Крупный текст">Аа</button><ol class="ob-dots" aria-hidden="true">' + OB.map(function () { return '<li></li>'; }).join('') + '</ol><button class="ob-skip" data-act="onb" data-id="skip">Пропустить</button></div>' +
      // мир вокруг стиха: картина главы сначала спит, и с каждым шагом в неё приходит цвет
      '<div class="ob-world" role="img" aria-label="Картина к главе 4: разговор у колодца"><img src="' + pic + '" alt="" data-inset="0.28,0.2" decoding="async"><img class="sleep" src="' + pic + '" alt="" data-inset="0.28,0.2" decoding="async"></div>' +
      '<div class="ob-stage"><div class="ob-art"><div class="ob-map"><img src="assets/map/flat/place-jacobs-well.webp" alt="Самария на карте, отмечен колодец Иакова"><span>Сихарь · колодец Иакова</span></div></div>' +
      '<div class="ob-verse"><span class="ob-eye"><img src="assets/brand/logo-mark.webp" alt="">Евангелие от Иоанна · глава 4</span><p><sup>4:9</sup>' + t + '<span class="ws-q ob-qm" aria-hidden="true">?</span></p></div>' +
      '<div class="ob-under"><div class="ob-person"><img src="assets/chars/samaritan-woman.webp" alt=""><span><b>Самарянка</b><span>Пришла к колодцу за водой и оставила водонос (4:7, 4:28)</span></span></div>' +
      '<div class="ob-q"><span class="ob-who">' + MASCOT(30) + 'Путеводитель спрашивает</span><p>' + OBQ.q + '</p><div>' + OBQ.o.map(function (o, i) { return '<button data-obq="' + i + '">' + o + '</button>'; }).join('') + '</div><p class="ob-a" aria-live="polite">' + OBQ.a + ' <em>' + OBQ.s + '</em></p></div>' +
      '<div class="ob-layers" role="group" aria-label="Слои">' + LIVE2.map(function (x) { return '<button data-act="onbsel" data-id="' + x[0] + '"><i>' + I(x[1], 20, 'currentColor', 1.9) + '</i><span>' + x[2] + '</span><em>' + I('check', 14, 'currentColor', 2.8) + '</em></button>'; }).join('') + '</div></div></div>' +
      '<div class="ob-foot"><div aria-live="polite"><h1></h1><p></p></div><button class="btn w ob-go" data-act="onb"></button></div>';
    // первый кадр: стих складывается слово в слово
    var line = d.querySelector('.ob-verse p'), n = 0;
    [].slice.call(line.childNodes).forEach(function (node) {
      if (node.nodeType === 1) { node.classList.add('ob-w'); node.style.setProperty('--i', n++); return; }
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (w) {
        if (!w) return; if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        var sp = document.createElement('span'); sp.className = 'ob-w'; sp.style.setProperty('--i', n++); sp.textContent = w; frag.appendChild(sp);
      });
      line.replaceChild(frag, node);
    });
    artScan(d);
  }
  // слой вырастает из своего слова в стихе
  function obGrow(d, word, box) {
    if (!box || !box.animate || reduced()) return;
    var w = d.querySelector(word).getClientRects()[0], r = box.getBoundingClientRect(); if (!w || !r.width) return;
    box.animate([{ opacity: 0, transform: 'translate(' + (w.left + w.width / 2 - r.left - r.width / 2) + 'px,' + (w.top + w.height / 2 - r.top - r.height / 2) + 'px) scale(.2)' }, { opacity: .15, offset: .4 }, { opacity: 1, transform: 'none' }], { duration: 450, delay: 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  }
  function showOnboarding() {
    var d = app.querySelector('.onb');
    if (!d) { d = document.createElement('div'); d.className = 'onb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Знакомство с BSA'); app.appendChild(d); }
    if (!d.querySelector('.ob-stage')) obBuild(d);
    var s = OB[onb], sel = obSel(), big = ui.fs >= 18;
    var ve = d.querySelector('.ob-verse'), was = d.dataset.step != null ? +d.dataset.step : -1, y0 = was >= 0 ? ve.getBoundingClientRect().top : null;
    d.dataset.step = onb;
    var layer = function (k, from) { return onb >= from && (onb < 5 || sel.indexOf(k) >= 0); };
    var on = { mark: layer('bsa.dossier', 1), place: layer('bsa.map', 1), person: layer('bsa.dossier', 2), map: layer('bsa.map', 3), quest: layer('bsa.research', 4), ill: layer('bsa.illustrations', 5) };
    Object.keys(on).forEach(function (k) { d.classList.toggle('has-' + k, on[k]); });
    d.querySelector('.ob-p').classList.toggle('on', on.mark); d.querySelector('.ob-pl').classList.toggle('on', on.place);
    d.classList.toggle('big', big);
    var aa = d.querySelector('.ob-aa'); aa.dataset.id = big ? '14' : '22'; aa.setAttribute('aria-pressed', big);
    [].forEach.call(d.querySelectorAll('.ob-dots li'), function (li, i) { li.className = i === onb ? 'on' : i < onb ? 'was' : ''; });
    [].forEach.call(d.querySelectorAll('.ob-layers button'), function (b) { var x = sel.indexOf(b.dataset.id) >= 0; b.classList.toggle('on', x); b.setAttribute('aria-pressed', x); });
    var h = d.querySelector('.ob-foot h1'), p = d.querySelector('.ob-foot p'), go = d.querySelector('.ob-go');
    h.innerHTML = s[0]; p.textContent = s[1]; go.textContent = s[2]; go.dataset.id = onb === 5 ? 'done' : 'next';
    var wrap = h.parentNode; wrap.classList.remove('ob-in'); void wrap.offsetWidth; wrap.classList.add('ob-in');
    // стих переезжает на новое место плавно: вокруг него приходят слои, а он остаётся
    d.querySelector('.ob-stage').scrollTop = 0;
    var dy = y0 == null ? 0 : y0 - ve.getBoundingClientRect().top;
    if (Math.abs(dy) > 2 && ve.animate && !reduced()) ve.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 420, easing: EASE_IN });
    if (was >= 0 && was < onb) {
      if (onb === 2 && on.person) obGrow(d, '.ob-p', d.querySelector('.ob-person'));
      if (onb === 3 && on.map) obGrow(d, '.ob-pl', d.querySelector('.ob-map'));
    }
    d.setAttribute('aria-label', 'Знакомство с BSA, шаг ' + (onb + 1) + ' из ' + OB.length);
    if (!d.contains(document.activeElement)) { d.tabIndex = -1; d.focus({ preventScroll: true }); }
  }
  // Ответ на вопрос прямо во встрече
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-obq]'); if (!t) return;
    var q = t.closest('.ob-q'); q.classList.add('answered');
    [].forEach.call(q.querySelectorAll('[data-obq]'), function (b) { var x = b === t; b.classList.toggle('on', x); b.setAttribute('aria-pressed', x); });
    var st = q.closest('.ob-stage'); setTimeout(function () { st.scrollTo({ top: st.scrollHeight, behavior: reduced() ? 'auto' : 'smooth' }); }, 60);
  });
  // Переход на главную без разрыва: копия встречи уходит поверх уже нарисованного экрана
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.onb [data-act="onb"]'); if (!t || t.dataset.id === 'next') return;
    var d = t.closest('.onb'), g = d.cloneNode(true); g.className = d.className + ' ob-ghost'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
    setTimeout(function () { app.appendChild(g); setTimeout(function () { g.remove(); }, 460); }, 0);
  }, true);
  document.addEventListener('keydown', function (e) {
    var d = app.querySelector('.onb:not(.ob-ghost)'); if (!d) return;
    if (e.key === 'Escape') { e.preventDefault(); d.querySelector('.ob-skip').click(); }
    else if (e.key === 'ArrowRight' && onb < OB.length - 1) { onb++; showOnboarding(); }
    else if (e.key === 'ArrowLeft' && onb > 0) { onb--; showOnboarding(); }
  });

  /* ---------- Мини-презентация: подсказки поверх настоящего интерфейса ---------- */
  var coach = null;
  function cfr(items) { return '<div class="cfr">' + items.map(function (x) { return '<span>' + (x[0].indexOf('<') === 0 ? '<i>' + x[0] + '</i>' : '<img src="' + x[0] + '" alt="">') + '<b>' + x[1] + '</b></span>'; }).join('') + '</div>'; }
  var COACH = [
    { sel: '.hm-fmt', t: 'Форматы этой главы. «Настроить» — включить или убрать в Мастерской.' },
    { t: 'В тексте нажимайте на подчёркнутые имена и места.', x: function () { return '<p class="cvs">' + esc(VERSE['JHN.4.5'].t).replace('Сихарь', '<span class="e place">Сихарь</span>') + '</p>'; } },
    { t: 'В читалке слои переключаются под обложкой главы.', x: function () { return cfr([[I('ftext', 26), 'Текст'], [I('fperson', 26), 'Персонажи'], [I('fmap', 26), 'Места'], [I('fill', 26), 'Картинки']]); } }
  ];
  function startCoach(then) { coach = { i: 0, then: then }; closeSheet(true); ui.stack = []; ui.tab = 'home'; render(); }
  function endCoach() { var t = coach && coach.then; coach = null; ui.coached = true; saveUi(); var d = app.querySelector('.coach'); if (d) d.remove(); if (t === 'read') goRead(1); else render(); }
  function coachDraw() {
    var s = COACH[coach.i], last = coach.i === COACH.length - 1, d = app.querySelector('.coach');
    if (!d) { d = document.createElement('div'); d.className = 'coach'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Знакомство с интерфейсом'); app.appendChild(d); }
    var sc = app.querySelector('.screen .scroll'), el = s.sel && app.querySelector(s.sel), a = app.getBoundingClientRect(), r = null;
    if (sc) sc.scrollTop = 0;
    d.innerHTML = '<div class="dim"></div><div class="hole"></div><div class="cc"><span class="cn">' + (coach.i + 1) + ' / ' + COACH.length + '</span><p>' + s.t + '</p>' + (s.x ? s.x() : '') + '<div class="cd">' + COACH.map(function (x, i) { return '<i class="' + (i === coach.i ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="cb"><button class="cskip" data-act="coach" data-id="skip">Пропустить</button><button class="cnext" data-act="coach" data-id="next">' + (last ? 'Готово' : 'Далее') + '</button></div></div>';
    var cc = d.querySelector('.cc'), hole = d.querySelector('.hole'), dim = d.querySelector('.dim'), ch = cc.offsetHeight + 12, top;
    if (el) {
      r = el.getBoundingClientRect();
      if (sc && !el.closest('.nav') && r.bottom > a.bottom - 84) { sc.scrollTop = Math.max(0, Math.min(r.bottom - a.bottom + 84, r.top - a.top - 70)); r = el.getBoundingClientRect(); }
      if (ch > a.height - r.bottom + a.top - 12 && ch > r.top - a.top - 12 && sc) { sc.scrollTop = Math.max(0, Math.min(ch - (a.bottom - r.bottom) , r.top - a.top - 70)); r = el.getBoundingClientRect(); }
      hole.style.cssText = 'left:' + (r.left - a.left - 6) + 'px;top:' + (r.top - a.top - 6) + 'px;width:' + (r.width + 12) + 'px;height:' + (r.height + 12) + 'px;border-radius:' + (el.closest('.nav') ? 30 : 22) + 'px';
      dim.hidden = true;
      top = a.bottom - r.bottom >= ch + 12 ? r.bottom - a.top + 18 : r.top - a.top - 18 - cc.offsetHeight;
      if (top < 12) top = 12;
    } else { hole.hidden = true; top = (a.height - cc.offsetHeight) / 2; }
    cc.style.top = top + 'px';
    d.querySelector('.cnext').focus({ preventScroll: true });
  }
  window.addEventListener('resize', function () { if (coach) coachDraw(); });

  /* ---------- Мастерская ---------- */
  var VITRINE = [];
  var vOpen = null;
  function wsMine() {
    var kvIn = H.status('bsa.keyverses').installed, ids = OFFICIAL.concat(kvIn ? ['bsa.keyverses'] : []).sort(function (a, b) { return (a === 'bsa.game') - (b === 'bsa.game'); });
    var onN = ids.filter(function (f) { return H.status(f).wanted; }).length;
    var rows = ids.map(function (fid) {
      var st = H.status(fid), blocked = !st.enabled && st.wanted;
      return '<li class="ws-row' + (st.wanted ? '' : ' off') + '"><button class="ws-open" ' + fmtOpen(fid) + '>' + fcv(fid) + '<span class="ws-t"><b>' + FMT[fid].name + '</b><span>' + esc(blocked ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : IDN[fid].p) + '</span></span></button><button class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '" aria-label="' + FMT[fid].name + '" data-act="fswitch" data-id="' + fid + '"></button></li>';
    }).join('');
    return '<section class="ws-demo mine" aria-label="Как выглядит стих с вашими форматами"><div class="ws-h"><h2>Ваш стих сейчас</h2><span>' + onN + ' ' + plural(onN, 'слой', 'слоя', 'слоёв') + '</span></div>' + lpv(lpOn()) + '</section>' +
      '<ul class="ws-list">' + rows + '</ul><button class="ws-cta" data-act="ws" data-id="shop">' + I('plus', 18, 'currentColor', 2.2) + 'Найти ещё в каталоге</button>';
  }
  function renderWorkshop() {
    var tab = ui.wsTab === 'mine' ? 'mine' : 'shop';
    return '<div class="screen ws"><div class="scroll"><header class="ws-head"><h1>Мастерская</h1><button data-act="search" aria-label="Поиск форматов, авторов и сборок">' + I('search', 19, 'currentColor', 2) + '</button></header>' +
      '<div class="ws-seg" role="tablist">' + [['shop', 'Каталог'], ['mine', 'Мои форматы']].map(function (x) { return '<button role="tab" aria-selected="' + (tab === x[0]) + '" class="' + (tab === x[0] ? 'on' : '') + '" data-act="ws" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (tab === 'mine' ? wsMine() : wsShop()) + '<div class="pad-nav"></div></div></div>';
  }
  var delArm = null;
  function fToggle(fid) { var on = !H.status(fid).wanted; setFormat(fid, on); wsLay = { fid: fid, t: Date.now() }; toast((on ? 'Включено: ' : 'Выключено: ') + FMT[fid].name); }
  function setFormat(fid, on) {
    try {
      if (!on) BSA.setEnabled(fid, false);
      else {
        if (!H.status(fid).installed) BSA.setInstalled(fid, true); ((H.man(fid) || {}).requires || []).forEach(function (d) { if (!H.status(d).wanted) BSA.setEnabled(d, true); }); BSA.setEnabled(fid, true); }
    } catch (x) { toast(x.message || String(x)); }
  }

