/* BSA — интерфейс прототипа v3 по утверждённым макетам (холст «Приложение BSA — UI»).
   Ядро модулей — core/sdk.js; форматы отдают данные через зоны, интерфейс их рисует. */
(function () {
  'use strict';
  var TEXT = window.BSA_TEXT, BSA = window.BSA, SPEAK = window.BSA_SPEAKERS || {};
  var ENT = window.BSA_ENTITIES || { entities: {}, mentions: [], routes: [], events: [] };
  var app = document.getElementById('app'), presenter = document.getElementById('presenter');

  /* ---------- Хост ---------- */
  var H = {
    man: function (id) { var m = BSA.manifests().filter(function (x) { return x.id === id; })[0]; return m ? (m.manifest || m) : null; },
    status: function (id) { return BSA.status(id) || {}; },
    on: function (id) { return !!H.status(id).enabled; },
    zone: function (z, ctx) { try { var r = BSA.zone(z, ctx || {}) || []; return z === 'chapter.header' ? r.concat(r.overflow || []) : r.slice(); } catch (e) { console.warn(z, e); return []; } },
    ext: function (z, ctx) { try { return BSA.extensions(z, ctx || {}) || []; } catch (e) { return []; } },
    types: function (ctx) { try { return BSA.highlightTypes(ctx || {}) || []; } catch (e) { return []; } },
    sparks: function () { return BSA.state.sparks.reduce(function (s, r) { return s + r.n; }, 0); },
    isRead: function (n) { return BSA.state.readChapters.indexOf('JHN.' + n) >= 0; },
    readCount: function () { return BSA.state.readChapters.length; },
    isOpen: function (kind, id) { return BSA.state.discoveries.some(function (d) { return d.kind === kind && d.id === id; }); }
  };

  /* ---------- Данные ---------- */
  var CH = {}, VERSE = {}, MENT = {}, ROUTES = {}, ROUTE_BY_ID = {};
  TEXT.chapters.forEach(function (c) { CH[c.n] = c; c.verses.forEach(function (v) { VERSE[v.id] = v; }); });
  (ENT.mentions || []).forEach(function (m) { (MENT[m.v] = MENT[m.v] || []).push(m); });
  (ENT.routes || []).forEach(function (r) { (ROUTES[r.v] = ROUTES[r.v] || []).push(r); ROUTE_BY_ID[r.id] = r; });
  if (ENT.entities['person:thaddaeus']) ENT.entities['person:thaddaeus'].short += ' (толкование)';
  var LAST = TEXT.chapters.length;
  function ent(id) {
    if (ENT.entities[id]) return ENT.entities[id];
    var k = String(id).split(':'), c = (window.BSA_CHARS || {})[k[1]];
    return c ? { type: 'person', name: c.n, short: c.r } : { type: k[0], name: k[1] || id, short: '' };
  }
  // chOf() объявлена в 08-person-card.js (здесь был дубль, который всё равно перекрывался)
  function srcNote(id) {
    var r = window.BSA_DESC_SRC && window.BSA_DESC_SRC[id]; if (!r) return '';
    var parts = [].concat(r.refs || [], r.hist || []).filter(Boolean);
    return (parts.length ? '<p class="plnote">Источники: ' + lr(esc(parts.join('; '))) + '</p>' : '') + (r.note ? '<p class="plnote">' + lr(esc(r.note)) + '</p>' : '');
  }
  function firstLine(e, id) { return (e && e.firstRef ? '<p class="meta" style="margin:6px 4px 0">Первое упоминание · ' + esc(ref(e.firstRef)) + '</p>' : '') + (id ? srcNote(id) : ''); }
  function srcRefs(a) { return (a || []).map(function (x) { return x.ref; }).join('; '); }
  var PLNOTE = '<p class="plnote">Описание — справочная сводка редакции BSA, требует проверки</p>';
  function vOf(id) { return +String(id).split('.')[2]; }
  function ref(id) { var p = String(id).split('.'); return 'Ин ' + p[1] + (p[2] ? ':' + p[2] : ''); }
  function rangeRef(r) { var m = /^JHN\.(\d+)\.(\d+)(?:-(\d+))?/.exec(r || ''); return m ? 'Ин ' + m[1] + ':' + m[2] + (m[3] ? '–' + m[3] : '') : r; }
  function words(n) { return CH[n].verses.reduce(function (s, v) { return s + v.t.split(/\s+/).length; }, 0); }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; }
  function chMeta(n) { var v = CH[n].verses.length, min = Math.max(1, Math.round(words(n) / 150)); return v + ' ' + plural(v, 'стих', 'стиха', 'стихов') + ' · ' + min + ' мин'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* Ссылки на Писание в готовом HTML: «Ин 4:46–54», «Мф 8:5–13», «Ис 53», «(5:8)» → кликабельные (act sref) */
  var BK = 'Быт|Исх|Лев|Чис|Втор|Нав|Суд|Руф|[1-4] ?Цар|[12] ?Пар|Ездр|Неем|Есф|Иов|Пс|Притч|Еккл|Песн|Ис|Иер|Плач|Иез|Дан|Ос|Иоил|Ам|Авд|Ион|Мих|Наум|Авв|Соф|Агг|Зах|Мал|Мф|Мк|Лк|Ин|Деян|Иак|[12] ?Пет|[1-3] ?Ин|Иуд|Рим|[12] ?Кор|Гал|Еф|Фил|Кол|[12] ?Фес|[12] ?Тим|Тит|Флм|Евр|Откр';
  var REFRE = new RegExp('(?<![\\wА-Яа-яЁё])(?:((?:' + BK + ')\\.?)\\s(\\d+)(?::(\\d+)(?:[–-]\\d+)?)?|\\((\\d+):(\\d+)(?:[–-]\\d+)?\\))', 'g');
  function lr(html) {
    var skip = 0;
    return String(html).split(/(<[^>]+>)/).map(function (s, i) {
      if (i % 2) { if (/^<(button|a)[\s>]/i.test(s)) skip++; else if (/^<\/(button|a)>/i.test(s)) skip = Math.max(0, skip - 1); return s; }
      if (skip) return s;
      return s.replace(REFRE, function (m, bk, c, v, c2, v2) { return '<a href="#" class="sref" data-act="sref" data-b="' + (bk ? bk.replace(/[\s.]/g, '') : 'Ин') + '" data-c="' + (c || c2) + '" data-v="' + (v || v2 || 1) + '">' + m + '</a>'; });
    }).join('');
  }
  function initials(n) { return String(n).split(/[\s,]+/).filter(Boolean).slice(0, 1).map(function (w) { return w.slice(0, 2); }).join(''); }

  /* ---------- Состояние интерфейса ---------- */
  var UI_KEY = 'bsa.ui.v2', rstArm = 0;
  var ui = { tab: 'home', ch: 1, theme: 'dark', fs: 14, marks: true, onboarded: false, wsTab: 'mine', chTab: 'text', bm: { ch: 1, v: 1 }, show: false, step: -1 };
  try { Object.assign(ui, JSON.parse(localStorage.getItem(UI_KEY) || '{}')); } catch (e) {}
  // закладка = только настоящее чтение; у новичка (ничего не прочитано, закладка в начале) — глава 1, а не старая заглушка 4
  if (!ui.bm || !(ui.bm.ch >= 1) || (ui.bm.v <= 1 && !BSA.state.readChapters.length)) ui.bm = { ch: 1, v: 1 };
  if (!ui.pos || typeof ui.pos !== 'object') ui.pos = {};  // запомненный стих каждой главы
  ui.stack = []; ui.chTab = 'text'; ui.step = -1;
  if (ui.fsv !== 2) { ui.fs = 14; ui.fsv = 2; }
  function saveUi() { try { localStorage.setItem(UI_KEY, JSON.stringify({ tab: ui.tab, ch: ui.ch, theme: ui.theme, fs: ui.fs, marks: ui.marks, onboarded: ui.onboarded, coached: ui.coached, styleHint: ui.styleHint, vHint: ui.vHint, fsv: ui.fsv, wsTab: ui.wsTab, bm: ui.bm, pos: ui.pos, show: ui.show })); } catch (e) {} }

  /* ---------- Иконки ---------- */
  var IC = {
    home: '<path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z"/>', book: '<path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/>',
    ws: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 13v7M13 16.5h7"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/>', left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".6" fill="currentColor"/>', down: '<path d="M6 9l6 6 6-6"/>', up: '<path d="M6 15l6-6 6 6"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',
    map: '<path d="M9 4l-5 2v14l5-2 6 2 5-2V4l-5 2z"/><path d="M9 4v14M15 6v14"/>', pin: '<path d="M12 21s-6-5.6-6-10.5a6 6 0 0 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>',
    route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
    q: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4"/><path d="M12 17h.01"/>', qok: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    qmark: '<path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4"/><path d="M12 17h.01"/>',
    expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
    style: '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4-4-7.4-9-7.4z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    image: '<rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="9.5" cy="9" r="1.6"/><path d="M5 18l5-5 4 4 2-2 3 3"/>',
    person: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/>', group: '<circle cx="9" cy="9" r="3"/><circle cx="16.5" cy="10" r="2.5"/><path d="M3.5 19c.9-3 3-4.5 5.5-4.5s4.6 1.5 5.5 4.5M14.5 15c2.3 0 4.2 1.3 5 4"/>',
    game: '<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><path d="M15.5 12h.01M17.5 14h.01"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    share: '<path d="M12 15V4M8 7.5 12 4l4 3.5"/><path d="M6.5 11H5.5A1.5 1.5 0 0 0 4 12.5v6A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-6a1.5 1.5 0 0 0-1.5-1.5h-1"/>',
    mark: '<path d="M7 3.5h10a1 1 0 0 1 1 1v16l-6-4-6 4v-16a1 1 0 0 1 1-1z"/>', doc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 3.8 2 3.7h-11"/>', star: '<path d="M12 2l2.9 6.6 7.1.7-5.4 4.8 1.6 7L12 17.5 5.8 21.1l1.6-7L2 9.3l7.1-.7z"/>',
    dl: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/>', line: '<path d="M4 12h16"/><circle cx="7" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="17" cy="12" r="1.6"/>',
    wave: '<path d="M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2"/>',
    fmap: '<path d="M3 7l6-2.5 6 2.5 6-2.5v13l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4.5v13M15 7v13"/><circle cx="18" cy="9" r="1.6" stroke="#B8E026"/>',
    fperson: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6"/><path d="M16.5 4.5a5 5 0 011.8 5" stroke="#B8E026"/>',
    fguide: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4" stroke="#B8E026"/><path d="M9.5 12h.01M14 12h.01M10 15.5c1.2.8 2.8.8 4 0"/>',
    fill: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="15.5" cy="8.5" r="1.7" stroke="#B8E026"/><path d="M4.5 17l4.5-4.5 4 4 2.5-2.5 4 4"/>',
    fevent: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M9 14.5l2 2 4-4" stroke="#B8E026"/>',
    ftree: '<circle cx="12" cy="5" r="2" stroke="#B8E026"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M12 7v4M6 16v-3h12v3"/>',
    ftext: '<path d="M5 6h14M5 10h14M5 14h14M5 18h8"/><path d="M16 18h3" stroke="#B8E026"/>',
    faudio: '<path d="M4 10v4M8 7v10M16 8v8M20 11v2"/><path d="M12 4v16" stroke="#B8E026"/>',
    fchrono: '<path d="M3 12h18"/><circle cx="7" cy="12" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="12" cy="12" r="2" stroke="#B8E026"/>',
    flex: '<path d="M6 19l6-14 6 14"/><path d="M8.5 14h7" stroke="#B8E026"/>',
    fmusic: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="7" cy="17.5" r="2.2" stroke="#B8E026"/><circle cx="17" cy="15.5" r="2.2"/>',
    fquiz: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 9h8M8 13h5"/><circle cx="16" cy="15.5" r="1.4" stroke="#B8E026"/>',
    fnotes: '<path d="M5 4h14v16H5z"/><path d="M8 9h8" stroke="#B8E026"/><path d="M8 13h8M8 17h5"/>',
    fcards: '<rect x="3.5" y="7" width="13" height="12" rx="2"/><path d="M7.5 4.5h11a2 2 0 012 2V16" stroke="#B8E026"/>',
    ffeast: '<path d="M12 3v3" stroke="#B8E026"/><path d="M8 21h8M10 21l.5-8h3l.5 8M7 13h10l-1.5-4h-7z"/>',
    ftr: '<rect x="3.5" y="5" width="7.5" height="14" rx="1.5"/><rect x="13" y="5" width="7.5" height="14" rx="1.5"/><path d="M9.5 3.5h5" stroke="#B8E026"/>',
    fpod: '<rect x="9" y="3.5" width="6" height="10" rx="3"/><path d="M6 11a6 6 0 0012 0M12 17v3.5"/><path d="M9.5 20.5h5" stroke="#B8E026"/>',
    ffriend: '<circle cx="8.5" cy="8.5" r="3"/><path d="M3 19c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5"/><circle cx="16.5" cy="9.5" r="2.5" stroke="#B8E026"/><path d="M15 14.2c2.4 0 4.6 1.4 5.5 4.8" stroke="#B8E026"/>',
    fjournal: '<path d="M5 5.5A1.5 1.5 0 016.5 4H19v16H6.5A1.5 1.5 0 015 18.5z"/><path d="M14 4v6l2-1.5 2 1.5V4" stroke="#B8E026"/>',
    fcomic: '<path d="M4 5h16v10h-9l-4.5 4v-4H4z"/><path d="M9 10h.01M12 10h.01M15 10h.01" stroke="#B8E026"/>',
    fmem: '<path d="M12 6a4.5 4.5 0 014.5 4.5c0 2.5-2.5 3.3-2.5 5.5h-4c0-2.2-2.5-3-2.5-5.5A4.5 4.5 0 0112 6z"/><path d="M10 20h4"/><path d="M12 2.5v1.2M5.5 5l.9.9M18.5 5l-.9.9" stroke="#B8E026"/>',
    fws: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 13v7M13 16.5h7" stroke="#B8E026"/>',
    fgame: '<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><path d="M15.5 12h.01M17.5 14h.01" stroke="#B8E026"/>',
    plus: '<path d="M12 6v12M6 12h12"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', eyeoff: '<path d="M4 4l16 16"/><path d="M9.9 6a9.6 9.6 0 0 1 2.1-.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.8M6.3 7.6A16 16 0 0 0 2.5 12S6 18.5 12 18.5c1.5 0 2.8-.4 4-.9"/><path d="M9.9 10a2.8 2.8 0 0 0 4 4"/>',
    layers: '<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M20 14v6h-4M17 18h.01"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'
  };
  function I(n, s, color, sw) { return '<svg width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }
  function starIc(s, c) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="' + (c || 'var(--star)') + '" aria-hidden="true">' + IC.star + '</svg>'; }
  function OWL(s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M8 9l4 3h12l4-3v15a10 10 0 0 1-10 9 10 10 0 0 1-10-9z" fill="#4C5D64"/><circle cx="13.5" cy="18" r="4" fill="#F2F6F8"/><circle cx="22.5" cy="18" r="4" fill="#F2F6F8"/><circle cx="13.5" cy="18" r="1.8" fill="#19252A"/><circle cx="22.5" cy="18" r="1.8" fill="#19252A"/><path d="M16.5 22.5h3L18 25z" fill="#E3B76B"/></svg>'; }
  function segRing(n, cur, r, size, sw, onCol, offCol, allOn) {
    var c = 2 * Math.PI * r, gap = n > 1 ? 6 : 0, seg = c / n - gap, s = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true" style="position:absolute;inset:0">';
    for (var i = 0; i < n; i++) { var rot = -90 + i * 360 / n + (gap / 2) / c * 360, on = allOn ? i < cur : i === cur; s += '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (on ? onCol : offCol) + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + seg.toFixed(1) + ' ' + (c - seg).toFixed(1) + '" transform="rotate(' + rot.toFixed(1) + ' ' + size / 2 + ' ' + size / 2 + ')"/>'; }
    return s + '</svg>';
  }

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

  /* ---------- Обложка главы (она же «дверь» следующей главы) ---------- */
  function coverHtml(n, mode) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, tabs = chapterTabs(n);
    var cls = mode === 'home' ? 'cover home-cover' : 'cover rc';
    var h = '<section class="' + cls + (img ? '' : ' typo') + '" aria-label="Обложка главы ' + n + '">';
    if (img) h += '<img class="ill" src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-act="viewer" data-focus="' + (b.focus || 0.5) + '" data-t="' + (mode === 'home' ? 0.26 : 0.43) + '">';
    h += '<div class="shade"></div>';
    if (mode === 'home') {
      h += '<div class="top"><img src="assets/brand/logo.webp" alt="Bible Super App" style="height:28px"><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 19, 'currentColor', 2) + '</button></div>';
      var bm = ui.bm || { ch: n, v: 1 }, total = CH[n].verses.length, left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 170));
      h += '<div class="id"><div class="num">' + n + '</div><div><div class="book">Евангелие<br>от Иоанна</div><div class="meta">' + (bm.v > 1 ? 'Закладка ' + n + ':' + bm.v + ' · ещё ' + left + ' мин' : chMeta(n)) + '</div></div></div>';
      h += '<div class="prog"><i style="width:' + Math.round(100 * (bm.v - 1) / total) + '%"></i></div>';
      h += '<button class="btn go" data-act="continue">' + (bm.v > 1 || H.readCount() ? 'Продолжить' : 'Начать') + I('arrow', 18, 'currentColor', 2.4) + '</button>';
      return h + '</section>';
    }
    var sts = img ? styleSet(n) : null, on = OFFICIAL.concat('bsa.keyverses').filter(function (f) { return H.on(f); }).length;
    h += '<div class="top3">' + libBtn() + (sts && sts.list.length > 1 ? styleBtn(n, b, sts) : '<span></span>') + '<div class="rbt"><button class="glass" data-act="layers" aria-label="Слои: включено ' + on + '">' + I('layers', 17, 'currentColor', 1.9) + '<em>' + on + '</em></button>' + marksBtn() + '</div></div>';
    return h + (img ? '<span class="vexp" aria-hidden="true">' + I('expand', 15, 'currentColor', 2) + '</span>' : '') + '</section>';
  }

  /* ---------- Читалка ---------- */
  // Разметка вкл/выкл: одна кнопка и в обложке, и в шапке при прокрутке (шрифт и тема — в «Слоях»)
  function libBtn() { return '<div class="rbt" style="justify-self:start"><button class="glass" data-act="chpick" aria-label="Библия: книги и главы">' + I('book', 19, 'currentColor', 1.9) + '</button><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></div>'; }
  function marksBtn() { return '<button class="glass mk' + (ui.marks ? '' : ' off') + '" data-act="marks2" aria-pressed="' + ui.marks + '" aria-label="Разметка в тексте: ' + (ui.marks ? 'включена' : 'выключена') + '">' + I(ui.marks ? 'eye' : 'eyeoff', 18, 'currentColor', 2) + '</button>'; }
  function renderReader() {
    var n = ui.ch, h = '<div class="screen"><div class="sticky" id="sticky"><div class="in">' + libBtn() + '<div class="capsule"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Предыдущая глава">' + I('left', 17, 'currentColor', 2) + '</button><button data-act="chpick">Иоанн ' + n + '</button><button data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Следующая глава">' + I('right', 17, 'currentColor', 2) + '</button></div>' + marksBtn() + '</div><i class="bar" id="rbar"></i></div><div class="scroll" id="rscroll">';
    h += coverHtml(n) + ribbon(n) + chHead(n);
    if (ui.chTab === 'events') h += eventsTab(n);
    else if (ui.chTab === 'plan') h += planTab(n);
    else if (ui.chTab === 'ill') h += stylesTab(n);
    else if (ui.chTab !== 'text') h += entityTab(n, ui.chTab);
    else h += '<article class="scr' + (ui.marks ? '' : ' clean') + '" id="scr" aria-label="Текст главы">' + CH[n].verses.map(function (v) { return verseRow(v); }).join('') + '</article>' + chapterEnd(n);
    return h + '<div class="pad-nav"></div></div>' + (G() && ui.marks && ui.chTab === 'text' ? gChipHtml(n) : '') + '</div>';
  }
  var TYPES = [];
  function verseRow(v) {
    var gm = '<span class="gap"></span>';
    if (ui.marks) {
      var gg = G() ? gGutter(v) : '', q = null;
      var r = H.on('bsa.map') ? (ROUTES[v.id] || [])[0] : null;
      if (gg) gm = gg;
      else if (q) { var done = H.isOpen('fact', q.mark.id); gm = '<button class="gm' + (done ? ' done' : ' new') + '" data-act="ask" data-id="' + esc(q.mark.id) + '" data-v="' + v.id + '" aria-label="Вопрос к стиху">' + I(done ? 'qok' : 'q', 19) + '</button>'; }
      else if (r) gm = '<button class="gm route" data-act="route" data-id="' + esc(r.id) + '" aria-label="Маршрут">' + I('route', 18) + '</button>';
    }
    var kv = ui.marks && H.on('bsa.keyverses') ? H.zone('reader.verse', { verseId: v.id }).filter(function (x) { return x.formatId === 'bsa.keyverses'; })[0] : null;
    return (v.id === 'JHN.7.53' ? '<p class="plnote vnote">В древнейших рукописях отрывка Ин 7:53–8:11 нет; в Синодальном переводе он есть.</p>' : '') + '<div class="v' + (kv ? ' kv' : '') + '" data-vid="' + v.id + '">' + (kv ? '<button class="kvl" data-act="kv" data-v="' + v.id + '" aria-expanded="false">' + esc(kv.mark.label) + '</button>' : '') + '<p><sup>' + vOf(v.id) + '</sup>' + verseText(v) + '</p>' + gm + (kv ? '<span class="kvw">' + esc(kv.mark.why) + '<em>Черновик редакции BSA — требует проверки служителем</em></span>' : '') + '</div>';
  }
  function verseText(v, phrase) {
    var t = v.t, marks = [];
    if (ui.marks) (MENT[v.id] || []).forEach(function (m) { var tp = ent(m.e).type; if (TYPES.indexOf(tp) >= 0) marks.push({ s: m.s, e: m.s + m.l, open: '<span class="e ' + tp + '" data-act="ent" data-id="' + esc(m.e) + '">', close: '</span>' }); });
    if (phrase) { var i = t.indexOf(phrase); if (i >= 0) { marks = marks.filter(function (m) { return m.e <= i || m.s >= i + phrase.length; }); marks.push({ s: i, e: i + phrase.length, open: '<mark class="ask">', close: '</mark>' }); } }
    marks.sort(function (a, b) { return a.s - b.s; });
    var out = '', pos = 0;
    marks.forEach(function (m) { if (m.s < pos) return; out += esc(t.slice(pos, m.s)) + m.open + esc(t.slice(m.s, m.e)) + m.close; pos = m.e; });
    return out + esc(t.slice(pos));
  }
  function entityTab(n, tabId) {
    var t = chapterTabs(n).filter(function (x) { return x.id === tabId; })[0]; if (!t) return '';
    function first(it) { return it.verses.slice().sort(function (a, b) { return vOf(a) - vOf(b); })[0]; }
    var items = t.items.slice().sort(function (a, b) { return vOf(first(a)) - vOf(first(b)); });  // по порядку появления в тексте
    return '<div class="rail rd">' + items.map(function (it) {
      var e = ent(it.entityId), p = e.type === 'person' ? personBlock(it.entityId) : null, c = it.verses.length;
      return '<button class="cev ent ' + e.type + '" data-act="ent" data-id="' + esc(it.entityId) + '"><span class="n"><i></i></span><span class="x"><span class="hd">' + avatarOf(it.entityId, 's40') + '<span class="t"><b>' + esc(e.name) + '</b><span class="m">' + esc((p && p.subtitle) || e.short || '') + '</span></span></span><span class="vs">' + esc(rangeRef(first(it))) + (c > 1 ? ' · ещё ' + (c - 1) : '') + '</span></span>' + I('right', 16, 'var(--accent)', 2) + '</button>';
    }).join('') + '</div>';
  }
  function pathDots(cur, all) { var s = ''; for (var i = 1; i <= LAST; i++) s += '<i class="' + (all || (i < cur && H.isRead(i)) ? 'done' : i === cur ? 'now' : H.isRead(i) ? 'done' : '') + '"></i>'; return '<div class="path" aria-label="Путь по книге: прочитано ' + H.readCount() + ' из ' + LAST + '">' + s + '</div>'; }
  function chapterEnd(n) {
    var f = H.on('bsa.research') ? (H.zone('chapter.footer', { chapterId: 'JHN.' + n }).filter(function (x) { return (x.block || {}).type === 'factsSummary'; })[0] || {}).block : null;
    var line = (f && f.total ? f.open + ' ' + plural(f.open, 'факт', 'факта', 'фактов') + ' из ' + f.total + ' · ' : '') + '★ ' + H.sparks();
    var h = '<div class="cut">· · ·</div>' + meetBtn(n);
    if (n === LAST) {
      h += '<section class="end"><div class="ok" style="width:52px;height:52px;border-radius:26px;background:var(--lime);color:var(--ground)">' + I('check', 24, 'currentColor', 2.6) + '</div><h2 style="font-size:26px;text-transform:uppercase">' + (H.readCount() === LAST ? 'Евангелие от Иоанна<br>пройдено' : 'Конец<br>Евангелия') + '</h2><p>' + H.readCount() + ' из ' + LAST + ' · ' + line + '</p>' + pathDots(n, H.readCount() === LAST) + '</section>';
      var gs = H.status('bsa.game');
      h += '<button class="card" style="margin-top:24px" data-act="page" data-id="game"><span class="thumb" style="background:rgba(184,224,38,.14)">' + I('game', 26, 'var(--lime)') + '</span><span class="t"><span class="mono" style="color:var(--lime)">' + (gs.enabled ? 'Открыто' : 'Игровой режим') + '</span><b style="font:700 17px var(--f)">Игровой режим</b><span class="meta">Решения и их последствия по событиям Евангелия</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>';
      h += '<div class="door" style="height:auto;background:none;margin-top:8px"><div class="row" style="position:static"><button data-act="read" data-ch="' + (n - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button><button class="mid" data-act="chpick">Евангелие от Иоанна' + I('down', 15, 'currentColor', 2.2) + '</button><span></span></div></div>';
      return h;
    }
    var ge = G() ? gEnd(n) : '';
    if (ge) h += ge + '<div id="jend"></div>'; else h += '<section class="end" id="end"><div class="ok">' + I('check', 20, 'currentColor', 2.4) + '</div><h2>' + (H.isRead(n) ? 'Глава ' + n + ' прочитана' : 'Конец главы ' + n) + '</h2><p>' + line + '</p>' + (J(n) ? '' : pathDots(n)) + '</section><div id="jend">' + jEnd(n) + '</div>';
    var m = n + 1, jn = J(n), nst = jn && jn.stages.filter(function (s) { return s.from === m; })[0], b = H.on('bsa.illustrations') ? ill(m) : null, img = b && b.image;
    h += '<section class="door' + (img ? '' : ' typo') + '" id="door" aria-label="Следующая глава">' + (img ? '<img loading="lazy" decoding="async" src="' + img + '" alt="" data-focus="' + (b.focus || 0.5) + '" data-t="0.43">' : '') + '<div class="shade"' + (img ? '' : ' style="display:none"') + '></div>' +
      '<div class="row"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' style="visibility:hidden"' : '') + '>' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button><button class="mid" data-act="chpick">Евангелие от Иоанна' + I('down', 15, 'currentColor', 2.2) + '</button><button class="r" data-act="read" data-ch="' + m + '">Глава ' + m + I('right', 18, 'currentColor', 2) + '</button></div>' +
      '<p class="first"><span class="mono">Далее' + (nst ? ' · Этап ' + jStageNo(jn, nst.id) + ' · ' + esc(nst.title) : '') + '</span>«' + esc(CH[m].verses[0].t) + '»</p>' +
      '<div class="id"><div class="num">' + m + '</div><div><div class="book">Евангелие<br>от Иоанна</div><div class="meta">' + chMeta(m) + '</div></div></div>' +
      '<button class="btn go" data-act="door" data-ch="' + m + '">Читать главу ' + m + I('arrow', 18, 'currentColor', 2.4) + '</button></section>';
    return h;
  }
  // Бюст/карта в шапке всплывают, когда загрузились; до этого — тихий знак BSA
  var SEEN = {};
  function revealImgs(root) {
    var t0 = performance.now();
    (root || app).querySelectorAll('img.bust, img.flat').forEach(function (im) {
      // знак BSA держится хотя бы 0,35 с, потом поворачивается и растворяется, а из него проявляется картинка
      // уже показанная картинка открывается сразу, без анимации
      if (SEEN[im.src] && im.complete && im.naturalWidth) { im.parentNode.classList.add('ld', 'seen'); im.classList.add('ld', 'seen'); return; }
      function on() { SEEN[im.src] = 1; setTimeout(function () { im.parentNode.classList.add('ld'); im.classList.add('ld'); }, Math.max(0, 350 - (performance.now() - t0))); }
      if (im.complete && im.naturalWidth) on(); else im.addEventListener('load', on, { once: true });
    });
  }
  // Заранее подгрузить портреты и карты людей и мест главы, чтобы шторки открывались с картинкой
  function preloadChapter(n) {
    setTimeout(function () {
      chapterTabs(n).forEach(function (t) { t.items.forEach(function (it) {
        var b = ent(it.entityId).type === 'person' ? personBlock(it.entityId) : placeBlock(it.entityId), src = b && (b.image || fl(b.flat));
        if (src) new Image().src = src;
      }); });
    }, 700);
  }
  function afterReader() {
    preloadChapter(ui.ch); wireRibbon();
    var sc = document.getElementById('rscroll'); if (!sc) return;
    var st = document.getElementById('sticky'), bar = document.getElementById('rbar'), cbar = document.getElementById('cbar'), n = ui.ch;
    var marked = H.isRead(n);
    sc.addEventListener('scroll', function () {
      st.classList.toggle('show', sc.scrollTop > 550);
      var end = document.getElementById('end'), lim = end ? end.offsetTop - sc.clientHeight * 0.6 : sc.scrollHeight;
      var p = Math.max(0, Math.min(1, sc.scrollTop / Math.max(1, lim)));
      if (bar) bar.style.width = (p * 100) + '%';
      if (cbar) cbar.style.transform = 'scaleX(' + p + ')';
      // нижнее меню: прячется при чтении вниз, возвращается при прокрутке вверх, у конца главы и у обложки
      var nav = document.getElementById('nav'), dy = sc.scrollTop - (sc._y || 0);
      if (nav && Date.now() < navCalm) { sc._y = sc.scrollTop; nav.classList.remove('hide'); dy = 0; }
      if (nav && Math.abs(dy) > 6) { nav.classList.toggle('hide', dy > 0 && sc.scrollTop > 400 && !(end && sc.scrollTop + sc.clientHeight > end.offsetTop - 80)); sc._y = sc.scrollTop; navBack(); }
      if (nav && end && sc.scrollTop + sc.clientHeight > end.offsetTop - 80) nav.classList.remove('hide');
      if (ui.chTab === 'text') trackBookmark(sc);
      if (!marked && end && sc.scrollTop + sc.clientHeight > end.offsetTop + 60) { marked = true; BSA.progress.markRead('JHN.' + n); delete ui.pos[n]; saveUi(); document.querySelectorAll('.gcn,.gpl,.gcnt').forEach(function (x) { x.textContent = gCnt(); }); var hh = end.querySelector('h2'); if (hh) hh.textContent = hh.dataset.done || ('Глава ' + n + ' прочитана'); var gok = end.querySelector('.ok'); if (gok) gok.classList.add('on'); gReset(); var je = document.getElementById('jend'); if (je) { je.innerHTML = jEnd(n, true); revealImgs(je); jWire(je); }
        if (J(n)) ui.jFresh = n; }
    }, { passive: true });
  }
  // нижнее меню вернуть, когда прокрутка остановилась
  var navT = null;
  function navBack() { clearTimeout(navT); navT = setTimeout(function () { var n = document.getElementById('nav'); if (n) n.classList.remove('hide'); }, 700); }
  /* Системная «Назад»: записи истории = глубина экранов (страницы стека, шторка, читалка из другой вкладки); состояние — источник правды, render() записей не плодит */
  var hN = 0, hT = null, hBusy = false, sheetOn = false, tabBack = null, jumpBack = null;
  try { history.replaceState({ bsa: 0 }, ''); } catch (e) {}
  function hSync() { clearTimeout(hT); hT = setTimeout(hDo, 40); }
  function hDo() {
    if (hBusy) return;
    var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0);
    try {
      if (want > hN) { while (hN < want) history.pushState({ bsa: ++hN }, ''); }
      else if (want < hN) { var k = hN - want; hN = want; history.go(-k); }
    } catch (e) { hN = want; }
  }
  window.addEventListener('popstate', function (e) {
    var to = (e.state && e.state.bsa) || 0;
    if (to === hN) return;
    if (to > hN) { hN = to; hSync(); return; }
    hN = to; hBusy = true;
    try {
      var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0), jb = null;
      for (; want > to; want--) {
        if (sheetOn) { closeSheet(true); }
        else if (ui.stack.length) ui.stack.pop();
        else if (jumpBack) { jb = jumpBack; jumpBack = null; ui.ch = jb.ch; ui.chTab = 'text'; ui.noAnc = true; saveUi(); }
        else if (tabBack) { ui.tab = tabBack; tabBack = null; saveUi(); }
      }
      if (jb) scrollMem['bible:' + jb.ch + ':text'] = jb.y;
      render();
      if (jb) { var rs = document.getElementById('rscroll'); if (rs) rs.scrollTop = jb.y; }
    } finally { hBusy = false; hSync(); }
  });
  var bmT = null;
  function trackBookmark(sc) {
    clearTimeout(bmT); bmT = setTimeout(function () {
      if (sc.scrollTop < 300) return;  // у обложки закладку не двигаем: пролистал вверх, чтобы нажать «Слои» — не значит «начать заново»
      var vs = sc.querySelectorAll('.v'), top = sc.getBoundingClientRect().top + 120;
      top -= 20; // стих, который «Продолжить» ставит с отступом 130 px, должен остаться тем же
      for (var i = 0; i < vs.length; i++) { if (vs[i].getBoundingClientRect().top >= top) {
        var tv = vOf(vs[i].dataset.vid);
        if (ui.eng !== ui.ch && ui.refNav && Date.now() > (ui.gJump || 0) && tv >= ui.engV0 + 3) engage(ui.ch); // сам прокрутил справочную главу на 3+ стиха — это чтение
        if (ui.eng === ui.ch) { ui.bm = { ch: ui.ch, v: tv }; ui.pos[ui.ch] = tv; saveUi(); }
        return; } }
    }, 250);
  }
  // Закладку двигает только настоящее чтение: «Продолжить»/холодный запуск — сразу, любой другой вход в главу (справочные переходы, поиск, ссылки) — после 20 с на тексте этой главы
  var engT = null;
  function engage(n) { ui.eng = n; ui.refNav = false; var c = document.getElementById('bmchip'); if (c) c.remove(); var sc = document.getElementById('rscroll'); if (sc) trackBookmark(sc); }
  function engageLater(n, vid) { ui.eng = null; ui.refNav = true; ui.engV0 = vid ? vOf(vid) : 1; clearTimeout(engT); engT = setTimeout(function () { if (ui.tab === 'bible' && ui.ch === n && !ui.stack.length && ui.chTab === 'text') engage(n); }, 20000); }
  // Чип «↩ Вернуться к Ин 13:18»: пока после справочного перехода закладка не сдвинулась, один тап возвращает к чтению
  function bmChip() {
    var o = document.getElementById('bmchip'); if (o) o.remove();
    var b = ui.bm, scr = app.querySelector('.screen');
    if (!scr || ui.tab !== 'bible' || ui.chTab !== 'text' || ui.eng === ui.ch || !ui.refNav || !b || !(b.v > 1 || b.ch > 1)) return;
    var d = document.createElement('button'); d.id = 'bmchip'; d.className = 'bmchip'; d.setAttribute('data-act', 'bmback');
    d.innerHTML = I('left', 18, 'currentColor', 2.4) + '<span>Вернуться к ' + esc(ref('JHN.' + b.ch + '.' + b.v)) + '</span>'; scr.appendChild(d);
  }
  // Чип «К материалу»: после перехода к стиху из «Материала к встрече» возвращает в лист с той же прокруткой
  function mtChip() {
    var o = document.getElementById('mtchip'); if (o) o.remove();
    var scr = app.querySelector('.screen');
    if (!meetBack || !scr || ui.tab !== 'bible' || ui.chTab !== 'text' || ui.ch !== meetBack.n) return;
    var d = document.createElement('button'); d.id = 'mtchip'; d.className = 'bmchip mtchip'; d.setAttribute('data-act', 'mtback');
    d.innerHTML = I('left', 18, 'currentColor', 2.4) + '<span>К материалу</span>'; scr.appendChild(d);
  }
  function scrollToVerse(vid, smooth) {
    var sc = document.getElementById('rscroll'), el = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!el) return;
    ui.gJump = Date.now() + 1500;  // переход к стиху — не чтение: плашка Путеводителя не всплывает
    sc.scrollTo({ top: el.offsetTop + document.getElementById('scr').offsetTop - 130, behavior: smooth ? 'smooth' : 'auto' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
  function goRead(n, vid, ref) { if (n !== ui.jFresh) ui.jFresh = null; closeSheet(true); closeAsk(true); var rs0 = document.getElementById('rscroll'); ui.stack = []; if (ui.tab !== 'bible') tabBack = ui.tab; else if (ref && ref !== 2 && !jumpBack) jumpBack = { ch: ui.ch, y: rs0 ? rs0.scrollTop : scrollMem['bible:' + ui.ch + ':text'] || 0 }; ui.tab = 'bible'; ui.ch = Math.max(1, Math.min(LAST, n)); ui.chTab = 'text'; ui.noAnc = true; delete scrollMem['bible:' + ui.ch + ':text']; delete ancMem['bible:' + ui.ch + ':text']; if (!vid && (!ref || ref === 2) && ui.pos[ui.ch] > 1) vid = 'JHN.' + ui.ch + '.' + ui.pos[ui.ch]; if (ref) engageLater(ui.ch, vid); else { clearTimeout(engT); ui.eng = ui.ch; ui.refNav = false; ui.bm = { ch: ui.ch, v: vid ? vOf(vid) : 1 }; } saveUi(); render(); if (vid) setTimeout(function () { scrollToVerse(vid); }, 30); }

  /* «Дверь»: превью следующей главы уезжает вверх и становится обложкой */
  function openDoor(m) {
    var sc = document.getElementById('rscroll'), door = document.getElementById('door');
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!sc || !door || reduce) { goRead(m); return; }
    document.getElementById('sticky').classList.remove('show');
    door.querySelector('.first').style.transition = door.querySelector('.row').style.transition = 'opacity .3s';
    door.querySelector('.first').style.opacity = 0; door.querySelector('.row').style.opacity = 0;
    sc.scrollTo({ top: door.offsetTop, behavior: 'smooth' });
    var t0 = Date.now(), iv = setInterval(function () { if (Math.abs(sc.scrollTop - door.offsetTop) < 2 || Date.now() - t0 > 900) { clearInterval(iv); goRead(m); var c = app.querySelector('.cover .tabs, .cover .top'); app.querySelectorAll('.cover .top, .cover .tabs').forEach(function (x) { x.style.opacity = 0; x.style.transition = 'opacity .35s'; requestAnimationFrame(function () { x.style.opacity = 1; }); }); } }, 40);
  }

  /* ---------- Вопрос → ответ → источники → ачивка ---------- */
  var ask = null;
  function openAsk(fid, vid) {
    closeAsk(true);
    var g = gutterMarks(chOf(vid)).filter(function (x) { return x.mark.id === fid; })[0]; if (!g) return;
    ask = { fid: fid, vid: vid, g: g, stage: 'q', was: H.isOpen('fact', fid) };
    var row = app.querySelector('.v[data-vid="' + vid + '"]'); if (!row) return;
    row.querySelector('p').innerHTML = '<sup>' + vOf(vid) + '</sup>' + verseText(VERSE[vid], g.mark.phrase);
    var btn = row.querySelector('.gm'); if (btn) { btn.classList.add('open'); btn.innerHTML = '<span class="dot">' + I('qmark', 18, 'currentColor', 2) + '</span>'; }
    drawAsk();
  }
  function drawAsk() {
    var sc = document.getElementById('rscroll'); if (!ask || !sc) return;
    sc.querySelectorAll('.qwin,.owl,.stem').forEach(function (x) { x.remove(); });
    var row = sc.querySelector('.v[data-vid="' + ask.vid + '"]'), scr = document.getElementById('scr');
    var y = scr.offsetTop + row.offsetTop + row.offsetHeight;
    var m = ask.g.mark, a = m.answer || {}, h = '';
    if (ask.stage === 'q') h = '<span class="lbl">ВОПРОС · ' + ref(ask.vid).toUpperCase() + '</span><span class="q">' + esc(m.question) + '</span><div class="row"><button class="btn dark sm" data-act="askgo">Узнать</button><button class="later" data-act="askclose">Позже</button></div>';
    else if (ask.stage === 'a' || ask.stage === 's') {
      h = '<span class="lbl">ОТВЕТ · ' + ref(ask.vid).toUpperCase() + '</span><h3>' + esc(a.title) + '</h3>' + (a.body || []).map(function (p) { return '<p>' + lr(esc(p)) + '</p>'; }).join('');
      var src = a.sources || [];
      if (src.length) h += '<button class="divider" data-act="srctoggle" aria-expanded="' + (ask.stage === 's') + '">Источники' + (ask.stage === 's' ? '' : ' · ' + src.length) + I(ask.stage === 's' ? 'up' : 'down', 16, 'currentColor', 2.2) + '</button>';
      if (ask.stage === 's') h += src.map(function (s, i) { return '<button class="src" data-act="src" data-id="' + i + '">' + I(s.external ? 'doc' : 'book', 20, '#19252A') + '<span class="t"><b>' + esc(s.ref) + '</b><span>' + esc(s.title) + '</span></span>' + I('right', 16, '#3A4448', 2) + '</button>'; }).join('');
      h += '<div class="row"><button class="btn dark sm" data-act="askdone">Понятно</button></div>';
    } else if (ask.stage === 'x') {
      var s = (a.sources || [])[ask.src] || {};
      h = '<div class="top"><button data-act="srcback">' + I('left', 18, 'currentColor', 2) + 'К ответу</button><button class="x" data-act="askdone" aria-label="Закрыть">' + I('close', 16, 'currentColor', 2.2) + '</button></div><span class="lbl">ИСТОЧНИК' + (s.external ? '' : ' · СИНОДАЛЬНЫЙ ПЕРЕВОД') + '</span><h3>' + esc(s.ref) + '</h3>';
      if (s.john) h += '<p><sup>' + vOf(s.john) + '</sup>' + esc(VERSE[s.john].t) + '</p><button class="btn dark sm" data-act="srcgo" data-id="' + s.john + '">Открыть ' + esc(ref(s.john)) + I('arrow', 16, 'currentColor', 2.2) + '</button>';
      else h += (s.text || []).map(function (t) { return '<p>' + (t[0] ? '<sup>' + esc(t[0]) + '</sup>' : '') + esc(t[1]) + '</p>'; }).join('') + (s.external ? '' : '<p style="font-size:13px;color:#4F6673">Книга появится в приложении вместе со всей Библией.</p>');
    }
    var top = y + 46;
    sc.insertAdjacentHTML('beforeend', '<span class="stem" style="right:30px;top:' + (y - 2) + 'px;height:16px"></span><div class="qwin" role="dialog" aria-label="Вопрос к стиху" style="top:' + top + 'px">' + h + '</div><span class="owl" style="right:1px;top:' + (top - 30) + 'px">' + OWL(40) + '</span>');
    var q = sc.querySelector('.qwin'), want = Math.min(top - 150, top + q.offsetHeight + 120 - sc.clientHeight);
    if (want > sc.scrollTop) sc.scrollTo({ top: want, behavior: 'smooth' });
  }
  function closeAsk(instant) {
    if (!ask) return;
    var sc = document.getElementById('rscroll'), a = ask; ask = null;
    if (sc) sc.querySelectorAll('.qwin,.owl,.stem').forEach(function (x) { x.remove(); });
    var row = app.querySelector('.v[data-vid="' + a.vid + '"]'); if (!row) return;
    var btn = row.querySelector('.gm'), done = H.isOpen('fact', a.fid);
    if (btn) { btn.className = 'gm' + (done ? ' done' : ' new'); btn.innerHTML = I(done ? 'qok' : 'q', 19); }
    var mk = row.querySelector('mark.ask');
    if (mk) { if (instant && !a.ok) row.querySelector('p').innerHTML = '<sup>' + vOf(a.vid) + '</sup>' + verseText(VERSE[a.vid]); else requestAnimationFrame(function () { mk.classList.add('fade'); }); }
  }
  function askDone() {
    var a = ask; if (!a) return;
    a.ok = true; closeAsk(false);
    if (!a.was && H.isOpen('fact', a.fid)) showAchievement(a.fid, a.gained);
  }
  function showAchievement(fid, gained) {
    var t = H.zone('reader.toast', { factId: fid })[0], x = t ? (t.block || t) : null, c = x && x.collection;
    var old = app.querySelector('.ach'); if (old) old.remove();
    var ring = c ? segRing(c.total, c.open, 35, 76, 4, 'var(--lime)', 'rgba(242,246,248,.18)', true) + '<img loading="lazy" decoding="async" src="' + c.image + '" alt="">' : '<span style="position:absolute;inset:9px;border-radius:29px;background:#2B3A41;display:flex;align-items:center;justify-content:center">' + OWL(34) + '</span>';
    var d = document.createElement('button');
    d.className = 'ach'; d.setAttribute('data-act', 'page'); d.setAttribute('data-id', 'research'); d.setAttribute('role', 'status');
    d.innerHTML = '<span class="ring">' + ring + '</span><span class="t"><b>Факт открыт</b><span class="s">' + (c ? esc(c.title) + ' · <b style="font:inherit;color:var(--ink)">' + c.open + '</b> из ' + c.total : 'В библиотеке фактов') + '</span></span>' + (gained ? '<span class="plus">' + starIc(15, 'var(--lime)') + '+' + gained + '</span>' : '');
    app.appendChild(d);
    setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 420); }, 3400);
  }

  /* ---------- Шторки ---------- */
  var sheetOnClose = null;
  function openSheet(html, opt) {
    opt = opt || {}; closeSheet(true); sheetOn = true; hSync(); app.querySelectorAll('.shint').forEach(function (x) { x.remove(); });
    var layer = document.getElementById('layer');
    layer.innerHTML = '<div class="scrim" data-act="sclose" aria-hidden="true"></div><section class="sheet' + (opt.cls ? ' ' + opt.cls : '') + '" role="dialog" aria-modal="true"' + (opt.label ? ' aria-label="' + esc(opt.label) + '"' : '') + ' style="' + (opt.top ? 'top:' + opt.top + 'px;max-height:none' : '') + '"><span class="grab"></span><button class="sr-only" data-act="sclose">Закрыть</button>' + (opt.x !== false ? '<button class="sx" data-act="sclose" aria-label="Закрыть">' + I('close', 18, 'currentColor', 2.4) + '</button>' : '') + '<div class="body">' + html + '</div></section>';
    sheetOnClose = opt.onClose || null;
    var sh = layer.querySelector('.sheet'), sc = layer.querySelector('.scrim');
    revealImgs(layer);
    requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.add('in'); sc.classList.add('in'); }); });
    var y0 = null, dy = 0, body = sh.querySelector('.body');
    sh.addEventListener('pointerdown', function (e) { if (body.scrollTop <= 0 && e.clientY - sh.getBoundingClientRect().top < 140 && !e.target.closest('button,a')) { y0 = e.clientY; dy = 0; sh.classList.add('drag'); sh.setPointerCapture(e.pointerId); } });
    sh.addEventListener('pointermove', function (e) { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); sh.style.transform = 'translateY(' + dy + 'px)'; });
    sh.addEventListener('pointerup', function () {
      if (y0 == null) return; sh.classList.remove('drag'); sh.style.transform = ''; y0 = null;
      if (dy > 8) swallowClick();  // отпускание после свайпа не должно нажать то, что под пальцем
      if (dy > 90) closeSheet();
    });
    sh.addEventListener('pointercancel', function () { if (y0 == null) return; sh.classList.remove('drag'); sh.style.transform = ''; y0 = null; });
  }
  function swallowClick() {
    function stop(e) { e.stopPropagation(); e.preventDefault(); }
    window.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(function () { window.removeEventListener('click', stop, { capture: true }); }, 350);
  }
  function closeSheet(instant) {
    var layer = document.getElementById('layer'); if (!layer) return;
    var sh = layer.querySelector('.sheet'), sc = layer.querySelector('.scrim'); if (!sh) return;
    sheetOn = false; hSync();
    var cb = sheetOnClose; sheetOnClose = null;
    app.querySelectorAll('.e.on, .v.sel').forEach(function (x) { x.classList.remove('on'); x.classList.remove('sel'); });
    if (instant) { layer.innerHTML = ''; if (cb) cb(); return; }
    sh.classList.remove('in'); sc.classList.remove('in');
    setTimeout(function () { if (layer.contains(sh)) layer.innerHTML = ''; if (cb) cb(); }, 360);
  }
  function nameSize(name) { var t = String(name), w = t.split(/\s+/).reduce(function (m, x) { return Math.max(m, x.length); }, 0); return t.length > 26 ? 19 : t.length > 16 ? 22 : w <= 9 ? 30 : w <= 12 ? 24 : 20; }
  function eventsHere(id) { return (ENT.events || []).filter(function (e) { return (e.participants || []).indexOf(id) >= 0 && e.ref.indexOf('JHN.' + ui.ch + '.') === 0; }); }
  function factsLine(id) { var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; return f && f.counter && f.counter.total ? 'факты ' + f.counter.open + ' из ' + f.counter.total : ''; }

  function openEntity(id, verse) {
    var e = ent(id);
    if (e.type === 'person') return openPerson(id, verse);
    if (e.type === 'place') return openPlace(id, verse);
    openSheet('<div class="pad"><span class="mono">ГРУППА</span><h2>' + esc(e.name) + '</h2><p class="desc">' + esc(e.short || '') + '</p>' + firstLine(e, id) + '</div>');
  }
  function tagsHtml(tags, id, max) { if (!tags.length) return ''; var vis = tags.slice(0, max || 3), more = tags.length - vis.length; return '<div class="tags">' + vis.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + (more > 0 ? '<button class="tag" data-act="alltags" data-id="' + esc(id) + '">+' + more + '</button>' : '') + '</div>'; }
  // Шапка превью места/маршрута: картинка формата; если формат даёт живую карту (embed) — она проявляется поверх, когда отрисуется
  function coverHead(src, chip, embed) {
    return '<div class="phead" style="height:auto;aspect-ratio:8/5;background:#2B3A41"><img src="' + esc(src) + '" alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' +
      (embed ? '<iframe class="live" loading="lazy" src="' + esc(embed) + '" title="Карта" tabindex="-1" aria-hidden="true"></iframe>' : '') + '<div class="mapfade"></div>' +
      (chip ? '<span class="chip" style="position:absolute;top:24px;left:20px;background:rgba(15,23,26,.55);display:flex;align-items:center;gap:6px">' + chip + '</span>' : '') + '</div>';
  }
  // Шапка места/маршрута как у персонажа: цвет области, текст слева, плоская карта справа
  // Теги места (волна F): тип — заливка, роль и занятие — контур, народ — приглушённо
  function placeTags(t) {
    var x = [['ty', [t.type]], ['ro', t.role], ['wo', t.work], ['pe', t.people]], h = '';
    x.forEach(function (g) { (g[1] || []).filter(Boolean).forEach(function (v) { h += '<span class="ptag ' + g[0] + '">' + esc(v) + '</span>'; }); });
    return h ? '<div class="ptags">' + h + '</div>' : '';
  }
  function flatHead(src, color, chip, title, sub, live, backdrop, note) {
    src = fl(src);
    var c = color || ['#3E5530', '#2F4226'];
    return '<div class="phead" style="background:linear-gradient(180deg,' + c[0] + ' 0%,' + c[1] + ' 58%,var(--sheet) 100%)">' + (backdrop ? '<img class="backdrop" src="' + esc(backdrop) + '" alt="" draggable="false">' : '<div class="glow"></div>') + '<div class="bwrap">' + (/^\s*<svg/.test(src) ? '<div class="flat">' + src + '</div>' : '<img class="flat" src="' + esc(src) + '" alt="" draggable="false">') + (live ? '<iframe class="flat lv" src="' + esc(live + (ui.theme === 'light' ? '&pal=parchment' : '')) + '" title="Карта" tabindex="-1" aria-hidden="true"></iframe>' : '') + '</div>' +
      '<div class="col">' + (chip ? '<span class="chip" style="display:inline-flex;align-items:center;gap:6px">' + chip + '</span>' : '') + '<div style="display:flex;flex-direction:column;gap:4px"><h2 style="font-size:' + nameSize(title) + 'px">' + esc(title).replace(/(^|\s)([А-Яа-яЁё]{1,2})\s/g, '$1$2 ') + '</h2>' + (sub ? '<span class="role">' + esc(sub) + '</span>' : '') + (note ? '<span class="cert">' + esc(note) + '</span>' : '') + '</div></div></div>';
  }
  // Время пешком (условно): ~4,5 км/ч; дальше дня пути — ~35 км в день
  function walkTime(km) {
    if (!km) return '';
    if (km <= 30) { var hh = Math.max(1, Math.round(km / 4.5)); return '≈ ' + hh + ' ' + plural(hh, 'час', 'часа', 'часов') + ' пешком'; }
    var d = Math.max(1, Math.round(km / 35)); return '≈ ' + d + ' ' + plural(d, 'день', 'дня', 'дней') + ' пешком';
  }
  function openRoute(rid) {
    var r = ROUTE_BY_ID[rid]; if (!r) return;
    var path = [r.from].concat(r.via || [], r.to), rb = H.on('bsa.map') ? ((H.zone('reader.entity', { routeId: rid }).filter(function (f) { return (f.block || {}).type === 'routePreview'; })[0] || {}).block || {}) : {};
    var chip = I('route', 15, 'var(--m-place)', 2) + 'Маршрут · ' + esc(ref(r.v));
    var km = rb.km || +((/≈\s*(\d+)\s*км/.exec(rb.desc || '') || [])[1] || 0), sea = rb.sea || 0;
    var line = km ? '≈ ' + km + ' км' + (sea ? (sea >= km ? ' на лодке' : ' · из них ' + sea + ' км по морю') : '') + (sea >= km ? '' : ' · ' + (rb.walk || walkTime(km - sea))) : '';
    var title = r.title || (ent(r.from).name + ' → ' + ent(r.to).name);
    if (rb.flatSvg || rb.flat) {
      var h = flatHead(rb.flatSvg || rb.flat, rb.color, chip, title, km ? '≈ ' + km + ' км' + (rb.walk ? ' · ' + rb.walk : '') : (rb.walk || line), rb.flatEmbed, rb.backdrop);
      h += '<div class="pad" style="padding-top:16px">' + (rb.desc ? '<p class="desc">' + esc(rb.desc.split(/(?<=\.)\s+/).filter(function (x) { return !/^≈\s*\d+\s*км/.test(x); }).join(' ')) + '</p>' : '') +
        '<div style="display:flex;flex-direction:column;gap:10px">' + path.map(function (p, i) { return '<button class="erow" style="border:0;padding:0" data-act="ent" data-id="' + esc(p) + '">' + avatarOf(p, 's40') + '<span class="t"><b>' + esc(ent(p).name) + '</b><span>' + (i === 0 ? 'Начало пути' : i === path.length - 1 ? 'Цель пути' : 'По дороге') + '</span></span></button>'; }).join('') + '</div>' +
        '<button class="btn w" data-act="page" data-id="map" data-p="' + esc(rid) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button></div>';
      return openSheet(h, { label: 'Маршрут' });
    }
    var h = rb.image ? coverHead(rb.image, chip) : '<div class="phead" style="height:330px;background:#3A4B33">' + mapSvg({ route: path, h: 330 }) + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(31,43,49,0) 70%,var(--sheet) 100%)"></div><span class="chip" style="position:absolute;top:24px;left:20px;background:rgba(15,23,26,.55);display:flex;align-items:center;gap:6px">' + chip + '</span></div>';
    h += '<div class="pad" style="padding-top:' + (rb.image ? 16 : 12) + 'px"><div><h2 style="font-size:24px">' + esc(r.title || (ent(r.from).name + ' → ' + ent(r.to).name)) + '</h2><span class="meta">' + path.length + ' ' + plural(path.length, 'точка', 'точки', 'точек') + (r.inferred ? ' · начало по контексту' : '') + '</span></div>' + (rb.desc ? '<p class="desc">' + esc(rb.desc.split(/(?<=\.)\s+/).filter(function (x) { return /км/.test(x); }).join(' ') || rb.desc) + '</p>' : '') +
      '<div style="display:flex;flex-direction:column;gap:10px">' + path.map(function (p, i) { return '<button class="erow" style="border:0;padding:0" data-act="ent" data-id="' + esc(p) + '">' + avatarOf(p, 's40') + '<span class="t"><b>' + esc(ent(p).name) + '</b><span>' + (i === 0 ? 'Начало пути' : i === path.length - 1 ? 'Цель пути' : 'По дороге') + '</span></span></button>'; }).join('') + '</div>' +
      '<button class="btn w" data-act="page" data-id="map" data-p="' + esc(rid) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button></div>';
    openSheet(h, { label: 'Маршрут', cls: rb.image ? 'onmap' : '' });
  }
  function verseQuote(vid, bare) { var t = ''; TEXT.chapters.forEach(function (c) { c.verses.forEach(function (v) { if (v.id === vid) t = v.t; }); }); return bare ? '«' + t + '»' : '«' + t + '» — ' + ref(vid); }
  function copyText(s) { try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).catch(function () { cpFallback(s); }); } catch (e) {} cpFallback(s); }
  function cpFallback(s) { var a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  function shareImg() {
    var b = ill(ui.ch); if (!b || !b.image) return;
    function dl() { var a = document.createElement('a'); a.href = b.image; a.download = 'BSA-Ин-' + ui.ch + '.webp'; document.body.appendChild(a); a.click(); a.remove(); toast('Картинка сохранена'); }
    if (!navigator.canShare || !navigator.share) return dl();
    fetch(b.image).then(function (r) { return r.blob(); }).then(function (bl) { var f = new File([bl], 'BSA-Ин-' + ui.ch + '.' + (bl.type.split('/')[1] || 'webp'), { type: bl.type }); if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }); dl(); }).catch(function (e) { if (!e || e.name !== 'AbortError') dl(); });
  }
  function openVerse(vid) {
    var row = app.querySelector('.v[data-vid="' + vid + '"]'); if (row) row.classList.add('sel');
    var sp = SPEAK[vid], acts = H.zone('verse.actions', { verseId: vid });
    function who(label, ids) { return '<button class="link-card" data-act="ent" data-id="' + esc(ids[0]) + '"><span class="stack">' + ids.map(function (x) { return avatarOf(x, 's40'); }).join('') + '</span><span class="t"><span class="mono" style="font-size:10px">' + label + '</span><b>' + ids.map(function (x) { return esc(ent(x).name); }).join(', ') + '</b></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; }
    var h = '<div class="pad"><span class="mono">' + esc(ref(vid)).toUpperCase() + '</span><p class="vtxt">' + esc(verseQuote(vid, 1)) + '</p><div class="acts">' + [['copy', 'Копировать'], ['share', 'Поделиться'], ['mark', 'Закладка']].map(function (x) { return x[0] === 'mark' ? '<button data-act="toast" data-msg="В полной версии: закладки на стихи."><span class="c">' + I(x[0], 22) + '</span>' + x[1] + '</button>' : '<button data-act="v' + x[0] + '" data-vid="' + vid + '"><span class="c">' + I(x[0], 22) + '</span>' + x[1] + '</button>'; }).join('') + '</div>';
    if (sp) h += '<div style="display:flex;flex-direction:column;gap:8px">' + who('КЕМ СКАЗАНО', sp.from) + who('КОМУ СКАЗАНО', sp.to) + '</div>';
    acts.forEach(function (a) { var x = a.block || a; if (a.formatId === 'bsa.dossier' && sp) return; h += '<button class="link-card" data-act="open" data-open="' + esc(x.open || '') + '" data-params="' + esc(JSON.stringify(x.params || {})) + '"><span class="av s40" style="background:var(--surface-2)">' + I(x.icon === 'map' ? 'map' : 'person', 20, x.icon === 'map' ? 'var(--m-place)' : 'var(--m-person)') + '</span><span class="t"><b>' + esc(x.title) + '</b></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; });
    openSheet(h + '</div>', { label: 'Действия со стихом' });
  }
  function openChapters() {
    var cells = ''; for (var i = 1; i <= LAST; i++) cells += '<button class="' + (i === ui.ch ? 'cur' : H.isRead(i) ? 'read' : '') + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + '">' + i + '</button>';
    openSheet('<div class="pad"><div><h2 style="font-size:24px">Евангелие от Иоанна</h2><span class="meta">Прочитано ' + H.readCount() + ' из ' + LAST + ' · сейчас глава ' + ui.ch + '</span></div><div class="chgrid">' + cells + '</div><div class="link-card" style="justify-content:space-between;color:#C9D5DA">Другие книги Библии<span class="meta">скоро</span></div></div>', { label: 'Главы' });
  }
  /* ---------- Библия: библиотека книг (Синодальный порядок) → главы → превью главы ---------- */
  var BIB = {
    ot: ['Ветхий Завет', 'Быт Бытие 50|Исх Исход 40|Лев Левит 27|Чис Числа 36|Втор Второзаконие 34|Нав Иисус Навин 24|Суд Судьи 21|Руф Руфь 4|1Цар 1-я Царств 31|2Цар 2-я Царств 24|3Цар 3-я Царств 22|4Цар 4-я Царств 25|1Пар 1-я Паралипоменон 29|2Пар 2-я Паралипоменон 36|Ездр Ездра 10|Неем Неемия 13|Есф Есфирь 10|Иов Иов 42|Пс Псалтирь 150|Притч Притчи 31|Еккл Екклесиаст 12|Песн Песня Песней 8|Ис Исаия 66|Иер Иеремия 52|Плач Плач Иеремии 5|Иез Иезекииль 48|Дан Даниил 12|Ос Осия 14|Иоил Иоиль 3|Ам Амос 9|Авд Авдий 1|Ион Иона 4|Мих Михей 7|Наум Наум 3|Авв Аввакум 3|Соф Софония 3|Агг Аггей 2|Зах Захария 14|Мал Малахия 4'],
    nt: ['Новый Завет', 'Мф Евангелие от Матфея 28|Мк Евангелие от Марка 16|Лк Евангелие от Луки 24|Ин Евангелие от Иоанна 21|Деян Деяния апостолов 28|Иак Послание Иакова 5|1Пет 1-е Петра 5|2Пет 2-е Петра 3|1Ин 1-е Иоанна 5|2Ин 2-е Иоанна 1|3Ин 3-е Иоанна 1|Иуд Послание Иуды 1|Рим Римлянам 16|1Кор 1-е Коринфянам 16|2Кор 2-е Коринфянам 13|Гал Галатам 6|Еф Ефесянам 6|Фил Филиппийцам 4|Кол Колоссянам 4|1Фес 1-е Фессалоникийцам 5|2Фес 2-е Фессалоникийцам 3|1Тим 1-е Тимофею 6|2Тим 2-е Тимофею 4|Тит Титу 3|Флм Филимону 1|Евр Евреям 13|Откр Откровение 22']
  };
  function pageBibLib() {
    if (ui.libT === undefined) { ui.libT = 'nt'; ui.libB = 'Ин'; }
    function book(s) {
      var m = /^(\S+) (.+) (\d+)$/.exec(s), ab = m[1], nm = m[2], cnt = +m[3];
      if (ab !== 'Ин') return '<button class="bl-b dim" data-act="toast" data-msg="' + esc('В полной версии: ' + nm + '. Сейчас доступно Евангелие от Иоанна.') + '"><span class="ab">' + ab + '</span><span class="t"><b>' + nm + '</b><span>' + cnt + ' ' + plural(cnt, 'глава', 'главы', 'глав') + ' · в полной версии</span></span></button>';
      var on = ui.libB === 'Ин', cells = '', gp = gPlan(); for (var i = 1; i <= LAST; i++) { var gt = gp && gp.chapters && gp.chapters[i - 1]; cells += '<div class="ct"><button class="' + (i === ((ui.bm && ui.bm.ch) || ui.ch) ? 'cur' : H.isRead(i) ? 'read' : '') + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + (i === ((ui.bm && ui.bm.ch) || ui.ch) ? ', сейчас' : H.isRead(i) ? ', прочитана' : '') + (gt ? ': ' + esc(gt.title) : '') + '"><b>' + i + '</b>' + (gt ? '<span>' + esc(gt.title) + '</span>' : '') + '</button><button class="ci" data-act="bpv" data-ch="' + i + '" aria-label="О главе ' + i + '">i</button></div>'; }
      return '<button class="bl-b" data-act="blb" data-id="Ин" aria-expanded="' + on + '"><span class="ab">Ин</span><span class="t"><b>' + nm + '</b><span>' + LAST + ' глава · прочитано ' + H.readCount() + '</span></span>' + I(on ? 'up' : 'down', 16, 'currentColor', 2.2) + '</button>' + (on ? '<div class="chgrid bl-g">' + cells + '</div>' : '');
    }
    var body = '<h1 class="ptitle" style="margin-top:110px">Библия</h1><p class="meta" style="margin:4px 20px 14px">Синодальный перевод · сейчас доступно Евангелие от Иоанна</p><button class="wsearch" data-act="search" style="margin:0 20px 10px;width:calc(100% - 40px)">' + I('search', 17, 'currentColor', 2) + 'Найти главу, событие, стих</button>';
    ['ot', 'nt'].forEach(function (k) {
      var on = ui.libT === k, l = BIB[k][1].split('|');
      body += '<section class="bl-t"><button class="bl-h" data-act="blt" data-id="' + k + '" aria-expanded="' + on + '"><b>' + BIB[k][0] + '</b><span class="n">' + l.length + ' ' + plural(l.length, 'книга', 'книги', 'книг') + '</span>' + I(on ? 'up' : 'down', 16, 'currentColor', 2.2) + '</button>' + (on ? '<div class="bl-l">' + l.map(book).join('') + '</div>' : '') + '</section>';
    });
    return shell(body);
  }
  function openChPreview(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, gp = gPlan(), gc = gp && gp.chapters && gp.chapters[n - 1];
    var tabs = chapterTabs(n), pl = 0, pe = 0; tabs.forEach(function (t) { if (t.id === 'people') pe = t.items.length; else pl = t.items.length; });
    var f = H.on('bsa.research') ? (H.zone('chapter.footer', { chapterId: 'JHN.' + n }).filter(function (x) { return (x.block || {}).type === 'factsSummary'; })[0] || {}).block : null;
    var st = [[pl, 'мест'], [pe, 'персонажей'], [chEvents(n).length, 'событий'], [f && f.total, 'фактов']].filter(function (x) { return x[0]; });
    var cells = CH[n].verses.map(function (v) { return '<button data-act="goverse" data-id="' + v.id + '" aria-label="Стих ' + vOf(v.id) + '">' + vOf(v.id) + '</button>'; }).join('');
    openSheet('<div class="bpv"><div class="bpi' + (img ? '' : ' typo') + '">' + (img ? '<img src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-focus="' + (b.focus || 0.5) + '" data-t="0.43">' : '<span class="bn">' + n + '</span>') + '<span class="shade"></span>' + (H.isRead(n) ? '<span class="chip rd">' + I('check', 14, 'currentColor', 2.6) + 'Прочитано</span>' : '') + '</div><div class="pad" style="padding-top:14px"><div><span class="mono">ЕВАНГЕЛИЕ ОТ ИОАННА · ГЛАВА ' + n + '</span><h2 style="margin-top:6px">' + esc((gc && gc.title) || 'Глава ' + n) + '</h2><span class="meta">' + chMeta(n) + '</span></div>' +
      (st.length ? '<div class="bst">' + st.map(function (x) { return '<span><b>' + x[0] + '</b>' + x[1] + '</span>'; }).join('') + '</div>' : '') +
      '<button class="btn w" data-act="read" data-ch="' + n + '">Читать' + I('arrow', 18, 'currentColor', 2.4) + '</button><div><span class="meta">Перейти к стиху</span><div class="chgrid vgrid">' + cells + '</div></div></div></div>', { label: 'Глава ' + n, x: true });
    document.querySelectorAll('#layer img[data-focus]').forEach(function (im) { if (im.complete) frame(im); else im.onload = function () { frame(im); }; });
  }
  function openAa() {
    function radio(items, cur, act) { return '<div class="radio" role="radiogroup">' + items.map(function (x) { return '<button role="radio" aria-checked="' + (x[0] == cur) + '"' + (act === 'fs' ? ' aria-label="Размер ' + x[0] + ' px"' : '') + ' class="' + (x[0] == cur ? 'on' : '') + '" data-act="' + act + '" data-id="' + x[0] + '"' + (x[2] ? ' style="font-size:' + x[2] + '"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
    openSheet('<div class="pad"><h2>Текст</h2><p style="margin:0;padding:14px 16px;border-radius:18px;background:var(--ground);font:400 ' + ui.fs + 'px/1.55 var(--f);color:var(--text)"><sup class="mono" style="letter-spacing:0;margin-right:6px">14</sup>а кто будет пить воду, которую Я дам ему, тот не будет жаждать вовек…</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Размер</span>' + radio([[13, 'А', '12px'], [14, 'А', '14px'], [16, 'А', '16px'], [18, 'А', '18px'], [20, 'А', '20px'], [22, 'А', '22px'], [24, 'А', '24px'], [26, 'А', '26px']], ui.fs, 'fs') + '<span class="meta" id="fslab" aria-live="polite">' + ({ 13: 'Мелкий', 14: 'Обычный', 16: 'Чуть крупнее', 18: 'Крупный', 20: 'Очень крупный', 22: 'Огромный', 24: 'Огромный+', 26: 'Максимальный' }[ui.fs] || '') + ' · ' + ui.fs + ' px</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Тема</span>' + radio([['dark', 'Графит'], ['light', 'Светлая']], ui.theme, 'theme') + '</div>' +
      '<button class="setrow" style="margin:0;width:100%;border:0;height:auto;padding:6px 0" data-act="marks"><span style="display:flex;flex-direction:column;gap:2px"><b style="font:700 16px var(--f)">Разметка в тексте</b><span class="meta">Подчёркивания и значки на поле</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>', { label: 'Настройки чтения' });
  }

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
  function closeViewer() { if (viewer) { viewer.remove(); viewer = null; render(); } }

  /* ---------- Главная ---------- */
  /* ---------- Бриф ядра v2 (2026-11-28): масштаб экосистемы — лаунчер форматов, баннеры, лента читалки, каталог ---------- */
  // Живые форматы лаунчера и ~15 идей «скоро» (демо-каталог без пакетов; список ждёт утверждения Самуила)
  var LIVE2 = [['bsa.map', 'fmap', 'Карта'], ['bsa.dossier', 'fperson', 'Персонажи'], ['bsa.research', 'fguide', 'Путеводитель'], ['bsa.illustrations', 'fill', 'Иллюстрации']];
  var SOON2 = [['faudio', 'Вслух'], ['fchrono', 'Хронология'], ['flex', 'Оригинал'], ['fmusic', 'Музыка'], ['fquiz', 'Квиз'], ['fnotes', 'Заметки'], ['fcards', 'Открытки'], ['ffeast', 'Праздники'], ['ftree', 'Родословие'], ['ftr', 'Переводы'], ['fpod', 'Подкаст'], ['ffriend', 'Вдвоём'], ['fjournal', 'Дневник'], ['fcomic', 'Комиксы'], ['fmem', 'Запомнить']];
  function soonMsg(n) { return 'В полной версии: «' + n + '» — формат от сообщества.'; }
  function fold() { return '<i class="fold"><b></b><b></b><b></b><b></b></i>'; }
  function launcher() {
    var ed = ui.hedit, edMsg = ' data-act="toast" data-msg="В полной версии: перетаскивание и удаление плиток."', t = LIVE2.map(function (x) {
      return '<button class="ap' + (H.status(x[0]).enabled ? '' : ' off') + '"' + (ed ? edMsg : ' data-act="fmtlib" data-id="' + x[0] + '"') + '><i>' + I(x[1], 23) + '</i><span>' + x[2] + '</span></button>';
    });
    t.push('<button class="ap"' + (ed ? edMsg : ' data-act="fmtlib" data-id="bsa.game"') + '>' + fold() + '<span>Игры</span></button>');
    SOON2.forEach(function (x) { t.push('<button class="ap soon" data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"><i>' + I(x[0], 23) + '</i><span>' + x[1] + '</span></button>'); });
    var live = LIVE2.length + (H.status('bsa.keyverses').installed ? 1 : 0), all = LIVE2.length + SOON2.length + 1;  // игра считается отдельно (открывается после книги)
    return '<section class="flow3' + (ed ? ' edit' : '') + '" aria-label="Форматы"><button class="hplus" data-act="ws" data-id="shop" aria-label="Мастерская: добавить формат">' + I('plus', 22, 'currentColor', 2.6) + '</button><div class="bh"><b>Форматы</b><button data-act="hedit">' + live + ' из ' + all + ' · ' + (ed ? 'Готово' : 'Изменить') + '</button></div><div class="grid">' + t.join('') + '</div></section>';
  }
  function banners(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, bm = ui.bm && ui.bm.ch === n ? ui.bm : { ch: n, v: 1 }, total = CH[n].verses.length;
    var left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 150));
    var pct = Math.round(100 * (bm.v - 1) / total), cont = bm.v > 1 || H.readCount();
    var go = '<span class="go3"><span class="t"><span class="m">' + (cont ? 'Продолжить с Ин ' + n + ':' + bm.v : 'Начать с Ин ' + n) + '</span><span class="idt"><b>' + n + '</b><span><em>Глава</em>Евангелие от Иоанна</span></span><span class="s">' + (bm.v > 1 ? 'ещё ' + left + ' мин · ' + pct + '%' : chMeta(n)) + '</span><span class="bar"><i style="width:' + pct + '%"></i></span></span><span class="go">' + I('arrow', 22, 'currentColor', 2.2) + '</span></span>', out = [];
    out.push('<div class="bn hero' + (img ? '' : ' typo') + '"><button class="pic" data-act="continue" aria-label="' + (cont ? 'Продолжить' : 'Начать') + ' чтение главы ' + n + '">' + (img ? '<img src="' + img + '" alt="" data-focus="' + (b.focus || 0.5) + '" data-safe="' + (b.safe || [b.focus - 0.11, b.focus + 0.11]).join(',') + '">' : '') + '</button>' +
      (img ? '<span class="stn">' + I('fill', 14) + esc(styleName(b)) + '</span><button class="st" data-act="nextstyle" data-ch="' + n + '" aria-label="Стиль иллюстрации: ' + esc(styleName(b)) + '">' + I('fill', 17) + '</button>' : '') + '<button class="gob" data-act="continue">' + go + '</button></div>');
    var vd = VERSE['JHN.4.24'];
    if (vd) out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/verse.webp)"><span class="m">Стих дня · ' + ref(vd.id) + '</span><q>' + esc(vd.t) + '</q><button class="cta" data-act="goverse" data-id="' + vd.id + '">Открыть в тексте</button></div>');
    var gb = gz('home.banners')[0];
    if (gb) out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/guide.webp)"><span class="mas">' + MASCOT(104, 'joy') + '</span><span class="m">Путеводитель</span><b>' + esc(gb.title) + '</b><span class="s">' + esc(gb.subtitle || '') + '</span><button class="cta" data-act="open" data-open="' + esc(gb.open) + '" data-params="' + esc(JSON.stringify(gb.params || {})) + '">' + esc(gb.cta || 'Открыть') + '</button></div>');
    out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/chrono.webp)"><span class="m">Скоро в Мастерской</span><b>Хронология</b><span class="s">События четырёх Евангелий на одной линии · ждут 1,2 тыс.</span><button class="cta" data-act="ws" data-id="shop">Смотреть идеи</button></div>');
    return out;
  }
  function renderHome() {
    var n = (ui.bm && ui.bm.ch) || ui.ch, bs = banners(n);
    return '<div class="screen"><div class="scroll" id="hscroll"><header class="hhd"><img src="assets/brand/logo.webp" alt="Bible Super App"><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></header>' +
      '<div class="hcar"><div class="htr" id="htr">' + bs.join('') + '</div><div class="hdots" id="hdots" aria-hidden="true">' + bs.map(function (x, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div></div>' +
      launcher() + '<p class="hpromise">Текст Библии не меняется. Карта, персонажи, путеводитель и иллюстрации подключаются к нему как приложения и работают вместе.</p>' + '<div class="pad-nav"></div></div></div>';
  }
  // Карусель: листается пальцем (scroll-snap) и мышью (перетаскивание), точки следят за прокруткой, клик по точке листает
  function wireCar(tr, dots, onIdx) {
    if (!tr || !tr.firstElementChild) return;
    var items = [].slice.call(tr.children), ds = dots ? [].slice.call(dots.children) : [], pad = parseFloat(getComputedStyle(tr).scrollPaddingLeft) || 0;
    function pos(i) { return items[i].getBoundingClientRect().left - tr.getBoundingClientRect().left - pad + tr.scrollLeft; }
    function idx() { var k = 0, m = 1e9; items.forEach(function (c, i) { var d = Math.abs(c.getBoundingClientRect().left - tr.getBoundingClientRect().left - pad); if (d < m) { m = d; k = i; } }); return k; }
    function go(i, smooth) { tr.scrollTo({ left: pos(Math.max(0, Math.min(items.length - 1, i))), behavior: smooth ? 'smooth' : 'auto' }); }
    function upd() { var k = idx(); ds.forEach(function (d, i) { d.classList.toggle('on', i === k); }); if (onIdx) onIdx(k); }
    tr.addEventListener('scroll', upd, { passive: true });
    if (dots) dots.addEventListener('click', function (e) { var best = 0, m = 1e9; ds.forEach(function (d, i) { var r = d.getBoundingClientRect(), dd = Math.abs(e.clientX - (r.left + r.width / 2)); if (dd < m) { m = dd; best = i; } }); go(best, true); });
    var x0 = null, s0 = 0, i0 = 0, moved = false, just = false;
    tr.addEventListener('click', function (ev) { if (just) { ev.stopPropagation(); ev.preventDefault(); } }, true);
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) { x0 = e.clientX; s0 = tr.scrollLeft; i0 = idx(); moved = false; } });
    tr.addEventListener('pointermove', function (e) {
      if (x0 == null) return;
      if (!moved && Math.abs(e.clientX - x0) > 6) { moved = true; tr.style.scrollSnapType = 'none'; tr.classList.add('drag'); tr.setPointerCapture(e.pointerId); }
      if (moved) tr.scrollLeft = s0 - (e.clientX - x0);
    });
    function end(e) {
      if (x0 == null) return; var dx = e.clientX - x0; x0 = null;
      if (!moved) return;
      var k = idx(); if (k === i0 && Math.abs(dx) > 40) k = i0 + (dx < 0 ? 1 : -1);
      tr.classList.remove('drag'); tr.style.scrollSnapType = ''; go(k, true);
      just = true; setTimeout(function () { just = false; }, 0);
    }
    tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
    upd(); return { go: go };
  }
  function afterHome() {
    var sc = document.getElementById('hscroll'); if (!sc) return;
    sc.addEventListener('scroll', function () { var nav = document.getElementById('nav'), dy = sc.scrollTop - (sc._y || 0); if (nav && Date.now() < navCalm) { sc._y = sc.scrollTop; return; } if (nav && Math.abs(dy) > 6) { nav.classList.toggle('hide', dy > 0 && sc.scrollTop > 80); sc._y = sc.scrollTop; navBack(); } }, { passive: true });
    wireCar(document.getElementById('htr'), document.getElementById('hdots'));
  }

  /* Стили иллюстрации: какие стили дают главе свою картинку (картинка «<глава>-<стиль>.webp»), без своего списка в интерфейсе */
  var STY_CACHE = {};
  function styleSet(n) {
    var b = ill(n); if (!b) return null;
    if (!STY_CACHE[n]) {
      var orig = b.styleId, list = [];
      (b.styles || []).forEach(function (s) { BSA.settings.set('bsa.illustrations', 'styleId', s.id); var x = ill(n); if (x && x.image && x.image.indexOf('-' + s.id + '.webp') > 0) list.push({ id: s.id, name: s.name, image: x.image }); });
      BSA.settings.set('bsa.illustrations', 'styleId', orig);
      STY_CACHE[n] = list;
    }
    var l = STY_CACHE[n], k = Math.max(0, l.map(function (s) { return s.image; }).indexOf(b.image));  // стиль той картинки, что видна
    return { list: l, k: k };
  }
  function styleBtn(n, b, s) {
    var nmx = esc((s.list[s.k] || {}).name || styleName(b));
    return '<div class="sbtn3" role="group" aria-label="Стиль иллюстрации"><button class="ar" data-act="nextstyle" data-ch="' + n + '" data-dir="-1" aria-label="Предыдущий стиль">' + I('left', 14, 'currentColor', 2.4) + '</button><button class="mid" data-act="nextstyle" data-ch="' + n + '" aria-label="Стиль иллюстрации: ' + nmx + '. Следующий"><span class="sw">' + s.list.slice(0, 4).map(function (x) { return '<img src="' + x.image + '" alt="">'; }).join('') + '</span><span class="nm">' + nmx + '</span><span class="ct" aria-hidden="true">' + s.list.map(function (x, i) { return '<i' + (i === s.k ? ' class="on"' : '') + '></i>'; }).join('') + '</span></button><button class="ar" data-act="nextstyle" data-ch="' + n + '" data-dir="1" aria-label="Следующий стиль">' + I('right', 14, 'currentColor', 2.4) + '</button></div>';
  }
  // Смена обложки: старая картинка рассыпается плитками 6×12 по диагонали, под ней проявляется новая (≤450 мс, transform/opacity)
  function tileSwap(c, im, swap) {
    var old = c.querySelector('.tiles'); if (old) old.remove();
    var cw = im.clientWidth, ch = im.clientHeight, nw = im.naturalWidth, nh = im.naturalHeight;
    if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !cw || !nw) return swap();
    var sc = Math.max(cw / nw, ch / nh), dw = nw * sc, dh = nh * sc, pos = (im.style.objectPosition || '50% 26%').split(' ').map(parseFloat);
    var ox = (cw - dw) * pos[0] / 100, oy = (ch - dh) * pos[1] / 100, R = 12, C = 6, tw = cw / C, th = ch / R, h = '';
    for (var r = 0; r < R; r++) for (var k = 0; k < C; k++) h += '<i style="left:' + (k * tw).toFixed(1) + 'px;top:' + (r * th).toFixed(1) + 'px;width:' + (tw + 1).toFixed(1) + 'px;height:' + (th + 1).toFixed(1) + 'px;background-position:' + (ox - k * tw).toFixed(1) + 'px ' + (oy - r * th).toFixed(1) + 'px;animation-delay:' + (r + k) * 13 + 'ms"></i>';
    var ov = document.createElement('div'); ov.className = 'tiles'; ov.setAttribute('aria-hidden', 'true');
    ov.style.setProperty('--o', 'url("' + im.src + '")'); ov.style.setProperty('--bs', dw.toFixed(1) + 'px ' + dh.toFixed(1) + 'px'); ov.innerHTML = h;
    im.after(ov); swap(); im.classList.remove('tin'); void im.offsetWidth; im.classList.add('tin');
    setTimeout(function () { ov.remove(); im.classList.remove('tin'); }, 460);
  }
  // Кнопка стиля: меняем текст на месте, ширина плавно подстраивается (~250 мс)
  function styleBtnSwap(bt, n, b, s) {
    var w0 = bt.offsetWidth, nm = bt.querySelector('.nm'), ct = bt.querySelector('.ct'), name = (s.list[s.k] || {}).name || styleName(b);
    if (!nm || !ct) { bt.outerHTML = styleBtn(n, b, s); return; }
    nm.textContent = name; [].forEach.call(ct.children, function (d, i) { d.classList.toggle('on', i === s.k); }); bt.querySelector('.mid').setAttribute('aria-label', 'Стиль иллюстрации: ' + name + '. Следующий');
    var w1 = bt.offsetWidth; if (!bt.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || w0 === w1) return;
    bt.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: 250, easing: 'cubic-bezier(.2,.7,.2,1)' });
    nm.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
  }
  function nextStyle(n, pick, dir) {
    var s = styleSet(n); if (!s || !s.list.length) return;
    if (!ui.styleHint) { ui.styleHint = true; saveUi(); }
    pick = pick || s.list[(s.k + (dir || 1) + s.list.length) % s.list.length].id;
    BSA.settings.set('bsa.illustrations', 'styleId', pick);
    if (ui.tab === 'bible' && !ui.stack.length) {  // в читалке — только картинка и кнопка, без перерисовки и прокрутки
      app.querySelectorAll('.sty').forEach(function (r) { var on = r.dataset.id === pick; r.classList.toggle('on', on); r.setAttribute('aria-pressed', on); r.querySelector('.ck').innerHTML = on ? I('check', 16, 'currentColor', 2.6) : ''; r.querySelector('.t span').textContent = on ? 'Сейчас на обложке' : 'Показать на обложке'; });
      var c = app.querySelector('.cover.rc'), b = ill(n), im = c && c.querySelector('img.ill'), bt = c && c.querySelector('.sbtn3');
      if (im && b) {
        var pre = new Image(), swap = function () { im.src = b.image; im.dataset.focus = b.focus || 0.5; im.onload = function () { frame(im); }; };
        pre.onload = pre.onerror = function () { tileSwap(c, im, swap); }; pre.src = b.image;
      }
      if (bt) styleBtnSwap(bt, n, b, styleSet(n));
      return;
    }
    render();
  }

  // Свайп по обложке: влево — следующий стиль, вправо — предыдущий (порог 50 px; направление по первым 10 px; мышью — перетаскивание)
  var sw0 = null, swAt = 0;
  app.addEventListener('pointerdown', function (e) {
    var c = e.target.closest('.cover.rc'); if (!c || e.target.closest('button,a') || !c.querySelector('.sbtn3') || (e.pointerType === 'mouse' && e.button)) return;
    sw0 = { x: e.clientX, y: e.clientY, lock: 0 };
  });
  app.addEventListener('pointermove', function (e) {
    if (!sw0 || sw0.lock) return;
    var dx = e.clientX - sw0.x, dy = e.clientY - sw0.y; if (Math.max(Math.abs(dx), Math.abs(dy)) >= 10) sw0.lock = Math.abs(dx) > Math.abs(dy) ? 1 : -1;
  });
  app.addEventListener('pointerup', function (e) {
    var s = sw0; sw0 = null; if (!s || s.lock !== 1) return;
    var dx = e.clientX - s.x; if (Math.abs(dx) < 50) return;
    swAt = Date.now(); nextStyle(ui.ch, null, dx < 0 ? 1 : -1);
  });
  app.addEventListener('pointercancel', function () { sw0 = null; });
  app.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('.cover.rc')) e.preventDefault(); });
  app.addEventListener('click', function (e) { if (Date.now() - swAt < 400 && e.target.closest('.cover.rc')) { swAt = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  // Очередь подсказок читалки: видна одна из — облако, подсказка стиля, плашка шага, чип-подсказка, зацепка. Задача возвращает true (показала/снята) или false (ещё рано)
  var hintQ = [], hintT = null;
  function hintBusy() { return !!app.querySelector('.gcl,.gbub:not(.wait):not(.out),.shint,.gpq,.gchip.hint'); }
  function hintAdd(fn) { hintQ.push(fn); hintPump(); }
  function hintPump() {
    clearTimeout(hintT); hintT = null;
    for (var i = 0; i < hintQ.length && !hintBusy();) { if (hintQ[i]()) hintQ.splice(i, 1); else i++; }
    if (hintQ.length) hintT = setTimeout(hintPump, 600);
  }
  /* свайп, начатый на плашке плана или меню (вне прокручиваемого слоя), прокручивает текст */
  var fwd = null, fwdMoved = false;
  app.addEventListener('touchstart', function (e) { var t = e.target.closest && e.target.closest('.gchip,.nav'); fwd = t ? { y: e.touches[0].clientY, x: e.touches[0].clientX, on: false } : null; fwdMoved = false; }, { passive: true });
  app.addEventListener('touchmove', function (e) {
    if (!fwd) return; var y = e.touches[0].clientY, dy = y - fwd.y;
    if (!fwd.on && (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(e.touches[0].clientX - fwd.x))) return;
    var sc = document.getElementById('rscroll') || app.querySelector('.scroll'); if (!sc) return;
    fwd.on = fwdMoved = true; sc.scrollTop -= dy; fwd.y = y; e.preventDefault();
  }, { passive: false });
  app.addEventListener('click', function (e) { if (fwdMoved) { fwdMoved = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('scroll', function (e) { var t = e.target; if (t && t.id === 'rscroll' && t.scrollTop > 160) app.querySelectorAll('.shint').forEach(function (x) { x.remove(); }); }, true);
  function styleHintOnce() {
    if (ui.styleHint || !app.querySelector('.cover.rc .sbtn3')) return;
    hintAdd(function () {
      var sc = document.getElementById('rscroll'); if (!sc || ui.styleHint || !app.querySelector('.cover.rc .sbtn3')) return true;
      if (sc.scrollTop > 120 || sheetOn || app.querySelector('#layer .sheet,.gmo,.qwin')) return false;  // не время (текст, лист, оверлей) — отложить
      ui.styleHint = true; saveUi();
      var d = document.createElement('div'); d.className = 'toast shint'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite'); d.textContent = 'Листайте картинку, чтобы сменить стиль'; app.appendChild(d);
      setTimeout(function () { d.style.transition = 'opacity .3s'; d.style.opacity = 0; setTimeout(function () { d.remove(); }, 320); }, 3000);
      return true;
    });
  }

  /* Лента форматов в читалке: стеклянные плитки на нижнем крае иллюстрации; выбранная — белая */
  function chEvents(n) { return (ENT.events || []).filter(function (e) { return chOf(e.ref) === n; }); }
  function ribbon(n) {
    var it = [['text', 'ftext', 'Текст', '']];
    chapterTabs(n).forEach(function (t) { it.push([t.id, t.id === 'people' ? 'fperson' : 'fmap', t.id === 'people' ? 'Персонажи' : 'Места', t.items.length]); });
    var ev = (H.on('bsa.map') || H.on('bsa.dossier')) ? chEvents(n).length : 0; if (ev) it.push(['events', 'fevent', 'События', ev]);
    var h = it.map(function (x) { var on = ui.chTab === x[0]; return '<button class="' + (on ? 'on' : '') + '" data-act="chtab" data-id="' + x[0] + '" aria-pressed="' + on + '"><i>' + I(x[1], 19) + (x[3] ? '<em>' + x[3] + '</em>' : '') + '</i><span>' + x[2] + '</span></button>'; }).join('');
    function tb(id, ic, nm) { var on = ui.chTab === id; return '<button class="' + (on ? 'on' : '') + '" data-act="chtab" data-id="' + id + '" aria-pressed="' + on + '"><i>' + I(ic, 19) + '</i><span>' + nm + '</span></button>'; }
    if (G()) h += tb('plan', 'fguide', 'План');
    if (H.on('bsa.illustrations') && ill(n) && ill(n).image) h += tb('ill', 'fill', 'Иллюстрации');
    h += SOON2.slice(0, 3).map(function (x) { return '<button class="soon" data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"><i>' + I(x[0], 19) + '</i><span>' + x[1] + '</span></button>'; }).join('');
    h += '<button class="soon" data-act="ws" data-id="shop"><i>' + I('plus', 19) + '</i><span>Ещё ' + (SOON2.length - 3) + '</span></button>';
    return '<nav class="rib" aria-label="Форматы главы"><div class="tr" id="ribtr">' + h + '</div><div class="trk" id="ribth"></div></nav>';
  }
  function wireRibbon() {
    var tr = document.getElementById('ribtr'), dt = document.getElementById('ribth'); if (!tr || !dt) return;
    // точки-страницы: следят за прокруткой, клик по точке листает
    var pg = Math.max(1, Math.ceil(tr.scrollWidth / Math.max(1, tr.clientWidth - 40))), maxS = tr.scrollWidth - tr.clientWidth;
    dt.innerHTML = Array.apply(null, Array(pg)).map(function (x, i) { return '<button data-i="' + i + '" aria-label="Лента, страница ' + (i + 1) + '"></button>'; }).join('');
    dt.style.visibility = pg > 1 && maxS > 4 ? '' : 'hidden';
    function upd() { var k = maxS > 0 ? Math.round((pg - 1) * tr.scrollLeft / maxS) : 0; dt.querySelectorAll('button').forEach(function (d, i) { d.classList.toggle('on', i === k); }); }
    tr.addEventListener('scroll', upd, { passive: true }); upd();
    dt.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tr.scrollTo({ left: maxS * (+b.dataset.i) / Math.max(1, pg - 1), behavior: 'smooth' }); });
    // мышь листает перетаскиванием (палец листает сам)
    var x0 = null, s0 = 0, moved = false;
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = tr.scrollLeft; moved = false; });
    tr.addEventListener('pointermove', function (e) { if (x0 == null) return; var d = e.clientX - x0; if (Math.abs(d) > 5 && !moved) { moved = true; tr.setPointerCapture(e.pointerId); tr.classList.add('drag'); } if (moved) tr.scrollLeft = s0 - d; });
    function end() { if (x0 == null) return; x0 = null; tr.classList.remove('drag'); if (moved) swallowClick(); }
    tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
    var on = tr.querySelector('.on'); if (on && on.offsetLeft > tr.clientWidth - 60) tr.scrollLeft = on.offsetLeft - 20;
  }
  function chHead(n) {
    return '<div class="chh"><button class="ar" data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Предыдущая глава">' + I('left', 18, 'currentColor', 2) + '</button><button class="md" data-act="chpick" aria-label="Все главы"><em>Евангелие от Иоанна</em><b>Глава ' + n + '</b></button><button class="ar" data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Следующая глава">' + I('right', 18, 'currentColor', 2) + '</button><i class="cprog" id="cbar" role="progressbar" aria-label="Прогресс главы"></i></div>';
  }
  /* Вкладки ленты — хроника главы: вертикальная линия с точками, превью людей, место, адрес стиха */
  function tlRow(kind, act, id, title, meta, extra) {
    return '<button class="cev ' + kind + '" data-act="' + act + '" data-id="' + esc(id) + '"><span class="n"><i></i></span><span class="x"><b>' + esc(title) + '</b><span class="m">' + esc(meta) + '</span>' + (extra || '') + '</span>' + I('right', 16, 'var(--accent)', 2) + '</button>';
  }
  function whoRow(ids, max) {
    var p = (ids || []).filter(function (x) { return x.indexOf('person:') === 0 || x.indexOf('group:') === 0; });
    return p.length ? '<span class="who"><span class="mini">' + p.slice(0, max || 4).map(function (x) { return avatarOf(x, 's22'); }).join('') + '</span><span class="nm">' + esc(p.slice(0, 3).map(function (x) { return ent(x).name; }).join(', ') + (p.length > 3 ? ' +' + (p.length - 3) : '')) + '</span></span>' : '';
  }
  function placeChip(id) { return id ? '<span class="plc" role="link" aria-label="' + esc(ent(id).name) + ': на карте" ' + (H.on('bsa.map') ? 'data-act="page" data-id="map" data-p="' : 'data-act="ent" data-id="') + esc(id) + '">' + I('pin', 13, 'currentColor', 2) + esc(ent(id).name) + '</span>' : ''; }
  function eventsTab(n) {
    var evs = chEvents(n);
    return '<div class="rail rd">' + evs.map(function (e, i) {
      return tlRow('ev', 'goverse', e.ref.split('-')[0], e.title, rangeRef(e.ref), placeChip(e.place) + whoRow(e.participants, 5));
    }).join('') + '</div>';
  }
  // План главы: события, истины и новые персонажи по порядку стихов
  var TRUTH_AT = { 'truth:love': 'JHN.3.16', 'truth:sin': 'JHN.8.34', 'truth:cross': 'JHN.19.30', 'truth:choice': 'JHN.20.31' }, FIRSTCH = null;
  function firstCh(id) {
    if (!FIRSTCH) { FIRSTCH = {}; Object.keys(MENT).forEach(function (v) { var c = chOf(v); MENT[v].forEach(function (m) { if (!(FIRSTCH[m.e] <= c)) FIRSTCH[m.e] = c; }); }); }
    return FIRSTCH[id] || 99;
  }
  function planTab(n) {
    var p = gPlan(), c = p && p.chapters[n - 1], pts = [], seen = {};
    function vn(v) { return vOf(v); }
    ((c && c.events) || []).forEach(function (e) { var v = String(e.ref).split('-')[0]; pts.push({ n: vn(v), h: tlRow('ev' + (e.state === 'done' ? ' done' : e.state === 'current' ? ' now' : ''), 'goverse', v, e.title, rangeRef(e.ref) + (e.state === 'done' ? ' · прочитано' : '')) }); });
    ((p && p.truths && p.truths.items) || []).forEach(function (t) {
      var tv = TRUTH_AT[t.id]; if (!tv || chOf(tv) !== n) return;
      pts.push({ n: vn(tv) + 0.5, h: tlRow('tr' + (t.open ? ' done' : ''), 'goverse', tv, t.open ? (t.line || 'Истина ' + t.n) : 'Истина ' + t.n + ' · откроется в тексте', rangeRef(tv)) });
    });
    chapterTabs(n).filter(function (t) { return t.id === 'people'; }).forEach(function (t) { t.items.forEach(function (it) {
      var first = it.verses.slice().sort(function (a, b) { return vn(a) - vn(b); })[0], e = ent(it.entityId), pb = personBlock(it.entityId);
      if (!first || e.type !== 'person' || firstCh(it.entityId) < n) return;
      pts.push({ n: vn(first) + 0.2, h: tlRow('pe', 'ent', it.entityId, e.name, 'Новое лицо · ' + rangeRef(first), '<span class="who"><span class="mini">' + avatarOf(it.entityId, 's22') + '</span><span class="nm">' + esc((pb && pb.subtitle) || e.short || '') + '</span></span>') });
    }); });
    pts.sort(function (a, b) { return a.n - b.n; });
    var mine = G() ? gMarks(n).filter(function (g) { return g.mark.kind === 'question' && g.mark.answered; }) : [];
    var mh = mine.length ? '<div class="myans"><h4>Мои ответы</h4>' + mine.map(function (g) { var a = g.mark.answered; return '<button data-act="goverse" data-id="' + g.verseId + '"><b>' + esc(g.mark.text) + '</b><span>' + esc(a.text || a.label || '') + ' · ' + esc(ref(g.verseId)) + '</span></button>'; }).join('') + '</div>' : '';
    return mh + '<div class="rail rd">' + (pts.length ? pts.map(function (x) { return x.h; }).join('') : '<p class="meta lmore">План этой главы появится позже</p>') + '</div><button class="link-card" style="margin:6px 18px 0;width:calc(100% - 36px);justify-content:space-between" data-act="rguide">План всей книги' + I('right', 18, 'var(--accent)', 2) + '</button>';
  }
  // Иллюстрации: стили списком — превью картинки главы в этом стиле и название
  function stylesTab(n) {
    var s = styleSet(n); if (!s || !s.list.length) return '';
    return '<div class="stl">' + s.list.map(function (x, i) {
      var on = i === s.k;
      return '<button class="sty' + (on ? ' on' : '') + '" data-act="nextstyle" data-ch="' + n + '" data-id="' + x.id + '" aria-pressed="' + on + '"><img loading="lazy" decoding="async" src="' + x.image + '" alt=""><span class="t"><b>' + esc(x.name) + '</b><span>' + (on ? 'Сейчас на обложке' : 'Показать на обложке') + '</span></span><span class="ck">' + (on ? I('check', 16, 'currentColor', 2.6) : '') + '</span></button>';
    }).join('') + '</div>';
  }

  /* Шторка «Слои»: что подключено к тексту главы */
  function openLayers() {
    var rows = LIVE2.concat([['bsa.game', 'fgame', 'Игровой режим']], H.status('bsa.keyverses').installed ? [['bsa.keyverses', 'star', 'Ключевые стихи']] : []).map(function (x) {
      var st = H.status(x[0]), f = FMT[x[0]];
      if (x[0] === 'bsa.game' && !st.enabled) return '<div class="lrow dim"><span class="li">' + I(x[1], 20) + '</span><span class="t"><b>' + x[2] + '</b><span>Откроется после всей книги</span></span>' + I('lock', 18, 'var(--accent)') + '</div>';
      return '<button class="lrow" data-act="lswitch" data-id="' + x[0] + '"><span class="li">' + I(x[1], 20) + '</span><span class="t"><b>' + x[2] + '</b><span>' + esc(!st.enabled && st.wanted ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span><span class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '"></span></button>';
    }).join('');
    openSheet('<div class="pad"><div><h2>Слои главы</h2><span class="meta">Форматы поверх текста. Сам текст не меняется.</span></div><div class="lrows">' + rows +
      '<button class="lrow" data-act="lmarks"><span class="li">' + I('ftext', 20) + '</span><span class="t"><b>Разметка в тексте</b><span>Подчёркивания и значки на поле</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>' +
      '<button class="link-card" style="justify-content:space-between" data-act="meet">Материал к встрече' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="aa">Размер текста и тема' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="ws" data-id="shop">Ещё ' + SOON2.length + ' форматов в Мастерской' + I('right', 18, 'var(--accent)', 2) + '</button></div>', { label: 'Слои' });
  }
  /* Материал к встрече группы: данные data/meeting-v1.js, текст стихов — из текста главы */
  function meetData(n) {
    var m = (window.BSA_MEETING || {})['JHN.' + n]; if (!m) return null;
    var vs = ((window.BSA_KEYVERSES || {})[n] || []).map(function (k) {
      var id = 'JHN.' + n + '.' + k[0], t = VERSE[id].t, r = 'Ин ' + n + ':' + k[0], nx = VERSE['JHN.' + n + '.' + (k[0] + 1)];
      if (/[:,]$/.test(t) && nx) { t += ' ' + nx.t; r += '–' + (k[0] + 1); }  // стих оборван на двоеточии/запятой — берём продолжение
      return { id: id, r: r, t: t, why: k[1] };
    });
    var src = m.s.map(function (s) { var a = s.split('-'); return { id: 'JHN.' + n + '.' + a[0], r: 'Ин ' + n + ':' + a[0] + (a[1] ? '–' + a[1] : '') }; });
    var ev = chEvents(n).map(function (e) { return { id: e.ref.split('-')[0], ref: rangeRef(e.ref), t: e.title }; });
    return { m: m, vs: vs, src: src, ev: ev };
  }
  function meetText(n) {
    var d = meetData(n); if (!d) return '';
    return 'Ин ' + n + ' — материал к встрече\n\nО главе\n' + d.m.sum + '\n\nВопросы\n' + d.m.q.map(function (q, i) { return (i + 1) + '. ' + q; }).join('\n') +
      '\n\nКлючевые стихи\n' + d.vs.map(function (v) { return v.r + ' — «' + v.t + '»\n' + v.why; }).join('\n') + '\n\nИсточники\n' + (d.ev.length ? d.ev.map(function (e) { return e.ref + ' — ' + e.t; }) : d.src.map(function (s) { return s.r; })).join('\n') +
      '\n\n(Черновик редакции BSA — требует проверки служителем)';
  }
  var meetCur = 0, meetBack = null;
  function meetBtn(n) { return (window.BSA_MEETING || {})['JHN.' + n] ? '<button class="link-card" style="justify-content:space-between;margin:0 16px 14px" data-act="meet" data-ch="' + n + '"><span class="t"><b>Материал к встрече</b><span class="s">Вопросы и ключевые стихи для группы</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' : ''; }
  function openMeeting(n, y) {
    n = n || ui.ch; var d = meetData(n), h; meetCur = n;
    if (!d) { toast('Материал к этой главе ещё готовится'); return; }
    function go(x) { return '<button class="link-card" data-act="mgo" data-id="' + x.id + '"><span class="t"><b>' + esc(x.r) + '</b></span>' + I('right', 16, 'var(--accent)', 2) + '</button>'; }
    function nb(k, l) { return meetData(k) ? '<button class="btn ghost" data-act="mnav" data-ch="' + k + '" style="flex:1">' + l + '</button>' : '<span style="flex:1"></span>'; }
    h = '<div class="pad"><div class="mtbar" style="position:static;padding:0">' + nb(n - 1, '‹ Ин ' + (n - 1)) + nb(n + 1, 'Ин ' + (n + 1) + ' ›') + '</div><div><h2>Ин ' + n + ' — материал к встрече</h2><span class="meta">Черновик редакции BSA — требует проверки служителем</span></div>' +
      '<div class="sh3" style="margin:0"><b>О главе</b></div><p style="margin:0;font:400 15px/1.5 var(--f);color:var(--ink)">' + esc(d.m.sum) + '</p>' +
      (d.m.note ? '<p class="meta">' + esc(d.m.note) + '</p>' : '') +
      '<div class="sh3" style="margin:6px 0 0"><b>Вопросы</b></div><ol class="mtq">' + d.m.q.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>' +
      '<div class="sh3" style="margin:6px 0 0"><b>Ключевые стихи</b></div>' + d.vs.map(function (v) { return '<button class="link-card mtv" data-act="mgo" data-id="' + v.id + '"><span class="t"><b>' + v.r + '</b><span class="s">' + esc(v.t) + '</span><span class="s" style="opacity:.7">' + esc(v.why) + '</span></span></button>'; }).join('') +
      '<div class="sh3" style="margin:6px 0 0"><b>Источники</b></div>' + (d.ev.length ? '' : d.src.map(go).join('')) + d.ev.map(function (e) { return go({ id: e.id, r: e.ref + ' — ' + e.t }); }).join('') +
      '<div class="mtbar"><button class="btn" data-act="mcopy">Копировать</button><button class="btn" data-act="mshare">Поделиться</button></div></div>';
    openSheet(h, { label: 'Материал к встрече' });
    if (y) { var mb = document.querySelector('#layer .body'); if (mb) mb.scrollTop = y; }
  }
  /* Папка «Игры» на главной */
  function openGames() {
    var gs = H.status('bsa.game'), r = H.readCount();
    openSheet('<div class="pad"><div><h2>Игры</h2><span class="meta">Игры по событиям Евангелия</span></div><div class="lrows">' +
      '<button class="lrow" data-act="fmtopen" data-id="bsa.game"><span class="li">' + I('fgame', 20) + '</span><span class="t"><b>Заместитель Пилата</b><span>' + (gs.enabled ? 'Игровой режим · 16+' : 'Откроется после всей книги · ' + r + ' из ' + LAST) + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Квиз для группы')) + '"><span class="li">' + I('fquiz', 20) + '</span><span class="t"><b>Квиз для группы</b><span>Идея · скоро</span></span></button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Запомнить стих')) + '"><span class="li">' + I('fmem', 20) + '</span><span class="t"><b>Запомнить стих</b><span>Идея · скоро</span></span></button></div></div>', { label: 'Игры' });
  }

  /* ---------- Мастерская: каталог ---------- */
  var WSCAT = [['all', 'Все'], ['study', 'Изучение'], ['art', 'Иллюстрации'], ['maps', 'Карты'], ['games', 'Игры'], ['audio', 'Аудио'], ['make', 'Творчество']];
  var PACKS = [
    { id: 'youth', name: 'Молодёжка: старт', by: 'Лидер Артём', bg: '#3A5A2E', items: ['bsa.research', 'bsa.map', 'bsa.dossier', 'fquiz'], desc: 'Набор для первой встречи молодёжной группы: план чтения, карта, люди и квиз на 10 минут.' },
    { id: 'deep', name: 'Глубже в текст', by: 'Мария С.', bg: '#2B3E5C', items: ['flex', 'fchrono', 'ftr', 'bsa.dossier'], desc: 'Для тех, кто читает медленно: оригинал, хронология, переводы рядом и люди главы.' },
    { id: 'kids', name: 'Читаем с детьми', by: 'Команда BSA', off: true, bg: '#5A3A4A', items: ['bsa.illustrations', 'faudio', 'fcomic'], desc: 'Иллюстрации, чтение вслух и комиксы — чтобы глава запоминалась картинкой.' }
  ];
  var NEWW = [
    { k: 'bsa.illustrations', ic: 'fill', name: 'Стили иллюстраций', by: 'Команда BSA', off: true, cat: 'art', meta: '★ 4,8 · ↓ 1,2 тыс.' },
    { k: 'bsa.keyverses', ic: 'star', name: 'Ключевые стихи', by: 'Команда BSA', off: true, cat: 'study', meta: 'Черновик · требует проверки' },
    { k: 'fchrono', ic: 'fchrono', name: 'Хронология', by: 'Мария С.', cat: 'study', meta: 'скоро · ждут 1,2 тыс.' },
    { k: 'faudio', ic: 'faudio', name: 'Чтение вслух', by: 'Даниил К.', cat: 'audio', meta: 'скоро · ждут 890' },
    { k: 'bsa.map', ic: 'fmap', name: 'Карта «Земля Евангелий»', by: 'Команда BSA', off: true, cat: 'maps', meta: '★ 4,9 · ↓ 2,4 тыс.' },
    { k: 'fquiz', ic: 'fquiz', name: 'Квиз для группы', by: 'Лидер Артём', cat: 'games', meta: 'скоро · ждут 410' },
    { k: 'fcards', ic: 'fcards', name: 'Открытки со стихом', by: 'Аня Л.', cat: 'make', meta: 'скоро · ждут 260' }
  ];
  function fmtIc(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0] || SOON2.filter(function (x) { return x[0] === k; })[0]; return k === 'bsa.game' ? 'fgame' : !l ? 'plus' : l[0].indexOf('bsa.') === 0 ? l[1] : l[0]; }
  function fmtName(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0]; if (l) return l[2]; var s = SOON2.filter(function (x) { return x[0] === k; })[0]; return s ? s[1] : k; }
  function newRow(x) {
    var live = x.k.indexOf('bsa.') === 0, added = live && H.status(x.k).wanted;
    return '<div class="wit"' + (live ? ' role="button" tabindex="0" data-act="fmtopen" data-id="' + x.k + '"' : '') + '><span class="li">' + I(x.ic, 21) + '</span><span class="t"><b>' + esc(x.name) + (x.off ? '<span class="shield" title="Официальный формат">' + I('shield', 14, 'var(--lime)', 2) + '</span>' : '') + '</b><span>' + esc(x.by + ' · ' + x.meta) + '</span></span>' +
      (live ? '<button class="add' + (added ? ' on' : '') + '" data-act="' + (added ? 'fmtopen' : 'lswitch2') + '" data-id="' + x.k + '">' + (added ? 'Есть' : 'Добавить') + '</button>' : '<button class="add w" data-act="toast" data-msg="' + esc(soonMsg(x.name)) + '">Скоро</button>') + '</div>';
  }
  function wsShop() {
    var cat = ui.wsCat || 'all', list = NEWW.filter(function (x) { return cat === 'all' || x.cat === cat; });
    return '<div class="chips3" role="tablist" aria-label="Категории">' + WSCAT.map(function (c) { return '<button role="tab" class="' + (cat === c[0] ? 'on' : '') + '" data-act="wscat" data-id="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="sh3"><b>Сборки</b><span>От лидеров и команды</span></div><div class="packs3">' + PACKS.map(function (p) {
        return '<button class="pack3" style="background:linear-gradient(135deg,' + p.bg + ',var(--surface))" data-act="page" data-id="pack" data-p="' + p.id + '"><span class="ics">' + p.items.slice(0, 4).map(function (k) { return '<i>' + I(fmtIc(k), 17) + '</i>'; }).join('') + '</span><b>' + esc(p.name) + '</b><span>' + esc(p.by) + ' · ' + p.items.length + ' ' + plural(p.items.length, 'формат', 'формата', 'форматов') + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sh3"><b>Новое на неделе</b><span>' + list.length + '</span></div><div class="wlist">' + (list.map(newRow).join('') || '<div class="empty" style="padding:18px">В этой категории пока пусто</div>') + '</div>' +
      '<div class="wauth"><button class="author3 main" data-act="page" data-id="author"><span class="li">' + I('plus', 26, 'currentColor', 2.2) + '</span><span class="t"><b>Стать автором</b><span>Сделать свой формат для BSA и поделиться им с читателями</span></span>' + I('right', 22, 'var(--ink)', 2.2) + '</button>' +
      '<button class="author3 qr" data-act="toast" data-msg="В полной версии: добавление формата по QR-коду."><span class="li">' + I('qr', 26, 'currentColor', 2) + '</span><span class="t"><b>Добавить по QR</b><span>Формат от лидера группы или друга</span></span>' + I('right', 22, 'var(--accent)', 2.2) + '</button></div>';
  }
  function pagePack(id) {
    var p = PACKS.filter(function (x) { return x.id === id; })[0]; if (!p) return titled('Сборка', '');
    var rows = p.items.map(function (k) { var live = k.indexOf('bsa.') === 0, st = live ? H.status(k) : null; return '<div class="wit"><span class="li">' + I(fmtIc(k), 21) + '</span><span class="t"><b>' + esc(fmtName(k)) + '</b><span>' + (live ? (st.wanted ? 'Подключён' : 'Официальный формат') : 'Идея · скоро') + '</span></span>' + (live ? (st.wanted ? I('check', 18, 'var(--lime)', 2.4) : '') : '') + '</div>'; }).join('');
    return shell('<div class="pkhead" style="background:linear-gradient(160deg,' + p.bg + ',var(--ground) 92%)"><span class="ics">' + p.items.map(function (k) { return '<i>' + I(fmtIc(k), 22) + '</i>'; }).join('') + '</span><span class="mono">Сборка · ' + esc(p.by) + '</span><h1>' + esc(p.name) + '</h1><p>' + esc(p.desc) + '</p></div><div class="wlist" style="margin-top:6px">' + rows + '</div><p class="meta" style="margin:14px 20px">Идеи «скоро» подключатся сами, когда появятся в Мастерской.</p>',
      { fix: '<button class="btn w" data-act="packadd" data-id="' + p.id + '">Добавить сборку</button>' });
  }
  function pageAuthor() {
    return shell('<div class="pkhead" style="background:linear-gradient(160deg,color-mix(in srgb,var(--lime) 22%,var(--surface)),var(--ground) 92%)"><span class="ics"><i>' + I('plus', 22) + '</i></span><span class="mono">Мастерская · для авторов</span><h1>Стать автором</h1><p>Формат — это данные и логика поверх текста: карты, игры, иллюстрации, планы. Текст Писания формат не меняет.</p></div>' +
      '<ol class="steps3"><li><b>Идея</b><span>Опишите формат и кому он нужен.</span></li><li><b>Пакет</b><span>Соберите по контракту форматов: зоны, якоря на стихи, данные.</span></li><li><b>Проверка</b><span>Команда смотрит текст и источники, ставит значок доверия.</span></li><li><b>Публикация</b><span>Формат появляется в каталоге, его добавляют в сборки.</span></li></ol>',
      { fix: '<button class="btn w" data-act="toast" data-msg="В полной версии: кабинет автора.">Оставить заявку</button>' });
  }
  function fmtFind(q) {
    var all = LIVE2.map(function (x) { return [x[0], x[1], x[2], 'Официальный формат']; }).concat([['bsa.game', 'fgame', 'Заместитель Пилата', 'Игровой режим']]).concat(SOON2.map(function (x) { return [x[0], x[0], x[1], 'Идея · скоро']; }))
      .concat(PACKS.map(function (p) { return ['pack:' + p.id, 'fws', p.name, 'Сборка · ' + p.by]; }));
    return all.filter(function (x) { return x[2].toLowerCase().indexOf(q) >= 0; }).slice(0, 6).map(function (x) {
      var act = x[0].indexOf('pack:') === 0 ? 'data-act="page" data-id="pack" data-p="' + x[0].slice(5) + '"' : x[0].indexOf('bsa.') === 0 ? 'data-act="fmtopen" data-id="' + x[0] + '"' : 'data-act="toast" data-msg="' + esc(soonMsg(x[2])) + '"';
      return '<button class="erow" ' + act + '><span class="evi">' + I(x[1], 20) + '</span><span class="t"><b>' + esc(x[2]) + '</b><span>' + esc(x[3]) + '</span></span></button>';
    });
  }
  /* Встреча, шаг 3 — выбор форматов */
  function onbPick() {
    var sel = ui.onbSel || LIVE2.filter(function (x) { return H.on(x[0]); }).map(function (x) { return x[0]; });
    return '<div class="opick">' + LIVE2.map(function (x) { var on = sel.indexOf(x[0]) >= 0; return '<button class="' + (on ? 'on' : '') + '" data-act="onbsel" data-id="' + x[0] + '" aria-pressed="' + on + '"><i>' + I(x[1], 24) + (on ? '<em>' + I('check', 12, 'currentColor', 3) + '</em>' : '') + '</i><span>' + x[2] + '</span></button>'; }).join('') + '</div>';
  }
  /* Профиль: мои форматы, сборки, авторы */
  function profMine() {
    var mine = LIVE2.filter(function (x) { return H.status(x[0]).wanted; });
    return '<div class="sec-h">Мои форматы <button data-act="ws" data-id="mine">Все</button></div><div class="flow3 pm"><div class="grid">' + mine.map(function (x) { return '<button class="ap" data-act="fmtopen" data-id="' + x[0] + '"><i>' + I(x[1], 23) + '</i><span>' + x[2] + '</span></button>'; }).join('') +
      '</div></div>' +
      '<div class="sec-h">Мои сборки</div><button class="card" style="width:calc(100% - 32px)" data-act="ws" data-id="shop"><span class="thumb" style="background:var(--surface-2)">' + I('fws', 24) + '</span><span class="t"><b style="font:700 15px var(--f)">Сборок пока нет</b><span class="meta">Готовые наборы форматов от лидеров</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<div class="sec-h">Авторы</div><div class="auths">' + [['B', 'Команда BSA', 'var(--lime)', 'var(--ground)'], ['М', 'Мария С.', '#2B3E5C', 'var(--ink)'], ['А', 'Лидер Артём', '#3A5A2E', 'var(--ink)']].map(function (a) { return '<span><i style="background:' + a[2] + ';color:' + a[3] + '">' + a[0] + '</i>' + a[1] + '</span>'; }).join('') + '</div>';
  }


  /* ---------- Встреча (5 шагов) ---------- */
  var onb = 0;
  function showOnboarding() {
    var d = app.querySelector('.onb'); if (!d) { d = document.createElement('div'); d.className = 'onb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Знакомство с BSA'); app.appendChild(d); }
    var v9 = VERSE['JHN.4.9'].t, plain = '<sup class="mono" style="letter-spacing:0;margin-right:6px">4:9</sup>' + esc(v9);
    var marked = '<sup class="mono" style="letter-spacing:0;margin-right:6px">4:9</sup><span class="e person">Женщина Самарянская</span> говорит Ему: как ты, будучи Иудей, просишь пить у меня, Самарянки? ибо Иудеи с Самарянами не сообщаются.';
    var foot = [['Библия.<br>Слово в слово.', 'Текст не меняется. Всё остальное — рядом с ним.', 'Дальше'], ['Текст раскрывается<br>нажатием', 'Имена и места подчёркнуты. Вопросы — на поле справа.', 'Дальше'], ['Форматы —<br>как приложения', 'Карта, персонажи, путеводитель, иллюстрации, игра — это форматы. Их ставят из Мастерской и убирают одним нажатием.', 'Дальше'], ['Форматы<br>работают вместе', 'Одно нажатие на место в тексте — и карта покажет его, персонажи — кто там был, путеводитель — что важно знать.', 'Дальше'], ['Что интересно?', 'Отметьте форматы — их можно поменять в любой момент. Новые приходят из Мастерской.', 'Дальше'], ['Размер текста', 'Выберите, как удобнее читать. Позже это меняется в «Слоях» и в Профиле.', 'Начать читать']][onb];
    var h = (onb === 0 ? '<img class="logo" src="assets/brand/logo-mark.webp" alt="BSA">' : '') + '<button class="skip" data-act="onb" data-id="skip">Пропустить</button>';
    if (onb === 0) h += '<p class="verse" style="margin:0"><span>' + plain + '</span></p>';
    if (onb === 1) h += '<div class="verse" style="top:150px"><p style="margin:0;flex:1">' + marked + '</p><span style="flex:none;color:var(--ink)">' + I('q', 22) + '</span></div><div class="bubble"><span style="font:500 16px/1.4 var(--f)">Почему иудеи с самарянами не сообщались?</span><span class="btn sm" style="align-self:flex-start;background:var(--ink);color:var(--ground)">Узнать</span></div>';
    if (onb === 2) h += '<div class="opick st">' + LIVE2.concat([['bsa.game', 'fgame', 'Игра']]).map(function (x) { return '<div><i>' + I(x[1], 24) + '</i><span>' + x[2] + '</span></div>'; }).join('') + '<div><i>' + I('fws', 24) + '</i><span>Мастерская</span></div></div>';
    if (onb === 3) h += '<p class="verse" style="margin:0;top:120px"><span><sup class="mono" style="letter-spacing:0;margin-right:6px">4:5</sup>' + esc(VERSE['JHN.4.5'].t).replace('Сихарь', '<span class="e place">Сихарь</span>') + '</span></p><div class="orows">' + [['fmap', 'Карта', 'где это'], ['fperson', 'Персонажи', 'кто там был'], ['fguide', 'Путеводитель', 'что важно знать']].map(function (x) { return '<div><i>' + I(x[0], 22) + '</i><span><b>' + x[1] + '</b> — ' + x[2] + '</span></div>'; }).join('') + '</div>';
    if (onb === 4) h += onbPick();
    if (onb === 5) h += '<div class="osz"><p style="font-size:' + (ui.fs >= 18 ? 18 : 14) + 'px"><sup class="mono">1:1</sup>' + esc(VERSE['JHN.1.1'] ? VERSE['JHN.1.1'].t : 'В начале было Слово, и Слово было у Бога, и Слово было Бог.') + '</p><div>' + [[14, 'Обычный', 14], [22, 'Крупный', 20]].map(function (o) { var on = (o[0] === 22) === (ui.fs >= 18); return '<button class="' + (on ? 'on' : '') + '" data-act="onbfs" data-id="' + o[0] + '" aria-pressed="' + on + '"><b style="font-size:' + o[2] + 'px">Аа</b><span>' + o[1] + '</span></button>'; }).join('') + '</div></div>';
    h += '<div class="foot"><span class="mono">0' + (onb + 1) + ' / 06</span><h1>' + foot[0] + '</h1><p>' + foot[1] + '</p><button class="btn w" style="height:56px;border-radius:28px;font-size:17px" data-act="onb" data-id="' + (onb === 5 ? 'done' : 'next') + '">' + foot[2] + '</button></div>';
    d.innerHTML = h;
  }

  /* ---------- Мини-презентация: подсказки поверх настоящего интерфейса ---------- */
  var coach = null;
  function cfr(items) { return '<div class="cfr">' + items.map(function (x) { return '<span>' + (x[0].indexOf('<') === 0 ? '<i>' + x[0] + '</i>' : '<img src="' + x[0] + '" alt="">') + '<b>' + x[1] + '</b></span>'; }).join('') + '</div>'; }
  var COACH = [
    { sel: '.hplus', t: 'Круг «+» — добавить новые форматы. Мастерская внизу: все форматы, включить или убрать одним нажатием.' },
    { t: 'В тексте нажимайте на подчёркнутые имена и места.', x: function () { return '<p class="cvs">' + esc(VERSE['JHN.4.5'].t).replace('Сихарь', '<span class="e place">Сихарь</span>') + '</p>'; } },
    { t: 'В читалке слои переключаются под обложкой главы.', x: function () { return cfr([[I('ftext', 26), 'Текст'], [I('fperson', 26), 'Персонажи'], [I('fmap', 26), 'Места'], [I('fill', 26), 'Картинки']]); } }
  ];
  function startCoach(then) { coach = { i: 0, then: then }; closeSheet(true); ui.stack = []; ui.tab = 'home'; render(); }
  function endCoach() { var t = coach && coach.then; coach = null; ui.coached = true; saveUi(); var d = app.querySelector('.coach'); if (d) d.remove(); if (t === 'read') goRead(1); else render(); }
  function coachDraw() {
    var s = COACH[coach.i], last = coach.i === COACH.length - 1, d = app.querySelector('.coach');
    if (!d) { d = document.createElement('div'); d.className = 'coach'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Знакомство с интерфейсом'); app.appendChild(d); }
    var sc = app.querySelector('.screen .scroll'), el = s.sel && app.querySelector(s.sel), a = app.getBoundingClientRect(), r = null;
    if (sc) sc.scrollTop = 0;
    d.innerHTML = '<div class="dim"></div><div class="hole"></div><div class="cc"><span class="cn">' + (coach.i + 1) + ' / ' + COACH.length + '</span><p>' + s.t + '</p>' + (s.x ? s.x() : '') + '<div class="cd">' + COACH.map(function (x, i) { return '<i class="' + (i === coach.i ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="cb"><button class="cskip" data-act="coach" data-id="skip">Пропустить</button><button class="cnext" data-act="coach" data-id="next">' + (last ? 'Готово' : 'Далее') + '</button></div></div>';
    var cc = d.querySelector('.cc'), hole = d.querySelector('.hole'), dim = d.querySelector('.dim'), ch = cc.offsetHeight + 12, top;
    if (el) {
      r = el.getBoundingClientRect();
      if (sc && !el.closest('.nav') && r.bottom > a.bottom - 84) { sc.scrollTop = Math.max(0, Math.min(r.bottom - a.bottom + 84, r.top - a.top - 70)); r = el.getBoundingClientRect(); }
      if (ch > a.height - r.bottom + a.top - 12 && ch > r.top - a.top - 12 && sc) { sc.scrollTop = Math.max(0, Math.min(ch - (a.bottom - r.bottom) , r.top - a.top - 70)); r = el.getBoundingClientRect(); }
      hole.style.cssText = 'left:' + (r.left - a.left - 6) + 'px;top:' + (r.top - a.top - 6) + 'px;width:' + (r.width + 12) + 'px;height:' + (r.height + 12) + 'px;border-radius:' + (el.closest('.nav') ? 30 : 22) + 'px';
      dim.hidden = true;
      top = a.bottom - r.bottom >= ch + 12 ? r.bottom - a.top + 18 : r.top - a.top - 18 - cc.offsetHeight;
      if (top < 12) top = 12;
    } else { hole.hidden = true; top = (a.height - cc.offsetHeight) / 2; }
    cc.style.top = top + 'px';
    d.querySelector('.cnext').focus({ preventScroll: true });
  }
  window.addEventListener('resize', function () { if (coach) coachDraw(); });

  /* ---------- Мастерская ---------- */
  var VITRINE = [
    { id: 'styles', name: 'Стили иллюстраций', desc: 'Одна сцена главы в четырёх мирах', long: 'Каждая глава получает обложку-иллюстрацию. Стиль меняется прямо на обложке: Кибердревность, Аниме, Динотопия или Кубический мир.', by: 'Команда BSA', off: true, rating: '4,8', votes: 210, dl: '1,2 тыс.', fid: 'bsa.illustrations' },
    { id: 'chrono', name: 'Хронология', desc: 'События Евангелий на одной линии', long: 'События четырёх Евангелий на одной линии времени: что было раньше, что позже и где.', by: 'Мария С.', rating: '4,6', votes: 48, dl: '340', icon: 'line', bg: 'linear-gradient(135deg,#2B3E5C,#1E2A2F)' },
    { id: 'audio', name: 'Чтение вслух', desc: 'Глава голосом, текст подсвечивается', long: 'Глава читается голосом, а текст подсвечивается по ходу чтения.', by: 'Даниил К.', rating: '4,7', votes: 96, dl: '890', icon: 'wave', bg: 'linear-gradient(135deg,#4A2F55,#1E2A2F)' }
  ];
  var vOpen = null;
  function split4() { return '<span class="split">' + ['anime', 'cube', 'lowpoly', 'dino'].map(function (k) { return '<img loading="lazy" decoding="async" src="assets/ill/jhn4-' + k + '.webp" alt="">'; }).join('') + '</span>'; }
  function vmeta(x) { return '<span class="vmeta"><span class="by"><span class="b' + (x.off ? '' : ' c') + '">' + (x.off ? 'B' : '') + '</span>' + esc(x.by) + '</span><span>' + starIc(12) + x.rating + '</span><span>' + I('dl', 12, 'var(--muted)', 2.2) + x.dl + '</span><span class="exm">Пример</span></span>'; }
  function renderWorkshop() {
    var h = '<div class="screen"><div class="scroll"><h1 class="ptitle">Мастерская</h1><button class="wsearch" data-act="search">' + I('search', 17, 'currentColor', 2) + 'Форматы, авторы, сборки</button><div class="seg" role="tablist"><button role="tab" class="' + (ui.wsTab === 'mine' ? 'on' : '') + '" data-act="ws" data-id="mine">Мои форматы</button><button role="tab" class="' + (ui.wsTab === 'shop' ? 'on' : '') + '" data-act="ws" data-id="shop">Каталог</button></div>';
    if (ui.wsTab === 'mine') {
      var kvIn = H.status('bsa.keyverses').installed;
      h += '<p class="meta wcnt">' + (LIVE2.length + (kvIn ? 1 : 0)) + ' из ' + (LIVE2.length + SOON2.length + 1) + ' · игра откроется после книги</p><ul class="list">' + OFFICIAL.concat(kvIn ? ['bsa.keyverses'] : []).map(function (fid) {
        var st = H.status(fid), f = FMT[fid];
        if (fid === 'bsa.game' && !st.enabled) { var r = H.readCount(); return '<li><button class="frow wait" data-act="page" data-id="format" data-p="' + fid + '"><span class="thumb" style="background:rgba(242,246,248,.05)">' + I('game', 26, 'var(--muted)') + '</span><span class="t"><b style="color:#C9D5DA">Игровой режим</b><span class="mini-bar"><span><i style="width:' + Math.round(100 * r / LAST) + '%"></i></span>' + r + ' из ' + LAST + '</span></span>' + I('lock', 20, 'var(--accent)') + '</button></li>'; }
        var blocked = !st.enabled && st.wanted;
        return '<li><div class="frow"><button style="display:contents;text-align:left" data-act="page" data-id="format" data-p="' + fid + '"><span class="thumb">' + fthumb(fid) + '</span><span class="t"><b>' + f.name + '</b><span class="s">' + esc(blocked ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span></button><button class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '" aria-label="' + f.name + '" data-act="fswitch" data-id="' + fid + '"></button></div></li>';
      }).join('') + '</ul>';
    } else h += wsShop();
    return h + '<div class="pad-nav"></div></div></div>';
  }
  var delArm = null;
  function fToggle(fid) { var on = !H.status(fid).wanted; setFormat(fid, on); toast((on ? 'Включено: ' : 'Выключено: ') + FMT[fid].name); }
  function setFormat(fid, on) {
    try {
      if (!on) BSA.setEnabled(fid, false);
      else {
        if (!H.status(fid).installed) BSA.setInstalled(fid, true); ((H.man(fid) || {}).requires || []).forEach(function (d) { if (!H.status(d).wanted) BSA.setEnabled(d, true); }); BSA.setEnabled(fid, true); }
    } catch (x) { toast(x.message || String(x)); }
  }

  /* ---------- Путь (формат Исследование): page:journey, итог главы, шторки события/тумана/силуэта ----------
     Данные — journey из зоны pages (formats/research/journey/CONTRACT.md); 3D-слой — карта через map.journey в iframe. */
  // «Путь» (панорама) снят с прототипа 2026-11-24 — испытательная концепция, экспорт в «Экспорт/Путь — панорамное путешествие». Вернуть: JOURNEY = true
  var JOURNEY = false;
  function J(n) { if (!JOURNEY || !H.on('bsa.research')) return null; var p = H.zone('pages', n ? { page: 'journey', chapterId: 'JHN.' + n } : { page: 'journey' }).filter(function (x) { return x.id === 'journey'; })[0]; return p ? p.journey : null; }
  function jMapRec() { return null; }  // 3D-путь на карте заморожен (2026-11-22): вместо него панорама Исследования
  // Панорама «Пути» (formats/research/journey/panorama): данные шлёт приложение по bsa-panorama-ready
  function pano(view, extra) { return '<iframe class="jpano" src="formats/research/journey/panorama/index.html?embed=1&view=' + view + (extra || '') + '" title="Путь" tabindex="-1"></iframe>'; }
  var jColors = null;
  function jMin(n) { return Math.max(1, Math.round(words(n) / 150)); }
  function jRefs(x) { return (x.refs || []).map(function (r) { return r.label; }).join(' · '); }
  function jNode(j, id) { return j.nodes.filter(function (x) { return x.id === id; })[0]; }
  function jPlace(x) { return x.placeName || (x.place ? ent(x.place).name : ''); }
  function jUniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }
  var GEN = { 'Мф': 'Матфея', 'Мк': 'Марка', 'Лк': 'Луки', 'Ин': 'Иоанна' };
  function jFrame(view, node, cls) {  // живой слой карты: данные уходят в iframe после загрузки (jWire)
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? '&still=1' : '';
    return '<iframe class="jlv ' + (cls || '') + '" src="map/index.html?journey=1&embed=1&view=' + view + (node ? '&node=' + encodeURIComponent(node) : '') + still + '" data-view="' + view + '"' + (node ? ' data-node="' + esc(node) + '"' : '') + ' title="Карта пути" tabindex="-1" aria-hidden="true"></iframe>';
  }
  function jWire(root) {
    (root || app).querySelectorAll('iframe.jlv:not([data-wired])').forEach(function (fr) {
      fr.setAttribute('data-wired', 1);
      fr.addEventListener('load', function () { jPost(fr); });
    });
  }
  var JLOAD = '<div class="jload" aria-live="polite"><img src="assets/brand/logo-mark.webp" alt="">Путь загружается</div>';
  // постер карты пути (кадры той же камеры от сессии карты): наибольший N из готовых ≤ последней прочитанной главы
  function jPoster(j) { var k = [21, 9, 4, 0].filter(function (x) { return x <= (j.last || 0); })[0]; return '<img class="jpost" src="assets/journey/full-' + k + '.webp" alt="" draggable="false">'; }
  function jPost(fr) { var rec = jMapRec(ui.jCh); if (rec && fr.contentWindow) fr.contentWindow.postMessage({ type: 'bsa-journey', journey: JSON.parse(JSON.stringify(rec)), view: fr.dataset.view, node: fr.dataset.node }, '*'); }
  // Полоса этапов: главы группами по этапам; давние этапы бледнее, следующая глава — белая рамка
  function jBar(j) {
    var cur = j.stages.map(function (s) { return s.id; }).indexOf(j.stage), lastSt = -1;
    j.stages.forEach(function (s, i) { if (j.last >= s.from && j.last <= s.to) lastSt = i; });
    return '<div class="jbar" role="img" aria-label="Прочитано ' + j.read.length + ' ' + plural(j.read.length, 'глава', 'главы', 'глав') + ' из ' + LAST + '">' + j.stages.map(function (s, i) {
      var c = '', old = lastSt - i;
      for (var n = s.from; n <= s.to; n++) c += '<span class="' + (j.next && j.next.chapterId === 'JHN.' + n ? 'nx' : j.read.indexOf(n) >= 0 ? 'rd' + (old >= 2 ? ' o2' : old === 1 ? ' o1' : '') : '') + '"></span>';
      return '<div' + (i === j.stages.length - 1 ? ' class="fl"' : '') + (i === cur ? ' data-cur' : '') + '>' + c + '</div>';
    }).join('') + '</div>';
  }
  function jStageNo(j, id) { return j.stages.map(function (s) { return s.id; }).indexOf(id) + 1; }
  function jGo(j, label) { return j.next ? '<button class="btn w jgo" data-act="read" data-ch="' + chOf(j.next.chapterId) + '">' + (label || 'Дальше') + ' · ' + esc(j.next.label) + ' <span class="mn">· ~' + j.next.minutes + ' мин</span></button>' : ''; }
  function jTop(mid, right) { return '<header class="jtop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button>' + mid + (right || '<span style="width:44px"></span>') + '</header>'; }
  function jToggle(mode) { return '<div class="jtg" role="tablist" aria-label="Вид пути"><button role="tab" aria-selected="' + (mode === 'map') + '" class="' + (mode === 'map' ? 'on' : '') + '" data-act="jmode" data-id="map">Карта</button><button role="tab" aria-selected="' + (mode === 'list') + '" class="' + (mode === 'list' ? 'on' : '') + '" data-act="jmode" data-id="list">Список</button></div>'; }
  function pageJourney(prm) {
    var j = J(); if (!j) return titled('Путь', '<div class="empty">Путь появляется вместе с форматом «Исследование»<button class="btn sm" data-act="fmtopen" data-id="bsa.research">Открыть формат</button></div>');
    ui.jCh = j.last;
    if (prm.end) return '<div class="screen journey">' + JLOAD + pano('end', '&ch=' + prm.end) + '</div>';
    if (prm.wall) return pageJourneyFinal(j, null);
    if (!prm.all) return '<div class="screen journey">' + JLOAD + pano('full') + '</div>';  // AP1/AP6/AP7 — панорама сама
    var rec = jMapRec(), mode = rec ? (ui.jMode || 'map') : 'list';
    if (j.finished && !prm.all) return pageJourneyFinal(j, rec);
    var st = j.checkpoint || j.stages[0], k = jStageNo(j, st.id);
    if (j.last == null && rec) {  // пусто: R5-Empty (без карты — список с чекпоинтом «Ин 1»)
      return '<div class="screen journey">' + (rec ? jPoster(j) + jFrame('full', null, 'bg') + JLOAD : '') + '<div class="jveil top"></div>' + jTop('<span class="jpill">Путь<span>· Иоанн</span></span>') +
        '<div class="jveil bot"></div><section class="jfoot" aria-label="Этапы пути"><div class="jcp"><span class="mono">Этап 1 из ' + j.stages.length + '</span><b>Путь откроется с первой главы</b></div>' + jBar(j) + '</section><div class="jfix">' + jGo(j, 'Начать') + '</div></div>';
    }
    var right = rec && mode === 'map' ? '<button class="glass" data-act="jmode" data-id="top" aria-label="Весь путь сверху">' + I('map', 18, 'currentColor', 2) + '</button>' : '';
    var top = jTop(rec ? jToggle(mode) : '<span class="jpill">Путь<span>· Иоанн</span></span>', right);
    var nextCh = j.next ? chOf(j.next.chapterId) : null, cpHead = '<div class="jcp"><span class="mono">' + (nextCh === st.from ? 'Чекпоинт · ' : '') + 'Этап ' + k + ' из ' + j.stages.length + '</span><b>' + esc(st.title) + '</b>' + (j.next ? '<i>' + esc(j.next.label) + '</i>' : '') + '</div>';
    if (mode === 'map') {
      var by = jUniq(j.nodes.filter(function (x) { return x.state === 'ahead-other' && x.stage === j.stage; }).map(function (x) { return (x.refs[0] || {}).label.split(' ')[0]; }));
      return '<div class="screen journey">' + jPoster(j) + jFrame('full', null, 'bg') + JLOAD + '<div class="jveil top"></div>' + top + '<div class="jveil bot"></div><section class="jfoot" aria-label="Этапы пути">' +
        (by.length ? '<div class="jby"><span class="mono">По пути</span>' + by.map(function (b) { return '<span class="bk">' + esc(b) + '</span>'; }).join('') + 'откроются вместе со всей Библией</div>' : '') + cpHead + jBar(j) + '</section><div class="jfix">' + jGo(j) + '</div></div>';
    }
    return '<div class="screen journey jl"><div class="scroll">' + jList(j) + '<div style="height:60px"></div></div>' + top + '</div>';
  }
  // Список R6-List: главы-вехи и синоптика по порядку гармонии; давнее растворяется, впереди — до чекпоинта
  function jList(j) {
    var rows = [], nextCh = j.next ? chOf(j.next.chapterId) : null, end = (j.checkpoint || {}).to || LAST, cpDone = false;
    j.nodes.forEach(function (x) {
      var r = rows[rows.length - 1];
      if (x.kind === 'john') { if (r && r.ch === x.chapter) r.nodes.push(x); else rows.push({ ch: x.chapter, nodes: [x], state: x.state }); }
      else if (r && r.syn && r.state === x.state) r.nodes.push(x); else rows.push({ syn: true, nodes: [x], state: x.state });
    });
    var h = '<div class="jhint"><span>Путь по четырём Евангелиям</span><i></i>' + ['Мф', 'Мк', 'Лк'].map(function (b) { return '<span class="bk">' + b + '</span>'; }).join('') + '<span class="bk in">Ин</span></div><ol class="jlist" aria-label="Путь по событиям">', gapDone = {}, seenCh = {};
    rows.forEach(function (r, i) {
      if (cpDone) return;
      var ch = r.ch || (rows[i + 1] && rows[i + 1].ch) || r.nodes[0].chapter || 0, op = j.last && ch && ch < j.last && r.state !== 'next' ? Math.max(0.35, 1 - (j.last - ch) * 0.12) : 1;
      if (r.syn && r.state === 'ahead-other' && (!rows[i + 1] || !rows[i + 1].ch || rows[i + 1].ch > end)) return;
      if (r.syn) {
        var refs = jUniq([].concat.apply([], r.nodes.map(function (x) { return x.refs.map(function (f) { return f.label.split(':')[0]; }); }))).slice(0, 4).join(' · '), ttl = r.nodes.slice(0, 2).map(function (x) { return x.title; }).join(', ') + (r.nodes.length > 2 ? ' и ещё ' + (r.nodes.length - 2) : '');
        if (r.state === 'skipped') h += '<li class="syn" style="opacity:' + op.toFixed(2) + '"><button data-act="jghost" data-id="' + esc(r.nodes[0].id) + '"><span class="bk">' + esc(r.nodes[0].refs[0].label.split(' ')[0]) + '</span><span class="t"><b>' + esc(ttl) + '</b><span>' + esc(refs) + ' · пройдено, не открыто</span></span></button></li>';
        else h += '<li class="syn ahead"><button class="byway" data-act="jghost" data-id="' + esc(r.nodes[0].id) + '"><span class="mono">По пути · ' + esc(refs) + '</span><b>' + esc(ttl) + '</b><span>Откроются вместе со всей Библией</span></button></li>';
        return;
      }
      if (r.state === 'gap') {
        var g = (j.gaps || []).filter(function (x) { return r.ch >= x.from && r.ch <= x.to; })[0];
        if (!g || gapDone[g.from]) return; gapDone[g.from] = 1;
        h += '<li class="gap"><button data-act="jgap" data-id="' + g.from + '"><span class="ms gap">' + g.from + '–' + g.to + '</span><span class="t"><b>Пропущено · ' + esc(g.label) + '</b><span>' + g.events + ' ' + plural(g.events, 'событие', 'события', 'событий') + ' на этом участке</span></span>' + I('right', 16, 'var(--accent)', 2) + '</button></li>';
        return;
      }
      if (r.state === 'next') {
        cpDone = true; var st = j.checkpoint || {}, ev = r.nodes[0], av = (ev.participants || []).filter(function (p) { return /^person:/.test(p); })[0];
        h += '<li class="cp"><section aria-label="Следующая глава: Ин ' + r.ch + '"><div class="hd"><span class="ms nx">' + r.ch + '</span><span class="t"><span class="mono">' + (r.ch === st.from ? 'Чекпоинт · ' : 'Дальше · ') + 'Этап ' + jStageNo(j, st.id) + ' · ~' + jMin(r.ch) + ' мин</span><b>' + esc(st.title || '') + '</b></span></div>' +
          r.nodes.slice(0, 2).map(function (x) { return '<div class="ev">' + (av && x === ev ? avatarOf(av, 's28') : '<span class="av s28 place">' + I('pin', 14, 'currentColor') + '</span>') + '<span class="t"><b>' + esc(x.title) + '</b><span>' + esc(jPlace(x)) + ' · ' + esc(x.refs[0].label.replace(/^Ин /, '')) + '</span></span></div>'; }).join('') +
          '<button class="btn w" data-act="read" data-ch="' + r.ch + '">Читать Ин ' + r.ch + '</button></section></li>';
        return;
      }
      if (r.state === 'hidden') return;
      // у главы бывает несколько строк (между ними синоптика): «вы здесь» — только у строки с фишкой
      var key = r.nodes[0].id, open = ui.jOpen === key, places = jUniq(r.nodes.map(jPlace)), here = j.token && r.nodes.some(function (x) { return x.id === j.token.node; });
      h += '<li class="ch' + (here ? ' here' : '') + '" style="opacity:' + op.toFixed(2) + '"><button data-act="jrow" data-id="' + esc(key) + '" aria-expanded="' + open + '"><span class="ms rd' + (seenCh[r.ch] ? ' c"></span>' : '">' + r.ch + '</span>') + '<span class="t"><b>' + esc(places.length ? places.join(' → ') : r.nodes[0].title) + '</b>' + (here ? '<span class="here">вы здесь</span>' : '') + '</span>' + I(open ? 'up' : 'down', 16, 'var(--accent)', 2) + '</button>' +
        (open ? '<div class="evs">' + r.nodes.map(function (x) { return '<button data-act="jnode" data-id="' + esc(x.id) + '"><b>' + esc(x.title) + '</b><span>' + esc(jPlace(x)) + ' · ' + esc(x.refs[0].label) + '</span></button>'; }).join('') + '</div>' : '') + '</li>';
      seenCh[r.ch] = 1;
    });
    return h + '</ol><p class="jmore">Дальше откроется после чекпоинта</p>';
  }
  function pageJourneyFinal(j, rec) {
    var ev = j.nodes.filter(function (x) { return x.kind === 'john'; }), ppl = jUniq([].concat.apply([], ev.map(function (x) { return x.participants || []; })).filter(function (p) { return /^person:/.test(p); })), pl = jUniq(ev.map(function (x) { return x.place; }));
    var wall = j.stages.map(function (s) { var c = ''; for (var n = s.from; n <= s.to; n++) c += '<span>' + n + '</span>'; return '<div>' + c + '</div>'; }).join('');
    var BOOKS = [['Мф', 28, 'глав'], ['Мк', 16, 'глав'], ['Лк', 24, 'главы']];
    return '<div class="screen journey fin"><div class="scroll">' + jTop('<span class="jpill">Путь<span>· Иоанн</span></span>', rec ? '<button class="glass" data-act="jall" aria-label="Весь путь на карте">' + I('map', 18, 'currentColor', 2) + '</button>' : '') +
      '<section class="jfin" aria-label="Евангелие пройдено"><span class="mono">' + LAST + ' из ' + LAST + ' · ' + j.stages.length + ' ' + plural(j.stages.length, 'этап', 'этапа', 'этапов') + '</span><h1>Евангелие<br>пройдено</h1><div class="wall" role="list" aria-label="Все вехи глав пройдены">' + wall + '</div><p>' + ev.length + ' ' + plural(ev.length, 'событие', 'события', 'событий') + ' · ' + ppl.length + ' ' + plural(ppl.length, 'человек', 'человека', 'человек') + ' · ' + pl.length + ' ' + plural(pl.length, 'место', 'места', 'мест') + '</p></section>' +
      '<section class="jfin next" aria-label="Что дальше"><span class="mono">Что дальше</span><div class="bks">' + BOOKS.map(function (b) { return '<div><b>' + b[0] + '</b><span>' + b[1] + ' ' + b[2] + '</span></div>'; }).join('') + '</div><p>Их узлы уже стоят на пути силуэтами — тексты появятся вместе со всей Библией.</p></section><div style="height:150px"></div></div>' +
      '<div class="jfix fin"><button class="btn w" data-act="page" data-id="game">Открыть Игру</button><button class="jlink" data-act="jall">Весь путь ' + (rec ? 'на карте' : 'списком') + '</button></div></div>';
  }
  // Итог главы: отрезок пути (карта) + строка этапа + карточка пройденного этапа (R5-Seg-B, R5-Stage-A)
  function jEnd(n, fresh) {  // fresh — глава только что отмечена прочитанной: карточка этапа только в этот момент
    var j = J(n); if (!j || !H.isRead(n)) return '';
    var rec = jMapRec(n), st = j.stages.filter(function (s) { return n >= s.from && n <= s.to; })[0], k = jStageNo(j, st.id), h = '';
    ui.jCh = n;
    // AP2 «Кино»: прокрутка от прошлой точки до новой; при перечитывании — сразу последний кадр
    // AP2 «Кино» блоком в итоге главы (компактный вид < 520 px); нажатие — «Весь путь» на весь экран
    h += '<section class="jkino" aria-label="Путь главы">' + pano('end', '&ch=' + n + (fresh ? '' : '&t=999')) + '</section>';
    var sd = (fresh || ui.jFresh === n) && j.stageDone && n === j.stageDone.to ? j.stageDone : null;
    if (sd) {
      var ev = j.nodes.filter(function (x) { return x.kind === 'john' && x.stage === sd.id; });
      var met = jUniq([].concat.apply([], ev.map(function (x) { return x.participants || []; })).filter(function (p) { return /^person:/.test(p) && p !== 'person:jesus-christ'; }));
      var seen = {}; j.nodes.forEach(function (x) { if (x.kind === 'john' && x.chapter < sd.from) (x.participants || []).forEach(function (p) { seen[p] = 1; }); });
      met = met.filter(function (p) { return !seen[p]; });
      var facts = [].concat.apply([], ev.map(function (x) { return (x.facts || []).filter(function (f) { return f.open; }); })).length;
      h += '<section class="jstage" aria-label="Этап пройден"><div class="hd"><span class="ring">' + segRing(sd.total, sd.total, 44, 96, 6, 'var(--lime)', 'var(--track)', true) + '<b>' + k + '</b></span><span class="t"><span class="mono">Этап пройден</span><b>' + esc(sd.title) + '</b><span>Ин ' + sd.from + (sd.to > sd.from ? '–' + sd.to : '') + ' · ' + ev.length + ' ' + plural(ev.length, 'событие', 'события', 'событий') + '</span></span></div>' +
        (met.length || facts ? '<div class="ft"><span class="stack">' + met.slice(0, 3).map(function (p) { return avatarOf(p, 's30'); }).join('') + '</span><span class="w">' + esc(met.slice(0, 3).map(function (p) { return ent(p).name; }).join(', ')) + (facts ? (met.length ? ' · ' : '') + facts + ' ' + plural(facts, 'факт', 'факта', 'фактов') : '') + '</span>' + (sd.sparks ? '<span class="sp">★ +' + sd.sparks + '</span>' : '') + '</div>' : '') + '</section>';
    }
    return h;
  }
  // Шторка события R5-Sheet-B
  function openJNode(id) {
    var j = J(ui.jCh); if (!j) return; var x = jNode(j, id); if (!x) return;
    if (x.kind !== 'john' || x.state === 'hidden' || x.state === 'gap') return openJGhost(id);
    var b = x.place ? placeBlock(x.place) || {} : {}, rec = jMapRec(ui.jCh);
    // AP3: шапка — сцена панорамы у события (левый край прозрачный), под ней два цвета сцены
    var c = jColors || ['#2B3A41', '#1F2B31']; jColors = null;
    var head = '<div class="phead jnh" style="background:linear-gradient(180deg,' + c[0] + ' 0%,' + c[1] + ' 70%,var(--sheet) 100%)">' + pano('cover', '&node=' + encodeURIComponent(id)) + '<div class="mapfade"></div><div class="col"><span class="mono">' + esc((x.refs[0].label + ' · ' + jPlace(x)).toUpperCase()) + '</span><h2>' + esc(x.title) + '</h2></div></div>';
    var fs = x.facts || [], open = fs.filter(function (f) { return f.open; }).length;
    var h = head + '<div class="pad" style="padding-top:14px"><div class="jchips" role="list">' + (x.participants || []).map(function (p) { return '<button role="listitem" data-act="ent" data-id="' + esc(p) + '">' + (/^person:/.test(p) ? avatarOf(p, 's28') : '') + esc(ent(p).name) + '</button>'; }).join('') + '</div>' +
      ((x.refs || []).length < 2 ? '<p class="meta" style="margin:0">Только у Иоанна — в других Евангелиях этого нет.</p>' : '<p class="meta" style="margin:0">Есть и в других Евангелиях: ' + esc(x.refs.slice(1).map(function (r) { return r.label; }).join(' · ')) + '</p>') +
      (x.dispute ? '<div class="jnote">' + I('flag', 16, 'var(--meta)', 1.8) + '<span>' + esc(x.dispute.note) + '</span></div>' : '') +
      (fs.length ? '<span class="mono" style="margin-top:4px">Факты · ' + open + ' из ' + fs.length + '</span><div class="jfacts">' + fs.map(function (f) { return f.open ? '<button data-act="goverse" data-id="' + f.ref + '">' + I('check', 16, 'var(--lime)', 2.6) + '<b>' + esc(f.title) + '</b></button>' : '<button class="q" data-act="findday" data-id="' + esc(f.factId) + '" data-v="' + f.ref + '"><span class="qi">' + I('qmark', 16, '#C9D5DA', 2) + '<i></i></span><b>' + esc(f.question) + '</b></button>'; }).join('') + '</div>' : '') +
      '<button class="btn w" data-act="goverse" data-id="' + x.refs[0].ref.split('-')[0] + '">Читать ' + esc(x.refs[0].label.split('–')[0]) + '</button></div>';
    openSheet(h, { label: 'Событие: ' + x.title }); jWire(document.getElementById('layer'));
  }
  // Пятно тумана R5-Fog: без укора, сразу к первой пропущенной главе
  function openJGap(from) {
    var j = J(ui.jCh); if (!j) return; var g = (j.gaps || []).filter(function (x) { return x.from === from; })[0]; if (!g) return;
    var pl = jUniq(j.nodes.filter(function (x) { return x.kind === 'john' && x.chapter >= g.from && x.chapter <= g.to; }).map(jPlace)).slice(0, 3), c = '';
    for (var n = g.from; n <= g.to; n++) c += '<button role="listitem" data-act="read" data-ch="' + n + '"' + (n === g.from ? ' class="on"' : '') + '>' + n + '</button>';
    openSheet('<div class="pad" style="padding-top:30px"><span class="mono">Пропущено</span><h2 style="font-size:26px">' + esc(g.label) + '</h2><p class="desc" style="margin:0">' + g.events + ' ' + plural(g.events, 'событие', 'события', 'событий') + ' на этом участке пути' + (pl.length ? ' · ' + esc(pl.join(', ')) : '') + '</p><div class="jchs" role="list" aria-label="Главы участка">' + c + '</div>' +
      '<button class="btn w" data-act="read" data-ch="' + g.from + '">Читать Ин ' + g.from + ' <span class="mn">· ~' + jMin(g.from) + ' мин</span></button></div>', { label: 'Пропущено: ' + g.label });
  }
  // Силуэт R5-Ghost: событие других Евангелий / ещё не прочитанное
  function openJGhost(id) {
    var j = J(ui.jCh); if (!j) return; var x = jNode(j, id); if (!x) return;
    var b0 = (x.refs[0] || {}).label.split(' ')[0], other = x.kind === 'other';
    var h = '<div class="pad" style="padding-top:30px"><span class="jtag">' + (other ? 'Есть у ' + esc(GEN[b0] || b0) : x.state === 'gap' ? 'Пропущено · ' + esc(x.label || '') : 'Впереди · ' + esc(x.label || '')) + '</span><h2 style="font-size:24px;line-height:28px">' + esc(x.title) + '</h2><span class="refs">' + esc(x.refs[0].label) + (x.refs.length > 1 ? ' <span>· ' + esc(x.refs.slice(1).map(function (r) { return r.label; }).join(' · ')) + '</span>' : '') + '</span>' +
      (x.dispute ? '<div class="jnote"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9D5DA" stroke-width="1.8" aria-hidden="true"><rect x="7" y="7" width="10" height="10" transform="rotate(45 12 12)"/></svg><span>Хронология спорная. ' + esc(x.dispute.note) + ' Поэтому на пути два узла — каждое Евангелие на своём месте.</span></div>' : '') +
      '<p class="meta" style="margin:0">' + (other ? (x.state === 'skipped' ? 'Пройдено, не открыто. ' : '') + 'Текст появится вместе со всей Библией.' : 'Откроется, когда дойдёте до этой главы.') + '</p>' +
      (other ? '<button class="btn w" data-act="sclose">Понятно</button>' : '<button class="btn w" data-act="read" data-ch="' + x.chapter + '">Читать Ин ' + x.chapter + '</button>') + '</div>';
    openSheet(h, { label: x.title });
  }

  /* ---------- Профиль ---------- */
  function renderProfile() {
    var libs = [['research', 'Факты', BSA.discoveries.list('bsa.research', 'fact').length, OWL(26)], ['illustrations', 'Иллюстрации', H.readCount(), '<img loading="lazy" decoding="async" src="assets/ill/jhn4-anime.webp" alt="">'],
      ['map', 'Места', Object.keys(ENT.entities).filter(function (k) { return ENT.entities[k].type === 'place'; }).length, '<img loading="lazy" decoding="async" src="assets/map/flat/place-samaria.webp" alt="">'],
      ['dossier', 'Персонажи', Object.keys(ENT.entities).filter(function (k) { return ENT.entities[k].type === 'person'; }).length, '<img loading="lazy" decoding="async" src="assets/chars/jesus-christ.webp" alt="" style="background:#1F555B">']];
    var path = ''; for (var i = 1; i <= LAST; i++) path += '<span style="height:8px;border-radius:4px;background:' + (H.isRead(i) ? 'var(--ink)' : i === ui.ch ? 'var(--lime)' : 'var(--track)') + '"></span>';
    var h = '<div class="screen"><div class="scroll"><h1 class="ptitle">Профиль</h1>' +
      (J() ? '<button class="jcard" data-act="page" data-id="journey" aria-label="Путь по книге — открыть весь путь">' : '<section class="jcard" aria-label="Путь по книге">') + '<div style="display:flex;justify-content:space-between;align-items:flex-end"><span style="display:flex;flex-direction:column;gap:4px"><span class="mono">Евангелие от Иоанна</span><b style="font:900 34px/1 var(--f)">' + H.readCount() + ' <span class="meta" style="font-size:16px">из ' + LAST + ' ' + plural(LAST, 'главы', 'глав', 'глав') + '</span></b></span><span class="ach plus" style="position:static;animation:none;box-shadow:none;border:0;background:rgba(184,224,38,.14);height:36px;padding:0 12px;border-radius:18px;color:var(--lime);font:900 15px var(--f);display:flex;align-items:center;gap:5px">' + starIc(15, 'var(--lime)') + H.sparks() + '</span></div><div style="display:grid;grid-template-columns:repeat(21,minmax(0,1fr));gap:3px">' + path + '</div>' + (J() ? '<span class="jlk">Весь путь' + I('right', 16, 'currentColor', 2) + '</span></button>' : '</section>') +
      profMine() +
      '<div class="sec-h">Находки</div><ul class="list" style="margin-top:0">' + libs.map(function (l) { return '<li><button class="frow" style="padding:12px 14px" data-act="page" data-id="' + l[0] + '"><span class="thumb" style="width:40px;height:40px;border-radius:12px">' + l[3] + '</span><b style="flex:1;font:700 15px var(--f)">' + l[1] + '</b><span class="meta">' + (l[0] === 'map' || l[0] === 'dossier' ? 'в каталоге ' : '') + l[2] + '</span>' + I('right', 18, 'var(--accent)', 2) + '</button></li>'; }).join('') + '</ul>' +
      '<div class="sec-h">Настройки</div>' +
      '<button class="setrow" data-act="aa">Текст и тема' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="setrow" data-act="ws" data-id="mine">Мои форматы' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="setrow" data-act="showmode">Режим показа<span class="switch' + (ui.show ? ' on' : '') + '" role="switch" aria-checked="' + ui.show + '"></span></button>' +
      '<button class="setrow" data-act="howto">Как пользоваться BSA' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="setrow" data-act="about">О приложении' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="setrow" data-act="demo" data-id="resetc" style="color:' + (rstArm ? 'var(--ink)' : 'var(--meta)') + '">' + (rstArm ? 'Точно сбросить? Нажмите ещё раз' : 'Начать заново') + '</button>';
    return h + '<div class="pad-nav"></div></div></div>';
  }

  /* ---------- Страницы ---------- */
  function shell(body, opt) {
    opt = opt || {};
    return '<div class="screen"><div class="scroll">' + body + '<div class="pad-nav"></div></div><div class="ptop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button>' + (opt.right || '') + '</div>' + (opt.fix ? '<div class="fixbtn">' + opt.fix + '</div>' : '') + '</div>';
  }
  function titled(t, body) { return shell('<h1 class="ptitle" style="margin-top:110px">' + esc(t) + '</h1>' + body); }
  function renderPage(p) {
    var prm = p.params || {};
    switch (p.id) {
      case 'format': return pageFormat(prm.id);
      case 'vitrine': return pageVitrine(prm.id);
      case 'map': return pageMap(prm.id);
      case 'person': return pagePerson(prm.id);
      case 'plinks': return pageLinks(prm.id);
      case 'place': return pagePlace(prm.id);
      case 'plchron': return pagePlChron(prm.id);
      case 'plfacts': return pagePlFacts(prm.id);
      case 'pchron': return pageChron(prm.id);
      case 'pfacts': return pageFactsP(prm.id);
      case 'pfamily': return pageFamily(prm.id);
      case 'dossier': return pageDossier();
      case 'research': return G() ? pageGuide(prm) : pageFacts();
      case 'illustrations': return pageIll();
      case 'lib': return pageLib(prm.id);
      case 'game': return pageGame();
      case 'search': return pageSearch();
      case 'biblib': return pageBibLib();
      case 'pack': return pagePack(prm.id);
      case 'author': return pageAuthor();
      case 'journey': return pageJourney(prm);
    }
    return titled('Страница', '');
  }
  var ADDS = {
    'bsa.keyverses': [['star', 'Ключевые стихи в тексте', 'Лаймовая полоса слева и подпись у главных стихов каждой главы'], ['doc', 'Почему ключевой', 'По нажатию на подпись — одна строка пояснения'], ['shield', 'Черновик', 'Черновик редакции BSA — требует проверки служителем'], ['lock', 'Какие данные использует', 'Только текст главы. Ничего не отправляет и не собирает']],
    'bsa.illustrations': [['image', 'Обложка главы', 'Вертикальная иллюстрация перед текстом каждой главы'], ['style', 'Пять стилей', 'Кибердревность, Аниме, Динотопия, Кубический мир'], ['book', 'Коллекция', 'Иллюстрации прочитанных глав собираются в профиле']],
    'bsa.map': [['pin', 'Места в тексте', 'Подчёркнутые места открывают превью и карту'], ['route', 'Маршруты', 'Значок пути на поле: откуда и куда шли'], ['map', 'Карта', 'Земля Евангелий с событиями и участниками']],
    'bsa.dossier': [['person', 'Люди в тексте', 'Подчёркнутые имена открывают превью'], ['group', 'Связи', 'Родство, союзники, противники, встречи — только из Писания'], ['book', 'Полная карточка', 'Всё о каждом человеке в одном месте']],
    'bsa.research': [['q', 'Вопросы на полях', 'Значок «?» у трудных мест текста'], ['doc', 'Источники', 'Каждый ответ ссылается на Писание и историю'], ['star', 'Коллекции фактов', 'Факты о местах и народах, Искры за открытия']],
    'bsa.game': [['game', 'Игровой режим', 'Решения и их последствия по событиям Евангелия'], ['book', 'Сохранение по главам', 'Можно вернуться к любой главе'], ['lock', 'После всей книги', 'Открывается, когда прочитаны все главы']]
  };
  function pageFormat(fid) {
    var f = FMT[fid], st = H.status(fid), m = H.man(fid) || {};
    var cover = fid === 'bsa.illustrations' ? split4() : f.thumb ? '<img src="' + f.thumb + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '<span style="position:absolute;inset:0;background:linear-gradient(135deg,#2B3A41,#19252A);display:flex;align-items:center;justify-content:center">' + (f.icon === 'owl' ? OWL(120) : I(f.icon, 96, '#F2F6F8', 1.4)) + '</span>';
    var body = '<div class="fcov">' + cover + '<span class="grad"></span></div><div class="fbody"><h1>' + esc(f.name) + '</h1>' + vmeta({ off: true, by: 'Команда BSA', rating: '4,8', dl: '1,2 тыс.' }) +
      '<p class="desc">' + esc(f.sub()) + '.</p>' + ((m.requires || []).length ? '<p class="meta">Работает вместе с: ' + m.requires.map(function (r) { return FMT[r] ? FMT[r].name : r; }).join(', ') + '</p>' : '') +
      '<h2 style="margin:6px 0 0;font:700 17px var(--f)">Что появится в приложении</h2>' + (ADDS[fid] || []).map(function (a) { return '<div class="adds"><span class="i">' + I(a[0], 20, 'var(--ink)', 1.7) + '</span><span class="t"><b>' + a[1] + '</b><span>' + a[2] + '</span></span></div>'; }).join('');
    if (fid === 'bsa.illustrations' && st.enabled) { var b = ill(ui.ch) || {}; body += '<h2 style="margin:6px 0 0;font:700 17px var(--f)">Стиль</h2><div class="radio" style="grid-auto-flow:row;grid-template-columns:1fr 1fr;height:auto">' + (b.styles || []).map(function (s) { return '<button style="height:40px" class="' + (s.id === b.styleId ? 'on' : '') + '" data-act="setstyle" data-id="' + s.id + '">' + esc(s.name) + '</button>'; }).join('') + '</div>'; }
    body += '<div class="sec-h" style="margin:10px 0 0">Отзывы · пример<a href="#" data-act="toast" data-msg="В полной версии: отзывы о форматах.">Все ›</a></div><div style="display:flex;align-items:center;gap:14px"><b style="font:900 40px/1 var(--f)">4,8</b><span style="display:flex;flex-direction:column;gap:4px"><span>' + [1, 1, 1, 1, 1].map(function () { return starIc(15); }).join('') + '</span><span class="meta">Оценки читателей · пример</span></span></div>' +
      '<div class="review"><b style="font:700 14px var(--f)">Алина ' + [1, 1, 1, 1, 1].map(function () { return starIc(11); }).join('') + '</b><p>Младший брат сам открыл главу, чтобы посмотреть картинку. Потом дочитал.</p></div><div style="height:90px"></div></div>';
    var fix = fid === 'bsa.game' && !st.enabled ? (ui.show ? '<button class="btn w" data-act="demo" data-id="readAll">Для показа: отметить книгу прочитанной</button>' : '') : (st.enabled && LIVE2.some(function (x) { return x[0] === fid; }) ? '<button class="btn w" data-act="fmtlib" data-id="' + fid + '">Открыть</button>' : '') + (fid === 'bsa.keyverses' && st.enabled ? '<button class="btn w" data-act="kvgo">Посмотреть в главе</button>' : '') + '<button class="btn w' + (st.wanted ? ' ghost' : '') + '" data-act="fswitch" data-id="' + fid + '">' + (st.wanted ? I('check', 18, 'currentColor', 2.4) + 'Включён · выключить' : st.installed ? 'Включить' : 'Добавить') + '</button>' + (fid === 'bsa.keyverses' && st.installed ? '<button class="btn w ghost" data-act="fdel" data-id="' + fid + '">' + (delArm === fid ? 'Нажмите ещё раз: удалить' : 'Удалить формат') + '</button>' : '');
    return shell(body, { fix: fix });
  }
  function pageVitrine(id) { var x = VITRINE.filter(function (v) { return v.id === id; })[0]; if (x.fid) return pageFormat(x.fid); return shell('<div class="fcov"><span style="position:absolute;inset:0;background:' + x.bg + ';display:flex;align-items:center;justify-content:center">' + I(x.icon, 96, '#F2F6F8', 1.4) + '</span><span class="grad"></span></div><div class="fbody"><h1>' + esc(x.name) + '</h1>' + vmeta(x) + '<p class="desc">' + esc(x.long) + '</p><p class="meta">Идея формата от сообщества. Появится в открытой Мастерской.</p></div>', { fix: '<button class="btn w" data-act="toast" data-msg="В полной версии: форматы от сообщества.">Добавить</button>' }); }
  var GEO = { 'Иерусалим': [35.23, 31.78], 'Назарет': [35.30, 32.70], 'Кана': [35.34, 32.75], 'Капернаум': [35.57, 32.88], 'Вифсаида': [35.63, 32.91], 'Тивериада': [35.53, 32.79], 'Галилея': [35.38, 32.85], 'Самария': [35.20, 32.25], 'Сихарь': [35.29, 32.21], 'Иудея': [35.05, 31.55], 'Вифания': [35.26, 31.77], 'Ефраим': [35.31, 31.95], 'Енон': [35.53, 32.40], 'Иордан': [35.56, 32.30], 'Гаризим': [35.27, 32.20], 'Галилейское море': [35.59, 32.82], 'Колодезь': [35.285, 32.205] };
  function geo(id) { var e = ent(id), n = e.name || ''; if (GEO[n]) return GEO[n]; for (var k in GEO) if (n.indexOf(k) === 0 || (e.aka || []).indexOf(k) >= 0) return GEO[k]; return null; }
  function mapSvg(o) {
    var W = 390, Hh = o.h || 480;
    function P(ll) { return [(ll[0] - 34.75) / (35.9 - 34.75) * W, (33.05 - ll[1]) / (33.05 - 31.35) * Hh]; }
    var coast = [[34.95, 33.05], [34.92, 32.9], [34.88, 32.5], [34.78, 32.1], [34.65, 31.75], [34.55, 31.35]].map(function (p) { return P(p).join(','); }).join(' ');
    var lake = P([35.59, 32.82]), dead = P([35.5, 31.5]);
    var s = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" width="100%" height="' + Hh + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Схема карты" style="position:absolute;inset:0"><rect width="' + W + '" height="' + Hh + '" fill="#1B4D63"/><polygon points="' + coast + ' ' + W + ',' + Hh + ' ' + W + ',0" fill="#3A4B33"/>' +
      '<ellipse cx="' + lake[0] + '" cy="' + lake[1] + '" rx="12" ry="22" fill="#2F7AA0"/><ellipse cx="' + dead[0] + '" cy="' + dead[1] + '" rx="11" ry="40" fill="#2F7AA0"/><path d="M' + lake[0] + ' ' + (lake[1] + 22) + ' C' + (lake[0] - 8) + ' ' + (lake[1] + 100) + ',' + (dead[0] + 10) + ' ' + (dead[1] - 120) + ',' + dead[0] + ' ' + (dead[1] - 40) + '" fill="none" stroke="#2F7AA0" stroke-width="3"/>';
    ['Галилея', 'Самария', 'Иудея'].forEach(function (n) { var p = P(GEO[n]); s += '<text x="' + (p[0] - 30) + '" y="' + p[1] + '" font-family="Roboto" font-weight="700" font-size="12" letter-spacing="1" fill="#F2F6F8" opacity=".6">' + n.toUpperCase() + '</text>'; });
    if (o.route) { var pts = o.route.map(geo).filter(Boolean).map(P); if (pts.length > 1) { var d = 'M' + pts[0].join(' '); for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i]; d += ' Q' + ((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.15) + ' ' + ((a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.15) + ' ' + b.join(' '); } s += '<path d="' + d + '" fill="none" stroke="#5FC2C9" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round"/>'; pts.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === pts.length - 1 ? 9 : 7) + '" fill="' + (i === pts.length - 1 ? '#5FC2C9' : '#F2F6F8') + '" stroke="#19252A" stroke-width="3"/>'; }); } }
    (o.pins || []).forEach(function (pn) { var p = P(pn.ll), on = pn.on; s += '<g data-act="' + pn.act + '" data-id="' + esc(pn.id) + '" style="cursor:pointer"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="transparent"/>' + (pn.event ? '<rect x="' + (p[0] - 8) + '" y="' + (p[1] - 8) + '" width="16" height="16" rx="5" transform="rotate(45 ' + p[0] + ' ' + p[1] + ')" fill="' + (on ? '#B8E026' : '#F2F6F8') + '" stroke="#19252A" stroke-width="2"/>' : '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (on ? 8 : 5.5) + '" fill="' + (on ? '#B8E026' : '#F2F6F8') + '" stroke="#19252A" stroke-width="2"/>') + (pn.label ? '<text x="' + (p[0] + 11) + '" y="' + (p[1] + 4) + '" font-family="Roboto" font-weight="700" font-size="11" fill="#F2F6F8" style="paint-order:stroke" stroke="#19252A" stroke-width="3">' + esc(pn.label) + '</text>' : '') + '</g>';
      if (on && pn.ring && pn.ring.length) { var show = pn.ring.slice(0, 3), extra = pn.ring.length - show.length, k = show.length + (extra > 0 ? 1 : 0); for (var j = 0; j < k; j++) { var an = -Math.PI / 2 + j * 2 * Math.PI / k, cx = p[0] + 40 * Math.cos(an), cy = p[1] + 40 * Math.sin(an), pid = show[j], b2 = pid ? personBlock(pid) : null; s += '<g' + (pid ? ' data-act="ent" data-id="' + esc(pid) + '"' : '') + '>' + (b2 && b2.avatar ? '<clipPath id="c' + j + '"><circle cx="' + cx + '" cy="' + cy + '" r="15"/></clipPath><image href="' + b2.avatar + '" x="' + (cx - 15) + '" y="' + (cy - 15) + '" width="30" height="30" clip-path="url(#c' + j + ')"/><circle cx="' + cx + '" cy="' + cy + '" r="15" fill="none" stroke="#B8E026" stroke-width="2"/>' : '<circle cx="' + cx + '" cy="' + cy + '" r="15" fill="#2B3A41" stroke="#B8E026" stroke-width="2"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-family="Roboto" font-weight="800" font-size="10.5" fill="#F2F6F8">' + (pid ? esc(initials(ent(pid).name)) : '+' + extra) + '</text>') + '</g>'; } } });
    return s + '</svg>';
  }
  // Камера живого превью (x,z,dist) — полная карта стартует в том же кадре, если открыта для того же места/маршрута
  var mapCam = null;
  function mapKey(src) { var m = /[?&]((?:place|route)=[^&]*)/.exec(src || ''); return m ? decodeURIComponent(m[1]) : ''; }
  function pageMap(sel) {
    var pins = [], selEv = (ENT.events || []).filter(function (e) { return e.id === sel; })[0], rt = ROUTE_BY_ID[sel];
    var live = selEv || !H.on('bsa.map') ? null : H.zone('pages', rt ? { routeId: sel } : sel ? { entityId: sel } : {}).filter(function (f) { return f.formatId === 'bsa.map' && f.embed; })[0];
    if (live) return '<div class="screen"><iframe src="' + esc(live.embed.src + (live.embed.src.indexOf('?') < 0 ? '?' : '&') + 'inapp=1&mv=17&pal=' + (ui.theme === 'light' ? 'parchment' : 'graphite') + (mapCam && mapCam.k && mapCam.k === mapKey(live.embed.src) ? '&cam=' + mapCam.cam.join(',') : '')) + '" title="' + esc(live.embed.title || 'Карта') + '" allow="fullscreen" class="mapfull" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#0f171b"></iframe><div class="ptop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button></div></div>';
    if (H.on('bsa.dossier')) H.ext('map.layers', { chapterId: 'JHN.' + ui.ch }).forEach(function (layer) { (layer.items || []).forEach(function (pt) { var ll = geo(pt.place); if (!ll) return; pins.push({ id: pt.eventId, ll: [ll[0] + 0.05, ll[1] - 0.04], event: true, on: pt.eventId === sel, ring: H.ext('map.eventParticipants', { eventId: pt.eventId }).map(function (a) { return a.entityId; }).filter(function (p) { return /^person:/.test(p); }), act: 'mapev' }); }); });
    Object.keys(ENT.entities).forEach(function (k) { var e = ENT.entities[k]; if (e.type === 'place' && geo(k)) pins.push({ id: k, ll: geo(k), label: (e.chapters || []).indexOf(ui.ch) >= 0 || k === sel ? e.name : '', on: k === sel, act: 'ent' }); });
    var body = '<div style="position:relative;height:560px">' + mapSvg({ pins: pins, h: 560, route: rt ? [rt.from].concat(rt.via || [], rt.to) : null }) + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(25,37,42,.6) 0%,rgba(25,37,42,0) 20%,rgba(25,37,42,0) 80%,var(--ground) 100%);pointer-events:none"></div></div>';
    if (selEv) body += '<div style="margin:0 16px" class="link-card"><span class="t"><span class="mono" style="font-size:10px">Событие · ' + esc(rangeRef(selEv.ref)) + '</span><b>' + esc(selEv.title) + '</b><span class="stack" style="margin-top:8px">' + (selEv.participants || []).map(function (p) { return '<span data-act="ent" data-id="' + esc(p) + '" style="display:inline-flex;border-radius:20px">' + avatarOf(p, 's40') + '</span>'; }).join('') + '</span></span></div>';
    body += '<p class="meta" style="margin:16px 20px">Ромбы — события главы. Вокруг выбранного события — его участники.</p>';
    return shell(body, { right: '<span class="chip" style="background:rgba(15,23,26,.55);height:32px;line-height:32px;padding:0 12px">Карта</span>' });
  }
  // Древо родства: ряды по поколениям (gen от героя), родитель → ребёнок уступом, супруги линией, «названные» пунктиром.
  // Широкий ряд свёрнут: видны герой, его линия (предки, потомки и их вторые родители), супруги, остальное — «ещё N».
  var famCnt = { n: 0, hid: 0 }, famHinted = false;
  function famTree(t, heroId) {
    var COL = 78, ROW = 136, AV = 48, HA = 60, MAX = 6, PAD = 12;
    var N = {}; t.nodes.forEach(function (n) { N[n.entityId] = n; });
    var par = {}, kids = {}, sp = {}, sib = {};
    function push(o, k, v) { (o[k] = o[k] || []).push(v); }
    t.edges.forEach(function (e) { if (!N[e.from] || !N[e.to]) return; if (e.kind === 'parent') { push(par, e.to, e); push(kids, e.from, e); } else if (e.kind === 'spouse') { push(sp, e.from, e.to); push(sp, e.to, e.from); } else { push(sib, e.from, e); push(sib, e.to, e); } });
    // брат/сестра без своего родителя в древе вешается на родителей того, с кем связан
    t.nodes.forEach(function (n) { var id = n.entityId; if (par[id]) return; (sib[id] || []).forEach(function (e) { var o = e.from === id ? e.to : e.from; (par[o] || []).forEach(function (pe) { if ((!pe.soft || e.soft) && !(par[id] || []).some(function (x) { return x.from === pe.from; })) { var ne = { from: pe.from, to: id, kind: 'parent', soft: e.soft || pe.soft }; push(par, id, ne); push(kids, pe.from, ne); } }); }); });
    var anc = {}, desc = {}; (function up(id) { (par[id] || []).forEach(function (e) { if (!anc[e.from]) { anc[e.from] = 1; up(e.from); } }); })(heroId);
    (function down(id) { (kids[id] || []).forEach(function (e) { if (!desc[e.to]) { desc[e.to] = 1; down(e.to); } }); })(heroId);
    function score(id) { if (id === heroId) return 9; if (anc[id]) return 8; if (desc[id] && kids[id]) return 7; if ((kids[id] || []).some(function (e) { return desc[e.to] && kids[e.to]; })) return 6; if ((sp[heroId] || []).indexOf(id) >= 0) return 5; if (desc[id]) return 4; if ((kids[id] || []).some(function (e) { return desc[e.to]; })) return 3; return 0; }
    var open = (ui.famOpen && ui.famOpen.hero === heroId) ? ui.famOpen : {}, rows = {}, hidden = {};
    t.nodes.forEach(function (n) { push(rows, n.gen, n.entityId); });
    Object.keys(rows).forEach(function (g) { var r = rows[g].map(function (id, i) { return [id, score(id), i]; }).sort(function (a, b) { return b[1] - a[1] || a[2] - b[2]; }); if (r.length > MAX + 1 && !open[g]) { hidden[g] = r.length - MAX; rows[g] = r.slice(0, MAX).map(function (x) { return x[0]; }); } else rows[g] = r.map(function (x) { return x[0]; }); });
    var X = {}, vis = function (id) { return id in X; };
    function place(g, key) {
      var ids = (rows[g] || []).slice(); if (!ids.length) return;
      var k = {}; ids.forEach(function (id) { k[id] = key(id); });
      ids.forEach(function (id) { if (k[id] == null) { var s2 = (sp[id] || []).filter(function (o) { return k[o] != null; })[0]; k[id] = s2 ? k[s2] + 0.4 : 1e6; } });
      ids.sort(function (a, b) { return k[a] - k[b] || score(b) - score(a); });
      var last = -1e9; ids.forEach(function (id) { var x = Math.max(k[id] >= 1e6 ? last + COL : k[id], last + COL); X[id] = x; last = x; });
      // ряд сдвигается так, чтобы в среднем стоять под (над) своими родителями (детьми)
      if (g) { var kk = ids.filter(function (id) { return k[id] < 1e6; }); if (kk.length) { var sh = kk.reduce(function (a, id) { return a + k[id] - X[id]; }, 0) / kk.length; ids.forEach(function (id) { X[id] += sh; }); last += sh; } }
      if (hidden[g]) X['+' + g] = last + COL;
    }
    function avg(list) { list = list.filter(vis); return list.length ? list.reduce(function (a, id) { return a + X[id]; }, 0) / list.length : null; }
    // ряд героя: братья и сёстры слева, герой, супруги справа
    var r0 = rows[0] || [], hsp = (sp[heroId] || []), left = r0.filter(function (id) { return id !== heroId && hsp.indexOf(id) < 0 && !(sp[id] || []).some(function (o) { return o === heroId; }); }), right = r0.filter(function (id) { return hsp.indexOf(id) >= 0; });
    var hl = Math.ceil(left.length / 2), ord = {}; left.slice(0, hl).concat([heroId], right, left.slice(hl)).forEach(function (id, i) { ord[id] = i * COL; });
    place(0, function (id) { return ord[id]; });
    [-1, -2].forEach(function (g) { place(g, function (id) { return avg((kids[id] || []).map(function (e) { return e.to; })); }); });
    [1, 2].forEach(function (g) { place(g, function (id) { return avg((par[id] || []).map(function (e) { return e.from; })); }); });
    var gens = Object.keys(rows).map(Number).sort(function (a, b) { return a - b; }), g0 = gens[0];
    var minX = Math.min.apply(null, Object.keys(X).map(function (k) { return X[k]; })), maxX = Math.max.apply(null, Object.keys(X).map(function (k) { return X[k]; }));
    var off = PAD + COL / 2 - minX, W = maxX - minX + COL + PAD * 2, Hh = (gens[gens.length - 1] - g0 + 1) * ROW;
    function cx(id) { return X[id] + off; } function top(id) { return (N[id].gen - g0) * ROW + 10 + (id === heroId ? 0 : (HA - AV) / 2); } function av(id) { return id === heroId ? HA : AV; }
    var svg = '', ST = 'stroke="currentColor" stroke-opacity=".45" stroke-width="1.5" fill="none"';
    function dash(s) { return s ? ' stroke-dasharray="4 4"' : ''; }
    // супруги
    var seen = {}; Object.keys(sp).forEach(function (a) { sp[a].forEach(function (b) { var k2 = [a, b].sort().join('|'); if (seen[k2] || !vis(a) || !vis(b)) return; seen[k2] = 1; var y = top(heroId === a || heroId === b ? heroId : a) + HA / 2 - (heroId === a || heroId === b ? 0 : (HA - AV) / 2); y = (N[a].gen - g0) * ROW + 10 + HA / 2; svg += '<path d="M' + cx(a) + ' ' + y + 'H' + cx(b) + '" ' + ST + '/>'; }); });
    // родитель → ребёнок
    Object.keys(par).forEach(function (c) { if (!vis(c)) return; var all = par[c].filter(function (e) { return vis(e.from); }), ps = all.filter(function (e) { return !/pharaoh-daughter-moses$/.test(e.from); }), my = top(c) - 14;
      // приёмная мать — отдельная пунктирная линия из-под подписи, не сдвигает линию родителей
      all.filter(function (e) { return ps.indexOf(e) < 0; }).forEach(function (e) { svg += '<path d="M' + cx(e.from) + ' ' + Math.min(top(e.from) + av(e.from) + 66, my - 6) + 'V' + my + 'H' + cx(c) + 'V' + top(c) + '" ' + ST + dash(true) + '/>'; });
      if (!ps.length) return; var soft = ps.every(function (e) { return e.soft; }), ox, oy;
      if (ps.length > 1) { ox = ps.reduce(function (a, e) { return a + cx(e.from); }, 0) / ps.length; oy = (N[ps[0].from].gen - g0) * ROW + 10 + HA / 2; }
      else { ox = cx(ps[0].from); oy = Math.min(top(ps[0].from) + av(ps[0].from) + 66, my - 6); }
      svg += '<path d="M' + ox + ' ' + oy + 'V' + my + 'H' + cx(c) + 'V' + top(c) + '" ' + ST + dash(soft) + '/>'; });
    // братья и сёстры без общего родителя — скобка сверху
    var bs = {}; Object.keys(sib).forEach(function (a) { sib[a].forEach(function (e) { var b = e.from === a ? e.to : e.from, k2 = [a, b].sort().join('|'); if (bs[k2] || !vis(a) || !vis(b) || par[a] || par[b]) return; bs[k2] = 1; var y = top(a) - 10; svg += '<path d="M' + cx(a) + ' ' + top(a) + 'V' + y + 'H' + cx(b) + 'V' + top(b) + '" ' + ST + dash(e.soft) + '/>'; }); });
    // Подпись родства от героя: путь шагами U (к родителю), D (к ребёнку), B (брат/сестра), S (супруг); «?» — путь идёт по «названной» связи
    var KT = { U: ['отец', 'мать', 'родитель'], D: ['сын', 'дочь', 'ребёнок'], B: ['брат', 'сестра', 'брат/сестра'], S: ['муж', 'жена', 'супруг(а)'], UU: ['дед', 'бабушка', 'дед/бабушка'], DD: ['внук', 'внучка', 'внук/внучка'], UB: ['дядя', 'тётя', 'дядя/тётя'], BD: ['племянник', 'племянница', 'племянник(ца)'], UBD: ['двоюр. брат', 'двоюр. сестра', 'двоюр. брат/сестра'], UUU: ['прадед', 'прабабушка', 'прадед/прабабка'], DSD: ['внук', 'внучка', 'внук/внучка'], DDD: ['правнук', 'правнучка', 'правнук/правнучка'], DS: ['зять', 'невестка', 'супруг(а) ребёнка'], BDD: ['внучатый племянник', 'внучатая племянница', 'внучатый племянник(ца)'] };
    var SW = { BS: ['брата', 'сестры'], DDS: ['внука', 'внучки'], UUS: ['деда', 'бабушки'], UBS: ['дяди', 'тёти'], BDS: ['племянника', 'племянницы'], US: ['отца', 'матери'] }, spSoft = {}; t.edges.forEach(function (e) { if (e.kind === 'spouse') spSoft[e.from + '|' + e.to] = spSoft[e.to + '|' + e.from] = e.soft; });
    function kin(id) {
      var R = {}, q = [heroId]; R[heroId] = ['', false, [heroId]];
      while (q.length) {
        var a = q.shift(), r = R[a], nb = []; if (r[0].length >= 4) continue;
        (par[a] || []).forEach(function (e) { nb.push(['U', e.from, e.soft]); }); (kids[a] || []).forEach(function (e) { nb.push(['D', e.to, e.soft]); });
        (sib[a] || []).forEach(function (e) { nb.push(['B', e.from === a ? e.to : e.from, e.soft]); }); (sp[a] || []).forEach(function (o) { nb.push(['S', o, spSoft[a + '|' + o]]); });
        nb.forEach(function (x) { if (!R[x[1]]) { R[x[1]] = [r[0] + x[0], r[1] || !!x[2], r[2].concat(x[1])]; q.push(x[1]); } });
      }
      var r = R[id]; if (!r) return ''; var p = r[0], sx = N[id].sex, hx = N[heroId].sex, k = sx === 'm' ? 0 : sx === 'f' ? 1 : 2, w, mid = N[r[2][r[2].length - 2]] || {};
      while (p.indexOf('UD') >= 0) p = p.replace('UD', 'B');
      var adopt = /pharaoh-daughter-moses$/; // «взяла его вместо сына» (Исх 2:10)
      if (p === 'U' && adopt.test(id)) return 'приёмная мать';
      if (p === 'D' && adopt.test(heroId)) return 'приёмный сын';
      if (/^D[UB]$/.test(p) && adopt.test(heroId)) return (p === 'DU' ? KT.U[k] : KT.B[k]) + ' приёмного сына'; // родные отец/мать, брат/сестра Моисея (Исх 2:1–10)
      if (KT[p]) w = KT[p][k];
      else if (p === 'SU') w = hx === 'm' ? ['тесть', 'тёща', 'родитель жены'][k] : hx === 'f' ? ['свёкор', 'свекровь', 'родитель мужа'][k] : ['отец супруга(и)', 'мать супруга(и)', 'родитель супруга(и)'][k];
      else if (p === 'SB') w = hx === 'm' ? ['брат жены', 'сестра жены', 'родня жены'][k] : hx === 'f' ? ['брат мужа', 'сестра мужа', 'родня мужа'][k] : ['брат супруга(и)', 'сестра супруга(и)', 'родня супруга(и)'][k];
      else if (p === 'DU') w = KT.U[k] + ' ' + (mid.sex === 'm' ? 'сына' : mid.sex === 'f' ? 'дочери' : 'ребёнка');
      else if (p === 'BU') w = KT.U[k] + ' ' + (mid.sex === 'm' ? 'брата' : mid.sex === 'f' ? 'сестры' : 'брата/сестры');
      else if (SW[p] && sx === 'f' && mid.sex === 'm') w = 'жена ' + SW[p][0];
      else if (SW[p] && sx === 'm' && mid.sex === 'f') w = 'муж ' + SW[p][1];
      else if (p === 'UUB' && sx) w = KT.B[k] + ' ' + (mid.sex === 'f' ? 'бабушки' : mid.sex === 'm' ? 'деда' : 'деда/бабушки');
      else if (/^U{4,}$/.test(p)) w = 'предок, ' + p.length + ' пок.';
      else if (/^D{4,}$/.test(p)) w = 'потомок, ' + p.length + ' пок.';
      else w = 'родственник';
      return w + (r[1] ? '?' : '');
    }
    var h = '<div class="ftree"><div class="fin" style="width:' + W + 'px;height:' + Hh + 'px"><svg width="' + W + '" height="' + Hh + '" aria-hidden="true">' + svg + '</svg>';
    Object.keys(X).forEach(function (id) {
      if (id.charAt(0) === '+') { var g = +id.slice(1); h += '<button class="fmore" data-act="famrow" data-id="' + g + '" style="left:' + (X[id] + off - 26) + 'px;top:' + ((g - g0) * ROW + 10 + (HA - 52) / 2) + 'px">+' + hidden[g] + '</button>'; return; }
      var hero = id === heroId;
      h += '<button class="fnode' + (hero ? ' hero' : '') + '" ' + (hero ? 'aria-current="true"' : 'data-act="page" data-id="person" data-p="' + esc(id) + '"') + ' style="left:' + (cx(id) - COL / 2) + 'px;top:' + top(id) + 'px;width:' + COL + 'px">' + avatarOf(id, hero ? 'fh' : 's48') + '<span>' + esc(ent(id).name || N[id].title) + '</span>' + (hero ? '' : '<em>' + esc(kin(id)) + '</em>') + '</button>';
    });
    var ids = Object.keys(X).filter(function (x) { return x.charAt(0) !== '+'; }), hid = Object.keys(hidden).reduce(function (a, g) { return a + hidden[g]; }, 0);
    famCnt = { n: ids.length - 1, hid: hid };
    var sc = window.innerWidth >= 700 ? 1.35 : 1, hint = !famHinted && W * sc > (window.innerWidth || 390) - 8; if (hint) famHinted = true;
    return h + '</div></div>' + (hint ? '<p class="meta fhint">листайте вбок →</p>' : '') + '<p class="meta fleg"><span><i></i>сплошная линия: родство названо в тексте</span><span><i class="d"></i>пунктир и «?»: родство прямо не названо в тексте (по преданию или по родословию)</span>' + (hid ? '<span>«+' + hid + '»: ещё ' + hid + ' скрыто, нажмите круг «+» в ряду</span>' : '') + '</p>';
  }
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
  function pGrad(c0, c1, base, hold) { hold = hold || 40; var s = 'linear-gradient(180deg,' + c0 + ' 0%,' + c1 + ' ' + hold + '%'; for (var i = 1; i <= 10; i++) { var t = i / 10, k = t * t * (3 - 2 * t); s += ',color-mix(in srgb,' + c1 + ' ' + Math.round(100 * (1 - k)) + '%,var(' + base + ')) ' + (hold + (100 - hold) * t).toFixed(1) + '%'; } return s + ')'; }
  function pHead(id, b, o) {
    var e = ent(id), col = b.color || ['#3A4A51', '#2B3A41'], st = b.stature || 1;
    return '<div class="phead v2" style="height:' + o.h + 'px"><div class="pbg" style="height:' + (o.h + 48) + 'px;background:' + pGrad(col[0], col[1], o.base, o.hold) + '"><i class="pgl" style="--gl:' + (b.ring || 'rgba(255,255,255,.5)') + '"></i></div>' +
      (b.image ? bustImg(b.image, e.name, o.bw * st, o.bh * st, o.pad) : noPort(id) ? '<div class="bwrap"><span class="bsil" style="right:' + o.pad + 'px;height:' + Math.round(o.bh * st) + 'px;width:' + Math.round(o.bh * st) + 'px">' + SILH + '</span></div>' : '') +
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
    var s = ''; for (var i = 1; i <= LAST; i++) { var n = cnt[i] || 0; s += '<i class="' + (i === ui.ch ? 'cur' : H.isRead(i) ? 'on' : '') + '" style="height:' + (n ? 25 + Math.round(70 * (n - 1) / Math.max(1, mx - 1)) : 8) + '%"></i>'; }
    return s;
  }
  function lastEvent(evs) { var r = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); }); return r[r.length - 1]; }
  function stackAv(list, n) { return list.slice(0, n).map(function (l) { return '<span class="sav">' + avatarOf(l.entityId, 's32') + '</span>'; }).join('') + (list.length > n ? '<span class="plus">+' + (list.length - n) + '</span>' : ''); }
  function catCounts(vis) { var c = {}; vis.forEach(function (l) { c[l.cat] = (c[l.cat] || 0) + 1; }); return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 3).map(function (k) { return '<span><i style="background:' + (LCAT[k] || ['', '#9FB0B7'])[1] + '"></i><small>' + (LCAT[k] || ['Прочее'])[0] + '</small>' + c[k] + '</span>'; }).join(''); }
  // Плитки хаба: one — превью (по одной строке), иначе хаб досье
  var SHOW_FACTS = false;  // «Факты» в карточке персонажа скрыты по правке Самуила (2026-11-30); код и данные остаются — вернуть: true
  function pTiles(id, b, one) {
    var wideChr = one && !SHOW_FACTS, L = pLinks(b), fam = L.vis.filter(function (l) { return inCat(l, 'family'); }), evs = pEvents(id), le = lastEvent(evs), f = pFacts(id), t = [];
    var hd = function (ico, title, c, cnt, arrow) { return '<span class="hd">' + (ico ? '<span class="ic">' + ico + '</span>' : '') + '<b>' + title + '</b>' + (cnt !== '' ? '<span class="c">' + cnt + (arrow ? I('right', 14, 'var(--accent)', 2.2) : '') + '</span>' : '') + '</span>'; };
    if (fam.length || b.familyTree) t.push(['fam', '<button class="ptile" data-act="page" data-id="pfamily" data-p="' + esc(id) + '">' + hd(famIco('#E3B76B'), 'Семья', '', fam.length || '') + (fam.length ? '<span class="stk">' + stackAv(fam, 3) + '</span>' : '<span class="evl">Родословное древо</span>') + '</button>']);
    if (L.vis.length) t.push(['lnk', '<button class="ptile" data-act="page" data-id="plinks" data-p="' + esc(id) + '">' + hd(lnkIco('#8FD3A8'), one ? 'Связи' : 'Библейские связи', '', '') + '<span class="num3">' + catCounts(L.vis) + '</span></button>']);
    if (wideChr) one = false;
    if (evs.length) t.push(['chr', '<button class="ptile' + (one ? '' : ' wide') + (wideChr ? ' span' : '') + '" data-act="page" data-id="pchron" data-p="' + esc(id) + '">' + hd(chrIco('#5FC2C9'), 'Хроника', '', one ? '' : evs.length + ' ' + plural(evs.length, 'событие', 'события', 'событий'), !one) + '<span class="bars' + (one ? ' sm' : '') + '">' + bars(id, evs) + '</span>' +
      (le ? (one ? '<span class="evl">' + esc(le.title) + ' · Ин ' + chOf(le.ref) + '</span>' : '<span class="ev"><span class="c">' + chOf(le.ref) + '</span><span><strong>' + esc(le.title) + '</strong><span class="m">Последнее прочитанное · ' + esc(rangeRef(le.ref)) + '</span></span></span>') : '<span class="evl">Впереди ' + evs.length + ' ' + plural(evs.length, 'событие', 'события', 'событий') + '</span>') + '</button>']);
    if (wideChr) one = true;
    if (f && SHOW_FACTS) { var cats = f.categories; t.push(['fct', '<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="pfacts" data-p="' + esc(id) + '"><span class="hd">' + factIco(cats) + '<b>Факты</b>' + (one ? '' : '<span class="c">' + f.counter.open + ' из ' + f.counter.total + I('right', 14, 'var(--accent)', 2.2) + '</span>') + '</span>' +
      (one ? '<span class="fn">' + f.counter.open + ' <i>из ' + f.counter.total + '</i></span><span class="bar"><i style="width:' + Math.round(100 * f.counter.open / f.counter.total) + '%"></i></span>' :
        '<span class="fc">' + cats.filter(function (c) { return c.total; }).map(function (c) { return '<span class="f"><span class="t">' + esc(c.id === 'mission' ? 'Служение' : c.title || FCAT[c.id]) + '<i>' + c.open + '/' + c.total + '</i></span><span class="bar"><i style="width:' + Math.round(100 * c.open / c.total) + '%"></i></span></span>'; }).join('') + '</span>') + '</button>']); }
    if (one) return t.length ? '<div class="ptiles g2">' + t.map(function (x) { return x[1]; }).join('') + '</div>' : '';
    var pair = t.filter(function (x) { return x[0] === 'fam' || x[0] === 'lnk'; }), rest = t.filter(function (x) { return x[0] !== 'fam' && x[0] !== 'lnk'; });
    return '<div class="ptiles">' + (pair.length ? '<div class="g2">' + pair.map(function (x) { return x[1]; }).join('') + '</div>' : '') + rest.map(function (x) { return x[1]; }).join('') + '</div>';
  }
  function openPerson(id, verse) {
    var e = ent(id), b = personBlock(id) || {}, d = pDesc(b);
    var h = pHead(id, b, { h: 224, base: '--sheet', bw: 200, bh: 192, pad: 0, top: 40, cw: 190, tags: 2 }) +
      '<div class="pbody"><div id="alltags"></div>' + (d ? '<p class="desc">' + esc(d) + '</p>' : '') + firstLine(e, id) + pTiles(id, b, true) +
      '<button class="btn w" data-act="page" data-id="person" data-p="' + esc(id) + '">Подробнее</button></div>';
    openSheet(h, { label: e.name, x: 1, cls: 'hero' });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
  }
  function pagePerson(id) {
    var e = ent(id), b = personBlock(id) || {}, d = pDesc(b);
    var body = pHead(id, b, { h: 296, base: '--ground', hold: 62, bw: 250, bh: 224, pad: 4, top: 100, cw: 168, tags: 3 }) +
      '<div class="pbody hub"><div id="alltags"></div>' + (d ? '<p class="desc">' + esc(d) + '</p>' : '') + firstLine(e, id) + pTiles(id, b, false) + (b.nameNote ? '<p class="meta" style="margin:0 4px">' + esc(b.nameNote) + '</p>' : '') + '</div>';
    return shell(body);
  }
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
        (on ? '<div class="lopen facts">' + (c.items || []).map(function (x) { return '<div class="fact"><b>' + esc(x.title) + '</b><p>' + lr(esc(x.short)) + '</p><span class="mono">' + lr(esc(ref(x.ref)) + (srcRefs((x.sources || []).filter(function (q) { return q.ref !== ref(x.ref); })) ? ' · Источник: ' + esc(srcRefs((x.sources || []).filter(function (q) { return q.ref !== ref(x.ref); }))) : '')) + '</span></div>'; }).join('') +
          (c.locked || []).map(function (x) { return '<button class="fact lock" data-act="findday" data-id="' + esc(x.factId) + '" data-v="' + x.ref + '"><span class="q">' + OWL(30) + '</span><span class="t"><b>' + esc(x.question) + '</b><span class="mono">Ответ в тексте · ' + esc(ref(x.ref)) + '</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; }).join('') + '</div>' : '');
    }).join('') + '</div>';
    return shell(body);
  }
  function pageFamily(id) {
    var e = ent(id), b = personBlock(id) || {}, L = pLinks(b), fam = L.vis.filter(function (l) { return inCat(l, 'family'); }), inTree = {};
    var tr = '', n = fam.length, k = 0;
    if (b.familyTree) { b.familyTree.nodes.forEach(function (x) { inTree[x.entityId] = 1; }); tr = famTree(b.familyTree, id); n = famCnt.n; k = famCnt.hid; }
    var body = pTop(id, 'Семья', e.name + (n ? ' · ' + n + ' ' + plural(n, 'человек', 'человека', 'человек') + (k ? ' (+' + k + ')' : '') : '')) + (tr ? '<div class="sec-h" style="margin:8px 20px 4px">Родословное древо</div>' + tr : '');
    var rest = fam.filter(function (l) { return !inTree[l.entityId]; });
    if (rest.length) body += '<div class="lgrp">' + (b.familyTree ? '<div class="lsub">ЕЩЁ РОДСТВО</div>' : '') + rest.map(function (l) { return linkRow(l.famVerb ? Object.assign({}, l, { verb: l.famVerb }) : l); }).join('') + '</div>';
    return shell(body);
  }
  /* Вход в формат с главной: сначала сам формат (библиотека), настройки — шестерёнкой */
  function gearBtn(fid) { return '<button class="glass" data-act="page" data-id="format" data-p="' + fid + '" aria-label="Настройки формата">' + I('gear', 20, 'currentColor', 2) + '</button>'; }
  function libTitle(t, sub) { return '<h1 class="ptitle" style="margin-top:110px">' + esc(t) + '</h1>' + (sub ? '<p class="meta" style="margin:4px 20px 0">' + sub + '</p>' : ''); }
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
      body = libTitle('Планы', 'Путеводитель по Евангелию') + '<div class="lcards">' + (p ? '<button class="lplan on" data-act="page" data-id="research" data-p=""><span class="mas">' + MASCOT(64, 'joy') + '</span><span class="t"><span class="mono">Мой план</span><b>' + esc(p.plan.title) + '</b><span>' + done + ' из ' + LAST + ' глав</span><span class="bar"><i style="width:' + Math.round(100 * done / LAST) + '%"></i></span></span>' + I('right', 18, 'currentColor', 2) + '</button>' : '') +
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
    body = libTitle('Игры', 'Игры по событиям Евангелия') + '<div class="lcards"><button class="lgame" data-act="fmtopen" data-id="bsa.game"><span class="pv"><i></i><i></i><i>' + I('fgame', 34, '#F4E6C6', 1.5) + '</i></span><span class="t"><b>Заместитель Пилата</b><span>' + (gs.enabled ? 'Игровой режим · 16+ · решения свайпом' : 'Откроется после всей книги · ' + H.readCount() + ' из ' + LAST) + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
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
  function lbList(fid) {
    var map = fid === 'bsa.map', r = lbItems(fid), x = lbIdx(), n = r.all.length - r.locked;
    var note = '<p class="meta lbn">Открыто ' + n + ' из ' + r.all.length + (r.locked ? ' · остальное откроется по мере чтения' : '') + '</p>';
    if (!r.out.length) return note + '<div class="lbe">' + I('search', 28, 'currentColor', 1.6) + '<b>' + (map ? 'Такого места нет' : 'Такого персонажа нет') + '</b><span>Проверь написание или сбрось фильтр' + (r.locked ? '. Закрытые по главам не ищутся — их имена откроются при чтении' : '') + '</span></div>';
    return note + '<div class="' + (map ? 'lbl' : 'lbg') + '">' + r.out.map(function (it) {
      var k = it.k, e = it.e, act = it.open ? (map ? 'data-act="ent" data-id="' + esc(k) + '"' : 'data-act="page" data-id="person" data-p="' + esc(k) + '"') : 'data-act="toast" data-msg="Откроется, когда дочитаешь до Ин ' + it.fc + '"';
      var av = it.open ? avatarOf(k, 's56') : '<span class="av s56 lk">' + I('lock', 20, 'currentColor', 2) + '</span>';
      if (map) { var ev = x.ev[k] || 0, mn = x.mn[k] || 0, reg = (PL[k.slice(6)] || [0, ''])[1];
        return '<button class="lbr' + (it.open ? '' : ' lock') + '" ' + act + '>' + av + '<span class="t"><b>' + (it.open ? esc(e.name) : 'Место закрыто') + '</b><span>' + (it.open ? esc(e.short || '') : 'Откроется в Ин ' + it.fc) + '</span>' + (it.open ? '<span class="lm">' + esc(reg) + (ev ? ' · ' + ev + ' ' + plural(ev, 'событие', 'события', 'событий') : '') + ' · ' + mn + ' ' + plural(mn, 'упоминание', 'упоминания', 'упоминаний') + '</span>' : '') + '</span>' + I(it.open ? 'right' : 'lock', 16, 'var(--accent)', 2) + '</button>'; }
      return '<button class="lbk' + (it.open ? '' : ' lock') + '" ' + act + '>' + av + '<b>' + (it.open ? esc(e.name) : 'Закрыто') + '</b><span class="ls">' + (it.open ? esc(lbSub(k, e)) : 'Откроется в Ин ' + it.fc) + '</span>' + (it.open && e.firstRef ? '<span class="lr">Первое упоминание<b>' + esc(ref(e.firstRef)) + '</b></span>' : '') + '</button>';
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
    var jc = J() ? '<button class="jcard" style="margin:0 16px 8px" data-act="page" data-id="journey"><span class="mono">Путь по четырём Евангелиям</span><b style="font:700 17px var(--f)">Весь путь</b><span class="meta">' + H.readCount() + ' ' + plural(H.readCount(), 'глава', 'главы', 'глав') + ' из ' + LAST + ' · события на карте и списком</span><span class="jlk">Открыть' + I('right', 16, 'currentColor', 2) + '</span></button>' : '';
    return titled('Факты', jc + (list.length ? '<ul class="list">' + list.map(function (g) { return '<li><button class="frow" data-act="goverse" data-id="' + g.verseId + '"><span class="thumb">' + OWL(30) + '</span><span class="t"><b>' + esc(g.mark.answer.title) + '</b><span class="s">' + esc(ref(g.verseId)) + '</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button></li>'; }).join('') + '</ul>' : '<div class="empty">Фактов пока нет<button class="btn sm" data-act="read" data-ch="4">Читать Ин 4</button></div>'));
  }
  function pageIll() {
    var b = ill(4) || {};
    return titled('Иллюстрации', '<div style="margin:16px;display:grid;grid-template-columns:1fr 1fr;gap:10px">' + TEXT.chapters.map(function (c) { var bb = ill(c.n), open = H.isRead(c.n) || !!(bb && bb.image); return '<button data-act="read" data-ch="' + c.n + '" style="position:relative;height:200px;border-radius:18px;overflow:hidden;background:' + (open ? 'var(--surface)' : 'none') + ';border:' + (open ? '0' : '1px dashed rgba(242,246,248,.18)') + '">' + (bb && bb.image ? '<img loading="lazy" decoding="async" src="' + bb.image + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '') + '<span style="position:absolute;left:12px;bottom:10px;font:900 28px/1 var(--f);color:#F2F6F8">' + c.n + '</span></button>'; }).join('') + '</div>');
  }
  var GAME_CH = 'JHN.18';
  /* ---------- «Слон в претории» (bsa.game v7-экран, сейчас — «Заместитель Пилата»): свой полный экран. Владелец — сессия формата игры (formats/game).
     Данные — sections[0] формата (formats/game/ENGINE.md), действия — BSA.command('bsa.game','act'). Всё — свайпом карты:
     ответ появляется внутри карты наклонённой полосой (как в Reigns), точки над шкалами показывают, что заденет выбор.
     Нажатие на карту — досье говорящего. Итог месяца — свиток поверх колоды. Акцент «Свеча» #F4E6C6. */
  var SP = { panel: 0, team: [], key: '', tag: null, sheet: null, help: null, led: null, anim: null };
  var SP_TONE = { boss: ['#6B4A8C', '#3E2A55', '#E3D2F5'], temple: ['#4A5C9E', '#2A3560', '#D6DEFA'], people: ['#3F7A55', '#24452F', '#D3EEDC'], treasury: ['#8A6A22', '#3A2B0D', '#F1DDA0'], army: ['#7A2A24', '#3A1210', '#F2C4BC'], own: ['#8C7A5E', '#4A3E31', '#F1E6D2'] };
  var SP_SC = {
    boss: '<path d="M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM9 14.5L7.5 21l4.5-2.5 4.5 2.5-1.5-6.5"/>',
    rome: '<path d="M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM9 14.5L7.5 21l4.5-2.5 4.5 2.5-1.5-6.5"/>',
    temple: '<path d="M12 4v15M5 6v3a7 7 0 0 0 14 0V6M8.5 6v3a3.5 3.5 0 0 0 7 0V6M8 20h8"/>',
    people: '<path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/>',
    pilate: '<path d="M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM9 14.5L7.5 21l4.5-2.5 4.5 2.5-1.5-6.5"/>',
    order: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
    communities: '<path d="M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3 3 0 0 1 0 5.5M18 14a6 6 0 0 1 3.5 6"/>',
    treasury: '<path d="M9 4h6l-2 3h-2zM7.5 9C5 12 4.5 15.5 5.5 18c.8 2 3 3 6.5 3s5.7-1 6.5-3c1-2.5.5-6-2-9z"/>'
  };
  var SP_DESK = { praetorium: 'Претория', gate: 'Городские ворота', toll: 'Застава у Иерихона', temple: 'Двор язычников', market: 'Рынок Кесарии' };
  function spSvg(d, c, s, w) { return '<svg width="' + (s || 30) + '" height="' + (s || 30) + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var SP_IC = { folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', people: '<path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6"/>', house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8"/><path d="M6 4a2 2 0 0 0-2 2v2h4V6a2 2 0 0 0-2-2zM8 20a2 2 0 0 1-2-2V8"/><path d="M10 9h6M10 13h6"/>', purse: '<path d="M8 6l2-3h4l2 3"/><path d="M6 7h12l1.5 4.5c1 3.5-1.5 9.5-7.5 9.5S3.5 15 4.5 11.5z"/><path d="M10 13h4"/>', draw: '<path d="M4 5h16v14H4z"/><path d="M7 15l3-4 3 3 2-2 2 3"/><circle cx="9" cy="8.5" r="1.2"/>' };
  var COINS = '<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true"><ellipse cx="9" cy="15.5" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="14" rx="7" ry="2.6" fill="#E8C15A"/><ellipse cx="9" cy="11" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="9.5" rx="7" ry="2.6" fill="#F2D27A"/><ellipse cx="9" cy="9.5" rx="4" ry="1.2" fill="none" stroke="#B8902E" stroke-width=".9"/><ellipse cx="15.5" cy="16" rx="5.5" ry="2.2" fill="#8A6A22"/><ellipse cx="15.5" cy="14.6" rx="5.5" ry="2.2" fill="#E8C15A"/></svg>';

  function spG() { var p = H.zone('pages', { chapterId: GAME_CH }).filter(function (x) { return x.formatId === 'bsa.game'; })[0]; return p && p.sections && p.sections[0]; }
  function spKey(g) { return String(g.log) + '|' + (g.screen.id || g.screen.kind); }
  function spAct(a) {
    var ok = BSA.command('bsa.game', 'act', { chapterId: GAME_CH, action: a });
    if (ok === false) { toast('Это действие сейчас недоступно'); return; }
    var g = spG();
    SP.anim = g && g.delta ? g.delta : null;
    SP.panel = 0; SP.team = []; SP.sheet = null; SP.help = null; if (!(g && g.hud.orders && g.hud.orders.deferred)) SP.tag = null;
    render();
  }
  function spWho(w) { return w ? (w.role && w.name ? '<span class="r">' + esc(w.role) + '</span><span class="n">' + esc(w.name) + '</span>' : '<span class="r">' + esc(w.label || w.role || '') + '</span>') : ''; }
  function spPortrait(w, cls) {
    var t = SP_TONE[(w && w.tone) || 'own'] || SP_TONE.own;
    return '<div class="spc' + (cls ? ' ' + cls : '') + '" style="background:radial-gradient(ellipse 80% 60% at 50% 35%,' + t[0] + ' 0%,' + t[1] + ' 100%)">' + (w && w.portrait ? '<img src="' + w.portrait + '" alt="' + esc(w.label || '') + '" draggable="false">' : '') +
      '<div class="pl" style="background:linear-gradient(180deg,transparent 0%,' + t[1] + 'EE 55%);--pc:' + t[2] + '">' + spWho(w) + '</div></div>';
  }
  function spFace(s) {
    var k = s.kind;
    if (k === 'card') return spPortrait(s.who, s.tone === 'pat' ? 'pat' : s.tone === 'loophole' ? 'loop' : '');
    if (k === 'cutscene') { var p = s.panels[Math.min(SP.panel, s.panels.length - 1)]; return '<div class="spc scene' + (s.hand ? ' hero' : '') + '"><span class="m">Кадр ' + (SP.panel + 1) + ' / ' + s.panels.length + '</span><p>' + esc(p.shows || '') + '</p></div>'; }
    if (k === 'note') return '<div class="spc draw"><p class="cap">' + esc(s.drawing.caption) + '</p><p class="sh">' + esc(s.drawing.shows) + '</p></div>';
    if (k === 'ledger' || k === 'home') return '<div class="spc house"><span class="hi">' + spSvg(SP_IC.house, '#F1E6D2', 64, 1.6) + '</span><span class="pl"><span class="r">Дом</span><span class="n">' + (s.final ? 'Конец части' : 'Месяц ' + (s.home || '')) + '</span></span></div>';
    if (k === 'letter') { var bt = s.hand === 'father' ? 'own' : 'boss'; return s.who ? spPortrait(s.who) : '<div class="spc env ' + bt + '"><span class="hi">' + spSvg(SP_IC.mail, '#F1E6D2', 60, 1.6) + '</span><span class="pl"><span class="r">Письмо</span><span class="n">' + esc(typeof s.from === 'string' ? s.from : s.from ? s.from.role + ' ' + s.from.name : '') + '</span></span></div>'; }
    if (k === 'order') return '<div class="spc ordc"><span class="seal">SPQR</span><b>' + esc(s.title) + '</b><span class="st">' + '★'.repeat(s.stars || 1) + '</span>' + (s.deadlineSec ? '<span class="m">Срок: ' + s.deadlineSec + ' с · ' + s.deadlineCards + ' ' + plural(s.deadlineCards, 'карта', 'карты', 'карт') + '</span>' : '<span class="m">Поручение</span>') + '</div>';
    if (k === 'finale') return '<div class="spc deck"><span class="tag">' + esc(s.deck.tag) + '</span><span class="pl"><span class="r">' + esc(s.deck.plate) + '</span></span></div>';
    if (k === 'doc') {
      var tn = s.tone || '';
      if (s.who && tn !== 'name') return spPortrait(s.who, tn === 'fall' ? 'pat' : tn === 'transfer' ? 'tr' : '');
      var big = tn === 'name' || tn === 'fall' ? '<b class="ct">' + esc(s.caseTitle || '') + '</b><span class="m">' + esc(s.title || '') + '</span>' : tn === 'report' ? '<b class="stamp ' + (s.result || '') + '">' + ({ full: 'Исполнено', partial: 'Частично', fail: 'Провал' })[s.result] + '</b><span class="m">' + esc((s.team || []).join(', ')) + '</span>' : tn === 'expired' ? '<b class="stamp fail">Просрочено</b><span class="m">Печать сломана</span>' : tn === 'bell' ? spSvg(SP_SC[s.scale] || SP_SC.boss, '#EFE6D8', 64, 1.8) + '<span class="m">Тревога</span>' : tn === 'wait' ? '<b class="ct">Дежурство</b>' : '<b class="ct">Свиток</b>';
      return '<div class="spc paper ' + tn + '">' + big + '</div>';
    }
    return '<div class="spc paper"></div>';
  }
  // Окно: место и размер постоянны; tail: down — говорит карта, side — из-за кадра, none — письмо или свиток
  function spWin(s) {
    var k = s.kind, cls = 'paper', tail = 'down', b = '';
    function lines(ls) { return ls.map(function (l) { return '<div class="ln' + (l.by ? '' : ' doc') + '">' + (l.by ? '<span class="who">' + esc(l.by) + '</span>' : '') + '<p>' + esc(l.text) + '</p></div>'; }).join(''); }
    if (k === 'card') {
      b = '<p class="tx">' + esc(s.text) + '</p>' + (s.quote ? '<p class="q">' + esc(s.quote.text) + '<span>' + esc(s.quote.by) + '</span></p>' : '') + (s.ask ? '<p class="ask">' + esc(s.ask) + '</p>' : '');
    } else if (k === 'cutscene') {
      var p = s.panels[Math.min(SP.panel, s.panels.length - 1)];
      if (s.hand) { cls = 'paper letter'; tail = 'none'; b = '<p class="hand">' + esc(p.text) + '</p><div class="dots">' + s.panels.map(function (x, i) { return '<i class="' + (i === SP.panel ? 'on' : '') + '"></i>'; }).join('') + '</div>'; }
      else { tail = p.by ? 'side' : 'none'; cls = p.by ? 'paper' : 'doc'; b = (p.by ? '<span class="who">' + esc(p.by) + '</span>' : '') + '<p class="tx2">' + esc(p.text) + '</p>'; }
    } else if (k === 'doc' && s.who && s.tone !== 'name' && s.tone !== 'fall') {
      b = lines((s.lines || []).map(function (l) { return l.by && s.who && (l.by === s.who.name || l.by === s.who.label) ? { by: null, text: l.text } : l; })).replace(/ln doc/g, 'ln');
    } else if (k === 'doc') {
      cls = 'doc'; tail = 'none';
      b = (s.tone === 'name' || s.tone === 'fall' ? '<span class="who">' + esc(s.title || '') + '</span>' : s.who ? '<span class="who">' + esc(s.who.label) + '</span>' : '') + lines(s.lines || []) + (s.tone === 'name' && s.ref ? '<p class="rf">' + esc(ref(s.ref)) + '</p>' : '');
    } else if (k === 'note') { tail = 'side'; b = '<span class="who">' + esc(s.by) + '</span><p class="tx2">' + esc(s.line) + '</p>'; }
    else if (k === 'home') { tail = 'side'; b = lines(s.lines || []); }
    else if (k === 'letter') { cls = 'doc letter'; tail = 'none'; b = spLetter(s); }
    else if (k === 'ledger') { cls = 'doc'; tail = 'none'; b = '<span class="who">Месяц ' + s.home + ' позади</span><p class="tx2">Свиток с деньгами семьи открыт поверх колоды.</p>'; }
    else if (k === 'order') { cls = 'doc ord'; tail = 'none'; b = spOrder(s, spG(), false); }
    else if (k === 'finale') { cls = 'doc'; tail = 'none'; b = '<span class="who">' + esc(s.title) + '</span>' + (s.lines || []).map(function (l) { return '<p class="tx2">' + esc(l) + '</p>'; }).join(''); }
    var cont = k === 'card' && s.cont ? '<div class="sp-sheet2" aria-hidden="true"></div>' : '';
    return cont + '<div class="sp-win ' + cls + ' t-' + tail + '"><div class="wb" id="spwb">' + b + '</div><div class="more" aria-hidden="true">' + spSvg('<path d="M6 9l6 6 6-6"/>', 'currentColor', 16, 2.4) + '</div><div class="bar" aria-hidden="true"><i></i></div>' +
      (tail === 'down' ? '<svg class="tl d" width="26" height="14" viewBox="0 0 26 14" aria-hidden="true"><path d="M0 0h26L13 14z"/></svg>' : tail === 'side' ? '<svg class="tl s" width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M14 0v22L0 22z"/></svg>' : '') + '</div>';
  }
  function spLetter(s) {
    var hc = s.hand === 'father' ? 'old' : s.hand === 'pilate' || s.hand === 'scripture' ? 'pil' : 'boss', fr = typeof s.from === 'string' ? s.from : s.from ? s.from.role + ' ' + s.from.name : '';
    return '<span class="who">' + esc(fr) + '</span><div class="' + hc + '">' + (s.lines || []).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + (s.quote ? '<p class="q">' + esc(s.quote.text) + '<span>' + esc(s.quote.by) + ' · ' + esc(ref(s.quote.ref)) + '</span></p>' : '') + (s.close ? '<p>' + esc(s.close) + '</p>' : '') + '</div>';
  }
  // Итог месяца: свиток поверх колоды. Было → пришло (зелёным) → ушло (красным) → на руках → траты дома (галочки пустые) → «Продолжить»
  function spScroll(s) {
    var ch = SP.led || (SP.led = []);
    var shiftM = s.shiftMoney || [], inc = shiftM.filter(function (m) { return m.amount > 0; }), out = shiftM.filter(function (m) { return m.amount < 0; });
    var start = s.start != null ? s.start : s.purse - shiftM.reduce(function (a, m) { return a + m.amount; }, 0);
    var row = function (l, v, cls) { return '<div class="lr' + (cls ? ' ' + cls : '') + '"><span>' + l + '</span><b>' + v + '</b></div>'; };
    var plus = function (n) { return '+' + n; }, minus = function (n) { return '−' + Math.abs(n); };
    var h = '<h3 class="st">' + (['Первый', 'Второй', 'Третий'][s.home - 1] || s.home + '-й') + ' месяц позади</h3><p class="sub">Что пришло, что ушло и что послать семье</p>' + row('Было в кошеле', Math.max(0, start), 'base');
    var ins = (s.salary ? row('Жалованье', plus(s.salary), 'in') : '') + inc.map(function (m) { return row(esc(m.label), plus(m.amount), 'in'); }).join('');
    var outs = out.map(function (m) { return row(esc(m.label), minus(m.amount), 'out'); }).join('') + (s.move ? row('Переезд', minus(s.move), 'out') : '') +
      (s.rent ? row(spSvg('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>', 'currentColor', 12, 2.2) + esc(s.rent.label) + (s.rent.debt ? ' · с долгом' : ''), minus(s.rent.due), 'out') : '');
    if (ins) h += '<span class="sh in">Пришло</span>' + ins;
    if (outs) h += '<span class="sh out">Ушло</span>' + outs;
    if (s.short) h += row('Не хватило, взято в долг', '−' + s.short, 'out');
    h += row('На руках', s.budget, 'mid');
    var sum = s.items.filter(function (i) { return ch.indexOf(i.id) >= 0; }).reduce(function (a, i) { return a + i.amount; }, 0), left = s.budget - sum;
    h += '<span class="sh">' + (s.family ? 'Семье · отметьте, что переслать' : 'На дом · отметьте, что оплатить') + '</span>' + s.items.map(function (i) { var on = ch.indexOf(i.id) >= 0; return '<button class="lr chk' + (on ? ' on' : '') + '" data-act="spled" data-id="' + i.id + '" aria-pressed="' + on + '"><span><i class="bx">' + (on ? spSvg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'currentColor', 12, 3) : '') + '</i>' + esc(i.label) + '</span><b>' + (on ? '−' : '') + i.amount + '</b></button>'; }).join('');
    var cheapest = Math.min.apply(null, s.items.map(function (i) { return i.amount; }).concat([Infinity]));
    var can = ch.length > 0 || cheapest > s.budget;
    return '<div class="sp-scroll" role="dialog" aria-label="Итог месяца"><div class="rod"></div><div class="wb">' + h + '</div><div class="foot">' + row(left < 0 ? 'Не хватает' : 'Останется', left < 0 ? minus(left) : left, 'tot' + (left < 0 ? ' neg' : '')) + (s.rome ? row(esc(s.rome.label), Math.max(0, left) + ' из ' + s.rome.target, 'base') : '') +
      '<button class="go" data-act="spgo"' + (can ? '' : ' disabled') + '>' + (can ? 'Продолжить' : 'Отметьте хотя бы одну трату') + '</button></div><div class="rod b"></div></div>';
  }
  // Лист приказа: гнёзда, размытый шанс без чисел
  function spOrder(s, g, deferred) {
    var n = s.slots || 1, team = SP.team.slice(0, n), str = team.length / n;
    var slots = ''; for (var i = 0; i < n; i++) { var a = g.agents[team[i]]; slots += '<button class="slt' + (a ? ' on' : '') + '" data-act="spslot" data-id="' + i + '" aria-label="' + (a ? a.name + ', убрать' : 'Пустое гнездо') + '">' + (a ? '<img src="' + a.portrait + '" alt="">' : '+') + '</button>'; }
    return '<span class="who">' + (deferred ? 'Отложенное поручение' : 'Поручение') + ' · ' + '★'.repeat(s.stars || 1) + '</span><b class="ot">' + esc(s.title) + '</b>' + (s.text ? '<p class="tx2">' + esc(s.text) + '</p>' : '') + (team.length || n > 1 ? '<div class="slts">' + slots + '</div>' : '') + '<p class="oh">' + (team.length ? 'Удача · теперь «Отправить»' : 'Кого послать? Нажмите на человека') + '</p>' + (team.length < n ? '<div class="opk">' + g.agents.filter(function (a) { return a.free && team.indexOf(a.index) < 0; }).map(function (a) { return '<button class="opa" data-act="spag" data-id="' + a.index + '"><img src="' + a.portrait + '" alt=""><span>' + esc(a.name) + '</span></button>'; }).join('') + '</div>' : '') + '<div class="fog"><i style="left:' + Math.round(-60 + str * 60) + '%"></i></div>' +
      '<div class="obt">' + (deferred ? '<button class="sec" data-act="spsheet" data-id="">Закрыть</button>' : s.noDefer ? '' : '<button class="sec" data-act="spdefer">Отложить</button>') + '<button class="pri" data-act="spsend"' + (team.length ? '' : ' disabled') + '>Отправить</button></div>';
  }
  function spHud(g, s) {
    var h = g.hud, o = h.orders, an = SP.anim, dp = an && an.purse;
    var top = '<header class="sp-top"><button class="hb" data-act="spmenu" data-id="pause" aria-label="В меню игры (партия сохранится)">' + spSvg('<path d="M6 6l12 12M18 6L6 18"/>', '#CDBFA8', 20, 2) + '</button><div class="nm"><b>' + esc(h.name) + '</b><span>' + esc(h.postLabel || '') + '</span></div>' +
      '<button class="hb" data-act="spobj" data-id="purse" aria-label="Кошель: ' + h.purse + ' динариев"><span class="chip' + (dp > 0 ? ' up' : dp < 0 ? ' down' : '') + '">' + COINS + '<b class="pu">' + h.purse + '</b>'  + '</span></button>' +
      (o && (o.active || o.deferred) ? '<button class="hb" data-act="sptag" aria-label="Поручения"><span class="chip">' + spSvg(SP_IC.clock, 'currentColor', 15, 2) + '<b>' + (o.deferred ? 1 : 0) + '</b></span></button>' : '') +
      '<button class="hb" data-act="spsheet" data-id="people" aria-label="Досье"><span class="chip">' + spSvg(SP_IC.people, 'currentColor', 16, 2) + '</span></button></header>';
    var L = {}, R = {}; ((s.left && s.left.hint) || []).forEach(function (x) { L[x.id] = x.size; }); ((s.right && s.right.hint) || []).forEach(function (x) { R[x.id] = x.size; });
    var dd = {}; if (an) an.scales.forEach(function (x) { dd[x.id] = x.d; });
    var sc = '<div class="sp-sc" role="group" aria-label="Шкалы">' + h.scales.map(function (x) {
      var v = Math.max(0, Math.min(100, x.value)), d = dd[x.id] || 0, from = Math.max(0, Math.min(100, x.value - d));
      return '<button class="sc' + (x.edge || v <= 0 || v >= 100 ? ' edge' : v <= 15 || v >= 85 ? ' near' : '') + (d > 0 ? ' up' : d < 0 ? ' down' : '') + '" data-act="spschelp" data-id="' + x.id + '" aria-label="' + esc(x.label) + '"><i class="dot" data-l="' + (L[x.id] || 0) + '" data-r="' + (R[x.id] || 0) + '"></i><div class="ic">' + spSvg(SP_SC[x.id] || SP_SC.boss, 'rgba(239,230,216,.2)') + '<div class="fill" data-to="' + v + '" style="height:' + (d ? from : v) + '%">' + spSvg(SP_SC[x.id] || SP_SC.boss, 'var(--scf)') + '</div></div><span class="lab">' + esc(x.label) + '</span></button>';
    }).join('') + '</div>';
    var help = SP.help && g.scaleHelp ? '<div class="sp-help" data-act="spschelp" data-id="">' + esc(g.scaleHelp[SP.help] || '') + '</div>' : '';
    return top + sc + help + '<div class="sp-rule"><b>' + (g.v >= 20 ? 'МЕСЯЦ ' : 'СМЕНА ') + h.shift + (h.turns ? ' · ' + h.turn + '/' + h.turns : '') + '</b>' + esc(h.rule || '') + '</div>';
  }
  // Стол: карусель предметов (свиток начальника, кошель, дело, рисунки, письма), бирка поручения, люди
  function spDesk(g, s) {
    var t = g.table || {}, h = '<div class="sp-desk d-' + (t.desk || 'praetorium') + '"><span class="dl">' + esc(SP_DESK[t.desk] || '') + '</span><div class="row">';
    var IC = { scroll: SP_IC.scroll, purse: SP_IC.purse, case: SP_IC.folder, drawing: SP_IC.draw, letter: SP_IC.mail };
    (g.desk || []).forEach(function (o) {
      if (o.kind === 'scroll' && !(o.lines || []).length) return;
      h += '<button class="prop k-' + o.kind + '" data-act="spobj" data-id="' + esc(o.id) + '"><i>' + spSvg(IC[o.kind] || SP_IC.scroll, '#4A3F35', 24, 1.8) + '</i><span>' + esc(o.kind === 'purse' ? o.amount + ' дин.' : o.kind === 'case' ? 'Дело · ' + o.count : o.title) + '</span></button>';
    });
    if (t.prop) h += '<div class="prop k-visit"><i>' + spSvg(SP_IC.scroll, '#4A3F35', 24, 1.8) + '</i><span>' + esc(t.prop) + '</span></div>';
    if (g.hud.orders && g.hud.orders.deferred) h += '<button class="tagb" data-act="sptag" aria-label="Отложенное поручение"><b>' + esc(g.hud.orders.title || 'Поручение') + '</b><span id="sptag">' + spLeft(g) + ' с · ' + g.hud.orders.cardsLeft + ' ' + plural(g.hud.orders.cardsLeft, 'карта', 'карты', 'карт') + '</span></button>';
    if ((g.agents || []).length) h += '<span class="sep"></span>' + g.agents.filter(function (a) { return !a.dismissed; }).map(function (a) {
      var busy = !a.free, on = SP.team.indexOf(a.index) >= 0;
      return '<button class="tok' + (busy ? ' busy' : '') + (on ? ' on' : '') + '" data-act="spag" data-id="' + a.index + '" aria-label="' + esc(a.name) + (a.onMission ? ', на задании' : '') + '"><span class="coin"><img src="' + a.portrait + '" alt=""></span><span class="tn">' + esc(a.name) + '</span></button>';
    }).join('');
    return h + '</div></div>';
  }
  function spLeft(g) { var o = g.hud.orders; if (!SP.tag || SP.tag.t !== o.title) SP.tag = { t: o.title, end: Date.now() + (o.deadlineSec || 60) * 1000 }; return Math.max(0, Math.ceil((SP.tag.end - Date.now()) / 1000)); }
  function spLabels(s) {
    if (s.kind === 'finale') return [s.gestures.left.label, s.gestures.right.label];
    if (s.kind === 'cutscene' && SP.panel < s.panels.length - 1) return ['Дальше', 'Дальше'];
    return [(s.left && s.left.label) || 'Дальше', (s.right && s.right.label) || 'Дальше'];
  }
  function pageGame() {
    var st = H.status('bsa.game');
    if (!st.enabled) { var r = H.readCount(); return titled('Заместитель Пилата', '<div class="game">' + I('lock', 40, 'var(--accent)', 1.6) + '<b style="font:900 20px var(--f)">Откроется после всей книги</b><span class="meta">Игра 16+ · служба при Пилате, Кесария, 29 год</span><span class="meta">Вымышленные истории на фоне реальной эпохи. Пилат — префект Иудеи (так на Камне Пилата).</span><span class="mini-bar" style="width:100%"><span><i style="width:' + Math.round(100 * r / LAST) + '%"></i></span>' + r + ' из ' + LAST + '</span>' + (ui.show ? '<button class="btn sm ghost" data-act="demo" data-id="readAll">Для показа: отметить книгу прочитанной</button>' : '') + '</div>'); }
    var g = spG(); if (!g || !g.screen) return titled('Заместитель Пилата', '<div class="game"><b>Игра не загрузилась</b></div>');
    var vis = ui.stack[ui.stack.length - 1]; if (SP.visit !== vis) { SP.visit = vis; SP.menu = true; SP.msheet = null; SP.mconf = false; }
    if (SP.menu) return spMenu(g);
    var k = spKey(g), fresh = k !== SP.key; if (fresh) { SP.key = k; SP.panel = 0; SP.team = []; SP.led = null; } else SP.anim = null;
    var s = g.screen, lb = spLabels(s), led = s.kind === 'ledger';
    var dz = s.who && (g.dossier || []).filter(function (d) { return d.key === s.who.label; })[0];
    var tapHint = s.kind === 'finale' ? '<div class="sp-fin"><button class="sec" data-act="greset">' + esc(s.gestures.left.label) + '</button><button class="pri" data-act="spref" data-id="' + esc(s.gestures.right.ref || '') + '">' + esc(s.gestures.right.label) + '</button></div>' : dz && (dz.facts || []).length ? '<span class="hint b">Нажать — досье</span>' : '';
    if (s.input === 'order') tapHint = '<span class="hint b sw1">↑ Выберите человека, затем «Отправить»</span>';
    if (s.input === 'swipe' && g.log <= 4 && !(s.kind === 'cutscene')) tapHint = '<span class="hint b sw1">← ' + esc(lb[0]) + ' · свайп · ' + esc(lb[1]) + ' →</span>';
    return '<div class="screen sp' + (s.tone === 'pat' || s.tone === 'fall' ? ' heavy' : '') + (fresh ? '' : ' still') + '" id="sp">' + spHud(g, s) + '<div class="sp-wz">' + spWin(s) + '</div>' +
      '<div class="sp-stage"><div class="sp-cw"><div class="sp-back b1"></div><div class="sp-back b2"></div><div class="sp-card sw" id="spcard" role="button" tabindex="0" aria-label="Карта: свайп влево — ' + esc(lb[0]) + ', вправо — ' + esc(lb[1]) + '">' + spFace(s) +
      '<div class="band" aria-hidden="true"><span id="spband"></span></div></div>' + tapHint + '</div></div>' +
      spDesk(g, s) + (led ? spScroll(s) : '') + (SP.sheet ? spSheet(g) : '') + '</div>';
  }
  // Пред-меню: обложка, «Продолжить», «Новая игра», «Как играть», «Об игре»
  function spMenu(g) {
    var prog = g.log > 1 && !g.finished, b = function (id, t, cls) { return '<button class="' + (cls || 'sec') + '" data-act="spmenu" data-id="' + id + '">' + t + '</button>'; };
    var sheets = {
      help: ['Как играть', ['Люди Кесарии приходят с просьбами. Свайп вправо — «Да», влево — «Нет».', 'Наверху четыре шкалы: начальство, казна, порядок, общины. Если любая дойдёт до края, вас понизят. Когда шкала у края, она мигает красным.', 'Внизу ваши люди — бенефициарии. Иногда им можно дать поручение: справятся — получат повышение.', 'В конце месяца — кошель: жалованье, подарки и что послать семье. Дочь Ливия больна, жена копит на дорогу в Рим.', 'Нажмите на карту, чтобы открыть досье говорящего.']],
      about: ['Об игре', ['Вымышленные истории на фоне реальной эпохи: Кесария Приморская, 29 год. Пилат — префект Иудеи (так на Камне Пилата, найденном в Кесарии).', 'Иисус в игре не появляется. Весть о Нём доходит до героя слухами и письмами.', 'Игра 16+. Сюжет — Самуил, BSA.']] };
    var sh = SP.msheet && sheets[SP.msheet];
    return '<div class="screen sp spm" id="sp"><div class="cov" style="background-image:url(formats/game/assets/cover.webp)"></div><div class="shade"></div>' +
      '<button class="hb x" data-act="spmenu" data-id="exit" aria-label="Выйти из игры">' + spSvg('<path d="M6 6l12 12M18 6L6 18"/>', '#EFE6D8', 20, 2) + '</button>' +
      '<div class="mt"><span class="k">Игра 16+ · Кесария, 29 год</span><b>Заместитель<br>Пилата</b></div>' +
      '<div class="mb">' + (prog ? b('go', 'Продолжить', 'pri') : '') + b('new', SP.mconf ? 'Точно начать заново?' : 'Новая игра', prog ? (SP.mconf ? 'warn' : 'sec') : 'pri') + '<div class="row">' + b('help', 'Как играть') + b('about', 'Об игре') + '</div></div>' +
      (sh ? '<div class="sp-ov" data-act="spmenu" data-id="close"></div><div class="sp-win doc t-none sp-pop"><div class="wb"><span class="who">' + sh[0] + '</span>' + sh[1].map(function (l) { return '<p class="tx2">' + esc(l) + '</p>'; }).join('') + '</div><button class="x" data-act="spmenu" data-id="close" aria-label="Закрыть">' + spSvg('<path d="M6 6l12 12M18 6L6 18"/>', 'currentColor', 18, 2.2) + '</button></div>' : '') + '</div>';
  }
  function spPerson(d) {
    var w = d.who;
    return '<div class="dos"><div class="dp">' + spPortrait(w, 'mini') + '</div><div class="dt"><b>' + esc(w.name || w.role) + '</b><span>' + esc(w.name ? w.role : '') + '</span><em>' + (d.first ? 'Впервые — смена ' + d.first : '') + (d.times > 1 ? ' · встреч: ' + d.times : '') + '</em></div></div>' +
      ((d.facts || []).length ? '<ul class="facts">' + d.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '');
  }
  function spSheet(g) {
    var b = '', id = SP.sheet;
    if (id === 'case') b = '<span class="who">Дело · ' + (g.case || []).length + '</span>' + ((g.case || []).map(function (c) { return '<button class="cr" data-act="spref" data-id="' + esc(c.ref || '') + '"><b>' + esc(c.id) + '</b><span>' + esc(c.text) + '</span>' + (c.ref ? '<em>' + esc(ref(c.ref)) + '</em>' : '') + '</button>'; }).join('') || '<p class="tx2">Записей пока нет.</p>');
    else if (id === 'people') b = '<span class="who">Досье · ' + (g.dossier || []).length + '</span>' + ((g.dossier || []).map(function (d) { return '<button class="cr pr" data-act="spdos" data-id="' + esc(d.key) + '">' + (d.who.portrait ? '<img src="' + d.who.portrait + '" alt="">' : '') + '<span><b>' + esc(d.who.name || d.who.role) + '</b>' + esc(d.who.name ? d.who.role : '') + '</span>' + ((d.facts || []).length ? '<em>' + d.facts.length + '</em>' : '') + '</button>'; }).join('') || '<p class="tx2">Пока никого.</p>');
    else if (id.indexOf('p:') === 0) { var d = (g.dossier || []).filter(function (x) { return x.key === id.slice(2); })[0]; b = d ? spPerson(d) : '<p class="tx2">Этого человека вы ещё не встречали.</p>'; }
    else if (id.indexOf('a:') === 0) { var a = g.agents[+id.slice(2)]; b = spPerson({ who: { name: a.name, role: 'Ваш человек', portrait: a.full || a.portrait, tone: 'own' }, facts: a.facts || [] }) + '<p class="tx2 mute">' + (a.onMission ? 'Сейчас на поручении.' : a.free ? 'Свободен, ждёт поручения.' : 'Отстранён.') + '</p>'; }
    else if (id.indexOf('o:') === 0) {
      var o = (g.desk || []).filter(function (x) { return x.id === id.slice(2); })[0] || {};
      if (o.kind === 'purse') return '<div class="sp-ov" data-act="spsheet" data-id=""></div><div class="sp-purse" role="dialog" aria-label="Кошель"><div class="flap"></div><div class="in"><div class="coins">' + COINS + COINS + COINS + '</div><b class="sum">' + o.amount + ' <small>дин.</small></b>' +
        '<div class="slip"><span class="who">За этот месяц</span>' + ((o.entries || []).length ? o.entries.map(function (m) { return '<div class="lr ' + (m.amount > 0 ? 'in' : 'out') + '"><span>' + esc(m.label) + '</span><b>' + (m.amount > 0 ? '+' : '−') + Math.abs(m.amount) + '</b></div>'; }).join('') : '<p class="tx2 mute">Деньги не приходили и не уходили.</p>') + '</div></div>' +
        '<button class="x" data-act="spsheet" data-id="" aria-label="Закрыть">' + spSvg('<path d="M6 6l12 12M18 6L6 18"/>', 'currentColor', 18, 2.2) + '</button></div>';
      else if (o.kind === 'scroll') b = '<span class="who">' + esc(o.title) + '</span>' + (o.lines || []).map(function (l) { return '<p class="tx2">' + esc(l) + '</p>'; }).join('');
      else if (o.kind === 'drawing') b = '<div class="drawsheet"><p class="cap">' + esc(o.title) + '</p><p class="sh">' + esc(o.shows) + '</p></div>';
      else if (o.kind === 'letter') b = '<div class="letter">' + spLetter(o.letter) + '</div>';
    } else if (id === 'order') b = spOrder({ title: g.hud.orders.title, slots: 2, stars: 1 }, g, true);
    return '<div class="sp-ov" data-act="spsheet" data-id=""></div><div class="sp-win doc t-none sp-pop"><div class="wb">' + b + '</div><button class="x" data-act="spsheet" data-id="" aria-label="Закрыть">' + spSvg('<path d="M6 6l12 12M18 6L6 18"/>', 'currentColor', 18, 2.2) + '</button></div>';
  }
  // Свайп карты: только по карте, только горизонтально (не круче ~30°). Ответ — полоса внутри карты, точки над шкалами.
  var spTimer = null;
  function spWire() {
    clearInterval(spTimer);
    var g = spG(), card = document.getElementById('spcard'); if (!g || !card) return;
    var s = g.screen, wb = document.getElementById('spwb'), root = document.getElementById('sp'), band = document.getElementById('spband'), lb = spLabels(s);
    if (wb) { var win = wb.parentNode, upd = function () { var over = wb.scrollHeight - wb.clientHeight; win.classList.toggle('ovf', over > 4); win.classList.toggle('atend', wb.scrollTop >= over - 4); var th = win.querySelector('.bar i'); if (th && over > 0) { var hh = wb.clientHeight / wb.scrollHeight; th.style.height = (hh * 100) + '%'; th.style.top = ((1 - hh) * wb.scrollTop / over * 100) + '%'; } }; wb.addEventListener('scroll', upd, { passive: true }); upd(); }
    // шкалы: плавно к новому значению, вспышка цвета
    if (SP.anim) { requestAnimationFrame(function () { requestAnimationFrame(function () { Array.prototype.forEach.call(document.querySelectorAll('.sp-sc .fill'), function (f) { f.style.height = f.dataset.to + '%'; }); }); }); setTimeout(function () { Array.prototype.forEach.call(document.querySelectorAll('.sp-sc .sc.up,.sp-sc .sc.down,.sp .chip.up,.sp .chip.down'), function (e) { e.classList.add('done'); }); }, 1400); SP.anim = null; }
    if (g.hud.orders && g.hud.orders.deferred) spTimer = setInterval(function () { var el = document.getElementById('sptag'); if (!el) return clearInterval(spTimer); var l = spLeft(g); el.textContent = l + ' с · ' + g.hud.orders.cardsLeft + ' ' + plural(g.hud.orders.cardsLeft, 'карта', 'карты', 'карт'); if (l <= 0) { clearInterval(spTimer); spAct({ t: 'expire' }); } }, 1000);
    if (s.kind === 'ledger') return;
    var x0 = null, y0 = 0, dx = 0, lock = null, blocked = s.input === 'order';
    function tap() {
      if (s.kind === 'finale') { spFinale(s.gestures.tap); return; }
      var dz = s.who && s.who.label && (g.dossier || []).filter(function (d) { return d.key === s.who.label; })[0];
      if (dz && (dz.facts || []).length) { SP.sheet = 'p:' + s.who.label; render(); return; }
      if (lb[0] === lb[1]) { card.classList.add('nudge'); setTimeout(function () { card.classList.remove('nudge'); }, 400); return; }
      var pk = function (d) { card.style.transition = 'transform .35s'; card.style.transform = d ? 'translateX(' + d + 'px) rotate(' + (d / 18) + 'deg)' : ''; lean(d); };
      pk(-60); setTimeout(function () { pk(60); }, 900); setTimeout(function () { pk(0); card.style.transition = ''; }, 1800);
    }
    function decide(side) {
      if (s.kind === 'cutscene' && SP.panel < s.panels.length - 1) { card.classList.add('fly-' + side); setTimeout(function () { SP.panel++; render(); }, 240); return; }
      card.classList.add('fly-' + side);
      setTimeout(function () {
        if (s.kind === 'finale') spFinale(s.gestures[side]);
        else spAct(s.input === 'swipe' ? { t: 'swipe', side: side } : { t: 'tap' });
      }, 260);
    }
    function lean(d) {
      var sd = d < -24 ? 'l' : d > 24 ? 'r' : '';
      card.classList.toggle('tl', sd === 'l'); card.classList.toggle('tr', sd === 'r');
      if (root) { root.classList.toggle('hl', sd === 'l'); root.classList.toggle('hr', sd === 'r'); }
      if (band && sd) band.textContent = sd === 'l' ? lb[0] : lb[1];
      card.style.setProperty('--bo', Math.min(1, Math.max(0, (Math.abs(d) - 14) / 50)));
    }
    card.addEventListener('keydown', function (e) { if (blocked) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } else if (e.key === 'ArrowLeft') decide('left'); else if (e.key === 'ArrowRight') decide('right'); });
    card.addEventListener('pointerdown', function (e) { if (blocked) { var w = document.querySelector('.sp-win.ord'); if (w) { w.classList.remove('ping'); void w.offsetWidth; w.classList.add('ping'); } toast(SP.team.length ? 'Теперь нажмите «Отправить»' : 'Карту не свайпают: выберите человека в окне, затем «Отправить»'); return; } x0 = e.clientX; y0 = e.clientY; dx = 0; lock = null; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
    card.addEventListener('pointermove', function (e) {
      if (x0 == null) return; var mx = e.clientX - x0, my = e.clientY - y0;
      if (lock == null && Math.hypot(mx, my) > 8) lock = Math.abs(my) < Math.abs(mx) * 0.58 ? 'h' : 'v';
      if (lock !== 'h') return; dx = mx;
      card.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 18) + 'deg)';
      lean(dx);
    });
    function reset() { card.style.transform = ''; lean(0); }
    function up() {
      if (x0 == null) return; x0 = null; card.style.transition = '';
      if (lock === 'h' && Math.abs(dx) > 90) { decide(dx < 0 ? 'left' : 'right'); return; }
      reset();
      if (lock == null) tap();
    }
    card.addEventListener('pointerup', up); card.addEventListener('pointercancel', function () { x0 = null; reset(); });
  }
  function spFinale(gs) {
    if (!gs) return;
    if (gs.action === 'restart') { BSA.command('bsa.game', 'restart', { chapterId: GAME_CH }); SP.tag = null; SP.key = ''; render(); }
    else if (gs.action === 'read') goRead(chOf(gs.ref || 'JHN.5') || 5, gs.ref && gs.ref.split('.').length > 2 ? gs.ref : undefined);
    else if (gs.action === 'open_case') { var gg = spG(); SP.sheet = gg && (gg.case || []).length ? 'case' : 'people'; render(); }
  }
  function spDo(a, t) {
    var g = spG(), s = g && g.screen, id = t.dataset.id;
    switch (a) {
      case 'spmenu':
        if (id === 'go') SP.menu = false;
        else if (id === 'new') { var gg = spG(); if (gg.log > 1 && !gg.finished && !SP.mconf) SP.mconf = true; else { BSA.command('bsa.game', 'restart', { chapterId: GAME_CH }); SP.menu = false; SP.key = ''; SP.mconf = false; } }
        else if (id === 'pause') { SP.menu = true; SP.mconf = false; SP.msheet = null; }
        else if (id === 'exit') { var ge = spG(); if (ge && ge.log > 1 && !ge.finished) setTimeout(function () { toast('Игра сохранена — «Продолжить» вернёт на то же место'); }, 0); ui.stack.pop(); }
        else SP.msheet = id === 'close' ? null : id;
        render(); break;
      case 'spled': var c = SP.led || [], i = c.indexOf(id); if (i >= 0) c.splice(i, 1); else c.push(id); SP.led = c; var lw = document.querySelector('.sp-scroll .wb'), ly = lw ? lw.scrollTop : 0; render(); lw = document.querySelector('.sp-scroll .wb'); if (lw) lw.scrollTop = ly; break;
      case 'spgo': case 'spstamp': spAct({ t: 'ledger', checked: (SP.led || []).slice() }); break;
      case 'spag':
        var ag = g.agents[+id]; if (!ag) break;
        var n = s.kind === 'order' ? (s.slots || 1) : SP.sheet === 'order' ? 2 : 0;
        if (!n) { SP.sheet = 'a:' + id; render(); break; }
        if (!ag.free) { toast(ag.onMission ? ag.name + ' на поручении' : ag.name + ' занят'); break; }
        var k = SP.team.indexOf(+id); if (k >= 0) SP.team.splice(k, 1); else if (SP.team.length < n) SP.team.push(+id); else { SP.team.shift(); SP.team.push(+id); } render(); break;
      case 'spslot': SP.team.splice(+id, 1); render(); break;
      case 'spsend': if (SP.team.length) spAct({ t: 'send', team: SP.team.slice() }); break;
      case 'spdefer': spAct({ t: 'defer' }); break;
      case 'sptag': if (g.hud.orders && g.hud.orders.deferred) { SP.sheet = 'order'; SP.team = []; render(); } else toast('Отложенных поручений нет'); break;
      case 'spsheet': SP.sheet = id || null; render(); break;
      case 'spdos': SP.sheet = 'p:' + id; render(); break;
      case 'spobj': SP.sheet = id === 'case' ? 'case' : 'o:' + id; render(); break;
      case 'spschelp': SP.help = id && SP.help !== id ? id : null; render(); break;
      case 'sppurse': SP.sheet = 'o:purse'; render(); break;
      case 'spref': if (id) { SP.sheet = null; goRead(chOf(id), id); } break;
    }
  }
  var sq = '';
  function rq() { try { return JSON.parse(localStorage.getItem('bsa.rq') || '[]').slice(0, 3); } catch (e) { return []; } }
  function remQ() { var t = ui.stack[ui.stack.length - 1]; if (!t || t.id !== 'search' || sq.trim().length < 2) return; var w = sq.trim(); try { localStorage.setItem('bsa.rq', JSON.stringify([w].concat(rq().filter(function (x) { return x !== w; })).slice(0, 3))); } catch (e) {} sq = ''; }
  function pageSearch() {
    var q = nrm(sq.trim()), people = [], places = [], verses = [], found = [];
    var SYN = [['вод', 'мор'], ['ход', 'ид'], ['мужик', 'человек'], ['мужчин', 'человек']];
    function alts(t) { var r = [t.slice(0, Math.max(4, t.length - 2))]; SYN.forEach(function (g) { if (g.some(function (a) { return t.indexOf(a) === 0; })) r = r.concat(g); }); return r; }
    function tm(w, t) { return alts(t).some(function (a) { return w.some(function (x) { return x.indexOf(a) === 0; }); }); }
    function wm(text) { var w = nrm(text).split(/[^а-яa-z0-9]+/); return q.split(/\s+/).every(function (t) { return tm(w, t); }); }
    if (q.length > 1) {
      var gp = gPlan(), seen = {};
      function addEv(ev, hint) { if (seen[ev.id]) return; seen[ev.id] = 1; found.push({ t: ev.title, v: ev.ref.split('-')[0], s: ref(ev.ref.split('-')[0]) + (ev.ref.indexOf('-') > 0 ? '–' + ev.ref.split('-')[1].split('.').pop() : '') + ' · ' + (hint || 'Событие') }); }
      (ENT.events || []).forEach(function (ev) { if (wm(ev.title)) addEv(ev); });
      for (var n = 1; n <= LAST; n++) { var gt = gp && gp.chapters && gp.chapters[n - 1]; if (gt && wm(gt.title)) found.push({ t: gt.title, v: 'JHN.' + n + '.1', s: 'Ин ' + n + ' · Глава ' + n }); }
      Object.keys(ENT.entities).forEach(function (k) { var e = ENT.entities[k]; if (e.type !== 'group' && (wm(e.name) || (e.aka || []).some(wm))) { (k.indexOf('place:') === 0 ? places : people).push(k); if (k.indexOf('place:') === 0) plEvents(k).forEach(function (ev) { addEv(ev, e.name); }); } });
      // стихи: все слова запроса без учёта порядка и пунктуации; точная фраза выше
      var qw = q.replace(/[^а-яa-z0-9\s]+/g, ' ').split(/\s+/).filter(Boolean), exact = [], loose = [];
      TEXT.chapters.forEach(function (c) { c.verses.forEach(function (v) {
        if (nrm(v.t).indexOf(q) >= 0) return exact.push(v);
        var w = nrm(v.t).replace(/[^а-яa-z0-9\s]+/g, ' ').split(/\s+/);
        if (qw.length && qw.every(function (t) { return tm(w, t); })) loose.push(v);
      }); });
      verses = exact.concat(loose);
      // ссылка «3:16», «Ин 3 16», «3,16» — переход к стиху первым
      var rm = /^(?:(?:ин|иоанн)[а-я]*\.?\s*)?(\d{1,2})\s*[:,.\s]\s*(\d{1,3})$/.exec(q), rc = /^(?:(?:ин|иоанн|глав)[а-я]*\.?\s*)(\d{1,2})$/.exec(q);
      if (rc && +rc[1] >= 1 && +rc[1] <= LAST) found.unshift({ t: 'Глава ' + +rc[1], v: 'JHN.' + +rc[1] + '.1', s: 'Ин ' + +rc[1] + ' · Перейти к главе' });
      var mq = /(^|\s)(встреч|материал|групп|вопрос)/.test(q) ? /\d{1,2}/.exec(q) : null, mch = mq && +mq[0] >= 1 && +mq[0] <= LAST ? +mq[0] : ui.ch;
      if (/(^|\s)(встреч|материал|групп|вопрос)/.test(q) && (window.BSA_MEETING || {})['JHN.' + mch]) found.unshift({ t: 'Материал к встрече', v: 'JHN.' + mch + '.1', a: 'meet', c: mch, s: 'Материал к встрече · Ин ' + mch });
      if (rm) { var rv = null; TEXT.chapters.forEach(function (c) { c.verses.forEach(function (v) { if (v.id === 'JHN.' + +rm[1] + '.' + +rm[2]) rv = v; }); }); if (rv) verses = [rv].concat(verses.filter(function (v) { return v !== rv; })); }
    }
    function hl(t) { var i = nrm(t).indexOf(q); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); }
    function erows(l) { return '<div class="elist" style="padding-top:0">' + l.slice(0, 6).map(function (k) { return '<button class="erow" data-act="ent" data-id="' + esc(k) + '">' + avatarOf(k) + '<span class="t"><b>' + esc(ent(k).name) + '</b><span>' + esc(ent(k).short || '') + '</span></span></button>'; }).join('') + '</div>'; }
    var fm = q.length > 1 ? fmtFind(q) : [];
    var body = '<div class="search"><label>' + I('search', 20, 'currentColor', 2) + '<input id="sq" type="search" placeholder="Слово, имя, место или формат" value="' + esc(sq) + '" aria-label="Поиск"></label><button class="scancel" style="height:44px;color:#C9D5DA;font:500 15px var(--f)" data-act="back">Отмена</button></div>';
    if (found.length) body += '<div class="sec-h">Главы и события <span class="meta">' + found.length + '</span></div><div class="elist" style="padding-top:0">' + found.slice(0, 8).map(function (x) { return '<button class="erow" data-act="' + (x.a || 'goverse') + '" data-id="' + x.v + '"' + (x.c ? ' data-ch="' + x.c + '"' : '') + '><span class="evi">' + I('book', 20) + '</span><span class="t"><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></span></button>'; }).join('') + '</div>';
    if (people.length) body += '<div class="sec-h">Персонажи</div>' + erows(people);
    if (places.length) body += '<div class="sec-h">Места</div>' + erows(places);
    if (fm.length) body += '<div class="sec-h">Форматы</div><div class="elist" style="padding-top:0">' + fm.join('') + '</div>';
    if (verses.length) body += '<div class="sec-h">В тексте <span class="meta">' + verses.length + '</span></div>' + verses.slice(0, 20).map(function (v) { return '<button class="vres" data-act="goverse" data-id="' + v.id + '"><span class="mono">' + esc(ref(v.id)) + '</span><span>' + hl(v.t) + '</span></button>'; }).join('');
    if (q.length > 1 && !fm.length && !people.length && !places.length && !found.length && !verses.length) body += '<div class="empty">Ничего не найдено<br><span class="meta">Можно искать по словам, именам или ссылке «3:16»</span></div>';
    if (q.length < 2) body += (rq().length ? '<div class="sec-h">Недавние</div><div class="sqex">' + rq().map(function (w) { return '<button data-act="sqex" data-id="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>' : '') + '<div class="sec-h">Попробуйте</div><div class="sqex">' + ['Воскрешение Лазаря', 'Никодим', 'колодец', 'Самария', 'Бог есть дух'].map(function (w) { return '<button data-act="sqex" data-id="' + w + '">' + w + '</button>'; }).join('') + '</div>';
    return '<div class="screen"><div class="scroll">' + body + '<div class="pad-nav"></div></div></div>';
  }

  /* ---------- Карточка места (холст PAVMYJrmToQZEcrn9cTTJy, place-card-brief.md «ИТОГ») ---------- */
  var PCAT = { power: ['Власть и политика', '#A596E0'], faith: ['Вера и обычаи', '#D9AE5E'], life: ['Занятия и быт', '#D08A6E'], nature: ['Природа и климат', '#7DBB93'] };
  var PCS = { power: 'Власть', faith: 'Вера', life: 'Быт', nature: 'Природа' };
  var PCI = { power: '<path d="M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3 10h18L12 4z"/>', faith: '<path d="M12 3c2 2.5 3 4.5 3 6.5a3 3 0 0 1-6 0C9 7.5 10 5.5 12 3z"/><path d="M7 15h10l-1.5 6h-7z"/>', life: '<path d="M9 3h6M10 3v3c-3 1.5-4.5 4.5-4 8 .5 4 3 7 6 7s5.5-3 6-7c.5-3.5-1-6.5-4-8V3"/>', nature: '<path d="M5 20c0-9 6-15 15-15-.5 9-6 15-15 15z"/><path d="M5 20l9-9"/>' };
  function pcIco(c, sz, col) { return I('x', sz, col || PCAT[c][1], 2).replace('</svg>', (PCI[c] || '') + '</svg>'); }
  // Место «внутри» открыто, когда прочитана глава его первого упоминания (без спойлеров)
  var MOBJ = {};  // ключ карты → карточка из сообщения bsa-map-select {name, kind, sub, region, desc, certainty, color}
  function isM(id) { return String(id).indexOf('map:') === 0; }
  function mBlock(id) { var c = MOBJ[String(id).slice(4)] || {}; return { desc: c.desc || '', sub: c.sub || '', region: c.region || '', certainty: c.certainty || '', color: c.color, subtitle: c.kind || 'Место на карте', tagSet: c.kind ? { type: c.kind } : null }; }
  function pBlock(id) { return isM(id) ? mBlock(id) : placeBlock(id) || {}; }
  function pName(id) { return isM(id) ? (MOBJ[String(id).slice(4)] || {}).name || 'Место' : ent(id).name; }
  // Факты карты для объектов вне Ин (data/place-facts-v1.js): тот же вид, что у фактов Путеводителя
  function mFacts(key) { var a = (window.BSA_PLACE_FACTS || {})[key]; return a && a.length ? a.map(function (x) { return { cat: x.cat, title: x.text, short: x.note || '', ref: x.label || '', verseId: /^JHN\.\d+\.\d+/.test(x.ref || '') ? x.ref.split('-')[0] : null, source: x.source, src: x.src === 'history' ? 'history' : 'scripture' }; }) : null; }
  function plFirst(k) { var x = INNER_BY[k]; if (x && x.firstRef) return chOf(x.firstRef); var m = 99; (ENT.mentions || []).forEach(function (r) { if (r.e === k) m = Math.min(m, chOf(r.v)); }); return m === 99 ? 0 : m; }
  function placeByName(name) { var r = null; Object.keys(ENT.entities).forEach(function (k) { if (!r && k.indexOf('place:') === 0 && ENT.entities[k].name === name) r = k; }); return r; }
  // Путь вверх: государство/единица › область (если это не само место)
  function plPath(id, b) {
    var e = { name: pName(id) }, out = [];
    if (b.sub) out.push([b.sub, placeByName(b.sub)]);
    if (b.region && b.region !== e.name && b.region !== b.sub) out.push([b.region, placeByName(b.region)]);
    return out.length ? '<div class="plpath">' + out.map(function (x, i) { return (i ? '<i>›</i>' : '') + (x[1] ? '<button data-act="page" data-id="place" data-p="' + esc(x[1]) + '">' + esc(x[0]) + '</button>' : '<span>' + esc(x[0]) + '</span>'); }).join('') + '</div>' : '';
  }
  // События места: само место или места его области
  function plEvents(id) {
    if (isM(id)) return [];
    var name = ent(id).name, inside = {}; plInside(id).forEach(function (k) { inside[k] = 1; });
    return (ENT.events || []).filter(function (ev) { return ev.place === id || inside[ev.place] || inside[INNER.ev[ev.id]] || INNER.ev[ev.id] === id; });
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
    var e = ent(id), h = flatHead(b.flatSvg || b.flat, b.color, chip || '', e.name, b.tagSet ? b.tagSet.type + (b.tagSet.role && b.tagSet.role.length ? ' · ' + b.tagSet.role.join(', ').toLowerCase() : '') : (b.subtitle || e.short || 'Место'), b.flatEmbed, b.backdrop, { 'предположительно': 'Место установлено предположительно', 'по преданию': 'Место известно по преданию' }[b.certainty] || '');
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
    openSheet(h, { label: e.name, x: 1, cls: onMap || isM(id) || !(b.flatSvg || b.flat) ? '' : 'hero' });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
  }
  function pagePlace(id) {
    var e = { name: pName(id) }, b = pBlock(id);
    var body = (isM(id) || !(b.flatSvg || b.flat) ? '<div style="height:96px"></div>' + plPlain(id, b) : plHead(id, b, '--ground')) + '<div class="pbody hub" style="padding-top:12px">' + (b.desc ? '<p class="desc">' + esc(b.desc) + '</p>' + (srcNote(id) || PLNOTE) : '') + plTiles(id, false) + '</div>';
    return shell(body, { right: H.on('bsa.map') && !isM(id) ? '<button class="glass" data-act="page" data-id="map" data-p="' + esc(id) + '" aria-label="На карте">' + I('map', 20, 'currentColor', 2) + '</button>' : '' });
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
    openSheet('<div class="pad"><h2 style="font-size:22px">Какие факты показывать</h2>' + opts.map(function (o) { return '<button class="setrow" data-act="g" data-g="plsrcset" data-id="' + o[0] + '" style="flex-direction:column;align-items:flex-start;gap:2px"><b>' + o[1] + ((ui.plSrc || 'all') === o[0] ? ' ✓' : '') + '</b><span class="meta">' + o[2] + '</span></button>'; }).join('') + '</div>', { label: 'Факты' });
  }

  /* ---------- Путеводитель (bsa.research): экраны по холсту 9AX8hahYYFSbBBXVZMfjot и guide/ui-rules.md ---------- */
  var GR = 'bsa.research';
  function G() { return H.on(GR); }
  function gz(zone, ctx) { return G() ? H.zone(zone, ctx || {}).filter(function (x) { return x.formatId === GR; }) : []; }
  function gpage(p) { return gz('pages', p || {})[0] || null; }
  function gcmd(name, p) { return BSA.command(GR, name, p || {}); }
  var MFACE = {
    joy: '<path d="M-14 2q4-6 8 0M6 2q4-6 8 0" stroke="#1E2A2F" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-7 8q7 9 14 0" fill="none" stroke="#1E2A2F" stroke-width="3" stroke-linecap="round"/>',
    calm: '<path d="M-10 0h.01M10 0h.01" stroke="#1E2A2F" stroke-width="6" stroke-linecap="round"/><path d="M-6 9q6 5 12 0" fill="none" stroke="#1E2A2F" stroke-width="3" stroke-linecap="round"/>',
    think: '<path d="M-6 -2h.01M13 -2h.01" stroke="#1E2A2F" stroke-width="6" stroke-linecap="round"/><path d="M-4 11q3-2 6 0t5 0" fill="none" stroke="#1E2A2F" stroke-width="3" stroke-linecap="round"/>'
  };
  // Маскот — листок бумаги с лицом фломастером, лаймовый загнутый уголок (холст главной v2)
  function MASCOT(s, face) { return '<svg class="mascot" width="' + s + '" height="' + s + '" viewBox="0 0 120 120" aria-hidden="true"><path d="M22 14 L86 10 L104 30 L100 108 L20 110 Z" fill="#F2F6F8" stroke="#19252A" stroke-width="5"/><path d="M86 10 L104 30 L100 108 L64 62 Z" fill="#C9D5DA"/><path d="M86 10 L88 32 L104 30 Z" fill="#B8E026"/><g transform="translate(54 62)">' + (MFACE[face] || MFACE.calm) + '</g></svg>'; }
  // Знак истины: оригами-сердце (знаки истин 2–4 — TODO, пока тоже сердце)
  function TRUTH(s, c) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 104 L16 58 L28 24 L60 40 L92 24 L104 58 Z" fill="' + (c || '#19252A') + '"/><path d="M60 40 L60 104 L16 58 Z" fill="' + (c || '#19252A') + '" opacity=".72"/></svg>'; }
  var LOCK = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" fill="#B5C3C9"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#B5C3C9" stroke-width="2"/></svg>';
  function gref(id) { var p = String(id).split('.'); return p[1] + ':' + p[2]; }
  // Текст реплики: ссылки «4:10» нажимаемы (ui-rules §1)
  function gText(t) {
    if (!t) return ''; var s = esc(t.text || t);
    (t.refs || []).forEach(function (r) { var l = gref(r); s = s.replace(l, '<button class="gref" data-act="g" data-g="ref" data-v="' + r + '">' + l + '</button>'); });
    return lr(s);
  }
  function gTextPlain(t) { return lr(esc((t && (t.text || t)) || '')); }

  /* --- читалка: контекст, значки на полях --- */
  var gPlanCache = null;
  function gPlan() { if (!G()) return null; if (!gPlanCache) gPlanCache = gpage({}); return gPlanCache; }
  function gReset() { gPlanCache = null; gMarkCache = {}; }
  function gCtx(n) {
    var st = ui.gStep && ui.gStep.ch === n ? ui.gStep : null;
    if (!st) { var p = gPlan(), nx = p && p.next; if (nx && nx.chapterId === 'JHN.' + n) st = { id: nx.stepId, ch: n }; }
    return st ? { chapterId: 'JHN.' + n, mode: 'step', stepId: st.id } : { chapterId: 'JHN.' + n, mode: 'read' };
  }
  var gMarkCache = {};
  function gMarks(n) { var k = n + ':' + JSON.stringify(gCtx(n)); if (!gMarkCache[k]) gMarkCache[k] = gz('reader.gutter', gCtx(n)); return gMarkCache[k]; }
  function gInline(n) { return gz('reader.inline', gCtx(n)); }
  var GQ = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.1" fill="currentColor"/></svg>';
  var GI = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 11v5.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.15" fill="currentColor"/></svg>';
  var GOK = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 12.3l3 3 6-6.3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var GFLAG = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 4h11l-2.5 4L17 12H6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  function gDone(m) { return m.kind === 'question' ? !!m.answered : !!(m.open || H.isOpen('fact', m.id)); }
  // Значки стиха: «?» > «i» > флажок конца шага (ui-rules §4); не больше двух
  function gGutter(v) {
    var n = chOf(v.id), ms = gMarks(n).filter(function (g) { return g.verseId === v.id; }).sort(function (a, b) { return (a.mark.kind === 'question' ? 0 : 1) - (b.mark.kind === 'question' ? 0 : 1); }).slice(0, 2);
    var h = ms.map(function (g) { var m = g.mark, d = gDone(m), on = gOpenNow && gOpenNow.id === m.id; return '<button class="gm g' + (on ? ' on' : d ? ' done' : '') + '" data-act="g" data-g="' + (m.kind === 'question' ? 'q' : 'f') + '" data-id="' + esc(m.id) + '" data-v="' + v.id + '" aria-label="' + (m.kind === 'question' ? 'Вопрос к стиху ' : 'Факт к стиху ') + vOf(v.id) + '">' + (d && !on ? GOK : m.kind === 'question' ? GQ : GI) + '</button>'; }).join('');
    if (ms.length < 2 && gCtx(n).mode === 'step') { var sm = gInline(n).filter(function (x) { return x.after === v.id && (x.block || {}).type === 'guideSummary'; })[0]; if (sm) h += '<span class="gm g flag" aria-hidden="true">' + GFLAG + '</span>'; }
    return h ? '<span class="gms">' + h + '</span>' : '';
  }

  /* --- облако у стиха (вопрос / факт) --- */
  var gOpenNow = null, gPill = null;
  function gMarkBy(id, vid) { var r = gMarks(chOf(vid)).filter(function (g) { return g.mark.id === id; })[0]; return r && r.mark; }
  function gCloseCloud(keep) {
    var c = app.querySelector('.gcl'); if (c) c.remove();
    app.querySelectorAll('.v mark.g').forEach(function (m) { var v = m.closest('.v'); if (v) v.querySelector('p').innerHTML = '<sup>' + vOf(v.dataset.vid) + '</sup>' + verseText(VERSE[v.dataset.vid]); });
    var was = gOpenNow; if (!keep) gOpenNow = null;
    if (was) { var b = app.querySelector('.gm.g.on'); if (b) { b.classList.remove('on'); var m = gMarkBy(was.id, was.vid); if (m && gDone(m)) { b.classList.add('done'); b.innerHTML = GOK; } } }
  }
  function gOpenCloud(kind, id, vid, keepScroll) {
    gCloseCloud(); gPillOff(); app.querySelectorAll('.gbub,.shint').forEach(function (x) { x.remove(); });
    var m = gMarkBy(id, vid), sc = document.getElementById('rscroll'), row = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!m || !row) return;
    gOpenNow = { kind: kind, id: id, vid: vid };
    if (kind === 'f' && !m.open) { gcmd('openFact', { factId: id }); gMarkCache = {}; }
    if (m.phrase) row.querySelector('p').innerHTML = '<sup>' + vOf(vid) + '</sup>' + verseText(VERSE[vid], m.phrase).replace('<mark class="ask">', '<mark class="ask g">');
    var btn = row.querySelector('.gm.g[data-id="' + id + '"]'); if (btn) { btn.classList.add('on'); btn.classList.remove('done'); btn.innerHTML = kind === 'q' ? GQ : GI; }
    var d = document.createElement('div'); d.className = 'gcl'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', kind === 'q' ? 'Вопрос' : 'Факт');
    d.innerHTML = kind === 'q' ? gQuestionHtml(m) : gFactHtml(m, vid);
    sc.appendChild(d);
    // под строкой, если хватает места до чипа, иначе над ней; строку не перекрывает (ui-rules §1)
    var scr = document.getElementById('scr'), top = row.offsetTop + scr.offsetTop, hb = row.offsetHeight, ch = d.offsetHeight, view = sc.clientHeight, chip = 150;
    var below = top + hb + 8, rel = below - sc.scrollTop;
    var up = rel + ch > view - chip && top - ch - 8 - sc.scrollTop > 70;
    d.style.top = (up ? top - ch - 8 : below) + 'px'; d.classList.add(up ? 'up' : 'down');
    d.style.minHeight = ch + 'px';
    if (!keepScroll) { var ct = up ? top - ch - 8 : top, cb = up ? top + hb : below + ch; if (ct - sc.scrollTop < 112 || cb - sc.scrollTop > view - chip) sc.scrollTo({ top: Math.max(0, ct - 112), behavior: 'smooth' }); }
    gSwipe(d);
  }
  function gQuestionHtml(m) {
    var a = m.answered, h = '<span class="gmas">' + MASCOT(50, a ? 'joy' : 'think') + '</span><p class="gq">' + esc(m.text) + '</p>';
    var ao = a && a.option;
    h += '<div class="gopts">' + m.options.map(function (o) { return '<button class="gopt' + (ao === o.id ? ' on' : '') + '" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="' + o.id + '" aria-pressed="' + (ao === o.id) + '">' + esc(o.label) + '</button>'; }).join('') + (m.own ? '<button class="gopt own' + (ao === 'own' ? ' on' : '') + '" data-act="g" data-g="own"' + (ao === 'own' ? ' hidden' : '') + '>Свои мысли</button><div class="gown"' + (ao === 'own' ? '' : ' hidden') + '><textarea rows="3" placeholder="Твои мысли — видны только тебе" aria-label="Свои мысли">' + esc(ao === 'own' ? a.text || '' : '') + '</textarea><button class="btn sm" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="own">Сохранить</button></div>' : '') + '</div>';
    if (a) {
      if (m.reply) h += '<p class="grep">' + gText(m.reply) + '</p>';
      if (m.truth) h += '<span class="gtr">' + TRUTH(16, '#4A5A61') + 'Истина ' + m.truth.n + (m.truth.line ? ' · ' + esc(m.truth.line) : ' · скоро') + '</span>';
    }
    return h + '<button class="gcx" data-act="g" data-g="close" aria-label="Закрыть">×</button><button class="sr" data-act="g" data-g="close">Закрыть</button>';
  }
  function gFactHtml(m, vid) {
    var h = '<span class="gmas">' + MASCOT(46, 'calm') + '</span><span class="glab">Факт · ' + esc(ref(m.origin || vid)) + '</span><b class="gft">' + esc(m.title) + '</b>' + (m.body || []).map(function (p) { return '<p class="gfb">' + lr(esc(p)) + '</p>'; }).join('');
    if ((m.sources || []).length) h += '<details class="gsrc" ontoggle="if(this.open)this.scrollIntoView(false)"><summary>Источники · ' + m.sources.length + '</summary>' + m.sources.map(function (s) { return '<div><b>' + esc(s.ref) + '</b>' + (s.title ? ' · ' + esc(s.title) : '') + (s.text ? s.text.map(function (x) { return '<p><sup>' + esc(x[0]) + '</sup>' + esc(x[1]) + '</p>'; }).join('') : '') + '</div>'; }).join('') + '</details>';
    if (m.event) h += '<button class="gev" data-act="g" data-g="chron"><i></i>К событию «' + esc(m.event.title) + '» в хронике</button>';
    return h + '<button class="gcx" data-act="g" data-g="close" aria-label="Закрыть">×</button><button class="sr" data-act="g" data-g="close">Закрыть</button>';
  }
  function gSwipe(d) { var y0 = null; d.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true }); d.addEventListener('touchend', function (e) { if (y0 != null && e.changedTouches[0].clientY - y0 > 70) gCloseCloud(); y0 = null; }); }
  function gPillOn() { gPillOff(); if (!gOpenNow) return; gPill = gOpenNow; var d = document.createElement('button'); d.className = 'gpill'; d.setAttribute('data-act', 'g'); d.setAttribute('data-g', 'back'); d.innerHTML = MASCOT(26, 'calm') + 'Вернуться к мысли у ' + gref(gPill.vid); (app.querySelector('.screen') || app).appendChild(d); setTimeout(function () { if (d.isConnected) d.remove(); }, 20000); }
  function gPillOff() { var p = app.querySelector('.gpill'); if (p) p.remove(); }

  /* --- чип шага, зацепка, подсказка формата, глава вне очереди --- */
  function gChipHtml(n) {
    var st = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideStep'; })[0]; if (!st) return '';
    var b = st.block;
    if (b.offPlan) { var pa = b.offPlan.planAt; return '<div class="gchip quiet" id="gchip">' + MASCOT(30, 'calm') + '<span class="t">' + esc(b.offPlan.label) + ' засчитается в план.' + (pa ? ' Он ждёт на ' + esc(pa.label) : '') + '</span>' + (pa ? '<button class="gl" data-act="open" data-open="' + esc(pa.open) + '" data-params="' + esc(JSON.stringify(pa.params || {})) + '">К ' + esc(pa.label.split(':')[0]) + '</button>' : '') + '</div>'; }
    var msg = b.welcome || b.hook, cloud = '';
    if (msg && !ui.gHookOff[b.stepId]) cloud = '<div class="gbub" id="gbub">' + (b.welcome ? '<span class="glab">С возвращением</span>' : b.hook.theme ? '<span class="glab">Тема «' + esc(b.hook.theme.title) + '»</span>' : '') + '<p>' + gText(msg) + '</p></div>';
    return cloud + '<div class="gchip" id="gchip" data-step="' + esc(b.stepId) + '"' + (b.hint ? ' data-hint="' + esc(JSON.stringify(b.hint)) + '"' : '') + '><span class="gcm">' + MASCOT(34, 'calm') + '</span><span class="t"><b>' + esc(b.title) + '</b><span class="gcn">' + gCnt() + '</span><span class="gpr"><i id="gprog"></i></span></span><span class="gmin">~' + b.minutes + ' мин</span></div>';
  }
  function gHint(h) {
    var c = document.getElementById('gchip'); if (!c || c.classList.contains('hint') || gOpenNow) return;
    var old = c.innerHTML; c.classList.add('hint');
    c.innerHTML = '<span class="gcm">' + MASCOT(34, 'joy') + '</span><span class="t"><b>' + esc(h.text) + '</b></span><button class="gl" data-act="g" data-g="hint">Открыть</button>';
    c._hint = h; gcmd('seen', { kind: 'hint', id: h.formatId });
    setTimeout(function () { if (c.isConnected && c.classList.contains('hint')) { c.classList.remove('hint'); c.innerHTML = old; } }, 9000);
  }

  /* --- итог шага и истина: «карта момента» поверх затемнения --- */
  function gMoment(html) { var o = app.querySelector('.gmo'); if (o) o.remove(); var d = document.createElement('div'); d.className = 'gmo'; d.setAttribute('role', 'dialog'); d.innerHTML = html; (app.querySelector('.screen') || app).appendChild(d); return d; }
  function gEvList(evs) { return '<div class="gevs">' + evs.map(function (e) { return '<div class="gerow ' + e.state + '"><span class="gdot">' + (e.state === 'done' ? I('check', 11, 'currentColor', 3.6) : '') + '</span><span class="t">' + esc(e.title) + '</span>' + (e.ref ? '<span class="r">' + esc(rangeRef(e.ref).replace('Ин ', '')) + '</span>' : '') + '</div>'; }).join('') + '</div>'; }
  function gSummary(b) {
    var nx = b.next, h = '<div class="gmc"><span class="gmas">' + MASCOT(54, 'joy') + '</span><span class="glab">Иоанн ' + b.chapter.n + '</span><b class="gtt">' + esc(b.chapter.title) + '</b>' + gEvList(b.chapter.events.map(function (e) { return Object.assign({}, e, { state: e.state === 'current' ? 'done' : e.state }); })) + '<i class="gsep"></i>' +
      (b.thought ? '<p class="gth">' + gTextPlain(b.thought) + '</p>' : '') +
      ((b.opened || []).length ? '<div class="gop"><span class="glab">Открыто · факты</span><div>' + b.opened.map(function (f) { return '<button class="gfc" data-act="g" data-g="factsheet" data-id="' + esc(f.factId) + '"><i></i>' + esc(f.title) + '</button>'; }).join('') + '</div></div>' : '') + '</div>';
    h += '<div class="gbtm">' + (b.finale ? '<button class="btn w" data-act="g" data-g="scene" data-id="finale">К финалу</button>' : nx ? '<button class="btn w" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">Дальше: ' + esc(nx.label) + ' · ~' + nx.minutes + ' мин</button>' : '') + '<button class="glink" data-act="g" data-g="plan">' + esc(b.toPathLabel || 'К плану') + '</button></div>';
    return h;
  }
  function gTruthHtml(t, cells, mode) {
    var h = '<div class="gmc truth"><span class="glab">Истина ' + t.n + ' из 4</span><span class="gorig">' + TRUTH(96, '#19252A') + '</span><b class="gtt">' + esc(t.title || t.line) + '</b>' + (t.verse ? '<p class="gverse">«' + esc(t.verse.text) + '»<span>' + esc(ref(t.verse.id)) + '</span></p>' : '') + (t.text ? '<p class="gth">' + gTextPlain(t.text) + '</p>' : '') +
      (cells ? '<div class="gcells">' + cells.map(function (c) { return '<span class="' + (c.open ? 'on' : '') + '">' + (c.open ? TRUTH(22, '#19252A') : LOCK) + '</span>'; }).join('') + '</div>' : '') + (mode === 'read' ? '<span class="glab" style="text-align:center">Открылась, пока ты читал(а)</span>' : '') + '</div>';
    return h + '<div class="gbtm">' + (mode === 'step' ? '<button class="btn w" data-act="g" data-g="plan">К плану</button><button class="glink" data-act="g" data-g="truthnext">Читать дальше</button>' : '<button class="btn w" data-act="g" data-g="mclose">Продолжить</button>') + '</div>';
  }
  var gSum = null;
  function gStepEnd(n) {
    var sm = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0]; if (!sm) return;
    var b = sm.block; if (ui.gShown[b.stepId]) return; ui.gShown[b.stepId] = 1;
    gcmd('stepDone', { stepId: b.stepId }); gReset(); gSum = b;
    hintAdd(function () { gPlaque(b); return true; });
  }
  // Нижняя плашка конца шага: не закрывает текст, не блокирует прокрутку; крестик или свайп вниз закрывает
  function gCnt() { var r = H.readCount(), a = BSA.discoveries.list('bsa.research', 'fact').length; return 'Прочитано ' + r + ' из ' + LAST + ' глав · осталось ' + (LAST - r) + (a ? ' · ответов: ' + a : ''); }
  function gPlaque(b) {
    var o = app.querySelector('.gpq'); if (o) o.remove(); var c = document.getElementById('gchip'); if (c) c.remove(); var bb = document.getElementById('gbub'); if (bb) bb.remove();
    var nx = b.next, d = document.createElement('div'); d.className = 'gpq'; d.setAttribute('role', 'status');
    var cur = ((b.chapter || {}).events || []).filter(function (e) { return e.state === 'current'; })[0], left = LAST - H.readCount();
    d.innerHTML = '<span class="t"><b>' + (b.finale ? 'План пройден' : 'Пройдено' + (cur ? ': ' + esc(cur.title) : '')) + '</b><span>' + (b.truth ? 'Открылась истина · ' : '') + (nx ? 'Дальше: ' + esc(nx.title || nx.label) + ' · осталось ' + left : gCnt()) + '</span></span>' +
      (b.finale ? '<button class="gl" data-act="g" data-g="scene" data-id="finale">К финалу</button>' : nx ? '<button class="gl" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">Дальше</button>' : '') +
      '<button class="gx" data-act="g" data-g="pqclose" aria-label="Закрыть">' + I('close', 18, 'currentColor', 2.4) + '</button>';
    var y0 = 0; d.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    d.addEventListener('touchend', function (e) { if (e.changedTouches[0].clientY - y0 > 36) d.remove(); }, { passive: true });
    (app.querySelector('.screen') || app).appendChild(d); pqEnd();
  }
  // у конца главы плашка не закрывает «дверь» и «Читать главу N»
  function pqEnd() {
    var sc = document.getElementById('rscroll'), end = document.getElementById('end'), q = app.querySelector('.gpq');
    if (q && sc && end) q.classList.toggle('off', sc.scrollTop + sc.clientHeight > end.offsetTop - 80);
  }
  // Читалка: следит за прокруткой — зацепка уходит, прогресс шага, подсказка у своего стиха, итог у последнего стиха
  function gWireReader() {
    var sc = document.getElementById('rscroll'); if (!sc || !G() || ui.chTab !== 'text') return;
    var n = ui.ch, chip = document.getElementById('gchip'), ctx = gCtx(n), y0 = sc.scrollTop;
    var inl = gInline(n), st = inl.filter(function (x) { return (x.block || {}).type === 'guideStep' && !x.block.offPlan; })[0], sm = inl.filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0];
    var hint = st && st.block.hint, hintOk = hint && H.on(hint.formatId);
    function reached(vid) { var r = sc.querySelector('.v[data-vid="' + vid + '"]'); if (!r) return false; return r.getBoundingClientRect().bottom < sc.getBoundingClientRect().top + sc.clientHeight * .5; }
    function vis(vid, k) { var r = sc.querySelector('.v[data-vid="' + vid + '"]'); if (!r) return false; var b = r.getBoundingClientRect(), s = sc.getBoundingClientRect(); return b.top < s.top + s.height * (k || .7) && b.bottom > s.top; }
    var bub0 = document.getElementById('gbub'); if (bub0) bub0.classList.add('wait');  // зацепка — не на обложке и заголовке: ждёт, пока её стих окажется в видимой части текста
    function bubClose() { var b = document.getElementById('gbub'); if (!b) return; b.classList.add('out'); ui.gHookOff[st ? st.block.stepId : ''] = 1; setTimeout(function () { b.remove(); }, 300); }
    if (bub0) hintAdd(function () {
      var b = document.getElementById('gbub'); if (!b) return true;
      var r = sc.querySelector('.v[data-vid="' + (st && st.before) + '"]') || sc.querySelector('.v'), s = sc.getBoundingClientRect();
      if (!r) return true; var rb = r.getBoundingClientRect(); if (rb.top > s.top + s.height * .5 || rb.bottom < s.top + 110) return false;
      b.classList.remove('wait'); y0 = sc.scrollTop; setTimeout(bubClose, 9000); return true;
    });
    function chipCover() { var c = document.getElementById('gchip'); if (c) c.classList.toggle('cov', sc.scrollTop < 120); }
    chipCover();
    sc.addEventListener('scroll', function () {
      chipCover(); if (hintQ.length) hintPump();
      var bub = document.getElementById('gbub'); if (bub && !bub.classList.contains('wait') && Math.abs(sc.scrollTop - y0) > 160) bubClose();
      if (st && sm) { var a = sc.querySelector('.v[data-vid="' + st.before + '"]'), z = sc.querySelector('.v[data-vid="' + sm.after + '"]'), pr = document.getElementById('gprog'); if (a && z && pr) { var p = (sc.scrollTop + sc.clientHeight * .6 - a.offsetTop) / Math.max(1, z.offsetTop - a.offsetTop); pr.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; } }
      if (hintOk && !gHintDone[hint.formatId] && !hintBusy() && !document.getElementById('gbub') && st.block.n > 1 && vis(hint.verseId, .6)) { gHintDone[hint.formatId] = 1; gHint(hint); }
      pqEnd();
      if (ctx.mode === 'step' && sm && Date.now() > (ui.gJump || 0) && reached(sm.after)) gStepEnd(n);
      if (gPill && Math.abs(sc.scrollTop - (gPill.y || (gPill.y = sc.scrollTop))) > 1400) { gPillOff(); gPill = null; }
    }, { passive: true });
  }
  var gHintDone = {};

  /* --- конец главы (E2 / S3n): блок пути на фоне читалки --- */
  function gEnd(n) {
    var f = gz('chapter.footer', gCtx(n)).filter(function (x) { return (x.block || {}).type === 'guidePath'; })[0]; if (!f) return '';
    var b = f.block, read = H.isRead(n), segs = '';
    for (var i = 1; i <= b.path.total; i++) segs += '<i class="' + (H.isRead(i) ? 'on' : i === n ? 'now' : '') + '"></i>';
    var h = '<section class="gend" id="end"><div class="gh"><span class="ok' + (read ? ' on' : '') + '">' + I('check', 18, 'currentColor', 2.6) + '</span><span><h2 data-done="Ин ' + n + ' пройдена">' + (read ? 'Ин ' + n + ' пройдена' : 'Ин ' + n) + '</h2>' + (b.title ? '<span class="meta">' + esc(b.title) + '</span>' : '') + '</span></div>' +
      '<div class="gseg">' + segs + '</div><span class="meta gpl">' + gCnt() + '</span>';
    if (b.empty || !(b.events || []).length) h += '<p class="meta gempty">События этой главы появятся позже</p>';
    else h += '<div class="grail">' + b.events.map(function (e) {
      var ppl = H.on('bsa.dossier') ? (e.people || []).filter(function (p) { return ent(p).type === 'person'; }) : [];
      return '<div class="gnode ' + (read || e.state === 'done' ? 'done' : '') + '"><span class="gdot">' + (read || e.state === 'done' ? I('check', 11, 'currentColor', 3.4) : '') + '</span><span class="x"><b>' + esc(e.title) + '</b>' + (e.key ? '<button class="gkey" data-act="goverse" data-id="' + e.key.ref + '"><i>«' + esc(e.key.text) + '»</i> ' + esc(gref(e.key.ref)) + '</button>' : '') + '</span>' + (ppl.length ? '<span class="stack sm">' + ppl.slice(0, 3).map(function (p) { return avatarOf(p, 's28'); }).join('') + '</span>' : '') + '</div>';
    }).join('') + '</div>';
    if (b.truth) h += '<p class="gtline">' + TRUTH(16, '#B8E026') + 'Открылась истина ' + (b.truth.n || '') + (b.truth.line ? ' · ' + esc(b.truth.line) : '') + '</p>';
    return h + '<button class="gto" data-act="g" data-g="plan">' + esc(b.label || 'К плану') + ' ›</button></section>';
  }

  /* --- План · Знакомство с Евангелием (S2b/S2c, A5) --- */
  function gTop(title, right) { return '<div class="gtop" style="padding-left:72px;padding-top:0;min-height:44px"><b>' + esc(title) + '</b>' + (right || '') + '</div>'; }
  function gMenuBtn() { return '<button class="gib" data-act="g" data-g="menu" aria-label="Ещё"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg></button>'; }
  function pageGuide(prm) {
    prm = prm || {};
    if (prm.page === 'chronicle') return pageGChron();
    if (prm.page === 'churches') return pageGChurches();
    if (prm.page === 'scene') return pageGScene(prm.scene || 'onboard');
    gReset(); var p = gPlan(); if (!p) return titled('Путеводитель', '<div class="empty">Включите формат «Путеводитель» в Мастерской</div>');
    if (!p.onboarded && !p.started) return pageGScene('onboard');  // анкета — только пока Путеводитель не начат
    var here = (p.here && p.here.chapter) || 1, cn = Math.max(1, Math.min(LAST, ui.planCh || here)), c = p.chapters[cn - 1], cur = cn === here;
    var body = '<div class="gplan">' + '<div class="gtop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><b>' + esc(p.plan.title) + '</b><button class="gib s" data-act="g" data-g="chron" aria-label="Хроника"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M18 7v12a2 2 0 0 1-2 2H8" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>' + gMenuBtn() + '</div>';
    body += '<div class="gareas" role="img" aria-label="План: ты на ' + here + '-й главе">' + p.areas.map(function (a) {
      var mine = a.state === 'done' || a.state === 'current', nextA = a.state === 'open', d = '';
      for (var k = a.from; k <= a.to; k++) d += '<i class="' + (H.isRead(k) ? 'r' : k === here ? 'c' : '') + '"></i>';
      return '<button class="ga ' + (mine ? 'mine' : nextA ? 'next' : 'fog') + (a.state === 'current' ? ' cur' : '') + '" style="flex:' + (a.to - a.from + 1) + '" data-act="g" data-g="pch" data-id="' + a.from + '"><span class="bx">' + d + '</span><span class="nm">' + esc(mine || a.reveal ? a.title : '···') + '</span></button>';
    }).join('') + '<span class="ga soon" style="flex:2.2"><span class="bx"></span><span class="nm">скоро</span></span></div>';
    var nx = p.next;  // карусель глав: листается, соседние карточки видны с краёв, точки — по главам
    body += '<p class="meta gcnt" style="margin:8px 20px 0">' + gCnt() + '</p><div class="gstage" id="gcar" data-start="' + (cn - 1) + '">' + p.chapters.map(function (c, i) { var cn = i + 1, cur = cn === here, steps = c.steps || []; return '<div class="gcw" data-ch="' + cn + '"><div class="gccard"><span class="corner"></span><span class="glab">Глава ' + cn + ' · Ин ' + cn + '</span><b class="gtt">' + esc(c.title || 'Глава ' + cn) + '</b>' +
      ((c.events || []).length ? gEvList(c.events.map(function (e) { return Object.assign({}, e, { state: e.state === 'current' ? 'current' : e.state }); })) : '<p class="meta" style="color:#4A5A61;margin:0">События этой главы появятся позже</p>') + '<span style="margin-top:auto"></span>' +
      (cur && nx ? '<button class="gcta" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">' + esc(nx.cta || 'Продолжить') + ': ' + esc(nx.title) + ' <span>· ~' + nx.minutes + ' мин</span></button>' : '<button class="gcta ghost" data-act="read" data-ch="' + cn + '">' + (c.state === 'done' ? 'Перечитать Ин ' + cn : 'Читать Ин ' + cn) + '</button>') + '</div>' +
      (c.thought ? '<button class="gmasb" data-act="g" data-g="thought" data-id="' + cn + '" aria-label="Мысль маскота о главе">' + MASCOT(72, 'joy') + (cur ? '<i></i>' : '') + '</button>' : '') + '</div>'; }).join('') + '</div><div class="hdots gdots" id="gdots" aria-hidden="true">' + p.chapters.map(function (x, i) { return '<i class="' + (i === cn - 1 ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    var t = p.truths;
    body += '<div class="gtruths"><span class="cells">' + t.items.map(function (x) { return '<span class="' + (x.open ? 'on' : '') + '">' + (x.open ? TRUTH(22, '#19252A') : LOCK) + '</span>'; }).join('') + '</span><span class="t"><b>Истины · ' + t.open + ' из ' + t.total + '</b><span>Откроются сами по ходу чтения — где именно, секрет.</span></span></div>';
    if (p.draft) body += '<p class="gdraft">Тексты — черновик</p>';
    return '<div class="screen">' + body + '</div></div>';
  }
  function gAfterPlan() {
    var p = gPlan(); if (!p) return;
    var pt = (p.pendingTruths || [])[0]; if (pt && !ui.gTruthSeen[pt.id]) { ui.gTruthSeen[pt.id] = 1; gMoment(gTruthHtml(pt, p.truths.items, 'read')); gcmd('seen', { kind: 'scene', id: pt.id }); gReset(); }
    else if (p.mascot && p.mascot.text && !ui.gWelcome) { ui.gWelcome = 1; gThought({ text: p.mascot.text, refs: p.mascot.refs }, 'О плане'); }
  }
  function gThought(t, label) {
    var d = gMoment('<div class="gmc glass"><span class="glab">' + esc(label || 'О главе целиком') + '</span><p class="gth big">' + gTextPlain(t) + '</p><div class="two"><button class="btn" data-act="g" data-g="mclose">Понятно</button></div></div>');
    d.classList.add('soft');
  }

  /* --- Хроника (H1): ответы скрыты, только найденные факты --- */
  function pageGChron() {
    var c = gpage({ page: 'chronicle' }); if (!c) return titled('Хроника', '');
    var body = gTop('Хроника', gMenuBtn()), t = c.truths;
    body += '<div class="gtruths top"><span class="cells">' + t.items.map(function (x) { return '<span class="' + (x.open ? 'on' : '') + '">' + (x.open ? TRUTH(22, '#19252A') : LOCK) + '</span>'; }).join('') + '</span><span class="t"><b>Истины · ' + t.open + ' из ' + t.total + '</b><span>' + esc(t.items.filter(function (x) { return x.open; }).map(function (x) { return x.line; }).join(' · ') || 'Пока закрыты') + '</span></span></div>';
    var chs = c.chapters || [];
    if (!chs.length) body += '<div class="empty">Здесь появятся события, когда пройдёшь первый шаг</div>';
    body += '<div class="grail chron">' + chs.map(function (ch) {
      return '<div class="gchap"><span class="c">' + ch.chapter + '</span><b>' + esc(ch.title || 'Глава ' + ch.chapter) + '</b></div>' + ch.events.map(function (e) {
        var ppl = H.on('bsa.dossier') ? (e.people || []).filter(function (p) { return ent(p).type === 'person'; }) : [];
        return '<div class="gnode done"><span class="gdot">' + I('check', 11, 'currentColor', 3.4) + '</span><span class="x"><b>' + esc(e.title) + '</b><span class="meta">' + esc(e.label) + (e.place && H.on('bsa.map') ? ' · ' + esc(ent(e.place).name) : '') + '</span>' +
          (e.thought ? '<p class="gcth">' + gTextPlain(e.thought) + '</p>' : '') +
          (e.answer ? '<button class="gansb" data-act="g" data-g="ansshow">Твой ответ · показать</button><span class="gansv" hidden>«' + esc(e.answer.text || e.answer.label) + '»</span>' : '') +
          ((e.facts || []).length ? '<span class="gfcs">' + e.facts.map(function (f) { return '<button class="gfc dark" data-act="g" data-g="factsheet" data-id="' + esc(f.factId) + '"><i></i>' + esc(f.title) + '</button>'; }).join('') + '</span>' : '') +
          (ppl.length ? '<span class="stack sm">' + ppl.slice(0, 4).map(function (p) { return avatarOf(p, 's28'); }).join('') + '</span>' : '') + '</span></div>';
      }).join('');
    }).join('') + '</div>';
    return shell('<div style="padding-top:44px">' + body + '</div>');
  }
  function gFactSheet(fid) {
    var f = null; for (var c = 1; c <= LAST && !f; c++) gMarks(c).forEach(function (g) { if (!f && g.mark.id === fid) f = g; });
    if (!f) { var ch = gpage({ page: 'chronicle' }); (ch && ch.chapters || []).forEach(function (x) { x.events.forEach(function (e) { (e.facts || []).forEach(function (y) { if (y.factId === fid) f = { verseId: y.ref, mark: { title: y.title, body: [y.short] } }; }); }); }); }
    if (!f) return;
    openSheet('<div class="pad"><span class="mono">Факт · ' + esc(ref(f.verseId)) + '</span><h2 style="font-size:22px">' + esc(f.mark.title) + '</h2>' + (f.mark.body || []).map(function (p) { return '<p class="desc">' + esc(p) + '</p>'; }).join('') + (srcRefs(f.mark.sources) ? '<p class="meta">Источники: ' + esc(srcRefs(f.mark.sources)) + '</p>' : '') + '<button class="btn w" data-act="goverse" data-id="' + f.verseId + '">Читать ' + esc(ref(f.verseId)) + '</button></div>', { label: f.mark.title });
  }

  /* --- Вход (Q6/Q7), финал (F4), после выбора (G13), церкви (G14): «выбор картами» --- */
  function pageGScene(scene) {
    var s = gpage({ page: 'scene', scene: scene }); if (!s) return titled('Путеводитель', '');
    if (scene === 'onboard') {
      var o = ui.gOnb || (ui.gOnb = { i: 0, a: {} }), q = s.questions[o.i], pk = o.a[q.key], pick = q.multi ? (pk && pk.length ? pk[0] : null) : pk;
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="g" data-g="onbback" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="gdots">' + s.questions.map(function (x, i) { return '<i class="' + (i <= o.i ? 'on' : '') + '"></i>'; }).join('') + '</span><button class="glink" data-act="g" data-g="onbskip">Пропустить всё</button></div>' +
        '<div class="gsc"><span class="gbig">' + MASCOT(112, pick ? 'joy' : 'calm') + '</span><div class="gsay"><b>' + esc(q.question) + '</b><span>' + esc(pick ? q.reply[pick] : q.subtitle) + '</span></div>' +
        '<div class="gcards">' + q.cards.map(function (c) { var on = q.multi ? pk && pk.indexOf(c.id) >= 0 : pick === c.id; return '<button class="gcardo' + (on ? ' on' : '') + '" data-act="g" data-g="onbpick" data-id="' + esc(c.id) + '" aria-pressed="' + !!on + '">' + esc(c.label) + '</button>'; }).join('') + '</div></div>' +
        '<div class="gbtm fixed"><button class="btn w"' + (pick ? '' : ' disabled') + ' data-act="g" data-g="onbnext">' + (o.i < s.questions.length - 1 ? 'Далее' : 'Начнём') + '</button></div>' + (s.draft ? '<p class="gdraft abs">Тексты — черновик</p>' : '') + '</div>';
    }
    if (scene === 'finale') {
      var ch = s.chosen;
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span></span></div>' +
        '<div class="gsc"><span class="gbig">' + MASCOT(112, 'calm') + '</span><div class="gsay"><span class="gverse">«' + esc(s.verse.text) + '»<i>' + esc(ref(s.verse.id)) + '</i></span><b>' + gTextPlain(s.text) + '</b></div>' +
        '<div class="gmcs">' + s.options.map(function (c) { return '<button class="gmco' + (ch === c.id ? ' on' : '') + '" data-act="g" data-g="finpick" data-id="' + esc(c.id) + '">' + esc(c.label) + '</button>'; }).join('') + '</div></div>' + (s.draft ? '<p class="gdraft abs">Тексты — черновик</p>' : '') + '</div>';
    }
    if (scene === 'after') {
      var c2 = s.content || {};
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span></span></div>' +
        '<div class="gsc"><span class="gbig">' + MASCOT(112, 'joy') + '</span><div class="gsay"><b>' + esc(c2.title || '') + '</b><span>' + esc(c2.line || '') + '</span>' + (c2.prayer ? '<p class="gprayer">' + esc(c2.prayer) + '</p>' : '') + '</div>' +
        '<div class="gmcs">' + (s.actions || []).map(function (a, i) { return '<button class="gmco' + (i ? '' : ' main') + '" data-act="open" data-open="' + esc(a.open) + '" data-params="' + esc(JSON.stringify(a.params || {})) + '">' + esc(a.label) + '</button>'; }).join('') + '</div></div>' + (s.draft ? '<p class="gdraft abs">Тексты — черновик</p>' : '') + '</div>';
    }
    return titled('Путеводитель', '');
  }
  function pageGChurches() {
    var q = ui.gCity || '', s = gpage({ page: 'churches', query: q }) || {};
    var body = gTop('Церкви рядом') + '<div class="search" style="padding-top:8px"><label>' + I('search', 20, 'currentColor', 2) + '<input id="gcity" type="search" placeholder="Город" value="' + esc(q) + '" aria-label="Город"></label></div>';
    if (q && (s.results || []).length) body += '<div class="elist">' + s.results.map(function (r) { return '<div class="erow" style="align-items:flex-start"><span class="av s40" style="background:var(--surface-2)">' + I('pin', 18, 'var(--m-place)') + '</span><span class="t"><b>' + esc(r.name) + '</b><span>' + esc(r.address) + '</span>' + (r.contacts || []).map(function (c) { return '<span>' + esc(c.value) + '</span>'; }).join('') + '</span></div>'; }).join('') + '</div>';
    else if (q) body += '<div class="empty">' + esc((s.empty && s.empty.line) || 'Пока не нашли церковь в этом городе') + '<button class="btn sm" data-act="toast" data-msg="Напишите нам — поможем найти">Напиши нам</button></div>';
    else body += '<div class="chips" style="margin:16px">' + (s.cities || []).map(function (c) { return '<button class="tag" data-act="g" data-g="city" data-id="' + esc(c.split(',')[0]) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
    if (s.stub) body += '<p class="gdraft">Список — пример, не настоящие адреса</p>';
    return shell('<div style="padding-top:44px">' + body + '</div>');
  }
  function gMenu() {
    var p = gPlan() || {}, th = p.themes || {};
    openSheet('<div class="pad"><h2 style="font-size:22px">План</h2><span class="mono">Тема вопросов</span>' + ((p.likes || []).length > 1 ? '<p class="meta">Выбрано: ' + esc(p.likes.map(function (k) { return th[k]; }).join(' · ')) + '. Вопросы подбираются по первой теме.</p>' : '') + '<div class="chips">' + Object.keys(th).map(function (k) { return '<button class="tag' + (p.theme && p.theme.id === k ? ' on' : '') + '" data-act="g" data-g="theme" data-id="' + k + '">' + esc(th[k]) + '</button>'; }).join('') + '</div>' +
      '<button class="setrow" data-act="g" data-g="clear">Удалить мои ответы</button><button class="setrow" data-act="g" data-g="restart" style="color:var(--meta)">Начать план заново</button></div>', { label: 'План' });
  }
  function guideAct(g, t) {
    var id = t.dataset.id;
    switch (g) {
      case 'q': case 'f': if (gOpenNow && gOpenNow.id === id) gCloseCloud(); else gOpenCloud(g, id, t.dataset.v); break;
      case 'close': gCloseCloud(); break;
      case 'own': var w = t.parentNode.querySelector('.gown'); if (w) { w.hidden = false; t.hidden = true; w.querySelector('textarea').focus(); } break;
      case 'ans':
        var txt = t.dataset.o === 'own' ? (t.parentNode.querySelector('textarea') || {}).value : null;
        if (t.dataset.o === 'own' && !(txt || '').trim()) return;
        gcmd('answer', { questionId: id, option: t.dataset.o, text: txt || undefined }); gMarkCache = {};
        var cl = app.querySelector('.gcl'), m = gMarkBy(id, gOpenNow.vid); if (cl && m) { cl.innerHTML = gQuestionHtml(m); }
        break;
      case 'ref': if (gOpenNow) { gPillOn(); gCloseCloud(true); scrollToVerse(t.dataset.v, true); } break;
      case 'back': var pp = gPill; gPillOff(); gPill = null; if (pp) { scrollToVerse(pp.vid, true); setTimeout(function () { gOpenCloud(pp.kind, pp.id, pp.vid, true); }, 380); } break;
      case 'hint': var c = document.getElementById('gchip'), h = c && c._hint; if (h) openTarget(h.open, h.params); break;
      case 'plan': closeSheet(true); var mo = app.querySelector('.gmo'); if (mo) mo.remove(); gReset(); ui.planCh = 0; if (gTopItem() && gTopItem().id === 'research' && !(gTopItem().params || {}).page) render(); else { ui.stack.push({ id: 'research', params: {} }); render(); } break;
      case 'truthnext': if (gSum) gMoment(gSummary(gSum)); else { var mo2 = app.querySelector('.gmo'); if (mo2) mo2.remove(); } break;
      case 'pqclose': var pq = app.querySelector('.gpq'); if (pq) pq.remove(); break;
      case 'mclose': var mo3= app.querySelector('.gmo'); if (mo3) mo3.remove(); break;
      case 'chron': gCloseCloud(); closeSheet(true); ui.stack.push({ id: 'research', params: { page: 'chronicle' } }); render(); break;
      case 'scene': var mo4 = app.querySelector('.gmo'); if (mo4) mo4.remove(); ui.stack.push({ id: 'research', params: { page: 'scene', scene: id } }); render(); break;
      case 'factsheet': gFactSheet(id); break;
      case 'pch': ui.planCh = +id; render(); break;
      case 'thought': var pl = gPlan(); gThought(pl.chapters[+id - 1].thought); break;
      case 'menu': gMenu(); break;
      case 'theme': gcmd('setTheme', { like: id }); gReset(); closeSheet(); toast('Тема вопросов изменена'); break;
      case 'clear': gcmd('clearAnswers'); gReset(); closeSheet(); toast('Ответы удалены с устройства'); render(); break;
      case 'restart': gcmd('restart'); gReset(); ui.gShown = {}; ui.gOnb = null; closeSheet(); render(); break;
      case 'ansshow': var v = t.nextElementSibling; if (v) { v.hidden = !v.hidden; t.textContent = v.hidden ? 'Твой ответ · показать' : 'Твой ответ · скрыть'; } break;
      case 'onbpick': var oq = gpage({ page: 'scene', scene: 'onboard' }).questions[ui.gOnb.i], oa = ui.gOnb.a; if (oq.multi) { var ol = oa[oq.key] || []; oa[oq.key] = ol.indexOf(id) >= 0 ? ol.filter(function (k) { return k !== id; }) : ol.concat(id); } else oa[oq.key] = id; render(); break;
      case 'onbnext': var sq2 = gpage({ page: 'scene', scene: 'onboard' }); if (ui.gOnb.i < sq2.questions.length - 1) { ui.gOnb.i++; render(); } else { var oan = ui.gOnb.a; gcmd('onboard', { answers: { like: (oan.like || [])[0], likes: oan.like || [] } }); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); } break;
      case 'onbback': if (ui.gOnb && ui.gOnb.i > 0) { ui.gOnb.i--; render(); } else { ui.gOnb = null; ui.stack.pop(); render(); } break;
      case 'onbskip': gcmd('skipOnboard'); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); break;
      case 'finpick': gcmd('choose', { choice: id }); ui.stack[ui.stack.length - 1] = { id: 'research', params: { page: 'scene', scene: 'after' } }; render(); break;
      case 'city': ui.gCity = id; render(); break;
      case 'plbook': ui.plBook = !ui.plBook; render(); break;
      case 'plsrc': plSrcSheet(); break;
      case 'plsrcset': ui.plSrc = id; ui.plFi = 0; closeSheet(); render(); break;
      case 'plcat': ui.plCat = id; ui.plFi = 0; render(); break;
      case 'plfi': ui.plFi = +id; render(); break;
    }
  }
  function gTopItem() { return ui.stack[ui.stack.length - 1]; }
  ui.gHookOff = {}; ui.gShown = {}; ui.gTruthSeen = {};

  /* ---------- Путеводитель ---------- */
  var TOUR = [
    { t: 'Встреча', d: 'Пять шагов: текст, нажатие, форматы, вместе, выбор.', say: 'Приложение начинается с главного: текст Библии неизменен, а всё остальное — форматы, как приложения в телефоне, рядом с ним.', run: function () { ui.onboarded = false; onb = 0; go('home'); } },
    { t: 'Глава с обложкой', d: 'Иоанн 4: иллюстрация и лента форматов.', say: 'Каждая глава начинается с иллюстрации. Под ней лента форматов: люди, места, события главы — и всё, что ещё подключено.', run: function () { enable(['bsa.illustrations', 'bsa.map', 'bsa.dossier']); goRead(4); } },
    { t: 'Человек из текста', d: 'Нажатие на имя — превью.', say: 'Имена подчёркнуты. Нажимаем — и видим, кто это: семья, библейские связи, хроника по прочитанному, без забегания вперёд.', run: function () { enable(['bsa.dossier']); goRead(4, 'JHN.4.9'); setTimeout(function () { openPerson('person:samaritan-woman', 'JHN.4.9'); }, 400); } },
    { t: 'Маршрут', d: 'Из Иудеи в Галилею.', say: 'Значок пути на поле показывает, откуда и куда шёл Иисус.', run: function () { enable(['bsa.map']); goRead(4, 'JHN.4.3'); setTimeout(function () { var r = (ROUTES['JHN.4.3'] || [])[0]; if (r) openRoute(r.id); }, 400); } },
    { t: 'Вопрос на полях', d: 'Сова спрашивает, ответ с источниками.', say: 'Исследование задаёт вопрос к трудному месту. Ответ — сразу в тексте, с источниками.', run: function () { enable(['bsa.map', 'bsa.dossier', 'bsa.research']); goRead(4, 'JHN.4.9'); setTimeout(function () { openAsk('samaritan-water', 'JHN.4.9'); }, 500); } },
    { t: 'Конец главы', d: 'Итог и превью следующей главы.', say: 'В конце — тихий итог и приглашение в следующую главу.', run: function () { goRead(4); setTimeout(function () { var sc = document.getElementById('rscroll'), e = document.getElementById('end'); if (sc && e) sc.scrollTo({ top: e.offsetTop - 120, behavior: 'smooth' }); }, 300); } },
    { t: 'Главная', d: 'Продолжить и 20 форматов.', say: 'Сверху — продолжение чтения с закладки. Ниже все форматы: живые, идеи сообщества и пустые места под новые. Это экосистема, а не одна читалка.', run: function () { go('home'); } },
    { t: 'Мастерская', d: 'Каталог: сборки, новое, авторы.', say: 'Всё дополнительное — форматы. Их включают и выключают, а новые приходят от сообщества.', run: function () { ui.wsTab = 'shop'; go('workshop'); } },
    { t: 'Установка формата', d: 'Страница формата и кнопка установки.', say: 'У каждого формата своя страница: что он делает, кто автор. Установил — и он появился в ленте главы и на главной.', run: function () { ui.tab = 'workshop'; ui.stack = [{ id: 'format', params: { id: 'bsa.research' } }]; render(); } },
    { t: 'Карта и персонажи вместе', d: 'События и участники.', say: 'Форматы усиливают друг друга: на карте видны события и их участники.', run: function () { enable(['bsa.map', 'bsa.dossier']); ui.stack = [{ id: 'map', params: { id: 'jhn-4-samaritan' } }]; var ev = (ENT.events || []).filter(function (e) { return e.ref.indexOf('JHN.4.') === 0; })[0]; if (ev) ui.stack[0].params.id = ev.id; render(); } },
    { t: 'Игровой режим', d: 'Открывается после всей книги.', say: 'Прочитал Евангелие — открывается игра по мотивам. Для показа отмечу книгу прочитанной.', run: function () { enable(['bsa.dossier', 'bsa.game']); BSA.demo.readAll(); ui.stack = [{ id: 'game', params: {} }]; render(); } }
  ];
  function enable(ids) { ids.forEach(function (id) { if (!H.status(id).wanted) setFormat(id, true); }); }
  function go(tab) { closeSheet(true); ui.stack = []; tabBack = jumpBack = null; ui.tab = tab; saveUi(); render(); }
  function runStep(i) { ui.step = i; if (i > 0) ui.onboarded = true; TOUR[i].run(); renderPresenter(); }
  function renderPresenter() {
    var s = TOUR[ui.step];
    if (presenter) presenter.innerHTML = '<div class="p-head"><img src="assets/brand/logo-mark.webp" alt="BSA"><span><b>Путеводитель</b><small>ПОКАЗ BSA · 5 МИНУТ</small></span></div><div class="p-list">' + TOUR.map(function (x, i) { return '<button class="p-step' + (ui.step === i ? ' on' : '') + '" data-act="step" data-id="' + i + '"><span class="n">' + (i + 1) + '</span><span><b>' + x.t + '</b><span>' + x.d + '</span></span></button>'; }).join('') + '</div>' +
      '<div class="p-say"><b>' + (s ? 'ЧТО СКАЗАТЬ' : 'КАК ПОКАЗЫВАТЬ') + '</b>' + esc(s ? s.say : 'Нажимайте шаги по порядку — приложение само откроет нужный экран. Дальше можно трогать телефон руками.') + '</div>' +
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
    switch (a) {
      case 'g': guideAct(t.dataset.g, t); break;
      case 'tab': closeSheet(true); closeAsk(true); ui.stack = []; tabBack = jumpBack = null; ui.tab = id; saveUi(); render(); break;
      case 'back': ui.stack.pop(); render(); break;
      case 'libf': lib.f[lib.fid] = id; libRefresh(); break;
      case 'read': if (+t.dataset.ch >= 1 && +t.dataset.ch <= LAST) { var rn = +t.dataset.ch, rb = ui.bm; goRead(rn, null, rb && rb.ch !== rn && rb.v > 1 && !H.isRead(rb.ch) ? 2 : undefined); } break;
      case 'door': openDoor(+t.dataset.ch); break;
      case 'bmback': var bb = ui.bm; if (bb) goRead(bb.ch, bb.v > 1 ? 'JHN.' + bb.ch + '.' + bb.v : null); break;
      case 'continue': var bm =ui.bm || { ch: 1, v: 1 }; goRead(bm.ch, bm.v > 1 ? 'JHN.' + bm.ch + '.' + bm.v : null); ui.eng = bm.ch; break;
      case 'chtab': ui.chTab = id; render(); if (id !== 'text') { var sc3 = document.getElementById('rscroll'), hd = app.querySelector('.rib'); if (sc3 && hd) sc3.scrollTop += hd.getBoundingClientRect().top - sc3.getBoundingClientRect().top - 72; } break;
      case 'chpick': closeSheet(true); closeAsk(true); ui.stack.push({ id: 'biblib', params: {} }); render(); break;
      case 'blt': ui.libT = ui.libT === id ? '' : id; render(); break;
      case 'blb': ui.libB = ui.libB === id ? '' : id; render(); break;
      case 'bpv': openChPreview(+t.dataset.ch); break;
      case 'aa': openAa(); break;
      case 'fs': ui.fs = +id; saveUi(); render(); openAa(); break;
      case 'theme': ui.theme = id; saveUi(); render(); openAa(); break;
      case 'marks': ui.marks = !ui.marks; saveUi(); render(); openAa(); break;
      case 'viewer': openViewer(); break;
      case 'vclose': closeViewer(); break;
      case 'vnext': if (viewer) viewer.next(1); break;
      case 'vimg': shareImg(); break;
      case 'vcopy': case 'vshare': var vt = verseQuote(t.dataset.vid); if (t.dataset.act === 'vshare') { if (navigator.share) { navigator.share({ text: vt }).catch(function () {}); break; } } copyText(vt); toast('Скопировано'); break;
      case 'ent': remQ(); closeAsk(true); if (t.classList.contains('e')) t.classList.add('on'); var row = t.closest('.v'); openEntity(id, row ? row.dataset.vid : null); break;
      case 'alltags': var b = personBlock(id) || {}, box = document.getElementById('alltags'); if (box) box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px"><b style="font:700 15px var(--f)">Все теги <span class="meta">' + b.tags.length + '</span></b><button class="meta" data-act="tagsclose">Свернуть</button></div><div class="tags">' + b.tags.map(function (x) { return '<span class="tag" style="background:var(--surface-2)">' + esc(x) + '</span>'; }).join('') + '</div>'; break;
      case 'tagsclose': var bx = document.getElementById('alltags'); if (bx) bx.innerHTML = ''; break;
      case 'route': closeAsk(true); openRoute(id); break;
      case 'ask': if (ask && ask.fid === id) closeAsk(true); else openAsk(id, t.dataset.v); break;
      case 'askgo': if (ask) { var s0 = H.sparks(); if (!ask.was) BSA.discoveries.report({ formatId: 'bsa.research', kind: 'fact', id: ask.fid }); ask.gained = H.sparks() - s0; ask.stage = 'a'; drawAsk(); } break;
      case 'askclose': closeAsk(true); break;
      case 'askdone': askDone(); break;
      case 'srctoggle': if (ask) { ask.stage = ask.stage === 's' ? 'a' : 's'; drawAsk(); } break;
      case 'src': if (ask) { ask.stage = 'x'; ask.src = +id; drawAsk(); } break;
      case 'srcback': if (ask) { ask.stage = 's'; drawAsk(); } break;
      case 'srcgo': askDone(); goRead(chOf(id), id, 1); break;
      case 'sclose': closeSheet(); break;
      case 'goverse': remQ(); closeSheet(true); goRead(chOf(id), id, 1); break;
      case 'page': closeSheet(true); closeAsk(true); ui.stack.push({ id: id, params: { id: t.dataset.p } }); render(); break;
      case 'open': var prm = null; try { prm = JSON.parse(t.dataset.params || '{}'); } catch (x) {} openTarget(t.dataset.open, prm); break;
      case 'mapev': ui.stack[ui.stack.length - 1].params = { id: id }; render(); break;
      case 'sqex': sq = id; render(); setTimeout(function () { var i = document.getElementById('sq'); if (i) { i.focus(); i.setSelectionRange(sq.length, sq.length); } }, 50); break;
      case 'search': sq = ''; ui.stack.push({ id: 'search', params: {} }); render(); setTimeout(function () { var i = document.getElementById('sq'); if (i) i.focus(); }, 50); break;
      case 'findday': goRead(chOf(t.dataset.v), t.dataset.v, 1); setTimeout(function () { openAsk(id, t.dataset.v); }, 450); break;
      case 'fmtopen': ui.stack.push({ id: FMT[id].page === 'research' ? 'research' : 'format', params: { id: id } }); if (id === 'bsa.game') ui.stack[ui.stack.length - 1] = { id: 'game', params: {} }; render(); break;
      case 'kv': var kvr = t.closest('.v'); if (kvr) t.setAttribute('aria-expanded', kvr.classList.toggle('kvo')); break;
      case 'kvgo': ui.stack = []; goRead(1, 'JHN.1.14'); break;
      case 'fmtlib': ui.stack.push({ id: 'lib', params: { id: id } }); render(); break;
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
      case 'lswitch': fToggle(id); render(); openLayers(); break;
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
        scr.classList.toggle('clean', !ui.marks); scr.innerHTML = CH[ui.ch].verses.map(function (v) { return verseRow(v); }).join('');
        mk.outerHTML = marksBtn();
        var ch0 = app.querySelector('.gchip'); if (ch0) ch0.remove();
        if (G() && ui.marks && ui.chTab === 'text') { var scn = scr.closest('.screen'); if (scn) scn.insertAdjacentHTML('beforeend', gChipHtml(ui.ch)); }
      })(); break;
      case 'lmarks': ui.marks = !ui.marks; saveUi(); render(); openLayers(); break;
      case 'lswitch2': setFormat(id, true); render(); toast(id === 'bsa.keyverses' ? 'Включено: откройте главу и найдите ключевые стихи' : 'Формат добавлен'); break;
      case 'packadd': PACKS.filter(function (p) { return p.id === id; })[0].items.forEach(function (k) { if (k.indexOf('bsa.') === 0 && !H.status(k).wanted) setFormat(k, true); }); render(); toast('Сборка добавлена. В полной версии: подключение идей-форматов.'); break;
      case 'jmode': if (id === 'top') { var fr = app.querySelector('iframe.jlv.bg'); if (fr) { fr.dataset.view = fr.dataset.view === 'all' ? 'full' : 'all'; t.classList.toggle('on', fr.dataset.view === 'all'); jPost(fr); } } else { ui.jMode = id; render(); } break;
      case 'lgopen': var lh = (ui.stack[ui.stack.length - 1].params || {}).id; ui.lgOpen = { hero: lh, cat: ui.lgOpen && ui.lgOpen.hero === lh && ui.lgOpen.cat === id ? null : id }; render(); break;
      case 'fcopen': var fh = (ui.stack[ui.stack.length - 1].params || {}).id; ui.fcOpen = { hero: fh, cat: ui.fcOpen && ui.fcOpen.hero === fh && ui.fcOpen.cat === id ? null : id }; render(); break;
      case 'famrow': var hero = (ui.stack[ui.stack.length - 1].params || {}).id; if (!ui.famOpen || ui.famOpen.hero !== hero) ui.famOpen = { hero: hero }; ui.famOpen[id] = !ui.famOpen[id]; render(); break;
      case 'jrow': ui.jOpen = ui.jOpen === id ? null : id; render(); break;
      case 'jnode': openJNode(id); break;
      case 'jgap': openJGap(+id); break;
      case 'jghost': openJGhost(id); break;
      case 'jall': ui.stack[ui.stack.length - 1].params = { all: 1 }; render(); break;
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
  });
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
    var id = ENT.entities[d.key] && placeBlock(d.key) ? d.key : 'map:' + d.key; if (isM(id)) MOBJ[d.key] = d.card || { name: d.name || d.key };
    openPlace(id, null, true);
  });
  // Панорама «Пути»: отдать journey по готовности (end — с главой), принять нажатия
  window.addEventListener('message', function (e) {
    var d = e.data || {}, fr = Array.prototype.filter.call(document.querySelectorAll('iframe.jpano'), function (f) { return f.contentWindow === e.source; })[0];
    if (!fr) return;
    if (d.type === 'bsa-panorama-ready') {
      var ch = +(/[?&]ch=(\d+)/.exec(fr.src) || [])[1] || 0, j = J(ch || null);
      if (j) e.source.postMessage({ type: 'bsa-journey', journey: JSON.parse(JSON.stringify(j)) }, '*');
      fr.classList.add('on'); return;
    }
    if (d.type !== 'bsa-journey-tap') return;
    var inPage = !fr.closest('#jend') && !fr.closest('.sheet');
    switch (d.kind) {
      case 'back': if (inPage) { ui.stack.pop(); render(); } break;
      case 'list': case 'other': closeSheet(true); ui.stack.push({ id: 'journey', params: { all: 1 } }); render(); break;
      case 'open': closeSheet(true); ui.stack.push({ id: 'journey', params: {} }); render(); break;
      case 'all': closeSheet(true); ui.stack.push({ id: 'journey', params: { wall: 1 } }); render(); break;
      case 'next': if (d.chapterId) goRead(chOf(d.chapterId)); break;
      case 'node': ui.jCh = J() ? J().last : ui.jCh; jColors = d.colors || null; if (d.other) openJGhost(d.node); else openJNode(d.node); break;
    }
  });
  // Карта пути: готовность кадра и нажатия на вехи, пятна тумана, силуэты
  window.addEventListener('message', function (e) {
    var d = e.data || {}, fr = Array.prototype.filter.call(app.querySelectorAll('iframe.jlv'), function (f) { return f.contentWindow === e.source; })[0];
    if (!fr) return;
    if (d.type === 'bsa-map-ready') fr.classList.add('on');
    if (d.type !== 'bsa-journey-tap') return;
    if (d.kind === 'node') openJNode(d.node); else if (d.kind === 'ghost') openJGhost(d.node);
    else if (d.kind === 'gap') openJGap(d.gap ? d.gap.from : d.chapter); else if (d.kind === 'checkpoint') { ui.jMode = 'list'; render(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (viewer) closeViewer(); else if (ask) closeAsk(true); else closeSheet(); } });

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
  window.BSA_UI = { render: function () { render(); }, ui: ui, runStep: runStep, openAsk: openAsk, openPerson: openPerson, openRoute: openRoute, openPlace: openPlace, openViewer: openViewer, goRead: goRead, openTarget: openTarget, gReset: function () { gReset(); }, openJNode: openJNode, openJGap: openJGap, openJGhost: openJGhost };
})();
