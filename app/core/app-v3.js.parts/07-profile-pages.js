  /* ---------- Профиль: ваш путь по книге и следы на нём ---------- */
  // Шесть направлений фактов — те же, что на карточках фактов; если общий модуль карточек есть, берём его знаки
  var PF_DIRS = [['power', 'Власть', 'shield'], ['life', 'Быт', 'home'], ['faith', 'Вера', 'star'], ['nature', 'Природа', 'map'], ['word', 'Слова', 'doc'], ['people', 'Люди', 'group']];
  var PF_FOLD = { events: 'people', mission: 'faith', legacy: 'word' };
  // Карта пути 360×524: [x, y, короткое имя остановки]. Дорога идёт змейкой, по четыре главы в ряду
  var PF_ST = [[44, 62, 'Иордан'], [134, 50, 'Кана'], [226, 64, 'Иерусалим'], [314, 54, 'Сихарь'],
    [314, 162, 'Вифезда'], [226, 174, 'Озеро'], [136, 158, 'Кущи'], [46, 168, 'Храм'],
    [44, 264, 'Силоам'], [134, 252, 'Притвор'], [224, 266, 'Вифания'], [314, 256, 'Осанна'],
    [314, 362, 'Вечеря'], [226, 374, 'Вечеря'], [136, 358, 'Лоза'], [46, 370, 'Ночь'],
    [40, 460, 'Молитва'], [112, 472, 'Кедрон'], [182, 456, 'Голгофа'], [254, 474, 'Утро'], [320, 458, 'Море']];
  var PF_H = 524;
  function pfSeg(i) {  // дорога от главы i+1 к следующей
    var a = PF_ST[i], b = PF_ST[i + 1], x1 = a[0], y1 = a[1], x2 = b[0], y2 = b[1];
    if (Math.abs(y2 - y1) > 60) { var bx = x1 > 180 ? 373 : -13; return 'M' + x1 + ' ' + y1 + 'C' + bx + ' ' + (y1 + 6) + ' ' + bx + ' ' + (y2 - 6) + ' ' + x2 + ' ' + y2; }
    var m = (x1 + x2) / 2; return 'M' + x1 + ' ' + y1 + 'C' + m + ' ' + y1 + ' ' + m + ' ' + y2 + ' ' + x2 + ' ' + y2;
  }
  /* Местность под дорогой — один нарисованный пейзаж: утро над Иорданом, холмы Самарии, озеро, стены города,
     ночь, сад и рассвет у моря. Краски — переменные (--l-*), свои в тёмной и светлой теме. Непройденное — в дымке. */
  var PF_LAND = null;
  function pfPaint() {
    var grad = function (id, c, o1, o2) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(' + c + ');stop-opacity:' + o1 + '"/><stop offset="1" style="stop-color:var(' + c + ');stop-opacity:' + o2 + '"/></linearGradient>'; };
    var glow = function (id, c, o) { return '<radialGradient id="' + id + '"><stop offset="0" style="stop-color:var(' + c + ');stop-opacity:' + o + '"/><stop offset="1" style="stop-color:var(' + c + ');stop-opacity:0"/></radialGradient>'; };
    var e = function (cx, cy, rx, ry, f) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"/>'; };
    var p = function (c, d) { return '<path class="' + c + '" d="' + d + '"/>'; };
    // гряда: мягкий слой с тонкой кромкой света
    var ridge = function (g, edge, depth) { return '<path fill="url(#' + g + ')" d="' + edge + 'V' + depth + 'H-30Z"/><path class="rim" d="' + edge + '"/>'; };
    // дерево-крона из трёх кругов на стволе, пальма, кипарис
    var olive = function (x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')"><path class="trunk" d="M-1 0c1-4-1-6-3-8M1 0c0-5 1-7 4-9M0 0v-7"/><path class="leaf" d="M-13-10a6 6 0 0 1 6-8a8 8 0 0 1 14 0a6 6 0 0 1 6 8c-3 4-8 3-10 1c-2 3-7 3-9 0c-2 2-6 2-7-1Z"/><path class="leafhi" d="M-8-15q3-4 8-4M2-17q4 0 6 3"/></g>'; };
    var palm = function (x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')"><path class="trunk w" d="M0 0q3-14 1-30"/><path class="leaf" d="M1-30q-8-9-18-3q9-2 17 5q-10-1-13 9q7-8 14-7q-2 6 0 11q1-8 3-11q6 0 11 7q-1-9-10-10q8-6 15-3q-7-10-17-2q2-8 9-10q-9-1-11 9Z"/></g>'; };
    var stars = [[12, 338], [78, 322], [104, 346], [172, 326], [190, 392], [266, 320], [290, 388], [352, 344], [20, 418], [92, 404], [178, 344], [352, 408], [66, 426], [280, 424]]
      .map(function (s, i) { return 'M' + s[0] + ' ' + s[1] + 'h.01' + (i % 4 ? '' : 'M' + (s[0] + 11) + ' ' + (s[1] + 7) + 'h.01'); }).join('');
    var h = '<defs>' + grad('pfFar', '--l-far', 1, 0) + grad('pfPeak', '--l-peak', 1, .1) + grad('pfGreen', '--l-green', 1, .05) + grad('pfStone', '--l-stone', 1, .04) +
      grad('pfNight', '--l-night', 1, .25) + grad('pfGarden', '--l-garden', .95, 0) + grad('pfWater', '--l-water', 1, .7) + glow('pfSun', '--l-sun', .75) + glow('pfLamp', '--l-lamp', .7) + glow('pfDawn', '--l-dawn', .95) + '</defs>';
    // 1. Утро за Иорданом
    h += e(186, 30, 200, 96, 'url(#pfSun)') + '<circle class="sun" cx="180" cy="17" r="10"/>' +
      ridge('pfFar', 'M-30 44C-4 30 20 24 46 34S92 46 120 30S158 14 186 26S224 34 250 24S300 4 326 16S362 34 390 22', 150) +
      p('birds', 'M112 14q4-4 7 0q3-4 7 0M134 8q3-3 5 0q2-3 5 0') +
      // Гаризим и Гевал над Сихарем
      '<path fill="url(#pfPeak)" d="M236 108L280 30Q290 14 300 28L318 58L338 34Q346 24 354 34L390 92V128H236Z"/>' + p('rim', 'M236 108L280 30Q290 14 300 28L318 58L338 34Q346 24 354 34L390 92') +
      // деревня в Кане и шесть каменных водоносов
      p('house', 'M160 44v-12h13v12ZM171 44v-18h16v18ZM186 44v-10h10v10Z') + p('win', 'M164 36h3v4h-3zM176 31h3v4h-3zM181 37h3v4h-3z') +
      [162, 171, 180].map(function (x, i) { var y = 96 - (i === 1 ? 3 : 0); return p('jar', 'M' + x + ' ' + (y - 11) + 'h5v2c3 2 3 8 0 11h-5c-3-3-3-9 0-11Z'); }).join('') +
      // колодец Иакова
      p('pole', 'M264 92v-14M280 92v-14M262 78h20M272 78v7') + p('wall', 'M261 88q11-4 22 0v9q-11 4-22 0Z') + p('rim', 'M261 88q11 4 22 0') +
      // гряда Самарии и Галилеи
      ridge('pfGreen', 'M-30 134C8 118 34 112 70 122S128 118 158 106S214 102 244 116S300 130 330 116S368 104 390 110', 252) +
      // Иордан: сужается к истоку, с бликами и камышом
      '<path fill="url(#pfWater)" d="M104 4C98 18 86 24 90 40C96 58 100 70 88 86C78 100 82 112 60 118C34 125 12 116-30 132V156C6 134 34 142 62 134C94 124 92 110 100 96C112 78 108 62 100 46C93 32 104 20 107 4Z"/>' +
      p('shine', 'M99 26q-5 6-3 12M97 62q3 9-3 18M76 116q-8 7-18 9M36 128q-12-2-24 4M94 100q-2 4-5 7') +
      p('reed', 'M74 108l-3-12M77 108v-15M80 109l4-11M12 122l-3-10M16 122v-13M20 123l4-10M112 66l2-11M115 67l5-9') +
      // Вифезда: пять крытых ходов
      p('wall', 'M258 212v-18h36v18h-4v-9a2.5 3 0 0 0-5 0v9h-2v-9a2.5 3 0 0 0-5 0v9h-2v-9a2.5 3 0 0 0-5 0v9h-2v-9a2.5 3 0 0 0-5 0v9Z') + p('rim', 'M256 194h40') +
      // Галилейское море с лодкой
      '<path fill="url(#pfWater)" d="M164 178C162 152 190 134 220 136S262 126 282 144S286 176 270 186S240 214 206 206S166 198 164 178Z"/>' +
      p('shine', 'M178 196q6 4 12 0t12 0M250 182q5 4 10 0t10 0M188 148q6-3 12 0M236 204h12M184 210h8') +
      p('boat', 'M254 146h32q-4 9-10 9h-12q-6 0-10-9Z') + p('pole', 'M269 146v-22') + p('sail', 'M271 126q11 6 12 17h-12Z') +
      // шалаши праздника Кущей и огни
      [[93, 148, 1], [178, 204, 1.15]].map(function (b) { return '<g transform="translate(' + b[0] + ' ' + b[1] + ') scale(' + b[2] + ')">' + p('pole', 'M0 0v-13M18 0v-13M9 0v-13') + p('leaf', 'M-4-12q4-7 8-4q3-6 9-2q5-4 7 1q5 0 3 6q-4-2-7 1q-4-3-8 0q-4-3-7-1q-2-1-5-1Z') + '</g>'; }).join('') +
      e(118, 196, 14, 14, 'url(#pfLamp)') + p('glint', 'M118 196h.01M108 188h.01M128 190h.01') +
      // Храм: фасад с колоннами над ступенями
      p('temple', 'M12 146v-24h64v24ZM20 122v-6h48v6ZM38 116l6-6l6 6Z') + p('gap', 'M19 144v-17M27 144v-17M35 144v-17M53 144v-17M61 144v-17M69 144v-17') + p('gold', 'M12 122h64M20 116h48') +
      // 3. Стены Иерусалима
      ridge('pfStone', 'M-30 240h14v-9h7v9h14v-9h7v9h16v-20h5v-6h6v6h5v-6h6v6h5v20h18v-9h7v9h14v-9h7v9h20l8-8h12v-14h24v14h10l6 6h16v-9h7v9h14v-9h7v9h16v-18h6v-6h6v6h6v-6h6v6h6v18h12v-9h7v9h14v-9h7v9h30', 352) +
      // притвор Соломонов, дома Вифании и гробница, пальмы Осанны
      p('cols', 'M165 244v-20M172 244v-20M179 244v-20M186 244v-20M193 244v-20') + p('wall', 'M161 224h36l-4-6h-28ZM161 244h36v4h-36Z') +
      p('house', 'M258 254v-13h14v13ZM270 254v-20h15v20Z') + p('win', 'M262 245h3v4h-3zM276 239h3v4h-3z') +
      p('wall', 'M254 304q2-22 18-22t20 22Z') + p('gap', 'M266 304v-7a6 6 0 0 1 12 0v7') + '<circle class="stone" cx="283" cy="299" r="6"/>' +
      palm(350, 268, 1) + palm(359, 298, .8) +
      // Силоам: купальня со ступенями
      p('wall', 'M72 282h36v5h-4v4h-4v4H84v-4h-4v-4h-8Z') + p('water', 'M84 287h16v4h-4v3H88v-3h-4Z') + p('shine', 'M87 289h5M94 292h3') +
      // 4. Ночь
      ridge('pfNight', 'M-30 330C2 316 30 310 68 320S128 330 166 314S232 304 262 318S326 334 356 320S380 312 390 314', 470) +
      p('stars', stars) + p('moon', 'M92 318a12 12 0 1 0 14 16a10 10 0 0 1-14-16Z') +
      // горница с освещёнными окнами
      e(272, 358, 30, 30, 'url(#pfLamp)') + p('house', 'M255 372v-28h34v28ZM253 344h38v-3h-38Z') + p('lit', 'M261 350h6v8h-6zM277 350h6v8h-6z') + p('pole', 'M289 372l12-13') +
      // виноградная лоза
      p('vine', 'M58 424c14-10 26 6 40 0s20-14 34-8s22 14 38 8') + [[72, 420], [104, 419], [142, 420], [158, 428]].map(function (g) { return '<g transform="translate(' + g[0] + ' ' + g[1] + ')">' + p('leaf', 'M0 0c-5-9 3-11 5-6c5-4 9 3 2 6Z') + p('grape', 'M3 4h.01M7 4h.01M5 8h.01') + '</g>'; }).join('') +
      // 5. Сад за потоком Кедрон, Голгофа, гробница на рассвете, море
      e(268, 466, 132, 66, 'url(#pfDawn)') +
      ridge('pfGarden', 'M-30 444C4 430 32 432 62 440S120 432 150 436S188 420 214 438S262 446 292 436S350 424 390 430', 530) +
      p('brook', 'M86 432c-10 16 6 28-4 44s-16 24-12 48') +
      olive(14, 448, 1) + olive(76, 456, 1.1) + olive(70, 500, .85) + olive(148, 504, 1) +
      p('golg', 'M148 476Q166 434 184 437T222 476Z') + p('cross', 'M184 438v-24M177 421h14M166 447v-17M161 434h10M202 447v-17M197 434h10') +
      p('rays', 'M222 448l-10-16M232 444l-3-18M242 449l10-15M249 457l15-8') +
      p('wall', 'M208 468q3-22 22-22t24 24Z') + p('lit', 'M224 468v-7a6.5 6.5 0 0 1 13 0v7Z') + '<circle class="stone" cx="242" cy="463" r="6.5"/>' +
      '<path fill="url(#pfWater)" d="M270 524C276 496 298 488 322 490S372 478 390 472V524Z"/>' + p('shine', 'M300 506q6 4 12 0t12 0M336 494h16M318 518q6 4 12 0t12 0') +
      p('boat', 'M338 510h28q-3 8-9 8h-10q-6 0-9-8Z') + p('pole', 'M352 510v-16') +
      e(286, 505, 13, 13, 'url(#pfLamp)') + p('coal', 'M280 509h12M282 506l8 4M290 506l-8 4') + p('flame', 'M286 506c-4-3-1-6 0-9c1 3 5 5 0 9Z');
    return h;
  }
  function pfLand() {
    if (!PF_LAND) PF_LAND = pfPaint();
    var far = Math.max(H.readCount() >= LAST ? LAST : pfCur(), 1), k;
    for (k = 1; k <= LAST; k++) if (H.isRead(k) && k > far) far = k;
    var y = [116, 218, 318, 420, 0][Math.min(4, far <= 16 ? Math.ceil(far / 4) - 1 : 4)];
    return '<svg class="pf-land" viewBox="0 0 360 ' + PF_H + '" aria-hidden="true">' + PF_LAND +
      (y ? '<linearGradient id="pfVeil" gradientUnits="userSpaceOnUse" x1="0" y1="' + (y - 16) + '" x2="0" y2="' + (y + 54) + '"><stop offset="0" style="stop-color:var(--ground);stop-opacity:0"/><stop offset="1" style="stop-color:var(--ground);stop-opacity:var(--l-veil)"/></linearGradient><path fill="url(#pfVeil)" d="M-30 ' + (y - 16) + 'H390V540H-30Z"/>' : '') +
      // низ картины тает в фоне — без прямого края
      '<linearGradient id="pfEnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--ground);stop-opacity:0"/><stop offset=".85" style="stop-color:var(--ground);stop-opacity:1"/></linearGradient><path fill="url(#pfEnd)" d="M-30 486H390V532H-30Z"/></svg>';
  }
  // Квадрат вокруг лиц из листа маленьких обложек (кадры 240×320 — той же нарезки, что в work/make_ill_thumbs.py)
  function pfFace(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, src = b && b.image; if (!src) return '';
    var m = /^assets\/ill\/jhn(\d+)-(anime|cube|cyber|lowpoly)\.webp$/.exec(src);
    if (!m) return '<img src="' + esc(src) + '" alt="" loading="lazy" decoding="async">';
    var a = window.BSA_ART && window.BSA_ART.of(src), i = m[1] - 1, y = 40, x = 0, s = 238;
    if (a) {
      var top = (a.box[1] + a.box[3]) / 2 * 1600 - 960 * .46; top = Math.max(Math.min(top, a.tight[1] * 1600 - 960 * .09), a.tight[3] * 1600 - 960 * .76); top = Math.max(0, Math.min(640, top));
      s = Math.max(130, Math.min(238, Math.max((a.tight[2] - a.tight[0]) * 240, (a.tight[3] - a.tight[1]) * 1600 / 3) * 1.12));
      x = Math.max(0, Math.min(240 - s, (a.tight[0] + a.tight[2]) * 120 - s / 2)); y = Math.max(0, Math.min(320 - s, ((a.tight[1] + a.tight[3]) * 800 - top) / 3 - s / 2));
    }
    return '<svg viewBox="' + (i % 7 * 240 + x + 1).toFixed(0) + ' ' + (Math.floor(i / 7) * 320 + y + 1).toFixed(0) + ' ' + (s - 2).toFixed(0) + ' ' + (s - 2).toFixed(0) + '" aria-hidden="true" focusable="false"><image href="assets/ill/thumbs-' + m[2] + '.webp" width="1680" height="960"/></svg>';
  }
  function pfCur() { return (ui.bm && ui.bm.ch) || ui.ch; }
  function pfState(n) { return H.isRead(n) ? 'прочитана' : n === pfCur() ? 'вы здесь' : 'впереди'; }
  function pfMap(sel) {
    var cur = pfCur(), read = H.readCount(), all = read >= LAST, at = all ? LAST : cur;
    var road = '', lit = '';
    for (var i = 0; i < LAST - 1; i++) { var d = pfSeg(i); road += d; if (H.isRead(i + 1)) lit += '<path d="' + d + '" style="--i:' + i + '"/>'; }
    var nodes = '';
    for (var n = 1; n <= LAST; n++) {
      var s = PF_ST[n - 1], done = H.isRead(n), now = n === at && !all;
      nodes += '<button class="pf-st' + (done ? ' done' : '') + (now ? ' now' : '') + (n === sel ? ' sel' : '') + '" data-pf="st" data-n="' + n + '" style="left:' + (s[0] / 3.6).toFixed(2) + '%;top:' + (s[1] * 100 / PF_H).toFixed(2) + '%;--i:' + (n - 1) + '" aria-pressed="' + (n === sel) + '" aria-label="Глава ' + n + ': ' + esc(chName(n)) + ', ' + pfState(n) + '">' +
        '<span class="pic" style="' + tintVars(n) + '">' + (pfFace(n) || '<i aria-hidden="true">' + n + '</i>') + '</span><span class="lb"><b>' + n + '</b> ' + s[2] + '</span></button>';
    }
    // путеводитель стоит на дороге рядом с текущей остановкой, а не поверх картины главы
    var m = PF_ST[at - 1], row = at > 16 ? 4 : Math.ceil(at / 4) - 1, ahead = row % 2 && row < 4 ? -1 : 1, left = (m[0] > 280 ? -1 : m[0] < 60 ? 1 : ahead) < 0;
    return '<div class="pf-map" role="group" aria-label="Путь по Евангелию от Иоанна: ' + read + ' из ' + LAST + ' глав прочитано">' + pfLand() +
      '<svg class="pf-road" viewBox="0 0 360 ' + PF_H + '" aria-hidden="true"><path class="dirt" d="' + road + '"/><g class="lit">' + lit + '</g></svg>' + nodes +
      '<img class="pf-mas' + (left ? ' flip' : '') + '" src="assets/guide/f2-wave.webp" alt="" aria-hidden="true" style="left:' + ((m[0] + (left ? -39 : 39)) / 3.6).toFixed(2) + '%;top:' + ((m[1] + 4) * 100 / PF_H).toFixed(2) + '%"></div>';
  }
  /* ---------- данные следов: считаются после первого кадра и живут до следующего изменения ---------- */
  var pfC = null, pfSeen = false;
  BSA.on('state', function () { pfC = null; });
  function findsByDir() {
    var ids = BSA.discoveries.list('bsa.research', 'fact').map(function (d) { return d.id; }), cnt = {}, left = {}, rest = ids.length;
    ids.forEach(function (id) { left[id] = 1; });
    var keys = rest ? Object.keys(ENT.entities).sort(function (a, b) { return (ENT.entities[a].type === 'place' ? 0 : 1) - (ENT.entities[b].type === 'place' ? 0 : 1); }) : [];
    for (var i = 0; i < keys.length && rest; i++) {
      var t = ENT.entities[keys[i]].type; if (t !== 'person' && t !== 'place') continue;
      var b = (H.zone('entity.facts', { entityId: keys[i] })[0] || {}).block; if (!b) continue;
      var groups = b.categories && t === 'person' ? b.categories.map(function (c) { return (c.items || []).map(function (f) { return [f, c.id]; }); }) : [(b.items || []).map(function (f) { return [f, f.dir || f.cat]; })];
      groups.forEach(function (g) { g.forEach(function (x) { var fid = x[0].factId || x[0].id; if (!left[fid]) return; delete left[fid]; rest--; var d = x[0].dir || x[1]; d = PF_FOLD[d] || d; cnt[d] = (cnt[d] || 0) + 1; }); });
    }
    return { total: ids.length, by: cnt };
  }
  // Ответы на вопросы путеводителя: те же значки «?», что на полях глав, и вечерние вопросы
  function myThoughts() {
    var out = [];
    ((G() && gDiary() || {}).notes || []).forEach(function (x) { out.push({ question: x.question, label: x.answer, verseId: x.verseId || 'JHN.' + x.chapter + '.1', ch: x.chapter, evening: !!x.evening }); });
    return out;
  }
  function pfData() {
    if (pfC) return pfC;
    var wait = {};  // направление → первый ещё не открытый стих в прочитанных главах и сколько таких
    ((G() && gDiary() || {}).chapters || []).forEach(function (c) {
      if (!H.isRead(c.n)) return;
      c.stops.forEach(function (s) { if (s.open) return; var d = PF_FOLD[s.dir] || s.dir, w = wait[d] || (wait[d] = { n: 0, v: s.verseId, t: s.title }); w.n++; });
    });
    return (pfC = { thoughts: myThoughts(), finds: findsByDir(), wait: wait });
  }
  // Кого вы встретили: участники событий и сцен этих глав (кроме Иисуса — Он в каждой), чаще — раньше
  function pfPeople(test) {
    var cnt = {}, first = [];
    (ENT.events || []).concat(ENT.scenes || []).forEach(function (ev) {
      if (!test(chOf(ev.ref))) return;
      (ev.participants || []).forEach(function (id) {
        var e = ENT.entities[id]; if (!e || e.type !== 'person' || id === 'person:jesus-christ') return;
        if (!cnt[id]) { cnt[id] = 0; first.push(id); } cnt[id]++;
      });
    });
    return first.sort(function (a, b) { return cnt[b] - cnt[a]; }).map(function (id) { return { id: id }; });
  }
  function pfName(id) { return ent(id).name.replace(/\s*\(.*\)/, ''); }
  function pfSign(d, s) { var F = window.BSA_FACT; return F && F.icon ? F.icon(d[0], s) : I(d[2], s, 'currentColor', 1.9); }
  /* Карточка остановки: картина главы, где и когда, ваши следы здесь */
  function pfTraces(n) {
    var h = '', th = pfData().thoughts.filter(function (x) { return x.ch === n; })[0];
    if (th) h += '<button class="pf-ans" data-act="goverse" data-id="' + th.verseId + '"><span>' + esc(th.question) + '</span><b>' + esc(th.label) + '</b></button>';
    var ppl = H.isRead(n) || n === pfCur() ? pfPeople(function (c) { return c === n; }).slice(0, 5) : [];
    if (ppl.length) h += '<div class="pf-here"><span>' + ppl.map(function (p) { return '<button data-act="ent" data-id="' + p.id + '" aria-label="' + esc(ent(p.id).name) + '">' + avatarOf(p.id) + '</button>'; }).join('') + '</span><em>' + ppl.slice(0, 2).map(function (p) { return esc(pfName(p.id)); }).join(', ') + (ppl.length > 2 ? ' и другие' : '') + '</em></div>';
    var dirs = G() ? (gBook(n) || {}).dirs || {} : {};
    var got = PF_DIRS.filter(function (d) { return (dirs[d[0]] || {}).n; });
    if (got.length) h += '<div class="pf-got" aria-label="Находки этой главы">' + got.map(function (d) { return '<span class="d-' + d[0] + '">' + pfSign(d, 16) + d[1] + ' ' + dirs[d[0]].n + '</span>'; }).join('') + '</div>';
    if (ui.bm && ui.bm.ch === n && ui.bm.v > 1) h += '<button class="pf-bm" data-act="goverse" data-id="JHN.' + n + '.' + ui.bm.v + '">' + I('mark', 16, 'currentColor', 2) + 'Закладка на стихе ' + ui.bm.v + '</button>';
    return h;
  }
  function pfCard(n, lazy) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, done = H.isRead(n), cur = pfCur(), here = n === cur && !done, when = chWhen(n);
    var go = here || (done && n === cur) ? '<button class="pf-go" data-act="continue">' + (H.readCount() || ui.bm.v > 1 ? (done ? 'Вернуться в главу ' : 'Продолжить: глава ') + n : 'Начать с главы 1') + I('arrow', 18, 'currentColor', 2.4) + '</button>'
      : '<button class="pf-go quiet" data-act="goverse" data-id="JHN.' + n + '.1">Открыть главу ' + n + I('arrow', 18, 'currentColor', 2.4) + '</button>';
    return '<article class="pf-card' + (done ? ' done' : here ? ' now' : ' ahead') + '" data-n="' + n + '">' +
      '<div class="pf-art" style="' + tintVars(n) + '">' + (b && b.image ? '<img src="' + b.image + '" alt="" data-inset="0,0.36" decoding="async">' : '') +
      '<span class="pf-tag">' + (done ? I('check', 13, 'currentColor', 3.2) + 'Прочитана' : here ? 'Вы здесь' : 'Впереди') + '</span>' +
      '<h2><b>' + n + '</b>' + hyName(chName(n)) + '</h2></div>' +
      '<div class="pf-body"><p class="pf-when">' + esc(when) + (when === chMeta(n) ? '' : ' · ' + chMeta(n).replace(/ (стих|мин)/g, '\u00a0$1').replace(/ · /g, '\u00a0·\u00a0')) + '</p><div class="pf-tr">' + (lazy ? '' : pfTraces(n)) + '</div>' + go + '</div></article>';
  }
  /* Ниже карты: ответы, люди, находки, библиотеки, форматы, настройки */
  function pfRest() {
    var cur = pfCur(), read = H.readCount(), D = pfData(), th = D.thoughts, f = D.finds, h = '';
    if (th.length || G()) {
      h += '<section class="pf-sec"><div class="pf-h"><h2>Мои мысли</h2>' + (th.length ? '<span>' + th.length + ' ' + plural(th.length, 'ответ', 'ответа', 'ответов') + '</span>' : '') + '</div>';
      var qb = !th.length && G() ? gBook(cur) : null, q1 = qb && qb.questions[0];
      h += th.length ? '<ul class="pf-th">' + th.slice().reverse().slice(0, 4).map(function (a) { return '<li><button data-act="goverse" data-id="' + a.verseId + '"><b>' + esc(a.label) + '</b><span>' + esc(a.question) + '</span><em>' + (a.evening ? 'Ин ' + a.ch + ' · вечером' : esc(ref(a.verseId))) + '</em></button></li>'; }).join('') + '</ul>'
        : '<p class="pf-lead">Здесь соберутся ваши ответы на вопросы путеводителя.' + (q1 ? ' Первый ждёт в главе ' + cur + '.' : '') + '</p>' + (q1 ? guideQuestion(q1) : '');
      h += '</section>';
    }
    var met = pfPeople(function (c) { return H.isRead(c); }), show = met.length ? met.slice(0, 7) : pfPeople(function (c) { return c === cur; }).slice(0, 4);
    if (show.length) {
      h += '<section class="pf-sec"><div class="pf-h"><h2>Люди на пути</h2>' + (met.length ? '<span>' + met.length + ' ' + plural(met.length, 'человек', 'человека', 'человек') + '</span>' : '') + '</div>';
      if (!met.length) h += '<p class="pf-lead">Они соберутся здесь по мере чтения. В главе ' + cur + ' вас ждут:</p>';
      h += '<ul class="pf-ppl' + (met.length ? '' : ' wait') + '">' + show.map(function (p) { return '<li><button data-act="ent" data-id="' + p.id + '">' + avatarOf(p.id) + '<span>' + esc(pfName(p.id)) + '</span></button></li>'; }).join('') +
        (met.length > show.length && H.on('bsa.dossier') ? '<li><button data-act="page" data-id="dossier"><i class="av more">+' + (met.length - show.length) + '</i><span>Все люди</span></button></li>' : '') + '</ul></section>';
    }
    if (f.total || G()) {
      var locked = PF_DIRS.some(function (d) { return D.wait[d[0]]; });
      h += '<section class="pf-sec"><div class="pf-h"><h2>Находки</h2><span>' + (f.total ? f.total + ' ' + plural(f.total, 'факт', 'факта', 'фактов') : 'открываются по ходу чтения') + '</span></div>' +
        (locked ? '<p class="pf-lead">Часть фактов открывается сама, пока вы читаете. Остальные ждут значка на полях — нажмите на него у стиха.</p>' : '') + '<ul class="pf-dirs">' + PF_DIRS.map(function (d) {
        var n = f.by[d[0]] || 0, w = D.wait[d[0]];
        var sub = w ? (n ? 'ещё ' + w.n + ' · ' + ref(w.v) : '«' + esc(w.t) + '»<br>' + ref(w.v)) : n ? 'открыто' : 'впереди';
        var inner = '<i>' + pfSign(d, 24) + '</i><b>' + d[1] + '</b><span>' + sub + '</span>' + (n ? '<em>' + n + '</em>' : '');
        return '<li class="pf-dir d-' + d[0] + (n ? ' has' : '') + '">' + (w ? '<button data-act="goverse" data-id="' + w.v + '" aria-label="' + d[1] + ': открыто ' + n + ', ещё ' + w.n + ' в прочитанных главах. Открыть ' + ref(w.v) + '">' + inner + '</button>' : '<div>' + inner + '</div>') + '</li>';
      }).join('') + '</ul>';
      if (G()) h += '<button class="pf-link" data-act="open" data-open="page:research" data-params="' + esc(JSON.stringify({ page: 'diary' })) + '">Открыть полевой дневник' + I('right', 17, 'currentColor', 2.2) + '</button>';
      h += '</section>';
    }
    var places = Object.keys(ENT.entities).filter(function (k) { return ENT.entities[k].type === 'place'; }).length, people = Object.keys(ENT.entities).filter(function (k) { return ENT.entities[k].type === 'person'; }).length;
    var libs = [['map', 'Места', 'assets/thumbs/map.svg', places + ' на карте'], ['dossier', 'Персонажи', 'assets/chars/nicodemus.webp', people + ' ' + plural(people, 'лицо', 'лица', 'лиц')],
      ['illustrations', 'Картины', '', read ? read + ' в коллекции' : 'собираются с главами']].filter(function (l) { return H.on('bsa.' + l[0]); });
    var mine = Object.keys(IDN).filter(function (k) { return H.status(k).wanted; });
    h += '<div class="pf-side">';
    if (libs.length) h += '<section class="pf-sec"><div class="pf-h"><h2>Библиотеки</h2></div><ul class="pf-libs">' + libs.map(function (l) { return '<li><button data-act="page" data-id="' + l[0] + '"><span class="pf-lib l-' + l[0] + '">' + (l[0] === 'illustrations' ? pfFace(4) : '<img src="' + l[2] + '" alt="" loading="lazy">') + '</span><b>' + l[1] + '</b><span>' + l[3] + '</span></button></li>'; }).join('') + '</ul></section>';
    h += '<section class="pf-sec"><div class="pf-h"><h2>Мои форматы</h2><button data-act="ws" data-id="mine">Настроить</button></div>' + (mine.length ? '<div class="pf-fmts">' + mine.map(function (k) { return '<button ' + fmtOpen(k) + '>' + fcv(k) + '<span>' + (SOFT[FMT[k].name] || (k === 'bsa.game' ? 'Игра' : FMT[k].name)) + '</span></button>'; }).join('') + '</div>' : '<p class="pf-lead">Сейчас открыт только текст Евангелия. Форматы включаются в Мастерской.</p>') + '</section>';
    h += '<section class="pf-sec" id="pfSet"><div class="pf-h"><h2>Настройки</h2></div><div class="pf-set">' +
      '<button data-act="aa">Текст и тема' + I('right', 18, 'var(--meta)', 2) + '</button>' +
      '<button data-act="howto">Как пользоваться BSA' + I('right', 18, 'var(--meta)', 2) + '</button>' +
      '<button data-act="showmode">Режим показа<span class="switch' + (ui.show ? ' on' : '') + '" role="switch" aria-checked="' + !!ui.show + '"></span></button>' +
      '<button data-act="about">О приложении' + I('right', 18, 'var(--meta)', 2) + '</button>' +
      '<button data-act="demo" data-id="resetc" class="pf-reset">' + (rstArm ? 'Точно сбросить? Нажмите ещё раз' : 'Начать заново') + '</button></div></section>';
    return h + '</div>';
  }
  // то, что не видно в первом кадре, строим сразу после него
  function pfFill() {
    var box = app.querySelector('.screen.pf .pf-rest:not([data-ok])'); if (!box) return;
    box.dataset.ok = 1; box.innerHTML = pfRest();
    var card = app.querySelector('.screen.pf .pf-card'), tr = card && card.querySelector('.pf-tr');
    if (tr && !tr.firstChild) tr.innerHTML = pfTraces(+card.dataset.n);
    var scr = box.closest('.screen'); revealImgs(scr); artScan(scr);
  }
  function renderProfile() {
    var cur = pfCur(), read = H.readCount(), all = read >= LAST;
    if (ui.pfAt !== cur + ':' + read) { ui.pfAt = cur + ':' + read; ui.pfSel = all ? LAST : cur; }
    var sel = ui.pfSel || cur, ready = (scrollMem.profile || 0) > 80 || !!rstArm;  // вернулись к прокрученному: всё сразу, иначе некуда встать
    var intro = !pfSeen; pfSeen = true;
    var line = all ? 'Прочитана вся книга — ' + LAST + '\u00a0глава Евангелия от Иоанна' : read ? 'Прочитано ' + read + ' из ' + LAST + ' главы Евангелия от Иоанна' : 'Евангелие от Иоанна, ' + LAST + '\u00a0глава. Дорога начинается у Иордана';
    if (!ready) requestAnimationFrame(function () { setTimeout(pfFill, 0); });
    return '<div class="screen pf' + (intro ? ' intro' : '') + '"><div class="scroll"><header class="pf-head"><div><h1>Ваш путь</h1><p>' + line + '</p></div><button class="pf-gear" data-pf="set" aria-label="Настройки">' + '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><circle cx="15.5" cy="7" r="2.4"/><circle cx="9.5" cy="17" r="2.4"/></svg></button></header>' +
      '<div class="pf-journey">' + pfMap(sel) + '<div class="pf-cardbox" aria-live="polite">' + pfCard(sel, !ready) + '</div></div>' +
      '<div class="pf-rest"' + (ready ? ' data-ok="1">' + pfRest() : '>') + '</div><div class="pad-nav"></div></div></div>';
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-pf]'); if (!t) return;
    var scr = t.closest('.screen'), sc = scr.querySelector('.scroll'), smooth = reduced() ? 'auto' : 'smooth';
    if (t.dataset.pf === 'set') { pfFill(); var s = scr.querySelector('#pfSet'); if (s) sc.scrollTo({ top: sc.scrollTop + s.getBoundingClientRect().top - sc.getBoundingClientRect().top - 60, behavior: smooth }); return; }
    var n = +t.dataset.n, box = scr.querySelector('.pf-cardbox');
    if (ui.pfSel !== n) {
      ui.pfSel = n; pfFill();
      scr.querySelectorAll('.pf-st').forEach(function (b) { var on = +b.dataset.n === n; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
      box.style.minHeight = box.offsetHeight + 'px'; box.innerHTML = pfCard(n, false); box.style.minHeight = '';
      revealImgs(box); artScan(box);
      if (box.animate && !reduced()) box.firstChild.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE_IN });
    }
    // карточка должна быть видна: подводим её под нижний край, карту не уводим дальше нужного
    if (sc.clientWidth < 600) {
      var cr = box.getBoundingClientRect(), vr = sc.getBoundingClientRect(), need = Math.min(cr.bottom - (vr.bottom - 92), cr.top - vr.top - 70);
      if (need > 0) sc.scrollTo({ top: sc.scrollTop + need, behavior: smooth });
    }
  });

  /* ---------- Страницы ---------- */
  function shell(body, opt) {
    opt = opt || {};
    return '<div class="screen"><div class="scroll">' + body + '<div class="pad-nav"></div></div><div class="ptop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="ptt"></span>' + (opt.right || '') + '</div>' + (opt.fix ? '<div class="fixbtn">' + opt.fix + '</div>' : '') + '</div>';
  }
  function titled(t, body) { return shell('<h1 class="ptitle" style="margin-top:110px">' + esc(t) + '</h1>' + body); }
  function renderPage(p) {
    var prm = p.params || {};
    switch (p.id) {
      case 'format': return pageFormat(prm.id);
      case 'map': return pageMap(prm.id);
      case 'person': return pagePerson(prm.id);
      case 'plinks': return pageLinks(prm.id);
      case 'place': return pagePlace(prm.id);
      case 'plchron': return pagePlChron(prm.id);
      case 'plfacts': return pagePlFacts(prm.id);
      case 'pchron': return pageChron(prm.id);
      case 'pfacts': return pageFactsP(prm.id);
      case 'pfamily': return pageFamily(prm.id);
      case 'dossier': return pageDossier();
      case 'research': return G() ? pageGuide(prm) : pageFacts();
      case 'illustrations': return pageIll();
      case 'lib': return pageLib(prm.id);
      case 'game': return pageGame();
      case 'search': return pageSearch();
      case 'biblib': return pageBibLib();
      case 'pack': return pagePack(prm.id);
      case 'author': return pageAuthor();
      case 'qr': return pageQR();
    }
    return titled('Страница', '');
  }
  var ADDS = {
    'bsa.keyverses': [['star', 'Отметка у стиха', 'Полоса слева и подпись у ключевых стихов каждой главы'], ['doc', 'Почему ключевой', 'Одна строка пояснения по нажатию на подпись'], ['lock', 'Только текст', 'Ничего не отправляет и не собирает']],
    'bsa.illustrations': [['image', 'Обложка главы', 'Картина перед текстом каждой из 21 главы'], ['style', 'Несколько стилей', 'Стиль меняется прямо на обложке, одним нажатием'], ['book', 'Коллекция', 'Картины прочитанных глав собираются в профиле']],
    'bsa.map': [['pin', 'Места в тексте', 'Названия мест открывают превью и карту'], ['route', 'Маршруты', 'Значок пути на поле: откуда и куда шли'], ['map', 'Карта', 'Земля Евангелия с событиями и участниками']],
    'bsa.dossier': [['person', 'Люди в тексте', 'Имена открывают короткое превью'], ['group', 'Связи', 'Родство и встречи — по тексту Писания'], ['book', 'Карточка человека', 'Факты с источниками, хроника и семья']],
    'bsa.research': [['q', 'Вопросы на полях', 'Значок «?» у мест, где есть над чем подумать'], ['doc', 'Источники', 'Ответы со ссылками на Писание и историю'], ['star', 'Находки', 'Факты о местах и народах собираются в профиле']],
    'bsa.game': [['game', 'Решения и последствия', 'Вы — заместитель Пилата в день суда'], ['book', 'Сохранение', 'Можно вернуться и выбрать иначе'], ['q', 'Совет', 'Лучше после 18-й главы Иоанна']]
  };
  var SRC = {
    'bsa.illustrations': 'Картины — художественная интерпретация сцен по тексту главы, не историческая реконструкция.',
    'bsa.map': 'Места и пути — по тексту Евангелия. Расположение части мест восстановлено приблизительно.',
    'bsa.dossier': 'Связи и события — по тексту Писания; историческая справка — с указанием источника в карточке.',
    'bsa.research': 'Ответы ссылаются на Писание и исторические источники. Богословских выводов формат не делает.',
    'bsa.keyverses': 'Подборка и пояснения — черновик редакции BSA, ждёт проверки.',
    'bsa.game': 'Художественная игра по мотивам Ин 18. Придуманные герои и решения отделены от текста Писания.'
  };
  function fmtInside(fid) {
    var n = ui.ch;
    if (fid === 'bsa.illustrations') { var s = styleSet(n) || styleSet(1); return s && s.list.length ? '<div class="ws-strip">' + s.list.map(function (x, i) { return '<button class="' + (i === s.k ? 'on' : '') + '" data-act="setstyle" data-id="' + x.id + '" aria-pressed="' + (i === s.k) + '"><img src="' + x.image + '" alt="" loading="lazy"><span>' + esc(x.name) + '</span></button>'; }).join('') + '</div>' : ''; }
    if (fid === 'bsa.map') return '<button class="ws-shot" data-act="page" data-id="map"><img src="assets/thumbs/map-cover.webp" alt="Карта земли Евангелия" loading="lazy"><span>Открыть карту' + I('right', 16, 'currentColor', 2.2) + '</span></button>';
    if (fid === 'bsa.dossier') return '<div class="ws-people">' + [['jesus-christ', 'Иисус'], ['nicodemus', 'Никодим'], ['samaritan-woman', 'Самарянка'], ['peter', 'Пётр'], ['martha', 'Марфа'], ['pontius-pilate', 'Пилат']].map(function (p) { return '<button data-act="ent" data-id="person:' + p[0] + '"><img src="assets/chars/' + p[0] + '.webp" alt="" loading="lazy"><span>' + p[1] + '</span></button>'; }).join('') + '</div>';
    if (fid === 'bsa.research') return '<p class="ws-said">' + MASCOT(30) + 'Путеводитель спрашивает</p><ul class="ws-qs">' + [['4:9', 'Что тебе легче: заговорить с незнакомцем или ждать, пока заговорят с тобой?'], ['5:6', 'После долгих лет болезни тебя спрашивают: «хочешь ли быть здоров?» Что ты ответишь?']].map(function (q) { return '<li><button data-act="goverse" data-id="JHN.' + q[0].replace(':', '.') + '"><em>Ин ' + q[0] + '</em><span>' + q[1] + '</span></button></li>'; }).join('') + '</ul>';
    if (fid === 'bsa.keyverses') return '<ul class="ws-qs">' + Object.keys(window.BSA_KEYVERSES || {}).filter(function (c) { return +c === n || +c === (n % LAST) + 1; }).reduce(function (a, c) { return a.concat(window.BSA_KEYVERSES[c].map(function (k) { return 'JHN.' + c + '.' + k[0]; })); }, []).map(function (id) { var v = VERSE[id]; return v ? '<li><button data-act="goverse" data-id="' + id + '"><em>' + ref(id) + '</em><span>' + esc(v.t) + '</span></button></li>' : ''; }).join('') + '</ul>';
    return '<div class="ws-cast">' + [['severus', 'Север', 'советник префекта', '#7C3742'], ['numeriy', 'Нумерий', 'казначей', '#8A6830'], ['bravus', 'Валерий', 'центурион ворот', '#83372A'], ['avdiy', 'Ионафан', 'старейшина', '#4A5878'], ['p20/theodotus_harbour', 'Феодот', 'начальник гавани', '#636E45']].map(function (c) {
      return '<button data-act="fmtopen" data-id="bsa.game" style="--c:' + c[3] + '"><span class="pic"><img src="formats/game/assets/' + c[0] + '.webp" alt="" loading="lazy"></span><b>' + c[1] + '</b><span>' + c[2] + '</span></button>'; }).join('') + '</div>';
  }
  function pageFormat(fid) {
    var f = FMT[fid]; if (!f || !IDN[fid]) return titled('Формат', '');
    var st = H.status(fid), m = H.man(fid) || {}, lay = {}; if (st.enabled) lay[fid] = true;
    var verse = fid === 'bsa.keyverses' ? 'JHN.4.14' : fid === 'bsa.game' ? 'JHN.18.33' : 'JHN.4.9';
    var req = (m.requires || []).map(function (r) { return FMT[r] ? FMT[r].name : r; });
    var body = '<div class="ws-fhero" style="--c:' + IDN[fid].c + '">' + fcv(fid, 'hero') + '<div class="ws-fh"><em>' + I('shield', 13, 'currentColor', 2.2) + (fid === 'bsa.game' ? 'Игра от команды BSA · 16+' : 'Официальный формат BSA') + '</em><h1>' + esc(f.name) + '</h1><p>' + IDN[fid].p + '</p></div></div>' +
      '<div class="ws-fbody"><div class="ws-state"><span><b>' + (st.wanted ? (st.enabled ? 'Включён' : 'Ждёт условий') : st.installed ? 'Выключен' : 'Не добавлен') + '</b><span>' + IDN[fid].size + ' · работает без интернета' + (req.length ? ' · вместе с: ' + req.join(', ') : '') + '</span></span><button class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '" aria-label="' + esc(f.name) + '" data-act="fswitch" data-id="' + fid + '"></button></div>' +
      '<h2>' + (st.enabled ? 'Так он лёг на стих' : 'Включите и посмотрите на стих') + '</h2>' + lpv(lay, { verse: verse }) +
      '<h2>Что появится</h2><ul class="ws-adds">' + (ADDS[fid] || []).map(function (a) { return '<li><i>' + I(a[0], 20, 'currentColor', 1.8) + '</i><span><b>' + a[1] + '</b><span>' + a[2] + '</span></span></li>'; }).join('') + '</ul>' +
      '<h2>' + (fid === 'bsa.illustrations' ? 'Стили этой главы' : fid === 'bsa.keyverses' ? 'Подборка' : fid === 'bsa.game' ? 'Кто придёт к вам' : 'Внутри') + '</h2>' + fmtInside(fid) +
      '<h2>Тексты и источники</h2><p class="ws-src">' + SRC[fid] + ' Цитаты Писания — Синодальный перевод, без изменений.</p>' +
      (fid === 'bsa.keyverses' && st.installed ? '<button class="ws-del" data-act="fdel" data-id="' + fid + '">' + (delArm === fid ? 'Нажмите ещё раз: удалить' : 'Удалить формат') + '</button>' : '') + '</div>';
    var fix = !st.wanted ? '<button class="btn w" data-act="fswitch" data-id="' + fid + '">' + (st.installed ? 'Включить' : 'Добавить') + '</button>'
      : fid === 'bsa.game' ? '<button class="btn w" data-act="fmtopen" data-id="bsa.game">Играть</button>'
      : fid === 'bsa.keyverses' ? '<button class="btn w" data-act="kvgo">Посмотреть в главе</button>'
      : st.enabled ? '<button class="btn w" data-act="fmtlib" data-id="' + fid + '">Открыть</button>' : '';
    return shell(body, { fix: fix });
  }
  var GEO = { 'Иерусалим': [35.23, 31.78], 'Назарет': [35.30, 32.70], 'Кана': [35.34, 32.75], 'Капернаум': [35.57, 32.88], 'Вифсаида': [35.63, 32.91], 'Тивериада': [35.53, 32.79], 'Галилея': [35.38, 32.85], 'Самария': [35.20, 32.25], 'Сихарь': [35.29, 32.21], 'Иудея': [35.05, 31.55], 'Вифания': [35.26, 31.77], 'Ефраим': [35.31, 31.95], 'Енон': [35.53, 32.40], 'Иордан': [35.56, 32.30], 'Гаризим': [35.27, 32.20], 'Галилейское море': [35.59, 32.82], 'Колодезь': [35.285, 32.205] };
  function geo(id) { var e = ent(id), n = e.name || ''; if (GEO[n]) return GEO[n]; for (var k in GEO) if (n.indexOf(k) === 0 || (e.aka || []).indexOf(k) >= 0) return GEO[k]; return null; }
  function mapSvg(o) {
    var W = 390, Hh = o.h || 480;
    function P(ll) { return [(ll[0] - 34.75) / (35.9 - 34.75) * W, (33.05 - ll[1]) / (33.05 - 31.35) * Hh]; }
    var coast = [[34.95, 33.05], [34.92, 32.9], [34.88, 32.5], [34.78, 32.1], [34.65, 31.75], [34.55, 31.35]].map(function (p) { return P(p).join(','); }).join(' ');
    var lake = P([35.59, 32.82]), dead = P([35.5, 31.5]);
    var s = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" width="100%" height="' + Hh + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Схема карты" style="position:absolute;inset:0"><rect width="' + W + '" height="' + Hh + '" fill="#1B4D63"/><polygon points="' + coast + ' ' + W + ',' + Hh + ' ' + W + ',0" fill="#3A4B33"/>' +
      '<ellipse cx="' + lake[0] + '" cy="' + lake[1] + '" rx="12" ry="22" fill="#2F7AA0"/><ellipse cx="' + dead[0] + '" cy="' + dead[1] + '" rx="11" ry="40" fill="#2F7AA0"/><path d="M' + lake[0] + ' ' + (lake[1] + 22) + ' C' + (lake[0] - 8) + ' ' + (lake[1] + 100) + ',' + (dead[0] + 10) + ' ' + (dead[1] - 120) + ',' + dead[0] + ' ' + (dead[1] - 40) + '" fill="none" stroke="#2F7AA0" stroke-width="3"/>';
    ['Галилея', 'Самария', 'Иудея'].forEach(function (n) { var p = P(GEO[n]); s += '<text x="' + (p[0] - 30) + '" y="' + p[1] + '" font-family="Roboto" font-weight="700" font-size="12" letter-spacing="1" fill="#F2F6F8" opacity=".6">' + n.toUpperCase() + '</text>'; });
    if (o.route) { var pts = o.route.map(geo).filter(Boolean).map(P); if (pts.length > 1) { var d = 'M' + pts[0].join(' '); for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i]; d += ' Q' + ((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.15) + ' ' + ((a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.15) + ' ' + b.join(' '); } s += '<path d="' + d + '" fill="none" stroke="#5FC2C9" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round"/>'; pts.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === pts.length - 1 ? 9 : 7) + '" fill="' + (i === pts.length - 1 ? '#5FC2C9' : '#F2F6F8') + '" stroke="#19252A" stroke-width="3"/>'; }); } }
    (o.pins || []).forEach(function (pn) { var p = P(pn.ll), on = pn.on; s += '<g data-act="' + pn.act + '" data-id="' + esc(pn.id) + '" style="cursor:pointer"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="transparent"/>' + (pn.event ? '<rect x="' + (p[0] - 8) + '" y="' + (p[1] - 8) + '" width="16" height="16" rx="5" transform="rotate(45 ' + p[0] + ' ' + p[1] + ')" fill="' + (on ? '#B8E026' : '#F2F6F8') + '" stroke="#19252A" stroke-width="2"/>' : '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (on ? 8 : 5.5) + '" fill="' + (on ? '#B8E026' : '#F2F6F8') + '" stroke="#19252A" stroke-width="2"/>') + (pn.label ? '<text x="' + (p[0] + 11) + '" y="' + (p[1] + 4) + '" font-family="Roboto" font-weight="700" font-size="11" fill="#F2F6F8" style="paint-order:stroke" stroke="#19252A" stroke-width="3">' + esc(pn.label) + '</text>' : '') + '</g>';
      if (on && pn.ring && pn.ring.length) { var show = pn.ring.slice(0, 3), extra = pn.ring.length - show.length, k = show.length + (extra > 0 ? 1 : 0); for (var j = 0; j < k; j++) { var an = -Math.PI / 2 + j * 2 * Math.PI / k, cx = p[0] + 40 * Math.cos(an), cy = p[1] + 40 * Math.sin(an), pid = show[j], b2 = pid ? personBlock(pid) : null; s += '<g' + (pid ? ' data-act="ent" data-id="' + esc(pid) + '"' : '') + '>' + (b2 && b2.avatar ? '<clipPath id="c' + j + '"><circle cx="' + cx + '" cy="' + cy + '" r="15"/></clipPath><image href="' + b2.avatar + '" x="' + (cx - 15) + '" y="' + (cy - 15) + '" width="30" height="30" clip-path="url(#c' + j + ')"/><circle cx="' + cx + '" cy="' + cy + '" r="15" fill="none" stroke="#B8E026" stroke-width="2"/>' : '<circle cx="' + cx + '" cy="' + cy + '" r="15" fill="#2B3A41" stroke="#B8E026" stroke-width="2"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-family="Roboto" font-weight="800" font-size="11" fill="#F2F6F8">' + (pid ? esc(initials(ent(pid).name)) : '+' + extra) + '</text>') + '</g>'; } } });
    return s + '</svg>';
  }
  // Камера живого превью (x,z,dist): сохраняется обработчиком превью (12); большая карта начинает с обзора и сама подлетает
  var mapCam = null;
  function mapKey(src) { var m = /[?&]((?:place|route)=[^&]*)/.exec(src || ''); return m ? decodeURIComponent(m[1]) : ''; }
  /* ---------- Живая карта под интерфейсом ---------- */
  // Карта лежит отдельным слоем под приложением и остаётся «тёплой»: второй раз открывается без загрузки.
  // Страница карты в приложении прозрачна; вход и выход — жест «интерфейс расходится» (04-viewer.js).
  // Пока рельеф строится, виден готовый снимок той же карты тем же кадром (assets/map/overture.webp, work/make_map_poster.mjs).
  var mapHost = null, mapWant = null, mapNow = '', mapReady = false, mapBusy = false, mapChOn = false, mapSplit = 0;
  var MAP_POSTER = 'assets/map/overture.webp';
  setTimeout(function () { var im = new Image(); im.src = MAP_POSTER; if (im.decode) im.decode().catch(function () {}); }, 900);
  // места читаемой главы — в порядке появления в тексте, каждый объект карты один раз: [ключ карты, имя]
  function mapChPlaces(n) {
    var first = {}, seen = {}, out = [];
    function see(k, v) { if (!k || k.indexOf('place:') !== 0 || chOf(v) !== n) return; var t = vKey(v); if (!(k in first) || t < first[k]) first[k] = t; }
    (ENT.mentions || []).forEach(function (m) { see(m.e, m.v); }); chEvents(n).concat(ENT.scenes || []).forEach(function (e) { see(e.place, e.ref); });
    Object.keys(first).sort(function (a, b) { return first[a] - first[b]; }).forEach(function (k) {
      var at = atOf(k); if (!at || seen[at]) return; seen[at] = 1; out.push([at, ent(mapEnt(at) || k).name]);
    });
    return out;
  }
  function mapOver() { return { over: { ch: ui.ch, places: mapChPlaces(ui.ch) } }; }
  function mapPayload(src) {
    var q = new URLSearchParams(String(src).split('?')[1] || '');
    if (q.get('route')) return { route: q.get('route').split(/,(?=(?:place|region|area|unit|pt):)/), names: q.get('names') ? q.get('names').split('|') : null };
    if (q.get('place')) return { place: q.get('place'), name: q.get('name') || '', note: q.get('note') || '' };
    return null;
  }
  // дороги главы: все маршруты главы отдельными переходами (туда и обратно считаются одним)
  var mapChMemo = {};
  function mapChapter(n) {
    if (n in mapChMemo) return mapChMemo[n];
    var stops = [], names = [], legs = [], seen = {};
    function stop(spec, name) { var i = stops.indexOf(spec); if (i < 0) { i = stops.push(spec) - 1; names.push(name); } return i; }
    (ENT.routes || []).filter(function (r) { return chOf(r.v) === n; }).forEach(function (r) {
      var key = [r.from, r.to].sort().join('>'); if (seen[key]) return; seen[key] = 1;
      var f = H.zone('pages', { routeId: r.id }).filter(function (x) { return x.formatId === 'bsa.map' && x.embed; })[0], p = f && mapPayload(f.embed.src);
      // переход — все его точки по порядку: промежуточная «вода» делает его плаванием
      if (p && p.route && p.route.length > 1) legs.push(p.route.map(function (spec, i) { return stop(spec, i === 0 ? ent(r.from).name || '' : i === p.route.length - 1 ? ent(r.to).name || '' : (p.names || [])[i] || ''); }));
    });
    return (mapChMemo[n] = legs.length ? { route: stops, names: names, legs: legs } : null);
  }
  function mapPost(msg) { var f = mapHost && mapHost.firstElementChild; if (f && f.contentWindow) f.contentWindow.postMessage({ bsaMapApp: msg }, '*'); }
  function mapPal() { return ui.theme === 'light' ? 'parchment' : 'graphite'; }
  function mapShowMsg() { return mapPayload(mapWant.src) || mapOver(); }
  function mapStamp() { return mapWant.src + '|' + mapWant.sel + (mapPayload(mapWant.src) ? '' : '|' + ui.ch); }
  function mapMake() {
    if (mapHost) return;
    mapHost = document.createElement('div'); mapHost.className = 'maphost';
    mapHost.innerHTML = '<iframe class="mapfull" title="Карта Евангелий" allow="fullscreen"></iframe><div class="mapground" aria-hidden="true"><i class="mapposter"><img alt="" draggable="false" src="' + MAP_POSTER + '"></i><b></b></div>';
    app.parentNode.insertBefore(mapHost, app);
    window.addEventListener('resize', mapFit);
  }
  // первая загрузка страницы карты; prewarm — заранее и только в простое
  function mapLoad(src, prewarm) {
    var fr = mapHost.firstElementChild;
    if (!mapPayload(src)) { var o = mapOver().over; src += (src.indexOf('?') < 0 ? '?' : '&') + 'view=over&chn=' + o.ch + '&chp=' + encodeURIComponent(o.places.map(function (p) { return p[0] + '~' + p[1]; }).join('|')); }
    fr.setAttribute('src', src + (src.indexOf('?') < 0 ? '?' : '&') + 'inapp=1&mv=19&pal=' + mapPal() + (prewarm ? '&prewarm=1' : ''));
  }
  // later — первая загрузка ждёт конца жеста: разбор данных занимает главный поток и не должен дёргать движение
  function mapShow(later) {
    if (!mapWant) return;
    mapMake();
    var fr = mapHost.firstElementChild, key = mapStamp(), sel = mapWant.sel;
    mapHost.dataset.pal = mapPal();
    mapHost.querySelector('.mapground b').textContent = !sel || ROUTE_BY_ID[sel] ? '' : isM(sel) ? pName(sel) : ent(sel).name || '';
    mapFit(); mapHost.classList.add('on'); app.classList.add('mapunder');
    if (!fr.getAttribute('src')) { if (!later) { mapLoad(mapWant.src); mapNow = key; } return; }
    mapPost({ active: true, pal: mapPal(), reveal: mapReady });
    if (mapReady && mapNow !== key) { mapPost({ show: mapShowMsg() }); mapNow = key; }
  }
  // Прогрев: после карточки места, библиотеки или страницы карты приложение строит карту заранее — в простое и не на экране чтения
  var mapWarmT = 0;
  function mapPrewarm() {
    clearTimeout(mapWarmT);
    mapWarmT = setTimeout(function () {
      (window.requestIdleCallback || setTimeout)(function () {
        if (mapHost || !H.on('bsa.map') || document.hidden || app.querySelector(':scope > .screen #rscroll') && !app.querySelector(':scope > .layer .sheet')) return;
        var live = mapLive(''); if (!live) return;
        mapWant = { sel: '', src: live.embed.src }; mapMake(); mapFit(); mapLoad(live.embed.src, true); mapNow = mapStamp();
      });
    }, 1100);
  }
  app.addEventListener('click', function (e) {
    if (mapHost) return;
    var t = e.target.closest && e.target.closest('[data-act]');
    setTimeout(function () { var b = app.querySelector('[data-act="page"][data-id="map"]'); if (b && !b.closest('#rscroll') || t && t.dataset.act === 'fmtlib' && t.dataset.id === 'bsa.map') mapPrewarm(); }, 250);
  });
  function mapFit() { if (!mapHost) return; var s = mapHost.style; s.left = app.offsetLeft + 'px'; s.top = app.offsetTop + 'px'; s.width = app.offsetWidth + 'px'; s.height = app.offsetHeight + 'px'; }
  function mapHide() { if (!mapHost) return; mapHost.classList.remove('on'); app.classList.remove('mapunder'); mapChOn = false; mapNow = mapNow.replace(/#ch$/, ''); mapPost({ active: false }); }
  function mapCurtains(h) {
    if (h.still) return [];
    return [[0, h.splitY, -h.dT], [h.splitY, h.H - h.splitY, h.dB]].map(function (c) {
      var i = document.createElement('i'); i.className = 'mapcurtain'; i.setAttribute('aria-hidden', 'true'); i.style.top = c[0] + 'px'; i.style.height = c[1] + 'px';
      app.insertBefore(i, app.firstChild); h.add(i, [{ translate: '0px 0px' }, { translate: '0px ' + c[2] + 'px' }], h.D); return i;
    });
  }
  function mapPart(y) {
    var scrim = [].slice.call(app.querySelectorAll(':scope > .layer .scrim'));
    var h = part(app, y, { skip: scrim, duration: 520 });
    scrim.forEach(function (el) { h.add(el, [{ opacity: 1 }, { opacity: 0 }], 520, 'linear'); });
    return h;
  }
  // открыть: интерфейс расходится вверх и вниз, под ним — карта
  function mapGo(t) {
    var p = t.dataset.p || '';
    if (!mapLive(p)) return false;
    if (mapBusy) return true;
    var rs = sheetOn ? sheetRe : null, live = mapLive(p);
    finishTrans(); closeAsk(true);
    mapWant = { sel: p, src: live.embed.src };
    var R = app.getBoundingClientRect(); mapSplit = Math.round(R.height * .44);
    mapBusy = true; mapShow(true);
    var h = mapPart(mapSplit), cur = mapCurtains(h);
    if (h.still) h.add(app, [{ opacity: 1 }, { opacity: 0 }]);
    h.play(1, function () {
      h.drop(); cur.forEach(function (c) { c.remove(); });
      closeSheet(true); ui.stack.push({ id: 'map', params: { id: p }, reSheet: rs }); mapBusy = false; transition('none');
      var top = app.querySelector('.mapscr .ptop'); if (top && top.animate && !h.still) top.animate([{ translate: '0 -100px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
    return true;
  }
  // закрыть: тот же жест в обратную сторону — интерфейс возвращается поверх карты
  function mapBack() {
    if (mapBusy) return;
    mapBusy = true; mapPost({ active: false });   // пока интерфейс возвращается, карта стоит: перерисовки не отнимают кадры у жеста
    var bk = ui.stack.pop(); transition('none');
    if (bk && bk.reSheet) bk.reSheet();
    var sh = app.querySelector(':scope > .layer .sheet'); if (sh) { sh.style.transition = 'none'; sh.classList.add('in'); app.querySelector(':scope > .layer .scrim').classList.add('in'); sh.offsetWidth; sh.style.transition = ''; }
    app.classList.add('mapunder');
    var h = mapPart(mapSplit || Math.round(app.clientHeight * .44)), cur = mapCurtains(h);
    var done = function () { cur.forEach(function (c) { c.remove(); }); mapBusy = false; mapSync(); };
    if (h.still) { done(); h.drop(); return; }
    h.seek(h.T); h.join(done);
  }
  function mapSync() {
    if (mapBusy) return;
    if (app.querySelector(':scope > .screen.mapscr')) mapShow(); else mapHide();
  }
  new MutationObserver(mapSync).observe(app, { childList: true });
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-act]'); if (!t || !app.contains(t)) return;
    var a = t.dataset.act;
    if (a === 'page' && t.dataset.id === 'map') { if (mapGo(t)) { e.stopPropagation(); e.preventDefault(); } }
    else if (a === 'back' && t.closest('.mapscr')) { e.stopPropagation(); mapBack(); }
    else if (a === 'mapch') {
      e.stopPropagation(); mapChOn = !mapChOn; t.setAttribute('aria-pressed', mapChOn);
      mapPost({ show: mapChOn ? mapChapter(ui.ch) : mapShowMsg() });
    }
  }, true);
  window.addEventListener('message', function (e) {
    var d = e.data || {}, fr = mapHost && mapHost.firstElementChild; if (!fr || e.source !== fr.contentWindow) return;
    if (d.type === 'bsa-map-ready') {
      mapReady = true; mapHost.classList.add('ready'); mapContours();
      var on = mapHost.classList.contains('on');
      if (on && mapWant && mapNow !== mapStamp()) { mapPost({ show: mapShowMsg() }); mapNow = mapStamp(); }
      mapPost(on ? { active: true, reveal: true } : { active: false });
    } else if (d.type === 'bsa-map-select' && d.key) {
      if (d.cards) Object.keys(d.cards).forEach(function (k) { MOBJ[k] = d.cards[k]; });
      MOBJ[d.key] = d.card || MOBJ[d.key] || { name: d.name || d.key };
      var spec = mapId(d.key), showCard = function () { openPlace(spec, null, true); };
      if (mapContours(showCard)) showCard();
    } else if (d.type === 'bsa-map-pick' && d.key) {
      var id = mapId(d.key), fs = plFacts(id) || [], evs = plChron(id), bits = [];
      if (fs.length) bits.push(fs.length + ' ' + plural(fs.length, 'факт', 'факта', 'фактов'));
      if (evs.length) bits.push(evs.length + ' ' + plural(evs.length, 'эпизод', 'эпизода', 'эпизодов'));
      mapPost({ meta: { key: d.key, text: bits.join(' · ') } });
    }
  });
  // Что показывает живая карта для этого выбора; null — живой карты нет (плоская схема)
  function mapLive(sel) {
    var selEv = (ENT.events || []).some(function (e) { return e.id === sel; }), rt = ROUTE_BY_ID[sel];
    if (selEv || !H.on('bsa.map')) return null;
    return isM(sel) ? { embed: { src: 'map/index.html?place=' + encodeURIComponent(String(sel).slice(4)), title: 'Земля Евангелий' } } : H.zone('pages', rt ? { routeId: sel } : sel ? { entityId: sel } : {}).filter(function (f) { return f.formatId === 'bsa.map' && f.embed; })[0] || null;
  }
  function pageMap(sel) {
    var pins = [], selEv = (ENT.events || []).filter(function (e) { return e.id === sel; })[0], rt = ROUTE_BY_ID[sel];
    var live = mapLive(sel);
    if (live) {
      mapWant = { sel: String(sel || ''), src: live.embed.src };
      var stops = mapChapter(ui.ch);
      return '<div class="screen mapscr"><div class="ptop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button>' +
        (stops ? '<button class="glass mapch" data-act="mapch" aria-pressed="false">' + I('map', 16, 'currentColor', 2) + 'Дороги главы ' + ui.ch + '</button>' : '') + '</div></div>';
    }
    if (H.on('bsa.dossier')) H.ext('map.layers', { chapterId: 'JHN.' + ui.ch }).forEach(function (layer) { (layer.items || []).forEach(function (pt) { var ll = geo(pt.place); if (!ll) return; pins.push({ id: pt.eventId, ll: [ll[0] + 0.05, ll[1] - 0.04], event: true, on: pt.eventId === sel, ring: H.ext('map.eventParticipants', { eventId: pt.eventId }).map(function (a) { return a.entityId; }).filter(function (p) { return /^person:/.test(p); }), act: 'mapev' }); }); });
    Object.keys(ENT.entities).forEach(function (k) { var e = ENT.entities[k]; if (e.type === 'place' && geo(k)) pins.push({ id: k, ll: geo(k), label: (e.chapters || []).indexOf(ui.ch) >= 0 || k === sel ? e.name : '', on: k === sel, act: 'ent' }); });
    var body = '<div style="position:relative;height:560px">' + mapSvg({ pins: pins, h: 560, route: rt ? [rt.from].concat(rt.via || [], rt.to) : null }) + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(var(--ground-rgb),.6) 0%,rgba(var(--ground-rgb),0) 20%,rgba(var(--ground-rgb),0) 80%,var(--ground) 100%);pointer-events:none"></div></div>';
    if (selEv) body += '<div style="margin:0 16px" class="link-card"><span class="t"><span class="mono">Событие · ' + esc(rangeRef(selEv.ref)) + '</span><b>' + esc(selEv.title) + '</b><span class="stack" style="margin-top:8px">' + (selEv.participants || []).map(function (p) { return '<span data-act="ent" data-id="' + esc(p) + '" style="display:inline-flex;border-radius:20px">' + avatarOf(p, 's40') + '</span>'; }).join('') + '</span></span></div>';
    body += '<p class="meta" style="margin:16px 20px">Ромбы — события главы. Вокруг выбранного события — его участники.</p>';
    return shell(body, { right: '<span class="chip" style="background:rgba(15,23,26,.55);height:32px;line-height:32px;padding:0 12px">Карта</span>' });
  }
  // Древо родства: ряды по поколениям (gen от героя), родитель → ребёнок уступом, супруги линией, «названные» пунктиром.
  // Широкий ряд свёрнут: видны герой, его линия (предки, потомки и их вторые родители), супруги, остальное — «ещё N».
  var famCnt = { n: 0, hid: 0 }, famSeen = '';
  function famTree(t, heroId) {
    var COL = 82, AV = 48, HA = 60, MAX = 6, PAD = 6;
    var N = {}; t.nodes.forEach(function (n) { N[n.entityId] = n; });
    var par = {}, kids = {}, sp = {}, sib = {};
    function push(o, k, v) { (o[k] = o[k] || []).push(v); }
    t.edges.forEach(function (e) { if (!N[e.from] || !N[e.to]) return; if (e.kind === 'parent') { push(par, e.to, e); push(kids, e.from, e); } else if (e.kind === 'spouse') { push(sp, e.from, e.to); push(sp, e.to, e.from); } else { push(sib, e.from, e); push(sib, e.to, e); } });
    // брат/сестра без своего родителя в древе вешается на родителей того, с кем связан
    t.nodes.forEach(function (n) { var id = n.entityId; if (par[id]) return; (sib[id] || []).forEach(function (e) { if (e.soft) return; var o = e.from === id ? e.to : e.from; (par[o] || []).forEach(function (pe) { if ((!pe.soft || e.soft) && !(par[id] || []).some(function (x) { return x.from === pe.from; })) { var ne = { from: pe.from, to: id, kind: 'parent', soft: e.soft || pe.soft }; push(par, id, ne); push(kids, pe.from, ne); } }); }); });
    var anc = {}, desc = {}; (function up(id) { (par[id] || []).forEach(function (e) { if (!anc[e.from]) { anc[e.from] = 1; up(e.from); } }); })(heroId);
    (function down(id) { (kids[id] || []).forEach(function (e) { if (!desc[e.to]) { desc[e.to] = 1; down(e.to); } }); })(heroId);
    function score(id) { if (id === heroId) return 9; if (anc[id]) return 8; if (desc[id] && kids[id]) return 7; if ((kids[id] || []).some(function (e) { return desc[e.to] && kids[e.to]; })) return 6; if ((sp[heroId] || []).indexOf(id) >= 0) return 5; if (desc[id]) return 4; if ((kids[id] || []).some(function (e) { return desc[e.to]; })) return 3; return 0; }
    var open = (ui.famOpen && ui.famOpen.hero === heroId) ? ui.famOpen : {}, rows = {}, hidden = {};
    t.nodes.forEach(function (n) { push(rows, n.gen, n.entityId); });
    Object.keys(rows).forEach(function (g) { var r = rows[g].map(function (id, i) { return [id, score(id), i]; }).sort(function (a, b) { return b[1] - a[1] || a[2] - b[2]; }); if (r.length > MAX + 1 && !open[g]) { hidden[g] = r.length - MAX; rows[g] = r.slice(0, MAX).map(function (x) { return x[0]; }); } else rows[g] = r.map(function (x) { return x[0]; }); });
    var X = {}, vis = function (id) { return id in X; };
    function place(g, key) {
      var ids = (rows[g] || []).slice(); if (!ids.length) return;
      var k = {}; ids.forEach(function (id) { k[id] = key(id); });
      ids.forEach(function (id) { if (k[id] == null) { var s2 = (sp[id] || []).filter(function (o) { return k[o] != null; })[0]; k[id] = s2 ? k[s2] + 0.4 : 1e6; } });
      ids.sort(function (a, b) { return k[a] - k[b] || score(b) - score(a); });
      // супруги стоят рядом: линия брака не проходит сквозь чужое лицо
      if (g) { var pairs = []; ids.forEach(function (id) { if (pairs.indexOf(id) >= 0) return; pairs.push(id); (function mates(a) { (sp[a] || []).forEach(function (o) { if (ids.indexOf(o) >= 0 && pairs.indexOf(o) < 0) { pairs.push(o); mates(o); } }); })(id); }); ids = pairs; }
      var last = -1e9; ids.forEach(function (id) { var x = Math.max(k[id] >= 1e6 || (g && (sp[id] || []).some(function (o) { return X[o] === last; })) ? last + COL : k[id], last + COL); X[id] = x; last = x; });
      // ряд сдвигается так, чтобы в среднем стоять под (над) своими родителями (детьми)
      if (g) { var kk = ids.filter(function (id) { return k[id] < 1e6; }); if (kk.length) { var sh = kk.reduce(function (a, id) { return a + k[id] - X[id]; }, 0) / kk.length; ids.forEach(function (id) { X[id] += sh; }); last += sh; } }
      if (hidden[g]) X['+' + g] = last + COL;
    }
    function avg(list) { list = list.filter(vis); return list.length ? list.reduce(function (a, id) { return a + X[id]; }, 0) / list.length : null; }
    // ряд героя: братья и сёстры слева, герой, супруги справа
    var r0 = rows[0] || [], hsp = (sp[heroId] || []), left = r0.filter(function (id) { return id !== heroId && hsp.indexOf(id) < 0 && !(sp[id] || []).some(function (o) { return o === heroId; }); }), right = r0.filter(function (id) { return hsp.indexOf(id) >= 0; });
    var hl = Math.ceil(left.length / 2), ord = {}; left.slice(0, hl).concat([heroId], right, left.slice(hl)).forEach(function (id, i) { ord[id] = i * COL; });
    place(0, function (id) { return ord[id]; });
    [-1, -2].forEach(function (g) { place(g, function (id) { return avg((kids[id] || []).map(function (e) { return e.to; })); }); });
    [1, 2].forEach(function (g) { place(g, function (id) { return avg((par[id] || []).map(function (e) { return e.from; })); }); });
    var gens = Object.keys(rows).map(Number).sort(function (a, b) { return a - b; }), g0 = gens[0];
    var minX = Math.min.apply(null, Object.keys(X).map(function (k) { return X[k]; })), maxX = Math.max.apply(null, Object.keys(X).map(function (k) { return X[k]; }));
    var off = PAD + COL / 2 - minX, W = Math.round(maxX - minX + COL + PAD * 2);
    function cx(id) { return Math.round(X[id] + off); } function av(id) { return id === heroId ? HA : AV; }
    // Подпись родства от героя: путь шагами U (к родителю), D (к ребёнку), B (брат/сестра), S (супруг); если путь идёт по «названной» связи — бережные слова вместо «?»
    var KT = { U: ['отец', 'мать', 'родитель'], D: ['сын', 'дочь', 'ребёнок'], B: ['брат', 'сестра', 'брат/сестра'], S: ['муж', 'жена', 'супруг(а)'], UU: ['дед', 'бабушка', 'дед/бабушка'], DD: ['внук', 'внучка', 'внук/внучка'], UB: ['дядя', 'тётя', 'дядя/тётя'], BD: ['племянник', 'племянница', 'племянник(ца)'], UBD: ['двоюр. брат', 'двоюр. сестра', 'двоюр. брат/сестра'], UUU: ['прадед', 'прабабушка', 'прадед/прабабка'], DSD: ['внук', 'внучка', 'внук/внучка'], DDD: ['правнук', 'правнучка', 'правнук/правнучка'], DS: ['зять', 'невестка', 'супруг(а) ребёнка'], BDD: ['внучатый племянник', 'внучатая племянница', 'внучатый племянник(ца)'] };
    var SW = { BS: ['брата', 'сестры'], DDS: ['внука', 'внучки'], UUS: ['деда', 'бабушки'], UBS: ['дяди', 'тёти'], BDS: ['племянника', 'племянницы'], US: ['отца', 'матери'] }, spSoft = {}; t.edges.forEach(function (e) { if (e.kind === 'spouse') spSoft[e.from + '|' + e.to] = spSoft[e.to + '|' + e.from] = e.soft; });
    function kin(id) {
      var R = {}, q = [heroId]; R[heroId] = ['', false, [heroId]];
      while (q.length) {
        var a = q.shift(), r = R[a], nb = []; if (r[0].length >= 4) continue;
        (par[a] || []).forEach(function (e) { nb.push(['U', e.from, e.soft]); }); (kids[a] || []).forEach(function (e) { nb.push(['D', e.to, e.soft]); });
        (sib[a] || []).forEach(function (e) { nb.push(['B', e.from === a ? e.to : e.from, e.soft]); }); (sp[a] || []).forEach(function (o) { nb.push(['S', o, spSoft[a + '|' + o]]); });
        nb.forEach(function (x) { if (!R[x[1]]) { R[x[1]] = [r[0] + x[0], r[1] || !!x[2], r[2].concat(x[1])]; q.push(x[1]); } });
      }
      var r = R[id]; if (!r) return ''; var p = r[0], sx = N[id].sex, hx = N[heroId].sex, k = sx === 'm' ? 0 : sx === 'f' ? 1 : 2, w, mid = N[r[2][r[2].length - 2]] || {};
      while (p.indexOf('UD') >= 0) p = p.replace('UD', 'B');
      var adopt = /pharaoh-daughter-moses$/; // «взяла его вместо сына» (Исх 2:10)
      if (p === 'U' && adopt.test(id)) return 'приёмная мать';
      if (p === 'D' && adopt.test(heroId)) return 'приёмный сын';
      if (/^D[UB]$/.test(p) && adopt.test(heroId)) return (p === 'DU' ? KT.U[k] : KT.B[k]) + ' приёмного сына'; // родные отец/мать, брат/сестра Моисея (Исх 2:1–10)
      if (KT[p]) w = KT[p][k];
      else if (p === 'SU') w = hx === 'm' ? ['тесть', 'тёща', 'родитель жены'][k] : hx === 'f' ? ['свёкор', 'свекровь', 'родитель мужа'][k] : ['отец супруга(и)', 'мать супруга(и)', 'родитель супруга(и)'][k];
      else if (p === 'SB') w = hx === 'm' ? ['брат жены', 'сестра жены', 'родня жены'][k] : hx === 'f' ? ['брат мужа', 'сестра мужа', 'родня мужа'][k] : ['брат супруга(и)', 'сестра супруга(и)', 'родня супруга(и)'][k];
      else if (p === 'DU') w = KT.U[k] + ' ' + (mid.sex === 'm' ? 'сына' : mid.sex === 'f' ? 'дочери' : 'ребёнка');
      else if (p === 'BU') w = KT.U[k] + ' ' + (mid.sex === 'm' ? 'брата' : mid.sex === 'f' ? 'сестры' : 'брата/сестры');
      else if (SW[p] && sx === 'f' && mid.sex === 'm') w = 'жена ' + SW[p][0];
      else if (SW[p] && sx === 'm' && mid.sex === 'f') w = 'муж ' + SW[p][1];
      else if (p === 'UUB' && sx) w = KT.B[k] + ' ' + (mid.sex === 'f' ? 'бабушки' : mid.sex === 'm' ? 'деда' : 'деда/бабушки');
      else if (/^U{4,}$/.test(p)) w = 'предок, ' + p.length + ' пок.';
      else if (/^D{4,}$/.test(p)) w = 'потомок, ' + p.length + ' пок.';
      else w = 'родственник';
      return r[1] ? softKin(id, p, w, k) : w;
    }
    // Родство «по названию» (по родословию, по чтению или степень, которую понимают по-разному): подписываем тем, что говорит текст
    function softKin(id, p, w, k) {
      var a = id.slice(7), h = heroId.slice(7), BRO = /-brother-jesus$/;
      if (BRO.test(a)) return BRO.test(h) || h === 'jesus-christ' ? 'назван братом' : 'назван братом Иисуса';
      if (BRO.test(h) && a === 'jesus-christ') return 'назван братом';
      if (BRO.test(h) && a === 'mary-mother-jesus') return 'мать Иисуса';
      if (a === 'jacob-father-joseph') return h === 'joseph-husband-mary' ? 'отец, по Матфею' : 'по Матфею'; // имя в древе уже «Иаков, отец Иосифа»
      if (h === 'jacob-father-joseph') return a === 'joseph-husband-mary' ? 'сын, по Матфею' : a === 'jesus-christ' ? 'назван сыном Иосифа' : a === 'mary-mother-jesus' ? 'жена Иосифа' : w;
      if (a === 'joseph-husband-mary') return 'муж Марии';
      if (h === 'joseph-husband-mary' && a === 'jesus-christ') return 'назван сыном';
      if (p === 'S') return w + ', по чтению';
      return w;
    }
    // в семье Иисуса пояснение после запятой в имени повторяло бы подпись родства — в древе только имя
    function famName(id, hero) { var n = ent(id).name || N[id].title; return !hero && /-brother-jesus$|mary-mother-jesus$|joseph-husband-mary$/.test(id) ? n.split(',')[0] : n; }
    // высота подписи под лицом: имена и родство переносятся целиком, поэтому высоту ряда считаем по тексту
    function lines(t, n) { var c = 0, k = 1; String(t).split(/\s+/).forEach(function (w) { if (c && c + 1 + w.length > n) { k++; c = w.length; } else c += (c ? 1 : 0) + w.length; while (c > n) { k++; c -= n; } }); return t ? k : 0; }
    var ids = Object.keys(X).filter(function (x) { return x.charAt(0) !== '+'; }), KIN = {}, TXT = {};
    ids.forEach(function (id) { KIN[id] = id === heroId ? '' : kin(id); TXT[id] = lines(famName(id, id === heroId), 11) * 15 + (KIN[id] ? lines(KIN[id], 11) * 14 + 2 : 0); });
    // «названы братьями»: связь только между самими братьями и Иисусом, без линии к Марии и Иосифу
    var bg = N['person:jesus-christ'] ? N['person:jesus-christ'].gen : 0;
    var named = ids.filter(function (id) { return (sib[id] || []).some(function (e) { return e.soft && vis(e.from === id ? e.to : e.from); }) && N[id].gen === bg; });
    var labH = {}, rowY = {}, y = 8;
    gens.forEach(function (g) {
      labH[g] = Math.max.apply(null, ids.filter(function (id) { return N[id].gen === g; }).map(function (id) { return TXT[id]; }).concat(14));
      rowY[g] = y; y += HA + 6 + labH[g] + (g === bg && named.length > 1 ? 40 : 0) + 40;
    });
    var Hh = y - 26;
    function top(id) { return rowY[N[id].gen] + (id === heroId ? 0 : (HA - AV) / 2); }
    function mid(g) { return rowY[g] + HA / 2; }
    function bottom(id) { return top(id) + av(id) + 6 + TXT[id] + 6; }
    var svg = '';
    function path(d, kind) { svg += '<path d="' + d + '" class="' + (kind || 'l') + '"' + (kind ? '' : ' pathLength="1"') + '/>'; }
    // вниз от (ox, oy), по горизонтали на высоте my, вниз к (tx, ty); углы скруглены
    function elbow(ox, oy, tx, ty, my) {
      var dx = tx - ox, r = Math.min(8, Math.abs(dx) / 2), sg = dx < 0 ? -1 : 1;
      if (Math.abs(dx) < 2) return 'M' + ox + ' ' + oy + 'V' + ty;
      return 'M' + ox + ' ' + oy + 'V' + (my - r) + 'Q' + ox + ' ' + my + ' ' + (ox + sg * r) + ' ' + my + 'H' + (tx - sg * r) + 'Q' + tx + ' ' + my + ' ' + tx + ' ' + (my + r) + 'V' + ty;
    }
    // супруги
    var seen = {}; Object.keys(sp).forEach(function (a) { sp[a].forEach(function (b) { var k2 = [a, b].sort().join('|'); if (seen[k2] || !vis(a) || !vis(b)) return; seen[k2] = 1; var l = Math.min(cx(a), cx(b)), r = Math.max(cx(a), cx(b)); path('M' + l + ' ' + mid(N[a].gen) + 'H' + r); }); });
    // родитель → ребёнок: прямое родство — сплошной линией, названное — своим пунктиром от того, кто так назван
    Object.keys(par).forEach(function (c) {
      if (!vis(c)) return; var all = par[c].filter(function (e) { return vis(e.from); }); if (!all.length) return;
      var hard = all.filter(function (e) { return !e.soft; }), soft = all.filter(function (e) { return e.soft; }), my = rowY[N[c].gen] - 19, tx = cx(c), ty = top(c) - 3;
      var couple = hard.length > 1 && (sp[hard[0].from] || []).indexOf(hard[1].from) >= 0;
      if (couple) { var ox = Math.round((cx(hard[0].from) + cx(hard[1].from)) / 2); path(elbow(ox, mid(N[hard[0].from].gen), tx, ty, my)); }
      else hard.forEach(function (e) { path(elbow(cx(e.from), Math.min(bottom(e.from), my - 4), tx, ty, my)); });
      // пунктир идёт чуть выше, чтобы не сливаться со сплошной линией других родителей
      var sy = hard.length && !couple ? my - 9 : my;
      soft.forEach(function (e) { path(elbow(cx(e.from), Math.min(bottom(e.from), sy - 4), tx, ty, sy), 'd'); });
    });
    // родные братья и сёстры без общего родителя в древе — скобка сверху
    var bs = {}; Object.keys(sib).forEach(function (a) { sib[a].forEach(function (e) { var b = e.from === a ? e.to : e.from, k2 = [a, b].sort().join('|'); if (e.soft || bs[k2] || !vis(a) || !vis(b) || par[a] || par[b]) return; bs[k2] = 1; var yy = top(a) - 12; path('M' + cx(a) + ' ' + top(a) + 'V' + yy + 'H' + cx(b) + 'V' + top(b), 'l'); }); });
    var tag = '';
    if (named.length > 1) {
      var yb = rowY[bg] + HA + 6 + labH[bg] + 20, xs = named.map(cx), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
      named.forEach(function (id) { path('M' + cx(id) + ' ' + Math.min(bottom(id), yb - 8) + 'V' + yb, 'b'); });
      path('M' + x0 + ' ' + yb + 'H' + x1, 'b');
      tag = '<span class="fbro" style="left:' + Math.round((x0 + x1) / 2) + 'px;top:' + (yb + 8) + 'px">названы братьями</span>';
    }
    var key = heroId + '|' + t.nodes.length, fresh = famSeen !== key; famSeen = key;
    var h = '<div class="ftree' + (fresh ? ' draw' : '') + '"><div class="fin" style="width:' + W + 'px;height:' + Hh + 'px"><svg width="' + W + '" height="' + Hh + '" aria-hidden="true">' + svg + '</svg>' + tag;
    Object.keys(X).forEach(function (id) {
      if (id.charAt(0) === '+') { var g = +id.slice(1); h += '<button class="fmore" data-act="famrow" data-id="' + g + '" style="left:' + Math.round(X[id] + off - 26) + 'px;top:' + (rowY[g] + (HA - 52) / 2) + 'px" aria-label="Показать ещё ' + hidden[g] + '">+' + hidden[g] + '</button>'; return; }
      var hero = id === heroId;
      h += '<button class="fnode' + (hero ? ' hero' : '') + '" ' + (hero ? 'aria-current="true"' : 'data-act="page" data-id="person" data-p="' + esc(id) + '"') + ' style="left:' + (cx(id) - COL / 2) + 'px;top:' + top(id) + 'px;width:' + COL + 'px;--i:' + (N[id].gen - g0) + '">' + avatarOf(id, hero ? 'fh' : 's48') + '<span>' + esc(famName(id, hero)) + '</span>' + (hero ? '' : '<em>' + esc(KIN[id]) + '</em>') + '</button>';
    });
    var hid = Object.keys(hidden).reduce(function (a, g) { return a + hidden[g]; }, 0);
    famCnt = { n: ids.length - 1, hid: hid };
    var hx = cx(heroId), prev = ui.famX && ui.famX.key === key ? ui.famX.x : null;
    setTimeout(function () { famPan(W, hx, prev, key); }, 0);
    var hasDash = /class="d"/.test(svg), leg = '<span><i></i>прямое родство по тексту</span>' + (hasDash ? '<span><i class="d"></i>по родословию, приёмное или «назван отцом»</span>' : '') + (named.length > 1 ? '<span><i class="b"></i>названы братьями: степень родства традиции понимают по-разному</span>' : '') + (hid ? '<span>Ещё ' + hid + ' скрыто: круг «+» в ряду</span>' : '');
    return h + '</div></div><p class="meta fleg">' + leg + '</p>';
  }
  // Герой встаёт по центру, края тают только там, куда ещё можно прокрутить
  function famPan(W, hx, prev, key) {
    var el = app.querySelector('.screen:last-of-type .ftree') || app.querySelector('.ftree'); if (!el) return;
    var fin = el.firstElementChild, base = el.clientWidth >= 600 ? 1.3 : 1, fit = el.clientWidth / W, k = fit >= base ? base : fit >= base * .84 ? fit : base;
    fin.style.zoom = k;
    el.scrollLeft = prev != null ? prev : Math.round(hx * k - el.clientWidth / 2);
    var mark = function () { var m = el.scrollWidth - el.clientWidth; el.classList.toggle('more-l', el.scrollLeft > 4); el.classList.toggle('more-r', el.scrollLeft < m - 4); ui.famX = { key: key, x: el.scrollLeft }; };
    el.addEventListener('scroll', mark, { passive: true }); mark();
  }
