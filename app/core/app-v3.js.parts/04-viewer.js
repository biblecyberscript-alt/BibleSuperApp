  /* ---------- Полная иллюстрация ---------- */
  function openViewer() {
    var b = ill(ui.ch); if (!b || !b.image) return;
    var styles = b.styles || [], cur = Math.max(0, styles.map(function (s) { return s.id; }).indexOf(b.styleId));
    var d = document.createElement('div'); d.className = 'viewer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Иллюстрация главы ' + ui.ch);
    function draw(showLabel) {
      var bb = ill(ui.ch), name = styleName(bb), len = name.length, fs = len <= 9 ? 38 : len <= 14 ? 30 : 26;
      d.innerHTML = '<img src="' + bb.image + '" alt="Иллюстрация к главе ' + ui.ch + ', стиль ' + esc(name) + '"><div class="vshade"></div>' +
        '<button class="glass back" data-act="vclose" aria-label="К главе ' + ui.ch + '">' + I('left', 20, 'currentColor', 2) + '</button>' +
        '<button class="glass vshare" data-act="vimg" aria-label="Поделиться картинкой">' + I('share', 20, 'currentColor', 2) + '</button>' +
        '<div class="vtitle"><span class="mono">Евангелие от Иоанна</span><b>Глава ' + ui.ch + '</b></div>' +
        '<div class="slabel' + (showLabel ? ' show' : '') + '"><b style="font-size:' + fs + 'px">' + esc(name) + '</b><span class="mono">СТИЛЬ ' + (cur + 1) + ' / ' + styles.length + '</span></div>' +
        '<button class="sbtn" data-act="vnext" aria-label="Следующий стиль иллюстрации">' + segRing(styles.length, cur, 40, 92, 4, 'var(--lime)', 'rgba(242,246,248,.35)') + '<span class="c">' + I('style', 30) + '</span></button>';
    }
    var hideT = null;
    d.next = function (dir) {
      cur = (cur + (dir || 1) + styles.length) % styles.length;
      BSA.settings.set('bsa.illustrations', 'styleId', styles[cur].id);
      draw(true); clearTimeout(hideT); hideT = setTimeout(function () { var l = d.querySelector('.slabel'); if (l) l.classList.remove('show'); }, 2000);
    };
    var x0 = null; d.addEventListener('pointerdown', function (e) { x0 = e.clientX; }); d.addEventListener('pointerup', function (e) { if (x0 != null && Math.abs(e.clientX - x0) > 60 && !e.target.closest('button')) d.next(e.clientX < x0 ? 1 : -1); x0 = null; });
    draw(false); app.appendChild(d); viewer = d;
  }
  var viewer = null;
  function dropViewer() { viewer.remove(); viewer = null; }
  function closeViewer() { if (viewer) { viewer.remove(); viewer = null; render(); } }

