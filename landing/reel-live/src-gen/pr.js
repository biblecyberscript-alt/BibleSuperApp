    // ---- неоновая линия-путеводитель: тянется по центру от блока к блоку и прорисовывается вместе с прокруткой ----
    (function () {
      var svg = document.getElementById('guide');
      var NS = 'http://www.w3.org/2000/svg', segs = [], nodes = [], raf = 0;
      function R(el) { var r = el.getBoundingClientRect(), y = scrollY; return { t: r.top + y, b: r.bottom + y, l: r.left, r: r.right, cx: (r.left + r.right) / 2 }; }
      function d(pts) { // ломаная со скруглёнными углами
        var s = 'M' + pts[0][0] + ' ' + pts[0][1], rr = 16;
        for (var i = 1; i < pts.length; i++) { var p = pts[i], n = pts[i + 1];
          if (!n) { s += ' L' + p[0] + ' ' + p[1]; break; }
          var a = pts[i - 1], l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(n[0] - p[0], n[1] - p[1]), k = Math.min(rr, l1 / 2, l2 / 2);
          var p1 = [p[0] - (p[0] - a[0]) / l1 * k, p[1] - (p[1] - a[1]) / l1 * k], p2 = [p[0] + (n[0] - p[0]) / l2 * k, p[1] + (n[1] - p[1]) / l2 * k];
          s += ' L' + p1[0] + ' ' + p1[1] + ' Q' + p[0] + ' ' + p[1] + ' ' + p2[0] + ' ' + p2[1]; }
        return s; }
      function el(n, c) { var e = document.createElementNS(NS, n); if (c) e.setAttribute('class', c); svg.appendChild(e); return e; }
      function build() {
        svg.innerHTML = ''; segs = []; nodes = [];
        var H = document.documentElement.scrollHeight, W = document.documentElement.clientWidth, cx = Math.round(W / 2);
        svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.style.height = H + 'px';
        var ring = document.querySelector('.down .ring'), pt = document.querySelector('.how') || document.querySelector('.partner');
        if (!ring || !pt) return;
        var rg = R(ring), P = R(pt), list = [], y0 = rg.b + 10;
        // одна сплошная линия по центру; на ПК у карточек каждого блока расходится на три ветки и снова сходится
        list.push([[cx, y0], [cx, P.t + 2]]);
        [].slice.call(document.querySelectorAll('.prob')).forEach(function (sec, k, all) {
          var prh = sec.querySelector('.prh'), cs = [].slice.call(sec.querySelectorAll('.prc'));
          if (!prh || cs.length < 3) return;
          var h = R(prh), c = cs.map(R), nx = all[k + 1] ? R(all[k + 1].querySelector('.prh')).t : P.t;
          if (Math.abs(c[0].t - c[2].t) >= 40) return;
          var ys = (h.b + c[0].t) / 2, ym = (Math.max(c[0].b, c[1].b, c[2].b) + nx) / 2;
          list.push([[cx, ys], [c[0].cx, ys], [c[0].cx, ym], [cx, ym]]);
          list.push([[cx, ys], [c[2].cx, ys], [c[2].cx, ym], [cx, ym]]);
        });
        list.forEach(function (pts) {
          var dd = d(pts), tr = el('path', 'gt'), gw = el('path', 'gw'), gl = el('path', 'gl'); tr.setAttribute('d', dd); gw.setAttribute('d', dd); gl.setAttribute('d', dd);
          var L = gl.getTotalLength(), pl = 0, seg = [0]; for (var j = 1; j < pts.length; j++) { pl += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); seg.push(pl); }
          [gw, gl].forEach(function (p) { p.style.strokeDasharray = L + ' ' + L; p.style.strokeDashoffset = L; });
          segs.push({ pts: pts, L: L, pl: pl, cum: seg, gw: gw, gl: gl, last: -1 });
        });
        upd();
      }
      function drawn(s, py) { // длина ломаной, уже «пройденная» к уровню py
        var pts = s.pts, acc = 0;
        for (var j = 1; j < pts.length; j++) { var a = pts[j - 1], b = pts[j], len = s.cum[j] - s.cum[j - 1];
          if (a[1] === b[1]) { if (py >= a[1]) { acc += len; continue; } return acc; }
          var y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
          if (py >= y1) { acc += len; continue; }
          if (py <= y0) return acc;
          acc += len * (py - y0) / (y1 - y0); return acc; }
        return acc; }
      function upd() {
        raf = 0; var py = scrollY + innerHeight * .62, tip = null;
        segs.forEach(function (s) { var k = Math.max(0, Math.min(1, drawn(s, py) / (s.pl || 1))), v = s.L * (1 - k);
          if (Math.abs(v - s.last) > .5) { s.gw.style.strokeDashoffset = v; s.gl.style.strokeDashoffset = v; s.last = v; }
        });
      }
      function q() { if (!raf) raf = requestAnimationFrame(upd); }
      var bt = 0; function rb() { clearTimeout(bt); bt = setTimeout(build, 120); }
      addEventListener('scroll', q, { passive: true }); addEventListener('resize', rb); addEventListener('load', rb);
      if (window.ResizeObserver) new ResizeObserver(rb).observe(document.body);
      setTimeout(build, 400);
    })();
    // ---- 03 · экраны «Было → Стало»: проявляются при прокрутке, на ПК накрывают друг друга ----
    (function () {
      var sec = document.getElementById('problem'); if (!sec) return;
      var scr = [].slice.call(sec.querySelectorAll('.pscr'));
      if (window.IntersectionObserver) {
        sec.classList.add('rv');
        var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .3 });
        scr.forEach(function (c) { io.observe(c); });
      }
      var mq = matchMedia('(min-width: 900px) and (min-height: 820px)'), rq = 0;
      function stack() { rq = 0;
        for (var i = 0; i < scr.length; i++) { var c = scr[i], n = scr[i + 1], p = 0;
          if (mq.matches && n) { var a = c.getBoundingClientRect(), b = n.getBoundingClientRect(); p = Math.max(0, Math.min(1, (a.bottom - b.top) / a.height)); }
          c.style.transform = p ? 'scale(' + (1 - p * .05).toFixed(4) + ')' : ''; c.style.filter = p ? 'brightness(' + (1 - p * .55).toFixed(3) + ')' : ''; } }
      addEventListener('scroll', function () { if (!rq) rq = requestAnimationFrame(stack); }, { passive: true }); addEventListener('resize', stack); stack();
    })();
