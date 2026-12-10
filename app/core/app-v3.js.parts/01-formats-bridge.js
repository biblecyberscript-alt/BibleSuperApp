  /* ---------- Форматы: данные для интерфейса ---------- */
  var OFFICIAL = ['bsa.illustrations', 'bsa.map', 'bsa.dossier', 'bsa.research', 'bsa.game'];
  var FMT = {
    'bsa.illustrations': { name: 'Иллюстрации', sub: function () { var b = ill(ui.ch); return b ? 'Стиль: ' + styleName(b) : 'Обложки глав'; }, icon: 'image', thumb: 'assets/ill/jhn4-anime.webp', page: 'illustrations' },
    'bsa.map': { name: 'Карта', sub: function () { return 'Места и маршруты в тексте'; }, icon: 'map', thumb: 'assets/map/flat/place-galilee.webp', page: 'map' },
    'bsa.dossier': { name: 'Персонажи', sub: function () { return 'Люди и их связи'; }, icon: 'person', thumb: 'assets/chars/jesus-christ.webp', page: 'dossier' },
    'bsa.research': { name: 'Путеводитель', sub: function () { var p = gPlan(); return p ? 'План · ' + H.readCount() + ' из ' + LAST : 'План чтения с маскотом'; }, icon: 'mascot', page: 'research' },
    'bsa.keyverses': { name: 'Ключевые стихи', sub: function () { return 'Главные стихи глав выделены в тексте'; }, icon: 'star', page: 'keyverses' },
    'bsa.game': { name: 'Игровой режим', sub: function () { return 'Решения по событиям Евангелия'; }, icon: 'game', page: 'game' }
  };
  function fthumb(fid) { var f = FMT[fid]; if (f.icon === 'mascot') return MASCOT(40, 'calm'); if (f.icon === 'owl') return OWL(34); if (f.thumb) return '<img loading="lazy" decoding="async" src="' + f.thumb + '" alt="">'; return I(f.icon, 24, 'var(--ink)'); }
  function ill(n) { var row = H.zone('chapter.header', { chapterId: 'JHN.' + n }).filter(function (x) { return (x.block || {}).type === 'illustration'; })[0]; return row ? row.block : null; }
  function styleName(b) { return ((b.styles || []).filter(function (s) { return s.id === b.styleId; })[0] || {}).name || ''; }
  function chapterTabs(n) {
    return H.zone('chapter.header', { chapterId: 'JHN.' + n }).filter(function (x) { return x.tab && (x.block || {}).type === 'entityList'; })
      .sort(function (a, b) { return a.tab.id === 'people' ? -1 : 1; })
      .map(function (x) { return { id: x.tab.id, label: x.tab.id === 'people' ? 'Персонажи' : 'Локации', items: x.block.items || [] }; });
  }
  function gutterMarks(n) { return H.on('bsa.research') ? H.zone('reader.gutter', { chapterId: 'JHN.' + n }) : []; }
  function markOf(fid) { var out = null; for (var n = 1; n <= LAST && !out; n++) gutterMarks(n).forEach(function (g) { if (g.mark && g.mark.id === fid) out = g; }); return out; }
  var NOPORT = new Set(["adoniram", "ahijah-scribe", "ahijah-shiloh", "ahishar", "amos-prophet", "angels-tomb", "archelaus", "asenath", "augustus", "azariah-son-nathan", "balaam", "balak", "basemath-solomon", "ben-hadad-ahab", "blind-parents", "chuza", "eldad", "elihoreph", "gamaliel", "hadad-edom", "hanun-ammon", "hiram-artisan", "hiram-tyre", "hosea", "jehoram-judah", "jehoshaphat-judah", "jehu", "jeroboam", "jether-ishmaelite", "jotham-judah", "lysanias", "medad", "merodach-baladan", "micah-moresheth", "micaiah-imlah", "mother-sister", "naamah-ammonite", "nabal", "naboth", "other-baptist-disciple", "others-crucified", "pekah", "pharaoh-daughter-solomon", "pharaoh-solomon", "philip-tetrarch", "poti-phera", "potiphar", "queen-sheba", "quirinius", "rabshakeh", "rehoboam", "rezin", "rezon", "sargon", "sennacherib", "shalmaneser", "stephen", "talmai-geshur", "taphath", "tiberius", "tiglath-pileser", "unnamed-disciples", "uzziah", "zabud", "zelophehad"]);
  var FLATDUP = {
"assets/map/flat/place-lazarus-tomb.webp": "assets/map/flat/place-bethany.webp",
"assets/map/flat/place-bethesda.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-gabbatha.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-golgotha.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-high-priest-courtyard.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-jerusalem-temple.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-jesus-tomb.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-kidron-garden.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-kidron.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-mt-olives.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-praetorium.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-sheep-gate.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-siloam.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-solomons-portico.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-temple-treasury.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-zion.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-gabbatha-golgotha-jhn-19-17.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-jerusalem-jerusalem-temple-jhn-7-14.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-jerusalem-kidron-garden-jhn-18-1.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-jerusalem-praetorium-jhn-18-28.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-jerusalem-siloam-jhn-9-7.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-kidron-garden-high-priest-courtyard-jhn-18-15.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/route-praetorium-gabbatha-jhn-19-13.webp": "assets/map/flat/place-jerusalem.webp",
"assets/map/flat/place-capernaum.webp": "assets/map/flat/place-capernaum-synagogue.webp",
"assets/map/flat/route-cana-capernaum-jhn-4-50.webp": "assets/map/flat/route-cana-capernaum-jhn-2-12.webp",
"assets/map/flat/route-galilee-jerusalem-jhn-7-10.webp": "assets/map/flat/route-galilee-jerusalem-jhn-4-45.webp",
"assets/map/flat/route-jacobs-well-sychar-jhn-4-8.webp": "assets/map/flat/route-jacobs-well-sychar-jhn-4-28.webp",
"assets/map/flat/route-jerusalem-bethabara-jhn-10-40.webp": "assets/map/flat/route-jerusalem-bethabara-jhn-1-19.webp",
"assets/map/flat/route-mt-olives-jerusalem-temple-jhn-8-2.webp": "assets/map/flat/route-jerusalem-mt-olives-jhn-8-1.webp",
"assets/map/flat/route-judea-galilee-jhn-4-47.webp": "assets/map/flat/route-judea-galilee-jhn-4-3.webp",
"assets/map/flat/route-judea-galilee-jhn-4-54.webp": "assets/map/flat/route-judea-galilee-jhn-4-3.webp",
"assets/map/flat/route-tiberias-outskirts-capernaum-jhn-6-24.webp": "assets/map/flat/route-tiberias-outskirts-capernaum-jhn-6-17.webp"
};
  function fl(s) { return FLATDUP[s] || s; }
  function noPort(id) { return NOPORT.has(String(id).split(':')[1]); }
  var SILH = '<svg class="silh" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="9" r="4.2"/><path d="M3.5 24a8.5 8.5 0 0 1 17 0z"/></svg>';
  function personBlock(id) { var r = H.zone('reader.entity', { entityId: id }).filter(function (f) { return (f.types || []).indexOf('person') >= 0; })[0]; return r ? (noPort(id) && r.block.image ? Object.assign({}, r.block, { image: null }) : r.block) : null; }
  function placeBlock(id) { var r = H.zone('reader.entity', { entityId: id }).filter(function (f) { return (f.types || []).indexOf('place') >= 0; })[0]; return r ? r.block : null; }
  // Рамки портретов по альфе (data/portrait-frames-v1.js): [x0,y0,x1,y1 фигуры, cx,cy,d круга лица, ширина/высота]
  function frameOf(src) { return (window.BSA_FRAMES || {})[String(src || '').split('/').pop().replace(/\.webp$/, '')]; }
  function faceImg(src) {
    var f = frameOf(src); if (!f) return '<img loading="lazy" decoding="async" src="' + src + '" alt="">';
    var w = 100 * f[7] / f[6], h = 100 / f[6];
    return '<img loading="lazy" decoding="async" src="' + src + '" alt="" style="width:' + w.toFixed(1) + '%;height:' + h.toFixed(1) + '%;left:' + (50 - f[4] * w).toFixed(1) + '%;top:' + (50 - f[5] * h).toFixed(1) + '%">';
  }
  // Бюст: фигура одной высоты, лицо по центру зоны справа, низ фигуры на нижней кромке шапки
  function bustImg(src, alt, boxW, boxH, pad) {
    var f = frameOf(src); if (!f) return '<div class="bwrap"><img class="bust" src="' + src + '" alt="' + esc(alt) + '" style="right:' + pad + 'px;bottom:0;height:' + boxH + 'px"></div>';
    var ih = boxH / (f[3] - f[1]), iw = ih * f[7], fw = (f[2] - f[0]) * iw;
    if (fw > boxW * 1.2) { ih *= boxW * 1.2 / fw; iw = ih * f[7]; }
    return '<div class="bwrap"><img class="ph" src="assets/brand/logo-mark.webp" alt="" aria-hidden="true"><img class="bust" src="' + src + '" alt="' + esc(alt) + '" style="width:' + iw.toFixed(0) + 'px;height:' + ih.toFixed(0) + 'px;right:' + (pad + boxW / 2 - (1 - f[4]) * iw).toFixed(0) + 'px;bottom:' + (-(1 - f[3]) * ih).toFixed(0) + 'px"></div>';
  }
  function avatarOf(id, cls) {
    var e = ent(id), p = e.type === 'person' && H.on('bsa.dossier') ? personBlock(id) : null, pl = e.type === 'place' ? placeBlock(id) : null;
    var src = (p && p.avatar) || (pl && (pl.avatar || pl.flat || pl.image)), bg = (p && (p.avatarBg || (p.color && p.color[0]))) || (e.type === 'place' ? '#2B3A41' : '#3A4A51');
    if (p && p.ring) bg += ';--ring:' + p.ring;
    src = fl(src);
    if (src) return '<img loading="lazy" decoding="async" class="av ' + (cls || '') + '" src="' + src + '" alt="" style="background:' + bg + '">';
    if (p && p.image) return '<span class="av crop ' + (cls || '') + '" style="background:' + bg + '">' + faceImg(p.image) + '</span>';
    if (e.type === 'place') return '<span class="av place ' + (cls || '') + '">' + I('pin', 20, 'currentColor') + '</span>';
    if (e.type === 'group') return '<span class="av group ' + (cls || '') + '">' + I('group', 20, 'currentColor') + '</span>';
    if (p && noPort(id)) return '<span class="av sil ' + (cls || '') + '" style="background:' + bg + '">' + SILH + '</span>';
    return '<span class="av ' + (cls || '') + '" style="background:' + bg + '">' + esc(initials(e.name)) + '</span>';
  }

  /* =====================================================================
     Рендер
     ===================================================================== */
  var scrollMem = {}, ancMem = {};
  var navCalm = 0;
  function render() { navCalm = Date.now() + 600;
    var top = ui.stack[ui.stack.length - 1];
    var old = app.querySelector('.screen .scroll');
    if (old && old.dataset.key) scrollMem[old.dataset.key] = old.scrollTop;
    var anc = null, noAnc = ui.noAnc; ui.noAnc = false;  // якорный стих: смена размера/темы/слоёв меняет высоты, пиксели прокрутки не годятся
    var okey = old && /^bible:\d+:text$/.test(old.dataset.key || '') ? old.dataset.key : null; if (okey) delete ancMem[okey];  // место в тексте помним по стиху: вкладки главы, листы и страницы не сбивают
    if (okey && !noAnc && old.scrollTop > 300) { var ot = old.getBoundingClientRect().top, av = old.querySelectorAll('.v'); for (var ai = 0; ai < av.length; ai++) { var ar = av[ai].getBoundingClientRect().top - ot; if (ar >= 100) { anc = ancMem[okey] = { id: av[ai].dataset.vid, d: ar, k: okey }; break; } } }
    app.setAttribute('data-theme', ui.theme === 'light' ? 'light' : 'dark');
    app.style.setProperty('--fs', ui.fs + 'px'); app.dataset.big = ui.fs >= 26 ? 2 : ui.fs >= 20 ? 1 : 0;
    var key = top ? 'p:' + top.id + JSON.stringify(top.params || {}) : ui.tab + (ui.tab === 'bible' ? ':' + ui.ch + ':' + ui.chTab : '');
    var html = top ? renderPage(top) : ui.tab === 'home' ? renderHome() : ui.tab === 'bible' ? renderReader() : ui.tab === 'workshop' ? renderWorkshop() : renderProfile();
    hintQ = []; sheetOn = false; hSync();
    app.innerHTML = html + (top ? '' : renderNav()) + '<div class="layer" id="layer"></div>';
    var sc = app.querySelector('.screen .scroll');
    if (sc) { sc.dataset.key = key; sc.scrollTop = scrollMem[key] || 0; }
    var ft = app.querySelector('.ftree'), fh = ft && ft.querySelector('.fnode.hero'); if (fh) ft.scrollLeft = fh.offsetLeft + fh.offsetWidth / 2 - ft.clientWidth / 2;
    gOpenNow = null;
    var rt = app.querySelector('.rib .tr'), ra = rt && rt.querySelector('button.on'); if (ra) rt.scrollLeft = ra.offsetLeft - (rt.clientWidth - ra.offsetWidth) / 2;
    if (!top && ui.tab === 'bible') { afterReader(); gWireReader(); styleHintOnce(); bmChip(); mtChip(); }
    if (!top && ui.tab === 'home') afterHome();
    if (top && top.id === 'research' && !(top.params || {}).page && G()) { setTimeout(gAfterPlan, 350); var gc = document.getElementById('gcar'); if (gc) { var rdy = 0, w = wireCar(gc, document.getElementById('gdots'), function (k) { if (rdy) ui.planCh = k + 1; }); w.go(+gc.dataset.start); rdy = 1; } }
    if (top && top.id === 'plfacts') plSwipe();
    if (top && top.id === 'game') spWire();
    revealImgs(app); jWire(app);
    app.querySelectorAll('img[data-focus]').forEach(function (im) { if (im.complete) frame(im); else im.onload = function () { frame(im); }; });
    if (!ui.onboarded) showOnboarding();
    if (coach) coachDraw();
    renderPresenter();
    anc = ancMem[key]; var ae = sc && anc && sc.querySelector('.v[data-vid="' + anc.id + '"]'); if (ae) sc.scrollTop += ae.getBoundingClientRect().top - sc.getBoundingClientRect().top - anc.d;
  }
  // Сюжет иллюстрации (data-focus — доля высоты картинки) ставится на долю data-t высоты кадра
  function frame(im) {
    var hs = im.naturalHeight * im.clientWidth / Math.max(1, im.naturalWidth), hc = im.clientHeight, room = hs - hc;
    if (room <= 0) return;
    var sf = im.dataset.safe && im.dataset.safe.split(','), off;
    if (sf) { var lo = sf[1] * hs - 0.62 * hc, hi = sf[0] * hs - 0.1 * hc; off = lo <= hi ? (lo + hi) / 2 : hi; }  // safe-зона целиком над подписью, а при нехватке места — макушки видны
    else off = +im.dataset.focus * hs - +im.dataset.t * hc;
    off = Math.max(0, Math.min(room, off));
    im.style.objectPosition = '50% ' + (100 * off / room).toFixed(1) + '%';
  }
  function renderNav() {
    var t = ui.stack.length && !ui.stack[ui.stack.length - 1].keepNav ? '' : ui.tab;
    function b(id, ic, label) { return '<button data-act="tab" data-id="' + id + '" class="' + (t === id ? 'on' : '') + '" aria-label="' + label + '"' + (t === id ? ' aria-current="page"' : '') + '>' + I(ic, t === id ? 20 : 22) + (t === id ? label : '') + '</button>'; }
    return '<nav class="nav" id="nav" aria-label="Основное меню">' + b('home', 'home', 'Главная') + b('bible', 'book', 'Библия') + b('workshop', 'ws', 'Мастерская') + b('profile', 'user', 'Профиль') + '</nav>';
  }

