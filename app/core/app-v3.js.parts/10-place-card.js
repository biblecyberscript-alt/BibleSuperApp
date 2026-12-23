  /* ---------- Карточка места (холст PAVMYJrmToQZEcrn9cTTJy, place-card-brief.md «ИТОГ») ---------- */
  // направления фактов и их знаки — общие для всего приложения (08-fact-card.js)
  var PCAT = {}, PCS = {};
  Object.keys(FDIR).forEach(function (k) { PCAT[k] = [FDIR[k].name, FDIR[k].color]; PCS[k] = FDIR[k].short; });
  function pcIco(c, sz, col) { return factIcon(c, sz, col || PCAT[c][1]); }
  // Место «внутри» открыто, когда прочитана глава его первого упоминания (без спойлеров)
  var MOBJ = {};  // ключ карты «тип:ключ» → карточка из сообщения bsa-map-select {name, kind, sub, desc, certainty, color, tags, gospel, refs, path, inside}
  function isM(id) { return String(id).indexOf('map:') === 0; }
  // Объект карты, который есть в Ин (Галилея, Иудея, Иордан, Море Галилейское…), открывается как место Ин — со всеми его блоками
  var MAT = null;
  function atOf(k) { var b = placeBlock(k), m = b && /[?&]place=([^&]*)/.exec(b.embed || ''); return m ? decodeURIComponent(m[1]) : ''; }
  function mapEnt(spec) {
    if (!H.on('bsa.map')) return null;
    if (!MAT) { MAT = {}; Object.keys(ENT.entities).forEach(function (k) { var at = k.indexOf('place:') === 0 && atOf(k); if (at && (!MAT[at] || k === at || (MAT[at] !== at && INNER_BY[MAT[at]] && !INNER_BY[k]))) MAT[at] = k; }); }
    return MAT[spec] || null;
  }
  function mapId(spec) { return mapEnt(spec) || 'map:' + spec; }
  // Цвет шапки из цвета государства на карте: две ступени, приглушённые к фону
  function mCol(c) {
    if (Array.isArray(c)) return c; var m = /^#?([0-9a-f]{6})$/i.exec(c || '#7d8a90'); if (!m) return null;
    var n = parseInt(m[1], 16), g = [0x1c, 0x27, 0x2c];
    function mx(k) { return '#' + [16, 8, 0].map(function (s, j) { var v = Math.round(((n >> s) & 255) * (1 - k) + g[j] * k); return ('0' + v.toString(16)).slice(-2); }).join(''); }
    return [mx(0.55), mx(0.72)];
  }
  function mBlock(id) {
    var key = String(id).slice(4), c = MOBJ[key] || {};
    return { desc: c.desc || '', sub: c.sub || '', region: c.region || '', certainty: c.certainty || '', color: mCol(c.color), subtitle: c.kind || 'Место на карте', tagSet: c.tags || (c.kind ? { type: c.kind } : null),
      flatEmbed: /^(pt|place|region|unit|area):/.test(key) ? 'map/index.html?preview=1&flat=1&place=' + encodeURIComponent(key) : null, path: c.path || null, inside: c.inside || null, gospel: c.gospel || '', refs: c.refs || [], mtype: c.type || '' };
  }
  // Всё, что внутри объекта карты (области государства, города области), — ключи карты
  function mInside(id) { var seen = {}, out = []; (function add(k) { ((MOBJ[k] || {}).inside || []).forEach(function (x) { if (!seen[x[0]]) { seen[x[0]] = 1; out.push(x[0]); add(x[0]); } }); })(String(id).slice(4)); return out; }
  // Места Ин внутри объекта карты: по ключу карты, по области или по подчинению
  function mEntIn(id) {
    var specs = {}, names = {}; [String(id).slice(4)].concat(mInside(id)).forEach(function (k) { specs[k] = 1; var c = MOBJ[k]; if (c) { names[c.name] = 1; if (c.short) names[c.short] = 1; } });
    return Object.keys(ENT.entities).filter(function (k) { if (k.indexOf('place:') !== 0) return false; var b = placeBlock(k); return !!b && (specs[atOf(k)] || names[b.region] || (b.sub || '').split(' · ').some(function (x) { return names[x]; })); });
  }
  function pBlock(id) { return isM(id) ? mBlock(id) : placeBlock(id) || {}; }
  function pName(id) { return isM(id) ? (MOBJ[String(id).slice(4)] || {}).name || 'Место' : ent(id).name; }
  function plOpenTag(id, label) { return '<button class="tag" data-act="' + (isM(id) ? 'mplace" data-id="' + esc(String(id).slice(4)) : 'ent" data-id="' + esc(id)) + '">' + esc(label) + '</button>'; }
  // Факты карты для объектов вне Ин (data/place-facts-v1.js): тот же вид, что у фактов Путеводителя
  function mFacts(key) { var a = (window.BSA_PLACE_FACTS || {})[key]; return a && a.length ? a.map(function (x) { return { cat: factDir(x), title: x.text, short: x.note || '', ref: x.label || '', verseId: /^JHN\.\d+\.\d+/.test(x.ref || '') ? x.ref.split('-')[0] : null, source: x.source, src: x.src === 'history' ? 'history' : 'scripture' }; }) : null; }
  function plFirst(k) { var x = INNER_BY[k]; if (x && x.firstRef) return chOf(x.firstRef); var m = 99; (ENT.mentions || []).forEach(function (r) { if (r.e === k) m = Math.min(m, chOf(r.v)); }); return m === 99 ? 0 : m; }
  function placeByName(name) { var r = null; Object.keys(ENT.entities).forEach(function (k) { if (!r && k.indexOf('place:') === 0 && ENT.entities[k].name === name) r = k; }); return r; }
  // Путь вверх: государство/единица › область (если это не само место)
  function plPath(id, b) {
    var e = { name: pName(id) }, out = [];
    if (b.path) out = b.path.map(function (x) { return [x[1], mapId(x[0])]; });   // объект карты: государство › область
    else {
      if (b.sub) out.push([b.sub, placeByName(b.sub)]);
      if (b.region && b.region !== e.name && b.region !== b.sub) out.push([b.region, placeByName(b.region)]);
    }
    return out.length ? '<div class="plpath">' + out.map(function (x, i) { return (i ? '<i>›</i>' : '') + (x[1] ? '<button data-act="page" data-id="place" data-p="' + esc(x[1]) + '">' + esc(x[0]) + '</button>' : '<span>' + esc(x[0]) + '</span>'); }).join('') + '</div>' : '';
  }
  // События места: само место или места его области
  function plAt(id, list) {
    if (isM(id)) { var set = {}; mEntIn(id).forEach(function (k) { set[k] = 1; plInside(k).forEach(function (q) { set[q] = 1; }); }); return list.filter(function (ev) { return set[ev.place] || set[INNER.ev[ev.id]]; }); }
    var inside = {}; plInside(id).forEach(function (k) { inside[k] = 1; });
    return list.filter(function (ev) { return ev.place === id || inside[ev.place] || inside[INNER.ev[ev.id]] || INNER.ev[ev.id] === id; });
  }
  function plEvents(id) { return plAt(id, ENT.events || []); }
  function vKey(r) { var m = /^JHN\.(\d+)\.(\d+)/.exec(r || ''); return m ? m[1] * 1000 + +m[2] : 1e9; }
  function verseCut(vid) { var t = verseQuote(vid, true).slice(1, -1); return t.length > 110 ? '«' + t.slice(0, 108).replace(/\s+\S*$/, '') + '…»' : '«' + t + '»'; }
  // Хроника: события и сцены (ENT.scenes — то, что происходит там, где нет отдельного события), по порядку текста
  function plChron(id) {
    var sc = plAt(id, ENT.scenes || []).map(function (x) { return { id: x.id, ref: x.ref, place: x.place, participants: x.participants || [], title: x.title || x.text || verseCut(x.ref.split('-')[0]) }; });
    return plEvents(id).concat(sc).sort(function (a, b) { return vKey(a.ref) - vKey(b.ref); });
  }
  // Стихи, где место только названо (когда ни событий, ни сцен нет)
  function plMentions(id) { var seen = {}; return (ENT.mentions || []).filter(function (m) { return m.e === id && !seen[m.v] && (seen[m.v] = 1); }).sort(function (a, b) { return vKey(a.v) - vKey(b.v); }); }
  var INNER = window.BSA_INNER || { inner: [], ev: {} }, INNER_BY = {}; INNER.inner.forEach(function (x) { INNER_BY[x.id] = x; });
  function plName(k) { return (INNER_BY[k] && INNER_BY[k].name) || ent(k).name; }
  function plInside(id) {
    if (isM(id)) return [];
    var kids = INNER.inner.filter(function (x) { return x.parent === id; }).map(function (x) { return x.id; });
    if (kids.length) { var all = []; (function add(l) { l.forEach(function (k) { all.push(k); add(INNER.inner.filter(function (x) { return x.parent === k; }).map(function (x) { return x.id; })); }); })(kids); return all; }
    var name = ent(id).name;
    return Object.keys(ENT.entities).filter(function (k) { if (k === id || k.indexOf('place:') !== 0) return false; var b = placeBlock(k); return b && b.region === name && b.sub !== name; });
  }
  /* ---------- Цветной ландшафт в шапках и кружках мест: та же земля и те же краски, что на карте (map/land-v1.js) ---------- */
  var LAND = window.BSA_LAND || null, LAND_TH = {}, LAND_GEO = {}, landImg = false;
  // картинка рельефа — одна на всю страницу: из каждого SVG убираем её копию и ссылаемся на общую
  function landShared(s) {
    var m = /<image id="(land\d+i)" href="(data:[^"]+)" width="([\d.]+)" height="([\d.]+)"\/>/.exec(s);
    if (!m) return s;
    if (!landImg) {
      landImg = true; var box = document.createElement('div');
      box.innerHTML = '<svg width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true"><defs><image id="bsa-land" href="' + m[2] + '" width="' + m[3] + '" height="' + m[4] + '"/></defs></svg>';
      document.body.appendChild(box.firstChild);
      var im = new Image(); im.src = m[2]; if (im.decode) im.decode().catch(function () {});
    }
    return s.replace(m[0], '').split('href="#' + m[1] + '"').join('href="#bsa-land"');
  }
  // где это на карте (км): точка или границы контура — берём из самого SVG
  function landGeo(spec, raw) {
    if (spec in LAND_GEO) return LAND_GEO[spec];
    var s = raw || LAND.svg(spec, { w: 56, h: 56 }), r = null, m = /<circle cx="([-\d.]+)" cy="([-\d.]+)" r="[\d.]+" fill="rgba\(197,244,91,\.12\)"/.exec(s);
    if (m) r = { b: [+m[1], +m[1], +m[2], +m[2]], pt: true };
    else if ((m = /<path d="([^"]+)" fill="rgba\(197,244,91,\.2\)"/.exec(s) || /<path d="([^"]+)" fill="none" stroke="rgba\(197,244,91,\.3\)" stroke-width="8"/.exec(s))) {
      var n = m[1].match(/-?\d+(\.\d+)?/g).map(Number), b = [1e9, -1e9, 1e9, -1e9];
      for (var i = 0; i + 1 < n.length; i += 2) { b[0] = Math.min(b[0], n[i]); b[1] = Math.max(b[1], n[i]); b[2] = Math.min(b[2], n[i + 1]); b[3] = Math.max(b[3], n[i + 1]); }
      r = { b: b };
    } else if ((m = /<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)" fill="rgba\(197,244,91,\.13\)"/.exec(s))) r = { b: [+m[1] - +m[3], +m[1] + +m[3], +m[2] - +m[3], +m[2] + +m[3]] };
    return (LAND_GEO[spec] = r);
  }
  // свой кадр: окно карты и затемнения поверх него
  function landFrame(s, x0, z0, vw, vh) {
    var v = [x0, z0, vw, vh].map(function (n) { return n.toFixed(2); });
    return s.replace(/viewBox="[^"]*"/, 'viewBox="' + v.join(' ') + '"').replace(/<rect x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"/g, '<rect x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '"');
  }
  function landDot(p, k, r, fill) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r * k).toFixed(2) + '" fill="' + fill + '" stroke="#0e191d" stroke-width="' + (2.5 * k).toFixed(2) + '"/>'; }
  // подписи соседних областей и трёх известных городов: по ним видно, где это
  var LANDMARKS = [['region:galilee', 'Галилея'], ['region:samaria', 'Самария'], ['region:judea', 'Иудея'], ['region:perea', 'Перея'], ['region:decapolis', 'Десятиградие'], ['region:idumea', 'Идумея'], ['region:phoenicia', 'Финикия'], ['region:gaulanitis', 'Гавланитида'], ['region:syria', 'Сирия'], ['place:jerusalem', 'Иерусалим'], ['place:capernaum', 'Капернаум'], ['place:caesarea-maritima', 'Кесария']];
  function landText(x, y, k, t, size, extra) { return '<text x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" font-family="Roboto,sans-serif" font-size="' + (size * k).toFixed(2) + '" fill="#F6F8F7" stroke="#0b1518" stroke-opacity=".75" stroke-width="' + (3 * k).toFixed(2) + '" stroke-linejoin="round" style="paint-order:stroke"' + (extra || '') + '>' + esc(t) + '</text>'; }
  // names — подписи точек пути [[точка, имя]…]; skip — само место
  function landLabels(s, w, skip, pts, names) {
    var v = /viewBox="([^"]*)"/.exec(s)[1].split(' ').map(Number), k = v[2] / w, busy = [], out = '';
    var box = function (x, y, t, size) { return [x, y - size * k, x + t.length * size * 0.66 * k, y + 3 * k]; };
    var free = function (b) { return b[0] > v[0] + v[2] * 0.4 && b[2] < v[0] + v[2] * 0.985 && b[1] > v[1] + v[3] * 0.26 && b[3] < v[1] + v[3] * 0.76 && !busy.some(function (q) { return b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; }); };
    pts.forEach(function (p) { busy.push([p[0] - 15 * k, p[1] - 15 * k, p[0] + 15 * k, p[1] + 15 * k]); });
    (names || []).forEach(function (n) {
      var p = n[0], b, ok = [[11, 4], [-11 - n[1].length * 7.3, 4], [-n[1].length * 3.6, 24], [-n[1].length * 3.6, -14]].some(function (d) { b = box(p[0] + d[0] * k, p[1] + d[1] * k, n[1], 11.5); var own = busy.splice(0, pts.length), r = free(b); busy = own.concat(busy); return r; });
      if (ok) { busy.push(b); out += landText(b[0], b[3] - 3 * k, k, n[1], 11.5, ' font-weight="700"'); }
    });
    LANDMARKS.forEach(function (m) {
      if (m[0] === skip || (names || []).some(function (n) { return n[1] === m[1]; })) return;
      var a = LAND.area(m[0]), city = !!(a && a.pt), t = city ? m[1] : m[1].toUpperCase(), b; if (!a) return;
      if (city) { b = box(a.pt[0] + 7 * k, a.pt[1] + 4 * k, t, 10.5); if (!free([a.pt[0] - 4 * k, b[1], b[2], b[3]])) return; out += '<circle cx="' + a.pt[0] + '" cy="' + a.pt[1] + '" r="' + (2.8 * k).toFixed(2) + '" fill="#F6F8F7" stroke="#0b1518" stroke-width="' + (1.4 * k).toFixed(2) + '"/>' + landText(b[0], b[3] - 3 * k, k, t, 10.5, ' font-weight="500"'); }
      else { var W = t.length * 9.5 * 0.78 * k; b = [(a.b[0] + a.b[1]) / 2 - W / 2, (a.b[2] + a.b[3]) / 2 - 9 * k, (a.b[0] + a.b[1]) / 2 + W / 2, (a.b[2] + a.b[3]) / 2 + 3 * k]; if (!free(b)) return; out += landText(b[0], b[3] - 3 * k, k, t, 9.5, ' font-weight="700" letter-spacing="' + (1.1 * k).toFixed(2) + '" opacity=".82"'); }
      busy.push(b);
    });
    return out;
  }
  function landAdd(s, x) { var at = s.lastIndexOf('</svg>'); return s.slice(0, at) + x + s.slice(at); }
  // шапка: адрес превью карты (?place=… или ?route=a,b,c) → SVG-ландшафт; '' — нарисовать нечем
  function landHead(live, hh) {
    var m = /[?&](place|route)=([^&]*)/.exec(live || ''); if (!LAND || !m) return '';
    var list = m[2].split(',').map(decodeURIComponent).filter(function (x) { return LAND.has(x); }); if (!list.length) return '';
    var o = { w: Math.min(app.clientWidth || 390, 640), h: hh, light: ui.theme === 'light' };
    if (m[1] === 'place' || list.length < 2) { var one = landShared(LAND.svg(list[0], o)), oa = LAND.area(list[0]); return landAdd(one, landLabels(one, o.w, list[0], oa && oa.pt ? [oa.pt] : [])); }
    // маршрут: та же земля, путь пунктиром от начала (светлая точка) к цели (лаймовая)
    var pts = list.map(function (s) { var g = landGeo(s); return g && [+((g.b[0] + g.b[1]) / 2).toFixed(1), +((g.b[2] + g.b[3]) / 2).toFixed(1)]; }).filter(Boolean);
    if (pts.length < 2) return landShared(LAND.svg(list[0], o));
    // кадр держит целиком области, по которым идёт путь
    var ar = list.map(function (q) { return LAND.area(q); }).filter(function (a) { return a && a.b[1] - a.b[0] < 260 && a.b[3] - a.b[2] < 260; });
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }); ar.forEach(function (a) { xs.push(a.b[0], a.b[1]); ys.push(a.b[2], a.b[3]); });
    var x1 = Math.min.apply(null, xs), x2 = Math.max.apply(null, xs), y1 = Math.min.apply(null, ys), y2 = Math.max.apply(null, ys), asp = o.w / o.h;
    var vw = Math.min(720, Math.max((x2 - x1) / 0.52, (y2 - y1) / 0.78 * asp, 170)), vh = vw / asp;
    var x0 = Math.max(-385, Math.min(345 - vw, (x1 + x2) / 2 - vw * 0.7)), z0 = Math.max(-355, Math.min(375 - vh, (y1 + y2) / 2 - vh * 0.47)), k = vw / o.w;
    var d = 'M' + pts[0].join(' '); for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i]; d += 'Q' + ((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.14).toFixed(1) + ' ' + ((a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.14).toFixed(1) + ' ' + b.join(' '); }
    var way = function (col, w, dash) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; };
    var s = landFrame(landShared(LAND.svg('area:mediterranean', o)), x0, z0, vw, vh), seen = {}, over = ar.map(function (a) { if (!a.d || seen[a.d]) return ''; seen[a.d] = 1; return '<path d="' + a.d + '" fill="rgba(197,244,91,.1)" fill-rule="evenodd" stroke="rgba(255,250,230,.72)" stroke-width="1.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'; }).join('') + way('rgba(9,18,22,.7)', 6) + way('#C5F45B', 2.6, '7 6') +
      pts.map(function (p, i) { return i === 0 ? landDot(p, k, 6, '#F6F4E6') : i === pts.length - 1 ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (13 * k).toFixed(2) + '" fill="rgba(197,244,91,.22)"/>' + landDot(p, k, 7, '#C5F45B') : landDot(p, k, 3.5, '#F6F4E6'); }).join('');
    var nm = /[?&]names=([^&]*)/.exec(live), nl = nm ? decodeURIComponent(nm[1]).split('|') : [];
    if (nl.length !== pts.length) nl = list.map(function (q) { var e = mapEnt(q); return e ? ent(e).name : ''; });
    var ends = [pts.length - 1, 0].filter(function (i) { return nl[i]; }).map(function (i) { return [pts[i], nl[i]]; });
    return landAdd(s, over + landLabels(s, o.w, '', pts, ends));
  }
  // кружок места в списках: тот же кусок земли, место по центру
  function landThumb(spec) {
    if (!LAND || !spec || !LAND.has(spec)) return '';
    var light = ui.theme === 'light', key = spec + (light ? '|l' : ''); if (key in LAND_TH) return LAND_TH[key];
    var raw = LAND.svg(spec, { w: 56, h: 56, light: light }), g = landGeo(spec, raw), s = landShared(raw)
      .replace(/<defs>[\s\S]*?<\/defs>/, '').replace(/<rect [^>]*fill="url\(#[^"]+\)"\/>/g, '').replace(/<path d="[^"]*" fill="none" stroke="rgba\(246,244,230,\.22\)"[^>]*\/>/g, '').replace(/<circle [^>]*\/>/g, '');
    if (g) {
      var b = g.b, c = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2], a = LAND.area(spec), ab = a ? a.b : b, v = g.pt ? Math.min(240, Math.max(110, (ab[1] - ab[0]) * 1.1, (ab[3] - ab[2]) * 1.1)) : Math.min(560, Math.max(90, Math.max(b[1] - b[0], b[3] - b[2]) * 1.3));
      if (g.pt && v < 240) c = [Math.min(c[0] + v * 0.3, Math.max(c[0] - v * 0.3, (ab[0] + ab[1]) / 2)), Math.min(c[1] + v * 0.3, Math.max(c[1] - v * 0.3, (ab[2] + ab[3]) / 2))];
      s = landFrame(s, c[0] - v / 2, c[1] - v / 2, v, v);
      if (g.pt) { var at = s.lastIndexOf('</svg>'); s = s.slice(0, at) + landDot([b[0], b[2]], v / 56, 5.5, '#C5F45B') + s.slice(at); }
    }
    return (LAND_TH[key] = s);
  }
  // место с ландшафтом: вместо плоских картинок assets/map/*.webp — spec для land-v1.js
  var placeBlockBase = placeBlock, avatarBase = avatarOf;
  placeBlock = function (id) {
    var b = placeBlockBase(id), m = b && LAND && /[?&]place=([^&]*)/.exec(b.embed || ''), sp = m ? decodeURIComponent(m[1]) : '';
    return sp && LAND.has(sp) ? Object.assign({}, b, { land: sp, flat: '', image: null }) : b;
  };
  avatarOf = function (id, cls) {
    if (LAND && ent(id).type === 'place') { var b = placeBlock(id), s = b && b.land ? landThumb(b.land) : ''; if (s) return '<span class="av land ' + (cls || '') + '">' + s + '</span>'; }
    return avatarBase(id, cls);
  };
  // картинка рельефа готовится заранее, в простое — тогда первая шапка появляется сразу вместе с карточкой
  if (LAND) setTimeout(function () { (window.requestIdleCallback || setTimeout)(function () { landShared(LAND.svg('area:mediterranean', { w: 8, h: 8 })); }); }, 500);

  // Факты о месте: категории (когда появятся данные) или факты Путеводителя как «из Писания»
  function plFacts(id) {
    if (isM(id)) return mFacts(String(id).slice(4));
    var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; if (!f) return null;
    var items = [];
    if (f.categories) f.categories.forEach(function (c) { (c.items || []).forEach(function (x) { items.push(Object.assign({ cat: c.id }, x)); }); });
    else (f.items || []).concat(f.locked || []).forEach(function (x) { items.push({ cat: x.cat || null, title: x.title || x.question, short: x.short || '', ref: x.ref, verseId: x.verseId, source: x.source, src: x.src || 'scripture' }); });
    items.forEach(function (x) { x.cat = factDir(x); });  // в новых данных у факта есть направление (dir) — по нему знак и тон
    return items.length ? items : null;
  }
  function plHead(id, b, base, chip) {
    var e = isM(id) ? { name: pName(id), short: '' } : ent(id), h = flatHead(b.flatSvg || b.flat, b.color, chip || '', e.name, b.tagSet ? b.tagSet.type + (b.tagSet.role && b.tagSet.role.length ? ' · ' + b.tagSet.role.join(', ').toLowerCase() : '') : (b.subtitle || e.short || 'Место'), b.flatEmbed, b.backdrop, { 'предположительно': 'Место установлено предположительно', 'по преданию': 'Место известно по преданию' }[b.certainty] || '', base === '--ground' ? 300 : 240);
    if (base === '--ground') h = h.replace('var(--sheet) 100%', 'var(--ground) 100%').replace('<div class="phead"', '<div class="phead plpg"');
    var path = plPath(id, b); if (path) h = h.replace('<div style="display:flex;flex-direction:column;gap:4px"><h2', path + '<div style="display:flex;flex-direction:column;gap:4px"><h2');
    return h;
  }
  function plTiles(id, one) {
    var evs = plChron(id), le = lastEvent(evs), fs = plFacts(id), ins = plInside(id), t = [];
    var hd = function (ico, title, cnt) { return '<span class="hd"><span class="ic">' + ico + '</span><b>' + title + '</b>' + (cnt !== '' ? '<span class="c">' + cnt + I('right', 14, 'var(--accent)', 2.2) + '</span>' : '') + '</span>'; };
    if (!evs.length) {   // эпизодов у Иоанна нет: стихи, где место названо, или честная строка
      var ms = isM(id) ? [] : plMentions(id), msOpen = ms.filter(function (m) { return chOpen(chOf(m.v)); }), mb = isM(id) ? mBlock(id) : null;
      if (ms.length) t.push('<div class="ptile wide plbib">' + hd(chrIco('#5FC2C9'), 'В тексте', '') + (msOpen.length ? msOpen.slice(0, 4).map(function (m) { return '<button class="plref" data-act="goverse" data-id="' + m.v + '"><b>' + esc(ref(m.v)) + '</b>' + esc(verseCut(m.v)) + '</button>'; }).join('') : '<span class="evl">Первое упоминание — Ин ' + chOf(ms[0].v) + '. Откроется по мере чтения</span>') + '</div>');
      else if (mb && !mb.refs.length && !mb.gospel) t.push('<div class="ptile wide">' + hd(chrIco('#5FC2C9'), 'Хроника', '') + '<span class="evl">В Библии это место по имени не названо</span></div>');
      else if (!mb) t.push('<div class="ptile wide">' + hd(chrIco('#5FC2C9'), 'Хроника', '') + '<span class="evl">В Евангелии от Иоанна событий здесь нет</span></div>');
    }
    if (evs.length) {
      var who = le ? (le.participants || []).filter(function (p) { return p.indexOf('person:') === 0; }) : [];
      t.push('<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="plchron" data-p="' + esc(id) + '">' + hd(chrIco('#5FC2C9'), 'Хроника', one ? '' : 'Ин') + '<span class="bars' + (one ? ' sm' : '') + '">' + bars(id, evs) + '</span>' +
        (le && one ? '<span class="evl">' + esc(le.title) + ' · Ин ' + chOf(le.ref) + '</span>' : le ? '<span class="ev">' + (who.length && H.on('bsa.dossier') ? '<span class="stk">' + who.slice(0, 2).map(function (p) { return '<span class="sav">' + avatarOf(p, 's28') + '</span>'; }).join('') + '</span>' : '<span class="c">' + chOf(le.ref) + '</span>') + '<span><strong>' + esc(le.title) + '</strong><span class="m">Последнее прочитанное · ' + esc(rangeRef(le.ref)) + '</span></span></span>' : '<span class="evl">В прочитанных главах событий здесь пока нет</span>') + '</button>');
    }
    if (fs) {
      var byc = {}; fs.forEach(function (f) { (byc[f.cat || 'none'] = byc[f.cat || 'none'] || []).push(f); });
      var cats = Object.keys(PCAT).filter(function (c) { return byc[c]; });
      t.push('<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="plfacts" data-p="' + esc(id) + '">' + hd(I('info', 14, 'var(--lime)', 2.2), 'Факты о локации', fs.length) +
        (cats.length && !one ? '<span class="plcats">' + cats.map(function (c) { return '<span class="plc" style="--c:' + PCAT[c][1] + '">' + factPattern(c, 'sm') + '<span class="pi" style="background:' + PCAT[c][1] + '2E">' + pcIco(c, 16) + '</span><b>' + PCAT[c][0] + '</b><span class="fig">' + byc[c].map(function (f) { return '<i class="' + (f.src === 'history' ? 'h' : 's') + '" style="--c:' + PCAT[c][1] + '"></i>'; }).join('') + '</span></span>'; }).join('') + '</span><span class="plleg"><span><i class="s"></i>из Писания</span><span><i class="h"></i>из истории</span></span>' :
          '<span class="evl">' + fs.length + ' ' + plural(fs.length, 'факт', 'факта', 'фактов') + (cats.length ? ' · ' + cats.map(function (c) { return PCS[c].toLowerCase(); }).join(', ') : '') + '</span>') + '</button>');
    }
    if (isM(id) && !one) {   // объект карты: что внутри (области, города) и что о нём в Библии
      var b = mBlock(id), mi = (b.inside || []).map(function (x) { return [mapId(x[0]), x[1]]; }), mOpen = mi.filter(function (x) { return isM(x[0]) || chOpen(plFirst(x[0])); }), mMore = mi.length - mOpen.length;
      if (mi.length) t.push('<div class="ptile wide plins">' + hd(I('pin', 14, 'var(--m-place)', 2.2), b.mtype === 'unit' ? 'Области и места' : b.mtype === 'place' ? 'Внутри города' : 'Внутри области', '') + '<span class="tags">' + mOpen.map(function (x) { return plOpenTag(x[0], x[1]); }).join('') + (mMore ? '<span class="tag more">ещё ' + mMore + '</span>' : '') + '</span></div>');
      if (b.gospel || b.refs.length) t.push('<div class="ptile wide plbib">' + hd(I('book', 14, 'var(--lime)', 2.2), 'В Библии', '') + (b.gospel ? '<p class="plgos">' + esc(b.gospel) + '</p>' : '') + b.refs.map(function (r) { return '<span class="plref"><b>' + esc(r.r) + '</b>' + esc(r.t) + '</span>'; }).join('') + (b.refs.length ? '<span class="plleg">Синодальный перевод</span>' : '') + '</div>');
    }
    var insOpen = ins.filter(function (k) { return chOpen(plFirst(k)); }), insMore = ins.length - insOpen.length;
    if (ins.length && !one) t.push('<div class="ptile wide plins">' + hd(I('pin', 14, 'var(--m-place)', 2.2), placeBlock(id) && placeBlock(id).tagSet && placeBlock(id).tagSet.type === 'Город' ? 'Внутри города' : 'Внутри области', '') + '<span class="tags">' + insOpen.map(function (k) { return (ent(k).type === 'place' ? '<button class="tag" data-act="ent" data-id="' + esc(k) + '">' : '<span class="tag">') + esc(plName(k)) + (INNER_BY[k] && INNER_BY[k].certainty && INNER_BY[k].certainty !== 'точно' ? ' <i class="cert">?</i>' : '') + (ent(k).type === 'place' ? '</button>' : '</span>'); }).join('') + (insMore ? '<span class="tag more">ещё ' + insMore + '</span>' : '') + '</span></div>');
    return t.length ? '<div class="ptiles' + (one ? ' g2' : '') + '">' + t.join('') + '</div>' : '';
  }
  function plPlain(id, b, chip) { var path = plPath(id, b); return '<div class="pad plplain">' + (chip ? '<span class="chip">' + chip + '</span>' : '') + path + '<h2 style="font-size:' + nameSize(pName(id)) + 'px">' + esc(pName(id)) + '</h2><span class="role">' + esc(b.tagSet ? b.tagSet.type : b.subtitle || 'Место') + '</span>' + ({ 'предположительно': '<span class="meta">Место установлено предположительно</span>', 'по преданию': '<span class="meta">Место известно по преданию</span>' }[b.certainty] || '') + '</div>'; }
  function openPlace(id, verse, onMap) {
    var e = { name: pName(id) }, b = pBlock(id);
    var h = onMap || isM(id) ? plPlain(id, b, verse ? esc(ref(verse)) : '') : (b.land || b.flatSvg || b.flat) ? plHead(id, b, '--sheet', verse ? esc(ref(verse)) : '') :
      '<div class="pad"><span class="mono">' + esc(b.subtitle || e.short || 'Место') + '</span><h2 style="font-size:' + nameSize(e.name) + 'px">' + esc(e.name) + '</h2></div>';
    // в шторке всё то же, что на странице места; единственная кнопка — «На карте» (если открыто с самой карты, она не нужна)
    h += '<div class="pbody" data-place="' + esc(id) + '" style="padding-top:12px">' + (b.desc && b.desc !== (b.subtitle || e.short) ? '<p class="desc">' + esc(b.desc) + '</p>' + (srcNote(id) || PLNOTE) : '') + plTiles(id, false) +
      (H.on('bsa.map') && !onMap ? '<button class="btn nbtn w" data-act="page" data-id="map" data-p="' + esc(id) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button>' : '') + '</div>';
    openSheet(h, { label: e.name, x: 1, cls: onMap || isM(id) || !(b.land || b.flatSvg || b.flat) ? '' : 'hero', re: function () { openPlace(id, verse, onMap); } });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
  }
  function pagePlace(id) {
    var e = { name: pName(id) }, b = pBlock(id);
    var body = (b.land || b.flatSvg || b.flat || b.flatEmbed ? plHead(id, b, '--ground') : '<div style="height:96px"></div>' + plPlain(id, b)) + '<div class="pbody hub" style="padding-top:12px">' + (b.desc ? '<p class="desc">' + esc(b.desc) + '</p>' + (srcNote(id) || PLNOTE) : '') + plTiles(id, false) + '</div>';
    return shell(body, { right: H.on('bsa.map') ? '<button class="glass" data-act="page" data-id="map" data-p="' + esc(id) + '" aria-label="На карте">' + I('map', 20, 'currentColor', 2) + '</button>' : '' });
  }
  function pagePlChron(id) {
    var e = { name: pName(id) }, evs = plChron(id), open = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); });
    var body = pTop(id, 'Хроника', e.name);
    body += '<button class="plbook" data-act="g" data-g="plbook" aria-expanded="' + !!ui.plBook + '"><b>Евангелие от Иоанна</b>' + I(ui.plBook ? 'up' : 'down', 18, 'currentColor', 2.2) + '</button>';
    if (ui.plBook) body += '<div class="plbooks"><span class="lsub">Книги, где есть ' + esc(e.name) + '</span><button class="on" data-act="g" data-g="plbook"><b>Евангелие от Иоанна</b><span>' + evs.length + '</span></button>' + ['Евангелие от Матфея', 'Евангелие от Марка', 'Евангелие от Луки'].map(function (x) { return '<span class="off"><b>' + x + '</b><span>скоро</span></span>'; }).join('') + '</div>';
    body += '<div class="cdash"><span class="bars big">' + bars(id, evs) + '</span><span class="cnum"><span>ИН 1</span><span>5</span><span>10</span><span>15</span><span>21</span></span><span class="clg"><span><i style="background:#5FC2C9"></i>прочитано</span><span><i style="background:var(--ink)"></i>сейчас</span><span><i style="background:#3A4A51"></i>впереди</span></span></div>';
    var last = 0; body += '<div class="rail">' + open.map(function (ev) {
      var c = chOf(ev.ref), s = '';
      if (c !== last) { last = c; s += '<div class="chap' + (c === ui.ch && !H.isRead(c) ? ' now' : '') + '"><span class="c">' + c + '</span><b>Глава ' + c + (c === ui.ch && !H.isRead(c) ? ' · сейчас' : '') + '</b></div>'; }
      var who = (ev.participants || []).filter(function (p) { return p.indexOf('person:') === 0; });
      return s + '<button class="cev" data-act="goverse" data-id="' + ev.ref.split('-')[0] + '"><span class="n"><i></i></span><span class="x"><b>' + esc(ev.title) + '</b><span class="m">' + esc(rangeRef(ev.ref) + (INNER.ev[ev.id] && INNER.ev[ev.id] !== id ? ' · ' + plName(INNER.ev[ev.id]) : ev.place && ev.place !== id ? ' · ' + ent(ev.place).name : '')) + '</span>' + (who.length && H.on('bsa.dossier') ? '<span class="mini">' + who.slice(0, 5).map(function (p) { return avatarOf(p, 's22'); }).join('') + '</span>' : '') + '</span></button>';
    }).join('') + '</div>';
    var ahead = evs.length - open.length; if (ahead) body += '<div class="plahead"><b>' + ahead + '</b><span><b>' + plural(ahead, 'событие', 'события', 'событий') + ' впереди</b><span>откроются в процессе чтения</span></span></div>';
    return shell(body);
  }
  function pagePlFacts(id) {
    var e = { name: pName(id) }, all = plFacts(id) || [], src = ui.plSrc || 'all';
    var fs = all.filter(function (f) { return src === 'all' || (src === 'history' ? f.src === 'history' : f.src !== 'history'); });
    var cats = Object.keys(PCAT).filter(function (c) { return fs.some(function (f) { return f.cat === c; }); }), cat = cats.indexOf(ui.plCat) >= 0 ? ui.plCat : cats[0];
    var list = cat ? fs.filter(function (f) { return f.cat === cat; }) : fs, i = Math.max(0, Math.min(list.length - 1, ui.plFi || 0)), f = list[i];
    var body = pTop(id, 'Факты о локации', e.name) + '<button class="plsrc" data-act="g" data-g="plsrc"><i class="s"></i><i class="h"></i><b>' + { all: 'Всё вместе', scripture: 'Из Писания', history: 'Из истории' }[src] + '</b><span>· сменить</span>' + I('down', 14, 'currentColor', 2) + '</button>';
    if (cats.length) body += '<div class="pltabs' + (cats.length > 4 ? ' six' : '') + '">' + cats.map(function (c) { var n = fs.filter(function (f) { return f.cat === c; }).length; return '<button class="' + (c === cat ? 'on' : '') + '" style="--c:' + PCAT[c][1] + '" data-act="g" data-g="plcat" data-id="' + c + '" aria-label="' + PCAT[c][0] + ', ' + n + '">' + pcIco(c, 18) + '<b>' + PCS[c] + '</b><i>' + n + '</i></button>'; }).join('') + '</div>';
    if (!f) return shell(body + '<div class="empty">Фактов пока нет</div>');
    var col = (PCAT[f.cat] || ['Факт', '#8FA3AB'])[1];
    body += '<div class="plfact" id="plfact" style="--c:' + col + '">' + factPattern(f.cat, 'big') + '<div class="plfh"><span class="pi">' + (f.cat ? pcIco(f.cat, 20, col) : I('info', 18, col, 2)) + '</span><span><span class="glab" style="color:' + col + '">' + esc((PCAT[f.cat] || ['Факт'])[0]) + '</span><span class="plsr"><i class="' + (f.src === 'history' ? 'h' : 's') + '"></i>' + (f.src === 'history' ? 'Факт из истории' : 'Факт из Писания') + '</span></span></div>' +
      '<b class="plft">' + esc(f.title) + '</b>' + (f.short ? '<p class="plfs">' + lr(esc(f.short)) + '</p>' : '') + (f.verseId ? '<button class="plfr" data-act="goverse" data-id="' + f.verseId + '"><i class="s"></i>' + esc(f.ref || rangeRef(f.verseId)) + ' · открыть в тексте ›</button>' : f.ref ? '<span class="plfr"><i class="s"></i>' + lr(esc(f.ref)) + '</span>' : f.source ? '<button class="plfr" data-act="toast" data-msg="' + esc('Источник: ' + f.source) + '"><i class="h" style="border:1.4px solid currentColor;border-radius:50%;box-sizing:border-box"></i>' + esc(f.source) + ' · об источнике ›</button>' : '') + '</div>';
    body += '<div class="plnav"><button data-act="g" data-g="plfi" data-id="' + (i - 1) + '"' + (i ? '' : ' disabled') + ' aria-label="Предыдущий факт">' + I('left', 18, 'currentColor', 2) + '</button><span><b>Факт ' + (i + 1) + ' из ' + list.length + '</b><span class="dots">' + list.map(function (x, k) { return '<i class="' + (k === i ? 'on' : '') + '" style="--c:' + col + '"></i>'; }).join('') + '</span></span><button data-act="g" data-g="plfi" data-id="' + (i + 1) + '"' + (i < list.length - 1 ? '' : ' disabled') + ' aria-label="Следующий факт">' + I('right', 18, 'currentColor', 2) + '</button></div>';
    return shell(body);
  }
  function plSwipe() {
    var c = document.getElementById('plfact'); if (!c) return; var x0 = null;
    c.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    c.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { ui.plFi = (ui.plFi || 0) + (dx < 0 ? 1 : -1); render(); } });
  }
  function plSrcSheet() {
    var opts = [['scripture', 'Из Писания', 'Только то, что сказано в Библии, со стихом'], ['history', 'Из истории', 'Что известно из историков и археологии'], ['all', 'Всё вместе', 'Оба вида фактов, с пометкой источника']];
    openSheet('<div class="pad"><h2 style="font-size:22px">Какие факты показывать</h2>' + opts.map(function (o) { return '<button class="setrow" data-act="g" data-g="plsrcset" data-id="' + o[0] + '" style="flex-direction:column;align-items:flex-start;gap:2px"><b>' + o[1] + ((ui.plSrc || 'all') === o[0] ? ' ✓' : '') + '</b><span class="meta">' + o[2] + '</span></button>'; }).join('') + '</div>', { label: 'Факты' });
  }

