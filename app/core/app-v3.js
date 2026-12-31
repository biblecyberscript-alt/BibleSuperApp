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
    return srcChips([].concat(r.refs || [], r.hist || []).filter(Boolean)) + (r.note ? '<p class="plnote">' + lr(esc(r.note)) + '</p>' : '');
  }
  function firstLine(e, id) { return (e && e.firstRef ? '<p class="meta" style="margin:6px 4px 0">Первое упоминание · ' + esc(ref(e.firstRef)) + '</p>' : '') + (id ? srcNote(id) : ''); }
  var PLNOTE = '<p class="plnote">Описание — справочная сводка редакции BSA, требует проверки</p>';
  function vOf(id) { return +String(id).split('.')[2]; }
  function ref(id) { var p = String(id).split('.'); return 'Ин ' + p[1] + (p[2] ? ':' + p[2] : ''); }
  function rangeRef(r) { var m = /^JHN\.(\d+)\.(\d+)(?:-(\d+))?/.exec(r || ''); return m ? 'Ин ' + m[1] + ':' + m[2] + (m[3] ? '–' + m[3] : '') : r; }
  function words(n) { return CH[n].verses.reduce(function (s, v) { return s + v.t.split(/\s+/).length; }, 0); }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; }
  function chMeta(n) { var v = CH[n].verses.length, min = Math.max(1, Math.round(words(n) / 150)); return v + ' ' + plural(v, 'стих', 'стиха', 'стихов') + ' · ' + min + ' мин'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* Ссылки на Писание в готовом HTML: «Ин 4:46–54», «Мф 8:5–13», «Ис 53», «(5:8)» → кликабельные (act sref) */
  var BK = 'Быт|Исх|Лев|Числ?|Втор|Нав|Суд|Руф|[1-4] ?Цар(?:ств)?|[12] ?Пар|Ездр?|Неем|Есф|Иов|Пс|Притч|Еккл|Песн|Ис|Иер|Плач|Иез|Дан|Ос|Иоил|Ам|Авд|Ион|Мих|Наум|Авв|Соф|Агг|Зах|Мал|Мф|Мк|Лк|Ин|Деян|Иак|[12] ?Пет|[1-3] ?Ин|Иуд|Рим|[12] ?Кор|Гал|Еф|Флп|Фил|Кол|[12] ?Фес|[12] ?Тим|Тит|Флм|Евр|Откр|[1-3] ?Макк?|Тов|Сир';
  var REFRE = new RegExp('(?<![\\wА-Яа-яЁё])(?:((?:' + BK + ')\\.?)\\s(\\d+)(?::(\\d+)(?:[–-]\\d+)?)?|\\((\\d+):(\\d+)(?:[–-]\\d+)?\\))', 'g');
  function lr(html) {
    var skip = 0;
    return String(html).split(/(<[^>]+>)/).map(function (s, i) {
      if (i % 2) { if (/^<(button|a)[\s>]/i.test(s)) skip++; else if (/^<\/(button|a)>/i.test(s)) skip = Math.max(0, skip - 1); return s; }
      if (skip) return s;
      return s.replace(REFRE, function (m, bk, c, v, c2, v2) { return '<a href="#" class="sref" data-act="srcx" data-s="' + (bk ? m : 'Ин ' + m.slice(1, -1)) + '">' + m + '</a>'; });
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
  function saveUi() { try { localStorage.setItem(UI_KEY, JSON.stringify({ tab: ui.tab, ch: ui.ch, theme: ui.theme, fs: ui.fs, marks: ui.marks, onboarded: ui.onboarded, styleHint: ui.styleHint, vHint: ui.vHint, fsv: ui.fsv, wsTab: ui.wsTab, bm: ui.bm, pos: ui.pos, show: ui.show, gChipMode: ui.gChipMode })); } catch (e) {} }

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
    'bsa.illustrations': { name: 'Иллюстрации', sub: function () { var b = ill(ui.ch); return b ? 'Стиль: ' + styleName(b) : 'Обложки глав'; }, icon: 'image', thumb: 'assets/thumbs/ill-well.webp', page: 'illustrations' },
    'bsa.map': { name: 'Карта', sub: function () { return 'Места и маршруты в тексте'; }, icon: 'map', thumb: 'assets/thumbs/map.webp', cover: 'assets/thumbs/map-cover.webp', page: 'map' },
    'bsa.dossier': { name: 'Персонажи', sub: function () { return 'Люди и их связи'; }, icon: 'person', thumb: 'assets/chars/jesus-christ.webp', page: 'dossier' },
    'bsa.research': { name: 'Путеводитель', sub: function () { var p = gPlan(); return p ? 'План · ' + H.readCount() + ' из ' + LAST : 'План чтения с маскотом'; }, icon: 'mascot', page: 'research' },
    'bsa.keyverses': { name: 'Ключевые стихи', sub: function () { return 'Главные стихи глав выделены в тексте'; }, icon: 'star', page: 'keyverses' },
    'bsa.game': { name: 'Заместитель Пилата', sub: function () { return 'Игра · 16+'; }, icon: 'game', page: 'game', cover: 'formats/game/assets/cover.webp' }
  };
  // Значки форматов (главная и «Мои форматы»): одна система — картинка заполняет весь квадрат со скруглением.
  // Игры — «папка», как на телефоне: четыре героя игры на своих цветах.
  var FOLDER = [['bravus', '#2C4A6E'], ['simeon', '#8A6A2A'], ['jonah', '#2F5E4E'], ['zebedee', '#24606A']];
  function fthumb(fid) {
    var f = FMT[fid], img = function (src) { return '<img decoding="async" src="' + src + '" alt="">'; };
    var box = function (k, inner) { return '<span class="fic fic-' + k + '">' + inner + '</span>'; };
    if (fid === 'bsa.game') return box('game', FOLDER.map(function (x) { return '<b style="background:' + x[1] + '">' + img('formats/game/assets/' + x[0] + '.webp') + '</b>'; }).join(''));
    if (fid === 'bsa.research') return box('guide', img('assets/guide/icon-head.webp'));
    if (fid === 'bsa.dossier') return box('dos', img(f.thumb));
    if (f.thumb) return box('pic', img(f.thumb));
    return box('ic', I(f.icon, 26, '#19252A', 2));
  }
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
    hintQ = []; sheetOn = false; app.classList.remove('sheeted'); hSync();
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
    app.querySelectorAll('img[data-focus]').forEach(function (im) { if (im.complete) frame(im); else im.onload = function () { frame(im); }; });
    if (!ui.onboarded) showOnboarding();
    renderPresenter();
    anc = ancMem[key]; var ae = sc && anc && sc.querySelector('.v[data-vid="' + anc.id + '"]'); if (ae) sc.scrollTop += ae.getBoundingClientRect().top - sc.getBoundingClientRect().top - anc.d;
    navPlace(nav0, tk.kind !== 'none');
    if (fkey && !hadFocus.isConnected) focusAfter(tk.kind, fkey, top);
    else if (fkey && made && made.gh && made.gh.el.contains(hadFocus)) focusAfter(tk.kind, fkey, top);
    if (made) { trans = made; if (made.gh) { putGhost(made.gh); app.appendChild(made.dim); } made.t0 = performance.now(); playTrans(made, 0); }
    else if (tk.kind === 'chtab') fadeBelow();
    else if (trans) { if (trans.gh) { putGhost(trans.gh); app.appendChild(trans.dim); } playTrans(trans, performance.now() - trans.t0); }
  }
  // Сюжет иллюстрации (data-focus — доля высоты картинки) ставится на долю data-t высоты кадра
  function frame(im) {
    var hs = im.naturalHeight * im.clientWidth / Math.max(1, im.naturalWidth), hc = im.clientHeight, room = hs - hc;
    if (room <= 0) return;
    var hd = im.dataset.heads && im.closest('.bn.hero') && im.dataset.heads.split(',');
    if (hd) {  // главная: полоса голов — между верхней строкой (80 px) и подписью над номером главы
      var gob = im.closest('.bn').querySelector('.gob'), zb = (gob ? gob.offsetTop : hc * 0.6) - 4, h0 = hd[0] * hs, h1 = hd[1] * hs;
      var zt = Math.max(48, Math.min(80, zb - (h1 - h0)));  // высокая сцена — поднимаемся чуть выше, в середине там свободно
      im.style.objectPosition = '50% ' + (100 * Math.max(0, Math.min(room, (h0 + h1 - zt - zb) / 2)) / room).toFixed(1) + '%';
      return;
    }
    var sf = im.dataset.safe && im.dataset.safe.split(','), off;
    if (sf) { var lo = sf[1] * hs - 0.62 * hc, hi = sf[0] * hs - 0.1 * hc; off = lo <= hi ? (lo + hi) / 2 : hi; }  // safe-зона целиком над подписью, а при нехватке места — макушки видны
    else off = +im.dataset.focus * hs - +im.dataset.t * hc;
    off = Math.max(0, Math.min(room, off));
    im.style.objectPosition = '50% ' + (100 * off / room).toFixed(1) + '%';
  }
  function renderNav() {
    var t = ui.stack.length && !ui.stack[ui.stack.length - 1].keepNav ? '' : ui.tab;
    function b(id, ic, label) { return '<button data-act="tab" data-id="' + id + '" class="' + (t === id ? 'on' : '') + '" aria-label="' + label + '"' + (t === id ? ' aria-current="page"' : '') + '>' + I(ic, t === id ? 20 : 22) + (t === id ? '<span>' + label + '</span>' : '') + '</button>'; }
    return '<nav class="nav" id="nav" aria-label="Основное меню"><i class="npill" aria-hidden="true"></i>' + b('home', 'home', 'Главная') + b('bible', 'book', 'Библия') + b('workshop', 'ws', 'Мастерская') + b('profile', 'user', 'Профиль') + '</nav>';
  }

  /* ---------- Обложка главы (она же «дверь» следующей главы) ---------- */
  function tintVars(n) { var t = TINT[n] || TINT[1]; return '--tint:' + t[0] + ';--tint-hi:' + t[1]; }  // оттенок главы: переход обложки в страницу
  function coverHtml(n, mode) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, tabs = chapterTabs(n);
    var cls = mode === 'home' ? 'cover home-cover' : 'cover rc';
    var h = '<section class="' + cls + (img ? '' : ' typo') + '" aria-label="Обложка главы ' + n + '"' + (mode === 'home' ? '' : ' style="' + tintVars(n) + '"') + '>';
    if (img) h += '<img class="ill" src="' + img + '" alt="Иллюстрация к главе ' + n + '" data-act="viewer" tabindex="0" data-focus="' + (b.focus || 0.5) + '" data-t="' + (mode === 'home' ? 0.26 : 0.43) + '">';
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

  /* Оттенок каждой главы: [тёмный, светлый] */
  var TINT = {
    1: ['#1E4750', '#BFE6DF'], 2: ['#3C4A22', '#DDE9B8'], 3: ['#1F2C5A', '#C3CCFF'], 4: ['#5A3D1C', '#F6DCA6'],
    5: ['#14505A', '#B5ECE6'], 6: ['#0F3458', '#B4DAF5'], 7: ['#593621', '#F7CFAE'], 8: ['#4A343A', '#EFCFD2'],
    9: ['#125358', '#BDF0E4'], 10: ['#2F4A2C', '#CFE8B8'], 11: ['#4A4636', '#E8E0C2'], 12: ['#23502F', '#C8EDB4'],
    13: ['#5A3318', '#FFD3A0'], 14: ['#59281F', '#FFC6AE'], 15: ['#4A5220', '#E3EFA6'], 16: ['#46304E', '#E6CDEF'],
    17: ['#1B2760', '#C0C8FF'], 18: ['#4E2A1E', '#FFBE94'], 19: ['#2C3644', '#CBD6E4'], 20: ['#3D2F5E', '#DCCBFF'],
    21: ['#24476A', '#F8D5C4']
  };
  /* ---------- «Пиксели света»: единственный эффект на иллюстрациях (обложка читалки и открытая картинка) ----------
     22 квадратика создаются один раз, дальше их двигает чистый CSS (transform и opacity) — кода на каждый кадр нет.
     Два характера: по умолчанию парят вверх; в главах из SETTLE медленно оседают (зной, пыль, ветви, тишина).
     avoid — рамка лиц в долях слоя [x0, y0, x1, y1]: там частицы не рождаются */
  var SETTLE = { 4: 1, 8: 1, 12: 1, 15: 1, 19: 1 };
  function dust(n, avoid) {
    if (reduced()) return null;
    var d = document.createElement('div'), fall = !!SETTLE[n], hi = (TINT[n] || TINT[1])[1], h = '';
    var colors = [hi, '#FFF6E2', 'color-mix(in srgb,' + hi + ' 55%,#fff)'];
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function busy(x, y) { return avoid && x > avoid[0] - .03 && x < avoid[2] + .03 && y > avoid[1] - (fall ? .1 : .02) && y < avoid[3] + (fall ? .02 : .1); }
    for (var i = 0; i < 22; i++) {
      // по одной частице на вертикальную полосу — без комков; глубина: дальние мельче, бледнее и медленнее
      var deep = rnd(0, 1), x = 0, y = 0;
      for (var k = 0; k < 8; k++) { x = (i + rnd(0, 1)) / 22; y = rnd(.04, .9); if (!busy(x, y)) break; x = rnd(.03, .97); }
      var t = (11 - 4.5 * deep) * (fall ? 1.3 : 1);
      h += '<i style="left:' + (x * 100).toFixed(1) + '%;top:' + (y * 100).toFixed(1) + '%;--s:' + (2.4 + 4.6 * deep).toFixed(1) + 'px;--o:' + (.6 + .4 * deep).toFixed(2) +
        ';--t:' + t.toFixed(1) + 's;--w:-' + rnd(0, t).toFixed(1) + 's;--dx:' + Math.round(rnd(-22, 22)) + 'px;--dy:' + Math.round((fall ? 1 : -1) * (34 + 56 * deep)) + 'px;--c:' + colors[i % 3] + '"></i>';
    }
    d.className = 'dust'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = h;
    return d;
  }
  // где на картинке лица (рамка tight из формата «Иллюстрации») в долях слоя W×H, если картинка стоит в прямоугольнике b
  function faceZone(src, b, W, H) {
    var m = window.BSA_ART && BSA_ART.of(src), t = m && m.tight;
    return t ? [(b.x + t[0] * b.w) / W, (b.y + t[1] * b.h) / H, (b.x + t[2] * b.w) / W, (b.y + t[3] * b.h) / H] : null;
  }
  // На обложке частицы живут между кнопками и низом (под размытые кнопки не заходят) и замирают, когда обложка прокручена
  function coverDust(c, n) {
    var im = c && c.querySelector('img.ill'); if (!im || !c.isConnected) return;
    if (viewer) return setTimeout(coverDust, 700, c, n);  // картинка открыта на весь экран — обложка подождёт
    var W = c.clientWidth, H = c.clientHeight, top = 108, s = Math.max(W / 720, H / 1600), pos = (im.style.objectPosition || '50% 26%').split(' ').map(parseFloat);
    var d = dust(n, faceZone(im.getAttribute('src'), { w: 720 * s, h: 1600 * s, x: (W - 720 * s) * pos[0] / 100, y: (H - 1600 * s) * pos[1] / 100 - top }, W, H - top));
    if (!d) return;
    c.insertBefore(d, c.querySelector('.shade'));
    if (d.animate) d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'linear' });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { d.classList.toggle('off', !e[e.length - 1].isIntersecting); }).observe(d);
  }
  document.addEventListener('visibilitychange', function () { app.classList.toggle('away', document.hidden); });
  // Первое появление главы: картинка чуть «садится» на место (≤700 мс)
  var revealed = 0;
  function revealCover(n) {
    if (revealed === n) return;
    revealed = n;
    var c = app.querySelector(':scope > .screen .cover.rc'), sc = document.getElementById('rscroll'), im = c && c.querySelector('img.ill');
    if (!im || !im.animate || reduced() || (sc && sc.scrollTop > 200)) return;
    im.animate([{ scale: '1.07' }, { scale: '1' }], { duration: 700, easing: EASE_IN, fill: 'backwards' });
  }

  /* ---------- Читалка ---------- */
  // Разметка вкл/выкл: одна кнопка и в обложке, и в шапке при прокрутке (шрифт и тема — в «Слоях»)
  function libBtn() { return '<div class="rbt" style="justify-self:start"><button class="glass" data-act="chpick" aria-label="Библия: книги и главы">' + I('book', 19, 'currentColor', 1.9) + '</button><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></div>'; }
  function marksBtn() { return '<button class="glass mk' + (ui.marks ? '' : ' off') + '" data-act="marks2" aria-pressed="' + ui.marks + '" aria-label="Разметка в тексте: ' + (ui.marks ? 'включена' : 'выключена') + '">' + I(ui.marks ? 'eye' : 'eyeoff', 18, 'currentColor', 2) + '</button>'; }
  function renderReader() {
    var n = ui.ch, h = '<div class="screen reading" style="' + tintVars(n) + '"><div class="sticky" id="sticky"><div class="in">' + libBtn() + '<div class="capsule"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Предыдущая глава">' + I('left', 17, 'currentColor', 2) + '</button><button data-act="chpick">Иоанн ' + n + '</button><button data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Следующая глава">' + I('right', 17, 'currentColor', 2) + '</button></div>' + marksBtn() + '</div><i class="bar" id="rbar"></i></div><div class="scroll" id="rscroll">';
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
  /* ---------- Подсветка стиха под окном: слова закрашиваются слева направо, при закрытии плавно гаснут ---------- */
  function litWrap(vid, phrase) {  // phrase — нужные слова; нет такой фразы — весь стих
    var p = app.querySelector('.v[data-vid="' + vid + '"] > p'), v = VERSE[vid]; if (!p || !v) return;
    var h = phrase && v.t.indexOf(phrase) >= 0 ? verseText(v, phrase) : '<mark class="ask">' + verseText(v) + '</mark>';
    p.innerHTML = '<sup>' + vOf(vid) + '</sup>' + h.replace('<mark class="ask">', '<mark class="ask g">');
  }
  function unlit(instant, only) {
    (only || app).querySelectorAll('mark.g:not(.off),.e.lit:not(.off)').forEach(function (m) {
      var v = m.closest('.v'); if (!v) return;
      function back() { if (m.isConnected) v.querySelector('p').innerHTML = '<sup>' + vOf(v.dataset.vid) + '</sup>' + verseText(VERSE[v.dataset.vid]); }
      if (instant || reduced()) back(); else { m.classList.add('off'); setTimeout(back, 340); }
    });
  }
  // Стих целиком в видимой части: ниже шапки и выше того, что выехало снизу (overlayTop — от верха прокрутки)
  function showVerseAbove(row, overlayTop) {
    var sc = document.getElementById('rscroll'); if (!sc || !row) return 0;
    var rt = row.getBoundingClientRect().top - sc.getBoundingClientRect().top, hb = row.offsetHeight, top = 104, vis = overlayTop - 12;
    if (rt >= top && rt + hb <= vis) return rt;
    var want = Math.max(top, Math.min(rt, vis - hb)), to = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + rt - want));
    want = rt + sc.scrollTop - to;
    ui.gJump = Date.now() + 1500;  // сдвиг ради окна — не чтение
    sc.scrollTo({ top: to, behavior: reduced() ? 'auto' : 'smooth' });
    return want;
  }
  // Ключевой стих: пометка раскрывается под стихом, слова подсвечиваются, ярлык горит
  function kvToggle(bt) {
    var row = bt.closest('.v'); if (!row) return;
    var w = row.querySelector('.kvw'), open = bt.getAttribute('aria-expanded') !== 'true';
    bt.setAttribute('aria-expanded', open); bt.classList.toggle('on', open);
    if (w.getAnimations) w.getAnimations().forEach(function (a) { a.cancel(); });
    var chip = document.getElementById('gchip'); if (chip) chip.classList.toggle('under', open);  // плашка шага не закрывает пометку
    if (open) {
      app.querySelectorAll('.gbub,.shint').forEach(function (x) { x.remove(); });
      row.classList.add('kvo'); litWrap(row.dataset.vid);
      if (w.animate && !reduced()) w.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 80, easing: EASE_IN, fill: 'backwards' });
      var sc = document.getElementById('rscroll'); if (sc) showVerseAbove(row, sc.clientHeight - 90);
    } else {
      unlit(false, row);
      if (!w.animate || reduced()) row.classList.remove('kvo');
      else w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'linear' }).onfinish = function () { row.classList.remove('kvo'); };
    }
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
      if (G()) h += '<div class="gend gend-last">' + gFindSlot(n) + '</div>';
      var gs = H.status('bsa.game');
      h += '<button class="card" style="margin-top:24px" data-act="page" data-id="game"><span class="thumb" style="background:rgba(184,224,38,.14)">' + I('game', 26, 'var(--lime)') + '</span><span class="t"><span class="mono" style="color:var(--lime)">' + (gs.enabled ? 'Открыто' : 'Игра') + '</span><b style="font:700 17px var(--f)">Заместитель Пилата</b><span class="meta">Решения и их последствия по событиям Евангелия</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>';
      h += '<div class="door" style="height:auto;background:none;margin-top:8px"><div class="row" style="position:static"><button data-act="read" data-ch="' + (n - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button><button class="mid" data-act="chpick">Евангелие от Иоанна' + I('down', 15, 'currentColor', 2.2) + '</button><span></span></div></div>';
      return h;
    }
    var ge = G() ? gEnd(n) : '';
    if (ge) h += ge + '<div id="jend"></div>'; else h += '<section class="end" id="end"><div class="ok">' + I('check', 20, 'currentColor', 2.4) + '</div><h2>' + (H.isRead(n) ? 'Глава ' + n + ' прочитана' : 'Конец главы ' + n) + '</h2><p>' + line + '</p>' + pathDots(n) + '</section><div id="jend"></div>';
    var m = n + 1, b = H.on('bsa.illustrations') ? ill(m) : null, img = b && b.image;
    h += '<section class="door' + (img ? '' : ' typo') + '" id="door" aria-label="Следующая глава" style="' + tintVars(m) + '">' + (img ? '<img loading="lazy" decoding="async" src="' + img + '" alt="" data-focus="' + (b.focus || 0.5) + '" data-t="0.43">' : '') + '<div class="shade"' + (img ? '' : ' style="display:none"') + '></div>' +
      '<div class="row"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' style="visibility:hidden"' : '') + '>' + I('left', 18, 'currentColor', 2) + 'Глава ' + (n - 1) + '</button><button class="mid" data-act="chpick">Евангелие от Иоанна' + I('down', 15, 'currentColor', 2.2) + '</button><button class="r" data-act="read" data-ch="' + m + '">Глава ' + m + I('right', 18, 'currentColor', 2) + '</button></div>' +
      '<p class="first"><span class="mono">Далее</span>«' + esc(CH[m].verses[0].t) + '»</p>' +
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
  function afterReader() {
    preloadChapter(ui.ch); wireRibbon();
    var sc = document.getElementById('rscroll'); if (!sc) return;
    var st = document.getElementById('sticky'), bar = document.getElementById('rbar'), cbar = document.getElementById('cbar'), n = ui.ch;
    var marked = H.isRead(n);
    // глубина обложки: картинка едет медленнее страницы (только transform, по кадру)
    var cim = sc.querySelector('.cover.rc > img.ill'), raf = 0, was = 0;
    function depth() {
      raf = 0; var y = Math.min(560, Math.max(0, sc.scrollTop)); if (y === was) return; was = y;
      var t = y ? 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)' : '';
      if (cim) cim.style.transform = t;
    }
    if (!reduced() && cim) { sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(depth); }, { passive: true }); depth(); }
    setTimeout(coverDust, 620, sc.querySelector('.cover.rc'), n); revealCover(n);  // частицы — когда переход уже прошёл
    sc.addEventListener('scroll', function () {
      st.classList.toggle('show', sc.scrollTop > 550);
      if (later) { sc._y = sc.scrollTop; return; }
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
      if (!marked && end && sc.scrollTop + sc.clientHeight > end.offsetTop + 60) { marked = true; BSA.progress.markRead('JHN.' + n); gNoteChapter(n); delete ui.pos[n]; saveUi(); document.querySelectorAll('.gcn,.gpl,.gcnt').forEach(function (x) { x.textContent = gCnt(); }); var hh = end.querySelector('h2'); if (hh) hh.textContent = hh.dataset.done || ('Глава ' + n + ' прочитана'); var gok = end.querySelector('.ok'); if (gok) gok.classList.add('on'); gReset();
 }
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
    var want = ui.stack.length + (sheetOn ? 1 : 0) + (tabBack ? 1 : 0) + (jumpBack ? 1 : 0) + (viewer && !viewer.closing ? 1 : 0) + (srcOn() ? 1 : 0);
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
      if (srcOn()) { closeSrc(); if (want <= to) return; }  // «Назад» из источника возвращает к факту
      if (vw && want > to) { closeViewer(); if (--want <= to) return; }  // «Назад» из открытой иллюстрации — без перерисовки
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
    laterFlush();
    var sc = document.getElementById('rscroll'), el = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!el) return;
    ui.gJump = Date.now() + 1500;  // переход к стиху — не чтение: плашка Путеводителя не всплывает
    sc.scrollTo({ top: el.offsetTop + document.getElementById('scr').offsetTop - 130, behavior: smooth ? 'smooth' : 'auto' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
  function goRead(n, vid, ref) { closeSrc(true); closeSheet(true); closeAsk(true); var rs0 = document.getElementById('rscroll'); ui.stack = []; if (ui.tab !== 'bible') tabBack = ui.tab; else if (ref && ref !== 2 && !jumpBack) jumpBack = { ch: ui.ch, y: rs0 ? rs0.scrollTop : scrollMem['bible:' + ui.ch + ':text'] || 0 }; ui.tab = 'bible'; ui.ch = Math.max(1, Math.min(LAST, n)); ui.chTab = 'text'; ui.noAnc = true; delete scrollMem['bible:' + ui.ch + ':text']; delete ancMem['bible:' + ui.ch + ':text']; if (!vid && (!ref || ref === 2) && ui.pos[ui.ch] > 1) vid = 'JHN.' + ui.ch + '.' + ui.pos[ui.ch]; if (ref) engageLater(ui.ch, vid); else { clearTimeout(engT); ui.eng = ui.ch; ui.refNav = false; ui.bm = { ch: ui.ch, v: vid ? vOf(vid) : 1 }; } saveUi(); render(); if (vid) setTimeout(function () { scrollToVerse(vid); }, 30); }

  /* «Дверь»: картинка следующей главы без склейки становится её обложкой, страница встаёт на самый верх */
  var doorBusy = false;
  function openDoor(m) {
    var door = document.querySelector('#door.door');
    if (doorBusy) return;
    delete ui.pos[m];  // «дверь» — это чтение дальше: с первого стиха
    if (!door || !door.querySelector('img') || reduced() || !door.animate) { transition('fade', function () { goRead(m); }); return; }
    doorBusy = true;
    var old = app.querySelector(':scope > .screen'), os = old.querySelector('.scroll'), y0 = os.scrollTop;
    var from = door.getBoundingClientRect().top - app.getBoundingClientRect().top;
    pruneScreen(old);  // в призраке остаётся только то, что сейчас на экране
    var ghost = document.createElement('div'); ghost.className = 'tghost'; underNav(ghost);
    door.style.visibility = 'hidden';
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
  /* ---------- Источники: кнопки под фактом и шторка с текстом ----------
     Библия → текст стиха и переход к нему; сторонний источник → знак «!» и ссылка наружу. Разбор и адреса — core/sources.js. */
  var SRCS = window.BSA_SOURCES, srcTxt = {}, srcSh = null, srcFrom = null;
  function srcOn() { return !!(srcSh && srcSh.isConnected && !srcSh.closing); }
  // list: строки или { ref, title, text }; повторы убираем, Библия идёт первой
  function srcChips(list, opt) {
    var seen = {}, bib = [], ext = []; opt = opt || {};
    (list || []).forEach(function (s) {
      var r = typeof s === 'string' ? s : s && (s.ref || s.title); if (!r) return;
      if (/^JHN\./.test(r)) r = rangeRef(r.replace(/^(JHN\.\d+)$/, '$1.')).replace(/^JHN\.(\d+)\.?$/, 'Ин $1');
      if (seen[r]) return; seen[r] = 1;
      if (s.title || s.text) srcTxt[r] = s;
      (SRCS.parse(r) ? bib : ext).push(r);
    });
    if (!bib.length && !ext.length) return '';
    return '<div class="srcs' + (opt.cls ? ' ' + opt.cls : '') + '"><span class="srcs-h">' + (bib.length + ext.length > 1 ? 'Источники' : 'Источник') + '</span>' +
      bib.map(function (r) { return '<button class="srcb" data-act="srcx" data-s="' + esc(r) + '" aria-label="' + esc(r) + ', открыть текст">' + I('book', 15, 'currentColor', 2) + '<span>' + esc(r) + '</span></button>'; }).join('') +
      ext.map(function (r) { return '<button class="srcb x" data-act="srcx" data-s="' + esc(r) + '" aria-label="Сторонний источник: ' + esc(r) + '"><i class="srcw" aria-hidden="true">!</i><span>' + esc(r) + '</span></button>'; }).join('') + '</div>';
  }
  function srcChapter(p, c) {  // { номер: текст } или null, если глава ещё не загружена
    if (p.book === 'Ин') { var o = {}; if (!CH[c]) return null; CH[c].verses.forEach(function (v) { o[vOf(v.id)] = v.t; }); return o; }
    return (window.BSA_SCR || {})[p.book + ' ' + c] || null;
  }
  var srcLoads = {};
  function srcLoad(part, cb) {
    var L = srcLoads[part];
    if (L && L.done) return cb();
    if (L) return L.cbs.push(cb);
    L = srcLoads[part] = { cbs: [cb] };
    var s = document.createElement('script'); s.src = 'data/scripture-' + part + '.js';
    s.onload = function () { L.done = true; L.cbs.forEach(function (f) { f(); }); };
    s.onerror = function () { delete srcLoads[part]; s.remove(); L.cbs.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }
  function srcHit(q, c, v) { return !q.v ? false : q.c2 ? (c === q.c ? v >= q.v : c === q.c2 ? v <= q.to : c > q.c && c < q.c2) : c === q.c && v >= q.v && v <= q.to; }
  function srcVerses(p, full) {
    var h = '', chs = [];
    p.parts.forEach(function (q) { for (var c = q.c; c <= (q.c2 || q.c); c++) if (chs.indexOf(c) < 0) chs.push(c); });
    chs.forEach(function (c) {
      var t = srcChapter(p, c); if (!t) return;
      var ns = Object.keys(t).map(Number).sort(function (a, b) { return a - b; }), last = 0;
      var hit = function (n) { return p.parts.some(function (q) { return srcHit(q, c, n); }); }, any = ns.some(hit);
      var list = full ? ns : any ? ns.filter(hit) : ns.slice(0, 4);
      if (!list.length) return;
      if (full || chs.length > 1) h += '<span class="srct-c">Глава ' + c + '</span>';
      h += list.map(function (n) { var gap = !full && last && n > last + 1 ? '<i class="srct-g" aria-hidden="true">…</i>' : ''; last = n; return gap + '<p' + (full && hit(n) ? ' class="on"' : '') + '><sup>' + n + '</sup>' + esc(t[n]) + '</p>'; }).join('');
      if (!full && !any && ns.length > 4) h += '<i class="srct-g" aria-hidden="true">…</i>';
    });
    return h;
  }
  function srcBible(p, r, full) {
    var john = p.book === 'Ин', s = srcTxt[r] || {}, tx = p.deut ? '' : srcVerses(p, full), first = p.parts[0];
    if (!tx && s.text) tx = s.text.map(function (x) { return '<p>' + (x[0] ? '<sup>' + esc(x[0]) + '</sup>' : '') + esc(x[1]) + '</p>'; }).join('');
    var h = '<span class="srck"><i>' + I('book', 15, 'currentColor', 2.2) + '</i>Библия' + (tx ? ' · Синодальный перевод' : '') + '</span><h2>' + esc(p.label) + '</h2><span class="meta">' + esc(p.name) + (s.title ? ' · ' + esc(s.title) : '') + '</span>';
    h += tx ? '<div class="srct">' + tx + '</div>' : '<p class="srcn">' + (p.deut ? 'Эта книга есть не во всех изданиях Библии. Её текста в приложении пока нет.' : 'Текст не загрузился. Проверьте связь и откройте источник ещё раз.') + '</p>';
    if (john) h += '<button class="btn w" data-act="srcread" data-c="' + first.c + '" data-v="' + (first.v || 1) + '">Перейти к ' + (first.v ? 'стиху' : 'главе') + I('arrow', 18, 'currentColor', 2.2) + '</button>';
    else if (p.deut) h += srcOut(['https://www.google.com/search?q=' + encodeURIComponent(p.name + ' книга ' + p.label.replace(/^\D*\d?\D+/, '') + ' текст'), 'поиск в интернете'], false);
    else if (tx && !full) h += '<button class="btn w" data-act="srcfull">Открыть всю главу' + I('arrow', 18, 'currentColor', 2.2) + '</button>';
    return h;
  }
  function srcOut(u, open) { return '<a class="btn w srco" href="' + esc(u[0]) + '" target="_blank" rel="noopener noreferrer">' + (open ? 'Открыть источник' : 'Найти источник') + '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h10v10M18 6L6 18"/></svg></a><span class="srcu">' + esc(u[1].charAt(0).toUpperCase() + u[1].slice(1)) + '. Откроется в новой вкладке</span>'; }
  function srcExt(r) {
    var s = srcTxt[r] || {}, ls = SRCS.link(r);
    return '<span class="srck x"><i class="srcw">!</i>' + (ls[0].bible ? 'Сторонний источник о тексте Библии' : 'Не из Библии · сторонний источник') + '</span>' + ls.map(function (l, i) {
      return (i ? '<hr>' : '') + '<h2>' + esc(l.label) + '</h2><span class="meta">' + esc(l.about) + '</span>' + (!i && s.title ? '<p class="srcn">' + esc(s.title) + '</p>' : '') + srcOut([l.url, l.site], l.open);
    }).join('');
  }
  function openSrc(r) {
    var p = SRCS.parse(r), had = srcOn();
    if (!had) { srcFrom = document.activeElement; if (srcSh) srcSh.remove(); }
    function draw(full) {
      if (srcSh.ref !== r) return;
      var b = srcSh.querySelector('.srcbody'); b.innerHTML = '<div class="pad">' + (p ? srcBible(p, r, full) : srcExt(r)) + '</div>'; srcSh.full = !!full; b.scrollTop = 0;
      if (full) { var on = b.querySelector('.on'); if (on && on.offsetTop > 260) b.scrollTop = on.offsetTop - 90; }
    }
    if (!had) {
      srcSh = document.createElement('div'); srcSh.className = 'srcl';
      srcSh.innerHTML = '<div class="scrim" data-act="srcclose" aria-hidden="true"></div><section class="sheet srcsheet" role="dialog" aria-modal="true" tabindex="-1"><span class="grab"></span><button class="sx" data-act="srcclose" aria-label="Закрыть источник">' + I('close', 18, 'currentColor', 2.2) + '</button><div class="body srcbody"></div></section>';
      app.appendChild(srcSh);
    }
    var sh = srcSh.querySelector('.sheet'), sc = srcSh.querySelector('.scrim'); srcSh.ref = r; srcSh.draw = draw;
    sh.setAttribute('aria-label', 'Источник: ' + r);
    if (p && p.book !== 'Ин' && !p.deut && !srcChapter(p, p.parts[0].c)) { srcSh.querySelector('.srcbody').innerHTML = '<div class="pad"><h2>' + esc(p.label) + '</h2><span class="meta">' + esc(p.name) + '</span><div class="srcw8" role="status" aria-label="Загружаем текст"><i></i><i></i><i></i></div></div>'; srcLoad(p.part, function () { draw(); }); } else draw();
    if (!had) {
      dragSheet(sh, sc, closeSrc);
      requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.add('in'); sc.classList.add('in'); }); });
      sh.focus({ preventScroll: true }); hSync();
    }
  }
  function closeSrc(instant) {
    if (!srcOn()) return;
    var l = srcSh, sh = l.querySelector('.sheet'), sc = l.querySelector('.scrim'); l.closing = true; hSync();
    if (srcFrom && srcFrom.isConnected) srcFrom.focus({ preventScroll: true }); srcFrom = null;
    if (instant === true) return l.remove();
    sh.classList.remove('in'); sc.classList.remove('in'); sh.classList.add('out'); sc.classList.add('out');
    setTimeout(function () { l.remove(); }, 260);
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
    else if (ask.stage === 'a') {
      h = '<span class="lbl">ОТВЕТ · ' + ref(ask.vid).toUpperCase() + '</span><h3>' + esc(a.title) + '</h3>' + (a.body || []).map(function (p) { return '<p>' + lr(esc(p)) + '</p>'; }).join('');
      h += srcChips((a.sources || []).length ? a.sources : [ref(ask.vid)]);
      h += '<div class="row"><button class="btn dark sm" data-act="askdone">Понятно</button></div>';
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
    if (!a.was && H.isOpen('fact', a.fid)) showAchievement(a.fid);
  }
  // ответ по старому окну вопроса: та же карточка путеводителя (11-guide.js)
  function showAchievement(fid) {
    var t = H.zone('reader.toast', { factId: fid })[0], x = t ? (t.block || t) : null;
    if (x && x.verseId) gNoteFact(fid, x.verseId);
  }

  /* ---------- Шторки ---------- */
  var sheetOnClose = null, sheetRe = null;  // sheetRe — как открыть эту шторку заново (страница, открытая из шторки, по «назад» возвращает в неё)
  var sheetFrom = null;  // кнопка, с которой открыт лист: на неё вернём фокус
  function openSheet(html, opt) {
    var act = document.activeElement, fkey = focusKey(act);
    if (fkey && !(act.closest && act.closest('#layer'))) sheetFrom = fkey;
    opt = opt || {}; gnClose(); closeSheet(true); sheetOn = true; app.classList.add('sheeted'); hSync(); app.querySelectorAll('.shint').forEach(function (x) { x.remove(); });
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
  function dragSheet(sh, sc, shut) {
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
      if (close) (shut || closeSheet)();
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
    sheetOn = false; app.classList.remove('sheeted'); hSync();
    var cb = sheetOnClose; sheetOnClose = null;
    app.querySelectorAll('.e.on, .v.sel').forEach(function (x) { x.classList.remove('on'); x.classList.remove('sel'); });
    verseSheetOff(instant);
    if (instant) { goneSheet = [].slice.call(layer.children); setTimeout(function () { goneSheet = null; }, 0); layer.innerHTML = ''; if (cb) cb(); return; }
    sh.classList.remove('in'); sc.classList.remove('in'); sh.classList.add('out'); sc.classList.add('out');
    if (sheetFrom && sh.contains(document.activeElement)) focusOn(app.querySelector(':scope > .screen ' + sheetFrom));
    sheetFrom = null;
    setTimeout(function () { if (layer.contains(sh)) layer.innerHTML = ''; if (cb) cb(); }, 260);
  }
  function nameSize(name) { var t = String(name), w = t.split(/\s+/).reduce(function (m, x) { return Math.max(m, x.length); }, 0); return t.length > 26 ? 19 : t.length > 16 ? 22 : w <= 9 ? 30 : w <= 12 ? 24 : 20; }
  function eventsHere(id) { return (ENT.events || []).filter(function (e) { return (e.participants || []).indexOf(id) >= 0 && e.ref.indexOf('JHN.' + ui.ch + '.') === 0; }); }
  function factsLine(id) { var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; return f && f.counter && f.counter.total ? 'факты ' + f.counter.open + ' из ' + f.counter.total : ''; }

  function openEntity(id, verse) {
    var e = ent(id);
    if (e.type === 'person') return openPerson(id, verse);
    if (e.type === 'place') return openPlace(id, verse);
    openSheet('<div class="pad"><span class="mono">ГРУППА</span><h2>' + esc(e.name) + '</h2><p class="desc">' + esc(e.desc || e.short || '') + '</p>' + firstLine(e, id) + '</div>');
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
  function flatHead(src, color, chip, title, sub, live, backdrop, note, hh) {
    src = fl(src);
    var c = color || ['#3E5530', '#2F4226'], land = landHead(live, hh || 240);   // цветной ландшафт карты; нет его — прежняя картинка
    return (land ? '<div class="phead" data-land style="background:linear-gradient(180deg,#142229 0%,#142229 60%,var(--sheet) 100%)"><div class="phland">' + land + '</div>' : '<div class="phead" style="background:linear-gradient(180deg,' + c[0] + ' 0%,' + c[1] + ' 58%,var(--sheet) 100%)">' + (backdrop ? '<img class="backdrop" src="' + esc(backdrop) + '" alt="" draggable="false">' : '<div class="glow"></div>') + '<div class="bwrap">' + (!src ? '' : /^\s*<svg/.test(src) ? '<div class="flat">' + src + '</div>' : '<img class="flat" src="' + esc(src) + '" alt="" draggable="false">') + (live ? '<iframe class="flat lv" src="' + esc(live + (ui.theme === 'light' ? '&pal=parchment' : '')) + '" title="Карта" tabindex="-1" aria-hidden="true"></iframe>' : '') + '</div>') +
      '<div class="col">' + (chip ? '<span class="chip" style="display:inline-flex;align-items:center;gap:6px">' + chip + '</span>' : '') + '<div style="display:flex;flex-direction:column;gap:4px"><h2 style="font-size:' + nameSize(title) + 'px">' + esc(title).replace(/(^|\s)([А-Яа-яЁё]{1,2})\s/g, '$1$2 ') + '</h2>' + (sub ? '<span class="role">' + esc(sub) + '</span>' : '') + (note ? '<span class="cert">' + esc(note) + '</span>' : '') + '</div></div></div>';
  }
  // Время пешком (условно): ~4,5 км/ч; дальше дня пути — ~35 км в день
  function walkTime(km) {
    if (!km) return '';
    if (km <= 30) { var hh = Math.max(1, Math.round(km / 4.5)); return '≈ ' + hh + ' ' + plural(hh, 'час', 'часа', 'часов') + ' пешком'; }
    var d = Math.max(1, Math.round(km / 35)); return '≈ ' + d + ' ' + plural(d, 'день', 'дня', 'дней') + ' пешком';
  }
  /* Окно, открытое значком на поле: стих встаёт над окном, названия мест подсвечиваются, значок горит */
  var vSheet = null;
  function verseSheet(vid, ids, btn) {
    var row = app.querySelector('.v[data-vid="' + vid + '"]'), layer = document.getElementById('layer'), sh = layer && layer.querySelector('.sheet'), sc = document.getElementById('rscroll');
    if (!row || !sh || !sc) return;
    unlit(true);
    var found = [].filter.call(row.querySelectorAll('p .e'), function (e) { return ids.indexOf(e.dataset.id) >= 0; });
    if (found.length) found.forEach(function (e) { e.classList.add('lit'); }); else litWrap(vid);
    if (btn) { btn.classList.remove('dim'); btn.classList.add('on'); }
    vSheet = { btn: btn };
    var H0 = sc.clientHeight;
    sh.style.maxHeight = Math.max(300, H0 - 104 - row.offsetHeight - 20) + 'px';
    var y = showVerseAbove(row, H0 - sh.offsetHeight), scrim = layer.querySelector('.scrim');
    scrim.style.setProperty('--hole-a', Math.round(y - 6) + 'px'); scrim.style.setProperty('--hole-b', Math.round(y + row.offsetHeight + 2) + 'px');
    scrim.classList.add('spot');
  }
  function verseSheetOff(instant) {
    var s = vSheet; if (!s) return; vSheet = null;
    if (s.btn) { s.btn.classList.remove('on'); s.btn.classList.add('dim'); }
    unlit(instant);
  }
  function openRoute(rid, vid, btn) {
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
      openSheet(h, { label: 'Маршрут', re: function () { openRoute(rid); } });
      if (vid) verseSheet(vid, path, btn);
      return;
    }
    var h = rb.image ? coverHead(rb.image, chip) : '<div class="phead" style="height:330px;background:#3A4B33">' + mapSvg({ route: path, h: 330 }) + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(31,43,49,0) 70%,var(--sheet) 100%)"></div><span class="chip" style="position:absolute;top:24px;left:20px;background:rgba(15,23,26,.55);display:flex;align-items:center;gap:6px">' + chip + '</span></div>';
    h += '<div class="pad" style="padding-top:' + (rb.image ? 16 : 12) + 'px"><div><h2 style="font-size:24px">' + esc(r.title || (ent(r.from).name + ' → ' + ent(r.to).name)) + '</h2><span class="meta">' + path.length + ' ' + plural(path.length, 'точка', 'точки', 'точек') + (r.inferred ? ' · начало по контексту' : '') + '</span></div>' + (rb.desc ? '<p class="desc">' + esc(rb.desc.split(/(?<=\.)\s+/).filter(function (x) { return /км/.test(x); }).join(' ') || rb.desc) + '</p>' : '') +
      '<div style="display:flex;flex-direction:column;gap:10px">' + path.map(function (p, i) { return '<button class="erow" style="border:0;padding:0" data-act="ent" data-id="' + esc(p) + '">' + avatarOf(p, 's40') + '<span class="t"><b>' + esc(ent(p).name) + '</b><span>' + (i === 0 ? 'Начало пути' : i === path.length - 1 ? 'Цель пути' : 'По дороге') + '</span></span></button>'; }).join('') + '</div>' +
      '<button class="btn w" data-act="page" data-id="map" data-p="' + esc(rid) + '">' + I('map', 18, 'currentColor', 2) + 'На карте</button></div>';
    openSheet(h, { label: 'Маршрут', cls: rb.image ? 'onmap' : '', re: function () { openRoute(rid); } });
    if (vid) verseSheet(vid, path, btn);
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
      var on = ui.libB === 'Ин', cells = '', gp = gPlan(); for (var i = 1; i <= LAST; i++) { var gt = gp && gp.chapters && gp.chapters[i - 1]; cells += '<div class="ct"><button class="' + (i === ((ui.bm && ui.bm.ch) || ui.ch) ? 'cur' : H.isRead(i) ? 'read' : '') + '" data-act="read" data-ch="' + i + '" aria-label="Глава ' + i + (i === ((ui.bm && ui.bm.ch) || ui.ch) ? ', сейчас' : H.isRead(i) ? ', прочитана' : '') + (gt ? ': ' + esc(gt.title) : '') + '"><b>' + i + '</b>' + (gt ? '<span>' + esc(gt.title).replace('Слепорождённый', 'Слепо\u00ADрождённый') + '</span>' : '') + '</button><button class="ci" data-act="bpv" data-ch="' + i + '" aria-label="О главе ' + i + '">i</button></div>'; }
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
  // Язык: русская и английская версии — разные наборы файлов, поэтому после выбора страница перезагружается (загрузка — в index.html)
  var LANGS = [['ru', 'Русский'], ['en', 'English']], LANG = window.BSA_LANG || 'ru';
  function langName() { return LANGS.filter(function (l) { return l[0] === LANG; })[0][1]; }
  function openLang(instant) {
    openSheet('<div class="pad"><h2>Язык</h2><div class="radio" role="radiogroup" aria-label="Язык">' + LANGS.map(function (l) { var on = l[0] === LANG; return '<button role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-act="setlang" data-id="' + l[0] + '" lang="' + l[0] + '">' + l[1] + '</button>'; }).join('') + '</div>' +
      '<p class="meta" style="margin:0;line-height:1.5">Меняются экраны, карточки, карта, игра и текст Библии. По-русски это Синодальный перевод, по-английски Berean Standard Bible. Прогресс сохранится.</p></div>', { instant: instant, label: 'Язык' });
  }
  function setLang(id) {
    if (id === LANG) return;
    saveUi();
    try { localStorage.setItem('bsa.lang', id); sessionStorage.setItem('bsa.lang.set', '1'); } catch (e) {}
    try { history.replaceState(null, '', '#lang=' + id); } catch (e) {}  // запасной путь, если хранилище закрыто
    location.reload();
  }
  function openAa(instant) {
    function radio(items, cur, act) { return '<div class="radio" role="radiogroup">' + items.map(function (x) { return '<button role="radio" aria-checked="' + (x[0] == cur) + '"' + (act === 'fs' ? ' aria-label="Размер ' + x[0] + ' px"' : '') + ' class="' + (x[0] == cur ? 'on' : '') + '" data-act="' + act + '" data-id="' + x[0] + '"' + (x[2] ? ' style="font-size:' + x[2] + '"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
    openSheet('<div class="pad"><h2>Текст</h2><p style="margin:0;padding:14px 16px;border-radius:18px;background:var(--ground);font:400 ' + ui.fs + 'px/1.55 var(--f);color:var(--text)"><sup class="mono" style="letter-spacing:0;margin-right:6px">14</sup>а кто будет пить воду, которую Я дам ему, тот не будет жаждать вовек…</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Размер</span>' + radio([[13, 'А', '12px'], [14, 'А', '14px'], [16, 'А', '16px'], [18, 'А', '18px'], [20, 'А', '20px'], [22, 'А', '22px'], [24, 'А', '24px'], [26, 'А', '26px']], ui.fs, 'fs') + '<span class="meta" id="fslab" aria-live="polite">' + ({ 13: 'Мелкий', 14: 'Обычный', 16: 'Чуть крупнее', 18: 'Крупный', 20: 'Очень крупный', 22: 'Огромный', 24: 'Огромный+', 26: 'Максимальный' }[ui.fs] || '') + ' · ' + ui.fs + ' px</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Тема</span>' + radio([['dark', 'Графит'], ['light', 'Светлая']], ui.theme, 'theme') + '</div>' +
      (H.on('bsa.map') ? '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Карта</span>' + radio(MAP_PALS, mapPal(), 'mappal') + '</div>' : '') +
      '<button class="setrow" style="margin:0;width:100%;border:0;height:auto;padding:6px 0" data-act="marks"><span style="display:flex;flex-direction:column;gap:2px"><b style="font:700 16px var(--f)">Разметка в тексте</b><span class="meta">Подчёркивания и значки на поле</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>', { instant: instant, label: 'Текст, тема и карта' });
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
  var EASE_TINT = 'cubic-bezier(.3,.22,.7,.78)';  // подсветка обложки: почти ровно, только мягкие начало и конец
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
    back.innerHTML = '<div class="vw1"><div class="vw2"><div class="vpic"><div class="vflip"><div class="vstrip"></div></div></div></div></div><i class="vedge"></i>';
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
    var h = part(app, splitY, { through: cover ? [cover] : [], skip: cover ? [cim, cover.querySelector('.shade'), cover.querySelector('.dust')].filter(Boolean) : [], down: cover ? [cover.querySelector('.poster')].filter(Boolean) : [], duration: 520, total: 680 });
    var y0a = cim ? Math.min(0, coverTop) : splitY, y0b = cim ? y0a : splitY - h.dT, y1a = splitY, y1b = splitY + h.dB, anchor = null;
    function ty(v) { return 'translate3d(0,' + v + 'px,0)'; }
    // «пиксели света» лежат над картинкой и под кнопками; проявляются, когда интерфейс уже почти ушёл
    var glow = document.createElement('div'); glow.className = 'vglow'; d.insertBefore(glow, d.firstChild);
    function sprinkle() {
      var p = dust(n, faceZone(ims[1].getAttribute('src'), box, W, H)); glow.textContent = ''; if (!p) return;
      glow.appendChild(p); if (p.animate) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'linear' });
    }
    app.insertBefore(back, app.firstChild); app.appendChild(d);
    h.add(glow, [{ opacity: 0 }, { opacity: 1 }], 320, 'linear', 360);
    if (still) {
      w1.style.transform = ty(-H); w2.style.transform = ty(H);
      h.add(back, [{ opacity: 0 }, { opacity: 1 }]); h.add(d, [{ opacity: 0 }, { opacity: 1 }]);
    } else {
      // окно картинки: верхняя и нижняя кромки идут вместе с кусками интерфейса, сама картинка стоит в экранных координатах
      h.add(w1, [{ transform: ty(y1a - 2 * H) }, { transform: ty(y1b - 2 * H) }], 520);
      h.add(w2, [{ transform: ty(y0a - y1a + 2 * H) }, { transform: ty(y0b - y1b + 2 * H) }], 520);
      h.add(pic, [{ transform: ty(-y0a) }, { transform: ty(-y0b) }], 520);
      anchor = h.add(flip, cim ? fromCover(splitY, h.dB) : [{ transform: 'translate3d(' + -W * 0.04 + 'px,' + -H * 0.04 + 'px,0) scale(1.08)' }, { transform: 'translate3d(0px,0px,0) scale(1)' }], 520);
      var edge = back.querySelector('.vedge');
      // мягкий край нижней части: едет вместе с ней всю дорогу и гаснет только у самого низа экрана
      h.add(edge, [{ transform: ty(splitY) }, { transform: ty(splitY + h.dB) }], 520);
      // из обложки край проявляется постепенно, пока растворяется её подсветка: в первом кадре картинка та же, что в читалке
      var soft = cim ? .45 : 1;
      h.add(edge, [{ opacity: cim ? 0 : 1 }, { opacity: soft, offset: .5 }, { opacity: soft, offset: .62 }, { opacity: 0 }], 520, 'linear');
      if (cover) {
        cover.classList.add('parted');
        // подсветка обложки не пропадает разом: остаётся на месте и растворяется вместе с уходом интерфейса (и так же возвращается)
        var tint = cover.querySelector('.shade'), dots = cover.querySelector('.dust'), gone = [{ opacity: 1 }, { opacity: 0 }];
        var long = h.T - 2;  // на 2 мс короче жеста: при равной длине Chrome на обратном ходу сразу показывает подсветку непрозрачной
        h.add(tint, gone, long, EASE_TINT);
        var tail = document.createElement('i'); tail.className = 'vtail'; tail.style.top = splitY + 'px'; back.appendChild(tail);
        h.add(tail, gone, long, EASE_TINT);
        if (dots) h.add(dots, gone, long, EASE_TINT);
      }
      var from = function (el, y, delay, dur) { if (el) h.add(el, [{ translate: '0px ' + y + 'px', opacity: 0 }, { translate: '0px 0px', opacity: 1 }], dur || 240, EASE_IN, delay); };
      from(d.querySelector('.back'), -100, 400); from(d.querySelector('.vtitle'), -100, 420); from(d.querySelector('.vshare'), -100, 440);
      from(label, 140, 410); from(sbtn, 140, 440);
      h.add(d.querySelector('.vshade'), [{ opacity: 0 }, { opacity: 1 }], 320, 'linear', 360);
    }
    if (now) h.seek(h.T); else h.play(1);
    setTimeout(function () { if (viewer === d) { addSides(); sprinkle(); } }, h.T + 60);  // в документ — когда движение кончилось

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
      sprinkle();  // у новой картинки лица в других местах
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
      // чуть медленнее общего обратного хода: подсветка обложки возвращается около 600 мс
      h.play(-1.1, function () {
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
  /* ---------- Главная ---------- */
  /* ---------- Бриф ядра v2 (2026-11-28): масштаб экосистемы — лаунчер форматов, баннеры, лента читалки, каталог ---------- */
  // Живые форматы лаунчера и ~15 идей «скоро» (демо-каталог без пакетов; список ждёт утверждения Самуила)
  var LIVE2 = [['bsa.map', 'fmap', 'Карта'], ['bsa.dossier', 'fperson', 'Персонажи'], ['bsa.research', 'fguide', 'Путеводитель'], ['bsa.illustrations', 'fill', 'Иллюстрации']];
  var SOON2 = [['faudio', 'Вслух'], ['fchrono', 'Хронология'], ['flex', 'Оригинал'], ['fmusic', 'Музыка'], ['fquiz', 'Квиз'], ['fnotes', 'Заметки'], ['fcards', 'Открытки'], ['ffeast', 'Праздники'], ['ftree', 'Родословие'], ['ftr', 'Переводы'], ['fpod', 'Подкаст'], ['ffriend', 'Вдвоём'], ['fjournal', 'Дневник'], ['fcomic', 'Комиксы'], ['fmem', 'Запомнить']];
  function soonMsg(n) { return 'В полной версии: «' + n + '» — формат от сообщества.'; }
  function fold() { return '<i class="fold"><b></b><b></b><b></b><b></b></i>'; }
  // Главная «Первый свет»: сетка всех форматов 5×N — первый ряд действующие (художественные плитки), ниже идеи сообщества
  var SOFT = { 'Путеводитель': 'Путе&shy;водитель', 'Иллюстрации': 'Иллю&shy;страции', 'Хронология': 'Хроно&shy;логия', 'Родословие': 'Родо&shy;словие', 'Праздники': 'Празд&shy;ники', 'Ключевые стихи': 'Ключевые стихи' };
  var SOON_TONE = { faudio: 'c', fchrono: 'c', flex: 'c', fmusic: 'w', fquiz: 'v', fnotes: 'c', fcards: 'w', ffeast: 'w', ftree: 'c', ftr: 'c', fpod: 'v', ffriend: 'v', fjournal: 'w', fcomic: 'w', fmem: 'c' };
  function launcher() {
    var act = LIVE2.slice(); if (H.status('bsa.keyverses').installed) act.push(['bsa.keyverses', 'star', 'Ключевые стихи']);
    var lab = function (t) { return SOFT[t] || esc(t); }, k = 0, cell = function (cls, attrs, ic, t) { var c = k % 5, r = Math.floor(k / 5); k++; return '<button class="wc ' + cls + '" style="--c:' + c + ';--r:' + r + '" ' + attrs + '><i>' + ic + '</i><span>' + lab(t) + '</span></button>'; };
    var live = act.map(function (x) { return cell('live' + (H.status(x[0]).enabled ? '' : ' off'), 'data-act="fmtlib" data-id="' + x[0] + '"', FMT[x[0]] ? fthumb(x[0]) : I(x[1], 24), x[2]); });
    live.push(cell('live' + (H.status('bsa.game').enabled ? '' : ' off'), 'data-act="fmtlib" data-id="bsa.game"', fthumb('bsa.game'), 'Игры'));
    k = Math.ceil(k / 5) * 5;
    var soon = SOON2.map(function (x) { return cell('soon t-' + (SOON_TONE[x[0]] || 'c'), 'data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"', I(x[0], 23, 'currentColor', 1.75), x[1]); });
    var on = act.filter(function (x) { return H.status(x[0]).enabled; }).length + (H.status('bsa.game').enabled ? 1 : 0), all = act.length + 1 + SOON2.length;
    return '<section class="wow" aria-label="Форматы"><div class="wglow" aria-hidden="true"></div><div class="wh"><b>Форматы</b><span class="cnt"><em>' + on + '</em> из ' + all + '</span><button class="wplus" data-act="ws" data-id="shop" aria-label="Мастерская: добавить формат">' + I('plus', 18, 'currentColor', 2.4) + '</button></div>' +
      '<div class="wgrid">' + live.join('') + '</div><div class="wsep"><span>Скоро в Мастерской</span><i></i><em>' + SOON2.length + '</em></div><div class="wgrid soon">' + soon.join('') + '</div></section>';
  }
  function banners(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, bm = ui.bm && ui.bm.ch === n ? ui.bm : { ch: n, v: 1 }, total = CH[n].verses.length;
    var left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 150));
    var pct = Math.round(100 * (bm.v - 1) / total), cont = bm.v > 1 || H.readCount();
    var go = '<span class="go3"><span class="t"><span class="m">' + (cont ? 'Продолжить · стих ' + bm.v : 'Начать чтение') + '</span><span class="idt"><b>' + n + '</b><span><em>Глава</em>Евангелие от Иоанна</span></span><span class="s">' + (bm.v > 1 ? 'ещё ' + left + ' мин · ' + pct + '%' : chMeta(n)) + '</span><span class="bar"><i style="width:' + pct + '%"></i></span></span><span class="go">' + I('arrow', 22, 'currentColor', 2.2) + '</span></span>', out = [];
    out.push('<div class="bn hero' + (img ? '' : ' typo') + '"><button class="pic" data-act="continue" aria-label="' + (cont ? 'Продолжить' : 'Начать') + ' чтение главы ' + n + '">' + (img ? '<img src="' + img + '" alt="" data-focus="' + (b.focus || 0.5) + '" data-safe="' + (b.safe || [b.focus - 0.11, b.focus + 0.11]).join(',') + '"' + (b.heads ? ' data-heads="' + b.heads.join(',') + '"' : '') + '>' : '') + '</button>' +
      '<button class="gob" data-act="continue">' + go + '</button></div>');
    var vd = VERSE['JHN.4.24'];
    if (vd) out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/verse.webp)"><span class="m">Стих дня · ' + ref(vd.id) + '</span><q>' + esc(vd.t) + '</q><button class="cta" data-act="goverse" data-id="' + vd.id + '">Открыть в тексте</button></div>');
    var gb = gz('home.banners')[0];
    if (gb) out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/guide.webp)"><span class="mas">' + MASCOT(104, 'joy') + '</span><span class="m">Путеводитель</span><b>' + esc(gb.title) + '</b><span class="s">' + esc(gb.subtitle || '') + '</span><button class="cta" data-act="open" data-open="' + esc(gb.open) + '" data-params="' + esc(JSON.stringify(gb.params || {})) + '">' + esc(gb.cta || 'Открыть') + '</button></div>');
    out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/chrono.webp)"><span class="m">Скоро в Мастерской</span><b>Хронология</b><span class="s">События четырёх Евангелий на одной линии · ждут 1,2 тыс.</span><button class="cta" data-act="ws" data-id="shop">Смотреть идеи</button></div>');
    return out;
  }
  function renderHome() {
    var n = (ui.bm && ui.bm.ch) || ui.ch, bs = banners(n);
    var intro = !ui.homeSeen; ui.homeSeen = true;
    return '<div class="screen home-wow' + (intro ? ' intro' : '') + '"><div class="scroll" id="hscroll"><header class="hhd"><img src="assets/brand/logo.webp" alt="Bible Super App"><button class="glass" data-act="search" aria-label="Поиск">' + I('search', 18, 'currentColor', 2) + '</button></header>' +
      '<div class="hcar"><div class="htr" id="htr">' + bs.join('') + '</div><div class="hdots" id="hdots" aria-hidden="true">' + bs.map(function (x, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div></div>' +
      '<div class="hfade" aria-hidden="true"></div>' + launcher() + '<p class="hpromise">Текст Библии неизменен. Форматы работают вокруг него.</p>' + '<div class="pad-nav"></div></div></div>';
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
    chapterLight(sc);
  }
  // Свет главы: два цвета из обложки (тёплый — из светлых участков, глубокий — из низа) продолжаются под сеткой форматов
  var LIGHT = {};
  function chapterLight(sc) {
    var img = sc.querySelector('.bn.hero .pic img:not(.flowin)'), box = sc.closest('.screen'); if (!img || !box) return;
    function put(c) { box.style.setProperty('--gA', c[0]); box.style.setProperty('--gB', c[1]); box.classList.add('lit'); }
    if (LIGHT[img.src]) return put(LIGHT[img.src]);
    function go() {
      try {
        var cv = document.createElement('canvas'), w = 12, h = 16; cv.width = w; cv.height = h; var x = cv.getContext('2d'); x.drawImage(img, 0, 0, w, h);
        var d = x.getImageData(0, 0, w, h).data, best = null, bl = -1, lo = [0, 0, 0], n = 0;
        for (var i = 0; i < d.length; i += 4) { var r = d[i], g = d[i + 1], b = d[i + 2], l = r + g + b, sat = Math.max(r, g, b) - Math.min(r, g, b); if (l + sat * 2 > bl && l < 700) { bl = l + sat * 2; best = [r, g, b]; } if (i / 4 >= w * h * 0.6) { lo[0] += r; lo[1] += g; lo[2] += b; n++; } }
        var c = ['rgb(' + best.join(',') + ')', 'rgb(' + lo.map(function (v) { return Math.round(v / n); }).join(',') + ')']; LIGHT[img.src] = c; put(c);
      } catch (e) {}
    }
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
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
  // Перетекание стиля: новая картинка, уже распакованная, мягко входит поверх старой со стороны свайпа,
  // старая чуть уходит навстречу. Быстрые повторные нажатия: прошлое перетекание доводится сразу, рисуется последнее
  function styleFlow(im, src, data, dir, done) {
    if (!im || !src) return;
    var job = im._flow = {}, pre = new Image();
    pre.src = src;
    function run() {
      if (im._flow !== job || !im.isConnected) return;
      if (im._end) im._end();
      function put(x) { Object.keys(data).forEach(function (k) { x.dataset[k] = data[k]; }); }
      function plain() { put(im); im.onload = function () { frame(im); }; im.src = src; if (done) done(); }
      if (!im.animate || !pre.naturalWidth) return plain();
      var still = reduced(), d = dir < 0 ? -1 : 1, ms = still ? 200 : 440;
      pre.className = im.className + ' flowin'; pre.style.cssText = im.style.cssText; pre.alt = ''; pre.setAttribute('aria-hidden', 'true'); Object.keys(im.dataset).forEach(function (k) { pre.dataset[k] = im.dataset[k]; }); put(pre);  // data-t и прочее — чтобы кадр новой картинки совпал с итоговым
      im.after(pre); frame(pre);
      var a = pre.animate(still ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: d * 7 + '% 0', scale: '1.06' }, { opacity: 1, translate: '0% 0', scale: '1' }], { duration: ms, easing: still ? 'linear' : EASE_IN, fill: 'forwards' });
      var out = still ? null : im.animate([{ translate: '0% 0' }, { translate: -d * 3 + '% 0' }], { duration: ms, easing: EASE_IN, fill: 'forwards' });
      var timer = setTimeout(end, ms + 250);
      a.onfinish = end;
      function end() {
        if (im._end !== end) return;
        im._end = null; clearTimeout(timer); a.onfinish = null;
        plain(); if (out) out.cancel();
        var gone = function () { pre.remove(); };
        if (im.decode) im.decode().then(function () { frame(im); gone(); }, gone); else gone();
      }
      im._end = end;
    }
    if (pre.decode) pre.decode().then(run, run); else pre.onload = pre.onerror = run;
  }
  // подпись стиля входит с той же стороны, что и картинка
  function labelFlow(el, dir) {
    if (el && el.animate) el.animate(reduced() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: (dir < 0 ? -8 : 8) + 'px 0' }, { opacity: 1, translate: '0px 0' }], { duration: 360, easing: EASE_IN });
  }
  // Кнопка стиля: меняем текст на месте, ширина плавно подстраивается (~250 мс)
  function styleBtnSwap(bt, n, b, s, dir) {
    var w0 = bt.offsetWidth, nm = bt.querySelector('.nm'), ct = bt.querySelector('.ct'), name = (s.list[s.k] || {}).name || styleName(b);
    if (!nm || !ct) { bt.outerHTML = styleBtn(n, b, s); return; }
    nm.textContent = name; [].forEach.call(ct.children, function (d, i) { d.classList.toggle('on', i === s.k); }); bt.querySelector('.mid').setAttribute('aria-label', 'Стиль иллюстрации: ' + name + '. Следующий');
    labelFlow(nm, dir);
    var w1 = bt.offsetWidth; if (!bt.animate || reduced() || w0 === w1) return;
    bt.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: 300, easing: EASE_IN });
  }
  function nextStyle(n, pick, dir, ready) {   // ready — картинка уже на экране (смена из открытой иллюстрации)
    var s = styleSet(n); if (!s || !s.list.length) return;
    if (!ui.styleHint) { ui.styleHint = true; saveUi(); }
    if (pick) { var to = s.list.map(function (x) { return x.id; }).indexOf(pick); if (to === s.k) return; dir = to < s.k ? -1 : 1; }
    else { dir = dir || 1; pick = s.list[(s.k + dir + s.list.length) % s.list.length].id; }
    BSA.settings.set('bsa.illustrations', 'styleId', pick);
    var bb = ill(n); if (!bb) return render();
    var data = { focus: bb.focus || 0.5 }; if (bb.safe) data.safe = bb.safe.join(','); if (bb.heads) data.heads = bb.heads.join(',');
    if (ui.tab === 'bible' && !ui.stack.length) {  // в читалке — только картинка и кнопка, без перерисовки и прокрутки
      app.querySelectorAll('.sty').forEach(function (r) { var on = r.dataset.id === pick; r.classList.toggle('on', on); r.setAttribute('aria-pressed', on); r.querySelector('.ck').innerHTML = on ? I('check', 16, 'currentColor', 2.6) : ''; r.querySelector('.t span').textContent = on ? 'Сейчас на обложке' : 'Показать на обложке'; });
      var c = app.querySelector('.cover.rc'), im = c && c.querySelector('img.ill:not(.flowin)'), bt = c && c.querySelector('.sbtn3');
      delete data.safe;
      if (im) {
        if (ready) { if (im._end) im._end(); im._flow = null; im.dataset.focus = data.focus; im.onload = function () { frame(im); }; im.src = bb.image; if (im.complete) frame(im); }
        else styleFlow(im, bb.image, data, dir);
      }
      if (bt) styleBtnSwap(bt, n, bb, styleSet(n), dir);
      return;
    }
    var hero = ui.tab === 'home' && !ui.stack.length && app.querySelector('.bn.hero'), him = hero && hero.querySelector('.pic img:not(.flowin)');
    if (him) {  // на главной — только картинка героя; свет под сеткой подхватывает новые цвета
      styleFlow(him, bb.image, data, dir, function () { var sc = document.getElementById('hscroll'); if (sc) chapterLight(sc); });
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
  function hintBusy() { return !!app.querySelector('.gcl,.gbub:not(.wait):not(.out),.shint,.gn,.gchip.hint'); }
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
  // План главы: события, образы и новые персонажи по порядку стихов
  var FIRSTCH = null;
  function firstCh(id) {
    if (!FIRSTCH) { FIRSTCH = {}; Object.keys(MENT).forEach(function (v) { var c = chOf(v); MENT[v].forEach(function (m) { if (!(FIRSTCH[m.e] <= c)) FIRSTCH[m.e] = c; }); }); }
    return FIRSTCH[id] || 99;
  }
  function planTab(n) {
    var p = gPlan(), c = p && p.chapters[n - 1], pts = [], seen = {};
    function vn(v) { return vOf(v); }
    ((c && c.events) || []).forEach(function (e) { var v = String(e.ref).split('-')[0]; pts.push({ n: vn(v), h: tlRow('ev' + (e.state === 'done' ? ' done' : e.state === 'current' ? ' now' : ''), 'goverse', v, e.title, rangeRef(e.ref) + (e.state === 'done' ? ' · прочитано' : '')) }); });
    ((p && p.images && p.images.items) || []).forEach(function (t) {
      var tv = t.verseId; if (!tv || chOf(tv) !== n) return;
      pts.push({ n: vn(tv) + 0.5, h: tlRow('tr' + (t.open ? ' done' : ''), 'goverse', tv, t.open ? 'Образ: ' + t.line : 'Образ ' + t.n + ' · откроется в тексте', rangeRef(tv)) });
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
  function openLayers(instant) {
    var rows = LIVE2.concat([['bsa.game', 'fgame', 'Заместитель Пилата']], H.status('bsa.keyverses').installed ? [['bsa.keyverses', 'star', 'Ключевые стихи']] : []).map(function (x) {
      var st = H.status(x[0]), f = FMT[x[0]];
      return '<button class="lrow" data-act="lswitch" data-id="' + x[0] + '"><span class="li">' + I(x[1], 20) + '</span><span class="t"><b>' + x[2] + '</b><span>' + esc(!st.enabled && st.wanted ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span><span class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '"></span></button>';
    }).join('');
    openSheet('<div class="pad"><div><h2>Слои главы</h2><span class="meta">Форматы поверх текста. Сам текст не меняется.</span></div><div class="lrows">' + rows +
      '<button class="lrow" data-act="lmarks"><span class="li">' + I('ftext', 20) + '</span><span class="t"><b>Разметка в тексте</b><span>Подчёркивания и значки на поле</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>' +
      '<button class="link-card" style="justify-content:space-between" data-act="meet">Материал к встрече' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="aa">Размер текста и тема' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="ws" data-id="shop">Ещё ' + SOON2.length + ' форматов в Мастерской' + I('right', 18, 'var(--accent)', 2) + '</button></div>', { instant: instant, label: 'Слои' });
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
  function meetBtn(n) { return (window.BSA_MEETING || {})['JHN.' + n] ? '<button class="link-card" style="justify-content:space-between;margin:0 16px 14px;width:auto" data-act="meet" data-ch="' + n + '"><span class="t"><b>Материал к встрече</b><span class="s">Вопросы и ключевые стихи для группы</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' : ''; }
  function openMeeting(n, y) {
    n = n || ui.ch; var d = meetData(n), h; meetCur = n;
    if (!d) { toast('Материал к этой главе ещё готовится'); return; }
    function go(x) { return '<button class="link-card" data-act="mgo" data-id="' + x.id + '"><span class="t"><b>' + esc(x.r) + '</b></span>' + I('right', 16, 'var(--accent)', 2) + '</button>'; }
    function nb(k, l) { return meetData(k) ? '<button class="btn ghost" data-act="mnav" data-ch="' + k + '" style="flex:1">' + l + '</button>' : '<span style="flex:1"></span>'; }
    h = '<div class="pad"><div class="mtbar" style="position:static;padding:0">' + nb(n - 1, '‹ Ин ' + (n - 1)) + nb(n + 1, 'Ин ' + (n + 1) + ' ›') + '</div><div><h2>Ин ' + n + ' — материал к встрече</h2><span class="meta">Черновик редакции BSA — требует проверки служителем</span></div>' +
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
      '<button class="lrow" data-act="fmtopen" data-id="bsa.game"><span class="li">' + I('fgame', 20) + '</span><span class="t"><b>Заместитель Пилата</b><span>' + (gs.enabled ? 'Игра · 16+' : 'Формат выключен') + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Квиз для группы')) + '"><span class="li">' + I('fquiz', 20) + '</span><span class="t"><b>Квиз для группы</b><span>Идея · скоро</span></span></button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Запомнить стих')) + '"><span class="li">' + I('fmem', 20) + '</span><span class="t"><b>Запомнить стих</b><span>Идея · скоро</span></span></button></div></div>', { label: 'Игры' });
  }

  /* ---------- Мастерская: каталог ---------- */
  var WSCAT = [['all', 'Все'], ['study', 'Изучение'], ['art', 'Иллюстрации'], ['maps', 'Карты'], ['games', 'Игры'], ['audio', 'Аудио'], ['make', 'Творчество']];
  var PACKS = [
    { id: 'youth', name: 'Молодёжка: старт', by: 'Лидер Артём', bg: '#3A5A2E', img: 'assets/home/guide.webp', items: ['bsa.research', 'bsa.map', 'bsa.dossier', 'fquiz'], desc: 'Набор для первой встречи молодёжной группы: план чтения, карта, люди и квиз на 10 минут.' },
    { id: 'deep', name: 'Глубже в текст', by: 'Мария С.', bg: '#2B3E5C', img: 'assets/home/chrono.webp', items: ['flex', 'fchrono', 'ftr', 'bsa.dossier'], desc: 'Для тех, кто читает медленно: оригинал, хронология, переводы рядом и люди главы.' },
    { id: 'kids', name: 'Читаем с детьми', by: 'Команда BSA', off: true, bg: '#5A3A4A', img: 'assets/home/verse.webp', items: ['bsa.illustrations', 'faudio', 'fcomic'], desc: 'Иллюстрации, чтение вслух и комиксы — чтобы глава запоминалась картинкой.' }
  ];
  var NEWW = [
    { k: 'bsa.illustrations', d: 'Картинка к каждой главе', ic: 'fill', name: 'Стили иллюстраций', by: 'Команда BSA', off: true, cat: 'art', meta: '★ 4,8', dl: '1,2 тыс.' },
    { k: 'bsa.keyverses', d: 'Главные стихи прямо в тексте', ic: 'star', name: 'Ключевые стихи', by: 'Команда BSA', off: true, cat: 'study', meta: 'Черновик' },
    { k: 'fchrono', d: 'Лента событий Евангелия', ic: 'fchrono', name: 'Хронология', by: 'Мария С.', cat: 'study', meta: 'ждут 1,2 тыс.' },
    { k: 'faudio', d: 'Глава голосом диктора', ic: 'faudio', name: 'Чтение вслух', by: 'Даниил К.', cat: 'audio', meta: 'ждут 890' },
    { k: 'bsa.map', d: 'Места и пути из текста', ic: 'fmap', name: 'Карта «Земля Евангелий»', by: 'Команда BSA', off: true, cat: 'maps', meta: '★ 4,9', dl: '2,4 тыс.' },
    { k: 'fquiz', d: 'Вопросы для встречи группы', ic: 'fquiz', name: 'Квиз для группы', by: 'Лидер Артём', cat: 'games', meta: 'ждут 410' },
    { k: 'fcards', d: 'Открытка со стихом за минуту', ic: 'fcards', name: 'Открытки со стихом', by: 'Аня Л.', cat: 'make', meta: 'ждут 260' }
  ];
  function fmtIc(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0] || SOON2.filter(function (x) { return x[0] === k; })[0]; return k === 'bsa.game' ? 'fgame' : !l ? 'plus' : l[0].indexOf('bsa.') === 0 ? l[1] : l[0]; }
  function fmtName(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0]; if (l) return l[2]; var s = SOON2.filter(function (x) { return x[0] === k; })[0]; return s ? s[1] : k; }
  function newRow(x) {
    var live = x.k.indexOf('bsa.') === 0, added = live && H.status(x.k).wanted;
    return '<div class="wit"' + (live ? ' role="button" tabindex="0" data-act="fmtopen" data-id="' + x.k + '"' : ' role="button" tabindex="0" data-act="toast" data-msg="' + esc(soonMsg(x.name)) + '"') + '><span class="li">' + I(x.ic, 21) + '</span><span class="t"><b>' + (x.off ? esc(x.name.replace(/\s+\S+$/, '')) + ' <span class="nw">' + esc(x.name.split(/\s+/).pop()) + '<span class="shield" title="Официальный формат">' + I('shield', 14, 'var(--lime)', 2) + '</span></span>' : esc(x.name)) + '</b><span class="d">' + esc(x.d || '') + '</span><span>' + esc(x.by + ' · ' + x.meta) + '</span></span>' +
      (live ? (added ? '<span class="inst">' + I('check', 15, 'currentColor', 2.6) + 'Установлен</span>' : '<button class="add" data-act="lswitch2" data-id="' + x.k + '">Добавить</button>') : '<button class="soonb" data-act="toast" data-msg="' + esc(soonMsg(x.name)) + '">Скоро</button>') + '</div>';
  }
  function wsShop() {
    var cat = ui.wsCat || 'all', list = NEWW.filter(function (x) { return cat === 'all' || x.cat === cat; });
    var live = list.filter(function (x) { return x.k.indexOf('bsa.') === 0; }), soon = list.filter(function (x) { return x.k.indexOf('bsa.') !== 0; });
    var feat = cat === 'all' || cat === 'games' ? '<button class="wfeat" data-act="fmtopen" data-id="bsa.game"><img src="formats/game/assets/cover.webp" alt="" loading="lazy"><span class="sh"></span><span class="t"><span class="k">Выбор редакции · 16+</span><b>Заместитель Пилата</b><span class="s">Кесария, 29 год. У каждого решения есть цена</span></span><span class="cta">Играть' + I('right', 16, 'currentColor', 2.4) + '</span></button>' : '';
    return '<div class="chips3" role="tablist" aria-label="Категории">' + WSCAT.map(function (c) { return '<button role="tab" class="' + (cat === c[0] ? 'on' : '') + '" data-act="wscat" data-id="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' + feat +
      '<div class="sh3"><b>Сборки</b><span>От лидеров и команды</span></div><div class="packs3">' + PACKS.map(function (p) {
        return '<button class="pack3" style="--pbg:' + p.bg + '" data-act="page" data-id="pack" data-p="' + p.id + '">' + (p.img ? '<img class="pim" src="' + p.img + '" alt="" loading="lazy">' : '') + '<span class="psh"></span><span class="ics">' + p.items.slice(0, 4).map(function (k) { return '<i>' + I(fmtIc(k), 17) + '</i>'; }).join('') + '</span><b>' + esc(p.name) + '</b><span>' + esc(p.by) + ' · ' + p.items.length + ' ' + plural(p.items.length, 'формат', 'формата', 'форматов') + '</span></button>';
      }).join('') + '</div>' +
      (live.length ? '<div class="sh3"><b>Доступно сейчас</b><span>' + live.length + '</span></div><div class="wlist">' + live.map(newRow).join('') + '</div>' : '') +
      (soon.length ? '<div class="sh3"><b>Скоро</b><span>Ждут читатели</span></div><div class="wlist soon">' + soon.map(newRow).join('') + '</div>' : '') +
      (!live.length && !soon.length ? '<div class="empty" style="padding:18px">В этой категории пока пусто</div>' : '') +
      '<div class="wauth"><button class="author3 main" data-act="page" data-id="author"><span class="li">' + I('plus', 26, 'currentColor', 2.2) + '</span><span class="t"><b>Стать автором</b><span>Сделать свой формат для BSA и поделиться им с читателями</span></span>' + I('right', 22, 'var(--ink)', 2.2) + '</button>' +
      '<button class="author3 qr" data-act="toast" data-msg="В полной версии: добавление формата по QR-коду."><span class="li">' + I('qr', 26, 'currentColor', 2) + '</span><span class="t"><b>Добавить по QR</b><span>Формат от лидера группы или друга</span></span>' + I('right', 22, 'var(--accent)', 2.2) + '</button></div>';
  }
  function pagePack(id) {
    var p = PACKS.filter(function (x) { return x.id === id; })[0]; if (!p) return titled('Сборка', '');
    var rows = p.items.map(function (k) { var live = k.indexOf('bsa.') === 0, st = live ? H.status(k) : null; return '<div class="wit"><span class="li">' + I(fmtIc(k), 21) + '</span><span class="t"><b>' + esc(fmtName(k)) + '</b><span>' + (live ? (st.wanted ? 'Подключён' : 'Официальный формат') : 'Идея · скоро') + '</span></span>' + (live ? (st.wanted ? I('check', 18, 'var(--lime)', 2.4) : '') : '') + '</div>'; }).join('');
    var avail = p.items.filter(function (k) { return k.indexOf('bsa.') === 0; }), onN = avail.filter(function (k) { return H.status(k).wanted; }).length, soonN = p.items.length - avail.length;
    return shell('<div class="pkhead" style="--pbg:' + p.bg + '">' + (p.img ? '<img class="pim" src="' + p.img + '" alt="">' : '') + '<span class="psh"></span><span class="ics">' + p.items.map(function (k) { return '<i>' + I(fmtIc(k), 22) + '</i>'; }).join('') + '</span><span class="mono">Сборка · ' + esc(p.by) + '</span><h1>' + esc(p.name) + '</h1><p>' + esc(p.desc) + '</p></div><div class="wlist" style="margin-top:6px">' + rows + '</div><p class="meta" style="margin:14px 20px">Идеи «скоро» подключатся сами, когда появятся в Мастерской.</p>',
      { fix: (onN < avail.length ? '<button class="btn w" data-act="packadd" data-id="' + p.id + '">Подключить ' + (avail.length - onN) + ' ' + plural(avail.length - onN, 'формат', 'формата', 'форматов') + '</button>' : '<div class="pkdone">' + I('check', 18, 'currentColor', 2.4) + 'Всё доступное подключено</div>') });
  }
  function pageAuthor() {
    return shell('<div class="pkhead" style="background:linear-gradient(160deg,color-mix(in srgb,var(--lime) 22%,var(--surface)),var(--ground) 92%)"><span class="ics"><i>' + I('plus', 22) + '</i></span><span class="mono">Мастерская · для авторов</span><h1>Стать автором</h1><p>Формат — это данные и логика поверх текста: карты, игры, иллюстрации, планы. Текст Писания формат не меняет.</p></div>' +
      '<ol class="steps3"><li><b>Идея</b><span>Опишите формат и кому он нужен.</span></li><li><b>Пакет</b><span>Соберите по контракту форматов: зоны, якоря на стихи, данные.</span></li><li><b>Проверка</b><span>Команда смотрит текст и источники, ставит значок доверия.</span></li><li><b>Публикация</b><span>Формат появляется в каталоге, его добавляют в сборки.</span></li></ol>',
      { fix: '<button class="btn w" data-act="toast" data-msg="В полной версии: кабинет автора.">Оставить заявку</button>' });
  }
  function fmtFind(q) {
    var all = LIVE2.map(function (x) { return [x[0], x[1], x[2], 'Официальный формат']; }).concat([['bsa.game', 'fgame', 'Заместитель Пилата', 'Игра · 16+']]).concat(SOON2.map(function (x) { return [x[0], x[0], x[1], 'Идея · скоро']; }))
      .concat(PACKS.map(function (p) { return ['pack:' + p.id, 'fws', p.name, 'Сборка · ' + p.by]; }));
    return all.filter(function (x) { return x[2].toLowerCase().indexOf(q) >= 0; }).slice(0, 6).map(function (x) {
      var act = x[0].indexOf('pack:') === 0 ? 'data-act="page" data-id="pack" data-p="' + x[0].slice(5) + '"' : x[0].indexOf('bsa.') === 0 ? 'data-act="fmtopen" data-id="' + x[0] + '"' : 'data-act="toast" data-msg="' + esc(soonMsg(x[2])) + '"';
      return '<button class="erow" ' + act + '><span class="evi">' + I(x[1], 20) + '</span><span class="t"><b>' + esc(x[2]) + '</b><span>' + esc(x[3]) + '</span></span></button>';
    });
  }
  /* Профиль: мои форматы, сборки, авторы */
  function profMine() {
    var mine = LIVE2.filter(function (x) { return H.status(x[0]).wanted; });
    return '<div class="sec-h">Мои форматы <button data-act="ws" data-id="mine">Все</button></div><div class="flow3 pm"><div class="grid">' + mine.map(function (x) { return '<button class="ap" data-act="fmtopen" data-id="' + x[0] + '"><i>' + I(x[1], 23) + '</i><span>' + (SOFT[x[2]] || x[2]) + '</span></button>'; }).join('') +
      '</div></div>' +
      '<div class="sec-h">Мои сборки</div><button class="card" style="width:calc(100% - 32px)" data-act="ws" data-id="shop"><span class="thumb" style="background:var(--surface-2)">' + I('fws', 24) + '</span><span class="t"><b style="font:700 15px var(--f)">Сборок пока нет</b><span class="meta">Готовые наборы форматов от лидеров</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<div class="sec-h">Авторы</div><div class="auths">' + [['B', 'Команда BSA', 'var(--lime)', 'var(--ground)'], ['М', 'Мария С.', '#2B3E5C', 'var(--ink)'], ['А', 'Лидер Артём', '#3A5A2E', 'var(--ink)']].map(function (a) { return '<span><i style="background:' + a[2] + ';color:' + a[3] + '">' + a[0] + '</i>' + a[1] + '</span>'; }).join('') + '</div>';
  }


  /* ---------- Встреча: два экрана. Один стих (Ин 4:7): 1) включаем форматы, 2) нажимаем на текст ---------- */
  var onb = 0, obCard = '', obPend = [], obT = [];
  var OB_FMT = [['bsa.map', 'Карта'], ['bsa.dossier', 'Персонажи'], ['bsa.research', 'Путе&shy;водитель'], ['bsa.illustrations', 'Иллю&shy;страции'], ['bsa.game', 'Игры']];
  var OB = [
    ['Подключайте <br>форматы', 'Форматы подключаются в Мастерской. Текст Библии не меняется.', 'Дальше'],
    ['Нажимайте <br>на текст', 'Подчёркнутые слова и кнопки открывают форматы.', 'Начать читать']
  ];
  // что открывает каждое слово и кнопка: формат, картинка, заголовок, строка
  var OB_CARD = {
    jesus: ['bsa.dossier', 'Иисус Христос', 'Утомившись от пути, сел у колодца (4:6)'],
    woman: ['bsa.dossier', 'Женщина из Самарии', 'Пришла к колодцу за водой (4:7)'],
    place: ['bsa.map', 'Самария', 'Через неё шёл путь из Иудеи в Галилею (4:3–4)'],
    ask: ['bsa.research', 'Почему эта просьба удивила женщину?', 'Путеводитель отвечает со ссылками на источники'],
    ill: ['bsa.illustrations', 'Иллюстрация к главе 4', 'Стиль меняется прямо на картинке'],
    game: ['bsa.game', 'Заместитель Пилата', 'Игра по мотивам · 16+']
  };
  function obSel() { return ui.onbSel || OB_FMT.map(function (x) { return x[0]; }).filter(function (f) { return H.status(f).wanted; }); }
  function obOn(f) { return obSel().indexOf(f) >= 0 && obPend.indexOf(f) < 0; }
  function obStop() { obT.forEach(clearTimeout); obT = []; obPend = []; }
  function obReset() { obStop(); onb = 0; obCard = ''; ui.onbSel = null; }
  function obLater(ms, fn) { obT.push(setTimeout(function () { if (app.querySelector('.onb:not(.ob-ghost)')) fn(); }, ms)); }
  // «палец»: кольцо на том, что сейчас будто бы нажали
  function obFinger(el) {
    var d = app.querySelector('.onb:not(.ob-ghost)'); if (!d || !el) return;
    var r = el.getBoundingClientRect(), a = d.getBoundingClientRect(), k = a.width / d.offsetWidth || 1, f = document.createElement('i');
    f.className = 'ob-finger'; f.setAttribute('aria-hidden', 'true'); f.style.left = (r.left + r.width / 2 - a.left) / k + 'px'; f.style.top = (r.top + r.height / 2 - a.top) / k + 'px';
    d.appendChild(f); setTimeout(function () { f.remove(); }, 700);
  }
  function obBuild(d) {
    var st = styleSet(4), pic = st && st.list.length ? (st.list.filter(function (s) { return s.id === 'anime'; })[0] || st.list[0]).image : 'assets/ill/jhn4-anime.webp';
    var w = function (k, cls, text) { return '<button class="ob-w ' + cls + '" data-act="onbtap" data-id="' + k + '">' + text + '</button>'; };
    var v = esc(VERSE['JHN.4.7'].t).replace('женщина', w('woman', 'per', 'женщина')).replace('Самарии', w('place', 'pl', 'Самарии')).replace('Иисус', w('jesus', 'per', 'Иисус'));
    d.innerHTML = '<div class="ob-top"><img class="ob-logo" src="assets/brand/logo-mark.webp" alt="BSA"><ol class="ob-dots" aria-hidden="true"><li></li><li></li></ol><button class="ob-skip" data-act="onb" data-id="skip">Пропустить</button></div>' +
      '<div class="ob-stage"><button class="ob-art" data-act="onbtap" data-id="ill" aria-label="Иллюстрация к главе 4"><img src="' + pic + '" alt=""></button>' +
      '<div class="ob-verse"><span class="ob-eye">Евангелие от Иоанна · глава 4</span><p><sup>4:7</sup>' + v + '<button class="ob-qm" data-act="onbtap" data-id="ask" aria-label="Вопрос к стиху">?</button></p>' +
      '<button class="ob-game" data-act="onbtap" data-id="game">' + I('game', 18, 'currentColor', 2) + 'Играть по мотивам</button></div>' +
      '<div class="ob-under"><div class="ob-fmts" role="group" aria-label="Форматы">' + OB_FMT.map(function (x) { return '<button role="switch" data-act="onbsel" data-id="' + x[0] + '"><span class="ob-ic">' + fthumb(x[0]) + '</span><span class="ob-nm">' + x[1] + '</span><i class="ob-sw" aria-hidden="true"></i></button>'; }).join('') + '</div>' +
      '<div class="ob-card" aria-live="polite"></div></div></div>' +
      '<div class="ob-foot"><div aria-live="polite"><h1></h1><p></p></div><button class="btn w ob-go" data-act="onb"></button></div>';
  }
  function obCardHtml(k) {
    var c = OB_CARD[k], pic = k === 'jesus' ? '<span class="ob-pic dos"><img src="assets/chars/jesus-christ.webp" alt=""></span>'
      : k === 'woman' ? '<span class="ob-pic wom"><img src="assets/chars/samaritan-woman.webp" alt=""></span>'
      : k === 'place' ? '<span class="ob-pic land">' + (window.BSA_LAND ? BSA_LAND.svg('region:samaria', { w: 96, h: 68 }).replace(/<rect[^>]*fill="url\([^>]*>/g, '') : '') + '</span>'
      : '<span class="ob-pic">' + fthumb(c[0]) + '</span>';
    return pic + '<span class="t"><b>' + esc(c[1]) + '</b><span>' + esc(c[2]) + '</span></span>';
  }
  // Состояние экрана: что включено, какой шаг, какая карточка
  function obSync(d) {
    var s = OB[onb];
    d.dataset.step = onb;
    OB_FMT.forEach(function (x) { d.classList.toggle('has-' + x[0].slice(4), obOn(x[0])); });
    [].forEach.call(d.querySelectorAll('.ob-fmts button'), function (b) { b.setAttribute('aria-checked', obOn(b.dataset.id)); b.tabIndex = onb ? -1 : 0; });
    [].forEach.call(d.querySelectorAll('[data-act="onbtap"]'), function (b) { var live = onb === 1 && obOn(OB_CARD[b.dataset.id][0]); b.disabled = !live; b.classList.toggle('on', onb === 1 && obCard === b.dataset.id); });
    [].forEach.call(d.querySelectorAll('.ob-dots li'), function (li, i) { li.className = i === onb ? 'on' : ''; });
    var card = d.querySelector('.ob-card'), show = onb === 1 && obCard && obOn(OB_CARD[obCard][0]);
    if (show && card.dataset.k !== obCard) { card.dataset.k = obCard; card.innerHTML = obCardHtml(obCard); if (card.animate && !reduced()) card.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE_IN }); }
    var none = onb === 1 && !OB_FMT.some(function (x) { return obOn(x[0]); });
    if (none) { card.dataset.k = ''; card.textContent = 'Форматы выключены — остаётся только текст. Включить их можно в Мастерской.'; }
    card.classList.toggle('none', none); card.classList.toggle('show', !!show || none);
    var h = d.querySelector('.ob-foot h1'), go = d.querySelector('.ob-go');
    if (go.dataset.id !== (onb ? 'done' : 'next')) {
      h.innerHTML = s[0]; d.querySelector('.ob-foot p').textContent = s[1]; go.textContent = s[2]; go.dataset.id = onb ? 'done' : 'next';
      var wrap = h.parentNode; wrap.classList.remove('ob-in'); void wrap.offsetWidth; wrap.classList.add('ob-in');
    }
    d.setAttribute('aria-label', 'Знакомство с BSA, экран ' + (onb + 1) + ' из 2');
  }
  // Показ без слов: на первом экране сами включаются два формата, на втором сама открывается первая карточка
  function obDemo(d) {
    obStop();
    if (onb === 0) {
      if (ui.onbSel || reduced()) return;
      obPend = ['bsa.map', 'bsa.illustrations'].filter(function (f) { return obSel().indexOf(f) >= 0; });
      obPend.slice().forEach(function (f, i) {
        obLater(900 + i * 900, function () { obFinger(d.querySelector('.ob-fmts [data-id="' + f + '"] .ob-sw')); });
        obLater(1150 + i * 900, function () { obPend.splice(obPend.indexOf(f), 1); obSync(app.querySelector('.onb:not(.ob-ghost)')); });
      });
      return;
    }
    var k = ['jesus', 'place', 'ask', 'ill', 'game'].filter(function (x) { return obOn(OB_CARD[x][0]); })[0];
    if (!k || obCard) return;
    if (reduced()) { obCard = k; return; }
    obLater(900, function () { obFinger(app.querySelector('.onb:not(.ob-ghost) [data-act="onbtap"][data-id="' + k + '"]')); });
    obLater(1200, function () { obCard = k; obSync(app.querySelector('.onb:not(.ob-ghost)')); });
  }
  function showOnboarding() {
    var d = app.querySelector('.onb:not(.ob-ghost)'), fresh = !d;
    if (fresh) { d = document.createElement('div'); d.className = 'onb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); obBuild(d); app.appendChild(d); }
    if (fresh || +d.dataset.step !== onb) { d.dataset.step = onb; obDemo(d); }
    obSync(d);
    if (!d.contains(document.activeElement)) { d.tabIndex = -1; d.focus({ preventScroll: true }); }
  }
  // Переключатель на первом экране и нажатие на слово на втором
  function obToggle(id) {
    var sel = obSel().slice(), k = sel.indexOf(id), was = obPend.indexOf(id) >= 0;
    obStop();
    if (!was) { if (k >= 0) sel.splice(k, 1); else sel.push(id); }  // пока идёт показ, нажатие на «ещё не включённый» просто включает его
    ui.onbSel = sel; showOnboarding();
  }
  function obTap(k) { obStop(); obCard = k; showOnboarding(); }
  // Конец встречи: выбор форматов сохраняется, экран мягко гаснет поверх приложения
  function obFinish(read) {
    var d = app.querySelector('.onb:not(.ob-ghost)'), sel = ui.onbSel;
    if (sel) OB_FMT.forEach(function (x) { var on = sel.indexOf(x[0]) >= 0; if (H.status(x[0]).wanted !== on) setFormat(x[0], on); });
    obReset(); ui.onboarded = true; saveUi();
    if (d) d.remove();
    if (read) goRead(1); else render();
    if (d && !reduced()) { d.className += ' ob-ghost'; d.setAttribute('aria-hidden', 'true'); d.inert = true; app.appendChild(d); setTimeout(function () { d.remove(); }, 340); }
  }
  document.addEventListener('keydown', function (e) {
    var d = app.querySelector('.onb:not(.ob-ghost)'); if (d && e.key === 'Escape') { e.preventDefault(); obFinish(false); }
  });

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
      h += '<p class="meta wcnt">' + 'Включено ' + OFFICIAL.concat(kvIn ? ['bsa.keyverses'] : []).filter(function (f) { return H.status(f).wanted; }).length + ' · в каталоге ' + (LIVE2.length + SOON2.length + 1) + '</p><ul class="list">' + OFFICIAL.concat(kvIn ? ['bsa.keyverses'] : []).sort(function (a, b) { return (a === 'bsa.game') - (b === 'bsa.game'); }).map(function (fid) {
        var st = H.status(fid), f = FMT[fid];
        var blocked = !st.enabled && st.wanted;
        return (fid === 'bsa.game' ? '<li class="lsub">Игры</li>' : '') + '<li><div class="frow"><button style="display:contents;text-align:left" data-act="page" data-id="format" data-p="' + fid + '"><span class="thumb">' + fthumb(fid) + '</span><span class="t"><b>' + f.name + '</b><span class="s">' + esc(blocked ? 'Ждёт: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span></button><button class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '" aria-label="' + f.name + '" data-act="fswitch" data-id="' + fid + '"></button></div></li>';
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

  /* ---------- Профиль ---------- */
  function renderProfile() {
    var libs = [['research', 'Факты', BSA.discoveries.list('bsa.research', 'fact').length, OWL(26)], ['illustrations', 'Иллюстрации', H.readCount(), '<img loading="lazy" decoding="async" src="assets/ill/jhn4-anime.webp" alt="">'],
      ['map', 'Места', Object.keys(ENT.entities).filter(function (k) { return ENT.entities[k].type === 'place'; }).length, '<img loading="lazy" decoding="async" src="assets/map/flat/place-samaria.webp" alt="">'],
      ['dossier', 'Персонажи', Object.keys(ENT.entities).filter(function (k) { return ENT.entities[k].type === 'person'; }).length, '<img loading="lazy" decoding="async" src="assets/chars/jesus-christ.webp" alt="" style="background:#1F555B">']];
    var path = ''; for (var i = 1; i <= LAST; i++) path += '<span style="height:8px;border-radius:4px;background:' + (H.isRead(i) ? 'var(--ink)' : i === ui.ch ? 'var(--lime)' : 'var(--track)') + '"></span>';
    var h = '<div class="screen"><div class="scroll"><h1 class="ptitle">Профиль</h1>' +
      '<section class="jcard" aria-label="Путь по книге">' + '<div style="display:flex;justify-content:space-between;align-items:flex-end"><span style="display:flex;flex-direction:column;gap:4px"><span class="mono">Евангелие от Иоанна</span><b style="font:900 34px/1 var(--f)">' + H.readCount() + ' <span class="meta" style="font-size:16px">из ' + LAST + ' ' + plural(LAST, 'главы', 'глав', 'глав') + '</span></b></span><span class="ach plus" style="position:static;animation:none;box-shadow:none;border:0;background:rgba(184,224,38,.14);height:36px;padding:0 12px;border-radius:18px;color:var(--lime);font:900 15px var(--f);display:flex;align-items:center;gap:5px">' + starIc(15, 'var(--lime)') + H.sparks() + '</span></div><div style="display:grid;grid-template-columns:repeat(21,minmax(0,1fr));gap:3px">' + path + '</div>' + '</section>' +
      profMine() +
      '<div class="sec-h">Находки</div><ul class="list" style="margin-top:0">' + libs.map(function (l) { return '<li><button class="frow" style="padding:12px 14px" data-act="page" data-id="' + l[0] + '"><span class="thumb" style="width:40px;height:40px;border-radius:12px">' + l[3] + '</span><b style="flex:1;font:700 15px var(--f)">' + l[1] + '</b><span class="meta">' + (l[0] === 'map' || l[0] === 'dossier' ? 'в каталоге ' : '') + l[2] + '</span>' + I('right', 18, 'var(--accent)', 2) + '</button></li>'; }).join('') + '</ul>' +
      '<div class="sec-h">Настройки</div>' +
      '<button class="setrow" data-act="aa">Текст, тема и карта' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="setrow" data-act="lang">Язык<span class="setval">' + langName() + I('right', 18, 'var(--accent)', 2) + '</span></button>' +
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
    return '<div class="screen"><div class="scroll">' + body + '<div class="pad-nav"></div></div><div class="ptop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="ptt"></span>' + (opt.right || '') + '</div>' + (opt.fix ? '<div class="fixbtn">' + opt.fix + '</div>' : '') + '</div>';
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
    }
    return titled('Страница', '');
  }
  var ADDS = {
    'bsa.keyverses': [['star', 'Ключевые стихи в тексте', 'Лаймовая полоса слева и подпись у главных стихов каждой главы'], ['doc', 'Почему ключевой', 'По нажатию на подпись — одна строка пояснения'], ['shield', 'Черновик', 'Черновик редакции BSA — требует проверки служителем'], ['lock', 'Какие данные использует', 'Только текст главы. Ничего не отправляет и не собирает']],
    'bsa.illustrations': [['image', 'Обложка главы', 'Вертикальная иллюстрация перед текстом каждой главы'], ['style', 'Пять стилей', 'Кибердревность, Аниме, Динотопия, Кубический мир'], ['book', 'Коллекция', 'Иллюстрации прочитанных глав собираются в профиле']],
    'bsa.map': [['pin', 'Места в тексте', 'Подчёркнутые места открывают превью и карту'], ['route', 'Маршруты', 'Значок пути на поле: откуда и куда шли'], ['map', 'Карта', 'Земля Евангелий с событиями и участниками']],
    'bsa.dossier': [['person', 'Люди в тексте', 'Подчёркнутые имена открывают превью'], ['group', 'Связи', 'Родство, союзники, противники, встречи — только из Писания'], ['book', 'Полная карточка', 'Всё о каждом человеке в одном месте']],
    'bsa.research': [['q', 'Вопросы на полях', 'Значок «?» у трудных мест текста'], ['doc', 'Источники', 'Каждый ответ ссылается на Писание и историю'], ['star', 'Коллекции фактов', 'Факты о местах и народах, Искры за открытия']],
    'bsa.game': [['game', 'Игровой режим', 'Решения и их последствия по событиям Евангелия'], ['book', 'Сохранение по главам', 'Можно вернуться к любой главе'], ['book', 'Совет: сначала вся книга', 'Играть можно сразу; лучше после 21 главы Иоанна']]
  };
  var REV = { _: ['Алина', 'Удобно, что всё рядом с текстом и не уводит из главы.'], 'bsa.illustrations': ['Алина', 'Младший брат сам открыл главу, чтобы посмотреть картинку. Потом дочитал.'], 'bsa.map': ['Олег', 'Наконец понял, где Сихарь и почему путь шёл через Самарию. Карта открывается прямо из стиха.'], 'bsa.dossier': ['Ирина', 'Нажала на имя — и сразу видно, кто это и с кем связан. Для группы очень выручает.'], 'bsa.research': ['Тимур', 'План на 21 день держит в ритме, а вопросы после главы хорошо заходят на встрече.'], 'bsa.game': ['Денис', 'Сначала думал, что это просто карточки, но решения потом догоняют. Захотелось перечитать 18-ю главу.'] };
  function pageFormat(fid) {
    var f = FMT[fid], st = H.status(fid), m = H.man(fid) || {};
    var cover = fid === 'bsa.illustrations' ? split4() : fid === 'bsa.research' ? '<span class="fmasc"><img class="bg" src="assets/home/guide.webp" alt="">' + MPEEK('hello') + '</span>' : (f.cover || f.thumb) ? '<img src="' + (f.cover || f.thumb) + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '<span style="position:absolute;inset:0;background:linear-gradient(135deg,#2B3A41,#19252A);display:flex;align-items:center;justify-content:center">' + (f.icon === 'owl' ? OWL(120) : I(f.icon, 96, '#F2F6F8', 1.4)) + '</span>';
    var nw = (NEWW.filter(function (x) { return x.k === fid; })[0] || {}), rm = /★ ([\d,]+)/.exec(nw.meta || ''), rate = rm ? rm[1] : '4,8', dl = nw.dl || '1,2 тыс.';
    var stRow = '<div class="fstate"><span class="t"><b>' + (st.wanted ? (st.enabled ? 'Формат включён' : 'Включён, ждёт условий') : st.installed ? 'Формат выключен' : 'Не добавлен') + '</b><span>' + (st.wanted ? 'Работает в читалке и на главной' : 'Включите, чтобы он появился в читалке') + '</span></span><button class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '" aria-label="' + esc(f.name) + '" data-act="fswitch" data-id="' + fid + '"></button></div>';
    var body = '<div class="fcov">' + cover + '<span class="grad"></span></div><div class="fbody"><h1>' + esc(f.name) + '</h1>' + vmeta({ off: true, by: 'Команда BSA', rating: rate, dl: dl }) + stRow +
      '<p class="desc">' + esc(f.sub()) + '.</p>' + ((m.requires || []).length ? '<p class="meta">Работает вместе с: ' + m.requires.map(function (r) { return FMT[r] ? FMT[r].name : r; }).join(', ') + '</p>' : '') +
      '<h2 style="margin:6px 0 0;font:700 17px var(--f)">Что появится в приложении</h2>' + (ADDS[fid] || []).map(function (a) { return '<div class="adds"><span class="i">' + I(a[0], 20, 'var(--ink)', 1.7) + '</span><span class="t"><b>' + a[1] + '</b><span>' + a[2] + '</span></span></div>'; }).join('');
    if (fid === 'bsa.illustrations' && st.enabled) { var b = ill(ui.ch) || {}; body += '<h2 style="margin:6px 0 0;font:700 17px var(--f)">Стиль</h2><div class="radio" style="grid-auto-flow:row;grid-template-columns:1fr 1fr;height:auto">' + (b.styles || []).map(function (s) { return '<button style="height:40px" class="' + (s.id === b.styleId ? 'on' : '') + '" data-act="setstyle" data-id="' + s.id + '">' + esc(s.name) + '</button>'; }).join('') + '</div>'; }
    body += '<div class="sec-h" style="margin:10px 0 0">Отзывы · пример<a href="#" data-act="toast" data-msg="В полной версии: отзывы о форматах.">Все ›</a></div><div style="display:flex;align-items:center;gap:14px"><b style="font:900 40px/1 var(--f)">' + rate + '</b><span style="display:flex;flex-direction:column;gap:4px"><span>' + [1, 1, 1, 1, 1].map(function () { return starIc(15); }).join('') + '</span><span class="meta">Оценки читателей · пример</span></span></div>' +
      '<div class="review"><b style="font:700 14px var(--f)">' + esc((REV[fid] || REV._)[0]) + ' ' + [1, 1, 1, 1, 1].map(function () { return starIc(11); }).join('') + '</b><p>' + esc((REV[fid] || REV._)[1]) + '</p></div><div style="height:90px"></div></div>';
    var fix = (st.enabled && LIVE2.some(function (x) { return x[0] === fid; }) ? '<button class="btn w" data-act="fmtlib" data-id="' + fid + '">Открыть</button>' : '') + (fid === 'bsa.keyverses' && st.enabled ? '<button class="btn w" data-act="kvgo">Посмотреть в главе</button>' : '') + (st.wanted ? (fid === 'bsa.game' ? '<button class="btn w" data-act="fmtopen" data-id="bsa.game">Играть</button>' : '') : '<button class="btn w" data-act="fswitch" data-id="' + fid + '">' + (st.installed ? 'Включить' : 'Добавить') + '</button>') + (fid === 'bsa.keyverses' && st.installed ? '<button class="btn w ghost" data-act="fdel" data-id="' + fid + '">' + (delArm === fid ? 'Нажмите ещё раз: удалить' : 'Удалить формат') + '</button>' : '');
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
  // Камера живого превью (x,z,dist): сохраняется обработчиком превью (12); большая карта начинает с обзора и сама подлетает
  var mapCam = null;
  function mapKey(src) { var m = /[?&]((?:place|route)=[^&]*)/.exec(src || ''); return m ? decodeURIComponent(m[1]) : ''; }
  /* ---------- Живая карта под интерфейсом ---------- */
  // Карта лежит отдельным слоем под приложением и остаётся «тёплой»: второй раз открывается без загрузки.
  // Страница карты в приложении прозрачна; вход и выход — жест «интерфейс расходится» (04-viewer.js).
  // Пока рельеф строится, виден готовый снимок той же карты тем же кадром (assets/map/overture.webp, work/make_map_poster.mjs).
  var mapHost = null, mapWant = null, mapNow = '', mapReady = false, mapBusy = false, mapSplit = 0;
  var MAP_POSTER = 'assets/map/overture.webp';
  setTimeout(function () { var im = new Image(); im.src = MAP_POSTER; if (im.decode) im.decode().catch(function () {}); }, 900);
  function mapPayload(src) {
    var q = new URLSearchParams(String(src).split('?')[1] || '');
    if (q.get('route')) return { route: q.get('route').split(/,(?=(?:place|region|area|unit|pt):)/), names: q.get('names') ? q.get('names').split('|') : null };
    if (q.get('place')) return { place: q.get('place'), name: q.get('name') || '', note: q.get('note') || '' };
    return null;
  }
  function mapPost(msg) { var f = mapHost && mapHost.firstElementChild; if (f && f.contentWindow) f.contentWindow.postMessage({ bsaMapApp: msg }, '*'); }
  // Тема карты своя, не зависит от темы приложения (настройки профиля и меню «…» на карте); панели карты — как тема приложения
  var MAP_PALS = [['color', 'Цветная'], ['graphite', 'Тёмная'], ['parchment', 'Светлая']];
  function mapPal() { return MAP_PALS.some(function (x) { return x[0] === ui.mapPal; }) ? ui.mapPal : 'color'; }
  function mapUi() { return ui.theme === 'light' ? 'light' : 'dark'; }
  function setMapPal(id) {
    ui.mapPal = id; saveUi(); if (mapHost) mapHost.dataset.pal = mapPal();
    mapPost({ pal: mapPal(), ui: mapUi() });
    app.querySelectorAll('[data-act=mappal]').forEach(function (b) { var on = b.dataset.id === mapPal(); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }
  function mapShowMsg() { return mapPayload(mapWant.src) || { none: true }; }
  function mapStamp() { return mapWant.src + '|' + mapWant.sel; }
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
    fr.setAttribute('src', src + (src.indexOf('?') < 0 ? '?' : '&') + 'inapp=1&mv=20&pal=' + mapPal() + '&ui=' + mapUi() + (prewarm ? '&prewarm=1' : ''));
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
    mapPost({ active: true, pal: mapPal(), ui: mapUi() });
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
  function mapHide() { if (!mapHost) return; mapHost.classList.remove('on'); app.classList.remove('mapunder'); mapPost({ active: false }); }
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
  }, true);
  window.addEventListener('message', function (e) {
    var d = e.data || {}, fr = mapHost && mapHost.firstElementChild; if (!fr || e.source !== fr.contentWindow) return;
    if (d.type === 'bsa-map-ready') {
      mapReady = true; mapHost.classList.add('ready');
      var on = mapHost.classList.contains('on');
      if (on && mapWant && mapNow !== mapStamp()) { mapPost({ show: mapShowMsg() }); mapNow = mapStamp(); }
      mapPost(on ? { active: true } : { active: false });
    } else if (d.type === 'bsa-map-pal') {
      ui.mapPal = d.pal; saveUi(); mapHost.dataset.pal = mapPal();
    } else if (d.type === 'bsa-map-select' && d.key) {
      if (d.cards) Object.keys(d.cards).forEach(function (k) { MOBJ[k] = d.cards[k]; });
      MOBJ[d.key] = d.card || MOBJ[d.key] || { name: d.name || d.key };
      openPlace(mapId(d.key), null, true);   // Галилея, Иудея, Иордан… — это места Ин: открываются со всеми их блоками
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
      return '<div class="screen mapscr"><div class="ptop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button>' + '</div></div>';
    }
    if (H.on('bsa.dossier')) H.ext('map.layers', { chapterId: 'JHN.' + ui.ch }).forEach(function (layer) { (layer.items || []).forEach(function (pt) { var ll = geo(pt.place); if (!ll) return; pins.push({ id: pt.eventId, ll: [ll[0] + 0.05, ll[1] - 0.04], event: true, on: pt.eventId === sel, ring: H.ext('map.eventParticipants', { eventId: pt.eventId }).map(function (a) { return a.entityId; }).filter(function (p) { return /^person:/.test(p); }), act: 'mapev' }); }); });
    Object.keys(ENT.entities).forEach(function (k) { var e = ENT.entities[k]; if (e.type === 'place' && geo(k)) pins.push({ id: k, ll: geo(k), label: (e.chapters || []).indexOf(ui.ch) >= 0 || k === sel ? e.name : '', on: k === sel, act: 'ent' }); });
    var body = '<div style="position:relative;height:560px">' + mapSvg({ pins: pins, h: 560, route: rt ? [rt.from].concat(rt.via || [], rt.to) : null }) + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(25,37,42,.6) 0%,rgba(25,37,42,0) 20%,rgba(25,37,42,0) 80%,var(--ground) 100%);pointer-events:none"></div></div>';
    if (selEv) body += '<div style="margin:0 16px" class="link-card"><span class="t"><span class="mono" style="font-size:10px">Событие · ' + esc(rangeRef(selEv.ref)) + '</span><b>' + esc(selEv.title) + '</b><span class="stack" style="margin-top:8px">' + (selEv.participants || []).map(function (p) { return '<span data-act="ent" data-id="' + esc(p) + '" style="display:inline-flex;border-radius:20px">' + avatarOf(p, 's40') + '</span>'; }).join('') + '</span></span></div>';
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
  /* ---------- Карточка факта: шесть направлений (власть, быт, вера, природа, слова, люди) — общие знаки и тона ---------- */
  // знак — в том же рисунке, что остальные значки приложения (24×24, обводка); тон — цвет направления
  var FDIR = {
    power: { name: 'Власть и закон', short: 'Власть', color: '#A596E0', path: '<path d="M12 4v16M7.5 20h9M5 7h14M5 7l-2.6 6h5.2zM19 7l-2.6 6h5.2z"/><path d="M2.4 13a2.6 2.6 0 0 0 5.2 0M16.4 13a2.6 2.6 0 0 0 5.2 0"/>' },
    faith: { name: 'Вера и обычаи', short: 'Вера', color: '#D9AE5E', path: '<path d="M3 14c0-2 3-3.5 7-3.5 2.8 0 5 .7 6.4 1.9L21 11.5l-.3 2-3.5 2.2C16 18 13.4 19 10 19c-4 0-7-2-7-5zM7 21h7"/><path d="M19.2 8.8c-1.6-.9-1.8-2.9.1-5.6 1.9 2.7 1.7 4.7-.1 5.6zM8 10.5c0-1 .8-1.5 2-1.5s2 .5 2 1.5"/>' },
    life: { name: 'Быт и ремёсла', short: 'Быт', color: '#D08A6E', path: '<path d="M9 3h6M10 3v3.2C7.2 7.8 5.8 10.2 5.8 13c0 3.4 2 6.4 4 8h4.4c2-1.6 4-4.6 4-8 0-2.8-1.4-5.2-4.2-6.8V3M6 13.5h12M10 5.5C8 5.2 7 6.8 7.2 9M14 5.5c2-.3 3 1.3 2.8 3.5"/>' },
    nature: { name: 'Земля и природа', short: 'Природа', color: '#7DBB93', path: '<path d="M2.5 19.5 9 9.5l4 6 2.5-3.5 6 7.5zM6.8 12.9 9 14.5l2.2-1.7"/><circle cx="17" cy="6" r="2.3"/>' },
    word: { name: 'Слова и рукописи', short: 'Слова', color: '#7FA8D8', path: '<path d="M8 16V6.5A2.5 2.5 0 0 0 5.5 4h11A2.5 2.5 0 0 1 19 6.5V18a2 2 0 0 1-2 2H6a2.5 2.5 0 0 1-2.5-2.5V16H14v1.5a2.5 2.5 0 0 0 2.5 2.5M5.5 4A2.5 2.5 0 0 0 3 6.5V8h5M11.5 8.5h4M11.5 12h4"/>' },
    people: { name: 'Люди и судьбы', short: 'Люди', color: '#D593B6', path: '<circle cx="11" cy="4.5" r="2"/><path d="M10.5 8.5 9 14.5l-2.5 6M9.2 14l4 3 .8 4M10.5 8.5l3 3 3 1M10.2 9 7 11v3M18.5 7.5V21"/>' }
  };
  // старые категории досье сводятся к шести направлениям; неизвестное — null (факт без знака)
  var FOLD = { events: 'people', mission: 'faith', legacy: 'word' };
  function factDir(f) { var d = f.dir || f.cat; d = FOLD[d] || d; return FDIR[d] ? d : null; }
  function factIcon(dir, s, col) { return I('x', s || 20, col || FDIR[dir].color, 1.9).replace('</svg>', FDIR[dir].path + '</svg>'); }
  // Узор направления вместо картинки: тонкий орнамент по мотивам эпохи — [ширина, высота клетки, рисунок]
  var FPAT = {
    power: [24, 24, '<path d="M0 21H24M21 21V3H3V15H15V9H9"/>'],                                   // меандр
    faith: [40, 40, '<circle cx="20" cy="23" r="7.5"/><path d="M16.5 16.4l.3-4.9 3.2 2.8 3.2-2.8.3 4.9M0 0l8 8M40 0l-8 8M0 40l8-8M40 40l-8-8"/><path d="M20 21v.1M17 25v.1M23 25v.1" stroke-width="2.2"/>'],   // гранаты в сетке
    life: [24, 24, '<path d="M2 3h8M2 6.5h8M2 10h8M15 2v8M18.5 2v8M22 2v8M3 14v8M6.5 14v8M10 14v8M14 15h8M14 18.5h8M14 22h8"/>'],   // плетение корзины
    nature: [48, 48, '<path d="M0 10q6-7 12 0t12 0 12 0 12 0M24 45V27M24 31q-5-1-6-6 5 1 6 6 1-5 6-6-1 5-6 6M24 39q-5-1-6-6 5 1 6 6 1-5 6-6-1 5-6 6"/>'],   // волны и колосья
    word: [64, 36, '<path d="M4 7h13M22 7h7M34 7h21M55 7v5M9 19h20M34 19h9M43 19v-5M49 19h11M4 31h8M17 31h19M36 31v4M41 31h17"/>'],   // строки свитка
    people: [44, 52, '<circle cx="11" cy="9" r="3.6"/><path d="M4 24v-3a7 7 0 0 1 14 0v3"/><circle cx="33" cy="35" r="3.6"/><path d="M26 50v-3a7 7 0 0 1 14 0v3"/>']   // ряды фигур
  }, fpatN = 0;
  function factPattern(dir, cls) {
    var p = FPAT[dir]; if (!p) return '';
    var pid = 'fpat' + (++fpatN);
    return '<svg class="fpat ' + (cls || '') + '" aria-hidden="true" focusable="false" style="--c:' + FDIR[dir].color + '"><defs><pattern id="' + pid + '" width="' + p[0] + '" height="' + p[1] + '"' + (dir === 'life' ? ' patternTransform="scale(1.25)"' : '') + ' patternUnits="userSpaceOnUse" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' + p[2] + '</pattern></defs><rect width="100%" height="100%" fill="url(#' + pid + ')"/></svg>';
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
    openSheet(h, { label: e.name, x: 1, cls: 'hero', re: function () { openPerson(id, verse); } });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
  }
  function pagePerson(id) {
    var e = ent(id), b = personBlock(id) || {}, d = pDesc(b);
    var body = pHead(id, b, { h: 296, base: '--ground', hold: 62, bw: 250, bh: 224, pad: 4, top: 100, cw: 168, tags: 3 }) +
      '<div class="pbody hub"><div id="alltags"></div>' + (d ? '<p class="desc">' + esc(d) + '</p>' : '') + firstLine(e, id) + pTiles(id, b, false) + (b.nameNote ? '<p class="meta" style="margin:0 4px">' + esc(b.nameNote) + '</p>' : '') + '</div>';
    return shell(body);
  }
  // Шапка подстраниц досье: аватар героя, раздел и подпись
  function pTop(id, title, sub) { return '<div class="ptop2">' + (!isM(id) ? avatarOf(id, 's40') : landThumb(String(id).slice(4)) ? '<span class="av land s40">' + landThumb(String(id).slice(4)) + '</span>' : '<span class="av s40" style="display:flex;align-items:center;justify-content:center;background:var(--surface-2)">' + I('pin', 20, 'var(--m-place)', 2) + '</span>') + '<span><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span></div>'; }
  function linkRow(l) {
    var sub = chOpen(l.ch) ? esc(l.verb || '') + (l.ref ? ' <i>· ' + esc(l.ref) + '</i>' : '') : '<i>подробности — дальше по книге</i>';
    return '<button class="lrow" data-act="ent" data-id="' + esc(l.entityId) + '">' + avatarOf(l.entityId, 's40') + '<span><b>' + esc(ent(l.entityId).name || l.title) + '</b><small>' + sub + '</small></span></button>';
  }
  function pageLinks(id) {
    var b = personBlock(id) || {}, L = pLinks(b), e = ent(id), n = L.vis.length;
    var body = pTop(id, 'Библейские связи', e.name + ' · ' + n + ' ' + plural(n, 'человек', 'человека', 'человек'));
    var order = (b.linkOrder || Object.keys(LCAT)).filter(function (c) { return L.vis.some(function (l) { return l.cat === c; }); });
    if (n < 5) {
      body += '<div class="lgrp">' + order.map(function (c) { return '<div class="lsub">' + esc(LCAT[c][0].toUpperCase()) + (L.vis.some(function (l) { return l.cat === c && l.special; }) ? ' <em class="spec">особая</em>' : '') + '</div>' + L.vis.filter(function (l) { return l.cat === c; }).map(linkRow).join(''); }).join('') + '</div>';
      var pl = []; pEvents(id).forEach(function (ev) { if (ev.place && chOpen(chOf(ev.ref)) && !pl.some(function (x) { return x[0] === ev.place; })) pl.push([ev.place, ev.ref]); });
      if (pl.length) body += '<div class="lsub" style="padding-top:26px">ГДЕ ЭТО БЫЛО</div>' + pl.map(function (x) { var p = ent(x[0]); return '<button class="lrow pl" data-act="ent" data-id="' + esc(x[0]) + '"><span class="ic">' + I('pin', 20, 'var(--m-place)') + '</span><span><b>' + esc(p.name) + '</b><small>' + esc((p.short ? p.short + ' · ' : '') + rangeRef(x[1])) + '</small></span></button>'; }).join('');
    } else {
      var op = ui.lgOpen && ui.lgOpen.hero === id ? ui.lgOpen.cat : null;
      body += '<div class="lgrp">' + order.map(function (c) {
        var ls = L.vis.filter(function (l) { return l.cat === c; }), sp = ls.some(function (l) { return l.special; }), on = op === c;
        return '<button class="lg' + (sp ? ' lgsp' : '') + '" data-act="lgopen" data-id="' + c + '" aria-expanded="' + on + '"><i class="dot" style="background:' + LCAT[c][1] + '"></i><b>' + esc(LCAT[c][0]) + (sp ? ' <em class="spec">особая</em>' : '') + '</b><span class="st">' + (on ? '' : ls.slice(0, 3).map(function (l) { return avatarOf(l.entityId, 's28'); }).join('')) + '</span><span class="n">' + ls.length + '</span>' + I(on ? 'down' : 'right', 16, on ? 'currentColor' : 'var(--accent)', 2.2) + '</button>' +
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
        (on ? '<div class="lopen facts">' + (c.items || []).map(function (x) { return '<div class="fact"><b>' + esc(x.title) + '</b><p>' + lr(esc(x.short)) + '</p>' + srcChips((x.sources || []).length ? x.sources : [ref(x.ref)]) + '</div>'; }).join('') +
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
    body = libTitle('Игры', 'Игры по событиям Евангелия') + '<div class="lcards"><button class="lgame" data-act="fmtopen" data-id="bsa.game"><span class="pv"><i></i><i></i><i>' + I('fgame', 34, '#F4E6C6', 1.5) + '</i></span><span class="t"><b>Заместитель Пилата</b><span>' + (gs.enabled ? 'Игра · 16+ · решения свайпом' : 'Формат выключен') + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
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
    return titled('Факты', (list.length ? '<ul class="list">' + list.map(function (g) { return '<li><button class="frow" data-act="goverse" data-id="' + g.verseId + '"><span class="thumb">' + OWL(30) + '</span><span class="t"><b>' + esc(g.mark.answer.title) + '</b><span class="s">' + esc(ref(g.verseId)) + '</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button></li>'; }).join('') + '</ul>' : '<div class="empty">Фактов пока нет<button class="btn sm" data-act="read" data-ch="4">Читать Ин 4</button></div>'));
  }
  function pageIll() {
    var b = ill(4) || {};
    return titled('Иллюстрации', '<div style="margin:16px;display:grid;grid-template-columns:1fr 1fr;gap:10px">' + TEXT.chapters.map(function (c) { var bb = ill(c.n), open = H.isRead(c.n) || !!(bb && bb.image); return '<button data-act="read" data-ch="' + c.n + '" style="position:relative;height:200px;border-radius:18px;overflow:hidden;background:' + (open ? 'var(--surface)' : 'none') + ';border:' + (open ? '0' : '1px dashed rgba(242,246,248,.18)') + '">' + (bb && bb.image ? '<img loading="lazy" decoding="async" src="' + bb.image + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '') + '<span style="position:absolute;left:12px;bottom:10px;font:900 28px/1 var(--f);color:#F2F6F8">' + c.n + '</span></button>'; }).join('') + '</div>');
  }
  var GAME_CH = 'JHN.18';
  /* ---------- «Слон в претории» (bsa.game v7-экран, сейчас — «Заместитель Пилата»): свой полный экран. Владелец — сессия формата игры (formats/game).
     Данные — sections[0] формата (formats/game/ENGINE.md), действия — BSA.command('bsa.game','act').
     Два вида сцены: говорит человек — бумажная реплика над картой с портретом; письмо или документ — большой лист, который сам и есть карта.
     Свайп как в Reigns: карта идёт за пальцем и крутится вокруг точки внизу, ответ проявляется на самой карте, над шкалами — только масштаб последствий.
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
    var w = s.who || {};
    return '<div class="spc ' + spTone(w) + (s.tone === 'fall' ? ' pat' : '') + '">' + (w.portrait ? '<img src="' + w.portrait + '" alt="" draggable="false" decoding="async">' : '') + '</div>';
  }
  // Имя и роль под картой. Если о человеке уже есть что вспомнить, это кнопка досье.
  function spCardName(s, dos) {
    var w = s.who || {}, main = s.kind === 'ledger' ? 'Дом' : w.name || w.role || w.label || '', sub = s.kind === 'ledger' ? SP_MONTH[s.home - 1] + ' месяц' : w.name ? w.role : '';
    if (!main) return '<div class="sp-name"></div>';
    var inner = '<b>' + esc(main) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '');
    return dos ? '<button class="sp-name dos" data-act="spsheet" data-id="p:' + esc(w.key) + '" aria-label="Досье: ' + esc(main) + '">' + inner + '</button>' : '<div class="sp-name">' + inner + '</div>';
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
    var h = g.hud, dp = SP.anim && SP.anim.purse;
    return '<button class="hb" data-act="spmenu" data-id="pause" aria-label="В меню игры (партия сохранится)">' + spSvg(SP_X, '#D9CCB4', 20, 2) + '</button><div class="nm"><b>' + esc(h.name) + '</b><span>Месяц ' + h.shift + (h.turns ? ' · просьба ' + h.turn + ' из ' + h.turns : '') + '</span></div>' +
      '<button class="hb purse' + (dp ? ' chg' : '') + '" data-act="spobj" data-id="purse" aria-label="Кошель: ' + h.purse + ' динариев"><span class="chip">' + COINS + '<b>' + h.purse + '</b></span></button>' +
      '<button class="hb" data-act="spsheet" data-id="people" aria-label="Досье: ваши и встреченные люди"><span class="chip">' + spSvg(SP_IC.people, 'currentColor', 18, 2) + '</span></button>';
  }
  function spScaleState(v, edge) { return edge || v <= 0 || v >= 100 ? 'edge' : v <= 15 || v >= 85 ? 'near' : ''; }
  function spScalesHtml(g) {
    return g.hud.scales.map(function (x) {
      var v = Math.max(0, Math.min(100, x.value)), ic = SP_SC[x.id] || SP_SC.pilate;
      return '<button class="sc ' + spScaleState(v, x.edge) + '" data-act="spschelp" data-id="' + x.id + '" aria-label="' + esc(x.label) + (v <= 15 ? ', почти пусто' : v >= 85 ? ', почти до края' : '') + '"><span class="pv" aria-hidden="true"></span><span class="ic">' + spSvg(ic, 'rgba(239,230,216,.24)', 30, 2) + '<span class="fc" style="transform:translateY(' + (100 - v) + '%)"><span style="transform:translateY(-' + (100 - v) + '%)">' + spSvg(ic, 'currentColor', 30, 2) + '</span></span></span><span class="lab">' + esc(x.label) + '</span></button>';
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
  // Кнопки ответа не видны: их читает диктор, а при фокусе с клавиатуры они появляются поверх низа сцены.
  function spA11y(s) {
    if (s.input !== 'swipe' && s.input !== 'tap') return '';
    var lb = spLabels(s), b = function (side, t) { return '<button type="button" data-side="' + side + '">' + esc(t) + '</button>'; };
    return '<div class="sp-a11y" role="group" aria-label="Ответы">' + (lb[0] === lb[1] ? b('right', lb[1]) : b('left', lb[0]) + b('right', lb[1])) + '</div>';
  }
  // Подсказка бывает один раз за всё время: первая карта первой партии, до первого свайпа.
  function spTeaching(g, s) { return (s.input === 'swipe' || s.input === 'tap') && g.log <= 1 && !BSA.storage.get('bsa.game', 'taught', false); }
  function spMainHtml(g, s) {
    var lb = spLabels(s), teach = spTeaching(g, s);
    var card = function (inner, cls, label) {
      return '<div class="sp-card' + (cls ? ' ' + cls : '') + '" id="spcard" tabindex="0" role="group" aria-roledescription="карта" aria-label="' + esc(label) + '">' + inner + '<div class="bandw" aria-hidden="true"><div class="band"><span></span></div></div></div>';
    };
    var hint = s.input === 'swipe' || s.input === 'tap' ? ' Стрелки влево и вправо: «' + lb[0] + '», «' + lb[1] + '».' : '';
    var line = teach ? '<p class="sp-teach">Потяните карту в сторону</p>' : '';
    if (spSheetKind(s)) {
      var p = spPaper(s, g);
      return '<div class="sp-big' + (s.kind === 'order' ? ' static' : '') + '"><div class="sp-cw big"><span class="sp-back b1"></span><span class="sp-back b2"></span>' +
        card('<div class="paper ' + p.cls + '"><div class="pb" id="spwb">' + p.html + '</div></div>', 'big', (s.kind === 'order' ? 'Поручение' : 'Лист') + '.' + (s.kind === 'order' ? '' : hint)) + '</div>' + line + spA11y(s) + '</div>';
    }
    var dz = s.who && (g.dossier || []).filter(function (d) { return d.key === s.who.key; })[0];
    return '<div class="sp-wz">' + spWin(s) + '</div><div class="sp-stage"><div class="sp-cw"><span class="sp-back b1"></span><span class="sp-back b2"></span>' +
      card(s.kind === 'ledger' ? '<div class="spc t-own house">' + spSvg(SP_IC.house, '#F1E6D2', 72, 1.5) + '</div>' : spCardFace(s), '',
        (s.who ? s.who.label + '.' : '') + hint) + '</div>' + spCardName(s, dz && (dz.facts || []).length) + line + spA11y(s) + '</div>';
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
    if (fresh) { SP.key = k; SP.panel = 0; SP.team = []; SP.led = null; SP.help = null; }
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
    var sc = root.querySelector('.sp-sc'), bs = sc.querySelectorAll('.sc');
    if (p.sc && bs.length === g.hud.scales.length) g.hud.scales.forEach(function (x, i) {
      var v = Math.max(0, Math.min(100, x.value)), b = bs[i], fc = b.querySelector('.fc'), d = SP.anim && SP.anim.scales.filter(function (y) { return y.id === x.id; })[0], dd = d ? d.d : 0;
      b.className = 'sc ' + spScaleState(v, x.edge);
      var set = function () { fc.style.transform = 'translateY(' + (100 - v) + '%)'; fc.firstChild.style.transform = 'translateY(-' + (100 - v) + '%)'; if (dd) { b.classList.add('chg'); setTimeout(function () { b.classList.remove('chg'); }, 800); } };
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
      help: ['Как играть', ['Проживите три месяца на службе у Пилата. Сохраните порядок в городе, позаботьтесь о семье и решите, какой ценой вы готовы помогать тем, за кого отвечаете.', 'Люди Кесарии приходят с просьбами. Потяните карту в сторону, чтобы увидеть ответ, и отпустите подальше. Пока карта не отпущена, точки над шкалами показывают, какие из них заденет решение: большая точка — сильнее.', 'Наверху четыре шкалы: Пилат, казна, порядок, общины. Если любая дойдёт до края, префект отзовёт ваши полномочия. Опасен и пустой край, и полный: слишком большое доверие тоже вызывает зависть.', 'Внизу ваши люди, бенефициарии: солдаты для особых поручений. Когда придёт поручение, выберите того, кто подходит к делу: от исхода зависят шкалы.', 'В конце месяца откроется кошель: жалованье, подарки и что послать семье. Жильё и хлеб семье — всегда. Дрова и лекаря можно оплатить полностью или поменьше.', 'Можно и без перетягивания: нажмите на левую или правую часть карты, чтобы увидеть ответ, и ещё раз, чтобы выбрать. На компьютере так же работают стрелки. Нажатие на имя под картой открывает досье.']],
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
    if (spTeaching(g, s)) spTeach(card);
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
    var nm = root.querySelector('.sp-name');
    if (nm) spAnim(nm, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 300, fill: 'backwards' });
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
  // Самая первая карта один раз сама качается в обе стороны и показывает ответы.
  function spTeach(card) {
    setTimeout(function () {
      if (!document.contains(card) || SP.dragging || SP.busy > Date.now() || spReduced() || !card.spShow) return;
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
    ['left', 'right'].forEach(function (side) { marks[side] = []; ((s[side] && s[side].hint) || []).forEach(function (h) { var b = scs[ids.indexOf(h.id)]; if (b) marks[side].push({ b: b, pv: b.querySelector('.pv'), size: h.size }); }); });
    var shown = null, w = 0, H0 = 0;
    // Над шкалой — точка: её размер говорит только о масштабе, не о направлении.
    function preview(side, p) {
      if (shown && shown !== side) marks[shown].forEach(function (m) { m.pv.style.opacity = ''; m.b.classList.remove('big'); });
      shown = side;
      if (!side) return;
      marks[side].forEach(function (m) { m.pv.style.opacity = Math.min(1, p * 1.6); m.b.classList.toggle('big', m.size > 1); });
    }
    // dx — смещение пальца; точка захвата остаётся под пальцем, карта крутится вокруг низа.
    // Дальше порога карта упирается: она не уходит за экран, и подпись всегда читается.
    function show(dx, dy, grab) {
      w = w || card.offsetWidth; H0 = H0 || card.offsetHeight;
      var big = card.classList.contains('big'), lim = w * (big ? .24 : .32), ax = Math.abs(dx);
      var vx = ax > lim ? (dx < 0 ? -1 : 1) * (lim + Math.min(w * .08, (ax - lim) * .3)) : dx;
      var pivot = H0 * (big ? 1.9 : 1.5);
      var deg = Math.max(-12, Math.min(12, vx / w * (big ? 9 : 14))), rad = deg * Math.PI / 180;
      var d = pivot - (grab || H0 / 2), tx = vx - d * Math.sin(rad);
      card.style.transformOrigin = '50% ' + pivot + 'px';
      card.style.transform = dx || dy ? 'translate3d(' + tx.toFixed(1) + 'px,' + ((dy || 0) * .12).toFixed(1) + 'px,0) rotate(' + deg.toFixed(2) + 'deg)' : '';
      var side = dx < 0 ? 'left' : dx > 0 ? 'right' : null, p = Math.max(0, Math.min(1, (ax - 8) / (w * .2)));
      if (side) { if (bt.textContent !== lb[side === 'left' ? 0 : 1]) bt.textContent = lb[side === 'left' ? 0 : 1]; band.className = 'band ' + side + (ax > w * .28 ? ' full' : ''); }
      // Полоса отклоняется против карты, поэтому её край остаётся почти горизонтальным.
      band.style.opacity = side ? p : 0;
      band.style.transform = 'translate3d(0,' + ((p - 1) * 14).toFixed(1) + 'px,0) rotate(' + (-deg * .9).toFixed(2) + 'deg)';
      preview(p > .05 ? side : null, p);
    }
    card.spShow = show;
    // Плавный переход к положению dx (подсмотр ответа и возврат на место).
    function glide(dx, ms) {
      var from = card.style.transform || 'none', op = band.style.opacity || 0, bf = band.style.transform || 'none';
      show(dx, 0, 0);
      if (spReduced() || !card.animate) return;
      card.animate([{ transform: from }, { transform: card.style.transform || 'none' }], { duration: ms, easing: SP_IN });
      band.animate([{ opacity: op, transform: bf }, { opacity: band.style.opacity, transform: band.style.transform }], { duration: ms, easing: SP_IN });
    }
    function live(t) { var l = root.querySelector('.sp-live'); if (l) l.textContent = t; }
    // Нажатие или стрелка сперва только показывают ответ; выбирает второе нажатие на ту же сторону.
    var peeked = null, peekAt = 0;
    function settle() { peeked = null; glide(0, 260); }
    function peek(side) {
      w = card.offsetWidth; H0 = card.offsetHeight; card.spTouched = true; card.style.transition = '';
      peeked = side; peekAt = Date.now();
      glide((side === 'left' ? -1 : 1) * w * (card.classList.contains('big') ? .2 : .26), 240);
      live('Ответ: ' + lb[side === 'left' ? 0 : 1] + '. Нажмите ещё раз, чтобы выбрать.');
    }
    function choose(side) {
      if (SP.busy > Date.now()) return;
      if (peeked !== side) peek(side);
      else if (Date.now() - peekAt > 280) commit(side, 0);  // двойной тап не считается решением
    }
    SP.unpeek = function () { if (peeked && document.contains(card) && SP.busy < Date.now()) settle(); };
    function commit(side, vx) {
      if (SP.busy > Date.now()) return;
      SP.busy = Date.now() + 420; peeked = null;
      if (s.input === 'swipe' || s.input === 'tap') BSA.storage.set('bsa.game', 'taught', true);
      var dir = side === 'left' ? -1 : 1;
      w = w || card.offsetWidth;
      var from = card.style.transform;
      if (!from) { show(dir * w * .24, 0, 0); from = card.style.transform; }
      bt.textContent = lb[dir < 0 ? 0 : 1]; band.className = 'band ' + side + ' full'; band.style.opacity = 1;
      if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
      // Старая карта улетает в отдельном слое, а под ней уже раздаётся следующая.
      var rb = root.getBoundingClientRect();
      var fly = document.createElement('div'); fly.className = 'sp-fly'; fly.setAttribute('aria-hidden', 'true');
      var cur = card.style.transform; card.style.transform = '';
      var rest = card.getBoundingClientRect(); card.style.transform = cur;
      var scale = rb.width / root.offsetWidth || 1;
      fly.style.cssText = 'left:' + (rest.left - rb.left) / scale + 'px;top:' + (rest.top - rb.top) / scale + 'px;width:' + rest.width / scale + 'px;height:' + rest.height / scale + 'px';
      root.appendChild(fly);
      card.removeAttribute('id'); card.removeAttribute('tabindex'); card.style.margin = '0';
      fly.appendChild(card);
      var dist = root.offsetWidth * 1.05 + w * .5, dur = spReduced() ? 120 : Math.max(240, Math.min(360, dist / Math.max(1.5, Math.abs(vx || 0))));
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
    function nudge() {
      if (order || card.classList.contains('big') || !card.animate || spReduced()) return;
      card.animate([{ transform: 'none' }, { transform: 'translateX(-10px) rotate(-1.2deg)' }, { transform: 'translateX(10px) rotate(1.2deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
    }
    if (order) return;
    var x0 = null, y0 = 0, dx = 0, mx = 0, base = 0, lock = null, grab = 0, hist = [], hot = false, raf = 0, last = null;
    card.addEventListener('pointerdown', function (e) {
      if (e.button || SP.busy > Date.now() || (e.target.closest && e.target.closest('button'))) return;
      card.spTouched = true; card.style.transition = '';
      w = card.offsetWidth; H0 = card.offsetHeight;
      base = peeked ? (peeked === 'left' ? -1 : 1) * w * (card.classList.contains('big') ? .2 : .26) : 0;
      x0 = e.clientX; y0 = e.clientY; dx = base; mx = 0; lock = null; hot = false; hist = [[e.timeStamp, x0]];
      var r = card.getBoundingClientRect(); grab = peeked ? 0 : e.clientY - r.top;
      if (!peeked) show(0, 0, grab);
    });
    card.addEventListener('pointermove', function (e) {
      if (x0 == null) return;
      var my = e.clientY - y0; mx = e.clientX - x0;
      if (lock == null && Math.hypot(mx, my) > 8) { lock = Math.abs(my) < Math.abs(mx) * 0.75 ? 'h' : 'v'; if (lock === 'h') { try { card.setPointerCapture(e.pointerId); } catch (x) {} SP.dragging = true; card.classList.add('drag'); } }
      if (lock !== 'h') return;
      dx = base + mx; hist.push([e.timeStamp, e.clientX]); while (hist.length > 2 && e.timeStamp - hist[0][0] > 100) hist.shift();
      var th = Math.abs(dx) > w * .28; if (th !== hot) { hot = th; if (th && navigator.vibrate) { try { navigator.vibrate(6); } catch (x) {} } }
      last = [dx, my]; if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (x0 != null && last) show(last[0], last[1], grab); });
    });
    card.addEventListener('pointerup', function (e) {
      if (x0 == null) return;
      var h = hist[0], n = hist[hist.length - 1], vx = n[0] > h[0] && e.timeStamp - n[0] < 80 ? (n[1] - h[1]) / (n[0] - h[0]) : 0;
      x0 = null; SP.dragging = false; card.classList.remove('drag'); if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (lock === 'h') {
        show(dx, last ? last[1] : 0, grab);
        if ((Math.abs(dx) > w * .28 && (!base || Math.abs(mx) > w * .12)) || (Math.abs(vx) > .45 && Math.abs(mx) > 28 && vx * dx > 0)) { peeked = null; commit(dx < 0 ? 'left' : 'right', vx); }
        else settle();
        return;
      }
      if (lock == null) { var r = card.getBoundingClientRect(); choose(e.clientX < r.left + r.width / 2 ? 'left' : 'right'); }
    });
    card.addEventListener('pointercancel', function () { if (x0 == null) return; x0 = null; SP.dragging = false; card.classList.remove('drag'); settle(); });
    card.spKey = function (k) {
      if (k === 'Escape') { if (peeked) settle(); return; }
      if (k === 'Enter' || k === ' ') { if (peeked) commit(peeked, 0); else nudge(); return; }
      var side = k === 'ArrowLeft' ? 'left' : 'right';
      if (peeked === side) commit(side, 0); else peek(side);
    };
    var box = root.querySelector('.sp-main .sp-a11y');
    if (box) box.querySelectorAll('button').forEach(function (b) {
      var side = b.dataset.side;
      b.addEventListener('click', function () { commit(side, 0); });
      b.addEventListener('focus', function () { if (SP.busy < Date.now() && b.matches(':focus-visible')) peek(side); });
      b.addEventListener('blur', function () { if (peeked === side) settle(); });
    });
    // Нажатие мимо карты убирает подсмотренный ответ.
    if (!root.spAway) { root.spAway = true; root.addEventListener('pointerdown', function (e) { if (SP.unpeek && !e.target.closest('.sp-card,.sp-a11y')) SP.unpeek(); }); }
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
          spCurtain(true, function () { if (id === 'new') { BSA.command('bsa.game', 'restart', { chapterId: GAME_CH }); SP.key = ''; } else SP.key = ''; SP.menu = false; SP.mconf = false; SP.msheet = null; setTimeout(render, 0); });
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
      if (b.gospel || b.refs.length) t.push('<div class="ptile wide plbib">' + hd(I('book', 14, 'var(--lime)', 2.2), 'В Библии', '') + (b.gospel ? '<p class="plgos">' + esc(b.gospel) + '</p>' : '') + b.refs.map(function (r) { return '<button class="plref" data-act="srcx" data-s="' + esc(r.r) + '"><b>' + esc(r.r) + '</b>' + esc(r.t) + '</button>'; }).join('') + (b.refs.length ? '<span class="plleg">Синодальный перевод</span>' : '') + '</div>');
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
      '<b class="plft">' + esc(f.title) + '</b>' + (f.short ? '<p class="plfs">' + lr(esc(f.short)) + '</p>' : '') + srcChips([f.ref || f.verseId, f.source].concat(f.sources || []), { cls: 'mid' }) + '</div>';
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
  // Маскот — молодой учёный, лоу-поли (нарисован в Codex, исходники design/guide-mascot/v3, сборка work/guide_mascot.py).
  // MASCOT — голова в круге (чип, пилюля, значки); MPEEK — поза по пояс, «выглядывает из-за окна»; MFIG — фигурка в рост.
  var GMA = 'assets/guide/';
  var MPOSE = { calm: 'w6-lean', think: 'w2-think', fact: 'w3-point', joy: 'w5-joy', hello: 'w1-hello', read: 'w4-book' };
  function MASCOT(s) { return '<span class="mascot mhead" style="width:' + s + 'px;height:' + s + 'px"><img src="' + GMA + 'icon-head.webp" alt="" decoding="async"></span>'; }
  function MPEEK(face, cls) { return '<img class="gpk' + (cls ? ' ' + cls : '') + '" src="' + GMA + (MPOSE[face] || MPOSE.calm) + '.webp" alt="" aria-hidden="true" decoding="async">'; }
  // Позы готовятся заранее, в простое: иначе при первом открытии окна картинка ещё грузится и маскот опаздывает к выезду
  var gPoses = null;
  function gWarm() {
    if (gPoses || !G()) return; gPoses = [];
    (window.requestIdleCallback || setTimeout)(function () { ['w3-point', 'w2-think', 'w5-joy', 'w4-book', 'w1-hello', 'w6-lean'].forEach(function (n) { var im = new Image(); im.src = GMA + n + '.webp'; if (im.decode) im.decode().catch(function () {}); gPoses.push(im); }); });
  }
  // Маскот выходит из-за края, когда его картинка готова
  function gPeekIn(box) {
    var im = box.querySelector('img'), done = false; if (!im) return;
    function go() { if (!done) { done = true; box.classList.add('in'); } }
    if (im.decode) im.decode().then(go, go); else if (im.complete) go(); else im.onload = go;
    setTimeout(go, 1800);
  }
  setTimeout(gWarm, 1500);
  function MFIG(name) { return '<img class="gfig" src="' + GMA + name + '.webp" alt="" aria-hidden="true" decoding="async">'; }
  // Значки образов: плоское «оригами» — тёмная фигура и тень на половине
  var GIMG = {
    drop: ['M60 12 L94 70 C100 92 82 108 60 108 C38 108 20 92 26 70 Z', 'M60 12 L60 108 C38 108 20 92 26 70 Z'],
    bread: ['M14 66 C16 40 38 30 60 30 C82 30 104 40 106 66 L96 92 L24 92 Z', 'M60 30 C38 30 16 40 14 66 L24 92 L60 92 Z'],
    lamp: ['M16 72 L38 60 L80 60 L106 70 L84 94 L40 94 Z M88 58 C104 46 100 32 90 18 C80 34 76 48 88 58 Z', 'M16 72 L38 60 L60 60 L60 94 L40 94 Z'],
    gate: ['M22 106 L22 52 C22 30 39 14 60 14 C81 14 98 30 98 52 L98 106 L76 106 L76 56 C76 46 69 38 60 38 C51 38 44 46 44 56 L44 106 Z', 'M22 106 L22 52 C22 30 39 14 60 14 L60 38 C51 38 44 46 44 56 L44 106 Z'],
    vine: ['M60 12 L84 18 L76 38 L60 32 L44 38 L36 18 Z M45 44 a13 13 0 1 0 .1 0 Z M75 44 a13 13 0 1 0 .1 0 Z M60 64 a13 13 0 1 0 .1 0 Z M60 86 a11 11 0 1 0 .1 0 Z', 'M60 12 L60 32 L44 38 L36 18 Z M45 44 a13 13 0 1 0 .1 0 Z']};
  function GIMGS(form, s, c) { var d = GIMG[form] || GIMG.drop; c = c || '#19252A'; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 120" aria-hidden="true"><path d="' + d[0] + '" fill="' + c + '" opacity=".78"/><path d="' + d[1] + '" fill="' + c + '"/></svg>'; }
  function gCells(items) { return items.map(function (c) { return '<span class="' + (c.open ? 'on' : '') + '">' + (c.open ? GIMGS(c.form, 22) : LOCK) + '</span>'; }).join(''); }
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
  var gPlanCache = null, gBookCache = {};
  function gPlan() { if (!G()) return null; if (!gPlanCache) gPlanCache = gpage({}); return gPlanCache; }
  function gReset() { gPlanCache = null; gMarkCache = {}; gBookCache = {}; }
  // Находки главы из формата: остановки по направлениям, вопросы, что уже открыто
  function gBook(n) { if (!gBookCache[n]) gBookCache[n] = gpage({ page: 'book', chapter: n }); return gBookCache[n]; }
  function gStop(n, id) { var b = gBook(n); return b ? b.stops.filter(function (s) { return s.id === id; })[0] : null; }
  var GCERT = { disputed: '<b>Исследователи спорят.</b> Источники расходятся или читаются по-разному.', likely: '<b>Вероятно.</b> Это вероятное объяснение, а не установленный факт.', tradition: '<b>По преданию.</b> Так рассказывает предание; в самом тексте этого нет.' };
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
  function gAllMarks(n) { var k = 'all' + n; if (!gMarkCache[k]) gMarkCache[k] = gz('reader.gutter', { chapterId: 'JHN.' + n }); return gMarkCache[k]; }
  function gMarkBy(id, vid) {
    var f = function (g) { return g.mark.id === id; }, n = chOf(vid), r = gMarks(n).filter(f)[0] || gAllMarks(n).filter(f)[0];
    return r && r.mark;
  }
  function gCloseCloud(keep) {
    // шторка уезжает вниз и удаляется; .gone — чтобы новая шторка не путалась со старой, пока та уезжает
    app.querySelectorAll('.gsh:not(.out)').forEach(function (w) { w.classList.add('out'); var g = w.querySelector('.gcl'); if (g) g.classList.add('gone'); setTimeout(function () { w.remove(); }, 260); });
    app.querySelectorAll('.gpkw').forEach(function (x) { if (!x.closest('.gsh')) x.remove(); });
    unlit(false);
    var was = gOpenNow; if (!keep) gOpenNow = null;
    if (was) { var b = app.querySelector('.gm.g.on'); if (b) { b.classList.remove('on'); b.classList.add('dim'); var m = gMarkBy(was.id, was.vid); if (m && gDone(m)) { b.classList.add('done'); b.innerHTML = GOK; } } }
  }
  // Окно не выше, чем нужно, чтобы над ним остался весь стих; на низком экране учёный меньше
  function gFit(w, row) {
    var sc = document.getElementById('rscroll'), d = w.querySelector('.gcl'); if (!sc || !row) return;
    var H0 = sc.clientHeight, small = H0 < 700;
    w.classList.toggle('sm', small);
    var free = H0 - 104 - row.offsetHeight - 16 - (small ? 64 : 112);
    d.style.maxHeight = free < H0 * 0.56 ? Math.max(230, free) + 'px' : '';
    showVerseAbove(row, w.offsetTop - sc.offsetTop);
  }
  function gOpenCloud(kind, id, vid, keepScroll) {
    laterFlush();
    var prevW = app.querySelector('.gsh:not(.out)'); if (prevW) prevW.remove();  // окно уже открыто — меняется только содержимое, без повторного выезда
    gnClose(); gCloseCloud(); gPillOff(); app.querySelectorAll('.gbub,.shint').forEach(function (x) { x.remove(); });
    var m = gMarkBy(id, vid), sc = document.getElementById('rscroll'), row = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!m || !row) return;
    var fresh = false;
    gOpenNow = { kind: kind, id: id, vid: vid };
    if (kind === 'f' && !m.open) { fresh = gcmd('openFact', { factId: id }); gMarkCache = {}; m = gMarkBy(id, vid) || m; setTimeout(function () { gRefresh(chOf(vid)); }, 420); }
    // боковая кнопка подсвечивает фразу в тексте, а если у находки нет своей фразы — весь стих
    litWrap(vid, !m.origin || m.origin === vid || m.origin.verseId === vid ? m.phrase : null);
    var btn = row.querySelector('.gm.g[data-id="' + id + '"]'); if (btn) { btn.classList.add('on'); btn.classList.remove('done', 'dim'); btn.innerHTML = kind === 'q' ? GQ : GI; }
    // путеводитель — шторка снизу экрана (2026-12-16): маскот выглядывает из-за её края, стих остаётся виден над ней
    var d = document.createElement('div'); d.className = 'gcl gsheet'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', kind === 'q' ? 'Вопрос' : 'Факт');
    d.innerHTML = kind === 'q' ? gQuestionHtml(m, vid) : gFactHtml(m, vid);
    var host = app.querySelector('.screen') || app, w = document.createElement('div'); w.className = 'gsh';
    // цвет окна: у факта — цвет его направления, у вопроса — лайм маскота
    var st0 = kind === 'f' && gStop(chOf(vid), id), dir = st0 && factDir(st0);
    w.dataset.kind = kind; w.style.setProperty('--gd', dir ? FDIR[dir].color : '#B8E026'); row.style.setProperty('--gd', dir ? FDIR[dir].color : '#B8E026');
    var pk = document.createElement('div'); pk.className = 'gpkw'; pk.innerHTML = MPEEK(kind === 'q' ? (m.answered ? 'joy' : 'think') : 'fact');
    w.appendChild(pk); w.appendChild(d); host.appendChild(w);
    if (fresh) gNoteFact(id, vid);  // окно уже на экране: карточка дождётся, пока его закроют
    gPeekIn(pk);
    if (prevW) { w.style.animation = 'none'; if (d.animate && !reduced() && d.firstElementChild) d.firstElementChild.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE_IN }); }
    if (!keepScroll) gFit(w, row);
    gSwipe(d);
  }
  function gQuestionHtml(m, vid) {
    var a = m.answered, h = '<p class="gq">' + esc(m.text) + '</p>';
    var ao = a && a.option;
    h = '<span class="gdir"><i>' + GQ + '</i><span><b>Вопрос</b>' + esc(ref(vid)) + '</span></span>' + h;
    h += '<div class="gopts">' + m.options.map(function (o) { return '<button class="gopt' + (ao === o.id ? ' on' : '') + '" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="' + o.id + '" aria-pressed="' + (ao === o.id) + '">' + esc(o.label) + '</button>'; }).join('') + (m.own ? '<button class="gopt own' + (ao === 'own' ? ' on' : '') + '" data-act="g" data-g="own"' + (ao === 'own' ? ' hidden' : '') + '>' + (m.think ? 'Записать свою мысль' : 'Своими словами') + '</button>' + (m.think && !a ? '<button class="gopt" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="think">Подумать без записи</button>' : '') + '<div class="gown"' + (ao === 'own' ? '' : ' hidden') + '><textarea rows="3" maxlength="500" placeholder="Твой ответ виден только тебе" aria-label="Ответ своими словами">' + esc(ao === 'own' ? a.text || '' : '') + '</textarea><button class="btn sm" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="own">Сохранить</button></div>' : '') + '</div>';
    if (a) h += '<p class="gsaved" role="status">' + I('check', 14, 'currentColor', 3) + (ao === 'think' ? 'Вопрос остаётся с тобой' : 'Записано в дневник') + '</p>' + (m.reply ? '<div class="gnote"><b>Пометка на полях</b><p class="grep">' + gText(m.reply) + '</p></div>' : '');
    return h + '<button class="gcx" data-act="g" data-g="close" aria-label="Закрыть">×</button><button class="sr" data-act="g" data-g="close">Закрыть</button>';
  }
  function gFactHtml(m, vid) {
    var s = gStop(chOf(vid), m.id), dir = s && factDir(s), at = esc(ref((s && s.origin) || vid));
    var h = (dir ? factPattern(dir, 'gpat') + '<span class="gdir"><i>' + factIcon(dir, 20, 'currentColor') + '</i><span><b>' + FDIR[dir].name + '</b>' + at + '</span></span>' : '<span class="glab">Факт · ' + at + '</span>') +
      '<b class="gft">' + esc(m.title) + '</b>' + (m.body || []).map(function (p) { return '<p class="gfb">' + lr(esc(p)) + '</p>'; }).join('') + (s && GCERT[s.certainty] ? '<p class="gcert">' + GCERT[s.certainty] + '</p>' : '');
    h += srcChips((m.sources || []).length ? m.sources : [ref((s && s.origin) || vid)]);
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
    return cloud + '<div class="gchip' + (ui.gChipMode === 'fig' ? ' fig' : '') + '" id="gchip" data-step="' + esc(b.stepId) + '"' + (b.hint ? ' data-hint="' + esc(JSON.stringify(b.hint)) + '"' : '') + '>' + gChipMas() + '<span class="t"><b>' + esc(b.title) + '</b><span class="gcn">' + gCnt() + '</span><span class="gpr"><i id="gprog"></i></span></span><span class="gmin">~' + b.minutes + ' мин</span></div>';
  }
  // Маскот в чипе: голова в круге (по умолчанию) или фигурка в рост у правого края — переключается в «⋯» плана (тест)
  function gChipMas() { return ui.gChipMode === 'fig' ? MFIG('f1-read') : '<span class="gcm">' + MASCOT(40) + '</span>'; }
  function gHint(h) {
    var c = document.getElementById('gchip'); if (!c || c.classList.contains('hint') || gOpenNow) return;
    var old = c.innerHTML; c.classList.add('hint');
    c.innerHTML = gChipMas() + '<span class="t"><b>' + esc(h.text) + '</b></span><button class="gl" data-act="g" data-g="hint">Открыть</button>';
    c._hint = h; gcmd('seen', { kind: 'hint', id: h.formatId });
    setTimeout(function () { if (c.isConnected && c.classList.contains('hint')) { c.classList.remove('hint'); c.innerHTML = old; } }, 9000);
  }

  /* --- итог шага и образ: «карта момента» поверх затемнения --- */
  function gMoment(html) { var o = app.querySelector('.gmo'); if (o) o.remove(); var d = document.createElement('div'); d.className = 'gmo'; d.setAttribute('role', 'dialog'); d.innerHTML = html; (app.querySelector('.screen') || app).appendChild(d); return d; }
  function gEvList(evs) { return '<div class="gevs">' + evs.map(function (e) { return '<div class="gerow ' + e.state + '"><span class="gdot">' + (e.state === 'done' ? I('check', 11, 'currentColor', 3.6) : '') + '</span><span class="t">' + esc(e.title) + '</span>' + (e.ref ? '<span class="r">' + esc(rangeRef(e.ref).replace('Ин ', '')) + '</span>' : '') + '</div>'; }).join('') + '</div>'; }
  function gSummary(b) {
    var nx = b.next, h = '<div class="gmc pk">' + MPEEK('joy', 'top') + '<span class="glab">Иоанн ' + b.chapter.n + '</span><b class="gtt">' + esc(b.chapter.title) + '</b>' + gEvList(b.chapter.events.map(function (e) { return Object.assign({}, e, { state: e.state === 'current' ? 'done' : e.state }); })) + '<i class="gsep"></i>' +
      (b.thought ? '<p class="gth">' + gTextPlain(b.thought) + '</p>' : '') +
      ((b.opened || []).length ? '<div class="gop"><span class="glab">Открыто · факты</span><div>' + b.opened.map(function (f) { return '<button class="gfc" data-act="g" data-g="factsheet" data-id="' + esc(f.factId) + '"><i></i>' + esc(f.title) + '</button>'; }).join('') + '</div></div>' : '') + '</div>';
    h += '<div class="gbtm">' + (b.finale ? '<button class="btn w" data-act="g" data-g="scene" data-id="finale">Оглянуться на книгу</button>' : nx ? '<button class="btn w" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">Дальше: ' + esc(nx.label) + ' · ~' + nx.minutes + ' мин</button>' : '') + '<button class="glink" data-act="g" data-g="plan">' + esc(b.toPathLabel || 'К плану') + '</button></div>';
    return h;
  }
  function gImageHtml(t, cells, note) {
    var h = '<div class="gmc truth"><span class="glab">Образ ' + t.n + ' из ' + (cells ? cells.length : 5) + '</span><span class="gorig">' + GIMGS(t.form, 84) + '</span><b class="gtt">' + esc(t.title || t.line) + '</b>' + (t.verse ? '<p class="gverse">«' + esc(t.verse.text) + '»<span>' + esc(ref(t.verse.id)) + '</span></p>' : '') + (t.text ? '<p class="gth">' + gTextPlain(t.text) + '</p>' : '') +
      (t.question ? '<p class="gth gimq">' + esc(t.question) + '</p>' : '') +
      (cells ? '<div class="gcells">' + gCells(cells) + '</div>' : '') + (note ? '<span class="glab" style="text-align:center">' + esc(note) + '</span>' : '') + '</div>';
    return h + '<div class="gbtm"><button class="btn w" data-act="g" data-g="mclose">Продолжить</button></div>';
  }
  var gSum = null;
  function gStepEnd(n) {
    var sm = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0]; if (!sm) return;
    var b = sm.block; if (ui.gShown[b.stepId]) return; ui.gShown[b.stepId] = 1;
    gcmd('stepDone', { stepId: b.stepId }); gReset(); gSum = b;
    gPlaque(b);
  }
  function gCnt() { var r = H.readCount(), a = BSA.discoveries.list('bsa.research', 'fact').length; return 'Прочитано ' + r + ' из ' + LAST + ' глав · осталось ' + (LAST - r) + (a ? ' · ответов: ' + a : ''); }

  /* ---------- Уведомление путеводителя: одна карточка на все события (образец — лендинг v2, «.hq-ach») ----------
     gNote({ key, title, name, done, total, label, go, badge }): ставит в очередь. Показывается по одной, не чаще раза в 4 с,
     ждёт, пока закроются окна. done из total — настоящая доля: кольцо дорастает от прежнего значения к новому. */
  var gnQ = [], gnCur = null, gnAt = 0, gnT = 0, GN_C = 204.8;  // GN_C — длина окружности кольца (r = 32.6)
  function gNote(o) {
    // несколько событий одного рода, пока карточка ждёт, — одна карточка с «+N»
    var i = gnQ.map(function (x) { return x.key; }).indexOf(o.key);
    if (i >= 0) { o.n = (gnQ[i].n || 1) + (o.n || 1); gnQ[i] = o; } else gnQ.push(o);
    gnPump();
  }
  function gnBusy() {
    var top = ui.stack[ui.stack.length - 1];  // в игре и на карте карточка ждёт
    return document.hidden || !!viewer || (!!top && (top.id === 'game' || top.id === 'map')) || !!app.querySelector('.gsh:not(.out),.qwin,.gmo,#layer .sheet,.onb,.coach,.gbub:not(.wait):not(.out),.gchip.hint');
  }
  function gnPump() {
    clearTimeout(gnT); gnT = 0;
    if (gnCur && !gnCur.el.isConnected) { clearTimeout(gnCur.t); gnCur = null; }  // экран перерисовали — карточка ушла вместе с ним
    if (!gnQ.length) return;
    if (!gnCur && !gnBusy() && Date.now() - gnAt >= 4000) gnShow(gnQ.shift());
    if (gnQ.length) gnT = setTimeout(gnPump, 400);
  }
  function gnShow(o) {
    var n = o.n || 1, total = Math.max(1, o.total), to = Math.min(1, o.done / total), from = Math.max(0, o.done - n) / total;
    var ring = function (cls, extra) { return '<circle class="' + cls + '" cx="35" cy="35" r="32.6"' + (extra || '') + '/>'; };
    var el = document.createElement('div'); el.className = 'gn'; el.setAttribute('role', 'status'); app.appendChild(el);
    el.innerHTML = '<button class="gn-c" aria-label="' + esc([o.title, o.name.replace(/[.?!…]+$/, ''), o.label, o.act || 'Открыть'].join('. ')) + '">' +
      '<span class="gn-ar" aria-hidden="true"><svg viewBox="0 0 70 70">' + ring('tr') + ring('fl', ' style="stroke-dashoffset:' + (GN_C * (1 - from)).toFixed(1) + '"') + ring('nt') + '</svg><img src="' + GMA + 'icon-head.webp" alt="" decoding="async">' + (o.dir ? '<i class="gn-d" style="--d:' + FDIR[o.dir].color + '">' + factIcon(o.dir, 15, 'currentColor') + '</i>' : '') + '</span>' +
      '<span class="gn-t"><b>' + esc(o.title) + '</b><em>' + esc(o.name) + '</em><small>' + esc(o.label) + '</small></span>' +
      '<span class="gn-p">' + esc(o.badge || '+' + n) + '</span></button>';
    var c = gnCur = { el: el, t: 0 }, b = el.firstChild, y0 = null, moved = false;
    gnAt = Date.now();
    void el.offsetWidth;  // начальное положение записано — дальше всё едет переходами
    el.classList.add('in');
    el.querySelector('.fl').style.strokeDashoffset = (GN_C * (1 - to)).toFixed(1);
    function wait(ms) { clearTimeout(c.t); c.t = setTimeout(function () { if (gnCur === c) gnClose(); }, ms); }
    wait(4800);
    // смахнуть вниз — закрыть; нажать — открыть то, о чём карточка
    b.addEventListener('pointerdown', function (e) { y0 = e.clientY; moved = false; clearTimeout(c.t); if (b.setPointerCapture) b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', function (e) {
      if (y0 == null) return; var d = e.clientY - y0; if (Math.abs(d) > 6) moved = true;
      if (moved) { el.classList.add('drag'); el.style.transform = 'translateY(' + Math.max(-6, d) + 'px)'; }
    });
    function up(e) {
      if (y0 == null) return; var d = e.clientY - y0; y0 = null; el.classList.remove('drag'); el.style.transform = '';
      if (d > 30 && e.type === 'pointerup') gnClose(); else wait(3000);
    }
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('click', function (e) { e.stopPropagation(); if (moved) { moved = false; return; } gnClose(); if (o.go) o.go(); });
  }
  function gnClose() {
    var c = gnCur; if (!c) return; clearTimeout(c.t); gnCur = null;
    c.el.classList.add('out'); setTimeout(function () { c.el.remove(); gnPump(); }, 340);
  }
  // Родительный падеж после «из N»: из 1 находки, из 21 главы, из 9 находок
  function gOf(n, one, many) { return n % 10 === 1 && n % 100 !== 11 ? one : many; }
  // К стиху и открыть окно находки или вопроса
  function gNoteGo(kind, id, vid) {
    function open() { scrollToVerse(vid); gOpenCloud(kind, id, vid); }
    if (!ui.stack.length && app.querySelector('#rscroll .v[data-vid="' + vid + '"]')) return open();
    goRead(chOf(vid), vid); setTimeout(open, 450);
  }
  function gNoteFact(id, vid) {
    gBookCache = {};
    var n = chOf(vid), b = gBook(n), s = b && gStop(n, id); if (!s) return;
    gNote({ key: 'fact:' + n, dir: factDir(s), title: 'Факт открыт', name: s.title, done: b.found, total: b.total,
      label: b.found + ' из ' + b.total + ' ' + gOf(b.total, 'находки', 'находок') + ' главы', go: function () { gNoteGo('f', id, vid); } });
  }
  function gNoteQuestion(id, vid) {
    gBookCache = {};
    var n = chOf(vid), b = gBook(n), q = b && b.questions.filter(function (x) { return x.id === id; })[0]; if (!q) return;
    var done = b.questions.filter(function (x) { return x.answered; }).length, total = b.questions.length;
    gNote({ key: 'q:' + n, title: 'Вопрос закрыт', name: q.text, done: done, total: total,
      label: done + ' из ' + total + ' ' + gOf(total, 'вопроса', 'вопросов') + ' главы', go: function () { gNoteGo('q', id, vid); } });
  }
  function gNoteChapter(n) {
    if (!G()) return;
    var r = H.readCount();
    gNote({ key: 'ch', title: 'Глава прочитана', name: 'Иоанна ' + n, done: r, total: LAST,
      label: 'прочитано ' + r + ' из ' + LAST + ' ' + gOf(LAST, 'главы', 'глав'), go: function () { guideAct('plan', { dataset: {} }); } });
  }
  // Конец шага плана. Нажатие ведёт дальше по плану (или к финалу книги)
  function gPlaque(b) {
    var c = document.getElementById('gchip'); if (c) c.remove(); var bb = document.getElementById('gbub'); if (bb) bb.remove();
    var nx = b.next, evs = (b.chapter || {}).events || [], cur = evs.filter(function (e) { return e.state === 'current'; });
    var done = cur.length + evs.filter(function (e) { return e.state === 'done'; }).length;
    var name = (cur[0] ? cur[0].title : b.chapter.title) + (b.image ? ' · открылся образ' : '');
    gNote({ key: 'step:' + b.chapter.n, n: cur.length || 1, title: b.finale ? 'Книга прочитана до конца' : 'Шаг пройден', name: name,
      done: done, total: evs.length, label: done + ' из ' + evs.length + ' ' + gOf(evs.length, 'события', 'событий') + ' главы',
      badge: !b.finale && nx ? 'Дальше ›' : '+1', act: !b.finale && nx ? 'Дальше: ' + nx.label : 'Открыть',
      go: function () {
        if (b.finale) guideAct('scene', { dataset: { id: 'finale' } });
        else if (nx) openTarget(nx.open, nx.params || {});
        else guideAct('plan', { dataset: {} });
      } });
  }
  // у конца главы чип шага не закрывает «Находки главы»
  function pqEnd() {
    var sc = document.getElementById('rscroll'), c = document.getElementById('gchip');
    if (!sc || !c) return;
    var f = sc.querySelector('.gfn'), seen = false;
    if (f) { var fr = f.getBoundingClientRect(), sr = sc.getBoundingClientRect(); seen = fr.top < sr.bottom - 150 && fr.bottom > sr.bottom - 150; }
    c.classList.toggle('fin', seen);
  }
  // Читалка: следит за прокруткой — зацепка уходит, прогресс шага, подсказка у своего стиха, итог у последнего стиха
  function gWireReader() {
    var sc = document.getElementById('rscroll'); if (!sc || !G() || ui.chTab !== 'text') return;
    var n = ui.ch, chip = document.getElementById('gchip'), ctx = gCtx(n), y0 = sc.scrollTop;
    gFindWatch(sc);
    setTimeout(function () { if (sc.isConnected) gBook(n); }, 900);  // находки главы — заранее, чтобы окно открывалось сразу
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
    chipCover(); pqEnd();
    sc.addEventListener('scroll', function () {
      chipCover(); pqEnd(); if (hintQ.length) hintPump();
      var bub = document.getElementById('gbub'); if (bub && !bub.classList.contains('wait') && Math.abs(sc.scrollTop - y0) > 160) bubClose();
      if (st && sm) { var a = sc.querySelector('.v[data-vid="' + st.before + '"]'), z = sc.querySelector('.v[data-vid="' + sm.after + '"]'), pr = document.getElementById('gprog'); if (a && z && pr) { var p = (sc.scrollTop + sc.clientHeight * .6 - a.offsetTop) / Math.max(1, z.offsetTop - a.offsetTop); pr.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; } }
      if (hintOk && !gHintDone[hint.formatId] && !hintBusy() && !document.getElementById('gbub') && st.block.n > 1 && vis(hint.verseId, .6)) { gHintDone[hint.formatId] = 1; gHint(hint); }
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
    if (b.image) h += '<p class="gtline">' + GIMGS(b.image.form, 16, '#B8E026') + 'Открылся образ «' + esc(b.image.line || '') + '»</p>';
    return h + gFindSlot(n) + '<button class="gto" data-act="g" data-g="plan">' + esc(b.label || 'К плану') + ' ›</button></section>';
  }

  /* ---------- Находки главы: шесть направлений, карусель находок и раскрытие одной из них под каруселью ---------- */
  var GDIRS = ['power', 'life', 'faith', 'nature', 'word', 'people'], gfnOpen = null;
  function gFnPanel(n, id) {
    var s = gStop(n, id); if (!s) return '';
    var d = factDir(s) || 'word', v = s.verseId, at = gref(v), head = '<div class="gfn-p" style="--d:' + FDIR[d].color + '">';
    if (!s.open) return head + '<p class="gfn-x">Эта находка ждёт в тексте, у стиха ' + at + '. Её открывает значок на поле.</p><button class="gfn-go" data-act="g" data-g="goto" data-id="' + esc(s.id) + '" data-v="' + v + '">Открыть у стиха ' + at + I('arrow', 16, 'currentColor', 2.4) + '</button></div>';
    var m = gMarkBy(s.id, v), body = (m && m.body) || [s.short];
    return head + '<h4>' + esc(s.title) + '</h4>' + body.map(function (t) { return '<p>' + lr(esc(t)) + '</p>'; }).join('') +
      (GCERT[s.certainty] ? '<p class="gfn-cert">' + GCERT[s.certainty] + '</p>' : '') +
      srcChips((s.sources || []).length ? s.sources : [ref(s.origin || v)]) +
      '<button class="gfn-go" data-act="goverse" data-id="' + (s.origin || v) + '">' + esc(ref(s.origin || v)) + I('arrow', 16, 'currentColor', 2.4) + '</button></div>';
  }
  function gFindBlock(n) {
    var b = gBook(n); if (!b || !b.stops.length) return '';
    var on = gfnOpen && gfnOpen.n === n ? gfnOpen.id : null;
    var six = GDIRS.map(function (d) {
      var x = b.dirs[d] || { n: 0, m: 0 };
      return '<button class="gfn-d' + (x.m ? '' : ' none') + (x.n ? ' has' : '') + '" style="--d:' + FDIR[d].color + '" data-act="g" data-g="fdir" data-id="' + d + '"' + (x.m ? '' : ' disabled') + ' aria-label="' + FDIR[d].name + ': найдено ' + x.n + ' из ' + x.m + '"><i>' + factIcon(d, 22, 'currentColor') + '</i><b>' + (x.m ? x.n + '<small>/' + x.m + '</small>' : '<small>—</small>') + '</b><span>' + FDIR[d].short + '</span></button>';
    }).join('');
    var tiles = b.stops.map(function (s) {
      var d = factDir(s) || 'word', at = gref(s.verseId);
      return '<button class="gfn-t' + (s.open ? ' open' : '') + '" style="--d:' + FDIR[d].color + '" data-act="g" data-g="fnd" data-id="' + esc(s.id) + '" data-ch="' + n + '" data-dir="' + d + '" aria-expanded="' + (on === s.id) + '" aria-controls="gfn-acc">' + factPattern(d, 'gpt') + '<i>' + factIcon(d, 28, 'currentColor') + '</i><em>' + FDIR[d].name + '</em><b>' + (s.open ? esc(s.title) : 'Ждёт у стиха ' + at) + '</b><span>' + (s.open ? 'Стих ' + at : 'Ещё не открыта') + '</span></button>';
    }).join('');
    var sum = b.found ? '<b>' + b.found + '</b><span>из ' + b.total + ' найдено</span>' : '<b>' + b.total + '</b><span>' + plural(b.total, 'находка ждёт', 'находки ждут', 'находок ждут') + ' в тексте</span>';
    return '<div class="gfn" data-ch="' + n + '"><div class="gfn-top"><div><h3>Находки главы</h3><p class="gfn-sum">' + sum + '</p></div><span class="gfn-m">' + MPEEK(b.found ? 'joy' : 'read') + '</span></div><div class="gfn-six">' + six + '</div><div class="gfn-car" role="group" aria-label="Находки: листается вбок">' + tiles + '</div><div class="gfn-acc" id="gfn-acc">' + (on ? gFnPanel(n, on) : '') + '</div></div>';
  }
  // Блок строится, когда читатель подходит к концу главы: переход между главами не тратит на это время
  function gFindSlot(n) { return '<div class="gfn" data-ch="' + n + '" data-lazy></div>'; }
  function gFindFill(el) { var d = document.createElement('div'); d.innerHTML = gFindBlock(+el.dataset.ch); if (d.firstChild) el.parentNode.replaceChild(d.firstChild, el); else el.remove(); }
  function gFindWatch(sc) {
    var el = sc.querySelector('.gfn[data-lazy]'); if (!el) return;
    if (!window.IntersectionObserver) return gFindFill(el);
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); if (el.isConnected) gFindFill(el); } }, { root: sc, rootMargin: '0px 0px 900px 0px' });
    io.observe(el);
  }
  // Открыли остановку или ответили — находки в конце главы обновляются на месте
  function gRefresh(n) {
    gBookCache = {};
    var old = document.querySelector('#rscroll .gfn[data-ch="' + n + '"]:not([data-lazy])'); if (!old) return;
    var x = old.querySelector('.gfn-car').scrollLeft, d = document.createElement('div'); d.innerHTML = gFindBlock(n);
    var nw = d.firstChild; if (!nw) return;
    old.parentNode.replaceChild(nw, old); nw.querySelector('.gfn-car').scrollLeft = x;
  }
  function gFnHeight(acc, a, b, done) {
    if (acc.getAnimations) acc.getAnimations().forEach(function (x) { x.cancel(); });
    if (reduced() || !acc.animate) { if (done) done(); return; }
    var an = acc.animate([{ height: a + 'px' }, { height: b + 'px' }], { duration: 320, easing: EASE_MOVE, fill: 'forwards' });
    an.onfinish = function () { if (done) done(); an.cancel(); };
  }
  function gCarTo(car, el, center) { car.scrollTo({ left: el.offsetLeft - car.offsetLeft - (center ? (car.clientWidth - el.offsetWidth) / 2 : 20), behavior: reduced() ? 'auto' : 'smooth' }); }
  function gFnToggle(t) {
    var box = t.closest('.gfn'), acc = box.querySelector('.gfn-acc'), car = box.querySelector('.gfn-car'), n = +t.dataset.ch, id = t.dataset.id;
    var was = t.getAttribute('aria-expanded') === 'true', h0 = acc.offsetHeight;
    box.querySelectorAll('.gfn-t').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
    if (was) { gfnOpen = null; gFnHeight(acc, h0, 0, function () { acc.innerHTML = ''; }); return; }
    t.setAttribute('aria-expanded', 'true'); gfnOpen = { n: n, id: id };
    if (acc.getAnimations) acc.getAnimations().forEach(function (x) { x.cancel(); });
    acc.innerHTML = gFnPanel(n, id);
    var h1 = acc.offsetHeight; gFnHeight(acc, h0, h1);
    if (acc.firstChild && acc.firstChild.animate && !reduced()) acc.firstChild.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 60, easing: EASE_IN, fill: 'backwards' });
    gCarTo(car, t, true);
    // если раскрытое уходит за нижний край, страница мягко поднимается; карусель остаётся на виду
    var sc = document.getElementById('rscroll'); if (!sc) return;
    var top = car.getBoundingClientRect().top - sc.getBoundingClientRect().top, over = top + car.offsetHeight + h1 - (sc.clientHeight - 90);
    if (over > 0 && top > 104) { ui.gJump = Date.now() + 1500; sc.scrollBy({ top: Math.min(over, top - 104), behavior: reduced() ? 'auto' : 'smooth' }); }
  }

  /* --- План · Знакомство с Евангелием (S2b/S2c, A5) --- */
  function gTop(title, right) { return '<div class="gtop" style="padding-left:72px;padding-top:0;min-height:44px"><b>' + esc(title) + '</b>' + (right || '') + '</div>'; }
  function gMenuBtn() { return '<button class="gib" data-act="g" data-g="menu" aria-label="Ещё"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg></button>'; }
  function pageGuide(prm) {
    prm = prm || {};
    if (prm.page === 'chronicle') return pageGChron();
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
    var t = p.images;
    body += '<div class="gtruths"><span class="cells">' + gCells(t.items) + '</span><span class="t"><b>Образы · ' + t.open + ' из ' + t.total + '</b><span>Открываются по ходу чтения.</span></span></div>';
    if (p.draft) body += '<p class="gdraft">Тексты — черновик</p>';
    return '<div class="screen">' + body + '</div></div>';
  }
  function gAfterPlan() {
    var p = gPlan(); if (!p || !document.getElementById('gcar')) return;  // на вопросах знакомства плана ещё нет: мысль закрыла бы их
    var pt = (p.pendingImages || [])[0]; if (pt && !ui.gImageSeen[pt.id]) { ui.gImageSeen[pt.id] = 1; gMoment(gImageHtml(pt, p.images.items, 'Открылся по ходу чтения')); gcmd('seen', { kind: 'scene', id: pt.id }); gReset(); }
    else if (p.mascot && p.mascot.text && !ui.gWelcome) { ui.gWelcome = 1; gThought({ text: p.mascot.text, refs: p.mascot.refs }, 'О плане'); }
  }
  function gThought(t, label) {
    var d = gMoment('<div class="gmc glass pk">' + MPEEK('fact', 'top') + '<span class="glab">' + esc(label || 'О главе целиком') + '</span><p class="gth big">' + gTextPlain(t) + '</p><div class="two"><button class="btn" data-act="g" data-g="mclose">Понятно</button></div></div>');
    d.classList.add('soft');
  }

  /* --- Хроника (H1): ответы скрыты, только найденные факты --- */
  function pageGChron() {
    var c = gpage({ page: 'chronicle' }); if (!c) return titled('Хроника', '');
    var body = gTop('Хроника', gMenuBtn()), t = c.images;
    var got = t.items.filter(function (x) { return x.open; });
    body += '<div class="gtruths top"><span class="cells">' + gCells(t.items) + '</span><span class="t"><b>Образы · ' + t.open + ' из ' + t.total + '</b><span class="gimgs">' + (got.length ? got.map(function (x) { return '<button class="glink" data-act="g" data-g="image" data-id="' + esc(x.id) + '">' + esc(x.line) + '</button>'; }).join('') : 'Пока не открыты') + '</span></span></div>';
    var chs = c.chapters || [];
    if (!chs.length) body += '<div class="empty">Здесь появятся события, когда пройдёшь первый шаг</div>';
    body += '<div class="grail chron">' + chs.map(function (ch) {
      return '<div class="gchap"><span class="c">' + ch.chapter + '</span><b>' + esc(ch.title || 'Глава ' + ch.chapter) + '</b></div>' + ch.events.map(function (e) {
        var ppl = H.on('bsa.dossier') ? (e.people || []).filter(function (p) { return ent(p).type === 'person'; }) : [];
        return '<div class="gnode done"><span class="gdot">' + I('check', 11, 'currentColor', 3.4) + '</span><span class="x"><b>' + esc(e.title) + '</b><span class="meta">' + esc(e.label) + (e.place && H.on('bsa.map') ? ' · ' + esc(ent(e.place).name) : '') + '</span>' +
          (e.thought ? '<p class="gcth">' + gTextPlain(e.thought) + '</p>' : '') +
          (e.answers || []).map(function (x) { return '<button class="gansb" data-act="g" data-g="ansshow">Твой ответ · показать</button><span class="gansv" hidden>' + esc(x.question) + '<br>«' + esc(x.text || x.label) + '»</span>'; }).join('') +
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
    openSheet('<div class="pad"><span class="mono">Факт · ' + esc(ref(f.verseId)) + '</span><h2 style="font-size:22px">' + esc(f.mark.title) + '</h2>' + (f.mark.body || []).map(function (p) { return '<p class="desc">' + lr(esc(p)) + '</p>'; }).join('') + srcChips((f.mark.sources || []).length ? f.mark.sources : [ref(f.verseId)]) + '<button class="btn w" data-act="goverse" data-id="' + f.verseId + '">Читать ' + esc(ref(f.verseId)) + '</button></div>', { label: f.mark.title });
  }

  /* --- Вход (Q6/Q7) и финал «Оглянуться на книгу»: «выбор картами» --- */
  function pageGScene(scene) {
    var s = gpage({ page: 'scene', scene: scene }); if (!s) return titled('Путеводитель', '');
    if (scene === 'onboard') {
      var o = ui.gOnb || (ui.gOnb = { i: 0, a: {} }), q = s.questions[o.i], pk = o.a[q.key], pick = q.multi ? (pk && pk.length ? pk[0] : null) : pk;
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="g" data-g="onbback" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span class="gdots">' + s.questions.map(function (x, i) { return '<i class="' + (i <= o.i ? 'on' : '') + '"></i>'; }).join('') + '</span><button class="glink" data-act="g" data-g="onbskip">Пропустить всё</button></div>' +
        '<div class="gsc">' + MPEEK(pick ? 'joy' : 'hello', 'big') + '<div class="gsay"><b>' + esc(q.question) + '</b><span>' + esc(pick ? q.reply[pick] : q.subtitle) + '</span></div>' +
        '<div class="gcards">' + q.cards.map(function (c) { var on = q.multi ? pk && pk.indexOf(c.id) >= 0 : pick === c.id; return '<button class="gcardo' + (on ? ' on' : '') + '" data-act="g" data-g="onbpick" data-id="' + esc(c.id) + '" aria-pressed="' + !!on + '">' + esc(c.label) + '</button>'; }).join('') + '</div></div>' +
        '<div class="gbtm fixed"><button class="btn w"' + (pick ? '' : ' disabled') + ' data-act="g" data-g="onbnext">' + (o.i < s.questions.length - 1 ? 'Далее' : 'Начнём') + '</button></div>' + (s.draft ? '<p class="gdraft abs">Тексты — черновик</p>' : '') + '</div>';
    }
    if (scene === 'finale' || scene === 'after') {
      var sq = s.questions[0], aq = s.questions[1];
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="back" aria-label="Назад">' + I('left', 20, 'currentColor', 2) + '</button><span></span></div>' +
        '<div class="gsc gfin">' + MPEEK('read', 'big') + '<div class="gsay"><b>' + esc(s.title) + '</b><span>' + gTextPlain(s.text) + '</span></div>' +
        (sq.options.length ? '<p class="gfq">' + esc(sq.question) + '</p><div class="gmcs gfsc">' + sq.options.map(function (o) { var on = sq.chosen === o.id; return '<button class="gmco' + (on ? ' on' : '') + '" data-act="g" data-g="finscene" data-id="' + esc(o.id) + '" aria-pressed="' + on + '">' + esc(o.title) + '<span>' + esc(o.label) + '</span></button>'; }).join('') + '</div>' : '') +
        '<p class="gfq">' + esc(aq.question) + '</p><div class="gown gfown"><textarea id="gfinq" rows="3" placeholder="Можно записать здесь — видно только тебе" aria-label="' + esc(aq.question) + '">' + esc(aq.value) + '</textarea><button class="btn sm" data-act="g" data-g="finsave">Сохранить</button></div>' +
        '<div class="gmcs">' + s.actions.map(function (a, i) { return '<button class="gmco' + (i ? '' : ' main') + '" data-act="open" data-open="' + esc(a.open) + '" data-params="' + esc(JSON.stringify(a.params || {})) + '">' + esc(a.label) + '</button>'; }).join('') + '</div>' + (s.draft ? '<p class="gdraft">Тексты — черновик</p>' : '') + '</div></div>';
    }
    return titled('Путеводитель', '');
  }
  function gMenu() {
    var p = gPlan() || {}, th = p.themes || {};
    openSheet('<div class="pad"><h2 style="font-size:22px">План</h2><span class="mono">Что тебе интересно</span>' + ((p.likes || []).length > 1 ? '<p class="meta">Выбрано: ' + esc(p.likes.map(function (k) { return th[k]; }).join(' · ')) + '. Вопрос перед шагом подбирается по первой теме.</p>' : '') + '<div class="chips">' + Object.keys(th).map(function (k) { return '<button class="tag' + (p.theme && p.theme.id === k ? ' on' : '') + '" data-act="g" data-g="theme" data-id="' + k + '">' + esc(th[k]) + '</button>'; }).join('') + '</div>' +
      '<button class="setrow" data-act="g" data-g="chipmode">Маскот у плашки шага: ' + (ui.gChipMode === 'fig' ? 'в полный рост' : 'в кружке') + '</button><button class="setrow" data-act="g" data-g="clear">Удалить мои ответы</button><button class="setrow" data-act="g" data-g="restart" style="color:var(--meta)">Начать план заново</button></div>', { label: 'План' });
  }
  function guideAct(g, t) {
    var id = t.dataset.id;
    switch (g) {
      case 'q': case 'f': if (gOpenNow && gOpenNow.id === id) gCloseCloud(); else gOpenCloud(g, id, t.dataset.v); break;
      case 'close': gCloseCloud(); break;
      case 'fnd': gFnToggle(t); break;
      case 'fdir': var car = t.closest('.gfn').querySelector('.gfn-car'), first = car.querySelector('.gfn-t[data-dir="' + id + '"]'); if (first) { gCarTo(car, first); if (first.getAttribute('aria-expanded') !== 'true') gFnToggle(first); } break;
      case 'goto': var gv = t.dataset.v; if (!ui.marks) { ui.marks = true; saveUi(); render(); } gOpenCloud('f', id, gv); break;
      case 'own': var w = t.parentNode.querySelector('.gown'); if (w) { w.hidden = false; t.hidden = true; w.querySelector('textarea').focus(); } break;
      case 'ans':
        var txt = t.dataset.o === 'own' ? (t.parentNode.querySelector('textarea') || {}).value : null;
        if (t.dataset.o === 'own' && !(txt || '').trim()) return;
        var was = (gMarkBy(id, gOpenNow.vid) || {}).answered;
        gcmd('answer', { questionId: id, option: t.dataset.o, text: txt || undefined }); gMarkCache = {};
        if (!was) gNoteQuestion(id, gOpenNow.vid);
        var cl = app.querySelector('.gcl:not(.gone)'), m = gMarkBy(id, gOpenNow.vid); if (cl && m) { cl.innerHTML = gQuestionHtml(m, gOpenNow.vid); var pw = app.querySelector('.gsh:not(.out) .gpkw'); if (pw) { pw.classList.remove('in'); pw.innerHTML = MPEEK('joy'); void pw.offsetWidth; gPeekIn(pw); } var rw = app.querySelector('.v[data-vid="' + gOpenNow.vid + '"]'); gFit(cl.parentNode, rw); }
        gRefresh(chOf(gOpenNow.vid));
        break;
      case 'ref': if (gOpenNow) { gPillOn(); gCloseCloud(true); scrollToVerse(t.dataset.v, true); } break;
      case 'back': var pp = gPill; gPillOff(); gPill = null; if (pp) { scrollToVerse(pp.vid, true); setTimeout(function () { gOpenCloud(pp.kind, pp.id, pp.vid, true); }, 380); } break;
      case 'hint': var c = document.getElementById('gchip'), h = c && c._hint; if (h) openTarget(h.open, h.params); break;
      case 'plan': closeSheet(true); var mo = app.querySelector('.gmo'); if (mo) mo.remove(); gReset(); ui.planCh = 0; if (gTopItem() && gTopItem().id === 'research' && !(gTopItem().params || {}).page) render(); else { ui.stack.push({ id: 'research', params: {} }); render(); } break;
      case 'image': var iv = gpage({ page: 'scene', scene: 'image', imageId: id }); if (iv && iv.image.open) gMoment(gImageHtml(iv.image, iv.cells)); break;
      case 'mclose': var mo3= app.querySelector('.gmo'); if (mo3) mo3.remove(); break;
      case 'chron': gCloseCloud(); closeSheet(true); ui.stack.push({ id: 'research', params: { page: 'chronicle' } }); render(); break;
      case 'scene': var mo4 = app.querySelector('.gmo'); if (mo4) mo4.remove(); ui.stack.push({ id: 'research', params: { page: 'scene', scene: id } }); render(); break;
      case 'factsheet': gFactSheet(id); break;
      case 'pch': ui.planCh = +id; render(); break;
      case 'thought': var pl = gPlan(); gThought(pl.chapters[+id - 1].thought); break;
      case 'menu': gMenu(); break;
      case 'chipmode': ui.gChipMode = ui.gChipMode === 'fig' ? 'circle' : 'fig'; saveUi(); closeSheet(); toast(ui.gChipMode === 'fig' ? 'Маскот у плашки — в полный рост' : 'Маскот у плашки — в кружке'); render(); break;
      case 'theme': gcmd('setTheme', { like: id }); gReset(); closeSheet(); toast('Тема изменена'); break;
      case 'clear': gcmd('clearAnswers'); gReset(); closeSheet(); toast('Ответы удалены с устройства'); render(); break;
      case 'restart': gcmd('restart'); gReset(); ui.gShown = {}; ui.gOnb = null; closeSheet(); render(); break;
      case 'ansshow': var v = t.nextElementSibling; if (v) { v.hidden = !v.hidden; t.textContent = v.hidden ? 'Твой ответ · показать' : 'Твой ответ · скрыть'; } break;
      case 'onbpick': var oq = gpage({ page: 'scene', scene: 'onboard' }).questions[ui.gOnb.i], oa = ui.gOnb.a; if (oq.multi) { var ol = oa[oq.key] || []; oa[oq.key] = ol.indexOf(id) >= 0 ? ol.filter(function (k) { return k !== id; }) : ol.concat(id); } else oa[oq.key] = id; render(); break;
      case 'onbnext': var sq2 = gpage({ page: 'scene', scene: 'onboard' }); if (ui.gOnb.i < sq2.questions.length - 1) { ui.gOnb.i++; render(); } else { var oan = ui.gOnb.a; gcmd('onboard', { answers: { like: (oan.like || [])[0], likes: oan.like || [] } }); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); } break;
      case 'onbback': if (ui.gOnb && ui.gOnb.i > 0) { ui.gOnb.i--; render(); } else { ui.gOnb = null; ui.stack.pop(); render(); } break;
      case 'onbskip': gcmd('skipOnboard'); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); break;
      // выбор сцены и заметка — без перерисовки, чтобы не сбивать прокрутку и набранный текст
      case 'finscene': gcmd('reflect', { scene: id }); var fs = gpage({ page: 'scene', scene: 'finale' }), rr = fs.actions[0], rb = app.querySelector('.gfin .gmco.main'); app.querySelectorAll('.gfsc .gmco').forEach(function (x) { var on = x.dataset.id === id; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }); if (rb) { rb.textContent = rr.label; rb.dataset.open = rr.open; rb.dataset.params = JSON.stringify(rr.params); } break;
      case 'finsave': var ta = document.getElementById('gfinq'); if (ta) { gcmd('reflect', { question: ta.value.trim() }); toast('Сохранено на этом устройстве'); } break;
      case 'plbook': ui.plBook = !ui.plBook; render(); break;
      case 'plsrc': plSrcSheet(); break;
      case 'plsrcset': ui.plSrc = id; ui.plFi = 0; closeSheet(); render(); break;
      case 'plcat': ui.plCat = id; ui.plFi = 0; render(); break;
      case 'plfi': ui.plFi = +id; render(); break;
    }
  }
  function gTopItem() { return ui.stack[ui.stack.length - 1]; }
  ui.gHookOff = {}; ui.gShown = {}; ui.gImageSeen = {};

  /* ---------- Путеводитель ---------- */
  var TOUR = [
    { t: 'Встреча', d: 'Два экрана: форматы и нажатие на текст.', say: 'Приложение начинается с главного: текст Библии неизменен, а всё остальное — форматы, как приложения в телефоне, рядом с ним.', run: function () { obReset(); ui.onboarded = false; go('home'); } },
    { t: 'Глава с обложкой', d: 'Иоанн 4: иллюстрация и лента форматов.', say: 'Каждая глава начинается с иллюстрации. Под ней лента форматов: люди, места, события главы — и всё, что ещё подключено.', run: function () { enable(['bsa.illustrations', 'bsa.map', 'bsa.dossier']); goRead(4); } },
    { t: 'Человек из текста', d: 'Нажатие на имя — превью.', say: 'Имена подчёркнуты. Нажимаем — и видим, кто это: семья, библейские связи, хроника по прочитанному, без забегания вперёд.', run: function () { enable(['bsa.dossier']); goRead(4, 'JHN.4.9'); setTimeout(function () { openPerson('person:samaritan-woman', 'JHN.4.9'); }, 400); } },
    { t: 'Маршрут', d: 'Из Иудеи в Галилею.', say: 'Значок пути на поле показывает, откуда и куда шёл Иисус.', run: function () { enable(['bsa.map']); goRead(4, 'JHN.4.3'); setTimeout(function () { var r = (ROUTES['JHN.4.3'] || [])[0]; if (r) openRoute(r.id); }, 400); } },
    { t: 'Вопрос на полях', d: 'Сова спрашивает, ответ с источниками.', say: 'Исследование задаёт вопрос к трудному месту. Ответ — сразу в тексте, с источниками.', run: function () { enable(['bsa.map', 'bsa.dossier', 'bsa.research']); goRead(4, 'JHN.4.9'); setTimeout(function () { openAsk('samaritan-water', 'JHN.4.9'); }, 500); } },
    { t: 'Конец главы', d: 'Итог и превью следующей главы.', say: 'В конце — тихий итог и приглашение в следующую главу.', run: function () { goRead(4); setTimeout(function () { var sc = document.getElementById('rscroll'), e = document.getElementById('end'); if (sc && e) sc.scrollTo({ top: e.offsetTop - 120, behavior: 'smooth' }); }, 300); } },
    { t: 'Главная', d: 'Продолжить и 20 форматов.', say: 'Сверху — продолжение чтения с закладки. Ниже все форматы: живые, идеи сообщества и пустые места под новые. Это экосистема, а не одна читалка.', run: function () { go('home'); } },
    { t: 'Мастерская', d: 'Каталог: сборки, новое, авторы.', say: 'Всё дополнительное — форматы. Их включают и выключают, а новые приходят от сообщества.', run: function () { ui.wsTab = 'shop'; go('workshop'); } },
    { t: 'Установка формата', d: 'Страница формата и кнопка установки.', say: 'У каждого формата своя страница: что он делает, кто автор. Установил — и он появился в ленте главы и на главной.', run: function () { ui.tab = 'workshop'; ui.stack = [{ id: 'format', params: { id: 'bsa.research' } }]; render(); } },
    { t: 'Карта и персонажи вместе', d: 'События и участники.', say: 'Форматы усиливают друг друга: на карте видны события и их участники.', run: function () { enable(['bsa.map', 'bsa.dossier']); ui.stack = [{ id: 'map', params: { id: 'jhn-4-samaritan' } }]; var ev = (ENT.events || []).filter(function (e) { return e.ref.indexOf('JHN.4.') === 0; })[0]; if (ev) ui.stack[0].params.id = ev.id; render(); } },
    { t: 'Игровой режим', d: 'Открыт сразу; совет — сначала прочитать всю книгу.', say: 'Игра по мотивам открыта сразу. Перед стартом приложение советует прочитать все 21 главу Иоанна, но не запрещает играть.', run: function () { enable(['bsa.dossier', 'bsa.game']); ui.stack = [{ id: 'game', params: {} }]; render(); } }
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
    if (gOpenNow && !e.target.closest('.gcl,.srcl') && !e.target.closest('.gm.g')) { gCloseCloud(); if (!e.target.closest('[data-act]')) return; }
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
      case 'chtab': ui.chTab = id; render(); if (id !== 'text') { var sc3 = document.getElementById('rscroll'), hd = app.querySelector('.rib'); if (sc3 && hd) sc3.scrollTop += hd.getBoundingClientRect().top - sc3.getBoundingClientRect().top - 72; } break;
      case 'chpick': closeSheet(true); closeAsk(true); ui.stack.push({ id: 'biblib', params: {} }); render(); break;
      case 'blt': ui.libT = ui.libT === id ? '' : id; render(); break;
      case 'blb': ui.libB = ui.libB === id ? '' : id; render(); break;
      case 'bpv': openChPreview(+t.dataset.ch); break;
      case 'aa': openAa(); break;
      case 'fs': ui.fs = +id; saveUi(); render(); openAa(true); break;
      case 'theme': setTheme(id); break;
      case 'lang': openLang(); break;
      case 'setlang': setLang(id); break;
      case 'mappal': setMapPal(id); break;
      case 'marks': ui.marks = !ui.marks; saveUi(); render(); openAa(true); break;
      case 'viewer': openViewer(); break;
      case 'vclose': closeViewer(); break;
      case 'vnext': if (viewer) viewer.next(1); break;
      case 'vimg': shareImg(); break;
      case 'vcopy': case 'vshare': var vt = verseQuote(t.dataset.vid); if (t.dataset.act === 'vshare') { if (navigator.share) { navigator.share({ text: vt }).catch(function () {}); break; } } copyText(vt); toast('Скопировано'); break;
      case 'ent': remQ(); closeAsk(true); if (t.classList.contains('e')) t.classList.add('on'); var row = t.closest('.v'); openEntity(id, row ? row.dataset.vid : null); break;
      case 'alltags': var b = personBlock(id) || {}, box = document.getElementById('alltags'); if (box) box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px"><b style="font:700 15px var(--f)">Все теги <span class="meta">' + b.tags.length + '</span></b><button class="meta" data-act="tagsclose">Свернуть</button></div><div class="tags">' + b.tags.map(function (x) { return '<span class="tag" style="background:var(--surface-2)">' + esc(x) + '</span>'; }).join('') + '</div>'; break;
      case 'tagsclose': var bx = document.getElementById('alltags'); if (bx) bx.innerHTML = ''; break;
      case 'route': closeAsk(true); gCloseCloud(); openRoute(id, t.closest('.v') && t.closest('.v').dataset.vid, t); break;
      case 'ask': if (ask && ask.fid === id) closeAsk(true); else openAsk(id, t.dataset.v); break;
      case 'askgo': if (ask) { if (!ask.was) BSA.discoveries.report({ formatId: 'bsa.research', kind: 'fact', id: ask.fid }); ask.stage = 'a'; drawAsk(); } break;
      case 'askclose': closeAsk(true); break;
      case 'askdone': askDone(); break;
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
      case 'kv': kvToggle(t); break;
      case 'kvgo': ui.stack = []; goRead(1, 'JHN.1.14'); break;
      case 'fmtlib': ui.stack.push({ id: 'lib', params: { id: id } }); render(); break;
      case 'soonall': ui.soonAll = true; render(); break;
      case 'ws': closeSheet(true); ui.stack = []; tabBack = jumpBack = null; ui.tab = 'workshop'; ui.wsTab = id; saveUi(); render(); break;
      case 'fswitch': fToggle(id); render(); break;
      case 'fdel': if (delArm === id) { delArm = null; BSA.setInstalled(id, false); toast(FMT[id].name + ': удалено. Вернуть можно в Каталоге'); } else { delArm = id; toast('Нажмите «Удалить» ещё раз'); setTimeout(function () { if (delArm === id) { delArm = null; if (ui.stack.length && ui.stack[ui.stack.length - 1].id === 'format') render(); } }, 4000); } render(); break;
      case 'setstyle': BSA.settings.set('bsa.illustrations', 'styleId', id); render(); break;
      case 'vt': vOpen = vOpen === id ? null : id; render(); break;
      case 'vmore': ui.stack.push({ id: 'vitrine', params: { id: id } }); render(); break;
      case 'vadd': var x = VITRINE.filter(function (v) { return v.id === id; })[0]; if (x.fid) { setFormat(x.fid, true); render(); } else toast('В полной версии: форматы от сообщества.'); break;
      case 'showmode': ui.show = !ui.show; saveUi(); render(); break;
      case 'toast': toast(t.dataset.msg); break;
      case 'srcx': openSrc(t.dataset.s); break;
      case 'srcclose': closeSrc(); break;
      case 'srcfull': srcSh.draw(true); break;
      case 'srcread': var sid = 'JHN.' + t.dataset.c + '.' + t.dataset.v; goRead(+t.dataset.c, +t.dataset.v > 1 && VERSE[sid] ? sid : null, 1); break;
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
      case 'onbsel': obToggle(id); break;
      case 'onbtap': obTap(id); break;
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
      case 'howto': obReset(); ui.onboarded = false; render(); break;
      case 'about': openSheet('<div class="pad"><div><h2>О приложении</h2><span class="meta">Bible Super App · прототип</span></div><p>Библия. Слово в слово. Текст не меняется, всё остальное находится рядом с ним.</p><p>Карта, персонажи, путеводитель, иллюстрации и игра — это форматы. Их ставят из Мастерской и убирают одним нажатием.</p><p>Форматы работают вместе: одно нажатие на место в тексте — и карта покажет его, персонажи — кто там был, путеводитель — что важно знать.</p><p class="meta">Это демонстрационная версия: часть форматов показана заглушками.</p></div>', { label: 'О приложении' }); break;
      case 'onb': if (id === 'next') { onb = 1; showOnboarding(); } else obFinish(id === 'done'); break;
      case 'demo':
        var D = BSA.demo;
        if (id === 'resetc' && !rstArm) { rstArm = 1; setTimeout(function () { rstArm = 0; render(); }, 4000); render(); break; }
        if (id === 'reset' || id === 'resetc') { rstArm = 0; D.reset(); try { localStorage.removeItem(UI_KEY); localStorage.removeItem('bsa.rq'); } catch (x) {} ui.theme = 'dark'; ui.fs = 14; ui.fsv = ui.styleHint = ui.vHint = undefined; ui.marks = true; ui.wsTab = 'mine'; ui.onboarded = false; ui.tab = 'home'; ui.stack = []; ui.step = -1; ui.bm = { ch: 1, v: 1 }; ui.pos = {}; ui.eng = null; obReset(); }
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
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (srcOn()) closeSrc(); else if (viewer) closeViewer(); else if (ask) closeAsk(true); else closeSheet(); } });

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
  try { if (sessionStorage.getItem('bsa.lang.set')) { sessionStorage.removeItem('bsa.lang.set'); openLang(true); } } catch (e) {}
  window.BSA_UI = { render: function () { render(); }, ui: ui, runStep: runStep, openAsk: openAsk, openPerson: openPerson, openRoute: openRoute, openPlace: openPlace, openViewer: openViewer, goRead: goRead, openTarget: openTarget, nextStyle: nextStyle, gReset: function () { gReset(); } };
})();
