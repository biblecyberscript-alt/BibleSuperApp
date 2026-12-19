    // ---- 02 · миссия: изометрическая платформа, как на референсе ----
    // мир лежит в плоскости стола: x — вверх-вправо, y — вниз-вправо, z — вверх. Телефон лежит на платформе,
    // две плиты форматов сверху, три снизу; по тройным лаймовым линиям они по очереди подключаются к шторке «Форматы».
    (function () {
      var stage = document.getElementById('stage'), wrap = document.getElementById('stagewrap');
      if (!stage) return;
      // камера: поворот стола rz и наклон rx (на телефоне — почти фронтально, чтобы сцена шла сверху вниз)
      var CZ, SN, CY, SZ;
      function cam(rz, rx) { var a = rz * Math.PI / 180, b = rx * Math.PI / 180; CZ = Math.cos(a); SN = Math.sin(a); CY = Math.cos(b); SZ = Math.sin(b);
        stage.style.setProperty('--rx', rx + 'deg'); stage.style.setProperty('--rz', rz + 'deg'); }
      function P(x, y, z) { return [x * CZ - y * SN, (x * SN + y * CZ) * CY - (z || 0) * SZ]; }
      function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
      function box(e, x, y, w, h, z) { e.style.left = (x - w / 2) + 'px'; e.style.top = (y - h / 2) + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; if (z != null) e.style.transform = 'translateZ(' + z + 'px)'; }
      function hex(c) { var n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
      function lerp(a, b, t) { var A = hex(a), B = hex(b); return 'rgb(' + A.map(function (v, i) { return Math.round(v + (B[i] - v) * t); }).join(',') + ')'; }
      // толщина: стопка срезов той же формы, сверху светлее, снизу темнее
      function extrude(e, depth, step, c1, c2) { var n = Math.round(depth / step), f = document.createDocumentFragment();
        for (var i = n; i >= 1; i--) { var l = mk('i', 'ex'); l.style.transform = 'translateZ(' + (-i * step) + 'px)'; l.style.background = lerp(c1, c2, i / n); l.style.borderRadius = 'inherit'; f.appendChild(l); }
        e.insertBefore(f, e.firstChild); }

      var world = mk('div', 'world');
      var BB = 'rotateZ(calc(var(--rz) * -1)) rotateX(calc(var(--rx) * -1))';

      // ---------- платформа ----------
      var pf = mk('div', 'pf', '<div class="grd"></div><div class="rim"></div>');
      extrude(pf, 48, 3, '#34474e', '#0a1113');
      var engw = mk('div', 'engw', 'Мастерская <b>·</b> сообщества'), engs = mk('div', 'engw sm', 'Bible Super App · платформа форматов');
      var glow = mk('div', 'glow'), pfshd = mk('div', 'pfshd');

      // ---------- телефон лежит на платформе ----------
      var ph = mk('div', 'ph3'); ph.appendChild(document.getElementById('phone').content.cloneNode(true));
      var scr = mk('div', 'scr2'), ORD = ['map', 'game', 'guide', 'people', 'ill'];
      var TL = [['map', 'Карта', '<img src="assets/thumbs/map.svg" alt="">'], ['people', 'Персонажи', '<img src="assets/chars/jesus-christ.webp" alt="">'],
        ['guide', 'Путеводитель', '<span class="mh"><b><img src="assets/guide/icon-head.webp" alt=""></b></span>'], ['ill', 'Иллюстрации', '<img src="assets/thumbs/ill.webp" alt="">'], ['game', 'Игры', '<img src="assets/thumbs/game.webp" alt="">']];
      var SOON = [["Вслух", "<svg width=\"23\" height=\"23\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 10v4M8 7v10M16 8v8M20 11v2\"></path><path d=\"M12 4v16\" stroke=\"#B8E026\"></path></svg>", "#68d4cb", "#1f383e"], ["Хронология", "<svg width=\"23\" height=\"23\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12h18\"></path><circle cx=\"7\" cy=\"12\" r=\"2\"></circle><circle cx=\"17\" cy=\"12\" r=\"2\"></circle><circle cx=\"12\" cy=\"12\" r=\"2\" stroke=\"#B8E026\"></circle></svg>", "#68d4cb", "#1f383e"], ["Оригинал", "<svg width=\"23\" height=\"23\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 19l6-14 6 14\"></path><path d=\"M8.5 14h7\" stroke=\"#B8E026\"></path></svg>", "#68d4cb", "#1f383e"], ["Музыка", "<svg width=\"23\" height=\"23\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 17.5V6l10-2v11.5\"></path><circle cx=\"7\" cy=\"17.5\" r=\"2.2\" stroke=\"#B8E026\"></circle><circle cx=\"17\" cy=\"15.5\" r=\"2.2\"></circle></svg>", "#e7c46a", "#2d3737"], ["Квиз", "<svg width=\"23\" height=\"23\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"4\"></rect><path d=\"M8 9h8M8 13h5\"></path><circle cx=\"16\" cy=\"15.5\" r=\"1.4\" stroke=\"#B8E026\"></circle></svg>", "#b49cff", "#273441"], ["Заметки", "<svg width=\"23\" height=\"23\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 4h14v16H5z\"></path><path d=\"M8 9h8\" stroke=\"#B8E026\"></path><path d=\"M8 13h8M8 17h5\"></path></svg>", "#68d4cb", "#1f383e"], ["Открытки", "<svg width=\"23\" height=\"23\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"7\" width=\"13\" height=\"12\" rx=\"2\"></rect><path d=\"M7.5 4.5h11a2 2 0 012 2V16\" stroke=\"#B8E026\"></path></svg>", "#e7c46a", "#2d3737"], ["Праздники", "<svg width=\"23\" height=\"23\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3v3\" stroke=\"#B8E026\"></path><path d=\"M8 21h8M10 21l.5-8h3l.5 8M7 13h10l-1.5-4h-7z\"></path></svg>", "#e7c46a", "#2d3737"], ["Родословие", "<svg width=\"23\" height=\"23\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"5\" r=\"2\" stroke=\"#B8E026\"></circle><circle cx=\"6\" cy=\"18\" r=\"2\"></circle><circle cx=\"18\" cy=\"18\" r=\"2\"></circle><path d=\"M12 7v4M6 16v-3h12v3\"></path></svg>", "#68d4cb", "#1f383e"], ["Переводы", "<svg width=\"23\" height=\"23\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"7.5\" height=\"14\" rx=\"1.5\"></rect><rect x=\"13\" y=\"5\" width=\"7.5\" height=\"14\" rx=\"1.5\"></rect><path d=\"M9.5 3.5h5\" stroke=\"#B8E026\"></path></svg>", "#68d4cb", "#1f383e"]];
      scr.innerHTML = '<div class="brand"><img src="assets/brand/logo.webp" alt="Bible Super App"><span>Мастерская сообщества</span></div>' +
        '<div class="sheet"><div class="hdl"></div><div class="wh"><b>Форматы</b><span class="cnt"><em id="mcnt">0</em> из 5</span><span class="pb"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span></div>' +
        '<div class="tiles">' + TL.map(function (t) { return '<div class="wc" data-k="' + t[0] + '"><i>' + t[2] + '</i><span>' + t[1] + '</span></div>'; }).join('') + '</div>' +
        '<div class="wsep">Доп. форматы<i></i><em><b id="mcnt2">0</b> из 12</em></div><div class="soon" id="msoon"></div>' +
        '<div class="prom">Текст Библии неизменен. Форматы работают вокруг него.</div></div>';
      // v14: внутри мокапа — статичные кадры приложения (спрайт img/m-scr.webp: читалка, карта, игра, путеводитель, Иисус, иллюстрация)
      var FRI = { reader: 0, map: 1, game: 2, guide: 3, people: 4, ill: 5 };
      var fr0 = document.createElement('div'), fr1 = document.createElement('div'); fr0.className = 'fr'; fr1.className = 'fr top';
      scr.appendChild(fr0); scr.appendChild(fr1);
      function frPos(k) { fr1.style.backgroundPosition = ((FRI[k] % 3) * 50) + '% ' + (Math.floor(FRI[k] / 3) * 100 / 7) + '%'; }
      // переход между экранами: белые квадраты-«пиксели» быстро закрывают экран и так же рассыпаются, открывая новый
      // переход: новый кадр проявляется поверх старого, по экрану сверху вниз проходит лаймовая полоса (только opacity и transform — дёшево)
      var fr2 = document.createElement('div'); fr2.className = 'fr nx'; var gl = document.createElement('div'); gl.className = 'sw';
      scr.appendChild(fr2); scr.appendChild(gl);
      var gTok = 0;
      async function glitchTo(k, p) {
        var tok = ++gTok;
        var zap = (p ? p.rb.concat(p.lns) : []);
        zap.forEach(function (r) { r.classList.add('zap'); }); ph.classList.add('zap');
        scr.classList.remove('p-in'); fr2.style.backgroundPosition = ((FRI[k] % 3) * 50) + '% ' + (Math.floor(FRI[k] / 3) * 100 / 7) + '%'; void fr2.offsetWidth; scr.classList.add('p-in');
        await wait(560); zap.forEach(function (r) { r.classList.remove('zap'); }); ph.classList.remove('zap');
        if (tok !== gTok) return; frPos(k); scr.classList.remove('p-in');
      }
      ph.querySelector('iframe').replaceWith(scr);
      extrude(ph.querySelector('.phone'), 28, 2, '#6a7378', '#121517');
      var phshd = mk('div', 'phshd');
      var tiles = {}; [].forEach.call(scr.querySelectorAll('.wc'), function (c) { tiles[c.dataset.k] = c; });


      // ---------- плиты форматов ----------
      var IC = {
        map: '<path d="M6 12l11-4 14 4 11-4v28l-11 4-14-4-11 4z"/><path d="M17 8v28M31 12v28"/><path class="a" d="M22 20c0-3 2-5 4-5s4 2 4 5c0 4-4 8-4 8s-4-4-4-8z"/>',
        game: '<rect x="5" y="15" width="38" height="20" rx="10"/><path d="M14 21v8M10 25h8"/><circle class="a" cx="31" cy="22" r="1.6"/><circle class="a" cx="35" cy="27" r="1.6"/>',
        guide: '<circle cx="24" cy="24" r="17"/><path class="a" d="M19 19c0-3 2-5 5-5s5 2 5 5c0 4-5 4-5 8M24 32v1"/>',
        people: '<circle cx="18" cy="17" r="6"/><path d="M7 36c0-7 5-11 11-11s11 4 11 11"/><circle class="a" cx="33" cy="19" r="5"/><path class="a" d="M30 28c5 0 10 3 10 9"/>',
        ill: '<rect x="6" y="9" width="36" height="30" rx="3"/><path d="M24 9v30M6 24h18"/><path class="a" d="M29 15h8v5h-5l-3 3z"/>'
      };
      function sv(p, c) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; }
      var SI = {}; SOON.forEach(function (s) { SI[s[0]] = [s[1], s[2], s[3]]; });
      var MI = {
        'Маршруты': [sv('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6" stroke="#B8E026"/>'), '#68d4cb', '#1f383e'],
        'Археология': [sv('<path d="M5 20h14M6 17h12M7 8h10M6 5h12l-1 3H7zM8 8v9M12 8v9M16 8v9"/><path d="M4 22h16" stroke="#B8E026"/>'), '#e7c46a', '#2d3737'],
        'Рельеф': [sv('<path d="M3 19l6-10 4 6 3-4 5 8z"/><path d="M8.5 11l1.5 2" stroke="#B8E026"/>'), '#8fd07a', '#223829'],
        'Пазлы': [sv('<path d="M5 9h3a2 2 0 1 1 4 0h3v3a2 2 0 1 1 0 4v3H5z"/><path d="M15 9h4v4" stroke="#B8E026"/>'), '#c08cf0', '#2c2a3e'],
        'Квест': [sv('<path d="M6 21V4M6 5h11l-2 3.5L17 12H6"/><circle cx="17" cy="19" r="1.6" stroke="#B8E026"/>'), '#ef8f7a', '#3a2a2a'],
        'Комиксы': [sv('<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4 4v-4H6a2 2 0 0 1-2-2z"/><path d="M8 9h8M8 12h5" stroke="#B8E026"/>'), '#ef8f7a', '#3a2a2a']
      };
      function mi(n) { var s = SI[n] || MI[n]; return '<i class="dl" style="color:' + s[1] + ';background:' + s[2] + '">' + s[0] + '</i>'; }
      var ILL = 'assets/ill/jhn4-', CH = 'assets/chars/';
      // предметы инвентаря игры
      function iv(p) { return '<svg viewBox="0 0 24 24">' + p + '</svg>'; }
      var INV = [iv('<circle cx="12" cy="12" r="7" fill="#e3b341" stroke="#8a6418" stroke-width="1.6"/><path d="M12 8.5v7M10 10h3.5a1.5 1.5 0 0 1 0 3H10" stroke="#8a6418" stroke-width="1.3" fill="none"/>'),
        iv('<path d="M7 5h10v14H7z" fill="#efe6d8"/><circle cx="7" cy="5" r="2" fill="#d8cbb2"/><circle cx="17" cy="19" r="2" fill="#d8cbb2"/><path d="M9.5 9h5M9.5 12h5M9.5 15h3" stroke="#8a7a5c" stroke-width="1.2"/>'),
        iv('<path d="M9 4h6v2l-1 2c3 1 4 4 3 8-1 3-3 4-5 4s-4-1-5-4c-1-4 0-7 3-8L9 6z" fill="#c27a4a"/><path d="M8 12h8" stroke="#8c5030" stroke-width="1.2"/>'),
        iv('<circle cx="8" cy="12" r="3.6" fill="none" stroke="#e3b341" stroke-width="2"/><path d="M11.5 12H20M17 12v3M19.5 12v2.4" stroke="#e3b341" stroke-width="2"/>'),
        iv('<ellipse cx="12" cy="13" rx="8" ry="5" fill="#d49a55"/><path d="M8 11l1.5 2M11.5 10l1.5 2M15 11l1.5 2" stroke="#9c6a32" stroke-width="1.2"/>'),
        iv('<path d="M4 15c2 3 12 3 14 0l2-2h-3c-2-2-9-2-11 0z" fill="#c9a36a"/><path d="M19 9c1.5 1.5 1 3 0 4-1-1-1.5-2.5 0-4z" fill="#ffb02e"/>')];
      function deck(cls, top, under) { return '<div class="deck ' + cls + '">' + under.map(function (u) { return '<i><img class="dl" src="' + CH + u + '.webp" alt=""></i>'; }).join('') + '<div class="top"><img class="dl" src="' + CH + top + '.webp" alt=""></div></div>'; }
      var QZ = [['Кто сидел у колодца в полдень?', ['Иисус', 'Пётр', 'Никодим']], ['Что Иисус попросил у женщины?', ['Хлеба', 'Воды', 'Совета']], ['Где поклоняться: на&nbsp;Гаризиме или в&nbsp;Иерусалиме?', ['На горе Гаризим', 'В Иерусалиме', 'В духе и истине']]];
      var PL = {
        map: { w: 308, d: 216, hz: 60, tag: 'Карты', mini: ['Маршруты', 'Археология', 'Рельеф'] },
        game: { w: 300, d: 210, hz: 80, tag: 'Игры', mini: ['Квиз', 'Пазлы', 'Квест'], html:
          // персонажи с диалогом, фишки, стик и крестовина прямо из плиты, low-poly замок и оазис
          '<div class="bbo ch c1"><img class="dl" src="formats/game/assets/jonah.webp" alt=""></div><div class="bbo ch c2"><img class="dl" src="formats/game/assets/ag_fabius.webp" alt=""></div>' +
          '<div class="bbo dlg"><div class="dl"><b>Стой, путник!</b> Куда держишь путь?<i>В Сихарь</i><i class="on">К колодцу Иакова</i></div></div>' +
          '<div class="chips"><i class="dl"></i><i class="dl"></i><i class="dl"></i><i class="dl b"></i><i class="dl b"></i><i class="dl c"></i></div>' +
          '<div class="joy"><i class="jb dl"></i><div class="js"><i></i><i></i><b class="dl"></b></div></div>' +
          '<div class="dp dl"><i></i><i></i><i></i><i></i></div><i class="ab a1 dl"></i><i class="ab a2 dl"></i>' +
          '<div class="deck gd">' + ['m-gc3', 'm-gc2', 'm-gc3'].map(function (u) { return '<i><img class="dl" src="img/' + u + '.webp" alt=""></i>'; }).join('') + '<div class="top"><img class="dl" src="img/m-gc0.webp" alt=""></div></div>' + '<canvas class="lp dl" data-s="camp" data-x="40" data-y="60"></canvas><div class="inv dl"><b>Инвентарь</b><div>' + INV.map(function (v) { return '<i>' + v + '</i>'; }).join('') + '</div></div>' +
          '<div class="bbo fire"><svg viewBox="0 0 30 34"><path class="fl" d="M15 4c5 6 8 10 8 15a8 8 0 0 1-16 0c0-4 3-6 4-10 1 3 2 4 4 5 0-4 0-7 0-10z" fill="#ffb02e"/><path class="fl2" d="M15 13c3 3 4 5 4 7a4 4 0 0 1-8 0c0-2 2-4 4-7z" fill="#fff3a6"/></svg></div>' },
        guide: { w: 210, d: 150, hz: 120, tag: 'Интерактив', mini: ['Вслух', 'Заметки'], sc: 1, html:
          QZ.map(function (q, i) { return '<div class="qz q' + (i + 1) + ' dl"><div class="qq">' + q[0] + '</div>' + q[1].map(function (o, j) { return '<div class="qo o' + (j + 1) + '">' + o + '</div>'; }).join('') + '</div>'; }).join('') +
          '<div class="mascot"><img src="assets/guide/w3-point.webp" alt=""></div>' },
        people: { w: 210, d: 150, hz: 75, tag: 'Персонажи', mini: ['Родословие', 'Хронология'], sc: 1, html:
          // шторка персонажа как в приложении, мини-схема связей, дашборд в цветах приложения
          '<div class="psh"><img class="pb dl" src="img/m-psL2.webp" alt=""><img class="pc dl" src="img/m-psL1.webp" alt=""></div>' +
          '<div class="sch"><svg class="sl dl" viewBox="0 0 64 110"><path d="M32 24 L12 92" stroke="#B8E026" stroke-width="2"/><path d="M32 24 L52 92" stroke="#d8a48c" stroke-width="2" stroke-dasharray="4 3"/><circle cx="32" cy="24" r="4" fill="#B8E026"/><circle cx="12" cy="92" r="3.4" fill="#B8E026"/><circle cx="52" cy="92" r="3.4" fill="#d8a48c"/></svg>' +
          [['jesus-christ', 32, 24, '#B8E026'], ['peter', 12, 92, '#a3c29c'], ['samaritan-woman', 52, 92, '#d8a48c']].map(function (n, i) { return '<div class="bbo nd n' + (i + 1) + '" style="left:' + (n[1] - 13) + 'px;top:' + (n[2] - 40) + 'px"><img class="dl" src="' + CH + n[0] + '.webp" alt="" style="box-shadow:0 0 0 2px ' + n[3] + '"><i></i></div>'; }).join('') + '</div>' +
          '<div class="dash"><i class="dpan dl"></i>' + [[6, 14, '#B8E026,#5a6e12'], [18, 26, '#a3c29c,#4d6649'], [30, 20, '#d8a48c,#7a5040'], [42, 32, '#ab9fd2,#4f4778']].map(function (b) { return '<i class="x3d" data-h="' + b[1] + '" data-c="' + b[2] + '" style="left:' + b[0] + 'px;top:52px;width:9px;height:9px;background:' + b[2].split(',')[0] + '"></i>'; }).join('') +
          '<div class="dring dl"><svg viewBox="0 0 40 40"><g fill="none" stroke-width="7" transform="rotate(-90 20 20)"><circle cx="20" cy="20" r="14" stroke="#B8E026" stroke-dasharray="30 88"/><circle cx="20" cy="20" r="14" stroke="#a3c29c" stroke-dasharray="22 88" stroke-dashoffset="-31"/><circle cx="20" cy="20" r="14" stroke="#d8a48c" stroke-dasharray="18 88" stroke-dashoffset="-54"/><circle cx="20" cy="20" r="14" stroke="#ab9fd2" stroke-dasharray="15 88" stroke-dashoffset="-73"/></g><text x="20" y="23" text-anchor="middle" font-size="9" font-family="Roboto" font-weight="800" fill="#F2F6F8">12</text></svg></div>' +
          '<div class="dsc dl"><b>Связи</b>' + [['#B8E026', 86], ['#a3c29c', 64], ['#d8a48c', 48]].map(function (r) { return '<p><i style="background:' + r[0] + '"></i><s><em style="width:' + r[1] + '%;background:' + r[0] + '"></em></s></p>'; }).join('') + '</div></div>' },
        ill: { w: 210, d: 150, hz: 100, tag: 'Иллюстрации', mini: ['Открытки', 'Комиксы'], sc: 1, html:
          // две карточки, каждая из трёх парящих слоёв: подложка, рисунок, надписи
          '<div class="ic c1"><b class="k1 dl" style="background-image:url(' + ILL + 'lowpoly.webp)"></b><b class="k2 dl" style="background-image:url(' + ILL + 'cube.webp)"></b><div class="k3 dl"><span class="cap">Иоанн 4:7</span></div></div>' +
          '<div class="ic c2"><div class="k1 cg dl"><b style="background-image:url(' + ILL + 'cyber.webp);background-position:20% 40%"></b><b style="background-image:url(' + ILL + 'cyber.webp);background-position:80% 30%"></b><b style="background-image:url(' + ILL + 'cyber.webp);background-position:60% 80%"></b></div>' +
          '<div class="k2 cg dl"><b style="background-image:url(' + ILL + 'anime.webp);background-position:35% 45%"></b><b style="background-image:url(' + ILL + 'anime.webp);background-position:90% 25%"></b><b style="background-image:url(' + ILL + 'anime.webp);background-position:70% 80%"></b></div>' +
          '<div class="k3 dl"><span class="bub" style="left:4px;top:10px">Дай Мне пить</span><span class="bub r" style="right:2px;top:56px">Как Ты просишь?</span><span class="fx">!</span></div></div>' }
      };
      var msoon = scr.querySelector('#msoon'), mcnt2 = scr.querySelector('#mcnt2'), mdone = 0;
      ORD.forEach(function (k) { PL[k].mini.forEach(function (n) { var s2 = SI[n] || MI[n];
        msoon.insertAdjacentHTML('beforeend', '<div class="sc" data-n="' + n + '"><i class="ic" style="color:' + s2[1] + ';background:' + s2[2] + '">' + s2[0] + '</i><i class="plz">+</i><span>' + n + '</span></div>'); }); });
      // все тела «насажены» на одну ось z = ZC: линии идут из середины корпусов и входят в гнёзда в боку платформы
      var ZC = -24, PT = 30, MT2 = 20, FM = 46;
      function sock(face) { return mk('div', 'sock ' + face); }
      ORD.forEach(function (k) { var p = PL[k];
        p.fsh = mk('div', 'fsh');
        if (k !== 'map') { p.el = mk('div', 'pl dim', (p.sc ? '<div class="sc9">' + p.html + '</div>' : p.html) + '<div class="rim"></div>'); extrude(p.el, PT, 3, '#34474e', '#0b1315');
          [].forEach.call(p.el.querySelectorAll('.x3d'), function (e) { var h = +e.dataset.h, lm = e.classList.contains('lime'), cc = e.dataset.c ? e.dataset.c.split(',') : lm ? ['#a6cc22', '#3f520c'] : ['#d4c196', '#7d6a48']; extrude(e, h, 3, cc[0], cc[1]); [].forEach.call(e.querySelectorAll('.ex'), function (l) { l.classList.add('c3'); }); e.style.transform = 'translateZ(' + h + 'px)'; });
          [].forEach.call(p.el.querySelectorAll('.mascot,.bbo'), function (m) { m.style.transform = 'translateZ(' + (m.classList.contains('dlg') ? 48 : 2) + 'px) ' + BB; }); }
        p.lns = [0, 1, 2].map(function () { return mk('div', 'ln'); }); p.trk = [0, 1, 2].map(function () { return mk('div', 'lt'); });
        p.sk = [0, 1, 2].map(function () { return [sock('a'), sock('b')]; });
        p.tg = mk('div', 'tg', p.tag);
        p.cel = mk('div', 'cel', '<svg viewBox="0 0 48 48">' + IC[k] + '</svg>'); extrude(p.cel, 36, 3, '#3b5057', '#101a1d'); p.well = mk('div', 'well');
        p.rb = [mk('div', 'rb'), mk('div', 'rb')];
        p.mn = p.mini.map(function (n) { var e = mk('div', 'mini dim', mi(n)); extrude(e, MT2, 2, '#3a4f56', '#0b1315');
          // ячейка этого мини-формата на основной платформе
          var c = mk('div', 'cel sm', '<i class="pls"><svg viewBox="0 0 24 24"><path d="M12 6.5v11M6.5 12h11"/></svg></i>' + mi(n)); extrude(c, 30, 3, '#3b5057', '#101a1d');
          return { ph: msoon.querySelector('[data-n="' + n + '"]'), e: e, l: mk('div', 'mln'), lt: mk('div', 'mlt'), sk: [sock('a m'), sock('b m')], c: c, w: mk('div', 'well sm'), r: mk('div', 'rb') }; });
      });

      // ---------- карта: рельеф в цветах карты приложения ----------
      var mcv = mk('canvas', 'mapcv dim'), MW = 480, MH = 380, OX = 240, OY = 210, cT, sT, cP, sP, hexes = null, base = null, selc = null, cities = [], route = [], ship = null;
      mcv.style.width = MW + 'px'; mcv.style.height = MH + 'px';
      stage.appendChild(world);
       stage.appendChild(engw); stage.appendChild(engs);

      // раскладки: камера, платформа, зазор до плит (G) и запас «вдали» (F), масштаб телефона, плиты: край (t/b) и сдвиг по x
      var LW = { rz: -45, rx: 58, PX: 620, PY: 860, T: 48, G: 150, F: 80, ph: .66, eng: 'l', tdx: { ill: -40 }, pl: { map: ['t', -205], game: ['t', 205], guide: ['b', -250], people: ['b', 0], ill: ['b', 250] } };
      var LM = { rz: -14, rx: 50, PX: 620, PY: 900, T: 48, G: 120, F: 60, ph: .76, eng: 'f', bbt: 1, pl: { map: ['t', -165], game: ['t', 165], guide: ['b', -228], people: ['b', 0], ill: ['b', 228] } };
      // ячейки мини-форматов на боковых полосах платформы: слева карты, люди, интерактив; справа игры, люди, иллюстрации
      var AUX = { l: [['map', 0], ['map', 1], ['map', 2], ['people', 0], ['guide', 0], ['guide', 1]], r: [['game', 0], ['game', 1], ['game', 2], ['people', 1], ['ill', 0], ['ill', 1]] };
      // порядок в DOM = порядок отрисовки там, где браузер не сортирует глубину: дальнее раньше ближнего
      function ap(e) { world.appendChild(e); }
      ap(glow); ap(pfshd);
      function far(p) { p.mn.forEach(function (m) { [m.lt, m.l, m.sk[0], m.sk[1], m.e].forEach(ap); }); }
      function wires(p) { p.trk.concat(p.lns).forEach(ap); p.sk.forEach(function (s) { ap(s[0]); ap(s[1]); }); }
      function isTop(k) { return LW.pl[k][0] === 't'; }
      ORD.forEach(function (k) { var p = PL[k]; ap(p.fsh); stage.appendChild(p.tg); if (isTop(k)) { far(p); ap(p.el || mcv); wires(p); } });
      ap(pf);
      ORD.forEach(function (k) { var p = PL[k]; [p.well, p.cel].concat(p.rb).forEach(ap); p.mn.forEach(function (m) { [m.w, m.c, m.r].forEach(ap); }); });
      ap(phshd);
      ORD.forEach(function (k) { var p = PL[k]; if (!isTop(k)) { wires(p); ap(p.el); far(p); } });
      ap(ph);
      var L, k = 1, origin = [0, 0], near = {};
      function at(e, x, y, tf) { e.style.left = x + 'px'; e.style.top = y + 'px'; if (tf != null) e.style.transform = tf; }
      function zt(z) { return ' translateZ(' + z + 'px)'; }
      // положение плиты: дальше (потухшая) или ближе (подключена)
      function place(kk) {
        var p = PL[kk], n = near[kk], off = n ? 0 : p.sgn * L.F, ty = 'translateY(' + off + 'px)', top = ZC + PT / 2;
        if (p.el) p.el.style.transform = ty + zt(top); else mcv.style.transform = ty + zt(top) + ' ' + BB + ' translateZ(40px)';
        p.fsh.style.transform = ty + zt(-70);
        var edge = p.cy - p.sgn * p.d / 2 + off, a = p.sgn * L.PY / 2, y0 = Math.min(a, edge), y1 = Math.max(a, edge);
        p.lns.concat(p.trk).forEach(function (l) { l.style.top = y0 + 'px'; l.style.height = (y1 - y0) + 'px'; });
        p.sk.forEach(function (s) { s[1].style.transform = s[1].dataset.tf.replace('OFF', off); });
        // мини-ячейки: сперва подтягивается плита, потом каждая мини-ячейка к плите
        p.mn.forEach(function (m) { var mo = off + (m.near ? 0 : p.sgn * FM), a2 = p.far + off, b2 = m.my - p.sgn * 27 + mo, l0 = Math.min(a2, b2), l1 = Math.max(a2, b2);
          m.e.style.transform = 'translateY(' + mo + 'px)' + zt(ZC + MT2 / 2);
          [m.l, m.lt].forEach(function (l) { l.style.top = l0 + 'px'; l.style.height = (l1 - l0) + 'px'; });
          m.l.style.transform = zt(ZC) + ' scaleY(' + (m.on ? 1 : 0) + ')'; m.lt.style.transform = zt(ZC - .2);
          m.sk[0].style.transform = m.sk[0].dataset.tf.replace('OFF', off); m.sk[1].style.transform = m.sk[1].dataset.tf.replace('OFF', mo); });
      }
      // гнездо: тёмное отверстие с лаймовой кромкой в вертикальной грани (нормаль ±y)
      function putSock(s, x, y, ny) { s.dataset.tf = 'translateY(OFFpx)' + zt(ZC) + ' rotateX(' + (ny > 0 ? -90 : 90) + 'deg)'; box(s, x, y + ny * .8, 16, 12); s.style.transform = s.dataset.tf.replace('OFF', 0); }

      // ---------- low-poly модели (замок, оазис): маленькая 3D-отрисовка в той же проекции, что и сцена ----------
      function lpModel(kind) {
        var F = [];
        function q(pts, c, ctr, ds) { F.push({ p: pts, c: c, o: ctr, ds: ds }); }
        function bx(x, y, z, w, d, h, c) { var a = x - w / 2, b = x + w / 2, e = y - d / 2, f = y + d / 2, t = z + h, o = [x, y, z + h / 2];
          q([[a, e, t], [b, e, t], [b, f, t], [a, f, t]], c, o); q([[a, f, z], [b, f, z], [b, f, t], [a, f, t]], c, o); q([[a, e, z], [b, e, z], [b, e, t], [a, e, t]], c, o);
          q([[b, e, z], [b, f, z], [b, f, t], [b, e, t]], c, o); q([[a, e, z], [a, f, z], [a, f, t], [a, e, t]], c, o); }
        function pyr(x, y, z, w, d, h, c) { var a = x - w / 2, b = x + w / 2, e = y - d / 2, f = y + d / 2, ap = [x, y, z + h], o = [x, y, z + h / 4];
          [[[a, e, z], [b, e, z]], [[b, e, z], [b, f, z]], [[b, f, z], [a, f, z]], [[a, f, z], [a, e, z]]].forEach(function (s2) { q([s2[0], s2[1], ap], c, o); }); }
        function cyl(x, y, z, r, h, n, c, rot) { var pts = [], t = z + h, o = [x, y, z + h / 2], i; rot = rot || 0;
          for (i = 0; i < n; i++) { var an = rot + i / n * 6.2832; pts.push([x + r * Math.cos(an), y + r * Math.sin(an)]); }
          q(pts.map(function (p) { return [p[0], p[1], t]; }), c, [x, y, z - 1]);
          for (i = 0; i < n; i++) { var p1 = pts[i], p2 = pts[(i + 1) % n]; q([[p1[0], p1[1], z], [p2[0], p2[1], z], [p2[0], p2[1], t], [p1[0], p1[1], t]], c, o); } }
        // двускатный шатёр из козьей шерсти, повёрнутый на угол r
        function tent(x, y, w, d, h, c, r, door) { var cs = Math.cos(r), sn = Math.sin(r);
          function T(p) { return [x + p[0] * cs - p[1] * sn, y + p[0] * sn + p[1] * cs, 2.5 + p[2]]; }
          var a = w / 2, b = d / 2, o = [x, y, 2.5 + h / 3];
          q([[-a, -b, 0], [a, -b, 0], [a, 0, h], [-a, 0, h]].map(T), c, o); q([[-a, b, 0], [a, b, 0], [a, 0, h], [-a, 0, h]].map(T), c, o);
          q([[-a, -b, 0], [-a, b, 0], [-a, 0, h]].map(T), c, o); q([[a, -b, 0], [a, b, 0], [a, 0, h]].map(T), c, o);
          if (door) q([[a + .3, -b * .45, 0], [a + .3, b * .45, 0], [a + .3, 0, h * .62]].map(T), '#2a1d14', o);
          q([[-a * .98, -b * .52, h * .48], [a * .98, -b * .52, h * .48], [a * .98, -b * .38, h * .62], [-a * .98, -b * .38, h * .62]].map(T), '#e9dcc0', o); }
        if (kind === 'camp') {
          cyl(0, 0, 0, 32, 2.5, 9, '#d9bd84', .2);
          tent(-14, -10, 22, 15, 12, '#4b3a2c', .2, 1); tent(12, -14, 18, 13, 11, '#cdb68c', -.5, 1); tent(-16, 14, 16, 12, 10, '#a77d52', .9, 1); tent(16, 12, 20, 14, 11, '#3e3128', -.2, 1);
          for (var i = 0; i < 7; i++) { var an = i / 7 * 6.2832; bx(Math.cos(an) * 5, Math.sin(an) * 5, 2.5, 2.4, 2.4, 1.8, '#8d877c'); }
          pyr(0, 0, 2.5, 5, 5, 7, '#ff9a2e'); pyr(.4, .4, 2.5, 2.6, 2.6, 4.5, '#ffe27a');
          cyl(-2, 26, 2.5, 2.2, 4.5, 6, '#b8724a'); cyl(2.5, 27, 2.5, 1.8, 3.6, 6, '#c98458');
          bx(26, -2, 2.5, .9, .9, 20, '#5b4632'); q([[26, -2, 22.5], [26, -2, 17.5], [34, -2, 20]], '#B8E026', [26, -7, 20], 1);
        } else {
          cyl(0, 0, 0, 30, 2.5, 9, '#e6c88c', .3);
          cyl(-5, 5, 2.5, 13, .8, 8, '#4fc3e0', .2); cyl(-5, 5, 2.5, 15.5, .4, 8, '#7fb35a', .2);
          [[10, -12, 1], [-18, -10, -1]].forEach(function (pp, k3) { var x = pp[0], y = pp[1], z = 2.5, i2;
            for (i2 = 0; i2 < 5; i2++) { bx(x, y, z, 2.8, 2.8, 5.2, i2 % 2 ? '#8c6a42' : '#a07a4c'); x += pp[2] * .9; z += 5; }
            for (i2 = 0; i2 < 7; i2++) { var an = i2 / 7 * 6.2832 + k3, dx = Math.cos(an), dy = Math.sin(an);
              q([[x, y, z], [x + dx * 7 - dy * 2.6, y + dy * 7 + dx * 2.6, z + 1.5], [x + dx * 15, y + dy * 15, z - 6], [x + dx * 7 + dy * 2.6, y + dy * 7 - dx * 2.6, z + 1.5]], i2 % 2 ? '#5fae3c' : '#4a9431', [x, y, z - 10], 1); } });
          pyr(13, 12, 2.5, 17, 17, 16, '#f1e4c4'); q([[9.5, 20.6, 2.5], [16.5, 20.6, 2.5], [13, 16.4, 10.5]], '#5a3d26', [13, 12, 5]);
          pyr(-22, 16, 2.5, 7, 6, 4.5, '#9d968a'); pyr(22, -2, 2.5, 6, 6, 4, '#aaa398');
        }
        return F;
      }
      function drawLP() {
        var d = [SN * SZ, CZ * SZ, CY], Ln = [-.42, .32, .85], ll = Math.hypot(Ln[0], Ln[1], Ln[2]);
        Ln = Ln.map(function (v) { return v / ll; });
        function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
        [].forEach.call(world.querySelectorAll('canvas.lp'), function (cv) {
          var F = lpModel(cv.dataset.s), g = cv.getContext('2d'), mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9, low = null;
          F.forEach(function (f) { f.p.forEach(function (p) { var s2 = P(p[0], p[1], p[2]); mnx = Math.min(mnx, s2[0]); mxx = Math.max(mxx, s2[0]); mny = Math.min(mny, s2[1]); if (s2[1] > mxy) { mxy = s2[1]; low = p; } }); });
          var W = Math.ceil(mxx - mnx + 8), H = Math.ceil(mxy - mny + 6), ox = 4 - mnx, oy = 4 - mny, lp = P(low[0], low[1], low[2]), ax = ox + lp[0], ay = oy + lp[1];
          cv.width = W * 2; cv.height = H * 2; cv.style.width = W + 'px'; cv.style.height = H + 'px';
          cv.style.left = (+cv.dataset.x + low[0] - ax) + 'px'; cv.style.top = (+cv.dataset.y + low[1] - ay) + 'px'; cv.style.transformOrigin = ax + 'px ' + ay + 'px';
          cv.style.transform = 'translateZ(' + (low[2] + .5) + 'px) ' + BB;
          g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H);
          F.forEach(function (f) { var a = f.p[0], u = sub(f.p[1], a), v = sub(f.p[2], a), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], nl = Math.hypot(n[0], n[1], n[2]) || 1, c = [0, 0, 0];
            f.p.forEach(function (p) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }); c = c.map(function (x) { return x / f.p.length; });
            n = n.map(function (x) { return x / nl; }); if (dot(n, sub(c, f.o)) < 0) n = n.map(function (x) { return -x; });
            f.n = n; f.k = dot(c, d); });
          F.sort(function (a, b) { return a.k - b.k; });
          F.forEach(function (f) { var vis = dot(f.n, d); if (!f.ds && vis <= 0.001) return; var l = f.ds ? Math.abs(dot(f.n, Ln)) : Math.max(0, dot(f.n, Ln));
            var col = rgb(hex(f.c), .5 + .6 * l); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = .5; g.lineJoin = 'round';
            poly(g, f.p.map(function (p) { var s2 = P(p[0], p[1], p[2]); return [ox + s2[0], oy + s2[1]]; })); g.fill(); g.stroke(); });
        });
      }
      function layout() {
        drawLP();
        var PX = L.PX, PY = L.PY, G = L.G, T = L.T, pts = [];
        function add(x, y, z) { pts.push(P(x, y, z)); }
        box(pf, 0, 0, PX, PY); pf.style.borderRadius = '40px';
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { add(c[0] * PX / 2, c[1] * PY / 2, 0); add(c[0] * PX / 2, c[1] * PY / 2, -T - 4); });
        box(glow, 237, -237, PX * 2.2, PY * 2, -300); box(pfshd, 24, 30, PX * .95, PY * .95, -T - 30);
        var pw = 420 * L.ph, phh = 874 * L.ph;
        box(ph, 0, 0, 420, 874); ph.style.transform = 'translateZ(34px) scale(' + L.ph + ')';
        box(phshd, 14, 22, pw + 16, phh + 10, 1); add(0, 0, 60);
        ORD.forEach(function (kk) {
          var p = PL[kk], c = L.pl[kk], sgn = c[0] === 't' ? -1 : 1, cx = c[1], cy = sgn * (PY / 2 + G + p.d / 2);
          p.sgn = sgn; p.cx = cx; p.cy = cy;
          if (p.el) box(p.el, cx, cy, p.w, p.d); else { p.mx = cx; p.my = cy; }
          box(p.fsh, cx + 8, cy + 10, p.w, p.d); if (!p.el) p.fsh.style.display = 'none';
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var y = cy + q[1] * p.d / 2 + sgn * L.F; add(cx + q[0] * p.w / 2, y, ZC - PT / 2 - 4); add(cx + q[0] * p.w / 2, y, p.hz); });
          // ячейка формата у края платформы и шлейф к телефону
          var ccy = sgn * (PY / 2 - 60); box(p.cel, cx, ccy, 66, 66); box(p.well, cx, ccy, 76, 76, .4); add(cx, ccy, 40);
          var ex = Math.max(-80, Math.min(80, cx)), pe = sgn * (phh / 2 - 40), rw = 3;
          if (ex === cx) { box(p.rb[0], cx, (ccy - sgn * 33 + pe) / 2, rw, Math.abs(ccy - sgn * 33 - pe)); p.rb[1].style.display = 'none'; setRb(p.rb[0], 'v', -sgn); }
          else { var s2 = cx < 0 ? 1 : -1, x0 = cx + s2 * 33; box(p.rb[0], (x0 + ex) / 2, ccy, Math.abs(ex - x0), rw); setRb(p.rb[0], 'h', s2);
            box(p.rb[1], ex, (ccy + pe) / 2, rw, Math.abs(pe - ccy) + rw / 2); p.rb[1].style.top = (Math.min(ccy, pe) - (sgn < 0 ? rw / 2 : 0)) + 'px'; p.rb[1].style.display = ''; setRb(p.rb[1], 'v', -sgn); }
          // три линии из середины корпуса плиты в гнёзда в боку платформы
          p.trk.forEach(function (l, i) { l.style.left = (cx + (i - 1) * 16 - 1.5) + 'px'; l.style.transform = zt(ZC - .2); });
          p.lns.forEach(function (l, i) { l.style.left = (cx + (i - 1) * 16 - 1.5) + 'px'; l.style.transformOrigin = sgn < 0 ? '50% 100%' : '50% 0'; l.style.setProperty('--fy', (-sgn * 26) + 'px'); l.style.setProperty('--z', ZC + 'px'); });
          p.sk.forEach(function (s, i) { var x = cx + (i - 1) * 16; putSock(s[0], x, sgn * PY / 2, sgn); putSock(s[1], x, cy - sgn * p.d / 2, -sgn); });
          // метка направления — по центру между плитой и платформой, поперёк линий
          p.tyy = sgn * (PY / 2 + G * .5); p.tcx = L.bbt ? cx : cx + (L.tdx && L.tdx[kk] || 0); add(p.tcx, p.tyy, ZC + 30); add(p.tcx, p.tyy, ZC - 30);
          // мини-форматы за плитой: сверху по три, снизу по два; линия из их середины в середину плиты
          var far = cy + sgn * p.d / 2, n = p.mn.length, my = far + sgn * (kk === 'map' ? 84 : 70); p.far = far;
          p.mn.forEach(function (m, i) { var mx = cx + (i - (n - 1) / 2) * 80; m.my = my; box(m.e, mx, my, 54, 54);
            [m.l, m.lt].forEach(function (l) { l.style.left = (mx - 1) + 'px'; }); m.l.style.transformOrigin = sgn < 0 ? '50% 100%' : '50% 0';
            putSock(m.sk[0], mx, far, sgn); putSock(m.sk[1], mx, my - sgn * 27, -sgn);
            [[-1, -1], [1, 1]].forEach(function (q) { add(mx + q[0] * 27, my + q[1] * 27 + sgn * (L.F + FM), ZC - MT2 / 2 - 4); add(mx + q[0] * 27, my + q[1] * 27 + sgn * (L.F + FM), 10); }); });
        });
        // ячейки мини-форматов на боковых полосах и шлейфы к телефону
        var sx = (pw / 2 + PX / 2) / 2 + 6, n6 = 6, span = PY - 2 * 150, st = span / (n6 - 1);
        ['l', 'r'].forEach(function (side) { var s = side === 'l' ? -1 : 1;
          AUX[side].forEach(function (a, i) { var m = PL[a[0]].mn[a[1]], y = -span / 2 + i * st, x = s * sx; box(m.c, x, y, 48, 48); box(m.w, x, y, 56, 56, .4);
            var x0 = x - s * 24, x1 = s * (pw / 2 - 40); box(m.r, (x0 + x1) / 2, y, Math.abs(x1 - x0), 3); setRb(m.r, 'h', -s); add(x, y, 34); }); });
        var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
        var mg = 16; origin = [-x0 + mg, -y0 + mg];
        ORD.forEach(place);
        return [x1 - x0 + 2 * mg, y1 - y0 + 2 * mg];
      }
      function setRb(e, dir, s) { var v = dir === 'v'; e.style.setProperty('--rd', v ? '90deg' : '180deg'); e.style.setProperty('--rf', v ? '180deg' : '90deg');
        e.style.setProperty('--rx2', v ? '0px' : (s * 34) + 'px'); e.style.setProperty('--ry2', v ? (s * 34) + 'px' : '0px'); }
      function fit() {
        var nl = LW; if (nl !== L) { L = nl; cam(L.rz, L.rx); var th = L.rz * Math.PI / 180; cT = Math.cos(th); sT = Math.sin(th); cP = CY; sP = SZ; hexes = null; }
        world.style.transform = 'rotateX(' + L.rx + 'deg) rotateZ(' + L.rz + 'deg)';
        var sz = layout(), W = sz[0], H = sz[1], ww = wrap.clientWidth;
        world.style.left = origin[0] + 'px'; world.style.top = origin[1] + 'px';
        stage.style.width = W + 'px'; stage.style.height = H + 'px';
        k = Math.min(1.05, ww / W, innerWidth >= 900 ? (innerHeight - 20) / H : 9);
        stage.style.transform = 'translateX(-50%) scale(' + k + ')'; wrap.style.height = (H * k) + 'px';
        // надписи на торцах платформы: плоская проекция грани (без 3D, чтобы текст не резался)
        function face(e, w, x, y, du) { var o = P(x, y, 0); e.style.width = w + 'px'; e.style.height = L.T + 'px'; e.style.left = e.style.top = '0px'; e.style.transformOrigin = '0 0';
          e.style.transform = 'matrix(' + [du[0], du[1], 0, SZ, origin[0] + o[0], origin[1] + o[1]].join(',') + ')'; }
        engw.style.cssText = ''; engs.style.display = 'none'; engw.innerHTML = L.eng === 'l' ? '<img class="lg" src="assets/brand/logo.webp" alt="Bible Super App">Мастерская <b>·</b> сообщества' : 'Мастерская<br>сообщества';
        engw.style.letterSpacing = '.26em';
        (L.eng === 'l' ? stage : world).appendChild(engw);
        if (L.eng === 'l') face(engw, L.PY - 160, -L.PX / 2, -(L.PY - 160) / 2, P(0, 1, 0));
        else { engw.style.cssText = 'letter-spacing:.16em;font-size:15px;line-height:17px;white-space:normal;text-align:center'; box(engw, -114, L.PY / 2 + 1.5, 172, L.T); engw.style.transformOrigin = '50% 50%'; engw.style.transform = 'translateZ(' + (-L.T / 2) + 'px) rotateX(-90deg)'; }
        var pm = PL.map; mcv.style.left = (pm.mx - OX) + 'px'; mcv.style.top = (pm.my - OY) + 'px'; mcv.style.transformOrigin = OX + 'px ' + OY + 'px'; place('map');
        // метки направлений: по центру между плитой и платформой, линии проходят сквозь них (метка поверх, линии уходят под неё)
        ORD.forEach(function (kk) { var p = PL[kk], tw = p.tg.offsetWidth || 160, th = p.tg.offsetHeight || 40; p.tg.style.position = 'absolute'; p.tg.style.left = p.tg.style.top = '0px'; p.tg.style.transformOrigin = '0 0';
          if (L.bbt) { var c = P(p.tcx, p.tyy, ZC); p.tg.style.transform = 'translate(' + (origin[0] + c[0] - tw / 2) + 'px,' + (origin[1] + c[1] - th / 2) + 'px)'; }
          else { var o = P(p.tcx - tw / 2, p.tyy, ZC + th / 2), u = P(1, 0, 0); p.tg.style.transform = 'matrix(' + [u[0], u[1], 0, SZ, origin[0] + o[0], origin[1] + o[1]].join(',') + ')'; } });
        if (!hexes) { buildHex(); drawBase(); mcv.width = MW * 2; mcv.height = MH * 2; }
      }

      // ---------- цикл: линия → плита подтягивается и загорается → ячейка выдвигается → мини-форматы и их ячейки ----------
      var cnt = document.getElementById('mcnt');
      function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
      function lit(kk, on) { var p = PL[kk]; if (p.el) p.el.classList.toggle('dim', !on); else mcv.classList.toggle('dim', !on); }
      function skOn(p, on) { p.sk.forEach(function (s) { s[0].classList.toggle('on', on); s[1].classList.toggle('on', on); }); }
      async function cycle() {
        for (;;) {
          for (var i = 0; i < ORD.length; i++) {
            var n = ORD[i], p = PL[n];
            p.lns.forEach(function (l) { l.classList.add('on'); }); p.sk.forEach(function (s) { s[0].classList.add('on'); }); await wait(200);
            near[n] = 1; place(n); lit(n, true); p.sk.forEach(function (s) { s[1].classList.add('on'); }); await wait(140);
            // пока плита ещё подъезжает, уже тянутся линии мини-ячеек
            var j, m;
            for (j = 0; j < p.mn.length; j++) { m = p.mn[j]; m.on = 1; m.sk[0].classList.add('on'); place(n); await wait(60); }
            ORD.forEach(function (q) { tiles[q].classList.remove('hot'); if (PL[q].el) PL[q].el.classList.remove('hot'); });
            p.cel.classList.add('up'); p.tg.classList.add('on'); p.rb.forEach(function (r) { r.classList.add('on'); });
            tiles[n].classList.add('full', 'hot'); if (p.el) p.el.classList.add('hot'); cnt.textContent = i + 1;
            // сигнал по линиям доходит до телефона — кадр в мокапе меняется, мини-ячейки подтягиваются параллельно
            glitchTo(n, p);
            await wait(90);
            for (j = 0; j < p.mn.length; j++) { m = p.mn[j]; m.near = 1; m.ph.classList.add('on'); mcnt2.textContent = ++mdone; m.e.classList.remove('dim'); m.e.classList.add('on'); m.sk[1].classList.add('on'); place(n); await wait(70); m.c.classList.add('up'); m.r.classList.add('on'); }
            await wait(320);
          }
          await wait(1100); glitchTo('reader', null);
          ORD.forEach(function (m) { var p = PL[m]; near[m] = 0; lit(m, false); p.lns.forEach(function (l) { l.classList.remove('on'); }); skOn(p, false); p.cel.classList.remove('up'); p.tg.classList.remove('on');
            p.rb.forEach(function (r) { r.classList.remove('on'); }); p.mn.forEach(function (q) { q.on = 0; q.near = 0; q.ph.classList.remove('on'); q.e.classList.add('dim'); q.e.classList.remove('on'); q.c.classList.remove('up'); q.r.classList.remove('on'); q.sk.forEach(function (s) { s.classList.remove('on'); }); }); place(m);
            tiles[m].classList.remove('full', 'hot'); if (p.el) p.el.classList.remove('hot'); });
          cnt.textContent = 0; mdone = 0; mcnt2.textContent = 0; await wait(500);
        }
      }

      // ---------- рельеф карты: графит, как в приложении; области тонированы, Самария выделена ----------
      function pj(x, y, z) { return [OX + x * cT - y * sT, OY + (x * sT + y * cT) * cP - z * sP]; }
      function rnd(i, j) { var s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }
      function noise(x, y) { var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
        return (rnd(i, j) * (1 - u) + rnd(i + 1, j) * u) * (1 - v) + (rnd(i, j + 1) * (1 - u) + rnd(i + 1, j + 1) * u) * v; }
      function fbm(x, y) { return noise(x, y) * .55 + noise(x * 2.1, y * 2.1) * .3 + noise(x * 4.3, y * 4.3) * .15; }
      function mixc(a, b, t) { return [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * t; }); }
      function rgb(c, f) { f = f || 1; return 'rgb(' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v * f))); }).join(',') + ')'; }
      var LAND = [44, 60, 66], WAT = [56, 142, 178], REG = { gal: hex('#a3c29c'), sam: hex('#d8a48c'), jud: hex('#d8a48c'), east: hex('#ab9fd2'), coast: hex('#8fb7a8') }, HW = 146, HH = 100, HR = 8.2;
      function bump(u, v, cu, cv, su, sv2, a) { return a * Math.exp(-(Math.pow((u - cu) / su, 2) + Math.pow((v - cv) / sv2, 2))); }
      function buildHex() {
        var w = Math.sqrt(3) * HR, list = [];
        for (var row = 0; row * HR * 1.5 <= HH * 2 + HR; row++) for (var col = 0; col * w <= HW * 2 + w; col++) {
          var x = -HW + col * w + (row % 2 ? w / 2 : 0) + 4, y = -HH + row * HR * 1.5 + 5; if (x > HW - 5 || y > HH - 4) continue;
          var v = (x + HW) / (2 * HW), u = 1 - (y + HH) / (2 * HH);
          var coast = .2 + .06 * Math.sin(v * 7 + 1) + (v > .7 ? (v - .7) * .25 : 0), lake = Math.pow((u - .7) / .08, 2) + Math.pow((v - .25) / .12, 2) < 1;
          var river = v > .37 && v < .86 && Math.abs(u - (.715 + .02 * Math.sin(v * 12))) < .028, dead = Math.pow((u - .74) / .07, 2) + Math.pow((v - .93) / .1, 2) < 1;
          var water = u < coast || lake || river || dead;
          var m = bump(u, v, .88, .08, .14, .16, 30) + bump(u, v, .55, .2, .12, .1, 16) + bump(u, v, .3, .34, .07, .07, 20) + bump(u, v, .5, .47, .06, .05, 34) + bump(u, v, .53, .55, .06, .05, 28)
            + bump(u, v, .5, .78, .1, .16, 24) + (u > .8 ? 12 * Math.min(1, (u - .8) * 8) : 0) + fbm(u * 6 + 3, v * 6) * 7;
          var reg = u > .76 ? 'east' : u < coast + .06 ? 'coast' : v < .36 ? 'gal' : v < .62 ? 'sam' : 'jud';
          // плодородие: Галилея, прибрежная равнина, долина Иордана и часть Самарии зелёные, Иудея и восток — пустыня
          var fert = { gal: .85, coast: .7, sam: .55, jud: .18, east: .1 }[reg] + (v > .3 && v < .9 && Math.abs(u - (.715 + .02 * Math.sin(v * 12))) < .07 ? .55 : 0) + (lake || Math.hypot(u - .7, v - .25) < .2 ? .3 : 0) - Math.max(0, m - 18) / 40 + (fbm(u * 7 + 9, v * 7) - .5) * .5 - (v > .62 && u > .55 ? .25 : 0);
          var z = water ? 1.5 : 2.5 + m * .9;
          list.push({ x: x, y: y, u: u, v: v, water: water, z: z, m: m, reg: reg, sel: !water && reg === 'sam', f: Math.max(0, Math.min(1, fert)), mt: !water && m > 25 && rnd(col, row) > .35, tree: !water && m < 20 && fert > .62 && fbm(u * 9, v * 9 + 5) > .5, d: x * sT + y * cT });
        }
        list.sort(function (a, b) { return a.d - b.d; }); hexes = list;
        function near2(u, v) { var best = null, bd = 9; list.forEach(function (h) { if (h.water) return; var dd = Math.hypot(h.u - u, h.v - v); if (dd < bd) { bd = dd; best = h; } }); return best; }
        cities = [['Капернаум', near2(.64, .2)], ['Сихарь', near2(.56, .5)], ['Иерусалим', near2(.52, .84)]];
        // извилистый путь через промежуточные точки
        route = [[.64, .2], [.57, .25], [.65, .31], [.55, .37], [.63, .44], [.56, .5], [.65, .57], [.53, .63], [.62, .7], [.51, .77], [.52, .84]].map(function (w) {
          var h = near2(w[0], w[1]); return { x: w[1] * 2 * HW - HW, y: (1 - w[0]) * 2 * HH - HH, z: h.z + (h.sel ? 2 : 0) + 6 }; });
        route[0] = cities[0][1]; route[5] = cities[1][1]; route[10] = cities[2][1];
        route = route.map(function (r) { return { x: r.x, y: r.y, z: (r.z || 0) + (r.reg ? (r.sel ? 2 : 0) + 3 : 0) }; });
        var bs = null, bd2 = 9; list.forEach(function (h) { if (!h.water || h.u > .12) return; var dd = Math.abs(h.v - .5) + Math.abs(h.u - .08); if (dd < bd2) { bd2 = dd; bs = h; } }); ship = bs;
      }
      function poly(g, q) { g.beginPath(); g.moveTo(q[0][0], q[0][1]); for (var i = 1; i < q.length; i++) g.lineTo(q[i][0], q[i][1]); g.closePath(); }
      function hexPts(h, R) { var pts = []; for (var a = 0; a < 6; a++) { var an = Math.PI / 180 * (60 * a + 30); pts.push([h.x + R * Math.cos(an), h.y + R * Math.sin(an)]); } return pts; }
      function topCol(h) { if (h.water) return WAT; var c = mixc(h.f < .4 ? mixc([224, 196, 140], [214, 182, 124], h.f * 2.5) : mixc([196, 186, 120], [104, 170, 76], (h.f - .4) / .6), [0, 0, 0], 0); if (h.sel) c = mixc(c, [255, 250, 225], .18); c = mixc(c, [150, 152, 150], Math.min(.78, Math.max(0, h.m - 9) / 26)); return mixc(c, [226, 232, 226], Math.max(0, (h.m - 26) / 36)); }
      function prism(g, h, R) {
        var pts = hexPts(h, R), col = topCol(h), lift = h.sel ? 2 : 0, zt = h.z + lift;
        for (var a = 0; a < 6; a++) { var p1 = pts[a], p2 = pts[(a + 1) % 6], mx = (p1[0] + p2[0]) / 2 - h.x, my = (p1[1] + p2[1]) / 2 - h.y; if (mx * sT + my * cT <= 0) continue;
          g.fillStyle = rgb(col, mx * cT - my * sT > 0 ? .55 : .72); poly(g, [pj(p1[0], p1[1], 0), pj(p2[0], p2[1], 0), pj(p2[0], p2[1], zt), pj(p1[0], p1[1], zt)]); g.fill(); }
        g.fillStyle = rgb(col, 1 + Math.min(.2, h.m / 160)); poly(g, pts.map(function (p) { return pj(p[0], p[1], zt); })); g.fill();
        g.strokeStyle = h.water ? 'rgba(170,220,240,.3)' : 'rgba(235,242,236,.14)'; g.lineWidth = .6; g.stroke();
        if (h.tree) for (var k2 = 0; k2 < 2; k2++) { var tx = h.x + (k2 ? 2.8 : -2.6), ty = h.y + (k2 ? 2.2 : -1.8), hh2 = k2 ? 11 : 13; tri2(g, pj(tx, ty, zt), pj(tx, ty, zt + hh2), 4.2, '#7cc16a', '#4f9a4f'); }
        if (h.mt) { var mb = pj(h.x, h.y, zt), mh = 13 + (h.m - 26) * .55, mp = pj(h.x, h.y, zt + mh), mw = HR * 1.05;
          tri2(g, mb, mp, mw, '#b5b9ba', '#7b8285');
          var sf = .3, sl = [mp[0] - mw * sf, mp[1] + (mb[1] - mp[1]) * sf], sr = [mp[0] + mw * sf, mp[1] + (mb[1] - mp[1]) * sf], sm = [mp[0], mp[1] + (mb[1] - mp[1]) * sf * 1.15];
          g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(mp[0], mp[1]); g.lineTo(sl[0], sl[1]); g.lineTo(sm[0], sm[1]); g.closePath(); g.fill();
          g.fillStyle = '#dfe7ec'; g.beginPath(); g.moveTo(mp[0], mp[1]); g.lineTo(sm[0], sm[1]); g.lineTo(sr[0], sr[1]); g.closePath(); g.fill(); }
      }
      // двухтонный low-poly треугольник: светлая левая и тёмная правая половина
      function tri2(g, b, tp, w, c1, c2) { g.fillStyle = c1; g.beginPath(); g.moveTo(tp[0], tp[1]); g.lineTo(b[0] - w, b[1]); g.lineTo(b[0], b[1] + w * .25); g.closePath(); g.fill();
        g.fillStyle = c2; g.beginPath(); g.moveTo(tp[0], tp[1]); g.lineTo(b[0], b[1] + w * .25); g.lineTo(b[0] + w, b[1]); g.closePath(); g.fill(); }
      function drawBase() {
        base = document.createElement('canvas'); base.width = MW * 2; base.height = MH * 2; var g = base.getContext('2d'); g.scale(2, 2);
        var W2 = 154, H2 = 108, r = 16, T = 30, cs = [], i, a;
        [[W2 - r, -H2 + r, -90], [W2 - r, H2 - r, 0], [-W2 + r, H2 - r, 90], [-W2 + r, -H2 + r, 180]].forEach(function (c) { for (a = 0; a <= 90; a += 10) { var an = (c[2] + a) * Math.PI / 180; cs.push([c[0] + r * Math.cos(an), c[1] + r * Math.sin(an)]); } });
        for (i = T; i >= 2; i -= 2) { g.fillStyle = lerp('#34474e', '#0d1517', i / T); poly(g, cs.map(function (p) { return pj(p[0], p[1], -i); })); g.fill(); }
        var top = cs.map(function (p) { return pj(p[0], p[1], 0); });
        g.fillStyle = '#152024'; poly(g, top); g.fill(); g.strokeStyle = 'rgba(214,228,232,.3)'; g.lineWidth = 1.4; g.stroke();
        hexes.forEach(function (h) { prism(g, h, HR); });
        // контур выделенной области — лаймовая кромка верхних граней
        selc = document.createElement('canvas'); selc.width = MW * 2; selc.height = MH * 2; var s = selc.getContext('2d'); s.scale(2, 2);
        s.strokeStyle = 'rgba(200,240,60,.9)'; s.lineWidth = 1; hexes.forEach(function (h) { if (!h.sel) return; poly(s, hexPts(h, HR - .6).map(function (p) { return pj(p[0], p[1], h.z + 2); })); s.stroke(); });
      }
      var t0 = performance.now(), inView = false;
      function mapFrame(now) {
        requestAnimationFrame(mapFrame); if (!base || !inView) return; var t = (now - t0) / 1000, g = mcv.getContext('2d');
        g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, MW, MH); g.drawImage(base, 0, 0, MW, MH);
        g.globalAlpha = .25 + .3 * (.5 + .5 * Math.sin(t * 2.2)); g.drawImage(selc, 0, 0, MW, MH); g.globalAlpha = 1;
        g.fillStyle = 'rgba(200,230,240,.6)'; hexes.forEach(function (h, i) { if (!h.water) return; var a = Math.sin(t * 2 + i * 1.7); if (a < .8) return; var c = pj(h.x, h.y, 1.7); g.globalAlpha = (a - .8) * 5; g.fillRect(c[0] - 2, c[1] - .5, 4, 1); }); g.globalAlpha = 1;
        if (ship) { var bob = Math.sin(t * 2.2) * .7, sp = pj(ship.x, ship.y, ship.z + .6 + bob), tl = Math.sin(t * 1.7) * .08;
          g.save(); g.translate(sp[0], sp[1]); g.rotate(tl);
          g.strokeStyle = 'rgba(220,245,255,.55)'; g.lineWidth = .8; g.beginPath(); g.ellipse(0, 1.5, 9 + Math.sin(t * 2.2) * 1.2, 2.6, 0, 0, 6.28); g.stroke();
          g.fillStyle = '#7a4f2e'; g.beginPath(); g.moveTo(-7, -2); g.lineTo(7, -2); g.lineTo(4.5, 2); g.lineTo(-4.5, 2); g.closePath(); g.fill();
          g.fillStyle = '#9c6a3e'; g.fillRect(-7, -2.6, 14, 1.2);
          g.fillStyle = '#3b2a1d'; g.fillRect(-.5, -15, 1, 13);
          g.fillStyle = '#f6f1e4'; g.beginPath(); g.moveTo(.8, -14.5); g.lineTo(7.5, -4); g.lineTo(.8, -4); g.closePath(); g.fill();
          g.fillStyle = '#e2d9c4'; g.beginPath(); g.moveTo(-.8, -12); g.lineTo(-6, -4); g.lineTo(-.8, -4); g.closePath(); g.fill();
          g.fillStyle = '#B8E026'; g.beginPath(); g.moveTo(.5, -15); g.lineTo(4, -14); g.lineTo(.5, -13); g.closePath(); g.fill(); g.restore(); }
        var pts = route.map(function (r) { return pj(r.x, r.y, r.z); });
        g.lineWidth = 3; g.strokeStyle = '#C8F03A'; g.shadowColor = '#B8E026'; g.shadowBlur = 10; g.setLineDash([8, 5]); g.lineDashOffset = -t * 18;
        g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
        for (var ri = 0; ri < pts.length - 1; ri++) { var p0 = pts[Math.max(0, ri - 1)], p1 = pts[ri], p2 = pts[ri + 1], p3 = pts[Math.min(pts.length - 1, ri + 2)];
          g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); }
        g.stroke(); g.setLineDash([]); g.shadowBlur = 0;
        cities.forEach(function (c, i) { var h = c[1], z = h.z + (h.sel ? 2 : 0), p = pj(h.x, h.y, z);
          for (var k2 = 0; k2 < 3; k2++) { var bx = h.x + (k2 - 1) * 4, by = h.y + (k2 === 1 ? -3 : 2), q = pj(bx, by, z), hh = 5 + k2 % 2 * 3; g.fillStyle = '#efe6d2'; g.fillRect(q[0] - 2.5, q[1] - hh, 5, hh); g.fillStyle = '#c9bea6'; g.fillRect(q[0] + 1, q[1] - hh, 1.5, hh); }
          var pulse = (t * .8 + i * .33) % 1; g.strokeStyle = 'rgba(184,224,38,' + (1 - pulse) + ')'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(p[0], p[1], 6 + pulse * 14, (6 + pulse * 14) * cP, 0, 0, 6.28); g.stroke();
          g.font = '700 10px Roboto, sans-serif'; var w = g.measureText(c[0]).width + 14, lx = p[0] - w / 2, ly = p[1] - 32;
          g.fillStyle = 'rgba(12,20,24,.88)'; g.beginPath(); g.roundRect ? g.roundRect(lx, ly, w, 17, 8) : g.rect(lx, ly, w, 17); g.fill(); g.strokeStyle = 'rgba(200,240,60,.6)'; g.lineWidth = 1; g.stroke();
          g.fillStyle = 'rgba(233,240,242,.62)'; g.beginPath(); g.roundRect ? g.roundRect(lx + 7, ly + 6, w - 14, 5, 2.5) : g.rect(lx + 7, ly + 6, w - 14, 5); g.fill(); g.fillStyle = '#B8E026'; g.beginPath(); g.arc(p[0], ly + 22, 2.4, 0, 6.28); g.fill(); });
      }
      new IntersectionObserver(function (es) { es.forEach(function (e) { inView = e.isIntersecting; if (inView && !cycle.on) { cycle.on = 1; setTimeout(cycle, 250); } }); }, { threshold: .15 }).observe(stage);
      addEventListener('resize', fit); fit(); setTimeout(fit, 400); if (document.fonts) document.fonts.ready.then(fit);
      requestAnimationFrame(mapFrame);
    })();

    // ---- текст внутри платформ миссии → скруглённые линии (таблички платформ и «Мастерская сообщества» не трогаем) ----
    (function () {
      var st = document.querySelector('.mission .stage'); if (!st) return;
      var css = document.createElement('style');
      css.textContent = '.mlw{display:inline-block;height:.46em;vertical-align:.22em;overflow:hidden;background:currentColor;border-radius:99px;opacity:.55;line-height:1;-webkit-text-fill-color:currentColor;text-shadow:none;text-decoration:none}.mlw.hi{opacity:.85}';
      document.head.appendChild(css);
      var SKIP = '.tg,.engw,.brand,svg,style,script,.mlw';
      function run() {
        var w = document.createTreeWalker(st, NodeFilter.SHOW_TEXT, null), ns = [], n;
        while ((n = w.nextNode())) { var p = n.parentElement; if (p && n.nodeValue.trim() && !p.closest(SKIP)) ns.push(n); }
        ns.forEach(function (n) {
          var p = n.parentElement, cs = getComputedStyle(p), hi = +cs.fontWeight >= 650, f = document.createDocumentFragment();
          n.nodeValue.split(/(\s+)/).forEach(function (t) { if (!t) return;
            if (/^\s+$/.test(t) || !/[0-9A-Za-zА-Яа-яЁё]/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
            var s = document.createElement('span'); s.className = 'mlw' + (hi ? ' hi' : ''); s.textContent = t; f.appendChild(s); });
          n.parentNode.replaceChild(f, n);
        });
      }
      var tm = 0; function q() { clearTimeout(tm); tm = setTimeout(run, 60); }
      run(); setTimeout(run, 600);
      new MutationObserver(q).observe(st, { childList: true, subtree: true, characterData: true });
    })();
