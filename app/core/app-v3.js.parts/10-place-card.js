  /* ---------- Карточка места (холст PAVMYJrmToQZEcrn9cTTJy, place-card-brief.md «ИТОГ») ---------- */
  var PCAT = { power: ['Власть и политика', '#A596E0'], faith: ['Вера и обычаи', '#D9AE5E'], life: ['Занятия и быт', '#D08A6E'], nature: ['Природа и климат', '#7DBB93'] };
  var PCS = { power: 'Власть', faith: 'Вера', life: 'Быт', nature: 'Природа' };
  var PCI = { power: '<path d="M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3 10h18L12 4z"/>', faith: '<path d="M12 3c2 2.5 3 4.5 3 6.5a3 3 0 0 1-6 0C9 7.5 10 5.5 12 3z"/><path d="M7 15h10l-1.5 6h-7z"/>', life: '<path d="M9 3h6M10 3v3c-3 1.5-4.5 4.5-4 8 .5 4 3 7 6 7s5.5-3 6-7c.5-3.5-1-6.5-4-8V3"/>', nature: '<path d="M5 20c0-9 6-15 15-15-.5 9-6 15-15 15z"/><path d="M5 20l9-9"/>' };
  function pcIco(c, sz, col) { return I('x', sz, col || PCAT[c][1], 2).replace('</svg>', (PCI[c] || '') + '</svg>'); }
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
  function mFacts(key) { var a = (window.BSA_PLACE_FACTS || {})[key]; return a && a.length ? a.map(function (x) { return { cat: x.cat, dir: x.dir, title: x.text, short: x.note || '', ref: x.label || '', verseId: /^JHN\.\d+\.\d+/.test(x.ref || '') ? x.ref.split('-')[0] : null, source: x.source, src: x.src === 'history' ? 'history' : 'scripture' }; }) : null; }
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
  // События места: само место или места его области. Хроника = события (events) и сцены места (scenes: что здесь происходит или говорится)
  var CHRON = null;
  function chronAll() { var vk = function (e) { return chOf(e.ref) * 1000 + vOf(e.ref); }; return CHRON || (CHRON = (ENT.events || []).concat(ENT.scenes || []).sort(function (a, b) { return vk(a) - vk(b); })); }
  function plEvents(id) {
    if (isM(id)) { var set = {}; mEntIn(id).forEach(function (k) { set[k] = 1; plInside(k).forEach(function (q) { set[q] = 1; }); }); return chronAll().filter(function (ev) { return set[ev.place] || set[INNER.ev[ev.id]]; }); }
    var inside = {}; plInside(id).forEach(function (k) { inside[k] = 1; });
    return chronAll().filter(function (ev) { return ev.place === id || inside[ev.place] || inside[INNER.ev[ev.id]] || INNER.ev[ev.id] === id; });
  }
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
  function plHead(id, b, base, chip) {
    var e = isM(id) ? { name: pName(id), short: '' } : ent(id), h = flatHead(b.flatSvg || b.flat, b.color, chip || '', e.name, b.tagSet ? b.tagSet.type + (b.tagSet.role && b.tagSet.role.length ? ' · ' + b.tagSet.role.join(', ').toLowerCase() : '') : (b.subtitle || e.short || 'Место'), b.flatEmbed, b.backdrop, { 'предположительно': 'Место установлено предположительно', 'по преданию': 'Место известно по преданию' }[b.certainty] || '');
    if (base === '--ground') h = h.replace('var(--sheet) 100%', 'var(--ground) 100%').replace('<div class="phead"', '<div class="phead plpg"');
    var path = plPath(id, b); if (path) h = h.replace('<div style="display:flex;flex-direction:column;gap:4px"><h2', path + '<div style="display:flex;flex-direction:column;gap:4px"><h2');
    return h;
  }
  function plTiles(id, one, prev) {
    var evs = plEvents(id), le = lastEvent(evs), fs = plFacts(id), ins = plInside(id), t = [];
    var hd = function (ico, title, cnt) { return '<span class="hd"><span class="ic">' + ico + '</span><b>' + title + '</b>' + (cnt !== '' ? '<span class="c">' + cnt + I('right', 14, 'var(--accent)', 2.2) + '</span>' : '') + '</span>'; };
    if (!evs.length && prev) t.push('<div class="ptile wide">' + hd(chrIco('#5FC2C9'), 'Хроника', '') + '<span class="evl">В прочитанных главах событий здесь нет</span></div>');
    if (evs.length) {
      var who = le ? (le.participants || []).filter(function (p) { return p.indexOf('person:') === 0; }) : [];
      t.push('<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="plchron" data-p="' + esc(id) + '">' + hd(chrIco('#5FC2C9'), 'Хроника', one ? '' : 'Ин') + '<span class="bars' + (one ? ' sm' : '') + '">' + bars(id, evs) + '</span>' +
        (le && one ? '<span class="evl">' + esc(le.title) + ' · Ин ' + chOf(le.ref) + '</span>' : le ? '<span class="ev">' + (who.length && H.on('bsa.dossier') ? '<span class="stk">' + who.slice(0, 2).map(function (p) { return '<span class="sav">' + avatarOf(p, 's28') + '</span>'; }).join('') + '</span>' : '<span class="c">' + chOf(le.ref) + '</span>') + '<span><strong>' + esc(le.title) + '</strong><span class="m">Последнее прочитанное · ' + esc(rangeRef(le.ref)) + '</span></span></span>' : '<span class="evl">В прочитанных главах событий здесь пока нет</span>') + '</button>');
    }
    if (fs) {
      var byc = {}; fs.forEach(function (f) { (byc[f.cat || 'none'] = byc[f.cat || 'none'] || []).push(f); });
      var cats = Object.keys(PCAT).filter(function (c) { return byc[c]; });
      t.push('<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="plfacts" data-p="' + esc(id) + '">' + hd(I('info', 14, 'var(--lime)', 2.2), 'Факты о локации', fs.length) +
        (cats.length && !one ? '<span class="plcats">' + cats.map(function (c) { return '<span class="plc"><span class="pi" style="background:' + PCAT[c][1] + '2E">' + pcIco(c, 16) + '</span><b>' + PCAT[c][0] + '</b><span class="fig">' + byc[c].map(function (f) { return '<i class="' + (f.src === 'history' ? 'h' : 's') + '" style="--c:' + PCAT[c][1] + '"></i>'; }).join('') + '</span></span>'; }).join('') + '</span><span class="plleg"><span><i class="s"></i>из Писания</span><span><i class="h"></i>из истории</span></span>' :
          '<span class="evl">' + fs.length + ' ' + plural(fs.length, 'факт', 'факта', 'фактов') + (cats.length ? ' · ' + cats.map(function (c) { return PCS[c].toLowerCase(); }).join(', ') : '') + '</span>') + '</button>');
    }
    if (isM(id) && !one && !prev) {   // объект карты: что внутри (области, города) и что о нём в Библии
      var b = mBlock(id), mi = (b.inside || []).map(function (x) { return [mapId(x[0]), x[1]]; }), mOpen = mi.filter(function (x) { return isM(x[0]) || chOpen(plFirst(x[0])); }), mMore = mi.length - mOpen.length;
      if (mi.length) t.push('<div class="ptile wide plins">' + hd(I('pin', 14, 'var(--m-place)', 2.2), b.mtype === 'unit' ? 'Области и места' : b.mtype === 'place' ? 'Внутри города' : 'Внутри области', '') + '<span class="tags">' + mOpen.map(function (x) { return plOpenTag(x[0], x[1]); }).join('') + (mMore ? '<span class="tag more">ещё ' + mMore + '</span>' : '') + '</span></div>');
      if (b.gospel || b.refs.length) t.push('<div class="ptile wide plbib">' + hd(I('book', 14, 'var(--lime)', 2.2), 'В Библии', '') + (b.gospel ? '<p class="plgos">' + esc(b.gospel) + '</p>' : '') + b.refs.map(function (r) { return '<span class="plref"><b>' + esc(r.r) + '</b>' + esc(r.t) + '</span>'; }).join('') + (b.refs.length ? '<span class="plleg">Синодальный перевод</span>' : '') + '</div>');
    }
    var insOpen = ins.filter(function (k) { return chOpen(plFirst(k)); }), insMore = ins.length - insOpen.length;
    if (ins.length && !one && !prev) t.push('<div class="ptile wide plins">' + hd(I('pin', 14, 'var(--m-place)', 2.2), placeBlock(id) && placeBlock(id).tagSet && placeBlock(id).tagSet.type === 'Город' ? 'Внутри города' : 'Внутри области', '') + '<span class="tags">' + insOpen.map(function (k) { return (ent(k).type === 'place' ? '<button class="tag" data-act="ent" data-id="' + esc(k) + '">' : '<span class="tag">') + esc(plName(k)) + (INNER_BY[k] && INNER_BY[k].certainty && INNER_BY[k].certainty !== 'точно' ? ' <i class="cert">?</i>' : '') + (ent(k).type === 'place' ? '</button>' : '</span>'); }).join('') + (insMore ? '<span class="tag more">ещё ' + insMore + '</span>' : '') + '</span></div>');
    return t.length ? '<div class="ptiles' + (one ? ' g2' : '') + '">' + t.join('') + '</div>' : '';
  }
  function plPlain(id, b, chip) { var path = plPath(id, b); return '<div class="pad plplain">' + (chip ? '<span class="chip">' + chip + '</span>' : '') + path + '<h2 style="font-size:' + nameSize(pName(id)) + 'px">' + esc(pName(id)) + '</h2><span class="role">' + esc(b.tagSet ? b.tagSet.type : b.subtitle || 'Место') + '</span>' + ({ 'предположительно': '<span class="meta">Место установлено предположительно</span>', 'по преданию': '<span class="meta">Место известно по преданию</span>' }[b.certainty] || '') + '</div>'; }
  function openPlace(id, verse, onMap) {
    var e = { name: pName(id) }, b = pBlock(id);
    var h = onMap || isM(id) ? plPlain(id, b, verse ? esc(ref(verse)) : '') : (b.flatSvg || b.flat) ? plHead(id, b, '--sheet', verse ? esc(ref(verse)) : '') :
      '<div class="pad"><span class="mono">' + esc(b.subtitle || e.short || 'Место') + '</span><h2 style="font-size:' + nameSize(e.name) + 'px">' + esc(e.name) + '</h2></div>';
    h += '<div class="pbody" style="padding-top:12px">' + (b.desc && b.desc !== (b.subtitle || e.short) ? '<p class="desc">' + esc(b.desc) + '</p>' + (srcNote(id) || PLNOTE) : '') + plTiles(id, false, true) +
      '<div class="two">' + (H.on('bsa.map') && !onMap ? '<button class="btn nbtn" data-act="page" data-id="map" data-p="' + esc(id) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button>' : '') + '<button class="btn nbtn" data-act="page" data-id="place" data-p="' + esc(id) + '"' + (onMap ? ' style="grid-column:1/-1"' : '') + '>Подробнее о месте</button></div></div>';
    openSheet(h, { label: e.name, x: 1, cls: onMap || isM(id) || !(b.flatSvg || b.flat) ? '' : 'hero', re: function () { openPlace(id, verse, onMap); } });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
  }
  function pagePlace(id) {
    var e = { name: pName(id) }, b = pBlock(id);
    var body = (b.flatSvg || b.flat || b.flatEmbed ? plHead(id, b, '--ground') : '<div style="height:96px"></div>' + plPlain(id, b)) + '<div class="pbody hub" style="padding-top:12px">' + (b.desc ? '<p class="desc">' + esc(b.desc) + '</p>' + (srcNote(id) || PLNOTE) : '') + plTiles(id, false) + '</div>';
    return shell(body, { right: H.on('bsa.map') ? '<button class="glass" data-act="page" data-id="map" data-p="' + esc(id) + '" aria-label="На карте">' + I('map', 20, 'currentColor', 2) + '</button>' : '' });
  }
  function pagePlChron(id) {
    var e = { name: pName(id) }, evs = plEvents(id), open = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); });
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
    if (cats.length) body += '<div class="pltabs">' + cats.map(function (c) { var n = fs.filter(function (f) { return f.cat === c; }).length; return '<button class="' + (c === cat ? 'on' : '') + '" style="--c:' + PCAT[c][1] + '" data-act="g" data-g="plcat" data-id="' + c + '" aria-label="' + PCAT[c][0] + ', ' + n + '">' + pcIco(c, 18) + '<b>' + PCS[c] + '</b><i>' + n + '</i></button>'; }).join('') + '</div>';
    if (!f) return shell(body + '<div class="empty">Фактов пока нет</div>');
    var col = (PCAT[f.cat] || ['Факт', '#8FA3AB'])[1];
    body += '<div class="plfact" id="plfact" style="--c:' + col + '"><span class="plwm" aria-hidden="true">' + (f.cat ? pcIco(f.cat, 150, col) : '') + '</span><div class="plfh"><span class="pi">' + (f.cat ? pcIco(f.cat, 20, col) : I('info', 18, col, 2)) + '</span><span><span class="glab" style="color:' + col + '">' + esc((PCAT[f.cat] || ['Факт'])[0]) + '</span><span class="plsr"><i class="' + (f.src === 'history' ? 'h' : 's') + '"></i>' + (f.src === 'history' ? 'Факт из истории' : 'Факт из Писания') + '</span></span></div>' +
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
    openSheet('<div class="pad"><h2 style="font-size:24px">Какие факты показывать</h2>' + opts.map(function (o) { return '<button class="setrow" data-act="g" data-g="plsrcset" data-id="' + o[0] + '" style="flex-direction:column;align-items:flex-start;gap:2px"><b>' + o[1] + ((ui.plSrc || 'all') === o[0] ? ' ✓' : '') + '</b><span class="meta">' + o[2] + '</span></button>'; }).join('') + '</div>', { label: 'Факты' });
  }

