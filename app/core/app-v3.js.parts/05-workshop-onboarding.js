  /* ---------- Мастерская: каталог ---------- */
  var WSCAT = [['all', 'Все'], ['study', 'Изучение'], ['art', 'Иллюстрации'], ['maps', 'Карты'], ['games', 'Игры'], ['audio', 'Аудио'], ['make', 'Творчество']];
  var PACKS = [
    { id: 'youth', name: 'Молодёжка: старт', by: 'Лидер Артём', bg: '#3A5A2E', img: 'assets/home/guide.webp', items: ['bsa.research', 'bsa.map', 'bsa.dossier', 'fquiz'], desc: 'Набор для первой встречи молодёжной группы: план чтения, карта, люди и квиз на 10 минут.' },
    { id: 'deep', name: 'Глубже в текст', by: 'Мария С.', bg: '#2B3E5C', img: 'assets/home/chrono.webp', items: ['flex', 'fchrono', 'ftr', 'bsa.dossier'], desc: 'Для тех, кто читает медленно: оригинал, хронология, переводы рядом и люди главы.' },
    { id: 'kids', name: 'Читаем с детьми', by: 'Команда BSA', off: true, bg: '#5A3A4A', img: 'assets/home/verse.webp', items: ['bsa.illustrations', 'faudio', 'fcomic'], desc: 'Иллюстрации, чтение вслух и комиксы — чтобы глава запоминалась картинкой.' }
  ];
  var NEWW = [
    { k: 'bsa.illustrations', d: 'Картинка к каждой главе', ic: 'fill', name: 'Стили иллюстраций', by: 'Команда BSA', off: true, cat: 'art', meta: '★ 4,8', dl: '1,2 тыс.' },
    { k: 'bsa.keyverses', d: 'Главные стихи прямо в тексте', ic: 'star', name: 'Ключевые стихи', by: 'Команда BSA', off: true, cat: 'study', meta: 'Черновик' },
    { k: 'fchrono', d: 'Лента событий Евангелия', ic: 'fchrono', name: 'Хронология', by: 'Мария С.', cat: 'study', meta: 'ждут 1,2 тыс.' },
    { k: 'faudio', d: 'Глава голосом диктора', ic: 'faudio', name: 'Чтение вслух', by: 'Даниил К.', cat: 'audio', meta: 'ждут 890' },
    { k: 'bsa.map', d: 'Места и пути из текста', ic: 'fmap', name: 'Карта «Земля Евангелий»', by: 'Команда BSA', off: true, cat: 'maps', meta: '★ 4,9', dl: '2,4 тыс.' },
    { k: 'fquiz', d: 'Вопросы для встречи группы', ic: 'fquiz', name: 'Квиз для группы', by: 'Лидер Артём', cat: 'games', meta: 'ждут 410' },
    { k: 'fcards', d: 'Открытка со стихом за минуту', ic: 'fcards', name: 'Открытки со стихом', by: 'Аня Л.', cat: 'make', meta: 'ждут 260' }
  ];
  function fmtIc(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0] || SOON2.filter(function (x) { return x[0] === k; })[0]; return k === 'bsa.game' ? 'fgame' : !l ? 'plus' : l[0].indexOf('bsa.') === 0 ? l[1] : l[0]; }
  function fmtName(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0]; if (l) return l[2]; var s = SOON2.filter(function (x) { return x[0] === k; })[0]; return s ? s[1] : k; }
  function newRow(x) {
    var live = x.k.indexOf('bsa.') === 0, added = live && H.status(x.k).wanted;
    return '<div class="wit"' + (live ? ' role="button" tabindex="0" data-act="fmtopen" data-id="' + x.k + '"' : ' role="button" tabindex="0" data-act="toast" data-msg="' + esc(soonMsg(x.name)) + '"') + '><span class="li">' + I(x.ic, 21) + '</span><span class="t"><b>' + (x.off ? esc(x.name.replace(/\s+\S+$/, '')) + ' <span class="nw">' + esc(x.name.split(/\s+/).pop()) + '<span class="shield" title="Официальный формат">' + I('shield', 14, 'var(--lime)', 2) + '</span></span>' : esc(x.name)) + '</b><span class="d">' + esc(x.d || '') + '</span><span>' + esc(x.by + ' · ' + x.meta) + '</span></span>' +
      (live ? (added ? '<span class="inst">' + I('check', 15, 'currentColor', 2.6) + 'Установлен</span>' : '<button class="add" data-act="lswitch2" data-id="' + x.k + '">Добавить</button>') : '<button class="soonb" data-act="toast" data-msg="' + esc(soonMsg(x.name)) + '">Скоро</button>') + '</div>';
  }
  function wsShop() {
    var cat = ui.wsCat || 'all', list = NEWW.filter(function (x) { return cat === 'all' || x.cat === cat; });
    var live = list.filter(function (x) { return x.k.indexOf('bsa.') === 0; }), soon = list.filter(function (x) { return x.k.indexOf('bsa.') !== 0; });
    var feat = cat === 'all' || cat === 'games' ? '<button class="wfeat" data-act="fmtopen" data-id="bsa.game"><img src="formats/game/assets/cover.webp" alt="" loading="lazy"><span class="sh"></span><span class="t"><span class="k">Выбор редакции · 16+</span><b>Заместитель Пилата</b><span class="s">Кесария, 29 год. У каждого решения есть цена</span></span><span class="cta">Играть' + I('right', 16, 'currentColor', 2.4) + '</span></button>' : '';
    return '<div class="chips3" role="tablist" aria-label="Категории">' + WSCAT.map(function (c) { return '<button role="tab" class="' + (cat === c[0] ? 'on' : '') + '" data-act="wscat" data-id="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' + feat +
      '<div class="sh3"><b>Сборки</b><span>От лидеров и команды</span></div><div class="packs3">' + PACKS.map(function (p) {
        return '<button class="pack3" style="--pbg:' + p.bg + '" data-act="page" data-id="pack" data-p="' + p.id + '">' + (p.img ? '<img class="pim" src="' + p.img + '" alt="" loading="lazy">' : '') + '<span class="psh"></span><span class="ics">' + p.items.slice(0, 4).map(function (k) { return '<i>' + I(fmtIc(k), 17) + '</i>'; }).join('') + '</span><b>' + esc(p.name) + '</b><span>' + esc(p.by) + ' · ' + p.items.length + ' ' + plural(p.items.length, 'формат', 'формата', 'форматов') + '</span></button>';
      }).join('') + '</div>' +
      (live.length ? '<div class="sh3"><b>Доступно сейчас</b><span>' + live.length + '</span></div><div class="wlist">' + live.map(newRow).join('') + '</div>' : '') +
      (soon.length ? '<div class="sh3"><b>Скоро</b><span>Ждут читатели</span></div><div class="wlist soon">' + soon.map(newRow).join('') + '</div>' : '') +
      (!live.length && !soon.length ? '<div class="empty" style="padding:18px">В этой категории пока пусто</div>' : '') +
      '<div class="wauth"><button class="author3 main" data-act="page" data-id="author"><span class="li">' + I('plus', 26, 'currentColor', 2.2) + '</span><span class="t"><b>Стать автором</b><span>Сделать свой формат для BSA и поделиться им с читателями</span></span>' + I('right', 22, 'var(--ink)', 2.2) + '</button>' +
      '<button class="author3 qr" data-act="toast" data-msg="В полной версии: добавление формата по QR-коду."><span class="li">' + I('qr', 26, 'currentColor', 2) + '</span><span class="t"><b>Добавить по QR</b><span>Формат от лидера группы или друга</span></span>' + I('right', 22, 'var(--accent)', 2.2) + '</button></div>';
  }
  function pagePack(id) {
    var p = PACKS.filter(function (x) { return x.id === id; })[0]; if (!p) return titled('Сборка', '');
    var rows = p.items.map(function (k) { var live = k.indexOf('bsa.') === 0, st = live ? H.status(k) : null; return '<div class="wit"><span class="li">' + I(fmtIc(k), 21) + '</span><span class="t"><b>' + esc(fmtName(k)) + '</b><span>' + (live ? (st.wanted ? 'Подключён' : 'Официальный формат') : 'Идея · скоро') + '</span></span>' + (live ? (st.wanted ? I('check', 18, 'var(--lime)', 2.4) : '') : '') + '</div>'; }).join('');
    var avail = p.items.filter(function (k) { return k.indexOf('bsa.') === 0; }), onN = avail.filter(function (k) { return H.status(k).wanted; }).length, soonN = p.items.length - avail.length;
    return shell('<div class="pkhead" style="--pbg:' + p.bg + '">' + (p.img ? '<img class="pim" src="' + p.img + '" alt="">' : '') + '<span class="psh"></span><span class="ics">' + p.items.map(function (k) { return '<i>' + I(fmtIc(k), 22) + '</i>'; }).join('') + '</span><span class="mono">Сборка · ' + esc(p.by) + '</span><h1>' + esc(p.name) + '</h1><p>' + esc(p.desc) + '</p></div><div class="wlist" style="margin-top:6px">' + rows + '</div><p class="meta" style="margin:14px 20px">Идеи «скоро» подключатся сами, когда появятся в Мастерской.</p>',
      { fix: (onN < avail.length ? '<button class="btn w" data-act="packadd" data-id="' + p.id + '">Подключить ' + (avail.length - onN) + ' ' + plural(avail.length - onN, 'формат', 'формата', 'форматов') + '</button>' : '<div class="pkdone">' + I('check', 18, 'currentColor', 2.4) + 'Всё доступное подключено</div>') });
  }
  function pageAuthor() {
    return shell('<div class="pkhead" style="background:linear-gradient(160deg,color-mix(in srgb,var(--lime) 22%,var(--surface)),var(--ground) 92%)"><span class="ics"><i>' + I('plus', 22) + '</i></span><span class="mono">Мастерская · для авторов</span><h1>Стать автором</h1><p>Формат — это данные и логика поверх текста: карты, игры, иллюстрации, планы. Текст Писания формат не меняет.</p></div>' +
      '<ol class="steps3"><li><b>Идея</b><span>Опишите формат и кому он нужен.</span></li><li><b>Пакет</b><span>Соберите по контракту форматов: зоны, якоря на стихи, данные.</span></li><li><b>Проверка</b><span>Команда смотрит текст и источники, ставит значок доверия.</span></li><li><b>Публикация</b><span>Формат появляется в каталоге, его добавляют в сборки.</span></li></ol>',
      { fix: '<button class="btn w" data-act="toast" data-msg="В полной версии: кабинет автора.">Оставить заявку</button>' });
  }
  function fmtFind(q) {
    var all = LIVE2.map(function (x) { return [x[0], x[1], x[2], 'Официальный формат']; }).concat([['bsa.game', 'fgame', 'Заместитель Пилата', 'Игра · 16+']]).concat(SOON2.map(function (x) { return [x[0], x[0], x[1], 'Идея · скоро']; }))
      .concat(PACKS.map(function (p) { return ['pack:' + p.id, 'fws', p.name, 'Сборка · ' + p.by]; }));
    return all.filter(function (x) { return x[2].toLowerCase().indexOf(q) >= 0; }).slice(0, 6).map(function (x) {
      var act = x[0].indexOf('pack:') === 0 ? 'data-act="page" data-id="pack" data-p="' + x[0].slice(5) + '"' : x[0].indexOf('bsa.') === 0 ? 'data-act="fmtopen" data-id="' + x[0] + '"' : 'data-act="toast" data-msg="' + esc(soonMsg(x[2])) + '"';
      return '<button class="erow" ' + act + '><span class="evi">' + I(x[1], 20) + '</span><span class="t"><b>' + esc(x[2]) + '</b><span>' + esc(x[3]) + '</span></span></button>';
    });
  }
  /* Профиль: мои форматы, сборки, авторы */
  function profMine() {
    var mine = LIVE2.filter(function (x) { return H.status(x[0]).wanted; });
    return '<div class="sec-h">Мои форматы <button data-act="ws" data-id="mine">Все</button></div><div class="flow3 pm"><div class="grid">' + mine.map(function (x) { return '<button class="ap" data-act="fmtopen" data-id="' + x[0] + '"><i>' + I(x[1], 23) + '</i><span>' + (SOFT[x[2]] || x[2]) + '</span></button>'; }).join('') +
      '</div></div>' +
      '<div class="sec-h">Мои сборки</div><button class="card" style="width:calc(100% - 32px)" data-act="ws" data-id="shop"><span class="thumb" style="background:var(--surface-2)">' + I('fws', 24) + '</span><span class="t"><b style="font:700 15px var(--f)">Сборок пока нет</b><span class="meta">Готовые наборы форматов от лидеров</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<div class="sec-h">Авторы</div><div class="auths">' + [['B', 'Команда BSA', 'var(--lime)', 'var(--ground)'], ['М', 'Мария С.', '#2B3E5C', 'var(--ink)'], ['А', 'Лидер Артём', '#3A5A2E', 'var(--ink)']].map(function (a) { return '<span><i style="background:' + a[2] + ';color:' + a[3] + '">' + a[0] + '</i>' + a[1] + '</span>'; }).join('') + '</div>';
  }


  /* ---------- Встреча: два экрана. Один стих (Ин 4:7): 1) включаем форматы, 2) нажимаем на текст ---------- */
  var onb = 0, obCard = '', obPend = [], obT = [];
  var OB_FMT = [['bsa.map', 'Карта'], ['bsa.dossier', 'Персонажи'], ['bsa.research', 'Путе&shy;водитель'], ['bsa.illustrations', 'Иллю&shy;страции'], ['bsa.game', 'Игры']];
  var OB = [
    ['Подключайте <br>форматы', 'Форматы подключаются в Мастерской. Текст Библии не меняется.', 'Дальше'],
    ['Нажимайте <br>на текст', 'Подчёркнутые слова и кнопки открывают форматы.', 'Начать читать']
  ];
  // что открывает каждое слово и кнопка: формат, картинка, заголовок, строка
  var OB_CARD = {
    jesus: ['bsa.dossier', 'Иисус Христос', 'Утомившись от пути, сел у колодца (4:6)'],
    woman: ['bsa.dossier', 'Женщина из Самарии', 'Пришла к колодцу за водой (4:7)'],
    place: ['bsa.map', 'Самария', 'Через неё шёл путь из Иудеи в Галилею (4:3–4)'],
    ask: ['bsa.research', 'Почему эта просьба удивила женщину?', 'Путеводитель отвечает со ссылками на источники'],
    ill: ['bsa.illustrations', 'Иллюстрация к главе 4', 'Стиль меняется прямо на картинке'],
    game: ['bsa.game', 'Заместитель Пилата', 'Игра по мотивам · 16+']
  };
  function obSel() { return ui.onbSel || OB_FMT.map(function (x) { return x[0]; }).filter(function (f) { return H.status(f).wanted; }); }
  function obOn(f) { return obSel().indexOf(f) >= 0 && obPend.indexOf(f) < 0; }
  function obStop() { obT.forEach(clearTimeout); obT = []; obPend = []; }
  function obReset() { obStop(); onb = 0; obCard = ''; ui.onbSel = null; }
  function obLater(ms, fn) { obT.push(setTimeout(function () { if (app.querySelector('.onb:not(.ob-ghost)')) fn(); }, ms)); }
  // «палец»: кольцо на том, что сейчас будто бы нажали
  function obFinger(el) {
    var d = app.querySelector('.onb:not(.ob-ghost)'); if (!d || !el) return;
    var r = el.getBoundingClientRect(), a = d.getBoundingClientRect(), k = a.width / d.offsetWidth || 1, f = document.createElement('i');
    f.className = 'ob-finger'; f.setAttribute('aria-hidden', 'true'); f.style.left = (r.left + r.width / 2 - a.left) / k + 'px'; f.style.top = (r.top + r.height / 2 - a.top) / k + 'px';
    d.appendChild(f); setTimeout(function () { f.remove(); }, 700);
  }
  function obBuild(d) {
    var st = styleSet(4), pic = st && st.list.length ? (st.list.filter(function (s) { return s.id === 'anime'; })[0] || st.list[0]).image : 'assets/ill/jhn4-anime.webp';
    var w = function (k, cls, text) { return '<button class="ob-w ' + cls + '" data-act="onbtap" data-id="' + k + '">' + text + '</button>'; };
    var v = esc(VERSE['JHN.4.7'].t).replace('женщина', w('woman', 'per', 'женщина')).replace('Самарии', w('place', 'pl', 'Самарии')).replace('Иисус', w('jesus', 'per', 'Иисус'));
    d.innerHTML = '<div class="ob-top"><img class="ob-logo" src="assets/brand/logo-mark.webp" alt="BSA"><ol class="ob-dots" aria-hidden="true"><li></li><li></li></ol><button class="ob-skip" data-act="onb" data-id="skip">Пропустить</button></div>' +
      '<div class="ob-stage"><button class="ob-art" data-act="onbtap" data-id="ill" aria-label="Иллюстрация к главе 4"><img src="' + pic + '" alt=""></button>' +
      '<div class="ob-verse"><span class="ob-eye">Евангелие от Иоанна · глава 4</span><p><sup>4:7</sup>' + v + '<button class="ob-qm" data-act="onbtap" data-id="ask" aria-label="Вопрос к стиху">?</button></p>' +
      '<button class="ob-game" data-act="onbtap" data-id="game">' + I('game', 18, 'currentColor', 2) + 'Играть по мотивам</button></div>' +
      '<div class="ob-under"><div class="ob-fmts" role="group" aria-label="Форматы">' + OB_FMT.map(function (x) { return '<button role="switch" data-act="onbsel" data-id="' + x[0] + '"><span class="ob-ic">' + fthumb(x[0]) + '</span><span class="ob-nm">' + x[1] + '</span><i class="ob-sw" aria-hidden="true"></i></button>'; }).join('') + '</div>' +
      '<div class="ob-card" aria-live="polite"></div></div></div>' +
      '<div class="ob-foot"><div aria-live="polite"><h1></h1><p></p></div><button class="btn w ob-go" data-act="onb"></button></div>';
  }
  function obCardHtml(k) {
    var c = OB_CARD[k], pic = k === 'jesus' ? '<span class="ob-pic dos"><img src="assets/chars/jesus-christ.webp" alt=""></span>'
      : k === 'woman' ? '<span class="ob-pic wom"><img src="assets/chars/samaritan-woman.webp" alt=""></span>'
      : k === 'place' ? '<span class="ob-pic land">' + (window.BSA_LAND ? BSA_LAND.svg('region:samaria', { w: 96, h: 68 }).replace(/<rect[^>]*fill="url\([^>]*>/g, '') : '') + '</span>'
      : '<span class="ob-pic">' + fthumb(c[0]) + '</span>';
    return pic + '<span class="t"><b>' + esc(c[1]) + '</b><span>' + esc(c[2]) + '</span></span>';
  }
  // Состояние экрана: что включено, какой шаг, какая карточка
  function obSync(d) {
    var s = OB[onb];
    d.dataset.step = onb;
    OB_FMT.forEach(function (x) { d.classList.toggle('has-' + x[0].slice(4), obOn(x[0])); });
    [].forEach.call(d.querySelectorAll('.ob-fmts button'), function (b) { b.setAttribute('aria-checked', obOn(b.dataset.id)); b.tabIndex = onb ? -1 : 0; });
    [].forEach.call(d.querySelectorAll('[data-act="onbtap"]'), function (b) { var live = onb === 1 && obOn(OB_CARD[b.dataset.id][0]); b.disabled = !live; b.classList.toggle('on', onb === 1 && obCard === b.dataset.id); });
    [].forEach.call(d.querySelectorAll('.ob-dots li'), function (li, i) { li.className = i === onb ? 'on' : ''; });
    var card = d.querySelector('.ob-card'), show = onb === 1 && obCard && obOn(OB_CARD[obCard][0]);
    if (show && card.dataset.k !== obCard) { card.dataset.k = obCard; card.innerHTML = obCardHtml(obCard); if (card.animate && !reduced()) card.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE_IN }); }
    var none = onb === 1 && !OB_FMT.some(function (x) { return obOn(x[0]); });
    if (none) { card.dataset.k = ''; card.textContent = 'Форматы выключены — остаётся только текст. Включить их можно в Мастерской.'; }
    card.classList.toggle('none', none); card.classList.toggle('show', !!show || none);
    var h = d.querySelector('.ob-foot h1'), go = d.querySelector('.ob-go');
    if (go.dataset.id !== (onb ? 'done' : 'next')) {
      h.innerHTML = s[0]; d.querySelector('.ob-foot p').textContent = s[1]; go.textContent = s[2]; go.dataset.id = onb ? 'done' : 'next';
      var wrap = h.parentNode; wrap.classList.remove('ob-in'); void wrap.offsetWidth; wrap.classList.add('ob-in');
    }
    d.setAttribute('aria-label', 'Знакомство с BSA, экран ' + (onb + 1) + ' из 2');
  }
  // Показ без слов: на первом экране сами включаются два формата, на втором сама открывается первая карточка
  function obDemo(d) {
    obStop();
    if (onb === 0) {
      if (ui.onbSel || reduced()) return;
      obPend = ['bsa.map', 'bsa.illustrations'].filter(function (f) { return obSel().indexOf(f) >= 0; });
      obPend.slice().forEach(function (f, i) {
        obLater(900 + i * 900, function () { obFinger(d.querySelector('.ob-fmts [data-id="' + f + '"] .ob-sw')); });
        obLater(1150 + i * 900, function () { obPend.splice(obPend.indexOf(f), 1); obSync(app.querySelector('.onb:not(.ob-ghost)')); });
      });
      return;
    }
    var k = ['jesus', 'place', 'ask', 'ill', 'game'].filter(function (x) { return obOn(OB_CARD[x][0]); })[0];
    if (!k || obCard) return;
    if (reduced()) { obCard = k; return; }
    obLater(900, function () { obFinger(app.querySelector('.onb:not(.ob-ghost) [data-act="onbtap"][data-id="' + k + '"]')); });
    obLater(1200, function () { obCard = k; obSync(app.querySelector('.onb:not(.ob-ghost)')); });
  }
  function showOnboarding() {
    var d = app.querySelector('.onb:not(.ob-ghost)'), fresh = !d;
    if (fresh) { d = document.createElement('div'); d.className = 'onb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); obBuild(d); app.appendChild(d); }
    if (fresh || +d.dataset.step !== onb) { d.dataset.step = onb; obDemo(d); }
    obSync(d);
    if (!d.contains(document.activeElement)) { d.tabIndex = -1; d.focus({ preventScroll: true }); }
  }
  // Переключатель на первом экране и нажатие на слово на втором
  function obToggle(id) {
    var sel = obSel().slice(), k = sel.indexOf(id), was = obPend.indexOf(id) >= 0;
    obStop();
    if (!was) { if (k >= 0) sel.splice(k, 1); else sel.push(id); }  // пока идёт показ, нажатие на «ещё не включённый» просто включает его
    ui.onbSel = sel; showOnboarding();
  }
  function obTap(k) { obStop(); obCard = k; showOnboarding(); }
  // Конец встречи: выбор форматов сохраняется, экран мягко гаснет поверх приложения
  function obFinish(read) {
    var d = app.querySelector('.onb:not(.ob-ghost)'), sel = ui.onbSel;
    if (sel) OB_FMT.forEach(function (x) { var on = sel.indexOf(x[0]) >= 0; if (H.status(x[0]).wanted !== on) setFormat(x[0], on); });
    obReset(); ui.onboarded = true; saveUi();
    if (d) d.remove();
    if (read) goRead(1); else render();
    if (d && !reduced()) { d.className += ' ob-ghost'; d.setAttribute('aria-hidden', 'true'); d.inert = true; app.appendChild(d); setTimeout(function () { d.remove(); }, 340); }
  }
  document.addEventListener('keydown', function (e) {
    var d = app.querySelector('.onb:not(.ob-ghost)'); if (d && e.key === 'Escape') { e.preventDefault(); obFinish(false); }
  });

  /* ---------- Мастерская ---------- */
  var VITRINE = [
    { id: 'styles', name: 'Стили иллюстраций', desc: 'Одна сцена главы в четырёх мирах', long: 'Каждая глава получает обложку-иллюстрацию. Стиль меняется прямо на обложке: Кибердревность, Аниме, Динотопия или Кубический мир.', by: 'Команда BSA', off: true, rating: '4,8', votes: 210, dl: '1,2 тыс.', fid: 'bsa.illustrations' },
    { id: 'chrono', name: 'Хронология', desc: 'События Евангелий на одной линии', long: 'События четырёх Евангелий на одной линии времени: что было раньше, что позже и где.', by: 'Мария С.', rating: '4,6', votes: 48, dl: '340', icon: 'line', bg: 'linear-gradient(135deg,#2B3E5C,#1E2A2F)' },
    { id: 'audio', name: 'Чтение вслух', desc: 'Глава голосом, текст подсвечивается', long: 'Глава читается голосом, а текст подсвечивается по ходу чтения.', by: 'Даниил К.', rating: '4,7', votes: 96, dl: '890', icon: 'wave', bg: 'linear-gradient(135deg,#4A2F55,#1E2A2F)' }
  ];
  var vOpen = null;
  function split4() { return '<span class="split">' + ['anime', 'cube', 'lowpoly', 'dino'].map(function (k) { return '<img loading="lazy" decoding="async" src="assets/ill/jhn4-' + k + '.webp" alt="">'; }).join('') + '</span>'; }
  function vmeta(x) { return '<span class="vmeta"><span class="by"><span class="b' + (x.off ? '' : ' c') + '">' + (x.off ? 'B' : '') + '</span>' + esc(x.by) + '</span><span>' + starIc(12) + x.rating + '</span><span>' + I('dl', 12, 'var(--muted)', 2.2) + x.dl + '</span><span class="exm">Пример</span></span>'; }
  function renderWorkshop() {
    var h = '<div class="screen"><div class="scroll"><h1 class="ptitle">Мастерская</h1><button class="wsearch" data-act="search">' + I('search', 17, 'currentColor', 2) + 'Форматы, авторы, сборки</button><div class="seg" role="tablist"><button role="tab" class="' + (ui.wsTab === 'mine' ? 'on' : '') + '" data-act="ws" data-id="mine">Мои форматы</button><button role="tab" class="' + (ui.wsTab === 'shop' ? 'on' : '') + '" data-act="ws" data-id="shop">Каталог</button></div>';
    if (ui.wsTab === 'mine') {
      var kvIn = H.status('bsa.keyverses').installed;
      h += '<p class="meta wcnt">' + 'Включено ' + OFFICIAL.concat(kvIn ? ['bsa.keyverses'] : []).filter(function (f) { return H.status(f).wanted; }).length + ' · в каталоге ' + (LIVE2.length + SOON2.length + 1) + '</p><ul class="list">' + OFFICIAL.concat(kvIn ? ['bsa.keyverses'] : []).sort(function (a, b) { return (a === 'bsa.game') - (b === 'bsa.game'); }).map(function (fid) {
        var st = H.status(fid), f = FMT[fid];
        var blocked = !st.enabled && st.wanted;
        return (fid === 'bsa.game' ? '<li class="lsub">Игры</li>' : '') + '<li><div class="frow"><button style="display:contents;text-align:left" data-act="page" data-id="format" data-p="' + fid + '"><span class="thumb">' + fthumb(fid) + '</span><span class="t"><b>' + f.name + '</b><span class="s">' + esc(blocked ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span></button><button class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '" aria-label="' + f.name + '" data-act="fswitch" data-id="' + fid + '"></button></div></li>';
      }).join('') + '</ul>';
    } else h += wsShop();
    return h + '<div class="pad-nav"></div></div></div>';
  }
  var delArm = null;
  function fToggle(fid) { var on = !H.status(fid).wanted; setFormat(fid, on); toast((on ? 'Включено: ' : 'Выключено: ') + FMT[fid].name); }
  function setFormat(fid, on) {
    try {
      if (!on) BSA.setEnabled(fid, false);
      else {
        if (!H.status(fid).installed) BSA.setInstalled(fid, true); ((H.man(fid) || {}).requires || []).forEach(function (d) { if (!H.status(d).wanted) BSA.setEnabled(d, true); }); BSA.setEnabled(fid, true); }
    } catch (x) { toast(x.message || String(x)); }
  }

