  /* ---------- Карточка места (холст PAVMYJrmToQZEcrn9cTTJy, place-card-brief.md «ИТОГ») ---------- */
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
  // Схема объекта карты для шапки листа и страницы: тот же приём, что у готовых картинок мест (assets/map/flat), но рисуется из контуров карты
  var mapContWait = null, mapSvgN = 0;
  function mapContours(cb) {   // контуры (50 КБ) грузятся один раз; true — уже есть
    if (window.BSA_CONTOURS) return true;
    if (!mapContWait) {
      mapContWait = []; var s = document.createElement('script'); s.src = 'map/data/contours-cabdc49d.js';
      s.onload = s.onerror = function () { mapContWait.splice(0).forEach(function (f) { f(); }); };
      document.head.appendChild(s);
    }
    if (cb) mapContWait.push(cb); return false;
  }
  function mapScheme(c) {
    var C = window.BSA_CONTOURS; if (!C || c.x == null || c.y == null) return '';
    var own = {}, area = c.type === 'unit' || c.type === 'region', box = [1e9, -1e9, 1e9, -1e9];
    (c.ids || []).forEach(function (i) { if (C.regions[i]) own[i] = 1; });
    if (area) Object.keys(own).forEach(function (i) { C.regions[i].forEach(function (r) { for (var j = 0; j < r.length; j += 2) { box[0] = Math.min(box[0], r[j]); box[1] = Math.max(box[1], r[j]); box[2] = Math.min(box[2], r[j + 1]); box[3] = Math.max(box[3], r[j + 1]); } }); });
    if (box[0] > box[1]) box = [c.x, c.x, -c.y, -c.y];
    var k = area ? Math.min(2.2, 180 / Math.max(box[1] - box[0], box[3] - box[2], 1)) : 3, tx = 196 - (box[0] + box[1]) / 2 * k, ty = 128 - (box[2] + box[3]) / 2 * k, n = ++mapSvgN;
    function d(rings) { return rings.map(function (r) { var o = ''; for (var j = 0; j < r.length; j += 2) o += (j ? 'L' : 'M') + (r[j] * k + tx).toFixed(1) + ' ' + (r[j + 1] * k + ty).toFixed(1); return o + 'Z'; }).join(''); }
    var out = '<svg viewBox="0 0 300 240" aria-hidden="true"><defs><radialGradient id="msg' + n + '" gradientUnits="userSpaceOnUse" cx="190" cy="128" r="165"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="msm' + n + '" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="240"><rect width="300" height="240" fill="url(#msg' + n + ')"/></mask></defs><g mask="url(#msm' + n + ')" stroke-linejoin="round">' +
      '<path d="' + d(C.coast) + '" fill="rgba(10,18,22,.34)" fill-rule="evenodd" stroke="rgba(214,232,236,.55)" stroke-width="1.2"/>';
    Object.keys(C.regions).forEach(function (i) { if (!own[i]) out += '<path d="' + d(C.regions[i]) + '" fill="none" stroke="rgba(232,240,240,.3)" stroke-width="1"/>'; });
    Object.keys(own).forEach(function (i) { out += '<path d="' + d(C.regions[i]) + '" fill="rgba(242,246,248,' + (area ? '.2' : '.1') + ')" fill-rule="evenodd" stroke="rgba(240,248,232,' + (area ? '.92' : '.6') + ')" stroke-width="' + (area ? 2.4 : 1.6) + '"/>'; });
    out += '<path d="' + d(C.lakes) + '" fill="#2f6178" stroke="rgba(190,228,240,.7)" stroke-width="1"/>';
    (c.jordan || []).forEach(function (r) { var o = ''; for (var j = 0; j < r.length; j += 2) o += (j ? 'L' : 'M') + (r[j] * k + tx).toFixed(1) + ' ' + (r[j + 1] * k + ty).toFixed(1); out += '<path d="' + o + '" fill="none" stroke="#6FD0EA" stroke-width="1.6" opacity=".85"/>'; });
    if (!area) { var x = (c.x * k + tx).toFixed(1), y = (-c.y * k + ty).toFixed(1); out += '<g fill="none" stroke="#C5F45B"><circle cx="' + x + '" cy="' + y + '" r="19" opacity=".35" stroke-width="1.5"/><circle cx="' + x + '" cy="' + y + '" r="12" opacity=".65" stroke-width="1.5"/></g><circle cx="' + x + '" cy="' + y + '" r="6.5" fill="#C5F45B" stroke="#10181B" stroke-width="3"/>'; }
    return out + '</g>' + mapNames(c, area, k, tx, ty) + '</svg>';
  }
  // Подписи на схеме: вода, соседние города и области — только то, что помещается справа от имени и не налезает друг на друга
  function mapNames(c, area, k, tx, ty) {
    var taken = [], out = '', x0 = 150, x1 = 294, y0 = 40, y1 = 222;
    if (!area) taken.push([c.x * k + tx - 9, -c.y * k + ty - 9, c.x * k + tx + 9, -c.y * k + ty + 9]);
    function put(text, px, py, size, fill, italic, dot) {
      var w = text.length * size * 0.56, h = size + 2;
      var spots = dot ? [[px + 6, py - h / 2], [px - 6 - w, py - h / 2], [px - w / 2, py - h - 5], [px - w / 2, py + 5]] : [[px - w / 2, py - h / 2]];
      for (var i = 0; i < spots.length; i++) {
        var a = spots[i][0], b = spots[i][1], r = [a - 3, b - 2, a + w + 3, b + h + 2];
        if (r[0] < x0 || r[2] > x1 || r[1] < y0 || r[3] > y1 || taken.some(function (q) { return r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]; })) continue;
        taken.push(r); if (dot) { taken.push([px - 4, py - 4, px + 4, py + 4]); out += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="2.6" fill="#F2F6F8"/>'; }
        out += '<text x="' + (a + w / 2).toFixed(1) + '" y="' + (b + size * 0.92).toFixed(1) + '" text-anchor="middle" font-family="Roboto,sans-serif" font-size="' + size + '"' + (italic ? ' font-style="italic"' : ' font-weight="700"') + ' fill="' + fill + '" stroke="rgba(14,24,28,.75)" stroke-width="2.6" paint-order="stroke">' + esc(text) + '</text>';
        return true;
      }
      return false;
    }
    var all = Object.keys(MOBJ).map(function (key) { return [key, MOBJ[key]]; }).filter(function (q) { return q[1] && q[1].x != null && q[1].y != null && q[1].name !== c.name; });
    function far(o) { return Math.hypot(o.x - c.x, o.y - c.y); }
    all.filter(function (q) { return /^area:(galilee-sea|dead-sea)$/.test(q[0]); }).forEach(function (q) { put(q[1].name, q[1].x * k + tx, -q[1].y * k + ty, 11, '#CDEBF5', true); });
    if (c.jordan && c.jordan.length) {
      var pts = []; c.jordan.forEach(function (r) { for (var j = 0; j < r.length; j += 2) pts.push([r[j] * k + tx, r[j + 1] * k + ty]); });
      pts = pts.filter(function (p) { return p[0] > x0 + 20 && p[0] < x1 - 40 && p[1] > y0 + 10 && p[1] < y1 - 10; });
      if (pts.length) { var m = pts[pts.length >> 1]; put('Иордан', m[0] + 22, m[1], 11, '#AFE6F6', true); }
    }
    var places = all.filter(function (q) { return q[0].indexOf('place:') === 0 && (!area || (c.ids || []).some(function (i) { return (q[1].ids || []).indexOf(i) >= 0; })); })
      .map(function (q) { return q[1]; }).sort(function (a, b) { return (a.kindOf === 'Селение') - (b.kindOf === 'Селение') || far(a) - far(b); });
    var n = 0; places.some(function (o) { if (put(o.name, o.x * k + tx, -o.y * k + ty, 11, '#EAF1F2', false, true)) n++; return n >= 3; });
    var m2 = 0; all.filter(function (q) { return q[0].indexOf('region:') === 0 && !(c.ids || []).some(function (i) { return (q[1].ids || []).indexOf(i) >= 0; }); })
      .map(function (q) { return q[1]; }).sort(function (a, b) { return far(a) - far(b); }).some(function (o) { if (put(o.short || o.name, o.x * k + tx, -o.y * k + ty, 10, 'rgba(226,236,238,.82)')) m2++; return m2 >= 2; });
    return out;
  }
  function mBlock(id) {
    var key = String(id).slice(4), c = MOBJ[key] || {};
    return { flatSvg: mapScheme(c), desc: c.desc || '', sub: c.sub || '', region: c.region || '', certainty: c.certainty || '', color: mCol(c.color), subtitle: c.kind || 'Место на карте', tagSet: c.tags || (c.kind ? { type: c.kind } : null),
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
  function mFacts(key) { var a = (window.BSA_PLACE_FACTS || {})[key]; return a && a.length ? a.map(function (x) { return { dir: x.dir, cat: x.cat, certainty: x.certainty, title: x.text, short: x.note || '', ref: x.label || '', verseId: /^JHN\.\d+\.\d+/.test(x.ref || '') ? x.ref.split('-')[0] : null, source: x.source, src: x.src === 'history' ? 'history' : 'scripture' }; }) : null; }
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
  // Хроника: события и сцены (ENT.scenes — то, что происходит там, где нет отдельного события), по порядку текста
  function plChron(id) {
    var ev = plEvents(id), sc = plAt(id, ENT.scenes || []).map(function (s) { return { id: s.id, ref: s.ref, place: s.place, participants: s.participants || [], title: s.title || s.text || verseCut(s.ref.split('-')[0]) }; });
    return ev.concat(sc).sort(function (a, b) { return vKey(a.ref) - vKey(b.ref); });
  }
  function verseCut(vid) { var t = verseQuote(vid, true).slice(1, -1); return t.length > 110 ? '«' + t.slice(0, 108).replace(/\s+\S*$/, '') + '…»' : '«' + t + '»'; }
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
  // Факты о месте: категории (когда появятся данные) или факты Путеводителя как «из Писания»
  function plFacts(id) {
    if (isM(id)) return mFacts(String(id).slice(4));
    var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; if (!f) return null;
    var items = [];
    if (f.categories) f.categories.forEach(function (c) { (c.items || []).forEach(function (x) { items.push(Object.assign({ cat: c.id }, x)); }); });
    else (f.items || []).concat(f.locked || []).forEach(function (x) { items.push({ cat: x.cat || null, title: x.title || x.question, short: x.short || '', ref: x.ref, verseId: x.verseId, source: x.source, src: x.src || 'scripture' }); });
    return items.length ? items : null;
  }
  function plHead(id, b, base, chip, still) {
    var e = isM(id) ? { name: pName(id), short: '' } : ent(id), h = flatHead(b.flatSvg || b.flat, b.color, chip || '', e.name, b.tagSet ? b.tagSet.type + (b.tagSet.role && b.tagSet.role.length ? ' · ' + b.tagSet.role.join(', ').toLowerCase() : '') : (b.subtitle || e.short || 'Место'), still ? null : b.flatEmbed, b.backdrop, { 'предположительно': 'Место установлено предположительно', 'по преданию': 'Место известно по преданию' }[b.certainty] || '');
    h = h.replace(' 58%,var(--sheet) 100%', ' 74%,var(--sheet) 100%');   // текст шапки не попадает на светлый край градиента
    h = h.replace('<div class="phead"', '<div class="phead plh"');   // шапка места растёт вместе с длинным именем и путём
    if (base === '--ground') h = h.replace('var(--sheet) 100%', 'var(--ground) 100%').replace('<div class="phead plh"', '<div class="phead plh plpg"');
    var path = plPath(id, b); if (path) h = h.replace('<div style="display:flex;flex-direction:column;gap:4px"><h2', path + '<div style="display:flex;flex-direction:column;gap:4px"><h2');
    return h;
  }
  function plSec(title, count, body, cls) { return body ? '<section class="plsec' + (cls ? ' ' + cls : '') + '"><h3>' + title + (count ? '<span>' + count + '</span>' : '') + '</h3>' + body + '</section>' : ''; }
  // Хроника объекта карты без эпизодов у Иоанна: где место названо в Библии, по порядку книг; не названо — так и сказано
  function plRefs(id, short) {
    var b = mBlock(id), n = b.refs.length, refs = short ? b.refs.slice(0, 2) : b.refs;
    if (!n && !b.gospel) return plSec('Хроника', '', '<p class="meta plnone">В Библии это место по имени не названо — эпизодов нет.</p>');
    var john = b.refs.some(function (r) { return /^Ин\b|^Ин\./.test(r.r); });
    return plSec('Хроника', n ? n + ' ' + plural(n, 'место', 'места', 'мест') + ' в Библии' : '',
      (b.gospel ? '<p class="plgos">' + lr(esc(b.gospel)) + '</p>' : john ? '' : '<p class="meta plnone">В Евангелии от Иоанна здесь эпизодов нет — вот что о месте в других книгах.</p>') +
      (refs.length ? '<ol class="pltl">' + refs.map(function (r) { return '<li><b>' + lr(esc(r.r)) + '</b><span>' + esc(r.t) + '</span></li>'; }).join('') + '</ol><p class="plleg">Синодальный перевод' + (short && n > 2 ? ' · все ' + n + ' — по кнопке «Подробнее»' : '') + '</p>' : ''));
  }
  // Хроника в карточке: есть события — полоса глав и последнее прочитанное; только названо — стихи строками
  function plChronBlock(id, short) {
    var evs = plChron(id), le = lastEvent(evs);
    if (evs.length) {
      var who = le && H.on('bsa.dossier') ? (le.participants || []).filter(function (p) { return p.indexOf('person:') === 0; }).slice(0, 3) : [];
      return plSec('Хроника', evs.length + ' ' + plural(evs.length, 'эпизод', 'эпизода', 'эпизодов'),
        '<button class="plchr" data-act="page" data-id="plchron" data-p="' + esc(id) + '"><span class="bars">' + bars(id, evs) + '</span>' +
        (le ? '<span class="ev"><span class="c">' + chOf(le.ref) + '</span><span class="t"><b>' + esc(le.title) + '</b><small>' + (H.isRead(chOf(le.ref)) ? 'Последнее прочитанное' : 'В этой главе') + ' · ' + esc(rangeRef(le.ref)) + '</small></span>' + (who.length ? '<span class="stk">' + who.map(function (p) { return '<span class="sav">' + avatarOf(p, 's28') + '</span>'; }).join('') + '</span>' : '') + I('right', 16, 'var(--meta)', 2.2) + '</span>' :
          '<span class="ev"><span class="c">' + I('lock', 16, 'currentColor', 2) + '</span><span class="t"><b>Всё ещё впереди</b><small>Эпизоды откроются по мере чтения</small></span>' + I('right', 16, 'var(--meta)', 2.2) + '</span>') + '</button>');
    }
    if (isM(id)) return plRefs(id, short);
    var ms = plMentions(id), open = ms.filter(function (m) { return chOpen(chOf(m.v)); });
    if (!ms.length) return '';
    return plSec('В тексте', ms.length + ' ' + plural(ms.length, 'упоминание', 'упоминания', 'упоминаний'),
      open.length ? '<div class="plrows">' + open.slice(0, 4).map(function (m) { return '<button class="plrow" data-act="goverse" data-id="' + m.v + '"><b>' + esc(ref(m.v)) + '</b><span>' + esc(verseCut(m.v)) + '</span></button>'; }).join('') + '</div>' :
        '<p class="meta plnone">Первое упоминание — в Ин ' + chOf(ms[0].v) + '. Откроется по мере чтения.</p>');
  }
  // Что сказано в Библии об объекте карты (стихи с карты) — когда хроника занята эпизодами из Ин; иначе эти стихи и есть хроника
  function plBible(id, short) {
    if (!isM(id) || !plChron(id).length) return '';
    var b = mBlock(id), refs = short ? b.refs.slice(0, 2) : b.refs;
    if (!b.gospel && !refs.length) return '';
    return plSec('В Библии', '', (b.gospel ? '<p class="plgos">' + lr(esc(b.gospel)) + '</p>' : '') + (refs.length ? '<div class="plrows">' + refs.map(function (r) { return '<div class="plrow"><b>' + lr(esc(r.r)) + '</b><span>' + esc(r.t) + '</span></div>'; }).join('') + '</div><p class="plleg">Синодальный перевод</p>' : ''));
  }
  function plFactsBlock(id, rail) {
    var fs = plFacts(id); if (!fs) return '';
    return plSec('Факты о месте', fs.length, factFilter(fs, { rail: rail, seed: id, tags: pBlock(id).tagSet }), 'fx');
  }
  function plInsideBlock(id) {
    if (isM(id)) {
      var b = mBlock(id), mi = (b.inside || []).map(function (x) { return [mapId(x[0]), x[1]]; }), mOpen = mi.filter(function (x) { return isM(x[0]) || chOpen(plFirst(x[0])); }), mMore = mi.length - mOpen.length;
      return mi.length ? plSec(b.mtype === 'unit' ? 'Области и места' : b.mtype === 'place' ? 'Внутри города' : 'Внутри области', mi.length, '<div class="tags">' + mOpen.map(function (x) { return plOpenTag(x[0], x[1]); }).join('') + (mMore ? '<span class="tag more">ещё ' + mMore + '</span>' : '') + '</div>', 'plins') : '';
    }
    var ins = plInside(id), insOpen = ins.filter(function (k) { return chOpen(plFirst(k)); }), insMore = ins.length - insOpen.length;
    return ins.length ? plSec(placeBlock(id) && placeBlock(id).tagSet && placeBlock(id).tagSet.type === 'Город' ? 'Внутри города' : 'Внутри области', ins.length, '<div class="tags">' + insOpen.map(function (k) { return (ent(k).type === 'place' ? '<button class="tag" data-act="ent" data-id="' + esc(k) + '">' : '<span class="tag">') + esc(plName(k)) + (INNER_BY[k] && INNER_BY[k].certainty && INNER_BY[k].certainty !== 'точно' ? ' <i class="cert">?</i>' : '') + (ent(k).type === 'place' ? '</button>' : '</span>'); }).join('') + (insMore ? '<span class="tag more">ещё ' + insMore + '</span>' : '') + '</div>', 'plins') : '';
  }
  // Шапка без картинки (объект карты): полоса цвета государства с карты, имя и тип
  function plPlain(id, b, chip) {
    var path = plPath(id, b), c = mCol(b.color) || ['#24383F', '#1B2D34'];
    return '<div class="plplain" style="--c0:' + c[0] + ';--c1:' + c[1] + '">' + (chip ? '<span class="chip">' + chip + '</span>' : '') + path + '<h2 style="font-size:' + nameSize(pName(id)) + 'px">' + esc(pName(id)) + '</h2><span class="role">' + esc(b.tagSet ? b.tagSet.type : b.subtitle || 'Место') + '</span>' + ({ 'предположительно': '<span class="cert">Место установлено предположительно</span>', 'по преданию': '<span class="cert">Место известно по преданию</span>' }[b.certainty] || '') + '</div>';
  }
  function plDesc(id, b) { var e = isM(id) ? { short: '' } : ent(id); return b.desc && b.desc !== (b.subtitle || e.short) ? '<p class="desc">' + lr(esc(b.desc)) + '</p>' + (srcNote(id) || PLNOTE) : ''; }
  // Строка для карты: чем место важно в этой главе — из событий и сцен главы; выдуманного нет
  function mapLine(spec, name, n) {
    var k = mapEnt(spec) || placeByName(name); if (!k) return '';
    var here = plChron(k).filter(function (ev) { return chOf(ev.ref) === n; });
    var ev = here.filter(function (x) { return x.title && x.title.charAt(0) !== '«'; })[0] || here[0];
    if (ev) return ev.title;
    var m = plMentions(k).filter(function (x) { return chOf(x.v) === n; })[0];
    return m ? 'Названо в тексте: ' + ref(m.v) : '';
  }
  function mapFrame() { return document.querySelector('.maphost > iframe'); }
  // Место нажали на самой карте, а в читаемой главе его нет: под именем — первый открытый эпизод Иоанна с этим местом (без спойлеров и без выдумок)
  function mapWhy(spec) {
    var k = mapEnt(spec); if (!k) return '';
    if (mapLine(spec, '', ui.ch)) return mapLine(spec, '', ui.ch);
    var ev = plChron(k).filter(function (x) { return chOpen(chOf(x.ref)) && x.title && x.title.charAt(0) !== '«'; })[0];
    return ev ? 'Ин ' + chOf(ev.ref) + ': ' + ev.title : '';
  }
  window.addEventListener('message', function (e) {
    var d = e.data || {}, fr = mapFrame(); if (d.type !== 'bsa-map-pick' || !d.key || !fr || e.source !== fr.contentWindow) return;
    var t = mapWhy(d.key); if (t) fr.contentWindow.postMessage({ bsaMapApp: { why: { key: d.key, text: t } } }, '*');
  });
  window.addEventListener('message', function (e) {
    var d = e.data || {}, fr = mapFrame(); if (d.type !== 'bsa-map-lines' || !fr || e.source !== fr.contentWindow) return;
    var out = {}; (d.places || []).forEach(function (p) { var t = mapLine(p[0], p[1], d.ch); if (t) out[p[0]] = t; });
    fr.contentWindow.postMessage({ bsaMapApp: { lines: out } }, '*');
  });
  // Лист поверх живой карты: карта прячет свою маленькую карточку, пока он открыт (на планшете они были рядом)
  var mapSheetSeen = null;
  function mapSheetWatch() {
    var fr = mapFrame(); if (!fr || !fr.contentWindow) return;
    function tell() {
      var sh = app.querySelector(':scope > .layer .sheet:not(.out)'), on = !!sh;
      // на широком экране лист стоит сбоку: карта отодвигает выбранное в свободную часть
      var cover = sh && sh.offsetWidth < app.offsetWidth * 0.8 ? sh.offsetWidth : 0;
      fr.contentWindow.postMessage({ bsaMapApp: { sheet: on, cover: cover } }, '*');
      if (!on && mapSheetSeen) { mapSheetSeen.disconnect(); mapSheetSeen = null; }
    }
    if (!mapSheetSeen) { mapSheetSeen = new MutationObserver(tell); mapSheetSeen.observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }
    tell();
  }
  function openPlace(id, verse, onMap) {
    var e = { name: pName(id) }, b = pBlock(id);
    // лист открыт с карты: в шапке — схема из тех же контуров, с соседними городами и рекой, а не готовая картинка без подписей
    if (onMap) { var mk = Object.keys(MOBJ).filter(function (k) { return mapId(k) === id; })[0], sc = mk && mapScheme(MOBJ[mk]); if (sc) b = Object.assign({}, b, { flatSvg: sc }); }
    var pic = b.flatSvg || b.flat;
    var h = pic ? plHead(id, b, '--sheet', verse ? esc(ref(verse)) : '', onMap || isM(id)) : plPlain(id, b, verse ? esc(ref(verse)) : '');
    var canMap = H.on('bsa.map') && !onMap;
    h += '<div class="pbody plbody">' + plDesc(id, b) + plFactsBlock(id, true) + plChronBlock(id, true) + plBible(id, true) +
      '<div class="plact">' + (canMap ? '<button class="btn quiet" data-act="page" data-id="map" data-p="' + esc(id) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button>' : '') + '<button class="btn" data-act="page" data-id="place" data-p="' + esc(id) + '">Подробнее</button></div></div>';
    openSheet(h, { label: e.name, x: 1, cls: pic ? 'hero' : 'hero plm', re: function () { openPlace(id, verse, onMap); } });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
    if (onMap) mapSheetWatch();
  }
  function pagePlace(id) {
    var b = pBlock(id), pic = b.flatSvg || b.flat || b.flatEmbed;
    var body = (pic ? plHead(id, b, '--ground') : plPlain(id, b)) + '<div class="pbody hub plbody">' + plDesc(id, b) +
      (H.on('bsa.map') ? '<button class="btn w" data-act="page" data-id="map" data-p="' + esc(id) + '">' + I('map', 18, 'currentColor', 2) + 'Показать на карте</button>' : '') +
      plFactsBlock(id) + plChronBlock(id) + plInsideBlock(id) + plBible(id) + '</div>';
    return shell(body);
  }
  function pagePlChron(id) {
    var e = { name: pName(id) }, evs = plChron(id), open = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); });
    var body = pTop(id, 'Хроника', e.name);
    body += '<button class="plbook" data-act="g" data-g="plbook" aria-expanded="' + !!ui.plBook + '"><b>Евангелие от Иоанна</b>' + I(ui.plBook ? 'up' : 'down', 18, 'currentColor', 2.2) + '</button>';
    if (ui.plBook) body += '<div class="plbooks"><span class="lsub">Книги, где есть ' + esc(e.name) + '</span><button class="on" data-act="g" data-g="plbook"><b>Евангелие от Иоанна</b><span>' + evs.length + '</span></button>' + ['Евангелие от Матфея', 'Евангелие от Марка', 'Евангелие от Луки'].map(function (x) { return '<span class="off"><b>' + x + '</b><span>скоро</span></span>'; }).join('') + '</div>';
    body += '<div class="cdash"><span class="bars big">' + bars(id, evs) + '</span><span class="cnum"><span>Ин 1</span><span>5</span><span>10</span><span>15</span><span>21</span></span><span class="clg"><span><i style="background:#5FC2C9"></i>прочитано</span><span><i style="background:var(--ink)"></i>сейчас</span><span><i style="background:#3A4A51"></i>впереди</span></span></div>';
    var last = 0; body += '<div class="rail">' + open.map(function (ev) {
      var c = chOf(ev.ref), s = '';
      if (c !== last) { last = c; s += '<div class="chap' + (c === ui.ch && !H.isRead(c) ? ' now' : '') + '"><span class="c">' + c + '</span><b>Глава ' + c + (c === ui.ch && !H.isRead(c) ? ' · сейчас' : '') + '</b></div>'; }
      var who = (ev.participants || []).filter(function (p) { return p.indexOf('person:') === 0; });
      return s + '<button class="cev" data-act="goverse" data-id="' + ev.ref.split('-')[0] + '"><span class="n"><i></i></span><span class="x"><b>' + esc(ev.title) + '</b><span class="m">' + esc(rangeRef(ev.ref) + (INNER.ev[ev.id] && INNER.ev[ev.id] !== id ? ' · ' + plName(INNER.ev[ev.id]) : ev.place && ev.place !== id ? ' · ' + ent(ev.place).name : '')) + '</span>' + (who.length && H.on('bsa.dossier') ? '<span class="mini">' + who.slice(0, 5).map(function (p) { return avatarOf(p, 's22'); }).join('') + '</span>' : '') + '</span></button>';
    }).join('') + '</div>';
    var ahead = evs.length - open.length; if (ahead) body += '<div class="plahead"><b>' + ahead + '</b><span><b>' + plural(ahead, 'эпизод', 'эпизода', 'эпизодов') + ' впереди</b><span>откроются в процессе чтения</span></span></div>';
    return shell(body);
  }
  function pagePlFacts(id) {
    var e = { name: pName(id) }, all = plFacts(id) || [];
    return shell(pTop(id, 'Факты о месте', e.name) + (all.length ? '<div class="plfx">' + factFilter(all, { seed: id, tags: pBlock(id).tagSet }) + '</div>' : '<div class="empty">Фактов пока нет</div>'));
  }
  function plSwipe() {}      // листания по одной карточке больше нет (вызовы остались в 01 и 11)
  function plSrcSheet() {}
