  /* ---------- Путь (формат Исследование): page:journey, итог главы, шторки события/тумана/силуэта ----------
     Данные — journey из зоны pages (formats/research/journey/CONTRACT.md); 3D-слой — карта через map.journey в iframe. */
  // «Путь» (панорама) снят с прототипа 2026-11-24 — испытательная концепция, экспорт в «Экспорт/Путь — панорамное путешествие». Вернуть: JOURNEY = true
  var JOURNEY = false;
  function J(n) { if (!JOURNEY || !H.on('bsa.research')) return null; var p = H.zone('pages', n ? { page: 'journey', chapterId: 'JHN.' + n } : { page: 'journey' }).filter(function (x) { return x.id === 'journey'; })[0]; return p ? p.journey : null; }
  function jMapRec() { return null; }  // 3D-путь на карте заморожен (2026-11-22): вместо него панорама Исследования
  // Панорама «Пути» (formats/research/journey/panorama): данные шлёт приложение по bsa-panorama-ready
  function pano(view, extra) { return '<iframe class="jpano" src="formats/research/journey/panorama/index.html?embed=1&view=' + view + (extra || '') + '" title="Путь" tabindex="-1"></iframe>'; }
  var jColors = null;
  function jMin(n) { return Math.max(1, Math.round(words(n) / 150)); }
  function jRefs(x) { return (x.refs || []).map(function (r) { return r.label; }).join(' · '); }
  function jNode(j, id) { return j.nodes.filter(function (x) { return x.id === id; })[0]; }
  function jPlace(x) { return x.placeName || (x.place ? ent(x.place).name : ''); }
  function jUniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }
  var GEN = { 'Мф': 'Матфея', 'Мк': 'Марка', 'Лк': 'Луки', 'Ин': 'Иоанна' };
  function jFrame(view, node, cls) {  // живой слой карты: данные уходят в iframe после загрузки (jWire)
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? '&still=1' : '';
    return '<iframe class="jlv ' + (cls || '') + '" src="map/index.html?journey=1&embed=1&view=' + view + (node ? '&node=' + encodeURIComponent(node) : '') + still + '" data-view="' + view + '"' + (node ? ' data-node="' + esc(node) + '"' : '') + ' title="Карта пути" tabindex="-1" aria-hidden="true"></iframe>';
  }
  function jWire(root) {
    (root || app).querySelectorAll('iframe.jlv:not([data-wired])').forEach(function (fr) {
      fr.setAttribute('data-wired', 1);
      fr.addEventListener('load', function () { jPost(fr); });
    });
  }
  var JLOAD = '<div class="jload" aria-live="polite"><img src="assets/brand/logo-mark.webp" alt="">Путь загружается</div>';
  // постер карты пути (кадры той же камеры от сессии карты): наибольший N из готовых ≤ последней прочитанной главы
  function jPoster(j) { var k = [21, 9, 4, 0].filter(function (x) { return x <= (j.last || 0); })[0]; return '<img class="jpost" src="assets/journey/full-' + k + '.webp" alt="" draggable="false">'; }
  function jPost(fr) { var rec = jMapRec(ui.jCh); if (rec && fr.contentWindow) fr.contentWindow.postMessage({ type: 'bsa-journey', journey: JSON.parse(JSON.stringify(rec)), view: fr.dataset.view, node: fr.dataset.node }, '*'); }
  // Полоса этапов: главы группами по этапам; давние этапы бледнее, следующая глава — белая рамка
  function jBar(j) {
    var cur = j.stages.map(function (s) { return s.id; }).indexOf(j.stage), lastSt = -1;
    j.stages.forEach(function (s, i) { if (j.last >= s.from && j.last <= s.to) lastSt = i; });
    return '<div class="jbar" role="img" aria-label="Прочитано ' + j.read.length + ' ' + plural(j.read.length, 'глава', 'главы', 'глав') + ' из ' + LAST + '">' + j.stages.map(function (s, i) {
      var c = '', old = lastSt - i;
      for (var n = s.from; n <= s.to; n++) c += '<span class="' + (j.next && j.next.chapterId === 'JHN.' + n ? 'nx' : j.read.indexOf(n) >= 0 ? 'rd' + (old >= 2 ? ' o2' : old === 1 ? ' o1' : '') : '') + '"></span>';
      return '<div' + (i === j.stages.length - 1 ? ' class="fl"' : '') + (i === cur ? ' data-cur' : '') + '>' + c + '</div>';
    }).join('') + '</div>';
  }
  function jStageNo(j, id) { return j.stages.map(function (s) { return s.id; }).indexOf(id) + 1; }
  function jGo(j, label) { return j.next ? '<button class="btn w jgo" data-act="read" data-ch="' + chOf(j.next.chapterId) + '">' + (label || 'Дальше') + ' · ' + esc(j.next.label) + ' <span class="mn">· ~' + j.next.minutes + ' мин</span></button>' : ''; }
  function jTop(mid, right) { return '<header class="jtop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button>' + mid + (right || '<span style="width:44px"></span>') + '</header>'; }
  function jToggle(mode) { return '<div class="jtg" role="tablist" aria-label="Вид пути"><button role="tab" aria-selected="' + (mode === 'map') + '" class="' + (mode === 'map' ? 'on' : '') + '" data-act="jmode" data-id="map">Карта</button><button role="tab" aria-selected="' + (mode === 'list') + '" class="' + (mode === 'list' ? 'on' : '') + '" data-act="jmode" data-id="list">Список</button></div>'; }
  function pageJourney(prm) {
    var j = J(); if (!j) return titled('Путь', '<div class="empty">Путь появляется вместе с форматом «Исследование»<button class="btn sm" data-act="fmtopen" data-id="bsa.research">Открыть формат</button></div>');
    ui.jCh = j.last;
    if (prm.end) return '<div class="screen journey">' + JLOAD + pano('end', '&ch=' + prm.end) + '</div>';
    if (prm.wall) return pageJourneyFinal(j, null);
    if (!prm.all) return '<div class="screen journey">' + JLOAD + pano('full') + '</div>';  // AP1/AP6/AP7 — панорама сама
    var rec = jMapRec(), mode = rec ? (ui.jMode || 'map') : 'list';
    if (j.finished && !prm.all) return pageJourneyFinal(j, rec);
    var st = j.checkpoint || j.stages[0], k = jStageNo(j, st.id);
    if (j.last == null && rec) {  // пусто: R5-Empty (без карты — список с чекпоинтом «Ин 1»)
      return '<div class="screen journey">' + (rec ? jPoster(j) + jFrame('full', null, 'bg') + JLOAD : '') + '<div class="jveil top"></div>' + jTop('<span class="jpill">Путь<span>· Иоанн</span></span>') +
        '<div class="jveil bot"></div><section class="jfoot" aria-label="Этапы пути"><div class="jcp"><span class="mono">Этап 1 из ' + j.stages.length + '</span><b>Путь откроется с первой главы</b></div>' + jBar(j) + '</section><div class="jfix">' + jGo(j, 'Начать') + '</div></div>';
    }
    var right = rec && mode === 'map' ? '<button class="glass" data-act="jmode" data-id="top" aria-label="Весь путь сверху">' + I('map', 18, 'currentColor', 2) + '</button>' : '';
    var top = jTop(rec ? jToggle(mode) : '<span class="jpill">Путь<span>· Иоанн</span></span>', right);
    var nextCh = j.next ? chOf(j.next.chapterId) : null, cpHead = '<div class="jcp"><span class="mono">' + (nextCh === st.from ? 'Чекпоинт · ' : '') + 'Этап ' + k + ' из ' + j.stages.length + '</span><b>' + esc(st.title) + '</b>' + (j.next ? '<i>' + esc(j.next.label) + '</i>' : '') + '</div>';
    if (mode === 'map') {
      var by = jUniq(j.nodes.filter(function (x) { return x.state === 'ahead-other' && x.stage === j.stage; }).map(function (x) { return (x.refs[0] || {}).label.split(' ')[0]; }));
      return '<div class="screen journey">' + jPoster(j) + jFrame('full', null, 'bg') + JLOAD + '<div class="jveil top"></div>' + top + '<div class="jveil bot"></div><section class="jfoot" aria-label="Этапы пути">' +
        (by.length ? '<div class="jby"><span class="mono">По пути</span>' + by.map(function (b) { return '<span class="bk">' + esc(b) + '</span>'; }).join('') + 'откроются вместе со всей Библией</div>' : '') + cpHead + jBar(j) + '</section><div class="jfix">' + jGo(j) + '</div></div>';
    }
    return '<div class="screen journey jl"><div class="scroll">' + jList(j) + '<div style="height:60px"></div></div>' + top + '</div>';
  }
  // Список R6-List: главы-вехи и синоптика по порядку гармонии; давнее растворяется, впереди — до чекпоинта
  function jList(j) {
    var rows = [], nextCh = j.next ? chOf(j.next.chapterId) : null, end = (j.checkpoint || {}).to || LAST, cpDone = false;
    j.nodes.forEach(function (x) {
      var r = rows[rows.length - 1];
      if (x.kind === 'john') { if (r && r.ch === x.chapter) r.nodes.push(x); else rows.push({ ch: x.chapter, nodes: [x], state: x.state }); }
      else if (r && r.syn && r.state === x.state) r.nodes.push(x); else rows.push({ syn: true, nodes: [x], state: x.state });
    });
    var h = '<div class="jhint"><span>Путь по четырём Евангелиям</span><i></i>' + ['Мф', 'Мк', 'Лк'].map(function (b) { return '<span class="bk">' + b + '</span>'; }).join('') + '<span class="bk in">Ин</span></div><ol class="jlist" aria-label="Путь по событиям">', gapDone = {}, seenCh = {};
    rows.forEach(function (r, i) {
      if (cpDone) return;
      var ch = r.ch || (rows[i + 1] && rows[i + 1].ch) || r.nodes[0].chapter || 0, op = j.last && ch && ch < j.last && r.state !== 'next' ? Math.max(0.35, 1 - (j.last - ch) * 0.12) : 1;
      if (r.syn && r.state === 'ahead-other' && (!rows[i + 1] || !rows[i + 1].ch || rows[i + 1].ch > end)) return;
      if (r.syn) {
        var refs = jUniq([].concat.apply([], r.nodes.map(function (x) { return x.refs.map(function (f) { return f.label.split(':')[0]; }); }))).slice(0, 4).join(' · '), ttl = r.nodes.slice(0, 2).map(function (x) { return x.title; }).join(', ') + (r.nodes.length > 2 ? ' и ещё ' + (r.nodes.length - 2) : '');
        if (r.state === 'skipped') h += '<li class="syn" style="opacity:' + op.toFixed(2) + '"><button data-act="jghost" data-id="' + esc(r.nodes[0].id) + '"><span class="bk">' + esc(r.nodes[0].refs[0].label.split(' ')[0]) + '</span><span class="t"><b>' + esc(ttl) + '</b><span>' + esc(refs) + ' · пройдено, не открыто</span></span></button></li>';
        else h += '<li class="syn ahead"><button class="byway" data-act="jghost" data-id="' + esc(r.nodes[0].id) + '"><span class="mono">По пути · ' + esc(refs) + '</span><b>' + esc(ttl) + '</b><span>Откроются вместе со всей Библией</span></button></li>';
        return;
      }
      if (r.state === 'gap') {
        var g = (j.gaps || []).filter(function (x) { return r.ch >= x.from && r.ch <= x.to; })[0];
        if (!g || gapDone[g.from]) return; gapDone[g.from] = 1;
        h += '<li class="gap"><button data-act="jgap" data-id="' + g.from + '"><span class="ms gap">' + g.from + '–' + g.to + '</span><span class="t"><b>Пропущено · ' + esc(g.label) + '</b><span>' + g.events + ' ' + plural(g.events, 'событие', 'события', 'событий') + ' на этом участке</span></span>' + I('right', 16, 'var(--accent)', 2) + '</button></li>';
        return;
      }
      if (r.state === 'next') {
        cpDone = true; var st = j.checkpoint || {}, ev = r.nodes[0], av = (ev.participants || []).filter(function (p) { return /^person:/.test(p); })[0];
        h += '<li class="cp"><section aria-label="Следующая глава: Ин ' + r.ch + '"><div class="hd"><span class="ms nx">' + r.ch + '</span><span class="t"><span class="mono">' + (r.ch === st.from ? 'Чекпоинт · ' : 'Дальше · ') + 'Этап ' + jStageNo(j, st.id) + ' · ~' + jMin(r.ch) + ' мин</span><b>' + esc(st.title || '') + '</b></span></div>' +
          r.nodes.slice(0, 2).map(function (x) { return '<div class="ev">' + (av && x === ev ? avatarOf(av, 's28') : '<span class="av s28 place">' + I('pin', 14, 'currentColor') + '</span>') + '<span class="t"><b>' + esc(x.title) + '</b><span>' + esc(jPlace(x)) + ' · ' + esc(x.refs[0].label.replace(/^Ин /, '')) + '</span></span></div>'; }).join('') +
          '<button class="btn w" data-act="read" data-ch="' + r.ch + '">Читать Ин ' + r.ch + '</button></section></li>';
        return;
      }
      if (r.state === 'hidden') return;
      // у главы бывает несколько строк (между ними синоптика): «вы здесь» — только у строки с фишкой
      var key = r.nodes[0].id, open = ui.jOpen === key, places = jUniq(r.nodes.map(jPlace)), here = j.token && r.nodes.some(function (x) { return x.id === j.token.node; });
      h += '<li class="ch' + (here ? ' here' : '') + '" style="opacity:' + op.toFixed(2) + '"><button data-act="jrow" data-id="' + esc(key) + '" aria-expanded="' + open + '"><span class="ms rd' + (seenCh[r.ch] ? ' c"></span>' : '">' + r.ch + '</span>') + '<span class="t"><b>' + esc(places.length ? places.join(' → ') : r.nodes[0].title) + '</b>' + (here ? '<span class="here">вы здесь</span>' : '') + '</span>' + I(open ? 'up' : 'down', 16, 'var(--accent)', 2) + '</button>' +
        (open ? '<div class="evs">' + r.nodes.map(function (x) { return '<button data-act="jnode" data-id="' + esc(x.id) + '"><b>' + esc(x.title) + '</b><span>' + esc(jPlace(x)) + ' · ' + esc(x.refs[0].label) + '</span></button>'; }).join('') + '</div>' : '') + '</li>';
      seenCh[r.ch] = 1;
    });
    return h + '</ol><p class="jmore">Дальше откроется после чекпоинта</p>';
  }
  function pageJourneyFinal(j, rec) {
    var ev = j.nodes.filter(function (x) { return x.kind === 'john'; }), ppl = jUniq([].concat.apply([], ev.map(function (x) { return x.participants || []; })).filter(function (p) { return /^person:/.test(p); })), pl = jUniq(ev.map(function (x) { return x.place; }));
    var wall = j.stages.map(function (s) { var c = ''; for (var n = s.from; n <= s.to; n++) c += '<span>' + n + '</span>'; return '<div>' + c + '</div>'; }).join('');
    var BOOKS = [['Мф', 28, 'глав'], ['Мк', 16, 'глав'], ['Лк', 24, 'главы']];
    return '<div class="screen journey fin"><div class="scroll">' + jTop('<span class="jpill">Путь<span>· Иоанн</span></span>', rec ? '<button class="glass" data-act="jall" aria-label="Весь путь на карте">' + I('map', 18, 'currentColor', 2) + '</button>' : '') +
      '<section class="jfin" aria-label="Евангелие пройдено"><span class="mono">' + LAST + ' из ' + LAST + ' · ' + j.stages.length + ' ' + plural(j.stages.length, 'этап', 'этапа', 'этапов') + '</span><h1>Евангелие<br>пройдено</h1><div class="wall" role="list" aria-label="Все вехи глав пройдены">' + wall + '</div><p>' + ev.length + ' ' + plural(ev.length, 'событие', 'события', 'событий') + ' · ' + ppl.length + ' ' + plural(ppl.length, 'человек', 'человека', 'человек') + ' · ' + pl.length + ' ' + plural(pl.length, 'место', 'места', 'мест') + '</p></section>' +
      '<section class="jfin next" aria-label="Что дальше"><span class="mono">Что дальше</span><div class="bks">' + BOOKS.map(function (b) { return '<div><b>' + b[0] + '</b><span>' + b[1] + ' ' + b[2] + '</span></div>'; }).join('') + '</div><p>Их узлы уже стоят на пути силуэтами — тексты появятся вместе со всей Библией.</p></section><div style="height:150px"></div></div>' +
      '<div class="jfix fin"><button class="btn w" data-act="page" data-id="game">Открыть Игру</button><button class="jlink" data-act="jall">Весь путь ' + (rec ? 'на карте' : 'списком') + '</button></div></div>';
  }
  // Итог главы: отрезок пути (карта) + строка этапа + карточка пройденного этапа (R5-Seg-B, R5-Stage-A)
  function jEnd(n, fresh) {  // fresh — глава только что отмечена прочитанной: карточка этапа только в этот момент
    var j = J(n); if (!j || !H.isRead(n)) return '';
    var rec = jMapRec(n), st = j.stages.filter(function (s) { return n >= s.from && n <= s.to; })[0], k = jStageNo(j, st.id), h = '';
    ui.jCh = n;
    // AP2 «Кино»: прокрутка от прошлой точки до новой; при перечитывании — сразу последний кадр
    // AP2 «Кино» блоком в итоге главы (компактный вид < 520 px); нажатие — «Весь путь» на весь экран
    h += '<section class="jkino" aria-label="Путь главы">' + pano('end', '&ch=' + n + (fresh ? '' : '&t=999')) + '</section>';
    var sd = (fresh || ui.jFresh === n) && j.stageDone && n === j.stageDone.to ? j.stageDone : null;
    if (sd) {
      var ev = j.nodes.filter(function (x) { return x.kind === 'john' && x.stage === sd.id; });
      var met = jUniq([].concat.apply([], ev.map(function (x) { return x.participants || []; })).filter(function (p) { return /^person:/.test(p) && p !== 'person:jesus-christ'; }));
      var seen = {}; j.nodes.forEach(function (x) { if (x.kind === 'john' && x.chapter < sd.from) (x.participants || []).forEach(function (p) { seen[p] = 1; }); });
      met = met.filter(function (p) { return !seen[p]; });
      var facts = [].concat.apply([], ev.map(function (x) { return (x.facts || []).filter(function (f) { return f.open; }); })).length;
      h += '<section class="jstage" aria-label="Этап пройден"><div class="hd"><span class="ring">' + segRing(sd.total, sd.total, 44, 96, 6, 'var(--lime)', 'var(--track)', true) + '<b>' + k + '</b></span><span class="t"><span class="mono">Этап пройден</span><b>' + esc(sd.title) + '</b><span>Ин ' + sd.from + (sd.to > sd.from ? '–' + sd.to : '') + ' · ' + ev.length + ' ' + plural(ev.length, 'событие', 'события', 'событий') + '</span></span></div>' +
        (met.length || facts ? '<div class="ft"><span class="stack">' + met.slice(0, 3).map(function (p) { return avatarOf(p, 's30'); }).join('') + '</span><span class="w">' + esc(met.slice(0, 3).map(function (p) { return ent(p).name; }).join(', ')) + (facts ? (met.length ? ' · ' : '') + facts + ' ' + plural(facts, 'факт', 'факта', 'фактов') : '') + '</span>' + (sd.sparks ? '<span class="sp">★ +' + sd.sparks + '</span>' : '') + '</div>' : '') + '</section>';
    }
    return h;
  }
  // Шторка события R5-Sheet-B
  function openJNode(id) {
    var j = J(ui.jCh); if (!j) return; var x = jNode(j, id); if (!x) return;
    if (x.kind !== 'john' || x.state === 'hidden' || x.state === 'gap') return openJGhost(id);
    var b = x.place ? placeBlock(x.place) || {} : {}, rec = jMapRec(ui.jCh);
    // AP3: шапка — сцена панорамы у события (левый край прозрачный), под ней два цвета сцены
    var c = jColors || ['#2B3A41', '#1F2B31']; jColors = null;
    var head = '<div class="phead jnh" style="background:linear-gradient(180deg,' + c[0] + ' 0%,' + c[1] + ' 70%,var(--sheet) 100%)">' + pano('cover', '&node=' + encodeURIComponent(id)) + '<div class="mapfade"></div><div class="col"><span class="mono">' + esc((x.refs[0].label + ' · ' + jPlace(x)).toUpperCase()) + '</span><h2>' + esc(x.title) + '</h2></div></div>';
    var fs = x.facts || [], open = fs.filter(function (f) { return f.open; }).length;
    var h = head + '<div class="pad" style="padding-top:14px"><div class="jchips" role="list">' + (x.participants || []).map(function (p) { return '<button role="listitem" data-act="ent" data-id="' + esc(p) + '">' + (/^person:/.test(p) ? avatarOf(p, 's28') : '') + esc(ent(p).name) + '</button>'; }).join('') + '</div>' +
      ((x.refs || []).length < 2 ? '<p class="meta" style="margin:0">Только у Иоанна — в других Евангелиях этого нет.</p>' : '<p class="meta" style="margin:0">Есть и в других Евангелиях: ' + esc(x.refs.slice(1).map(function (r) { return r.label; }).join(' · ')) + '</p>') +
      (x.dispute ? '<div class="jnote">' + I('flag', 16, 'var(--meta)', 1.8) + '<span>' + esc(x.dispute.note) + '</span></div>' : '') +
      (fs.length ? '<span class="mono" style="margin-top:4px">Факты · ' + open + ' из ' + fs.length + '</span><div class="jfacts">' + fs.map(function (f) { return f.open ? '<button data-act="goverse" data-id="' + f.ref + '">' + I('check', 16, 'var(--lime)', 2.6) + '<b>' + esc(f.title) + '</b></button>' : '<button class="q" data-act="findday" data-id="' + esc(f.factId) + '" data-v="' + f.ref + '"><span class="qi">' + I('qmark', 16, '#C9D5DA', 2) + '<i></i></span><b>' + esc(f.question) + '</b></button>'; }).join('') + '</div>' : '') +
      '<button class="btn w" data-act="goverse" data-id="' + x.refs[0].ref.split('-')[0] + '">Читать ' + esc(x.refs[0].label.split('–')[0]) + '</button></div>';
    openSheet(h, { label: 'Событие: ' + x.title }); jWire(document.getElementById('layer'));
  }
  // Пятно тумана R5-Fog: без укора, сразу к первой пропущенной главе
  function openJGap(from) {
    var j = J(ui.jCh); if (!j) return; var g = (j.gaps || []).filter(function (x) { return x.from === from; })[0]; if (!g) return;
    var pl = jUniq(j.nodes.filter(function (x) { return x.kind === 'john' && x.chapter >= g.from && x.chapter <= g.to; }).map(jPlace)).slice(0, 3), c = '';
    for (var n = g.from; n <= g.to; n++) c += '<button role="listitem" data-act="read" data-ch="' + n + '"' + (n === g.from ? ' class="on"' : '') + '>' + n + '</button>';
    openSheet('<div class="pad" style="padding-top:30px"><span class="mono">Пропущено</span><h2 style="font-size:26px">' + esc(g.label) + '</h2><p class="desc" style="margin:0">' + g.events + ' ' + plural(g.events, 'событие', 'события', 'событий') + ' на этом участке пути' + (pl.length ? ' · ' + esc(pl.join(', ')) : '') + '</p><div class="jchs" role="list" aria-label="Главы участка">' + c + '</div>' +
      '<button class="btn w" data-act="read" data-ch="' + g.from + '">Читать Ин ' + g.from + ' <span class="mn">· ~' + jMin(g.from) + ' мин</span></button></div>', { label: 'Пропущено: ' + g.label });
  }
  // Силуэт R5-Ghost: событие других Евангелий / ещё не прочитанное
  function openJGhost(id) {
    var j = J(ui.jCh); if (!j) return; var x = jNode(j, id); if (!x) return;
    var b0 = (x.refs[0] || {}).label.split(' ')[0], other = x.kind === 'other';
    var h = '<div class="pad" style="padding-top:30px"><span class="jtag">' + (other ? 'Есть у ' + esc(GEN[b0] || b0) : x.state === 'gap' ? 'Пропущено · ' + esc(x.label || '') : 'Впереди · ' + esc(x.label || '')) + '</span><h2 style="font-size:24px;line-height:28px">' + esc(x.title) + '</h2><span class="refs">' + esc(x.refs[0].label) + (x.refs.length > 1 ? ' <span>· ' + esc(x.refs.slice(1).map(function (r) { return r.label; }).join(' · ')) + '</span>' : '') + '</span>' +
      (x.dispute ? '<div class="jnote"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9D5DA" stroke-width="1.8" aria-hidden="true"><rect x="7" y="7" width="10" height="10" transform="rotate(45 12 12)"/></svg><span>Хронология спорная. ' + esc(x.dispute.note) + ' Поэтому на пути два узла — каждое Евангелие на своём месте.</span></div>' : '') +
      '<p class="meta" style="margin:0">' + (other ? (x.state === 'skipped' ? 'Пройдено, не открыто. ' : '') + 'Текст появится вместе со всей Библией.' : 'Откроется, когда дойдёте до этой главы.') + '</p>' +
      (other ? '<button class="btn w" data-act="sclose">Понятно</button>' : '<button class="btn w" data-act="read" data-ch="' + x.chapter + '">Читать Ин ' + x.chapter + '</button>') + '</div>';
    openSheet(h, { label: x.title });
  }

