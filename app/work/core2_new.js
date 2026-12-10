  /* ---------- Бриф ядра v2 (2026-11-28): масштаб экосистемы — лаунчер форматов, баннеры, лента читалки, каталог ---------- */
  // Живые форматы лаунчера и ~15 идей «скоро» (демо-каталог без пакетов; список ждёт утверждения Самуила)
  var LIVE2 = [['bsa.map', 'fmap', 'Карта'], ['bsa.dossier', 'fperson', 'Персонажи'], ['bsa.research', 'fguide', 'Путеводитель'], ['bsa.illustrations', 'fill', 'Иллюстрации']];
  var SOON2 = [['faudio', 'Вслух'], ['fchrono', 'Хронология'], ['flex', 'Оригинал'], ['fmusic', 'Музыка'], ['fquiz', 'Квиз'], ['fnotes', 'Заметки'], ['fcards', 'Открытки'], ['ffeast', 'Праздники'], ['ftree', 'Родословие'], ['ftr', 'Переводы'], ['fpod', 'Подкаст'], ['ffriend', 'Вдвоём'], ['fjournal', 'Дневник'], ['fcomic', 'Комиксы'], ['fmem', 'Запомнить']];
  function soonMsg(n) { return '«' + n + '» — идея формата. Появится в Мастерской'; }
  function fold() { return '<i class="fold"><b></b><b></b><b></b><b></b></i>'; }
  function launcher() {
    var ed = ui.hedit, edMsg = ' data-act="toast" data-msg="Перетаскивание и удаление — в следующей версии"', t = LIVE2.map(function (x) {
      return '<button class="ap' + (H.status(x[0]).enabled ? '' : ' off') + '"' + (ed ? edMsg : ' data-act="fmtopen" data-id="' + x[0] + '"') + '><i>' + I(x[1], 23) + '</i><span>' + x[2] + '</span></button>';
    });
    t.push('<button class="ap"' + (ed ? edMsg : ' data-act="folder"') + '>' + fold() + '<span>Игры</span></button>');
    SOON2.forEach(function (x) { t.push('<button class="ap soon" data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"><i>' + I(x[0], 23) + '</i><span>' + x[1] + '</span></button>'); });
    t.push('<button class="ap shop" data-act="ws" data-id="shop"><i>' + I('fws', 23) + '</i><span>Мастерская</span></button>');
    for (var i = 0; i < 4; i++) t.push('<button class="ap empty" data-act="ws" data-id="shop" aria-label="Свободное место — добавить формат"><i>' + I('plus', 20) + '</i><span></span></button>');
    var live = LIVE2.length + 1;
    return '<section class="flow3' + (ed ? ' edit' : '') + '" aria-label="Форматы"><div class="bh"><b>Форматы</b><button data-act="hedit">' + live + ' из ' + (live + SOON2.length) + ' · ' + (ed ? 'Готово' : 'Изменить') + '</button></div><div class="grid">' + t.join('') + '</div></section>';
  }
  function banners(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, bm = ui.bm && ui.bm.ch === n ? ui.bm : { ch: n, v: 1 }, total = CH[n].verses.length;
    var left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 150));
    var go = '<span class="go3"><span class="t"><b>Продолжить</b><span class="s">' + (bm.v > 1 ? 'с ' + n + ':' + bm.v + ' · ещё ' + left + ' мин' : 'с начала · ' + chMeta(n)) + '</span><span class="bar"><i style="width:' + Math.round(100 * (bm.v - 1) / total) + '%"></i></span></span><span class="go">' + I('arrow', 22, 'currentColor', 2.2) + '</span></span>';
    var idt = '<span class="idt"><b>' + n + '</b><span><em>Глава</em>Евангелие<br>от Иоанна</span></span>', out = [];
    out.push('<div class="bn' + (img ? '' : ' typo') + '"><button class="pic" data-act="continue" aria-label="Продолжить чтение главы ' + n + '">' + (img ? '<img src="' + img + '" alt="" data-focus="' + (b.focus || 0.5) + '" data-t="0.42">' : '') + idt + '</button>' +
      (img ? '<button class="st" data-act="nextstyle" data-ch="' + n + '" aria-label="Стиль иллюстрации: ' + esc(styleName(b)) + '">' + I('fill', 17) + '</button>' : '') + '<button class="gob" data-act="continue">' + go + '</button></div>');
    var vd = VERSE['JHN.4.24'];
    if (vd) out.push('<div class="bn txt" style="background:radial-gradient(120% 90% at 85% 0%,color-mix(in srgb,var(--m-place) 24%,var(--surface)),var(--surface) 70%)"><span class="m">Стих дня · ' + ref(vd.id) + '</span><q>' + esc(vd.t) + '</q><button class="cta" data-act="goverse" data-id="' + vd.id + '">Открыть в тексте</button></div>');
    var gb = gz('home.banners')[0];
    if (gb) out.push('<div class="bn txt" style="background:radial-gradient(110% 100% at 100% 100%,color-mix(in srgb,var(--lime) 18%,var(--surface)),var(--surface) 70%)"><span class="mas">' + MASCOT(104, 'joy') + '</span><span class="m">Путеводитель</span><b>' + esc(gb.title) + '</b><span class="s">' + esc(gb.subtitle || '') + '</span><button class="cta" data-act="open" data-open="' + esc(gb.open) + '" data-params="' + esc(JSON.stringify(gb.params || {})) + '">' + esc(gb.cta || 'Открыть') + '</button></div>');
    out.push('<div class="bn txt" style="background:radial-gradient(110% 100% at 0% 0%,color-mix(in srgb,#A596E0 26%,var(--surface)),var(--surface) 70%)"><span class="m">Скоро в Мастерской</span><b>Хронология</b><span class="s">События четырёх Евангелий на одной линии · ждут 1,2 тыс.</span><button class="cta" data-act="ws" data-id="shop">Смотреть идеи</button></div>');
    return out;
  }
  function renderHome() {
    var n = (ui.bm && ui.bm.ch) || ui.ch, bs = banners(n);
    return '<div class="screen"><div class="scroll" id="hscroll"><header class="hhd"><img src="assets/brand/logo.webp" alt="Bible Super App"><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></header>' +
      '<div class="hcar"><div class="htr" id="htr">' + bs.join('') + '</div><div class="hdots" aria-hidden="true">' + bs.map(function (x, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div></div>' +
      launcher() + '<div class="pad-nav"></div></div></div>';
  }
  function afterHome() {
    var sc = document.getElementById('hscroll'), tr = document.getElementById('htr'); if (!sc) return;
    sc.addEventListener('scroll', function () { var nav = document.getElementById('nav'), dy = sc.scrollTop - (sc._y || 0); if (nav && Math.abs(dy) > 6) { nav.classList.toggle('hide', dy > 0 && sc.scrollTop > 80); sc._y = sc.scrollTop; } }, { passive: true });
    if (tr && tr.firstChild) tr.addEventListener('scroll', function () { var k = Math.round(tr.scrollLeft / (tr.firstChild.offsetWidth + 8)); tr.parentNode.querySelectorAll('.hdots i').forEach(function (d, i) { d.classList.toggle('on', i === k); }); }, { passive: true });
  }

  /* Стили иллюстрации: какие стили дают главе свою картинку (картинка «<глава>-<стиль>.webp»), без своего списка в интерфейсе */
  var STY_CACHE = {};
  function styleSet(n) {
    var b = ill(n); if (!b) return null;
    if (!STY_CACHE[n]) {
      var orig = b.styleId, list = [];
      (b.styles || []).forEach(function (s) { BSA.settings.set('bsa.illustrations', 'styleId', s.id); var x = ill(n); if (x && x.image && x.image.indexOf('-' + s.id + '.webp') > 0) list.push({ id: s.id, name: s.name, image: x.image }); });
      BSA.settings.set('bsa.illustrations', 'styleId', orig);
      STY_CACHE[n] = list;
    }
    var l = STY_CACHE[n], k = Math.max(0, l.map(function (s) { return s.image; }).indexOf(b.image));  // стиль той картинки, что видна
    return { list: l, k: k };
  }
  function styleBtn(n, b, s) {
    return '<button class="sbtn3" data-act="nextstyle" data-ch="' + n + '" aria-label="Стиль иллюстрации: ' + esc((s.list[s.k] || {}).name || '') + '. Сменить"><span class="sw">' + s.list.slice(0, 4).map(function (x) { return '<img src="' + x.image + '" alt="">'; }).join('') + '</span><span class="nm">' + esc((s.list[s.k] || {}).name || styleName(b)) + '</span><span class="ct">' + (s.k + 1) + '/' + s.list.length + '</span>' + I('right', 13, 'currentColor', 2.2) + '</button>';
  }
  function nextStyle(n) {
    var s = styleSet(n); if (!s || !s.list.length) return;
    BSA.settings.set('bsa.illustrations', 'styleId', s.list[(s.k + 1) % s.list.length].id);
    if (ui.tab === 'bible' && !ui.stack.length) {  // в читалке — только картинка и кнопка, без перерисовки и прокрутки
      var c = app.querySelector('.cover.rc'), b = ill(n), im = c && c.querySelector('img.ill'), bt = c && c.querySelector('.sbtn3');
      if (im && b) { im.src = b.image; im.dataset.focus = b.focus || 0.5; im.onload = function () { frame(im); }; }
      if (bt) bt.outerHTML = styleBtn(n, b, styleSet(n));
      return;
    }
    render();
  }

  /* Лента форматов в читалке: стеклянные плитки на нижнем крае иллюстрации; выбранная — белая */
  function chEvents(n) { return (ENT.events || []).filter(function (e) { return chOf(e.ref) === n; }); }
  function ribbon(n) {
    var it = [['text', 'ftext', 'Текст', '']];
    chapterTabs(n).forEach(function (t) { it.push([t.id, t.id === 'people' ? 'fperson' : 'fmap', t.id === 'people' ? 'Персонажи' : 'Места', t.items.length]); });
    var ev = (H.on('bsa.map') || H.on('bsa.dossier')) ? chEvents(n).length : 0; if (ev) it.push(['events', 'fevent', 'События', ev]);
    var h = it.map(function (x) { var on = ui.chTab === x[0]; return '<button class="' + (on ? 'on' : '') + '" data-act="chtab" data-id="' + x[0] + '" aria-pressed="' + on + '"><i>' + I(x[1], 19) + (x[3] ? '<em>' + x[3] + '</em>' : '') + '</i><span>' + x[2] + '</span></button>'; }).join('');
    if (G()) h += '<button data-act="rguide"><i>' + I('fguide', 19) + '</i><span>План</span></button>';
    if (H.on('bsa.illustrations') && ill(n) && ill(n).image) h += '<button data-act="viewer"><i>' + I('fill', 19) + '</i><span>Стили</span></button>';
    h += SOON2.slice(0, 3).map(function (x) { return '<button class="soon" data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"><i>' + I(x[0], 19) + '</i><span>' + x[1] + '</span></button>'; }).join('');
    h += '<button class="soon" data-act="ws" data-id="shop"><i>' + I('plus', 19) + '</i><span>Ещё ' + (SOON2.length - 3) + '</span></button>';
    return '<nav class="rib" aria-label="Форматы главы"><div class="tr" id="ribtr">' + h + '</div><div class="trk"><i id="ribth"></i></div></nav>';
  }
  function wireRibbon() {
    var tr = document.getElementById('ribtr'), th = document.getElementById('ribth'); if (!tr || !th) return;
    function upd() { var m = tr.scrollWidth - tr.clientWidth; th.style.left = (m > 0 ? 60 * tr.scrollLeft / m : 0) + '%'; th.parentNode.style.visibility = m > 4 ? '' : 'hidden'; }
    tr.addEventListener('scroll', upd, { passive: true }); upd();
    var on = tr.querySelector('.on'); if (on && on.offsetLeft > tr.clientWidth - 60) tr.scrollLeft = on.offsetLeft - 20;
  }
  function chHead(n) {
    return '<div class="chh"><button class="ar" data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Предыдущая глава">' + I('left', 18, 'currentColor', 2) + '</button><button class="md" data-act="chpick" aria-label="Все главы"><em>Евангелие от Иоанна</em><b>Глава ' + n + '</b></button><button class="ar" data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Следующая глава">' + I('right', 18, 'currentColor', 2) + '</button></div>';
  }
  function eventsTab(n) {
    return '<div class="elist">' + chEvents(n).map(function (e) {
      var v = e.ref.split('-')[0], pl = e.place ? ent(e.place).name : '';
      return '<button class="erow" data-act="goverse" data-id="' + esc(v) + '"><span class="evi">' + I('fevent', 20) + '</span><span class="t"><b>' + esc(e.title) + '</b><span>' + esc(rangeRef(e.ref) + (pl ? ' · ' + pl : '')) + '</span></span>' + I('right', 16, 'var(--accent)', 2) + '</button>';
    }).join('') + '</div>';
  }

  /* Шторка «Слои»: что подключено к тексту главы */
  function openLayers() {
    var rows = LIVE2.concat([['bsa.game', 'fgame', 'Игровой режим']]).map(function (x) {
      var st = H.status(x[0]), f = FMT[x[0]];
      if (x[0] === 'bsa.game' && !st.enabled) return '<div class="lrow dim"><span class="li">' + I(x[1], 20) + '</span><span class="t"><b>' + x[2] + '</b><span>Откроется после всей книги</span></span>' + I('lock', 18, 'var(--accent)') + '</div>';
      return '<button class="lrow" data-act="lswitch" data-id="' + x[0] + '"><span class="li">' + I(x[1], 20) + '</span><span class="t"><b>' + x[2] + '</b><span>' + esc(!st.enabled && st.wanted ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span><span class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '"></span></button>';
    }).join('');
    openSheet('<div class="pad"><div><h2>Слои главы</h2><span class="meta">Форматы поверх текста. Сам текст не меняется.</span></div><div class="lrows">' + rows +
      '<button class="lrow" data-act="lmarks"><span class="li">' + I('ftext', 20) + '</span><span class="t"><b>Разметка в тексте</b><span>Подчёркивания и значки на поле</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>' +
      '<button class="link-card" style="justify-content:space-between" data-act="ws" data-id="shop">Ещё ' + SOON2.length + ' форматов в Мастерской' + I('right', 18, 'var(--accent)', 2) + '</button></div>', { label: 'Слои' });
  }
  /* Папка «Игры» на главной */
  function openGames() {
    var gs = H.status('bsa.game'), r = H.readCount();
    openSheet('<div class="pad"><div><h2>Игры</h2><span class="meta">Игры по событиям Евангелия</span></div><div class="lrows">' +
      '<button class="lrow" data-act="fmtopen" data-id="bsa.game"><span class="li">' + I('fgame', 20) + '</span><span class="t"><b>Слон в претории</b><span>' + (gs.enabled ? 'Игровой режим · 16+' : 'Откроется после всей книги · ' + r + ' из ' + LAST) + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Квиз для группы')) + '"><span class="li">' + I('fquiz', 20) + '</span><span class="t"><b>Квиз для группы</b><span>Идея · скоро</span></span></button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Запомнить стих')) + '"><span class="li">' + I('fmem', 20) + '</span><span class="t"><b>Запомнить стих</b><span>Идея · скоро</span></span></button></div></div>', { label: 'Игры' });
  }

  /* ---------- Мастерская: каталог ---------- */
  var WSCAT = [['all', 'Все'], ['study', 'Изучение'], ['art', 'Иллюстрации'], ['maps', 'Карты'], ['games', 'Игры'], ['audio', 'Аудио'], ['make', 'Творчество']];
  var PACKS = [
    { id: 'youth', name: 'Молодёжка: старт', by: 'Лидер Артём', bg: '#3A5A2E', items: ['bsa.research', 'bsa.map', 'bsa.dossier', 'fquiz'], desc: 'Набор для первой встречи молодёжной группы: план чтения, карта, люди и квиз на 10 минут.' },
    { id: 'deep', name: 'Глубже в текст', by: 'Мария С.', bg: '#2B3E5C', items: ['flex', 'fchrono', 'ftr', 'bsa.dossier'], desc: 'Для тех, кто читает медленно: оригинал, хронология, переводы рядом и люди главы.' },
    { id: 'kids', name: 'Читаем с детьми', by: 'Команда BSA', off: true, bg: '#5A3A4A', items: ['bsa.illustrations', 'faudio', 'fcomic'], desc: 'Иллюстрации, чтение вслух и комиксы — чтобы глава запоминалась картинкой.' }
  ];
  var NEWW = [
    { k: 'bsa.illustrations', ic: 'fill', name: 'Стили иллюстраций', by: 'Команда BSA', off: true, cat: 'art', meta: '★ 4,8 · ↓ 1,2 тыс.' },
    { k: 'fchrono', ic: 'fchrono', name: 'Хронология', by: 'Мария С.', cat: 'study', meta: 'скоро · ждут 1,2 тыс.' },
    { k: 'faudio', ic: 'faudio', name: 'Чтение вслух', by: 'Даниил К.', cat: 'audio', meta: 'скоро · ждут 890' },
    { k: 'bsa.map', ic: 'fmap', name: 'Карта «Земля Евангелий»', by: 'Команда BSA', off: true, cat: 'maps', meta: '★ 4,9 · ↓ 2,4 тыс.' },
    { k: 'fquiz', ic: 'fquiz', name: 'Квиз для группы', by: 'Лидер Артём', cat: 'games', meta: 'скоро · ждут 410' },
    { k: 'fcards', ic: 'fcards', name: 'Открытки со стихом', by: 'Аня Л.', cat: 'make', meta: 'скоро · ждут 260' }
  ];
  function fmtIc(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0] || SOON2.filter(function (x) { return x[0] === k; })[0]; return k === 'bsa.game' ? 'fgame' : !l ? 'plus' : l[0].indexOf('bsa.') === 0 ? l[1] : l[0]; }
  function fmtName(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0]; if (l) return l[2]; var s = SOON2.filter(function (x) { return x[0] === k; })[0]; return s ? s[1] : k; }
  function newRow(x) {
    var live = x.k.indexOf('bsa.') === 0, added = live && H.status(x.k).wanted;
    return '<div class="wit"><span class="li">' + I(x.ic, 21) + '</span><span class="t"><b>' + esc(x.name) + (x.off ? '<span class="shield" title="Официальный формат">' + I('shield', 14, 'var(--lime)', 2) + '</span>' : '') + '</b><span>' + esc(x.by + ' · ' + x.meta) + '</span></span>' +
      (live ? '<button class="add' + (added ? ' on' : '') + '" data-act="' + (added ? 'fmtopen' : 'lswitch2') + '" data-id="' + x.k + '">' + (added ? 'Есть' : 'Добавить') + '</button>' : '<button class="add w" data-act="toast" data-msg="' + esc(soonMsg(x.name)) + '">Скоро</button>') + '</div>';
  }
  function wsShop() {
    var cat = ui.wsCat || 'all', list = NEWW.filter(function (x) { return cat === 'all' || x.cat === cat; });
    return '<div class="chips3" role="tablist" aria-label="Категории">' + WSCAT.map(function (c) { return '<button role="tab" class="' + (cat === c[0] ? 'on' : '') + '" data-act="wscat" data-id="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="sh3"><b>Сборки</b><span>От лидеров и команды</span></div><div class="packs3">' + PACKS.map(function (p) {
        return '<button class="pack3" style="background:linear-gradient(135deg,' + p.bg + ',var(--surface))" data-act="page" data-id="pack" data-p="' + p.id + '"><span class="ics">' + p.items.slice(0, 4).map(function (k) { return '<i>' + I(fmtIc(k), 17) + '</i>'; }).join('') + '</span><b>' + esc(p.name) + '</b><span>' + esc(p.by) + ' · ' + p.items.length + ' ' + plural(p.items.length, 'формат', 'формата', 'форматов') + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sh3"><b>Новое на неделе</b><span>' + list.length + '</span></div><div class="wlist">' + (list.map(newRow).join('') || '<div class="empty" style="padding:18px">В этой категории пока пусто</div>') + '</div>' +
      '<div class="wauth"><button class="author3" data-act="page" data-id="author"><span class="li">' + I('plus', 20) + '</span><span class="t"><b>Стать автором</b><span>Сделать свой формат для BSA</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="author3" data-act="toast" data-msg="Добавление формата по QR-коду появится в следующей версии"><span class="li">' + I('qr', 20) + '</span><span class="t"><b>Добавить по QR</b><span>Формат от лидера группы или друга</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button></div>';
  }
  function pagePack(id) {
    var p = PACKS.filter(function (x) { return x.id === id; })[0]; if (!p) return titled('Сборка', '');
    var rows = p.items.map(function (k) { var live = k.indexOf('bsa.') === 0, st = live ? H.status(k) : null; return '<div class="wit"><span class="li">' + I(fmtIc(k), 21) + '</span><span class="t"><b>' + esc(fmtName(k)) + '</b><span>' + (live ? (st.wanted ? 'Подключён' : 'Официальный формат') : 'Идея · скоро') + '</span></span>' + (live ? (st.wanted ? I('check', 18, 'var(--lime)', 2.4) : '') : '') + '</div>'; }).join('');
    return shell('<div class="pkhead" style="background:linear-gradient(160deg,' + p.bg + ',var(--ground) 92%)"><span class="ics">' + p.items.map(function (k) { return '<i>' + I(fmtIc(k), 22) + '</i>'; }).join('') + '</span><span class="mono">Сборка · ' + esc(p.by) + '</span><h1>' + esc(p.name) + '</h1><p>' + esc(p.desc) + '</p></div><div class="wlist" style="margin-top:6px">' + rows + '</div><p class="meta" style="margin:14px 20px">Идеи «скоро» подключатся сами, когда появятся в Мастерской.</p>',
      { fix: '<button class="btn w" data-act="packadd" data-id="' + p.id + '">Добавить сборку</button>' });
  }
  function pageAuthor() {
    return shell('<div class="pkhead" style="background:linear-gradient(160deg,color-mix(in srgb,var(--lime) 22%,var(--surface)),var(--ground) 92%)"><span class="ics"><i>' + I('plus', 22) + '</i></span><span class="mono">Мастерская · для авторов</span><h1>Стать автором</h1><p>Формат — это данные и логика поверх текста: карты, игры, иллюстрации, планы. Текст Писания формат не меняет.</p></div>' +
      '<ol class="steps3"><li><b>Идея</b><span>Опишите формат и кому он нужен.</span></li><li><b>Пакет</b><span>Соберите по контракту форматов: зоны, якоря на стихи, данные.</span></li><li><b>Проверка</b><span>Команда смотрит текст и источники, ставит значок доверия.</span></li><li><b>Публикация</b><span>Формат появляется в каталоге, его добавляют в сборки.</span></li></ol>',
      { fix: '<button class="btn w" data-act="toast" data-msg="Кабинет автора откроется вместе с Мастерской">Оставить заявку</button>' });
  }
  function fmtFind(q) {
    var all = LIVE2.map(function (x) { return [x[0], x[1], x[2], 'Официальный формат']; }).concat([['bsa.game', 'fgame', 'Слон в претории', 'Игровой режим']]).concat(SOON2.map(function (x) { return [x[0], x[0], x[1], 'Идея · скоро']; }))
      .concat(PACKS.map(function (p) { return ['pack:' + p.id, 'fws', p.name, 'Сборка · ' + p.by]; }));
    return all.filter(function (x) { return x[2].toLowerCase().indexOf(q) >= 0; }).slice(0, 6).map(function (x) {
      var act = x[0].indexOf('pack:') === 0 ? 'data-act="page" data-id="pack" data-p="' + x[0].slice(5) + '"' : x[0].indexOf('bsa.') === 0 ? 'data-act="fmtopen" data-id="' + x[0] + '"' : 'data-act="toast" data-msg="' + esc(soonMsg(x[2])) + '"';
      return '<button class="erow" ' + act + '><span class="evi">' + I(x[1], 20) + '</span><span class="t"><b>' + esc(x[2]) + '</b><span>' + esc(x[3]) + '</span></span></button>';
    });
  }
  /* Встреча, шаг 3 — выбор форматов */
  function onbPick() {
    var sel = ui.onbSel || LIVE2.filter(function (x) { return H.on(x[0]); }).map(function (x) { return x[0]; });
    return '<div class="opick">' + LIVE2.map(function (x) { var on = sel.indexOf(x[0]) >= 0; return '<button class="' + (on ? 'on' : '') + '" data-act="onbsel" data-id="' + x[0] + '" aria-pressed="' + on + '"><i>' + I(x[1], 24) + (on ? '<em>' + I('check', 12, 'currentColor', 3) + '</em>' : '') + '</i><span>' + x[2] + '</span></button>'; }).join('') +
      SOON2.slice(0, 4).map(function (x) { return '<button class="soon" data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"><i>' + I(x[0], 24) + '</i><span>' + x[1] + '</span></button>'; }).join('') + '</div>';
  }
  /* Профиль: мои форматы, сборки, авторы */
  function profMine() {
    var mine = LIVE2.filter(function (x) { return H.status(x[0]).wanted; });
    return '<div class="sec-h">Мои форматы <button data-act="ws" data-id="mine">Все</button></div><div class="flow3 pm"><div class="grid">' + mine.map(function (x) { return '<button class="ap" data-act="fmtopen" data-id="' + x[0] + '"><i>' + I(x[1], 23) + '</i><span>' + x[2] + '</span></button>'; }).join('') +
      '<button class="ap empty" data-act="ws" data-id="shop" aria-label="Добавить формат"><i>' + I('plus', 20) + '</i><span></span></button></div></div>' +
      '<div class="sec-h">Мои сборки</div><button class="card" style="width:calc(100% - 32px)" data-act="ws" data-id="shop"><span class="thumb" style="background:var(--surface-2)">' + I('fws', 24) + '</span><span class="t"><b style="font:700 15px var(--f)">Сборок пока нет</b><span class="meta">Готовые наборы форматов от лидеров</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<div class="sec-h">Авторы</div><div class="auths">' + [['B', 'Команда BSA', 'var(--lime)', 'var(--ground)'], ['М', 'Мария С.', '#2B3E5C', 'var(--ink)'], ['А', 'Лидер Артём', '#3A5A2E', 'var(--ink)']].map(function (a) { return '<span><i style="background:' + a[2] + ';color:' + a[3] + '">' + a[0] + '</i>' + a[1] + '</span>'; }).join('') + '</div>';
  }

