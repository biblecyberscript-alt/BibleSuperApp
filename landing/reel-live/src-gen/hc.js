
    /* ---- 04Б · карусель «Как это работает»: прокрутка двигает экраны, у экрана в фокусе — своя мини-анимация ---- */
    (function () {
      var T = document.getElementById('hct'), S = document.getElementById('hcstage'); if (!T || !S) return;
      var G = ['Путь пользователя', 'Направления развития'];
      // кадры в img/hc/scr.webp (сетка 6×5, экран 390×844)
      var F = { shopA: 0, shopB: 1, reader: 2, peter: 3, links: 4, chron: 5, guide: 6, pl: 7, mapA: 8, mapZ: 9, mapC: 10, plC: 11, f1: 12, f2: 13, f3: 14, rtop: 15, i0: 16, i1: 17, i2: 18, i3: 19, i4: 20, home: 21, glist: 22, splash: 23, gbg: 24 };
      var TALL = [[131, 79, 45, 22], [200, 123, 48, 22], [89, 156, 45, 22], [101, 203, 50, 22], [259, 203, 63, 22], [269, 236, 68, 22], [200, 269, 96, 22], [103, 291, 53, 22], [70, 312, 65, 22], [221, 312, 56, 22], [85, 345, 135, 22], [222, 345, 45, 22], [193, 367, 68, 22], [93, 422, 67, 22], [177, 422, 65, 22], [55, 444, 45, 22], [228, 477, 44, 22], [26, 546, 161, 22], [253, 568, 80, 22], [33, 622, 45, 22], [33, 721, 69, 22], [151, 742, 67, 22], [255, 797, 55, 22], [130, 819, 99, 22], [33, 873, 45, 22], [33, 1026, 69, 22], [33, 1103, 45, 22], [33, 1158, 69, 22], [13, 1179, 45, 22], [33, 1311, 69, 22], [220, 1365, 68, 22], [96, 1409, 87, 22], [33, 1442, 45, 22], [151, 1463, 61, 22], [254, 1463, 87, 22], [33, 1726, 69, 22], [13, 1748, 167, 22], [33, 1802, 45, 22], [166, 1879, 79, 22], [74, 1955, 67, 22], [71, 1977, 44, 22], [278, 2032, 60, 22], [131, 2079, 51, 22], [33, 2276, 45, 22]];
      // шаги: [кадр, переход, параметр] · ['tap', x, y] · ['wait', мс] · особые: strip, ach, card
      var D = [
        { g: 0, t: 'Выбираете', p: 'Устанавливаете нужные инструменты в&nbsp;Мастерской.', f0: 'shopA',
          m: { shopA: [[261, 656, 102, 38, 19, 1]], shopB: [[261, 656, 102, 38, 19, 1]] },
          s: [['wait', 1300], ['tap', 312, 675], ['shopB', 'fade'], ['wait', 1700], ['tap', 312, 675], ['shopA', 'fade'], ['wait', 900]] },
        { g: 0, t: 'Открываете Писание', p: 'Инструменты появляются рядом со&nbsp;стихами. Сам текст остаётся нетронутым.', strip: 1,
          s: [['wait', 700], ['strip', 820, 2600], ['wait', 900], ['strip', 1500, 2400], ['wait', 900], ['strip', 380, 2800], ['wait', 900], ['strip', 0, 1500], ['wait', 500]] },
        { g: 0, t: 'Взаимодействуете', p: 'Выделенные слова и&nbsp;кнопки раскрывают дополнительные окна — например, карточку апостола Петра.', f0: 'reader',
          m: { peter: [[197, 489, 179, 129, 18], [14, 622, 362, 139, 18]] },
          s: [['wait', 700], ['tap', 66, 208], ['peter', 'up', 114], ['wait', 1300], ['tap', 287, 553], ['links', 'left'], ['wait', 1500], ['tap', 36, 87], ['peter', 'right'], ['wait', 900], ['tap', 195, 691], ['chron', 'left'], ['wait', 1500], ['tap', 36, 87], ['peter', 'right'], ['wait', 900], ['tap', 362, 142], ['reader', 'down', 114], ['wait', 600]] },
        { g: 1, t: 'Контекст и разбор', p: 'Путеводители, комментарии, вопросы, персонажи и&nbsp;помощники.', f0: 'reader',
          m: { guide: [[5, 533, 380, 306, 26, 1]] },
          s: [['wait', 800], ['tap', 368, 301], ['guide', 'up', 529], ['wait', 2300], ['tap', 358, 563], ['reader', 'down', 529], ['wait', 250], ['ach', 1], ['wait', 1900], ['ach', 0], ['wait', 700]] },
        { g: 1, t: 'Наглядность и пространство', p: 'Карты, хронология, схемы и&nbsp;реконструкции.', f0: 'reader',
          m: { mapC: [[253, 764, 115, 50, 25, 1]] },
          s: [['wait', 700], ['tap', 254, 262], ['pl', 'up', 140], ['wait', 1300], ['tap', 103, 798], ['mapA', 'fade'], ['wait', 900], ['tap', 357, 535], ['mapZ', 'zin'], ['wait', 900], ['tap', 296, 298], ['mapC', 'zin'], ['wait', 1700], ['tap', 310, 789], ['plC', 'up', 120], ['wait', 1300], ['tap', 195, 598], ['f1', 'left'], ['wait', 1200], ['tap', 149, 207], ['f2', 'fade'], ['wait', 1200], ['tap', 240, 207], ['f3', 'fade'], ['wait', 1200], ['tap', 58, 207], ['f1', 'fade'], ['wait', 900], ['tap', 36, 87], ['reader', 'drop'], ['wait', 600]] },
        { g: 1, t: 'Визуальные форматы', p: 'Иллюстрации, комиксы и&nbsp;любые художественные стили.', f0: 'rtop',
          m: { i0: [[282, 724, 88, 88, 44]], i1: [[282, 724, 88, 88, 44]], i2: [[282, 724, 88, 88, 44]], i3: [[282, 724, 88, 88, 44]], i4: [[282, 724, 88, 88, 44]] },
          s: [['wait', 900], ['tap', 195, 250], ['i0', 'zoom', [0, 0, 390, 520]], ['wait', 1000], ['tap', 326, 768], ['i1', 'fade'], ['wait', 1100], ['tap', 326, 768], ['i2', 'fade'], ['wait', 1100], ['tap', 326, 768], ['i3', 'fade'], ['wait', 1100], ['tap', 326, 768], ['i4', 'fade'], ['wait', 1200], ['tap', 36, 87], ['rtop', 'unzoom', [0, 0, 390, 520]], ['wait', 600]] },
        { g: 1, t: 'Простые игры', p: 'Карточные, пошаговые и&nbsp;сюжетные сценарии по&nbsp;мотивам Библии.', f0: 'home',
          m: { home: [[309, 374, 73, 96, 16]] },
          s: [['wait', 900], ['tap', 345, 415], ['glist', 'left'], ['wait', 1000], ['tap', 195, 250], ['splash', 'fade'], ['wait', 1300], ['tap', 195, 730], ['gbg', 'fade'], ['card', 'in'], ['wait', 1100], ['card', 'r'], ['wait', 1000], ['card', 'l'], ['wait', 1000], ['card', 'r'], ['wait', 900], ['tap', 28, 77], ['card', 'off'], ['home', 'fade'], ['wait', 600]] },
        { g: 1, t: 'И многое другое', p: 'Интерактив, аудио, справочники и&nbsp;новые идеи сообщества.', f0: 'home', fly: 1,
          m: { home: [[7, 475, 376, 252, 16, 1]] }, s: [] }
      ];
      var N = D.length, C = [], seg = document.getElementById('hcseg'), num = document.getElementById('hcnum'), bars = [];
      var pc = function (v, b) { return (v / b * 100).toFixed(3) + '%'; };
      var pos = function (k) { var i = F[k]; return ((i % 6) * 20) + '% ' + (Math.floor(i / 6) * 25) + '%'; };
      var box = function (r, h) { h = h || 844; return 'left:' + pc(r[0], 390) + ';top:' + pc(r[1], h) + ';width:' + pc(r[2], 390) + ';height:' + pc(r[3], h); };
      function marks(list) { return (list || []).map(function (r) { return '<i class="hcm' + (r[5] ? ' pri' : ' s') + '" style="' + box(r) + ';border-radius:' + (r[4] || 8) + 'px"></i>'; }).join(''); }
      // летающие значки будущих форматов (экран 08)
      function fly() {
        var h = '', n = 42, seed = 11; var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        for (var i = 0; i < n; i++) {
          var z = rnd(), side = i % 2 ? 1 : -1, X = side * (.36 + rnd() * 1.9), Y = -.12 + rnd() * 1.2, sz = 24 + z * z * 70;
          if (Y > .9 && Math.abs(X) < 1.3) Y = rnd() * .85;
          var bl = z < .35 ? (.35 - z) * 8 : z > .84 ? (z - .84) * 20 : 0;
          h += '<i class="hcf"' + (z > .42 ? ' data-n' : '') + ' style="left:calc(50% + var(--pw) * var(--fx, 1) * ' + X.toFixed(3) + ');top:calc(var(--ph) * ' + Y.toFixed(3) + ');width:' + sz.toFixed(0) + 'px;height:' + sz.toFixed(0) + 'px;--z:' + z.toFixed(2) + ';--o:' + (.3 + z * .7).toFixed(2) + ';filter:blur(' + bl.toFixed(1) + 'px);animation-duration:' + (5 + rnd() * 5).toFixed(1) + 's;animation-delay:-' + (rnd() * 6).toFixed(1) + 's;z-index:' + (z > .62 ? 6 : 0) + '"><b style="background-position:' + (i % 15 * 100 / 14).toFixed(3) + '% 0"></b></i>';
        }
        return '<div class="hcfly" aria-hidden="true">' + h + '</div>';
      }
      D.forEach(function (d, i) {
        var c = document.createElement('div'); c.className = 'hcc';
        var inner = d.strip
          ? '<div class="hcst"><div class="hcsi">' + marks(TALL.map(function (r) { return r.concat([5]); })).replace(/top:([\d.]+)%;width:([\d.]+)%;height:([\d.]+)%/g, function (m0, t, w, hh) { return 'top:' + (t * 844 / 2450).toFixed(3) + '%;width:' + w + '%;height:' + (hh * 844 / 2450).toFixed(3) + '%'; }) + '</div></div><i class="hcov hq-top"></i><i class="hcov hq-nav"></i>'
          : '<div class="hl" style="background-position:' + pos(d.f0) + '"></div><div class="hmk">' + marks(d.m && d.m[d.f0]) + '</div>';
        c.innerHTML = (d.fly ? fly() : '') + '<div class="hcp"><div class="hcsc"><div class="hci"><div class="hcimg">' + inner + '<i class="hcov hq-ach"></i><i class="hcov hq-card"></i><span class="htp"><i></i></span></div></div></div><span class="hisl"></span></div>' +
          '<div class="hccap"><div class="hk"><b>' + ('0' + (i + 1)) + '</b>' + G[d.g] + '</div><h3>' + d.t + '</h3><p>' + d.p + '</p></div>';
        S.appendChild(c);
        C.push({ el: c, d: d, img: c.querySelector('.hci'), scr: c.querySelector('.hcimg'), cap: c.querySelector('.hccap'), fl: c.querySelector('.hcfly'), tm: [], run: 0, k: d.f0 });
        var b = document.createElement('i'); if (i === 3) b.className = 'g'; seg.appendChild(b); bars.push(b);
      });

      // ---- проигрыватель мини-сценария ----
      function later(c, fn, ms) { c.tm.push(setTimeout(fn, ms)); }
      function layer(c, k, cls) { var l = document.createElement('div'); l.className = 'hl' + (cls ? ' ' + cls : ''); l.style.backgroundPosition = pos(k); return l; }
      function setMarks(c, k) { var m = c.scr.querySelector('.hmk'); if (m) { m.classList.remove('in'); m.innerHTML = marks(c.d.m && c.d.m[k]); void m.offsetWidth; m.classList.add('in'); } }
      function tap(c, x, y) { var t = c.scr.querySelector('.htp'); t.style.left = pc(x, 390); t.style.top = pc(y, 844); t.classList.remove('go'); void t.offsetWidth; t.classList.add('go'); }
      function go(c, k, tr, a) {
        var base = c.scr.querySelector('.hl:not(.dead)'), mk = c.scr.querySelector('.hmk'), done = 420;
        var put = function (l) { c.scr.insertBefore(l, mk); };
        var sweep = function (keep) { c.scr.querySelectorAll('.hl').forEach(function (l) { if (l !== keep) l.remove(); }); };
        var nl = layer(c, k);
        mk.classList.remove('in');
        if (tr === 'fade') { nl.style.opacity = 0; put(nl); void nl.offsetWidth; nl.style.transition = 'opacity .32s'; nl.style.opacity = 1; done = 340; }
        else if (tr === 'zin') { nl.style.opacity = 0; nl.style.transform = 'scale(.86)'; put(nl); void nl.offsetWidth; nl.style.transition = 'opacity .5s, transform .7s cubic-bezier(.2,.8,.2,1)'; nl.style.opacity = 1; nl.style.transform = 'none'; base.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)'; base.style.transform = 'scale(1.12)'; done = 720; }
        else if (tr === 'left' || tr === 'right') {
          var l2 = tr === 'left';
          nl.style.transform = l2 ? 'translateX(100%)' : 'translateX(-28%)'; if (!l2) { nl.style.filter = 'brightness(.6)'; c.scr.insertBefore(nl, base); } else put(nl);
          void nl.offsetWidth; var e = 'transform .42s cubic-bezier(.3,.7,.2,1), filter .42s';
          nl.style.transition = e; base.style.transition = e; nl.style.transform = 'none'; nl.style.filter = 'none';
          base.style.transform = l2 ? 'translateX(-28%)' : 'translateX(100%)'; if (l2) base.style.filter = 'brightness(.6)'; base.style.zIndex = l2 ? 0 : 2; done = 440;
        }
        else if (tr === 'up') {
          var y = pc(a, 844), yb = pc(844 - a, 844);
          var top = layer(c, k), sh = layer(c, k);
          top.style.clipPath = 'inset(0 0 ' + yb + ' 0)'; top.style.opacity = 0; sh.style.clipPath = 'inset(' + y + ' 0 0 0)'; sh.style.transform = 'translateY(' + yb + ')';
          put(top); put(sh); void sh.offsetWidth;
          top.style.transition = 'opacity .3s'; sh.style.transition = 'transform .44s cubic-bezier(.2,.85,.25,1)'; top.style.opacity = 1; sh.style.transform = 'none';
          later(c, function () { put(nl); top.remove(); sh.remove(); sweep(nl); }, 460); c.k = k; later(c, function () { setMarks(c, k); }, 470); return;
        }
        else if (tr === 'down') {
          var y2 = pc(a, 844), yb2 = pc(844 - a, 844);
          var top2 = layer(c, c.k), sh2 = layer(c, c.k);
          top2.style.clipPath = 'inset(0 0 ' + yb2 + ' 0)'; sh2.style.clipPath = 'inset(' + y2 + ' 0 0 0)';
          c.scr.insertBefore(nl, base); put(top2); put(sh2); base.remove(); void sh2.offsetWidth;
          top2.style.transition = 'opacity .3s'; sh2.style.transition = 'transform .36s cubic-bezier(.5,0,.75,.4)'; top2.style.opacity = 0; sh2.style.transform = 'translateY(' + yb2 + ')';
          later(c, function () { top2.remove(); sh2.remove(); sweep(nl); }, 380); c.k = k; later(c, function () { setMarks(c, k); }, 390); return;
        }
        else if (tr === 'drop') { c.scr.insertBefore(nl, base); void nl.offsetWidth; base.style.transition = 'transform .45s cubic-bezier(.5,0,.75,.4)'; base.style.transform = 'translateY(100%)'; done = 460; }
        else if (tr === 'zoom' || tr === 'unzoom') {
          var r = a, ins = pc(r[1], 844) + ' ' + pc(390 - r[0] - r[2], 390) + ' ' + pc(844 - r[1] - r[3], 844) + ' ' + pc(r[0], 390);
          if (tr === 'zoom') { nl.style.clipPath = 'inset(' + ins + ')'; put(nl); void nl.offsetWidth; nl.style.transition = 'clip-path .55s cubic-bezier(.3,.7,.2,1)'; nl.style.clipPath = 'inset(0 0 0 0)'; }
          else { c.scr.insertBefore(nl, base); base.style.clipPath = 'inset(0 0 0 0)'; void base.offsetWidth; base.style.transition = 'clip-path .5s cubic-bezier(.5,0,.3,1), opacity .5s .2s'; base.style.clipPath = 'inset(' + ins + ')'; base.style.opacity = 0; }
          done = 560;
        }
        if (base) base.classList.add('dead');
        c.k = k; later(c, function () { sweep(nl); nl.style.transition = ''; setMarks(c, k); }, done);
      }
      function stripTo(c, y, ms) { var s = c.scr.querySelector('.hcsi'); s.style.transition = 'transform ' + ms + 'ms cubic-bezier(.45,.05,.3,1)'; s.style.transform = 'translateY(' + (-y / 2450 * 100).toFixed(3) + '%)'; }
      function cardDo(c, m) {
        var e = c.scr.querySelector('.hcov.hq-card'); e.className = 'hcov hq-card';
        void e.offsetWidth;
        if (m === 'in') e.classList.add('in');
        else if (m === 'r' || m === 'l') { e.classList.add('in', 'fly' + m); later(c, function () { e.className = 'hcov hq-card nx'; void e.offsetWidth; e.classList.add('in'); }, 520); }
      }
      function step(c, i) {
        if (!c.run) return;
        var s = c.d.s; if (!s.length) return;
        if (i >= s.length) i = 0;
        var x = s[i], w = 0;
        if (x[0] === 'wait') w = x[1];
        else if (x[0] === 'tap') { tap(c, x[1], x[2]); w = 380; }
        else if (x[0] === 'strip') { stripTo(c, x[1], x[2]); w = x[2]; }
        else if (x[0] === 'ach') { c.scr.querySelector('.hcov.hq-ach').classList.toggle('in', !!x[1]); w = 450; }
        else if (x[0] === 'card') { cardDo(c, x[1]); w = x[1] === 'in' ? 420 : x[1] === 'off' ? 0 : 560; }
        else { go(c, x[0], x[1], x[2]); w = x[1] === 'up' ? 480 : x[1] === 'down' ? 400 : 560; }
        later(c, function () { step(c, i + 1); }, w);
      }
      function reset(c) {
        c.tm.forEach(clearTimeout); c.tm = []; c.k = c.d.f0;
        if (c.d.strip) { var s = c.scr.querySelector('.hcsi'); s.style.transition = 'none'; s.style.transform = 'none'; }
        else { c.scr.querySelectorAll('.hl').forEach(function (l, j) { if (j) l.remove(); else { l.className = 'hl'; l.removeAttribute('style'); l.style.backgroundPosition = pos(c.d.f0); } }); var m = c.scr.querySelector('.hmk'); m.innerHTML = marks(c.d.m && c.d.m[c.d.f0]); }
        c.scr.querySelectorAll('.hcov.hq-ach,.hcov.hq-card').forEach(function (e) { e.classList.remove('in', 'flyr', 'flyl', 'nx'); });
      }
      function play(c, on) {
        if (on === !!c.run) return;
        c.run = on ? 1 : 0; c.el.classList.toggle('on', on);
        if (on) { var m = c.scr.querySelector('.hmk'); if (m) m.classList.add('in'); later(c, function () { step(c, 0); }, 250); } else reset(c);
      }

      // ---- раскладка и прокрутка ----
      var gap = 300, cur = 0, tgt = 0, run = false, last = -1;
      function size() {
        var vw = innerWidth, vh = innerHeight, mob = vw < 900, barH = 52;
        var capH = mob ? 138 : 132, gp = mob ? 18 : 24;
        var ph = Math.max(300, Math.min(vh - barH - capH - gp - 24, mob ? (vw * .74) * 844 / 390 : 860));
        var bz = Math.max(6, ph * .013), pw = (ph - 2 * bz) * 390 / 844 + 2 * bz;
        var tw = Math.min(mob ? vw - 36 : 440, 460), cw = Math.max(pw, tw);
        var top = Math.max(10, (vh - barH - (ph + gp + capH)) / 2 + 4);
        gap = mob ? pw * 1.08 : Math.max(pw * 1.3, Math.min(vw * .28, pw * 1.65));
        var st = S.style; st.setProperty('--pw', pw + 'px'); st.setProperty('--ph', ph + 'px'); st.setProperty('--bz', bz + 'px');
        st.setProperty('--cw', cw + 'px'); st.setProperty('--tw', tw + 'px'); st.setProperty('--top', top + 'px'); st.setProperty('--gap', gp + 'px');
        last = -1; draw();
      }
      function prog() {
        var r = T.getBoundingClientRect(), len = T.offsetHeight - innerHeight;
        var t = Math.min(1, Math.max(0, -r.top / Math.max(1, len))) * (N - 1 + .5) - .25;
        t = Math.min(N - 1, Math.max(0, t));
        var k = Math.floor(t), f = t - k, e = Math.min(1, Math.max(0, (f - .3) / .4));
        e = e * e * (3 - 2 * e);
        return Math.min(N - 1, k + e);
      }
      var vis = false;
      function draw() {
        var p = cur;
        C.forEach(function (c, i) {
          var d = i - p, a = Math.abs(d), ac = Math.min(a, 2.4);
          var sc = 1 - Math.min(a, 2) * .17, x = d * gap, ry = Math.max(-1, Math.min(1, d)) * -16;
          c.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (ac * 18).toFixed(1) + 'px,' + (-ac * 120).toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
          c.el.style.opacity = a > 2.6 ? 0 : (1 - Math.min(a, 2) * .34).toFixed(3);
          c.el.style.filter = a < .02 ? 'none' : 'blur(' + Math.min(Math.max(0, a - .25) * 4.2, 5).toFixed(2) + 'px) saturate(' + (1 - Math.min(a, 1) * .45).toFixed(2) + ')';
          c.el.style.zIndex = 100 - Math.round(a * 10);
          c.img.style.transform = 'translate3d(' + (Math.max(-1.5, Math.min(1.5, d)) * -5.5).toFixed(2) + '%,0,0)';
          c.cap.style.transform = 'translate3d(' + (d * gap * .42).toFixed(1) + 'px,0,0)';
          c.cap.style.opacity = Math.max(0, 1 - a * 1.25).toFixed(3);
          if (c.fl) { c.fl.style.opacity = Math.max(0, 1 - a * 1.6).toFixed(3); c.fl.style.setProperty('--px', (d * gap * .5).toFixed(1) + 'px'); }
          play(c, vis && a < .12);
        });
        bars.forEach(function (b, i) { b.style.setProperty('--f', Math.max(0, Math.min(1, p - i + 1)).toFixed(3)); });
        var n = Math.round(p) + 1; if (n !== last) { num.textContent = (n < 10 ? '0' : '') + n; last = n; }
      }
      var lt = 0;
      function tick(now) { var dt = lt ? Math.min(100, now - lt) : 16; lt = now; var dlt = tgt - cur; cur += dlt * (1 - Math.exp(-dt / 110)); if (Math.abs(dlt) < .0005) { cur = tgt; run = false; lt = 0; draw(); return; } draw(); requestAnimationFrame(tick); }
      function onScroll() { var r = T.getBoundingClientRect(); vis = r.top < innerHeight * .5 && r.bottom > innerHeight * .5; tgt = prog(); if (!run) { run = true; requestAnimationFrame(tick); } }
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', size);
      onScroll(); cur = tgt; size();
    })();
