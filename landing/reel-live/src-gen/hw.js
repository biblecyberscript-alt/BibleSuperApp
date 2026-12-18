    // ---- 04 · как это работает: прокрутка ведёт по шагам, кольцо показывает прогресс, в мокапе меняются экраны ----
    (function () {
      var sec = document.getElementById('how'); if (!sec) return;
      var trk = document.getElementById('hwt'), hws = sec.querySelector('.hws'), ring = document.getElementById('hwr'), sc = document.getElementById('hwsc'), chip = document.getElementById('hwchip');
      var ph = sec.querySelector('.hwph'), col = sec.querySelector('.hwcol'), tk = sec.querySelector('.hwring .tk'), sgG = sec.querySelector('.hwring .sg');
      var items = [].slice.call(sec.querySelectorAll('.hwi')), groups = [].slice.call(sec.querySelectorAll('.hwg'));
      var A = sc.querySelector('.hf.a'), B = sc.querySelector('.hf.b'), S1 = sc.querySelector('.hsh.s1'), S2 = sc.querySelector('.hsh.s2'), SCR = sc.querySelector('.hscrim'), RG = sc.querySelector('.hring'), TP = sc.querySelector('.htap');
      // кадры спрайта img/m-scr.webp (12 кадров 390×844)
      var F = { reader: 0, map: 1, game: 2, people: 4, ill: 5, shop0: 6, shop1: 7, guide0: 8, guide: 9, peter: 10, home: 11 };
      function pos(i) { return '0 ' + (i * 100 / 11) + '%'; }
      var NSEG = 8, STG = [0, 1, 2, 2, 3, 4, 5, 6, 7], N = STG.length;
      var LBL = ['01 · Выбираете', '02 · Открываете', '03 · Взаимодействуете', '04 · Пространство', '05 · Визуал', '06 · Контекст', '07 · Игры', '08 · И другое'];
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
      var mob = false;
      function size() {
        var vw = document.documentElement.clientWidth, vh = innerHeight; mob = vw < 900;
        var D, H;
        if (!mob) { D = Math.min(vw * .46, vh * .86, 760); H = D * .8; }
        else { var st = vh - col.offsetHeight - 30; H = Math.min(st - 6, vw * .6 * 844 / 390); D = Math.min(vw - 12, st + 30); }
        var W = H * 390 / 844, bz = Math.max(6, W * .03);
        ring.style.setProperty('--D', D + 'px'); ph.style.setProperty('--ph', H + 'px'); ph.style.setProperty('--pw', W + 'px'); ph.style.setProperty('--bz', bz + 'px');
        sc.style.setProperty('--k', ((W - 2 * bz) / 390).toFixed(4));
        placeChip();
      }
      function placeChip() { if (cur < 0) return; var s = segs[STG[cur]], D = ring.offsetWidth, r = D * 270 / 600; chip.style.left = (D / 2 + r * Math.cos(s.mid)) + 'px'; chip.style.top = (D / 2 + r * Math.sin(s.mid)) + 'px'; }
      // смена кадров: мягкое перетекание
      var front = A, back = B, tok = 0;
      function show(i, mode, dur) {
        if (front.dataset.f == i) return;
        dur = dur || 600; var n = back;
        n.style.transition = 'none'; n.style.backgroundPosition = pos(i); n.style.opacity = 0; n.style.zIndex = 2; front.style.zIndex = 1;
        n.style.transform = mode === 'slide' ? 'translateX(36px)' : mode === 'zoom' ? 'scale(1.07)' : mode === 'quick' ? 'none' : 'scale(1.025)';
        void n.offsetWidth;
        n.style.transition = 'opacity ' + dur + 'ms ease, transform ' + (mode === 'zoom' ? 1100 : dur + 150) + 'ms cubic-bezier(.22,.8,.2,1)';
        n.style.opacity = 1; n.style.transform = 'none'; n.dataset.f = i;
        back = front; front = n;
      }
      function sheet(el, i, clip, on) { if (on) { el.style.backgroundPosition = pos(i); el.style.clipPath = 'inset(' + clip + 'px 0 0 0)'; } el.classList.toggle('on', !!on); }
      function sheetsOff() { S1.classList.remove('on'); S2.classList.remove('on'); SCR.classList.remove('on'); }
      function wait(ms, t) { return new Promise(function (r) { setTimeout(function () { r(t === tok); }, ms); }); }
      function tapHide() { TP.classList.remove('on', 'pr'); }
      async function tap(x, y, t) { TP.style.setProperty('--x', x + 'px'); TP.style.setProperty('--y', y + 'px'); TP.classList.add('on'); if (!await wait(460, t)) return false;
        TP.classList.add('pr'); if (!await wait(180, t)) return false; TP.classList.remove('pr'); await wait(260, t); TP.classList.remove('on'); return t === tok; }
      function hl(x, y) { RG.style.setProperty('--x', x + 'px'); RG.style.setProperty('--y', y + 'px'); RG.classList.add('on'); }
      var RUN = [
        async function (t) { sheetsOff(); show(F.shop0, 'slide'); if (!await wait(700, t)) return; if (!await tap(331, 244, t)) return; show(F.shop1, 'quick', 260); },
        async function (t) { sheetsOff(); show(F.reader, 'slide'); if (!await wait(650, t)) return;
          var ic = [[367, 119], [367, 197], [367, 306], [367, 352], [367, 396]];
          for (var j = 0; j < 2; j++) for (var q = 0; q < ic.length; q++) { hl(ic[q][0], ic[q][1]); if (!await wait(640, t)) return; } RG.classList.remove('on'); },
        async function (t) { S2.classList.remove('on'); SCR.classList.remove('on'); show(F.guide0, 'fade'); if (S1.classList.contains('on')) return; if (!await wait(550, t)) return;
          if (!await tap(242, 262, t)) return; sheet(S1, F.guide, 404, true); },
        async function (t) { if (front.dataset.f != F.guide0) show(F.guide0, 'fade', 300); sheet(S1, F.guide, 404, true); if (!await wait(650, t)) return;
          if (!await tap(150, 640, t)) return; SCR.classList.add('on'); sheet(S2, F.peter, 122, true); },
        async function (t) { sheetsOff(); show(F.map, 'zoom'); },
        async function (t) { sheetsOff(); show(F.ill, 'zoom'); },
        async function (t) { S2.classList.remove('on'); show(F.reader, 'fade'); if (!await wait(650, t)) return; if (!await tap(110, 344, t)) return; SCR.classList.add('on'); sheet(S1, F.people, 126, true); },
        async function (t) { sheetsOff(); show(F.game, 'fade'); },
        async function (t) { sheetsOff(); show(F.home, 'slide'); if (!await wait(700, t)) return;
          var ic = [[42, 387], [116, 387], [191, 387], [266, 387], [342, 387], [42, 494], [116, 494], [191, 494], [266, 494], [342, 494], [42, 566], [116, 566], [191, 566], [266, 566], [342, 566]];
          for (var q = 0; q < ic.length; q++) { hl(ic[q][0], ic[q][1]); if (!await wait(520, t)) return; } RG.classList.remove('on'); }
      ];
      var cur = -1;
      function enter(i) {
        if (i === cur) return; cur = i; var t = ++tok; tapHide(); RG.classList.remove('on');
        var sg = STG[i];
        items.forEach(function (it) { var s = +it.dataset.s; it.classList.toggle('on', s === sg); it.classList.toggle('done', s < sg); });
        groups.forEach(function (g) { g.classList.toggle('on', +g.dataset.g === (sg < 3 ? 0 : 1)); });
        hws.classList.toggle('cta', sg === 2);
        chip.firstChild.textContent = LBL[sg]; placeChip();
        RUN[i](t);
      }
      var raf = 0;
      function upd() {
        raf = 0; var r = trk.getBoundingClientRect(), span = r.height - innerHeight, p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
        var x = p * N, i = Math.min(N - 1, Math.floor(x));
        // прогресс по сегментам кольца
        var segP = []; for (var k = 0; k < NSEG; k++) segP[k] = 0;
        for (var j = 0; j < N; j++) { var fr = Math.max(0, Math.min(1, x - j)), sg = STG[j], w = STG.filter(function (v) { return v === sg; }).length, first = STG.indexOf(sg); segP[sg] += fr / w; }
        segs.forEach(function (s, k) { var v = Math.min(1, segP[k]); s.f.style.strokeDashoffset = s.L * (1 - v); s.f.style.opacity = v >= .999 ? 0 : 1; s.t.classList.toggle('done', v >= .999); });
        tk.style.transform = 'rotate(' + (p * 140) + 'deg)';
        enter(i);
      }
      function q() { if (!raf) raf = requestAnimationFrame(upd); }
      items.forEach(function (it) { it.addEventListener('click', function () { var s = +it.dataset.s, j = STG.indexOf(s), r = trk.getBoundingClientRect(), span = r.height - innerHeight;
        scrollTo({ top: scrollY + r.top + span * (j + .35) / N, behavior: 'smooth' }); }); });
      addEventListener('scroll', q, { passive: true }); addEventListener('resize', function () { size(); q(); });
      size(); upd(); setTimeout(function () { size(); q(); }, 400);
    })();
