  /* ---------- Карточка персонажа v2 (холст 6AeEX4BaWqYNnmS9GYWK7t) ---------- */
  var LCAT = { family: ['Семья', '#E3B76B'], companions: ['Спутники', '#8FD3A8'], ministers: ['Служители', '#8FB7E3'], met: ['Встречи', '#A9B6BC'], adversaries: ['Противники', '#D9897D'], twelve: ['Двенадцать', '#7FCFD6'], army: ['Войско', '#B3A6F0'], court: ['Двор', '#E0A6C8'] };
  var FCAT = { events: 'События', mission: 'Служение и миссия', life: 'Жизнь и быт', legacy: 'Имя и наследие' };
  // Без спойлеров: глава открыта, если прочитана или читается сейчас; 0 — фон из других книг
  function chOpen(n) { return !n || H.isRead(n) || n === ui.ch; }
  function chOf(r) { var m = /^JHN\.(\d+)/.exec(r || ''); return m ? +m[1] : 0; }
  function pDesc(b) { return b.descEarly && !chOpen(b.descFullFrom) ? b.descEarly : b.desc; }
  function pLinks(b) { var all = b.links || [], vis = all.filter(function (l) { return chOpen(l.seen); }); return { vis: vis, hidden: all.length - vis.length }; }
  function inCat(l, c) { return l.cat === c || l.cat2 === c; }
  function pEvents(id) { return (ENT.events || []).filter(function (ev) { return (ev.participants || []).indexOf(id) >= 0; }); }
  function pFacts(id) { var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; return f && f.categories && f.counter && f.counter.total ? f : null; }
  // Шапка без кромки: фон отдельным слоем длиннее шапки, переход c1 → цвет подложки ступенями smoothstep
  function pGrad(c0, c1, base) { var s = 'linear-gradient(180deg,' + c0 + ' 0%,' + c1 + ' 40%'; for (var i = 1; i <= 10; i++) { var t = i / 10, k = t * t * (3 - 2 * t); s += ',color-mix(in srgb,' + c1 + ' ' + Math.round(100 * (1 - k)) + '%,var(' + base + ')) ' + (40 + 6 * i) + '%'; } return s + ')'; }
  function pHead(id, b, o) {
    var e = ent(id), col = b.color || ['#3A4A51', '#2B3A41'], st = b.stature || 1;
    return '<div class="phead v2" style="height:' + o.h + 'px"><div class="pbg" style="height:' + (o.h + 48) + 'px;background:' + pGrad(col[0], col[1], o.base) + '"><i class="pgl" style="--gl:' + (b.ring || 'rgba(255,255,255,.5)') + '"></i></div>' +
      (b.image ? bustImg(b.image, e.name, o.bw * st, o.bh * st, o.pad) : '') +
      '<div class="col" style="top:' + o.top + 'px;width:' + o.cw + 'px"><div style="display:flex;flex-direction:column;gap:6px"><h2 style="font-size:' + nameSize(e.name) + 'px">' + esc(e.name) + '</h2><span class="role">' + esc(b.subtitle || e.short || '') + '</span></div>' + tagsHtml(b.tags || [], id, o.tags) + '</div></div>';
  }
  function famIco(c) { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M12 7.5V13M6 16.5V13h12v3.5"/></svg>'; }
  function lnkIco(c) { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c2.8 0 5 2.2 5 5"/></svg>'; }
  function chrIco(c) { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 12h18"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/></svg>'; }
  // Значок фактов: круг из 4 дуг, лайм — доля открытого в категории
  function factIco(cats) {
    var C = 2 * Math.PI * 9.5, seg = C / 4 - 2, h = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" style="flex:none"><g fill="none" stroke="#3A4A51" stroke-width="3">';
    var rot = [-84, 6, 96, 186];
    rot.forEach(function (r) { h += '<circle cx="12" cy="12" r="9.5" stroke-dasharray="' + seg.toFixed(2) + ' ' + (C - seg).toFixed(2) + '" transform="rotate(' + r + ' 12 12)"/>'; });
    h += '</g><g fill="none" stroke="#B8E026" stroke-width="3">';
    cats.forEach(function (c, i) { var p = c.total ? c.open / c.total : 0; if (p > 0) h += '<circle cx="12" cy="12" r="9.5" stroke-dasharray="' + (seg * p).toFixed(2) + ' ' + (C - seg * p).toFixed(2) + '" transform="rotate(' + rot[i] + ' 12 12)"/>'; });
    return h + '</g></svg>';
  }
  function bars(id, evs) {
    var cnt = {}, mx = 1; evs.forEach(function (ev) { var c = chOf(ev.ref); cnt[c] = (cnt[c] || 0) + 1; mx = Math.max(mx, cnt[c]); });
    var s = ''; for (var i = 1; i <= LAST; i++) { var n = cnt[i] || 0; s += '<i class="' + (i === ui.ch && !H.isRead(i) ? 'cur' : H.isRead(i) ? 'on' : i === ui.ch ? 'cur' : '') + '" style="height:' + (n ? 25 + Math.round(70 * (n - 1) / Math.max(1, mx - 1)) : 8) + '%"></i>'; }
    return s;
  }
  function lastEvent(evs) { var r = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); }); return r[r.length - 1]; }
  function stackAv(list, n) { return list.slice(0, n).map(function (l) { return '<span class="sav">' + avatarOf(l.entityId, 's32') + '</span>'; }).join('') + (list.length > n ? '<span class="plus">+' + (list.length - n) + '</span>' : ''); }
  function catCounts(vis) { var c = {}; vis.forEach(function (l) { c[l.cat] = (c[l.cat] || 0) + 1; }); return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 3).map(function (k) { return '<span><i style="background:' + (LCAT[k] || ['', '#9FB0B7'])[1] + '"></i>' + c[k] + '</span>'; }).join(''); }
  // Плитки хаба: one — превью (по одной строке), иначе хаб досье
  function pTiles(id, b, one) {
    var L = pLinks(b), fam = L.vis.filter(function (l) { return inCat(l, 'family'); }), evs = pEvents(id), le = lastEvent(evs), f = pFacts(id), t = [];
    var hd = function (ico, title, c, cnt, arrow) { return '<span class="hd">' + (ico ? '<span class="ic">' + ico + '</span>' : '') + '<b>' + title + '</b>' + (cnt !== '' ? '<span class="c">' + cnt + (arrow ? I('right', 14, 'var(--accent)', 2.2) : '') + '</span>' : '') + '</span>'; };
    if (fam.length || b.familyTree) t.push(['fam', '<button class="ptile" data-act="page" data-id="pfamily" data-p="' + esc(id) + '">' + hd(famIco('#E3B76B'), 'Семья', '', fam.length || '') + '<span class="stk">' + stackAv(fam, 3) + '</span></button>']);
    if (L.vis.length) t.push(['lnk', '<button class="ptile" data-act="page" data-id="plinks" data-p="' + esc(id) + '">' + hd(lnkIco('#8FD3A8'), one ? 'Связи' : 'Библейские связи', '', L.vis.length) + '<span class="num3">' + catCounts(L.vis) + '</span></button>']);
    if (evs.length) t.push(['chr', '<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="pchron" data-p="' + esc(id) + '">' + hd(chrIco('#5FC2C9'), 'Хроника', '', one ? '' : evs.length + ' ' + plural(evs.length, 'событие', 'события', 'событий'), !one) + '<span class="bars' + (one ? ' sm' : '') + '">' + bars(id, evs) + '</span>' +
      (le ? (one ? '<span class="evl">' + esc(le.title) + ' · Ин ' + chOf(le.ref) + '</span>' : '<span class="ev"><span class="c">' + chOf(le.ref) + '</span><span><strong>' + esc(le.title) + '</strong><span class="m">Последнее прочитанное · ' + esc(rangeRef(le.ref)) + '</span></span></span>') : '<span class="evl">Впереди ' + evs.length + ' ' + plural(evs.length, 'событие', 'события', 'событий') + '</span>') + '</button>']);
    if (f) { var cats = f.categories; t.push(['fct', '<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="pfacts" data-p="' + esc(id) + '"><span class="hd">' + factIco(cats) + '<b>Факты</b>' + (one ? '' : '<span class="c">' + f.counter.open + ' из ' + f.counter.total + I('right', 14, 'var(--accent)', 2.2) + '</span>') + '</span>' +
      (one ? '<span class="fn">' + f.counter.open + ' <i>из ' + f.counter.total + '</i></span><span class="bar"><i style="width:' + Math.round(100 * f.counter.open / f.counter.total) + '%"></i></span>' :
        '<span class="fc">' + cats.filter(function (c) { return c.total; }).map(function (c) { return '<span class="f"><span class="t">' + esc(c.id === 'mission' ? 'Служение' : c.title || FCAT[c.id]) + '<i>' + c.open + '/' + c.total + '</i></span><span class="bar"><i style="width:' + Math.round(100 * c.open / c.total) + '%"></i></span></span>'; }).join('') + '</span>') + '</button>']); }
    if (one) return t.length ? '<div class="ptiles g2">' + t.map(function (x) { return x[1]; }).join('') + '</div>' : '';
    var pair = t.filter(function (x) { return x[0] === 'fam' || x[0] === 'lnk'; }), rest = t.filter(function (x) { return x[0] !== 'fam' && x[0] !== 'lnk'; });
    return '<div class="ptiles">' + (pair.length ? '<div class="g2">' + pair.map(function (x) { return x[1]; }).join('') + '</div>' : '') + rest.map(function (x) { return x[1]; }).join('') + '</div>';
  }
  function openPerson(id, verse) {
    var e = ent(id), b = personBlock(id) || {}, d = pDesc(b);
    var h = pHead(id, b, { h: 224, base: '--sheet', bw: 200, bh: 192, pad: 0, top: 40, cw: 190, tags: 2 }) +
      '<div class="pbody"><div id="alltags"></div>' + (d ? '<p class="desc">' + esc(d) + '</p>' : '') + pTiles(id, b, true) +
      '<button class="btn w" data-act="page" data-id="person" data-p="' + esc(id) + '">Досье</button></div>';
    openSheet(h, { label: e.name });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
  }
  function pagePerson(id) {
    var e = ent(id), b = personBlock(id) || {}, d = pDesc(b);
    var body = pHead(id, b, { h: 296, base: '--ground', bw: 250, bh: 224, pad: 4, top: 100, cw: 168, tags: 3 }) +
      '<div class="pbody hub"><div id="alltags"></div>' + (d ? '<p class="desc">' + esc(d) + '</p>' : '') + pTiles(id, b, false) + (b.nameNote ? '<p class="meta" style="margin:0 4px">' + esc(b.nameNote) + '</p>' : '') + '</div>';
    return shell(body);
  }
  // Шапка подстраниц досье: аватар героя, раздел и подпись
  function pTop(id, title, sub) { return '<div class="ptop2">' + avatarOf(id, 's40') + '<span><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span></div>'; }
  function linkRow(l) {
    var sub = chOpen(l.ch) ? esc(l.verb || '') + (l.ref ? ' <i>· ' + esc(l.ref) + '</i>' : '') : '<i>подробности — дальше по книге</i>';
    return '<button class="lrow" data-act="ent" data-id="' + esc(l.entityId) + '">' + avatarOf(l.entityId, 's40') + '<span><b>' + esc(ent(l.entityId).name || l.title) + '</b><small>' + sub + '</small></span></button>';
  }
  function pageLinks(id) {
    var b = personBlock(id) || {}, L = pLinks(b), e = ent(id), n = L.vis.length;
    var body = pTop(id, 'Библейские связи', e.name + ' · ' + n + ' ' + plural(n, 'человек', 'человека', 'человек'));
    var order = (b.linkOrder || Object.keys(LCAT)).filter(function (c) { return L.vis.some(function (l) { return l.cat === c; }); });
    if (n < 5) {
      body += '<div class="lgrp">' + order.map(function (c) { return '<div class="lsub">' + esc(LCAT[c][0].toUpperCase()) + '</div>' + L.vis.filter(function (l) { return l.cat === c; }).map(linkRow).join(''); }).join('') + '</div>';
      var pl = []; pEvents(id).forEach(function (ev) { if (ev.place && chOpen(chOf(ev.ref)) && !pl.some(function (x) { return x[0] === ev.place; })) pl.push([ev.place, ev.ref]); });
      if (pl.length) body += '<div class="lsub" style="padding-top:26px">ГДЕ ЭТО БЫЛО</div>' + pl.map(function (x) { var p = ent(x[0]); return '<button class="lrow pl" data-act="ent" data-id="' + esc(x[0]) + '"><span class="ic">' + I('pin', 20, 'var(--m-place)') + '</span><span><b>' + esc(p.name) + '</b><small>' + esc((p.short ? p.short + ' · ' : '') + rangeRef(x[1])) + '</small></span></button>'; }).join('');
    } else {
      var op = ui.lgOpen && ui.lgOpen.hero === id ? ui.lgOpen.cat : null;
      body += '<div class="lgrp">' + order.map(function (c) {
        var ls = L.vis.filter(function (l) { return l.cat === c; }), sp = ls.some(function (l) { return l.special; }), on = op === c;
        return '<button class="lg' + (sp ? ' spc' : '') + '" data-act="lgopen" data-id="' + c + '" aria-expanded="' + on + '"><i class="dot" style="background:' + LCAT[c][1] + '"></i><b>' + esc(LCAT[c][0]) + (sp ? ' <em>особая</em>' : '') + '</b><span class="st">' + (on ? '' : ls.slice(0, 3).map(function (l) { return avatarOf(l.entityId, 's28'); }).join('')) + '</span><span class="n">' + ls.length + '</span>' + I(on ? 'down' : 'right', 16, on ? 'currentColor' : 'var(--accent)', 2.2) + '</button>' +
          (on ? '<div class="lopen">' + ls.map(linkRow).join('') + '</div>' : '');
      }).join('') + '</div>';
    }
    if (L.hidden) body += '<p class="meta lmore">Ещё ' + L.hidden + ' ' + plural(L.hidden, 'связь', 'связи', 'связей') + ' впереди по книге</p>';
    return shell(body);
  }
  function pageChron(id) {
    var e = ent(id), evs = pEvents(id), open = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); });
    var body = pTop(id, 'Хроника', e.name + ' · ' + evs.length + ' ' + plural(evs.length, 'событие', 'события', 'событий'));
    body += '<div class="cdash"><span class="bars big">' + bars(id, evs) + '</span><span class="cnum"><span>ИН 1</span><span>5</span><span>10</span><span>15</span><span>21</span></span><span class="clg"><span><i style="background:#5FC2C9"></i>прочитано</span><span><i style="background:var(--ink)"></i>сейчас</span><span><i style="background:#3A4A51"></i>впереди</span></span></div>';
    var last = 0; body += '<div class="rail">' + open.map(function (ev) {
      var c = chOf(ev.ref), s = '';
      if (c !== last) { last = c; s += '<div class="chap' + (c === ui.ch && !H.isRead(c) ? ' now' : '') + '"><span class="c">' + c + '</span><b>Глава ' + c + (c === ui.ch && !H.isRead(c) ? ' · сейчас' : '') + '</b></div>'; }
      var who = (ev.participants || []).filter(function (p) { return p !== id && p.indexOf('person:') === 0; });
      return s + '<button class="cev" data-act="goverse" data-id="' + ev.ref.split('-')[0] + '"><span class="n"><i></i></span><span class="x"><b>' + esc(ev.title) + '</b><span class="m">' + esc(rangeRef(ev.ref) + (ev.place ? ' · ' + ent(ev.place).name : '')) + '</span>' + (who.length ? '<span class="mini">' + who.slice(0, 5).map(function (p) { return avatarOf(p, 's22'); }).join('') + '</span>' : '') + '</span></button>';
    }).join('') + '</div>';
    var ahead = evs.length - open.length; if (ahead) body += '<p class="meta lmore">Впереди ' + ahead + ' ' + plural(ahead, 'событие', 'события', 'событий') + '</p>';
    return shell(body);
  }
  function pageFactsP(id) {
    var e = ent(id), f = pFacts(id); if (!f) return shell(pTop(id, 'Факты', e.name));
    var op = ui.fcOpen && ui.fcOpen.hero === id ? ui.fcOpen.cat : (f.categories.filter(function (c) { return c.total; })[0] || {}).id;
    var body = pTop(id, 'Факты', e.name + ' · ' + f.counter.open + ' из ' + f.counter.total);
    body += '<div class="lgrp">' + f.categories.filter(function (c) { return c.total; }).map(function (c) {
      var on = op === c.id;
      return '<button class="lg fcg" data-act="fcopen" data-id="' + c.id + '" aria-expanded="' + on + '"><b>' + esc(c.title || FCAT[c.id]) + '</b><span class="fbar"><span class="bar"><i style="width:' + Math.round(100 * c.open / c.total) + '%"></i></span></span><span class="n">' + c.open + '/' + c.total + '</span>' + I(on ? 'down' : 'right', 16, on ? 'currentColor' : 'var(--accent)', 2.2) + '</button>' +
        (on ? '<div class="lopen facts">' + (c.items || []).map(function (x) { return '<div class="fact"><b>' + esc(x.title) + '</b><p>' + esc(x.short) + '</p><span class="mono">' + esc(ref(x.ref)) + '</span></div>'; }).join('') +
          (c.locked || []).map(function (x) { return '<button class="fact lock" data-act="findday" data-id="' + esc(x.factId) + '" data-v="' + x.ref + '"><span class="q">' + OWL(30) + '</span><span class="t"><b>' + esc(x.question) + '</b><span class="mono">Ответ в тексте · ' + esc(ref(x.ref)) + '</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; }).join('') + '</div>' : '');
    }).join('') + '</div>';
    return shell(body);
  }
  function pageFamily(id) {
    var e = ent(id), b = personBlock(id) || {}, L = pLinks(b), fam = L.vis.filter(function (l) { return inCat(l, 'family'); }), inTree = {};
    var body = pTop(id, 'Семья', e.name + (fam.length ? ' · ' + fam.length + ' ' + plural(fam.length, 'человек', 'человека', 'человек') : ''));
    if (b.familyTree) { b.familyTree.nodes.forEach(function (n) { inTree[n.entityId] = 1; }); body += '<div class="sec-h" style="margin:8px 20px 4px">Родословное древо</div>' + famTree(b.familyTree, id); }
    var rest = fam.filter(function (l) { return !inTree[l.entityId]; });
    if (rest.length) body += '<div class="lgrp">' + (b.familyTree ? '<div class="lsub">ЕЩЁ РОДСТВО</div>' : '') + rest.map(linkRow).join('') + '</div>';
    return shell(body);
  }
