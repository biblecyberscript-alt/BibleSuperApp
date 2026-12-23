  /* ---------- Путеводитель ---------- */
  var TOUR = [
    { t: 'Встреча', d: 'Один стих и слои вокруг него: пометки, человек, место, вопрос, картина, выбор.', say: 'Приложение начинается с главного: текст Библии неизменен, а всё остальное — форматы, как приложения в телефоне, рядом с ним.', run: function () { ui.onboarded = false; onb = 0; go('home'); } },
    { t: 'Глава с обложкой', d: 'Иоанн 4: иллюстрация и лента форматов.', say: 'Каждая глава начинается с иллюстрации. Под ней лента форматов: люди, места, события главы — и всё, что ещё подключено.', run: function () { enable(['bsa.illustrations', 'bsa.map', 'bsa.dossier']); goRead(4); } },
    { t: 'Человек из текста', d: 'Нажатие на имя — превью.', say: 'Имена подчёркнуты. Нажимаем — и видим, кто это: семья, библейские связи, хроника по прочитанному, без забегания вперёд.', run: function () { enable(['bsa.dossier']); goRead(4, 'JHN.4.9'); setTimeout(function () { openPerson('person:samaritan-woman', 'JHN.4.9'); }, 400); } },
    { t: 'Маршрут', d: 'Из Иудеи в Галилею.', say: 'Значок пути на поле показывает, откуда и куда шёл Иисус.', run: function () { enable(['bsa.map']); goRead(4, 'JHN.4.3'); setTimeout(function () { var r = (ROUTES['JHN.4.3'] || [])[0]; if (r) openRoute(r.id); }, 400); } },
    { t: 'Вопрос на полях', d: 'Вопрос к читателю и ответ с источниками.', say: 'Исследование задаёт вопрос к трудному месту. Ответ — сразу в тексте, с источниками.', run: function () { enable(['bsa.map', 'bsa.dossier', 'bsa.research']); goRead(4, 'JHN.4.9'); setTimeout(function () { openAsk('samaritan-water', 'JHN.4.9'); }, 500); } },
    { t: 'Конец главы', d: 'Итог и превью следующей главы.', say: 'В конце — тихий итог и приглашение в следующую главу.', run: function () { goRead(4); setTimeout(function () { var sc = document.getElementById('rscroll'), e = document.getElementById('end'); if (sc && e) sc.scrollTo({ top: e.offsetTop - 120, behavior: 'smooth' }); }, 300); } },
    { t: 'Главная', d: 'Глава с обложкой и форматы вокруг неё.', say: 'Сверху — продолжение чтения с закладки. Ниже все форматы: живые, идеи сообщества и пустые места под новые. Это экосистема, а не одна читалка.', run: function () { go('home'); } },
    { t: 'Мастерская', d: 'Каталог: сборки, новое, авторы.', say: 'Всё дополнительное — форматы. Их включают и выключают, а новые приходят от сообщества.', run: function () { ui.wsTab = 'shop'; go('workshop'); } },
    { t: 'Установка формата', d: 'Страница формата и кнопка установки.', say: 'У каждого формата своя страница: что он делает, кто автор. Установил — и он появился в ленте главы и на главной.', run: function () { ui.tab = 'workshop'; ui.stack = [{ id: 'format', params: { id: 'bsa.research' } }]; render(); } },
    { t: 'Карта и персонажи вместе', d: 'События и участники.', say: 'Форматы усиливают друг друга: на карте видны события и их участники.', run: function () { enable(['bsa.map', 'bsa.dossier']); ui.stack = [{ id: 'map', params: { id: 'jhn-4-samaritan' } }]; var ev = (ENT.events || []).filter(function (e) { return e.ref.indexOf('JHN.4.') === 0; })[0]; if (ev) ui.stack[0].params.id = ev.id; render(); } },
    { t: 'Игра «Заместитель Пилата»', d: 'Открыт сразу; совет — сначала прочитать всю книгу.', say: 'Игра по мотивам открыта сразу. Перед стартом приложение советует прочитать всё Евангелие от Иоанна, но не запрещает играть.', run: function () { enable(['bsa.dossier', 'bsa.game']); ui.stack = [{ id: 'game', params: {} }]; render(); } }
  ];
  function enable(ids) { ids.forEach(function (id) { if (!H.status(id).wanted) setFormat(id, true); }); }
  function go(tab) { closeSheet(true); ui.stack = []; tabBack = jumpBack = null; ui.tab = tab; saveUi(); render(); }
  function runStep(i) { ui.step = i; if (i > 0) ui.onboarded = true; TOUR[i].run(); renderPresenter(); }
  function renderPresenter() {
    var s = TOUR[ui.step];
    if (presenter) presenter.innerHTML = '<div class="p-head"><img src="assets/brand/logo-mark.webp" alt="BSA"><span><b>Показ BSA</b><small>8 шагов · 5 минут</small></span></div><div class="p-list">' + TOUR.map(function (x, i) { return '<button class="p-step' + (ui.step === i ? ' on' : '') + '" data-act="step" data-id="' + i + '"><span class="n">' + (i + 1) + '</span><span><b>' + x.t + '</b><span>' + x.d + '</span></span></button>'; }).join('') + '</div>' +
      '<div class="p-say"><b>' + (s ? 'Что сказать' : 'Как показывать') + '</b>' + esc(s ? s.say : 'Нажимайте шаги по порядку — приложение само откроет нужный экран. Дальше можно трогать телефон руками.') + '</div>' +
      '<div class="p-tools"><button data-act="demo" data-id="enableAll">Все форматы</button><button data-act="demo" data-id="disableAll">Без форматов</button><button data-act="demo" data-id="readAll">Книга прочитана</button><button data-act="demo" data-id="reset">Сброс</button></div>';
    var old = app.querySelector('.pstrip'); if (old) old.remove();
    if (ui.show && window.innerWidth < 1080) { var d = document.createElement('div'); d.className = 'pstrip'; d.innerHTML = (ui.step > 0 ? '<button data-act="step" data-id="' + (ui.step - 1) + '" aria-label="Шаг назад">Назад</button>' : '') + '<span class="t">' + (s ? (ui.step + 1) + '/' + TOUR.length + ' · ' + s.t : 'Показ') + '</span><button class="nx" data-act="step" data-id="' + Math.min(TOUR.length - 1, ui.step + 1) + '">Далее</button><button data-act="showmode" aria-label="Выйти из показа">×</button>'; app.appendChild(d); }
    app.classList.toggle('pshow', !!app.querySelector('.pstrip'));
  }

  /* ---------- Мелочи ---------- */
  function toast(msg) { var o = app.querySelector('.toast'); if (o) o.remove(); var d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite'); d.textContent = msg; app.appendChild(d); setTimeout(function () { d.style.transition = 'opacity .3s'; d.style.opacity = 0; setTimeout(function () { d.remove(); }, 320); }, 2400); }
  function openTarget(open, params) {
    var c = /^chapter:JHN\.(\d+)/.exec(open || '');
    if (c) { var mo = app.querySelector('.gmo'); if (mo) mo.remove(); var n = +c[1]; ui.gStep = params && params.stepId ? { id: params.stepId, ch: n } : null; gReset(); var tv0 = params && params.verseId && params.verseId !== 'JHN.' + n + '.1' ? params.verseId : null, rf = !(params && params.stepId), b0 = ui.bm;
      if (!rf && b0 && b0.ch === n && b0.v > (tv0 ? vOf(tv0) : 1)) { var nx0 = (gPlan() || {}).next, em = nx0 && nx0.stepId === params.stepId && /:(\d+)(?:[–-](\d+))?$/.exec(nx0.label || ''); if (!em || b0.v <= +(em[2] || em[1])) tv0 = 'JHN.' + n + '.' + b0.v; else rf = true; }  // закладка внутри шага — входим с неё; за шагом — закладку назад не откатываем
      goRead(n, tv0, rf); return; }
    var m = /^page:([\w.-]+)/.exec(open || ''); if (!m) return;
    var id = m[1] === 'dossier' && params && params.entityId ? 'person' : m[1];
    closeSheet(true); var mo2 = app.querySelector('.gmo'); if (mo2) mo2.remove(); ui.stack.push({ id: id, params: Object.assign({}, params || {}, { id: params && (params.entityId || params.routeId || params.eventId) }) }); render();
  }

  // Тема — это только цвета: экран не пересобираем (прокрутка, лист и фокус остаются как были).
  // Пересобрать нужно лишь там, где палитра зашита в адрес живой карты
  function setTheme(id) {
    ui.theme = id; saveUi();
    var radios = app.querySelectorAll('#layer [data-act=theme]');
    if (!radios.length || app.querySelector('iframe')) { render(); openAa(true); return; }
    app.setAttribute('data-theme', id === 'light' ? 'light' : 'dark');
    radios.forEach(function (b) { var on = b.dataset.id === id; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }

  /* ---------- События ---------- */
  var press = null;
  app.addEventListener('pointerdown', function (e) {
    var v = e.target.closest('.scr .v'); if (!v || e.target.closest('[data-act]')) return;
    press = setTimeout(function () { press = 'fired'; openVerse(v.dataset.vid); }, 480);
  });
  ['pointerup', 'pointercancel', 'pointermove'].forEach(function (t) { app.addEventListener(t, function (e) { if (press && press !== 'fired' && (t !== 'pointermove' || Math.abs(e.movementY) > 2)) { clearTimeout(press); press = null; } }); });
  app.addEventListener('change', function (e) { if (e.target.id === 'gcity') { ui.gCity = e.target.value.trim(); render(); } });
  app.addEventListener('input', function (e) { if (e.target.id === 'sq') { sq = e.target.value; var pos = e.target.selectionStart; render(); var i = document.getElementById('sq'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } } });
  document.addEventListener('click', function (e) {
    if (press === 'fired') { press = null; e.preventDefault(); return; }
    if (gOpenNow && !e.target.closest('.gcl') && !e.target.closest('.gm.g')) { gCloseCloud(); if (!e.target.closest('[data-act]')) return; }
    var t = e.target.closest('[data-act]'); if (!t) { if (!ui.vHint && e.target.closest('.scr .v')) { ui.vHint = true; saveUi(); toast('Удерживайте стих — копировать или поделиться'); } return; }
    var a = t.dataset.act, id = t.dataset.id;
    if (t.tagName === 'A') e.preventDefault();
    var nk = navHint(a, t, id);
    if (nk) soon(nk.kind, nk.dir || 1, function () { act(a, id, t); }, t);
    else act(a, id, t);
  });
  // «Назад» на карте ведёт страница карты (07): там экран собирается раньше, чем что-то двинется.
  // Поэтому шапка карты уходит сразу, а само нажатие повторяем следующим кадром
  var again = false;
  document.addEventListener('click', function (e) {
    if (again) return;
    var t = e.target.closest && e.target.closest('.mapscr [data-act=back]'), top = t && t.closest('.ptop');
    if (!top || !top.animate || reduced() || document.hidden) return;
    e.stopPropagation(); e.preventDefault(); flush();
    var a = top.animate([{ translate: '0px 0px', opacity: 1 }, { translate: '0px -100px', opacity: 0 }], { duration: 260, easing: LEAD, fill: 'forwards' }); a.currentTime = AHEAD;
    var p = pend = { run: function () { if (pend !== p) return; pend = null; clearTimeout(p.guard); again = true; try { if (t.isConnected) t.click(); } finally { again = false; a.cancel(); } } };
    requestAnimationFrame(function () { setTimeout(p.run, 0); }); p.guard = setTimeout(p.run, 250);
  }, true);
  // Какой переход вызовет нажатие (null — экран не меняется): по нему движение начинается раньше сборки (01, soon).
  // Ошибиться не страшно: переход всё равно выводится из того, что получилось, а лишний разбег отменяется
  function navHint(a, t, id) {
    var deep = ui.stack.length, inBook = ui.tab === 'bible' && !deep;
    function side(tab) { return TABS.indexOf(tab) > TABS.indexOf(ui.tab) ? 1 : -1; }
    function toTab(tab) { return tab !== ui.tab ? { kind: 'tab', dir: side(tab) } : deep ? { kind: 'pop' } : null; }
    function read(n) { if (!(n >= 1 && n <= LAST)) return null; if (inBook) return n === ui.ch && ui.chTab === 'text' ? null : n === ui.ch ? { kind: 'chtab' } : { kind: 'chapter', dir: n > ui.ch ? 1 : -1 }; return toTab('bible'); }
    var push = { kind: 'push' };
    switch (a) {
      case 'tab': return toTab(id);
      case 'ws': case 'wsideas': return toTab('workshop');
      case 'back': return deep ? { kind: 'pop' } : null;
      case 'read': return read(+t.dataset.ch);
      case 'door': return inBook ? { kind: 'door' } : null;
      case 'continue': case 'bmback': return ui.bm ? read(ui.bm.ch) : null;
      case 'goverse': return read(chOf(id));
      case 'findday': case 'hmg': return read(chOf(t.dataset.v));
      case 'chpick': case 'search': case 'fmtlib': case 'vmore': case 'fmtopen': case 'rguide': return push;
      case 'page': return t.dataset.id === 'map' ? null : push;
      case 'open': var o = /^chapter:JHN\.(\d+)/.exec(t.dataset.open || ''); return o ? read(+o[1]) : /^page:/.test(t.dataset.open || '') ? push : null;
      case 'chtab': return id !== ui.chTab && inBook ? { kind: 'chtab' } : null;
      case 'viewer': return inBook && !viewer ? { kind: 'viewer' } : null;
      case 'ent': case 'mplace': case 'aa': case 'layers': case 'about': case 'meet': case 'bpv': case 'folder': return { kind: 'sheet' };
      case 'g': return /^(chapter|intro|image|factsheet|menu|plsrc)$/.test(t.dataset.g) ? { kind: 'sheet' } : null;
    }
    return null;
  }
  function act(a, id, t) {
    switch (a) {
      case 'g': guideAct(t.dataset.g, t); break;
      case 'tab': closeSheet(true); closeAsk(true); ui.stack = []; tabBack = jumpBack = null; ui.tab = id; saveUi(); render(); break;
      case 'back': var bk = ui.stack.pop(); render(); if (bk && bk.reSheet) bk.reSheet(); break;
      case 'libf': lib.f[lib.fid] = id; libRefresh(); break;
      case 'read': if (+t.dataset.ch >= 1 && +t.dataset.ch <= LAST) { var rn = +t.dataset.ch, rb = ui.bm; goRead(rn, null, rb && rb.ch !== rn && rb.v > 1 && !H.isRead(rb.ch) ? 2 : undefined); } break;
      case 'door': openDoor(+t.dataset.ch); break;
      case 'bmback': var bb = ui.bm; if (bb) goRead(bb.ch, bb.v > 1 ? 'JHN.' + bb.ch + '.' + bb.v : null); break;
      case 'continue': var bm =ui.bm || { ch: 1, v: 1 }; goRead(bm.ch, bm.v > 1 ? 'JHN.' + bm.ch + '.' + bm.v : null); ui.eng = bm.ch; break;
      case 'chtab': switchTab(id); break;
      case 'chpick': closeSheet(true); closeAsk(true); ui.stack.push({ id: 'biblib', params: {} }); render(); break;
      case 'blt': ui.libT = ui.libT === id ? '' : id; render(); break;
      case 'blb': ui.libB = ui.libB === id ? '' : id; render(); break;
      case 'bpv': openChPreview(+t.dataset.ch); break;
      case 'aa': openAa(); break;
      case 'fs': ui.fs = +id; saveUi(); render(); openAa(true); break;
      case 'theme': setTheme(id); break;
      case 'marks': ui.marks = !ui.marks; saveUi(); render(); openAa(true); break;
      case 'viewer': openViewer(); break;
      case 'vclose': closeViewer(); break;
      case 'vnext': if (viewer) viewer.next(1); break;
      case 'vimg': shareImg(); break;
      case 'vcopy': case 'vshare': var vt = verseQuote(t.dataset.vid); if (t.dataset.act === 'vshare') { if (navigator.share) { navigator.share({ text: vt }).catch(function () {}); break; } } copyText(vt); toast('Скопировано'); break;
      case 'ent': remQ(); closeAsk(true); if (t.classList.contains('e')) t.classList.add('on'); var row = t.closest('.v'); openEntity(id, row ? row.dataset.vid : null); break;
      case 'alltags': var b = personBlock(id) || {}, box = document.getElementById('alltags'); if (box) box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px"><b style="font:700 15px var(--f)">Все теги <span class="meta">' + b.tags.length + '</span></b><button class="meta" data-act="tagsclose">Свернуть</button></div><div class="tags">' + b.tags.map(function (x) { return '<span class="tag" style="background:var(--surface-2)">' + esc(x) + '</span>'; }).join('') + '</div>'; break;
      case 'tagsclose': var bx = document.getElementById('alltags'); if (bx) bx.innerHTML = ''; break;
      case 'route': closeAsk(true); openRoute(id); break;
      case 'ask': openAsk(id, t.dataset.v); break;
      case 'sclose': closeSheet(); break;
      case 'goverse': remQ(); closeSheet(true); goRead(chOf(id), id, 1); break;
      case 'mplace': openPlace(mapId(id)); break;   // объект карты из списка «Внутри области»
      case 'page': var rs = sheetOn ? sheetRe : null; closeSheet(true); closeAsk(true); ui.stack.push({ id: id, params: { id: t.dataset.p }, reSheet: rs }); render(); break;
      case 'open': var prm = null; try { prm = JSON.parse(t.dataset.params || '{}'); } catch (x) {} openTarget(t.dataset.open, prm); break;
      case 'mapev': ui.stack[ui.stack.length - 1].params = { id: id }; render(); break;
      case 'sqex': sq = id; render(); setTimeout(function () { var i = document.getElementById('sq'); if (i) { i.focus(); i.setSelectionRange(sq.length, sq.length); } }, 50); break;
      case 'search': sq = ''; ui.stack.push({ id: 'search', params: {} }); render(); setTimeout(function () { var i = document.getElementById('sq'); if (i) i.focus(); }, 50); break;
      case 'findday': goRead(chOf(t.dataset.v), t.dataset.v, 1); setTimeout(function () { openAsk(id, t.dataset.v); }, 450); break;
      case 'fmtopen': ui.stack.push({ id: FMT[id].page === 'research' ? 'research' : 'format', params: { id: id } }); if (id === 'bsa.game') ui.stack[ui.stack.length - 1] = { id: 'game', params: {} }; render(); break;
      case 'kv': var kvr = t.closest('.v'); if (kvr) t.setAttribute('aria-expanded', kvr.classList.toggle('kvo')); break;
      case 'kvgo': ui.stack = []; goRead(1, 'JHN.1.14'); break;
      case 'fmtlib': ui.stack.push({ id: 'lib', params: { id: id } }); render(); break;
      case 'soonall': ui.soonAll = true; render(); break;
      case 'hmg': var hm = t; goRead(chOf(t.dataset.v), t.dataset.v, 1); setTimeout(function () { guideAct(hm.dataset.g, hm); }, 450); break;
      case 'wsideas': closeSheet(true); ui.stack = []; tabBack = jumpBack = null; ui.tab = 'workshop'; ui.wsTab = 'shop'; ui.wsCat = 'all'; saveUi(); render(); var wi = app.querySelector('#wsIdeas'), ws = wi && wi.closest('.scroll'); if (ws) ws.scrollTop = wi.offsetTop - 56; break;
      case 'want': toggleWant(id, t); break;
      case 'ws': closeSheet(true); ui.stack = []; tabBack = jumpBack = null; ui.tab = 'workshop'; ui.wsTab = id; saveUi(); render(); break;
      case 'fswitch': fToggle(id); render(); break;
      case 'fdel': if (delArm === id) { delArm = null; BSA.setInstalled(id, false); toast(FMT[id].name + ': удалено. Вернуть можно в Каталоге'); } else { delArm = id; toast('Нажмите «Удалить» ещё раз'); setTimeout(function () { if (delArm === id) { delArm = null; if (ui.stack.length && ui.stack[ui.stack.length - 1].id === 'format') render(); } }, 4000); } render(); break;
      case 'setstyle': BSA.settings.set('bsa.illustrations', 'styleId', id); render(); break;
      case 'vt': vOpen = vOpen === id ? null : id; render(); break;
      case 'vmore': ui.stack.push({ id: 'vitrine', params: { id: id } }); render(); break;
      case 'vadd': var x = VITRINE.filter(function (v) { return v.id === id; })[0]; if (x.fid) { setFormat(x.fid, true); render(); } else toast('В полной версии: форматы от сообщества.'); break;
      case 'showmode': ui.show = !ui.show; saveUi(); render(); break;
      case 'toast': toast(t.dataset.msg); break;
      case 'sref': var sc0 = +t.dataset.c, sv0 = +t.dataset.v; if (t.dataset.b === 'Ин' && sc0 >= 1 && sc0 <= LAST) { var sid = 'JHN.' + sc0 + '.' + sv0; closeSheet(true); goRead(sc0, sv0 > 1 && VERSE[sid] ? sid : null, 1); } else toast('Эта книга появится с выходом приложения'); break;
      case 'layers': openLayers(); break;
      case 'meet': openMeeting(+t.dataset.ch || 0); break;
      case 'mnav': openMeeting(+t.dataset.ch); break;
      case 'mgo': var mb0 = document.querySelector('#layer .body'); meetBack = { n: meetCur, y: mb0 ? mb0.scrollTop : 0 }; remQ(); closeSheet(true); goRead(chOf(id), id, 1); break;
      case 'mtback': var mb1 = meetBack; meetBack = null; var mc = document.getElementById('mtchip'); if (mc) mc.remove(); if (mb1) openMeeting(mb1.n, mb1.y); break;
      case 'mcopy': case 'mshare': var mt = meetText(meetCur); if (t.dataset.act === 'mshare' && navigator.share) { navigator.share({ text: mt }).catch(function () {}); break; } copyText(mt); toast('Скопировано'); break;
      case 'lswitch': fToggle(id); render(); openLayers(true); break;
      case 'nextstyle': nextStyle(+t.dataset.ch || ui.ch, t.dataset.id, +t.dataset.dir || 1); break;
      case 'hedit': ui.hedit = !ui.hedit; render(); if (ui.hedit) toast('В полной версии: порядок и состав плиток.'); break;
      case 'folder': openGames(); break;
      case 'wscat': ui.wsCat = id; render(); break;
      case 'onbfs': ui.fs = +id; saveUi(); app.style.setProperty('--fs', ui.fs + 'px'); app.dataset.big = ui.fs >= 26 ? 2 : ui.fs >= 20 ? 1 : 0; showOnboarding(); break;
      case 'onbsel': var sel = ui.onbSel || (ui.onbSel = LIVE2.filter(function (x) { return H.on(x[0]); }).map(function (x) { return x[0]; })), k = sel.indexOf(id); if (k >= 0) sel.splice(k, 1); else sel.push(id); showOnboarding(); break;
      case 'rguide': openTarget('page:research', {}); break;
      case 'marks2': ui.marks = !ui.marks; saveUi(); closeAsk(true); (function () {
        // без render(): шапка и меню остаются как были, перерисовываем только текст, кнопку и чип
        var scr = document.getElementById('scr'), mk = app.querySelector('.mk');
        if (!scr || !mk) { render(); return; }
        scr.classList.toggle('clean', !ui.marks); scr.innerHTML = CH[ui.ch].verses.map(function (v) { return verseRow(v); }).join(''); alignMarks();
        mk.outerHTML = marksBtn();
        var ch0 = app.querySelector('.gchip'); if (ch0) ch0.remove();
        if (G() && ui.marks && ui.chTab === 'text') { var scn = scr.closest('.screen'); if (scn) scn.insertAdjacentHTML('beforeend', gChipHtml(ui.ch)); }
      })(); break;
      case 'lmarks': ui.marks = !ui.marks; saveUi(); render(); openLayers(true); break;
      case 'lswitch2': setFormat(id, true); render(); toast(id === 'bsa.keyverses' ? 'Включено: откройте главу и найдите ключевые стихи' : 'Формат добавлен'); break;
      case 'packadd': PACKS.filter(function (p) { return p.id === id; })[0].items.forEach(function (k) { if (k.indexOf('bsa.') === 0 && !H.status(k).wanted) setFormat(k, true); }); render(); toast('Сборка добавлена. В полной версии: подключение идей-форматов.'); break;
      case 'lgopen': var lh = (ui.stack[ui.stack.length - 1].params || {}).id; ui.lgOpen = { hero: lh, cat: ui.lgOpen && ui.lgOpen.hero === lh && ui.lgOpen.cat === id ? null : id }; render(); break;
      case 'fcopen': var fh = (ui.stack[ui.stack.length - 1].params || {}).id; ui.fcOpen = { hero: fh, cat: ui.fcOpen && ui.fcOpen.hero === fh && ui.fcOpen.cat === id ? null : id }; render(); break;
      case 'famrow': var hero = (ui.stack[ui.stack.length - 1].params || {}).id; if (!ui.famOpen || ui.famOpen.hero !== hero) ui.famOpen = { hero: hero }; ui.famOpen[id] = !ui.famOpen[id]; render(); break;
      case 'gswipe': BSA.command('bsa.game', 'choose', { chapterId: GAME_CH, cardId: ((H.zone('pages', { chapterId: GAME_CH }).filter(function (x) { return x.formatId === 'bsa.game'; })[0] || {}).sections || [{}])[0].items[(((H.zone('pages', { chapterId: GAME_CH }).filter(function (x) { return x.formatId === 'bsa.game'; })[0] || {}).sections || [{}])[0].index) || 0].id, choice: id }); render(); break;
      case 'greset': BSA.storage.set('bsa.game', GAME_CH, []); render(); break;
      case 'spmenu': case 'spled': case 'spstamp': case 'spgo': case 'spag': case 'spslot': case 'spsend': case 'spdefer': case 'sptag': case 'spsheet': case 'sppurse': case 'spref': case 'spdos': case 'spobj': case 'spschelp': spDo(a, t); break;
      case 'step': runStep(+id); break;
      case 'howto': startCoach(''); break;
      case 'about': openSheet('<div class="pad"><div><h2>О приложении</h2><span class="meta">Bible Super App · прототип</span></div><p>Библия. Слово в слово. Текст не меняется, всё остальное находится рядом с ним.</p><p>Карта, персонажи, путеводитель, иллюстрации и игра — это форматы. Их ставят из Мастерской и убирают одним нажатием.</p><p>Форматы работают вместе: одно нажатие на место в тексте — и карта покажет его, персонажи — кто там был, путеводитель — что важно знать.</p><p class="meta">Это демонстрационная версия: часть форматов показана заглушками.</p></div>', { label: 'О приложении' }); break;
      case 'coach': if (id === 'next' && coach.i < COACH.length - 1) { coach.i++; coachDraw(); } else endCoach(); break;
      case 'onb':
        if (id === 'next') { onb++; showOnboarding(); }
        else { if (id === 'done' && ui.onbSel) LIVE2.forEach(function (x) { setFormat(x[0], ui.onbSel.indexOf(x[0]) >= 0); }); ui.onbSel = null; ui.onboarded = true; onb = 0; saveUi(); var d = app.querySelector('.onb'); if (d) d.remove(); if (!ui.coached && !ui.show) startCoach(id === 'done' ? 'read' : ''); else if (id === 'done') goRead(1); else render(); }
        break;
      case 'demo':
        var D = BSA.demo;
        if (id === 'resetc' && !rstArm) { rstArm = 1; setTimeout(function () { rstArm = 0; render(); }, 4000); render(); break; }
        if (id === 'reset' || id === 'resetc') { rstArm = 0; D.reset(); try { localStorage.removeItem(UI_KEY); localStorage.removeItem('bsa.rq'); } catch (x) {} ui.theme = 'dark'; ui.fs = 14; ui.fsv = ui.styleHint = ui.vHint = undefined; ui.marks = true; ui.wsTab = 'mine'; ui.onboarded = false; ui.coached = false; ui.tab = 'home'; ui.stack = []; ui.step = -1; ui.bm = { ch: 1, v: 1 }; ui.pos = {}; ui.eng = null; onb = 0; }
        else if (id === 'readAll') { D.readAll(); toast('Вся книга отмечена прочитанной'); }
        else if (id === 'enableAll') D.enableAll(); else if (id === 'disableAll') D.disableAll();
        render(); break;
    }
  }
  // Живая карта в превью: проявить, когда карта сообщит об отрисовке (в полную карту ведёт кнопка «На карте»)
  window.addEventListener('message', function (e) {
    var t = e.data && e.data.type, fr = Array.prototype.filter.call(app.querySelectorAll('iframe.live, iframe.lv'), function (f) { return f.contentWindow === e.source; })[0];
    if (!fr) return;
    if (t === 'bsa-map-ready') fr.classList.add('on');
    if (e.data.cam && fr.classList.contains('lv')) mapCam = { k: mapKey(fr.src), cam: e.data.cam };   // кадр превью → старт полной карты
  });
  // Живая карта на странице: «Подробнее» в карточке карты → превью места/области в приложении (договор bsa-map-select)
  window.addEventListener('message', function (e) {
    var d = e.data || {}; if (d.type !== 'bsa-map-select' || !d.key) return;
    var fr = app.querySelector('iframe.mapfull'); if (!fr || fr.contentWindow !== e.source) return;
    if (d.cards) Object.keys(d.cards).forEach(function (k) { MOBJ[k] = d.cards[k]; });
    MOBJ[d.key] = d.card || MOBJ[d.key] || { name: d.name || d.key };
    var id = mapId(d.key);   // Галилея, Иудея, Иордан… — это места Ин: открываются со всеми их блоками
    openPlace(id, null, true);
  });
  // Страницы с обложкой: при прокрутке кнопка «Назад» уходит в непрозрачную шапку с названием страницы
  app.addEventListener('scroll', function (e) {
    var sc = e.target; if (!sc.classList || !sc.classList.contains('scroll')) return;
    var top = sc.parentElement && sc.parentElement.querySelector(':scope > .ptop'); if (!top) return;
    var h1 = sc.querySelector('h1'), lim = h1 ? h1.offsetTop + h1.offsetHeight - 56 : 220, on = sc.scrollTop > lim;
    if (on !== top.classList.contains('solid')) { top.classList.toggle('solid', on); var t = top.querySelector('.ptt'); if (t && h1) t.textContent = h1.textContent; }
  }, true);
  // Горизонтальные ленты (сборки, чипы, стол в игре и др.): мышью — перетаскиванием, колесом — вбок.
  // Пальцем они листаются сами. Карусель главной (.htr) и карта игры (#spcard) ведут свои жесты.
  (function () {
    function rail(t) {
      for (var el = t; el && el !== app && el.nodeType === 1; el = el.parentElement) {
        if (el.id === 'htr' || el.id === 'spcard') return null;
        var ox = getComputedStyle(el).overflowX;
        if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 2) return el;
      }
      return null;
    }
    var r = null, x0 = 0, s0 = 0, moved = false, just = false;
    app.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; r = rail(e.target); if (r) { x0 = e.clientX; s0 = r.scrollLeft; moved = false; } }, true);
    window.addEventListener('pointermove', function (e) {
      if (!r) return;
      if (!moved && Math.abs(e.clientX - x0) > 6) { moved = true; r.style.scrollSnapType = 'none'; r.style.scrollBehavior = 'auto'; r.classList.add('dragx'); }
      if (moved) { r.scrollLeft = s0 - (e.clientX - x0); e.preventDefault(); }
    });
    window.addEventListener('pointerup', function () { if (!r) return; if (moved) { r.style.scrollSnapType = ''; r.style.scrollBehavior = ''; r.classList.remove('dragx'); just = true; setTimeout(function () { just = false; }, 0); } r = null; });
    app.addEventListener('click', function (e) { if (just) { e.stopPropagation(); e.preventDefault(); just = false; } }, true);
    app.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
      var el = rail(e.target); if (!el || el.id === 'htr') return;
      var max = el.scrollWidth - el.clientWidth, d = e.deltaY;
      if ((d < 0 && el.scrollLeft <= 0) || (d > 0 && el.scrollLeft >= max - 1)) return;  // край ленты — дальше листается страница
      el.scrollLeft += d; e.preventDefault();
    }, { passive: false });
  })();
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (viewer) closeViewer(); else if (gOpenNow && !sheetOn) gCloseCloud(false, true); else closeSheet(); } });

  // Первый запуск: все официальные форматы, кроме игры, включены
  try { if (!localStorage.getItem(UI_KEY)) { BSA.demo.enableAll(); } } catch (e) {}
  TYPES = H.types({});
  BSA.on && BSA.on('format:changed', function () { TYPES = H.types({}); });
  var _render = render; render = function () { TYPES = H.types({}); _render(); };
  // холодный запуск в читалку: на стих закладки (обложка прокручена), закладка своя — трекинг включён сразу
  var coldVid = null;
  if (ui.tab === 'bible') { ui.ch = ui.bm.ch; ui.eng = ui.ch; if (ui.bm.v > 1) coldVid = 'JHN.' + ui.ch + '.' + ui.bm.v; }
  render();
  if (coldVid) { setTimeout(function () { scrollToVerse(coldVid); }, 30); hintAdd(function () { toast('Продолжаем с ' + ref(coldVid)); return true; }); }
  window.BSA_UI = { render: function () { render(); }, ui: ui, runStep: runStep, openAsk: openAsk, openPerson: openPerson, openRoute: openRoute, openPlace: openPlace, openViewer: openViewer, transition: transition, part: part, join: join, goRead: goRead, openTarget: openTarget, nextStyle: nextStyle, gReset: function () { gReset(); } };
})();
