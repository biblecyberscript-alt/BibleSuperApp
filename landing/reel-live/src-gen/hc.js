
    /* ---- 04Б · карусель «Как это работает»: прокрутка двигает экраны ---- */
    (function () {
      var T = document.getElementById('hct'), S = document.getElementById('hcstage'); if (!T || !S) return;
      var G = ['Путь пользователя', 'Направления развития'];
      var D = [
        { f: 0, g: 0, t: 'Выбираете', p: 'Устанавливаете нужные инструменты в&nbsp;Мастерской.', m: [[263,510,98,34,17]] },
        { f: 1, g: 0, t: 'Открываете Писание', p: 'Инструменты появляются рядом со&nbsp;стихами. Сам текст остаётся нетронутым.', m: [[348,281,40,40,20],[33,197,69,22],[96,295,87,22],[151,349,61,22],[254,349,87,22],[33,612,69,22]] },
        { f: 2, g: 0, t: 'Взаимодействуете', p: 'Выделенные слова и&nbsp;кнопки раскрывают дополнительные окна — например, карточку апостола Петра.', m: [[199,491,175,125,18],[16,624,358,135,18]] },
        { f: 3, g: 1, t: 'Контекст и разбор', p: 'Путеводители, комментарии, вопросы, персонажи и&nbsp;помощники.', m: [[10,538,370,262,22],[200,251,96,24,6]] },
        { f: 4, g: 1, t: 'Наглядность и пространство', p: 'Карты, хронология, схемы и&nbsp;реконструкции.', m: [[16,644,358,176,20],[124,342,158,40,10]] },
        { f: 5, g: 1, t: 'Визуальные форматы', p: 'Иллюстрации, комиксы и&nbsp;любые художественные стили.', m: [[284,726,84,84,42]] },
        { f: 6, g: 1, t: 'Простые игры', p: 'Карточные, пошаговые и&nbsp;сюжетные сценарии по&nbsp;мотивам Библии.', m: [[66,417,258,258,20],[40,110,312,56,12]] },
        { f: 7, g: 1, t: 'И многое другое', p: 'Интерактив, аудио, справочники и&nbsp;новые идеи сообщества.', m: [[8,372,374,100,16],[8,476,374,250,16]] }
      ];
      var N = D.length, C = [], seg = document.getElementById('hcseg'), num = document.getElementById('hcnum'), bars = [];
      var pc = function (v, b) { return (v / b * 100).toFixed(3) + '%'; };
      D.forEach(function (d, i) {
        var c = document.createElement('div'); c.className = 'hcc';
        var ms = d.m.map(function (r, k) { return '<i class="hcm' + (k ? ' s' : ' pri') + '" style="left:' + pc(r[0], 390) + ';top:' + pc(r[1], 844) + ';width:' + pc(r[2], 390) + ';height:' + pc(r[3], 844) + ';border-radius:' + (r[4] || 8) + 'px"></i>'; }).join('');
        c.innerHTML = '<div class="hcp"><div class="hcsc"><div class="hci"><div class="hcimg" style="background-position:' + ((d.f % 4) * 100 / 3).toFixed(3) + '% ' + (Math.floor(d.f / 4) * 100) + '%">' + ms + '</div></div></div><span class="hisl"></span></div>' +
          '<div class="hccap"><div class="hk"><b>' + ('0' + (i + 1)) + '</b>' + G[d.g] + '</div><h3>' + d.t + '</h3><p>' + d.p + '</p></div>';
        S.appendChild(c); C.push({ el: c, img: c.querySelector('.hci'), cap: c.querySelector('.hccap') });
        var b = document.createElement('i'); if (i === 3) b.className = 'g'; seg.appendChild(b); bars.push(b);
      });
      var gap = 300, cur = 0, tgt = 0, run = false, last = -1;
      function size() {
        var vw = innerWidth, vh = innerHeight, mob = vw < 900;
        var head = mob ? 22 : 40, capH = mob ? 150 : 150, avail = vh - 64 - head - capH;
        var ph = Math.max(300, Math.min(avail, mob ? (vw * .7) * 844 / 390 : 700));
        var bz = Math.max(6, ph * .013), pw = (ph - 2 * bz) * 390 / 844 + 2 * bz;
        var tw = Math.min(mob ? vw - 40 : 400, 420), cw = Math.max(pw, tw);
        gap = mob ? pw * 1.08 : Math.max(pw * 1.28, Math.min(vw * .27, pw * 1.6));
        S.style.setProperty('--pw', pw + 'px'); S.style.setProperty('--ph', ph + 'px'); S.style.setProperty('--bz', bz + 'px');
        S.style.setProperty('--cw', cw + 'px'); S.style.setProperty('--tw', tw + 'px'); S.style.setProperty('--top', head + 'px');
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
          c.el.classList.toggle('on', a < .12);
        });
        bars.forEach(function (b, i) { b.style.setProperty('--f', Math.max(0, Math.min(1, p - i + 1)).toFixed(3)); });
        var n = Math.round(p) + 1; if (n !== last) { num.textContent = (n < 10 ? '0' : '') + n; last = n; }
      }
      var lt = 0;
      function tick(now) { var dt = lt ? Math.min(100, now - lt) : 16; lt = now; var dlt = tgt - cur; cur += dlt * (1 - Math.exp(-dt / 110)); if (Math.abs(dlt) < .0005) { cur = tgt; run = false; lt = 0; draw(); return; } draw(); requestAnimationFrame(tick); }
      function onScroll() { tgt = prog(); if (!run) { run = true; requestAnimationFrame(tick); } }
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', size);
      cur = tgt = prog(); size();
    })();
