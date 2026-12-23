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
  /* Встреча, шаг 3 — выбор форматов */
  function onbPick() {
    var sel = ui.onbSel || LIVE2.filter(function (x) { return H.on(x[0]); }).map(function (x) { return x[0]; });
    return '<div class="opick">' + LIVE2.map(function (x) { var on = sel.indexOf(x[0]) >= 0; return '<button class="' + (on ? 'on' : '') + '" data-act="onbsel" data-id="' + x[0] + '" aria-pressed="' + on + '"><i>' + I(x[1], 24) + (on ? '<em>' + I('check', 12, 'currentColor', 3) + '</em>' : '') + '</i><span>' + x[2] + '</span></button>'; }).join('') + '</div>';
  }
  /* Профиль: мои форматы, сборки, авторы */
  function profMine() {
    var mine = LIVE2.filter(function (x) { return H.status(x[0]).wanted; });
    return '<div class="sec-h">Мои форматы <button data-act="ws" data-id="mine">Все</button></div><div class="flow3 pm"><div class="grid">' + mine.map(function (x) { return '<button class="ap" data-act="fmtopen" data-id="' + x[0] + '"><i>' + I(x[1], 23) + '</i><span>' + (SOFT[x[2]] || x[2]) + '</span></button>'; }).join('') +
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
    h += '<div class="foot"><span class="mono">0' + (onb + 1) + ' / 06</span><h1>' + foot[0] + '</h1><p>' + foot[1] + '</p><button class="btn w" style="height:56px;border-radius:28px;font-size:17px" data-act="onb" data-id="' + (onb === 5 ? 'done' : 'next') + '">' + foot[2] + '</button></div>';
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

