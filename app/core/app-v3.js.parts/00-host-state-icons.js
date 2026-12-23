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
  function saveUi() { try { localStorage.setItem(UI_KEY, JSON.stringify({ tab: ui.tab, ch: ui.ch, theme: ui.theme, fs: ui.fs, marks: ui.marks, onboarded: ui.onboarded, coached: ui.coached, styleHint: ui.styleHint, vHint: ui.vHint, fsv: ui.fsv, wsTab: ui.wsTab, authorDraft: ui.authorDraft, bm: ui.bm, pos: ui.pos, show: ui.show, gChipMode: ui.gChipMode })); } catch (e) {} }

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

