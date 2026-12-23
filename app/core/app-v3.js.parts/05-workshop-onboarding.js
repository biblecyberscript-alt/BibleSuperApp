  /* ---------- Мастерская: магазин форматов ---------- */
  var WSCAT = [['all', 'Все'], ['study', 'Изучение'], ['art', 'Иллюстрации'], ['maps', 'Карты'], ['games', 'Игры'], ['audio', 'Аудио'], ['make', 'Творчество']];
  // Паспорт каждого живого формата: цвет, обещание одной строкой, размер его файлов в прототипе
  var IDN = {
    'bsa.illustrations': { c: '#8A5A2B', p: 'Каждая глава — картиной в нескольких стилях', size: '18 МБ', cat: 'art' },
    'bsa.map': { c: '#245A6E', p: 'Места и пути из текста на одной карте', size: '5 МБ', cat: 'maps' },
    'bsa.dossier': { c: '#4A3F78', p: 'Кто перед вами и с кем связан', size: '6 МБ', cat: 'study' },
    'bsa.research': { c: '#1F5A4C', p: 'Вопросы и исторический контекст по ходу главы', size: '1 МБ', cat: 'study' },
    'bsa.keyverses': { c: '#6E5720', p: 'Главные стихи глав отмечены прямо в тексте', size: '12 КБ', cat: 'study' },
    'bsa.game': { c: '#5C2024', p: 'День в Кесарии: у каждого решения есть цена', size: '3 МБ', cat: 'games' }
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
    if (r && id === 'JHN.4.9') x += '<span class="ws-chip wide' + lpFresh('bsa.research') + '"><i>' + I('q', 14, 'currentColor', 2) + '</i>Что тебе легче: заговорить с незнакомцем или подождать?</span>';
    if (kv) x += '<span class="ws-chip' + lpFresh('bsa.keyverses') + '"><i>' + I('star', 14, 'currentColor', 2) + '</i>' + (opt.verse === 'JHN.4.14' ? 'Ключевой стих' : 'Ключевые стихи главы: 4:14, 4:24') + '</span>';
    if (gm) x += '<span class="ws-chip wide' + lpFresh('bsa.game') + '"><i>' + I('game', 14, 'currentColor', 2) + '</i>Игра «Заместитель Пилата»: эта сцена со стороны прокуратора</span>';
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
  function soonRow(k) {
    var s = SOONINFO[k];
    return '<li class="ws-row"><button class="ws-open" data-act="toast" data-msg="' + esc(soonMsg(s[0])) + '">' + fcv(k) + '<span class="ws-t"><b>' + s[0] + '</b><span>' + s[1] + '</span><em>' + s[2] + '</em></span></button><span class="ws-later">Скоро</span></li>';
  }
  function fan(items) { return '<span class="ws-fan">' + items.slice(0, 4).map(function (k) { return fcv(k, 'mini'); }).join('') + '</span>'; }
  function wsShop() {
    var cat = ui.wsCat || 'all';
    var live = Object.keys(IDN).filter(function (k) { return cat === 'all' || IDN[k].cat === cat; });
    var soon = SOON2.map(function (x) { return x[0]; }).filter(function (k) { return cat === 'all' || SOONINFO[k][3] === cat; });
    var h = '<div class="ws-cats" role="group" aria-label="Категории">' + WSCAT.map(function (c) { return '<button class="' + (cat === c[0] ? 'on' : '') + '" aria-pressed="' + (cat === c[0]) + '" data-act="wscat" data-id="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    if (cat === 'all' || cat === 'games') h += '<button class="ws-feat" ' + fmtOpen('bsa.game') + '>' + fcv('bsa.game', 'big') + '<span class="ws-ft"><em>Формат недели · игра по Ин 18 · 16+</em><b>Заместитель Пилата</b><span>' + IDN['bsa.game'].p + '</span></span></button>';
    if (cat === 'all') h += wsDemo() + '<div class="ws-h"><h2>Сборки</h2><span>Набор форматов одним нажатием</span></div><div class="ws-packs">' + PACKS.map(function (p) {
      return '<button class="ws-pack" style="--c:' + p.bg + '" data-act="page" data-id="pack" data-p="' + p.id + '">' + fan(p.items) + '<b>' + esc(p.name) + '</b><span>' + esc(p.by) + ' · ' + p.items.length + ' ' + plural(p.items.length, 'формат', 'формата', 'форматов') + '</span></button>';
    }).join('') + '</div>';
    if (live.length) h += '<div class="ws-h"><h2>Доступно сейчас</h2><span>' + live.length + '</span></div><ul class="ws-list">' + live.map(wsRow).join('') + '</ul>';
    if (soon.length) h += '<div class="ws-h"><h2>Скоро</h2><span>' + soon.length + ' ' + plural(soon.length, 'идея', 'идеи', 'идей') + ' сообщества</span></div><ul class="ws-list soon">' + soon.map(soonRow).join('') + '</ul>';
    if (!live.length && !soon.length) h += '<p class="ws-empty">В этой категории пока пусто. Может быть, первым станет ваш формат.</p>';
    h += '<div class="ws-auth"><button data-act="page" data-id="author"><span class="ws-ai">' + I('plus', 22, 'currentColor', 2.2) + '</span><span><b>Стать автором</b><span>Свой формат для BSA — в три шага</span></span>' + I('right', 18, 'currentColor', 2) + '</button>' +
      '<button data-act="page" data-id="qr"><span class="ws-ai">' + I('qr', 22, 'currentColor', 2) + '</span><span><b>Добавить по QR</b><span>Сборка от лидера группы или друга</span></span>' + I('right', 18, 'currentColor', 2) + '</button></div>';
    return h + '<p class="ws-note">Авторы, сборки и идеи «скоро» показаны как пример: так будет выглядеть открытая Мастерская.</p>';
  }
  function pagePack(id) {
    var p = PACKS.filter(function (x) { return x.id === id; })[0]; if (!p) return titled('Сборка', '');
    var avail = p.items.filter(isLive), onN = avail.filter(function (k) { return H.status(k).wanted; }).length, soonN = p.items.length - avail.length;
    var lay = {}; avail.forEach(function (k) { lay[k] = true; });
    var rows = p.items.map(function (k) {
      return isLive(k) ? '<li class="ws-row"><button class="ws-open" ' + fmtOpen(k) + '>' + fcv(k) + '<span class="ws-t"><b>' + FMT[k].name + '</b><span>' + IDN[k].p + '</span></span></button>' + (H.status(k).wanted ? '<span class="ws-got">' + I('check', 16, 'currentColor', 2.6) + '<span>Стоит</span></span>' : '') + '</li>' : soonRow(k);
    }).join('');
    return shell('<div class="ws-phead" style="--c:' + p.bg + '">' + fan(p.items) + '<span>Сборка · ' + esc(p.by) + '</span><h1>' + esc(p.name) + '</h1><p>' + esc(p.desc) + '</p></div>' +
      '<div class="ws-h"><h2>Как изменится стих</h2></div><div class="ws-pad">' + lpv(lay) + '</div>' +
      '<div class="ws-h"><h2>В наборе</h2>' + (soonN ? '<span>' + soonN + ' ' + plural(soonN, 'формат', 'формата', 'форматов') + ' — скоро</span>' : '') + '</div><ul class="ws-list">' + rows + '</ul>' + (soonN ? '<p class="ws-note">Форматы «скоро» добавятся в набор, когда выйдут.</p>' : ''),
      { fix: (onN < avail.length ? '<button class="btn w" data-act="packadd" data-id="' + p.id + '">Подключить ' + (avail.length - onN) + ' ' + plural(avail.length - onN, 'формат', 'формата', 'форматов') + '</button>' : '<div class="pkdone">' + I('check', 18, 'currentColor', 2.4) + 'Всё доступное подключено</div>') });
  }
  /* Стать автором: три шага и черновик идеи, который остаётся на устройстве */
  function pageAuthor() {
    var d = ui.authorDraft;
    var steps = [['Опишите идею', 'Что формат добавит к стиху и кому он поможет. Достаточно двух строк.'], ['Соберите пакет', 'Данные с привязкой к стихам, обложка, источники и настройки. Приложение само расставит пометки по местам.'], ['Пройдите проверку', 'Редакция смотрит, что текст Писания не изменён, а у фактов есть источники. После этого формат появляется в каталоге.']];
    var h = '<div class="ws-phead author"><span>Мастерская · для авторов</span><h1>Стать автором</h1><p>Формат — это слой поверх текста: карта, игра, картины, план чтения. Сам текст формат не меняет.</p></div>' +
      '<ol class="ws-steps">' + steps.map(function (s, i) { return '<li><em>' + (i + 1) + '</em><span><b>' + s[0] + '</b><span>' + s[1] + '</span></span></li>'; }).join('') + '</ol>';
    if (d) h += '<div class="ws-h"><h2>Ваш черновик</h2><span>Только на этом устройстве</span></div><ul class="ws-list soon"><li class="ws-row"><span class="ws-open">' + '<span class="ws-cv soon" style="--c:#2F4F55">' + I('plus', 22) + '</span><span class="ws-t"><b>' + esc(d.name) + '</b><span>' + esc(d.what) + '</span><em>Ваш формат · так он будет виден в каталоге</em></span></span></li></ul><p class="ws-note">Отправка на проверку появится вместе с открытой Мастерской. Черновик можно изменить ниже.</p>';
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
    return shell('<div class="ws-phead author"><span>Мастерская</span><h1>Добавить по QR</h1><p>Лидер показывает код на встрече, вы наводите камеру — и весь набор встаёт в приложение.</p></div><div class="ws-qr"><svg viewBox="-1 -1 19 19" role="img" aria-label="Пример QR-кода">' + cells + '</svg><span>Пример кода сборки «Молодёжка: старт»</span></div><p class="ws-note">Камера в прототипе не включается.</p>',
      { fix: '<button class="btn w" data-act="page" data-id="pack" data-p="youth">Открыть эту сборку</button>' });
  }
  function fmtFind(q) {
    var all = Object.keys(IDN).map(function (k) { return [k, fmtIc(k), FMT[k].name, k === 'bsa.game' ? 'Игра · Команда BSA' : 'Официальный формат']; }).concat(SOON2.map(function (x) { return [x[0], x[0], SOONINFO[x[0]][0], 'Идея · скоро']; }))
      .concat(PACKS.map(function (p) { return ['pack:' + p.id, 'fws', p.name, 'Сборка · ' + p.by]; }));
    return all.filter(function (x) { return x[2].toLowerCase().indexOf(q) >= 0; }).slice(0, 6).map(function (x) {
      var act = x[0].indexOf('pack:') === 0 ? 'data-act="page" data-id="pack" data-p="' + x[0].slice(5) + '"' : isLive(x[0]) ? fmtOpen(x[0]) : 'data-act="toast" data-msg="' + esc(soonMsg(x[2])) + '"';
      return '<button class="erow" ' + act + '><span class="evi">' + I(x[1], 20) + '</span><span class="t"><b>' + esc(x[2]) + '</b><span>' + esc(x[3]) + '</span></span></button>';
    });
  }
  /* Встреча, шаг 3 — выбор форматов */
  function onbPick() {
    var sel = ui.onbSel || LIVE2.filter(function (x) { return H.on(x[0]); }).map(function (x) { return x[0]; });
    return '<div class="opick">' + LIVE2.map(function (x) { var on = sel.indexOf(x[0]) >= 0; return '<button class="' + (on ? 'on' : '') + '" data-act="onbsel" data-id="' + x[0] + '" aria-pressed="' + on + '"><i>' + I(x[1], 24) + (on ? '<em>' + I('check', 12, 'currentColor', 3) + '</em>' : '') + '</i><span>' + x[2] + '</span></button>'; }).join('') + '</div>';
  }
  /* Профиль: мои форматы, сборки, авторы */
  function profMine() {
    var mine = LIVE2.filter(function (x) { return H.status(x[0]).wanted; });
    return '<div class="sec-h">Мои форматы <button data-act="ws" data-id="mine">Все</button></div><div class="flow3 pm"><div class="grid">' + mine.map(function (x) { return '<button class="ap" data-act="fmtopen" data-id="' + x[0] + '"><i>' + I(x[1], 23) + '</i><span>' + x[2] + '</span></button>'; }).join('') +
      '</div></div>' +
      '<div class="sec-h">Мои сборки</div><button class="card" style="width:calc(100% - 32px)" data-act="ws" data-id="shop"><span class="thumb" style="background:var(--surface-2)">' + I('fws', 24) + '</span><span class="t"><b style="font:700 15px var(--f)">Сборок пока нет</b><span class="meta">Готовые наборы форматов от лидеров</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<div class="sec-h">Авторы</div><div class="auths">' + [['B', 'Команда BSA', 'var(--lime)', 'var(--ground)'], ['М', 'Мария С.', '#2B3E5C', 'var(--ink)'], ['А', 'Лидер Артём', '#3A5A2E', 'var(--ink)']].map(function (a) { return '<span><i style="background:' + a[2] + ';color:' + a[3] + '">' + a[0] + '</i>' + a[1] + '</span>'; }).join('') + '</div>';
  }


  /* ---------- Встреча (5 шагов) ---------- */
  var onb = 0;
  function showOnboarding() {
    var d = app.querySelector('.onb'); if (!d) { d = document.createElement('div'); d.className = 'onb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Знакомство с BSA'); app.appendChild(d); }
    var v9 = VERSE['JHN.4.9'].t, plain = '<sup class="mono" style="letter-spacing:0;margin-right:6px">4:9</sup>' + esc(v9);
    var marked = '<sup class="mono" style="letter-spacing:0;margin-right:6px">4:9</sup><span class="e person">Женщина Самарянская</span> говорит Ему: как ты, будучи Иудей, просишь пить у меня, Самарянки? ибо Иудеи с Самарянами не сообщаются.';
    var foot = [['Библия.<br>Слово в слово.', 'Текст не меняется. Всё остальное — рядом с ним.', 'Дальше'], ['Текст раскрывается<br>нажатием', 'Имена и места подчёркнуты. Вопросы — на поле справа.', 'Дальше'], ['Форматы —<br>как приложения', 'Карта, персонажи, путеводитель, иллюстрации, игра — это форматы. Их ставят из Мастерской и убирают одним нажатием.', 'Дальше'], ['Форматы<br>работают вместе', 'Одно нажатие на место в тексте — и карта покажет его, персонажи — кто там был, путеводитель — что важно знать.', 'Дальше'], ['Что интересно?', 'Отметьте форматы — их можно поменять в любой момент. Новые приходят из Мастерской.', 'Дальше'], ['Размер текста', 'Выберите, как удобнее читать. Позже это меняется в «Слоях» и в Профиле.', 'Начать читать']][onb];
    var h = (onb === 0 ? '<img class="logo" src="assets/brand/logo-mark.webp" alt="BSA">' : '') + '<button class="skip" data-act="onb" data-id="skip">Пропустить</button>';
    if (onb === 0) h += '<p class="verse" style="margin:0"><span>' + plain + '</span></p>';
    if (onb === 1) h += '<div class="verse" style="top:150px"><p style="margin:0;flex:1">' + marked + '</p><span style="flex:none;color:var(--ink)">' + I('q', 22) + '</span></div><div class="bubble"><span style="font:500 16px/1.4 var(--f)">Почему иудеи с самарянами не сообщались?</span><span class="btn sm" style="align-self:flex-start;background:var(--ink);color:var(--ground)">Узнать</span></div>';
    if (onb === 2) h += '<div class="opick st">' + LIVE2.concat([['bsa.game', 'fgame', 'Игра']]).map(function (x) { return '<div><i>' + I(x[1], 24) + '</i><span>' + x[2] + '</span></div>'; }).join('') + '<div><i>' + I('fws', 24) + '</i><span>Мастерская</span></div></div>';
    if (onb === 3) h += '<p class="verse" style="margin:0;top:120px"><span><sup class="mono" style="letter-spacing:0;margin-right:6px">4:5</sup>' + esc(VERSE['JHN.4.5'].t).replace('Сихарь', '<span class="e place">Сихарь</span>') + '</span></p><div class="orows">' + [['fmap', 'Карта', 'где это'], ['fperson', 'Персонажи', 'кто там был'], ['fguide', 'Путеводитель', 'что важно знать']].map(function (x) { return '<div><i>' + I(x[0], 22) + '</i><span><b>' + x[1] + '</b> — ' + x[2] + '</span></div>'; }).join('') + '</div>';
    if (onb === 4) h += onbPick();
    if (onb === 5) h += '<div class="osz"><p style="font-size:' + (ui.fs >= 18 ? 18 : 14) + 'px"><sup class="mono">1:1</sup>' + esc(VERSE['JHN.1.1'] ? VERSE['JHN.1.1'].t : 'В начале было Слово, и Слово было у Бога, и Слово было Бог.') + '</p><div>' + [[14, 'Обычный', 14], [22, 'Крупный', 20]].map(function (o) { var on = (o[0] === 22) === (ui.fs >= 18); return '<button class="' + (on ? 'on' : '') + '" data-act="onbfs" data-id="' + o[0] + '" aria-pressed="' + on + '"><b style="font-size:' + o[2] + 'px">Аа</b><span>' + o[1] + '</span></button>'; }).join('') + '</div></div>';
    h += '<div class="foot"><span class="mono num">0' + (onb + 1) + ' / 06</span><h1>' + foot[0] + '</h1><p>' + foot[1] + '</p><button class="btn w" style="height:56px;border-radius:28px;font-size:16px" data-act="onb" data-id="' + (onb === 5 ? 'done' : 'next') + '">' + foot[2] + '</button></div>';
    d.innerHTML = h;
  }

  /* ---------- Мини-презентация: подсказки поверх настоящего интерфейса ---------- */
  var coach = null;
  function cfr(items) { return '<div class="cfr">' + items.map(function (x) { return '<span>' + (x[0].indexOf('<') === 0 ? '<i>' + x[0] + '</i>' : '<img src="' + x[0] + '" alt="">') + '<b>' + x[1] + '</b></span>'; }).join('') + '</div>'; }
  var COACH = [
    { sel: '.hplus', t: 'Круг «+» — добавить новые форматы. Мастерская внизу: все форматы, включить или убрать одним нажатием.' },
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

