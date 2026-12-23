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
  if (!ui.bm || !(ui.bm.ch >= 1 && ui.bm.ch <= 21) || (ui.bm.v <= 1 && !BSA.state.readChapters.length)) ui.bm = { ch: 1, v: 1 };
  if (!(ui.ch >= 1 && ui.ch <= 21)) ui.ch = ui.bm.ch;
  if (!ui.pos || typeof ui.pos !== 'object') ui.pos = {};  // запомненный стих каждой главы
  ui.stack = []; ui.chTab = 'text'; ui.step = -1;
  if (ui.fsv !== 2) { ui.fs = 14; ui.fsv = 2; }
  function saveUi() { try { localStorage.setItem(UI_KEY, JSON.stringify({ tab: ui.tab, ch: ui.ch, theme: ui.theme, fs: ui.fs, marks: ui.marks, onboarded: ui.onboarded, coached: ui.coached, styleHint: ui.styleHint, vHint: ui.vHint, fsv: ui.fsv, wsTab: ui.wsTab, authorDraft: ui.authorDraft, want: ui.want, bm: ui.bm, pos: ui.pos, show: ui.show, gChipMode: ui.gChipMode })); } catch (e) {} }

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
  function segRing(n, cur, r, size, sw, onCol, offCol, allOn) {
    var c = 2 * Math.PI * r, gap = n > 1 ? 6 : 0, seg = c / n - gap, s = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true" style="position:absolute;inset:0">';
    for (var i = 0; i < n; i++) { var rot = -90 + i * 360 / n + (gap / 2) / c * 360, on = allOn ? i < cur : i === cur; s += '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (on ? onCol : offCol) + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + seg.toFixed(1) + ' ' + (c - seg).toFixed(1) + '" transform="rotate(' + rot.toFixed(1) + ' ' + size / 2 + ' ' + size / 2 + ')"/>'; }
    return s + '</svg>';
  }

  /* ---------- Форматы: данные для интерфейса ---------- */
  var OFFICIAL = ['bsa.illustrations', 'bsa.map', 'bsa.dossier', 'bsa.research', 'bsa.game'];
  var FMT = {
    'bsa.illustrations': { name: 'Иллюстрации', sub: function () { var b = ill(ui.ch); return b ? 'Стиль: ' + styleName(b) : 'Обложки глав'; }, icon: 'image', page: 'illustrations' },
    'bsa.map': { name: 'Карта', sub: function () { return 'Места и маршруты в тексте'; }, icon: 'map', thumb: 'assets/thumbs/map.svg', cover: 'assets/thumbs/map-cover.webp', page: 'map' },
    'bsa.dossier': { name: 'Персонажи', sub: function () { return 'Люди и их связи'; }, icon: 'person', thumb: 'assets/chars/jesus-christ.webp', page: 'dossier' },
    'bsa.research': { name: 'Путеводитель', sub: function () { var p = gPlan(); return p ? 'План · ' + H.readCount() + ' из ' + LAST : 'План чтения с маскотом'; }, icon: 'mascot', page: 'research' },
    'bsa.keyverses': { name: 'Ключевые стихи', sub: function () { return 'Главные стихи глав выделены в тексте'; }, icon: 'star', page: 'keyverses' },
    'bsa.game': { name: 'Заместитель Пилата', sub: function () { return 'Игра по Ин 18 · 16+'; }, icon: 'game', page: 'game', thumb: 'assets/thumbs/game.webp', cover: 'formats/game/assets/cover.webp' }
  };
  function fthumb(fid) { var f = FMT[fid], b = fid === 'bsa.illustrations' && ill(ui.ch); if (b && b.image) return '<img loading="lazy" decoding="async" src="' + b.image + '" alt="">'; if (f.icon === 'mascot') return MASCOT(40, 'calm'); if (f.thumb) return '<img loading="lazy" decoding="async" src="' + f.thumb + '" alt="">'; return I(f.icon, 24, 'var(--ink)'); }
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
    var src = (p && p.avatar) || (pl && (pl.avatar || pl.flat || pl.image)), bg = (p && (p.avatarBg || (p.color && p.color[0]))) || (e.type === 'place' ? '#23383F' : '#2E464E');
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
  /* ---------- Переходы между экранами ----------
     render() остаётся синхронным: старый .screen переносится (не копируется) в инертный «призрак» в конце .app,
     новый экран уже на месте и доступен коду сразу; анимируем обоих через WAAPI и призрак удаляем.
     Вид перехода выводится из того, что изменилось; transition(kind, fn, dir) задаёт его явно:
     'push' | 'pop' | 'tab' | 'chapter' | 'fade' | 'chtab' | 'none' */
  var EASE_IN = 'cubic-bezier(.16,1,.3,1)', EASE_OUT = 'cubic-bezier(.7,0,.84,0)', EASE_MOVE = 'cubic-bezier(.65,0,.35,1)';
  var TABS = ['home', 'bible', 'workshop', 'profile'];
  var navAt = null, trans = null, kindNext = null, goneSheet = null;
  var reduceMq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(reduceMq && reduceMq.matches); }
  function transition(kind, fn, dir) { var prev = kindNext; kindNext = { kind: kind, dir: dir || 1 }; try { if (fn) fn(); else render(); } finally { kindNext = prev; } }
  function navKind(a, b) {
    if (!a) return { kind: 'none' };
    if (kindNext) return kindNext;
    if (a.key === b.key) return { kind: 'none' };
    if (a.tab !== b.tab) return { kind: 'tab', dir: TABS.indexOf(b.tab) > TABS.indexOf(a.tab) ? 1 : -1 };
    if (b.depth !== a.depth) return { kind: b.depth > a.depth ? 'push' : 'pop', dir: 1 };
    if (b.depth) return { kind: a.top === b.top ? 'none' : 'fade' };   // та же страница с другими параметрами — без мигания
    if (a.ch !== b.ch) return { kind: 'chapter', dir: b.ch > a.ch ? 1 : -1 };
    return { kind: 'chtab' };
  }
  function scrollsOf(root) {
    var out = [];
    [root].concat([].slice.call(root.querySelectorAll('*'))).forEach(function (el) { var t = el.scrollTop, l = el.scrollLeft; if (t || l) out.push([el, t, l]); });
    return out;
  }
  // призрак не должен отзываться на запросы кода: без id и data-act (внутри svg id нужны самому рисунку)
  function neuter(root) {
    [root].concat([].slice.call(root.querySelectorAll('[id],[data-act]'))).forEach(function (el) { if (!el.ownerSVGElement) el.removeAttribute('id'); el.removeAttribute('data-act'); });
  }
  // Призрак виден долю секунды и только в пределах экрана. Всё остальное из него убираем: иначе браузер при переносе
  // заново оформляет всю главу (или весь дневник) ради того, что никто не увидит. Выше экрана — пустой блок той же
  // высоты (прокрутка не сдвигается), ниже — долой. Сначала все замеры, потом все правки.
  function pruneScreen(scr) {
    var sc = scr.querySelector(':scope > .scroll'); if (!sc || sc.scrollHeight < sc.clientHeight * 1.5) return;
    var box = sc.getBoundingClientRect(), top = box.top - 60, bot = box.bottom + 60, hollow = [], cut = [];
    (function walk(el) {
      for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
        var r = c.getBoundingClientRect();
        if (!r.height) continue;
        if (r.bottom < top) hollow.push([c, c.offsetHeight]);
        else if (r.top > bot) cut.push(c);
        else if (r.height > box.height && c.childElementCount > 1) walk(c);
      }
    })(sc);
    hollow.forEach(function (x) { var c = x[0]; if (c.ownerSVGElement) return; c.textContent = ''; c.style.boxSizing = 'border-box'; c.style.height = c.style.minHeight = x[1] + 'px'; c.style.visibility = 'hidden'; });
    cut.forEach(function (c) { c.style.display = 'none'; c.textContent = ''; });
  }
  // меню остаётся на месте, а уходящий экран переезжает в призрак без него — затухание под меню сохраняем классом
  function underNav(g) { if (app.querySelector(':scope > .nav:not(.hide)')) g.classList.add('undernav'); }
  function takeGhost(kind, keepNav) {
    var scr = app.querySelector(':scope > .screen'); if (!scr || scr.querySelector('iframe')) return null;  // iframe при переносе перезагрузился бы
    pruneScreen(scr);
    var g = document.createElement('div'); g.className = 'tghost'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
    var pos = scrollsOf(scr), nav = !keepNav && app.querySelector(':scope > .nav'), sheet = kind !== 'pop' && goneSheet;
    if (keepNav) underNav(g);
    g.appendChild(scr); if (nav) g.appendChild(nav);
    if (sheet) { var l = document.createElement('div'); l.className = 'layer'; sheet.forEach(function (n) { n.querySelectorAll('iframe').forEach(function (f) { f.remove(); }); pos = pos.concat(scrollsOf(n)); l.appendChild(n); }); g.appendChild(l); }
    neuter(g);
    g.addEventListener('scroll', function (e) { e.stopPropagation(); }, true);  // старые обработчики прокрутки молчат: закладка и меню не сдвинутся
    return { el: g, pos: pos };
  }
  function putGhost(gh) { app.appendChild(gh.el); gh.pos.forEach(function (p) { p[0].scrollTop = p[1]; p[0].scrollLeft = p[2]; }); }
  function finishTrans() {
    var t = trans; if (!t) return; trans = null; clearTimeout(t.timer);
    t.anims.forEach(function (a) { a.onfinish = null; a.cancel(); });
    if (t.gh) t.gh.el.remove(); if (t.dim) t.dim.remove();
    t.touched.forEach(function (el) { el.style.willChange = ''; el.style.zIndex = ''; el.classList.remove('tin'); });
  }
  // ширина приложения: запоминаем, чтобы не пересчитывать раскладку посреди перехода
  var appW = 0, appH = 0;
  function appWidth() { if (!appW) { appW = app.clientWidth; appH = app.clientHeight; } return appW; }
  window.addEventListener('resize', function () { appW = 0; });
  /* ---------- Сначала первый экран ----------
     Длинная глава оформляется порциями: первые стихи сразу, остальные — по кадрам, пока идёт переход.
     Всё уже в документе (код находит любой стих), просто ещё не занимает места. Любое касание, колесо,
     клавиша или переход к стиху показывают остаток сразу. */
  var later = null;
  // что можно отложить: в тексте главы — стихи после восьмого и конец главы, в дневнике — разделы под первой карточкой
  function laterList() {
    var scr = document.getElementById('scr'), list = [], el;
    if (!scr) return [].slice.call(app.querySelectorAll('.screen.gdiary .gsec'));
    var first = appH > 900 ? 16 : 8;  // на высоком экране (планшет) первый экран длиннее
    var vs = scr.querySelectorAll(':scope > .v'); if (vs.length <= first + 4) return list;
    for (el = vs[first - 1].nextElementSibling; el; el = el.nextElementSibling) list.push(el);
    for (el = scr.nextElementSibling; el; el = el.nextElementSibling) list.push(el);
    return list;
  }
  function laterStart() {
    var list = laterList(); if (!list.length) return;
    list.forEach(function (x) { x.setAttribute('data-later', ''); });
    var body = document.getElementById('chbody'); if (body) body.classList.add('later');  // место под экран прокрутки есть сразу
    var L = later = { list: list, i: 0, after: [], body: body };
    L.timer = setTimeout(function () { if (later === L) laterFlush(); }, 1500);  // запас, если кадры не идут (вкладка скрыта)
    function step() {
      requestAnimationFrame(function () { setTimeout(function () {
        if (later !== L) return;
        if (L.i >= L.list.length) return laterFlush();
        var size = L.list[0].classList.contains('gsec') ? 1 : 10;
        for (var end = Math.min(L.list.length, L.i + size); L.i < end; L.i++) L.list[L.i].removeAttribute('data-later');
        step();
      }, 0); });
    }
    step();
  }
  function laterDrop() { if (later) { clearTimeout(later.timer); if (later.body) later.body.classList.remove('later'); later = null; } }
  function laterFlush() {
    var L = later; if (!L) return;
    laterDrop();
    for (; L.i < L.list.length; L.i++) L.list[L.i].removeAttribute('data-later');
    alignMarks();
    L.after.forEach(function (fn) { fn(); });
  }
  function laterThen(fn) { if (later) later.after.push(fn); }
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { if (later) laterFlush(); }, { capture: true, passive: true }); });

  // Анимации перехода вешаются на то, что сейчас в документе; at — сколько уже прошло (повторный render того же экрана не обрывает движение)
  function playTrans(t, at) {
    var scr = app.querySelector(':scope > .screen'), nav = app.querySelector(':scope > .nav'), k = t.kind, d = t.dir, g = t.gh && t.gh.el, w = appWidth(), long = 0;
    if (!scr) return finishTrans();
    t.anims = []; t.touched = [];
    function touch(el, z) { el.style.willChange = 'transform,opacity'; if (z != null) el.style.zIndex = z; t.touched.push(el); }
    function run(el, frames, dur, ease, delay) { var a = el.animate(frames, { duration: dur, easing: ease, delay: delay || 0, fill: 'both' }); a.currentTime = at; t.anims.push(a); if (dur + (delay || 0) > long) long = dur + (delay || 0); return a; }
    function x(v) { return 'translate3d(' + v + ',0,0)'; }
    if (g && t.dim) { touch(g); touch(t.dim); }
    scr.classList.add('tin'); touch(scr, 0);
    if (reduced()) { scr.style.zIndex = 2; run(scr, [{ opacity: 0 }, { opacity: 1 }], 150, 'linear'); }
    else if (k === 'chapter') {   // соседние главы едут лентой, без наложения текста на текст
      run(scr, [{ transform: x(d * 100 + '%') }, { transform: x('0') }], 380, EASE_MOVE);
      if (g) run(g, [{ transform: x('0') }, { transform: x(-d * 100 + '%') }], 380, EASE_MOVE);
    } else if (k === 'push') {
      scr.style.zIndex = 2;
      run(scr, [{ transform: x(d * 28 + '%') }, { transform: x('0') }], 360, EASE_IN); run(scr, [{ opacity: 0 }, { opacity: 1 }], 100, 'linear');
      if (g) { run(g, [{ transform: x('0') }, { transform: x(-d * 8 + '%') }], 360, EASE_IN); run(t.dim, [{ opacity: 0 }, { opacity: .4 }], 360, EASE_IN); }
    } else if (k === 'pop') {
      if (g) {
        g.style.zIndex = 2;
        run(g, [{ transform: x('0') }, { transform: x('28%') }], 260, EASE_OUT); run(g, [{ opacity: 1 }, { opacity: 0 }], 110, 'linear', 50);
        run(t.dim, [{ opacity: .4 }, { opacity: 0 }], 320, EASE_IN);
        if (nav && g.querySelector('.nav') == null && !t.navStays) { nav.style.zIndex = 0; t.touched.push(nav); run(nav, [{ translate: -w * .08 + 'px 0' }, { translate: '0px 0' }], 320, EASE_IN); }
      }
      run(scr, g ? [{ transform: x('-8%') }, { transform: x('0') }] : [{ opacity: 0 }, { opacity: 1 }], 320, EASE_IN);
    } else if (k === 'tab') {
      scr.style.zIndex = 2;   // «сквозь фон»: старая вкладка гаснет, следом проявляется новая со сдвигом по направлению
      if (g) run(g, [{ opacity: 1 }, { opacity: 0 }], 90, 'linear');
      run(scr, [{ transform: x(d * 12 + 'px') }, { transform: x('0') }], 260, EASE_IN, 40);
      run(scr, [{ opacity: 0 }, { opacity: 1 }], 180, 'linear', 60);
    } else { scr.style.zIndex = 2; run(scr, [{ opacity: 0 }, { opacity: 1 }], 220, 'linear'); }
    var done = function () { if (trans === t) finishTrans(); };
    var len = function (a) { var o = a.effect.getTiming(); return o.duration + o.delay; }, last = t.anims.reduce(function (m, a) { return len(a) > len(m) ? a : m; }, t.anims[0]);
    last.onfinish = done; clearTimeout(t.timer); t.timer = setTimeout(done, long - at + 400);  // запас, если событие не пришло
  }
  // Смена вкладки главы («Текст», «Персонажи»…): обложка и лента на месте, проявляется только содержимое ниже
  function fadeBelow() {
    var h = app.querySelector('.screen .chh'); if (!h) return;
    for (var el = h.nextElementSibling; el; el = el.nextElementSibling) el.animate(reduced() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: reduced() ? 150 : 240, easing: EASE_IN });
  }
  // Нижнее меню не участвует в переходе: стоит на месте, переезжают подсветка и значки (FLIP), подпись проявляется
  function navRects() {
    var nav = app.querySelector(':scope > .nav'); if (!nav) return null;
    var x0 = nav.getBoundingClientRect().left, r = { hide: nav.classList.contains('hide'), on: null, i: {}, pill: null }, p = nav.querySelector('.npill'), on = nav.querySelector('button.on');
    nav.querySelectorAll('button').forEach(function (b) { r.i[b.dataset.id] = b.firstElementChild.getBoundingClientRect().left - x0; });
    if (on) r.on = on.dataset.id;
    if (p && p.offsetWidth) r.pill = p.getBoundingClientRect().left - x0;
    return r;
  }
  function navPlace(from, moving) {
    var nav = app.querySelector(':scope > .nav'); if (!nav) return;
    var pill = nav.querySelector('.npill'), on = nav.querySelector('button.on');
    if (on) { pill.style.width = on.offsetWidth + 'px'; pill.style.transform = 'translateX(' + on.offsetLeft + 'px)'; } else pill.style.display = 'none';
    if (!from) return;
    if (from.hide && moving) { nav.classList.add('hide'); nav.offsetWidth; requestAnimationFrame(function () { nav.classList.remove('hide'); }); }
    if (reduced()) return;
    var x0 = nav.getBoundingClientRect().left, o = { duration: 320, easing: EASE_MOVE };
    function move(el, was) { if (was == null) return; var dx = was - (el.getBoundingClientRect().left - x0); if (Math.abs(dx) > 1) el.animate([{ translate: dx + 'px 0' }, { translate: '0px 0' }], o); }
    if (on) move(pill, from.pill);
    nav.querySelectorAll('button').forEach(function (b) { move(b.firstElementChild, from.i[b.dataset.id]); });
    var label = on && on.querySelector('span');
    if (label && from.on !== on.dataset.id) label.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 120, easing: 'linear', fill: 'backwards' });
  }

  /* ---------- Фокус после перерисовки ----------
     render() заменяет экран целиком, и нажатая кнопка исчезает вместе с фокусом. Если фокус был в приложении
     (клавиатура, диктор), возвращаем его на осмысленное место. После касания кольцо фокуса браузер не рисует. */
  function focusKey(el) {
    if (!el || el === document.body || !app.contains(el)) return null;
    if (el.id) return '#' + el.id;
    var s = '';
    ['act', 'g', 'id', 'ch', 'v'].forEach(function (k) { var v = el.dataset && el.dataset[k]; if (v != null) s += '[data-' + k + '="' + String(v).replace(/["\\]/g, '') + '"]'; });
    return s || null;
  }
  function focusOn(el) { if (!el) return false; if (!el.matches('button,a,input,textarea,[tabindex]')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); return document.activeElement === el; }
  var backTo = [];  // с какой кнопки ушли на каждую следующую страницу
  function focusAfter(kind, key, top) {
    var scr = app.querySelector(':scope > .screen'); if (!scr) return;
    if (kind === 'tab') {  // из меню — остаёмся в меню; кнопкой на экране («Продолжить») — к заголовку главы
      if (key && key.indexOf('[data-act="tab"]') < 0 && ui.tab === 'bible' && focusOn(scr.querySelector('.cover.rc .pname'))) return;
      return focusOn(app.querySelector(':scope > .nav button.on'));
    }
    if (kind === 'pop') { var k = backTo[ui.stack.length]; if (k && focusOn(scr.querySelector(k))) return; }
    if (kind === 'chapter' || (kind === 'none' && !top && ui.tab === 'bible' && !(key && scr.querySelector(key)))) return focusOn(scr.querySelector('.cover.rc .pname'));
    if (kind === 'push') return focusOn(scr.querySelector('[data-act=back]') || scr.querySelector('h1'));
    if (key && focusOn(scr.querySelector(key) || app.querySelector(':scope > .nav ' + key))) return;
    focusOn(scr.querySelector('[data-act=back]') || scr.querySelector('h1'));
  }
  var scrollMem = {}, ancMem = {};
  var navCalm = 0;
  function render() { navCalm = Date.now() + 600; laterDrop();
    var top = ui.stack[ui.stack.length - 1];
    var old = app.querySelector('.screen .scroll');
    if (old && old.dataset.key) scrollMem[old.dataset.key] = old.scrollTop;
    appWidth();  // пока раскладка чистая — потом её чтение стоило бы полного пересчёта
    var hadFocus = document.activeElement, fkey = focusKey(hadFocus), depth0 = navAt ? navAt.depth : 0;
    if (fkey && ui.stack.length > depth0) backTo[depth0] = fkey;
    var anc = null, noAnc = ui.noAnc; ui.noAnc = false;  // якорный стих: смена размера/темы/слоёв меняет высоты, пиксели прокрутки не годятся
    var okey = old && /^bible:\d+:text$/.test(old.dataset.key || '') ? old.dataset.key : null; if (okey) delete ancMem[okey];  // место в тексте помним по стиху: вкладки главы, листы и страницы не сбивают
    if (okey && !noAnc && old.scrollTop > 300) { var ot = old.getBoundingClientRect().top, av = old.querySelectorAll('.v'); for (var ai = 0; ai < av.length; ai++) { var ar = av[ai].getBoundingClientRect().top - ot; if (ar >= 100) { anc = ancMem[okey] = { id: av[ai].dataset.vid, d: ar, k: okey }; break; } } }
    app.setAttribute('data-theme', ui.theme === 'light' ? 'light' : 'dark');
    app.style.setProperty('--fs', ui.fs + 'px'); app.dataset.big = ui.fs >= 26 ? 2 : ui.fs >= 20 ? 1 : 0;
    var key = top ? 'p:' + top.id + JSON.stringify(top.params || {}) : ui.tab + (ui.tab === 'bible' ? ':' + ui.ch + ':' + ui.chTab : '');
    var html = top ? renderPage(top) : ui.tab === 'home' ? renderHome() : ui.tab === 'bible' ? renderReader() : ui.tab === 'workshop' ? renderWorkshop() : renderProfile();
    hintQ = []; sheetOn = false; hSync();
    // переход: что было и что стало
    var at = { key: key, depth: ui.stack.length, top: top && top.id, tab: ui.tab, ch: ui.ch }, tk = navKind(navAt, at), nav0 = navRects(), made = null, fresh = !navAt || navAt.key !== key; navAt = at;
    if (viewer) dropViewer();
    if (tk.kind !== 'none') {
      finishTrans();
      var mapNext = html.indexOf('class="mapfull"') >= 0;
      if (tk.kind !== 'chtab' && html.indexOf('class="onb') < 0) {
        var keep = !top && !!nav0, gh = mapNext ? null : takeGhost(tk.kind, keep);
        made = { kind: mapNext ? 'fade' : tk.kind, dir: tk.dir || 1, gh: gh, navStays: keep, anims: [], touched: [], t0: 0 };
        if (gh) { made.dim = document.createElement('i'); made.dim.className = 'tdim'; made.dim.setAttribute('aria-hidden', 'true'); }
      }
    } else if (trans) { if (trans.gh) { trans.gh.el.remove(); trans.dim.remove(); } trans.anims.forEach(function (a) { a.onfinish = null; a.cancel(); }); }
    goneSheet = null;
    app.innerHTML = html + (top ? '' : renderNav()) + '<div class="layer" id="layer"></div>';
    var sc = app.querySelector('.screen .scroll');
    if (sc) { sc.dataset.key = key; if (scrollMem[key]) sc.scrollTop = scrollMem[key]; }  // у нового блока прокрутка и так 0, лишняя запись заставила бы пересчитать раскладку
    if (fresh && !scrollMem[key] && !ancMem[key] && (top ? top.id === 'research' : ui.tab === 'bible' && ui.chTab === 'text')) laterStart();
    var ft = app.querySelector('.ftree'), fh = ft && ft.querySelector('.fnode.hero'); if (fh) ft.scrollLeft = fh.offsetLeft + fh.offsetWidth / 2 - ft.clientWidth / 2;
    gOpenNow = null;
    var rt = app.querySelector('.rib .tr'), ra = rt && rt.querySelector('button.on'); if (ra) rt.scrollLeft = ra.offsetLeft - (rt.clientWidth - ra.offsetWidth) / 2;
    if (!top && ui.tab === 'bible') { afterReader(); gWireReader(); styleHintOnce(); bmChip(); mtChip(); }
    if (!top && ui.tab === 'home') afterHome();
    if (top && top.id === 'research' && !(top.params || {}).page && G()) { setTimeout(gAfterPlan, 350); var gc = document.getElementById('gcar'); if (gc) { var rdy = 0, w = wireCar(gc, document.getElementById('gdots'), function (k) { if (rdy) ui.planCh = k + 1; }); w.go(+gc.dataset.start); rdy = 1; } }
    if (top && top.id === 'plfacts') plSwipe();
    if (top && top.id === 'game') spWire();
    revealImgs(app);
    artScan(app);
    if (!ui.onboarded) showOnboarding();
    if (coach) coachDraw();
    renderPresenter();
    anc = ancMem[key]; var ae = sc && anc && sc.querySelector('.v[data-vid="' + anc.id + '"]'); if (ae) sc.scrollTop += ae.getBoundingClientRect().top - sc.getBoundingClientRect().top - anc.d;
    navPlace(nav0, tk.kind !== 'none');
    if (fkey && !hadFocus.isConnected) focusAfter(tk.kind, fkey, top);
    else if (fkey && made && made.gh && made.gh.el.contains(hadFocus)) focusAfter(tk.kind, fkey, top);
    if (made) { trans = made; if (made.gh) { putGhost(made.gh); app.appendChild(made.dim); } made.t0 = performance.now(); playTrans(made, 0); }
    else if (tk.kind === 'chtab') fadeBelow();
    else if (trans) { if (trans.gh) { putGhost(trans.gh); app.appendChild(trans.dim); } playTrans(trans, performance.now() - trans.t0); }
  }
  /* ---------- Картинка главы в любой рамке ----------
     Все картинки глав 720×1600, рамки сюжета — window.BSA_ART (formats/illustrations). Правило:
     «все фигуры» (box) видны целиком, если позволяют пропорции кадра; иначе по центру лица (tight).
     Любой <img src="assets/ill/…"> с object-fit:cover ставится сам (наблюдатель ниже), до первой отрисовки.
     data-inset="сверху,снизу" — доли кадра, закрытые интерфейсом; data-noart — не трогать. */
  // поля кадра, закрытые интерфейсом (доли высоты: сверху, снизу)
  var ART_INSET = [['.cover.rc>img', .12, .2], ['.door>img', .1, .2], ['.bpv .bpi>img', 0, .14], ['.wfeat>img', 0, .3]];
  function artAxis(d, f, b0, b1, t0, t1, i0, i1) {   // d — размер картинки, f — кадра; возвращает сдвиг в px
    var room = d - f, o; if (room <= .5) return 0;
    var lo = b1 * d - f + i1, hi = b0 * d - i0;
    if (lo <= hi) o = Math.max(lo, Math.min(hi, (b0 + b1) / 2 * d - (i0 + f - i1) / 2));         // сюжет целиком в свободной части
    else if ((b1 - b0) * d <= f) o = Math.max(b1 * d - f, Math.min(b0 * d, hi));                  // целиком в кадре, верх — под верхним полем
    else if ((t1 - t0) * d <= f - i0 - i1) o = (t0 + t1) / 2 * d - (i0 + f - i1) / 2;            // не помещается: лица по центру
    else o = (t1 - t0) * d <= f ? (t0 + t1) / 2 * d - f / 2 : t0 * d;
    return Math.max(0, Math.min(room, o));
  }
  function artPos(src, w, h, i0, i1) {
    var art = window.BSA_ART, a = art && art.of(src); if (!a || !w || !h) return null;
    var s = Math.max(w / art.w, h / art.h), dw = art.w * s, dh = art.h * s;
    var ox = artAxis(dw, w, a.box[0], a.box[2], a.tight[0], a.tight[2], 0, 0), oy = artAxis(dh, h, a.box[1], a.box[3], a.tight[1], a.tight[3], (i0 || 0) * h, (i1 || 0) * h);
    return { ox: ox, oy: oy, dw: dw, dh: dh, x: dw - w > .5 ? 100 * ox / (dw - w) : 50, y: dh - h > .5 ? 100 * oy / (dh - h) : 50, box: a.box, tight: a.tight };
  }
  function frame(im, size) {
    if (im.hasAttribute('data-noart')) return;
    var w = size ? size[0] : im.clientWidth, h = size ? size[1] : im.clientHeight, ins = null, at = im.getAttribute('data-inset');
    if (at) ins = [''].concat(at.split(',').map(Number)); else ART_INSET.some(function (r) { if (im.matches(r[0])) { ins = r; return true; } return false; });
    var p = artPos(im.getAttribute('src'), w, h, ins ? ins[1] : 0, ins ? ins[2] : 0); if (!p) return;
    im.style.objectPosition = p.x.toFixed(2) + '% ' + p.y.toFixed(2) + '%';
    // совсем мелкий кадр (превью до 72 px): приблизить лица, если родитель обрезает ровно по картинке
    var par = im.parentElement, k = 1;
    if (Math.max(w, h) <= 72 && par && Math.abs(par.clientWidth - w) < 3 && getComputedStyle(par).overflow === 'hidden') {
      var t = p.tight; k = Math.max(1, Math.min(2.4, w / ((t[2] - t[0]) * p.dw), h / ((t[3] - t[1]) * p.dh)));
      if (k > 1.05) {
        var qx = (t[0] + t[2]) / 2 * p.dw - p.ox, qy = (t[1] + t[3]) / 2 * p.dh - p.oy;
        var px = Math.max(0, Math.min(w, (w / 2 - k * qx) / (1 - k))), py = Math.max(0, Math.min(h, (h / 2 - k * qy) / (1 - k)));
        im.style.transformOrigin = px.toFixed(1) + 'px ' + py.toFixed(1) + 'px'; im.style.transform = 'scale(' + k.toFixed(2) + ')';
      }
    }
  }
  var artRO = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { frame(e.target); }); }) : null;
  function artScan(root) {
    var list = root.tagName === 'IMG' ? [root] : [].slice.call(root.querySelectorAll ? root.querySelectorAll('img') : []);
    list = list.filter(function (im) { return (im.getAttribute('src') || '').indexOf('assets/ill/') >= 0 && !im.closest('.vback,.viewer'); });
    var sizes = list.map(function (im) { return [im.clientWidth, im.clientHeight]; });
    list.forEach(function (im, i) {
      if (!im._art) { im._art = 1; if (artRO) artRO.observe(im); }
      frame(im, sizes[i]);
    });
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { if (m.type === 'attributes') artScan(m.target); else [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && !n.classList.contains('tghost')) artScan(n); }); });
  }).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  if (window.BSA_ART) { window.BSA_ART.pos = artPos; window.BSA_ART.place = frame; window.BSA_ART.scan = artScan; }
  function renderNav() {
    var t = ui.stack.length && !ui.stack[ui.stack.length - 1].keepNav ? '' : ui.tab;
    function b(id, ic, label) { return '<button data-act="tab" data-id="' + id + '" class="' + (t === id ? 'on' : '') + '" aria-label="' + label + '"' + (t === id ? ' aria-current="page"' : '') + '>' + I(ic, t === id ? 20 : 22) + (t === id ? '<span>' + label + '</span>' : '') + '</button>'; }
    return '<nav class="nav" id="nav" aria-label="Основное меню"><i class="npill" aria-hidden="true"></i>' + b('home', 'home', 'Главная') + b('bible', 'book', 'Библия') + b('workshop', 'ws', 'Мастерская') + b('profile', 'user', 'Профиль') + '</nav>';
  }

  /* ---------- Обложка главы (она же «дверь» следующей главы) ---------- */
  /* У каждой главы свой оттенок и свой живой слой. Оттенки подобраны по спокойным цветам картинки главы
     (вода, ночь, лоза, свет лампы); машинный подсчёт давал почти везде один песочный, поэтому таблица ручная.
     [тёмный — переход обложки в страницу, светлый — цифра и линия прогресса, слой, частиц, цвет частиц] */
  var TINT = {
    1: ['#1E4750', '#BFE6DF', 'motes', 22, '255,226,170'], 2: ['#3C4A22', '#DDE9B8', 'embers', 18, '255,190,110'],
    3: ['#1F2C5A', '#C3CCFF', 'stars', 34, '214,224,255'], 4: ['#5A3D1C', '#F6DCA6', 'dust', 30, '255,232,190'],
    5: ['#14505A', '#B5ECE6', 'ripple', 6, '205,250,244'], 6: ['#0F3458', '#B4DAF5', 'spray', 36, '214,238,255'],
    7: ['#593621', '#F7CFAE', 'ripple', 5, '255,230,205'], 8: ['#4A343A', '#EFCFD2', 'embers', 14, '255,214,170'],
    9: ['#125358', '#BDF0E4', 'motes', 24, '220,255,240'], 10: ['#2F4A2C', '#CFE8B8', 'dust', 24, '230,245,200'],
    11: ['#4A4636', '#E8E0C2', 'motes', 14, '255,240,205'], 12: ['#23502F', '#C8EDB4', 'leaves', 9, '176,214,120'],
    13: ['#5A3318', '#FFD3A0', 'embers', 14, '255,196,120'], 14: ['#59281F', '#FFC6AE', 'embers', 14, '255,184,128'],
    15: ['#4A5220', '#E3EFA6', 'leaves', 9, '196,220,110'], 16: ['#46304E', '#E6CDEF', 'motes', 18, '236,214,255'],
    17: ['#1B2760', '#C0C8FF', 'stars', 38, '220,228,255'], 18: ['#4E2A1E', '#FFBE94', 'embers', 20, '255,160,90'],
    19: ['#2C3644', '#CBD6E4', 'dust', 10, '205,215,228'], 20: ['#3D2F5E', '#DCCBFF', 'motes', 20, '255,214,232'],
    21: ['#24476A', '#F8D5C4', 'ripple', 6, '255,222,200']
  };
  function tintVars(n) { var t = TINT[n] || TINT[1]; return '--tint:' + t[0] + ';--tint-hi:' + t[1]; }
  // мягкий перенос: длинное слово не должно рваться посреди слога
  function hyName(s) { return esc(s).replace('Слепорождённый', 'Слепо\u00ADрождённый'); }
  // Макушки главных лиц ставим под верхними кнопками (около 125 px от верха обложки): тогда низ картинки свободен для плаката.
  // Ин 6: безопасная зона начинается с лодки, а идущий по воде ниже — берём чуть ниже, чтобы он не ушёл в тень
  function coverFocus(b) {
    var f = b.safe ? b.safe[0] : (b.focus || 0.5) - 0.11;
    if (/\/jhn19-lowpoly/.test(b.image || '')) return f + 0.1;  // здесь кресты ниже, чем в других стилях
    return /\/jhn6-/.test(b.image || '') ? f + 0.06 : f;
  }
  function coverAttrs(b) { return ' data-focus="' + coverFocus(b).toFixed(3) + '" data-t="0.24"'; }
  // Плакат главы: крупная цифра, имя главы, «где и когда». tag — заголовок на обложке, в «двери» обычный span
  function posterHtml(n, tag) {
    var name = chName(n);
    return '<div class="poster" style="' + tintVars(n) + '"><b class="pnum" aria-hidden="true">' + n + '</b><' + tag + ' class="pname"><span class="sr-only">Глава ' + n + '. </span>' + esc(name || 'Глава ' + n) + '</' + tag + '><span class="pwhen">' + esc(chWhen(n)) + '</span></div>';
  }
  // Маленькая обложка 3:4 — кадр из листа стиля assets/ill/thumbs-<стиль>.webp (7 в ряд, work/make_ill_thumbs.py).
  // viewBox вырезает кадр и ведёт себя как object-fit:cover в любой рамке. У «Динотопии» одна картинка — берём её саму
  function thumbHtml(src) {
    var m = /^assets\/ill\/jhn(\d+)-(anime|cube|cyber|lowpoly)\.webp$/.exec(src || '');
    if (!m) return '<img class="thm" loading="lazy" decoding="async" src="' + esc(src) + '" alt="">';
    var i = m[1] - 1;
    return '<svg class="thm" viewBox="' + (i % 7 * 240 + 1) + ' ' + (Math.floor(i / 7) * 320 + 1) + ' 238 318" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="assets/ill/thumbs-' + m[2] + '.webp" width="1680" height="960"/></svg>';
  }
  function coverHtml(n, mode) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, tabs = chapterTabs(n);
    var cls = mode === 'home' ? 'cover home-cover' : 'cover rc';
    if (n === 6 && img) cls += ' lit6';  // идущий по воде стоит в нижней части кадра: тень там тоньше
    var h = '<section class="' + cls + (img ? '' : ' typo') + '" aria-label="Обложка главы ' + n + '"' + (mode === 'home' ? '' : ' style="' + tintVars(n) + '"') + '>';
    if (img && mode === 'home') h += '<img class="ill" fetchpriority="high" src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-act="viewer" tabindex="0" data-focus="' + (b.focus || 0.5) + '" data-t="0.26">';
    else if (img) h += '<img class="ill" fetchpriority="high" src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-act="viewer" tabindex="0"' + coverAttrs(b) + '>';
    if (mode !== 'home') h += '<canvas class="air" aria-hidden="true"></canvas>';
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
    h += posterHtml(n, 'h1');
    h += '<div class="top3">' + libBtn() + (sts && sts.list.length > 1 ? styleBtn(n, b, sts) : '<span></span>') + '<div class="rbt"><button class="glass" data-act="layers" aria-label="Слои: включено ' + on + '">' + I('layers', 17, 'currentColor', 1.9) + '<em>' + on + '</em></button>' + marksBtn() + '</div></div>';
    return h + (img ? '<span class="vexp" aria-hidden="true">' + I('expand', 15, 'currentColor', 2) + '</span>' : '') + '</section>';
  }

  /* ---------- Живой слой обложки: один маленький холст (половина размера), 30 кадров/с, до 40 частиц ---------- */
  var air = null;
  function airStop() { if (air) { clearTimeout(air.t); cancelAnimationFrame(air.r); air = null; } }
  function airStart(cv, n) {
    airStop();
    if (!cv || reduced()) return;
    var w = Math.round(cv.clientWidth / 2), h = Math.round(cv.clientHeight / 2), cx = w && h ? cv.getContext('2d') : null;
    if (!cx) return;
    cv.width = w; cv.height = h;
    var t = TINT[n] || TINT[1], kind = t[2], col = t[4];
    var dot = document.createElement('canvas'); dot.width = dot.height = 16;
    var dx = dot.getContext('2d'), gr = dx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(.35, 'rgba(' + col + ',.7)'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    dx.fillStyle = gr; dx.fillRect(0, 0, 16, 16);
    function rnd(a, b) { return a + Math.random() * (b - a); }
    var list = [];
    for (var i = 0; i < t[3]; i++) list.push({ x: Math.random(), y: Math.random(), s: Math.random(), p: rnd(0, 6.28) });
    function sprite(x, y, r, a) { cx.globalAlpha = a; cx.drawImage(dot, x - r, y - r, r * 2, r * 2); }
    function draw(dt, time) {
      cx.clearRect(0, 0, w, h);
      list.forEach(function (p) {
        var x, y, k;
        if (kind === 'stars') {                       // небо: мерцание и еле заметный ветер
          p.x = (p.x + dt * .004) % 1;
          sprite(p.x * w, (.03 + p.y * .34) * h, 1 + p.s * 1.3, .18 + .4 * Math.pow(.5 + .5 * Math.sin(time * (.6 + p.s) + p.p), 3));
        } else if (kind === 'dust') {                 // зной и пыль: медленный снос вбок
          p.x = (p.x + dt * (.012 + p.s * .02)) % 1;
          sprite(p.x * w, (.26 + p.y * .48) * h + Math.sin(time * .7 + p.p) * 4, 1 + p.s * 1.6, .12 + .2 * Math.abs(Math.sin(time * .4 + p.p)));
        } else if (kind === 'motes') {                // свет: пылинки поднимаются
          p.y -= dt * (.008 + p.s * .014); if (p.y < 0) p.y = 1;
          sprite(p.x * w + Math.sin(time * .5 + p.p) * 6, (.12 + p.y * .72) * h, 1.2 + p.s * 2, .34 * Math.sin(Math.min(1, p.y) * Math.PI));
        } else if (kind === 'embers') {               // лампы и факелы: тёплые искры с дрожанием
          p.y -= dt * (.02 + p.s * .03); if (p.y < 0) { p.y = 1; p.x = Math.random(); }
          sprite(p.x * w + Math.sin(time * 1.3 + p.p) * 4, (.3 + p.y * .48) * h, 1 + p.s * 1.4, (.2 + .3 * Math.abs(Math.sin(time * 3 + p.p))) * p.y);
        } else if (kind === 'spray') {                // море: брызги по дуге
          k = (p.y + time * (.16 + p.s * .18)) % 1;
          x = (p.x + k * .12) % 1; y = .66 - Math.sin(k * Math.PI) * (.06 + p.s * .1);
          sprite(x * w, y * h + (p.x - .5) * h * .18, .8 + p.s * 1.4, .42 * Math.sin(k * Math.PI));
        } else if (kind === 'leaves') {               // листья: редкое кружение вниз
          p.y += dt * (.022 + p.s * .02); if (p.y > 1) { p.y = 0; p.x = Math.random(); }
          x = p.x * w + Math.sin(time * .8 + p.p) * 12; y = p.y * h * .82;
          cx.globalAlpha = .42 * Math.sin(p.y * Math.PI); cx.fillStyle = 'rgb(' + col + ')';
          cx.save(); cx.translate(x, y); cx.rotate(Math.sin(time * .9 + p.p) + p.p); cx.beginPath(); cx.ellipse(0, 0, 3.4 + p.s * 1.6, 1.3, 0, 0, 6.29); cx.fill(); cx.restore();
        } else {                                      // ripple: круги на воде
          k = (p.s + time * .11) % 1;
          cx.globalAlpha = .3 * (1 - k) * Math.min(1, k * 6); cx.strokeStyle = 'rgb(' + col + ')'; cx.lineWidth = 1;
          cx.beginPath(); cx.ellipse((.12 + p.x * .76) * w, (.56 + p.y * .16) * h, 2 + k * 26, .8 + k * 7, 0, 0, 6.29); cx.stroke();
        }
      });
      cx.globalAlpha = 1;
    }
    var S = air = { t: 0, r: 0 }, last = performance.now();
    function tick(now) {
      if (air !== S) return;
      if (!cv.isConnected) { air = null; return; }
      var sc = cv.closest('.scroll');
      // не видно или не до того: лист, полная иллюстрация, вкладка скрыта, обложка прокручена — холст спит
      if (document.hidden || viewer || sheetOn || (sc && sc.scrollTop > cv.clientHeight - 80)) {
        S.t = setTimeout(function () { last = performance.now(); S.r = requestAnimationFrame(tick); }, 400); return;
      }
      if (now - last >= 32) { var dt = Math.min(64, now - last) / 1000; last = now; draw(dt, now / 1000); }
      S.r = requestAnimationFrame(tick);
    }
    draw(0, last / 1000);
    // первые полсекунды — переход: частицы стоят и не отнимают кадры у движения
    S.t = setTimeout(function () { if (air !== S) return; last = performance.now(); S.r = requestAnimationFrame(tick); }, 620);
  }
  // Первое появление главы: один собранный выход плаката (≤700 мс). Без анимации всё и так на месте
  var revealed = 0;
  function revealCover(n) {
    if (revealed === n) return;
    revealed = n;
    var c = app.querySelector(':scope > .screen .cover.rc'), sc = document.getElementById('rscroll');
    if (!c || !c.animate || reduced() || (sc && sc.scrollTop > 200)) return;
    function a(sel, frames, dur, delay) { var el = c.querySelector(sel); if (el) el.animate(frames, { duration: dur, delay: delay, easing: EASE_IN, fill: 'backwards' }); }
    var up = function (d) { return [{ opacity: 0, translate: '0 ' + d + 'px' }, { opacity: 1, translate: '0 0' }]; };
    a('img.ill', [{ scale: '1.07' }, { scale: '1' }], 700, 0);
    a('.pnum', up(36), 560, 40); a('.pname', up(22), 540, 110); a('.pwhen', up(14), 500, 180);
  }

  /* ---------- Голоса и сцена: кто сейчас говорит, где мы и какое время суток ----------
     Разметка редакции по самому тексту (кто произносит прямую речь). Что не названо — рассказчик.
     «?» — спорное место: в Синодальном переводе нет кавычек, и толкователи расходятся, где кончается речь.
     «a+b» — в одном стихе говорят двое. Ничего не толкуется: только «кто говорит». */
  var VSPEC = {
    1: '15ib 20ib 21px+ib 22px 23ib 25px 26-27ib 29-34ib 36ib 38j+two 39j 41an 42j 43j 45ph 46na+ph 47j 48na+j 49na 50-51j',
    2: '3mj 4j 5mj 7-8j 10ru 16j 18iu 19j 20iu',
    3: '2nk 3j 4nk 5-8j 9nk 10-12j 13-21j? 26idis 27-30ib 31-36ib?',
    4: '7j 9w 10j 11-12w 13-14j 15w 16j 17w+j 18j 19-20w 21-24j 25w 26j 29w 31dis 32j 33dis 34-38j 42sm 48j 49cz 50j 51sl 52cz+sl',
    5: '6j 7bo 8j 10iu 11bo 12iu 14j 17j 19-47j',
    6: '5j 7ph 8-9an 10j 12j 14cr 20j 25cr 26-27j 28cr 29j 30-31cr 32-33j 34cr 35-40j 42iu 43-51j 52iu 53-58j 60dis 61-65j 67j 68-69pt 70j',
    7: '3-4br 6-8j 11iu 12cr 15iu 16-19j 20cr 21-24j 25-27jer 28-29j 31cr 33-34j 35-36iu 37-38j 40-42cr 45pf 46so 47-49fr 51nk 52pf',
    8: '4-5kn 7j 10j 11wm+j 12j 13fr 14-18j 19fr+j 21j 22iu 23-24j 25iu+j 26j 28-29j 31-32j 33iu 34-38j 39iu+j 40j 41j+iu 42-47j 48iu 49-51j 52-53iu 54-56j 57iu 58j',
    9: '2dis 3-5j 7j 8sb 9sb+bl 10sb 11bl 12sb+bl 15fr+bl 16fr 17fr+bl 19iu 20-21par 23par 24iu 25bl 26iu 27bl 28-29iu 30-33bl 34iu 35j 36bl 37j 38bl 39j 40fr 41j',
    10: '1-5j 7-18j 20-21cr 24iu 25-30j 32j 33iu 34-38j 41cr',
    11: '3sis 4j 7j 8dis 9-11j 12dis 14-15j 16th 21-22ma 23j 24ma 25-26j 27ma 28ma 32mr 34j+cr 36-37iu 39j+ma 40j 41-42j 43-44j 47-48pf 49-50ca 56cr',
    12: '5iz 7-8j 13cr 19fr 21gk 23-27j 28j+gl 29cr 30-32j 34cr 35-36j 44-50j',
    13: '6pt 7j 8pt+j 9pt 10j 12-20j 21j 25bd 26j 27j 31-35j 36pt+j 37pt 38j',
    14: '1-4j 5th 6-7j 8ph 9-21j 22jd 23-31j',
    15: '1-27j',
    16: '1-16j 17-18dis 19-28j 29-30dis 31-33j',
    17: '1-26j',
    18: '4j 5arr+j 7j+arr 8j 11j 17pd+pt 20-21j 22sf 23j 25ser+pt 26se 29pil 30iu 31pil+iu 33pil 34j 35pil 36j 37pil+j 38pil 39pil 40cr',
    19: '3wn 4-5pil 6pri+pil 7iu 9pil 10pil 11j 12iu 14pil 15iu+pil 21pri 22pil 24wn 26-27j 28j 30j',
    20: '2mm 13an2+mm 15j+mm 16j+mm 17j 19j 21-23j 25dis+th 26j 27j 28th 29j',
    21: '3pt+dis 5j+dis 6j 7bd 10j 12j 15-17j+pt 18-19j 21pt 22j'
  };
  // код → [имя, id персонажа, цвет (--sp-*), множественное число]
  var VWHO = {
    j: ['Иисус', 'jesus-christ', 'j'], ib: ['Иоанн Креститель', 'john-baptist', 'ib'], px: ['Посланные из Иерусалима', '', 'au', 1], two: ['Двое учеников', '', 'dis', 1],
    an: ['Андрей', 'andrew', 'dis'], ph: ['Филипп', 'philip-apostle', 'dis'], na: ['Нафанаил', 'nathanael', 'dis'], mj: ['Матерь Иисуса', 'mary-mother-jesus', 'wom'],
    ru: ['Распорядитель пира', 'wedding-master', 'ppl'], iu: ['Иудеи', '', 'au', 1], nk: ['Никодим', 'nicodemus', 'au'], idis: ['Ученики Иоанна', '', 'ib', 1],
    w: ['Самарянка', 'samaritan-woman', 'wom'], sm: ['Самаряне', '', 'ppl', 1], cz: ['Царедворец', 'royal-official-capernaum', 'ppl'], sl: ['Слуги царедворца', '', 'ppl', 1],
    bo: ['Исцелённый', 'bethesda-paralytic', 'ppl'], cr: ['Народ', '', 'ppl'], pt: ['Пётр', 'peter', 'dis'], dis: ['Ученики', '', 'dis', 1],
    br: ['Братья Иисуса', '', 'ppl', 1], jer: ['Иерусалимляне', '', 'ppl', 1], fr: ['Фарисеи', '', 'au', 1], so: ['Служители', '', 'au', 1],
    pf: ['Первосвященники и фарисеи', '', 'au', 1], kn: ['Книжники и фарисеи', '', 'au', 1], wm: ['Женщина', 'woman-adultery', 'wom'],
    sb: ['Соседи', '', 'ppl', 1], bl: ['Прозревший', 'man-born-blind', 'ppl'], par: ['Родители прозревшего', '', 'ppl', 1], th: ['Фома', 'thomas', 'dis'],
    sis: ['Марфа и Мария', '', 'wom', 1], ma: ['Марфа', 'martha', 'wom'], mr: ['Мария', 'mary-bethany', 'wom'], ca: ['Каиафа', 'caiaphas', 'au'],
    iz: ['Иуда Искариот', 'judas-iscariot', 'dis'], gk: ['Еллины', '', 'ppl', 1], gl: ['Голос с неба', '', 'j'], bd: ['Любимый ученик', 'beloved-disciple', 'dis'],
    jd: ['Иуда (не Искариот)', 'thaddaeus', 'dis'], arr: ['Пришедшие взять Его', '', 'au', 1], pd: ['Придверница', 'high-priest-maid', 'wom'],
    sf: ['Служитель', 'temple-officer-jesus', 'au'], ser: ['Стоявшие у огня', '', 'ppl', 1], se: ['Раб первосвященника', 'malchus-relative', 'au'],
    pil: ['Пилат', 'pontius-pilate', 'pil'], wn: ['Воины', '', 'au', 1], pri: ['Первосвященники', '', 'au', 1], mm: ['Мария Магдалина', 'mary-magdalene', 'wom'], an2: ['Ангелы', '', 'j', 1]
  };
  var VC = {};
  // стих главы → { who: [коды], q: спорно }
  function voicesOf(n) {
    if (VC[n]) return VC[n];
    var m = {};
    (VSPEC[n] || '').split(' ').forEach(function (t) {
      var x = /^(\d+)(?:-(\d+))?([a-z0-9+]+)(\?)?$/.exec(t); if (!x) return;
      for (var v = +x[1]; v <= +(x[2] || x[1]); v++) m[v] = { who: x[3].split('+'), q: !!x[4] };
    });
    return (VC[n] = m);
  }
  function voiceName(s) {
    if (!s) return 'Рассказ';
    var a = VWHO[s.who[0]], b = s.who[1] && VWHO[s.who[1]];
    if (s.q) return a[0] + ' или евангелист';
    return b ? a[0] + ' и ' + b[0] : a[0];
  }
  function voiceVerb(s) { return !s ? '' : s.who.length > 1 || VWHO[s.who[0]][3] ? 'Говорят' : 'Говорит'; }
  function voiceColor(c) { return 'var(--sp-' + VWHO[c][2] + ')'; }
  // Где и когда по ходу главы: только то, что сказано в самом тексте. [стих, место, время, свет: night|dawn|day|evening]
  var SCENE = {
    1: [[1, 'Пролог', '«В начале»', ''], [19, 'Вифавара у Иордана', '', ''], [29, 'У Иордана', 'на другой день', 'day'], [35, 'У Иордана', 'ещё через день', 'day'], [39, 'Где жил Иисус', 'около десятого часа', 'evening'], [43, 'Перед дорогой в Галилею', 'на другой день', 'day']],
    2: [[1, 'Кана Галилейская', 'на третий день', ''], [12, 'Капернаум', 'несколько дней', ''], [13, 'Иерусалим, храм', 'близко Пасха', 'day']],
    3: [[1, 'Иерусалим', 'ночь', 'night'], [22, 'Земля Иудейская', '', ''], [23, 'Енон близ Салима', '', '']],
    4: [[1, 'Дорога в Галилею', '', ''], [5, 'Сихарь, у колодца', 'шестой час', 'day'], [39, 'Сихарь', 'два дня', ''], [43, 'Дорога в Галилею', '', ''], [46, 'Кана Галилейская', '', '']],
    5: [[1, 'Иерусалим, у купальни', 'праздник', ''], [9, 'Иерусалим', 'суббота', 'day'], [14, 'Иерусалим, храм', '', '']],
    6: [[1, 'За морем Галилейским', 'близко Пасха', 'day'], [15, 'Гора', '', ''], [16, 'Берег моря', 'вечер', 'evening'], [17, 'В лодке', 'темнеет', 'night'], [22, 'У моря', 'на другой день', 'day'], [24, 'Капернаум', '', 'day'], [59, 'Синагога в Капернауме', '', 'day']],
    7: [[1, 'Галилея', '', ''], [10, 'Иерусалим', 'праздник кущей', ''], [14, 'Храм', 'середина праздника', 'day'], [37, 'Храм', 'великий день', 'day'], [45, 'У первосвященников', '', '']],
    8: [[1, 'Гора Елеонская', '', ''], [2, 'Храм', 'утро', 'dawn'], [20, 'Храм, у сокровищницы', '', ''], [59, 'Выход из храма', '', '']],
    9: [[1, 'Иерусалим', '', ''], [7, 'Купальня Силоам', '', ''], [8, 'Иерусалим', 'суббота', 'day'], [13, 'Перед фарисеями', 'суббота', 'day'], [35, 'После изгнания', '', '']],
    10: [[1, 'Иерусалим', '', ''], [22, 'Притвор Соломонов', 'зима', ''], [40, 'За Иорданом', '', '']],
    11: [[1, 'За Иорданом', '', ''], [17, 'У Вифании', 'четыре дня в гробе', 'day'], [38, 'У гробницы', '', ''], [45, 'Иерусалим, совет', '', ''], [54, 'Город Ефраим', '', ''], [55, 'Иерусалим', 'близко Пасха', '']],
    12: [[1, 'Вифания', 'за шесть дней до Пасхи', 'evening'], [12, 'Дорога в Иерусалим', 'на другой день', 'day'], [20, 'Иерусалим', 'праздник', 'day']],
    13: [[1, 'За вечерей', 'перед Пасхой', 'evening'], [30, 'За вечерей', 'ночь', 'night']],
    14: [[1, 'За вечерей', 'ночь', 'night'], [31, 'Встают из-за стола', 'ночь', 'night']],
    15: [[1, 'Место не названо', 'та же ночь', 'night']],
    16: [[1, 'Место не названо', 'та же ночь', 'night']],
    17: [[1, 'Молитва перед садом', 'та же ночь', 'night']],
    18: [[1, 'Сад за Кедроном', 'ночь', 'night'], [13, 'Дом Анны', 'ночь', 'night'], [15, 'Двор первосвященника', 'ночь', 'night'], [28, 'Претория', 'утро', 'dawn']],
    19: [[1, 'Претория', 'утро', 'day'], [13, 'Лифостротон', 'шестой час', 'day'], [17, 'Голгофа', 'пятница', 'day'], [38, 'Сад и гробница', 'перед субботой', 'evening']],
    20: [[1, 'У гробницы', 'ещё темно', 'dawn'], [19, 'Дом, двери заперты', 'вечер того же дня', 'evening'], [26, 'Тот же дом', 'через восемь дней', ''], [30, 'Слово автора', '', '']],
    21: [[1, 'Тивериадское море', '', ''], [3, 'В лодке', 'ночь', 'night'], [4, 'Берег', 'утро', 'dawn'], [24, 'Слово о свидетеле', '', '']]
  };
  function sceneAt(n, v) { var l = SCENE[n] || [], r = l[0]; l.forEach(function (x) { if (x[0] <= v) r = x; }); return r; }
  var TOD = {
    night: '<path d="M20 14.5A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z" fill="currentColor"/>',
    dawn: '<path d="M4 18h16M7 14.500a5 5 0 0 1 10 0M12 4v3M5.500 8l1.800 1.800M18.500 8l-1.800 1.800" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    day: '<circle cx="12" cy="12" r="4.500" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2.100 2.100M16.900 16.900L19 19M5 19l2.100-2.100M16.900 7.100L19 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    evening: '<path d="M4 17h16M7 20.500h10M7 13.500a5 5 0 0 1 10 0z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    '': '<path d="M12 21s-6-5.400-6-10.500a6 6 0 0 1 12 0C18 15.600 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="10.500" r="2" fill="currentColor"/>'
  };
  function todIcon(t) { return '<svg class="tod ' + (t || 'none') + '" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">' + TOD[t || ''] + '</svg>'; }
  // выбор читателя помним отдельно от остальных настроек
  var voicesOff = false; try { voicesOff = localStorage.getItem('bsa.voices') === '0'; } catch (e) {}
  function voicesOn() { return ui.marks && !voicesOff; }
  function setVoices(on) { voicesOff = !on; try { localStorage.setItem('bsa.voices', on ? '1' : '0'); } catch (e) {} }
  // ниточка голоса на поле: цвет говорящего; у двоих — сверху один, снизу другой
  function voiceAttr(v) {
    if (!voicesOn()) return { cls: '', style: '' };
    var n = chOf(v.id), num = vOf(v.id), m = voicesOf(n), s = m[num]; if (!s) return { cls: '', style: '' };
    var nx = m[num + 1], join = nx && nx.who.join() === s.who.join();
    var c = s.who.length > 1 ? 'linear-gradient(' + voiceColor(s.who[0]) + ' 50%,' + voiceColor(s.who[1]) + ' 50%)' : voiceColor(s.who[0]);
    return { cls: ' vc' + (join ? ' vj' : '') + (s.q ? ' vq' : ''), style: ' style="--vc:' + c + '"' };
  }
  // Полоса под шапкой: вся глава одной строкой — кто говорит и сколько (ширина — по длине стихов)
  function voiceStrip(n) {
    var vs = CH[n].verses, m = voicesOf(n), total = 0, len = vs.map(function (v) { total += v.t.length; return v.t.length; });
    var stops = [], at = 0;
    vs.forEach(function (v, i) {
      var s = m[vOf(v.id)], a = (100 * at / total).toFixed(2), b = (100 * (at + len[i]) / total).toFixed(2); at += len[i];
      var c = s ? voiceColor(s.who[0]) : 'var(--sp-none)', last = stops[stops.length - 1];
      if (last && last[0] === c) last[2] = b; else stops.push([c, a, b]);
    });
    return 'linear-gradient(90deg,' + stops.map(function (x) { return x[0] + ' ' + x[1] + '% ' + x[2] + '%'; }).join(',') + ')';
  }
  function voiceBar(n) {
    return '<div class="vbar"><span class="vline" style="background:' + voiceStrip(n) + '"></span><span class="vcur" id="vcur" aria-hidden="true"><b></b></span></div>' +
      '<button class="vnow" id="vnow" data-voices="' + n + '" aria-label="Голоса главы: кто где говорит"><span class="vsc" id="vsc"></span><span class="vsp" id="vsp"></span>' + I('down', 14, 'currentColor', 2.4) + '</button>';
  }
  // где читатель: стих у линии чтения → подпись и бегунок
  function wireVoices(sc, n) {
    var bar = document.getElementById('vnow'); if (!bar) return;
    var cur = document.getElementById('vcur'), tops = null, ids = null, h = 0, last = -1, raf = 0, ends = [], total = 0;
    CH[n].verses.forEach(function (v) { total += v.t.length; ends.push(total); });
    function measure() {
      var rows = sc.querySelectorAll('#scr .v'), base = sc.getBoundingClientRect().top - sc.scrollTop;
      tops = []; ids = []; h = sc.scrollHeight;
      rows.forEach(function (r) { tops.push(r.getBoundingClientRect().top - base); ids.push(vOf(r.dataset.vid)); });
    }
    function upd() {
      raf = 0; if (!bar.isConnected) return;
      if (!tops || h !== sc.scrollHeight) measure();
      var line = sc.scrollTop + 210, lo = 0, hi = tops.length - 1;
      while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (tops[mid] <= line) lo = mid; else hi = mid - 1; }
      var v = ids[lo] || 1;
      if (cur) cur.style.transform = 'translateX(' + (100 * (lo ? ends[lo - 1] : 0) / total).toFixed(2) + '%)';
      if (v === last) return; last = v;
      var s = voicesOf(n)[v], sp = sceneAt(n, v), where = document.getElementById('vsc'), who = document.getElementById('vsp');
      where.innerHTML = todIcon(sp[3]) + '<span>' + esc(sp[1] + (sp[2] ? ' · ' + sp[2] : '')) + '</span>';
      // спорное место не приписываем: под шапкой так и пишем, варианты — в листе «Кто говорит»
      var html = !s ? '<span class="vdot nar"></span><span>Рассказ</span>' : s.q ? '<span class="vdot dq" style="--vc:' + voiceColor(s.who[0]) + '"></span><span>Граница речи спорна</span>' :
        '<span class="vdot" style="background:' + voiceColor(s.who[0]) + '"></span><span>' + esc(voiceName(s)) + '</span>';
      if (who.innerHTML !== html) {
        who.innerHTML = html;
        if (who.animate && !reduced() && sc.scrollTop > 550) who.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE_IN });
      }
    }
    sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    laterThen(function () { tops = null; upd(); });
  }
  // Голоса главы: вся беседа по репликам — кто, с какого стиха и первые слова; нажатие ведёт к стиху
  function openVoices(n) {
    var m = voicesOf(n), runs = [], prev = null;
    CH[n].verses.forEach(function (v) {
      var num = vOf(v.id), s = m[num], k = s ? s.who.join() + (s.q ? '?' : '') : '';
      if (prev && prev.k === k) { prev.to = num; return; }
      prev = { k: k, s: s, from: num, to: num, id: v.id, t: v.t }; runs.push(prev);
    });
    function av(c) { var w = VWHO[c]; return w[1] && ENT.entities['person:' + w[1]] ? avatarOf('person:' + w[1], 's32') : '<span class="vgrp">' + esc(w[0].charAt(0)) + '</span>'; }
    function cut(t) { var q = t.indexOf(': '); if (q > 0 && q < t.length - 8) t = t.slice(q + 2); return t.length > 74 ? t.slice(0, t.lastIndexOf(' ', 72)) + '…' : t; }
    var who = {}; runs.forEach(function (r) { if (r.s) r.s.who.forEach(function (c) { who[c] = 1; }); });
    var rows = runs.map(function (r) {
      var rf = r.from === r.to ? 'ст. ' + r.from : 'ст. ' + r.from + '–' + r.to;
      if (!r.s) return '<li class="nar"><button data-vgo="' + r.id + '"><span>Рассказ</span><i>' + rf + '</i></button></li>';
      return '<li style="--vc:' + voiceColor(r.s.who[0]) + '"><button data-vgo="' + r.id + '">' + av(r.s.who[0]) + '<span class="t"><b>' + esc(voiceName(r.s)) + '<i>' + rf + '</i></b>' + (r.s.q ? '<em>граница речи спорна</em>' : '') + '<span>' + esc(cut(r.t)) + '</span></span></button></li>';
    }).join('');
    var disputed = runs.some(function (r) { return r.s && r.s.q; });
    openSheet('<div class="pad vsheet" style="' + tintVars(n) + '"><h2>Кто говорит</h2><p class="meta">Иоанн ' + n + ' · голосов: ' + Object.keys(who).length + '. Нажмите на реплику — окажетесь у стиха.</p>' +
      '<div class="vbig"><span style="background:' + voiceStrip(n) + '"></span></div>' +
      '<ol class="vturns">' + rows + '</ol>' +
      (disputed ? '<p class="meta vnoteq">Где граница речи спорна: в Синодальном переводе нет кавычек, и толкователи расходятся, продолжается ли прямая речь или это уже слова евангелиста.</p>' : '') +
      '<p class="meta">Разметка голосов и мест — редакции, по словам самого текста; требует проверки.</p>' +
      '<button class="setrow vtoggle" data-vtoggle="1"><span><b>Не показывать голоса</b><span class="meta">Вернуть можно в «Аа» — настройках чтения</span></span></button></div>', { label: 'Кто говорит в главе ' + n });
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest('[data-voices]'); if (t) { openVoices(+t.dataset.voices); return; }
    var g = e.target.closest('[data-vgo]'); if (g) { var id = g.getAttribute('data-vgo'); closeSheet(); ui.gJump = Date.now() + 1500; setTimeout(function () { scrollToVerse(id); }, 40); return; }
    if (e.target.closest('[data-vtoggle]')) { var sc = document.getElementById('rscroll'), y = sc ? sc.scrollTop : 0; setVoices(false); closeSheet(true); render(); var s2 = document.getElementById('rscroll'); if (s2) s2.scrollTop = y; }
  });

  /* ---------- «Этот миг — на обложке»: окно иллюстрации у того стиха, который она изображает ----------
     Кадр выбирает общий помощник frame() по рамкам фигур и лиц, поэтому в окне они не режутся. */
  var MOMENT = { 1: 36, 2: 9, 4: 7, 5: 9, 6: 19, 7: 14, 8: 6, 9: 7, 10: 7, 11: 44, 12: 14, 13: 5, 14: 5, 15: 5, 16: 21, 18: 18, 19: 18, 20: 11, 21: 9 };
  function momentHtml(v) {
    var n = chOf(v.id), num = vOf(v.id);
    if (MOMENT[n] !== num || !ui.marks || !H.on('bsa.illustrations')) return '';
    var b = ill(n); if (!b || !b.image) return '';
    var word = n === 15 || n === 16 ? 'Образ из этих слов' : 'Этот миг';
    // где важно действие ниже лиц (писал на земле, умывает ноги), кадр задан вручную
    var pos = n === 8 ? ' data-noart style="object-position:50% 60%"' : n === 13 ? ' data-noart style="object-position:50% 58%"' : '';
    return '<figure class="moment"><button data-act="viewer" aria-label="Открыть иллюстрацию главы целиком"><img loading="lazy" decoding="async" src="' + b.image + '" alt="Иллюстрация главы ' + n + '"' + pos + '></button><figcaption>' + word + ' — на обложке главы</figcaption></figure>';
  }
  function wireMoment(sc) {
    var f = sc.querySelector('.moment'); if (!f) return;
    var im = f.querySelector('img'), seen = false;
    function place() { frame(im); }
    if (im.complete && im.naturalWidth) laterThen(place); else im.addEventListener('load', place, { once: true });
    if (!window.IntersectionObserver || reduced() || !f.animate) return;
    var io = new IntersectionObserver(function (es) {
      if (seen || !es.some(function (x) { return x.isIntersecting; })) return;
      seen = true; io.disconnect(); place();
      im.animate([{ opacity: .25, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE_IN });
    }, { root: sc, rootMargin: '0px 0px -30% 0px' });
    io.observe(f);
  }

  /* ---------- Читалка ---------- */
  // Разметка вкл/выкл: одна кнопка и в обложке, и в шапке при прокрутке (шрифт и тема — в «Слоях»)
  function libBtn() { return '<div class="rbt" style="justify-self:start"><button class="glass" data-act="chpick" aria-label="Библия: книги и главы">' + I('book', 19, 'currentColor', 1.9) + '</button><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></div>'; }
  function marksBtn() { return '<button class="glass mk' + (ui.marks ? '' : ' off') + '" data-act="marks2" aria-pressed="' + ui.marks + '" aria-label="Разметка в тексте: ' + (ui.marks ? 'включена' : 'выключена') + '">' + I(ui.marks ? 'eye' : 'eyeoff', 18, 'currentColor', 2) + '</button>'; }
  function renderReader() {
    var n = ui.ch, h = '<div class="screen reading" style="' + tintVars(n) + '"><div class="sticky' + (voicesOn() && ui.chTab === 'text' ? ' vx' : '') + '" id="sticky"><div class="in">' + libBtn() + '<div class="capsule"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Предыдущая глава">' + I('left', 17, 'currentColor', 2) + '</button><button data-act="chpick">Иоанн ' + n + '</button><button data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Следующая глава">' + I('right', 17, 'currentColor', 2) + '</button></div>' + marksBtn() + '</div>' + (voicesOn() && ui.chTab === 'text' ? voiceBar(n) : '<i class="bar" id="rbar"></i>') + '</div><div class="scroll" id="rscroll">';
    h += coverHtml(n) + ribbon(n) + chHead(n) + '<div class="chbody" id="chbody">';
    if (ui.chTab === 'events') h += eventsTab(n);
    else if (ui.chTab === 'plan') h += planTab(n);
    else if (ui.chTab === 'ill') h += stylesTab(n);
    else if (ui.chTab !== 'text') h += entityTab(n, ui.chTab);
    else h += '<article class="scr' + (ui.marks ? '' : ' clean') + '" id="scr" aria-label="Текст главы">' + CH[n].verses.map(function (v) { return verseRow(v); }).join('') + '</article>' + chapterEnd(n);
    return h + '</div><div class="pad-nav"></div></div>' + (G() && ui.marks && ui.chTab === 'text' ? gChipHtml(n) : '') + '</div>';
  }
  var TYPES = [];
  /* Перикопы: подзаголовки редакции из entities (sections) и первое упоминание имени в каждой из них */
  var SECT = null, FIRSTM = null;
  // Три заголовка из данных звучат как толкование — показываем словами самого текста (правила содержания)
  var SECT_FIX = { 'JHN.3.16': 'Свет пришёл в мир', 'JHN.9.35': 'Зрячие и слепые', 'JHN.3.1': 'Ночная беседа с Никодимом' };
  function sections() {
    if (SECT) return SECT;
    SECT = {}; FIRSTM = {};
    (ENT.sections || []).forEach(function (s) { var id = s.ref.split('-')[0]; SECT[id] = SECT_FIX[id] || s.title; });
    TEXT.chapters.forEach(function (c) {
      var seen = {};
      c.verses.forEach(function (v) {
        if (SECT[v.id]) seen = {};
        (MENT[v.id] || []).slice().sort(function (a, b) { return a.s - b.s; }).forEach(function (m) { if (!seen[m.e]) { seen[m.e] = 1; FIRSTM[v.id + ':' + m.s] = 1; } });
      });
    });
    return SECT;
  }
  // Примечания о рукописях — там, где читатель встречает эти стихи (показываются и без разметки)
  var NOTE_BEFORE = { 'JHN.7.53': 'В древнейших рукописях отрывка Ин 7:53–8:11 нет; в Синодальном переводе он есть.' };
  var NOTE_AFTER = {
    'JHN.5.4': 'Слов об ангеле (конец стиха 3 и стих 4) нет в древнейших рукописях; в Синодальном переводе они есть.',
    'JHN.8.11': 'Здесь заканчивается отрывок Ин 7:53–8:11, которого нет в древнейших рукописях.'
  };
  function vnote(t) { return t ? '<p class="plnote vnote">' + t + '</p>' : ''; }
  function verseRow(v) {
    var gm = '', sec = sections()[v.id];
    if (ui.marks) {
      var gg = G() ? gGutter(v) : '';
      var r = H.on('bsa.map') ? (ROUTES[v.id] || [])[0] : null;
      if (gg) gm = gg;
      else if (r) gm = '<button class="gm route" data-act="route" data-id="' + esc(r.id) + '" aria-label="Маршрут">' + I('route', 18) + '</button>';
    }
    var kv = ui.marks && H.on('bsa.keyverses') ? H.zone('reader.verse', { verseId: v.id }).filter(function (x) { return x.formatId === 'bsa.keyverses'; })[0] : null;
    var head = sec && ui.marks ? '<h3 class="shd" title="Подзаголовок редакции, не часть текста">' + esc(sec) + (vOf(v.id) === 1 ? '<small>заголовки редакции</small>' : '') + '</h3>' : '';
    var vc = voiceAttr(v);
    return head + momentHtml(v) + vnote(NOTE_BEFORE[v.id]) + '<div class="v' + (kv ? ' kv' : '') + (gm ? ' hasgm' : '') + vc.cls + '" data-vid="' + v.id + '"' + vc.style + '>' + (kv ? '<button class="kvl" data-act="kv" data-v="' + v.id + '" aria-expanded="false">' + esc(kv.mark.label) + '</button>' : '') + '<p><sup>' + vOf(v.id) + '</sup>' + verseText(v) + '</p>' + gm + (kv ? '<span class="kvw">' + esc(kv.mark.why) + '<em>Черновик редакции BSA — требует проверки служителем</em></span>' : '') + '</div>' + vnote(NOTE_AFTER[v.id]);
  }
  function verseText(v, phrase) {
    var t = v.t, marks = [];
    if (ui.marks) { sections(); (MENT[v.id] || []).forEach(function (m) { var tp = ent(m.e).type; if (TYPES.indexOf(tp) >= 0) marks.push({ s: m.s, e: m.s + m.l, open: '<span class="e ' + tp + (FIRSTM[v.id + ':' + m.s] ? '' : ' again') + '" data-act="ent" data-id="' + esc(m.e) + '">', close: '</span>' }); }); }
    if (phrase) { var i = t.indexOf(phrase); if (i >= 0) { marks = marks.filter(function (m) { return m.e <= i || m.s >= i + phrase.length; }); marks.push({ s: i, e: i + phrase.length, open: '<mark class="ask">', close: '</mark>' }); } }
    marks.sort(function (a, b) { return a.s - b.s; });
    var out = '', pos = 0;
    marks.forEach(function (m) { if (m.s < pos) return; out += esc(t.slice(pos, m.s)) + m.open + esc(t.slice(m.s, m.e)) + m.close; pos = m.e; });
    return out + esc(t.slice(pos));
  }
  /* Значки на поле встают на строку своей фразы и не налезают друг на друга */
  function lineMid(p, phrase) {
    var nodes = [], full = '', walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nd;
    while ((nd = walk.nextNode())) { if (nd.parentNode.nodeName !== 'SUP') { nodes.push([nd, full.length]); full += nd.nodeValue; } }
    if (!nodes.length) return null;
    var at = phrase ? full.indexOf(phrase) : 0; if (at < 0) at = 0;
    var k = nodes.length - 1; while (k > 0 && nodes[k][1] > at) k--;
    var r = document.createRange(), off = at - nodes[k][1];
    r.setStart(nodes[k][0], off); r.setEnd(nodes[k][0], Math.min(nodes[k][0].nodeValue.length, off + 1));
    var box = r.getClientRects()[0]; return box ? box.top + box.height / 2 : null;
  }
  function alignMarks() {
    var scr = document.getElementById('scr'); if (!scr) return;
    var jobs = [];
    [].forEach.call(scr.querySelectorAll('.v.hasgm:not([data-later])'), function (row) {
      var p = row.querySelector('p'), top = row.getBoundingClientRect().top, at = row.offsetTop;
      [].forEach.call(row.querySelectorAll('.gm'), function (b) {
        var m = b.classList.contains('g') && b.dataset.id ? gMarkBy(b.dataset.id, row.dataset.vid) : null;
        var mid = lineMid(p, m && m.phrase);
        jobs.push({ b: b, at: at, y: mid == null ? 11 : mid - top });
      });
    });
    jobs.forEach(function (j) { j.abs = j.at + j.y; });
    jobs.sort(function (a, b) { return a.abs - b.abs; });
    var last = -99;
    jobs.forEach(function (j) { var abs = Math.max(j.abs, last + 27); last = abs; j.b.style.top = Math.round(abs - j.at - 22) + 'px'; });
  }
  /* ---------- Картинка места в списках главы: свой рисунок у каждого места, а не одинаковые серые контуры ----------
     Три слоя на 48×48: небо (тон), дальний план (полупрозрачный), главный предмет. Узнаётся по предмету: кувшины — Кана, лодка — Вифсаида. */
  var PART = {
    hill: '<path d="M0 34Q12 22 24 30T48 27V48H0Z" opacity=".35"/>',
    flat: '<path d="M0 36H48V48H0Z" opacity=".35"/>',
    waves: '<path d="M4 34q5-4 10 0t10 0t10 0t10 0M6 41q5-4 10 0t10 0t10 0t8 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    house: '<path d="M12 36V23h12v13ZM25 36V17h11v19Z"/><path d="M16 36v-6h4v6ZM29 22h3v4h-3Z" fill="var(--pb)"/>',
    walls: '<path d="M6 38V24h4v-4h4v4h4v-4h4v4h4v-4h4v4h4v-4h4v4h4v14Z"/><path d="M20 38v-6a4 4 0 0 1 8 0v6Z" fill="var(--pb)"/>',
    jars: '<path d="M11 22h8v3q4 3 3 9q-1 5-7 5t-7-5q-1-6 3-9ZM29 17h8v3q5 4 4 11q-1 8-8 8t-8-8q-1-7 4-11Z"/>',
    boat: '<path d="M7 28h34q-3 9-12 9H18q-8 0-11-9ZM23 9v18h-2V9ZM25 11l11 13H25Z"/>',
    nets: '<path d="M10 14l28 22M38 14L10 36M17 12l26 20M31 12L5 32M5 25h38" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    lake: '<ellipse cx="24" cy="25" rx="14" ry="17"/><path d="M17 20q3-3 6 0t6 0M18 28q3-3 6 0t6 0" fill="none" stroke="var(--pb)" stroke-width="2" stroke-linecap="round"/>',
    river: '<path d="M22 6q14 8 2 17t2 19h-9q-12-10 0-19t-2-17Z"/>',
    well: '<ellipse cx="24" cy="30" rx="13" ry="5"/><path d="M11 30v8q13 8 26 0v-8q-13 8-26 0ZM13 28V13h3v15ZM32 28V13h3v15ZM11 11h26v3H11Z"/><path d="M23 14h2v8h-2ZM20 21h8v5h-8Z"/>',
    pool: '<path d="M8 12h32v3H8ZM10 15h4v15h-4ZM22 15h4v15h-4ZM34 15h4v15h-4Z"/><path d="M6 36q6-4 12 0t12 0t12 0M10 42q6-4 12 0t12 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    spring: '<path d="M24 8q10 13 10 20a10 10 0 0 1-20 0q0-7 10-20Z"/>',
    peak: '<path d="M4 38L19 14l8 12 5-7 12 19Z"/>',
    twin: '<path d="M2 38L15 16l9 15 9-19 13 26Z"/>',
    olive: '<circle cx="18" cy="19" r="8"/><circle cx="29" cy="16" r="9"/><circle cx="32" cy="24" r="7"/><path d="M22 24q4 8 0 16h6q-3-9 2-15Z"/>',
    temple: '<path d="M9 38V34h30v4ZM13 34V18h4v16ZM22 34V18h4v16ZM31 34V18h4v16ZM9 18v-4h30v4ZM11 14l13-7 13 7Z"/>',
    portico: '<path d="M6 12h36v4H6ZM9 16h3v22H9ZM18 16h3v22h-3ZM27 16h3v22h-3ZM36 16h3v22h-3Z"/>',
    scroll: '<path d="M12 12h24v4H12ZM12 32h24v4H12ZM14 16h20v16H14Z"/><path d="M18 21h12M18 26h9" stroke="var(--pb)" stroke-width="2.2" stroke-linecap="round"/>',
    gate: '<path d="M9 40V18a15 15 0 0 1 30 0v22h-8V20a7 7 0 0 0-14 0v20Z"/>',
    tomb: '<path d="M7 40q0-27 17-27t17 27Z" opacity=".5"/><circle cx="28" cy="30" r="10"/><path d="M13 40V30q0-6 6-6v16Z" fill="#10181B"/>',
    fire: '<path d="M24 9q11 11 8 20q-2 7-8 7t-8-7q-1-6 4-10q0 5 3 6q-2-9 1-16Z"/><path d="M12 40l24-5M12 35l24 5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    seat: '<path d="M13 12h22v5H13ZM15 17h4v13h-4ZM29 17h4v13h-4ZM11 30h26v4H11ZM8 38h32v3H8Z"/>',
    pave: '<path d="M8 22l8-7 8 7-8 7ZM24 22l8-7 8 7-8 7ZM16 33l8-7 8 7-8 7Z"/>',
    skull: '<path d="M2 40q22-22 44 0Z" opacity=".55"/><path d="M15 27V13h2.500v14ZM23 27V8h2.500v19ZM31 27V13h2.500v14ZM11 17h10v2.500H11ZM19 13h10.500v2.500H19ZM27 17h10v2.500H27Z"/>',
    coins: '<circle cx="18" cy="31" r="9"/><circle cx="31" cy="22" r="9" opacity=".75"/><circle cx="18" cy="31" r="4" fill="var(--pb)"/><circle cx="31" cy="22" r="4" fill="var(--pb)"/>',
    palm: '<path d="M23 20q3 10 1 20h4q2-11-1-20ZM25 19q-10-9-17-1q9-2 15 3ZM25 19q9-10 17-2q-10-2-15 4ZM24 19q-4-11 4-13q-2 6 0 12Z"/>',
    wheat: '<path d="M23 42V20h2v22Z"/><path d="M24 8q6 5 0 12q-6-7 0-12ZM15 16q8 0 8 10q-9-1-8-10ZM33 16q-8 0-8 10q9-1 8-10Z"/>',
    sun: '<circle cx="35" cy="14" r="6"/>',
    dune: '<path d="M0 36q14-14 28-4t20-2v18H0Z"/>'
  };
  // место → [тон неба, предмет, дальний план]
  var PSCN = {
    jerusalem: ['gold', 'walls', 'hill'], 'jerusalem-temple': ['gold', 'temple', 'flat'], 'temple-treasury': ['gold', 'coins', 'flat'], 'solomons-portico': ['gold', 'portico', 'flat'],
    bethesda: ['aqua', 'pool'], siloam: ['aqua', 'spring', 'hill'], 'sheep-gate': ['gold', 'gate', 'flat'], praetorium: ['rose', 'seat', 'flat'], gabbatha: ['rose', 'pave'],
    golgotha: ['rose', 'skull'], 'jesus-tomb': ['dawn', 'tomb', 'hill'], 'lazarus-tomb': ['olive', 'tomb', 'hill'], 'kidron-garden': ['olive', 'olive', 'flat'], 'mt-olives': ['olive', 'olive', 'hill'],
    kidron: ['aqua', 'river', 'hill'], 'high-priest-courtyard': ['night', 'fire', 'flat'], zion: ['gold', 'peak', 'flat'],
    cana: ['wine', 'jars', 'flat'], capernaum: ['sea', 'nets', 'flat'], 'capernaum-synagogue': ['sea', 'scroll', 'flat'], bethsaida: ['sea', 'boat', 'waves'], 'galilee-sea': ['sea', 'lake'],
    tiberias: ['sea', 'portico', 'waves'], 'tiberias-outskirts': ['olive', 'wheat', 'hill'], nazareth: ['olive', 'house', 'hill'], bethany: ['olive', 'palm', 'hill'], bethlehem: ['gold', 'wheat', 'hill'],
    bethabara: ['aqua', 'river', 'flat'], jordan: ['aqua', 'river', 'flat'], aenon: ['aqua', 'spring', 'flat'], salim: ['aqua', 'house', 'waves'], sychar: ['sand', 'house', 'hill'], 'jacobs-well': ['sand', 'well', 'flat'],
    'mt-gerizim': ['sand', 'twin'], samaria: ['sand', 'olive', 'hill'], judea: ['gold', 'dune', 'sun'], galilee: ['olive', 'lake', 'hill'], ephraim: ['sand', 'house', 'dune'], arimathea: ['gold', 'house', 'hill']
  };
  function placeArt(id) {
    var s = PSCN[String(id).slice(6)] || ['sand', 'house', 'hill'];
    return '<span class="plart pl-' + s[0] + '" aria-hidden="true"><svg viewBox="0 0 48 48" fill="currentColor">' + (s[2] ? PART[s[2]] : '') + PART[s[1]] + '</svg></span>';
  }
  // списки «Места» и «События»: вместо одинаковых контуров области — свой рисунок
  function paintPlaces() {
    if (ui.chTab !== 'places' && ui.chTab !== 'events') return;
    app.querySelectorAll('#chbody .trow[data-id^="place:"] > .av, #chbody .pthumb[data-id]').forEach(function (el) {
      var host = el.classList.contains('pthumb') ? el : el.parentNode, id = host.getAttribute('data-p') || host.getAttribute('data-id');
      if (!/^place:/.test(id || '')) return;
      if (el === host) el.innerHTML = placeArt(id); else el.outerHTML = placeArt(id);
    });
  }
  /* Списки вкладок: одна строка на всё — картинка, имя и роль, стих справа */
  function trow(o) {
    return '<button class="trow ' + (o.cls || '') + '" data-act="' + o.act + '" data-id="' + esc(o.id) + '"' + (o.attr || '') + '>' + o.thumb + '<span class="t"><b>' + esc(o.title) + '</b>' + (o.sub ? '<span>' + esc(o.sub) + '</span>' : '') + '</span>' + (o.tail ? '<span class="tail">' + o.tail + '</span>' : '') + '</button>';
  }
  function tileIc(name, cls) { return '<span class="tic ' + (cls || '') + '">' + I(name, 20, 'currentColor', 2) + '</span>'; }
  function shortRef(r) { return rangeRef(r).replace(/^Ин \d+:/, 'ст. '); }
  function entityTab(n, tabId) {
    var t = chapterTabs(n).filter(function (x) { return x.id === tabId; })[0]; if (!t) return '';
    if (!t.items.length) {
      return '<div class="tempty">' + tileIc(tabId === 'people' ? 'person' : 'pin') + '<b>' + (tabId === 'people' ? 'Новых имён нет' : 'Мест по имени нет') + '</b><p>В Ин ' + n + ' ' + (tabId === 'people' ? 'никто не назван по имени.' : 'Иоанн не называет ни одного места.') + ' Где и когда: ' + esc(chWhen(n)) + '.</p>' +
        (tabId !== 'people' && H.on('bsa.map') ? '<button class="btn ghost" data-act="page" data-id="map" data-p="">' + I('map', 18, 'currentColor', 2) + 'Открыть карту</button>' : '') + '</div>';
    }
    function first(it) { return it.verses.slice().sort(function (a, b) { return vOf(a) - vOf(b); })[0]; }
    var items = t.items.slice().sort(function (a, b) { return vOf(first(a)) - vOf(first(b)); });  // по порядку появления в тексте
    return '<div class="trows">' + items.map(function (it) {
      var e = ent(it.entityId), p = e.type === 'person' ? personBlock(it.entityId) : null, c = it.verses.length;
      return trow({ act: 'ent', id: it.entityId, cls: e.type, thumb: avatarOf(it.entityId, 's48'), title: e.name, sub: (p && p.subtitle) || e.short || '', tail: '<span class="sr-only">впервые </span>' + esc(shortRef(first(it))), attr: c > 1 ? ' aria-description="Упоминаний в главе: ' + c + '"' : '' });
    }).join('') + '</div>';
  }
  function pathDots(cur, all) { var s = ''; for (var i = 1; i <= LAST; i++) s += '<i class="' + (all || (i < cur && H.isRead(i)) ? 'done' : i === cur ? 'now' : H.isRead(i) ? 'done' : '') + '"></i>'; return '<div class="path" aria-label="Путь по книге: прочитано ' + H.readCount() + ' из ' + LAST + '">' + s + '</div>'; }
  // Что найдено в главе: факты и ответы читателя
  function foundRow(n) {
    var ms = G() ? gMarks(n) : [], cells = [];
    function count(kind) { var all = ms.filter(function (g) { return g.mark.kind === kind; }); return { all: all.length, got: all.filter(function (g) { return gDone(g.mark); }).length }; }
    var f = count('fact'), q = count('question');
    if (f.all) cells.push([f.got + ' из ' + f.all, 'фактов главы открыто']);
    if (q.all) cells.push([q.got + ' из ' + q.all, 'вопросов с вашим ответом']);
    cells.push([H.sparks(), '★ за находки']);
    return '<div class="found">' + cells.map(function (c) { return '<span><b>' + c[0] + '</b>' + c[1] + '</span>'; }).join('') + '</div>';
  }
  // Чем кончается глава — её последний стих, без пересказа и толкования
  function lastLine(n) {
    var v = CH[n].verses[CH[n].verses.length - 1];
    return '<figure class="ce-last"><blockquote>' + esc(v.t) + '</blockquote><figcaption><button data-act="goverse" data-id="' + v.id + '">Так кончается глава · ' + esc(ref(v.id)) + '</button></figcaption></figure>';
  }
  // Конец главы: чем закончилось, один вопрос и «дверь» дальше. Остальное — по желанию, внутри раскрывающейся строки
  function chapterEnd(n) {
    var h = '<div class="cut">· · ·</div>';
    var ge = G() ? gEnd(n) : '';
    if (!ge) {
      var evs = chEvents(n);
      var deep = (evs.length ? '<ul class="endev">' + evs.map(function (e) { return '<li><button data-act="goverse" data-id="' + e.ref.split('-')[0] + '"><b>' + esc(e.title) + '</b><span>' + esc(rangeRef(e.ref)) + '</span></button></li>'; }).join('') + '</ul>' : '') + foundRow(n) + meetBtn(n);
      ge = '<section class="chend" id="end"><header class="ce-h"><span class="ok' + (H.isRead(n) ? ' on' : '') + '">' + I('check', 18, 'currentColor', 2.6) + '</span><h2 data-done="Глава ' + n + ' прочитана">' + (H.isRead(n) ? 'Глава ' + n + ' прочитана' : 'Конец главы ' + n) + '</h2></header>' +
        (n === LAST ? '' : lastLine(n)) + pathDots(n) + (deep ? '<details class="ce-more"><summary><span>Что было в главе</span>' + I('down', 16, 'currentColor', 2.4) + '</summary><div class="ce-deep">' + deep + '</div></details>' : '') + '</section>';
    }
    if (n === LAST) return h + finaleHtml(ge + '<div id="jend"></div>');  // в конце книги сначала большая картина, потом вопрос
    return h + ge + '<div id="jend"></div>' + doorHtml(n);
  }
  // «Дверь»: верхняя часть — ровно та обложка, с которой начнётся следующая глава
  function doorHtml(n) {
    var m = n + 1, b = H.on('bsa.illustrations') ? ill(m) : null, img = b && b.image;
    return '<section class="door' + (img ? '' : ' typo') + (m === 6 ? ' lit6' : '') + '" id="door" aria-label="Следующая глава: ' + m + '">' +
      '<div class="drow">' + (n > 1 ? '<button data-act="read" data-ch="' + (n - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button>' : '<span></span>') + '<button class="mid" data-act="chpick">Все главы' + I('down', 15, 'currentColor', 2.2) + '</button></div>' +
      '<button class="dface" data-act="door" data-ch="' + m + '" style="' + tintVars(m) + '" aria-label="Читать главу ' + m + (chName(m) ? ': ' + esc(chName(m)) : '') + '">' + (img ? '<img class="ill" loading="lazy" decoding="async" src="' + img + '" alt=""' + coverAttrs(b) + '>' : '') + '<span class="shade"></span>' + posterHtml(m, 'span') + '<span class="dtop"></span></button>' +
      '<p class="first"><span class="mono">Далее</span>«' + esc(CH[m].verses[0].t) + '»</p>' +
      '<button class="btn go" data-act="door" data-ch="' + m + '">Читать главу ' + m + I('arrow', 18, 'currentColor', 2.4) + '</button></section>';
  }

  /* ---------- Финал книги (после Ин 21) ---------- */
  function finaleHtml(mid) {
    var read = H.readCount(), tiles = '', places = {}, mine = [];
    for (var i = 1; i <= LAST; i++) {
      var b = H.on('bsa.illustrations') ? ill(i) : null, img = b && b.image, done = H.isRead(i);
      tiles += '<button class="' + (done ? 'on' : '') + '" style="' + tintVars(i) + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + (chName(i) ? ': ' + esc(chName(i)) : '') + (done ? ', прочитана' : ', ещё не прочитана') + '">' + (img ? thumbHtml(img) : '') + '<b>' + i + '</b></button>';
      if (done) CH[i].verses.forEach(function (v) { (MENT[v.id] || []).forEach(function (m) { if (ent(m.e).type === 'place') places[m.e] = 1; }); });
      if (G()) gMarks(i).forEach(function (g) { if (g.mark.kind === 'question' && g.mark.answered) mine.push(g); });
    }
    var facts = BSA.discoveries.list('bsa.research', 'fact').length, pl = Object.keys(places).length, answers = mine.length;
    // вершина книги — собственные слова читателя: до трёх ответов из начала, середины и конца пути
    var pick = mine.length > 3 ? [mine[0], mine[Math.floor(mine.length / 2)], mine[mine.length - 1]] : mine;
    var said = pick.length ? '<div class="myans fmine"><h4>Ваши ответы по дороге</h4>' + pick.map(function (g) { var a = g.mark.answered; return '<button data-act="goverse" data-id="' + g.verseId + '"><b>' + esc(g.mark.text) + '</b><span>' + esc(a.text || a.label || '') + ' · ' + esc(ref(g.verseId)) + '</span></button>'; }).join('') + '</div>' : '';
    var stats = [[read, plural(read, 'глава', 'главы', 'глав')], [facts, plural(facts, 'факт', 'факта', 'фактов')], [pl, plural(pl, 'место', 'места', 'мест')], [answers, plural(answers, 'ответ', 'ответа', 'ответов')]];
    var last = VERSE['JHN.21.25'];
    function way(act, attr, ic, title, sub) { return '<button class="trow" data-act="' + act + '"' + attr + '>' + tileIc(ic) + '<span class="t"><b>' + title + '</b><span>' + sub + '</span></span><span class="tail">' + I('right', 18, 'currentColor', 2) + '</span></button>'; }
    var art = H.on('bsa.illustrations') ? ill(LAST) : null, big = art && art.image;
    // финал: одна картина на весь экран и спокойные последние слова книги
    return '<section class="fin" id="door" aria-label="Конец Евангелия от Иоанна">' +
      '<div class="fhero' + (big ? '' : ' typo') + '" style="' + tintVars(LAST) + '">' + (big ? '<img decoding="async" src="' + big + '" alt="Иллюстрация к главе ' + LAST + '">' : '') + '<span class="shade"></span><div class="fcap">' +
      (read === LAST ? '<h2 class="whole">Книга прочитана</h2>' : '<h2>Конец Евангелия</h2>') +
      (last ? '<blockquote>' + esc(last.t) + '<cite>Ин 21:25</cite></blockquote>' : '') + '</div></div>' +
      (mid || '') +
      '<div class="fmos">' + tiles + '</div>' +
      '<p class="fsub">' + (read === LAST ? 'Двадцать одна глава Евангелия от Иоанна позади.' : 'Прочитано ' + read + ' из ' + LAST + '. Тёмные плитки — главы, где вы ещё не были.') + '</p>' +
      '<div class="found four">' + stats.map(function (s) { return '<span><b>' + s[0] + '</b>' + s[1] + '</span>'; }).join('') + '</div>' + said +
      '<div class="trows">' + (H.on('bsa.map') ? way('page', ' data-id="map" data-p=""', 'map', 'Карта', 'Все места книги') : '') +
      (H.on('bsa.dossier') ? way('fmtlib', ' data-id="bsa.dossier"', 'person', 'Люди', 'Кто встретился в двадцати одной главе') : '') +
      (G() ? way('rguide', '', 'doc', 'Путеводитель', 'План книги и ваши находки') : '') +
      way('page', ' data-id="game"', 'game', 'Заместитель Пилата', 'Решения по событиям Евангелия') + '</div>' +
      '<div class="drow"><button data-act="read" data-ch="' + (LAST - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Глава ' + (LAST - 1) + '</button><button class="mid" data-act="read" data-ch="1">Сначала · глава 1</button></div></section>';
  }
  // Глава засчитана уже на экране: цифры и заголовок финала обновляем на месте, мозаика и прокрутка не трогаются
  function finaleRefresh() {
    var old = app.querySelector('.fin'); if (!old) return;
    gReset(); var d = document.createElement('div'); d.innerHTML = finaleHtml(); var nw = d.firstChild;
    ['.fcap h2', '.fsub', '.found.four'].forEach(function (q) { var a = old.querySelector(q), b = nw.querySelector(q); if (a && b) a.replaceWith(b); });
    var A = old.querySelectorAll('.fmos button'), B = nw.querySelectorAll('.fmos button');
    A.forEach(function (x, i) { x.className = B[i].className; x.setAttribute('aria-label', B[i].getAttribute('aria-label')); });
  }
  // Мозаика складывается один раз, когда доехала до экрана
  var finDone = false;
  function finaleWatch(sc) {
    var m = sc.querySelector('.fmos'); if (!m || finDone || reduced() || !window.IntersectionObserver || !m.animate) return;
    var io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect(); finDone = true;
      [].forEach.call(m.children, function (t, i) { t.animate([{ opacity: 0, scale: '.7', translate: '0 18px' }, { opacity: 1, scale: '1', translate: '0 0' }], { duration: 460, delay: i * 26, easing: EASE_IN, fill: 'backwards' }); });
    }, { root: sc, threshold: .2 });
    io.observe(m);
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
  // Заранее подгрузить портреты и карты людей и мест главы, чтобы шторки открывались с картинкой,
  // и обложки соседних глав — распакованными, чтобы переход не начинался с пустой рамки
  var warmed = [], preloadT = 0;
  function warmImg(src) {
    if (warmed.some(function (x) { return x.getAttribute('src') === src; })) return;
    var im = new Image(); im.src = src; if (im.decode) im.decode().catch(function () {});
    warmed.push(im); if (warmed.length > 6) warmed.shift();
  }
  function preloadChapter(n) {
    clearTimeout(preloadT);
    preloadT = setTimeout(function () {
      [n + 1, n - 1].forEach(function (m) { var b = m >= 1 && m <= LAST && H.on('bsa.illustrations') ? ill(m) : null; if (b && b.image) warmImg(b.image); });
      chapterTabs(n).forEach(function (t) { t.items.forEach(function (it) {
        var b = ent(it.entityId).type === 'person' ? personBlock(it.entityId) : placeBlock(it.entityId), src = b && (fl(b.flat) || b.image);
        if (src) new Image().src = src;
      }); });
    }, 700);
  }
  var navHold = false;
  function afterReader() {
    preloadChapter(ui.ch); wireRibbon(); paintPlaces();
    var sc = document.getElementById('rscroll'); if (!sc) return;
    var st = document.getElementById('sticky'), bar = document.getElementById('rbar'), cbar = document.getElementById('cbar'), n = ui.ch;
    var marked = H.isRead(n), body = document.getElementById('chbody');
    navHold = false;
    if (body && ui.chTab !== 'text') body.style.minHeight = (sc.clientHeight - 200) + 'px';  // смена вкладки не дёргает высоту
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(alignMarks);
    // глубина обложки: картинка едет медленнее плаката (только transform, по кадру)
    var cim = sc.querySelector('.cover.rc > img.ill'), cv = sc.querySelector('.cover.rc > canvas.air'), still = reduced(), raf = 0, was = 0;
    function depth() {
      raf = 0; var y = Math.min(560, Math.max(0, sc.scrollTop)); if (y === was) return; was = y;
      var t = y ? 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)' : '';
      if (cim) cim.style.transform = t; if (cv) cv.style.transform = t;
    }
    if (!still && cim) { sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(depth); }, { passive: true }); depth(); }
    var fh0 = sc.querySelector('.fhero'); if (fh0) fh0.style.height = sc.clientHeight + 'px';
    airStart(cv, n); revealCover(n); finaleWatch(sc); doorPull(sc); wireVoices(sc, n); wireMoment(sc); pWarm(n);
    alignMarks();  // после всех замеров: значки только пишут свои позиции
    // в конце главы идут итог, материал и «дверь»: плашка Путеводителя внизу там лишняя и закрывала бы кнопку следующей главы
    function atEnding() {
      if (later) return;  // конец главы ещё не на месте — проверим, когда дорисуется
      var end = sc.querySelector('.fin') || document.getElementById('end') || sc.querySelector('.door'), scr = sc.parentNode;
      if (end && scr) scr.classList.toggle('ending', sc.scrollTop + sc.clientHeight > end.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop + 120);
      // большая картина финала — одна на экране: шапка и меню уходят
      var fh = sc.querySelector('.fhero');
      if (fh && scr) {
        var r = fh.getBoundingClientRect(), R = sc.getBoundingClientRect(), on = r.top < R.top + R.height * .35 && r.bottom > R.top + R.height * .65;
        scr.classList.toggle('atfin', on);
      }
    }
    sc.addEventListener('scroll', atEnding, { passive: true });
    laterThen(atEnding);
    // вернулись в читалку уже на «двери» (прокрутка восстановлена, события не было) — меню не должно лечь на её кнопку
    setTimeout(function () {
      atEnding();
      var nav = document.getElementById('nav'), door = sc.querySelector('.door'), bottom = sc.scrollTop + sc.clientHeight;
      if (nav && door && sc.isConnected && bottom < sc.scrollHeight - 12 && bottom > door.offsetTop + 300 && sc.scrollTop > 0) { navHold = true; nav.classList.add('hide'); }
    }, 90);
    sc.addEventListener('scroll', function () {
      st.classList.toggle('show', sc.scrollTop > 550);
      if (later) { sc._y = sc.scrollTop; return; }
      var end = sc.querySelector('.fhero') || document.getElementById('end'), lim = end ? end.offsetTop - sc.clientHeight * 0.6 : sc.scrollHeight;
      var p = Math.max(0, Math.min(1, sc.scrollTop / Math.max(1, lim)));
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
      if (cbar) cbar.style.transform = 'scaleX(' + p + ')';
      // нижнее меню: прячется при чтении вниз, возвращается при прокрутке вверх и у конца главы.
      // Пока на экране «дверь», меню не мешает её кнопке: возвращается только в самом низу, под кнопкой
      var nav = document.getElementById('nav'), dy = sc.scrollTop - (sc._y || 0);
      var bottom = sc.scrollTop + sc.clientHeight, atEnd = bottom >= sc.scrollHeight - 12;
      var door = document.querySelector('#door.door');
      var endTop = end ? end.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop : 1e9;
      navHold = !!door && !atEnd && bottom > door.offsetTop + 300;
      if (nav && Date.now() < navCalm) { sc._y = sc.scrollTop; nav.classList.remove('hide'); dy = 0; }
      else if (nav) {
        if (Math.abs(dy) > 6) { nav.classList.toggle('hide', dy > 0 && sc.scrollTop > 400 && bottom <= endTop - 80); sc._y = sc.scrollTop; navBack(); }
        if (bottom > endTop - 80) nav.classList.remove('hide');
        if (navHold) nav.classList.add('hide'); else if (atEnd) nav.classList.remove('hide');
      }
      if (ui.chTab === 'text') trackBookmark(sc);
      if (!marked && end && bottom > endTop + 60) { marked = true; BSA.progress.markRead('JHN.' + n); if (n === LAST) finaleRefresh(); delete ui.pos[n]; saveUi(); document.querySelectorAll('.gcn,.gpl,.gcnt').forEach(function (x) { x.textContent = gCnt(); }); var hh = end.querySelector('h2'); if (hh) hh.textContent = hh.dataset.done || hh.textContent; var gok = document.querySelector('#end .ok'); hh = document.querySelector('#end h2[data-done]'); if (hh) hh.textContent = hh.dataset.done; if (gok) gok.classList.add('on'); gReset();
 }
    }, { passive: true });
  }
  // нижнее меню вернуть, когда прокрутка остановилась
  var navT = null;
  function navBack() { clearTimeout(navT); navT = setTimeout(function () { var n = document.getElementById('nav'); if (n && !navHold) n.classList.remove('hide'); }, 700); }
  /* Вкладка главы: перерисовка без прыжка — где читатель был, там и остаётся (или у начала списка) */
  function switchTab(id) {
    if (id === ui.chTab) return;
    var sc = document.getElementById('rscroll'), rib = app.querySelector('.rib'), y = sc ? sc.scrollTop : 0, x = (document.getElementById('ribtr') || {}).scrollLeft;
    var top = rib ? rib.offsetTop - 56 : 0;
    if (ui.chTab === 'text' && y > 700 && ui.gIntro) ui.gIntro[ui.ch] = 1;  // уже читал дальше — плашка Путеводителя остаётся кружком
    // куда встать после перерисовки, решаем здесь — значит, старые запомненные места не нужны и длинный текст можно дорисовать следом
    var k = 'bible:' + ui.ch + ':' + id; delete scrollMem[k]; delete ancMem[k];
    ui.chTab = id; render();
    var s2 = document.getElementById('rscroll'), tr = document.getElementById('ribtr');
    if (s2) s2.scrollTop = Math.min(y, Math.max(0, top));
    if (tr && x != null) tr.scrollLeft = x;
  }
  /* Системная «Назад»: записи истории = глубина экранов (страницы стека, шторка, читалка из другой вкладки); состояние — источник правды, render() записей не плодит */
  var hN = 0, hT = null, hBusy = false, sheetOn = false, tabBack = null, jumpBack = null;
  try { history.replaceState({ bsa: 0 }, ''); } catch (e) {}
  function hSync() { clearTimeout(hT); hT = setTimeout(hDo, 40); }
  function hDo() {
    if (hBusy) return;
    var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0) + (viewer && !viewer.closing ? 1 : 0);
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
      var vw = viewer && !viewer.closing ? 1 : 0;
      var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0) + vw, jb = null, re = null;
      if (vw && want > to) { closeViewer(); if (--want <= to) return; }  // «Назад» из полной иллюстрации — без перерисовки
      for (; want > to; want--) {
        re = null;
        if (sheetOn) { closeSheet(true); }
        else if (ui.stack.length) re = ui.stack.pop().reSheet || null;
        else if (jumpBack) { jb = jumpBack; jumpBack = null; ui.ch = jb.ch; ui.chTab = 'text'; ui.noAnc = true; saveUi(); }
        else if (tabBack) { ui.tab = tabBack; tabBack = null; saveUi(); }
      }
      if (jb) scrollMem['bible:' + jb.ch + ':text'] = jb.y;
      render();
      if (jb) { var rs = document.getElementById('rscroll'); if (rs) rs.scrollTop = jb.y; }
      if (re) re();  // страница была открыта из шторки — вернуть шторку
    } finally { hBusy = false; hSync(); }
  });
  var bmT = null;
  function trackBookmark(sc) {
    clearTimeout(bmT); bmT = setTimeout(function () {
      if (sc.scrollTop < 300) return;  // у обложки закладку не двигаем: пролистал вверх, чтобы нажать «Слои» — не значит «начать заново»
      var vs = sc.querySelectorAll('.v'), top = sc.getBoundingClientRect().top + (voicesOn() ? 152 : 120);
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
    laterFlush();
    var sc = document.getElementById('rscroll'), el = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!el) return;
    ui.gJump = Date.now() + 1500;  // переход к стиху — не чтение: плашка Путеводителя не всплывает
    var y = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - (voicesOn() ? 162 : 130);
    sc.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
  function goRead(n, vid, ref) { closeSheet(true); closeAsk(true); var rs0 = document.getElementById('rscroll'); ui.stack = []; if (ui.tab !== 'bible') tabBack = ui.tab; else if (ref && ref !== 2 && !jumpBack) jumpBack = { ch: ui.ch, y: rs0 ? rs0.scrollTop : scrollMem['bible:' + ui.ch + ':text'] || 0 }; ui.tab = 'bible'; ui.ch = Math.max(1, Math.min(LAST, n)); ui.chTab = 'text'; ui.noAnc = true; delete scrollMem['bible:' + ui.ch + ':text']; delete ancMem['bible:' + ui.ch + ':text']; if (!vid && (!ref || ref === 2) && ui.pos[ui.ch] > 1) vid = 'JHN.' + ui.ch + '.' + ui.pos[ui.ch]; if (ref) engageLater(ui.ch, vid); else { clearTimeout(engT); ui.eng = ui.ch; ui.refNav = false; ui.bm = { ch: ui.ch, v: vid ? vOf(vid) : 1 }; } saveUi(); render(); if (vid) setTimeout(function () { scrollToVerse(vid); }, 30); }

  /* «Дверь»: картинка следующей главы без склейки становится её обложкой, страница встаёт на самый верх */
  var doorBusy = false;
  function openDoor(m) {
    var door = document.querySelector('#door.door'), face = door && door.querySelector('.dface');
    if (doorBusy) return;
    delete ui.pos[m];  // «дверь» — это чтение дальше: с первого стиха
    if (!face || reduced() || !face.animate) { transition('fade', function () { goRead(m); }); return; }
    doorBusy = true;
    var old = app.querySelector(':scope > .screen'), os = old.querySelector('.scroll'), y0 = os.scrollTop;
    var from = face.getBoundingClientRect().top - app.getBoundingClientRect().top;
    pruneScreen(old);  // в призраке остаётся только то, что сейчас на экране
    var ghost = document.createElement('div'); ghost.className = 'tghost'; underNav(ghost);
    face.style.visibility = 'hidden';
    revealed = m;
    transition('none', function () { goRead(m); });
    var scr = app.querySelector(':scope > .screen'), cover = scr && scr.querySelector('.cover.rc');
    if (!cover) { doorBusy = false; return; }
    ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
    ghost.appendChild(old); neuter(ghost);
    ghost.addEventListener('scroll', function (e) { e.stopPropagation(); }, true);
    app.insertBefore(ghost, app.firstChild); os.scrollTop = y0;
    scr.style.zIndex = 1;
    var cim = cover.querySelector('img.ill'); if (cim) cim.decoding = 'sync';
    var opts = function (d, delay, ease) { return { duration: d, delay: delay || 0, easing: ease || EASE_IN, fill: 'backwards' }; };
    var fly = cover.animate([{ transform: 'translate3d(0,' + from + 'px,0)' }, { transform: 'translate3d(0,0,0)' }], opts(560, 0, EASE_MOVE));
    var rest = [].filter.call(cover.parentNode.children, function (c) { return c !== cover; }).concat([].slice.call(cover.querySelectorAll('.top3,.vexp')));
    rest.forEach(function (el) { el.animate([{ opacity: 0 }, { opacity: 1 }], opts(280, 340, 'linear')); });
    ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'linear', fill: 'both' });
    var done = function () { if (!doorBusy) return; doorBusy = false; ghost.remove(); scr.style.zIndex = ''; };
    fly.onfinish = done; setTimeout(done, 900);
  }
  // Потянуть дальше у самого низа — та же «дверь» (только пальцем: колесо мыши случайно не откроет)
  function doorPull(sc) {
    var y0 = null, pull = 0;
    function go() { return sc.querySelector('.door .go'); }
    sc.addEventListener('touchstart', function (e) { var d = sc.querySelector('.door'); y0 = d && e.touches.length === 1 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4 ? e.touches[0].clientY : null; pull = 0; }, { passive: true });
    sc.addEventListener('touchmove', function (e) {
      if (y0 == null) return;
      pull = Math.max(0, y0 - e.touches[0].clientY);
      var b = go(); if (b) b.style.setProperty('--pull', Math.min(1, pull / 110).toFixed(2));
    }, { passive: true });
    function end(e) {
      var b = go(); if (b) b.style.removeProperty('--pull');
      if (y0 != null && pull >= 110 && e.type === 'touchend' && b) openDoor(+b.dataset.ch);
      y0 = null;
    }
    sc.addEventListener('touchend', end); sc.addEventListener('touchcancel', end);
  }
  // Свайп по тексту — соседняя глава
  var swc = null;
  app.addEventListener('touchstart', function (e) {
    swc = e.touches.length === 1 && e.target.closest && e.target.closest('.scr') && !e.target.closest('.gm,mark') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp } : null;
  }, { passive: true });
  app.addEventListener('touchend', function (e) {
    var s = swc; swc = null;
    if (!s || viewer || sheetOn || e.timeStamp - s.t > 600 || (window.getSelection && String(window.getSelection()))) return;
    var dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
    if (Math.abs(dx) < 80 || Math.abs(dx) < Math.abs(dy) * 2.2) return;
    var n = ui.ch + (dx < 0 ? 1 : -1); if (n < 1 || n > LAST) return;
    swallowClick();
    var rb = ui.bm; goRead(n, null, rb && rb.ch !== n && rb.v > 1 && !H.isRead(rb.ch) ? 2 : undefined);
  }, { passive: true });
  // Окно изменилось (поворот, размер): значки на поле заново по своим строкам, холст — по новой обложке
  var rsT = null;
  window.addEventListener('resize', function () {
    clearTimeout(rsT); rsT = setTimeout(function () {
      var cv = app.querySelector(':scope > .screen .cover.rc > canvas.air'); if (cv) airStart(cv, ui.ch);
      alignMarks();
    }, 180);
  });
  /* ---------- Вопрос и факт у стиха: одна шторка Путеводителя (11-guide.js) ---------- */
  function openAsk(fid, vid) {
    var m = gMarkBy(fid, vid); if (!m) return;
    gOpenCloud(m.kind === 'question' ? 'q' : 'f', fid, vid);
  }
  function closeAsk() { if (gOpenNow) gCloseCloud(); }

  /* ---------- Шторки ---------- */
  var sheetOnClose = null, sheetRe = null;  // sheetRe — как открыть эту шторку заново (страница, открытая из шторки, по «назад» возвращает в неё)
  var sheetFrom = null;  // кнопка, с которой открыт лист: на неё вернём фокус
  function openSheet(html, opt) {
    var act = document.activeElement, fkey = focusKey(act);
    if (fkey && !(act.closest && act.closest('#layer'))) sheetFrom = fkey;
    opt = opt || {}; closeSheet(true); sheetOn = true; hSync(); app.querySelectorAll('.shint').forEach(function (x) { x.remove(); });
    var layer = document.getElementById('layer');
    layer.innerHTML = '<div class="scrim" data-act="sclose" aria-hidden="true"></div><section class="sheet' + (opt.cls ? ' ' + opt.cls : '') + '" role="dialog" aria-modal="true"' + (opt.label ? ' aria-label="' + esc(opt.label) + '"' : '') + ' style="' + (opt.top ? 'top:' + opt.top + 'px;max-height:none' : '') + '"><span class="grab"></span><button class="sr-only" data-act="sclose">Закрыть</button>' + (opt.x !== false ? '<button class="sx" data-act="sclose" aria-label="Закрыть">' + I('close', 18, 'currentColor', 2.4) + '</button>' : '') + '<div class="body">' + html + '</div></section>';
    sheetOnClose = opt.onClose || null; sheetRe = opt.re || null;
    var sh = layer.querySelector('.sheet'), sc = layer.querySelector('.scrim');
    revealImgs(layer);
    if (opt.instant) {  // лист уже стоял на экране и только обновился — второй раз не выезжает
      sh.classList.add('instant', 'in'); sc.classList.add('instant', 'in');
      requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.remove('instant'); sc.classList.remove('instant'); }); });
    } else requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.add('in'); sc.classList.add('in'); }); });
    dragSheet(sh, sc);
    if (fkey) { sh.tabIndex = -1; if (!(opt.instant && focusOn(sh.querySelector(fkey)))) sh.focus({ preventScroll: true }); }
  }
  // Тянуть шторку вниз: идёт за пальцем 1:1, вверх — с сопротивлением; закрывает расстояние или быстрый взмах.
  // Прокрутка содержимого жест не начинает: тянется только за верх шторки или когда всё внутри прокручено до начала.
  function dragSheet(sh, sc) {
    var g = null;
    function scrolled(el) { for (; el && el !== sh; el = el.parentNode) if (el.scrollTop > 0) return true; return false; }
    function start(x, y, t, time) {
      if (sh.classList.contains('out')) return;
      var top = y - sh.getBoundingClientRect().top < 64;
      if (t.closest('input,textarea,select,[contenteditable]') || (!top && scrolled(t))) return;
      g = { x: x, y: y, t: t, top: top, on: false, dy: 0, vy: 0, py: y, pt: time };
    }
    function move(x, y, time, e) {
      if (!g) return;
      var dx = x - g.x, dy = y - g.y;
      if (!g.on) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) { if (dy > 0 && e.cancelable && !scrolled(g.t)) e.preventDefault(); return; }
        if (Math.abs(dx) > Math.abs(dy) || (dy < 0 && !g.top) || (!g.top && scrolled(g.t))) { g = null; return; }
        g.on = true; g.y = y; g.h = sh.offsetHeight; sh.classList.add('drag'); sc.classList.add('drag'); dy = 0;
      }
      if (e.cancelable) e.preventDefault();
      if (time > g.pt) { g.vy = (y - g.py) / (time - g.pt); g.py = y; g.pt = time; }
      g.dy = dy;
      sh.style.transform = 'translateY(' + (dy > 0 ? dy : -Math.pow(-dy, 0.7)) + 'px)';
      sc.style.opacity = Math.max(0, 1 - Math.max(0, dy) / g.h);
    }
    function end(time, cancel) {
      var s = g; g = null; if (!s || !s.on) return;
      var vy = time - s.pt > 90 ? 0 : s.vy, close = !cancel && s.dy > 8 && (vy > 0.5 || (s.dy > Math.min(140, s.h * 0.33) && vy > -0.2));
      sh.classList.remove('drag'); sc.classList.remove('drag');
      if (close) sh.classList.add('fling');
      sh.style.transform = ''; sc.style.opacity = '';
      swallowClick();  // отпускание после свайпа не должно нажать то, что под пальцем
      if (close) closeSheet();
    }
    sh.addEventListener('touchstart', function (e) { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY, e.target, e.timeStamp); else end(e.timeStamp, true); }, { passive: true });
    sh.addEventListener('touchmove', function (e) { move(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp, e); }, { passive: false });
    sh.addEventListener('touchend', function (e) { end(e.timeStamp); });
    sh.addEventListener('touchcancel', function (e) { end(e.timeStamp, true); });
    sh.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button) return;
      start(e.clientX, e.clientY, e.target, e.timeStamp);
    });
    sh.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || !g) return; var was = g.on; move(e.clientX, e.clientY, e.timeStamp, e); if (g && g.on && !was) try { sh.setPointerCapture(e.pointerId); } catch (x) {} });
    sh.addEventListener('pointerup', function (e) { if (e.pointerType !== 'touch') end(e.timeStamp); });
    sh.addEventListener('pointercancel', function (e) { if (e.pointerType !== 'touch') end(e.timeStamp, true); });
    sh.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  function swallowClick() {
    function stop(e) { e.stopPropagation(); e.preventDefault(); }
    window.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(function () { window.removeEventListener('click', stop, { capture: true }); }, 350);
  }
  function closeSheet(instant) {
    var layer = document.getElementById('layer'); if (!layer) return;
    var sh = layer.querySelector('.sheet'), sc = layer.querySelector('.scrim'); if (!sh || (!instant && sh.classList.contains('out'))) return;
    sheetOn = false; hSync();
    var cb = sheetOnClose; sheetOnClose = null;
    app.querySelectorAll('.e.on, .v.sel').forEach(function (x) { x.classList.remove('on'); x.classList.remove('sel'); });
    if (instant) { goneSheet = [].slice.call(layer.children); setTimeout(function () { goneSheet = null; }, 0); layer.innerHTML = ''; if (cb) cb(); return; }
    sh.classList.remove('in'); sc.classList.remove('in'); sh.classList.add('out'); sc.classList.add('out');
    if (sheetFrom && sh.contains(document.activeElement)) focusOn(app.querySelector(':scope > .screen ' + sheetFrom));
    sheetFrom = null;
    setTimeout(function () { if (layer.contains(sh)) layer.innerHTML = ''; if (cb) cb(); }, 260);
  }
  function nameSize(name) { var t = String(name), w = t.split(/\s+/).reduce(function (m, x) { return Math.max(m, x.length); }, 0); return t.length > 26 ? 18 : t.length > 16 ? 20 : w <= 9 ? 28 : w <= 12 ? 24 : 20; }
  function eventsHere(id) { return (ENT.events || []).filter(function (e) { return (e.participants || []).indexOf(id) >= 0 && e.ref.indexOf('JHN.' + ui.ch + '.') === 0; }); }
  function factsLine(id) { var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; return f && f.counter && f.counter.total ? 'факты ' + f.counter.open + ' из ' + f.counter.total : ''; }

  function openEntity(id, verse) {
    var e = ent(id);
    if (e.type === 'person') return openPerson(id, verse);
    if (e.type === 'place') return openPlace(id, verse);
    openSheet('<div class="pad"><span class="mono">Группа</span><h2>' + esc(e.name) + '</h2><p class="desc">' + esc(e.desc || e.short || '') + '</p>' + firstLine(e, id) + '</div>');
  }
  function tagsHtml(tags, id, max) { if (!tags.length) return ''; var vis = tags.slice(0, max || 3), more = tags.length - vis.length; return '<div class="tags">' + vis.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + (more > 0 ? '<button class="tag" data-act="alltags" data-id="' + esc(id) + '">+' + more + '</button>' : '') + '</div>'; }
  // Шапка превью места/маршрута: картинка формата; если формат даёт живую карту (embed) — она проявляется поверх, когда отрисуется
  function coverHead(src, chip, embed) {
    return '<div class="phead" style="height:auto;aspect-ratio:8/5;background:var(--surface-2)"><img src="' + esc(src) + '" alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' +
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
    return '<div class="phead" style="background:linear-gradient(180deg,' + c[0] + ' 0%,' + c[1] + ' 58%,var(--sheet) 100%)">' + (backdrop ? '<img class="backdrop" src="' + esc(backdrop) + '" alt="" draggable="false">' : '<div class="glow"></div>') + '<div class="bwrap">' + (!src ? '' : /^\s*<svg/.test(src) ? '<div class="flat">' + src + '</div>' : '<img class="flat" src="' + esc(src) + '" alt="" draggable="false">') + (live ? '<iframe class="flat lv" src="' + esc(live + (ui.theme === 'light' ? '&pal=parchment' : '')) + '" title="Карта" tabindex="-1" aria-hidden="true"></iframe>' : '') + '</div>' +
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
      return openSheet(h, { label: 'Маршрут', re: function () { openRoute(rid); } });
    }
    var h = rb.image ? coverHead(rb.image, chip) : '<div class="phead" style="height:330px;background:#3A4B33">' + mapSvg({ route: path, h: 330 }) + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(31,43,49,0) 70%,var(--sheet) 100%)"></div><span class="chip" style="position:absolute;top:24px;left:20px;background:rgba(15,23,26,.55);display:flex;align-items:center;gap:6px">' + chip + '</span></div>';
    h += '<div class="pad" style="padding-top:' + (rb.image ? 16 : 12) + 'px"><div><h2 style="font-size:24px">' + esc(r.title || (ent(r.from).name + ' → ' + ent(r.to).name)) + '</h2><span class="meta">' + path.length + ' ' + plural(path.length, 'точка', 'точки', 'точек') + (r.inferred ? ' · начало по контексту' : '') + '</span></div>' + (rb.desc ? '<p class="desc">' + esc(rb.desc.split(/(?<=\.)\s+/).filter(function (x) { return /км/.test(x); }).join(' ') || rb.desc) + '</p>' : '') +
      '<div style="display:flex;flex-direction:column;gap:10px">' + path.map(function (p, i) { return '<button class="erow" style="border:0;padding:0" data-act="ent" data-id="' + esc(p) + '">' + avatarOf(p, 's40') + '<span class="t"><b>' + esc(ent(p).name) + '</b><span>' + (i === 0 ? 'Начало пути' : i === path.length - 1 ? 'Цель пути' : 'По дороге') + '</span></span></button>'; }).join('') + '</div>' +
      '<button class="btn w" data-act="page" data-id="map" data-p="' + esc(rid) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button></div>';
    openSheet(h, { label: 'Маршрут', cls: rb.image ? 'onmap' : '', re: function () { openRoute(rid); } });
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
    function who(label, ids) { return '<button class="link-card" data-act="ent" data-id="' + esc(ids[0]) + '"><span class="stack">' + ids.map(function (x) { return avatarOf(x, 's40'); }).join('') + '</span><span class="t"><span class="mono">' + label + '</span><b>' + ids.map(function (x) { return esc(ent(x).name); }).join(', ') + '</b></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; }
    var h = '<div class="pad"><span class="mono num">' + esc(ref(vid)) + '</span><p class="vtxt">' + esc(verseQuote(vid, 1)) + '</p><div class="acts">' + [['copy', 'Копировать'], ['share', 'Поделиться'], ['mark', 'Закладка']].map(function (x) { return x[0] === 'mark' ? '<button data-act="toast" data-msg="В полной версии: закладки на стихи."><span class="c">' + I(x[0], 22) + '</span>' + x[1] + '</button>' : '<button data-act="v' + x[0] + '" data-vid="' + vid + '"><span class="c">' + I(x[0], 22) + '</span>' + x[1] + '</button>'; }).join('') + '</div>';
    if (sp) h += '<div style="display:flex;flex-direction:column;gap:8px">' + who('Кем сказано', sp.from) + who('Кому сказано', sp.to) + '</div>';
    acts.forEach(function (a) { var x = a.block || a; if (a.formatId === 'bsa.dossier' && sp) return; h += '<button class="link-card" data-act="open" data-open="' + esc(x.open || '') + '" data-params="' + esc(JSON.stringify(x.params || {})) + '"><span class="av s40" style="background:var(--surface-2)">' + I(x.icon === 'map' ? 'map' : 'person', 20, x.icon === 'map' ? 'var(--m-place)' : 'var(--m-person)') + '</span><span class="t"><b>' + esc(x.title) + '</b></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; });
    openSheet(h + '</div>', { label: 'Действия со стихом' });
  }
  function openChapters() {
    var cells = ''; for (var i = 1; i <= LAST; i++) cells += '<button class="' + (i === ui.ch ? 'cur' : H.isRead(i) ? 'read' : '') + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + '">' + i + '</button>';
    openSheet('<div class="pad"><div><h2 style="font-size:24px">Евангелие от Иоанна</h2><span class="meta">Прочитано ' + H.readCount() + ' из ' + LAST + ' · сейчас глава ' + ui.ch + '</span></div><div class="chgrid">' + cells + '</div><div class="link-card" style="justify-content:space-between;color:#C9D5DA">Другие книги Библии<span class="meta">скоро</span></div></div>', { label: 'Главы' });
  }
  app.addEventListener('click', function (e) {
    if (!e.target.closest('[data-vaa]')) return;
    if (!ui.marks) { ui.marks = true; setVoices(true); } else setVoices(voicesOff);
    saveUi(); render(); openAa(true);
  });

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
      var on = ui.libB === 'Ин', cells = '', now = (ui.bm && ui.bm.ch) || ui.ch;
      for (var i = 1; i <= LAST; i++) {
        var nm0 = chName(i), bi = H.on('bsa.illustrations') ? ill(i) : null, im0 = bi && bi.image, st0 = i === now ? 'cur' : H.isRead(i) ? 'read' : '';
        cells += '<div class="ct"><button class="' + st0 + '" style="' + tintVars(i) + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + (st0 === 'cur' ? ', сейчас' : st0 ? ', прочитана' : '') + (nm0 ? ': ' + esc(nm0) : '') + '"><span class="pic">' + (im0 ? thumbHtml(im0) : '') + '<b>' + i + '</b>' + (st0 === 'cur' ? '<em>сейчас</em>' : st0 ? '<i>' + I('check', 12, 'currentColor', 3) + '</i>' : '') + '</span>' + (nm0 ? '<span class="nm">' + hyName(nm0) + '</span>' : '') + '</button><button class="ci" data-act="bpv" data-ch="' + i + '" aria-label="О главе ' + i + '">' + I('info', 18, 'currentColor', 2) + '</button></div>';
      }
      return '<button class="bl-b" data-act="blb" data-id="Ин" aria-expanded="' + on + '"><span class="ab">Ин</span><span class="t"><b>' + nm + '</b><span>' + LAST + ' глава · прочитано ' + H.readCount() + '</span></span>' + I(on ? 'up' : 'down', 16, 'currentColor', 2.2) + '</button>' + (on ? '<div class="chgrid bl-g">' + cells + '</div>' : '');
    }
    var body = '<h1 class="ptitle" style="margin-top:110px">Библия</h1><p class="meta" style="margin:4px 16px 14px">Синодальный перевод · сейчас доступно Евангелие от Иоанна</p><button class="wsearch" data-act="search" style="margin:0 16px 12px;width:calc(100% - 32px)">' + I('search', 17, 'currentColor', 2) + 'Найти главу, событие, стих</button>';
    ['ot', 'nt'].forEach(function (k) {
      var on = ui.libT === k, l = BIB[k][1].split('|');
      body += '<section class="bl-t"><button class="bl-h" data-act="blt" data-id="' + k + '" aria-expanded="' + on + '"><b>' + BIB[k][0] + '</b><span class="n">' + l.length + ' ' + plural(l.length, 'книга', 'книги', 'книг') + '</span>' + I(on ? 'up' : 'down', 16, 'currentColor', 2.2) + '</button>' + (on ? '<div class="bl-l">' + l.map(book).join('') + '</div>' : '') + '</section>';
    });
    return shell(body);
  }
  function openChPreview(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image;
    var tabs = chapterTabs(n), pl = 0, pe = 0; tabs.forEach(function (t) { if (t.id === 'people') pe = t.items.length; else pl = t.items.length; });
    var f = H.on('bsa.research') ? (H.zone('chapter.footer', { chapterId: 'JHN.' + n }).filter(function (x) { return (x.block || {}).type === 'factsSummary'; })[0] || {}).block : null;
    var st = [[pl, 'мест'], [pe, 'персонажей'], [chEvents(n).length, 'событий'], [f && f.total, 'фактов']].filter(function (x) { return x[0]; });
    var cells = CH[n].verses.map(function (v) { return '<button data-act="goverse" data-id="' + v.id + '" aria-label="Стих ' + vOf(v.id) + '">' + vOf(v.id) + '</button>'; }).join('');
    openSheet('<div class="bpv"><div class="bpi' + (img ? '' : ' typo') + '">' + (img ? '<img src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-focus="' + (b.focus || 0.5) + '" data-t="0.43"' + (b.safe ? ' data-safe="' + b.safe.join(',') + '"' : '') + '>' : '<span class="bn">' + n + '</span>') + '<span class="shade"></span>' + (H.isRead(n) ? '<span class="chip rd">' + I('check', 14, 'currentColor', 2.6) + 'Прочитано</span>' : '') + '</div><div class="pad" style="padding-top:14px"><div><span class="mono">Евангелие от Иоанна · глава ' + n + '</span><h2 style="margin-top:6px">' + esc(chName(n) || 'Глава ' + n) + '</h2><span class="meta">' + esc(chWhen(n)) + '</span><span class="meta" style="display:block">' + chMeta(n) + '</span></div>' +
      (st.length ? '<div class="bst">' + st.map(function (x) { return '<span><b>' + x[0] + '</b>' + x[1] + '</span>'; }).join('') + '</div>' : '') +
      '<button class="btn w" data-act="read" data-ch="' + n + '">Читать' + I('arrow', 18, 'currentColor', 2.4) + '</button><div><span class="meta">Перейти к стиху</span><div class="chgrid vgrid">' + cells + '</div></div></div></div>', { label: 'Глава ' + n, x: true });
    document.querySelectorAll('#layer img[data-focus]').forEach(function (im) { if (im.complete) frame(im); else im.onload = function () { frame(im); }; });
  }
  function openAa(instant) {
    function radio(items, cur, act) { return '<div class="radio" role="radiogroup">' + items.map(function (x) { return '<button role="radio" aria-checked="' + (x[0] == cur) + '"' + (act === 'fs' ? ' aria-label="Размер ' + x[0] + ' px"' : '') + ' class="' + (x[0] == cur ? 'on' : '') + '" data-act="' + act + '" data-id="' + x[0] + '"' + (x[2] ? ' style="font-size:' + x[2] + '"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
    openSheet('<div class="pad"><h2>Текст</h2><p style="margin:0;padding:14px 16px;border-radius:18px;background:var(--ground);font:400 ' + ui.fs + 'px/1.55 var(--f);color:var(--text)"><sup class="mono" style="letter-spacing:0;margin-right:6px">14</sup>а кто будет пить воду, которую Я дам ему, тот не будет жаждать вовек…</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Размер</span>' + radio([[13, 'А', '12px'], [14, 'А', '14px'], [16, 'А', '16px'], [18, 'А', '18px'], [20, 'А', '20px'], [22, 'А', '22px'], [24, 'А', '24px'], [26, 'А', '26px']], ui.fs, 'fs') + '<span class="meta" id="fslab" aria-live="polite">' + ({ 13: 'Мелкий', 14: 'Обычный', 16: 'Чуть крупнее', 18: 'Крупный', 20: 'Очень крупный', 22: 'Огромный', 24: 'Огромный+', 26: 'Максимальный' }[ui.fs] || '') + ' · ' + ui.fs + ' px</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Тема</span>' + radio([['dark', 'Графит'], ['light', 'Светлая']], ui.theme, 'theme') + '</div>' +
      '<button class="setrow" style="margin:0;width:100%;border:0;height:auto;padding:6px 0" data-act="marks"><span style="display:flex;flex-direction:column;gap:2px"><b style="font:700 16px var(--f)">Разметка в тексте</b><span class="meta">Подчёркивания и значки на поле</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button>' +
      '<button class="setrow" style="margin:0;width:100%;border:0;height:auto;padding:6px 0" data-vaa="1"><span style="display:flex;flex-direction:column;gap:2px;text-align:left"><b style="font:700 16px var(--f)">Голоса и место действия</b><span class="meta">Кто говорит, где и когда — на поле и под шапкой' + (ui.marks ? '' : '. Нужна разметка') + '</span></span><span class="switch' + (voicesOn() ? ' on' : '') + '" role="switch" aria-checked="' + voicesOn() + '"></span></button></div>', { label: 'Настройки чтения', instant: instant });
  }

  /* ---------- «Интерфейс расходится» (общий жест: иллюстрация, карта, вход в игру) ---------- */
  // part(root, splitY) — всё выше splitY уезжает вверх, всё ниже — вниз; join() — точный обратный ход с любого места
  var parted = null;
  function part(root, splitY, opts) {
    if (parted) parted.drop();
    opts = opts || {}; root = root || app;
    var R = app.getBoundingClientRect(), H = R.height, top = [], bot = [], through = opts.through || [], skip = opts.skip || [], down = opts.down || [], still = reduced();
    if (splitY == null) splitY = Math.round(H / 2);
    function visit(el) {
      if (skip.indexOf(el) >= 0) return;
      var s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden') return;
      var r = el.getBoundingClientRect(), y0 = r.top - R.top, y1 = r.bottom - R.top, kids = [].slice.call(el.children);
      if (s.display === 'contents' || !r.width || !r.height) return kids.forEach(visit);
      if (y1 <= 0 || y0 >= H) return;
      // крупный прозрачный блок, лежащий по обе стороны разреза, разбираем на части; цельные куски и карточки едут целиком
      var straddle = y0 < splitY - 96 && y1 > splitY + 1 && s.backgroundColor === 'rgba(0, 0, 0, 0)' && ![].some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      if ((through.indexOf(el) >= 0 || straddle) && kids.length) return kids.forEach(visit);
      (down.indexOf(el) < 0 && (y0 + y1) / 2 < splitY ? top : bot).push({ el: el, y0: y0, y1: y1 });
    }
    [].slice.call(root.children).forEach(visit);
    var dT = Math.ceil(Math.max.apply(null, [splitY].concat(top.map(function (p) { return p.y1; }))) + 8);
    var dB = Math.ceil(Math.max.apply(null, [H - splitY].concat(bot.map(function (p) { return H - p.y0; }))) + 24);
    var D = opts.duration || 520, T = still ? 150 : opts.total || D, anims = [], timer = null;
    var locked = [].slice.call(app.children).filter(function (c) { return !c.inert && top.concat(bot).some(function (p) { return c === p.el || c.contains(p.el); }); });
    var h = {
      splitY: splitY, dT: dT, dB: dB, D: D, T: T, H: H, still: still, anims: anims,
      // все анимации жеста имеют одну общую длину T — поэтому обратный ход повторяет прямой в обратном порядке
      add: function (el, frames, dur, ease, delay) {
        if (still) { dur = 150; delay = 0; ease = 'linear'; }
        var a = el.animate(frames, { duration: dur, delay: delay || 0, endDelay: Math.max(0, T - dur - (delay || 0)), easing: ease || EASE_MOVE, fill: 'both' });
        anims.push(a); return a;
      },
      seek: function (t) { clearTimeout(timer); anims.forEach(function (a) { a.onfinish = null; a.pause(); a.currentTime = t; }); },
      time: function () { return anims.length ? +anims[0].currentTime || 0 : 0; },
      play: function (rate, done) {
        clearTimeout(timer);
        var t = h.time(), left = (rate < 0 ? t : T - t) / Math.abs(rate || 1), once = false;
        var end = function () { if (once) return; once = true; clearTimeout(timer); if (done) done(); };
        if (!anims.length || left < 1) { if (done) timer = setTimeout(end, 0); return; }
        anims.forEach(function (a) { a.onfinish = null; a.playbackRate = rate; a.play(); });
        anims[0].onfinish = end; timer = setTimeout(end, left + 300);
      },
      join: function (done) { h.play(-1.25, function () { h.drop(); if (done) done(); }); },
      drop: function () {
        clearTimeout(timer); clearTimeout(lockT); anims.forEach(function (a) { a.onfinish = null; a.cancel(); }); anims.length = 0;
        locked.forEach(function (c) { c.inert = false; }); if (parted === h) parted = null;
      }
    };
    // inert пересчитывает стили всего экрана — делаем это, когда куски уже уехали: первый кадр жеста остаётся лёгким.
    // Нажатия на время движения и так перекрыты тем, что лежит сверху
    var lockT = setTimeout(function () { if (parted === h) locked.forEach(function (c) { c.inert = true; }); }, T + 40);
    if (!still) {
      top.forEach(function (p) { h.add(p.el, [{ translate: '0px 0px' }, { translate: '0px ' + -dT + 'px' }], D); });
      bot.forEach(function (p) { h.add(p.el, [{ translate: '0px 0px' }, { translate: '0px ' + dB + 'px' }], D); });
    }
    return (parted = h);
  }
  function join(done) { if (parted) parted.join(done); else if (done) done(); }
  // доля времени, на которой кривая EASE_MOVE проходит долю пути y: палец двигает сами куски, а не часы анимации
  function moveTime(y) {
    var lo = 0, hi = 1, u = 0.5;
    for (var i = 0; i < 20; i++) { u = (lo + hi) / 2; if (u * u * (3 - 2 * u) < y) lo = u; else hi = u; }
    return 3 * (1 - u) * (1 - u) * u * 0.65 + 3 * (1 - u) * u * u * 0.35 + u * u * u;
  }

  /* ---------- Полная иллюстрация ---------- */
  var viewer = null, byKeys = false;
  // фокус-кольцо показываем только тем, кто ходит клавиатурой: после касания и мыши его не должно быть
  window.addEventListener('keydown', function () { byKeys = true; }, true);
  window.addEventListener('pointerdown', function () { byKeys = false; }, true);
  function openViewer(opts) {
    var n = ui.ch, b = ill(n), now = !!(opts && opts.instant); if (!b || !b.image || viewer) return;
    finishTrans(); closeAsk(true); if (sheetOn) closeSheet(true);
    var set = styleSet(n), list = set && set.list.length ? set.list : [{ id: b.styleId, name: styleName(b), image: b.image }], cur = set && set.list.length ? set.k : 0, count = list.length;
    var R = app.getBoundingClientRect(), W = R.width, H = R.height;
    var cover = app.querySelector(':scope > .screen .cover.rc'), cim = cover && cover.querySelector('img.ill'), cr = cim && cover.getBoundingClientRect();
    if (!cim || cr.bottom - R.top < 160 || !cim.naturalWidth) { cover = cim = null; }  // обложки не видно — расходимся посередине
    var still = reduced(), back = document.createElement('div'), d = document.createElement('div');
    var ret = document.activeElement && document.activeElement !== document.body && app.contains(document.activeElement) ? document.activeElement : null;

    // соседи по ленте не видны: декодируются в фоне и не задерживают первый кадр
    function img(k) { var i = (k + count) % count, mid = k === cur, im = new Image(); im.decoding = mid ? 'sync' : 'async'; im.alt = ''; im.draggable = false; im.src = list[i].image; return im; }
    // где лежит картинка на весь экран и где — в обложке (координаты экрана приложения)
    // На высоком телефоне картинка занимает весь экран. Если экран широкий (телефон боком, планшет) и при этом фигуры
    // не помещаются по высоте, картинка уменьшается до них, а по бокам остаётся фон: никого не обрезаем
    function fullBox(im) {
      var nw = im.naturalWidth || 720, nh = im.naturalHeight || 1600, cover = Math.max(W / nw, H / nh), s = cover;
      var m = window.BSA_ART && BSA_ART.of(im.getAttribute('src')), f = m && m.box;
      if (f) s = Math.max(Math.min(W / nw, H / nh), Math.min(cover, H / ((f[3] - f[1]) * nh * 1.12), W / ((f[2] - f[0]) * nw * 0.96)));
      var w = nw * s, h = nh * s, roomy = s > cover - 0.001;
      var y = roomy ? (H - h) * 0.3 : h <= H ? (H - h) / 2 : Math.max(H - h, Math.min(0, H / 2 - (f[1] + f[3]) / 2 * h));
      var x = w <= W || roomy ? (W - w) / 2 : Math.max(W - w, Math.min(0, W / 2 - (f[0] + f[2]) / 2 * w));
      return { w: w, h: h, x: x, y: y };
    }
    function coverBox(sample) {
      var r = cim.getBoundingClientRect(), a = app.getBoundingClientRect(), nw = sample.naturalWidth || 720, nh = sample.naturalHeight || 1600, s = Math.max(r.width / nw, r.height / nh);
      var pos = (cim.style.objectPosition || getComputedStyle(cim).objectPosition || '50% 26%').split(' ').map(parseFloat);
      return { w: nw * s, x: r.left - a.left + (r.width - nw * s) * pos[0] / 100, y: r.top - a.top + (r.height - nh * s) * pos[1] / 100 };
    }

    back.className = 'vback' + (still ? ' still' : '');
    back.innerHTML = '<div class="vw1"><div class="vw2"><div class="vpic"><div class="vflip"><div class="vstrip"></div></div></div><i class="vtshade"></i></div></div><i class="vedge"></i>';
    var w1 = back.querySelector('.vw1'), w2 = back.querySelector('.vw2'), pic = back.querySelector('.vpic'), flip = back.querySelector('.vflip'), strip = back.querySelector('.vstrip');
    var ims = [img(cur - 1), img(cur), img(cur + 1)], box = fullBox(cim || ims[1]);
    function place() {
      box = fullBox(ims[1]);
      ims.forEach(function (im, i) { var b = i === 1 ? box : fullBox(im); im.style.cssText = 'left:' + (b.x + (i - 1) * W) + 'px;top:' + b.y + 'px;width:' + b.w + 'px;height:' + b.h + 'px'; im.className = i === 1 ? 'cur' : 'side'; });
      ims[1].alt = 'Иллюстрация к главе ' + n + ', стиль ' + list[cur].name;
    }
    function addSides() { if (count > 1 && !ims[0].parentNode) { strip.insertBefore(ims[0], ims[1]); strip.appendChild(ims[2]); [ims[0], ims[2]].forEach(function (im) { if (im.decode) im.decode().catch(function () {}); }); } }
    strip.appendChild(ims[1]); place();
    // путь картинки из обложки на весь экран. Окно раскрывается быстрее, чем едет сама картинка (особенно из прокрученной читалки),
    // поэтому средний кадр ставит её с опережением: нижний край картинки не отстаёт от нижней кромки окна
    function fromCover(splitY, dB) {
      var c = coverBox(ims[1]), k = c.w / box.w, b0 = c.y + box.h * k, b1 = box.y + box.h;
      var p = Math.max(0.01, Math.min(0.99, (H - splitY) / dB)), q = Math.max(p, Math.min(1, (H - b0) / (b1 - b0 || 1)));
      function at(q) { return 'translate3d(' + (c.x - box.x) * (1 - q) + 'px,' + (c.y - box.y) * (1 - q) + 'px,0) scale(' + (k + (1 - k) * q) + ')'; }
      return [{ transform: at(0), offset: 0 }, { transform: at(q), offset: p }, { transform: at(1), offset: 1 }];
    }

    d.className = 'viewer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Иллюстрация главы ' + n);
    d.innerHTML = '<div class="vsh"><div class="vshade"></div></div>' +
      '<div class="vtop"><button class="glass back" data-act="vclose" aria-label="К главе ' + n + '">' + I('left', 20, 'currentColor', 2) + '</button>' +
      '<div class="vtitle"><span class="mono">Евангелие от Иоанна</span><b>Глава ' + n + '</b></div>' +
      '<button class="glass vshare" data-act="vimg" aria-label="Поделиться картинкой">' + I('share', 20, 'currentColor', 2) + '</button></div>' +
      '<div class="vbot"><div class="slabel" aria-live="polite"><b></b><span class="mono"></span></div>' +
      (count > 1 ? '<button class="sbtn" data-act="vnext" aria-label="Следующий стиль иллюстрации"></button>' : '') + '</div>';
    var label = d.querySelector('.slabel'), sbtn = d.querySelector('.sbtn');
    function caption(i) {
      var name = list[i].name, len = name.length;
      label.firstChild.textContent = name; label.firstChild.style.fontSize = (len <= 9 ? 38 : len <= 14 ? 28 : 24) + 'px';
      label.lastChild.textContent = count > 1 ? 'Стиль ' + (i + 1) + ' из ' + count : 'Иллюстрация главы';
      if (sbtn) sbtn.innerHTML = segRing(count, i, 40, 92, 4, 'var(--lime)', 'rgba(242,246,248,.35)') + '<span class="c">' + I('style', 30) + '</span>';
    }
    caption(cur);

    // — расхождение —
    var coverTop = cim ? cr.top - R.top : 0, splitY = cim ? cr.bottom - R.top : Math.round(H * 0.5);
    var h = part(app, splitY, { through: cover ? [cover] : [], skip: cover ? [cim, cover.querySelector('.shade'), cover.querySelector('canvas')].filter(Boolean) : [], down: cover ? [cover.querySelector('.poster')].filter(Boolean) : [], duration: 520, total: 680 });
    var y0a = cim ? Math.min(0, coverTop) : splitY, y0b = cim ? y0a : splitY - h.dT, y1a = splitY, y1b = splitY + h.dB, anchor = null;
    function ty(v) { return 'translate3d(0,' + v + 'px,0)'; }
    app.insertBefore(back, app.firstChild); app.appendChild(d);
    if (still) {
      w1.style.transform = ty(-H); w2.style.transform = ty(H);
      h.add(back, [{ opacity: 0 }, { opacity: 1 }]); h.add(d, [{ opacity: 0 }, { opacity: 1 }]);
    } else {
      // окно картинки: верхняя и нижняя кромки идут вместе с кусками интерфейса, сама картинка стоит в экранных координатах
      h.add(w1, [{ transform: ty(y1a - 2 * H) }, { transform: ty(y1b - 2 * H) }], 520);
      h.add(w2, [{ transform: ty(y0a - y1a + 2 * H) }, { transform: ty(y0b - y1b + 2 * H) }], 520);
      h.add(pic, [{ transform: ty(-y0a) }, { transform: ty(-y0b) }], 520);
      anchor = h.add(flip, cim ? fromCover(splitY, h.dB) : [{ transform: 'translate3d(' + -W * 0.04 + 'px,' + -H * 0.04 + 'px,0) scale(1.08)' }, { transform: 'translate3d(0px,0px,0) scale(1)' }], 520);
      var tsh = back.querySelector('.vtshade'), edge = back.querySelector('.vedge');
      if (cim) h.add(tsh, [{ opacity: 1 }, { opacity: 0 }], 360, 'linear'); else tsh.style.display = 'none';
      // мягкий край нижней части: едет вместе с ней всю дорогу и гаснет только у самого низа экрана
      h.add(edge, [{ transform: ty(splitY) }, { transform: ty(splitY + h.dB) }], 520);
      h.add(edge, [{ opacity: 1 }, { opacity: 1, offset: .62 }, { opacity: 0 }], 520, 'linear');
      if (cover) cover.classList.add('parted');
      var from = function (el, y, delay, dur) { if (el) h.add(el, [{ translate: '0px ' + y + 'px', opacity: 0 }, { translate: '0px 0px', opacity: 1 }], dur || 240, EASE_IN, delay); };
      from(d.querySelector('.back'), -100, 400); from(d.querySelector('.vtitle'), -100, 420); from(d.querySelector('.vshare'), -100, 440);
      from(label, 140, 410); from(sbtn, 140, 440);
      h.add(d.querySelector('.vshade'), [{ opacity: 0 }, { opacity: 1 }], 320, 'linear', 360);
    }
    if (now) h.seek(h.T); else h.play(1);
    setTimeout(function () { if (viewer === d) addSides(); }, h.T + 60);  // в документ — когда движение кончилось

    // — смена стиля: лента из трёх картинок едет за пальцем и доводится —
    var slide = null, stale = false;
    function sides(on) { if (on) addSides(); back.classList.toggle('sw', on); }
    function move(x) { strip.style.transform = x ? 'translate3d(' + x + 'px,0,0)' : ''; }
    function settle(x0, x1, done) {
      if (slide) slide.cancel();
      sides(true); move(x1);
      slide = strip.animate([{ transform: 'translate3d(' + x0 + 'px,0,0)' }, { transform: 'translate3d(' + x1 + 'px,0,0)' }], { duration: still ? 1 : 340, easing: EASE_IN });
      slide.onfinish = function () { slide = null; if (done) done(); move(0); sides(false); };
    }
    var pending = 0;
    function commit() {
      var dir = pending; if (!dir) return; pending = 0;
      cur = (cur + dir + count) % count;
      if (dir > 0) { var old = ims.shift(); old.src = list[(cur + 1) % count].image; ims.push(old); }
      else { var last = ims.pop(); last.src = list[(cur - 1 + count) % count].image; ims.unshift(last); }
      strip.textContent = ''; ims.forEach(function (im) { strip.appendChild(im); }); place();
      var next = dir > 0 ? ims[2] : ims[0]; if (next.decode) next.decode().catch(function () {});
      if (ui.tab === 'bible' && !ui.stack.length) nextStyle(n, list[cur].id, dir, ims[1]);  // обложка под нами обновляется на месте
      else { BSA.settings.set('bsa.illustrations', 'styleId', list[cur].id); stale = true; }
    }
    var labelT = null;
    function relabel(i) {
      clearTimeout(labelT);
      if (still || !label.animate) return caption(i);
      label.animate([{ translate: '0px 0px', opacity: 1 }, { translate: '0px 24px', opacity: 0 }], { duration: 140, easing: EASE_OUT, fill: 'forwards' });
      labelT = setTimeout(function () {
        caption(i); label.getAnimations().forEach(function (a) { if (h.anims.indexOf(a) < 0) a.cancel(); });
        label.animate([{ translate: '0px 24px', opacity: 0 }, { translate: '0px 0px', opacity: 1 }], { duration: 260, easing: EASE_IN });
      }, 140);
    }
    function step(dir, x) {
      if (count < 2 || d.closing) return;
      if (slide) { slide.cancel(); slide = null; commit(); x = 0; }  // быстрые тапы: прошлый сдвиг засчитываем сразу
      pending = dir;
      relabel((cur + dir + count) % count);
      settle(x || 0, -dir * W, commit);
    }
    d.next = function (dir) { step(dir || 1); };

    // — жесты —
    var g = null;
    d.addEventListener('pointerdown', function (e) {
      // передумали: касание картинки, пока она закрывается, разворачивает жест обратно с того же места
      if (d.closing) { if (!e.button && !e.target.closest('button')) { d.closing = false; d.classList.remove('bare'); hSync(); h.play(1); } return; }
      if (g || e.button || e.target.closest('button')) return;
      if (slide) { slide.cancel(); slide = null; commit(); move(0); sides(false); }
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, lock: '', dx: 0, dy: 0, vx: 0, vy: 0, px: e.clientX, py: e.clientY, pt: e.timeStamp };
      try { d.setPointerCapture(e.pointerId); } catch (x) {}
    });
    d.addEventListener('pointermove', function (e) {
      if (!g || e.pointerId !== g.id) return;
      g.dx = e.clientX - g.x; g.dy = e.clientY - g.y;
      var dt = e.timeStamp - g.pt; if (dt > 0) { g.vx = (e.clientX - g.px) / dt; g.vy = (e.clientY - g.py) / dt; g.px = e.clientX; g.py = e.clientY; g.pt = e.timeStamp; }
      if (!g.lock && Math.max(Math.abs(g.dx), Math.abs(g.dy)) > 8) g.lock = Math.abs(g.dx) > Math.abs(g.dy) ? 'x' : g.dy > 0 ? 'y' : 'no';
      if (g.lock === 'x') { sides(true); move(count > 1 ? g.dx : g.dx * 0.25); }
      else if (g.lock === 'y' && !still) {  // тянем вниз — сначала уходят кнопки, дальше интерфейс возвращается под пальцем
        var out = Math.max(0, Math.min(1, g.dy / 70)), k = Math.max(0, Math.min(1, (g.dy - 40) / (H * 0.6)));
        h.seek(k ? h.D * moveTime(1 - k) : h.T - (h.T - h.D) * out);
      }
    });
    function up(e) {
      if (!g || e.pointerId !== g.id) return;
      var s = g; g = null; var cancel = e.type === 'pointercancel', idle = e.timeStamp - s.pt > 90;
      if (idle) s.vx = s.vy = 0;
      if (s.lock === 'x') {
        if (!cancel && count > 1 && (Math.abs(s.dx) > W * 0.22 || Math.abs(s.vx) > 0.45)) step((Math.abs(s.vx) > 0.45 ? s.vx : s.dx) < 0 ? 1 : -1, s.dx);
        else settle(count > 1 ? s.dx : s.dx * 0.25, 0);
      } else if (s.lock === 'y') {
        if (!cancel && (s.dy > 120 || s.vy > 0.55)) closeViewer(); else if (!still) h.play(1);
      } else if (!cancel && !s.lock && e.timeStamp - s.t < 500 && (still || h.time() >= h.T - 1)) d.classList.toggle('bare');  // пока раскрывается — тап ничего не прячет
    }
    d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
    d.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); });

    function cleanup() {
      h.drop(); d.remove(); back.remove(); if (cover) cover.classList.remove('parted');
      if (viewer === d) viewer = null;
    }
    d.close = function () {
      if (d.closing) return;
      d.closing = true; hSync(); clearTimeout(labelT);
      if (slide) { slide.cancel(); slide = null; commit(); move(0); sides(false); }
      if (anchor && cim) anchor.effect.setKeyframes(fromCover(splitY, h.dB));
      if (d.classList.contains('bare') && h.time() > h.D) h.seek(h.D);  // кнопки уже спрятаны — не ждём их ухода
      h.join(function () {
        cleanup();
        if (stale) render();
        var f = ret && ret.isConnected ? ret : cim ? app.querySelector('.cover.rc img.ill') : null;
        if (f && byKeys) f.focus({ preventScroll: true });
      });
    };
    d.drop = cleanup;
    viewer = d; hSync();
    d.tabIndex = -1;
    (byKeys ? d.querySelector('.back') : d).focus({ preventScroll: true });
  }
  // Поворот или новый размер окна при открытой картинке: собираем заново в тех же координатах, без анимации
  var vsT = null;
  window.addEventListener('resize', function () {
    if (!viewer || viewer.closing) return;
    clearTimeout(vsT); vsT = setTimeout(function () {
      if (!viewer || viewer.closing) return;
      var bare = viewer.classList.contains('bare');
      viewer.drop(); app.querySelectorAll(':scope > .screen .cover.rc img[data-focus]').forEach(function (im) { frame(im); });
      openViewer({ instant: true });
      if (bare && viewer) viewer.classList.add('bare');
    }, 140);
  });
  function closeViewer() { if (viewer) viewer.close(); }
  function dropViewer() { if (viewer) viewer.drop(); }
  app.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('img[data-act="viewer"]')) { e.preventDefault(); openViewer(); } });
  /* ---------- Главная «Первый свет»: карусель крупных баннеров и лаунчер форматов ---------- */
  // Живые форматы лаунчера и ~15 идей «скоро» (демо-каталог без пакетов; список ждёт утверждения Самуила)
  var LIVE2 = [['bsa.map', 'fmap', 'Карта'], ['bsa.dossier', 'fperson', 'Персонажи'], ['bsa.research', 'fguide', 'Путеводитель'], ['bsa.illustrations', 'fill', 'Иллюстрации']];
  var SOON2 = [['faudio', 'Вслух'], ['fchrono', 'Хронология'], ['flex', 'Оригинал'], ['fmusic', 'Музыка'], ['fquiz', 'Квиз'], ['fnotes', 'Заметки'], ['fcards', 'Открытки'], ['ffeast', 'Праздники'], ['ftree', 'Родословие'], ['ftr', 'Переводы'], ['fpod', 'Подкаст'], ['ffriend', 'Вдвоём'], ['fjournal', 'Дневник'], ['fcomic', 'Комиксы'], ['fmem', 'Запомнить']];
  function soonMsg(n) { return 'В полной версии: «' + n + '» — формат от сообщества.'; }
  // Имя главы: из данных путеводителя; свой список — на случай, если названия там нет
  var CH_NAMES = ['Слово и первые ученики', 'Вино и храм', 'Ночной разговор', 'Через Самарию', 'Исцеление у Вифезды', 'Хлеб с неба', 'Праздник и споры', 'Свет и свобода', 'Слепорождённый и свет', 'Пастырь и дверь', 'Друг Лазарь', 'Помазание и вход в Иерусалим', 'Вечеря и умывание ног', 'Путь, Отец и Утешитель', 'Лоза, ветви и друзья', 'Печаль станет радостью', 'Молитва Иисуса', 'Арест и два суда', 'Приговор и крест', 'Пустой гроб и встречи', 'Завтрак у моря'];
  function chName(n) { var m = (window.BSA_CHAPTER_META || {})[n]; return (m && m.title) || CH_NAMES[n - 1] || 'Глава ' + n; }
  function chWhen(n) { var m = (window.BSA_CHAPTER_META || {})[n]; return (m && m.when) || chMeta(n); }
  // Стих дня: случайный по дате из ключевых стихов (в течение дня не меняется)
  function verseOfDay(date) {
    var kv = window.BSA_KEYVERSES || {}, list = [];
    Object.keys(kv).forEach(function (n) { kv[n].forEach(function (k) { var id = 'JHN.' + n + '.' + k[0], v = VERSE[id]; if (v && v.t.length <= 150 && !/[:,;]$|\[/.test(v.t)) list.push(v); }); });
    if (!list.length) return VERSE['JHN.3.16'];
    var d = date || new Date(), s = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    s = Math.imul(s ^ (s >>> 7), 2654435761) >>> 0;
    return list[(s >>> 8) % list.length];
  }
  // Один баннер: картинка на всю плоскость, подпись внизу, одна кнопка во всю ширину
  function banner(cls, art, cap, extra) { return '<article class="hm-bn ' + cls + '">' + art + (extra || '') + '<div class="hm-cap">' + cap + '</div></article>'; }
  function cta(attrs, label, main) { return '<button class="hm-cta' + (main ? ' main' : '') + '" ' + attrs + '><span>' + label + '</span>' + I('arrow', 18, 'currentColor', 2.4) + '</button>'; }
  function banners(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, bm = ui.bm && ui.bm.ch === n ? ui.bm : { ch: n, v: 1 }, total = CH[n].verses.length, out = [];
    var started = bm.v > 1, cont = started || H.readCount(), pct = Math.round(100 * (bm.v - 1) / total);
    var left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 150));
    var done = !started && H.readCount() >= LAST, fin = done && G();
    if (done) { n = LAST; b = H.on('bsa.illustrations') ? ill(n) : null; img = b && b.image; }
    var go = !done ? cta('data-act="continue"', started ? 'Продолжить чтение' : cont ? 'Читать главу ' + n : 'Начать читать', true)
      : fin ? cta('data-act="open" data-open="page:research" data-params="' + esc(JSON.stringify({ page: 'scene', scene: 'finale' })) + '"', 'Оглянуться на книгу', true)
      : cta('data-act="read" data-ch="1"', 'Читать снова с главы 1', true);
    out.push(banner('hm-hero' + (img ? '' : ' typo') + (done ? ' hm-done' : ''),
      '<button class="hm-art" data-act="' + (done ? 'read' : 'continue') + '" data-ch="1" tabindex="-1" aria-hidden="true">' + (img ? '<img src="' + img + '" alt="" data-inset="0.12,0.42">' : '<span class="hm-bignum">' + n + '</span>') + '</button>',
      '<p class="hm-kick">' + (done ? 'Вся книга позади' : started ? 'Закладка · стих ' + bm.v + ' · ещё ' + left + ' мин' : cont ? 'Следующая глава · ' + chMeta(n) : 'Начало книги · ' + chMeta(n)) + '</p>' +
      '<div class="hm-id"><b class="hm-num">' + n + '</b><h2><em>Евангелие от Иоанна</em>' + (done ? 'Все главы прочитаны' : esc(chName(n))) + '</h2></div>' +
      '<p class="hm-when">' + (done ? 'Последняя: ' + esc(chName(LAST)) : esc(chWhen(n))) + '</p>' + (started ? '<span class="hm-bar" role="progressbar" aria-label="Прочитано в главе" aria-valuenow="' + pct + '"><i style="transform:scaleX(' + pct / 100 + ')"></i></span>' : '') + go,
      img ? '<button class="hm-style" data-act="nextstyle" data-ch="' + n + '" aria-label="Стиль иллюстрации: ' + esc(styleName(b)) + ', сменить">' + I('style', 15) + esc(styleName(b)) + '</button>' : ''));
    var vd = verseOfDay(), vc = chOf(vd.id);
    out.push(banner('hm-verse', '<div class="hm-art"><img src="assets/home/verse.webp" alt="" loading="lazy"></div>',
      '<p class="hm-kick">Стих дня · ' + ref(vd.id) + ' · ' + esc(chName(vc)) + '</p><blockquote' + (vd.t.length > 100 ? ' class="long"' : '') + '>«' + esc(vd.t) + '»</blockquote>' + cta('data-act="goverse" data-id="' + vd.id + '"', 'Открыть в тексте')));
    var gb = !done && gz('home.banners')[0];
    if (gb) out.push(banner('hm-guide', '<div class="hm-art"><img src="assets/home/guide.webp" alt="" loading="lazy"></div>',
      '<p class="hm-kick">Путеводитель</p><h3>' + esc(gb.title) + '</h3><p class="hm-sub">' + esc(gb.subtitle || '') + '</p>' + cta('data-act="open" data-open="' + esc(gb.open) + '" data-params="' + esc(JSON.stringify(gb.params || {})) + '"', esc(gb.cta || 'Открыть')),
      '<span class="hm-mas" aria-hidden="true">' + MASCOT(96, 'joy') + '</span>'));
    if (H.on('bsa.game')) out.push(banner('hm-game', '<div class="hm-art"><img src="formats/game/assets/cover.webp" alt="" loading="lazy"></div>',
      '<p class="hm-kick">Игра по Ин 18 · 16+</p><h3>Заместитель Пилата</h3><p class="hm-sub">Кесария, 29 год. У каждого решения есть цена</p>' + cta('data-act="fmtopen" data-id="bsa.game"', 'Играть')));
    else out.push(banner('hm-ws', '<div class="hm-art"><img src="assets/home/chrono.webp" alt="" loading="lazy"></div>',
      '<p class="hm-kick">Мастерская сообщества</p><h3>Новые слои к тексту</h3><p class="hm-sub">Форматы от команды и читателей</p>' + cta('data-act="ws" data-id="shop"', 'Открыть Мастерскую')));
    return out;
  }
  // Живые плитки показывают, что формат даёт прямо сейчас, а не только своё имя
  var SOFT = { 'Путеводитель': 'Путе&shy;водитель', 'Иллюстрации': 'Иллю&shy;страции', 'Ключевые стихи': 'Ключевые стихи' };
  function liveStatus(fid, n) {
    var st = H.status(fid); if (!st.enabled) return st.wanted ? 'ждёт' : 'выключен';
    if (fid === 'bsa.map' || fid === 'bsa.dossier') {
      var t = chapterTabs(n).filter(function (x) { return x.id === (fid === 'bsa.map' ? 'places' : 'people'); })[0], k = t ? t.items.length : 0;
      return !k ? 'вся книга' : fid === 'bsa.map' ? k + ' ' + plural(k, 'место', 'места', 'мест') : k + ' ' + plural(k, 'человек', 'человека', 'человек');
    }
    if (fid === 'bsa.research') { var p = gPlan(), c = p && p.chapters && p.chapters[n - 1], ev = (c && c.events) || []; return ev.length ? ev.filter(function (e) { return e.state === 'done'; }).length + ' из ' + ev.length : H.readCount() + ' из ' + LAST; }
    if (fid === 'bsa.illustrations') { var b = ill(n); return b ? styleName(b).split(' ')[0] : 'обложки'; }
    if (fid === 'bsa.keyverses') { var q = ((window.BSA_KEYVERSES || {})[n] || []).length; return q + ' ' + plural(q, 'стих', 'стиха', 'стихов'); }
    return 'Ин 18 · 16+';
  }
  function liveIcon(fid, ic) {
    if (fid === 'bsa.game') return '<img src="assets/thumbs/game.webp" alt="">';
    if (fid === 'bsa.map') return '<img src="assets/thumbs/map.svg" alt="">';
    if (fid === 'bsa.keyverses') return I('star', 28, 'currentColor', 1.8);
    return FMT[fid] ? fthumb(fid) : I(ic, 24);
  }
  function launcher(n) {
    var act = LIVE2.concat([['bsa.game', 'fgame', 'Игры']]); if (H.status('bsa.keyverses').installed) act.push(['bsa.keyverses', 'star', 'Ключевые стихи']);
    var k = 0, live = act.map(function (x) { var on = H.status(x[0]).enabled; return '<button class="hm-tile' + (on ? '' : ' off') + '" style="--i:' + (k++) + '" data-act="' + (x[0] === 'bsa.game' && !on ? 'fmtopen' : 'fmtlib') + '" data-id="' + x[0] + '"><i class="f-' + x[0].slice(4) + '">' + liveIcon(x[0], x[1]) + '</i><b>' + (SOFT[x[2]] || x[2]) + '</b><span>' + esc(liveStatus(x[0], n)) + '</span></button>'; });
    return '<section class="hm-fmt" aria-labelledby="hmFmt"><div class="hm-h"><h2 id="hmFmt">Форматы к главе ' + n + '</h2><button data-act="ws" data-id="mine">Настроить</button></div><div class="hm-grid">' + live.join('') + '</div></section>';
  }
  /* Путь по книге: 21 обложка подряд. Прочитанные отмечены, текущая — в рамке, нажатие открывает главу */
  function bookPath(n, title) {
    var read = H.readCount(), pics = H.on('bsa.illustrations'), h = '';
    for (var i = 1; i <= LAST; i++) {
      var b = pics ? ill(i) : null, done = H.isRead(i), now = i === n && !done;
      h += '<button class="hm-ch' + (done ? ' done' : '') + (now ? ' now' : '') + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + ': ' + esc(chName(i)) + (done ? ', прочитана' : now ? ', сейчас' : '') + '"' + (now ? ' aria-current="true"' : '') + '>' +
        '<span class="pic" style="' + tintVars(i) + '">' + (b && b.image ? thumbHtml(b.image) : '') + '<em>' + i + '</em>' + (done ? '<i>' + I('check', 11, 'currentColor', 3.4) + '</i>' : '') + '</span><b>' + hyName(chName(i)) + '</b></button>';
    }
    return '<section class="hm-path" aria-labelledby="hmPath"><div class="hm-h"><h2 id="hmPath">' + (title || 'Путь по книге') + '</h2><span>' + (read ? 'Прочитано ' + read + ' из ' + LAST : LAST + ' глава') + '</span></div><div class="hm-rail" id="hrail">' + h + '</div></section>';
  }
  /* Глава вблизи: вопрос путеводителя, место и человек главы, за чем следить. Только то, что есть в данных; всё нажимается */
  function chLead(tab, skip) {
    return ((tab && tab.items) || []).filter(function (x) { return x.entityId !== skip && ent(x.entityId).type !== 'group'; })
      .map(function (x, i) { return [x, (x.verses || []).length, i]; }).sort(function (a, b) { return b[1] - a[1] || a[2] - b[2]; }).map(function (x) { return x[0]; });
  }
  function nearWho(x, kind) {
    if (!x) return '';
    var id = x.entityId, e = ent(id), pic = '', v = (x.verses || [])[0];
    if (kind === 'place') { var pl = placeBlock(id), src = pl && fl(pl.flat || pl.avatar || pl.image); if (src) pic = '<img src="' + src + '" alt="" loading="lazy" decoding="async">'; else pic = I('pin', 34, 'currentColor', 1.6); }
    else { var p = personBlock(id), im = p && (p.image || p.avatar); pic = im ? '<img src="' + fl(im) + '" alt="" loading="lazy" decoding="async">' : SILH; }
    return '<button class="hm-who ' + kind + '" data-act="ent" data-id="' + esc(id) + '"><span class="pic">' + pic + '</span><span class="t"><em>' + (kind === 'place' ? 'Место' : 'Человек') + '</em><b>' + esc(e.name) + '</b>' + (v ? '<span>' + ref(v) + '</span>' : '') + '</span></button>';
  }
  // Вопрос путеводителя — всегда с его лицом: он говорит на «ты», приложение — на «вы»
  function guideQuestion(q) {
    return '<button class="hm-q" data-act="hmg" data-g="q" data-id="' + esc(q.id) + '" data-v="' + q.verseId + '"><span class="who">' + MASCOT(36) + '<em><b>Путеводитель спрашивает</b>' + ref(q.verseId) + '</em></span><span class="tx">' + esc(q.text) + '</span><span class="go">' + (q.answered ? 'Ответ записан · открыть' : 'Ответить в тексте') + I('arrow', 16, 'currentColor', 2.4) + '</span></button>';
  }
  function nearChapter(n) {
    var tabs = chapterTabs(n), get = function (id) { return tabs.filter(function (t) { return t.id === id; })[0]; };
    var places = chLead(get('places')), people = chLead(get('people'), 'person:jesus-christ');
    var withPic = people.filter(function (x) { var p = personBlock(x.entityId); return p && (p.image || p.avatar); });
    var placePic = places.filter(function (x) { var p = placeBlock(x.entityId); return p && (p.flat || p.avatar || p.image); });
    var book = G() ? gBook(n) : null, h = '';
    var q = book && (book.questions.filter(function (x) { return !x.answered; })[0] || book.questions[0]);
    if (q) h += guideQuestion(q);
    var who = nearWho(placePic[0] || places[0], 'place') + nearWho(withPic[0] || people[0], 'person');
    if (who) h += '<div class="hm-whos">' + who + '</div>';
    var watch = book ? book.watch.map(function (id) { return book.stops.filter(function (s) { return s.id === id; })[0]; }).filter(Boolean) : [];
    if (watch.length) h += '<div class="hm-watch"><h3>За чем следить</h3>' + watch.map(function (s) {
      return '<button data-act="hmg" data-g="f" data-id="' + esc(s.id) + '" data-v="' + s.verseId + '">' + gSign(s.dir, 20) + '<span><b>' + esc(s.title) + '</b><em>' + esc(FDIR[s.dir] ? FDIR[s.dir].name : '') + ' · ' + ref(s.verseId) + '</em></span>' + (s.open ? '<i aria-label="найдено">' + I('check', 14, 'currentColor', 3) + '</i>' : I('right', 16, 'currentColor', 2)) + '</button>';
    }).join('') + '</div>';
    return h ? '<section class="hm-near" aria-labelledby="hmNear"><div class="hm-h"><h2 id="hmNear">Глава ' + n + ' вблизи</h2></div>' + h + '</section>' : '';
  }
  function soonStrip() {
    return '<button class="hm-soon" data-act="wsideas"><span class="ics" aria-hidden="true">' + ['faudio', 'fchrono', 'fcards', 'flex'].map(function (k) { return '<i style="--c:' + SOONINFO[k][4] + '">' + I(k, 18, 'currentColor', 1.8) + '</i>'; }).join('') + '</span>' +
      '<span class="t"><b>' + SOON2.length + ' идей от сообщества</b><span>Отметьте, какие нужны вам</span></span>' + I('right', 18, 'currentColor', 2) + '</button>';
  }
  function renderHome() {
    var n = (ui.bm && ui.bm.ch) || ui.ch, bs = banners(n);
    var intro = !ui.homeSeen; ui.homeSeen = true;
    return '<div class="screen hm' + (intro ? ' intro' : '') + '"><div class="scroll" id="hscroll"><header class="hm-head"><img src="assets/brand/logo.webp" alt="Bible Super App"><button class="hm-search" data-act="search" aria-label="Поиск">' + I('search', 19, 'currentColor', 2) + '</button></header>' +
      '<div class="hm-car"><div class="hm-tr" id="htr">' + bs.join('') + '</div></div><div class="hm-dots" id="hdots">' + bs.map(function (x, i) { return '<button class="' + (i ? '' : 'on') + '" data-i="' + i + '" aria-label="Баннер ' + (i + 1) + ' из ' + bs.length + '"></button>'; }).join('') + '</div>' +
      '<div class="hm-low"><div>' + launcher(n) + bookPath(n) + '</div><div>' + nearChapter(n) + soonStrip() + '</div></div><p class="hm-promise">Текст Библии неизменен. Форматы работают вокруг него.</p><div class="pad-nav"></div></div></div>';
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
    if (dots) dots.addEventListener('click', function (e) { var bt = e.target.closest('button[data-i]'); if (bt) return go(+bt.dataset.i, true); var best = 0, m = 1e9; ds.forEach(function (d, i) { var r = d.getBoundingClientRect(), dd = Math.abs(e.clientX - (r.left + r.width / 2)); if (dd < m) { m = dd; best = i; } }); go(best, true); });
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
    var rail = document.getElementById('hrail'), now = rail && rail.querySelector('.now');
    if (now) rail.scrollLeft = now.offsetLeft - 16;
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
    return '<div class="sbtn3" role="group" aria-label="Стиль иллюстрации"><button class="ar" data-act="nextstyle" data-ch="' + n + '" data-dir="-1" aria-label="Предыдущий стиль">' + I('left', 14, 'currentColor', 2.4) + '</button><button class="mid" data-act="nextstyle" data-ch="' + n + '" aria-label="Стиль иллюстрации: ' + nmx + '. Следующий"><span class="nm">' + nmx + '</span><span class="ct" aria-hidden="true">' + s.list.map(function (x, i) { return '<i' + (i === s.k ? ' class="on"' : '') + '></i>'; }).join('') + '</span></button><button class="ar" data-act="nextstyle" data-ch="' + n + '" data-dir="1" aria-label="Следующий стиль">' + I('right', 14, 'currentColor', 2.4) + '</button></div>';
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
    ov.style.setProperty('--o', 'url("' + im.src + '")'); ov.style.setProperty('--bs', dw.toFixed(1) + 'px ' + dh.toFixed(1) + 'px'); ov.innerHTML = h; ov.style.transform = im.style.transform;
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
  function nextStyle(n, pick, dir, ready) {   // ready — картинка уже на экране (смена из полной иллюстрации)
    var s = styleSet(n); if (!s || !s.list.length) return;
    if (!ui.styleHint) { ui.styleHint = true; saveUi(); }
    pick = pick || s.list[(s.k + (dir || 1) + s.list.length) % s.list.length].id;
    BSA.settings.set('bsa.illustrations', 'styleId', pick);
    if (ui.tab === 'bible' && !ui.stack.length) {  // в читалке — только картинка и кнопка, без перерисовки и прокрутки
      app.querySelectorAll('.sty').forEach(function (r) { var on = r.dataset.id === pick; r.classList.toggle('on', on); r.setAttribute('aria-pressed', on); r.querySelector('.ck').innerHTML = on ? I('check', 16, 'currentColor', 2.6) : ''; r.querySelector('.t span').textContent = on ? 'Сейчас на обложке' : 'Показать на обложке'; });
      var c = app.querySelector('.cover.rc'), b = ill(n), im = c && c.querySelector('img.ill'), bt = c && c.querySelector('.sbtn3');
      if (im && b) {
        if (ready) { im.src = b.image; im.dataset.focus = coverFocus(b); frame(im, ready); } else {
        var pre = new Image(), swap = function () { im.src = b.image; im.dataset.focus = coverFocus(b); im.onload = function () { frame(im); }; };
        pre.onload = pre.onerror = function () { tileSwap(c, im, swap); }; pre.src = b.image; }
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
      if (sc.scrollTop > 120 || sheetOn || app.querySelector('#layer .sheet,.gmo,.qwin,.viewer')) return false;  // не время (текст, лист, оверлей) — отложить
      ui.styleHint = true; saveUi();
      // подсказка живёт внутри самой кнопки стиля: ни картинку, ни плакат главы ничто не накрывает
      var d = document.createElement('span'); d.className = 'shint'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite'); d.innerHTML = '<span aria-hidden="true">← свайп →</span><span class="sr-only">Свайп по картинке — другой стиль</span>';
      var mid = app.querySelector('.cover.rc .sbtn3 .mid'); if (!mid) return true; mid.appendChild(d);
      setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 320); }, 2800);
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
    if (H.on('bsa.illustrations') && ill(n) && ill(n).image) h += tb('ill', 'fill', 'Картины');
    h += SOON2.slice(0, 3).map(function (x) { return '<button class="soon" data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"><i>' + I(x[0], 19) + '</i><span>' + x[1] + '</span></button>'; }).join('');
    h += '<button class="soon" data-act="ws" data-id="shop"><i>' + I('plus', 19) + '</i><span>Ещё ' + (SOON2.length - 3) + '</span></button>';
    return '<nav class="rib" aria-label="Форматы главы"><div class="tr" id="ribtr">' + h + '</div><div class="trk" id="ribth"></div></nav>';
  }
  function wireRibbon() {
    var tr = document.getElementById('ribtr'), dt = document.getElementById('ribth'); if (!tr || !dt) return;
    // точки-страницы: следят за прокруткой, клик по точке листает
    var pg = Math.max(1, Math.ceil(tr.scrollWidth / Math.max(1, tr.clientWidth) - 0.05)), maxS = tr.scrollWidth - tr.clientWidth;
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
  /* Вкладки ленты: строки одной системы (trow — в 02-cover-reader.js) */
  function namesOf(ids, max) {
    var p = (ids || []).filter(function (x) { return x.indexOf('person:') === 0 || x.indexOf('group:') === 0; });
    return p.slice(0, max || 3).map(function (x) { return ent(x).name; }).join(', ') + (p.length > (max || 3) ? ' и ещё ' + (p.length - (max || 3)) : '');
  }
  // Картинка события — место (нажатие на неё открывает карту), а без места — значок
  function placeThumb(id) {
    if (!id) return tileIc('fevent', 'ev');
    return '<span class="pthumb" role="link" tabindex="0" aria-label="' + esc(ent(id).name) + ': на карте" ' + (H.on('bsa.map') ? 'data-act="page" data-id="map" data-p="' : 'data-act="ent" data-id="') + esc(id) + '">' + avatarOf(id, 's48') + '</span>';
  }
  function eventsTab(n) {
    var evs = chEvents(n);
    if (!evs.length) return '<div class="tempty">' + tileIc('fevent') + '<b>Событий в хронике нет</b><p>В Ин ' + n + ' хроника не выделяет отдельных событий. ' + esc(chWhen(n)) + '.</p></div>';
    return '<div class="trows">' + evs.map(function (e) {
      var who = (e.participants || []).filter(function (x) { return x !== 'person:jesus-christ'; });
      var sub = [e.place ? ent(e.place).name : '', namesOf(who.length ? who : e.participants, 1)].filter(Boolean).join(' · ');
      var row = trow({ act: 'goverse', id: e.ref.split('-')[0], cls: 'ev', thumb: e.place ? '' : placeThumb(e.place), title: e.title, sub: sub, tail: esc(shortRef(e.ref)) });
      if (!e.place) return row;
      // картинка места — отдельная кнопка: по ней на карту (без Карты — в карточку места), по строке — к стиху
      return '<div class="trowx"><button class="tmap" ' + (H.on('bsa.map') ? 'data-act="page" data-id="map" data-p="' : 'data-act="ent" data-id="') + esc(e.place) + '" aria-label="' + esc(ent(e.place).name) + ': на карте">' + placeThumb(e.place) + '</button>' + row + '</div>';
    }).join('') + '</div>';
  }
  // План главы: события, образы и новые персонажи по порядку стихов
  var FIRSTCH = null;
  function firstCh(id) {
    if (!FIRSTCH) { FIRSTCH = {}; Object.keys(MENT).forEach(function (v) { var c = chOf(v); MENT[v].forEach(function (m) { if (!(FIRSTCH[m.e] <= c)) FIRSTCH[m.e] = c; }); }); }
    return FIRSTCH[id] || 99;
  }
  function planTab(n) {
    var p = gPlan(), c = p && p.chapters[n - 1], pts = [], seen = {};
    function vn(v) { return vOf(v); }
    ((c && c.events) || []).forEach(function (e) {
      var v = String(e.ref).split('-')[0], done = e.state === 'done';
      pts.push({ n: vn(v), h: trow({ act: 'goverse', id: v, cls: 'ev' + (done ? ' done' : e.state === 'current' ? ' now' : ''), thumb: tileIc(done ? 'check' : 'fevent', done ? 'done' : 'ev'), title: e.title, sub: 'Событие' + (done ? ' · прочитано' : ''), tail: esc(shortRef(e.ref)) }) });
    });
    ((p && p.images && p.images.items) || []).forEach(function (t) {
      var tv = t.verseId; if (!tv || chOf(tv) !== n) return;
      pts.push({ n: vn(tv) + 0.5, h: trow({ act: 'goverse', id: tv, cls: 'tr', thumb: tileIc('star', t.open ? 'done' : ''), title: t.open ? t.line : 'Образ ' + t.n, sub: t.open ? 'Образ' : 'Откроется в тексте', tail: esc(shortRef(tv)) }) });
    });
    chapterTabs(n).filter(function (t) { return t.id === 'people'; }).forEach(function (t) { t.items.forEach(function (it) {
      var first = it.verses.slice().sort(function (a, b) { return vn(a) - vn(b); })[0], e = ent(it.entityId);
      if (!first || e.type !== 'person' || firstCh(it.entityId) < n) return;
      pts.push({ n: vn(first) + 0.2, h: trow({ act: 'ent', id: it.entityId, cls: 'person', thumb: avatarOf(it.entityId, 's48'), title: e.name, sub: 'Новое лицо в книге', tail: esc(shortRef(first)) }) });
    }); });
    pts.sort(function (a, b) { return a.n - b.n; });
    var mine = G() ? gMarks(n).filter(function (g) { return g.mark.kind === 'question' && g.mark.answered; }) : [];
    var mh = mine.length ? '<div class="myans"><h4>Мои ответы</h4>' + mine.map(function (g) { var a = g.mark.answered; return '<button data-act="goverse" data-id="' + g.verseId + '"><b>' + esc(g.mark.text) + '</b><span>' + esc(a.text || a.label || '') + ' · ' + esc(ref(g.verseId)) + '</span></button>'; }).join('') + '</div>' : '';
    return mh + (pts.length ? '<div class="trows">' + pts.map(function (x) { return x.h; }).join('') + '</div>' : '<div class="tempty">' + tileIc('fguide') + '<b>Плана этой главы пока нет</b></div>') + '<button class="link-card wide" data-act="rguide">План всей книги' + I('right', 18, 'var(--accent)', 2) + '</button>';
  }
  // Иллюстрации: стили теми же строками — своя картинка главы в каждом стиле
  function stylesTab(n) {
    var s = styleSet(n); if (!s || !s.list.length) return '';
    return '<div class="trows">' + s.list.map(function (x, i) {
      var on = i === s.k;
      return '<button class="trow sty' + (on ? ' on' : '') + '" data-act="nextstyle" data-ch="' + n + '" data-id="' + x.id + '" aria-pressed="' + on + '">' + thumbHtml(x.image) + '<span class="t"><b>' + esc(x.name) + '</b><span>' + (on ? 'Сейчас на обложке' : 'Показать на обложке') + '</span></span><span class="ck">' + (on ? I('check', 16, 'currentColor', 2.6) : '') + '</span></button>';
    }).join('') + '</div>';
  }

  /* Шторка «Слои»: что подключено к тексту главы */
  function openLayers(instant) {
    var rows = LIVE2.concat([['bsa.game', 'fgame', 'Игры']], H.status('bsa.keyverses').installed ? [['bsa.keyverses', 'star', 'Ключевые стихи']] : []).map(function (x) {
      var st = H.status(x[0]), f = FMT[x[0]];
      return '<button class="lrow" data-act="lswitch" data-id="' + x[0] + '"><span class="li">' + I(x[1], 20) + '</span><span class="t"><b>' + x[2] + '</b><span>' + esc(!st.enabled && st.wanted ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span><span class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '"></span></button>';
    }).join('');
    openSheet('<div class="pad"><div><h2>Слои главы</h2><span class="meta">Форматы поверх текста. Сам текст не меняется.</span></div><div class="lrows">' + rows +
      '<button class="lrow" data-act="lmarks"><span class="li">' + I('ftext', 20) + '</span><span class="t"><b>Разметка в тексте</b><span>Подчёркивания и значки на поле</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>' +
      '<button class="link-card" style="justify-content:space-between" data-act="meet">Материал к встрече' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="aa">Размер текста и тема' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="ws" data-id="shop">Ещё ' + SOON2.length + ' форматов в Мастерской' + I('right', 18, 'var(--accent)', 2) + '</button></div>', { label: 'Слои', instant: instant });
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
    return 'Ин ' + n + ' — материал к встрече\n\nО главе\n' + d.m.sum + (d.m.ctx ? '\n\nКонтекст эпохи\n' + d.m.ctx + ' (' + d.m.ctxSrc + ')' : '') + '\n\nВопросы\n' + d.m.q.map(function (q, i) { return (i + 1) + '. ' + q; }).join('\n') +
      '\n\nКлючевые стихи\n' + d.vs.map(function (v) { return v.r + ' — «' + v.t + '»\n' + v.why; }).join('\n') + '\n\nИсточники\n' + (d.ev.length ? d.ev.map(function (e) { return e.ref + ' — ' + e.t; }) : d.src.map(function (s) { return s.r; })).join('\n') +
      '\n\n(Черновик редакции BSA — требует проверки служителем)';
  }
  var meetCur = 0, meetBack = null;
  function meetBtn(n) { return (window.BSA_MEETING || {})['JHN.' + n] ? '<button class="link-card" style="justify-content:space-between;margin:12px 16px 0;width:calc(100% - 32px)" data-act="meet" data-ch="' + n + '"><span class="t"><b>Материал к встрече</b><span class="s">Вопросы и ключевые стихи для группы</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' : ''; }
  function openMeeting(n, y) {
    n = n || ui.ch; var d = meetData(n), h; meetCur = n;
    if (!d) { toast('Материал к этой главе ещё готовится'); return; }
    function go(x) { return '<button class="link-card" data-act="mgo" data-id="' + x.id + '"><span class="t"><b>' + esc(x.r) + '</b></span>' + I('right', 16, 'var(--accent)', 2) + '</button>'; }
    // шапка листа одна и всегда на месте: заголовок и соседние главы; под неё ничего не «заезжает» и заголовок не повторяется
    function nb(k, dir) { return '<button data-act="mnav" data-ch="' + k + '"' + (meetData(k) ? ' aria-label="Материал к Ин ' + k + '"' : ' disabled aria-hidden="true"') + '>' + I(dir, 18, 'currentColor', 2.2) + '</button>'; }
    h = '<div class="mthead"><div><h2>Ин ' + n + ' · к встрече</h2><span>Материал для разговора</span></div>' + nb(n - 1, 'left') + nb(n + 1, 'right') + '</div>' +
      '<div class="pad mtpad"><p class="meta">Черновик редакции BSA — требует проверки служителем</p>' +
      '<div class="sh3" style="margin:0"><b>О главе</b></div><p style="margin:0;font:400 15px/1.5 var(--f);color:var(--ink)">' + esc(d.m.sum) + '</p>' +
      (d.m.note ? '<p class="meta">' + esc(d.m.note) + '</p>' : '') + (d.m.ctx ? '<div class="sh3" style="margin:6px 0 0"><b>Контекст эпохи</b></div><p style="margin:0;font:400 15px/1.5 var(--f);color:var(--ink)">' + esc(d.m.ctx) + '</p><p class="meta">' + esc(d.m.ctxSrc) + '</p>' : '') +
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
      '<button class="lrow" data-act="fmtopen" data-id="bsa.game"><span class="li">' + I('fgame', 20) + '</span><span class="t"><b>Заместитель Пилата</b><span>' + (gs.enabled ? 'Решения и последствия · 16+' : 'Формат выключен') + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Квиз для группы')) + '"><span class="li">' + I('fquiz', 20) + '</span><span class="t"><b>Квиз для группы</b><span>Идея · скоро</span></span></button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Запомнить стих')) + '"><span class="li">' + I('fmem', 20) + '</span><span class="t"><b>Запомнить стих</b><span>Идея · скоро</span></span></button></div></div>', { label: 'Игры' });
  }


  /* Десктоп: слева от телефона — о чём приложение, для жюри и показа (на узких экранах скрыто) */
  function showcase() {
    var st = document.querySelector('.stage'); if (!st || st.querySelector('.showcase')) return;
    var verses = TEXT.chapters.reduce(function (s, c) { return s + c.verses.length; }, 0), k = Object.keys(ENT.entities), cnt = function (t) { return k.filter(function (x) { return ENT.entities[x].type === t; }).length; };
    var pics = ''; for (var n = 1; n <= LAST; n++) { var b = ill(n); if (b && b.image) pics += '<button data-act="showch" data-ch="' + n + '" aria-label="Глава ' + n + ': ' + esc(chName(n)) + '" title="' + n + '. ' + esc(chName(n)) + '"><img src="' + b.image + '" alt="" loading="lazy" decoding="async"></button>'; }
    var el = document.createElement('aside'); el.className = 'showcase'; el.setAttribute('aria-label', 'О приложении');
    el.innerHTML = '<img class="sc-logo" src="assets/brand/logo.webp" alt="Bible Super App"><h1>Текст не меняется.<br>Слои — ваши.</h1><p>Евангелие от Иоанна целиком. Карта, люди, путеводитель, картины и игра ложатся поверх текста — и убираются одним нажатием.</p>' +
      '<dl>' + [[LAST, 'глава'], [verses, plural(verses, 'стих', 'стиха', 'стихов')], [cnt('person'), 'в досье людей'], [cnt('place'), 'на карте мест']].map(function (x) { return '<div><dt>' + x[1] + '</dt><dd>' + x[0] + '</dd></div>'; }).join('') + '</dl><div class="sc-pics">' + pics + '</div>';
    st.appendChild(el);
    if (window.BSA_ART) window.BSA_ART.scan(el);
    el.addEventListener('click', function (e) { var t = e.target.closest('[data-act="showch"]'); if (!t) return; closeSheet(true); ui.stack = []; ui.onboarded = true; var d = app.querySelector('.onb'); if (d) d.remove(); goRead(+t.dataset.ch); });
  }
  setTimeout(showcase, 0);
  /* ---------- Мастерская: магазин форматов ---------- */
  var WSCAT = [['all', 'Все'], ['study', 'Изучение'], ['art', 'Иллюстрации'], ['maps', 'Карты'], ['games', 'Игры'], ['audio', 'Аудио'], ['make', 'Творчество']];
  // Паспорт каждого живого формата: цвет, обещание одной строкой, размер его файлов в прототипе
  var IDN = {
    'bsa.illustrations': { c: '#8A5A2B', p: 'Каждая глава — картиной в нескольких стилях', size: '18 МБ', cat: 'art' },
    'bsa.map': { c: '#245A6E', p: 'Места и пути из текста на одной карте', size: '5 МБ', cat: 'maps' },
    'bsa.dossier': { c: '#4A3F78', p: 'Кто перед вами и с кем связан', size: '6 МБ', cat: 'study' },
    'bsa.research': { c: '#1F5A4C', p: 'Вопросы и исторический контекст по ходу главы', size: '1 МБ', cat: 'study' },
    'bsa.keyverses': { c: '#6E5720', p: 'Главные стихи глав отмечены прямо в тексте', size: '12 КБ', cat: 'study' },
    'bsa.game': { c: '#5C2024', p: 'Игра 16+: день в Кесарии, у каждого решения есть цена', size: '3 МБ', cat: 'games' }
  };
  // Идеи «скоро»: что даст формат, кто предложил, цвет обложки
  var SOONINFO = {
    faudio: ['Чтение вслух', 'Глава голосом, строка подсвечивается', 'Даниил К.', 'audio', '#4A2F55'],
    fchrono: ['Хронология', 'События глав на одной линии времени', 'Мария С.', 'study', '#2B3E5C'],
    flex: ['Оригинал', 'Греческое слово под пальцем и его значения', 'Команда BSA', 'study', '#3D4A2A'],
    fmusic: ['Музыка', 'Песни и хоралы к отдельным сценам', 'Команда BSA', 'audio', '#5A2F3F'],
    fquiz: ['Квиз для группы', 'Вопросы для встречи по главе', 'Лидер Артём', 'games', '#6A4A1E'],
    fnotes: ['Заметки', 'Свои пометки на полях стиха', 'Команда BSA', 'make', '#2F4F55'],
    fcards: ['Открытки со стихом', 'Открытка из стиха и картины за минуту', 'Аня Л.', 'make', '#5A3A4A'],
    ffeast: ['Праздники', 'Пасха, Кущи, Обновление: что это за дни', 'Команда BSA', 'study', '#6A3E1E'],
    ftree: ['Родословие', 'Семьи героев на одном древе', 'Команда BSA', 'study', '#34503A'],
    ftr: ['Переводы', 'Два перевода рядом, строка к строке', 'Мария С.', 'study', '#33415E'],
    fpod: ['Подкаст', 'Разговор о главе в дороге', 'Даниил К.', 'audio', '#3F3560'],
    ffriend: ['Вдвоём', 'Читать главу вместе с другом', 'Лидер Артём', 'games', '#2F5257'],
    fjournal: ['Дневник', 'Одна мысль в день о прочитанном', 'Аня Л.', 'make', '#50452A'],
    fcomic: ['Комиксы', 'Сцены главы кадрами', 'Аня Л.', 'art', '#62302A'],
    fmem: ['Запомнить', 'Стих наизусть за несколько подходов', 'Команда BSA', 'study', '#2E4A44']
  };
  var PACKS = [
    { id: 'youth', name: 'Молодёжка: старт', by: 'Лидер Артём', bg: '#2E4A22', items: ['bsa.research', 'bsa.map', 'bsa.dossier', 'fquiz'], desc: 'Набор для первой встречи молодёжной группы: вопросы по главе, карта, люди и квиз на десять минут.' },
    { id: 'deep', name: 'Глубже в текст', by: 'Мария С.', bg: '#22324F', items: ['bsa.keyverses', 'bsa.dossier', 'flex', 'ftr'], desc: 'Для тех, кто читает медленно: ключевые стихи, люди главы, оригинал и переводы рядом.' },
    { id: 'kids', name: 'Читаем с детьми', by: 'Команда BSA', off: true, bg: '#4F2E3E', items: ['bsa.illustrations', 'bsa.map', 'faudio', 'fcomic'], desc: 'Картины, карта, чтение вслух и комиксы: глава запоминается образом.' }
  ];
  function isLive(k) { return k.indexOf('bsa.') === 0; }
  function fmtIc(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0] || SOON2.filter(function (x) { return x[0] === k; })[0]; return k === 'bsa.game' ? 'fgame' : k === 'bsa.keyverses' ? 'star' : !l ? 'plus' : isLive(l[0]) ? l[1] : l[0]; }
  function fmtName(k) { if (isLive(k)) return FMT[k].name; return SOONINFO[k] ? SOONINFO[k][0] : k; }
  // Обложка формата — из настоящих материалов самого формата
  function fcv(k, cls) {
    var art = '';
    if (!isLive(k)) return '<span class="ws-cv soon ' + (cls || '') + '" style="--c:' + SOONINFO[k][4] + '">' + I(k, 22, 'currentColor', 1.7) + '</span>';
    if (k === 'bsa.illustrations') { var b = ill(ui.ch) || ill(1); art = b && b.image ? '<img src="' + b.image + '" alt="" loading="lazy">' : ''; }
    else if (k === 'bsa.map') art = '<img src="assets/thumbs/' + (/hero/.test(cls || '') ? 'map-cover.webp' : 'map.svg') + '" alt="" loading="lazy">';
    else if (k === 'bsa.dossier') art = '<span class="ws-faces">' + ['nicodemus', 'jesus-christ', 'samaritan-woman'].map(function (p) { return '<img src="assets/chars/' + p + '.webp" alt="" loading="lazy">'; }).join('') + '</span>';
    else if (k === 'bsa.research') art = '<img src="assets/home/guide.webp" alt="" loading="lazy" class="ws-road"><span class="ws-mas">' + MASCOT(64, 'joy') + '</span>';
    else if (k === 'bsa.keyverses') art = '<span class="ws-kvart"><i></i><i></i><i class="k"></i><i class="k"></i><i></i></span>';
    else art = '<img src="formats/game/assets/cover.webp" alt="" loading="lazy" class="ws-pil">';
    return '<span class="ws-cv f-' + k.slice(4) + ' ' + (cls || '') + '" style="--c:' + IDN[k].c + '">' + art + '</span>';
  }
  /* Живой образец: настоящий стих, и на нём — пометки включённых форматов */
  var wsLay = null;
  function lpFresh(k) { return wsLay && wsLay.fid === k && Date.now() - wsLay.t < 1500 ? ' lay' : ''; }
  function lpv(on, opt) {
    opt = opt || {};
    var p = on['bsa.dossier'], m = on['bsa.map'], r = on['bsa.research'], il = on['bsa.illustrations'], kv = on['bsa.keyverses'], gm = on['bsa.game'];
    var id = opt.verse || 'JHN.4.9', v = VERSE[id] || VERSE['JHN.4.9'], t = esc(v.t);
    if (id === 'JHN.4.9') t = t.replace('Женщина Самарянская', '<span class="ws-m' + (p ? ' on' + lpFresh('bsa.dossier') : '') + '">Женщина Самарянская</span>').replace('Самарянки?', '<span class="ws-m place' + (m ? ' on' + lpFresh('bsa.map') : '') + '">Самарянки?</span>');
    var h = '<div class="ws-lp' + (kv ? ' kv' + lpFresh('bsa.keyverses') : '') + '">';
    if (il) { var b = ill(chOf(id)) || ill(1); if (b && b.image) h += '<div class="ws-lp-ill' + lpFresh('bsa.illustrations') + '"><img src="' + b.image + '" alt=""></div>'; }
    h += '<p><sup>' + ref(v.id).replace('Ин ', '') + '</sup>' + t + (r ? '<span class="ws-q' + lpFresh('bsa.research') + '" aria-label="Вопрос на полях">?</span>' : '') + '</p>';
    var x = '';
    if (p && id === 'JHN.4.9') x += '<span class="ws-chip' + lpFresh('bsa.dossier') + '"><img src="assets/chars/samaritan-woman.webp" alt="">Самарянка · кто она</span>';
    if (m && id === 'JHN.4.9') x += '<span class="ws-chip' + lpFresh('bsa.map') + '"><i>' + I('pin', 14, 'currentColor', 2) + '</i>Сихарь · колодец Иакова</span>';
    if (r && id === 'JHN.4.9') x += '<span class="ws-chip wide guide' + lpFresh('bsa.research') + '">' + MASCOT(24) + '<span class="sr-only">Путеводитель спрашивает: </span>Что тебе легче: заговорить с незнакомцем или подождать?</span>';
    if (kv) x += '<span class="ws-chip' + lpFresh('bsa.keyverses') + '"><i>' + I('star', 14, 'currentColor', 2) + '</i>' + (opt.verse === 'JHN.4.14' ? 'Ключевой стих' : 'Ключевые стихи главы: 4:14, 4:24') + '</span>';
    if (gm) x += '<span class="ws-chip wide' + lpFresh('bsa.game') + '"><i>' + I('game', 14, 'currentColor', 2) + '</i>Игра «Заместитель Пилата»: эта сцена глазами помощника префекта</span>';
    return h + (x ? '<div class="ws-lpx">' + x + '</div>' : '') + '</div>';
  }
  function lpOn() { var o = {}; Object.keys(IDN).forEach(function (k) { if (H.status(k).enabled && k !== 'bsa.game') o[k] = true; }); return o; }
  var DEMO = [['bsa.dossier', 'Люди'], ['bsa.map', 'Место'], ['bsa.research', 'Вопрос'], ['bsa.illustrations', 'Картина']];
  function wsDemo() {
    var d = ui.wsDemo || (ui.wsDemo = { 'bsa.dossier': true, 'bsa.research': true });
    return '<section class="ws-demo" aria-labelledby="wsDemoH"><h2 id="wsDemoH">Текст тот же.<br>Слои — ваши.</h2>' + lpv(d) +
      '<div class="ws-lpt" role="group" aria-label="Примерить слой">' + DEMO.map(function (x) { return '<button class="' + (d[x[0]] ? 'on' : '') + '" aria-pressed="' + !!d[x[0]] + '" data-lpt="' + x[0] + '">' + I(fmtIc(x[0]), 16, 'currentColor', 2) + x[1] + '</button>'; }).join('') + '</div></section>';
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-lpt]'); if (!t) return;
    var k = t.dataset.lpt, d = ui.wsDemo || (ui.wsDemo = {}); d[k] = !d[k]; wsLay = { fid: k, t: Date.now() };
    var box = t.closest('.ws-demo'), lp = box && box.querySelector('.ws-lp'); if (!lp) return;
    lp.outerHTML = lpv(d); t.classList.toggle('on', d[k]); t.setAttribute('aria-pressed', !!d[k]);
  });
  function fmtOpen(k) { return 'data-act="page" data-id="format" data-p="' + k + '"'; }
  function wsRow(k) {
    var st = H.status(k), I0 = IDN[k];
    return '<li class="ws-row"><button class="ws-open" ' + fmtOpen(k) + '>' + fcv(k) + '<span class="ws-t"><b>' + FMT[k].name + '</b><span>' + I0.p + '</span><em>' + I('shield', 12, 'currentColor', 2.2) + 'Команда BSA · ' + I0.size + '</em></span></button>' +
      (st.wanted ? '<span class="ws-got">' + I('check', 16, 'currentColor', 2.6) + '<span>Стоит</span></span>' : '<button class="ws-add" data-act="lswitch2" data-id="' + k + '" aria-label="Добавить: ' + FMT[k].name + '">Добавить</button>') + '</li>';
  }
  // Авторы, кроме команды, придуманы — это видно прямо рядом с именем
  function byline(a) { return esc(a) + (a === 'Команда BSA' ? '' : ' <i class="ws-ex">пример</i>'); }
  function soonRow(k) {
    var s = SOONINFO[k];
    return '<li class="ws-row"><button class="ws-open" data-act="toast" data-msg="' + esc(soonMsg(s[0])) + '">' + fcv(k) + '<span class="ws-t"><b>' + s[0] + '</b><span>' + s[1] + '</span><em>' + byline(s[2]) + '</em></span></button>' + wantBtn(k) + '</li>';
  }
  /* «Хочу»: отметка интереса к идее, остаётся на устройстве */
  function wanted() { return SOON2.filter(function (x) { return (ui.want || {})[x[0]]; }).map(function (x) { return x[0]; }); }
  function wantInner(on) { return (on ? I('check', 14, 'currentColor', 3) + 'Жду' : 'Хочу'); }
  function wantBtn(k) { var on = !!(ui.want || {})[k]; return '<button class="ws-want' + (on ? ' on' : '') + '" data-act="want" data-id="' + k + '" aria-pressed="' + on + '" aria-label="Хочу формат: ' + esc(SOONINFO[k][0]) + '">' + wantInner(on) + '</button>'; }
  function wantNote() { var n = wanted().length; return n ? 'Вы отметили ' + n : 'Отметьте, что нужно вам'; }
  function toggleWant(k, bt) {
    var w = ui.want || (ui.want = {}); if (w[k]) delete w[k]; else w[k] = 1; saveUi();
    app.querySelectorAll('.ws-want[data-id="' + k + '"]').forEach(function (b) { var on = !!w[k]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = wantInner(on); });
    var h = app.querySelector('.ws-wantn'); if (h) h.textContent = wantNote();
    if (w[k] && bt && bt.animate && !reduced()) bt.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: 180, easing: EASE_IN });
  }
  // Живое мини-превью идеи: показывает на настоящем тексте главы, что формат сделал бы
  function mini(k) {
    var face = function (p) { return '<img src="assets/chars/' + p + '.webp" alt="" loading="lazy">'; };
    var m = {
      faudio: '<span class="vl">Иисус говорит ей: <u>дай Мне пить</u></span><span class="eq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>',
      fchrono: '<span class="tl"><i></i><b style="--x:0">Кана<em>2:1</em></b><b style="--x:1">Храм<em>2:14</em></b><b style="--x:2">Колодец<em>4:6</em></b></span>',
      flex: '<span class="gr">λόγος</span><span class="mean">слово · речь · смысл</span><span class="rf">1:1</span>',
      fmusic: '<span class="staff"><i></i><i></i><i></i><i></i><i></i><b style="--x:14%;--y:52%"></b><b style="--x:36%;--y:36%"></b><b style="--x:58%;--y:44%"></b><b style="--x:80%;--y:20%"></b></span>',
      fquiz: '<span class="qz"><em>Сколько водоносов стояло в Кане?</em><span><b>Три</b><b>Шесть</b></span></span>',
      fnotes: '<span class="nt"><span>«пойди, сын твой здоров»</span><b>перечитать вечером</b></span>',
      fcards: '<span class="pc">' + '<img src="assets/ill/jhn4-anime.webp" alt="" loading="lazy" data-noart>' + '<b>«источником воды, текущей в жизнь вечную»</b></span>',
      ffeast: '<span class="fs"><b>Пасха<em>2:13</em></b><b>Кущи<em>7:2</em></b><b>Обновление<em>10:22</em></b></span>',
      ftree: '<span class="tr">' + face('martha') + face('lazarus-bethany') + face('mary-bethany') + '<i></i><em>Марфа, Лазарь и Мария</em></span>',
      ftr: '<span class="tw"><span><em>Синодальный</em>В начале было Слово</span><span><em>Греческий</em>Ἐν ἀρχῇ ἦν ὁ λόγος</span></span>',
      fpod: '<span class="pd"><i>' + I('right', 18, 'currentColor', 3) + '</i><span><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></span></span>',
      ffriend: '<span class="ch">' + face('andrew') + '<b>Дочитали до 4:26?</b><b>Да, давай дальше</b></span>',
      fjournal: '<span class="jr"><em>сегодня</em><b>«Он пробыл там два дня»</b></span>',
      fcomic: '<span class="cm"><i></i><i></i><i></i></span>',
      fmem: '<span class="mm">Я свет <b></b>;<em>8:12</em></span>'
    };
    return '<span class="ws-mini m-' + k + '" aria-hidden="true">' + m[k] + '</span>';
  }
  function ideaCard(k) {
    var s = SOONINFO[k];
    return '<li class="ws-idea" style="--c:' + s[4] + '"><button class="ws-ip" data-act="toast" data-msg="' + esc(soonMsg(s[0])) + '">' + mini(k) + '<b>' + s[0] + '</b><span>' + s[1] + '</span></button><div class="ws-if"><em>' + byline(s[2]) + '</em>' + wantBtn(k) + '</div></li>';
  }
  var IDEA_GROUPS = [['study', 'Изучение'], ['audio', 'Слушать'], ['make', 'Творчество'], ['games', 'Вместе'], ['art', 'Картинки']];
  function ideas(cat, soon) {
    if (!soon.length) return '';
    var h = '<section class="ws-ideas" id="wsIdeas"><div class="ws-h"><h2>Идеи сообщества</h2><span class="ws-wantn" role="status">' + wantNote() + '</span></div>';
    var grid = function (list) { return '<ul class="ws-grid">' + list.map(ideaCard).join('') + '</ul>'; };
    if (cat !== 'all') h += grid(soon);
    else if (!ui.soonAll) h += grid(['faudio', 'fcards', 'fchrono', 'flex']) + '<button class="ws-cta" data-act="soonall">Все ' + soon.length + ' ' + plural(soon.length, 'идея', 'идеи', 'идей') + I('right', 17, 'currentColor', 2.2) + '</button>';
    else h += IDEA_GROUPS.map(function (g) { return '<h3 class="ws-gh">' + g[1] + '</h3>' + grid(soon.filter(function (k) { return SOONINFO[k][3] === g[0]; })); }).join('');
    return h + '</section>';
  }
  function fan(items) { return '<span class="ws-fan">' + items.slice(0, 4).map(function (k) { return fcv(k, 'mini'); }).join('') + '</span>'; }
  function wsShop() {
    var cat = ui.wsCat || 'all';
    var live = Object.keys(IDN).filter(function (k) { return cat === 'all' || IDN[k].cat === cat; });
    var soon = SOON2.map(function (x) { return x[0]; }).filter(function (k) { return cat === 'all' || SOONINFO[k][3] === cat; });
    var h = '<div class="ws-cats" role="group" aria-label="Категории">' + WSCAT.map(function (c) { return '<button class="' + (cat === c[0] ? 'on' : '') + '" aria-pressed="' + (cat === c[0]) + '" data-act="wscat" data-id="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    if (cat === 'all' || cat === 'games') h += '<button class="ws-feat" ' + fmtOpen('bsa.game') + '>' + fcv('bsa.game', 'big') + '<span class="ws-ft"><em>Формат недели · игра по Ин 18 · 16+</em><b>Заместитель Пилата</b><span>' + IDN['bsa.game'].p + '</span></span></button>';
    if (cat === 'all') h += wsDemo() + '<div class="ws-h"><h2>Сборки</h2><span>Набор форматов одним нажатием</span></div><div class="ws-packs">' + PACKS.map(function (p) {
      return '<button class="ws-pack" style="--c:' + p.bg + '" data-act="page" data-id="pack" data-p="' + p.id + '">' + fan(p.items) + '<span class="t"><b>' + esc(p.name) + '</b><span>' + p.items.length + ' ' + plural(p.items.length, 'формат', 'формата', 'форматов') + ' · ' + byline(p.by) + '</span></span>' + I('right', 18, 'currentColor', 2) + '</button>';
    }).join('') + '</div>';
    if (live.length) h += '<div class="ws-h"><h2>Доступно сейчас</h2><span>' + live.length + '</span></div><ul class="ws-list">' + live.map(wsRow).join('') + '</ul>';
    h += ideas(cat, soon);
    if (!live.length && !soon.length) h += '<p class="ws-empty">В этой категории пока пусто. Может быть, первым станет ваш формат.</p>';
    h += '<div class="ws-auth"><button data-act="page" data-id="author"><span class="ws-ai">' + I('plus', 22, 'currentColor', 2.2) + '</span><span><b>Стать автором</b><span>Свой формат для BSA — в три шага</span></span>' + I('right', 18, 'currentColor', 2) + '</button>' +
      '<button data-act="page" data-id="qr"><span class="ws-ai">' + I('qr', 22, 'currentColor', 2) + '</span><span><b>Добавить по QR</b><span>Сборка от лидера группы или друга</span></span>' + I('right', 18, 'currentColor', 2) + '</button></div>';
    return h + '<p class="ws-note">Сборки, идеи и авторы с пометкой «пример» придуманы: так будет выглядеть открытая Мастерская.</p>';
  }
  function pagePack(id) {
    var p = PACKS.filter(function (x) { return x.id === id; })[0]; if (!p) return titled('Сборка', '');
    var avail = p.items.filter(isLive), onN = avail.filter(function (k) { return H.status(k).wanted; }).length, soonN = p.items.length - avail.length;
    var lay = {}; avail.forEach(function (k) { lay[k] = true; });
    var rows = p.items.map(function (k) {
      return isLive(k) ? '<li class="ws-row"><button class="ws-open" ' + fmtOpen(k) + '>' + fcv(k) + '<span class="ws-t"><b>' + FMT[k].name + '</b><span>' + IDN[k].p + '</span></span></button>' + (H.status(k).wanted ? '<span class="ws-got">' + I('check', 16, 'currentColor', 2.6) + '<span>Стоит</span></span>' : '') + '</li>' : soonRow(k);
    }).join('');
    return shell('<div class="ws-phead" style="--c:' + p.bg + '">' + fan(p.items) + '<span>Сборка · ' + byline(p.by) + '</span><h1>' + esc(p.name) + '</h1><p>' + esc(p.desc) + '</p></div>' +
      '<div class="ws-h"><h2>Как изменится стих</h2></div><div class="ws-pad">' + lpv(lay) + '</div>' +
      '<div class="ws-h"><h2>В наборе</h2>' + (soonN ? '<span>' + soonN + ' ' + plural(soonN, 'формат', 'формата', 'форматов') + ' — скоро</span>' : '') + '</div><ul class="ws-list">' + rows + '</ul>' + (soonN ? '<p class="ws-note">Форматы «скоро» добавятся в набор, когда выйдут.</p>' : ''),
      { fix: (onN < avail.length ? '<button class="btn w" data-act="packadd" data-id="' + p.id + '">Подключить ' + (avail.length - onN) + ' ' + plural(avail.length - onN, 'формат', 'формата', 'форматов') + '</button>' : '<div class="pkdone">' + I('check', 18, 'currentColor', 2.4) + 'Всё доступное подключено</div>') });
  }
  /* Стать автором: три шага и черновик идеи, который остаётся на устройстве */
  function pageAuthor() {
    var d = ui.authorDraft;
    var steps = [['Опишите идею', 'Что формат добавит к стиху и кому он поможет. Достаточно двух строк.'], ['Соберите пакет', 'Данные с привязкой к стихам, обложка, источники и настройки. Приложение само расставит пометки по местам.'], ['Пройдите проверку', 'Редакция смотрит, что текст Писания не изменён, а у фактов есть источники. После этого формат появляется в каталоге.']];
    var h = '<div class="ws-phead author"><span>Мастерская · для авторов</span><h1>Стать автором</h1><p>Формат — это слой поверх текста: карта, игра, картины, план чтения. Сам текст формат не меняет.</p></div>' +
      '<ol class="ws-steps">' + steps.map(function (s, i) { return '<li><em>' + (i + 1) + '</em><span><b>' + s[0] + '</b><span>' + s[1] + '</span></span></li>'; }).join('') + '</ol>';
    if (d) h += '<div class="ws-h"><h2>Ваш черновик</h2><span>Только на этом устройстве</span></div><ul class="ws-list soon"><li class="ws-row"><span class="ws-open">' + '<span class="ws-cv soon" style="--c:#2F4F55">' + I('plus', 22) + '</span><span class="ws-t"><b>' + esc(d.name) + '</b><span>' + esc(d.what) + '</span><em>Ваш формат · так он будет виден в каталоге</em></span></span></li></ul><p class="ws-note">Отправка на проверку появится вместе с открытой Мастерской. Черновик можно изменить ниже.</p>';
    h += '<form class="ws-form" onsubmit="return false"><label for="waName">Название формата</label><input id="waName" maxlength="40" placeholder="Например: Дороги апостолов" value="' + esc(d ? d.name : '') + '"><label for="waWhat">Что он добавит к тексту</label><textarea id="waWhat" rows="3" maxlength="140" placeholder="Например: у стихов о пути — значок с расстоянием и временем дороги">' + esc(d ? d.what : '') + '</textarea></form>';
    return shell(h, { fix: '<button class="btn w" data-wa="save">' + (d ? 'Обновить черновик' : 'Сохранить черновик') + '</button>' });
  }
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-wa]'); if (!t) return;
    var n = document.getElementById('waName'), w = document.getElementById('waWhat');
    if (!n.value.trim() || !w.value.trim()) { toast('Заполните название и одну строку о формате'); (n.value.trim() ? w : n).focus(); return; }
    ui.authorDraft = { name: n.value.trim(), what: w.value.trim() }; saveUi(); render(); toast('Черновик сохранён на этом устройстве');
    var sc = app.querySelector('.screen .scroll'); if (sc) sc.scrollTo({ top: 260, behavior: 'smooth' });
  });
  // QR: камеры в прототипе нет — показываем, как это будет, и ведём в сборку
  function pageQR() {
    var cells = '', s = 7;
    for (var y = 0; y < 17; y++) for (var x = 0; x < 17; x++) { s = (s * 137 + 29) % 1009; var corner = (x < 5 && y < 5) || (x > 11 && y < 5) || (x < 5 && y > 11); if (!corner && s % 2) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>'; }
    [[0, 0], [12, 0], [0, 12]].forEach(function (c) { cells += '<path d="M' + c[0] + ' ' + c[1] + 'h5v5h-5zM' + (c[0] + 1) + ' ' + (c[1] + 1) + 'v3h3v-3zM' + (c[0] + 2) + ' ' + (c[1] + 2) + 'h1v1h-1z" fill-rule="evenodd"/>'; });
    return shell('<div class="ws-phead author"><span>Мастерская</span><h1>Добавить по QR</h1><p>Лидер показывает код на встрече, вы наводите камеру — и весь набор встаёт в приложение.</p></div><div class="ws-qr"><svg viewBox="-1 -1 19 19" role="img" aria-label="Пример QR-кода">' + cells + '</svg><span>Пример кода сборки «Молодёжка: старт»</span></div><p class="ws-note">Камера в прототипе не включается.</p>',
      { fix: '<button class="btn w" data-act="page" data-id="pack" data-p="youth">Открыть эту сборку</button>' });
  }
  function fmtFind(q) {
    var all = Object.keys(IDN).map(function (k) { return [k, fmtIc(k), FMT[k].name, k === 'bsa.game' ? 'Игра · Команда BSA' : 'Официальный формат']; }).concat(SOON2.map(function (x) { return [x[0], x[0], SOONINFO[x[0]][0], 'Идея · скоро']; }))
      .concat(PACKS.map(function (p) { return ['pack:' + p.id, 'fws', p.name, 'Сборка · ' + p.by + (p.by === 'Команда BSA' ? '' : ' (пример)')]; }));
    return all.filter(function (x) { return x[2].toLowerCase().indexOf(q) >= 0; }).slice(0, 6).map(function (x) {
      var act = x[0].indexOf('pack:') === 0 ? 'data-act="page" data-id="pack" data-p="' + x[0].slice(5) + '"' : isLive(x[0]) ? fmtOpen(x[0]) : 'data-act="toast" data-msg="' + esc(soonMsg(x[2])) + '"';
      return '<button class="erow" ' + act + '><span class="evi">' + I(x[1], 20) + '</span><span class="t"><b>' + esc(x[2]) + '</b><span>' + esc(x[3]) + '</span></span></button>';
    });
  }
  /* ---------- Встреча: один стих (Ин 4:9) всё время на экране, слои приходят вокруг него ---------- */
  var onb = 0;
  var OB = [
    ['Библия.<br>Слово в слово.', 'Текст не меняется ни на букву. Всё остальное — рядом с ним.', 'Дальше'],
    ['Имена и места —<br>под пальцем', 'Подчёркнутое в тексте открывается одним нажатием.', 'Дальше'],
    ['Кто перед вами', 'Карточка человека: что о нём сказано в Писании и что известно из истории.', 'Дальше'],
    ['Где это было', 'Колодец Иакова у Сихаря: путь из Иудеи в Галилею шёл через Самарию.', 'Дальше'],
    ['Вопрос —<br>и ваш ответ', 'Без экзаменов и оценок. Выберите, что ближе вам.', 'Дальше'],
    ['Выберите слои', 'Любой можно убрать или вернуть позже. Текст останется.', 'Открыть приложение']
  ];
  var OBQ = { q: 'Что тебе легче: заговорить с незнакомцем или ждать, пока заговорят с тобой?', o: ['Заговорить', 'Подождать'], a: 'Женщина удивлена: «Иудеи с Самарянами не сообщаются» (4:9). Паломники из Галилеи шли через Самарию, и по дороге бывали стычки.', s: 'Иосиф Флавий, Иудейские древности 20.6.1' };
  function obSel() { return ui.onbSel || LIVE2.filter(function (x) { return H.on(x[0]); }).map(function (x) { return x[0]; }); }
  function obBuild(d) {
    var v = VERSE['JHN.4.9'], t = esc(v.t).replace('Женщина Самарянская', '<span class="ws-m ob-p">Женщина Самарянская</span>').replace('Самарянки?', '<span class="ws-m place ob-pl">Самарянки?</span>');
    var st = styleSet(4), pic = st && st.list.length ? (st.list.filter(function (s) { return s.id === 'anime'; })[0] || st.list[0]).image : 'assets/ill/jhn4-anime.webp';
    d.innerHTML = '<div class="ob-top"><button class="ob-aa" data-act="onbfs" aria-pressed="false" aria-label="Крупный текст">Аа</button><ol class="ob-dots" aria-hidden="true">' + OB.map(function () { return '<li></li>'; }).join('') + '</ol><button class="ob-skip" data-act="onb" data-id="skip">Пропустить</button></div>' +
      '<div class="ob-stage"><div class="ob-art"><div class="ob-map"><img src="assets/map/flat/place-jacobs-well.webp" alt="Самария на карте, отмечен колодец Иакова"><span>Сихарь · колодец Иакова</span></div><div class="ob-ill"><img src="' + pic + '" alt="Картина к главе 4: разговор у колодца"></div></div>' +
      '<div class="ob-verse"><span class="ob-eye"><img src="assets/brand/logo-mark.webp" alt="">Евангелие от Иоанна · глава 4</span><p><sup>4:9</sup>' + t + '<span class="ws-q ob-qm" aria-hidden="true">?</span></p></div>' +
      '<div class="ob-under"><div class="ob-person"><img src="assets/chars/samaritan-woman.webp" alt=""><span><b>Самарянка</b><span>Пришла к колодцу за водой и оставила водонос (4:7, 4:28)</span></span></div>' +
      '<div class="ob-q"><span class="ob-who">' + MASCOT(30) + 'Путеводитель спрашивает</span><p>' + OBQ.q + '</p><div>' + OBQ.o.map(function (o, i) { return '<button data-obq="' + i + '">' + o + '</button>'; }).join('') + '</div><p class="ob-a" aria-live="polite">' + OBQ.a + ' <em>' + OBQ.s + '</em></p></div>' +
      '<div class="ob-layers" role="group" aria-label="Слои">' + LIVE2.map(function (x) { return '<button data-act="onbsel" data-id="' + x[0] + '"><i>' + I(x[1], 20, 'currentColor', 1.9) + '</i><span>' + x[2] + '</span><em>' + I('check', 14, 'currentColor', 2.8) + '</em></button>'; }).join('') + '</div></div></div>' +
      '<div class="ob-foot"><div aria-live="polite"><h1></h1><p></p></div><button class="btn w ob-go" data-act="onb"></button></div>';
  }
  function showOnboarding() {
    var d = app.querySelector('.onb');
    if (!d) { d = document.createElement('div'); d.className = 'onb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Знакомство с BSA'); app.appendChild(d); }
    if (!d.querySelector('.ob-stage')) obBuild(d);
    var s = OB[onb], sel = obSel(), big = ui.fs >= 18;
    var ve = d.querySelector('.ob-verse'), y0 = d.dataset.step != null ? ve.getBoundingClientRect().top : null;
    d.dataset.step = onb;
    var layer = function (k, from) { return onb >= from && (onb < 5 || sel.indexOf(k) >= 0); };
    var on = { mark: layer('bsa.dossier', 1), place: layer('bsa.map', 1), person: layer('bsa.dossier', 2), map: layer('bsa.map', 3), quest: layer('bsa.research', 4), ill: layer('bsa.illustrations', 5) };
    Object.keys(on).forEach(function (k) { d.classList.toggle('has-' + k, on[k]); });
    d.querySelector('.ob-p').classList.toggle('on', on.mark); d.querySelector('.ob-pl').classList.toggle('on', on.place);
    d.classList.toggle('big', big);
    var aa = d.querySelector('.ob-aa'); aa.dataset.id = big ? '14' : '22'; aa.setAttribute('aria-pressed', big);
    [].forEach.call(d.querySelectorAll('.ob-dots li'), function (li, i) { li.className = i === onb ? 'on' : i < onb ? 'was' : ''; });
    [].forEach.call(d.querySelectorAll('.ob-layers button'), function (b) { var x = sel.indexOf(b.dataset.id) >= 0; b.classList.toggle('on', x); b.setAttribute('aria-pressed', x); });
    var h = d.querySelector('.ob-foot h1'), p = d.querySelector('.ob-foot p'), go = d.querySelector('.ob-go');
    h.innerHTML = s[0]; p.textContent = s[1]; go.textContent = s[2]; go.dataset.id = onb === 5 ? 'done' : 'next';
    var wrap = h.parentNode; wrap.classList.remove('ob-in'); void wrap.offsetWidth; wrap.classList.add('ob-in');
    // стих переезжает на новое место плавно: вокруг него приходят слои, а он остаётся
    d.querySelector('.ob-stage').scrollTop = 0;
    var dy = y0 == null ? 0 : y0 - ve.getBoundingClientRect().top;
    if (Math.abs(dy) > 2 && ve.animate && !reduced()) ve.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 420, easing: EASE_IN });
    d.setAttribute('aria-label', 'Знакомство с BSA, шаг ' + (onb + 1) + ' из ' + OB.length);
    if (!d.contains(document.activeElement)) { d.tabIndex = -1; d.focus({ preventScroll: true }); }
  }
  // Ответ на вопрос прямо во встрече
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-obq]'); if (!t) return;
    var q = t.closest('.ob-q'); q.classList.add('answered');
    [].forEach.call(q.querySelectorAll('[data-obq]'), function (b) { var x = b === t; b.classList.toggle('on', x); b.setAttribute('aria-pressed', x); });
    var st = q.closest('.ob-stage'); setTimeout(function () { st.scrollTo({ top: st.scrollHeight, behavior: 'smooth' }); }, 60);
  });
  // Переход на главную без разрыва: копия встречи уходит поверх уже нарисованного экрана
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.onb [data-act="onb"]'); if (!t || t.dataset.id === 'next') return;
    var d = t.closest('.onb'), g = d.cloneNode(true); g.className = d.className + ' ob-ghost'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
    setTimeout(function () { app.appendChild(g); setTimeout(function () { g.remove(); }, 460); }, 0);
  }, true);
  document.addEventListener('keydown', function (e) {
    var d = app.querySelector('.onb:not(.ob-ghost)'); if (!d) return;
    if (e.key === 'Escape') { e.preventDefault(); d.querySelector('.ob-skip').click(); }
    else if (e.key === 'ArrowRight' && onb < OB.length - 1) { onb++; showOnboarding(); }
    else if (e.key === 'ArrowLeft' && onb > 0) { onb--; showOnboarding(); }
  });

  /* ---------- Мини-презентация: подсказки поверх настоящего интерфейса ---------- */
  var coach = null;
  function cfr(items) { return '<div class="cfr">' + items.map(function (x) { return '<span>' + (x[0].indexOf('<') === 0 ? '<i>' + x[0] + '</i>' : '<img src="' + x[0] + '" alt="">') + '<b>' + x[1] + '</b></span>'; }).join('') + '</div>'; }
  var COACH = [
    { sel: '.hm-fmt', t: 'Форматы этой главы. «Настроить» — включить или убрать в Мастерской.' },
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
  var VITRINE = [];
  var vOpen = null;
  function wsMine() {
    var kvIn = H.status('bsa.keyverses').installed, ids = OFFICIAL.concat(kvIn ? ['bsa.keyverses'] : []).sort(function (a, b) { return (a === 'bsa.game') - (b === 'bsa.game'); });
    var onN = ids.filter(function (f) { return H.status(f).wanted; }).length;
    var rows = ids.map(function (fid) {
      var st = H.status(fid), blocked = !st.enabled && st.wanted;
      return '<li class="ws-row' + (st.wanted ? '' : ' off') + '"><button class="ws-open" ' + fmtOpen(fid) + '>' + fcv(fid) + '<span class="ws-t"><b>' + FMT[fid].name + '</b><span>' + esc(blocked ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : IDN[fid].p) + '</span></span></button><button class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '" aria-label="' + FMT[fid].name + '" data-act="fswitch" data-id="' + fid + '"></button></li>';
    }).join('');
    return '<section class="ws-demo mine" aria-label="Как выглядит стих с вашими форматами"><div class="ws-h"><h2>Ваш стих сейчас</h2><span>' + onN + ' ' + plural(onN, 'слой', 'слоя', 'слоёв') + '</span></div>' + lpv(lpOn()) + '</section>' +
      '<ul class="ws-list">' + rows + '</ul><button class="ws-cta" data-act="ws" data-id="shop">' + I('plus', 18, 'currentColor', 2.2) + 'Найти ещё в каталоге</button>';
  }
  function renderWorkshop() {
    var tab = ui.wsTab === 'mine' ? 'mine' : 'shop';
    return '<div class="screen ws"><div class="scroll"><header class="ws-head"><h1>Мастерская</h1><button data-act="search" aria-label="Поиск форматов, авторов и сборок">' + I('search', 19, 'currentColor', 2) + '</button></header>' +
      '<div class="ws-seg" role="tablist">' + [['shop', 'Каталог'], ['mine', 'Мои форматы']].map(function (x) { return '<button role="tab" aria-selected="' + (tab === x[0]) + '" class="' + (tab === x[0] ? 'on' : '') + '" data-act="ws" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (tab === 'mine' ? wsMine() : wsShop()) + '<div class="pad-nav"></div></div></div>';
  }
  var delArm = null;
  function fToggle(fid) { var on = !H.status(fid).wanted; setFormat(fid, on); wsLay = { fid: fid, t: Date.now() }; toast((on ? 'Включено: ' : 'Выключено: ') + FMT[fid].name); }
  function setFormat(fid, on) {
    try {
      if (!on) BSA.setEnabled(fid, false);
      else {
        if (!H.status(fid).installed) BSA.setInstalled(fid, true); ((H.man(fid) || {}).requires || []).forEach(function (d) { if (!H.status(d).wanted) BSA.setEnabled(d, true); }); BSA.setEnabled(fid, true); }
    } catch (x) { toast(x.message || String(x)); }
  }

  /* ---------- Профиль: путь по книге, свои ответы, находки, форматы ---------- */
  // Шесть направлений фактов — те же, что на карточках фактов; если общий модуль карточек есть, берём его знаки
  var PF_DIRS = [['power', 'Власть', 'shield'], ['life', 'Быт', 'home'], ['faith', 'Вера', 'star'], ['nature', 'Природа', 'map'], ['word', 'Слова', 'doc'], ['people', 'Люди', 'group']];
  var PF_FOLD = { events: 'people', mission: 'faith', legacy: 'word' };
  function findsByDir() {
    var ids = BSA.discoveries.list('bsa.research', 'fact').map(function (d) { return d.id; }), cnt = {}, left = {};
    ids.forEach(function (id) { left[id] = 1; });
    var keys = Object.keys(ENT.entities).sort(function (a, b) { return (ENT.entities[a].type === 'place' ? 0 : 1) - (ENT.entities[b].type === 'place' ? 0 : 1); });
    for (var i = 0; i < keys.length && Object.keys(left).length; i++) {
      var t = ENT.entities[keys[i]].type; if (t !== 'person' && t !== 'place') continue;
      var b = (H.zone('entity.facts', { entityId: keys[i] })[0] || {}).block; if (!b) continue;
      var groups = b.categories && t === 'person' ? b.categories.map(function (c) { return (c.items || []).map(function (f) { return [f, c.id]; }); }) : [(b.items || []).map(function (f) { return [f, f.dir || f.cat]; })];
      groups.forEach(function (g) { g.forEach(function (x) { var fid = x[0].factId || x[0].id; if (!left[fid]) return; delete left[fid]; var d = x[0].dir || x[1]; d = PF_FOLD[d] || d; cnt[d] = (cnt[d] || 0) + 1; }); });
    }
    return { total: ids.length, by: cnt };
  }
  // Ответы на вопросы путеводителя: те же значки «?», что на полях глав
  function myThoughts() {
    var out = [];
    for (var n = 1; n <= LAST; n++) gutterMarks(n).forEach(function (g) {
      var m = g.mark, a = m && m.kind === 'question' && m.answered; if (a) out.push({ question: m.text, label: a.label || a.text || '', verseId: g.verseId });
    });
    // вопрос на вечер отвечают в конце главы — он тоже среди мыслей
    if (G()) ((gDiary() || {}).notes || []).forEach(function (x) { if (x.evening) out.push({ question: x.question, label: x.answer, verseId: 'JHN.' + x.chapter + '.1', ch: x.chapter }); });
    return out;
  }
  function renderProfile() {
    var cur = (ui.bm && ui.bm.ch) || ui.ch, read = H.readCount(), pics = H.on('bsa.illustrations');
    var tiles = ''; for (var i = 1; i <= LAST; i++) {
      var b = pics ? ill(i) : null, done = H.isRead(i);
      tiles += '<button class="pf-ch' + (done ? ' done' : '') + (i === cur && !done ? ' now' : '') + '" data-act="goverse" data-id="JHN.' + i + '.1" aria-label="Глава ' + i + ': ' + esc(chName(i)) + (done ? ', прочитана' : i === cur ? ', сейчас' : '') + '">' + (b && b.image ? '<img src="' + b.image + '" alt="" loading="lazy">' : '') + '<em>' + i + '</em>' + (done ? '<i>' + I('check', 10, 'currentColor', 3.4) + '</i>' : '') + '</button>';
    }
    var th = myThoughts(), f = findsByDir(), F = window.BSA_FACT;
    var h = '<div class="screen pf"><div class="scroll"><header class="ws-head"><h1>Профиль</h1></header>' +
      '<section class="pf-path" aria-label="Путь по книге"><div class="pf-count">' + (read ? '<b>' + read + '</b><span>из ' + LAST + ' главы Евангелия от Иоанна<br>прочитано</span>' : '<b>' + LAST + '</b><span>глава Евангелия от Иоанна.<br>Каждая откроется обложкой здесь</span>') + '</div><div class="pf-grid">' + tiles + '</div>' +
      '<button class="pf-go" data-act="continue">' + (read || (ui.bm && ui.bm.v > 1) ? 'Продолжить: глава ' + cur : 'Начать с главы 1') + I('arrow', 18, 'currentColor', 2.4) + '</button></section>';
    // без Путеводителя пустые разделы не показываем: заполнить их нечем
    if (th.length || G()) {
    h += '<div class="ws-h"><h2>Мои мысли</h2>' + (th.length ? '<span>' + th.length + ' ' + plural(th.length, 'ответ', 'ответа', 'ответов') + ' в путеводителе</span>' : '') + '</div>';
    var qb = !th.length && G() ? gBook(cur) : null, q1 = qb && qb.questions[0];
    h += th.length ? '<ul class="pf-th">' + th.slice(0, 4).map(function (a) { return '<li><button data-act="goverse" data-id="' + a.verseId + '"><span>' + esc(a.question) + '</span><b>' + esc(a.label) + '</b><em>' + (a.ch ? 'Ин ' + a.ch + ' · вечером' : esc(ref(a.verseId))) + '</em></button></li>'; }).join('') + '</ul>'
      : q1 ? '<p class="pf-lead">Здесь соберутся ваши ответы на вопросы путеводителя. Первый — из главы ' + cur + ':</p>' + guideQuestion(q1)
      : '<div class="pf-empty"><p>Здесь соберутся ваши ответы на вопросы путеводителя. Первый ждёт у колодца в Сихаре: «заговорить или подождать?»</p><button data-act="goverse" data-id="JHN.4.9">Открыть Ин 4:9' + I('right', 16, 'currentColor', 2.2) + '</button></div>';
    }
    if (f.total || G()) {
    h += '<div class="ws-h"><h2>Находки</h2><span>' + (f.total ? f.total + ' ' + plural(f.total, 'факт', 'факта', 'фактов') : 'Факты открываются по ходу чтения') + '</span></div><div class="pf-dirs">' + PF_DIRS.map(function (d) {
      var n = f.by[d[0]] || 0; return '<span class="pf-dir d-' + d[0] + (n ? ' has' : '') + '"><i>' + (F && F.icon ? F.icon(d[0], 18) : I(d[2], 18, 'currentColor', 1.9)) + '</i>' + d[1] + (n ? '<b>' + n + '</b>' : '') + '</span>';
    }).join('') + '</div>';
    }
    if (G()) h += '<button class="ws-cta" data-act="open" data-open="page:research" data-params="' + esc(JSON.stringify({ page: 'diary' })) + '">Открыть полевой дневник' + I('right', 17, 'currentColor', 2.2) + '</button>';
    var libs = [['map', 'Места', 'assets/thumbs/map.svg', Object.keys(ENT.entities).filter(function (k) { return ENT.entities[k].type === 'place'; }).length + ' на карте'],
      ['dossier', 'Персонажи', 'assets/chars/nicodemus.webp', Object.keys(ENT.entities).filter(function (k) { return ENT.entities[k].type === 'person'; }).length + ' в досье'],
      ['illustrations', 'Иллюстрации', (ill(4) || {}).image || 'assets/ill/jhn4-anime.webp', read ? read + ' в коллекции' : 'собираются с главами']].filter(function (l) { return H.on('bsa.' + l[0]); });
    if (libs.length) h += '<ul class="ws-list pf-libs">' + libs.map(function (l) { return '<li class="ws-row"><button class="ws-open" data-act="page" data-id="' + l[0] + '"><span class="ws-cv pf-lib l-' + l[0] + '"><img src="' + l[2] + '" alt="" loading="lazy"></span><span class="ws-t"><b>' + l[1] + '</b><span>' + l[3] + '</span></span>' + I('right', 18, 'var(--meta)', 2) + '</button></li>'; }).join('') + '</ul>';
    var mine = Object.keys(IDN).filter(function (k) { return H.status(k).wanted; });
    h += '<div class="ws-h"><h2>Мои форматы</h2><button data-act="ws" data-id="mine">Настроить</button></div>' + (mine.length ? '<div class="pf-fmts">' + mine.map(function (k) { return '<button ' + fmtOpen(k) + '>' + fcv(k) + '<span>' + (SOFT[FMT[k].name] || (k === 'bsa.game' ? 'Игра' : FMT[k].name)) + '</span></button>'; }).join('') + '</div>' : '<p class="pf-lead">Сейчас открыт только текст Евангелия. Форматы включаются в Мастерской.</p>');
    h += '<div class="ws-h"><h2>Настройки</h2></div><div class="pf-set">' +
      '<button data-act="aa">Текст и тема' + I('right', 18, 'var(--meta)', 2) + '</button>' +
      '<button data-act="howto">Как пользоваться BSA' + I('right', 18, 'var(--meta)', 2) + '</button>' +
      '<button data-act="showmode">Режим показа<span class="switch' + (ui.show ? ' on' : '') + '" role="switch" aria-checked="' + !!ui.show + '"></span></button>' +
      '<button data-act="about">О приложении' + I('right', 18, 'var(--meta)', 2) + '</button>' +
      '<button data-act="demo" data-id="resetc" class="pf-reset">' + (rstArm ? 'Точно сбросить? Нажмите ещё раз' : 'Начать заново') + '</button></div>';
    return h + '<div class="pad-nav"></div></div></div>';
  }

  /* ---------- Страницы ---------- */
  function shell(body, opt) {
    opt = opt || {};
    return '<div class="screen"><div class="scroll">' + body + '<div class="pad-nav"></div></div><div class="ptop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="ptt"></span>' + (opt.right || '') + '</div>' + (opt.fix ? '<div class="fixbtn">' + opt.fix + '</div>' : '') + '</div>';
  }
  function titled(t, body) { return shell('<h1 class="ptitle" style="margin-top:110px">' + esc(t) + '</h1>' + body); }
  function renderPage(p) {
    var prm = p.params || {};
    switch (p.id) {
      case 'format': return pageFormat(prm.id);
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
      case 'qr': return pageQR();
    }
    return titled('Страница', '');
  }
  var ADDS = {
    'bsa.keyverses': [['star', 'Отметка у стиха', 'Полоса слева и подпись у ключевых стихов каждой главы'], ['doc', 'Почему ключевой', 'Одна строка пояснения по нажатию на подпись'], ['lock', 'Только текст', 'Ничего не отправляет и не собирает']],
    'bsa.illustrations': [['image', 'Обложка главы', 'Картина перед текстом каждой из 21 главы'], ['style', 'Несколько стилей', 'Стиль меняется прямо на обложке, одним нажатием'], ['book', 'Коллекция', 'Картины прочитанных глав собираются в профиле']],
    'bsa.map': [['pin', 'Места в тексте', 'Названия мест открывают превью и карту'], ['route', 'Маршруты', 'Значок пути на поле: откуда и куда шли'], ['map', 'Карта', 'Земля Евангелия с событиями и участниками']],
    'bsa.dossier': [['person', 'Люди в тексте', 'Имена открывают короткое превью'], ['group', 'Связи', 'Родство и встречи — по тексту Писания'], ['book', 'Карточка человека', 'Факты с источниками, хроника и семья']],
    'bsa.research': [['q', 'Вопросы на полях', 'Значок «?» у мест, где есть над чем подумать'], ['doc', 'Источники', 'Ответы со ссылками на Писание и историю'], ['star', 'Находки', 'Факты о местах и народах собираются в профиле']],
    'bsa.game': [['game', 'Решения и последствия', 'Вы — заместитель Пилата в день суда'], ['book', 'Сохранение', 'Можно вернуться и выбрать иначе'], ['q', 'Совет', 'Лучше после 18-й главы Иоанна']]
  };
  var SRC = {
    'bsa.illustrations': 'Картины — художественная интерпретация сцен по тексту главы, не историческая реконструкция.',
    'bsa.map': 'Места и пути — по тексту Евангелия. Расположение части мест восстановлено приблизительно.',
    'bsa.dossier': 'Связи и события — по тексту Писания; историческая справка — с указанием источника в карточке.',
    'bsa.research': 'Ответы ссылаются на Писание и исторические источники. Богословских выводов формат не делает.',
    'bsa.keyverses': 'Подборка и пояснения — черновик редакции BSA, ждёт проверки.',
    'bsa.game': 'Художественная игра по мотивам Ин 18. Придуманные герои и решения отделены от текста Писания.'
  };
  function fmtInside(fid) {
    var n = ui.ch;
    if (fid === 'bsa.illustrations') { var s = styleSet(n) || styleSet(1); return s && s.list.length ? '<div class="ws-strip">' + s.list.map(function (x, i) { return '<button class="' + (i === s.k ? 'on' : '') + '" data-act="setstyle" data-id="' + x.id + '" aria-pressed="' + (i === s.k) + '"><img src="' + x.image + '" alt="" loading="lazy"><span>' + esc(x.name) + '</span></button>'; }).join('') + '</div>' : ''; }
    if (fid === 'bsa.map') return '<button class="ws-shot" data-act="page" data-id="map"><img src="assets/thumbs/map-cover.webp" alt="Карта земли Евангелия" loading="lazy"><span>Открыть карту' + I('right', 16, 'currentColor', 2.2) + '</span></button>';
    if (fid === 'bsa.dossier') return '<div class="ws-people">' + [['jesus-christ', 'Иисус'], ['nicodemus', 'Никодим'], ['samaritan-woman', 'Самарянка'], ['peter', 'Пётр'], ['martha', 'Марфа'], ['pontius-pilate', 'Пилат']].map(function (p) { return '<button data-act="ent" data-id="person:' + p[0] + '"><img src="assets/chars/' + p[0] + '.webp" alt="" loading="lazy"><span>' + p[1] + '</span></button>'; }).join('') + '</div>';
    if (fid === 'bsa.research') return '<p class="ws-said">' + MASCOT(30) + 'Путеводитель спрашивает</p><ul class="ws-qs">' + [['4:9', 'Что тебе легче: заговорить с незнакомцем или ждать, пока заговорят с тобой?'], ['5:6', 'После долгих лет болезни тебя спрашивают: «хочешь ли быть здоров?» Что ты ответишь?']].map(function (q) { return '<li><button data-act="goverse" data-id="JHN.' + q[0].replace(':', '.') + '"><em>Ин ' + q[0] + '</em><span>' + q[1] + '</span></button></li>'; }).join('') + '</ul>';
    if (fid === 'bsa.keyverses') return '<ul class="ws-qs">' + Object.keys(window.BSA_KEYVERSES || {}).filter(function (c) { return +c === n || +c === (n % LAST) + 1; }).reduce(function (a, c) { return a.concat(window.BSA_KEYVERSES[c].map(function (k) { return 'JHN.' + c + '.' + k[0]; })); }, []).map(function (id) { var v = VERSE[id]; return v ? '<li><button data-act="goverse" data-id="' + id + '"><em>' + ref(id) + '</em><span>' + esc(v.t) + '</span></button></li>' : ''; }).join('') + '</ul>';
    return '<div class="ws-cast">' + [['severus', 'Север', 'советник префекта', '#7C3742'], ['numeriy', 'Нумерий', 'казначей', '#8A6830'], ['bravus', 'Валерий', 'центурион ворот', '#83372A'], ['avdiy', 'Ионафан', 'старейшина', '#4A5878'], ['p20/theodotus_harbour', 'Феодот', 'начальник гавани', '#636E45']].map(function (c) {
      return '<button data-act="fmtopen" data-id="bsa.game" style="--c:' + c[3] + '"><span class="pic"><img src="formats/game/assets/' + c[0] + '.webp" alt="" loading="lazy"></span><b>' + c[1] + '</b><span>' + c[2] + '</span></button>'; }).join('') + '</div>';
  }
  function pageFormat(fid) {
    var f = FMT[fid]; if (!f || !IDN[fid]) return titled('Формат', '');
    var st = H.status(fid), m = H.man(fid) || {}, lay = {}; if (st.enabled) lay[fid] = true;
    var verse = fid === 'bsa.keyverses' ? 'JHN.4.14' : fid === 'bsa.game' ? 'JHN.18.33' : 'JHN.4.9';
    var req = (m.requires || []).map(function (r) { return FMT[r] ? FMT[r].name : r; });
    var body = '<div class="ws-fhero" style="--c:' + IDN[fid].c + '">' + fcv(fid, 'hero') + '<div class="ws-fh"><em>' + I('shield', 13, 'currentColor', 2.2) + (fid === 'bsa.game' ? 'Игра от команды BSA · 16+' : 'Официальный формат BSA') + '</em><h1>' + esc(f.name) + '</h1><p>' + IDN[fid].p + '</p></div></div>' +
      '<div class="ws-fbody"><div class="ws-state"><span><b>' + (st.wanted ? (st.enabled ? 'Включён' : 'Ждёт условий') : st.installed ? 'Выключен' : 'Не добавлен') + '</b><span>' + IDN[fid].size + ' · работает без интернета' + (req.length ? ' · вместе с: ' + req.join(', ') : '') + '</span></span><button class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '" aria-label="' + esc(f.name) + '" data-act="fswitch" data-id="' + fid + '"></button></div>' +
      '<h2>' + (st.enabled ? 'Так он лёг на стих' : 'Включите и посмотрите на стих') + '</h2>' + lpv(lay, { verse: verse }) +
      '<h2>Что появится</h2><ul class="ws-adds">' + (ADDS[fid] || []).map(function (a) { return '<li><i>' + I(a[0], 20, 'currentColor', 1.8) + '</i><span><b>' + a[1] + '</b><span>' + a[2] + '</span></span></li>'; }).join('') + '</ul>' +
      '<h2>' + (fid === 'bsa.illustrations' ? 'Стили этой главы' : fid === 'bsa.keyverses' ? 'Подборка' : fid === 'bsa.game' ? 'Кто придёт к вам' : 'Внутри') + '</h2>' + fmtInside(fid) +
      '<h2>Тексты и источники</h2><p class="ws-src">' + SRC[fid] + ' Цитаты Писания — Синодальный перевод, без изменений.</p>' +
      (fid === 'bsa.keyverses' && st.installed ? '<button class="ws-del" data-act="fdel" data-id="' + fid + '">' + (delArm === fid ? 'Нажмите ещё раз: удалить' : 'Удалить формат') + '</button>' : '') + '</div>';
    var fix = !st.wanted ? '<button class="btn w" data-act="fswitch" data-id="' + fid + '">' + (st.installed ? 'Включить' : 'Добавить') + '</button>'
      : fid === 'bsa.game' ? '<button class="btn w" data-act="fmtopen" data-id="bsa.game">Играть</button>'
      : fid === 'bsa.keyverses' ? '<button class="btn w" data-act="kvgo">Посмотреть в главе</button>'
      : st.enabled ? '<button class="btn w" data-act="fmtlib" data-id="' + fid + '">Открыть</button>' : '';
    return shell(body, { fix: fix });
  }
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
      if (on && pn.ring && pn.ring.length) { var show = pn.ring.slice(0, 3), extra = pn.ring.length - show.length, k = show.length + (extra > 0 ? 1 : 0); for (var j = 0; j < k; j++) { var an = -Math.PI / 2 + j * 2 * Math.PI / k, cx = p[0] + 40 * Math.cos(an), cy = p[1] + 40 * Math.sin(an), pid = show[j], b2 = pid ? personBlock(pid) : null; s += '<g' + (pid ? ' data-act="ent" data-id="' + esc(pid) + '"' : '') + '>' + (b2 && b2.avatar ? '<clipPath id="c' + j + '"><circle cx="' + cx + '" cy="' + cy + '" r="15"/></clipPath><image href="' + b2.avatar + '" x="' + (cx - 15) + '" y="' + (cy - 15) + '" width="30" height="30" clip-path="url(#c' + j + ')"/><circle cx="' + cx + '" cy="' + cy + '" r="15" fill="none" stroke="#B8E026" stroke-width="2"/>' : '<circle cx="' + cx + '" cy="' + cy + '" r="15" fill="#2B3A41" stroke="#B8E026" stroke-width="2"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-family="Roboto" font-weight="800" font-size="11" fill="#F2F6F8">' + (pid ? esc(initials(ent(pid).name)) : '+' + extra) + '</text>') + '</g>'; } } });
    return s + '</svg>';
  }
  // Камера живого превью (x,z,dist): сохраняется обработчиком превью (12); большая карта начинает с обзора и сама подлетает
  var mapCam = null;
  function mapKey(src) { var m = /[?&]((?:place|route)=[^&]*)/.exec(src || ''); return m ? decodeURIComponent(m[1]) : ''; }
  /* ---------- Живая карта под интерфейсом ---------- */
  // Карта лежит отдельным слоем под приложением и остаётся «тёплой»: второй раз открывается без загрузки.
  // Страница карты в приложении прозрачна; вход и выход — жест «интерфейс расходится» (04-viewer.js).
  // Пока рельеф строится, виден готовый снимок той же карты тем же кадром (assets/map/overture.webp, work/make_map_poster.mjs).
  var mapHost = null, mapWant = null, mapNow = '', mapReady = false, mapBusy = false, mapChOn = false, mapSplit = 0;
  var MAP_POSTER = 'assets/map/overture.webp';
  setTimeout(function () { var im = new Image(); im.src = MAP_POSTER; if (im.decode) im.decode().catch(function () {}); }, 900);
  // места читаемой главы — в порядке появления в тексте, каждый объект карты один раз: [ключ карты, имя]
  function mapChPlaces(n) {
    var first = {}, seen = {}, out = [];
    function see(k, v) { if (!k || k.indexOf('place:') !== 0 || chOf(v) !== n) return; var t = vKey(v); if (!(k in first) || t < first[k]) first[k] = t; }
    (ENT.mentions || []).forEach(function (m) { see(m.e, m.v); }); chEvents(n).concat(ENT.scenes || []).forEach(function (e) { see(e.place, e.ref); });
    Object.keys(first).sort(function (a, b) { return first[a] - first[b]; }).forEach(function (k) {
      var at = atOf(k); if (!at || seen[at]) return; seen[at] = 1; out.push([at, ent(mapEnt(at) || k).name]);
    });
    return out;
  }
  function mapOver() { return { over: { ch: ui.ch, places: mapChPlaces(ui.ch) } }; }
  function mapPayload(src) {
    var q = new URLSearchParams(String(src).split('?')[1] || '');
    if (q.get('route')) return { route: q.get('route').split(/,(?=(?:place|region|area|unit|pt):)/), names: q.get('names') ? q.get('names').split('|') : null };
    if (q.get('place')) return { place: q.get('place'), name: q.get('name') || '', note: q.get('note') || '' };
    return null;
  }
  // дороги главы: все маршруты главы отдельными переходами (туда и обратно считаются одним)
  var mapChMemo = {};
  function mapChapter(n) {
    if (n in mapChMemo) return mapChMemo[n];
    var stops = [], names = [], legs = [], seen = {};
    function stop(spec, name) { var i = stops.indexOf(spec); if (i < 0) { i = stops.push(spec) - 1; names.push(name); } return i; }
    (ENT.routes || []).filter(function (r) { return chOf(r.v) === n; }).forEach(function (r) {
      var key = [r.from, r.to].sort().join('>'); if (seen[key]) return; seen[key] = 1;
      var f = H.zone('pages', { routeId: r.id }).filter(function (x) { return x.formatId === 'bsa.map' && x.embed; })[0], p = f && mapPayload(f.embed.src);
      // переход — все его точки по порядку: промежуточная «вода» делает его плаванием
      if (p && p.route && p.route.length > 1) legs.push(p.route.map(function (spec, i) { return stop(spec, i === 0 ? ent(r.from).name || '' : i === p.route.length - 1 ? ent(r.to).name || '' : (p.names || [])[i] || ''); }));
    });
    return (mapChMemo[n] = legs.length ? { route: stops, names: names, legs: legs } : null);
  }
  function mapPost(msg) { var f = mapHost && mapHost.firstElementChild; if (f && f.contentWindow) f.contentWindow.postMessage({ bsaMapApp: msg }, '*'); }
  function mapPal() { return ui.theme === 'light' ? 'parchment' : 'graphite'; }
  function mapShowMsg() { return mapPayload(mapWant.src) || mapOver(); }
  function mapStamp() { return mapWant.src + '|' + mapWant.sel + (mapPayload(mapWant.src) ? '' : '|' + ui.ch); }
  function mapMake() {
    if (mapHost) return;
    mapHost = document.createElement('div'); mapHost.className = 'maphost';
    mapHost.innerHTML = '<iframe class="mapfull" title="Карта Евангелий" allow="fullscreen"></iframe><div class="mapground" aria-hidden="true"><i class="mapposter"><img alt="" draggable="false" src="' + MAP_POSTER + '"></i><b></b></div>';
    app.parentNode.insertBefore(mapHost, app);
    window.addEventListener('resize', mapFit);
  }
  // первая загрузка страницы карты; prewarm — заранее и только в простое
  function mapLoad(src, prewarm) {
    var fr = mapHost.firstElementChild;
    if (!mapPayload(src)) { var o = mapOver().over; src += (src.indexOf('?') < 0 ? '?' : '&') + 'view=over&chn=' + o.ch + '&chp=' + encodeURIComponent(o.places.map(function (p) { return p[0] + '~' + p[1]; }).join('|')); }
    fr.setAttribute('src', src + (src.indexOf('?') < 0 ? '?' : '&') + 'inapp=1&mv=19&pal=' + mapPal() + (prewarm ? '&prewarm=1' : ''));
  }
  // later — первая загрузка ждёт конца жеста: разбор данных занимает главный поток и не должен дёргать движение
  function mapShow(later) {
    if (!mapWant) return;
    mapMake();
    var fr = mapHost.firstElementChild, key = mapStamp(), sel = mapWant.sel;
    mapHost.dataset.pal = mapPal();
    mapHost.querySelector('.mapground b').textContent = !sel || ROUTE_BY_ID[sel] ? '' : isM(sel) ? pName(sel) : ent(sel).name || '';
    mapFit(); mapHost.classList.add('on'); app.classList.add('mapunder');
    if (!fr.getAttribute('src')) { if (!later) { mapLoad(mapWant.src); mapNow = key; } return; }
    mapPost({ active: true, pal: mapPal(), reveal: mapReady });
    if (mapReady && mapNow !== key) { mapPost({ show: mapShowMsg() }); mapNow = key; }
  }
  // Прогрев: после карточки места, библиотеки или страницы карты приложение строит карту заранее — в простое и не на экране чтения
  var mapWarmT = 0;
  function mapPrewarm() {
    clearTimeout(mapWarmT);
    mapWarmT = setTimeout(function () {
      (window.requestIdleCallback || setTimeout)(function () {
        if (mapHost || !H.on('bsa.map') || document.hidden || app.querySelector(':scope > .screen #rscroll') && !app.querySelector(':scope > .layer .sheet')) return;
        var live = mapLive(''); if (!live) return;
        mapWant = { sel: '', src: live.embed.src }; mapMake(); mapFit(); mapLoad(live.embed.src, true); mapNow = mapStamp();
      });
    }, 1100);
  }
  app.addEventListener('click', function (e) {
    if (mapHost) return;
    var t = e.target.closest && e.target.closest('[data-act]');
    setTimeout(function () { var b = app.querySelector('[data-act="page"][data-id="map"]'); if (b && !b.closest('#rscroll') || t && t.dataset.act === 'fmtlib' && t.dataset.id === 'bsa.map') mapPrewarm(); }, 250);
  });
  function mapFit() { if (!mapHost) return; var s = mapHost.style; s.left = app.offsetLeft + 'px'; s.top = app.offsetTop + 'px'; s.width = app.offsetWidth + 'px'; s.height = app.offsetHeight + 'px'; }
  function mapHide() { if (!mapHost) return; mapHost.classList.remove('on'); app.classList.remove('mapunder'); mapChOn = false; mapNow = mapNow.replace(/#ch$/, ''); mapPost({ active: false }); }
  function mapCurtains(h) {
    if (h.still) return [];
    return [[0, h.splitY, -h.dT], [h.splitY, h.H - h.splitY, h.dB]].map(function (c) {
      var i = document.createElement('i'); i.className = 'mapcurtain'; i.setAttribute('aria-hidden', 'true'); i.style.top = c[0] + 'px'; i.style.height = c[1] + 'px';
      app.insertBefore(i, app.firstChild); h.add(i, [{ translate: '0px 0px' }, { translate: '0px ' + c[2] + 'px' }], h.D); return i;
    });
  }
  function mapPart(y) {
    var scrim = [].slice.call(app.querySelectorAll(':scope > .layer .scrim'));
    var h = part(app, y, { skip: scrim, duration: 520 });
    scrim.forEach(function (el) { h.add(el, [{ opacity: 1 }, { opacity: 0 }], 520, 'linear'); });
    return h;
  }
  // открыть: интерфейс расходится вверх и вниз, под ним — карта
  function mapGo(t) {
    var p = t.dataset.p || '';
    if (!mapLive(p)) return false;
    if (mapBusy) return true;
    var rs = sheetOn ? sheetRe : null, live = mapLive(p);
    finishTrans(); closeAsk(true);
    mapWant = { sel: p, src: live.embed.src };
    var R = app.getBoundingClientRect(); mapSplit = Math.round(R.height * .44);
    mapBusy = true; mapShow(true);
    var h = mapPart(mapSplit), cur = mapCurtains(h);
    if (h.still) h.add(app, [{ opacity: 1 }, { opacity: 0 }]);
    h.play(1, function () {
      h.drop(); cur.forEach(function (c) { c.remove(); });
      closeSheet(true); ui.stack.push({ id: 'map', params: { id: p }, reSheet: rs }); mapBusy = false; transition('none');
      var top = app.querySelector('.mapscr .ptop'); if (top && top.animate && !h.still) top.animate([{ translate: '0 -100px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
    return true;
  }
  // закрыть: тот же жест в обратную сторону — интерфейс возвращается поверх карты
  function mapBack() {
    if (mapBusy) return;
    mapBusy = true; mapPost({ active: false });   // пока интерфейс возвращается, карта стоит: перерисовки не отнимают кадры у жеста
    var bk = ui.stack.pop(); transition('none');
    if (bk && bk.reSheet) bk.reSheet();
    var sh = app.querySelector(':scope > .layer .sheet'); if (sh) { sh.style.transition = 'none'; sh.classList.add('in'); app.querySelector(':scope > .layer .scrim').classList.add('in'); sh.offsetWidth; sh.style.transition = ''; }
    app.classList.add('mapunder');
    var h = mapPart(mapSplit || Math.round(app.clientHeight * .44)), cur = mapCurtains(h);
    var done = function () { cur.forEach(function (c) { c.remove(); }); mapBusy = false; mapSync(); };
    if (h.still) { done(); h.drop(); return; }
    h.seek(h.T); h.join(done);
  }
  function mapSync() {
    if (mapBusy) return;
    if (app.querySelector(':scope > .screen.mapscr')) mapShow(); else mapHide();
  }
  new MutationObserver(mapSync).observe(app, { childList: true });
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-act]'); if (!t || !app.contains(t)) return;
    var a = t.dataset.act;
    if (a === 'page' && t.dataset.id === 'map') { if (mapGo(t)) { e.stopPropagation(); e.preventDefault(); } }
    else if (a === 'back' && t.closest('.mapscr')) { e.stopPropagation(); mapBack(); }
    else if (a === 'mapch') {
      e.stopPropagation(); mapChOn = !mapChOn; t.setAttribute('aria-pressed', mapChOn);
      mapPost({ show: mapChOn ? mapChapter(ui.ch) : mapShowMsg() });
    }
  }, true);
  window.addEventListener('message', function (e) {
    var d = e.data || {}, fr = mapHost && mapHost.firstElementChild; if (!fr || e.source !== fr.contentWindow) return;
    if (d.type === 'bsa-map-ready') {
      mapReady = true; mapHost.classList.add('ready'); mapContours();
      var on = mapHost.classList.contains('on');
      if (on && mapWant && mapNow !== mapStamp()) { mapPost({ show: mapShowMsg() }); mapNow = mapStamp(); }
      mapPost(on ? { active: true, reveal: true } : { active: false });
    } else if (d.type === 'bsa-map-select' && d.key) {
      if (d.cards) Object.keys(d.cards).forEach(function (k) { MOBJ[k] = d.cards[k]; });
      MOBJ[d.key] = d.card || MOBJ[d.key] || { name: d.name || d.key };
      var spec = mapId(d.key), showCard = function () { openPlace(spec, null, true); };
      if (mapContours(showCard)) showCard();
    } else if (d.type === 'bsa-map-pick' && d.key) {
      var id = mapId(d.key), fs = plFacts(id) || [], evs = plChron(id), bits = [];
      if (fs.length) bits.push(fs.length + ' ' + plural(fs.length, 'факт', 'факта', 'фактов'));
      if (evs.length) bits.push(evs.length + ' ' + plural(evs.length, 'эпизод', 'эпизода', 'эпизодов'));
      mapPost({ meta: { key: d.key, text: bits.join(' · ') } });
    }
  });
  // Что показывает живая карта для этого выбора; null — живой карты нет (плоская схема)
  function mapLive(sel) {
    var selEv = (ENT.events || []).some(function (e) { return e.id === sel; }), rt = ROUTE_BY_ID[sel];
    if (selEv || !H.on('bsa.map')) return null;
    return isM(sel) ? { embed: { src: 'map/index.html?place=' + encodeURIComponent(String(sel).slice(4)), title: 'Земля Евангелий' } } : H.zone('pages', rt ? { routeId: sel } : sel ? { entityId: sel } : {}).filter(function (f) { return f.formatId === 'bsa.map' && f.embed; })[0] || null;
  }
  function pageMap(sel) {
    var pins = [], selEv = (ENT.events || []).filter(function (e) { return e.id === sel; })[0], rt = ROUTE_BY_ID[sel];
    var live = mapLive(sel);
    if (live) {
      mapWant = { sel: String(sel || ''), src: live.embed.src };
      var stops = mapChapter(ui.ch);
      return '<div class="screen mapscr"><div class="ptop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button>' +
        (stops ? '<button class="glass mapch" data-act="mapch" aria-pressed="false">' + I('map', 16, 'currentColor', 2) + 'Дороги главы ' + ui.ch + '</button>' : '') + '</div></div>';
    }
    if (H.on('bsa.dossier')) H.ext('map.layers', { chapterId: 'JHN.' + ui.ch }).forEach(function (layer) { (layer.items || []).forEach(function (pt) { var ll = geo(pt.place); if (!ll) return; pins.push({ id: pt.eventId, ll: [ll[0] + 0.05, ll[1] - 0.04], event: true, on: pt.eventId === sel, ring: H.ext('map.eventParticipants', { eventId: pt.eventId }).map(function (a) { return a.entityId; }).filter(function (p) { return /^person:/.test(p); }), act: 'mapev' }); }); });
    Object.keys(ENT.entities).forEach(function (k) { var e = ENT.entities[k]; if (e.type === 'place' && geo(k)) pins.push({ id: k, ll: geo(k), label: (e.chapters || []).indexOf(ui.ch) >= 0 || k === sel ? e.name : '', on: k === sel, act: 'ent' }); });
    var body = '<div style="position:relative;height:560px">' + mapSvg({ pins: pins, h: 560, route: rt ? [rt.from].concat(rt.via || [], rt.to) : null }) + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(var(--ground-rgb),.6) 0%,rgba(var(--ground-rgb),0) 20%,rgba(var(--ground-rgb),0) 80%,var(--ground) 100%);pointer-events:none"></div></div>';
    if (selEv) body += '<div style="margin:0 16px" class="link-card"><span class="t"><span class="mono">Событие · ' + esc(rangeRef(selEv.ref)) + '</span><b>' + esc(selEv.title) + '</b><span class="stack" style="margin-top:8px">' + (selEv.participants || []).map(function (p) { return '<span data-act="ent" data-id="' + esc(p) + '" style="display:inline-flex;border-radius:20px">' + avatarOf(p, 's40') + '</span>'; }).join('') + '</span></span></div>';
    body += '<p class="meta" style="margin:16px 20px">Ромбы — события главы. Вокруг выбранного события — его участники.</p>';
    return shell(body, { right: '<span class="chip" style="background:rgba(15,23,26,.55);height:32px;line-height:32px;padding:0 12px">Карта</span>' });
  }
  // Древо родства: ряды по поколениям (gen от героя), родитель → ребёнок уступом, супруги линией, «названные» пунктиром.
  // Широкий ряд свёрнут: видны герой, его линия (предки, потомки и их вторые родители), супруги, остальное — «ещё N».
  var famCnt = { n: 0, hid: 0 }, famSeen = '';
  function famTree(t, heroId) {
    var COL = 82, AV = 48, HA = 60, MAX = 6, PAD = 6;
    var N = {}; t.nodes.forEach(function (n) { N[n.entityId] = n; });
    var par = {}, kids = {}, sp = {}, sib = {};
    function push(o, k, v) { (o[k] = o[k] || []).push(v); }
    t.edges.forEach(function (e) { if (!N[e.from] || !N[e.to]) return; if (e.kind === 'parent') { push(par, e.to, e); push(kids, e.from, e); } else if (e.kind === 'spouse') { push(sp, e.from, e.to); push(sp, e.to, e.from); } else { push(sib, e.from, e); push(sib, e.to, e); } });
    // брат/сестра без своего родителя в древе вешается на родителей того, с кем связан
    t.nodes.forEach(function (n) { var id = n.entityId; if (par[id]) return; (sib[id] || []).forEach(function (e) { if (e.soft) return; var o = e.from === id ? e.to : e.from; (par[o] || []).forEach(function (pe) { if ((!pe.soft || e.soft) && !(par[id] || []).some(function (x) { return x.from === pe.from; })) { var ne = { from: pe.from, to: id, kind: 'parent', soft: e.soft || pe.soft }; push(par, id, ne); push(kids, pe.from, ne); } }); }); });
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
      // супруги стоят рядом: линия брака не проходит сквозь чужое лицо
      if (g) { var pairs = []; ids.forEach(function (id) { if (pairs.indexOf(id) >= 0) return; pairs.push(id); (function mates(a) { (sp[a] || []).forEach(function (o) { if (ids.indexOf(o) >= 0 && pairs.indexOf(o) < 0) { pairs.push(o); mates(o); } }); })(id); }); ids = pairs; }
      var last = -1e9; ids.forEach(function (id) { var x = Math.max(k[id] >= 1e6 || (g && (sp[id] || []).some(function (o) { return X[o] === last; })) ? last + COL : k[id], last + COL); X[id] = x; last = x; });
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
    var off = PAD + COL / 2 - minX, W = Math.round(maxX - minX + COL + PAD * 2);
    function cx(id) { return Math.round(X[id] + off); } function av(id) { return id === heroId ? HA : AV; }
    // Подпись родства от героя: путь шагами U (к родителю), D (к ребёнку), B (брат/сестра), S (супруг); если путь идёт по «названной» связи — бережные слова вместо «?»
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
      return r[1] ? softKin(id, p, w, k) : w;
    }
    // Родство «по названию» (по родословию, по чтению или степень, которую понимают по-разному): подписываем тем, что говорит текст
    function softKin(id, p, w, k) {
      var a = id.slice(7), h = heroId.slice(7), BRO = /-brother-jesus$/;
      if (BRO.test(a)) return BRO.test(h) || h === 'jesus-christ' ? 'назван братом' : 'назван братом Иисуса';
      if (BRO.test(h) && a === 'jesus-christ') return 'назван братом';
      if (BRO.test(h) && a === 'mary-mother-jesus') return 'мать Иисуса';
      if (a === 'jacob-father-joseph') return h === 'joseph-husband-mary' ? 'отец, по Матфею' : 'по Матфею'; // имя в древе уже «Иаков, отец Иосифа»
      if (h === 'jacob-father-joseph') return a === 'joseph-husband-mary' ? 'сын, по Матфею' : a === 'jesus-christ' ? 'назван сыном Иосифа' : a === 'mary-mother-jesus' ? 'жена Иосифа' : w;
      if (a === 'joseph-husband-mary') return 'муж Марии';
      if (h === 'joseph-husband-mary' && a === 'jesus-christ') return 'назван сыном';
      if (p === 'S') return w + ', по чтению';
      return w;
    }
    // в семье Иисуса пояснение после запятой в имени повторяло бы подпись родства — в древе только имя
    function famName(id, hero) { var n = ent(id).name || N[id].title; return !hero && /-brother-jesus$|mary-mother-jesus$|joseph-husband-mary$/.test(id) ? n.split(',')[0] : n; }
    // высота подписи под лицом: имена и родство переносятся целиком, поэтому высоту ряда считаем по тексту
    function lines(t, n) { var c = 0, k = 1; String(t).split(/\s+/).forEach(function (w) { if (c && c + 1 + w.length > n) { k++; c = w.length; } else c += (c ? 1 : 0) + w.length; while (c > n) { k++; c -= n; } }); return t ? k : 0; }
    var ids = Object.keys(X).filter(function (x) { return x.charAt(0) !== '+'; }), KIN = {}, TXT = {};
    ids.forEach(function (id) { KIN[id] = id === heroId ? '' : kin(id); TXT[id] = lines(famName(id, id === heroId), 11) * 15 + (KIN[id] ? lines(KIN[id], 11) * 14 + 2 : 0); });
    // «названы братьями»: связь только между самими братьями и Иисусом, без линии к Марии и Иосифу
    var bg = N['person:jesus-christ'] ? N['person:jesus-christ'].gen : 0;
    var named = ids.filter(function (id) { return (sib[id] || []).some(function (e) { return e.soft && vis(e.from === id ? e.to : e.from); }) && N[id].gen === bg; });
    var labH = {}, rowY = {}, y = 8;
    gens.forEach(function (g) {
      labH[g] = Math.max.apply(null, ids.filter(function (id) { return N[id].gen === g; }).map(function (id) { return TXT[id]; }).concat(14));
      rowY[g] = y; y += HA + 6 + labH[g] + (g === bg && named.length > 1 ? 40 : 0) + 40;
    });
    var Hh = y - 26;
    function top(id) { return rowY[N[id].gen] + (id === heroId ? 0 : (HA - AV) / 2); }
    function mid(g) { return rowY[g] + HA / 2; }
    function bottom(id) { return top(id) + av(id) + 6 + TXT[id] + 6; }
    var svg = '';
    function path(d, kind) { svg += '<path d="' + d + '" class="' + (kind || 'l') + '"' + (kind ? '' : ' pathLength="1"') + '/>'; }
    // вниз от (ox, oy), по горизонтали на высоте my, вниз к (tx, ty); углы скруглены
    function elbow(ox, oy, tx, ty, my) {
      var dx = tx - ox, r = Math.min(8, Math.abs(dx) / 2), sg = dx < 0 ? -1 : 1;
      if (Math.abs(dx) < 2) return 'M' + ox + ' ' + oy + 'V' + ty;
      return 'M' + ox + ' ' + oy + 'V' + (my - r) + 'Q' + ox + ' ' + my + ' ' + (ox + sg * r) + ' ' + my + 'H' + (tx - sg * r) + 'Q' + tx + ' ' + my + ' ' + tx + ' ' + (my + r) + 'V' + ty;
    }
    // супруги
    var seen = {}; Object.keys(sp).forEach(function (a) { sp[a].forEach(function (b) { var k2 = [a, b].sort().join('|'); if (seen[k2] || !vis(a) || !vis(b)) return; seen[k2] = 1; var l = Math.min(cx(a), cx(b)), r = Math.max(cx(a), cx(b)); path('M' + l + ' ' + mid(N[a].gen) + 'H' + r); }); });
    // родитель → ребёнок: прямое родство — сплошной линией, названное — своим пунктиром от того, кто так назван
    Object.keys(par).forEach(function (c) {
      if (!vis(c)) return; var all = par[c].filter(function (e) { return vis(e.from); }); if (!all.length) return;
      var hard = all.filter(function (e) { return !e.soft; }), soft = all.filter(function (e) { return e.soft; }), my = rowY[N[c].gen] - 19, tx = cx(c), ty = top(c) - 3;
      var couple = hard.length > 1 && (sp[hard[0].from] || []).indexOf(hard[1].from) >= 0;
      if (couple) { var ox = Math.round((cx(hard[0].from) + cx(hard[1].from)) / 2); path(elbow(ox, mid(N[hard[0].from].gen), tx, ty, my)); }
      else hard.forEach(function (e) { path(elbow(cx(e.from), Math.min(bottom(e.from), my - 4), tx, ty, my)); });
      // пунктир идёт чуть выше, чтобы не сливаться со сплошной линией других родителей
      var sy = hard.length && !couple ? my - 9 : my;
      soft.forEach(function (e) { path(elbow(cx(e.from), Math.min(bottom(e.from), sy - 4), tx, ty, sy), 'd'); });
    });
    // родные братья и сёстры без общего родителя в древе — скобка сверху
    var bs = {}; Object.keys(sib).forEach(function (a) { sib[a].forEach(function (e) { var b = e.from === a ? e.to : e.from, k2 = [a, b].sort().join('|'); if (e.soft || bs[k2] || !vis(a) || !vis(b) || par[a] || par[b]) return; bs[k2] = 1; var yy = top(a) - 12; path('M' + cx(a) + ' ' + top(a) + 'V' + yy + 'H' + cx(b) + 'V' + top(b), 'l'); }); });
    var tag = '';
    if (named.length > 1) {
      var yb = rowY[bg] + HA + 6 + labH[bg] + 20, xs = named.map(cx), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
      named.forEach(function (id) { path('M' + cx(id) + ' ' + Math.min(bottom(id), yb - 8) + 'V' + yb, 'b'); });
      path('M' + x0 + ' ' + yb + 'H' + x1, 'b');
      tag = '<span class="fbro" style="left:' + Math.round((x0 + x1) / 2) + 'px;top:' + (yb + 8) + 'px">названы братьями</span>';
    }
    var key = heroId + '|' + t.nodes.length, fresh = famSeen !== key; famSeen = key;
    var h = '<div class="ftree' + (fresh ? ' draw' : '') + '"><div class="fin" style="width:' + W + 'px;height:' + Hh + 'px"><svg width="' + W + '" height="' + Hh + '" aria-hidden="true">' + svg + '</svg>' + tag;
    Object.keys(X).forEach(function (id) {
      if (id.charAt(0) === '+') { var g = +id.slice(1); h += '<button class="fmore" data-act="famrow" data-id="' + g + '" style="left:' + Math.round(X[id] + off - 26) + 'px;top:' + (rowY[g] + (HA - 52) / 2) + 'px" aria-label="Показать ещё ' + hidden[g] + '">+' + hidden[g] + '</button>'; return; }
      var hero = id === heroId;
      h += '<button class="fnode' + (hero ? ' hero' : '') + '" ' + (hero ? 'aria-current="true"' : 'data-act="page" data-id="person" data-p="' + esc(id) + '"') + ' style="left:' + (cx(id) - COL / 2) + 'px;top:' + top(id) + 'px;width:' + COL + 'px;--i:' + (N[id].gen - g0) + '">' + avatarOf(id, hero ? 'fh' : 's48') + '<span>' + esc(famName(id, hero)) + '</span>' + (hero ? '' : '<em>' + esc(KIN[id]) + '</em>') + '</button>';
    });
    var hid = Object.keys(hidden).reduce(function (a, g) { return a + hidden[g]; }, 0);
    famCnt = { n: ids.length - 1, hid: hid };
    var hx = cx(heroId), prev = ui.famX && ui.famX.key === key ? ui.famX.x : null;
    setTimeout(function () { famPan(W, hx, prev, key); }, 0);
    var hasDash = /class="d"/.test(svg), leg = '<span><i></i>прямое родство по тексту</span>' + (hasDash ? '<span><i class="d"></i>по родословию, приёмное или «назван отцом»</span>' : '') + (named.length > 1 ? '<span><i class="b"></i>названы братьями: степень родства традиции понимают по-разному</span>' : '') + (hid ? '<span>Ещё ' + hid + ' скрыто: круг «+» в ряду</span>' : '');
    return h + '</div></div><p class="meta fleg">' + leg + '</p>';
  }
  // Герой встаёт по центру, края тают только там, куда ещё можно прокрутить
  function famPan(W, hx, prev, key) {
    var el = app.querySelector('.screen:last-of-type .ftree') || app.querySelector('.ftree'); if (!el) return;
    var fin = el.firstElementChild, base = el.clientWidth >= 600 ? 1.3 : 1, fit = el.clientWidth / W, k = fit >= base ? base : fit >= base * .84 ? fit : base;
    fin.style.zoom = k;
    el.scrollLeft = prev != null ? prev : Math.round(hx * k - el.clientWidth / 2);
    var mark = function () { var m = el.scrollWidth - el.clientWidth; el.classList.toggle('more-l', el.scrollLeft > 4); el.classList.toggle('more-r', el.scrollLeft < m - 4); ui.famX = { key: key, x: el.scrollLeft }; };
    el.addEventListener('scroll', mark, { passive: true }); mark();
  }
  /* ---------- Карточка факта: один компонент на всё приложение (путеводитель, люди, места, карта) ----------
     factCard(f, o) → HTML.
       f: { title,
            short | text — коротко (строка); body — полный текст (строка или массив абзацев),
            dir: power|life|faith|nature|word|people (без него берётся из старого cat),
            src: 'history' | 'scripture',
            certainty: 'disputed'|'спорно' | 'likely'|'вероятно'|'предположительно' | 'tradition'|'по преданию' (иначе «точно», без пометки),
            verseId: 'JHN.4.9' (кнопка стиха), ref: подпись ссылки («Мф 8:5») или id стиха,
            source: строка источника; sources: [{ref, title, url, text: [[стих, текст]]}] }
       o: { size: 'card' (по умолчанию: сцена сверху, в широком месте — сбоку) | 'row' (компактно, для списков) | 'sheet' (всё, с источниками),
            v: 0..2 — вариант сцены (без него берётся по заголовку), who: подпись рядом с направлением (имя человека, места),
            cls: добавочный класс, open: false — не открывать шторку по нажатию }
     factCards(list, o) — список: соседние карточки одного направления берут разные сцены.
     factList(list, o)  — то же в сетке .fclist (телефон — столбик, планшет — две колонки, низы ровные).
     factRail(list, o)  — горизонтальная лента с равными низами.
     factFilter(list, o) — список (o.rail — лентой) по порядку направлений; если фактов больше четырёх — кнопки направлений,
                           они прячут лишние карточки на месте, без перерисовки.
     factDir(f) → 'power'…; FDIR[dir] → { name, short }; factIcon(dir, size) → SVG знака.
     openFactSheet(f, o) — полное чтение шторкой; нажатие на row/card делает это само. */
  // знаки направлений — в том же рисунке, что и остальные значки приложения (IC из 00: 24×24, обводка)
  IC.dirPower = '<path d="M12 4v16M7.5 20h9M5 7h14M5 7l-2.6 6h5.2zM19 7l-2.6 6h5.2z"/><path d="M2.4 13a2.6 2.6 0 0 0 5.2 0M16.4 13a2.6 2.6 0 0 0 5.2 0"/>';
  IC.dirLife = '<path d="M9 3h6M10 3v3.2C7.2 7.8 5.8 10.2 5.8 13c0 3.4 2 6.4 4 8h4.4c2-1.6 4-4.6 4-8 0-2.8-1.4-5.2-4.2-6.8V3M6 13.5h12M10 5.5C8 5.2 7 6.8 7.2 9M14 5.5c2-.3 3 1.3 2.8 3.5"/>';
  IC.dirFaith = '<path d="M3 14c0-2 3-3.5 7-3.5 2.8 0 5 .7 6.4 1.9L21 11.5l-.3 2-3.5 2.2C16 18 13.4 19 10 19c-4 0-7-2-7-5zM7 21h7"/><path d="M19.2 8.8c-1.6-.9-1.8-2.9.1-5.6 1.9 2.7 1.7 4.7-.1 5.6zM8 13.5h4"/>';
  IC.dirNature = '<path d="M2.5 19.5 9 9.5l4 6 2.5-3.5 6 7.5zM6.8 12.9 9 14.5l2.2-1.7"/><circle cx="17" cy="6" r="2.3"/>';
  IC.dirWord = '<path d="M8 16V6.5A2.5 2.5 0 0 0 5.5 4h11A2.5 2.5 0 0 1 19 6.5V18a2 2 0 0 1-2 2H6a2.5 2.5 0 0 1-2.5-2.5V16H14v1.5a2.5 2.5 0 0 0 2.5 2.5M5.5 4A2.5 2.5 0 0 0 3 6.5V8h5M11.5 8.5h4M11.5 12h4"/>';
  IC.dirPeople = '<circle cx="11" cy="4.5" r="2"/><path d="M10.5 8.5 9 14.5l-2.5 6M9.2 14l4 3 .8 4M10.5 8.5l3 3 3 1M10.2 9 7 11v3M18.5 7.5V21"/>';
  var FDIRS = ['power', 'life', 'faith', 'nature', 'word', 'people'];
  var FDIR = {
    power: { name: 'Власть и закон', short: 'Власть', icon: 'dirPower' }, life: { name: 'Быт и ремёсла', short: 'Быт', icon: 'dirLife' },
    faith: { name: 'Вера и обычаи', short: 'Вера', icon: 'dirFaith' }, nature: { name: 'Земля и природа', short: 'Природа', icon: 'dirNature' },
    word: { name: 'Слова и рукописи', short: 'Слова', icon: 'dirWord' }, people: { name: 'Люди и судьбы', short: 'Люди', icon: 'dirPeople' }
  };
  var FOLD = { events: 'people', mission: 'faith', legacy: 'word' };
  // Фокус кадра для квадратной миниатюры (доля ширины полосы): порядок сцен — как в work/make_fact_scenes.py
  var FC_N = 6;   // сцен на направление (спрайт 6×6 полос)
  var FFOCUS = { power: [.4, .78, .5, .65, .6, .75], life: [.55, .4, .8, .25, .25, .55], faith: [.38, .65, .62, .35, .6, .7], nature: [.8, .35, .5, .55, .4, .4], word: [.4, .3, .22, .5, .35, .5], people: [.5, .45, .35, .7, .3, .5] };
  var FCREG = {}, FC_SPRITE = 'assets/facts/scenes.webp';
  setTimeout(function () { var im = new Image(); im.src = FC_SPRITE; if (im.decode) im.decode().catch(function () {}); }, 600);
  function factDir(f) { var d = f.dir || f.cat; d = FOLD[d] || d; return FDIR[d] ? d : 'word'; }
  function factIcon(dir, s) { return I(FDIR[dir].icon, s || 20, 'currentColor', 1.8); }
  function fcHash(s) { var h = 5381, i = s.length; while (i) h = (h * 33) ^ s.charCodeAt(--i); return (h >>> 0).toString(36); }
  function fcParas(f) { var b = f.body && f.body.length ? [].concat(f.body) : [f.short || f.text || '']; return b.filter(Boolean); }
  function fcCert(f) {
    var c = f.certainty;
    return c === 'disputed' || c === 'спорно' ? ['исследователи спорят', 'Источники расходятся или читаются по-разному.'] :
      c === 'likely' || c === 'вероятно' || c === 'предположительно' ? ['вероятно', 'Это вероятное объяснение, а не установленный факт.'] :
      c === 'tradition' || c === 'по преданию' ? ['по преданию', 'Так рассказывает предание; в самом тексте этого нет.'] : null;
  }
  // кнопка стиха — только для стихов Ин: ссылки на другие книги («Втор 16:16») остаются подписью
  function fcVerse(f) { var v = [f.verseId, f.ref].filter(function (x) { return /^JHN\.\d+\.\d+/.test(x || ''); })[0]; return v ? String(v).split('-')[0] : ''; }
  function fcLabel(f) { var r = String(f.ref || ''); if (/^JHN\./.test(r)) return rangeRef(r); return r || (fcVerse(f) ? ref(fcVerse(f)) : ''); }
  function fcSource(f) { return f.source || (f.sources && f.sources.length ? f.sources.map(function (s) { return s.ref || s.title; }).filter(Boolean).join('; ') : ''); }
  function fcPic(dir, v) { return '<span class="fc-pic" style="--y:' + ((FDIRS.indexOf(dir) * FC_N + v) * 100 / (FC_N * 6 - 1)).toFixed(3) + '%;--fx:' + FFOCUS[dir][v] + '" aria-hidden="true"><i></i></span>'; }
  function factCard(f, o) {
    o = o || {}; var size = o.size || 'card', dir = factDir(f), d = FDIR[dir];
    var v = o.v != null ? o.v % FC_N : parseInt(fcHash(String(f.title)), 36) % FC_N;
    var key = fcHash(String(f.title) + '|' + fcParas(f).join('')); FCREG[key] = { f: f, v: v, who: o.who || '' };
    var hist = f.src === 'history', cert = fcCert(f), verse = fcVerse(f), label = fcLabel(f), source = fcSource(f);
    var head = '<span class="fc-dir">' + d.name + (o.who ? '<em>' + esc(o.who) + '</em>' : '') + '</span>';
    var title = o.open === false ? esc(f.title) : '<button data-fc="' + key + '">' + esc(f.title) + '</button>';
    var cls = 'fcd fc-' + size + ' fc-' + dir + (String(f.title).length > 58 ? ' fc-long' : '') + (o.cls ? ' ' + o.cls : '');
    if (size === 'sheet') return fcSheetHtml(key);
    var short = f.short || f.text || fcParas(f)[0] || '';
    if (size === 'row') return '<article class="' + cls + '"><div class="fc-in"><span class="fc-th">' + fcPic(dir, v) + '<span class="fc-mark">' + factIcon(dir, 16) + '</span></span><div class="fc-b">' + head + '<h3 class="fc-t">' + title + '</h3>' + (short ? '<p class="fc-s">' + esc(short) + '</p>' : '') + '</div></div></article>';
    // подпись источника: история — кто и где; Писание — кнопка стиха (или ссылка словами)
    var src = hist ? (source ? lr(esc(source)) : 'Из истории') : verse ? 'Из Писания' : lr(esc(label || source || 'Из Писания'));
    var foot = (cert ? '<span class="fc-cert">' + cert[0] + '</span>' : '') + '<span class="fc-src">' + src + '</span>' +
      (verse ? '<button class="fc-verse" data-act="goverse" data-id="' + esc(verse) + '" aria-label="Открыть в тексте: ' + esc(label || ref(verse)) + '">' + esc(hist || !label ? ref(verse) : label) + I('right', 12, 'currentColor', 2.4) + '</button>' : '');
    return '<article class="' + cls + '"><div class="fc-in">' + fcPic(dir, v) + '<div class="fc-b"><div class="fc-h"><span class="fc-mark">' + factIcon(dir, 20) + '</span>' + head + '</div>' +
      '<h3 class="fc-t">' + title + '</h3>' + (short && short !== f.title ? '<p class="fc-s">' + lr(esc(short)) + '</p>' : '') + '<footer class="fc-foot">' + foot + '</footer></div></div></article>';
  }
  // Сцены не повторяются: внутри списка — по кругу из шести, а начало круга у каждого места и направления своё
  function fcVariants(list, seed) {
    var seen = {};
    return list.map(function (f) { var d = factDir(f); if (!(d in seen)) seen[d] = parseInt(fcHash(d + '|' + (seed || String(list[0] && list[0].title))), 36) % FC_N; return seen[d]++ % FC_N; });
  }
  // Самое характерное направление места — первым: сколько фактов здесь против того, как часто направление встречается вообще, и что это за место
  var FC_BASE = { power: 79, life: 172, faith: 61, nature: 194, word: 15, people: 22 };
  function fcRank(n, tags) {
    var t = tags || {}, kind = t.type || '', role = (t.role || []).join(' '), work = (t.work || []).join(' '), w = {};
    FDIRS.forEach(function (d) { w[d] = n[d] ? n[d] * n[d] / Math.sqrt(FC_BASE[d]) : 0; });   // квадрат: одиночный редкий факт не обгоняет два-три по делу
    if (/Озеро|Река|Море|Гора|Пустыня|Долина/.test(kind)) w.nature *= 2;
    if (/Святыня/.test(kind) || /Религиозный|паломничества/.test(role)) w.faith *= 1.8;
    if (/Крепость/.test(kind) || /Столица|Резиденция/.test(role)) w.power *= 1.7;
    if (/Рыболовство|Засолка|Земледелие|Ремёсла|Торговля/.test(work) || /Таможня/.test(role)) w.life *= 1.6;
    return FDIRS.slice().sort(function (a, b) { return w[b] - w[a] || FDIRS.indexOf(a) - FDIRS.indexOf(b); });
  }
  function factCards(list, o) { var vs = fcVariants(list, o && o.seed); return list.map(function (f, i) { return factCard(f, Object.assign({}, o, { v: vs[i] })); }).join(''); }
  function factList(list, o) { return '<div class="fclist' + (o && o.size === 'row' ? ' rows' : '') + '">' + factCards(list, o) + '</div>'; }
  function factRail(list, o) { return '<div class="fcrail">' + factCards(list, o) + '</div>'; }
  function factFilter(list, o) {
    o = o || {}; var n = {};
    list.forEach(function (f) { var d = factDir(f); n[d] = (n[d] || 0) + 1; });
    var order = o.seed ? fcRank(n, o.tags) : FDIRS;
    var sorted = list.slice().sort(function (a, b) { return order.indexOf(factDir(a)) - order.indexOf(factDir(b)); });
    var dirs = order.filter(function (d) { return n[d]; }), body = o.rail && sorted.length > 1 ? factRail(sorted, o) : factList(sorted, o);
    if (sorted.length <= 4 || dirs.length < 2) return '<div class="fcf">' + body + '</div>';
    return '<div class="fcf"><div class="fcf-chips" role="group" aria-label="Направление фактов"><button data-fcfd="all" aria-pressed="true">Все<i>' + sorted.length + '</i></button>' +
      dirs.map(function (d) { return '<button class="fc-' + d + '" data-fcfd="' + d + '" aria-pressed="false">' + factIcon(d, 16) + FDIR[d].short + '<i>' + n[d] + '</i></button>'; }).join('') + '</div>' + body + '</div>';
  }
  function fcPick(btn) {
    var root = btn.closest('.fcf'), d = btn.getAttribute('data-fcfd');
    root.querySelectorAll('[data-fcfd]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    root.querySelectorAll('.fcd').forEach(function (c) { c.hidden = d !== 'all' && !c.classList.contains('fc-' + d); });
    var r = root.querySelector('.fcrail'); if (r) r.scrollLeft = 0;
    var box = root.querySelector('.fcrail, .fclist');
    if (box.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) box.animate([{ opacity: .25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function fcSheetHtml(key, back) {
    var r = FCREG[key], f = r.f, dir = factDir(f), d = FDIR[dir], hist = f.src === 'history', cert = fcCert(f), verse = fcVerse(f), label = fcLabel(f), paras = fcParas(f);
    var list = (f.sources || []).filter(function (s) { return s.ref || s.title; });
    // из Писания без отдельных источников: стих уже стоит на кнопке «Читать» — списком не повторяем
    var repeat = !list.length && !hist && !f.source && verse && (!label || label === ref(verse));
    var srcs = list.length ? list.map(function (s) {
      return '<li><b>' + esc(s.ref || '') + '</b>' + (s.title ? '<span>' + esc(s.title) + '</span>' : '') + (s.text ? '<blockquote>' + s.text.map(function (x) { return '<p><sup>' + esc(x[0]) + '</sup>' + esc(x[1]) + '</p>'; }).join('') + '</blockquote>' : '') + (/^https?:/.test(s.url || '') ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">Открыть источник</a>' : '') + '</li>';
    }).join('') : f.source ? '<li><b>' + lr(esc(f.source)) + '</b></li>' : label ? '<li><b>' + lr(esc(label)) + '</b></li>' : '';
    return '<div class="fcsheet fc-' + dir + '">' + fcPic(dir, r.v) + '<div class="fc-b"><div class="fc-h"><span class="fc-mark">' + factIcon(dir, 20) + '</span><span class="fc-dir">' + d.name + (r.who ? '<em>' + esc(r.who) + '</em>' : '') + '</span></div>' +
      '<h2 class="fc-t">' + esc(f.title) + '</h2>' + paras.filter(function (p) { return p !== f.title; }).map(function (p) { return '<p class="fc-s">' + lr(esc(p)) + '</p>'; }).join('') +
      (cert ? '<p class="fc-note"><b>' + cert[0].charAt(0).toUpperCase() + cert[0].slice(1) + '.</b> ' + cert[1] + '</p>' : '') +
      (srcs && !repeat ? '<div class="fc-sources"><h4>' + (hist ? 'Из истории' : 'Из Писания') + '</h4><ul>' + srcs + '</ul></div>' : '') +
      (verse || back ? '<div class="fc-actions">' + (back ? '<button class="btn quiet" data-fcback>' + I('left', 18, 'currentColor', 2) + 'Назад</button>' : '') + (verse ? '<button class="btn" data-act="goverse" data-id="' + esc(verse) + '">Читать ' + esc(ref(verse)) + '</button>' : '') + '</div>' : '') +
      '</div></div>';
  }
  var fcBack = null;
  function openFactSheet(f, o) {
    var html = typeof f === 'string' ? '' : factCard(f, Object.assign({}, o, { size: 'row' }));
    var key = typeof f === 'string' ? f : (/data-fc="([^"]+)"/.exec(html) || [])[1] || fcHash(String(f.title) + '|' + fcParas(f).join(''));
    if (!FCREG[key]) return;
    if (!(sheetOn && app.querySelector('.sheet .fcsheet'))) fcBack = sheetOn ? sheetRe : null;
    openSheet(fcSheetHtml(key, fcBack), { label: FCREG[key].f.title, x: 1, cls: 'hero fcs', re: function () { openFactSheet(key); } });
  }
  app.addEventListener('click', function (e) {
    var c = e.target.closest('[data-fcfd]'); if (c) { fcPick(c); return; }
    var t = e.target.closest('[data-fc]'); if (t) { openFactSheet(t.getAttribute('data-fc')); return; }
    if (e.target.closest('[data-fcback]') && fcBack) { var b = fcBack; fcBack = null; b(); }
  });
  window.BSA_FACT = { card: factCard, cards: factCards, list: factList, rail: factRail, filter: factFilter, dir: factDir, icon: factIcon, dirs: FDIR, open: openFactSheet };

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
  /* ---------- «Слон в претории» (bsa.game v7-экран, сейчас — «Заместитель Пилата»): свой полный экран. Владелец — сессия формата игры (formats/game).
     Данные — sections[0] формата (formats/game/ENGINE.md), действия — BSA.command('bsa.game','act').
     Два вида сцены: говорит человек — бумажная реплика над картой с портретом; письмо или документ — большой лист, который сам и есть карта.
     Свайп: карта идёт за пальцем 1:1 и крутится вокруг точки внизу, ответ проявляется по мере движения, над шкалами — куда они пойдут.
     Экран не перерисовывается целиком: spRefresh() меняет только изменившиеся части, поэтому картинки не мигают. */
  var SP = { panel: 0, team: [], key: '', sheet: null, led: null, anim: null, cache: {}, busy: 0 };
  var SP_SC = {
    pilate: '<path d="M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM9 14.5L7.5 21l4.5-2.5 4.5 2.5-1.5-6.5"/>',
    order: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
    communities: '<path d="M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3 3 0 0 1 0 5.5M18 14a6 6 0 0 1 3.5 6"/>',
    treasury: '<path d="M9 4h6l-2 3h-2zM7.5 9C5 12 4.5 15.5 5.5 18c.8 2 3 3 6.5 3s5.7-1 6.5-3c1-2.5.5-6-2-9z"/>'
  };
  var SP_DESK = { praetorium: 'Претория', gate: 'Городские ворота' };
  function spSvg(d, c, s, w) { return '<svg width="' + (s || 30) + '" height="' + (s || 30) + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var SP_X = '<path d="M6 6l12 12M18 6L6 18"/>';
  var SP_IC = { folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', people: '<path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6"/>', house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8"/><path d="M6 4a2 2 0 0 0-2 2v2h4V6a2 2 0 0 0-2-2zM8 20a2 2 0 0 1-2-2V8"/><path d="M10 9h6M10 13h6"/>', purse: '<path d="M8 6l2-3h4l2 3"/><path d="M6 7h12l1.5 4.5c1 3.5-1.5 9.5-7.5 9.5S3.5 15 4.5 11.5z"/><path d="M10 13h4"/>', ring: '<circle cx="12" cy="15" r="5.5"/><path d="M9.5 9.5L8 6l4-2.5L16 6l-1.5 3.5"/><path d="M10.5 6.5h3"/>', shell: '<path d="M12 20c-4.5 0-8-3.5-8-7.5C4 8 7.5 4 12 4s8 4 8 8.5c0 4-3.5 7.5-8 7.5z"/><path d="M12 20V4M12 20L6.5 7M12 20l5.5-13M12 20L4.5 11M12 20l7.5-9"/>', letters: '<rect x="3" y="8" width="16" height="11" rx="1.5"/><path d="M3 9.5l8 5.5 8-5.5"/><path d="M6 8V5.5h15V16h-2"/>', ship: '<path d="M3 16l2 4h14l2-4z"/><path d="M12 3v13M12 4l6 9h-6M12 6l-4.5 7H12"/>' };
  var COINS = '<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true"><ellipse cx="9" cy="15.5" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="14" rx="7" ry="2.6" fill="#E8C15A"/><ellipse cx="9" cy="11" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="9.5" rx="7" ry="2.6" fill="#F2D27A"/><ellipse cx="9" cy="9.5" rx="4" ry="1.2" fill="none" stroke="#B8902E" stroke-width=".9"/><ellipse cx="15.5" cy="16" rx="5.5" ry="2.2" fill="#8A6A22"/><ellipse cx="15.5" cy="14.6" rx="5.5" ry="2.2" fill="#E8C15A"/></svg>';
  var SP_WAX = '<svg class="wax" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><path fill="#7C1F24" d="M26 2c5 0 7 4 11 5s9 0 11 5-1 8 0 13 5 7 3 12-8 4-11 8-3 7-9 7-7-4-11-3-8 4-13 1-2-8-5-11-6-5-5-10 5-6 5-11-3-9 1-12 8 0 12-2 7-2 12-2z"/><circle cx="26" cy="27" r="13" fill="none" stroke="#B4555A" stroke-width="1.6"/><path d="M22 35c-5-3-6-10-3-15M30 35c5-3 6-10 3-15M20 22l3 1M19 27l3 1M21 31l3-1M32 22l-3 1M33 27l-3 1M31 31l-3-1" fill="none" stroke="#D99A92" stroke-width="1.8" stroke-linecap="round"/><path d="M26 21l1.6 3.4 3.6.4-2.7 2.5.8 3.7-3.3-1.9-3.3 1.9.8-3.7-2.7-2.5 3.6-.4z" fill="#D99A92"/></svg>';

  function spG() { var p = H.zone('pages', { chapterId: GAME_CH }).filter(function (x) { return x.formatId === 'bsa.game'; })[0]; return p && p.sections && p.sections[0]; }
  function spKey(g) { return String(g.log) + '|' + (g.screen.id || g.screen.kind); }
  function spReduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  // Анимация только поверх видимого состояния: если она не запустится, содержимое всё равно на месте.
  function spAnim(el, frames, opt) {
    if (!el || !el.animate) return null;
    if (spReduced()) { frames = [{ opacity: 0 }, { opacity: 1 }]; opt = { duration: 120, fill: 'backwards' }; }
    return el.animate(frames, opt);
  }
  var SP_IN = 'cubic-bezier(.16,1,.3,1)', SP_OUT = 'cubic-bezier(.7,0,.84,0)';
  function spAct(a) {
    var ok = BSA.command('bsa.game', 'act', { chapterId: GAME_CH, action: a });
    if (ok === false) { toast('Это действие сейчас недоступно'); return; }
    var g = spG();
    SP.anim = g && g.delta ? g.delta : null;
    SP.panel = 0; SP.team = []; SP.sheet = null;
    // Расчёт хода и отрисовка — в разных задачах, чтобы ни один кадр не застревал на слабом телефоне.
    setTimeout(function () { spRefresh(g); }, 0);
  }
  function spTone(w) { return 't-' + ((w && w.tone) || 'own'); }
  function spCardFace(s) {
    var w = s.who || {}, main = w.name || w.role || w.label || '', sub = w.name ? w.role : '';
    return '<div class="spc ' + spTone(w) + (s.tone === 'fall' ? ' pat' : '') + '">' + (w.portrait ? '<img src="' + w.portrait + '" alt="" draggable="false" decoding="async">' : '') +
      '<div class="pl"><b>' + esc(main) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div></div>';
  }
  // Письма и документы — сами себе карта; реплики людей — окно над картой с портретом.
  function spSheetKind(s) {
    if (s.kind === 'letter' || s.kind === 'order' || s.kind === 'home') return true;
    if (s.kind === 'doc') return !s.who || s.id === 'fin_news';
    return false;
  }
  function spLines(ls, hideBy) { return (ls || []).map(function (l) { var by = l.by && l.by !== hideBy ? l.by : null; return '<div class="ln">' + (by ? '<span class="who">' + esc(by) + '</span>' : '') + '<p>' + esc(l.text) + '</p></div>'; }).join(''); }
  // Окно реплики: место и размер постоянны, хвостик указывает на карту.
  function spWin(s) {
    var b = '';
    if (s.kind === 'card') b = '<p class="tx">' + esc(s.text) + '</p>' + (s.quote ? '<p class="q">' + esc(s.quote.text) + '<span>' + esc(s.quote.by) + '</span></p>' : '') + (s.ask ? '<p class="ask">' + esc(s.ask) + '</p>' : '');
    else if (s.kind === 'doc') b = spLines(s.lines, s.who && s.who.name);
    else if (s.kind === 'ledger') b = '<p class="tx">Свиток с деньгами семьи открыт поверх колоды.</p>';
    return '<div class="sp-win"><div class="wb" id="spwb">' + b + '</div><div class="more" aria-hidden="true">' + spSvg('<path d="M6 9l6 6 6-6"/>', 'currentColor', 16, 2.4) + '</div><svg class="tl" width="26" height="14" viewBox="0 0 26 14" aria-hidden="true"><path d="M0 0h26L13 14z"/></svg></div>';
  }
  var SP_MONTH = ['Первый', 'Второй', 'Третий'];
  function spHead(t, sub) { return '<header class="sh-h">' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '<h2>' + esc(t) + '</h2></header>'; }
  // Большой лист: письмо из дома, приказ префекта, донесение.
  function spPaper(s, g) {
    var k = s.kind, cls = 'edict', b = '';
    if (k === 'letter' && (s.hand === 'family' || s.hand === 'father')) {
      cls = 'letter ' + s.hand + (s.id === 'F05' ? ' last' : '');
      b = '<span class="cord" aria-hidden="true"></span>' + spHead(s.hand === 'father' ? 'Ваше письмо домой' : 'Письмо из дома', s.hand === 'father' ? 'с гонцом Феликсом' : 'от жены') +
        '<div class="hand">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l) + '</p>'; }).join('') + '</div>';
    } else if (k === 'letter') {
      cls = 'edict pilate';
      var from = typeof s.from === 'string' ? s.from : '';
      b = spHead(from, 'Понтий Пилат, префект Иудеи') + '<div class="serif">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l) + '</p>'; }).join('') + '</div>' + SP_WAX;
    } else if (k === 'order') {
      cls = 'order';
      b = spOrder(s, g);
    } else if (k === 'home') {
      cls = 'letter home';
      b = spHead(s.final ? 'Дом' : SP_MONTH[s.home - 1] + ' месяц позади', s.final ? 'конец службы' : 'вести из дома') + '<div class="body">' + (s.lines || []).map(function (l) { return '<p class="rv">' + (l.by ? '<span class="who">' + esc(l.by) + '</span>' : '') + esc(l.text) + '</p>'; }).join('') + '</div>';
    } else {
      var tn = s.tone || '';
      if (s.id === 'fin_news') {
        cls = 'edict news';
        var intro = (s.lines || [])[0], rest = (s.lines || []).slice(1);
        b = '<div class="from">' + (s.who ? '<img src="' + s.who.portrait + '" alt="">' : '') + '<span><b>' + esc(s.who ? s.who.name : '') + '</b>' + esc(s.who ? s.who.role : '') + '</span></div>' + spHead('Последние вести') + (intro ? '<p class="lead rv">' + esc(intro.text) + '</p>' : '') +
          rest.map(function (l) { return '<div class="item rv"><span class="who">' + esc(l.by) + '</span><p>' + esc(l.text) + '</p></div>'; }).join('');
      } else if (tn === 'report') {
        cls = 'edict report';
        b = spHead('Донесение', (s.team || []).join(', ')) + '<b class="stamp ' + (s.result || '') + '">' + ({ full: 'Исполнено', partial: 'Частично', fail: 'Провал' })[s.result] + '</b>' + '<div class="body">' + spLines(s.lines, (s.team || [])[0]) + '</div>';
      } else if (tn === 'fall') {
        cls = 'edict fall';
        b = spHead(s.caseTitle || 'Приказ', s.title) + '<div class="body">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l.text) + '</p>'; }).join('') + '</div>' + SP_WAX;
      } else if (tn === 'bell') {
        cls = 'edict bell';
        b = '<span class="sig">' + spSvg(SP_SC[s.scale] || SP_SC.pilate, 'currentColor', 44, 1.8) + '</span>' + spHead('Тревожные вести', ({ pilate: 'Пилат', treasury: 'Казна', order: 'Порядок', communities: 'Общины' })[s.scale]) + '<div class="body">' + spLines(s.lines) + '</div>';
      } else {
        cls = 'edict' + (tn === 'name' ? ' name' : ' wait');
        b = spHead(tn === 'name' ? (s.caseTitle || '') : (s.title || 'Дежурство'), tn === 'name' ? s.title : '') + '<div class="body">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l.text) + '</p>'; }).join('') + '</div>';
      }
    }
    return { cls: cls, html: b };
  }
  // Итог месяца: свиток поверх колоды. Было → пришло (зелёным) → ушло (красным) → на руках → траты дома (галочки пустые) → «Продолжить»
  function spScroll(s) {
    // Полная пересылка семье отмечена заранее: сэкономить игрок решает сам, сняв галочку.
    var ch = SP.led || (SP.led = s.items.map(function (i) { return i.id; }));
    var shiftM = s.shiftMoney || [], inc = shiftM.filter(function (m) { return m.amount > 0; }), out = shiftM.filter(function (m) { return m.amount < 0; });
    var start = s.start != null ? s.start : s.purse - shiftM.reduce(function (a, m) { return a + m.amount; }, 0);
    var row = function (l, v, cls) { return '<div class="lr' + (cls ? ' ' + cls : '') + '"><span>' + l + '</span><b>' + v + '</b></div>'; };
    var plus = function (n) { return '+' + n; }, minus = function (n) { return '−' + Math.abs(n); };
    var h = '<h3 class="st">' + (SP_MONTH[s.home - 1] || s.home + '-й') + ' месяц позади</h3><p class="sub">Что пришло, что ушло и что послать семье</p>' + row('Было в кошеле', Math.max(0, start), 'base');
    var ins = (s.salary ? row('Жалованье', plus(s.salary), 'in') : '') + inc.map(function (m) { return row(esc(m.label), plus(m.amount), 'in'); }).join('');
    var outs = out.map(function (m) { return row(esc(m.label), minus(m.amount), 'out'); }).join('') + (s.move ? row('Переезд', minus(s.move), 'out') : '') +
      (s.rent ? row(spSvg('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>', 'currentColor', 14, 2.2) + esc(s.rent.label) + (s.rent.debt ? ' · с долгом' : ''), minus(s.rent.due), 'out') : '');
    if (ins) h += '<span class="sh in">Пришло</span>' + ins;
    if (outs) h += '<span class="sh out">Ушло</span>' + outs;
    if (s.short) h += row('Не хватило, взято в долг', '−' + s.short, 'out');
    h += row('На руках', s.budget, 'mid');
    var cost = function (i) { return ch.indexOf(i.id) >= 0 ? i.amount : (i.min != null ? i.min : 0); };
    var sum = s.items.reduce(function (a, i) { return a + cost(i); }, 0), left = s.budget - sum;
    h += '<span class="sh">' + (s.family ? 'Семье · выберите сумму пересылки' : 'На дом · отметьте, что оплатить') + '</span>' + s.items.map(function (i) { var on = ch.indexOf(i.id) >= 0; return '<button class="lr chk' + (on ? ' on' : '') + '" data-act="spled" data-id="' + i.id + '" aria-pressed="' + on + '"><span><i class="bx">' + (on ? spSvg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'currentColor', 14, 3) : '') + '</i>' + esc(i.label) + (!on && i.min != null ? ' · меньше на ' + (i.amount - i.min) : '') + '</span><b>−' + cost(i) + '</b></button>' + (!on && i.min != null ? '<p class="sub nt">' + (i.prev ? 'Вы уже посылали меньше. ' : '') + 'Жена напишет: «' + esc(i.missed || '') + '»</p>' : ''); }).join('') + (s.items.some(function (i) { return i.min != null; }) ? '<p class="sub">Галочка — переслать полностью. Снимите её, чтобы послать меньше.</p>' : '');
    var cheapest = Math.min.apply(null, s.items.map(function (i) { return i.amount; }).concat([Infinity]));
    var can = ch.length > 0 || cheapest > s.budget || s.items.some(function (i) { return i.min != null; });
    return '<div class="sp-scroll" role="dialog" aria-label="Итог месяца"><div class="rod"></div><div class="wb">' + h + '</div><div class="foot">' + row(left < 0 ? 'Не хватает' : 'Останется', left < 0 ? minus(left) : left, 'tot' + (left < 0 ? ' neg' : '')) + (s.rome ? row(esc(s.rome.label) + (s.rome.left ? ' · впереди жалований: ' + s.rome.left : ''), Math.max(0, left) + ' из ' + s.rome.target, 'base') : '') +
      '<button class="go" data-act="spgo"' + (can ? '' : ' disabled') + '>' + (can ? 'Продолжить' : 'Отметьте хотя бы одну трату') + '</button></div><div class="rod b"></div></div>';
  }
  // Поручение: кого послать. Выбранный виден в гнезде, исход — словом, без чисел.
  function spOrder(s, g) {
    var n = s.slots || 1, team = SP.team.slice(0, n), pick = g.agents[team[0]], od = pick && pick.odds;
    return spHead(s.title, 'Поручение · ' + '★'.repeat(s.stars || 1)) + (s.text ? '<p class="lead">' + esc(s.text) + '</p>' : '') +
      '<div class="opk">' + g.agents.map(function (a) { var on = team.indexOf(a.index) >= 0; return '<button class="opa' + (on ? ' on' : '') + '" data-act="spag" data-id="' + a.index + '"' + (a.free ? '' : ' disabled') + ' aria-pressed="' + on + '"><img src="' + a.portrait + '" alt=""><span>' + esc(a.name) + '<em>' + esc(a.free ? a.skill : 'занят') + '</em></span></button>'; }).join('') + '</div>' +
      '<p class="oh" aria-live="polite">' + (team.length ? esc((pick || {}).name || '') + (od ? ' — ' + esc(od.label.toLowerCase()) : '') : 'Кого послать? Под именем написано, что человек умеет.') + '</p>' +
      '<div class="obt">' + (s.noDefer ? '' : '<button class="sec" data-act="spdefer">Отложить</button>') + '<button class="pri" data-act="spsend"' + (team.length ? '' : ' disabled') + '>Отправить</button></div>';
  }
  function spTopHtml(g) {
    var h = g.hud, an = SP.anim, dp = an && an.purse;
    return '<button class="hb" data-act="spmenu" data-id="pause" aria-label="В меню игры (партия сохранится)">' + spSvg(SP_X, '#D9CCB4', 20, 2) + '</button><div class="nm"><b>' + esc(h.name) + '</b><span>Месяц ' + h.shift + (h.turns ? ' · просьба ' + h.turn + ' из ' + h.turns : '') + '</span></div>' +
      '<button class="hb purse' + (dp > 0 ? ' up' : dp < 0 ? ' down' : '') + '" data-act="spobj" data-id="purse" aria-label="Кошель: ' + h.purse + ' динариев"><span class="chip">' + COINS + '<b>' + h.purse + '</b></span></button>' +
      '<button class="hb" data-act="spsheet" data-id="people" aria-label="Досье: ваши и встреченные люди"><span class="chip">' + spSvg(SP_IC.people, 'currentColor', 18, 2) + '</span></button>';
  }
  var SP_ARROW = '<svg width="10" height="8" viewBox="0 0 10 8" aria-hidden="true"><path d="M5 0l5 8H0z"/></svg>';
  function spScaleState(v, edge) { return edge || v <= 0 || v >= 100 ? 'edge' : v <= 15 || v >= 85 ? 'near' : ''; }
  function spScalesHtml(g) {
    return g.hud.scales.map(function (x) {
      var v = Math.max(0, Math.min(100, x.value)), ic = SP_SC[x.id] || SP_SC.pilate;
      return '<button class="sc ' + spScaleState(v, x.edge) + '" data-act="spschelp" data-id="' + x.id + '" aria-label="' + esc(x.label) + (v <= 15 ? ', почти пусто' : v >= 85 ? ', почти до края' : '') + '"><span class="pv" aria-hidden="true">' + SP_ARROW + '</span><span class="ic">' + spSvg(ic, 'rgba(239,230,216,.24)', 30, 2) + '<span class="fc" style="transform:translateY(' + (100 - v) + '%)"><span style="transform:translateY(-' + (100 - v) + '%)">' + spSvg(ic, 'currentColor', 30, 2) + '</span></span></span><span class="lab">' + esc(x.label) + '</span></button>';
    }).join('');
  }
  // Стол: люди героя и всё, что он хранит о доме.
  function spDeskItems(g) { return (g.desk || []).filter(function (o) { return o.kind !== 'purse'; }); }
  function spDeskHtml(g) {
    var keep = spDeskItems(g);
    return '<span class="dl">' + esc(SP_DESK[(g.table || {}).desk] || '') + '</span><div class="row">' + (g.agents || []).filter(function (a) { return !a.dismissed; }).map(function (a) {
      var on = SP.team.indexOf(a.index) >= 0;
      return '<button class="tok' + (a.free ? '' : ' busy') + (on ? ' on' : '') + '" data-act="spag" data-id="' + a.index + '" aria-label="' + esc(a.name) + (a.onMission ? ', на задании' : '') + '"><span class="coin"><img src="' + a.portrait + '" alt=""></span><span class="tn">' + esc(a.name) + '</span></button>';
    }).join('') + '<span class="sep" aria-hidden="true"></span><button class="tok keep" data-act="spsheet" data-id="keep" aria-label="Дом: письма и вещи, ' + keep.length + '"><span class="coin">' + spSvg(SP_IC.house, '#3A2E24', 22, 1.9) + (keep.length ? '<i>' + keep.length + '</i>' : '') + '</span><span class="tn">Дом</span></button></div>';
  }
  function spLabels(s) {
    if (s.kind === 'finale') return ['', ''];
    return [(s.left && s.left.label) || 'Дальше', (s.right && s.right.label) || 'Дальше'];
  }
  // Подсказка под картой. На компьютере это кнопки (и стрелки клавиатуры), на телефоне — только подпись в начале партии.
  function spHint(g, s) {
    if (s.input === 'order' || s.kind === 'ledger' || s.kind === 'finale') return '';
    var lb = spLabels(s), same = lb[0] === lb[1];
    var teach = (s.input === 'swipe' && (g.hintLabels != null ? g.hintLabels : g.log <= 6)) || (s.input === 'tap' && g.log <= 3);
    var b = function (side, t) { return '<button class="ch ' + side + '" data-side="' + side + '">' + (side === 'left' ? '<i aria-hidden="true">←</i>' : '') + '<span>' + esc(t) + '</span>' + (side === 'right' ? '<i aria-hidden="true">→</i>' : '') + '</button>'; };
    return '<div class="sp-hint' + (teach ? ' teach' : '') + (same ? ' one' : '') + '">' + (same ? '<span class="sw">Смахните карту в сторону</span>' + b('right', lb[1]) : b('left', lb[0]) + b('right', lb[1])) + '</div>';
  }
  function spMainHtml(g, s) {
    var lb = spLabels(s);
    var card = function (inner, cls, label) {
      return '<div class="sp-card' + (cls ? ' ' + cls : '') + '" id="spcard" tabindex="0" role="group" aria-roledescription="карта" aria-label="' + esc(label) + '">' + inner + '<div class="band" aria-hidden="true"><span></span></div></div>';
    };
    var hint = s.input === 'swipe' || s.input === 'tap' ? ' Стрелки влево и вправо: «' + lb[0] + '», «' + lb[1] + '».' : '';
    if (spSheetKind(s)) {
      var p = spPaper(s, g);
      return '<div class="sp-big' + (s.kind === 'order' ? ' static' : '') + '"><div class="sp-cw big"><span class="sp-back b1"></span><span class="sp-back b2"></span>' +
        card('<div class="paper ' + p.cls + '"><div class="pb" id="spwb">' + p.html + '</div></div>', 'big', (s.kind === 'order' ? 'Поручение' : 'Лист') + '.' + (s.kind === 'order' ? '' : hint)) + '</div>' + spHint(g, s) + '</div>';
    }
    var dz = s.who && (g.dossier || []).filter(function (d) { return d.key === s.who.key; })[0];
    return '<div class="sp-wz">' + spWin(s) + '</div><div class="sp-stage"><div class="sp-cw"><span class="sp-back b1"></span><span class="sp-back b2"></span>' +
      card(s.kind === 'ledger' ? '<div class="spc t-own house">' + spSvg(SP_IC.house, '#F1E6D2', 56, 1.6) + '<div class="pl"><b>Дом</b><span>' + SP_MONTH[s.home - 1] + ' месяц</span></div></div>' : spCardFace(s), '',
        (s.who ? s.who.label + '.' : '') + hint + (dz && (dz.facts || []).length ? ' Нажмите, чтобы открыть досье.' : '')) + '</div>' + spHint(g, s) + '</div>';
  }
  // Финал: свой экран без колоды — что стало с людьми, дом, вопросы себе и куда читать дальше.
  function spFinalHtml(g, s) {
    var notes = BSA.storage.get('bsa.game', 'notes', {}) || {};
    var rv = function (x) { return '<div class="fr">' + x + '</div>'; };
    var h = rv('<span class="kick">Три месяца в Кесарии</span><h1>Конец первой части</h1>');
    if ((s.news || []).length) h += rv('<h2>Что осталось после вас</h2>' + s.news.map(function (n) { return '<div class="item"><span class="who">' + esc(n[0]) + '</span><p>' + esc(n[1]) + '</p></div>'; }).join(''));
    if (s.home) h += rv('<h2>Дом</h2><p>' + esc(s.home) + '</p>');
    if ((s.reflect || []).length) h += rv('<h2>Вопросы себе</h2><p class="mute">Здесь нет верных ответов. Подумайте или запишите — это видно только вам.</p>' + s.reflect.map(function (q, i) {
      var v = notes[q.id] || '';
      return '<div class="ask"><p>' + esc(q.text) + '</p>' + (v ? '' : '<button class="nb" data-note="' + i + '">Записать мысль</button>') + '<textarea data-q="' + esc(q.id) + '" rows="3" aria-label="Ваша мысль: ' + esc(q.text) + '"' + (v ? '' : ' hidden') + ' placeholder="Ваша мысль…">' + esc(v) + '</textarea></div>';
    }).join(''));
    h += rv('<h2>Читать дальше</h2><p>' + esc((s.lines || []).slice(1).join(' ')) + '</p>' +
      '<button class="pri" data-act="spref" data-id="' + esc(s.gestures.right.ref) + '">' + esc(s.gestures.right.label) + '</button>' +
      (s.gestures.alt ? '<button class="sec" data-act="spref" data-id="' + esc(s.gestures.alt.ref) + '">' + esc(s.gestures.alt.label) + '</button>' : ''));
    h += rv('<div class="row"><button class="sec" data-act="spsheet" data-id="truth">Что здесь правда</button><button class="sec" data-act="spsheet" data-id="people">Досье</button></div><button class="ghost" data-act="greset">' + esc(s.gestures.left.label === 'Заново' ? 'Пройти заново' : s.gestures.left.label) + '</button><p class="mute fin-end">' + esc(s.deck.plate) + '</p>');
    return '<div class="sp-final" id="spfinal">' + h + '</div>';
  }
  function spOverHtml(g, s) { return (s.kind === 'ledger' ? spScroll(s) : '') + (SP.sheet ? spSheet(g) : ''); }
  // Части экрана, которые меняются независимо друг от друга.
  function spParts(g) {
    var s = g.screen, fin = s.kind === 'finale';
    return {
      cls: 'screen sp' + (s.tone === 'fall' ? ' heavy' : '') + (s.id === 'F05' ? ' peak' : '') + (fin ? ' final' : ''),
      top: spTopHtml(g), sc: fin ? '' : spScalesHtml(g), main: fin ? spFinalHtml(g, s) : spMainHtml(g, s), desk: fin ? '' : spDeskHtml(g), over: spOverHtml(g, s)
    };
  }
  function spFresh(g) {
    var k = spKey(g), fresh = k !== SP.key;
    if (fresh) { SP.key = k; SP.panel = 0; SP.team = []; SP.led = null; SP.help = null; SP.taught = SP.taught || g.log > 3; }
    return fresh;
  }
  function pageGame() {
    var st = H.status('bsa.game');
    if (!st.enabled) return titled('Заместитель Пилата', '<div class="game">' + I('game', 40, 'var(--accent)', 1.6) + '<b style="font:900 20px var(--f)">Игра выключена</b><span class="meta">' + esc((st.blockedBy || []).map(function (b) { return b.label; }).join(' · ') || 'Включите формат «Заместитель Пилата» в Мастерской.') + '</span><button class="btn sm ghost" data-act="page" data-id="format" data-p="bsa.game">Открыть настройки формата</button></div>');
    var g = spG(); if (!g || !g.screen) return titled('Заместитель Пилата', '<div class="game"><b>Игра не загрузилась</b></div>');
    var vis = ui.stack[ui.stack.length - 1]; if (SP.visit !== vis) { SP.visit = vis; SP.menu = true; SP.msheet = null; SP.mconf = false; SP.sheet = null; }
    if (SP.menu) return spMenu(g);
    SP.fresh = spFresh(g);
    var p = spParts(g);
    SP.cache = p;
    return '<div class="' + p.cls + '" id="sp"><header class="sp-top">' + p.top + '</header><div class="sp-sc" role="group" aria-label="Шкалы">' + p.sc + '</div><div class="sp-main">' + p.main + '</div><div class="sp-desk d-' + esc((g.table || {}).desk || 'praetorium') + '">' + p.desk + '</div><div class="sp-over">' + p.over + '</div><div class="sp-help" role="status" aria-live="polite"></div><div class="sp-live" aria-live="polite"></div></div>';
  }
  // Обновление без полной перерисовки: картинки не мигают, шкалы едут от старого значения к новому.
  function spRefresh(ready) {
    var root = document.getElementById('sp'), g = ready || spG();
    if (!root || SP.menu || !g || !g.screen || root.classList.contains('spm')) { render(); return; }
    var fresh = spFresh(g), p = spParts(g), was = SP.cache || {};
    SP.fresh = fresh;
    var fly = root.querySelector('.sp-fly'), foc = document.activeElement, focAct = foc && root.contains(foc) && foc.dataset ? (foc.id === 'spcard' ? '#spcard' : foc.dataset.act ? '[data-act="' + foc.dataset.act + '"][data-id="' + (foc.dataset.id || '') + '"]' : null) : null;
    root.className = p.cls;
    function part(sel, key) { var el = root.querySelector(sel); if (el && (p[key] !== was[key] || (key === 'main' && fresh))) { el.innerHTML = p[key]; return true; } return false; }
    part('.sp-top', 'top');
    var coin = SP.anim && SP.anim.purse, purse = coin && root.querySelector('.sp-top .purse');
    if (purse) { var dl = document.createElement('i'); dl.className = 'dlt' + (coin > 0 ? '' : ' neg'); dl.textContent = (coin > 0 ? '+' : '−') + Math.abs(coin); dl.setAttribute('aria-hidden', 'true'); purse.appendChild(dl); setTimeout(function () { dl.remove(); }, 1900); }
    var sc = root.querySelector('.sp-sc'), bs = sc.querySelectorAll('.sc');
    if (p.sc && bs.length === g.hud.scales.length) g.hud.scales.forEach(function (x, i) {
      var v = Math.max(0, Math.min(100, x.value)), b = bs[i], fc = b.querySelector('.fc'), d = SP.anim && SP.anim.scales.filter(function (y) { return y.id === x.id; })[0], dd = d ? d.d : 0;
      b.className = 'sc ' + spScaleState(v, x.edge);
      var set = function () { fc.style.transform = 'translateY(' + (100 - v) + '%)'; fc.firstChild.style.transform = 'translateY(-' + (100 - v) + '%)'; if (dd) { b.classList.add(dd > 0 ? 'up' : 'down'); setTimeout(function () { b.classList.remove('up', 'down'); }, 1600); } };
      if (dd) setTimeout(set, spReduced() ? 0 : 240); else set();
    }); else sc.innerHTML = p.sc;
    if (SP.anim) spSay(g);
    var mainChanged = part('.sp-main', 'main');
    var desk = root.querySelector('.sp-desk'); desk.className = 'sp-desk d-' + ((g.table || {}).desk || 'praetorium'); part('.sp-desk', 'desk');
    var lw = root.querySelector('.sp-over .wb'), ly = lw ? lw.scrollTop : 0;
    if (part('.sp-over', 'over') && !fresh) { var nw = root.querySelector('.sp-over .wb'); if (nw) nw.scrollTop = ly; root.querySelectorAll('.sp-over .sp-scroll,.sp-over .sp-pop,.sp-over .sp-purse').forEach(function (e) { if (was.over) e.classList.add('still'); }); }
    if (fresh) { root.querySelector('.sp-help').textContent = ''; root.querySelector('.sp-help').classList.remove('on'); }
    SP.cache = p;
    spWire(mainChanged);
    if (focAct) { var f = root.querySelector(focAct); if (f) f.focus({ preventScroll: true }); }
  }
  var SP_NAMES = { pilate: 'Пилат', treasury: 'Казна', order: 'Порядок', communities: 'Общины' };
  function spSay(g) {
    var live = document.querySelector('.sp-live'); if (!live) return;
    var parts = SP.anim.scales.filter(function (x) { return x.d; }).map(function (x) { return SP_NAMES[x.id] + (x.d > 0 ? ' выше' : ' ниже'); });
    if (SP.anim.purse) parts.push('кошель ' + (SP.anim.purse > 0 ? 'пополнился' : 'уменьшился'));
    live.textContent = parts.join(', ');
  }
  // Пред-меню: обложка, «Продолжить», «Новая игра», «Как играть», «Об игре»
  // Рекомендация (не замок): игра открыта сразу, но лучше сначала прочитать все главы Иоанна.
  function spRec() {
    var r = H.readCount(); if (r >= LAST) return '';
    return '<div class="sp-rec" role="note"><b>Совет перед игрой</b><span>Играть можно сразу. Евангелие от Иоанна поможет глубже понять эту историю, а главы 18 и 19 расскажут о самом Пилате. Прочитано ' + r + ' из ' + LAST + '.</span></div>';
  }
  function spTruthHtml(g) {
    var t = g.truth; if (!t) return '';
    var sec = function (h, list) { return '<h3>' + h + '</h3><ul>' + list.map(function (x) { return '<li><p>' + esc(x[0]) + '</p>' + (x[1] ? '<cite>' + esc(x[1]) + '</cite>' : '') + '</li>'; }).join('') + '</ul>'; };
    return '<span class="who">Что здесь правда</span>' + sec('Было на самом деле', t.real) + sec('Придумано для игры', t.made) + '<p class="mute">' + esc(t.note) + '</p>';
  }
  function spPopup(body, close, label) {
    return '<div class="sp-ov" ' + close + '></div><div class="sp-pop" role="dialog" aria-label="' + esc(label || '') + '"><div class="wb">' + body + '</div><button class="x" ' + close + ' aria-label="Закрыть">' + spSvg(SP_X, 'currentColor', 18, 2.2) + '</button></div>';
  }
  function spMenu(g) {
    var prog = g.log > 1 && !g.finished, b = function (id, t, cls) { return '<button class="' + (cls || 'sec') + '" data-act="spmenu" data-id="' + id + '">' + t + '</button>'; };
    var sheets = {
      help: ['Как играть', ['Проживите три месяца на службе у Пилата. Сохраните порядок в городе, позаботьтесь о семье и решите, какой ценой вы готовы помогать тем, за кого отвечаете.', 'Люди Кесарии приходят с просьбами. Потяните карту в сторону, чтобы увидеть ответ, и отпустите подальше. Пока карта не отпущена, значки над шкалами показывают, что вырастет, а что упадёт.', 'Наверху четыре шкалы: Пилат, казна, порядок, общины. Если любая дойдёт до края, префект отзовёт ваши полномочия. Опасен и пустой край, и полный: слишком большое доверие тоже вызывает зависть.', 'Внизу ваши люди, бенефициарии: солдаты для особых поручений. Когда придёт поручение, выберите того, кто подходит к делу: от исхода зависят шкалы.', 'В конце месяца откроется кошель: жалованье, подарки и что послать семье. Жильё и хлеб семье — всегда. Дрова и лекаря можно оплатить полностью или поменьше.', 'Нажмите на карту, чтобы открыть досье. На компьютере работают стрелки: первое нажатие показывает ответ, второе выбирает.']],
      about: ['Об игре', ['Вы играете за вымышленного помощника Понтия Пилата. Его служба, семья и посетители созданы для этой истории. Кесария Приморская, 29 год, реальна.', 'Деньги в игре условные: жалованье и цены придуманы для игры.', 'Иисус в игре не появляется. Весть о Нём доходит до героя слухами и письмами.', 'Игра 16+. Сюжет — Самуил, BSA.']] };
    var sh = SP.msheet && sheets[SP.msheet];
    var pop = '';
    if (SP.msheet === 'truth') pop = spPopup(spTruthHtml(g), 'data-act="spmenu" data-id="close"', 'Что здесь правда');
    else if (sh) pop = spPopup('<span class="who">' + sh[0] + '</span>' + sh[1].map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + (SP.msheet === 'about' ? '<button class="go" data-act="spmenu" data-id="truth">Что здесь правда</button>' : ''), 'data-act="spmenu" data-id="close"', sh[0]);
    var main = prog ? b('go', 'Продолжить', 'pri') + b('new', SP.mconf ? 'Точно начать заново?' : 'Новая игра', SP.mconf ? 'warn' : 'sec') : g.finished ? b('go', 'Открыть финал', 'pri') + b('new', 'Новая игра') : b('new', 'Новая игра', 'pri');
    return '<div class="screen sp spm" id="sp"><div class="cov" style="background-image:url(formats/game/assets/cover.webp)"></div><div class="shade"></div>' +
      '<button class="hb x" data-act="spmenu" data-id="exit" aria-label="Выйти из игры">' + spSvg(SP_X, '#EFE6D8', 20, 2) + '</button>' +
      '<div class="mt"><span class="k">Кесария Приморская · 29 год</span><h1>Заместитель<br>Пилата</h1><span class="age">Игра 16+</span></div>' +
      '<div class="mb">' + spRec() + main + '<div class="row">' + b('help', 'Как играть') + b('about', 'Об игре') + '</div></div>' + pop + '</div>';
  }
  function spPerson(d) {
    var w = d.who;
    return '<div class="dos"><div class="dp ' + spTone(w) + '">' + (w.portrait ? '<img src="' + w.portrait + '" alt="">' : '') + '</div><div class="dt"><b>' + esc(w.name || w.role) + '</b><span>' + esc(w.name ? w.role : '') + '</span><em>' + (d.first ? 'Первая встреча · месяц ' + d.first : '') + (d.times > 1 ? ' · встреч: ' + d.times : '') + '</em></div></div>' +
      ((d.facts || []).length ? '<ul class="facts">' + d.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '<p class="mute">Пока вы ничего не решали об этом человеке.</p>');
  }
  // Досье: «Ваши люди» (бенефициарии) и «Встреченные». Данные агента: facts[0] = «звание · сила N · умение».
  function spAgInfo(a) {
    var f0 = String((a.facts || [])[0] || ''), m = /сила\s*(\d)/.exec(f0);
    return { rank: f0.split(' · ')[0] || 'Бенефициарий', pow: m ? +m[1] : 0, traits: (a.facts || []).slice(1),
      st: a.dismissed ? ['off', 'Отстранён'] : a.onMission ? ['mis', 'На поручении'] : a.free ? ['free', 'Свободен'] : ['busy', 'Занят'] };
  }
  function spPips(n) { var h = ''; for (var i = 1; i <= 3; i++) h += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return '<span class="pips" aria-label="Сила ' + n + ' из 3">' + h + '</span>'; }
  function spPeople(g) {
    var ag = (g.agents || []), met = (g.dossier || []);
    var h = '<span class="who">Досье</span><div class="dsec"><b>Ваши люди</b><span>' + ag.filter(function (a) { return !a.dismissed; }).length + '</span></div><div class="agrid">' + ag.map(function (a) {
      var k = spAgInfo(a);
      return '<button class="agc s-' + k.st[0] + '" data-act="spsheet" data-id="a:' + a.index + '"><span class="ph"><img src="' + (a.full || a.portrait) + '" alt=""></span><b>' + esc(a.name) + '</b><span class="sk">' + esc(a.skill || k.rank) + '</span>' + spPips(k.pow) + '<span class="stp">' + k.st[1] + '</span></button>';
    }).join('') + '</div>';
    h += '<div class="dsec"><b>Встреченные</b><span>' + met.length + '</span></div>' + (met.map(function (d) { return '<button class="cr pr" data-act="spdos" data-id="' + esc(d.key) + '">' + (d.who.portrait ? '<img src="' + d.who.portrait + '" alt="" loading="lazy">' : '') + '<span><b>' + esc(d.who.name || d.who.role) + '</b>' + esc(d.who.name ? d.who.role : '') + '</span>' + ((d.facts || []).length ? '<em>' + d.facts.length + '</em>' : '') + '</button>'; }).join('') || '<p class="mute">Пока никого. Люди появятся здесь после первой встречи.</p>');
    return h;
  }
  function spAgent(g, i) {
    var a = (g.agents || [])[i]; if (!a) return '<p>Этого человека нет в вашей службе.</p>';
    var k = spAgInfo(a);
    return '<button class="dback" data-act="spsheet" data-id="people">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'Досье</button>' +
      '<div class="agh"><span class="ph"><img src="' + (a.full || a.portrait) + '" alt=""></span><div><span class="who">' + esc(k.rank) + '</span><b>' + esc(a.name) + '</b><span class="stp s-' + k.st[0] + '">' + k.st[1] + '</span></div></div>' +
      '<div class="agst"><div><span>Сила</span>' + spPips(k.pow) + '</div><div><span>Умение</span><b>' + esc(a.skill || '—') + '</b></div></div>' +
      (k.traits.length ? '<ul class="facts">' + k.traits.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="mute">' + (a.dismissed ? 'Отстранён от службы и больше не берёт поручений.' : a.onMission ? 'Сейчас выполняет поручение. Вернётся с вестями.' : 'Ждёт поручения. Когда придёт приказ, выберите его.') + '</p>';
  }
  var SP_KEEPIC = { ring: 'ring', shell: 'shell', ship: 'ship', letters: 'letters' };
  function spSheet(g) {
    var b = '', id = SP.sheet, label = 'Досье';
    if (id === 'people') b = spPeople(g);
    else if (id === 'truth') { b = spTruthHtml(g); label = 'Что здесь правда'; }
    else if (id === 'keep') {
      label = 'Дом';
      var items = spDeskItems(g);
      b = '<span class="who">Дом</span>' + (items.map(function (o) { return '<button class="cr pr keep" data-act="spobj" data-id="' + esc(o.id) + '"><i>' + spSvg(SP_IC[SP_KEEPIC[o.icon]] || SP_IC.scroll, 'currentColor', 22, 1.8) + '</i><span><b>' + esc(o.title) + '</b></span></button>'; }).join('') || '<p class="mute">Здесь будут письма из дома и то, что вы для них храните.</p>');
    }
    else if (id.indexOf('p:') === 0) { var d = (g.dossier || []).filter(function (x) { return x.key === id.slice(2); })[0]; b = d ? (SP.fromList ? '<button class="dback" data-act="spsheet" data-id="people">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'Досье</button>' : '') + spPerson(d) : '<p>Этого человека вы ещё не встречали.</p>'; }
    else if (id.indexOf('a:') === 0) b = spAgent(g, +id.slice(2));
    else if (id.indexOf('o:') === 0) {
      var o = (g.desk || []).filter(function (x) { return x.id === id.slice(2); })[0] || {};
      label = o.title || '';
      if (o.kind === 'purse') return '<div class="sp-ov" data-act="spsheet" data-id=""></div><div class="sp-purse" role="dialog" aria-label="Кошель"><div class="flap"></div><div class="in"><div class="coins">' + COINS + COINS + COINS + '</div><b class="sum">' + o.amount + ' <small>дин.</small></b>' +
        '<div class="slip"><span class="who">За этот месяц</span>' + ((o.entries || []).length ? o.entries.map(function (m) { return '<div class="lr ' + (m.amount > 0 ? 'in' : 'out') + '"><span>' + esc(m.label) + '</span><b>' + (m.amount > 0 ? '+' : '−') + Math.abs(m.amount) + '</b></div>'; }).join('') : '<p class="mute">Деньги не приходили и не уходили.</p>') + '</div></div>' +
        '<button class="x" data-act="spsheet" data-id="" aria-label="Закрыть">' + spSvg(SP_X, 'currentColor', 18, 2.2) + '</button></div>';
      b = '<button class="dback" data-act="spsheet" data-id="keep">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'Дом</button><span class="who">' + esc(o.title || '') + '</span>' + (o.lines || []).map(function (l) { return '<p' + (o.id === 'letters' ? ' class="hand"' : '') + '>' + esc(l) + '</p>'; }).join('');
    }
    return spPopup(b, 'data-act="spsheet" data-id=""', label);
  }
  /* ----- жест и движение ----- */
  var spTimer = null, spKeys = false;
  function spWire(mainChanged) {
    var root = document.getElementById('sp'); if (!root) return;
    var g = spG(); if (!g) return;
    if (root.classList.contains('spm')) { if (SP.enter) { SP.enter = false; spMenuIn(root); } return; }
    var s = g.screen;
    if (SP.anim && mainChanged === undefined) SP.anim = null;
    var fin = root.querySelector('#spfinal');
    if (fin) { spWireFinal(fin); }
    var enter = SP.enter; SP.enter = false;
    var wb = document.getElementById('spwb');
    if (wb) spFit(wb);
    var card = document.getElementById('spcard');
    var isNew = SP.fresh && (mainChanged !== false); SP.fresh = false;
    if (enter) spStageIn(root);
    else if (isNew) spDealIn(root, card);
    SP.anim = null;
    spPreload(g);
    if (!card || card.dataset.wired) return;
    card.dataset.wired = '1';
    if (s.kind === 'ledger') return;
    spDrag(root, card, g);
    if (s.input === 'swipe' && g.log <= 4 && !SP.taught) spTeach(card);
  }
  // Длинный текст не обрезается: сначала чуть меньше кегль, потом прокрутка со стрелкой.
  function spFit(wb) {
    var win = wb.parentNode;
    wb.classList.remove('tight');
    if (wb.scrollHeight - wb.clientHeight > 4) wb.classList.add('tight');
    var upd = function () { var over = wb.scrollHeight - wb.clientHeight; win.classList.toggle('ovf', over > 4); win.classList.toggle('atend', wb.scrollTop >= over - 4); };
    wb.addEventListener('scroll', upd, { passive: true }); upd();
  }
  // Новая карта поднимается из колоды и переворачивается лицом; лист разворачивается.
  function spDealIn(root, card) {
    if (!card) return;
    if (card.classList.contains('big')) {
      spAnim(card, [{ opacity: 0, transform: 'translateY(28px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 80, easing: SP_IN, fill: 'backwards' });
      root.querySelectorAll('.sp-card .rv').forEach(function (e, i) { spAnim(e, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 260 + i * (root.classList.contains('peak') ? 620 : 140), easing: SP_IN, fill: 'backwards' }); });
      return;
    }
    if (!spReduced()) {
      var back = document.createElement('i'); back.className = 'spbk'; back.setAttribute('aria-hidden', 'true'); card.appendChild(back);
      var ba = back.animate([{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, offset: .501 }, { opacity: 0 }], { duration: 480, delay: 60, fill: 'both' });
      ba.onfinish = function () { back.remove(); };
      card.animate([{ transform: 'translateY(8px) scale(.96) rotateY(-180deg)' }, { transform: 'translateY(-14px) scale(1.02) rotateY(-90deg)', offset: .5 }, { transform: 'none' }], { duration: 480, delay: 60, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
    } else spAnim(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
    var win = root.querySelector('.sp-win .wb');
    if (win) spAnim(win, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 180, easing: SP_IN, fill: 'backwards' });
  }
  // Интерфейс расступается: верх уходит вверх, низ — вниз; приходит с тех же сторон.
  function spStageIn(root) {
    var up = [root.querySelector('.sp-top'), root.querySelector('.sp-sc')], down = [root.querySelector('.sp-desk')], mid = root.querySelector('.sp-main');
    up.forEach(function (e) { spAnim(e, [{ opacity: 0, transform: 'translateY(-90px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SP_IN, fill: 'backwards' }); });
    down.forEach(function (e) { spAnim(e, [{ opacity: 0, transform: 'translateY(100%)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SP_IN, fill: 'backwards' }); });
    spAnim(mid, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 80, easing: SP_IN, fill: 'backwards' });
  }
  function spMenuIn(root) {
    spAnim(root.querySelector('.cov'), [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SP_IN, fill: 'backwards' });
    [root.querySelector('.mt'), root.querySelector('.x')].forEach(function (e) { spAnim(e, [{ opacity: 0, transform: 'translateY(-60px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60, easing: SP_IN, fill: 'backwards' }); });
    spAnim(root.querySelector('.mb'), [{ opacity: 0, transform: 'translateY(100%)' }, { opacity: 1, transform: 'none' }], { duration: 440, delay: 60, easing: SP_IN, fill: 'backwards' });
  }
  // Занавес между меню и столом: уход короче прихода. Повторные нажатия во время движения не копятся.
  function spCurtain(toGame, then) {
    var root = document.getElementById('sp');
    var done = false, go = function () { if (done) return; done = true; SP.moving = 0; SP.enter = true; then(); };
    if (!root || !root.animate || spReduced()) { go(); return; }
    if (SP.moving && Date.now() - SP.moving < 700) return;
    SP.moving = Date.now();
    var out = function (el, t) { return el && el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: t }], { duration: 300, easing: SP_OUT, fill: 'forwards' }); };
    var last;
    if (toGame) { out(root.querySelector('.mt'), 'translateY(-90px)'); out(root.querySelector('.spm>.x'), 'translateY(-60px)'); last = out(root.querySelector('.mb'), 'translateY(100%)'); out(root.querySelector('.cov'), 'scale(1.08)'); }
    else { out(root.querySelector('.sp-top'), 'translateY(-90px)'); out(root.querySelector('.sp-sc'), 'translateY(-120px)'); last = out(root.querySelector('.sp-desk'), 'translateY(100%)'); out(root.querySelector('.sp-main'), 'scale(.95)'); }
    if (last) last.onfinish = go;
    setTimeout(go, 420);
  }
  // Картинки следующих карт (в обе стороны) готовим заранее, чтобы ничего не выскакивало.
  var spImgs = {};
  function spPreload(g) {
    clearTimeout(spTimer);
    spTimer = setTimeout(function () {
      var run = function () {
        if (SP.dragging) return;
        var list = BSA.command('bsa.game', 'peek', { chapterId: GAME_CH });
        (Array.isArray(list) ? list : []).forEach(function (src) { if (spImgs[src]) return; var im = spImgs[src] = new Image(); im.src = src; if (im.decode) im.decode().catch(function () {}); });
      };
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 800 }); else run();
    }, 700);
  }
  // Первая карта сама покачивается в обе стороны и показывает ответы.
  function spTeach(card) {
    setTimeout(function () {
      if (!document.contains(card) || SP.dragging || SP.busy > Date.now() || spReduced() || !card.spShow) return;
      SP.taught = true;
      var w = card.offsetWidth, step = 0, seq = [[-.2, 'left'], [.2, 'right'], [0, null]];
      (function next() {
        if (!document.contains(card) || card.spTouched) return;
        var q = seq[step++]; if (!q) return;
        card.style.transition = 'transform .42s cubic-bezier(.65,0,.35,1)';
        card.spShow(q[0] * w, 0, 0);
        setTimeout(next, q[1] ? 900 : 440);
        if (!q[1]) setTimeout(function () { card.style.transition = ''; }, 440);
      })();
    }, 1100);
  }
  function spDrag(root, card, g) {
    var s = g.screen, lb = spLabels(s), band = card.querySelector('.band'), bt = band.firstChild;
    var order = s.input === 'order';
    var marks = {}, scs = root.querySelectorAll('.sp-sc .sc'), ids = g.hud.scales.map(function (x) { return x.id; });
    ['left', 'right'].forEach(function (side) { marks[side] = []; ((s[side] && s[side].hint) || []).forEach(function (h) { var b = scs[ids.indexOf(h.id)]; if (b) marks[side].push({ b: b, pv: b.querySelector('.pv'), size: h.size, dir: h.dir }); }); });
    var shown = null, w = 0, H0 = 0, pivot = 0;
    function preview(side, p) {
      if (shown && shown !== side) marks[shown].forEach(function (m) { m.pv.style.opacity = ''; m.b.classList.remove('pup', 'pdn', 'big'); });
      shown = side;
      if (!side) return;
      marks[side].forEach(function (m) { m.pv.style.opacity = Math.min(1, p * 1.6); m.b.classList.toggle('pup', m.dir > 0); m.b.classList.toggle('pdn', m.dir < 0); m.b.classList.toggle('big', m.size > 1); });
    }
    // dx — смещение пальца; точка захвата остаётся под пальцем, карта крутится вокруг низа.
    function show(dx, dy, grab) {
      w = w || card.offsetWidth; H0 = H0 || card.offsetHeight;
      pivot = H0 * (card.classList.contains('big') ? 1.9 : 1.5);
      var deg = Math.max(-16, Math.min(16, dx / w * (card.classList.contains('big') ? 9 : 15))), rad = deg * Math.PI / 180;
      var d = pivot - (grab || H0 / 2), tx = dx - d * Math.sin(rad);
      card.style.transformOrigin = '50% ' + pivot + 'px';
      card.style.transform = dx || dy ? 'translate3d(' + tx.toFixed(1) + 'px,' + ((dy || 0) * .12).toFixed(1) + 'px,0) rotate(' + deg.toFixed(2) + 'deg)' : '';
      var side = dx < 0 ? 'left' : dx > 0 ? 'right' : null, p = Math.max(0, Math.min(1, (Math.abs(dx) - 10) / (w * .22)));
      if (side) { if (bt.textContent !== lb[side === 'left' ? 0 : 1]) bt.textContent = lb[side === 'left' ? 0 : 1]; band.className = 'band ' + side + (p >= 1 ? ' full' : ''); }
      band.style.opacity = side ? p : 0;
      // подпись выбранной стороны горит, вторая гаснет: тень карты не должна путать направление
      var chosen = p > .05 ? side : null;
      root.querySelectorAll('.sp-hint .ch').forEach(function (c) { c.classList.toggle('on', c.dataset.side === chosen); c.classList.toggle('off', !!chosen && c.dataset.side !== chosen); });
      preview(chosen, p);
    }
    card.spShow = show;
    function settle() {
      var from = card.style.transform; show(0, 0, 0);
      if (from && !spReduced() && card.animate) card.animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: SP_IN });
    }
    function commit(side, vx) {
      if (SP.busy > Date.now()) return;
      SP.busy = Date.now() + 420; if (s.input === 'swipe') SP.taught = true;
      var dir = side === 'left' ? -1 : 1;
      w = w || card.offsetWidth;
      var from = card.style.transform;
      if (!from) { show(dir * w * .24, 0, 0); from = card.style.transform; }
      bt.textContent = lb[dir < 0 ? 0 : 1]; band.className = 'band ' + side + ' full'; band.style.opacity = 1;
      if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
      // Старая карта улетает в отдельном слое, а под ней уже раздаётся следующая.
      var box = card.getBoundingClientRect(), rb = root.getBoundingClientRect();
      var fly = document.createElement('div'); fly.className = 'sp-fly'; fly.setAttribute('aria-hidden', 'true');
      var cur = card.style.transform; card.style.transform = '';
      var rest = card.getBoundingClientRect(); card.style.transform = cur;
      var scale = rb.width / root.offsetWidth || 1;
      fly.style.cssText = 'left:' + (rest.left - rb.left) / scale + 'px;top:' + (rest.top - rb.top) / scale + 'px;width:' + rest.width / scale + 'px;height:' + rest.height / scale + 'px';
      root.appendChild(fly);
      card.removeAttribute('id'); card.removeAttribute('tabindex'); card.style.margin = '0';
      fly.appendChild(card);
      var dist = root.offsetWidth * 1.05 + w * .5, dur = spReduced() ? 120 : Math.max(220, Math.min(360, dist / Math.max(1.5, Math.abs(vx || 0))));
      var to = 'translate3d(' + (dir * dist) + 'px,30px,0) rotate(' + (dir * 22) + 'deg)';
      var an = card.animate ? card.animate(spReduced() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: from, opacity: 1 }, { opacity: 1, offset: .6 }, { transform: to, opacity: 0 }], { duration: dur, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }) : null;
      var rm = function () { fly.remove(); };
      if (an) an.onfinish = rm; setTimeout(rm, dur + 200);
      preview(null, 0);
      var a = s.input === 'swipe' ? { t: 'swipe', side: side } : { t: 'tap' };
      // Сначала кадр с улетающей картой, потом расчёт хода — чтобы жест не запинался.
      requestAnimationFrame(function () { setTimeout(function () { spAct(a); }, 0); });
    }
    card.spCommit = commit;
    function tap() {
      var dz = s.who && (g.dossier || []).filter(function (d) { return d.key === s.who.key; })[0];
      if (dz && (dz.facts || []).length) { SP.sheet = 'p:' + s.who.key; SP.fromList = false; spRefresh(); return; }
      if (order || card.classList.contains('big') || !card.animate || spReduced()) return;
      card.animate([{ transform: 'none' }, { transform: 'translateX(-10px) rotate(-1.2deg)' }, { transform: 'translateX(10px) rotate(1.2deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
    }
    if (order) return;
    var x0 = null, y0 = 0, dx = 0, lock = null, grab = 0, hist = [], hot = false, raf = 0, last = null;
    card.addEventListener('pointerdown', function (e) {
      if (e.button || SP.busy > Date.now() || (e.target.closest && e.target.closest('button'))) return;
      card.spTouched = true; card.style.transition = '';
      x0 = e.clientX; y0 = e.clientY; dx = 0; lock = null; hot = false; hist = [[e.timeStamp, x0]];
      w = card.offsetWidth; H0 = card.offsetHeight; grab = e.clientY - card.getBoundingClientRect().top; show(0, 0, grab);
    });
    card.addEventListener('pointermove', function (e) {
      if (x0 == null) return;
      var mx = e.clientX - x0, my = e.clientY - y0;
      if (lock == null && Math.hypot(mx, my) > 8) { lock = Math.abs(my) < Math.abs(mx) * 0.75 ? 'h' : 'v'; if (lock === 'h') { try { card.setPointerCapture(e.pointerId); } catch (x) {} SP.dragging = true; card.classList.add('drag'); } }
      if (lock !== 'h') return;
      dx = mx; hist.push([e.timeStamp, e.clientX]); while (hist.length > 2 && e.timeStamp - hist[0][0] > 100) hist.shift();
      var th = Math.abs(dx) > w * .28; if (th !== hot) { hot = th; if (th && navigator.vibrate) { try { navigator.vibrate(6); } catch (x) {} } }
      last = [dx, my]; if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (x0 != null && last) show(last[0], last[1], grab); });
    });
    function up(e) {
      if (x0 == null) return;
      var h = hist[0], n = hist[hist.length - 1], vx = n[0] > h[0] && e.timeStamp - n[0] < 80 ? (n[1] - h[1]) / (n[0] - h[0]) : 0;
      x0 = null; SP.dragging = false; card.classList.remove('drag'); if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (lock === 'h') {
        show(dx, last ? last[1] : 0, grab);
        if (Math.abs(dx) > w * .28 || (Math.abs(vx) > .45 && Math.abs(dx) > 28 && vx * dx > 0)) commit(dx < 0 ? 'left' : 'right', vx);
        else settle();
        return;
      }
      if (lock == null) { show(0, 0, 0); tap(); }
    }
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', function () { if (x0 == null) return; x0 = null; SP.dragging = false; card.classList.remove('drag'); settle(); });
    // Клавиатура: первое нажатие показывает ответ, второе выбирает.
    var peeked = null;
    card.spKey = function (k) {
      if (k === 'Escape') { if (peeked) { peeked = null; settle(); } return; }
      if (k === 'Enter' || k === ' ') { if (peeked) commit(peeked, 0); else tap(); return; }
      var side = k === 'ArrowLeft' ? 'left' : 'right';
      if (peeked === side) { peeked = null; commit(side, 0); return; }
      peeked = side; card.spTouched = true; w = card.offsetWidth; H0 = card.offsetHeight;
      var from = card.style.transform || 'none';
      show((side === 'left' ? -1 : 1) * w * .24, 0, 0);
      if (!spReduced() && card.animate) card.animate([{ transform: from }, { transform: card.style.transform }], { duration: 220, easing: SP_IN });
      var live = root.querySelector('.sp-live'); if (live) live.textContent = 'Ответ: ' + lb[side === 'left' ? 0 : 1] + '. Нажмите ещё раз, чтобы выбрать.';
    };
    root.querySelectorAll('.sp-hint .ch').forEach(function (b) {
      var side = b.dataset.side;
      b.addEventListener('click', function () { commit(side, 0); });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && x0 == null && SP.busy < Date.now()) { w = card.offsetWidth; var from = card.style.transform || 'none'; show((side === 'left' ? -1 : 1) * w * .14, 0, 0); if (!spReduced() && card.animate) card.animate([{ transform: from }, { transform: card.style.transform }], { duration: 180, easing: SP_IN }); } });
      b.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && x0 == null && SP.busy < Date.now()) settle(); });
    });
  }
  function spOnKey(e) {
    var top = ui.stack[ui.stack.length - 1]; if (!top || top.id !== 'game') return;
    var root = document.getElementById('sp'); if (!root || root.classList.contains('spm')) return;
    if (e.key === 'Escape' && SP.sheet) { SP.sheet = null; spRefresh(); return; }
    if (SP.sheet || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (tag === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
    var card = document.getElementById('spcard'); if (!card || !card.spKey) return;
    if (/^(ArrowLeft|ArrowRight|Enter| |Escape)$/.test(e.key)) { if (e.key !== 'Escape') e.preventDefault(); card.spKey(e.key); }
  }
  function spWireFinal(fin) {
    if (fin.dataset.wired) return; fin.dataset.wired = '1';
    fin.querySelectorAll('textarea').forEach(function (t) {
      t.addEventListener('input', function () { var n = BSA.storage.get('bsa.game', 'notes', {}) || {}; n[t.dataset.q] = t.value.slice(0, 600); BSA.storage.set('bsa.game', 'notes', n); });
    });
    fin.querySelectorAll('.nb').forEach(function (b) { b.addEventListener('click', function () { var t = b.nextElementSibling; t.hidden = false; b.remove(); t.focus(); }); });
    if (SP.fresh !== false) fin.querySelectorAll('.fr').forEach(function (e, i) { spAnim(e, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 120 + i * 180, easing: SP_IN, fill: 'backwards' }); });
  }
  if (!spKeys) { spKeys = true; document.addEventListener('keydown', spOnKey); }
  function spDo(a, t) {
    var g = spG(), s = g && g.screen, id = t.dataset.id;
    switch (a) {
      case 'spmenu':
        if (id === 'go' || id === 'new') {
          if (SP.moving && Date.now() - SP.moving < 700) break;
          var gg = spG();
          if (id === 'new' && gg.log > 1 && !gg.finished && !SP.mconf) { SP.mconf = true; render(); break; }
          spCurtain(true, function () { if (id === 'new') { BSA.command('bsa.game', 'restart', { chapterId: GAME_CH }); SP.key = ''; SP.taught = false; } else SP.key = ''; SP.menu = false; SP.mconf = false; SP.msheet = null; setTimeout(render, 0); });
        }
        else if (id === 'pause') { spCurtain(false, function () { SP.menu = true; SP.mconf = false; SP.msheet = null; SP.sheet = null; render(); }); }
        else if (id === 'exit') { var ge = spG(); if (ge && ge.log > 1 && !ge.finished) setTimeout(function () { toast('Игра сохранена — «Продолжить» вернёт на то же место'); }, 0); ui.stack.pop(); render(); }
        else { SP.msheet = id === 'close' ? null : id; render(); }
        break;
      case 'spled': var c = SP.led || [], i = c.indexOf(id); if (i >= 0) c.splice(i, 1); else c.push(id); SP.led = c; spRefresh(); break;
      case 'spgo': case 'spstamp': spAct({ t: 'ledger', checked: (SP.led || []).slice() }); break;
      case 'spag':
        var ag = g.agents[+id]; if (!ag) break;
        if (s.kind !== 'order') { SP.sheet = 'a:' + id; spRefresh(); break; }
        if (!ag.free) { toast(ag.onMission ? ag.name + ' на поручении' : ag.name + ' занят'); break; }
        SP.team = SP.team[0] === +id ? [] : [+id]; spRefresh(); break;
      case 'spslot': SP.team.splice(+id, 1); spRefresh(); break;
      case 'spsend': if (SP.team.length) spAct({ t: 'send', team: SP.team.slice() }); break;
      case 'spdefer': spAct({ t: 'defer' }); break;
      case 'sptag': break;
      case 'spsheet': SP.fromList = false; SP.sheet = id || null; spRefresh(); break;
      case 'spdos': SP.fromList = true; SP.sheet = 'p:' + id; spRefresh(); break;
      case 'spobj': SP.sheet = 'o:' + id; spRefresh(); break;
      case 'spschelp': spHelp(g, id); break;
      case 'sppurse': SP.sheet = 'o:purse'; spRefresh(); break;
      case 'spref': if (id) { SP.sheet = null; goRead(chOf(id), id); } break;
    }
  }
  function spHelp(g, id) {
    var el = document.querySelector('.sp-help'); if (!el) return;
    SP.help = id && SP.help !== id ? id : null;
    el.textContent = SP.help && g.scaleHelp ? g.scaleHelp[SP.help] || '' : '';
    el.classList.toggle('on', !!SP.help);
    clearTimeout(SP.helpT); if (SP.help) SP.helpT = setTimeout(function () { el.classList.remove('on'); SP.help = null; }, 6000);
  }
  var sq = '', sqAll = null;
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-sq]'); if (!t) return;
    if (t.dataset.sq === 'more') sqAll = sq; else sq = '';
    render(); var i = document.getElementById('sq'); if (i && t.dataset.sq === 'clear') i.focus();
  });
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
    // подсветка: каждое слово, начинающееся как слово запроса (или целая фраза)
    var qt = q.split(/[^а-яa-z0-9]+/).filter(function (x) { return x.length > 1; }), stems = qt.reduce(function (r, t) { return r.concat(alts(t)); }, []);
    function hl(t) {
      return String(t).split(/([А-Яа-яЁёA-Za-z0-9]+)/).map(function (w, i) {
        if (!(i % 2)) return esc(w);
        var n = nrm(w); return stems.some(function (a) { return n.indexOf(a) === 0; }) ? '<mark>' + esc(w) + '</mark>' : esc(w);
      }).join('');
    }
    function erows(l) { return '<div class="elist" style="padding-top:0">' + l.slice(0, 6).map(function (k) { return '<button class="erow" data-act="ent" data-id="' + esc(k) + '">' + avatarOf(k) + '<span class="t"><b>' + hl(ent(k).name) + '</b><span>' + esc(ent(k).short || '') + '</span></span></button>'; }).join('') + '</div>'; }
    var fm = q.length > 1 ? fmtFind(q) : [];
    var body = '<div class="search"><label>' + I('search', 20, 'currentColor', 2) + '<input id="sq" type="search" placeholder="Слово, имя или место" value="' + esc(sq) + '" aria-label="Поиск" autocomplete="off" enterkeyhint="search">' + (sq ? '<button type="button" class="sclear" data-sq="clear" aria-label="Очистить">' + I('close', 14, 'currentColor', 2.6) + '</button>' : '') + '</label><button class="scancel" data-act="back">Отмена</button></div>';
    if (found.length) body += '<div class="sec-h">Главы и события <span class="meta">' + found.length + '</span></div><div class="elist" style="padding-top:0">' + found.slice(0, 8).map(function (x) { return '<button class="erow" data-act="' + (x.a || 'goverse') + '" data-id="' + x.v + '"' + (x.c ? ' data-ch="' + x.c + '"' : '') + '><span class="evi">' + I('book', 20) + '</span><span class="t"><b>' + hl(x.t) + '</b><span>' + esc(x.s) + '</span></span></button>'; }).join('') + '</div>';
    if (people.length) body += '<div class="sec-h">Персонажи</div>' + erows(people);
    if (places.length) body += '<div class="sec-h">Места</div>' + erows(places);
    if (fm.length) body += '<div class="sec-h">Форматы</div><div class="elist" style="padding-top:0">' + fm.join('') + '</div>';
    if (verses.length) body += '<div class="sec-h">В тексте <span class="meta">' + verses.length + '</span></div>' + verses.slice(0, sqAll === sq ? 200 : 12).map(function (v) { return '<button class="vres" data-act="goverse" data-id="' + v.id + '"><span class="mono">' + esc(ref(v.id)) + '</span><span>' + hl(v.t) + '</span></button>'; }).join('') + (verses.length > 12 && sqAll !== sq ? '<button class="smore" data-sq="more">Показать все ' + Math.min(verses.length, 200) + '</button>' : '');
    function tries() { return '<div class="sqex">' + ['Воскрешение Лазаря', 'Никодим', 'колодец', 'Самария', 'хлеб жизни'].map(function (w) { return '<button data-act="sqex" data-id="' + w + '">' + w + '</button>'; }).join('') + '</div>'; }
    if (q.length > 1 && !fm.length && !people.length && !places.length && !found.length && !verses.length) body += '<div class="snone"><b>По запросу «' + esc(sq.trim()) + '» ничего не нашлось</b><span>Проверьте слово или попробуйте так:</span></div>' + tries();
    if (q.length < 2) body += (rq().length ? '<div class="sec-h">Недавние</div><div class="sqex">' + rq().map(function (w) { return '<button data-act="sqex" data-id="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="sec-h">Что можно найти</div><div class="show">' + [['3:16', 'Ссылка на стих', 'сразу откроется в тексте', 'ftext'], ['Никодим', 'Человек', 'карточка и все стихи о нём', 'fperson'], ['Кана', 'Место', 'на карте и в тексте', 'fmap'], ['свет миру', 'Слова из текста', 'все стихи, где они встречаются', 'search'], ['Карта', 'Формат или сборка', 'из Мастерской', 'fws']].map(function (x) { return '<button data-act="sqex" data-id="' + x[0] + '"><i>' + I(x[3], 20, 'currentColor', 1.8) + '</i><span><b>' + x[1] + ' · «' + x[0] + '»</b><span>' + x[2] + '</span></span></button>'; }).join('') + '</div>' +
      '<div class="sec-h">Попробуйте</div>' + tries() + bookPath((ui.bm && ui.bm.ch) || ui.ch, 'Главы книги');
    return '<div class="screen"><div class="scroll">' + body + '<div class="pad-nav"></div></div></div>';
  }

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
    var k = Math.min(2.2, 180 / Math.max(box[1] - box[0], box[3] - box[2], 1)), tx = 196 - (box[0] + box[1]) / 2 * k, ty = 128 - (box[2] + box[3]) / 2 * k, n = ++mapSvgN;
    function d(rings) { return rings.map(function (r) { var o = ''; for (var j = 0; j < r.length; j += 2) o += (j ? 'L' : 'M') + (r[j] * k + tx).toFixed(1) + ' ' + (r[j + 1] * k + ty).toFixed(1); return o + 'Z'; }).join(''); }
    var out = '<svg viewBox="0 0 300 240" aria-hidden="true"><defs><radialGradient id="msg' + n + '" gradientUnits="userSpaceOnUse" cx="190" cy="128" r="165"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="msm' + n + '" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="240"><rect width="300" height="240" fill="url(#msg' + n + ')"/></mask></defs><g mask="url(#msm' + n + ')" stroke-linejoin="round">' +
      '<path d="' + d(C.coast) + '" fill="rgba(10,18,22,.34)" fill-rule="evenodd" stroke="rgba(214,232,236,.55)" stroke-width="1.2"/>';
    Object.keys(C.regions).forEach(function (i) { if (!own[i]) out += '<path d="' + d(C.regions[i]) + '" fill="none" stroke="rgba(232,240,240,.3)" stroke-width="1"/>'; });
    Object.keys(own).forEach(function (i) { out += '<path d="' + d(C.regions[i]) + '" fill="rgba(242,246,248,' + (area ? '.2' : '.1') + ')" fill-rule="evenodd" stroke="rgba(240,248,232,' + (area ? '.92' : '.6') + ')" stroke-width="' + (area ? 2.4 : 1.6) + '"/>'; });
    out += '<path d="' + d(C.lakes) + '" fill="#2f6178" stroke="rgba(190,228,240,.7)" stroke-width="1"/>';
    if (!area) { var x = (c.x * k + tx).toFixed(1), y = (-c.y * k + ty).toFixed(1); out += '<g fill="none" stroke="#C5F45B"><circle cx="' + x + '" cy="' + y + '" r="19" opacity=".35" stroke-width="1.5"/><circle cx="' + x + '" cy="' + y + '" r="12" opacity=".65" stroke-width="1.5"/></g><circle cx="' + x + '" cy="' + y + '" r="6.5" fill="#C5F45B" stroke="#10181B" stroke-width="3"/>'; }
    return out + '</g></svg>';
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
  function openPlace(id, verse, onMap) {
    var e = { name: pName(id) }, b = pBlock(id), pic = b.flatSvg || b.flat;
    var h = pic ? plHead(id, b, '--sheet', verse ? esc(ref(verse)) : '', onMap || isM(id)) : plPlain(id, b, verse ? esc(ref(verse)) : '');
    var canMap = H.on('bsa.map') && !onMap;
    h += '<div class="pbody plbody">' + plDesc(id, b) + plFactsBlock(id, true) + plChronBlock(id, true) + plBible(id, true) +
      '<div class="plact">' + (canMap ? '<button class="btn quiet" data-act="page" data-id="map" data-p="' + esc(id) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button>' : '') + '<button class="btn" data-act="page" data-id="place" data-p="' + esc(id) + '">Подробнее</button></div></div>';
    openSheet(h, { label: e.name, x: 1, cls: pic ? 'hero' : 'hero plm', re: function () { openPlace(id, verse, onMap); } });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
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
  /* ---------- Путеводитель (bsa.research): экспедиция с молодым учёным.
     Перед чтением → остановки в тексте → вопросы → находки главы; вся книга — «Полевой дневник».
     Карточка остановки собрана из того же набора, что и BSA_FACT (знак, тон, сцена, источник). ---------- */
  var GR = 'bsa.research';
  function G() { return H.on(GR); }
  function gz(zone, ctx) { return G() ? H.zone(zone, ctx || {}).filter(function (x) { return x.formatId === GR; }) : []; }
  function gpage(p) { return gz('pages', p || {})[0] || null; }
  function gcmd(name, p) { return BSA.command(GR, name, p || {}); }
  // Маскот — молодой учёный, лоу-поли (нарисован в Codex, исходники design/guide-mascot/v3, сборка work/guide_mascot.py).
  // MASCOT — голова в круге; MPEEK — поза по пояс, «сидит на краю шторки»; MFIG — фигурка в рост.
  var GMA = 'assets/guide/';
  var MPOSE = { calm: 'w6-lean', think: 'w2-think', fact: 'w3-point', joy: 'w5-joy', hello: 'w1-hello', read: 'w4-book' };
  function MASCOT(s) { return '<span class="mascot mhead" style="width:' + s + 'px;height:' + s + 'px"><img src="' + GMA + 'icon-head.webp" alt="" decoding="async"></span>'; }
  function MPEEK(face, cls) { return '<img class="gpk' + (cls ? ' ' + cls : '') + '" src="' + GMA + (MPOSE[face] || MPOSE.calm) + '.webp" alt="" aria-hidden="true" decoding="async">'; }
  // Значки пяти образов: плоское «оригами» — фигура и тень на половине
  var GIMG = {
    drop: ['M60 12 L94 70 C100 92 82 108 60 108 C38 108 20 92 26 70 Z', 'M60 12 L60 108 C38 108 20 92 26 70 Z'],
    bread: ['M14 66 C16 40 38 30 60 30 C82 30 104 40 106 66 L96 92 L24 92 Z', 'M60 30 C38 30 16 40 14 66 L24 92 L60 92 Z'],
    lamp: ['M16 72 L38 60 L80 60 L106 70 L84 94 L40 94 Z M88 58 C104 46 100 32 90 18 C80 34 76 48 88 58 Z', 'M16 72 L38 60 L60 60 L60 94 L40 94 Z'],
    gate: ['M22 106 L22 52 C22 30 39 14 60 14 C81 14 98 30 98 52 L98 106 L76 106 L76 56 C76 46 69 38 60 38 C51 38 44 46 44 56 L44 106 Z', 'M22 106 L22 52 C22 30 39 14 60 14 L60 38 C51 38 44 46 44 56 L44 106 Z'],
    vine: ['M60 12 L84 18 L76 38 L60 32 L44 38 L36 18 Z M45 44 a13 13 0 1 0 .1 0 Z M75 44 a13 13 0 1 0 .1 0 Z M60 64 a13 13 0 1 0 .1 0 Z M60 86 a11 11 0 1 0 .1 0 Z', 'M60 12 L60 32 L44 38 L36 18 Z M45 44 a13 13 0 1 0 .1 0 Z']};
  function GIMGS(form, s) { var d = GIMG[form] || GIMG.drop; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 120" aria-hidden="true"><path d="' + d[0] + '" fill="currentColor" opacity=".62"/><path d="' + d[1] + '" fill="currentColor"/></svg>'; }
  function gref(id) { var p = String(id).split('.'); return p[1] + ':' + p[2]; }
  // Текст реплики: ссылки «4:10» нажимаемы (ui-rules §1)
  function gText(t) {
    if (!t) return ''; var s = esc(t.text || t);
    (t.refs || []).forEach(function (r) { var l = gref(r); s = s.replace(l, '<button class="gref" data-act="g" data-g="ref" data-v="' + r + '">' + l + '</button>'); });
    return lr(s);
  }
  // Знак направления в своём тоне (тон задаёт класс fc-<dir> из карточки факта)
  function gSign(dir, s, cls) { return '<span class="gsg fc-' + dir + (cls ? ' ' + cls : '') + '">' + factIcon(dir, s || 18) + '</span>'; }
  // Шесть направлений: сколько найдено из скольких; которых в главе нет — приглушены
  function gSix(dirs, focus) {
    return '<ul class="gsix" aria-label="Находки по направлениям">' + FDIRS.map(function (d) {
      var x = dirs[d] || { n: 0, m: 0 };
      return '<li class="fc-' + d + (x.m ? '' : ' none') + (x.n ? ' has' : '') + ((focus || []).indexOf(d) >= 0 ? ' focus' : '') + '" aria-label="' + FDIR[d].name + ': ' + x.n + ' из ' + x.m + '">' +
        '<span class="gsg">' + factIcon(d, 20) + '</span><b>' + (x.m ? x.n + '<i>/' + x.m + '</i>' : '<i>—</i>') + '</b><em>' + FDIR[d].short + '</em></li>';
    }).join('') + '</ul>';
  }
  function gImg(n) { var b = H.on('bsa.illustrations') ? ill(n) : null; return b && b.image ? b : null; }
  function gThumb(n, cls) { var b = gImg(n); return '<span class="gpic' + (cls ? ' ' + cls : '') + (b ? '' : ' typo') + '" style="' + tintVars(n) + '">' + (b ? thumbHtml(b.image) : '') + '<b>' + n + '</b></span>'; }
  var GARR = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var GPIN = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.400-6.500 11-6.500 11z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.2" fill="currentColor"/></svg>';
  var GQ = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.200 8.600a3.900 3.900 0 1 1 5.400 3.600c-1.100.500-1.600 1.200-1.600 2.400v.600" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="19.6" r="1.7" fill="currentColor"/></svg>';
  var GOK = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* --- данные: кэш до следующего изменения --- */
  var gPlanCache = null, gMarkCache = {}, gBookCache = {}, gDiaryCache = null;
  function gPlan() { if (!G()) return null; if (!gPlanCache) gPlanCache = gpage({}); return gPlanCache; }
  function gReset() { gPlanCache = null; gMarkCache = {}; gBookCache = {}; gDiaryCache = null; }
  // всё, из чего собраны эти кэши (прогресс, находки, ответы, настройки форматов), живёт в ядре — оно и сообщает об изменениях
  BSA.on('state', gReset);
  // дневник — вся книга целиком: считаем один раз и заранее, в свободную минуту
  function gDiary() { if (!G()) return null; return gDiaryCache || (gDiaryCache = gpage({ page: 'diary' })); }
  var gWarmT = 0;
  function gWarm() {
    clearTimeout(gWarmT);
    if (!G() || gDiaryCache) return;
    gWarmT = setTimeout(function () { (window.requestIdleCallback || setTimeout)(function () { gDiary(); }); }, 1200);
  }
  function gBook(n) { if (!gBookCache[n]) gBookCache[n] = gpage({ page: 'book', chapter: n }); return gBookCache[n]; }
  function gCtx(n) {
    var st = ui.gStep && ui.gStep.ch === n ? ui.gStep : null;
    if (!st) { var p = gPlan(), nx = p && p.next; if (nx && nx.chapterId === 'JHN.' + n) st = { id: nx.stepId, ch: n }; }
    return st ? { chapterId: 'JHN.' + n, mode: 'step', stepId: st.id } : { chapterId: 'JHN.' + n, mode: 'read' };
  }
  function gMarks(n) { var k = n + ':' + JSON.stringify(gCtx(n)); if (!gMarkCache[k]) gMarkCache[k] = gz('reader.gutter', gCtx(n)); return gMarkCache[k]; }
  function gAllMarks(n) { var k = 'all' + n; if (!gMarkCache[k]) gMarkCache[k] = gz('reader.gutter', { chapterId: 'JHN.' + n }); return gMarkCache[k]; }
  function gInline(n) { return gz('reader.inline', gCtx(n)); }
  function gDone(m) { return m.kind === 'question' ? !!m.answered : !!(m.open || H.isOpen('fact', m.id)); }
  function gStop(n, id) { var b = gBook(n); return b ? b.stops.filter(function (s) { return s.id === id; })[0] : null; }
  // Остановки и вопросы главы по порядку стихов — по ним идёт кнопка «Дальше»
  function gChain(n) {
    var b = gBook(n); if (!b) return [];
    return b.stops.map(function (s) { return { k: 'f', id: s.id, v: s.verseId }; }).concat(b.questions.map(function (q) { return { k: 'q', id: q.id, v: q.verseId }; }))
      .sort(function (a, c) { return vOf(a.v) - vOf(c.v) || (a.k === 'q' ? -1 : 1); });
  }

  /* --- значки на полях: знак направления остановки или «?» вопроса (не больше двух у стиха) --- */
  function gmInner(m, vid) {
    if (m.kind === 'question') return '<span class="gmk q' + (m.answered ? ' done' : '') + '">' + GQ + '</span>';
    var s = gStop(chOf(vid), m.id), dir = s ? s.dir : 'word', done = gDone(m);
    return '<span class="gmk fc-' + dir + (done ? ' done' : '') + (s && s.focus && !done ? ' focus' : '') + '">' + factIcon(dir, 16) + (done ? '<i>' + GOK + '</i>' : '') + '</span>';
  }
  function gGutter(v) {
    var n = chOf(v.id), ms = gMarks(n).filter(function (g) { return g.verseId === v.id; }).sort(function (a, b) { return (a.mark.kind === 'question' ? 0 : 1) - (b.mark.kind === 'question' ? 0 : 1); }).slice(0, 2);
    var h = ms.map(function (g) {
      var m = g.mark, on = gOpenNow && gOpenNow.id === m.id, s = m.kind === 'question' ? null : gStop(n, m.id);
      return '<button class="gm g' + (on ? ' on' : '') + '" data-act="g" data-g="' + (m.kind === 'question' ? 'q' : 'f') + '" data-id="' + esc(m.id) + '" data-v="' + v.id + '" aria-label="' +
        (m.kind === 'question' ? 'Вопрос к стиху ' + vOf(v.id) : 'Остановка у стиха ' + vOf(v.id) + (s ? ': ' + FDIR[s.dir].name : '')) + '">' + gmInner(m, v.id) + '</button>';
    }).join('');
    return h ? '<span class="gms">' + h + '</span>' : '';
  }

  /* --- шторка остановки и вопроса: стих остаётся виден над ней, учёный сидит на её краю --- */
  var gOpenNow = null, gPill = null;
  function gMarkBy(id, vid) {
    var f = function (g) { return g.mark.id === id; }, n = chOf(vid), r = gMarks(n).filter(f)[0] || gAllMarks(n).filter(f)[0];
    return r && r.mark;
  }
  function gRestoreVerses() {
    app.querySelectorAll('.v mark.g').forEach(function (m) { var v = m.closest('.v'); if (v) v.querySelector('p').innerHTML = '<sup>' + vOf(v.dataset.vid) + '</sup>' + verseText(VERSE[v.dataset.vid]); });
  }
  function gUnmarkButton(was) {
    var b = was && app.querySelector('.v[data-vid="' + was.vid + '"] .gm.g[data-id="' + was.id + '"]'); if (!b) return null;
    var m = gMarkBy(was.id, was.vid); b.classList.remove('on'); if (m) b.innerHTML = gmInner(m, was.vid);
    return b;
  }
  function gCloseCloud(keep, focus) {
    // шторка уезжает вниз и удаляется; .gone — чтобы новая шторка не путалась со старой, пока та уезжает
    app.querySelectorAll('.gsh:not(.out)').forEach(function (w) { w.classList.add('out'); var g = w.querySelector('.gcl'); if (g) g.classList.add('gone'); setTimeout(function () { w.remove(); }, 260); });
    gRestoreVerses(); gChipUnder(false);
    var was = gOpenNow; if (!keep) gOpenNow = null;
    var b = gUnmarkButton(was); if (b && focus) b.focus({ preventScroll: true });
  }
  function gOpenCloud(kind, id, vid, keepScroll) {
    laterFlush();
    var old = app.querySelector('.gsh:not(.out)'), prev = gOpenNow;
    gPillOff(); app.querySelectorAll('.shint').forEach(function (x) { x.remove(); });
    var m = gMarkBy(id, vid), sc = document.getElementById('rscroll'), row = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!m || !row) return;
    gRestoreVerses(); gOpenNow = null; gUnmarkButton(prev);
    if (kind === 'f' && !m.open && !H.isOpen('fact', id)) { gcmd('openFact', { factId: id }); gReset(); m = gMarkBy(id, vid); m.fresh = true; setTimeout(function () { gRefresh(chOf(vid)); }, 420); }  // находки в конце главы — после выезда шторки
    gOpenNow = { kind: kind, id: id, vid: vid };
    if (m.phrase && (!m.origin || m.origin.verseId === vid)) row.querySelector('p').innerHTML = '<sup>' + vOf(vid) + '</sup>' + verseText(VERSE[vid], m.phrase).replace('<mark class="ask">', '<mark class="ask g">');
    else row.querySelector('p').innerHTML = '<sup>' + vOf(vid) + '</sup><mark class="ask g">' + verseText(VERSE[vid]) + '</mark>';
    var btn = row.querySelector('.gm.g[data-id="' + id + '"]'); if (btn) { btn.classList.add('on'); btn.innerHTML = gmInner(m, vid); }
    var html = kind === 'q' ? gQuestionHtml(m, vid) : gStopHtml(m, vid), label = kind === 'q' ? 'Вопрос к стиху ' + gref(vid) : m.title;
    var w = old, d;
    if (w) {  // уже открыта — меняется только содержимое
      d = w.querySelector('.gcl'); d.innerHTML = html; d.scrollTop = 0;
      if (d.animate && !reduced()) d.firstElementChild.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE_IN });
    } else {
      w = document.createElement('div'); w.className = 'gsh';
      w.innerHTML = '<div class="gcl gsheet" role="dialog" tabindex="-1">' + html + '</div>';
      (app.querySelector('.screen') || app).appendChild(w); d = w.querySelector('.gcl'); gSwipe(d);
    }
    d.setAttribute('aria-label', label); gChipUnder(true);
    if (!keepScroll) gShowVerse(sc, row, w);
    d.focus({ preventScroll: true });
  }
  function gChipUnder(on) { var c = document.getElementById('gchip'); if (c) c.classList.toggle('under', on); }
  // Маскот стоит внутри шторки и не закрывает стихи; поза — по тому, о чём находка
  var GPOSE = { power: 'calm', life: 'fact', faith: 'fact', nature: 'hello', word: 'read', people: 'calm' };
  function gMas(pose, cls) { return '<span class="gmas' + (cls ? ' ' + cls : '') + '">' + MPEEK(pose) + '</span>'; }
  // Открыли остановку или ответили — счётчики чипа и находки в конце главы обновляются на месте
  function gRefresh(n) {
    var b = gBook(n); if (!b) return;
    var f = document.querySelector('#end .gfind'); if (f) f.outerHTML = gFindings(b);
    var cs = document.querySelector('#end .ce-sum'); if (cs) cs.innerHTML = gSum(b);
    var c = document.querySelector('#gchip .gcount'); if (c) c.innerHTML = '<b>' + b.found + '</b>/' + b.total;
    var m = document.querySelector('#gchip .gcmini'); if (m) m.setAttribute('aria-label', 'Путеводитель главы: найдено ' + b.found + ' из ' + b.total);
  }
  // Стих целиком между липкой шапкой и макушкой учёного
  function gShowVerse(sc, row, w) {
    var rt = row.getBoundingClientRect().top - sc.getBoundingClientRect().top, hb = row.offsetHeight;
    var vis = w.offsetTop - sc.offsetTop - 10, top = voicesOn() ? 138 : 104;
    if (rt >= top && rt + hb <= vis) return;
    var want = Math.max(top, Math.min(rt, vis - hb));
    ui.gJump = Date.now() + 1500;
    sc.scrollTo({ top: Math.max(0, sc.scrollTop + rt - want), behavior: reduced() ? 'auto' : 'smooth' });
  }
  function gNavRow(kind, id, vid) {
    var chain = gChain(chOf(vid)), i = -1; chain.forEach(function (x, k) { if (x.id === id) i = k; });
    var same = chain.filter(function (x) { return x.k === kind; }), num = 0; same.forEach(function (x, k) { if (x.id === id) num = k + 1; });
    var nx = chain[i + 1], here = nx && nx.v === vid, ns = here && nx.k === 'f' ? gStop(chOf(vid), nx.id) : null;
    // следующая находка на этом же стихе: вместо номера стиха — её знак и короткое имя
    var to = !here ? 'Дальше · стих ' + (nx ? vOf(nx.v) : '') : 'Ещё здесь · ' + (ns ? factIcon(ns.dir, 16) + FDIR[ns.dir].short : 'вопрос');
    return '<div class="gnav2"><span>' + (kind === 'q' ? 'Вопрос ' : 'Остановка ') + num + ' из ' + same.length + '</span>' +
      (nx ? '<button class="gnext" data-act="g" data-g="next" data-k="' + nx.k + '" data-id="' + esc(nx.id) + '" data-v="' + nx.v + '">' + to + GARR + '</button>' : '<button class="gnext" data-act="g" data-g="toend">Находки главы' + GARR + '</button>') + '</div>';
  }
  function gHead(cls) { return '<button class="gcx" data-act="g" data-g="close" aria-label="Закрыть">' + I('close', 18, 'currentColor', 2.4) + '</button>'; }
  function gQuestionHtml(m, vid) {
    var a = m.answered, ao = a && a.option;
    var h = '<div class="gbody gqs"><span class="gkick">Вопрос к стиху ' + gref(vid) + '</span><div class="gask">' + gMas(a ? 'joy' : 'think') + '<p class="gq">' + esc(m.text) + '</p></div><div class="gopts">' +
      m.options.map(function (o) { return '<button class="gopt' + (ao === o.id ? ' on' : '') + '" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="' + o.id + '" aria-pressed="' + (ao === o.id) + '"><i aria-hidden="true">' + GOK + '</i>' + esc(o.label) + '</button>'; }).join('') +
      (m.own ? '<button class="gopt own' + (ao === 'own' ? ' on' : '') + '" data-act="g" data-g="own"' + (ao === 'own' ? ' hidden' : '') + '>Своими словами</button><div class="gown"' + (ao === 'own' ? '' : ' hidden') + '><textarea rows="3" maxlength="500" placeholder="Твой ответ виден только тебе" aria-label="Ответ своими словами">' + esc(ao === 'own' ? a.text || '' : '') + '</textarea><button class="btn sm quiet" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="own">Сохранить</button></div>' : '') + '</div>';
    if (a) h += '<p class="gsaved" role="status">' + GOK + 'Записано в дневник</p>' + (m.reply ? '<div class="grep"><b>Пометка на полях</b><p>' + gText(m.reply) + '</p></div>' : '');
    return h + '</div>' + gNavRow('q', m.id, vid) + gHead();
  }
  function gStopHtml(m, vid) {
    var n = chOf(vid), s = gStop(n, m.id), dir = s ? s.dir : 'word', d = FDIR[dir], cert = s && fcCert(s);
    var v = 0; if (s) gBook(n).stops.some(function (x) { if (x.id === s.id) return true; if (x.dir === dir) v++; return false; });
    var src = (m.sources || []).filter(function (x) { return x.ref || x.title; });
    return '<div class="gbody fcsheet fc-' + dir + '">' + fcPic(dir, v % 3) + '<div class="fc-b"><div class="fc-h"><span class="fc-mark">' + factIcon(dir, 20) + '</span><span class="fc-dir">' + d.name + '<em>стих ' + gref(m.origin ? m.origin.verseId : vid) + '</em></span>' + gMas(m.fresh ? 'joy' : GPOSE[dir] || 'fact', m.fresh ? 'hop' : '') + '</div>' +
      '<h2 class="fc-t">' + esc(m.title) + '</h2>' + (m.body || []).map(function (p) { return '<p class="fc-s">' + lr(esc(p)) + '</p>'; }).join('') +
      (cert ? '<p class="fc-note"><b>' + cert[0].charAt(0).toUpperCase() + cert[0].slice(1) + '.</b> ' + cert[1] + '</p>' : '') +
      (src.length ? '<details class="gsrc" ontoggle="if(this.open)this.scrollIntoView({block:\'nearest\'})"><summary>Источники · ' + src.length + I('down', 14, 'currentColor', 2.4) + '</summary><div class="fc-sources"><ul>' + src.map(function (x) { return '<li><b>' + esc(x.ref || '') + '</b>' + (x.title ? '<span>' + esc(x.title) + '</span>' : '') + (x.text ? '<blockquote>' + x.text.map(function (t) { return '<p><sup>' + esc(t[0]) + '</sup>' + esc(t[1]) + '</p>'; }).join('') + '</blockquote>' : '') + '</li>'; }).join('') + '</ul></div></details>' : '') +
      (m.event && H.on('bsa.research') ? '<button class="gev" data-act="g" data-g="chron">В хронике: «' + esc(m.event.title) + '»' + I('right', 14, 'currentColor', 2.4) + '</button>' : '') +
      (m.fresh ? '<p class="gsaved" role="status">' + GOK + 'Новая находка записана в дневник</p>' : '') + '</div></div>' + gNavRow('f', m.id, vid) + gHead();
  }
  function gSwipe(d) {
    var y0 = null;
    d.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('.gmas'); if (g) { g.classList.remove('nod', 'hop'); void g.offsetWidth; g.classList.add('nod'); } });
    d.addEventListener('touchstart', function (e) { var b = d.querySelector('.gbody'); y0 = b && b.scrollTop > 0 ? null : e.touches[0].clientY; }, { passive: true });
    d.addEventListener('touchend', function (e) { if (y0 != null && e.changedTouches[0].clientY - y0 > 70) gCloseCloud(); y0 = null; }, { passive: true });
  }
  function gPillOn() { gPillOff(); if (!gOpenNow) return; gPill = gOpenNow; var d = document.createElement('button'); d.className = 'gpill'; d.setAttribute('data-act', 'g'); d.setAttribute('data-g', 'back'); d.innerHTML = MASCOT(26) + 'Вернуться к стиху ' + gref(gPill.vid); (app.querySelector('.screen') || app).appendChild(d); setTimeout(function () { if (d.isConnected) d.remove(); }, 20000); }
  function gPillOff() { var p = app.querySelector('.gpill'); if (p) p.remove(); }
  // Открыть остановку откуда угодно: из «перед чтением», из находок, из дневника
  function gGoto(kind, id, vid) {
    var n = chOf(vid), here = document.getElementById('rscroll') && !ui.stack.length && ui.tab === 'bible' && ui.ch === n && ui.chTab === 'text' && ui.marks;
    closeSheet(true); ui.gIntro[n] = 1;
    var chip = document.getElementById('gchip'); if (chip) chip.classList.add('mini');
    if (here) { gOpenCloud(kind, id, vid); return; }
    if (!ui.marks) { ui.marks = true; saveUi(); }
    goRead(n, vid, 1); setTimeout(function () { gOpenCloud(kind, id, vid); }, 460);
  }

  /* --- «Перед чтением: где мы» --- */
  function gQuiet() { var p = gPlan(); return !!(p && p.settings && p.settings.mascot === 'quiet'); }
  function gChipHtml(n) {
    var b = G() && !gQuiet() && gBook(n); if (!b || !b.total) return '';
    var intro = !ui.gIntro[n];
    return '<div class="gchip cov' + (intro ? '' : ' mini') + '" id="gchip">' +
      '<button class="gcfull" data-act="g" data-g="intro" data-ch="' + n + '">' + MASCOT(40) + '<span class="t"><b>Перед чтением: где мы</b><span>' + esc(b.title) + '</span></span>' + I('up', 18, 'currentColor', 2.4) + '</button>' +
      '<button class="gcmini" data-act="g" data-g="intro" data-ch="' + n + '" aria-label="Путеводитель главы: найдено ' + b.found + ' из ' + b.total + '">' + MASCOT(36) + '<span class="gcount"><b>' + b.found + '</b>/' + b.total + '</span></button></div>';
  }
  function gStopRow(s, extra) {
    return '<li><button class="gstop fc-' + s.dir + '" data-act="g" data-g="goto" data-k="f" data-id="' + esc(s.id) + '" data-v="' + s.verseId + '">' + gSign(s.dir, 20) +
      '<span class="t"><b>' + esc(s.title) + '</b><span>стих ' + gref(s.verseId) + ' · ' + FDIR[s.dir].name + (extra ? ' · <em>' + extra + '</em>' : '') + '</span></span>' + I('right', 16, 'currentColor', 2.4) + '</button></li>';
  }
  function gIntroSheet(n) {
    var b = gBook(n); if (!b) return;
    ui.gIntro[n] = 1; var chip = document.getElementById('gchip'); if (chip) chip.classList.add('mini');
    var p = gPlan() || {}, nx = p.next, away = nx && p.onboarded && +nx.chapterId.split('.')[1] !== n;
    var watch = b.watch.map(function (id) { return b.stops.filter(function (s) { return s.id === id; })[0]; });
    var st = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideStep' && !x.block.offPlan; })[0], hook = st && st.block.hook, hint = st && st.block.hint;
    openSheet('<div class="pad gintro"><header class="gi-h"><div><span class="gkick">Перед чтением: где мы</span><span class="meta">Иоанн ' + n + ' · ' + esc(b.area) + '</span></div>' + MPEEK('hello') + '</header><h2>' + esc(b.title) + '</h2>' +
      '<p class="gwhen">' + GPIN + esc(b.when) + '</p><p class="gctx">' + esc(b.ctx) + '</p><p class="gctxsrc">' + lr(esc(b.ctxSrc)) + '</p>' +
      '<h3>За чем следить</h3><ol class="glist">' + watch.map(function (s) { return gStopRow(s, s.focus ? 'твой интерес' : ''); }).join('') + '</ol>' +
      (hook ? '<p class="ghook"><b>Мысль в дорогу</b>' + esc(hook.text) + '</p>' : '') +
      (hint && H.on(hint.formatId) ? '<button class="grow" data-act="open" data-open="' + esc(hint.open) + '" data-params="' + esc(JSON.stringify(hint.params || {})) + '">' + I(hint.formatId === 'bsa.map' ? 'map' : 'person', 20, 'currentColor', 1.8) + '<span>' + esc(hint.text) + '</span>' + I('right', 16, 'currentColor', 2.4) + '</button>' : '') +
      (away ? '<button class="grow" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">' + I('book', 20, 'currentColor', 1.8) + '<span>По плану ты на ' + esc(nx.label) + '</span>' + I('right', 16, 'currentColor', 2.4) + '</button>' : '') +
      '<div class="gacts"><button class="btn w" data-act="g" data-g="gostart">Читать главу</button><button class="glink" data-act="g" data-g="plan">Полевой дневник</button></div></div>', { label: 'Перед чтением: где мы' });
    if (hint) gcmd('seen', { kind: 'hint', id: hint.formatId });
  }

  /* --- конец шага плана: короткая плашка снизу --- */
  function gStepEnd(n) {
    var sm = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0]; if (!sm) return;
    var b = sm.block; if (ui.gShown[b.stepId]) return; ui.gShown[b.stepId] = 1;
    gcmd('stepDone', { stepId: b.stepId }); gReset();
    hintAdd(function () { gPlaque(b); return true; });
  }
  function gCnt() { var r = H.readCount(); return 'Прочитано ' + r + ' из ' + LAST + ' ' + plural(LAST, 'главы', 'глав', 'глав') + ' · осталось ' + (LAST - r); }
  function gPlaque(b) {
    var o = app.querySelector('.gpq'); if (o) o.remove(); var c = document.getElementById('gchip'); if (c) c.remove();
    var nx = b.next, d = document.createElement('div'); d.className = 'gpq'; d.setAttribute('role', 'status');
    var cur = ((b.chapter || {}).events || []).filter(function (e) { return e.state === 'current'; })[0];
    d.innerHTML = MASCOT(36) + '<span class="t"><b>' + (b.finale ? 'Книга прочитана до конца' : 'Пройдено' + (cur ? ': ' + esc(cur.title) : '')) + '</b><span>' + (b.image ? 'Новое место образа «' + esc(b.image.title) + '»' : nx ? 'Дальше: ' + esc(nx.title || nx.label) : gCnt()) + '</span></span>' +
      (b.finale ? '<button class="gl" data-act="g" data-g="scene" data-id="finale">Оглянуться</button>' : nx ? '<button class="gl" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">Дальше</button>' : '') +
      '<button class="gx" data-act="g" data-g="pqclose" aria-label="Закрыть">' + I('close', 18, 'currentColor', 2.4) + '</button>';
    var y0 = 0; d.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    d.addEventListener('touchend', function (e) { if (e.changedTouches[0].clientY - y0 > 36) d.remove(); }, { passive: true });
    (app.querySelector('.screen') || app).appendChild(d); pqEnd();
  }
  // у конца главы плашка не закрывает находки, «дверь» и «Читать главу N»
  function pqEnd() {
    if (later) return;
    var sc = document.getElementById('rscroll'), end = document.getElementById('end'); if (!sc || !end) return;
    var atEnd = sc.scrollTop + sc.clientHeight > end.offsetTop + 80;
    var q = app.querySelector('.gpq'), c = document.getElementById('gchip');
    if (q) q.classList.toggle('off', atEnd);
    if (c) c.classList.toggle('away', atEnd);
  }
  // Читалка: чип появляется вместе с текстом и сам сжимается в кружок, когда читатель пошёл дальше
  function gWireReader() {
    var sc = document.getElementById('rscroll'); if (!sc || !G() || ui.chTab !== 'text') return;
    gWarm();
    var n = ui.ch, ctx = gCtx(n), shownAt = null;
    var inl = gInline(n), st = inl.filter(function (x) { return (x.block || {}).type === 'guideStep' && !x.block.offPlan; })[0], sm = inl.filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0];
    function reached(vid) { var r = sc.querySelector('.v[data-vid="' + vid + '"]'); if (!r || later) return false; return r.getBoundingClientRect().bottom < sc.getBoundingClientRect().top + sc.clientHeight * .5; }
    function chipState() {
      var c = document.getElementById('gchip'); if (!c) return;
      var cov = sc.scrollTop < 240; c.classList.toggle('cov', cov);
      if (cov) return;
      if (shownAt == null) shownAt = sc.scrollTop;
      else if (Math.abs(sc.scrollTop - shownAt) > 320 && !c.classList.contains('mini')) { c.classList.add('mini'); ui.gIntro[n] = 1; }
    }
    chipState(); pqEnd(); laterThen(pqEnd);
    sc.addEventListener('scroll', function () {
      chipState(); if (hintQ.length) hintPump();
      pqEnd();
      if (ctx.mode === 'step' && st && sm && Date.now() > (ui.gJump || 0) && reached(sm.after)) gStepEnd(n);
      if (gPill && Math.abs(sc.scrollTop - (gPill.y || (gPill.y = sc.scrollTop))) > 1400) { gPillOff(); gPill = null; }
    }, { passive: true });
  }

  /* --- находки главы: общий блок для конца главы и дневника --- */
  function gFactObj(s) {
    var hist = s.sources.some(function (x) { return x.external; });
    return { title: s.title, short: s.short, body: null, dir: s.dir, certainty: s.certainty, src: hist ? 'history' : 'scripture', verseId: s.origin, sources: s.sources };
  }
  // пока ничего не открыто — не «0», а сколько ждёт в тексте
  function gTally(found, total, where) {
    return '<p class="gtally"><b>' + (found || total) + '</b><span>' + (found ? 'из ' + total + ' ' + plural(total, 'находки', 'находок', 'находок') + ' ' + where : plural(total, 'находка ждёт', 'находки ждут', 'находок ждут') + ' в тексте') + '</span></p>';
  }
  function gFindings(b) {
    var open = b.stops.filter(function (s) { return s.open; }), shut = b.stops.filter(function (s) { return !s.open; });
    var ans = b.questions.filter(function (q) { return q.answered; }).length;
    var h = '<div class="gfind">' + gTally(b.found, b.total, 'главы') + gSix(b.dirs);
    if (open.length) h += '<div class="gfl">' + factList(open.map(function (s) {
      var f = gFactObj(s), full = gAllMarks(b.n).filter(function (g) { return g.mark.id === s.id; })[0];
      f.body = full ? full.mark.body : [s.short]; return f;
    }), { size: 'row' }) + '</div>';
    // две находки на одном стихе подписываем направлением, а если и оно одно — названием
    var twins = {}; shut.forEach(function (s) { twins[s.verseId] = (twins[s.verseId] || 0) + 1; twins[s.verseId + s.dir] = (twins[s.verseId + s.dir] || 0) + 1; });
    if (shut.length) h += '<h3>' + (open.length ? 'Ещё не открыты' : 'Ждут в тексте') + '</h3><p class="ghint">Нажмите — окажетесь у нужного стиха.</p><ul class="gmiss">' + shut.map(function (s) {
      var two = twins[s.verseId] > 1;
      var name = twins[s.verseId + s.dir] > 1 && s.title ? s.title : FDIR[s.dir].short;
      return '<li' + (two ? ' class="gtwin"' : '') + '><button class="fc-' + s.dir + '" data-act="g" data-g="goto" data-k="f" data-id="' + esc(s.id) + '" data-v="' + s.verseId + '" aria-label="Стих ' + gref(s.verseId) + ': ' + FDIR[s.dir].name + '">' + factIcon(s.dir, 18) + '<b>' + gref(s.verseId) + '</b>' + (two ? '<em>' + esc(name) + '</em>' : '') + '</button></li>';
    }).join('') + '</ul>';
    if (b.questions.length) h += '<h3>Вопросы · ' + ans + ' из ' + b.questions.length + '</h3><ul class="gqlist">' + b.questions.map(function (q) {
      var a = q.answered, t = a ? (a.option === 'own' ? a.text : a.label) : '';
      return '<li><button data-act="g" data-g="goto" data-k="q" data-id="' + esc(q.id) + '" data-v="' + q.verseId + '"><span class="gmk q' + (a ? ' done' : '') + '">' + (a ? GOK : GQ) + '</span><span class="t"><b>' + esc(q.text) + '</b><span>' + (a ? '«' + esc(t) + '»' : 'стих ' + gref(q.verseId) + ' · ждёт вашего ответа') + '</span></span></button></li>';
    }).join('') + '</ul>';
    return h + '</div>';
  }
  function gEvening(b) {
    var a = b.evening.answer;
    return '<div class="geve"><span class="gkick">Вопрос на вечер</span><p class="gq">' + esc(b.evening.text) + '</p><textarea rows="3" maxlength="500" placeholder="Можно записать здесь — видно только тебе" aria-label="Вопрос на вечер">' + esc(a) + '</textarea>' +
      '<div class="geve-r"><span class="gsaved" role="status">' + (a ? GOK + 'Записано в дневник' : '') + '</span><button class="btn sm quiet" data-act="g" data-g="evsave" data-ch="' + b.n + '">Сохранить</button></div></div>';
  }
  function gImagesHere(b) {
    if (!b.images.length) return '';
    return '<div class="gimhere">' + b.images.map(function (t) {
      return '<button class="grow" data-act="g" data-g="image" data-id="' + t.id + '"><span class="gim-i">' + GIMGS(t.form, 20) + '</span><span>Образ «' + esc(t.title) + '» здесь: ' + t.refs.slice(0, 4).map(gref).join(', ') + (t.refs.length > 4 ? ' …' : '') + '</span>' + I('right', 16, 'currentColor', 2.4) + '</button>';
    }).join('') + '</div>';
  }
  // один вопрос к концу главы: «на вечер»; поле раскрывается по желанию
  function gAsk(b) {
    var a = b.evening.answer;
    return '<div class="geve ce-q"><header><p class="gq">' + esc(b.evening.text) + '</p>' + MPEEK(a ? 'joy' : 'think', 'ceq') + '</header>' +
      (a ? '' : '<button class="ce-write" data-act="g" data-g="evopen">Записать ответ</button>') +
      '<div class="ce-pad"' + (a ? '' : ' hidden') + '><textarea rows="3" maxlength="500" placeholder="Видно только тебе" aria-label="' + esc(b.evening.text) + '">' + esc(a) + '</textarea>' +
      '<div class="geve-r"><span class="gsaved" role="status">' + (a ? GOK + 'Записано в дневник' : '') + '</span><button class="btn sm quiet" data-act="g" data-g="evsave" data-ch="' + b.n + '">Сохранить</button></div></div></div>';
  }
  function gSum(b) {
    return '<span class="ce-dirs" aria-hidden="true">' + FDIRS.filter(function (k) { return b.dirs[k] && b.dirs[k].m; }).map(function (k) { return '<i class="fc-' + k + (b.dirs[k].n ? ' has' : '') + '">' + factIcon(k, 14) + '</i>'; }).join('') + '</span>' +
      '<span class="ce-n">Найдено ' + b.found + ' из ' + b.total + '</span>';
  }
  function gEnd(n) {
    var f = gz('chapter.footer', gCtx(n)).filter(function (x) { return (x.block || {}).type === 'guidePath'; })[0]; if (!f) return '';
    var b = f.block.book, read = H.isRead(n);
    return '<section class="gend chend" id="end"><header class="ce-h"><span class="ok' + (read ? ' on' : '') + '">' + I('check', 18, 'currentColor', 2.6) + '</span><h2 data-done="Глава ' + n + ' прочитана">' + (read ? 'Глава ' + n + ' прочитана' : 'Конец главы ' + n) + '</h2></header>' +
      (n === LAST ? '' : lastLine(n)) + gAsk(b) +
      '<details class="ce-more"><summary><span class="ce-t"><b>Находки главы</b><span class="ce-sum">' + gSum(b) + '</span></span>' + I('down', 16, 'currentColor', 2.4) + '</summary><div class="ce-deep">' +
      gFindings(b) + gImagesHere(b) + meetBtn(n) +
      (n === LAST ? '<button class="btn w quiet" data-act="g" data-g="scene" data-id="finale">Оглянуться на книгу</button>' : '') +
      '<button class="gto" data-act="g" data-g="plan">Открыть полевой дневник' + GARR + '</button></div></details></section>';
  }
  // шторка главы из дневника
  function gChapterSheet(n) {
    var b = gBook(n); if (!b) return; var art = gImg(n);
    openSheet('<div class="gchs" style="' + tintVars(n) + '"><div class="gchs-h' + (art ? '' : ' typo') + '">' + (art ? '<img decoding="async" src="' + art.image + '" alt=""' + coverAttrs(art) + '>' : '') + '<span class="shade"></span><div><b class="gnum">' + n + '</b><h2>' + esc(b.title) + '</h2><span>' + esc(b.when) + '</span></div></div>' +
      '<div class="pad"><p class="gctx">' + esc(b.ctx) + '</p><p class="gctxsrc">' + lr(esc(b.ctxSrc)) + '</p>' + gFindings(b) + gEvening(b) + gImagesHere(b) +
      '<button class="btn w" data-act="read" data-ch="' + n + '">' + (b.read ? 'Перечитать' : 'Читать') + ' главу ' + n + '</button></div></div>', { label: 'Глава ' + n + ': ' + b.title, cls: 'hero', re: function () { gChapterSheet(n); } });
  }
  // образ: линия мест через всю книгу
  function gImageSheet(id) {
    var d = gDiary(); if (!d) return;
    var t = d.images.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    var prev = 0;
    openSheet('<div class="pad gims"><header><span class="gim-big">' + GIMGS(t.form, 44) + '</span><div><span class="gkick">Образ ' + t.n + ' из ' + d.images.length + '</span><h2>' + esc(t.title) + '</h2><span class="meta">встретилось ' + t.met + ' из ' + t.total + ' мест</span></div></header>' +
      '<h3>Из быта того времени</h3><p class="gctx">' + lr(esc(t.about)) + '</p>' +
      '<h3>Линия по книге</h3><ol class="gline">' + t.places.map(function (p) {
        var first = p.chapter !== prev; prev = p.chapter;
        return '<li class="' + (p.met ? 'met' : '') + '"><button data-act="goverse" data-id="' + p.ref + '"><b>' + gref(p.ref) + '</b>' + (p.met ? '<span>' + esc(p.text) + '</span>' : '<span>' + (first ? 'Глава ' + p.chapter + ' · ' + esc(chName(p.chapter)) : 'впереди') + '</span>') + '</button></li>';
      }).join('') + '</ol><p class="ghook"><b>Вопрос к образу</b>' + esc(t.question) + '</p></div>', { label: 'Образ: ' + t.title, re: function () { gImageSheet(id); } });
  }

  /* --- Полевой дневник --- */
  function gMenuBtn() { return '<button class="glass" data-act="g" data-g="menu" aria-label="Ещё"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg></button>'; }
  function gPage(cls, body, right) {
    return '<div class="screen ' + cls + '"><div class="scroll">' + body + '<div class="pad-nav"></div></div><div class="ptop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="ptt"></span>' + (right || '') + '</div></div>';
  }
  function gHero(d) {
    if (d.finished) {
      return '<article class="ghero end"><div class="ghero-art typo" style="' + tintVars(21) + '">' + MPEEK('joy') + '</div><div class="ghero-b"><h2>Книга пройдена</h2><p class="meta">Все главы позади — можно оглянуться.</p><button class="btn w" data-act="g" data-g="scene" data-id="finale">Оглянуться на книгу</button></div></article>';
    }
    var n = d.current || 1, c = d.chapters[n - 1], art = gImg(n), nx = d.next;
    return '<article class="ghero" style="' + tintVars(n) + '"><button class="ghero-art' + (art ? '' : ' typo') + '" data-act="g" data-g="chapter" data-id="' + n + '" aria-label="Записи главы ' + n + ': ' + esc(c.title) + '">' + (art ? '<img decoding="async" src="' + art.image + '" alt=""' + coverAttrs(art) + '>' : '') + '<span class="shade"></span>' +
      '<span class="ghero-t"><b class="gnum">' + n + '</b><span class="gname">' + hyName(c.title).replace(/ (и|а|в|о|у|с|к) /g, ' $1&nbsp;') + '</span><span class="gwh">' + esc(c.when) + '</span></span></button>' +
      '<div class="ghero-b">' + gSix(c.dirs, d.focus) + (nx ? '<button class="btn w" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">' + esc(nx.cta) + ' · ~' + nx.minutes + ' мин' + GARR + '</button><p class="gnxt">' + esc(nx.label) + (nx.title !== nx.label ? ' · ' + esc(nx.title) : '') + '</p>' : '') + '</div></article>';
  }
  function gChapRow(c, d) {
    var note = d.notes.filter(function (x) { return x.chapter === c.n; })[0];
    return '<li><button class="gch' + (c.n === d.current ? ' cur' : '') + (c.read ? ' read' : '') + '" data-act="g" data-g="chapter" data-id="' + c.n + '">' + gThumb(c.n) +
      '<span class="t"><b>' + hyName(c.title) + '</b><span class="gwh">' + esc(c.when) + '</span><span class="gmini" aria-label="Находки: ' + c.found + ' из ' + c.total + '">' +
      FDIRS.filter(function (k) { return c.dirs[k]; }).map(function (k) { return '<i class="fc-' + k + (c.dirs[k].n ? ' has' : '') + '">' + factIcon(k, 15) + '</i>'; }).join('') +
      '<em>' + c.found + ' из ' + c.total + '</em></span>' + (note ? '<q>' + esc(note.answer) + '</q>' : '') + '</span></button></li>';
  }
  function gNoteHtml(x) {
    return '<li><button data-act="' + (x.verseId ? 'goverse" data-id="' + x.verseId : 'g" data-g="chapter" data-id="' + x.chapter) + '"><span class="gkick">' + (x.evening ? 'Вопрос на вечер · глава ' + x.chapter : 'Ин ' + gref(x.verseId)) + '</span><b>' + esc(x.question) + '</b><q>' + esc(x.answer) + '</q></button></li>';
  }
  function pageDiary() {
    var d = gDiary(); if (!d) return titled('Путеводитель', '<div class="empty">Включи формат «Путеводитель» в Мастерской</div>');
    var seenImg = (gPlan() || {}).pendingImages || [], fresh = {}; seenImg.forEach(function (x) { fresh[x.id] = 1; });
    var h = '<header class="gdh"><h1>Полевой дневник</h1><p>Евангелие от Иоанна · прочитано ' + d.read + ' из ' + LAST + '</p>' +
      '<div class="gseg" role="img" aria-label="Прочитано ' + d.read + ' из ' + LAST + ' ' + plural(LAST, 'главы', 'глав', 'глав') + '">' + d.chapters.map(function (c) { return '<i class="' + (c.read ? 'on' : c.n === d.current ? 'now' : '') + '"></i>'; }).join('') + '</div></header>';
    h += gHero(d);
    h += '<section class="gsec"><div class="gsh2"><h2>Пять образов</h2><span>' + d.images.reduce(function (a, t) { return a + t.met; }, 0) + ' из ' + d.images.reduce(function (a, t) { return a + t.total; }, 0) + ' мест</span></div><ul class="gimrow">' + d.images.map(function (t) {
      return '<li><button class="' + (t.met ? 'met' : '') + '" data-act="g" data-g="image" data-id="' + t.id + '" aria-label="Образ «' + esc(t.title) + '»: ' + t.met + ' из ' + t.total + ' мест' + (fresh[t.id] ? ', новое' : '') + '"><span class="gim-r" style="--p:' + Math.round(100 * t.met / t.total) + '">' + GIMGS(t.form, 26) + (fresh[t.id] ? '<em></em>' : '') + '</span><b>' + esc(t.title === 'Пастух и дверь' ? 'Пастух' : t.title) + '</b><span>' + t.met + ' из ' + t.total + '</span></button></li>';
    }).join('') + '</ul></section>';
    h += '<section class="gsec"><div class="gsh2"><h2>Раскоп</h2><span>' + d.found + ' из ' + d.total + ' находок</span></div>' + d.areas.map(function (a) {
      return '<h3 class="garea">' + esc(a.title) + '<span>главы ' + a.from + '–' + a.to + '</span></h3><ul class="gchl">' + d.chapters.slice(a.from - 1, a.to).map(function (c) { return gChapRow(c, d); }).join('') + '</ul>';
    }).join('') + '</section>';
    var notes = d.notes.slice().reverse(), all = ui.gNotesAll || notes.length <= 4;
    h += '<section class="gsec"><div class="gsh2"><h2>Мои записи</h2><span>' + notes.length + '</span></div>' + (notes.length ? '<ul class="gnotes">' + (all ? notes : notes.slice(0, 4)).map(gNoteHtml).join('') + '</ul>' + (all ? '' : '<button class="gto" data-act="g" data-g="notesall">Показать все записи · ' + notes.length + GARR + '</button>') :
      '<div class="gempty2">' + MPEEK('think') + '<p>Пока пусто. Ответы на вопросы у стихов и на «вопрос на вечер» соберутся здесь.</p></div>') + '</section>';
    h += '<section class="gsec gends">' + (d.finished ? '' : '<button class="grow" data-act="g" data-g="scene" data-id="finale">' + I('book', 20, 'currentColor', 1.8) + '<span>Оглянуться на книгу</span>' + I('right', 16, 'currentColor', 2.4) + '</button>') +
      '<button class="grow" data-act="g" data-g="chron">' + I('fchrono', 20, 'currentColor', 1.8) + '<span>Хроника событий</span>' + I('right', 16, 'currentColor', 2.4) + '</button></section>';
    return gPage('gdiary', h, gMenuBtn());
  }
  function pageGuide(prm) {
    prm = prm || {};
    if (prm.page === 'chronicle') return pageGChron();
    if (prm.page === 'scene') return pageGScene(prm.scene || 'onboard');
    var p = gPlan(); if (!p) return titled('Путеводитель', '<div class="empty">Включи формат «Путеводитель» в Мастерской</div>');
    if (!p.onboarded && !p.started) return pageGScene('onboard');  // знакомство — только пока Путеводитель не начат
    return pageDiary();
  }
  // Новое место образа отмечено точкой в дневнике — без всплывающих окон поверх
  function gAfterPlan() {
    var p = gPlan(); if (!p || !(p.pendingImages || []).length) return;
    p.pendingImages.forEach(function (t) { gcmd('seen', { kind: 'scene', id: t.id }); }); gReset();
  }

  /* --- Хроника: ответы скрыты, только найденные факты --- */
  function pageGChron() {
    var c = gpage({ page: 'chronicle' }); if (!c) return titled('Хроника', '');
    var chs = c.chapters || [], evn = chs.reduce(function (x, ch) { return x + ch.events.length; }, 0);
    var body = '<header class="gdh gchrh"><div><h1>Хроника</h1><p>' + (chs.length ? chs.length + ' ' + plural(chs.length, 'глава', 'главы', 'глав') + ' · ' + evn + ' ' + plural(evn, 'событие', 'события', 'событий') + ', от последних к первым' : 'События пройденных шагов') + '</p></div>' + (chs.length ? gMas('read') : '') + '</header>';
    if (!chs.length) body += '<div class="gempty2">' + MPEEK('read') + '<p>Здесь появятся события, когда пройдёшь первый шаг.</p></div>';
    body += '<div class="grail chron">' + chs.map(function (ch) {
      var art = gImg(ch.chapter);
      return '<button class="gchap' + (art ? ' art' : '') + '" data-act="g" data-g="chapter" data-id="' + ch.chapter + '"' + (art ? '' : ' style="' + tintVars(ch.chapter) + '"') + '>' + (art ? '<img loading="lazy" decoding="async" data-inset="0,.34" src="' + esc(art.image) + '" alt="">' : '') +
        '<span><i>' + ch.chapter + '</i><b>' + esc(ch.title || 'Глава ' + ch.chapter) + '</b></span></button>' + ch.events.map(function (e) {
        var ppl = H.on('bsa.dossier') ? (e.people || []).filter(function (p) { return ent(p).type === 'person'; }) : [];
        return '<div class="gnode done"><span class="gdot">' + I('check', 11, 'currentColor', 3.4) + '</span><span class="x"><b>' + esc(e.title) + '</b><span class="meta">' + esc(e.label) + (e.place && H.on('bsa.map') ? ' · ' + esc(ent(e.place).name) : '') + '</span>' +
          (e.thought ? '<p class="gcth">' + lr(esc(e.thought.text || e.thought)) + '</p>' : '') +
          (e.answer ? '<button class="gansb" data-act="g" data-g="ansshow">Твой ответ · показать</button><span class="gansv" hidden>«' + esc(e.answer.text || e.answer.label) + '»</span>' : '') +
          ((e.facts || []).length ? '<span class="gfcs">' + e.facts.map(function (f) { return '<button class="gfc" data-act="g" data-g="factsheet" data-id="' + esc(f.factId) + '" data-v="' + f.ref + '">' + esc(f.title) + '</button>'; }).join('') + '</span>' : '') +
          (ppl.length ? '<span class="stack sm">' + ppl.slice(0, 4).map(function (p) { return avatarOf(p, 's28'); }).join('') + '</span>' : '') + '</span></div>';
      }).join('');
    }).join('') + '</div>';
    return gPage('gdiary', body, gMenuBtn());
  }
  function gFactSheet(fid, vid) {
    var n = chOf(vid), s = gStop(n, fid), m = gMarkBy(fid, (s && s.verseId) || vid); if (!s || !m) return;
    var f = gFactObj(s); f.body = m.body; openFactSheet(f);
  }

  /* --- Знакомство и «Оглянуться на книгу» --- */
  function pageGScene(scene) {
    var s = gpage({ page: 'scene', scene: scene }); if (!s) return titled('Путеводитель', '');
    if (scene === 'onboard') {
      var o = ui.gOnb || (ui.gOnb = { i: 0, a: {} }), q = s.questions[o.i], pk = o.a[q.key] || [], lit = {};
      q.cards.forEach(function (c) { if (pk.indexOf(c.id) >= 0) (c.dirs || []).forEach(function (d) { lit[d] = 1; }); });
      var last = pk[pk.length - 1];
      return '<div class="screen gscene gonb"><div class="scroll gsc">' +
        '<div class="gstagem">' + MPEEK(last ? 'joy' : 'hello', 'big') + '</div>' +
        '<div class="gsay"><h1>' + esc(q.question) + '</h1><p aria-live="polite">' + esc(last ? q.reply[last] : 'Я пойду с тобой по Евангелию от Иоанна. Выбери, что замечать первым.') + '</p></div>' +
        '<div class="gcards">' + q.cards.map(function (c) { var on = pk.indexOf(c.id) >= 0; return '<button class="gcardo' + (on ? ' on' : '') + '" data-act="g" data-g="onbpick" data-id="' + esc(c.id) + '" aria-pressed="' + on + '"><span class="t"><b>' + esc(c.label) + '</b><span class="gsgs">' + (c.dirs || []).map(function (d) { return gSign(d, 15); }).join('') + '</span></span><i aria-hidden="true">' + GOK + '</i></button>'; }).join('') + '</div>' +
        '<p class="glit-l">' + (pk.length ? 'Эти знаки выйдут вперёд в главах' : 'Шесть направлений находок') + '</p><ul class="glit' + (pk.length ? '' : ' all') + '">' + FDIRS.map(function (d) { return '<li class="fc-' + d + (lit[d] ? ' on' : '') + '">' + factIcon(d, 20) + '<em>' + FDIR[d].short + '</em></li>'; }).join('') + '</ul></div>' +
        '<div class="ptop"><button class="glass" data-act="g" data-g="onbback" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="ptt"></span><button class="glink" data-act="g" data-g="onbskip">Пропустить</button></div>' +
        '<div class="gbtm"><button class="btn w"' + (pk.length ? '' : ' disabled') + ' data-act="g" data-g="onbnext">' + (pk.length ? 'Начать экспедицию' : 'Выбери, что интересно') + '</button></div></div>';
    }
    if (scene === 'finale' || scene === 'after') return pageFinale(s);
    return titled('Путеводитель', '');
  }
  function pageFinale(s) {
    var sq = s.questions[0], aq = s.questions[1], d = gDiary(), notes = d.notes;
    var h = '<header class="gfh">' + MPEEK('read') + '<h1>' + esc(s.title) + '</h1><p>' + esc(d.read >= LAST ? s.text.text : 'Прочитано ' + d.read + ' из ' + LAST + ' ' + plural(LAST, 'главы', 'глав', 'глав') + '. Вот что уже собрано.') + '</p></header>';
    h += '<div class="gspread"><section class="gleaf"><h2>Находки</h2>' + gTally(d.found, d.total, 'по всей книге') + '<ul class="gbars">' + FDIRS.map(function (k) {
      var x = d.dirs[k] || { n: 0, m: 0 };
      return '<li class="fc-' + k + '">' + gSign(k, 18) + '<span>' + FDIR[k].name + '</span><i><u style="transform:scaleX(' + (x.m ? x.n / x.m : 0).toFixed(3) + ')"></u></i><b>' + x.n + '</b></li>';
    }).join('') + '</ul><ul class="gimrow sm">' + d.images.map(function (t) {
      return '<li><button class="' + (t.met ? 'met' : '') + '" data-act="g" data-g="image" data-id="' + t.id + '" aria-label="Образ «' + esc(t.title) + '»: ' + t.met + ' из ' + t.total + '"><span class="gim-r" style="--p:' + Math.round(100 * t.met / t.total) + '">' + GIMGS(t.form, 22) + '</span><span>' + t.met + '/' + t.total + '</span></button></li>';
    }).join('') + '</ul></section>';
    h += '<section class="gleaf"><h2>Твои записи</h2>' + (notes.length ? '<ul class="gnotes">' + notes.slice(-3).reverse().map(gNoteHtml).join('') + '</ul>' + (notes.length > 3 ? '<button class="gto" data-act="g" data-g="plan">Все записи · ' + notes.length + GARR + '</button>' : '') : '<p class="gctx">Здесь соберутся ответы, которые ты запишешь по ходу чтения.</p>') + '</section></div>';
    // сцены сгруппированы по главам: картинка главы одна и целиком, поэтому лица в ней не режутся
    if (sq.options.length) {
      var byCh = [], at = {};
      sq.options.forEach(function (o) { if (!at[o.chapter]) byCh.push(at[o.chapter] = { n: o.chapter, list: [] }); at[o.chapter].list.push(o); });
      h += '<h2 class="gfq" id="gfq1">' + esc(sq.question) + '</h2><div class="gscenes gfsc" role="group" aria-labelledby="gfq1">' + byCh.map(function (c) {
        var art = gImg(c.n), cur = c.list.filter(function (o) { return o.id === sq.chosen; })[0];
        return '<section class="gchs' + (cur ? ' cur' : '') + '" aria-label="Глава ' + c.n + '"><div class="gqpic' + (art ? '' : ' flat') + '" style="' + tintVars(c.n) + '">' +
          (art ? '<img loading="lazy" decoding="async" data-inset="0,.4" src="' + esc(art.image) + '" alt="">' : '') +
          '<span><i>' + c.n + '</i><q>' + esc((cur || c.list[0]).quote) + '</q></span></div>' + c.list.map(function (o) {
            var on = sq.chosen === o.id;
            return '<button class="gmco' + (on ? ' on' : '') + '" data-act="g" data-g="finscene" data-id="' + esc(o.id) + '" data-q="' + esc(o.quote) + '" aria-pressed="' + on + '"><i aria-hidden="true">' + GOK + '</i><span><b>' + esc(o.title) + '</b><span>' + esc(o.label) + '</span></span></button>';
          }).join('') + '</section>';
      }).join('') + '</div>';
      requestAnimationFrame(function () { var c = app.querySelector('.gchs.cur'); if (c) c.parentNode.scrollLeft = c.offsetLeft - c.parentNode.offsetLeft - 16; });
    }
    h += '<h2 class="gfq">' + esc(aq.question) + '</h2><div class="gown gfown"><textarea id="gfinq" rows="3" maxlength="500" placeholder="Можно записать здесь — видно только тебе" aria-label="' + esc(aq.question) + '">' + esc(aq.value) + '</textarea><button class="btn sm quiet" data-act="g" data-g="finsave">Сохранить</button></div>';
    var main = s.actions[0], icons = { map: 'map', persons: 'person', chronicle: 'fchrono' };
    h += '<div class="gfacts"><button class="btn w gmain" data-act="open" data-open="' + esc(main.open) + '" data-params="' + esc(JSON.stringify(main.params || {})) + '">' + esc(main.label) + '</button>' +
      s.actions.slice(1).map(function (a) { return '<button class="grow" data-act="open" data-open="' + esc(a.open) + '" data-params="' + esc(JSON.stringify(a.params || {})) + '">' + I(icons[a.id] || 'book', 20, 'currentColor', 1.8) + '<span>' + esc(a.label) + '</span>' + I('right', 16, 'currentColor', 2.4) + '</button>'; }).join('') + '</div>';
    return gPage('gscene gfinp', '<div class="gfin">' + h + '</div>');
  }
  function gMenu() {
    var p = gPlan() || {}, th = p.themes || {};
    openSheet('<div class="pad gmenu"><h2>Путеводитель</h2><h3>Тема вопросов у стихов</h3>' + ((p.likes || []).length > 1 ? '<p class="meta">Выбрано: ' + esc(p.likes.map(function (k) { return th[k]; }).join(' · ')) + '. Вопросы подбираются по первой теме.</p>' : '') + '<div class="chips">' + Object.keys(th).map(function (k) { return '<button class="tag' + (p.theme && p.theme.id === k ? ' on' : '') + '" data-act="g" data-g="theme" data-id="' + k + '" aria-pressed="' + !!(p.theme && p.theme.id === k) + '">' + esc(th[k]) + '</button>'; }).join('') + '</div>' +
      '<button class="setrow" data-act="g" data-g="clear">Удалить мои ответы</button><button class="setrow" data-act="g" data-g="restart">Начать экспедицию заново</button>' + (p.draft ? '<p class="meta">Тексты путеводителя — черновик, они ещё проверяются.</p>' : '') + '</div>', { label: 'Путеводитель' });
  }
  function gRerender() { var sc = app.querySelector('.screen > .scroll'), y = sc ? sc.scrollTop : 0; render(); var s2 = app.querySelector('.screen > .scroll'); if (s2) s2.scrollTop = y; }
  function guideAct(g, t) {
    var id = t.dataset.id;
    switch (g) {
      case 'q': case 'f': if (gOpenNow && gOpenNow.id === id) gCloseCloud(false, true); else gOpenCloud(g, id, t.dataset.v); break;
      case 'next': gOpenCloud(t.dataset.k, id, t.dataset.v); break;
      case 'toend': gCloseCloud(); var se = document.getElementById('rscroll'), en = document.getElementById('end'); if (se && en) { ui.gJump = Date.now() + 1500; se.scrollTo({ top: se.scrollTop + en.getBoundingClientRect().top - se.getBoundingClientRect().top - 100, behavior: reduced() ? 'auto' : 'smooth' }); } break;
      case 'close': gCloseCloud(false, true); break;
      case 'own': var w = t.parentNode.querySelector('.gown'); if (w) { w.hidden = false; t.hidden = true; w.querySelector('textarea').focus(); } break;
      case 'ans':
        var ow = t.closest('.gown'), txt = t.dataset.o === 'own' ? (ow && ow.querySelector('textarea') || {}).value : null;
        if (t.dataset.o === 'own' && !(txt || '').trim()) { if (ow) ow.querySelector('textarea').focus(); return; }
        var kb2 = t.matches(':focus-visible');
        gcmd('answer', { questionId: id, option: t.dataset.o, text: txt || undefined }); gReset(); if (gOpenNow) gRefresh(chOf(gOpenNow.vid));
        var cl = app.querySelector('.gsh:not(.out) .gcl'), m = gOpenNow && gMarkBy(id, gOpenNow.vid);
        if (cl && m) { var bd = cl.querySelector('.gbody'), y = bd ? bd.scrollTop : 0; cl.innerHTML = gQuestionHtml(m, gOpenNow.vid); cl.querySelector('.gbody').scrollTop = y; var gm = cl.querySelector('.gmas'); if (gm) gm.classList.add('hop'); (kb2 && cl.querySelector('.gopt.on') || cl).focus({ preventScroll: true }); }
        break;
      case 'ref': if (gOpenNow) { gPillOn(); gCloseCloud(true); scrollToVerse(t.dataset.v, true); } break;
      case 'back': var pp = gPill; gPillOff(); gPill = null; if (pp) { scrollToVerse(pp.vid, true); setTimeout(function () { gOpenCloud(pp.kind, pp.id, pp.vid, true); }, 380); } break;
      case 'intro': gIntroSheet(+t.dataset.ch); break;
      case 'gostart': closeSheet(); var sr = document.getElementById('rscroll'), a1 = document.getElementById('scr'); if (sr && a1 && sr.scrollTop < a1.offsetTop - 160) { ui.gJump = Date.now() + 1500; sr.scrollTo({ top: a1.offsetTop - 96, behavior: reduced() ? 'auto' : 'smooth' }); } break;
      case 'goto': gGoto(t.dataset.k, id, t.dataset.v); break;
      case 'chapter': gChapterSheet(+id); break;
      case 'image': gImageSheet(id); break;
      case 'notesall': ui.gNotesAll = true; gRerender(); break;
      case 'evopen': var pad = t.parentNode.querySelector('.ce-pad'); if (pad) { pad.hidden = false; t.hidden = true; pad.querySelector('textarea').focus({ preventScroll: true }); } break;
      case 'evsave':
        var box = t.closest('.geve'), ta2 = box && box.querySelector('textarea'); if (!ta2) break;
        gcmd('evening', { chapter: +t.dataset.ch, text: ta2.value }); gReset();
        box.querySelector('.gsaved').innerHTML = ta2.value.trim() ? GOK + 'Записано в дневник' : 'Запись стёрта';
        break;
      case 'plan': closeSheet(true); gCloseCloud(); gReset(); if (gTopItem() && gTopItem().id === 'research' && !(gTopItem().params || {}).page) render(); else { ui.stack.push({ id: 'research', params: {} }); render(); } break;
      case 'pqclose': var pq = app.querySelector('.gpq'); if (pq) pq.remove(); break;
      case 'chron': gCloseCloud(); closeSheet(true); ui.stack.push({ id: 'research', params: { page: 'chronicle' } }); render(); break;
      case 'scene': closeSheet(true); ui.stack.push({ id: 'research', params: { page: 'scene', scene: id } }); render(); break;
      case 'factsheet': gFactSheet(id, t.dataset.v); break;
      case 'menu': gMenu(); break;
      case 'theme': gcmd('setTheme', { like: id }); gReset(); closeSheet(); toast('Тема вопросов изменена'); break;
      case 'clear': gcmd('clearAnswers'); gReset(); closeSheet(); toast('Ответы удалены с устройства'); render(); break;
      case 'restart': gcmd('restart'); gReset(); ui.gShown = {}; ui.gIntro = {}; ui.gOnb = null; closeSheet(); render(); break;
      case 'ansshow': var v = t.nextElementSibling; if (v) { v.hidden = !v.hidden; t.textContent = v.hidden ? 'Твой ответ · показать' : 'Твой ответ · скрыть'; } break;
      // знакомство: выбор перерисовывает только нужное, фокус остаётся на карточке
      case 'onbpick': var oq = gpage({ page: 'scene', scene: 'onboard' }).questions[ui.gOnb.i], oa = ui.gOnb.a, ol = oa[oq.key] || []; oa[oq.key] = ol.indexOf(id) >= 0 ? ol.filter(function (k) { return k !== id; }) : ol.concat(id); var kb = t.matches(':focus-visible'); gRerender(); var fb = kb && app.querySelector('[data-g=onbpick][data-id="' + id + '"]'); if (fb) fb.focus({ preventScroll: true }); break;
      case 'onbnext': var sq2 = gpage({ page: 'scene', scene: 'onboard' }); if (ui.gOnb.i < sq2.questions.length - 1) { ui.gOnb.i++; render(); } else { var oan = ui.gOnb.a; gcmd('onboard', { answers: { like: (oan.like || [])[0], likes: oan.like || [] } }); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); } break;
      case 'onbback': if (ui.gOnb && ui.gOnb.i > 0) { ui.gOnb.i--; render(); } else { ui.gOnb = null; ui.stack.pop(); render(); } break;
      case 'onbskip': gcmd('skipOnboard'); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); break;
      // выбор сцены и заметка — без перерисовки, чтобы не сбивать прокрутку и набранный текст
      case 'finscene': gcmd('reflect', { scene: id }); var fs = gpage({ page: 'scene', scene: 'finale' }), rr = fs.actions[0], rb = app.querySelector('.gfin .gmain'); app.querySelectorAll('.gfsc .gmco').forEach(function (x) { var on = x.dataset.id === id; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); if (on) { var q = x.parentNode.querySelector('q'); if (q) q.textContent = x.dataset.q; } }); if (rb) { rb.textContent = rr.label; rb.dataset.open = rr.open; rb.dataset.params = JSON.stringify(rr.params); } break;
      case 'finsave': var ta = document.getElementById('gfinq'); if (ta) { gcmd('reflect', { question: ta.value.trim() }); toast('Сохранено на этом устройстве'); } break;
      case 'plbook': ui.plBook = !ui.plBook; render(); break;
      case 'plsrc': plSrcSheet(); break;
      case 'plsrcset': ui.plSrc = id; ui.plFi = 0; closeSheet(); render(); break;
      case 'plcat': ui.plCat = id; ui.plFi = 0; render(); break;
      case 'plfi': ui.plFi = +id; render(); break;
    }
  }
  function gTopItem() { return ui.stack[ui.stack.length - 1]; }
  ui.gShown = {}; ui.gIntro = {};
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
