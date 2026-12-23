  /* ---------- Карточка персонажа v2 (холст 6AeEX4BaWqYNnmS9GYWK7t) ---------- */
  var LCAT = { family: ['Семья', '#E3B76B'], companions: ['Спутники', '#8FD3A8'], ministers: ['Служители', '#8FB7E3'], met: ['Встречи', '#A9B6BC'], adversaries: ['Противники', '#D9897D'], twelve: ['Двенадцать', '#7FCFD6'], army: ['Войско', '#B3A6F0'], court: ['Двор', '#E0A6C8'] };
  // Без спойлеров: глава открыта, если прочитана или читается сейчас; 0 — фон из других книг
  function chOpen(n) { return !n || H.isRead(n) || n === ui.ch; }
  function chOf(r) { var m = /^JHN\.(\d+)/.exec(r || ''); return m ? +m[1] : 0; }
  function pDesc(b) { return b.descEarly && !chOpen(b.descFullFrom) ? b.descEarly : b.desc; }
  function pLinks(b) { var all = b.links || [], vis = all.filter(function (l) { return chOpen(l.seen); }); return { vis: vis, hidden: all.length - vis.length }; }
  function inCat(l, c) { return l.cat === c || l.cat2 === c; }
  function pEvents(id) { return (ENT.events || []).filter(function (ev) { return (ev.participants || []).indexOf(id) >= 0; }); }
  function pFacts(id) { var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; return f && f.categories && f.counter && f.counter.total ? f : null; }
  // Шапка без кромки: фон отдельным слоем длиннее шапки, переход c1 → цвет подложки ступенями smoothstep
  function pGrad(c0, c1, base, hold) { hold = hold || 40; var s = 'linear-gradient(180deg,' + c0 + ' 0%,' + c1 + ' ' + hold + '%'; for (var i = 1; i <= 10; i++) { var t = i / 10, k = t * t * (3 - 2 * t); s += ',color-mix(in srgb,' + c1 + ' ' + Math.round(100 * (1 - k)) + '%,var(' + base + ')) ' + (hold + (100 - hold) * t).toFixed(1) + '%'; } return s + ')'; }
  function pHead(id, b, o) {
    var e = ent(id), col = b.color || ['#3A4A51', '#2B3A41'], st = b.stature || 1;
    return '<div class="phead v2" style="height:' + o.h + 'px"><div class="pbg" style="height:' + (o.h + 48) + 'px;background:' + pGrad(col[0], col[1], o.base, o.hold) + '"><i class="pgl" style="--gl:' + (b.ring || 'rgba(255,255,255,.5)') + '"></i></div>' +
      (b.image ? bustImg(b.image, e.name, o.bw * st, o.bh * st, o.pad) : '<div class="bwrap"><span class="bsil" style="right:' + o.pad + 'px;height:' + Math.round(o.bh * st) + 'px;width:' + Math.round(o.bh * st) + 'px">' + SILH + '</span></div>') +
      '<div class="col" style="top:' + o.top + 'px;width:' + o.cw + 'px"><div style="display:flex;flex-direction:column;gap:6px"><h2 style="font-size:' + nameSize(e.name) + 'px">' + esc(e.name) + '</h2><span class="role">' + esc(b.subtitle || e.short || '') + '</span></div>' + tagsHtml(b.tags || [], id, o.tags) + '</div></div>';
  }
  function famIco(c) { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M12 7.5V13M6 16.5V13h12v3.5"/></svg>'; }
  function lnkIco(c) { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c2.8 0 5 2.2 5 5"/></svg>'; }
  function chrIco(c) { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 12h18"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/></svg>'; }
  function bars(id, evs) {
    var cnt = {}, mx = 1; evs.forEach(function (ev) { var c = chOf(ev.ref); cnt[c] = (cnt[c] || 0) + 1; mx = Math.max(mx, cnt[c]); });
    var s = ''; for (var i = 1; i <= LAST; i++) { var n = cnt[i] || 0; s += '<i class="' + (i === ui.ch ? 'cur' : H.isRead(i) ? 'on' : '') + '" style="height:' + (n ? 25 + Math.round(70 * (n - 1) / Math.max(1, mx - 1)) : 8) + '%"></i>'; }
    return s;
  }
  function lastEvent(evs) { var r = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); }); return r[r.length - 1]; }
  function stackAv(list, n) { return list.slice(0, n).map(function (l) { return '<span class="sav">' + avatarOf(l.entityId, 's32') + '</span>'; }).join('') + (list.length > n ? '<span class="plus">+' + (list.length - n) + '</span>' : ''); }
  function catCounts(vis) { var c = {}; vis.forEach(function (l) { c[l.cat] = (c[l.cat] || 0) + 1; }); return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 3).map(function (k) { return '<span><i style="background:' + (LCAT[k] || ['', '#9FB0B7'])[1] + '"></i><small>' + (LCAT[k] || ['Прочее'])[0] + '</small>' + c[k] + '</span>'; }).join(''); }
  // Факты о человеке для общей карточки факта: открытые — карточками, ещё не найденные в прочитанном — вопросами, остальные — числом
  var BIBLE_REF = /^(Быт|Исх|Лев|Чис|Втор|Нав|Суд|Руф|[1-4] ?Цар|[12] ?Пар|Ездр|Неем|Есф|Иов|Пс|Притч|Еккл|Песн|Ис|Иер|Плач|Иез|Дан|Ос|Иоил|Ам|Авд|Ион|Мих|Наум|Авв|Соф|Агг|Зах|Мал|Мф|Мк|Лк|Ин|Деян|Иак|[12] ?Пет|[1-3] ?Ин|Иуд|Рим|[12] ?Кор|Гал|Еф|Флп|Кол|[12] ?Фес|[12] ?Тим|Тит|Флм|Евр|Откр)\.?\s?\d/;
  function pFactData(id) {
    var f = pFacts(id), r = { open: [], locked: [], ahead: 0 }; if (!f) return r;
    var cats = f.categories || [{ id: null, items: f.items, locked: f.locked }];
    cats.forEach(function (c) {
      (c.items || []).forEach(function (x) {
        var src = x.sources || [], hist = x.src === 'history' || (!!src.length && !src.some(function (q) { return BIBLE_REF.test(q.ref || ''); }));
        r.open.push(Object.assign({ cat: x.cat || c.id }, x, { src: hist ? 'history' : 'scripture', verseId: x.verseId || x.ref, ref: /^JHN\./.test(x.ref || '') ? '' : x.ref || '', source: hist ? srcRefs(src) : '' }));
      });
      (c.locked || []).forEach(function (x) { if (chOpen(chOf(x.ref))) r.locked.push(x); else r.ahead++; });
    });
    r.open.sort(function (a, b) { return vKey(a.verseId) - vKey(b.verseId); });
    return r;
  }
  function pFactsBlock(id, rail) {
    var r = pFactData(id), n = r.open.length;
    if (!n && !r.locked.length && !r.ahead) return '';
    var total = n + r.locked.length + r.ahead;
    var h = '<section class="plsec pfx"><h3>Факты<span>' + (n < total ? n + ' из ' + total : n) + '</span></h3>' + (n ? factFilter(r.open, { rail: rail }) : '');
    if (r.locked.length && !rail) h += '<div class="plrows">' + r.locked.map(function (x) { return '<button class="plrow q" data-act="findday" data-id="' + esc(x.factId) + '" data-v="' + x.ref + '"><b>' + esc(rangeRef(x.ref)) + '</b><span>' + esc(x.question) + '<small>Ответ в тексте</small></span></button>'; }).join('') + '</div>';
    var found = rail ? r.locked.length : 0, more = function (k, a, b, c) { return k + ' ' + plural(k, a, b, c); };
    if (found) h += '<p class="meta plnone">' + (n ? 'Ещё ' : '') + more(found, 'факт ждёт', 'факта ждут', 'фактов ждут') + ' вас в тексте</p>';
    if (r.ahead) h += '<p class="meta plnone">' + (n || r.locked.length ? 'И ещё ' : '') + more(r.ahead, 'факт откроется', 'факта откроются', 'фактов откроются') + ' по мере чтения</p>';
    return h + '</section>';
  }
  // Плитки хаба: one — превью (по одной строке), иначе хаб досье
  function pTiles(id, b, one) {
    var L = pLinks(b), fam = L.vis.filter(function (l) { return inCat(l, 'family'); }), evs = pEvents(id), t = [];
    var hd = function (ico, title, cnt, arrow) { return '<span class="hd">' + (ico ? '<span class="ic">' + ico + '</span>' : '') + '<b>' + title + '</b>' + (cnt !== '' ? '<span class="c">' + cnt + (arrow ? I('right', 14, 'var(--accent)', 2.2) : '') + '</span>' : '') + '</span>'; };
    if (fam.length || b.familyTree) t.push('<button class="ptile" data-act="page" data-id="pfamily" data-p="' + esc(id) + '">' + hd(famIco('var(--m-person)'), 'Семья', fam.length || '') + (fam.length ? '<span class="stk">' + stackAv(fam, 3) + '</span>' : '<span class="evl">Родословное древо</span>') + '</button>');
    if (L.vis.length) t.push('<button class="ptile" data-act="page" data-id="plinks" data-p="' + esc(id) + '">' + hd(lnkIco('var(--r-ally)'), 'Связи', L.vis.length) + '<span class="num3">' + catCounts(L.vis) + '</span></button>');
    var pair = t.length ? '<div class="g2' + (t.length === 1 ? ' solo' : '') + '">' + t.join('') + '</div>' : '';
    var seen = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); }), rows = seen.slice(one ? -3 : -6), early = seen.length - rows.length;
    var chr = evs.length ? '<button class="ptile wide" data-act="page" data-id="pchron" data-p="' + esc(id) + '">' + hd(chrIco('var(--m-place)'), 'По главам', evs.length + ' ' + plural(evs.length, 'событие', 'события', 'событий'), true) + '<span class="bars' + (one ? ' sm' : '') + '">' + bars(id, evs) + '</span>' +
      (early ? '<span class="evl">Раньше — ещё ' + early + '</span>' : '') +
      rows.map(function (ev) { return '<span class="ev"><span class="c">' + chOf(ev.ref) + '</span><span><strong>' + esc(ev.title) + '</strong><span class="m">' + esc(rangeRef(ev.ref)) + '</span></span></span>'; }).join('') +
      (seen.length < evs.length ? '<span class="evl">Впереди — ещё ' + (evs.length - seen.length) + '</span>' : '') + '</button>' : '';
    return pair || chr ? '<div class="ptiles">' + pair + chr + '</div>' : '';
  }
  /* Слова самого человека из Евангелия — дословно, без пересказа. Первая подходящая строка из уже открытых глав;
     порядок в списке — от самой характерной. Если отрывка в стихе не оказалось, блок не показывается. */
  var PWORDS = {
    'jesus-christ': ['10.10|Я пришел для того, чтобы имели жизнь и имели с избытком.', '8.12|Я свет миру', '6.35|Я есмь хлеб жизни', '1.39|пойдите и увидите.'],
    'john-baptist': ['3.30|Ему должно расти, а мне умаляться.', '1.23|я глас вопиющего в пустыне'],
    peter: ['6.68|Господи! к кому нам идти? Ты имеешь глаголы вечной жизни'], nicodemus: ['3.4|как может человек родиться, будучи стар?'],
    'samaritan-woman': ['4.15|дай мне этой воды, чтобы мне не иметь жажды'], andrew: ['1.41|мы нашли Мессию'],
    'philip-apostle': ['14.8|покажи нам Отца, и довольно для нас.', '1.46|пойди и посмотри.'], nathanael: ['1.46|из Назарета может ли быть что доброе?'],
    'mary-mother-jesus': ['2.5|что скажет Он вам, то сделайте.'], 'wedding-master': ['2.10|ты хорошее вино сберег доселе.'],
    'royal-official-capernaum': ['4.49|приди, пока не умер сын мой.'], 'bethesda-paralytic': ['5.7|не имею человека, который опустил бы меня в купальню'],
    'woman-adultery': ['8.11|никто, Господи.'], 'man-born-blind': ['9.25|одно знаю, что я был слеп, а теперь вижу.'],
    thomas: ['20.28|Господь мой и Бог мой!', '11.16|пойдем и мы умрем с ним.'], martha: ['11.21|если бы Ты был здесь, не умер бы брат мой.'],
    'mary-bethany': ['11.32|если бы Ты был здесь, не умер бы брат мой.'], caiaphas: ['11.50|лучше нам, чтобы один человек умер за людей'],
    'judas-iscariot': ['12.5|Для чего бы не продать это миро за триста динариев и не раздать нищим?'], 'beloved-disciple': ['21.7|это Господь.', '13.25|Господи! кто это?'],
    thaddaeus: ['14.22|что это, что Ты хочешь явить Себя нам, а не миру?'], 'pontius-pilate': ['18.38|что есть истина?'],
    'mary-magdalene': ['20.13|унесли Господа моего, и не знаю, где положили Его.'], 'high-priest-maid': ['18.17|и ты не из учеников ли Этого Человека?'],
    'malchus-relative': ['18.26|не я ли видел тебя с Ним в саду?']
  };
  function pVoice(id) {
    var l = PWORDS[String(id).slice(7)] || [];
    for (var i = 0; i < l.length; i++) {
      var x = l[i].split('|'), v = VERSE['JHN.' + x[0]];
      if (v && v.t.indexOf(x[1]) >= 0 && chOpen(chOf(v.id))) return '<figure class="pvoice"><blockquote>«' + esc(x[1].replace(/\.$/, '')) + '»</blockquote><figcaption><button data-act="goverse" data-id="' + v.id + '">Своими словами · ' + esc(ref(v.id)) + I('right', 12, 'currentColor', 2.4) + '</button></figcaption></figure>';
    }
    return '';
  }
  // описание, которое повторяет подпись под именем, второй раз не показываем
  function pLead(e, b, d) { return d && d !== (b.subtitle || e.short) ? '<p class="desc">' + esc(d) + '</p>' : ''; }
  // Короткая карточка (нет событий, или одно и без фактов) не пустеет: стихи, где о человеке говорится (только из прочитанного)
  function pMentions(id, n) {
    var ev = pEvents(id).length; if (ev > 1 || (ev && pFactData(id).open.length)) return '';
    var ms = plMentions(id), open = ms.filter(function (m) { return chOpen(chOf(m.v)); });
    if (!open.length) return '';
    return plSec('В тексте', ms.length + ' ' + plural(ms.length, 'стих', 'стиха', 'стихов'), '<div class="plrows">' + open.slice(0, n).map(function (m) { return '<button class="plrow" data-act="goverse" data-id="' + m.v + '"><b>' + esc(ref(m.v)) + '</b><span>' + esc(verseCut(m.v)) + '</span></button>'; }).join('') + '</div>');
  }
  // Портреты людей читаемой главы загружаются и разбираются заранее: карточка открывается сразу с лицом, без подгрузки
  var PWARM = {};
  function pWarm(n) {
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 350); };
    idle(function () {
      chapterTabs(n).forEach(function (t) {
        if (t.id !== 'people') return;
        t.items.forEach(function (it) {
          var b = personBlock(it.entityId), src = b && b.image;
          if (!src || PWARM[src]) return;
          var im = PWARM[src] = new Image(); im.src = src; if (im.decode) im.decode().catch(function () {});
        });
      });
    });
  }
  function openPerson(id, verse) {
    var e = ent(id), b = personBlock(id) || {}, d = pDesc(b);
    // на узком телефоне фигура и колонка с именем чуть уже, чтобы имя не ложилось на лицо
    var k = app.clientWidth < 380 ? .84 : 1, h = pHead(id, b, { h: 224, base: '--sheet', bw: 200 * k, bh: 192 * k, pad: 0, top: 40, cw: k < 1 ? 176 : 190, tags: 2 }) +
      '<div class="pbody plbody"><div id="alltags"></div>' + pVoice(id) + pLead(e, b, d) + firstLine(e, id) + pTiles(id, b, true) + pFactsBlock(id, true) + pMentions(id, 2) +
      '<div class="plact"><button class="btn" data-act="page" data-id="person" data-p="' + esc(id) + '">Подробнее</button></div></div>';
    openSheet(h, { label: e.name, x: 1, cls: 'hero', re: function () { openPerson(id, verse); } });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
  }
  function pagePerson(id) {
    var e = ent(id), b = personBlock(id) || {}, d = pDesc(b);
    var body = pHead(id, b, { h: 296, base: '--ground', hold: 62, bw: 250, bh: 224, pad: 4, top: 100, cw: 168, tags: 3 }) +
      '<div class="pbody hub plbody"><div id="alltags"></div>' + pVoice(id) + pLead(e, b, d) + firstLine(e, id) + pTiles(id, b, false) + pFactsBlock(id) + pMentions(id, 6) + (b.nameNote ? '<p class="meta" style="margin:0 4px">' + esc(b.nameNote) + '</p>' : '') + '</div>';
    return shell(body);
  }
  /* Портрет из списка переезжает в шапку: копия бюста летит от кружка аватара на своё место (только transform). */
  function flyBust(from) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var sc = app.querySelector('.screen:not(.tghost .screen) .phead.v2'); sc = sc && sc.closest('.screen'); var im = sc && sc.querySelector('.phead.v2 img.bust');
    if (!im || !im.complete || !im.naturalWidth) return;
    var fr = frameOf(im.getAttribute('src')); if (!fr) return;
    var a = app.getBoundingClientRect(), s = sc.getBoundingClientRect(), r = im.getBoundingClientRect(), w = r.width, h = r.height, x = r.left - s.left, y = r.top - s.top;
    var k = from.width / (fr[6] * h), fx = fr[4] * w, fy = fr[5] * h, dx = from.left + from.width / 2 - a.left - (x + fx), dy = from.top + from.height / 2 - a.top - (y + fy);
    var c = im.cloneNode(); c.className = 'bfly'; c.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;transform-origin:' + fx + 'px ' + fy + 'px';
    app.appendChild(c); im.style.visibility = 'hidden';
    var done = function () { if (!c.parentNode) return; c.remove(); im.style.visibility = ''; im.classList.add('seen'); };
    var an = c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')', opacity: .6 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' });
    an.onfinish = done; an.oncancel = done; setTimeout(done, 700);
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest('.lbk[data-id=person]'), av = t && t.querySelector('.av'); if (!av) return;
    var from = av.getBoundingClientRect(); setTimeout(function () { flyBust(from); }, 0);
  }, true);
  // Шапка подстраниц досье: аватар героя, раздел и подпись
  function pTop(id, title, sub) { return '<div class="ptop2">' + (isM(id) ? '<span class="av s40" style="display:flex;align-items:center;justify-content:center;background:var(--surface-2)">' + I('pin', 20, 'var(--m-place)', 2) + '</span>' : avatarOf(id, 's40')) + '<span><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span></div>'; }
  function linkRow(l) {
    var sub = chOpen(l.ch) ? esc(l.verb || '') + (l.ref ? ' <i>· ' + esc(l.ref) + '</i>' : '') : '<i>подробности — дальше по книге</i>';
    return '<button class="lrow" data-act="ent" data-id="' + esc(l.entityId) + '">' + avatarOf(l.entityId, 's40') + '<span><b>' + esc(ent(l.entityId).name || l.title) + '</b><small>' + sub + '</small></span></button>';
  }
  function pageLinks(id) {
    var b = personBlock(id) || {}, L = pLinks(b), e = ent(id), n = L.vis.length;
    var body = pTop(id, 'Библейские связи', e.name + ' · ' + n + ' ' + plural(n, 'человек', 'человека', 'человек'));
    var order = (b.linkOrder || Object.keys(LCAT)).filter(function (c) { return L.vis.some(function (l) { return l.cat === c; }); });
    if (n < 5) {
      body += '<div class="lgrp">' + order.map(function (c) { return '<div class="lsub">' + esc(LCAT[c][0]) + '</div>' + L.vis.filter(function (l) { return l.cat === c; }).map(linkRow).join(''); }).join('') + '</div>';
      var pl = []; pEvents(id).forEach(function (ev) { if (ev.place && chOpen(chOf(ev.ref)) && !pl.some(function (x) { return x[0] === ev.place; })) pl.push([ev.place, ev.ref]); });
      if (pl.length) body += '<div class="lsub" style="padding-top:26px">Где это было</div>' + pl.map(function (x) { var p = ent(x[0]); return '<button class="lrow pl" data-act="ent" data-id="' + esc(x[0]) + '"><span class="ic">' + I('pin', 20, 'var(--m-place)') + '</span><span><b>' + esc(p.name) + '</b><small>' + esc((p.short ? p.short + ' · ' : '') + rangeRef(x[1])) + '</small></span></button>'; }).join('');
    } else {
      var op = ui.lgOpen && ui.lgOpen.hero === id ? ui.lgOpen.cat : null;
      body += '<div class="lgrp">' + order.map(function (c) {
        var ls = L.vis.filter(function (l) { return l.cat === c; }), sp = ls.some(function (l) { return l.special; }), on = op === c;
        return '<button class="lg' + (sp ? ' lgsp' : '') + '" data-act="lgopen" data-id="' + c + '" aria-expanded="' + on + '"><i class="dot" style="background:' + LCAT[c][1] + '"></i><b>' + esc(LCAT[c][0]) + (sp ? ' <em>особая</em>' : '') + '</b><span class="st">' + (on ? '' : ls.slice(0, 3).map(function (l) { return avatarOf(l.entityId, 's28'); }).join('')) + '</span><span class="n">' + ls.length + '</span>' + I(on ? 'down' : 'right', 16, on ? 'currentColor' : 'var(--accent)', 2.2) + '</button>' +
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
    var e = ent(id);
    return shell(pTop(id, 'Факты', e.name) + '<div class="pbody plbody">' + (pFactsBlock(id) || '<div class="empty">Фактов пока нет</div>') + '</div>');
  }
  function pageFamily(id) {
    var e = ent(id), b = personBlock(id) || {}, L = pLinks(b), fam = L.vis.filter(function (l) { return inCat(l, 'family'); }), inTree = {};
    var tr = '', n = fam.length, k = 0;
    if (b.familyTree) { b.familyTree.nodes.forEach(function (x) { inTree[x.entityId] = 1; }); tr = famTree(b.familyTree, id); n = famCnt.n; k = famCnt.hid; }
    var body = pTop(id, 'Семья', e.name + (n ? ' · ' + n + ' ' + plural(n, 'человек', 'человека', 'человек') + (k ? ' (+' + k + ')' : '') : '')) + (tr ? '<div class="sec-h" style="margin:8px 20px 4px">Родословное древо</div>' + tr : '');
    var rest = fam.filter(function (l) { return !inTree[l.entityId]; });
    if (rest.length) body += '<div class="lgrp">' + (b.familyTree ? '<div class="lsub">Ещё родство</div>' : '') + rest.map(function (l) { return linkRow(l.famVerb ? Object.assign({}, l, { verb: l.famVerb }) : l); }).join('') + '</div>';
    return shell(body);
  }
  /* Вход в формат с главной: сначала сам формат (библиотека), настройки — шестерёнкой */
  function gearBtn(fid) { return '<button class="glass" data-act="page" data-id="format" data-p="' + fid + '" aria-label="Настройки формата">' + I('gear', 20, 'currentColor', 2) + '</button>'; }
  function libTitle(t, sub) { return '<h1 class="ptitle" style="margin-top:110px">' + esc(t) + '</h1>' + (sub ? '<p class="meta" style="margin:4px 16px 0">' + sub + '</p>' : ''); }
  function pageLib(fid) {
    var st = H.status(fid), f = FMT[fid], body, o = { right: gearBtn(fid) };
    if (fid === 'bsa.dossier') return pageDossier();
    if (!st.enabled && fid !== 'bsa.game') return shell(libTitle(f.name, esc(f.sub())) + '<div class="empty" style="padding:24px">Формат выключен</div>', { right: o.right, fix: '<button class="btn w" data-act="fswitch" data-id="' + fid + '">Включить</button>' });
    if (fid === 'bsa.map') {
      body = libBody(fid);
      return shell(body, { right: o.right, fix: '<button class="btn w" data-act="page" data-id="map" data-p="">' + I('map', 20, 'currentColor', 2) + 'Открыть карту</button>' });
    }
    if (fid === 'bsa.research') {
      var p = gPlan(), done = H.readCount();
      body = libTitle('Планы', 'Путеводитель по Евангелию') + '<div class="lcards">' + (p ? '<button class="lplan on" data-act="page" data-id="research" data-p=""><span class="mas">' + MASCOT(64, 'joy') + '</span><span class="t"><span class="mono">Мой план</span><b>' + esc(p.plan.title) + '</b><span>' + done + ' из ' + LAST + ' главы</span><span class="bar"><i style="width:' + Math.round(100 * done / LAST) + '%"></i></span></span>' + I('right', 18, 'currentColor', 2) + '</button>' : '') +
        [['Жизнь Иисуса по четырём Евангелиям', 'ffriend'], ['Евангелие за 21 день', 'fchrono'], ['Читаем с семьёй', 'fcomic']].map(function (x) { return '<button class="lplan soon" data-act="toast" data-msg="' + esc(soonMsg(x[0])) + '"><span class="mas">' + I(x[1], 30) + '</span><span class="t"><span class="mono">В полной версии</span><b>' + esc(x[0]) + '</b></span></button>'; }).join('') + '</div>';
      return shell(body, o);
    }
    if (fid === 'bsa.illustrations') {
      var cur = ill(ui.ch) || {}, ss = cur.styles || [];
      body = libTitle('Стили иллюстраций', 'Выбранный стиль — у обложек всех глав') + '<div class="lsty">' + ss.map(function (s) { var on = s.id === cur.styleId; return '<button class="' + (on ? 'on' : '') + '" data-act="setstyle" data-id="' + s.id + '" aria-pressed="' + on + '"><img loading="lazy" decoding="async" src="assets/ill/jhn4-' + s.id + '.webp" alt=""><span class="sh"></span><b>' + esc(s.name) + '</b><span class="m">' + (on ? 'Выбран' : 'Выбрать') + '</span></button>'; }).join('') + '</div>' +
        '<button class="link-card" style="margin:14px 16px 0;width:calc(100% - 32px);justify-content:space-between" data-act="page" data-id="illustrations" data-p="">Все иллюстрации глав' + I('right', 18, 'var(--accent)', 2) + '</button>';
      return shell(body, o);
    }
    var gs = H.status('bsa.game');
    body = libTitle('Игры', 'Игры по событиям Евангелия') + '<div class="lcards"><button class="lgame" data-act="fmtopen" data-id="bsa.game"><span class="pv"><i></i><i></i><i>' + I('fgame', 34, '#F4E6C6', 1.5) + '</i></span><span class="t"><b>Заместитель Пилата</b><span>' + (gs.enabled ? '16+ · решения свайпом' : 'Формат выключен') + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
      [['Квиз для группы', 'fquiz'], ['Запомнить стих', 'fmem']].map(function (x) { return '<button class="lgame soon" data-act="toast" data-msg="' + esc(soonMsg(x[0])) + '"><span class="pv">' + I(x[1], 34, 'var(--muted)', 1.5) + '</span><span class="t"><b>' + x[0] + '</b><span>В полной версии</span></span></button>'; }).join('') + '</div>';
    return shell(body, { right: o.right });
  }
  function pageDossier() {
    return shell(libBody('bsa.dossier'), { right: gearBtn('bsa.dossier') });
  }
  /* Библиотеки персонажей и мест: поиск (без регистра и ё/е), чипы, карточки. Закрытое по главам — без имён и не ищется.
     Список обновляется на месте (#llist), страница не перерисовывается. */
  var lib = { fid: '', q: {}, f: {} };
  var PL = { jerusalem: ['city', 'Иудея'], bethabara: ['city', 'Заиорданье'], jordan: ['water', 'Иорданская долина'], galilee: ['region', 'Галилея'], bethsaida: ['city', 'Галилея'], nazareth: ['city', 'Галилея'], cana: ['city', 'Галилея'], capernaum: ['city', 'Галилея'], 'jerusalem-temple': ['site', 'Иерусалим'], judea: ['region', 'Иудея'], aenon: ['city', 'Иорданская долина'], salim: ['city', 'Иорданская долина'], samaria: ['region', 'Самария'], sychar: ['city', 'Самария'], 'jacobs-well': ['water', 'Самария'], bethesda: ['water', 'Иерусалим'], 'sheep-gate': ['site', 'Иерусалим'], 'galilee-sea': ['water', 'Галилея'], tiberias: ['city', 'Галилея'], 'tiberias-outskirts': ['city', 'Галилея'], 'capernaum-synagogue': ['site', 'Галилея'], bethlehem: ['city', 'Иудея'], 'mt-olives': ['mount', 'Иерусалим'], 'temple-treasury': ['site', 'Иерусалим'], siloam: ['water', 'Иерусалим'], 'solomons-portico': ['site', 'Иерусалим'], bethany: ['city', 'Иудея'], ephraim: ['city', 'Иудея'], zion: ['mount', 'Иерусалим'], kidron: ['water', 'Иерусалим'], 'kidron-garden': ['site', 'Иерусалим'], 'high-priest-courtyard': ['site', 'Иерусалим'], praetorium: ['site', 'Иерусалим'], gabbatha: ['site', 'Иерусалим'], golgotha: ['mount', 'Иерусалим'], arimathea: ['city', 'Иудея'], 'jesus-tomb': ['site', 'Иерусалим'], 'mt-gerizim': ['mount', 'Самария'], 'lazarus-tomb': ['site', 'Иудея'] };
  var LBF = {
    'bsa.dossier': [['all', 'Все'], ['open', 'Прочитанные главы'], ['family', 'Семья'], ['ally', 'Спутники'], ['met', 'Встречи'], ['enemy', 'Противники']],
    'bsa.map': [['all', 'Все'], ['open', 'Открытые'], ['city', 'Города'], ['region', 'Области'], ['water', 'Вода'], ['mount', 'Горы'], ['site', 'Здания и места']]
  };
  var LBX = null, SUBC = {};
  function nrm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function lbIdx() {
    if (LBX) return LBX; LBX = { rel: {}, ev: {}, mn: {} };
    ((window.BSA_CHARS || {})['jesus-christ'] || { rel: [] }).rel.forEach(function (r) { LBX.rel[r[0]] = r[1]; });
    (ENT.events || []).forEach(function (ev) { if (ev.place) LBX.ev[ev.place] = (LBX.ev[ev.place] || 0) + 1; });
    (ENT.mentions || []).forEach(function (m) { LBX.mn[m.e] = (LBX.mn[m.e] || 0) + 1; });
    return LBX;
  }
  function lbSub(k, e) { if (!(k in SUBC)) { var b = personBlock(k) || {}; SUBC[k] = b.subtitle || e.short || ''; } return SUBC[k]; }
  function lbItems(fid) {
    var map = fid === 'bsa.map', q = nrm(lib.q[fid]).trim(), f = lib.f[fid] || 'all', x = lbIdx(), all = [], out = [];
    Object.keys(ENT.entities).forEach(function (k) {
      var e = ENT.entities[k]; if (e.type !== (map ? 'place' : 'person')) return;
      var fc = map ? plFirst(k) : chOf(e.firstRef), it = { k: k, e: e, fc: fc, open: chOpen(fc), cat: map ? (PL[k.slice(6)] || ['site', ''])[0] : x.rel[k.slice(7)] };
      all.push(it);
      if (f === 'open' ? !it.open : f !== 'all' && it.cat !== f) return;
      if (q && (!it.open || (nrm(e.name) + ' ' + nrm((e.aka || []).join(' '))).indexOf(q) < 0)) return;
      out.push(it);
    });
    return { all: all, out: out, locked: all.filter(function (i) { return !i.open; }).length };
  }
  // Крупный портрет в карточке: фигура стоит на нижней кромке рамки (148 px), макушка и плечи не срезаются; без портрета — силуэт
  function lbPortrait(k, b) {
    var f = b.image && !noPort(k) && frameOf(b.image);
    if (!f) return b.avatar ? '<img class="lba" loading="lazy" decoding="async" src="' + fl(b.avatar) + '" alt="">' : '<span class="lbs">' + SILH + '</span>';
    var ih = Math.min(138 / (f[3] - f[1]), 158 / ((f[2] - f[0]) * f[7])), iw = ih * f[7];
    return '<img loading="lazy" decoding="async" src="' + fl(b.image) + '" alt="" style="width:' + iw.toFixed(0) + 'px;height:' + ih.toFixed(0) + 'px;left:calc(50% - ' + (f[4] * iw).toFixed(0) + 'px);top:' + (148 - f[3] * ih).toFixed(0) + 'px">';
  }
  function lbList(fid) {
    var map = fid === 'bsa.map', r = lbItems(fid), x = lbIdx(), n = r.all.length - r.locked;
    var note = '<p class="meta lbn">Открыто ' + n + ' из ' + r.all.length + (r.locked ? ' · остальное откроется по мере чтения' : '') + '</p>';
    if (!r.out.length) return note + '<div class="lbe">' + I('search', 28, 'currentColor', 1.6) + '<b>' + (map ? 'Такого места нет' : 'Такого персонажа нет') + '</b><span>Проверь написание или сбрось фильтр' + (r.locked ? '. Закрытые по главам не ищутся — их имена откроются при чтении' : '') + '</span></div>';
    return note + '<div class="' + (map ? 'lbl' : 'lbg') + '">' + r.out.map(function (it) {
      var k = it.k, e = it.e, act = it.open ? (map ? 'data-act="ent" data-id="' + esc(k) + '"' : 'data-act="page" data-id="person" data-p="' + esc(k) + '"') : 'data-act="toast" data-msg="Откроется, когда дочитаешь до Ин ' + it.fc + '"';
      var av = it.open ? avatarOf(k, 's56') : '<span class="av s56 lk">' + I('lock', 20, 'currentColor', 2) + '</span>';
      if (map) { var ev = x.ev[k] || 0, mn = x.mn[k] || 0, reg = (PL[k.slice(6)] || [0, ''])[1];
        return '<button class="lbr' + (it.open ? '' : ' lock') + '" ' + act + '>' + av + '<span class="t"><b>' + (it.open ? esc(e.name) : 'Место закрыто') + '</b><span>' + (it.open ? esc(e.short || '') : 'Откроется в Ин ' + it.fc) + '</span>' + (it.open ? '<span class="lm">' + esc(reg) + (ev ? ' · ' + ev + ' ' + plural(ev, 'событие', 'события', 'событий') : '') + ' · ' + mn + ' ' + plural(mn, 'упоминание', 'упоминания', 'упоминаний') + '</span>' : '') + '</span>' + I(it.open ? 'right' : 'lock', 16, 'var(--accent)', 2) + '</button>'; }
      var pb = it.open ? personBlock(k) || {} : {}, col = pb.color || ['#3A4A51', '#22323A'];
      return '<button class="lbk' + (it.open ? '' : ' lock') + '" ' + act + '><span class="lbp" style="--c0:' + col[0] + ';--c1:' + col[1] + (pb.ring ? ';--ring:' + pb.ring : '') + '">' + (it.open ? lbPortrait(k, pb) : '<span class="lbs">' + SILH + '</span><span class="lbl-k">' + I('lock', 16, 'currentColor', 2.2) + '</span>') + '</span><span class="lbx"><b>' + (it.open ? esc(e.name) : 'Ещё впереди') + '</b><span class="ls">' + (it.open ? esc(lbSub(k, e)) : 'Познакомитесь в Ин ' + it.fc) + '</span>' + (it.open && e.firstRef ? '<span class="lr">С ' + esc(ref(e.firstRef)) + '</span>' : '') + '</span></button>';
    }).join('') + '</div>';
  }
  function lbChips(fid) { var f = lib.f[fid] || 'all'; return LBF[fid].map(function (c) { return '<button data-act="libf" data-id="' + c[0] + '" aria-pressed="' + (c[0] === f) + '"' + (c[0] === f ? ' class="on"' : '') + '>' + c[1] + '</button>'; }).join(''); }
  function libBody(fid) {
    var map = fid === 'bsa.map'; lib.fid = fid;
    return libTitle(map ? 'Карта' : 'Персонажи', map ? 'Земля Евангелий — места и события' : 'Люди Евангелия и их связи') + '<div class="search lbq"><label>' + I('search', 20, 'currentColor', 2) + '<input id="lsq" type="search" autocomplete="off" placeholder="' + (map ? 'Найти место' : 'Найти по имени') + '" value="' + esc(lib.q[fid] || '') + '" aria-label="Поиск"></label></div><div class="lbc" id="lchips">' + lbChips(fid) + '</div><div id="llist">' + lbList(fid) + '</div><div style="height:100px"></div>';
  }
  function libRefresh() { var c = document.getElementById('lchips'), l = document.getElementById('llist'); if (c) c.innerHTML = lbChips(lib.fid); if (l) l.innerHTML = lbList(lib.fid); }
  app.addEventListener('input', function (e) { if (e.target.id === 'lsq') { lib.q[lib.fid] = e.target.value; libRefresh(); } });
  function pageFacts() {
    var list = BSA.discoveries.list('bsa.research', 'fact').map(function (d) { return markOf(d.id); }).filter(Boolean);
    return titled('Факты', (list.length ? '<ul class="list">' + list.map(function (g) { return '<li><button class="frow" data-act="goverse" data-id="' + g.verseId + '"><span class="thumb">' + MASCOT(40) + '</span><span class="t"><b>' + esc(g.mark.title) + '</b><span class="s">' + esc(ref(g.verseId)) + '</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button></li>'; }).join('') + '</ul>' : '<div class="empty">Фактов пока нет<button class="btn sm" data-act="read" data-ch="4">Читать Ин 4</button></div>'));
  }
  function pageIll() {
    var b = ill(4) || {};
    return titled('Иллюстрации', '<div style="margin:16px;display:grid;grid-template-columns:1fr 1fr;gap:10px">' + TEXT.chapters.map(function (c) { var bb = ill(c.n), open = H.isRead(c.n) || !!(bb && bb.image); return '<button data-act="read" data-ch="' + c.n + '" style="position:relative;height:200px;border-radius:18px;overflow:hidden;background:' + (open ? 'var(--surface)' : 'none') + ';border:' + (open ? '0' : '1px dashed rgba(242,246,248,.18)') + '">' + (bb && bb.image ? '<img loading="lazy" decoding="async" src="' + bb.image + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '') + '<span style="position:absolute;left:12px;bottom:10px;font:900 28px/1 var(--f);color:#F2F6F8">' + c.n + '</span></button>'; }).join('') + '</div>');
  }
  var GAME_CH = 'JHN.18';
