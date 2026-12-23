  /* ---------- Обложка главы (она же «дверь» следующей главы) ---------- */
  /* У каждой главы свой оттенок и свой живой слой. Оттенки подобраны по спокойным цветам картинки главы
     (вода, ночь, лоза, свет лампы); машинный подсчёт давал почти везде один песочный, поэтому таблица ручная.
     [тёмный — переход обложки в страницу, светлый — цифра и линия прогресса, слой, частиц, цвет частиц] */
  var TINT = {
    1: ['#1E4750', '#BFE6DF', 'motes', 22, '255,226,170'], 2: ['#3C4A22', '#DDE9B8', 'embers', 18, '255,190,110'],
    3: ['#1F2C5A', '#C3CCFF', 'stars', 34, '214,224,255'], 4: ['#5A3D1C', '#F6DCA6', 'dust', 30, '255,232,190'],
    5: ['#14505A', '#B5ECE6', 'ripple', 6, '205,250,244'], 6: ['#0F3458', '#B4DAF5', 'spray', 36, '214,238,255'],
    7: ['#593621', '#F7CFAE', 'ripple', 5, '255,230,205'], 8: ['#4A343A', '#EFCFD2', 'embers', 14, '255,214,170'],
    9: ['#125358', '#BDF0E4', 'motes', 24, '220,255,240'], 10: ['#2F4A2C', '#CFE8B8', 'dust', 24, '230,245,200'],
    11: ['#4A4636', '#E8E0C2', 'motes', 14, '255,240,205'], 12: ['#23502F', '#C8EDB4', 'leaves', 9, '176,214,120'],
    13: ['#5A3318', '#FFD3A0', 'embers', 14, '255,196,120'], 14: ['#59281F', '#FFC6AE', 'embers', 14, '255,184,128'],
    15: ['#4A5220', '#E3EFA6', 'leaves', 9, '196,220,110'], 16: ['#46304E', '#E6CDEF', 'motes', 18, '236,214,255'],
    17: ['#1B2760', '#C0C8FF', 'stars', 38, '220,228,255'], 18: ['#4E2A1E', '#FFBE94', 'embers', 20, '255,160,90'],
    19: ['#2C3644', '#CBD6E4', 'dust', 10, '205,215,228'], 20: ['#3D2F5E', '#DCCBFF', 'motes', 20, '255,214,232'],
    21: ['#24476A', '#F8D5C4', 'ripple', 6, '255,222,200']
  };
  function tintVars(n) { var t = TINT[n] || TINT[1]; return '--tint:' + t[0] + ';--tint-hi:' + t[1]; }
  // мягкий перенос: длинное слово не должно рваться посреди слога
  function hyName(s) { return esc(s).replace('Слепорождённый', 'Слепо\u00ADрождённый'); }
  // Макушки главных лиц ставим под верхними кнопками (около 125 px от верха обложки): тогда низ картинки свободен для плаката.
  // Ин 6: безопасная зона начинается с лодки, а идущий по воде ниже — берём чуть ниже, чтобы он не ушёл в тень
  function coverFocus(b) {
    var f = b.safe ? b.safe[0] : (b.focus || 0.5) - 0.11;
    if (/\/jhn19-lowpoly/.test(b.image || '')) return f + 0.1;  // здесь кресты ниже, чем в других стилях
    return /\/jhn6-/.test(b.image || '') ? f + 0.06 : f;
  }
  function coverAttrs(b) { return ' data-focus="' + coverFocus(b).toFixed(3) + '" data-t="0.24"'; }
  // Плакат главы: крупная цифра, имя главы, «где и когда». tag — заголовок на обложке, в «двери» обычный span
  function posterHtml(n, tag) {
    var name = chName(n);
    return '<div class="poster" style="' + tintVars(n) + '"><b class="pnum" aria-hidden="true">' + n + '</b><' + tag + ' class="pname"><span class="sr-only">Глава ' + n + '. </span>' + esc(name || 'Глава ' + n) + '</' + tag + '><span class="pwhen">' + esc(chWhen(n)) + '</span></div>';
  }
  // Маленькая обложка 3:4 — кадр из листа стиля assets/ill/thumbs-<стиль>.webp (7 в ряд, work/make_ill_thumbs.py).
  // viewBox вырезает кадр и ведёт себя как object-fit:cover в любой рамке. У «Динотопии» одна картинка — берём её саму
  function thumbHtml(src) {
    var m = /^assets\/ill\/jhn(\d+)-(anime|cube|cyber|lowpoly)\.webp$/.exec(src || '');
    if (!m) return '<img class="thm" loading="lazy" decoding="async" src="' + esc(src) + '" alt="">';
    var i = m[1] - 1;
    return '<svg class="thm" viewBox="' + (i % 7 * 240 + 1) + ' ' + (Math.floor(i / 7) * 320 + 1) + ' 238 318" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="assets/ill/thumbs-' + m[2] + '.webp" width="1680" height="960"/></svg>';
  }
  function coverHtml(n, mode) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, tabs = chapterTabs(n);
    var cls = mode === 'home' ? 'cover home-cover' : 'cover rc';
    if (n === 6 && img) cls += ' lit6';  // идущий по воде стоит в нижней части кадра: тень там тоньше
    var h = '<section class="' + cls + (img ? '' : ' typo') + '" aria-label="Обложка главы ' + n + '"' + (mode === 'home' ? '' : ' style="' + tintVars(n) + '"') + '>';
    if (img && mode === 'home') h += '<img class="ill" fetchpriority="high" src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-act="viewer" tabindex="0" data-focus="' + (b.focus || 0.5) + '" data-t="0.26">';
    else if (img) h += '<img class="ill" fetchpriority="high" src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-act="viewer" tabindex="0"' + coverAttrs(b) + '>';
    if (mode !== 'home') h += '<canvas class="air" aria-hidden="true"></canvas>';
    h += '<div class="shade"></div>';
    if (mode === 'home') {
      h += '<div class="top"><img src="assets/brand/logo.webp" alt="Bible Super App" style="height:28px"><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 19, 'currentColor', 2) + '</button></div>';
      var bm = ui.bm || { ch: n, v: 1 }, total = CH[n].verses.length, left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 170));
      h += '<div class="id"><div class="num">' + n + '</div><div><div class="book">Евангелие<br>от Иоанна</div><div class="meta">' + (bm.v > 1 ? 'Закладка ' + n + ':' + bm.v + ' · ещё ' + left + ' мин' : chMeta(n)) + '</div></div></div>';
      h += '<div class="prog"><i style="width:' + Math.round(100 * (bm.v - 1) / total) + '%"></i></div>';
      h += '<button class="btn go" data-act="continue">' + (bm.v > 1 || H.readCount() ? 'Продолжить' : 'Начать') + I('arrow', 18, 'currentColor', 2.4) + '</button>';
      return h + '</section>';
    }
    var sts = img ? styleSet(n) : null, on = OFFICIAL.concat('bsa.keyverses').filter(function (f) { return H.on(f); }).length;
    h += posterHtml(n, 'h1');
    h += '<div class="top3">' + libBtn() + (sts && sts.list.length > 1 ? styleBtn(n, b, sts) : '<span></span>') + '<div class="rbt"><button class="glass" data-act="layers" aria-label="Слои: включено ' + on + '">' + I('layers', 17, 'currentColor', 1.9) + '<em>' + on + '</em></button>' + marksBtn() + '</div></div>';
    return h + (img ? '<span class="vexp" aria-hidden="true">' + I('expand', 15, 'currentColor', 2) + '</span>' : '') + '</section>';
  }

  /* ---------- Живой слой обложки: один маленький холст (половина размера), 30 кадров/с, до 40 частиц ---------- */
  var air = null;
  function airStop() { if (air) { clearTimeout(air.t); cancelAnimationFrame(air.r); air = null; } }
  function airStart(cv, n) {
    airStop();
    if (!cv || reduced()) return;
    var w = Math.round(cv.clientWidth / 2), h = Math.round(cv.clientHeight / 2), cx = w && h ? cv.getContext('2d') : null;
    if (!cx) return;
    cv.width = w; cv.height = h;
    var t = TINT[n] || TINT[1], kind = t[2], col = t[4];
    var dot = document.createElement('canvas'); dot.width = dot.height = 16;
    var dx = dot.getContext('2d'), gr = dx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(.35, 'rgba(' + col + ',.7)'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    dx.fillStyle = gr; dx.fillRect(0, 0, 16, 16);
    function rnd(a, b) { return a + Math.random() * (b - a); }
    var list = [];
    for (var i = 0; i < t[3]; i++) list.push({ x: Math.random(), y: Math.random(), s: Math.random(), p: rnd(0, 6.28) });
    function sprite(x, y, r, a) { cx.globalAlpha = a; cx.drawImage(dot, x - r, y - r, r * 2, r * 2); }
    function draw(dt, time) {
      cx.clearRect(0, 0, w, h);
      list.forEach(function (p) {
        var x, y, k;
        if (kind === 'stars') {                       // небо: мерцание и еле заметный ветер
          p.x = (p.x + dt * .004) % 1;
          sprite(p.x * w, (.03 + p.y * .34) * h, 1 + p.s * 1.3, .18 + .4 * Math.pow(.5 + .5 * Math.sin(time * (.6 + p.s) + p.p), 3));
        } else if (kind === 'dust') {                 // зной и пыль: медленный снос вбок
          p.x = (p.x + dt * (.012 + p.s * .02)) % 1;
          sprite(p.x * w, (.26 + p.y * .48) * h + Math.sin(time * .7 + p.p) * 4, 1 + p.s * 1.6, .12 + .2 * Math.abs(Math.sin(time * .4 + p.p)));
        } else if (kind === 'motes') {                // свет: пылинки поднимаются
          p.y -= dt * (.008 + p.s * .014); if (p.y < 0) p.y = 1;
          sprite(p.x * w + Math.sin(time * .5 + p.p) * 6, (.12 + p.y * .72) * h, 1.2 + p.s * 2, .34 * Math.sin(Math.min(1, p.y) * Math.PI));
        } else if (kind === 'embers') {               // лампы и факелы: тёплые искры с дрожанием
          p.y -= dt * (.02 + p.s * .03); if (p.y < 0) { p.y = 1; p.x = Math.random(); }
          sprite(p.x * w + Math.sin(time * 1.3 + p.p) * 4, (.3 + p.y * .48) * h, 1 + p.s * 1.4, (.2 + .3 * Math.abs(Math.sin(time * 3 + p.p))) * p.y);
        } else if (kind === 'spray') {                // море: брызги по дуге
          k = (p.y + time * (.16 + p.s * .18)) % 1;
          x = (p.x + k * .12) % 1; y = .66 - Math.sin(k * Math.PI) * (.06 + p.s * .1);
          sprite(x * w, y * h + (p.x - .5) * h * .18, .8 + p.s * 1.4, .42 * Math.sin(k * Math.PI));
        } else if (kind === 'leaves') {               // листья: редкое кружение вниз
          p.y += dt * (.022 + p.s * .02); if (p.y > 1) { p.y = 0; p.x = Math.random(); }
          x = p.x * w + Math.sin(time * .8 + p.p) * 12; y = p.y * h * .82;
          cx.globalAlpha = .42 * Math.sin(p.y * Math.PI); cx.fillStyle = 'rgb(' + col + ')';
          cx.save(); cx.translate(x, y); cx.rotate(Math.sin(time * .9 + p.p) + p.p); cx.beginPath(); cx.ellipse(0, 0, 3.4 + p.s * 1.6, 1.3, 0, 0, 6.29); cx.fill(); cx.restore();
        } else {                                      // ripple: круги на воде
          k = (p.s + time * .11) % 1;
          cx.globalAlpha = .3 * (1 - k) * Math.min(1, k * 6); cx.strokeStyle = 'rgb(' + col + ')'; cx.lineWidth = 1;
          cx.beginPath(); cx.ellipse((.12 + p.x * .76) * w, (.56 + p.y * .16) * h, 2 + k * 26, .8 + k * 7, 0, 0, 6.29); cx.stroke();
        }
      });
      cx.globalAlpha = 1;
    }
    var S = air = { t: 0, r: 0 }, last = performance.now();
    function tick(now) {
      if (air !== S) return;
      if (!cv.isConnected) { air = null; return; }
      var sc = cv.closest('.scroll');
      // не видно или не до того: лист, полная иллюстрация, вкладка скрыта, обложка прокручена — холст спит
      if (document.hidden || viewer || sheetOn || (sc && sc.scrollTop > cv.clientHeight - 80)) {
        S.t = setTimeout(function () { last = performance.now(); S.r = requestAnimationFrame(tick); }, 400); return;
      }
      if (now - last >= 32) { var dt = Math.min(64, now - last) / 1000; last = now; draw(dt, now / 1000); }
      S.r = requestAnimationFrame(tick);
    }
    draw(0, last / 1000);
    // первые полсекунды — переход: частицы стоят и не отнимают кадры у движения
    S.t = setTimeout(function () { if (air !== S) return; last = performance.now(); S.r = requestAnimationFrame(tick); }, 620);
  }
  // Первое появление главы: один собранный выход плаката (≤700 мс). Без анимации всё и так на месте
  var revealed = 0;
  function revealCover(n) {
    if (revealed === n) return;
    revealed = n;
    var c = app.querySelector(':scope > .screen .cover.rc'), sc = document.getElementById('rscroll');
    if (!c || !c.animate || reduced() || (sc && sc.scrollTop > 200)) return;
    function a(sel, frames, dur, delay) { var el = c.querySelector(sel); if (el) el.animate(frames, { duration: dur, delay: delay, easing: EASE_IN, fill: 'backwards' }); }
    var up = function (d) { return [{ opacity: 0, translate: '0 ' + d + 'px' }, { opacity: 1, translate: '0 0' }]; };
    a('img.ill', [{ scale: '1.07' }, { scale: '1' }], 700, 0);
    a('.pnum', up(36), 560, 40); a('.pname', up(22), 540, 110); a('.pwhen', up(14), 500, 180);
  }

  /* ---------- Голоса и сцена: кто сейчас говорит, где мы и какое время суток ----------
     Разметка редакции по самому тексту (кто произносит прямую речь). Что не названо — рассказчик.
     «?» — спорное место: в Синодальном переводе нет кавычек, и толкователи расходятся, где кончается речь.
     «a+b» — в одном стихе говорят двое. Ничего не толкуется: только «кто говорит». */
  var VSPEC = {
    1: '15ib 20ib 21px+ib 22px 23ib 25px 26-27ib 29-34ib 36ib 38j+two 39j 41an 42j 43j 45ph 46na+ph 47j 48na+j 49na 50-51j',
    2: '3mj 4j 5mj 7-8j 10ru 16j 18iu 19j 20iu',
    3: '2nk 3j 4nk 5-8j 9nk 10-12j 13-21j? 26idis 27-30ib 31-36ib?',
    4: '7j 9w 10j 11-12w 13-14j 15w 16j 17w+j 18j 19-20w 21-24j 25w 26j 29w 31dis 32j 33dis 34-38j 42sm 48j 49cz 50j 51sl 52cz+sl',
    5: '6j 7bo 8j 10iu 11bo 12iu 14j 17j 19-47j',
    6: '5j 7ph 8-9an 10j 12j 14cr 20j 25cr 26-27j 28cr 29j 30-31cr 32-33j 34cr 35-40j 42iu 43-51j 52iu 53-58j 60dis 61-65j 67j 68-69pt 70j',
    7: '3-4br 6-8j 11iu 12cr 15iu 16-19j 20cr 21-24j 25-27jer 28-29j 31cr 33-34j 35-36iu 37-38j 40-42cr 45pf 46so 47-49fr 51nk 52pf',
    8: '4-5kn 7j 10j 11wm+j 12j 13fr 14-18j 19fr+j 21j 22iu 23-24j 25iu+j 26j 28-29j 31-32j 33iu 34-38j 39iu+j 40j 41j+iu 42-47j 48iu 49-51j 52-53iu 54-56j 57iu 58j',
    9: '2dis 3-5j 7j 8sb 9sb+bl 10sb 11bl 12sb+bl 15fr+bl 16fr 17fr+bl 19iu 20-21par 23par 24iu 25bl 26iu 27bl 28-29iu 30-33bl 34iu 35j 36bl 37j 38bl 39j 40fr 41j',
    10: '1-5j 7-18j 20-21cr 24iu 25-30j 32j 33iu 34-38j 41cr',
    11: '3sis 4j 7j 8dis 9-11j 12dis 14-15j 16th 21-22ma 23j 24ma 25-26j 27ma 28ma 32mr 34j+cr 36-37iu 39j+ma 40j 41-42j 43-44j 47-48pf 49-50ca 56cr',
    12: '5iz 7-8j 13cr 19fr 21gk 23-27j 28j+gl 29cr 30-32j 34cr 35-36j 44-50j',
    13: '6pt 7j 8pt+j 9pt 10j 12-20j 21j 25bd 26j 27j 31-35j 36pt+j 37pt 38j',
    14: '1-4j 5th 6-7j 8ph 9-21j 22jd 23-31j',
    15: '1-27j',
    16: '1-16j 17-18dis 19-28j 29-30dis 31-33j',
    17: '1-26j',
    18: '4j 5arr+j 7j+arr 8j 11j 17pd+pt 20-21j 22sf 23j 25ser+pt 26se 29pil 30iu 31pil+iu 33pil 34j 35pil 36j 37pil+j 38pil 39pil 40cr',
    19: '3wn 4-5pil 6pri+pil 7iu 9pil 10pil 11j 12iu 14pil 15iu+pil 21pri 22pil 24wn 26-27j 28j 30j',
    20: '2mm 13an2+mm 15j+mm 16j+mm 17j 19j 21-23j 25dis+th 26j 27j 28th 29j',
    21: '3pt+dis 5j+dis 6j 7bd 10j 12j 15-17j+pt 18-19j 21pt 22j'
  };
  // код → [имя, id персонажа, цвет (--sp-*), множественное число]
  var VWHO = {
    j: ['Иисус', 'jesus-christ', 'j'], ib: ['Иоанн Креститель', 'john-baptist', 'ib'], px: ['Посланные из Иерусалима', '', 'au', 1], two: ['Двое учеников', '', 'dis', 1],
    an: ['Андрей', 'andrew', 'dis'], ph: ['Филипп', 'philip-apostle', 'dis'], na: ['Нафанаил', 'nathanael', 'dis'], mj: ['Матерь Иисуса', 'mary-mother-jesus', 'wom'],
    ru: ['Распорядитель пира', 'wedding-master', 'ppl'], iu: ['Иудеи', '', 'au', 1], nk: ['Никодим', 'nicodemus', 'au'], idis: ['Ученики Иоанна', '', 'ib', 1],
    w: ['Самарянка', 'samaritan-woman', 'wom'], sm: ['Самаряне', '', 'ppl', 1], cz: ['Царедворец', 'royal-official-capernaum', 'ppl'], sl: ['Слуги царедворца', '', 'ppl', 1],
    bo: ['Исцелённый', 'bethesda-paralytic', 'ppl'], cr: ['Народ', '', 'ppl'], pt: ['Пётр', 'peter', 'dis'], dis: ['Ученики', '', 'dis', 1],
    br: ['Братья Иисуса', '', 'ppl', 1], jer: ['Иерусалимляне', '', 'ppl', 1], fr: ['Фарисеи', '', 'au', 1], so: ['Служители', '', 'au', 1],
    pf: ['Первосвященники и фарисеи', '', 'au', 1], kn: ['Книжники и фарисеи', '', 'au', 1], wm: ['Женщина', 'woman-adultery', 'wom'],
    sb: ['Соседи', '', 'ppl', 1], bl: ['Прозревший', 'man-born-blind', 'ppl'], par: ['Родители прозревшего', '', 'ppl', 1], th: ['Фома', 'thomas', 'dis'],
    sis: ['Марфа и Мария', '', 'wom', 1], ma: ['Марфа', 'martha', 'wom'], mr: ['Мария', 'mary-bethany', 'wom'], ca: ['Каиафа', 'caiaphas', 'au'],
    iz: ['Иуда Искариот', 'judas-iscariot', 'dis'], gk: ['Еллины', '', 'ppl', 1], gl: ['Голос с неба', '', 'j'], bd: ['Любимый ученик', 'beloved-disciple', 'dis'],
    jd: ['Иуда (не Искариот)', 'thaddaeus', 'dis'], arr: ['Пришедшие взять Его', '', 'au', 1], pd: ['Придверница', 'high-priest-maid', 'wom'],
    sf: ['Служитель', 'temple-officer-jesus', 'au'], ser: ['Стоявшие у огня', '', 'ppl', 1], se: ['Раб первосвященника', 'malchus-relative', 'au'],
    pil: ['Пилат', 'pontius-pilate', 'pil'], wn: ['Воины', '', 'au', 1], pri: ['Первосвященники', '', 'au', 1], mm: ['Мария Магдалина', 'mary-magdalene', 'wom'], an2: ['Ангелы', '', 'j', 1]
  };
  var VC = {};
  // стих главы → { who: [коды], q: спорно }
  function voicesOf(n) {
    if (VC[n]) return VC[n];
    var m = {};
    (VSPEC[n] || '').split(' ').forEach(function (t) {
      var x = /^(\d+)(?:-(\d+))?([a-z0-9+]+)(\?)?$/.exec(t); if (!x) return;
      for (var v = +x[1]; v <= +(x[2] || x[1]); v++) m[v] = { who: x[3].split('+'), q: !!x[4] };
    });
    return (VC[n] = m);
  }
  function voiceName(s) {
    if (!s) return 'Рассказ';
    var a = VWHO[s.who[0]], b = s.who[1] && VWHO[s.who[1]];
    if (s.q) return a[0] + ' или евангелист';
    return b ? a[0] + ' и ' + b[0] : a[0];
  }
  function voiceVerb(s) { return !s ? '' : s.who.length > 1 || VWHO[s.who[0]][3] ? 'Говорят' : 'Говорит'; }
  function voiceColor(c) { return 'var(--sp-' + VWHO[c][2] + ')'; }
  // Где и когда по ходу главы: только то, что сказано в самом тексте. [стих, место, время, свет: night|dawn|day|evening]
  var SCENE = {
    1: [[1, 'Пролог', '«В начале»', ''], [19, 'Вифавара у Иордана', '', ''], [29, 'У Иордана', 'на другой день', 'day'], [35, 'У Иордана', 'ещё через день', 'day'], [39, 'Где жил Иисус', 'около десятого часа', 'evening'], [43, 'Перед дорогой в Галилею', 'на другой день', 'day']],
    2: [[1, 'Кана Галилейская', 'на третий день', ''], [12, 'Капернаум', 'несколько дней', ''], [13, 'Иерусалим, храм', 'близко Пасха', 'day']],
    3: [[1, 'Иерусалим', 'ночь', 'night'], [22, 'Земля Иудейская', '', ''], [23, 'Енон близ Салима', '', '']],
    4: [[1, 'Дорога в Галилею', '', ''], [5, 'Сихарь, у колодца', 'шестой час', 'day'], [39, 'Сихарь', 'два дня', ''], [43, 'Дорога в Галилею', '', ''], [46, 'Кана Галилейская', '', '']],
    5: [[1, 'Иерусалим, у купальни', 'праздник', ''], [9, 'Иерусалим', 'суббота', 'day'], [14, 'Иерусалим, храм', '', '']],
    6: [[1, 'За морем Галилейским', 'близко Пасха', 'day'], [15, 'Гора', '', ''], [16, 'Берег моря', 'вечер', 'evening'], [17, 'В лодке', 'темнеет', 'night'], [22, 'У моря', 'на другой день', 'day'], [24, 'Капернаум', '', 'day'], [59, 'Синагога в Капернауме', '', 'day']],
    7: [[1, 'Галилея', '', ''], [10, 'Иерусалим', 'праздник кущей', ''], [14, 'Храм', 'середина праздника', 'day'], [37, 'Храм', 'великий день', 'day'], [45, 'У первосвященников', '', '']],
    8: [[1, 'Гора Елеонская', '', ''], [2, 'Храм', 'утро', 'dawn'], [20, 'Храм, у сокровищницы', '', ''], [59, 'Выход из храма', '', '']],
    9: [[1, 'Иерусалим', '', ''], [7, 'Купальня Силоам', '', ''], [8, 'Иерусалим', 'суббота', 'day'], [13, 'Перед фарисеями', 'суббота', 'day'], [35, 'После изгнания', '', '']],
    10: [[1, 'Иерусалим', '', ''], [22, 'Притвор Соломонов', 'зима', ''], [40, 'За Иорданом', '', '']],
    11: [[1, 'За Иорданом', '', ''], [17, 'У Вифании', 'четыре дня в гробе', 'day'], [38, 'У гробницы', '', ''], [45, 'Иерусалим, совет', '', ''], [54, 'Город Ефраим', '', ''], [55, 'Иерусалим', 'близко Пасха', '']],
    12: [[1, 'Вифания', 'за шесть дней до Пасхи', 'evening'], [12, 'Дорога в Иерусалим', 'на другой день', 'day'], [20, 'Иерусалим', 'праздник', 'day']],
    13: [[1, 'За вечерей', 'перед Пасхой', 'evening'], [30, 'За вечерей', 'ночь', 'night']],
    14: [[1, 'За вечерей', 'ночь', 'night'], [31, 'Встают из-за стола', 'ночь', 'night']],
    15: [[1, 'Место не названо', 'та же ночь', 'night']],
    16: [[1, 'Место не названо', 'та же ночь', 'night']],
    17: [[1, 'Молитва перед садом', 'та же ночь', 'night']],
    18: [[1, 'Сад за Кедроном', 'ночь', 'night'], [13, 'Дом Анны', 'ночь', 'night'], [15, 'Двор первосвященника', 'ночь', 'night'], [28, 'Претория', 'утро', 'dawn']],
    19: [[1, 'Претория', 'утро', 'day'], [13, 'Лифостротон', 'шестой час', 'day'], [17, 'Голгофа', 'пятница', 'day'], [38, 'Сад и гробница', 'перед субботой', 'evening']],
    20: [[1, 'У гробницы', 'ещё темно', 'dawn'], [19, 'Дом, двери заперты', 'вечер того же дня', 'evening'], [26, 'Тот же дом', 'через восемь дней', ''], [30, 'Слово автора', '', '']],
    21: [[1, 'Тивериадское море', '', ''], [3, 'В лодке', 'ночь', 'night'], [4, 'Берег', 'утро', 'dawn'], [24, 'Слово о свидетеле', '', '']]
  };
  function sceneAt(n, v) { var l = SCENE[n] || [], r = l[0]; l.forEach(function (x) { if (x[0] <= v) r = x; }); return r; }
  var TOD = {
    night: '<path d="M20 14.5A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z" fill="currentColor"/>',
    dawn: '<path d="M4 18h16M7 14.500a5 5 0 0 1 10 0M12 4v3M5.500 8l1.800 1.800M18.500 8l-1.800 1.800" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    day: '<circle cx="12" cy="12" r="4.500" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2.100 2.100M16.900 16.900L19 19M5 19l2.100-2.100M16.900 7.100L19 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    evening: '<path d="M4 17h16M7 20.500h10M7 13.500a5 5 0 0 1 10 0z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    '': '<path d="M12 21s-6-5.400-6-10.500a6 6 0 0 1 12 0C18 15.600 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="10.500" r="2" fill="currentColor"/>'
  };
  function todIcon(t) { return '<svg class="tod ' + (t || 'none') + '" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">' + TOD[t || ''] + '</svg>'; }
  // выбор читателя помним отдельно от остальных настроек
  var voicesOff = false; try { voicesOff = localStorage.getItem('bsa.voices') === '0'; } catch (e) {}
  function voicesOn() { return ui.marks && !voicesOff; }
  function setVoices(on) { voicesOff = !on; try { localStorage.setItem('bsa.voices', on ? '1' : '0'); } catch (e) {} }
  // ниточка голоса на поле: цвет говорящего; у двоих — сверху один, снизу другой
  function voiceAttr(v) {
    if (!voicesOn()) return { cls: '', style: '' };
    var n = chOf(v.id), num = vOf(v.id), m = voicesOf(n), s = m[num]; if (!s) return { cls: '', style: '' };
    var nx = m[num + 1], join = nx && nx.who.join() === s.who.join();
    var c = s.who.length > 1 ? 'linear-gradient(' + voiceColor(s.who[0]) + ' 50%,' + voiceColor(s.who[1]) + ' 50%)' : voiceColor(s.who[0]);
    return { cls: ' vc' + (join ? ' vj' : '') + (s.q ? ' vq' : ''), style: ' style="--vc:' + c + '"' };
  }
  // Полоса под шапкой: вся глава одной строкой — кто говорит и сколько (ширина — по длине стихов)
  function voiceStrip(n) {
    var vs = CH[n].verses, m = voicesOf(n), total = 0, len = vs.map(function (v) { total += v.t.length; return v.t.length; });
    var stops = [], at = 0;
    vs.forEach(function (v, i) {
      var s = m[vOf(v.id)], a = (100 * at / total).toFixed(2), b = (100 * (at + len[i]) / total).toFixed(2); at += len[i];
      var c = s ? voiceColor(s.who[0]) : 'var(--sp-none)', last = stops[stops.length - 1];
      if (last && last[0] === c) last[2] = b; else stops.push([c, a, b]);
    });
    return 'linear-gradient(90deg,' + stops.map(function (x) { return x[0] + ' ' + x[1] + '% ' + x[2] + '%'; }).join(',') + ')';
  }
  function voiceBar(n) {
    return '<div class="vbar"><span class="vline" style="background:' + voiceStrip(n) + '"></span><span class="vcur" id="vcur" aria-hidden="true"><b></b></span></div>' +
      '<button class="vnow" id="vnow" data-voices="' + n + '" aria-label="Голоса главы: кто где говорит"><span class="vsc" id="vsc"></span><span class="vsp" id="vsp"></span>' + I('down', 14, 'currentColor', 2.4) + '</button>';
  }
  // где читатель: стих у линии чтения → подпись и бегунок
  function wireVoices(sc, n) {
    var bar = document.getElementById('vnow'); if (!bar) return;
    var cur = document.getElementById('vcur'), tops = null, ids = null, h = 0, last = -1, raf = 0, ends = [], total = 0;
    CH[n].verses.forEach(function (v) { total += v.t.length; ends.push(total); });
    function measure() {
      var rows = sc.querySelectorAll('#scr .v'), base = sc.getBoundingClientRect().top - sc.scrollTop;
      tops = []; ids = []; h = sc.scrollHeight;
      rows.forEach(function (r) { tops.push(r.getBoundingClientRect().top - base); ids.push(vOf(r.dataset.vid)); });
    }
    function upd() {
      raf = 0; if (!bar.isConnected) return;
      if (!tops || h !== sc.scrollHeight) measure();
      var line = sc.scrollTop + 210, lo = 0, hi = tops.length - 1;
      while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (tops[mid] <= line) lo = mid; else hi = mid - 1; }
      var v = ids[lo] || 1;
      if (cur) cur.style.transform = 'translateX(' + (100 * (lo ? ends[lo - 1] : 0) / total).toFixed(2) + '%)';
      if (v === last) return; last = v;
      var s = voicesOf(n)[v], sp = sceneAt(n, v), where = document.getElementById('vsc'), who = document.getElementById('vsp');
      where.innerHTML = todIcon(sp[3]) + '<span>' + esc(sp[1] + (sp[2] ? ' · ' + sp[2] : '')) + '</span>';
      // спорное место не приписываем: под шапкой так и пишем, варианты — в листе «Кто говорит»
      var html = !s ? '<span class="vdot nar"></span><span>Рассказ</span>' : s.q ? '<span class="vdot dq" style="--vc:' + voiceColor(s.who[0]) + '"></span><span>Граница речи спорна</span>' :
        '<span class="vdot" style="background:' + voiceColor(s.who[0]) + '"></span><span>' + esc(voiceName(s)) + '</span>';
      if (who.innerHTML !== html) {
        who.innerHTML = html;
        if (who.animate && !reduced() && sc.scrollTop > 550) who.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE_IN });
      }
    }
    sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    laterThen(function () { tops = null; upd(); });
  }
  // Голоса главы: вся беседа по репликам — кто, с какого стиха и первые слова; нажатие ведёт к стиху
  function openVoices(n) {
    var m = voicesOf(n), runs = [], prev = null;
    CH[n].verses.forEach(function (v) {
      var num = vOf(v.id), s = m[num], k = s ? s.who.join() + (s.q ? '?' : '') : '';
      if (prev && prev.k === k) { prev.to = num; return; }
      prev = { k: k, s: s, from: num, to: num, id: v.id, t: v.t }; runs.push(prev);
    });
    function av(c) { var w = VWHO[c]; return w[1] && ENT.entities['person:' + w[1]] ? avatarOf('person:' + w[1], 's32') : '<span class="vgrp">' + esc(w[0].charAt(0)) + '</span>'; }
    function cut(t) { var q = t.indexOf(': '); if (q > 0 && q < t.length - 8) t = t.slice(q + 2); return t.length > 74 ? t.slice(0, t.lastIndexOf(' ', 72)) + '…' : t; }
    var who = {}; runs.forEach(function (r) { if (r.s) r.s.who.forEach(function (c) { who[c] = 1; }); });
    var rows = runs.map(function (r) {
      var rf = r.from === r.to ? 'ст. ' + r.from : 'ст. ' + r.from + '–' + r.to;
      if (!r.s) return '<li class="nar"><button data-vgo="' + r.id + '"><span>Рассказ</span><i>' + rf + '</i></button></li>';
      return '<li style="--vc:' + voiceColor(r.s.who[0]) + '"><button data-vgo="' + r.id + '">' + av(r.s.who[0]) + '<span class="t"><b>' + esc(voiceName(r.s)) + '<i>' + rf + '</i></b>' + (r.s.q ? '<em>граница речи спорна</em>' : '') + '<span>' + esc(cut(r.t)) + '</span></span></button></li>';
    }).join('');
    var disputed = runs.some(function (r) { return r.s && r.s.q; });
    openSheet('<div class="pad vsheet" style="' + tintVars(n) + '"><h2>Кто говорит</h2><p class="meta">Иоанн ' + n + ' · голосов: ' + Object.keys(who).length + '. Нажмите на реплику — окажетесь у стиха.</p>' +
      '<div class="vbig"><span style="background:' + voiceStrip(n) + '"></span></div>' +
      '<ol class="vturns">' + rows + '</ol>' +
      (disputed ? '<p class="meta vnoteq">Где граница речи спорна: в Синодальном переводе нет кавычек, и толкователи расходятся, продолжается ли прямая речь или это уже слова евангелиста.</p>' : '') +
      '<p class="meta">Разметка голосов и мест — редакции, по словам самого текста; требует проверки.</p>' +
      '<button class="setrow vtoggle" data-vtoggle="1"><span><b>Не показывать голоса</b><span class="meta">Вернуть можно в «Аа» — настройках чтения</span></span></button></div>', { label: 'Кто говорит в главе ' + n });
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-voices]'); if (t) { openVoices(+t.dataset.voices); return; }
    var g = e.target.closest('[data-vgo]'); if (g) { var id = g.getAttribute('data-vgo'); closeSheet(); ui.gJump = Date.now() + 1500; setTimeout(function () { scrollToVerse(id); }, 40); return; }
    if (e.target.closest('[data-vtoggle]')) { var sc = document.getElementById('rscroll'), y = sc ? sc.scrollTop : 0; setVoices(false); closeSheet(true); render(); var s2 = document.getElementById('rscroll'); if (s2) s2.scrollTop = y; }
  });

  /* ---------- «Этот миг — на обложке»: окно иллюстрации у того стиха, который она изображает ----------
     Кадр выбирает общий помощник frame() по рамкам фигур и лиц, поэтому в окне они не режутся. */
  var MOMENT = { 1: 36, 2: 9, 4: 7, 5: 9, 6: 19, 7: 14, 8: 6, 9: 7, 10: 7, 11: 44, 12: 14, 13: 5, 14: 5, 15: 5, 16: 21, 18: 18, 19: 18, 20: 11, 21: 9 };
  function momentHtml(v) {
    var n = chOf(v.id), num = vOf(v.id);
    if (MOMENT[n] !== num || !ui.marks || !H.on('bsa.illustrations')) return '';
    var b = ill(n); if (!b || !b.image) return '';
    var word = n === 15 || n === 16 ? 'Образ из этих слов' : 'Этот миг';
    // где важно действие ниже лиц (писал на земле, умывает ноги), кадр задан вручную
    var pos = n === 8 ? ' data-noart style="object-position:50% 60%"' : n === 13 ? ' data-noart style="object-position:50% 58%"' : '';
    return '<figure class="moment"><button data-act="viewer" aria-label="Открыть иллюстрацию главы целиком"><img loading="lazy" decoding="async" src="' + b.image + '" alt="Иллюстрация главы ' + n + '"' + pos + '></button><figcaption>' + word + ' — на обложке главы</figcaption></figure>';
  }
  function wireMoment(sc) {
    var f = sc.querySelector('.moment'); if (!f) return;
    var im = f.querySelector('img'), seen = false;
    function place() { frame(im); }
    if (im.complete && im.naturalWidth) laterThen(place); else im.addEventListener('load', place, { once: true });
    if (!window.IntersectionObserver || reduced() || !f.animate) return;
    var io = new IntersectionObserver(function (es) {
      if (seen || !es.some(function (x) { return x.isIntersecting; })) return;
      seen = true; io.disconnect(); place();
      im.animate([{ opacity: .25, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE_IN });
    }, { root: sc, rootMargin: '0px 0px -30% 0px' });
    io.observe(f);
  }

  /* ---------- Читалка ---------- */
  // Разметка вкл/выкл: одна кнопка и в обложке, и в шапке при прокрутке (шрифт и тема — в «Слоях»)
  function libBtn() { return '<div class="rbt" style="justify-self:start"><button class="glass" data-act="chpick" aria-label="Библия: книги и главы">' + I('book', 19, 'currentColor', 1.9) + '</button><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></div>'; }
  function marksBtn() { return '<button class="glass mk' + (ui.marks ? '' : ' off') + '" data-act="marks2" aria-pressed="' + ui.marks + '" aria-label="Разметка в тексте: ' + (ui.marks ? 'включена' : 'выключена') + '">' + I(ui.marks ? 'eye' : 'eyeoff', 18, 'currentColor', 2) + '</button>'; }
  function renderReader() {
    var n = ui.ch, h = '<div class="screen reading" style="' + tintVars(n) + '"><div class="sticky' + (voicesOn() && ui.chTab === 'text' ? ' vx' : '') + '" id="sticky"><div class="in">' + libBtn() + '<div class="capsule"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Предыдущая глава">' + I('left', 17, 'currentColor', 2) + '</button><button data-act="chpick">Иоанн ' + n + '</button><button data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Следующая глава">' + I('right', 17, 'currentColor', 2) + '</button></div>' + marksBtn() + '</div>' + (voicesOn() && ui.chTab === 'text' ? voiceBar(n) : '<i class="bar" id="rbar"></i>') + '</div><div class="scroll" id="rscroll">';
    h += coverHtml(n) + ribbon(n) + chHead(n) + '<div class="chbody" id="chbody">';
    if (ui.chTab === 'events') h += eventsTab(n);
    else if (ui.chTab === 'plan') h += planTab(n);
    else if (ui.chTab === 'ill') h += stylesTab(n);
    else if (ui.chTab !== 'text') h += entityTab(n, ui.chTab);
    else h += '<article class="scr' + (ui.marks ? '' : ' clean') + '" id="scr" aria-label="Текст главы">' + CH[n].verses.map(function (v) { return verseRow(v); }).join('') + '</article>' + chapterEnd(n);
    return h + '</div><div class="pad-nav"></div></div>' + (G() && ui.marks && ui.chTab === 'text' ? gChipHtml(n) : '') + '</div>';
  }
  var TYPES = [];
  /* Перикопы: подзаголовки редакции из entities (sections) и первое упоминание имени в каждой из них */
  var SECT = null, FIRSTM = null;
  // Три заголовка из данных звучат как толкование — показываем словами самого текста (правила содержания)
  var SECT_FIX = { 'JHN.3.16': 'Свет пришёл в мир', 'JHN.9.35': 'Зрячие и слепые', 'JHN.3.1': 'Ночная беседа с Никодимом' };
  function sections() {
    if (SECT) return SECT;
    SECT = {}; FIRSTM = {};
    (ENT.sections || []).forEach(function (s) { var id = s.ref.split('-')[0]; SECT[id] = SECT_FIX[id] || s.title; });
    TEXT.chapters.forEach(function (c) {
      var seen = {};
      c.verses.forEach(function (v) {
        if (SECT[v.id]) seen = {};
        (MENT[v.id] || []).slice().sort(function (a, b) { return a.s - b.s; }).forEach(function (m) { if (!seen[m.e]) { seen[m.e] = 1; FIRSTM[v.id + ':' + m.s] = 1; } });
      });
    });
    return SECT;
  }
  // Примечания о рукописях — там, где читатель встречает эти стихи (показываются и без разметки)
  var NOTE_BEFORE = { 'JHN.7.53': 'В древнейших рукописях отрывка Ин 7:53–8:11 нет; в Синодальном переводе он есть.' };
  var NOTE_AFTER = {
    'JHN.5.4': 'Слов об ангеле (конец стиха 3 и стих 4) нет в древнейших рукописях; в Синодальном переводе они есть.',
    'JHN.8.11': 'Здесь заканчивается отрывок Ин 7:53–8:11, которого нет в древнейших рукописях.'
  };
  function vnote(t) { return t ? '<p class="plnote vnote">' + t + '</p>' : ''; }
  function verseRow(v) {
    var gm = '', sec = sections()[v.id];
    if (ui.marks) {
      var gg = G() ? gGutter(v) : '';
      var r = H.on('bsa.map') ? (ROUTES[v.id] || [])[0] : null;
      if (gg) gm = gg;
      else if (r) gm = '<button class="gm route" data-act="route" data-id="' + esc(r.id) + '" aria-label="Маршрут">' + I('route', 18) + '</button>';
    }
    var kv = ui.marks && H.on('bsa.keyverses') ? H.zone('reader.verse', { verseId: v.id }).filter(function (x) { return x.formatId === 'bsa.keyverses'; })[0] : null;
    var head = sec && ui.marks ? '<h3 class="shd" title="Подзаголовок редакции, не часть текста">' + esc(sec) + (vOf(v.id) === 1 ? '<small>заголовки редакции</small>' : '') + '</h3>' : '';
    var vc = voiceAttr(v);
    return head + momentHtml(v) + vnote(NOTE_BEFORE[v.id]) + '<div class="v' + (kv ? ' kv' : '') + (gm ? ' hasgm' : '') + vc.cls + '" data-vid="' + v.id + '"' + vc.style + '>' + (kv ? '<button class="kvl" data-act="kv" data-v="' + v.id + '" aria-expanded="false">' + esc(kv.mark.label) + '</button>' : '') + '<p><sup>' + vOf(v.id) + '</sup>' + verseText(v) + '</p>' + gm + (kv ? '<span class="kvw">' + esc(kv.mark.why) + '<em>Черновик редакции BSA — требует проверки служителем</em></span>' : '') + '</div>' + vnote(NOTE_AFTER[v.id]);
  }
  function verseText(v, phrase) {
    var t = v.t, marks = [];
    if (ui.marks) { sections(); (MENT[v.id] || []).forEach(function (m) { var tp = ent(m.e).type; if (TYPES.indexOf(tp) >= 0) marks.push({ s: m.s, e: m.s + m.l, open: '<span class="e ' + tp + (FIRSTM[v.id + ':' + m.s] ? '' : ' again') + '" data-act="ent" data-id="' + esc(m.e) + '">', close: '</span>' }); }); }
    if (phrase) { var i = t.indexOf(phrase); if (i >= 0) { marks = marks.filter(function (m) { return m.e <= i || m.s >= i + phrase.length; }); marks.push({ s: i, e: i + phrase.length, open: '<mark class="ask">', close: '</mark>' }); } }
    marks.sort(function (a, b) { return a.s - b.s; });
    var out = '', pos = 0;
    marks.forEach(function (m) { if (m.s < pos) return; out += esc(t.slice(pos, m.s)) + m.open + esc(t.slice(m.s, m.e)) + m.close; pos = m.e; });
    return out + esc(t.slice(pos));
  }
  /* Значки на поле встают на строку своей фразы и не налезают друг на друга */
  function lineMid(p, phrase) {
    var nodes = [], full = '', walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nd;
    while ((nd = walk.nextNode())) { if (nd.parentNode.nodeName !== 'SUP') { nodes.push([nd, full.length]); full += nd.nodeValue; } }
    if (!nodes.length) return null;
    var at = phrase ? full.indexOf(phrase) : 0; if (at < 0) at = 0;
    var k = nodes.length - 1; while (k > 0 && nodes[k][1] > at) k--;
    var r = document.createRange(), off = at - nodes[k][1];
    r.setStart(nodes[k][0], off); r.setEnd(nodes[k][0], Math.min(nodes[k][0].nodeValue.length, off + 1));
    var box = r.getClientRects()[0]; return box ? box.top + box.height / 2 : null;
  }
  function alignMarks() {
    var scr = document.getElementById('scr'); if (!scr) return;
    var jobs = [];
    [].forEach.call(scr.querySelectorAll('.v.hasgm:not([data-later])'), function (row) {
      var p = row.querySelector('p'), top = row.getBoundingClientRect().top, at = row.offsetTop;
      [].forEach.call(row.querySelectorAll('.gm'), function (b) {
        var m = b.classList.contains('g') && b.dataset.id ? gMarkBy(b.dataset.id, row.dataset.vid) : null;
        var mid = lineMid(p, m && m.phrase);
        jobs.push({ b: b, at: at, y: mid == null ? 11 : mid - top });
      });
    });
    jobs.forEach(function (j) { j.abs = j.at + j.y; });
    jobs.sort(function (a, b) { return a.abs - b.abs; });
    var last = -99;
    jobs.forEach(function (j) { var abs = Math.max(j.abs, last + 27); last = abs; j.b.style.top = Math.round(abs - j.at - 22) + 'px'; });
  }
  /* ---------- Картинка места в списках главы: свой рисунок у каждого места, а не одинаковые серые контуры ----------
     Три слоя на 48×48: небо (тон), дальний план (полупрозрачный), главный предмет. Узнаётся по предмету: кувшины — Кана, лодка — Вифсаида. */
  var PART = {
    hill: '<path d="M0 34Q12 22 24 30T48 27V48H0Z" opacity=".35"/>',
    flat: '<path d="M0 36H48V48H0Z" opacity=".35"/>',
    waves: '<path d="M4 34q5-4 10 0t10 0t10 0t10 0M6 41q5-4 10 0t10 0t10 0t8 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    house: '<path d="M12 36V23h12v13ZM25 36V17h11v19Z"/><path d="M16 36v-6h4v6ZM29 22h3v4h-3Z" fill="var(--pb)"/>',
    walls: '<path d="M6 38V24h4v-4h4v4h4v-4h4v4h4v-4h4v4h4v-4h4v4h4v14Z"/><path d="M20 38v-6a4 4 0 0 1 8 0v6Z" fill="var(--pb)"/>',
    jars: '<path d="M11 22h8v3q4 3 3 9q-1 5-7 5t-7-5q-1-6 3-9ZM29 17h8v3q5 4 4 11q-1 8-8 8t-8-8q-1-7 4-11Z"/>',
    boat: '<path d="M7 28h34q-3 9-12 9H18q-8 0-11-9ZM23 9v18h-2V9ZM25 11l11 13H25Z"/>',
    nets: '<path d="M10 14l28 22M38 14L10 36M17 12l26 20M31 12L5 32M5 25h38" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    lake: '<ellipse cx="24" cy="25" rx="14" ry="17"/><path d="M17 20q3-3 6 0t6 0M18 28q3-3 6 0t6 0" fill="none" stroke="var(--pb)" stroke-width="2" stroke-linecap="round"/>',
    river: '<path d="M22 6q14 8 2 17t2 19h-9q-12-10 0-19t-2-17Z"/>',
    well: '<ellipse cx="24" cy="30" rx="13" ry="5"/><path d="M11 30v8q13 8 26 0v-8q-13 8-26 0ZM13 28V13h3v15ZM32 28V13h3v15ZM11 11h26v3H11Z"/><path d="M23 14h2v8h-2ZM20 21h8v5h-8Z"/>',
    pool: '<path d="M8 12h32v3H8ZM10 15h4v15h-4ZM22 15h4v15h-4ZM34 15h4v15h-4Z"/><path d="M6 36q6-4 12 0t12 0t12 0M10 42q6-4 12 0t12 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    spring: '<path d="M24 8q10 13 10 20a10 10 0 0 1-20 0q0-7 10-20Z"/>',
    peak: '<path d="M4 38L19 14l8 12 5-7 12 19Z"/>',
    twin: '<path d="M2 38L15 16l9 15 9-19 13 26Z"/>',
    olive: '<circle cx="18" cy="19" r="8"/><circle cx="29" cy="16" r="9"/><circle cx="32" cy="24" r="7"/><path d="M22 24q4 8 0 16h6q-3-9 2-15Z"/>',
    temple: '<path d="M9 38V34h30v4ZM13 34V18h4v16ZM22 34V18h4v16ZM31 34V18h4v16ZM9 18v-4h30v4ZM11 14l13-7 13 7Z"/>',
    portico: '<path d="M6 12h36v4H6ZM9 16h3v22H9ZM18 16h3v22h-3ZM27 16h3v22h-3ZM36 16h3v22h-3Z"/>',
    scroll: '<path d="M12 12h24v4H12ZM12 32h24v4H12ZM14 16h20v16H14Z"/><path d="M18 21h12M18 26h9" stroke="var(--pb)" stroke-width="2.2" stroke-linecap="round"/>',
    gate: '<path d="M9 40V18a15 15 0 0 1 30 0v22h-8V20a7 7 0 0 0-14 0v20Z"/>',
    tomb: '<path d="M7 40q0-27 17-27t17 27Z" opacity=".5"/><circle cx="28" cy="30" r="10"/><path d="M13 40V30q0-6 6-6v16Z" fill="#10181B"/>',
    fire: '<path d="M24 9q11 11 8 20q-2 7-8 7t-8-7q-1-6 4-10q0 5 3 6q-2-9 1-16Z"/><path d="M12 40l24-5M12 35l24 5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    seat: '<path d="M13 12h22v5H13ZM15 17h4v13h-4ZM29 17h4v13h-4ZM11 30h26v4H11ZM8 38h32v3H8Z"/>',
    pave: '<path d="M8 22l8-7 8 7-8 7ZM24 22l8-7 8 7-8 7ZM16 33l8-7 8 7-8 7Z"/>',
    skull: '<path d="M2 40q22-22 44 0Z" opacity=".55"/><path d="M15 27V13h2.500v14ZM23 27V8h2.500v19ZM31 27V13h2.500v14ZM11 17h10v2.500H11ZM19 13h10.500v2.500H19ZM27 17h10v2.500H27Z"/>',
    coins: '<circle cx="18" cy="31" r="9"/><circle cx="31" cy="22" r="9" opacity=".75"/><circle cx="18" cy="31" r="4" fill="var(--pb)"/><circle cx="31" cy="22" r="4" fill="var(--pb)"/>',
    palm: '<path d="M23 20q3 10 1 20h4q2-11-1-20ZM25 19q-10-9-17-1q9-2 15 3ZM25 19q9-10 17-2q-10-2-15 4ZM24 19q-4-11 4-13q-2 6 0 12Z"/>',
    wheat: '<path d="M23 42V20h2v22Z"/><path d="M24 8q6 5 0 12q-6-7 0-12ZM15 16q8 0 8 10q-9-1-8-10ZM33 16q-8 0-8 10q9-1 8-10Z"/>',
    sun: '<circle cx="35" cy="14" r="6"/>',
    dune: '<path d="M0 36q14-14 28-4t20-2v18H0Z"/>'
  };
  // место → [тон неба, предмет, дальний план]
  var PSCN = {
    jerusalem: ['gold', 'walls', 'hill'], 'jerusalem-temple': ['gold', 'temple', 'flat'], 'temple-treasury': ['gold', 'coins', 'flat'], 'solomons-portico': ['gold', 'portico', 'flat'],
    bethesda: ['aqua', 'pool'], siloam: ['aqua', 'spring', 'hill'], 'sheep-gate': ['gold', 'gate', 'flat'], praetorium: ['rose', 'seat', 'flat'], gabbatha: ['rose', 'pave'],
    golgotha: ['rose', 'skull'], 'jesus-tomb': ['dawn', 'tomb', 'hill'], 'lazarus-tomb': ['olive', 'tomb', 'hill'], 'kidron-garden': ['olive', 'olive', 'flat'], 'mt-olives': ['olive', 'olive', 'hill'],
    kidron: ['aqua', 'river', 'hill'], 'high-priest-courtyard': ['night', 'fire', 'flat'], zion: ['gold', 'peak', 'flat'],
    cana: ['wine', 'jars', 'flat'], capernaum: ['sea', 'nets', 'flat'], 'capernaum-synagogue': ['sea', 'scroll', 'flat'], bethsaida: ['sea', 'boat', 'waves'], 'galilee-sea': ['sea', 'lake'],
    tiberias: ['sea', 'portico', 'waves'], 'tiberias-outskirts': ['olive', 'wheat', 'hill'], nazareth: ['olive', 'house', 'hill'], bethany: ['olive', 'palm', 'hill'], bethlehem: ['gold', 'wheat', 'hill'],
    bethabara: ['aqua', 'river', 'flat'], jordan: ['aqua', 'river', 'flat'], aenon: ['aqua', 'spring', 'flat'], salim: ['aqua', 'house', 'waves'], sychar: ['sand', 'house', 'hill'], 'jacobs-well': ['sand', 'well', 'flat'],
    'mt-gerizim': ['sand', 'twin'], samaria: ['sand', 'olive', 'hill'], judea: ['gold', 'dune', 'sun'], galilee: ['olive', 'lake', 'hill'], ephraim: ['sand', 'house', 'dune'], arimathea: ['gold', 'house', 'hill']
  };
  function placeArt(id) {
    var s = PSCN[String(id).slice(6)] || ['sand', 'house', 'hill'];
    return '<span class="plart pl-' + s[0] + '" aria-hidden="true"><svg viewBox="0 0 48 48" fill="currentColor">' + (s[2] ? PART[s[2]] : '') + PART[s[1]] + '</svg></span>';
  }
  // списки «Места» и «События»: вместо одинаковых контуров области — свой рисунок
  function paintPlaces() {
    if (ui.chTab !== 'places' && ui.chTab !== 'events') return;
    app.querySelectorAll('#chbody .trow[data-id^="place:"] > .av, #chbody .pthumb[data-id]').forEach(function (el) {
      var host = el.classList.contains('pthumb') ? el : el.parentNode, id = host.getAttribute('data-p') || host.getAttribute('data-id');
      if (!/^place:/.test(id || '')) return;
      if (el === host) el.innerHTML = placeArt(id); else el.outerHTML = placeArt(id);
    });
  }
  /* Списки вкладок: одна строка на всё — картинка, имя и роль, стих справа */
  function trow(o) {
    return '<button class="trow ' + (o.cls || '') + '" data-act="' + o.act + '" data-id="' + esc(o.id) + '"' + (o.attr || '') + '>' + o.thumb + '<span class="t"><b>' + esc(o.title) + '</b>' + (o.sub ? '<span>' + esc(o.sub) + '</span>' : '') + '</span>' + (o.tail ? '<span class="tail">' + o.tail + '</span>' : '') + '</button>';
  }
  function tileIc(name, cls) { return '<span class="tic ' + (cls || '') + '">' + I(name, 20, 'currentColor', 2) + '</span>'; }
  function shortRef(r) { return rangeRef(r).replace(/^Ин \d+:/, 'ст. '); }
  function entityTab(n, tabId) {
    var t = chapterTabs(n).filter(function (x) { return x.id === tabId; })[0]; if (!t) return '';
    if (!t.items.length) {
      return '<div class="tempty">' + tileIc(tabId === 'people' ? 'person' : 'pin') + '<b>' + (tabId === 'people' ? 'Новых имён нет' : 'Мест по имени нет') + '</b><p>В Ин ' + n + ' ' + (tabId === 'people' ? 'никто не назван по имени.' : 'Иоанн не называет ни одного места.') + ' Где и когда: ' + esc(chWhen(n)) + '.</p>' +
        (tabId !== 'people' && H.on('bsa.map') ? '<button class="btn ghost" data-act="page" data-id="map" data-p="">' + I('map', 18, 'currentColor', 2) + 'Открыть карту</button>' : '') + '</div>';
    }
    function first(it) { return it.verses.slice().sort(function (a, b) { return vOf(a) - vOf(b); })[0]; }
    var items = t.items.slice().sort(function (a, b) { return vOf(first(a)) - vOf(first(b)); });  // по порядку появления в тексте
    return '<div class="trows">' + items.map(function (it) {
      var e = ent(it.entityId), p = e.type === 'person' ? personBlock(it.entityId) : null, c = it.verses.length;
      return trow({ act: 'ent', id: it.entityId, cls: e.type, thumb: avatarOf(it.entityId, 's48'), title: e.name, sub: (p && p.subtitle) || e.short || '', tail: '<span class="sr-only">впервые </span>' + esc(shortRef(first(it))), attr: c > 1 ? ' aria-description="Упоминаний в главе: ' + c + '"' : '' });
    }).join('') + '</div>';
  }
  function pathDots(cur, all) { var s = ''; for (var i = 1; i <= LAST; i++) s += '<i class="' + (all || (i < cur && H.isRead(i)) ? 'done' : i === cur ? 'now' : H.isRead(i) ? 'done' : '') + '"></i>'; return '<div class="path" aria-label="Путь по книге: прочитано ' + H.readCount() + ' из ' + LAST + '">' + s + '</div>'; }
  // Что найдено в главе: факты и ответы читателя
  function foundRow(n) {
    var ms = G() ? gMarks(n) : [], cells = [];
    function count(kind) { var all = ms.filter(function (g) { return g.mark.kind === kind; }); return { all: all.length, got: all.filter(function (g) { return gDone(g.mark); }).length }; }
    var f = count('fact'), q = count('question');
    if (f.all) cells.push([f.got + ' из ' + f.all, 'фактов главы открыто']);
    if (q.all) cells.push([q.got + ' из ' + q.all, 'вопросов с вашим ответом']);
    cells.push([H.sparks(), '★ за находки']);
    return '<div class="found">' + cells.map(function (c) { return '<span><b>' + c[0] + '</b>' + c[1] + '</span>'; }).join('') + '</div>';
  }
  // Чем кончается глава — её последний стих, без пересказа и толкования
  function lastLine(n) {
    var v = CH[n].verses[CH[n].verses.length - 1];
    return '<figure class="ce-last"><blockquote>' + esc(v.t) + '</blockquote><figcaption><button data-act="goverse" data-id="' + v.id + '">Так кончается глава · ' + esc(ref(v.id)) + '</button></figcaption></figure>';
  }
  // Конец главы: чем закончилось, один вопрос и «дверь» дальше. Остальное — по желанию, внутри раскрывающейся строки
  function chapterEnd(n) {
    var h = '<div class="cut">· · ·</div>';
    var ge = G() ? gEnd(n) : '';
    if (!ge) {
      var evs = chEvents(n);
      var deep = (evs.length ? '<ul class="endev">' + evs.map(function (e) { return '<li><button data-act="goverse" data-id="' + e.ref.split('-')[0] + '"><b>' + esc(e.title) + '</b><span>' + esc(rangeRef(e.ref)) + '</span></button></li>'; }).join('') + '</ul>' : '') + foundRow(n) + meetBtn(n);
      ge = '<section class="chend" id="end"><header class="ce-h"><span class="ok' + (H.isRead(n) ? ' on' : '') + '">' + I('check', 18, 'currentColor', 2.6) + '</span><h2 data-done="Глава ' + n + ' прочитана">' + (H.isRead(n) ? 'Глава ' + n + ' прочитана' : 'Конец главы ' + n) + '</h2></header>' +
        (n === LAST ? '' : lastLine(n)) + pathDots(n) + (deep ? '<details class="ce-more"><summary><span>Что было в главе</span>' + I('down', 16, 'currentColor', 2.4) + '</summary><div class="ce-deep">' + deep + '</div></details>' : '') + '</section>';
    }
    if (n === LAST) return h + finaleHtml(ge + '<div id="jend"></div>');  // в конце книги сначала большая картина, потом вопрос
    return h + ge + '<div id="jend"></div>' + doorHtml(n);
  }
  // «Дверь»: верхняя часть — ровно та обложка, с которой начнётся следующая глава
  function doorHtml(n) {
    var m = n + 1, b = H.on('bsa.illustrations') ? ill(m) : null, img = b && b.image;
    return '<section class="door' + (img ? '' : ' typo') + (m === 6 ? ' lit6' : '') + '" id="door" aria-label="Следующая глава: ' + m + '">' +
      '<div class="drow">' + (n > 1 ? '<button data-act="read" data-ch="' + (n - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button>' : '<span></span>') + '<button class="mid" data-act="chpick">Все главы' + I('down', 15, 'currentColor', 2.2) + '</button></div>' +
      '<button class="dface" data-act="door" data-ch="' + m + '" style="' + tintVars(m) + '" aria-label="Читать главу ' + m + (chName(m) ? ': ' + esc(chName(m)) : '') + '">' + (img ? '<img class="ill" loading="lazy" decoding="async" src="' + img + '" alt=""' + coverAttrs(b) + '>' : '') + '<span class="shade"></span>' + posterHtml(m, 'span') + '<span class="dtop"></span></button>' +
      '<p class="first"><span class="mono">Далее</span>«' + esc(CH[m].verses[0].t) + '»</p>' +
      '<button class="btn go" data-act="door" data-ch="' + m + '">Читать главу ' + m + I('arrow', 18, 'currentColor', 2.4) + '</button></section>';
  }

  /* ---------- Финал книги (после Ин 21) ---------- */
  function finaleHtml(mid) {
    var read = H.readCount(), tiles = '', places = {}, mine = [];
    for (var i = 1; i <= LAST; i++) {
      var b = H.on('bsa.illustrations') ? ill(i) : null, img = b && b.image, done = H.isRead(i);
      tiles += '<button class="' + (done ? 'on' : '') + '" style="' + tintVars(i) + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + (chName(i) ? ': ' + esc(chName(i)) : '') + (done ? ', прочитана' : ', ещё не прочитана') + '">' + (img ? thumbHtml(img) : '') + '<b>' + i + '</b></button>';
      if (done) CH[i].verses.forEach(function (v) { (MENT[v.id] || []).forEach(function (m) { if (ent(m.e).type === 'place') places[m.e] = 1; }); });
      if (G()) gMarks(i).forEach(function (g) { if (g.mark.kind === 'question' && g.mark.answered) mine.push(g); });
    }
    var facts = BSA.discoveries.list('bsa.research', 'fact').length, pl = Object.keys(places).length, answers = mine.length;
    // вершина книги — собственные слова читателя: до трёх ответов из начала, середины и конца пути
    var pick = mine.length > 3 ? [mine[0], mine[Math.floor(mine.length / 2)], mine[mine.length - 1]] : mine;
    var said = pick.length ? '<div class="myans fmine"><h4>Ваши ответы по дороге</h4>' + pick.map(function (g) { var a = g.mark.answered; return '<button data-act="goverse" data-id="' + g.verseId + '"><b>' + esc(g.mark.text) + '</b><span>' + esc(a.text || a.label || '') + ' · ' + esc(ref(g.verseId)) + '</span></button>'; }).join('') + '</div>' : '';
    var stats = [[read, plural(read, 'глава', 'главы', 'глав')], [facts, plural(facts, 'факт', 'факта', 'фактов')], [pl, plural(pl, 'место', 'места', 'мест')], [answers, plural(answers, 'ответ', 'ответа', 'ответов')]];
    var last = VERSE['JHN.21.25'];
    function way(act, attr, ic, title, sub) { return '<button class="trow" data-act="' + act + '"' + attr + '>' + tileIc(ic) + '<span class="t"><b>' + title + '</b><span>' + sub + '</span></span><span class="tail">' + I('right', 18, 'currentColor', 2) + '</span></button>'; }
    var art = H.on('bsa.illustrations') ? ill(LAST) : null, big = art && art.image;
    // финал: одна картина на весь экран и спокойные последние слова книги
    return '<section class="fin" id="door" aria-label="Конец Евангелия от Иоанна">' +
      '<div class="fhero' + (big ? '' : ' typo') + '" style="' + tintVars(LAST) + '">' + (big ? '<img decoding="async" src="' + big + '" alt="Иллюстрация к главе ' + LAST + '">' : '') + '<span class="shade"></span><div class="fcap">' +
      (read === LAST ? '<h2 class="whole">Книга прочитана</h2>' : '<h2>Конец Евангелия</h2>') +
      (last ? '<blockquote>' + esc(last.t) + '<cite>Ин 21:25</cite></blockquote>' : '') + '</div></div>' +
      (mid || '') +
      '<div class="fmos">' + tiles + '</div>' +
      '<p class="fsub">' + (read === LAST ? 'Двадцать одна глава Евангелия от Иоанна позади.' : 'Прочитано ' + read + ' из ' + LAST + '. Тёмные плитки — главы, где вы ещё не были.') + '</p>' +
      '<div class="found four">' + stats.map(function (s) { return '<span><b>' + s[0] + '</b>' + s[1] + '</span>'; }).join('') + '</div>' + said +
      '<div class="trows">' + (H.on('bsa.map') ? way('page', ' data-id="map" data-p=""', 'map', 'Карта', 'Все места книги') : '') +
      (H.on('bsa.dossier') ? way('fmtlib', ' data-id="bsa.dossier"', 'person', 'Люди', 'Кто встретился в двадцати одной главе') : '') +
      (G() ? way('rguide', '', 'doc', 'Путеводитель', 'План книги и ваши находки') : '') +
      way('page', ' data-id="game"', 'game', 'Заместитель Пилата', 'Решения по событиям Евангелия') + '</div>' +
      '<div class="drow"><button data-act="read" data-ch="' + (LAST - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Глава ' + (LAST - 1) + '</button><button class="mid" data-act="read" data-ch="1">Сначала · глава 1</button></div></section>';
  }
  // Глава засчитана уже на экране: цифры и заголовок финала обновляем на месте, мозаика и прокрутка не трогаются
  function finaleRefresh() {
    var old = app.querySelector('.fin'); if (!old) return;
    gReset(); var d = document.createElement('div'); d.innerHTML = finaleHtml(); var nw = d.firstChild;
    ['.fcap h2', '.fsub', '.found.four'].forEach(function (q) { var a = old.querySelector(q), b = nw.querySelector(q); if (a && b) a.replaceWith(b); });
    var A = old.querySelectorAll('.fmos button'), B = nw.querySelectorAll('.fmos button');
    A.forEach(function (x, i) { x.className = B[i].className; x.setAttribute('aria-label', B[i].getAttribute('aria-label')); });
  }
  // Мозаика складывается один раз, когда доехала до экрана
  var finDone = false;
  function finaleWatch(sc) {
    var m = sc.querySelector('.fmos'); if (!m || finDone || reduced() || !window.IntersectionObserver || !m.animate) return;
    var io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect(); finDone = true;
      [].forEach.call(m.children, function (t, i) { t.animate([{ opacity: 0, scale: '.7', translate: '0 18px' }, { opacity: 1, scale: '1', translate: '0 0' }], { duration: 460, delay: i * 26, easing: EASE_IN, fill: 'backwards' }); });
    }, { root: sc, threshold: .2 });
    io.observe(m);
  }

  // Бюст/карта в шапке всплывают, когда загрузились; до этого — тихий знак BSA
  var SEEN = {};
  function revealImgs(root) {
    var t0 = performance.now();
    (root || app).querySelectorAll('img.bust, img.flat').forEach(function (im) {
      // знак BSA держится хотя бы 0,35 с, потом поворачивается и растворяется, а из него проявляется картинка
      // уже показанная картинка открывается сразу, без анимации
      if (SEEN[im.src] && im.complete && im.naturalWidth) { im.parentNode.classList.add('ld', 'seen'); im.classList.add('ld', 'seen'); return; }
      function on() { SEEN[im.src] = 1; setTimeout(function () { im.parentNode.classList.add('ld'); im.classList.add('ld'); }, Math.max(0, 350 - (performance.now() - t0))); }
      if (im.complete && im.naturalWidth) on(); else im.addEventListener('load', on, { once: true });
    });
  }
  // Заранее подгрузить портреты и карты людей и мест главы, чтобы шторки открывались с картинкой,
  // и обложки соседних глав — распакованными, чтобы переход не начинался с пустой рамки
  var warmed = [], preloadT = 0;
  function warmImg(src) {
    if (warmed.some(function (x) { return x.getAttribute('src') === src; })) return;
    var im = new Image(); im.src = src; if (im.decode) im.decode().catch(function () {});
    warmed.push(im); if (warmed.length > 6) warmed.shift();
  }
  function preloadChapter(n) {
    clearTimeout(preloadT);
    preloadT = setTimeout(function () {
      [n + 1, n - 1].forEach(function (m) { var b = m >= 1 && m <= LAST && H.on('bsa.illustrations') ? ill(m) : null; if (b && b.image) warmImg(b.image); });
      chapterTabs(n).forEach(function (t) { t.items.forEach(function (it) {
        var b = ent(it.entityId).type === 'person' ? personBlock(it.entityId) : placeBlock(it.entityId), src = b && (fl(b.flat) || b.image);
        if (src) new Image().src = src;
      }); });
    }, 700);
  }
  var navHold = false;
  function afterReader() {
    preloadChapter(ui.ch); wireRibbon(); paintPlaces();
    var sc = document.getElementById('rscroll'); if (!sc) return;
    var st = document.getElementById('sticky'), bar = document.getElementById('rbar'), cbar = document.getElementById('cbar'), n = ui.ch;
    var marked = H.isRead(n), body = document.getElementById('chbody');
    navHold = false;
    if (body && ui.chTab !== 'text') body.style.minHeight = (sc.clientHeight - 200) + 'px';  // смена вкладки не дёргает высоту
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(alignMarks);
    // глубина обложки: картинка едет медленнее плаката (только transform, по кадру)
    var cim = sc.querySelector('.cover.rc > img.ill'), cv = sc.querySelector('.cover.rc > canvas.air'), still = reduced(), raf = 0, was = 0;
    function depth() {
      raf = 0; var y = Math.min(560, Math.max(0, sc.scrollTop)); if (y === was) return; was = y;
      var t = y ? 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)' : '';
      if (cim) cim.style.transform = t; if (cv) cv.style.transform = t;
    }
    if (!still && cim) { sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(depth); }, { passive: true }); depth(); }
    var fh0 = sc.querySelector('.fhero'); if (fh0) fh0.style.height = sc.clientHeight + 'px';
    airStart(cv, n); revealCover(n); finaleWatch(sc); doorPull(sc); wireVoices(sc, n); wireMoment(sc); pWarm(n);
    alignMarks();  // после всех замеров: значки только пишут свои позиции
    // в конце главы идут итог, материал и «дверь»: плашка Путеводителя внизу там лишняя и закрывала бы кнопку следующей главы
    function atEnding() {
      if (later) return;  // конец главы ещё не на месте — проверим, когда дорисуется
      var end = sc.querySelector('.fin') || document.getElementById('end') || sc.querySelector('.door'), scr = sc.parentNode;
      if (end && scr) scr.classList.toggle('ending', sc.scrollTop + sc.clientHeight > end.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop + 120);
      // большая картина финала — одна на экране: шапка и меню уходят
      var fh = sc.querySelector('.fhero');
      if (fh && scr) {
        var r = fh.getBoundingClientRect(), R = sc.getBoundingClientRect(), on = r.top < R.top + R.height * .35 && r.bottom > R.top + R.height * .65;
        scr.classList.toggle('atfin', on);
      }
    }
    sc.addEventListener('scroll', atEnding, { passive: true });
    laterThen(atEnding);
    // вернулись в читалку уже на «двери» (прокрутка восстановлена, события не было) — меню не должно лечь на её кнопку
    setTimeout(function () {
      atEnding();
      var nav = document.getElementById('nav'), door = sc.querySelector('.door'), bottom = sc.scrollTop + sc.clientHeight;
      if (nav && door && sc.isConnected && bottom < sc.scrollHeight - 12 && bottom > door.offsetTop + 300 && sc.scrollTop > 0) { navHold = true; nav.classList.add('hide'); }
    }, 90);
    sc.addEventListener('scroll', function () {
      st.classList.toggle('show', sc.scrollTop > 550);
      if (later) { sc._y = sc.scrollTop; return; }
      var end = sc.querySelector('.fhero') || document.getElementById('end'), lim = end ? end.offsetTop - sc.clientHeight * 0.6 : sc.scrollHeight;
      var p = Math.max(0, Math.min(1, sc.scrollTop / Math.max(1, lim)));
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
      if (cbar) cbar.style.transform = 'scaleX(' + p + ')';
      // нижнее меню: прячется при чтении вниз, возвращается при прокрутке вверх и у конца главы.
      // Пока на экране «дверь», меню не мешает её кнопке: возвращается только в самом низу, под кнопкой
      var nav = document.getElementById('nav'), dy = sc.scrollTop - (sc._y || 0);
      var bottom = sc.scrollTop + sc.clientHeight, atEnd = bottom >= sc.scrollHeight - 12;
      var door = document.querySelector('#door.door');
      var endTop = end ? end.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop : 1e9;
      navHold = !!door && !atEnd && bottom > door.offsetTop + 300;
      if (nav && Date.now() < navCalm) { sc._y = sc.scrollTop; nav.classList.remove('hide'); dy = 0; }
      else if (nav) {
        if (Math.abs(dy) > 6) { nav.classList.toggle('hide', dy > 0 && sc.scrollTop > 400 && bottom <= endTop - 80); sc._y = sc.scrollTop; navBack(); }
        if (bottom > endTop - 80) nav.classList.remove('hide');
        if (navHold) nav.classList.add('hide'); else if (atEnd) nav.classList.remove('hide');
      }
      if (ui.chTab === 'text') trackBookmark(sc);
      if (!marked && end && bottom > endTop + 60) { marked = true; BSA.progress.markRead('JHN.' + n); if (n === LAST) finaleRefresh(); delete ui.pos[n]; saveUi(); document.querySelectorAll('.gcn,.gpl,.gcnt').forEach(function (x) { x.textContent = gCnt(); }); var hh = end.querySelector('h2'); if (hh) hh.textContent = hh.dataset.done || hh.textContent; var gok = document.querySelector('#end .ok'); hh = document.querySelector('#end h2[data-done]'); if (hh) hh.textContent = hh.dataset.done; if (gok) gok.classList.add('on'); gReset();
 }
    }, { passive: true });
  }
  // нижнее меню вернуть, когда прокрутка остановилась
  var navT = null;
  function navBack() { clearTimeout(navT); navT = setTimeout(function () { var n = document.getElementById('nav'); if (n && !navHold) n.classList.remove('hide'); }, 700); }
  /* Вкладка главы: перерисовка без прыжка — где читатель был, там и остаётся (или у начала списка) */
  function switchTab(id) {
    if (id === ui.chTab) return;
    var sc = document.getElementById('rscroll'), rib = app.querySelector('.rib'), y = sc ? sc.scrollTop : 0, x = (document.getElementById('ribtr') || {}).scrollLeft;
    var top = rib ? rib.offsetTop - 56 : 0;
    if (ui.chTab === 'text' && y > 700 && ui.gIntro) ui.gIntro[ui.ch] = 1;  // уже читал дальше — плашка Путеводителя остаётся кружком
    // куда встать после перерисовки, решаем здесь — значит, старые запомненные места не нужны и длинный текст можно дорисовать следом
    var k = 'bible:' + ui.ch + ':' + id; delete scrollMem[k]; delete ancMem[k];
    ui.chTab = id; render();
    var s2 = document.getElementById('rscroll'), tr = document.getElementById('ribtr');
    if (s2) s2.scrollTop = Math.min(y, Math.max(0, top));
    if (tr && x != null) tr.scrollLeft = x;
  }
  /* Системная «Назад»: записи истории = глубина экранов (страницы стека, шторка, читалка из другой вкладки); состояние — источник правды, render() записей не плодит */
  var hN = 0, hT = null, hBusy = false, sheetOn = false, tabBack = null, jumpBack = null;
  try { history.replaceState({ bsa: 0 }, ''); } catch (e) {}
  function hSync() { clearTimeout(hT); hT = setTimeout(hDo, 40); }
  function hDo() {
    if (hBusy) return;
    var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0) + (viewer && !viewer.closing ? 1 : 0);
    try {
      if (want > hN) { while (hN < want) history.pushState({ bsa: ++hN }, ''); }
      else if (want < hN) { var k = hN - want; hN = want; history.go(-k); }
    } catch (e) { hN = want; }
  }
  window.addEventListener('popstate', function (e) {
    var to = (e.state && e.state.bsa) || 0;
    if (to === hN) return;
    if (to > hN) { hN = to; hSync(); return; }
    hN = to; hBusy = true;
    try {
      var vw = viewer && !viewer.closing ? 1 : 0;
      var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0) + vw, jb = null, re = null;
      if (vw && want > to) { closeViewer(); if (--want <= to) return; }  // «Назад» из полной иллюстрации — без перерисовки
      for (; want > to; want--) {
        re = null;
        if (sheetOn) { closeSheet(true); }
        else if (ui.stack.length) re = ui.stack.pop().reSheet || null;
        else if (jumpBack) { jb = jumpBack; jumpBack = null; ui.ch = jb.ch; ui.chTab = 'text'; ui.noAnc = true; saveUi(); }
        else if (tabBack) { ui.tab = tabBack; tabBack = null; saveUi(); }
      }
      if (jb) scrollMem['bible:' + jb.ch + ':text'] = jb.y;
      render();
      if (jb) { var rs = document.getElementById('rscroll'); if (rs) rs.scrollTop = jb.y; }
      if (re) re();  // страница была открыта из шторки — вернуть шторку
    } finally { hBusy = false; hSync(); }
  });
  var bmT = null;
  function trackBookmark(sc) {
    clearTimeout(bmT); bmT = setTimeout(function () {
      if (sc.scrollTop < 300) return;  // у обложки закладку не двигаем: пролистал вверх, чтобы нажать «Слои» — не значит «начать заново»
      var vs = sc.querySelectorAll('.v'), top = sc.getBoundingClientRect().top + (voicesOn() ? 152 : 120);
      top -= 20; // стих, который «Продолжить» ставит с отступом 130 px, должен остаться тем же
      for (var i = 0; i < vs.length; i++) { if (vs[i].getBoundingClientRect().top >= top) {
        var tv = vOf(vs[i].dataset.vid);
        if (ui.eng !== ui.ch && ui.refNav && Date.now() > (ui.gJump || 0) && tv >= ui.engV0 + 3) engage(ui.ch); // сам прокрутил справочную главу на 3+ стиха — это чтение
        if (ui.eng === ui.ch) { ui.bm = { ch: ui.ch, v: tv }; ui.pos[ui.ch] = tv; saveUi(); }
        return; } }
    }, 250);
  }
  // Закладку двигает только настоящее чтение: «Продолжить»/холодный запуск — сразу, любой другой вход в главу (справочные переходы, поиск, ссылки) — после 20 с на тексте этой главы
  var engT = null;
  function engage(n) { ui.eng = n; ui.refNav = false; var c = document.getElementById('bmchip'); if (c) c.remove(); var sc = document.getElementById('rscroll'); if (sc) trackBookmark(sc); }
  function engageLater(n, vid) { ui.eng = null; ui.refNav = true; ui.engV0 = vid ? vOf(vid) : 1; clearTimeout(engT); engT = setTimeout(function () { if (ui.tab === 'bible' && ui.ch === n && !ui.stack.length && ui.chTab === 'text') engage(n); }, 20000); }
  // Чип «↩ Вернуться к Ин 13:18»: пока после справочного перехода закладка не сдвинулась, один тап возвращает к чтению
  function bmChip() {
    var o = document.getElementById('bmchip'); if (o) o.remove();
    var b = ui.bm, scr = app.querySelector('.screen');
    if (!scr || ui.tab !== 'bible' || ui.chTab !== 'text' || ui.eng === ui.ch || !ui.refNav || !b || !(b.v > 1 || b.ch > 1)) return;
    var d = document.createElement('button'); d.id = 'bmchip'; d.className = 'bmchip'; d.setAttribute('data-act', 'bmback');
    d.innerHTML = I('left', 18, 'currentColor', 2.4) + '<span>Вернуться к ' + esc(ref('JHN.' + b.ch + '.' + b.v)) + '</span>'; scr.appendChild(d);
  }
  // Чип «К материалу»: после перехода к стиху из «Материала к встрече» возвращает в лист с той же прокруткой
  function mtChip() {
    var o = document.getElementById('mtchip'); if (o) o.remove();
    var scr = app.querySelector('.screen');
    if (!meetBack || !scr || ui.tab !== 'bible' || ui.chTab !== 'text' || ui.ch !== meetBack.n) return;
    var d = document.createElement('button'); d.id = 'mtchip'; d.className = 'bmchip mtchip'; d.setAttribute('data-act', 'mtback');
    d.innerHTML = I('left', 18, 'currentColor', 2.4) + '<span>К материалу</span>'; scr.appendChild(d);
  }
  function scrollToVerse(vid, smooth) {
    laterFlush();
    var sc = document.getElementById('rscroll'), el = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!el) return;
    ui.gJump = Date.now() + 1500;  // переход к стиху — не чтение: плашка Путеводителя не всплывает
    var y = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - (voicesOn() ? 162 : 130);
    sc.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
  function goRead(n, vid, ref) { closeSheet(true); closeAsk(true); var rs0 = document.getElementById('rscroll'); ui.stack = []; if (ui.tab !== 'bible') tabBack = ui.tab; else if (ref && ref !== 2 && !jumpBack) jumpBack = { ch: ui.ch, y: rs0 ? rs0.scrollTop : scrollMem['bible:' + ui.ch + ':text'] || 0 }; ui.tab = 'bible'; ui.ch = Math.max(1, Math.min(LAST, n)); ui.chTab = 'text'; ui.noAnc = true; delete scrollMem['bible:' + ui.ch + ':text']; delete ancMem['bible:' + ui.ch + ':text']; if (!vid && (!ref || ref === 2) && ui.pos[ui.ch] > 1) vid = 'JHN.' + ui.ch + '.' + ui.pos[ui.ch]; if (ref) engageLater(ui.ch, vid); else { clearTimeout(engT); ui.eng = ui.ch; ui.refNav = false; ui.bm = { ch: ui.ch, v: vid ? vOf(vid) : 1 }; } saveUi(); render(); if (vid) setTimeout(function () { scrollToVerse(vid); }, 30); }

  /* «Дверь»: картинка следующей главы без склейки становится её обложкой, страница встаёт на самый верх */
  var doorBusy = false;
  function openDoor(m) {
    var door = document.querySelector('#door.door'), face = door && door.querySelector('.dface');
    if (doorBusy) return;
    delete ui.pos[m];  // «дверь» — это чтение дальше: с первого стиха
    if (!face || reduced() || !face.animate) { transition('fade', function () { goRead(m); }); return; }
    doorBusy = true;
    var old = app.querySelector(':scope > .screen'), os = old.querySelector('.scroll'), y0 = os.scrollTop;
    var from = face.getBoundingClientRect().top - app.getBoundingClientRect().top;
    pruneScreen(old);  // в призраке остаётся только то, что сейчас на экране
    var ghost = document.createElement('div'); ghost.className = 'tghost'; underNav(ghost);
    face.style.visibility = 'hidden';
    revealed = m;
    transition('none', function () { goRead(m); });
    var scr = app.querySelector(':scope > .screen'), cover = scr && scr.querySelector('.cover.rc');
    if (!cover) { doorBusy = false; return; }
    ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
    ghost.appendChild(old); neuter(ghost);
    ghost.addEventListener('scroll', function (e) { e.stopPropagation(); }, true);
    app.insertBefore(ghost, app.firstChild); os.scrollTop = y0;
    scr.style.zIndex = 1;
    var cim = cover.querySelector('img.ill'); if (cim) cim.decoding = 'sync';
    var opts = function (d, delay, ease) { return { duration: d, delay: delay || 0, easing: ease || EASE_IN, fill: 'backwards' }; };
    var fly = cover.animate([{ transform: 'translate3d(0,' + from + 'px,0)' }, { transform: 'translate3d(0,0,0)' }], opts(560, 0, EASE_MOVE));
    var rest = [].filter.call(cover.parentNode.children, function (c) { return c !== cover; }).concat([].slice.call(cover.querySelectorAll('.top3,.vexp')));
    rest.forEach(function (el) { el.animate([{ opacity: 0 }, { opacity: 1 }], opts(280, 340, 'linear')); });
    ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'linear', fill: 'both' });
    var done = function () { if (!doorBusy) return; doorBusy = false; ghost.remove(); scr.style.zIndex = ''; };
    fly.onfinish = done; setTimeout(done, 900);
  }
  // Потянуть дальше у самого низа — та же «дверь» (только пальцем: колесо мыши случайно не откроет)
  function doorPull(sc) {
    var y0 = null, pull = 0;
    function go() { return sc.querySelector('.door .go'); }
    sc.addEventListener('touchstart', function (e) { var d = sc.querySelector('.door'); y0 = d && e.touches.length === 1 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4 ? e.touches[0].clientY : null; pull = 0; }, { passive: true });
    sc.addEventListener('touchmove', function (e) {
      if (y0 == null) return;
      pull = Math.max(0, y0 - e.touches[0].clientY);
      var b = go(); if (b) b.style.setProperty('--pull', Math.min(1, pull / 110).toFixed(2));
    }, { passive: true });
    function end(e) {
      var b = go(); if (b) b.style.removeProperty('--pull');
      if (y0 != null && pull >= 110 && e.type === 'touchend' && b) openDoor(+b.dataset.ch);
      y0 = null;
    }
    sc.addEventListener('touchend', end); sc.addEventListener('touchcancel', end);
  }
  // Свайп по тексту — соседняя глава
  var swc = null;
  app.addEventListener('touchstart', function (e) {
    swc = e.touches.length === 1 && e.target.closest && e.target.closest('.scr') && !e.target.closest('.gm,mark') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp } : null;
  }, { passive: true });
  app.addEventListener('touchend', function (e) {
    var s = swc; swc = null;
    if (!s || viewer || sheetOn || e.timeStamp - s.t > 600 || (window.getSelection && String(window.getSelection()))) return;
    var dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
    if (Math.abs(dx) < 80 || Math.abs(dx) < Math.abs(dy) * 2.2) return;
    var n = ui.ch + (dx < 0 ? 1 : -1); if (n < 1 || n > LAST) return;
    swallowClick();
    var rb = ui.bm; goRead(n, null, rb && rb.ch !== n && rb.v > 1 && !H.isRead(rb.ch) ? 2 : undefined);
  }, { passive: true });
  // Окно изменилось (поворот, размер): значки на поле заново по своим строкам, холст — по новой обложке
  var rsT = null;
  window.addEventListener('resize', function () {
    clearTimeout(rsT); rsT = setTimeout(function () {
      var cv = app.querySelector(':scope > .screen .cover.rc > canvas.air'); if (cv) airStart(cv, ui.ch);
      alignMarks();
    }, 180);
  });
