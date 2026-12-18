    // ---- 04 · как это работает: прокрутка ведёт по шагам, кольцо показывает прогресс, в мокапе — сквозной сценарий прототипа ----
    (function () {
      var sec = document.getElementById('how'); if (!sec) return;
      var trk = document.getElementById('hwt'), hws = sec.querySelector('.hws'), ring = document.getElementById('hwr'), sc = document.getElementById('hwsc'), chip = document.getElementById('hwchip');
      var ph = sec.querySelector('.hwph'), col = sec.querySelector('.hwcol'), tk = sec.querySelector('.hwring .tk'), sgG = sec.querySelector('.hwring .sg');
      var items = [].slice.call(sec.querySelectorAll('.hwi')), groups = [].slice.call(sec.querySelectorAll('.hwg'));
      var A = sc.querySelector('.hf.a'), B = sc.querySelector('.hf.b'), S1 = sc.querySelector('.hsh.s1'), S2 = sc.querySelector('.hsh.s2'), SCR = sc.querySelector('.hscrim'), RG = sc.querySelector('.hring'), TP = sc.querySelector('.htap'), CD = sc.querySelector('.hcd');
      // кадры спрайта img/m-scr.webp: сетка 3×8, кадр 390×844
      var F = { shop0: 6, shop1: 7, reader: 8, guideOv: 9, peterOv: 10, links: 11, chron: 12, map: 13, ill0: 14, ill1: 15, ill2: 16, home: 17, glist: 18, splash: 19, gbg: 20, card: 21 };
      function pos(s) { return ((s % 3) * 50) + '% ' + (Math.floor(s / 3) * 100 / 7) + '%'; }
      CD.style.backgroundPosition = pos(F.card);
      var NSEG = 8, STG = [0, 1, 2, 2, 3, 4, 5, 6, 7], N = STG.length;
      var LBL = ['01 · Выбираете', '02 · Открываете', '03 · Взаимодействуете', '04 · Контекст', '05 · Пространство', '06 · Визуал', '07 · Игры', '08 · И другое'];
      var NS = 'http://www.w3.org/2000/svg', segs = [];
      function arc(a0, a1, r) { var p0 = [300 + r * Math.cos(a0), 300 + r * Math.sin(a0)], p1 = [300 + r * Math.cos(a1), 300 + r * Math.sin(a1)];
        return 'M' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2); }
      for (var k = 0; k < NSEG; k++) {
        var a0 = (-90 + k * 45 + 4) * Math.PI / 180, a1 = a0 + 37 * Math.PI / 180, d = arc(a0, a1, 270);
        var t = document.createElementNS(NS, 'path'), f = document.createElementNS(NS, 'path'); t.setAttribute('class', 't'); f.setAttribute('class', 'f'); t.setAttribute('d', d); f.setAttribute('d', d);
        sgG.appendChild(t); sgG.appendChild(f); var L = 270 * 37 * Math.PI / 180; f.style.strokeDasharray = L + ' ' + L; f.style.strokeDashoffset = L;
        segs.push({ t: t, f: f, L: L, mid: (a0 + a1) / 2 });
      }
      // размеры: телефон и кольцо подстраиваются под экран
      var mob = false, cur = -1;
      function size() {
        var vw = document.documentElement.clientWidth, vh = innerHeight; mob = vw < 900;
        var D, H;
        if (!mob) { H = Math.min(vh * .92, 900); D = Math.min(vw * .5, H * .95, 860); }
        else { var st = vh - col.offsetHeight - 34; H = Math.min(st, vw * .7 * 844 / 390); D = Math.min(vw - 6, H * .9); }
        var bz = Math.max(6, H * .013), W = (H - 2 * bz) * 390 / 844 + 2 * bz;
        ring.style.setProperty('--D', D + 'px'); ring.style.setProperty('--rh', Math.max(D, H) + 'px'); ph.style.setProperty('--ph', H + 'px'); ph.style.setProperty('--pw', W + 'px'); ph.style.setProperty('--bz', bz + 'px');
        sc.style.setProperty('--k', ((W - 2 * bz) / 390).toFixed(4));
        placeChip();
      }
      function placeChip() { if (cur < 0) return; var s = segs[STG[cur]], D = parseFloat(ring.style.getPropertyValue('--D')) || ring.offsetWidth, r = D * 270 / 600, ox = (ring.offsetWidth - D) / 2, oy = (ring.offsetHeight - D) / 2;
        var cx = ox + D / 2, x = cx + r * Math.cos(s.mid), pw = parseFloat(ph.style.getPropertyValue('--pw')) || 0, cw = chip.offsetWidth || 180;
        if (Math.abs(x - cx) < pw / 2 + cw / 2 + 10) x = cx + (Math.cos(s.mid) >= 0 ? 1 : -1) * (pw / 2 + cw / 2 + 14);
        chip.style.left = x + 'px'; chip.style.top = (oy + D / 2 + r * Math.sin(s.mid)) + 'px'; }
      // смена кадров: мягкое перетекание / сдвиг как при навигации
      var front = A, back = B, tok = 0;
      var MODES = { fade: 'scale(1.025)', slide: 'translateX(100%)', back: 'translateX(-100%)', zoom: 'scale(1.08)', quick: 'none', up: 'translateY(-100%)' };
      function show(i, mode, dur) {
        if (front.dataset.f == i) return;
        dur = dur || 620; var n = back, o = front, mv = mode === 'slide' || mode === 'back' || mode === 'up', ease = 'cubic-bezier(.22,.8,.2,1)';
        n.style.transition = 'none'; o.style.transition = 'none'; n.style.backgroundPosition = pos(i); n.style.zIndex = 2; o.style.zIndex = 1;
        n.style.opacity = mv ? 1 : 0; n.style.transform = MODES[mode] || MODES.fade;
        void n.offsetWidth;
        n.style.transition = 'opacity ' + dur + 'ms ease, transform ' + (mode === 'zoom' ? 1100 : dur + 120) + 'ms ' + ease;
        n.style.opacity = 1; n.style.transform = 'none'; n.dataset.f = i;
        if (mv) { o.style.transition = 'transform ' + (dur + 120) + 'ms ' + ease; o.style.transform = mode === 'slide' ? 'translateX(-30%)' : mode === 'back' ? 'translateX(30%)' : 'translateY(100%)'; }
        setTimeout(function () { if (front === n) { o.style.transition = 'none'; o.style.transform = 'none'; o.style.opacity = 0; } }, dur + 180);
        back = o; front = n;
      }
      function sheet(el, i, on, inst) { if (on) el.style.backgroundPosition = pos(i); if (inst) { el.style.transition = 'none'; el.classList.toggle('on', !!on); void el.offsetWidth; el.style.transition = ''; } else el.classList.toggle('on', !!on); }
      function sheetsOff(inst) { sheet(S1, 0, false, inst); sheet(S2, 0, false, inst); SCR.classList.remove('on'); }
      function cardOff() { CD.className = 'hcd'; }
      function wait(ms, t) { return new Promise(function (r) { setTimeout(function () { r(t === tok); }, ms); }); }
      function tapHide() { TP.classList.remove('on', 'pr'); }
      async function tap(x, y, t) { TP.style.setProperty('--x', x + 'px'); TP.style.setProperty('--y', y + 'px'); TP.classList.add('on'); if (!await wait(480, t)) return false;
        TP.classList.add('pr'); if (!await wait(170, t)) return false; TP.classList.remove('pr'); await wait(200, t); TP.classList.remove('on'); return t === tok; }
      function hl(x, y) { RG.style.setProperty('--x', x + 'px'); RG.style.setProperty('--y', y + 'px'); RG.classList.add('on'); }
      function base(i) { if (front.dataset.f != i) show(i, 'fade', 300); }
      var RUN = [
        // 01 · Мастерская: «Добавить» → «Установлен»
        async function (t) { cardOff(); sheetsOff(true); show(F.shop0, 'fade'); if (!await wait(800, t)) return; if (!await tap(331, 244, t)) return; show(F.shop1, 'quick', 260); },
        // 02 · читалка: инструменты рядом со стихами, подчёркнутые слова
        async function (t) { cardOff(); sheetsOff(); show(F.reader, 'slide'); if (!await wait(800, t)) return;
          var ic = [[368, 301], [182, 362], [368, 717]];
          for (var j = 0; j < 2; j++) for (var q = 0; q < ic.length; q++) { hl(ic[q][0], ic[q][1]); if (!await wait(700, t)) return; } RG.classList.remove('on'); },
        // 03а · клик по выделенному слову → шторка путеводителя
        async function (t) { cardOff(); sheet(S2, 0, false); SCR.classList.remove('on'); base(F.reader); if (S1.classList.contains('on')) return; if (!await wait(600, t)) return;
          if (!await tap(182, 362, t)) return; sheet(S1, F.guideOv, true); },
        // 03б · клик по подсвеченной строке путеводителя → превью персонажа
        async function (t) { cardOff(); base(F.reader); if (!S1.classList.contains('on') && !S2.classList.contains('on')) sheet(S1, F.guideOv, true, true); if (S2.classList.contains('on')) return; if (!await wait(700, t)) return;
          if (!await tap(131, 623, t)) return; sheet(S1, 0, false); SCR.classList.add('on'); sheet(S2, F.peterOv, true); },
        // 04 · контекст: карточка Петра → «Связи»
        async function (t) { cardOff(); if (front.dataset.f != F.reader || !S2.classList.contains('on')) { base(F.reader); sheet(S1, 0, false, true); SCR.classList.add('on'); sheet(S2, F.peterOv, true, true); }
          if (!await wait(700, t)) return; if (!await tap(287, 553, t)) return; show(F.links, 'slide'); if (!await wait(700, t)) return; sheetsOff(true); },
        // 05 · пространство: связи → хронология → карта
        async function (t) { cardOff(); sheetsOff(true); base(F.links); if (!await wait(650, t)) return;
          if (!await tap(195, 146, t)) return; show(F.chron, 'slide'); if (!await wait(1100, t)) return;
          if (!await tap(100, 324, t)) return; show(F.map, 'zoom'); },
        // 06 · визуал: назад к читалке → прокрутка вверх к иллюстрации → смена стиля ×2
        async function (t) { cardOff(); sheetsOff(true); base(F.map); if (!await wait(600, t)) return;
          if (!await tap(35, 87, t)) return; show(F.reader, 'back'); if (!await wait(900, t)) return;
          show(F.ill0, 'up', 900); if (!await wait(1300, t)) return;
          if (!await tap(326, 768, t)) return; show(F.ill1, 'fade', 700); if (!await wait(1300, t)) return;
          if (!await tap(326, 768, t)) return; show(F.ill2, 'fade', 700); },
        // 07 · игры: главная → «Игры» → список → заставка → карточки
        async function (t) { cardOff(); sheetsOff(true); show(F.home, 'back'); if (!await wait(800, t)) return;
          if (!await tap(345, 415, t)) return; show(F.glist, 'slide'); if (!await wait(900, t)) return;
          if (!await tap(195, 250, t)) return; show(F.splash, 'zoom'); if (!await wait(1300, t)) return;
          if (!await tap(195, 730, t)) return; show(F.gbg, 'fade'); CD.className = 'hcd in'; if (!await wait(800, t)) return;
          var seq = ['l', 'outl', 'nx', 'r', 'outr', 'nx'];
          while (t === tok) { for (var q = 0; q < seq.length; q++) { CD.className = 'hcd ' + seq[q]; if (!await wait(seq[q] === 'nx' ? 700 : seq[q].indexOf('out') === 0 ? 450 : 1100, t)) return; } } },
        // 08 · и многое другое: главная с меню форматов
        async function (t) { cardOff(); sheetsOff(true); show(F.home, 'fade'); if (!await wait(700, t)) return;
          var ic = [[42, 387], [116, 387], [191, 387], [266, 387], [342, 387], [42, 494], [116, 494], [191, 494], [266, 494], [342, 494], [42, 566], [116, 566], [191, 566], [266, 566], [342, 566]];
          for (var q = 0; q < ic.length; q++) { hl(ic[q][0], ic[q][1]); if (!await wait(480, t)) return; } RG.classList.remove('on'); }
      ];
      function enter(i) {
        if (i === cur) return; cur = i; var t = ++tok; tapHide(); RG.classList.remove('on');
        var sg = STG[i];
        items.forEach(function (it) { var s = +it.dataset.s; it.classList.toggle('on', s === sg); it.classList.toggle('done', s < sg); });
        groups.forEach(function (g) { g.classList.toggle('on', +g.dataset.g === (sg < 3 ? 0 : 1)); });
        hws.classList.toggle('hcta', sg === 2);
        chip.firstChild.textContent = LBL[sg]; requestAnimationFrame(placeChip);
        RUN[i](t);
      }
      var raf = 0;
      function upd() {
        raf = 0; var r = trk.getBoundingClientRect(), span = r.height - innerHeight, p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
        var x = p * N, i = Math.min(N - 1, Math.floor(x));
        var segP = []; for (var k = 0; k < NSEG; k++) segP[k] = 0;
        for (var j = 0; j < N; j++) { var fr = Math.max(0, Math.min(1, x - j)), sg = STG[j], w = STG.filter(function (v) { return v === sg; }).length; segP[sg] += fr / w; }
        segs.forEach(function (s, k) { var v = Math.min(1, segP[k]); s.f.style.strokeDashoffset = s.L * (1 - v); s.f.style.opacity = v >= .999 ? 0 : 1; s.t.classList.toggle('done', v >= .999); });
        tk.style.transform = 'rotate(' + (p * 140) + 'deg)';
        if (r.top < innerHeight && r.bottom > 0) enter(i);
      }
      function q() { if (!raf) raf = requestAnimationFrame(upd); }
      items.forEach(function (it) { it.addEventListener('click', function () { var s = +it.dataset.s, j = STG.indexOf(s), r = trk.getBoundingClientRect(), span = r.height - innerHeight;
        scrollTo({ top: scrollY + r.top + span * (j + .35) / N, behavior: 'smooth' }); }); });
      addEventListener('scroll', q, { passive: true }); addEventListener('resize', function () { size(); q(); });
      size(); upd(); setTimeout(function () { size(); q(); }, 400);
    })();
