
    /* ---- 04Б · карусель «Как это работает»: прокрутка двигает экраны, у экрана в фокусе — своя мини-анимация ---- */
    (function () {
      var T = document.getElementById('hct'), S = document.getElementById('hcstage'); if (!T || !S) return;
      var G = ['Путь пользователя', 'Направления развития'];
      // кадры в img/hc/scr.webp (сетка 6×4, экран 390×844)
      var F = { shopA: 0, shopB: 1, reader: 2, peter: 3, links: 4, chron: 5, guide: 6, pl: 7, mapA: 8, reg0: 9, reg1: 10, reg2: 11, reg3: 12, city: 13, rtop: 14, i0: 15, i1: 16, i2: 17, i3: 18, i4: 19, home: 20, splash: 21, gbg1: 22, gbg2: 23 };
      var TALL = [[134, 82, 39, 16, 0], [203, 126, 42, 16, 0], [92, 159, 39, 16, 0], [104, 206, 44, 16, 1], [262, 206, 57, 16, 1], [272, 239, 62, 16, 1], [203, 272, 90, 16, 1], [106, 294, 47, 16, 1], [73, 315, 59, 16, 0], [224, 315, 50, 16, 0], [88, 348, 129, 16, 1], [225, 348, 39, 16, 0], [196, 370, 62, 16, 1], [96, 425, 61, 16, 0], [180, 425, 59, 16, 1], [58, 447, 39, 16, 0], [231, 480, 38, 16, 1], [29, 549, 155, 16, 0], [256, 571, 74, 16, 0], [36, 625, 39, 16, 0], [36, 724, 63, 16, 0], [154, 745, 61, 16, 1], [258, 800, 49, 16, 0], [133, 822, 93, 16, 1], [36, 876, 39, 16, 0], [36, 1029, 63, 16, 0], [36, 1106, 39, 16, 0], [36, 1161, 63, 16, 0], [16, 1182, 39, 16, 0], [36, 1314, 63, 16, 0], [223, 1368, 62, 16, 1], [99, 1412, 81, 16, 1], [36, 1445, 39, 16, 0], [154, 1466, 55, 16, 1], [257, 1466, 81, 16, 1], [36, 1729, 63, 16, 0], [16, 1751, 161, 16, 0], [36, 1805, 39, 16, 0], [169, 1882, 73, 16, 0], [77, 1958, 61, 16, 0], [74, 1980, 38, 16, 1], [281, 2035, 54, 16, 0], [134, 2082, 45, 16, 1], [36, 2279, 39, 16, 0]], GM = [[346, 188, 44, 44], [346, 297, 44, 44], [346, 374, 44, 44], [346, 483, 44, 44], [346, 530, 44, 44], [346, 574, 44, 44], [346, 1393, 44, 44], [346, 1809, 44, 44], [346, 1907, 44, 44], [346, 1962, 44, 44], [346, 2063, 44, 44]];
      // шаги: [кадр, переход, параметр] · ['tap', x, y] · ['wait', мс] · особые: strip, ach, card
      var D = [
        { g: 0, t: 'Выбираете', p: 'Устанавливаете нужные инструменты в&nbsp;Мастерской.', f0: 'shopA',
          m: { shopA: [[261, 656, 102, 38, 19, 1]], shopB: [[261, 656, 102, 38, 19, 1]] },
          s: [['wait', 1300], ['tap', 312, 675], ['shopB', 'fade'], ['wait', 1700], ['tap', 312, 675], ['shopA', 'fade'], ['wait', 900]] },
        { g: 0, t: 'Открываете Писание', p: 'Инструменты появляются рядом со&nbsp;стихами. Сам текст остаётся нетронутым.', strip: 1,
          s: [['wait', 700], ['strip', 820, 2600], ['wait', 900], ['strip', 1500, 2400], ['wait', 900], ['strip', 380, 2800], ['wait', 900], ['strip', 0, 1500], ['wait', 500]] },
        { g: 0, t: 'Взаимодействуете', p: 'Выделенные слова и&nbsp;кнопки раскрывают дополнительные окна — например, карточку апостола Петра.', f0: 'peter',
          m: { peter: [[197, 489, 179, 129, 18], [14, 622, 362, 139, 18]] },
          s: [['wait', 1300], ['tap', 287, 553], ['links', 'left'], ['wait', 1500], ['tap', 36, 87], ['peter', 'right'], ['wait', 1000], ['tap', 195, 691], ['chron', 'left'], ['wait', 1500], ['tap', 36, 87], ['peter', 'right'], ['wait', 400]] },
        { g: 1, t: 'Контекст и разбор', p: 'Путеводители, комментарии, вопросы, персонажи и&nbsp;помощники.', f0: 'guide', pk: 1,
          m: { guide: [[5, 533, 380, 306, 26, 1]] },
          s: [['wait', 1900], ['tap', 358, 563], ['reader', 'down', 529], ['wait', 200], ['ach', 1], ['wait', 1900], ['ach', 0], ['wait', 300], ['tap', 368, 301], ['guide', 'up', 529], ['wait', 300]] },
        { g: 1, t: 'Наглядность и пространство', p: 'Карты, хронология, схемы и&nbsp;реконструкции.', f0: 'pl',
          m: { city: [[253, 764, 115, 50, 25, 1]] },
          s: [['wait', 1300], ['tap', 250, 260], ['mapA', 'zoom', [102, 140, 288, 240]], ['wait', 1100], ['tap', 205, 330], ['reg0', 'zin'], ['wait', 1200], ['tap', 170, 446], ['reg1', 'zin'], ['wait', 1200], ['tap', 190, 372], ['reg2', 'zin'], ['wait', 1200], ['tap', 254, 470], ['reg3', 'zin'], ['wait', 1200], ['tap', 240, 160], ['city', 'zin'], ['wait', 1900], ['tap', 342, 760], ['pl', 'unzoom', [102, 140, 288, 240]], ['wait', 300]] },
        { g: 1, t: 'Визуальные форматы', p: 'Иллюстрации, комиксы и&nbsp;любые художественные стили.', f0: 'rtop',
          m: { i0: [[282, 724, 88, 88, 44]], i1: [[282, 724, 88, 88, 44]], i2: [[282, 724, 88, 88, 44]], i3: [[282, 724, 88, 88, 44]], i4: [[282, 724, 88, 88, 44]] },
          s: [['wait', 900], ['tap', 195, 250], ['i0', 'zoom', [0, 0, 390, 520]], ['wait', 1000], ['tap', 326, 768], ['i1', 'fade'], ['wait', 1100], ['tap', 326, 768], ['i2', 'fade'], ['wait', 1100], ['tap', 326, 768], ['i3', 'fade'], ['wait', 1100], ['tap', 326, 768], ['i4', 'fade'], ['wait', 1200], ['tap', 36, 87], ['rtop', 'unzoom', [0, 0, 390, 520]], ['wait', 600]] },
        { g: 1, t: 'Простые игры', p: 'Карточные, пошаговые и&nbsp;сюжетные сценарии по&nbsp;мотивам Библии.', f0: 'home',
          m: { home: [[309, 374, 73, 96, 16]] },
          s: [['wait', 1000], ['tap', 345, 415], ['splash', 'left'], ['wait', 1300], ['tap', 195, 730], ['gbg1', 'fade'], ['card', 'deal', 1], ['wait', 1600], ['card', 'swipe', 1], ['gbg2', 'fade'], ['card', 'deal', 2], ['wait', 1700], ['card', 'swipe', -1], ['gbg1', 'fade'], ['card', 'deal', 1], ['wait', 1300], ['tap', 28, 77], ['card', 'off'], ['home', 'fade'], ['wait', 400]] },
        { g: 1, t: 'И многое другое', p: 'Интерактив, аудио, справочники и&nbsp;новые идеи сообщества.', f0: 'home', fly: 1,
          m: { home: [[7, 475, 376, 252, 16, 1]] }, s: [] }
      ];
      var N = D.length, C = [], seg = document.getElementById('hcseg'), num = document.getElementById('hcnum'), bars = [];
      var pc = function (v, b) { return (v / b * 100).toFixed(3) + '%'; };
      var pos = function (k) { var i = F[k]; return ((i % 6) * 20) + '% ' + (Math.floor(i / 6) * 100 / 3).toFixed(4) + '%'; };
      var box = function (r, h) { h = h || 844; return 'left:' + pc(r[0], 390) + ';top:' + pc(r[1], h) + ';width:' + pc(r[2], 390) + ';height:' + pc(r[3], h); };
      function marks(list) { return (list || []).map(function (r) { return '<i class="hcm' + (r[5] ? ' pri' : ' s') + '" style="' + box(r) + ';border-radius:' + (r[4] || 8) + 'px"></i>'; }).join(''); }
      // летающие значки будущих форматов (экран 08): раскладываются вокруг мокапа без наложений
      function fly() { return '<div class="hcfly" aria-hidden="true"></div>'; }
      function layFly(pw, ph, cw, tw, top, capH, vw, vh, barH, mob) {
        var box = S.querySelector('.hcfly'); if (!box) return;
        var seed = 5, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        var placed = [], h = '', want = mob ? 34 : 64, cx = cw / 2, m = 8;
        var X0 = -vw / 2 + 6, X1 = vw / 2 - 6, Y0 = -top + 6, Y1 = vh - barH - top - 10;
        for (var t = 0; t < 5000 && placed.length < want; t++) {
          var z = rnd(), sz = mob ? 20 + z * z * 34 : 24 + z * z * 58, r = sz / 2;
          var near = rnd() < .7, ang = rnd() * Math.PI * 2, dist = near ? r + 10 + rnd() * (mob ? 60 : pw * .55) : r + 10 + rnd() * vw * .5;
          // точка вокруг прямоугольника телефона: ближайшая к нему область — чаще
          var px = Math.cos(ang), py = Math.sin(ang), x = px * (pw / 2 + dist), y = ph / 2 + py * (ph / 2 + dist * .8);
          if (x - r < X0 || x + r > X1 || y - r < Y0 || y + r > Y1) continue;
          if (Math.abs(x) < pw / 2 + r + m && y > -r - m && y < ph + r + m) continue;
          if (Math.abs(x) < tw / 2 + r && y > ph - r) continue;
          var hit = false; for (var k = -3; k <= 3; k++) { if (!k || N - 1 + k < 0 || N - 1 + k >= N) continue; var sc2 = 1 - Math.min(Math.abs(k), 2) * .17; if (Math.abs(x - k * gap) < sc2 * cw / 2 + r + m) hit = true; } if (hit) continue;
          var ok = true; for (var j = 0; j < placed.length; j++) { var q = placed[j], dx = q[0] - x, dy = q[1] - y; if (dx * dx + dy * dy < Math.pow(q[2] + r + m, 2)) { ok = false; break; } }
          if (!ok) continue;
          placed.push([x, y, r]);
          var bl = z < .3 ? (.3 - z) * 7 : 0;
          h += '<i class="hcf" style="left:' + (cx + x).toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + sz.toFixed(0) + 'px;height:' + sz.toFixed(0) + 'px;--z:' + z.toFixed(2) + ';--o:' + (.35 + z * .65).toFixed(2) + ';filter:blur(' + bl.toFixed(1) + 'px);animation-duration:' + (5 + rnd() * 5).toFixed(1) + 's;animation-delay:-' + (rnd() * 6).toFixed(1) + 's"><b style="background-position:' + (placed.length % 15 * 100 / 14).toFixed(3) + '% 0"></b></i>';
        }
        box.innerHTML = h;
      }
      D.forEach(function (d, i) {
        var c = document.createElement('div'); c.className = 'hcc';
        var inner = d.strip
          ? '<div class="hcst"><div class="hcsi">' + TALL.map(function (r) { return '<i class="hcu' + (r[4] ? ' dt' : '') + '" style="left:' + pc(r[0], 390) + ';top:' + pc(r[1] + r[3] - 1.5, 2450) + ';width:' + pc(r[2], 390) + '"></i>'; }).join('') +
            GM.map(function (r) { return '<i class="hcg" style="left:' + pc(r[0] + r[2] / 2, 390) + ';top:' + pc(r[1] + r[3] / 2, 2450) + '"></i>'; }).join('') + '</div></div><i class="hcov hq-top"></i><i class="hcov hq-nav"></i>'
          : '<div class="hl" style="background-position:' + pos(d.f0) + '"></div><div class="hmk">' + marks(d.m && d.m[d.f0]) + '</div>';
        c.innerHTML = (d.fly ? fly() : '') + '<div class="hcp"><div class="hcsc"><div class="hci"><div class="hcimg">' + inner + (d.pk ? '<i class="hcov hq-pk in"></i>' : '') + '<i class="hcov hq-ach"></i><i class="hcov hq-card"><i class="ca"></i><i class="cb"></i><i class="bk"></i></i><span class="htp"><i></i></span></div></div></div><span class="hisl"></span></div>' +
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
          var y = pc(a, 844), yb = pc(844 - a, 844), mv = pc(c.d.pk ? 427 : 844 - a, 844);
          var top = layer(c, k), sh = layer(c, k);
          top.style.clipPath = 'inset(0 0 ' + yb + ' 0)'; top.style.opacity = 0; sh.style.clipPath = 'inset(' + y + ' 0 0 0)'; sh.style.transform = 'translateY(' + mv + ')';
          put(top); put(sh); var pk = c.d.pk && k === 'guide' && c.scr.querySelector('.hq-pk');
          if (pk) { pk.style.transition = 'none'; pk.style.transform = 'translateY(323.5%)'; pk.classList.add('in'); }
          void sh.offsetWidth;
          top.style.transition = 'opacity .3s'; sh.style.transition = 'transform .44s cubic-bezier(.2,.85,.25,1)'; top.style.opacity = 1; sh.style.transform = 'none';
          if (pk) { pk.style.transition = sh.style.transition; pk.style.transform = 'none'; }
          later(c, function () { put(nl); top.remove(); sh.remove(); sweep(nl); }, 460); c.k = k; later(c, function () { setMarks(c, k); }, 470); return;
        }
        else if (tr === 'down') {
          var y2 = pc(a, 844), yb2 = pc(844 - a, 844), mv2 = pc(c.d.pk ? 427 : 844 - a, 844);
          var top2 = layer(c, c.k), sh2 = layer(c, c.k);
          top2.style.clipPath = 'inset(0 0 ' + yb2 + ' 0)'; sh2.style.clipPath = 'inset(' + y2 + ' 0 0 0)';
          c.scr.insertBefore(nl, base); put(top2); put(sh2); base.remove(); void sh2.offsetWidth;
          top2.style.transition = 'opacity .3s'; sh2.style.transition = 'transform .36s cubic-bezier(.5,0,.75,.4)'; top2.style.opacity = 0; sh2.style.transform = 'translateY(' + mv2 + ')';
          var pk2 = c.d.pk && c.scr.querySelector('.hq-pk'); if (pk2) { pk2.style.transition = sh2.style.transition; pk2.style.transform = 'translateY(323.5%)'; }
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
      function cardDo(c, m, n) {
        var e = c.scr.querySelector('.hcov.hq-card'), ca = e.querySelector('.ca'), cb = e.querySelector('.cb');
        if (m === 'deal') {
          ca.style.backgroundImage = 'url(img/hc/cardA' + n + '.webp)'; cb.style.backgroundImage = 'url(img/hc/cardB' + n + '.webp)';
          e.style.transition = 'none'; e.style.transform = 'none'; e.style.opacity = 1; cb.style.opacity = 0;
          e.classList.remove('deal'); void e.offsetWidth; e.classList.add('deal');
        } else if (m === 'swipe') {
          e.classList.remove('deal');
          e.style.transition = 'transform .5s cubic-bezier(.3,.6,.3,1)'; e.style.transform = 'translateX(' + (n * 30) + '%) rotate(' + (n * 8) + 'deg)'; cb.style.opacity = 1;
          later(c, function () { e.style.transition = 'transform .3s cubic-bezier(.4,0,.8,.5), opacity .26s'; e.style.transform = 'translateX(' + (n * 140) + '%) rotate(' + (n * 24) + 'deg)'; e.style.opacity = 0; }, 560);
        } else { e.classList.remove('deal'); e.style.transition = 'opacity .25s'; e.style.opacity = 0; }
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
        else if (x[0] === 'card') { cardDo(c, x[1], x[2]); w = x[1] === 'deal' ? 750 : x[1] === 'swipe' ? 880 : 0; }
        else { go(c, x[0], x[1], x[2]); w = x[1] === 'up' ? 480 : x[1] === 'down' ? 400 : 560; }
        later(c, function () { step(c, i + 1); }, w);
      }
      function reset(c) {
        c.tm.forEach(clearTimeout); c.tm = []; c.k = c.d.f0;
        if (c.d.strip) { var s = c.scr.querySelector('.hcsi'); s.style.transition = 'none'; s.style.transform = 'none'; }
        else { c.scr.querySelectorAll('.hl').forEach(function (l, j) { if (j) l.remove(); else { l.className = 'hl'; l.removeAttribute('style'); l.style.backgroundPosition = pos(c.d.f0); } }); var m = c.scr.querySelector('.hmk'); m.innerHTML = marks(c.d.m && c.d.m[c.d.f0]); }
        c.scr.querySelectorAll('.hcov.hq-ach').forEach(function (e) { e.classList.remove('in'); });
        c.scr.querySelectorAll('.hcov.hq-card').forEach(function (e) { e.classList.remove('deal'); e.removeAttribute('style'); });
        var pk = c.scr.querySelector('.hq-pk'); if (pk) { pk.removeAttribute('style'); pk.classList.add('in'); }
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
        var capH = mob ? 150 : 150, gp = mob ? 16 : 22;
        var ph = Math.max(300, Math.min(vh - barH - capH - gp - 24, mob ? (vw * .74) * 844 / 390 : 860));
        var bz = Math.max(6, ph * .013), pw = (ph - 2 * bz) * 390 / 844 + 2 * bz;
        var tw0 = Math.min(mob ? vw - 36 : 440, 460), cw;
        var top = Math.max(10, (vh - barH - (ph + gp + capH)) / 2 + 4);
        gap = mob ? pw * 1.08 : Math.max(pw * 1.3, Math.min(vw * .28, pw * 1.65));
        var tw = Math.min(tw0, gap * (mob ? .9 : .94)); cw = Math.max(pw, tw);
        var st = S.style; st.setProperty('--pw', pw + 'px'); st.setProperty('--ph', ph + 'px'); st.setProperty('--bz', bz + 'px');
        st.setProperty('--cw', cw + 'px'); st.setProperty('--tw', tw + 'px'); st.setProperty('--top', top + 'px'); st.setProperty('--gap', gp + 'px');
        layFly(pw, ph, cw, tw, top, capH, vw, vh, barH, mob);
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
          c.img.style.transform = 'translate3d(' + (Math.max(-1, Math.min(1, d)) * -3.2).toFixed(2) + '%,0,0) scale(' + (1 + Math.min(a, 1) * .08).toFixed(3) + ')';
          c.cap.style.transform = 'translate3d(' + (Math.max(-1.5, Math.min(1.5, d)) * gap * .1).toFixed(1) + 'px,0,0)';
          c.cap.style.opacity = Math.max(.55, 1 - a * .45).toFixed(3);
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
