  /* ---------- Карточка места (холст PAVMYJrmToQZEcrn9cTTJy, docs/briefs/place-card-brief.md «ИТОГ») ---------- */
  var PCAT = { power: ['Власть и политика', '#A596E0'], faith: ['Вера и обычаи', '#D9AE5E'], life: ['Занятия и быт', '#D08A6E'], nature: ['Природа и климат', '#7DBB93'] };
  function placeByName(name) { var r = null; Object.keys(ENT.entities).forEach(function (k) { if (!r && k.indexOf('place:') === 0 && ENT.entities[k].name === name) r = k; }); return r; }
  // Путь вверх: государство/единица › область (если это не само место)
  function plPath(id, b) {
    var e = ent(id), out = [];
    if (b.sub) out.push([b.sub, placeByName(b.sub)]);
    if (b.region && b.region !== e.name && b.region !== b.sub) out.push([b.region, placeByName(b.region)]);
    return out.length ? '<div class="plpath">' + out.map(function (x, i) { return (i ? '<i>›</i>' : '') + (x[1] ? '<button data-act="page" data-id="place" data-p="' + esc(x[1]) + '">' + esc(x[0]) + '</button>' : '<span>' + esc(x[0]) + '</span>'); }).join('') + '</div>' : '';
  }
  // События места: само место или места его области
  function plEvents(id) {
    var name = ent(id).name, inside = {}; plInside(id).forEach(function (k) { inside[k] = 1; });
    return (ENT.events || []).filter(function (ev) { return ev.place === id || inside[ev.place]; });
  }
  function plInside(id) {
    var name = ent(id).name;
    return Object.keys(ENT.entities).filter(function (k) { if (k === id || k.indexOf('place:') !== 0) return false; var b = placeBlock(k); return b && b.region === name && b.sub !== name; });
  }
  // Факты о месте: категории (когда появятся данные) или факты Путеводителя как «из Писания»
  function plFacts(id) {
    var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; if (!f) return null;
    var items = [];
    if (f.categories) f.categories.forEach(function (c) { (c.items || []).forEach(function (x) { items.push(Object.assign({ cat: c.id }, x)); }); });
    else (f.items || []).concat(f.locked || []).forEach(function (x) { items.push({ cat: x.cat || null, title: x.title || x.question, short: x.short || '', ref: x.ref, src: x.src || 'scripture' }); });
    return items.length ? items : null;
  }
  function plHead(id, b, base, chip) {
    var e = ent(id), h = flatHead(b.flatSvg || b.flat, b.color, chip || '', e.name, b.tagSet ? b.tagSet.type + (b.tagSet.role && b.tagSet.role.length ? ' · ' + b.tagSet.role.join(', ').toLowerCase() : '') : (b.subtitle || e.short || 'Место'), b.flatEmbed, b.backdrop, { 'предположительно': 'Место установлено предположительно', 'по преданию': 'Место известно по преданию' }[b.certainty] || '');
    if (base === '--ground') h = h.replace('var(--sheet) 100%', 'var(--ground) 100%');
    var path = plPath(id, b); if (path) h = h.replace('<div style="display:flex;flex-direction:column;gap:4px"><h2', path + '<div style="display:flex;flex-direction:column;gap:4px"><h2');
    return h;
  }
  function plTiles(id, one) {
    var evs = plEvents(id), le = lastEvent(evs), fs = plFacts(id), ins = plInside(id), t = [];
    var hd = function (ico, title, cnt) { return '<span class="hd"><span class="ic">' + ico + '</span><b>' + title + '</b>' + (cnt !== '' ? '<span class="c">' + cnt + I('right', 14, 'var(--accent)', 2.2) + '</span>' : '') + '</span>'; };
    if (evs.length) {
      var who = le ? (le.participants || []).filter(function (p) { return p.indexOf('person:') === 0; }) : [];
      t.push('<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="plchron" data-p="' + esc(id) + '">' + hd(chrIco('#5FC2C9'), 'Хроника', one ? '' : 'Ин') + '<span class="bars' + (one ? ' sm' : '') + '">' + bars(id, evs) + '</span>' +
        (le ? '<span class="ev">' + (who.length && H.on('bsa.dossier') ? '<span class="stk">' + who.slice(0, 2).map(function (p) { return '<span class="sav">' + avatarOf(p, 's28') + '</span>'; }).join('') + '</span>' : '<span class="c">' + chOf(le.ref) + '</span>') + '<span><strong>' + esc(le.title) + '</strong><span class="m">Последнее прочитанное · ' + esc(rangeRef(le.ref)) + '</span></span></span>' : '<span class="evl">Впереди ' + evs.length + ' ' + plural(evs.length, 'событие', 'события', 'событий') + '</span>') + '</button>');
    }
    if (fs) {
      var byc = {}; fs.forEach(function (f) { (byc[f.cat || 'none'] = byc[f.cat || 'none'] || []).push(f); });
      var cats = Object.keys(PCAT).filter(function (c) { return byc[c]; });
      t.push('<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="plfacts" data-p="' + esc(id) + '">' + hd(I('info', 14, 'var(--lime)', 2.2), 'Факты о локации', fs.length) +
        (cats.length && !one ? '<span class="plcats">' + cats.map(function (c) { return '<span class="plc"><span class="pi" style="background:' + PCAT[c][1] + '33;color:' + PCAT[c][1] + '">' + PCAT[c][0].charAt(0) + '</span><b>' + PCAT[c][0] + '</b><span class="fig">' + byc[c].map(function (f) { return '<i class="' + (f.src === 'history' ? 'h' : 's') + '" style="--c:' + PCAT[c][1] + '"></i>'; }).join('') + '</span></span>'; }).join('') + '</span><span class="plleg"><span><i class="s"></i>из Писания</span><span><i class="h"></i>из истории</span></span>' :
          '<span class="evl">' + esc(fs[0].title) + (fs.length > 1 ? ' и ещё ' + (fs.length - 1) : '') + '</span>') + '</button>');
    }
    if (ins.length && !one) t.push('<div class="ptile wide plins">' + hd(I('pin', 14, 'var(--m-place)', 2.2), ent(id).name && placeBlock(id) && placeBlock(id).tagSet && placeBlock(id).tagSet.type === 'Город' ? 'Внутри города' : 'Внутри области', '') + '<span class="tags">' + ins.map(function (k) { return '<button class="tag" data-act="ent" data-id="' + esc(k) + '">' + esc(ent(k).name) + '</button>'; }).join('') + '</span></div>');
    return t.length ? '<div class="ptiles' + (one ? ' g2' : '') + '">' + t.join('') + '</div>' : '';
  }
  function openPlace(id, verse) {
    var e = ent(id), b = placeBlock(id) || {};
    var h = (b.flatSvg || b.flat) ? plHead(id, b, '--sheet', verse ? esc(ref(verse)) : '') + (b.tagSet ? placeTags(b.tagSet) : '') :
      '<div class="pad"><span class="mono">' + esc(b.subtitle || e.short || 'Место') + '</span><h2 style="font-size:' + nameSize(e.name) + 'px">' + esc(e.name) + '</h2></div>';
    h += '<div class="pbody" style="padding-top:12px">' + (b.desc && b.desc !== (b.subtitle || e.short) ? '<p class="desc">' + esc(b.desc) + '</p>' : '') + plTiles(id, true) +
      '<div class="two">' + (H.on('bsa.map') ? '<button class="btn" data-act="page" data-id="map" data-p="' + esc(id) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button>' : '') + '<button class="btn" data-act="page" data-id="place" data-p="' + esc(id) + '">Досье места</button></div></div>';
    openSheet(h, { label: e.name });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
  }
  function pagePlace(id) {
    var e = ent(id), b = placeBlock(id) || {};
    var body = plHead(id, b, '--ground') + (b.tagSet ? placeTags(b.tagSet) : '') + '<div class="pbody hub" style="padding-top:12px">' + (b.desc ? '<p class="desc">' + esc(b.desc) + '</p>' : '') + (b.gospel ? '<p class="desc" style="color:var(--meta)">' + esc(b.gospel) + '</p>' : '') + plTiles(id, false) + '</div>';
    return shell(body, { right: H.on('bsa.map') ? '<button class="glass" data-act="page" data-id="map" data-p="' + esc(id) + '" aria-label="На карте">' + I('map', 20, 'currentColor', 2) + '</button>' : '' });
  }
  function pagePlChron(id) {
    var e = ent(id), evs = plEvents(id), open = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); });
    var body = pTop(id, 'Хроника', e.name);
    body += '<button class="plbook" data-act="g" data-g="plbook" aria-expanded="' + !!ui.plBook + '"><b>Евангелие от Иоанна</b>' + I(ui.plBook ? 'up' : 'down', 18, 'currentColor', 2.2) + '</button>';
    if (ui.plBook) body += '<div class="plbooks"><span class="lsub">Книги, где есть ' + esc(e.name) + '</span><button class="on" data-act="g" data-g="plbook"><b>Евангелие от Иоанна</b><span>' + evs.length + '</span></button>' + ['Евангелие от Матфея', 'Евангелие от Марка', 'Евангелие от Луки'].map(function (x) { return '<span class="off"><b>' + x + '</b><span>скоро</span></span>'; }).join('') + '</div>';
    body += '<div class="cdash"><span class="bars big">' + bars(id, evs) + '</span><span class="cnum"><span>ИН 1</span><span>5</span><span>10</span><span>15</span><span>21</span></span><span class="clg"><span><i style="background:#5FC2C9"></i>прочитано</span><span><i style="background:var(--ink)"></i>сейчас</span><span><i style="background:#3A4A51"></i>впереди</span></span></div>';
    var last = 0; body += '<div class="rail">' + open.map(function (ev) {
      var c = chOf(ev.ref), s = '';
      if (c !== last) { last = c; s += '<div class="chap' + (c === ui.ch && !H.isRead(c) ? ' now' : '') + '"><span class="c">' + c + '</span><b>Глава ' + c + (c === ui.ch && !H.isRead(c) ? ' · сейчас' : '') + '</b></div>'; }
      var who = (ev.participants || []).filter(function (p) { return p.indexOf('person:') === 0; });
      return s + '<button class="cev" data-act="goverse" data-id="' + ev.ref.split('-')[0] + '"><span class="n"><i></i></span><span class="x"><b>' + esc(ev.title) + '</b><span class="m">' + esc(rangeRef(ev.ref) + (ev.place && ev.place !== id ? ' · ' + ent(ev.place).name : '')) + '</span>' + (who.length && H.on('bsa.dossier') ? '<span class="mini">' + who.slice(0, 5).map(function (p) { return avatarOf(p, 's22'); }).join('') + '</span>' : '') + '</span></button>';
    }).join('') + '</div>';
    var ahead = evs.length - open.length; if (ahead) body += '<div class="plahead"><b>' + ahead + '</b><span><b>' + plural(ahead, 'событие', 'события', 'событий') + ' впереди</b><span>откроются в процессе чтения</span></span></div>';
    return shell(body);
  }
  function pagePlFacts(id) {
    var e = ent(id), all = plFacts(id) || [], src = ui.plSrc || 'all';
    var fs = all.filter(function (f) { return src === 'all' || (src === 'history' ? f.src === 'history' : f.src !== 'history'); });
    var cats = Object.keys(PCAT).filter(function (c) { return fs.some(function (f) { return f.cat === c; }); }), cat = cats.indexOf(ui.plCat) >= 0 ? ui.plCat : cats[0];
    var list = cat ? fs.filter(function (f) { return f.cat === cat; }) : fs, i = Math.max(0, Math.min(list.length - 1, ui.plFi || 0)), f = list[i];
    var body = pTop(id, 'Факты о локации', e.name) + '<button class="plsrc" data-act="g" data-g="plsrc"><i class="s"></i><i class="h"></i><b>' + { all: 'Всё вместе', scripture: 'Из Писания', history: 'Из истории' }[src] + '</b><span>· сменить</span>' + I('down', 14, 'currentColor', 2) + '</button>';
    if (cats.length) body += '<div class="pltabs">' + cats.map(function (c) { return '<button class="' + (c === cat ? 'on' : '') + '" style="--c:' + PCAT[c][1] + '" data-act="g" data-g="plcat" data-id="' + c + '">' + PCAT[c][0] + '</button>'; }).join('') + '</div>';
    if (!f) return shell(body + '<div class="empty">Фактов пока нет</div>');
    var col = (PCAT[f.cat] || ['Факт', '#8FA3AB'])[1];
    body += '<div class="plfact" id="plfact" style="--c:' + col + '"><div class="plfh"><span class="pi">' + I('info', 18, col, 2) + '</span><span><span class="glab" style="color:' + col + '">' + esc((PCAT[f.cat] || ['Факт'])[0]) + '</span><span class="plsr"><i class="' + (f.src === 'history' ? 'h' : 's') + '"></i>' + (f.src === 'history' ? 'Факт из истории' : 'Факт из Писания') + '</span></span></div>' +
      '<b class="plft">' + esc(f.title) + '</b>' + (f.short ? '<p class="plfs">' + esc(f.short) + '</p>' : '') + (f.ref ? '<button class="plfr" data-act="goverse" data-id="' + String(f.ref).split('-')[0] + '"><i class="s"></i>' + esc(rangeRef(f.ref)) + ' · открыть в тексте ›</button>' : '') + '</div>';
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
