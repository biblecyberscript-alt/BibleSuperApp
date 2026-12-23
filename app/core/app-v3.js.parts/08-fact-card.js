  /* ---------- Карточка факта: один компонент на всё приложение (путеводитель, люди, места, карта) ----------
     factCard(f, o) → HTML.
       f: { title,
            short | text — коротко (строка); body — полный текст (строка или массив абзацев),
            dir: power|life|faith|nature|word|people (без него берётся из старого cat),
            src: 'history' | 'scripture',
            certainty: 'disputed'|'спорно' | 'likely'|'вероятно'|'предположительно' | 'tradition'|'по преданию' (иначе «точно», без пометки),
            verseId: 'JHN.4.9' (кнопка стиха), ref: подпись ссылки («Мф 8:5») или id стиха,
            source: строка источника; sources: [{ref, title, url, text: [[стих, текст]]}] }
       o: { size: 'card' (по умолчанию: сцена сверху, в широком месте — сбоку) | 'row' (компактно, для списков) | 'sheet' (всё, с источниками),
            v: 0..2 — вариант сцены (без него берётся по заголовку), who: подпись рядом с направлением (имя человека, места),
            cls: добавочный класс, open: false — не открывать шторку по нажатию }
     factCards(list, o) — список: соседние карточки одного направления берут разные сцены.
     factList(list, o)  — то же в сетке .fclist (телефон — столбик, планшет — две колонки, низы ровные).
     factRail(list, o)  — горизонтальная лента с равными низами.
     factFilter(list, o) — список (o.rail — лентой) по порядку направлений; если фактов больше четырёх — кнопки направлений,
                           они прячут лишние карточки на месте, без перерисовки.
     factDir(f) → 'power'…; FDIR[dir] → { name, short }; factIcon(dir, size) → SVG знака.
     openFactSheet(f, o) — полное чтение шторкой; нажатие на row/card делает это само. */
  // знаки направлений — в том же рисунке, что и остальные значки приложения (IC из 00: 24×24, обводка)
  IC.dirPower = '<path d="M12 4v16M7.5 20h9M5 7h14M5 7l-2.6 6h5.2zM19 7l-2.6 6h5.2z"/><path d="M2.4 13a2.6 2.6 0 0 0 5.2 0M16.4 13a2.6 2.6 0 0 0 5.2 0"/>';
  IC.dirLife = '<path d="M9 3h6M10 3v3.2C7.2 7.8 5.8 10.2 5.8 13c0 3.4 2 6.4 4 8h4.4c2-1.6 4-4.6 4-8 0-2.8-1.4-5.2-4.2-6.8V3M6 13.5h12M10 5.5C8 5.2 7 6.8 7.2 9M14 5.5c2-.3 3 1.3 2.8 3.5"/>';
  IC.dirFaith = '<path d="M3 14c0-2 3-3.5 7-3.5 2.8 0 5 .7 6.4 1.9L21 11.5l-.3 2-3.5 2.2C16 18 13.4 19 10 19c-4 0-7-2-7-5zM7 21h7"/><path d="M19.2 8.8c-1.6-.9-1.8-2.9.1-5.6 1.9 2.7 1.7 4.7-.1 5.6zM8 13.5h4"/>';
  IC.dirNature = '<path d="M2.5 19.5 9 9.5l4 6 2.5-3.5 6 7.5zM6.8 12.9 9 14.5l2.2-1.7"/><circle cx="17" cy="6" r="2.3"/>';
  IC.dirWord = '<path d="M8 16V6.5A2.5 2.5 0 0 0 5.5 4h11A2.5 2.5 0 0 1 19 6.5V18a2 2 0 0 1-2 2H6a2.5 2.5 0 0 1-2.5-2.5V16H14v1.5a2.5 2.5 0 0 0 2.5 2.5M5.5 4A2.5 2.5 0 0 0 3 6.5V8h5M11.5 8.5h4M11.5 12h4"/>';
  IC.dirPeople = '<circle cx="11" cy="4.5" r="2"/><path d="M10.5 8.5 9 14.5l-2.5 6M9.2 14l4 3 .8 4M10.5 8.5l3 3 3 1M10.2 9 7 11v3M18.5 7.5V21"/>';
  var FDIRS = ['power', 'life', 'faith', 'nature', 'word', 'people'];
  var FDIR = {
    power: { name: 'Власть и закон', short: 'Власть', icon: 'dirPower' }, life: { name: 'Быт и ремёсла', short: 'Быт', icon: 'dirLife' },
    faith: { name: 'Вера и обычаи', short: 'Вера', icon: 'dirFaith' }, nature: { name: 'Земля и природа', short: 'Природа', icon: 'dirNature' },
    word: { name: 'Слова и рукописи', short: 'Слова', icon: 'dirWord' }, people: { name: 'Люди и судьбы', short: 'Люди', icon: 'dirPeople' }
  };
  var FOLD = { events: 'people', mission: 'faith', legacy: 'word' };
  // Фокус кадра для квадратной миниатюры (доля ширины полосы): порядок сцен — как в work/make_fact_scenes.py
  var FC_N = 6;   // сцен на направление (спрайт 6×6 полос)
  var FFOCUS = { power: [.4, .78, .5, .65, .6, .75], life: [.55, .4, .8, .25, .25, .55], faith: [.38, .65, .62, .35, .6, .7], nature: [.8, .35, .5, .55, .4, .4], word: [.4, .3, .22, .5, .35, .5], people: [.5, .45, .35, .7, .3, .5] };
  var FCREG = {}, FC_SPRITE = 'assets/facts/scenes.webp';
  setTimeout(function () { var im = new Image(); im.src = FC_SPRITE; if (im.decode) im.decode().catch(function () {}); }, 600);
  function factDir(f) { var d = f.dir || f.cat; d = FOLD[d] || d; return FDIR[d] ? d : 'word'; }
  function factIcon(dir, s) { return I(FDIR[dir].icon, s || 20, 'currentColor', 1.8); }
  function fcHash(s) { var h = 5381, i = s.length; while (i) h = (h * 33) ^ s.charCodeAt(--i); return (h >>> 0).toString(36); }
  function fcParas(f) { var b = f.body && f.body.length ? [].concat(f.body) : [f.short || f.text || '']; return b.filter(Boolean); }
  function fcCert(f) {
    var c = f.certainty;
    return c === 'disputed' || c === 'спорно' ? ['исследователи спорят', 'Источники расходятся или читаются по-разному.'] :
      c === 'likely' || c === 'вероятно' || c === 'предположительно' ? ['вероятно', 'Это вероятное объяснение, а не установленный факт.'] :
      c === 'tradition' || c === 'по преданию' ? ['по преданию', 'Так рассказывает предание; в самом тексте этого нет.'] : null;
  }
  // кнопка стиха — только для стихов Ин: ссылки на другие книги («Втор 16:16») остаются подписью
  function fcVerse(f) { var v = [f.verseId, f.ref].filter(function (x) { return /^JHN\.\d+\.\d+/.test(x || ''); })[0]; return v ? String(v).split('-')[0] : ''; }
  function fcLabel(f) { var r = String(f.ref || ''); if (/^JHN\./.test(r)) return rangeRef(r); return r || (fcVerse(f) ? ref(fcVerse(f)) : ''); }
  function fcSource(f) { return f.source || (f.sources && f.sources.length ? f.sources.map(function (s) { return s.ref || s.title; }).filter(Boolean).join('; ') : ''); }
  function fcPic(dir, v) { return '<span class="fc-pic" style="--y:' + ((FDIRS.indexOf(dir) * FC_N + v) * 100 / (FC_N * 6 - 1)).toFixed(3) + '%;--fx:' + FFOCUS[dir][v] + '" aria-hidden="true"><i></i></span>'; }
  function factCard(f, o) {
    o = o || {}; var size = o.size || 'card', dir = factDir(f), d = FDIR[dir];
    var v = o.v != null ? o.v % FC_N : parseInt(fcHash(String(f.title)), 36) % FC_N;
    var key = fcHash(String(f.title) + '|' + fcParas(f).join('')); FCREG[key] = { f: f, v: v, who: o.who || '' };
    var hist = f.src === 'history', cert = fcCert(f), verse = fcVerse(f), label = fcLabel(f), source = fcSource(f);
    var head = '<span class="fc-dir">' + d.name + (o.who ? '<em>' + esc(o.who) + '</em>' : '') + '</span>';
    var title = o.open === false ? esc(f.title) : '<button data-fc="' + key + '">' + esc(f.title) + '</button>';
    var cls = 'fcd fc-' + size + ' fc-' + dir + (String(f.title).length > 58 ? ' fc-long' : '') + (o.cls ? ' ' + o.cls : '');
    if (size === 'sheet') return fcSheetHtml(key);
    var short = f.short || f.text || fcParas(f)[0] || '';
    if (size === 'row') return '<article class="' + cls + '"><div class="fc-in"><span class="fc-th">' + fcPic(dir, v) + '<span class="fc-mark">' + factIcon(dir, 16) + '</span></span><div class="fc-b">' + head + '<h3 class="fc-t">' + title + '</h3>' + (short ? '<p class="fc-s">' + esc(short) + '</p>' : '') + '</div></div></article>';
    // подпись источника: история — кто и где; Писание — кнопка стиха (или ссылка словами)
    var src = hist ? (source ? lr(esc(source)) : 'Из истории') : verse ? 'Из Писания' : lr(esc(label || source || 'Из Писания'));
    var foot = (cert ? '<span class="fc-cert">' + cert[0] + '</span>' : '') + '<span class="fc-src">' + src + '</span>' +
      (verse ? '<button class="fc-verse" data-act="goverse" data-id="' + esc(verse) + '" aria-label="Открыть в тексте: ' + esc(label || ref(verse)) + '">' + esc(hist || !label ? ref(verse) : label) + I('right', 12, 'currentColor', 2.4) + '</button>' : '');
    return '<article class="' + cls + '"><div class="fc-in">' + fcPic(dir, v) + '<div class="fc-b"><div class="fc-h"><span class="fc-mark">' + factIcon(dir, 20) + '</span>' + head + '</div>' +
      '<h3 class="fc-t">' + title + '</h3>' + (short && short !== f.title ? '<p class="fc-s">' + lr(esc(short)) + '</p>' : '') + '<footer class="fc-foot">' + foot + '</footer></div></div></article>';
  }
  // Сцены не повторяются: внутри списка — по кругу из шести, а начало круга у каждого места и направления своё
  function fcVariants(list, seed) {
    var seen = {};
    return list.map(function (f) { var d = factDir(f); if (!(d in seen)) seen[d] = parseInt(fcHash(d + '|' + (seed || String(list[0] && list[0].title))), 36) % FC_N; return seen[d]++ % FC_N; });
  }
  // Самое характерное направление места — первым: сколько фактов здесь против того, как часто направление встречается вообще, и что это за место
  var FC_BASE = { power: 79, life: 172, faith: 61, nature: 194, word: 15, people: 22 };
  function fcRank(n, tags) {
    var t = tags || {}, kind = t.type || '', role = (t.role || []).join(' '), work = (t.work || []).join(' '), w = {};
    FDIRS.forEach(function (d) { w[d] = n[d] ? n[d] * n[d] / Math.sqrt(FC_BASE[d]) : 0; });   // квадрат: одиночный редкий факт не обгоняет два-три по делу
    if (/Озеро|Река|Море|Гора|Пустыня|Долина/.test(kind)) w.nature *= 2;
    if (/Святыня/.test(kind) || /Религиозный|паломничества/.test(role)) w.faith *= 1.8;
    if (/Крепость/.test(kind) || /Столица|Резиденция/.test(role)) w.power *= 1.7;
    if (/Рыболовство|Засолка|Земледелие|Ремёсла|Торговля/.test(work) || /Таможня/.test(role)) w.life *= 1.6;
    return FDIRS.slice().sort(function (a, b) { return w[b] - w[a] || FDIRS.indexOf(a) - FDIRS.indexOf(b); });
  }
  function factCards(list, o) { var vs = fcVariants(list, o && o.seed); return list.map(function (f, i) { return factCard(f, Object.assign({}, o, { v: vs[i] })); }).join(''); }
  function factList(list, o) { return '<div class="fclist' + (o && o.size === 'row' ? ' rows' : '') + '">' + factCards(list, o) + '</div>'; }
  function factRail(list, o) { return '<div class="fcrail">' + factCards(list, o) + '</div>'; }
  function factFilter(list, o) {
    o = o || {}; var n = {};
    list.forEach(function (f) { var d = factDir(f); n[d] = (n[d] || 0) + 1; });
    var order = o.seed ? fcRank(n, o.tags) : FDIRS;
    var sorted = list.slice().sort(function (a, b) { return order.indexOf(factDir(a)) - order.indexOf(factDir(b)); });
    var dirs = order.filter(function (d) { return n[d]; }), body = o.rail && sorted.length > 1 ? factRail(sorted, o) : factList(sorted, o);
    if (sorted.length <= 4 || dirs.length < 2) return '<div class="fcf">' + body + '</div>';
    return '<div class="fcf"><div class="fcf-chips" role="group" aria-label="Направление фактов"><button data-fcfd="all" aria-pressed="true">Все<i>' + sorted.length + '</i></button>' +
      dirs.map(function (d) { return '<button class="fc-' + d + '" data-fcfd="' + d + '" aria-pressed="false">' + factIcon(d, 16) + FDIR[d].short + '<i>' + n[d] + '</i></button>'; }).join('') + '</div>' + body + '</div>';
  }
  function fcPick(btn) {
    var root = btn.closest('.fcf'), d = btn.getAttribute('data-fcfd');
    root.querySelectorAll('[data-fcfd]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    root.querySelectorAll('.fcd').forEach(function (c) { c.hidden = d !== 'all' && !c.classList.contains('fc-' + d); });
    var r = root.querySelector('.fcrail'); if (r) r.scrollLeft = 0;
    var box = root.querySelector('.fcrail, .fclist');
    if (box.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) box.animate([{ opacity: .25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function fcSheetHtml(key, back) {
    var r = FCREG[key], f = r.f, dir = factDir(f), d = FDIR[dir], hist = f.src === 'history', cert = fcCert(f), verse = fcVerse(f), label = fcLabel(f), paras = fcParas(f);
    var list = (f.sources || []).filter(function (s) { return s.ref || s.title; });
    // из Писания без отдельных источников: стих уже стоит на кнопке «Читать» — списком не повторяем
    var repeat = !list.length && !hist && !f.source && verse && (!label || label === ref(verse));
    var srcs = list.length ? list.map(function (s) {
      return '<li><b>' + esc(s.ref || '') + '</b>' + (s.title ? '<span>' + esc(s.title) + '</span>' : '') + (s.text ? '<blockquote>' + s.text.map(function (x) { return '<p><sup>' + esc(x[0]) + '</sup>' + esc(x[1]) + '</p>'; }).join('') + '</blockquote>' : '') + (/^https?:/.test(s.url || '') ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">Открыть источник</a>' : '') + '</li>';
    }).join('') : f.source ? '<li><b>' + lr(esc(f.source)) + '</b></li>' : label ? '<li><b>' + lr(esc(label)) + '</b></li>' : '';
    return '<div class="fcsheet fc-' + dir + '">' + fcPic(dir, r.v) + '<div class="fc-b"><div class="fc-h"><span class="fc-mark">' + factIcon(dir, 20) + '</span><span class="fc-dir">' + d.name + (r.who ? '<em>' + esc(r.who) + '</em>' : '') + '</span></div>' +
      '<h2 class="fc-t">' + esc(f.title) + '</h2>' + paras.filter(function (p) { return p !== f.title; }).map(function (p) { return '<p class="fc-s">' + lr(esc(p)) + '</p>'; }).join('') +
      (cert ? '<p class="fc-note"><b>' + cert[0].charAt(0).toUpperCase() + cert[0].slice(1) + '.</b> ' + cert[1] + '</p>' : '') +
      (srcs && !repeat ? '<div class="fc-sources"><h4>' + (hist ? 'Из истории' : 'Из Писания') + '</h4><ul>' + srcs + '</ul></div>' : '') +
      (verse || back ? '<div class="fc-actions">' + (back ? '<button class="btn quiet" data-fcback>' + I('left', 18, 'currentColor', 2) + 'Назад</button>' : '') + (verse ? '<button class="btn" data-act="goverse" data-id="' + esc(verse) + '">Читать ' + esc(ref(verse)) + '</button>' : '') + '</div>' : '') +
      '</div></div>';
  }
  var fcBack = null;
  function openFactSheet(f, o) {
    var html = typeof f === 'string' ? '' : factCard(f, Object.assign({}, o, { size: 'row' }));
    var key = typeof f === 'string' ? f : (/data-fc="([^"]+)"/.exec(html) || [])[1] || fcHash(String(f.title) + '|' + fcParas(f).join(''));
    if (!FCREG[key]) return;
    if (!(sheetOn && app.querySelector('.sheet .fcsheet'))) fcBack = sheetOn ? sheetRe : null;
    openSheet(fcSheetHtml(key, fcBack), { label: FCREG[key].f.title, x: 1, cls: 'hero fcs', re: function () { openFactSheet(key); } });
  }
  app.addEventListener('click', function (e) {
    var c = e.target.closest('[data-fcfd]'); if (c) { fcPick(c); return; }
    var t = e.target.closest('[data-fc]'); if (t) { openFactSheet(t.getAttribute('data-fc')); return; }
    if (e.target.closest('[data-fcback]') && fcBack) { var b = fcBack; fcBack = null; b(); }
  });
  window.BSA_FACT = { card: factCard, cards: factCards, list: factList, rail: factRail, filter: factFilter, dir: factDir, icon: factIcon, dirs: FDIR, open: openFactSheet };

