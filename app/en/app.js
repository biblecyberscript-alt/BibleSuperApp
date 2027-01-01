/* Собрано tools/i18n/build_en.mjs из русских файлов — руками не править. */
/* core/app-v3.js */
(function () {
  'use strict';
  var TEXT = window.BSA_TEXT, BSA = window.BSA, SPEAK = window.BSA_SPEAKERS || {};
  var ENT = window.BSA_ENTITIES || { entities: {}, mentions: [], routes: [], events: [] };
  var app = document.getElementById('app'), presenter = document.getElementById('presenter');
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
  var CH = {}, VERSE = {}, MENT = {}, ROUTES = {}, ROUTE_BY_ID = {};
  TEXT.chapters.forEach(function (c) { CH[c.n] = c; c.verses.forEach(function (v) { VERSE[v.id] = v; }); });
  (ENT.mentions || []).forEach(function (m) { (MENT[m.v] = MENT[m.v] || []).push(m); });
  (ENT.routes || []).forEach(function (r) { (ROUTES[r.v] = ROUTES[r.v] || []).push(r); ROUTE_BY_ID[r.id] = r; });
  if (ENT.entities['person:thaddaeus']) ENT.entities['person:thaddaeus'].short += ' (interpretation)';
  var LAST = TEXT.chapters.length;
  function ent(id) {
    if (ENT.entities[id]) return ENT.entities[id];
    var k = String(id).split(':'), c = (window.BSA_CHARS || {})[k[1]];
    return c ? { type: 'person', name: c.n, short: c.r } : { type: k[0], name: k[1] || id, short: '' };
  }
  function srcNote(id) {
    var r = window.BSA_DESC_SRC && window.BSA_DESC_SRC[id]; if (!r) return '';
    return srcChips([].concat(r.refs || [], r.hist || []).filter(Boolean)) + (r.note ? '<p class="plnote">' + lr(esc(r.note)) + '</p>' : '');
  }
  function firstLine(e, id) { return (e && e.firstRef ? '<p class="meta" style="margin:6px 4px 0">First mentioned · ' + esc(ref(e.firstRef)) + '</p>' : '') + (id ? srcNote(id) : ''); }
  var PLNOTE = '<p class="plnote">This description is a BSA editorial summary and still needs review</p>';
  function vOf(id) { return +String(id).split('.')[2]; }
  function ref(id) { var p = String(id).split('.'); return 'John ' + p[1] + (p[2] ? ':' + p[2] : ''); }
  function rangeRef(r) { var m = /^JHN\.(\d+)\.(\d+)(?:-(\d+))?/.exec(r || ''); return m ? 'John ' + m[1] + ':' + m[2] + (m[3] ? '–' + m[3] : '') : r; }
  function words(n) { return CH[n].verses.reduce(function (s, v) { return s + v.t.split(/\s+/).length; }, 0); }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return n === 1 ? a : c; }
  function chMeta(n) { var v = CH[n].verses.length, min = Math.max(1, Math.round(words(n) / 150)); return v + ' ' + plural(v, 'verse', 'verses', 'verses') + ' · ' + min + ' min'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var BK = 'Gen|Exod|Lev|Num|Deut|Josh|Judg|Ruth|[12] ?Sam|[12] ?Kgs|[12] ?Chr|Ezra|Neh|Esth|Job|Ps|Prov|Eccl|Song|Isa|Jer|Lam|Ezek|Dan|Hos|Joel|Amos|Obad|Jonah|Mic|Nah|Hab|Zeph|Hag|Zech|Mal|Matt|Mark|Luke|[1-3] ?John|John|Acts|Jas|[12] ?Pet|Jude|Rom|[12] ?Cor|Gal|Eph|Phlm|Phil|Col|[12] ?Thess|[12] ?Tim|Titus|Heb|Rev|[1-3] ?Macc|Tob|Sir';
  var REFRE = new RegExp('(?<![\\w])(?:((?:' + BK + ')\\.?)\\s(\\d+)(?::(\\d+)(?:[–-]\\d+)?)?|\\((\\d+):(\\d+)(?:[–-]\\d+)?\\))', 'g');
  function lr(html) {
    var skip = 0;
    return String(html).split(/(<[^>]+>)/).map(function (s, i) {
      if (i % 2) { if (/^<(button|a)[\s>]/i.test(s)) skip++; else if (/^<\/(button|a)>/i.test(s)) skip = Math.max(0, skip - 1); return s; }
      if (skip) return s;
      return s.replace(REFRE, function (m, bk, c, v, c2, v2) { return '<a href="#" class="sref" data-act="srcx" data-s="' + (bk ? m : 'John ' + m.slice(1, -1)) + '">' + m + '</a>'; });
    }).join('');
  }
  function initials(n) { return String(n).split(/[\s,]+/).filter(Boolean).slice(0, 1).map(function (w) { return w.slice(0, 2); }).join(''); }
  var UI_KEY = 'bsa.ui.v2', rstArm = 0;
  var ui = { tab: 'home', ch: 1, theme: 'dark', fs: 14, marks: true, onboarded: false, wsTab: 'mine', chTab: 'text', bm: { ch: 1, v: 1 }, show: false, step: -1 };
  try { Object.assign(ui, JSON.parse(localStorage.getItem(UI_KEY) || '{}')); } catch (e) {}
  if (!ui.bm || !(ui.bm.ch >= 1) || (ui.bm.v <= 1 && !BSA.state.readChapters.length)) ui.bm = { ch: 1, v: 1 };
  if (!ui.pos || typeof ui.pos !== 'object') ui.pos = {};
  ui.stack = []; ui.chTab = 'text'; ui.step = -1;
  if (ui.fsv !== 2) { ui.fs = 14; ui.fsv = 2; }
  function saveUi() { try { localStorage.setItem(UI_KEY, JSON.stringify({ tab: ui.tab, ch: ui.ch, theme: ui.theme, fs: ui.fs, marks: ui.marks, onboarded: ui.onboarded, styleHint: ui.styleHint, vHint: ui.vHint, fsv: ui.fsv, wsTab: ui.wsTab, bm: ui.bm, pos: ui.pos, show: ui.show, gChipMode: ui.gChipMode })); } catch (e) {} }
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
  var OFFICIAL = ['bsa.illustrations', 'bsa.map', 'bsa.dossier', 'bsa.research', 'bsa.game'];
  var FMT = {
    'bsa.illustrations': { name: 'Illustrations', sub: function () { var b = ill(ui.ch); return b ? 'Style: ' + styleName(b) : 'Chapter covers'; }, icon: 'image', thumb: 'assets/thumbs/ill-well.webp', page: 'illustrations' },
    'bsa.map': { name: 'Map', sub: function () { return 'Places and routes in the text'; }, icon: 'map', thumb: 'assets/thumbs/map.webp', cover: 'assets/thumbs/map-cover.webp', page: 'map' },
    'bsa.dossier': { name: 'Characters', sub: function () { return 'People and how they connect'; }, icon: 'person', thumb: 'assets/chars/jesus-christ.webp', page: 'dossier' },
    'bsa.research': { name: 'Guide', sub: function () { var p = gPlan(); return p ? 'Plan · ' + H.readCount() + ' of ' + LAST : 'A reading plan with a mascot'; }, icon: 'mascot', page: 'research' },
    'bsa.keyverses': { name: 'Key verses', sub: function () { return 'The main verses of each chapter, marked in the text'; }, icon: 'star', page: 'keyverses' },
    'bsa.game': { name: 'Pilate’s Deputy', sub: function () { return 'Game · 16+'; }, icon: 'game', page: 'game', cover: 'formats/game/assets/cover.webp' }
  };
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
      .map(function (x) { return { id: x.tab.id, label: x.tab.id === 'people' ? 'Characters' : 'Locations', items: x.block.items || [] }; });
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
  function frameOf(src) { return (window.BSA_FRAMES || {})[String(src || '').split('/').pop().replace(/\.webp$/, '')]; }
  function faceImg(src) {
    var f = frameOf(src); if (!f) return '<img loading="lazy" decoding="async" src="' + src + '" alt="">';
    var w = 100 * f[7] / f[6], h = 100 / f[6];
    return '<img loading="lazy" decoding="async" src="' + src + '" alt="" style="width:' + w.toFixed(1) + '%;height:' + h.toFixed(1) + '%;left:' + (50 - f[4] * w).toFixed(1) + '%;top:' + (50 - f[5] * h).toFixed(1) + '%">';
  }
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
    if (b.depth) return { kind: a.top === b.top ? 'none' : 'fade' };
    if (a.ch !== b.ch) return { kind: 'chapter', dir: b.ch > a.ch ? 1 : -1 };
    return { kind: 'chtab' };
  }
  function scrollsOf(root) {
    var out = [];
    [root].concat([].slice.call(root.querySelectorAll('*'))).forEach(function (el) { var t = el.scrollTop, l = el.scrollLeft; if (t || l) out.push([el, t, l]); });
    return out;
  }
  function neuter(root) {
    [root].concat([].slice.call(root.querySelectorAll('[id],[data-act]'))).forEach(function (el) { if (!el.ownerSVGElement) el.removeAttribute('id'); el.removeAttribute('data-act'); });
  }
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
  function underNav(g) { if (app.querySelector(':scope > .nav:not(.hide)')) g.classList.add('undernav'); }
  function takeGhost(kind, keepNav) {
    var scr = app.querySelector(':scope > .screen'); if (!scr || scr.querySelector('iframe')) return null;
    pruneScreen(scr);
    var g = document.createElement('div'); g.className = 'tghost'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
    var pos = scrollsOf(scr), nav = !keepNav && app.querySelector(':scope > .nav'), sheet = kind !== 'pop' && goneSheet;
    if (keepNav) underNav(g);
    g.appendChild(scr); if (nav) g.appendChild(nav);
    if (sheet) { var l = document.createElement('div'); l.className = 'layer'; sheet.forEach(function (n) { n.querySelectorAll('iframe').forEach(function (f) { f.remove(); }); pos = pos.concat(scrollsOf(n)); l.appendChild(n); }); g.appendChild(l); }
    neuter(g);
    g.addEventListener('scroll', function (e) { e.stopPropagation(); }, true);
    return { el: g, pos: pos };
  }
  function putGhost(gh) { app.appendChild(gh.el); gh.pos.forEach(function (p) { p[0].scrollTop = p[1]; p[0].scrollLeft = p[2]; }); }
  function finishTrans() {
    var t = trans; if (!t) return; trans = null; clearTimeout(t.timer);
    t.anims.forEach(function (a) { a.onfinish = null; a.cancel(); });
    if (t.gh) t.gh.el.remove(); if (t.dim) t.dim.remove();
    t.touched.forEach(function (el) { el.style.willChange = ''; el.style.zIndex = ''; el.classList.remove('tin'); });
  }
  var appW = 0, appH = 0;
  function appWidth() { if (!appW) { appW = app.clientWidth; appH = app.clientHeight; } return appW; }
  window.addEventListener('resize', function () { appW = 0; });
  var later = null;
  function laterList() {
    var scr = document.getElementById('scr'), list = [], el;
    if (!scr) return [].slice.call(app.querySelectorAll('.screen.gdiary .gsec'));
    var first = appH > 900 ? 16 : 8;
    var vs = scr.querySelectorAll(':scope > .v'); if (vs.length <= first + 4) return list;
    for (el = vs[first - 1].nextElementSibling; el; el = el.nextElementSibling) list.push(el);
    for (el = scr.nextElementSibling; el; el = el.nextElementSibling) list.push(el);
    return list;
  }
  function laterStart() {
    var list = laterList(); if (!list.length) return;
    list.forEach(function (x) { x.setAttribute('data-later', ''); });
    var body = document.getElementById('chbody'); if (body) body.classList.add('later');
    var L = later = { list: list, i: 0, after: [], body: body };
    L.timer = setTimeout(function () { if (later === L) laterFlush(); }, 1500);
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
    else if (k === 'chapter') {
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
      scr.style.zIndex = 2;
      if (g) run(g, [{ opacity: 1 }, { opacity: 0 }], 90, 'linear');
      run(scr, [{ transform: x(d * 12 + 'px') }, { transform: x('0') }], 260, EASE_IN, 40);
      run(scr, [{ opacity: 0 }, { opacity: 1 }], 180, 'linear', 60);
    } else { scr.style.zIndex = 2; run(scr, [{ opacity: 0 }, { opacity: 1 }], 220, 'linear'); }
    var done = function () { if (trans === t) finishTrans(); };
    var len = function (a) { var o = a.effect.getTiming(); return o.duration + o.delay; }, last = t.anims.reduce(function (m, a) { return len(a) > len(m) ? a : m; }, t.anims[0]);
    last.onfinish = done; clearTimeout(t.timer); t.timer = setTimeout(done, long - at + 400);
  }
  function fadeBelow() {
    var h = app.querySelector('.screen .chh'); if (!h) return;
    for (var el = h.nextElementSibling; el; el = el.nextElementSibling) el.animate(reduced() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: reduced() ? 150 : 240, easing: EASE_IN });
  }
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
  function focusKey(el) {
    if (!el || el === document.body || !app.contains(el)) return null;
    if (el.id) return '#' + el.id;
    var s = '';
    ['act', 'g', 'id', 'ch', 'v'].forEach(function (k) { var v = el.dataset && el.dataset[k]; if (v != null) s += '[data-' + k + '="' + String(v).replace(/["\\]/g, '') + '"]'; });
    return s || null;
  }
  function focusOn(el) { if (!el) return false; if (!el.matches('button,a,input,textarea,[tabindex]')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); return document.activeElement === el; }
  var backTo = [];
  function focusAfter(kind, key, top) {
    var scr = app.querySelector(':scope > .screen'); if (!scr) return;
    if (kind === 'tab') {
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
    appWidth();
    var hadFocus = document.activeElement, fkey = focusKey(hadFocus), depth0 = navAt ? navAt.depth : 0;
    if (fkey && ui.stack.length > depth0) backTo[depth0] = fkey;
    var anc = null, noAnc = ui.noAnc; ui.noAnc = false;
    var okey = old && /^bible:\d+:text$/.test(old.dataset.key || '') ? old.dataset.key : null; if (okey) delete ancMem[okey];
    if (okey && !noAnc && old.scrollTop > 300) { var ot = old.getBoundingClientRect().top, av = old.querySelectorAll('.v'); for (var ai = 0; ai < av.length; ai++) { var ar = av[ai].getBoundingClientRect().top - ot; if (ar >= 100) { anc = ancMem[okey] = { id: av[ai].dataset.vid, d: ar, k: okey }; break; } } }
    app.setAttribute('data-theme', ui.theme === 'light' ? 'light' : 'dark');
    app.style.setProperty('--fs', ui.fs + 'px'); app.dataset.big = ui.fs >= 26 ? 2 : ui.fs >= 20 ? 1 : 0;
    var key = top ? 'p:' + top.id + JSON.stringify(top.params || {}) : ui.tab + (ui.tab === 'bible' ? ':' + ui.ch + ':' + ui.chTab : '');
    var html = top ? renderPage(top) : ui.tab === 'home' ? renderHome() : ui.tab === 'bible' ? renderReader() : ui.tab === 'workshop' ? renderWorkshop() : renderProfile();
    hintQ = []; sheetOn = false; app.classList.remove('sheeted'); hSync();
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
    if (sc) { sc.dataset.key = key; if (scrollMem[key]) sc.scrollTop = scrollMem[key]; }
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
  function frame(im) {
    var hs = im.naturalHeight * im.clientWidth / Math.max(1, im.naturalWidth), hc = im.clientHeight, room = hs - hc;
    if (room <= 0) return;
    var hd = im.dataset.heads && im.closest('.bn.hero') && im.dataset.heads.split(',');
    if (hd) {
      var gob = im.closest('.bn').querySelector('.gob'), zb = (gob ? gob.offsetTop : hc * 0.6) - 4, h0 = hd[0] * hs, h1 = hd[1] * hs;
      var zt = Math.max(48, Math.min(80, zb - (h1 - h0)));
      im.style.objectPosition = '50% ' + (100 * Math.max(0, Math.min(room, (h0 + h1 - zt - zb) / 2)) / room).toFixed(1) + '%';
      return;
    }
    var sf = im.dataset.safe && im.dataset.safe.split(','), off;
    if (sf) { var lo = sf[1] * hs - 0.62 * hc, hi = sf[0] * hs - 0.1 * hc; off = lo <= hi ? (lo + hi) / 2 : hi; }
    else off = +im.dataset.focus * hs - +im.dataset.t * hc;
    off = Math.max(0, Math.min(room, off));
    im.style.objectPosition = '50% ' + (100 * off / room).toFixed(1) + '%';
  }
  function renderNav() {
    var t = ui.stack.length && !ui.stack[ui.stack.length - 1].keepNav ? '' : ui.tab;
    function b(id, ic, label) { return '<button data-act="tab" data-id="' + id + '" class="' + (t === id ? 'on' : '') + '" aria-label="' + label + '"' + (t === id ? ' aria-current="page"' : '') + '>' + I(ic, t === id ? 20 : 22) + (t === id ? '<span>' + label + '</span>' : '') + '</button>'; }
    return '<nav class="nav" id="nav" aria-label="Main menu"><i class="npill" aria-hidden="true"></i>' + b('home', 'home', 'Home') + b('bible', 'book', 'Bible') + b('workshop', 'ws', 'Workshop') + b('profile', 'user', 'Profile') + '</nav>';
  }
  function tintVars(n) { var t = TINT[n] || TINT[1]; return '--tint:' + t[0] + ';--tint-hi:' + t[1]; }
  function coverHtml(n, mode) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, tabs = chapterTabs(n);
    var cls = mode === 'home' ? 'cover home-cover' : 'cover rc';
    var h = '<section class="' + cls + (img ? '' : ' typo') + '" aria-label="Chapter cover ' + n + '"' + (mode === 'home' ? '' : ' style="' + tintVars(n) + '"') + '>';
    if (img) h += '<img class="ill" src="' + img + '" alt="Illustration for chapter ' + n + '" data-act="viewer" tabindex="0" data-focus="' + (b.focus || 0.5) + '" data-t="' + (mode === 'home' ? 0.26 : 0.43) + '">';
    h += '<div class="shade"></div>';
    if (mode === 'home') {
      h += '<div class="top"><img src="assets/brand/logo.webp" alt="Bible Super App" style="height:28px"><button class="glass" data-act="search" aria-label="Search">' + I('search', 19, 'currentColor', 2) + '</button></div>';
      var bm = ui.bm || { ch: n, v: 1 }, total = CH[n].verses.length, left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 170));
      h += '<div class="id"><div class="num">' + n + '</div><div><div class="book">The Gospel<br>of John</div><div class="meta">' + (bm.v > 1 ? 'Bookmark ' + n + ':' + bm.v + ' · ' + left + ' min left' : chMeta(n)) + '</div></div></div>';
      h += '<div class="prog"><i style="width:' + Math.round(100 * (bm.v - 1) / total) + '%"></i></div>';
      h += '<button class="btn go" data-act="continue">' + (bm.v > 1 || H.readCount() ? 'Continue' : 'Start') + I('arrow', 18, 'currentColor', 2.4) + '</button>';
      return h + '</section>';
    }
    var sts = img ? styleSet(n) : null, on = OFFICIAL.concat('bsa.keyverses').filter(function (f) { return H.on(f); }).length;
    h += '<div class="top3">' + libBtn() + (sts && sts.list.length > 1 ? styleBtn(n, b, sts) : '<span></span>') + '<div class="rbt"><button class="glass" data-act="layers" aria-label="Layers: turned on ' + on + '">' + I('layers', 17, 'currentColor', 1.9) + '<em>' + on + '</em></button>' + marksBtn() + '</div></div>';
    return h + (img ? '<span class="vexp" aria-hidden="true">' + I('expand', 15, 'currentColor', 2) + '</span>' : '') + '</section>';
  }
  var TINT = {
    1: ['#1E4750', '#BFE6DF'], 2: ['#3C4A22', '#DDE9B8'], 3: ['#1F2C5A', '#C3CCFF'], 4: ['#5A3D1C', '#F6DCA6'],
    5: ['#14505A', '#B5ECE6'], 6: ['#0F3458', '#B4DAF5'], 7: ['#593621', '#F7CFAE'], 8: ['#4A343A', '#EFCFD2'],
    9: ['#125358', '#BDF0E4'], 10: ['#2F4A2C', '#CFE8B8'], 11: ['#4A4636', '#E8E0C2'], 12: ['#23502F', '#C8EDB4'],
    13: ['#5A3318', '#FFD3A0'], 14: ['#59281F', '#FFC6AE'], 15: ['#4A5220', '#E3EFA6'], 16: ['#46304E', '#E6CDEF'],
    17: ['#1B2760', '#C0C8FF'], 18: ['#4E2A1E', '#FFBE94'], 19: ['#2C3644', '#CBD6E4'], 20: ['#3D2F5E', '#DCCBFF'],
    21: ['#24476A', '#F8D5C4']
  };
  var SETTLE = { 4: 1, 8: 1, 12: 1, 15: 1, 19: 1 };
  function dust(n, avoid) {
    if (reduced()) return null;
    var d = document.createElement('div'), fall = !!SETTLE[n], hi = (TINT[n] || TINT[1])[1], h = '';
    var colors = [hi, '#FFF6E2', 'color-mix(in srgb,' + hi + ' 55%,#fff)'];
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function busy(x, y) { return avoid && x > avoid[0] - .03 && x < avoid[2] + .03 && y > avoid[1] - (fall ? .1 : .02) && y < avoid[3] + (fall ? .02 : .1); }
    for (var i = 0; i < 22; i++) {
      var deep = rnd(0, 1), x = 0, y = 0;
      for (var k = 0; k < 8; k++) { x = (i + rnd(0, 1)) / 22; y = rnd(.04, .9); if (!busy(x, y)) break; x = rnd(.03, .97); }
      var t = (11 - 4.5 * deep) * (fall ? 1.3 : 1);
      h += '<i style="left:' + (x * 100).toFixed(1) + '%;top:' + (y * 100).toFixed(1) + '%;--s:' + (2.4 + 4.6 * deep).toFixed(1) + 'px;--o:' + (.6 + .4 * deep).toFixed(2) +
        ';--t:' + t.toFixed(1) + 's;--w:-' + rnd(0, t).toFixed(1) + 's;--dx:' + Math.round(rnd(-22, 22)) + 'px;--dy:' + Math.round((fall ? 1 : -1) * (34 + 56 * deep)) + 'px;--c:' + colors[i % 3] + '"></i>';
    }
    d.className = 'dust'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = h;
    return d;
  }
  function faceZone(src, b, W, H) {
    var m = window.BSA_ART && BSA_ART.of(src), t = m && m.tight;
    return t ? [(b.x + t[0] * b.w) / W, (b.y + t[1] * b.h) / H, (b.x + t[2] * b.w) / W, (b.y + t[3] * b.h) / H] : null;
  }
  function coverDust(c, n) {
    var im = c && c.querySelector('img.ill'); if (!im || !c.isConnected) return;
    if (viewer) return setTimeout(coverDust, 700, c, n);
    var W = c.clientWidth, H = c.clientHeight, top = 108, s = Math.max(W / 720, H / 1600), pos = (im.style.objectPosition || '50% 26%').split(' ').map(parseFloat);
    var d = dust(n, faceZone(im.getAttribute('src'), { w: 720 * s, h: 1600 * s, x: (W - 720 * s) * pos[0] / 100, y: (H - 1600 * s) * pos[1] / 100 - top }, W, H - top));
    if (!d) return;
    c.insertBefore(d, c.querySelector('.shade'));
    if (d.animate) d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'linear' });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { d.classList.toggle('off', !e[e.length - 1].isIntersecting); }).observe(d);
  }
  document.addEventListener('visibilitychange', function () { app.classList.toggle('away', document.hidden); });
  var revealed = 0;
  function revealCover(n) {
    if (revealed === n) return;
    revealed = n;
    var c = app.querySelector(':scope > .screen .cover.rc'), sc = document.getElementById('rscroll'), im = c && c.querySelector('img.ill');
    if (!im || !im.animate || reduced() || (sc && sc.scrollTop > 200)) return;
    im.animate([{ scale: '1.07' }, { scale: '1' }], { duration: 700, easing: EASE_IN, fill: 'backwards' });
  }
  function libBtn() { return '<div class="rbt" style="justify-self:start"><button class="glass" data-act="chpick" aria-label="Bible: books and chapters">' + I('book', 19, 'currentColor', 1.9) + '</button><button class="glass" data-act="search" aria-label="Search">' + I('search', 18, 'currentColor', 2) + '</button></div>'; }
  function marksBtn() { return '<button class="glass mk' + (ui.marks ? '' : ' off') + '" data-act="marks2" aria-pressed="' + ui.marks + '" aria-label="Highlights in the text: ' + (ui.marks ? 'on' : 'off') + '">' + I(ui.marks ? 'eye' : 'eyeoff', 18, 'currentColor', 2) + '</button>'; }
  function renderReader() {
    var n = ui.ch, h = '<div class="screen reading" style="' + tintVars(n) + '"><div class="sticky" id="sticky"><div class="in">' + libBtn() + '<div class="capsule"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Previous chapter">' + I('left', 17, 'currentColor', 2) + '</button><button data-act="chpick">John ' + n + '</button><button data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Next chapter">' + I('right', 17, 'currentColor', 2) + '</button></div>' + marksBtn() + '</div><i class="bar" id="rbar"></i></div><div class="scroll" id="rscroll">';
    h += coverHtml(n) + ribbon(n) + chHead(n);
    if (ui.chTab === 'events') h += eventsTab(n);
    else if (ui.chTab === 'plan') h += planTab(n);
    else if (ui.chTab === 'ill') h += stylesTab(n);
    else if (ui.chTab !== 'text') h += entityTab(n, ui.chTab);
    else h += '<article class="scr' + (ui.marks ? '' : ' clean') + '" id="scr" aria-label="Chapter text">' + CH[n].verses.map(function (v) { return verseRow(v); }).join('') + '</article>' + chapterEnd(n);
    return h + '<div class="pad-nav"></div></div>' + (G() && ui.marks && ui.chTab === 'text' ? gChipHtml(n) : '') + '</div>';
  }
  var TYPES = [];
  function verseRow(v) {
    var gm = '<span class="gap"></span>';
    if (ui.marks) {
      var gg = G() ? gGutter(v) : '', q = null;
      var r = H.on('bsa.map') ? (ROUTES[v.id] || [])[0] : null;
      if (gg) gm = gg;
      else if (q) { var done = H.isOpen('fact', q.mark.id); gm = '<button class="gm' + (done ? ' done' : ' new') + '" data-act="ask" data-id="' + esc(q.mark.id) + '" data-v="' + v.id + '" aria-label="Question about the verse">' + I(done ? 'qok' : 'q', 19) + '</button>'; }
      else if (r) gm = '<button class="gm route" data-act="route" data-id="' + esc(r.id) + '" aria-label="Route">' + I('route', 18) + '</button>';
    }
    var kv = ui.marks && H.on('bsa.keyverses') ? H.zone('reader.verse', { verseId: v.id }).filter(function (x) { return x.formatId === 'bsa.keyverses'; })[0] : null;
    return (v.id === 'JHN.7.53' ? '<p class="plnote vnote">John 7:53–8:11 is not found in the earliest manuscripts; the Berean Standard Bible prints it with a note.</p>' : '') + '<div class="v' + (kv ? ' kv' : '') + '" data-vid="' + v.id + '">' + (kv ? '<button class="kvl" data-act="kv" data-v="' + v.id + '" aria-expanded="false">' + esc(kv.mark.label) + '</button>' : '') + '<p><sup>' + vOf(v.id) + '</sup>' + verseText(v) + '</p>' + gm + (kv ? '<span class="kvw">' + esc(kv.mark.why) + '<em>BSA editorial draft: needs review by a pastor</em></span>' : '') + '</div>';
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
  function litWrap(vid, phrase) {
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
  function showVerseAbove(row, overlayTop) {
    var sc = document.getElementById('rscroll'); if (!sc || !row) return 0;
    var rt = row.getBoundingClientRect().top - sc.getBoundingClientRect().top, hb = row.offsetHeight, top = 104, vis = overlayTop - 12;
    if (rt >= top && rt + hb <= vis) return rt;
    var want = Math.max(top, Math.min(rt, vis - hb)), to = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + rt - want));
    want = rt + sc.scrollTop - to;
    ui.gJump = Date.now() + 1500;
    sc.scrollTo({ top: to, behavior: reduced() ? 'auto' : 'smooth' });
    return want;
  }
  function kvToggle(bt) {
    var row = bt.closest('.v'); if (!row) return;
    var w = row.querySelector('.kvw'), open = bt.getAttribute('aria-expanded') !== 'true';
    bt.setAttribute('aria-expanded', open); bt.classList.toggle('on', open);
    if (w.getAnimations) w.getAnimations().forEach(function (a) { a.cancel(); });
    var chip = document.getElementById('gchip'); if (chip) chip.classList.toggle('under', open);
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
    var items = t.items.slice().sort(function (a, b) { return vOf(first(a)) - vOf(first(b)); });
    return '<div class="rail rd">' + items.map(function (it) {
      var e = ent(it.entityId), p = e.type === 'person' ? personBlock(it.entityId) : null, c = it.verses.length;
      return '<button class="cev ent ' + e.type + '" data-act="ent" data-id="' + esc(it.entityId) + '"><span class="n"><i></i></span><span class="x"><span class="hd">' + avatarOf(it.entityId, 's40') + '<span class="t"><b>' + esc(e.name) + '</b><span class="m">' + esc((p && p.subtitle) || e.short || '') + '</span></span></span><span class="vs">' + esc(rangeRef(first(it))) + (c > 1 ? ' · ' + (c - 1) + ' more' : '') + '</span></span>' + I('right', 16, 'var(--accent)', 2) + '</button>';
    }).join('') + '</div>';
  }
  function pathDots(cur, all) { var s = ''; for (var i = 1; i <= LAST; i++) s += '<i class="' + (all || (i < cur && H.isRead(i)) ? 'done' : i === cur ? 'now' : H.isRead(i) ? 'done' : '') + '"></i>'; return '<div class="path" aria-label="Your path through the book: read ' + H.readCount() + ' of ' + LAST + '">' + s + '</div>'; }
  function chapterEnd(n) {
    var f = H.on('bsa.research') ? (H.zone('chapter.footer', { chapterId: 'JHN.' + n }).filter(function (x) { return (x.block || {}).type === 'factsSummary'; })[0] || {}).block : null;
    var line = (f && f.total ? f.open + ' ' + plural(f.open, 'fact', 'facts', 'facts') + ' of ' + f.total + ' · ' : '') + '★ ' + H.sparks();
    var h = '<div class="cut">· · ·</div>' + meetBtn(n);
    if (n === LAST) {
      h += '<section class="end"><div class="ok" style="width:52px;height:52px;border-radius:26px;background:var(--lime);color:var(--ground)">' + I('check', 24, 'currentColor', 2.6) + '</div><h2 style="font-size:26px;text-transform:uppercase">' + (H.readCount() === LAST ? 'The Gospel of John<br>completed' : 'End of<br>the Gospel') + '</h2><p>' + H.readCount() + ' of ' + LAST + ' · ' + line + '</p>' + pathDots(n, H.readCount() === LAST) + '</section>';
      if (G()) h += '<div class="gend gend-last">' + gFindSlot(n) + '</div>';
      var gs = H.status('bsa.game');
      h += '<button class="card" style="margin-top:24px" data-act="page" data-id="game"><span class="thumb" style="background:rgba(184,224,38,.14)">' + I('game', 26, 'var(--lime)') + '</span><span class="t"><span class="mono" style="color:var(--lime)">' + (gs.enabled ? 'Open' : 'Game') + '</span><b style="font:700 17px var(--f)">Pilate’s Deputy</b><span class="meta">Decisions and their consequences, set among the events of the Gospel</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>';
      h += '<div class="door" style="height:auto;background:none;margin-top:8px"><div class="row" style="position:static"><button data-act="read" data-ch="' + (n - 1) + '">' + I('left', 18, 'currentColor', 2) + 'Chapter ' + (n - 1) + '</button><button class="mid" data-act="chpick">The Gospel of John' + I('down', 15, 'currentColor', 2.2) + '</button><span></span></div></div>';
      return h;
    }
    var ge = G() ? gEnd(n) : '';
    if (ge) h += ge + '<div id="jend"></div>'; else h += '<section class="end" id="end"><div class="ok">' + I('check', 20, 'currentColor', 2.4) + '</div><h2>' + (H.isRead(n) ? 'Chapter ' + n + ' is read' : 'End of chapter ' + n) + '</h2><p>' + line + '</p>' + pathDots(n) + '</section><div id="jend"></div>';
    var m = n + 1, b = H.on('bsa.illustrations') ? ill(m) : null, img = b && b.image;
    h += '<section class="door' + (img ? '' : ' typo') + '" id="door" aria-label="Next chapter" style="' + tintVars(m) + '">' + (img ? '<img loading="lazy" decoding="async" src="' + img + '" alt="" data-focus="' + (b.focus || 0.5) + '" data-t="0.43">' : '') + '<div class="shade"' + (img ? '' : ' style="display:none"') + '></div>' +
      '<div class="row"><button data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' style="visibility:hidden"' : '') + '>' + I('left', 18, 'currentColor', 2) + 'Chapter ' + (n - 1) + '</button><button class="mid" data-act="chpick">The Gospel of John' + I('down', 15, 'currentColor', 2.2) + '</button><button class="r" data-act="read" data-ch="' + m + '">Chapter ' + m + I('right', 18, 'currentColor', 2) + '</button></div>' +
      '<p class="first"><span class="mono">Next</span>' + esc(bq(CH[m].verses[0].t)) + '</p>' +
      '<div class="id"><div class="num">' + m + '</div><div><div class="book">The Gospel<br>of John</div><div class="meta">' + chMeta(m) + '</div></div></div>' +
      '<button class="btn go" data-act="door" data-ch="' + m + '">Read chapter ' + m + I('arrow', 18, 'currentColor', 2.4) + '</button></section>';
    return h;
  }
  var SEEN = {};
  function revealImgs(root) {
    var t0 = performance.now();
    (root || app).querySelectorAll('img.bust, img.flat').forEach(function (im) {
      if (SEEN[im.src] && im.complete && im.naturalWidth) { im.parentNode.classList.add('ld', 'seen'); im.classList.add('ld', 'seen'); return; }
      function on() { SEEN[im.src] = 1; setTimeout(function () { im.parentNode.classList.add('ld'); im.classList.add('ld'); }, Math.max(0, 350 - (performance.now() - t0))); }
      if (im.complete && im.naturalWidth) on(); else im.addEventListener('load', on, { once: true });
    });
  }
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
    var cim = sc.querySelector('.cover.rc > img.ill'), raf = 0, was = 0;
    function depth() {
      raf = 0; var y = Math.min(560, Math.max(0, sc.scrollTop)); if (y === was) return; was = y;
      var t = y ? 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)' : '';
      if (cim) cim.style.transform = t;
    }
    if (!reduced() && cim) { sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(depth); }, { passive: true }); depth(); }
    setTimeout(coverDust, 620, sc.querySelector('.cover.rc'), n); revealCover(n);
    sc.addEventListener('scroll', function () {
      st.classList.toggle('show', sc.scrollTop > 550);
      if (later) { sc._y = sc.scrollTop; return; }
      var end = document.getElementById('end'), lim = end ? end.offsetTop - sc.clientHeight * 0.6 : sc.scrollHeight;
      var p = Math.max(0, Math.min(1, sc.scrollTop / Math.max(1, lim)));
      if (bar) bar.style.width = (p * 100) + '%';
      if (cbar) cbar.style.transform = 'scaleX(' + p + ')';
      var nav = document.getElementById('nav'), dy = sc.scrollTop - (sc._y || 0);
      if (nav && Date.now() < navCalm) { sc._y = sc.scrollTop; nav.classList.remove('hide'); dy = 0; }
      if (nav && Math.abs(dy) > 6) { nav.classList.toggle('hide', dy > 0 && sc.scrollTop > 400 && !(end && sc.scrollTop + sc.clientHeight > end.offsetTop - 80)); sc._y = sc.scrollTop; navBack(); }
      if (nav && end && sc.scrollTop + sc.clientHeight > end.offsetTop - 80) nav.classList.remove('hide');
      if (ui.chTab === 'text') trackBookmark(sc);
      if (!marked && end && sc.scrollTop + sc.clientHeight > end.offsetTop + 60) { marked = true; BSA.progress.markRead('JHN.' + n); gNoteChapter(n); delete ui.pos[n]; saveUi(); document.querySelectorAll('.gcn,.gpl,.gcnt').forEach(function (x) { x.textContent = gCnt(); }); var hh = end.querySelector('h2'); if (hh) hh.textContent = hh.dataset.done || ('Chapter ' + n + ' is read'); var gok = end.querySelector('.ok'); if (gok) gok.classList.add('on'); gReset();
 }
    }, { passive: true });
  }
  var navT = null;
  function navBack() { clearTimeout(navT); navT = setTimeout(function () { var n = document.getElementById('nav'); if (n) n.classList.remove('hide'); }, 700); }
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
      if (srcOn()) { closeSrc(); if (want <= to) return; }
      if (vw && want > to) { closeViewer(); if (--want <= to) return; }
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
      if (re) re();
    } finally { hBusy = false; hSync(); }
  });
  var bmT = null;
  function trackBookmark(sc) {
    clearTimeout(bmT); bmT = setTimeout(function () {
      if (sc.scrollTop < 300) return;
      var vs = sc.querySelectorAll('.v'), top = sc.getBoundingClientRect().top + 120;
      top -= 20;
      for (var i = 0; i < vs.length; i++) { if (vs[i].getBoundingClientRect().top >= top) {
        var tv = vOf(vs[i].dataset.vid);
        if (ui.eng !== ui.ch && ui.refNav && Date.now() > (ui.gJump || 0) && tv >= ui.engV0 + 3) engage(ui.ch);
        if (ui.eng === ui.ch) { ui.bm = { ch: ui.ch, v: tv }; ui.pos[ui.ch] = tv; saveUi(); }
        return; } }
    }, 250);
  }
  var engT = null;
  function engage(n) { ui.eng = n; ui.refNav = false; var c = document.getElementById('bmchip'); if (c) c.remove(); var sc = document.getElementById('rscroll'); if (sc) trackBookmark(sc); }
  function engageLater(n, vid) { ui.eng = null; ui.refNav = true; ui.engV0 = vid ? vOf(vid) : 1; clearTimeout(engT); engT = setTimeout(function () { if (ui.tab === 'bible' && ui.ch === n && !ui.stack.length && ui.chTab === 'text') engage(n); }, 20000); }
  function bmChip() {
    var o = document.getElementById('bmchip'); if (o) o.remove();
    var b = ui.bm, scr = app.querySelector('.screen');
    if (!scr || ui.tab !== 'bible' || ui.chTab !== 'text' || ui.eng === ui.ch || !ui.refNav || !b || !(b.v > 1 || b.ch > 1)) return;
    var d = document.createElement('button'); d.id = 'bmchip'; d.className = 'bmchip'; d.setAttribute('data-act', 'bmback');
    d.innerHTML = I('left', 18, 'currentColor', 2.4) + '<span>Back to ' + esc(ref('JHN.' + b.ch + '.' + b.v)) + '</span>'; scr.appendChild(d);
  }
  function mtChip() {
    var o = document.getElementById('mtchip'); if (o) o.remove();
    var scr = app.querySelector('.screen');
    if (!meetBack || !scr || ui.tab !== 'bible' || ui.chTab !== 'text' || ui.ch !== meetBack.n) return;
    var d = document.createElement('button'); d.id = 'mtchip'; d.className = 'bmchip mtchip'; d.setAttribute('data-act', 'mtback');
    d.innerHTML = I('left', 18, 'currentColor', 2.4) + '<span>Back to the material</span>'; scr.appendChild(d);
  }
  function scrollToVerse(vid, smooth) {
    laterFlush();
    var sc = document.getElementById('rscroll'), el = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!el) return;
    ui.gJump = Date.now() + 1500;
    sc.scrollTo({ top: el.offsetTop + document.getElementById('scr').offsetTop - 130, behavior: smooth ? 'smooth' : 'auto' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
  function goRead(n, vid, ref) { closeSrc(true); closeSheet(true); closeAsk(true); var rs0 = document.getElementById('rscroll'); ui.stack = []; if (ui.tab !== 'bible') tabBack = ui.tab; else if (ref && ref !== 2 && !jumpBack) jumpBack = { ch: ui.ch, y: rs0 ? rs0.scrollTop : scrollMem['bible:' + ui.ch + ':text'] || 0 }; ui.tab = 'bible'; ui.ch = Math.max(1, Math.min(LAST, n)); ui.chTab = 'text'; ui.noAnc = true; delete scrollMem['bible:' + ui.ch + ':text']; delete ancMem['bible:' + ui.ch + ':text']; if (!vid && (!ref || ref === 2) && ui.pos[ui.ch] > 1) vid = 'JHN.' + ui.ch + '.' + ui.pos[ui.ch]; if (ref) engageLater(ui.ch, vid); else { clearTimeout(engT); ui.eng = ui.ch; ui.refNav = false; ui.bm = { ch: ui.ch, v: vid ? vOf(vid) : 1 }; } saveUi(); render(); if (vid) setTimeout(function () { scrollToVerse(vid); }, 30); }
  var doorBusy = false;
  function openDoor(m) {
    var door = document.querySelector('#door.door');
    if (doorBusy) return;
    delete ui.pos[m];
    if (!door || !door.querySelector('img') || reduced() || !door.animate) { transition('fade', function () { goRead(m); }); return; }
    doorBusy = true;
    var old = app.querySelector(':scope > .screen'), os = old.querySelector('.scroll'), y0 = os.scrollTop;
    var from = door.getBoundingClientRect().top - app.getBoundingClientRect().top;
    pruneScreen(old);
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
  var SRCS = window.BSA_SOURCES, srcTxt = {}, srcSh = null, srcFrom = null;
  function srcOn() { return !!(srcSh && srcSh.isConnected && !srcSh.closing); }
  function srcChips(list, opt) {
    var seen = {}, bib = [], ext = []; opt = opt || {};
    (list || []).forEach(function (s) {
      var r = typeof s === 'string' ? s : s && (s.ref || s.title); if (!r) return;
      if (/^JHN\./.test(r)) r = rangeRef(r.replace(/^(JHN\.\d+)$/, '$1.')).replace(/^JHN\.(\d+)\.?$/, 'John $1');
      if (seen[r]) return; seen[r] = 1;
      if (s.title || s.text) srcTxt[r] = s;
      (SRCS.parse(r) ? bib : ext).push(r);
    });
    if (!bib.length && !ext.length) return '';
    return '<div class="srcs' + (opt.cls ? ' ' + opt.cls : '') + '"><span class="srcs-h">' + (bib.length + ext.length > 1 ? 'Sources' : 'Source') + '</span>' +
      bib.map(function (r) { return '<button class="srcb" data-act="srcx" data-s="' + esc(r) + '" aria-label="' + esc(r) + ', open the text">' + I('book', 15, 'currentColor', 2) + '<span>' + esc(r) + '</span></button>'; }).join('') +
      ext.map(function (r) { return '<button class="srcb x" data-act="srcx" data-s="' + esc(r) + '" aria-label="Outside source: ' + esc(r) + '"><i class="srcw" aria-hidden="true">!</i><span>' + esc(r) + '</span></button>'; }).join('') + '</div>';
  }
  function srcChapter(p, c) {
    if (p.book === 'John') { var o = {}; if (!CH[c]) return null; CH[c].verses.forEach(function (v) { o[vOf(v.id)] = v.t; }); return o; }
    return (window.BSA_SCR || {})[p.book + ' ' + c] || null;
  }
  var srcLoads = {};
  function srcLoad(part, cb) {
    var L = srcLoads[part];
    if (L && L.done) return cb();
    if (L) return L.cbs.push(cb);
    L = srcLoads[part] = { cbs: [cb] };
    var s = document.createElement('script'); s.src = 'en/scripture-' + part + '.js';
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
      if (full || chs.length > 1) h += '<span class="srct-c">Chapter ' + c + '</span>';
      h += list.map(function (n) { var gap = !full && last && n > last + 1 ? '<i class="srct-g" aria-hidden="true">…</i>' : ''; last = n; return gap + '<p' + (full && hit(n) ? ' class="on"' : '') + '><sup>' + n + '</sup>' + esc(t[n]) + '</p>'; }).join('');
      if (!full && !any && ns.length > 4) h += '<i class="srct-g" aria-hidden="true">…</i>';
    });
    return h;
  }
  function srcBible(p, r, full) {
    var john = p.book === 'John', s = srcTxt[r] || {}, tx = p.deut ? '' : srcVerses(p, full), first = p.parts[0];
    if (!tx && s.text) tx = s.text.map(function (x) { return '<p>' + (x[0] ? '<sup>' + esc(x[0]) + '</sup>' : '') + esc(x[1]) + '</p>'; }).join('');
    var h = '<span class="srck"><i>' + I('book', 15, 'currentColor', 2.2) + '</i>Bible' + (tx ? ' · Berean Standard Bible' : '') + '</span><h2>' + esc(p.label) + '</h2><span class="meta">' + esc(p.name) + (s.title ? ' · ' + esc(s.title) : '') + '</span>';
    h += tx ? '<div class="srct">' + tx + '</div>' : '<p class="srcn">' + (p.deut ? 'This book is not found in every edition of the Bible. Its text is not in the app yet.' : 'The text didn’t load. Check your connection and open the source again.') + '</p>';
    if (john) h += '<button class="btn w" data-act="srcread" data-c="' + first.c + '" data-v="' + (first.v || 1) + '">Go to the ' + (first.v ? 'verse' : 'chapter') + I('arrow', 18, 'currentColor', 2.2) + '</button>';
    else if (p.deut) h += srcOut(['https://www.google.com/search?q=' + encodeURIComponent(p.name + ' book ' + p.label.replace(/^\D*\d?\D+/, '') + ' text'), 'web search'], false);
    else if (tx && !full) h += '<button class="btn w" data-act="srcfull">Open the full chapter' + I('arrow', 18, 'currentColor', 2.2) + '</button>';
    return h;
  }
  function srcOut(u, open) { return '<a class="btn w srco" href="' + esc(u[0]) + '" target="_blank" rel="noopener noreferrer">' + (open ? 'Open source' : 'Find source') + '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h10v10M18 6L6 18"/></svg></a><span class="srcu">' + esc(u[1].charAt(0).toUpperCase() + u[1].slice(1)) + '. Opens in a new tab</span>'; }
  function srcExt(r) {
    var s = srcTxt[r] || {}, ls = SRCS.link(r);
    return '<span class="srck x"><i class="srcw">!</i>' + (ls[0].bible ? 'Outside source about the text of the Bible' : 'Not from the Bible · outside source') + '</span>' + ls.map(function (l, i) {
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
      srcSh.innerHTML = '<div class="scrim" data-act="srcclose" aria-hidden="true"></div><section class="sheet srcsheet" role="dialog" aria-modal="true" tabindex="-1"><span class="grab"></span><button class="sx" data-act="srcclose" aria-label="Close source">' + I('close', 18, 'currentColor', 2.2) + '</button><div class="body srcbody"></div></section>';
      app.appendChild(srcSh);
    }
    var sh = srcSh.querySelector('.sheet'), sc = srcSh.querySelector('.scrim'); srcSh.ref = r; srcSh.draw = draw;
    sh.setAttribute('aria-label', 'Source: ' + r);
    if (p && p.book !== 'John' && !p.deut && !srcChapter(p, p.parts[0].c)) { srcSh.querySelector('.srcbody').innerHTML = '<div class="pad"><h2>' + esc(p.label) + '</h2><span class="meta">' + esc(p.name) + '</span><div class="srcw8" role="status" aria-label="Loading the text"><i></i><i></i><i></i></div></div>'; srcLoad(p.part, function () { draw(); }); } else draw();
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
    if (ask.stage === 'q') h = '<span class="lbl">QUESTION · ' + ref(ask.vid).toUpperCase() + '</span><span class="q">' + esc(m.question) + '</span><div class="row"><button class="btn dark sm" data-act="askgo">Find out</button><button class="later" data-act="askclose">Later</button></div>';
    else if (ask.stage === 'a') {
      h = '<span class="lbl">ANSWER · ' + ref(ask.vid).toUpperCase() + '</span><h3>' + esc(a.title) + '</h3>' + (a.body || []).map(function (p) { return '<p>' + lr(esc(p)) + '</p>'; }).join('');
      h += srcChips((a.sources || []).length ? a.sources : [ref(ask.vid)]);
      h += '<div class="row"><button class="btn dark sm" data-act="askdone">Got it</button></div>';
    }
    var top = y + 46;
    sc.insertAdjacentHTML('beforeend', '<span class="stem" style="right:30px;top:' + (y - 2) + 'px;height:16px"></span><div class="qwin" role="dialog" aria-label="Question about the verse" style="top:' + top + 'px">' + h + '</div><span class="owl" style="right:1px;top:' + (top - 30) + 'px">' + OWL(40) + '</span>');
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
  function showAchievement(fid) {
    var t = H.zone('reader.toast', { factId: fid })[0], x = t ? (t.block || t) : null;
    if (x && x.verseId) gNoteFact(fid, x.verseId);
  }
  var sheetOnClose = null, sheetRe = null;
  var sheetFrom = null;
  function openSheet(html, opt) {
    var act = document.activeElement, fkey = focusKey(act);
    if (fkey && !(act.closest && act.closest('#layer'))) sheetFrom = fkey;
    opt = opt || {}; gnClose(); closeSheet(true); sheetOn = true; app.classList.add('sheeted'); hSync(); app.querySelectorAll('.shint').forEach(function (x) { x.remove(); });
    var layer = document.getElementById('layer');
    layer.innerHTML = '<div class="scrim" data-act="sclose" aria-hidden="true"></div><section class="sheet' + (opt.cls ? ' ' + opt.cls : '') + '" role="dialog" aria-modal="true"' + (opt.label ? ' aria-label="' + esc(opt.label) + '"' : '') + ' style="' + (opt.top ? 'top:' + opt.top + 'px;max-height:none' : '') + '"><span class="grab"></span><button class="sr-only" data-act="sclose">Close</button>' + (opt.x !== false ? '<button class="sx" data-act="sclose" aria-label="Close">' + I('close', 18, 'currentColor', 2.4) + '</button>' : '') + '<div class="body">' + html + '</div></section>';
    sheetOnClose = opt.onClose || null; sheetRe = opt.re || null;
    var sh = layer.querySelector('.sheet'), sc = layer.querySelector('.scrim');
    revealImgs(layer);
    if (opt.instant) {
      sh.classList.add('instant', 'in'); sc.classList.add('instant', 'in');
      requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.remove('instant'); sc.classList.remove('instant'); }); });
    } else requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.add('in'); sc.classList.add('in'); }); });
    dragSheet(sh, sc);
    if (fkey) { sh.tabIndex = -1; if (!(opt.instant && focusOn(sh.querySelector(fkey)))) sh.focus({ preventScroll: true }); }
  }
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
      swallowClick();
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
  function factsLine(id) { var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; return f && f.counter && f.counter.total ? 'facts ' + f.counter.open + ' of ' + f.counter.total : ''; }
  function openEntity(id, verse) {
    var e = ent(id);
    if (e.type === 'person') return openPerson(id, verse);
    if (e.type === 'place') return openPlace(id, verse);
    openSheet('<div class="pad"><span class="mono">GROUP</span><h2>' + esc(e.name) + '</h2><p class="desc">' + esc(e.desc || e.short || '') + '</p>' + firstLine(e, id) + '</div>');
  }
  function tagsHtml(tags, id, max) { if (!tags.length) return ''; var vis = tags.slice(0, max || 3), more = tags.length - vis.length; return '<div class="tags">' + vis.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + (more > 0 ? '<button class="tag" data-act="alltags" data-id="' + esc(id) + '">+' + more + '</button>' : '') + '</div>'; }
  function coverHead(src, chip, embed) {
    return '<div class="phead" style="height:auto;aspect-ratio:8/5;background:#2B3A41"><img src="' + esc(src) + '" alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' +
      (embed ? '<iframe class="live" loading="lazy" src="' + esc(embed) + '" title="Map" tabindex="-1" aria-hidden="true"></iframe>' : '') + '<div class="mapfade"></div>' +
      (chip ? '<span class="chip" style="position:absolute;top:24px;left:20px;background:rgba(15,23,26,.55);display:flex;align-items:center;gap:6px">' + chip + '</span>' : '') + '</div>';
  }
  function placeTags(t) {
    var x = [['ty', [t.type]], ['ro', t.role], ['wo', t.work], ['pe', t.people]], h = '';
    x.forEach(function (g) { (g[1] || []).filter(Boolean).forEach(function (v) { h += '<span class="ptag ' + g[0] + '">' + esc(v) + '</span>'; }); });
    return h ? '<div class="ptags">' + h + '</div>' : '';
  }
  function flatHead(src, color, chip, title, sub, live, backdrop, note, hh) {
    src = fl(src);
    var c = color || ['#3E5530', '#2F4226'], land = landHead(live, hh || 240);
    return (land ? '<div class="phead" data-land style="background:linear-gradient(180deg,#142229 0%,#142229 60%,var(--sheet) 100%)"><div class="phland">' + land + '</div>' : '<div class="phead" style="background:linear-gradient(180deg,' + c[0] + ' 0%,' + c[1] + ' 58%,var(--sheet) 100%)">' + (backdrop ? '<img class="backdrop" src="' + esc(backdrop) + '" alt="" draggable="false">' : '<div class="glow"></div>') + '<div class="bwrap">' + (!src ? '' : /^\s*<svg/.test(src) ? '<div class="flat">' + src + '</div>' : '<img class="flat" src="' + esc(src) + '" alt="" draggable="false">') + (live ? '<iframe class="flat lv" src="' + esc(live + (ui.theme === 'light' ? '&pal=parchment' : '')) + '" title="Map" tabindex="-1" aria-hidden="true"></iframe>' : '') + '</div>') +
      '<div class="col">' + (chip ? '<span class="chip" style="display:inline-flex;align-items:center;gap:6px">' + chip + '</span>' : '') + '<div style="display:flex;flex-direction:column;gap:4px"><h2 style="font-size:' + nameSize(title) + 'px">' + esc(title).replace(/(^|\s)([A-Za-z]{1,2})\s/g, '$1$2 ') + '</h2>' + (sub ? '<span class="role">' + esc(sub) + '</span>' : '') + (note ? '<span class="cert">' + esc(note) + '</span>' : '') + '</div></div></div>';
  }
  function walkTime(km) {
    if (!km) return '';
    if (km <= 30) { var hh = Math.max(1, Math.round(km / 4.5)); return '≈ ' + hh + ' ' + plural(hh, 'hour', 'hours', 'hours') + ' on foot'; }
    var d = Math.max(1, Math.round(km / 35)); return '≈ ' + d + ' ' + plural(d, 'day', 'days', 'days') + ' on foot';
  }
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
    var chip = I('route', 15, 'var(--m-place)', 2) + 'Route · ' + esc(ref(r.v));
    var km = rb.km || +((/≈\s*(\d+)\s*km/.exec(rb.desc || '') || [])[1] || 0), sea = rb.sea || 0;
    var line = km ? '≈ ' + km + ' km' + (sea ? (sea >= km ? ' by boat' : ' · including ' + sea + ' km by sea') : '') + (sea >= km ? '' : ' · ' + (rb.walk || walkTime(km - sea))) : '';
    var title = r.title || (ent(r.from).name + ' → ' + ent(r.to).name);
    if (rb.flatSvg || rb.flat) {
      var h = flatHead(rb.flatSvg || rb.flat, rb.color, chip, title, km ? '≈ ' + km + ' km' + (rb.walk ? ' · ' + rb.walk : '') : (rb.walk || line), rb.flatEmbed, rb.backdrop);
      h += '<div class="pad" style="padding-top:16px">' + (rb.desc ? '<p class="desc">' + esc(rb.desc.split(/(?<=\.)\s+/).filter(function (x) { return !/^≈\s*\d+\s*km/.test(x); }).join(' ')) + '</p>' : '') +
        '<div style="display:flex;flex-direction:column;gap:10px">' + path.map(function (p, i) { return '<button class="erow" style="border:0;padding:0" data-act="ent" data-id="' + esc(p) + '">' + avatarOf(p, 's40') + '<span class="t"><b>' + esc(ent(p).name) + '</b><span>' + (i === 0 ? 'Start of the journey' : i === path.length - 1 ? 'Destination' : 'Along the way') + '</span></span></button>'; }).join('') + '</div>' +
        '<button class="btn w" data-act="page" data-id="map" data-p="' + esc(rid) + '">' + I('map', 18, 'currentColor', 2) + 'On the map</button></div>';
      openSheet(h, { label: 'Route', re: function () { openRoute(rid); } });
      if (vid) verseSheet(vid, path, btn);
      return;
    }
    var h = rb.image ? coverHead(rb.image, chip) : '<div class="phead" style="height:330px;background:#3A4B33">' + mapSvg({ route: path, h: 330 }) + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(31,43,49,0) 70%,var(--sheet) 100%)"></div><span class="chip" style="position:absolute;top:24px;left:20px;background:rgba(15,23,26,.55);display:flex;align-items:center;gap:6px">' + chip + '</span></div>';
    h += '<div class="pad" style="padding-top:' + (rb.image ? 16 : 12) + 'px"><div><h2 style="font-size:24px">' + esc(r.title || (ent(r.from).name + ' → ' + ent(r.to).name)) + '</h2><span class="meta">' + path.length + ' ' + plural(path.length, 'point', 'points', 'points') + (r.inferred ? ' · starting point inferred from context' : '') + '</span></div>' + (rb.desc ? '<p class="desc">' + esc(rb.desc.split(/(?<=\.)\s+/).filter(function (x) { return /km/.test(x); }).join(' ') || rb.desc) + '</p>' : '') +
      '<div style="display:flex;flex-direction:column;gap:10px">' + path.map(function (p, i) { return '<button class="erow" style="border:0;padding:0" data-act="ent" data-id="' + esc(p) + '">' + avatarOf(p, 's40') + '<span class="t"><b>' + esc(ent(p).name) + '</b><span>' + (i === 0 ? 'Start of the journey' : i === path.length - 1 ? 'Destination' : 'Along the way') + '</span></span></button>'; }).join('') + '</div>' +
      '<button class="btn w" data-act="page" data-id="map" data-p="' + esc(rid) + '">' + I('map', 18, 'currentColor', 2) + 'On the map</button></div>';
    openSheet(h, { label: 'Route', cls: rb.image ? 'onmap' : '', re: function () { openRoute(rid); } });
    if (vid) verseSheet(vid, path, btn);
  }
  function bq(t) {
    var o = 0; t = t.replace(/[“”]/g, function (c) { if (c === '“') { o++; return c; } if (!o) return ''; o--; return c; });
    while (o-- > 0) t += '”';
    if (/^“[^“”]*”$/.test(t)) return t;
    return '“' + t.replace(/“/g, '‘').replace(/”/g, '’') + '”';
  }
  function verseQuote(vid, bare) { var t = ''; TEXT.chapters.forEach(function (c) { c.verses.forEach(function (v) { if (v.id === vid) t = v.t; }); }); return bq(t) + (bare ? '' : ' — ' + ref(vid)); }
  function copyText(s) { try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).catch(function () { cpFallback(s); }); } catch (e) {} cpFallback(s); }
  function cpFallback(s) { var a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  function shareImg() {
    var b = ill(ui.ch); if (!b || !b.image) return;
    function dl() { var a = document.createElement('a'); a.href = b.image; a.download = 'BSA-John-' + ui.ch + '.webp'; document.body.appendChild(a); a.click(); a.remove(); toast('Image saved'); }
    if (!navigator.canShare || !navigator.share) return dl();
    fetch(b.image).then(function (r) { return r.blob(); }).then(function (bl) { var f = new File([bl], 'BSA-John-' + ui.ch + '.' + (bl.type.split('/')[1] || 'webp'), { type: bl.type }); if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }); dl(); }).catch(function (e) { if (!e || e.name !== 'AbortError') dl(); });
  }
  function openVerse(vid) {
    var row = app.querySelector('.v[data-vid="' + vid + '"]'); if (row) row.classList.add('sel');
    var sp = SPEAK[vid], acts = H.zone('verse.actions', { verseId: vid });
    function who(label, ids) { return '<button class="link-card" data-act="ent" data-id="' + esc(ids[0]) + '"><span class="stack">' + ids.map(function (x) { return avatarOf(x, 's40'); }).join('') + '</span><span class="t"><span class="mono" style="font-size:10px">' + label + '</span><b>' + ids.map(function (x) { return esc(ent(x).name); }).join(', ') + '</b></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; }
    var h = '<div class="pad"><span class="mono">' + esc(ref(vid)).toUpperCase() + '</span><p class="vtxt">' + esc(verseQuote(vid, 1)) + '</p><div class="acts">' + [['copy', 'Copy'], ['share', 'Share'], ['mark', 'Bookmark']].map(function (x) { return x[0] === 'mark' ? '<button data-act="toast" data-msg="In the full version: bookmarks on verses."><span class="c">' + I(x[0], 22) + '</span>' + x[1] + '</button>' : '<button data-act="v' + x[0] + '" data-vid="' + vid + '"><span class="c">' + I(x[0], 22) + '</span>' + x[1] + '</button>'; }).join('') + '</div>';
    if (sp) h += '<div style="display:flex;flex-direction:column;gap:8px">' + who('SPOKEN BY', sp.from) + who('SPOKEN TO', sp.to) + '</div>';
    acts.forEach(function (a) { var x = a.block || a; if (a.formatId === 'bsa.dossier' && sp) return; h += '<button class="link-card" data-act="open" data-open="' + esc(x.open || '') + '" data-params="' + esc(JSON.stringify(x.params || {})) + '"><span class="av s40" style="background:var(--surface-2)">' + I(x.icon === 'map' ? 'map' : 'person', 20, x.icon === 'map' ? 'var(--m-place)' : 'var(--m-person)') + '</span><span class="t"><b>' + esc(x.title) + '</b></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; });
    openSheet(h + '</div>', { label: 'Verse actions' });
  }
  function openChapters() {
    var cells = ''; for (var i = 1; i <= LAST; i++) cells += '<button class="' + (i === ui.ch ? 'cur' : H.isRead(i) ? 'read' : '') + '" data-act="read" data-ch="' + i + '" aria-label="Chapter ' + i + '">' + i + '</button>';
    openSheet('<div class="pad"><div><h2 style="font-size:24px">The Gospel of John</h2><span class="meta">Read ' + H.readCount() + ' of ' + LAST + ' · now on chapter ' + ui.ch + '</span></div><div class="chgrid">' + cells + '</div><div class="link-card" style="justify-content:space-between;color:#C9D5DA">Other books of the Bible<span class="meta">soon</span></div></div>', { label: 'Chapters' });
  }
  var BIB = {
    ot: ['Old Testament', 'Gen Genesis 50|Exod Exodus 40|Lev Leviticus 27|Num Numbers 36|Deut Deuteronomy 34|Josh Joshua 24|Judg Judges 21|Ruth Ruth 4|1Sam 1 Samuel 31|2Sam 2 Samuel 24|1Kgs 1 Kings 22|2Kgs 2 Kings 25|1Chr 1 Chronicles 29|2Chr 2 Chronicles 36|Ezra Ezra 10|Neh Nehemiah 13|Esth Esther 10|Job Job 42|Ps Psalms 150|Prov Proverbs 31|Eccl Ecclesiastes 12|Song Song of Solomon 8|Isa Isaiah 66|Jer Jeremiah 52|Lam Lamentations 5|Ezek Ezekiel 48|Dan Daniel 12|Hos Hosea 14|Joel Joel 3|Amos Amos 9|Obad Obadiah 1|Jonah Jonah 4|Mic Micah 7|Nah Nahum 3|Hab Habakkuk 3|Zeph Zephaniah 3|Hag Haggai 2|Zech Zechariah 14|Mal Malachi 4'],
    nt: ['New Testament', 'Matt Gospel of Matthew 28|Mark Gospel of Mark 16|Luke Gospel of Luke 24|John Gospel of John 21|Acts Acts of the Apostles 28|Rom Romans 16|1Cor 1 Corinthians 16|2Cor 2 Corinthians 13|Gal Galatians 6|Eph Ephesians 6|Phil Philippians 4|Col Colossians 4|1Thess 1 Thessalonians 5|2Thess 2 Thessalonians 3|1Tim 1 Timothy 6|2Tim 2 Timothy 4|Titus Titus 3|Phlm Philemon 1|Heb Hebrews 13|Jas James 5|1Pet 1 Peter 5|2Pet 2 Peter 3|1John 1 John 5|2John 2 John 1|3John 3 John 1|Jude Jude 1|Rev Revelation 22']
  };
  function pageBibLib() {
    if (ui.libT === undefined) { ui.libT = 'nt'; ui.libB = 'John'; }
    function book(s) {
      var m = /^(\S+) (.+) (\d+)$/.exec(s), ab = m[1], nm = m[2], cnt = +m[3];
      if (ab !== 'John') return '<button class="bl-b dim" data-act="toast" data-msg="' + esc('In the full version: ' + nm + '. The Gospel of John is available now.') + '"><span class="ab">' + ab + '</span><span class="t"><b>' + nm + '</b><span>' + cnt + ' ' + plural(cnt, 'chapter', 'chapters', 'chapters') + ' · in the full version</span></span></button>';
      var on = ui.libB === 'John', cells = '', gp = gPlan(); for (var i = 1; i <= LAST; i++) { var gt = gp && gp.chapters && gp.chapters[i - 1]; cells += '<div class="ct"><button class="' + (i === ((ui.bm && ui.bm.ch) || ui.ch) ? 'cur' : H.isRead(i) ? 'read' : '') + '" data-act="read" data-ch="' + i + '" aria-label="Chapter ' + i + (i === ((ui.bm && ui.bm.ch) || ui.ch) ? ', current' : H.isRead(i) ? ', read' : '') + (gt ? ': ' + esc(gt.title) : '') + '"><b>' + i + '</b>' + (gt ? '<span>' + esc(gt.title) + '</span>' : '') + '</button><button class="ci" data-act="bpv" data-ch="' + i + '" aria-label="About chapter ' + i + '">i</button></div>'; }
      return '<button class="bl-b" data-act="blb" data-id="John" aria-expanded="' + on + '"><span class="ab">John</span><span class="t"><b>' + nm + '</b><span>' + LAST + ' chapters · read ' + H.readCount() + '</span></span>' + I(on ? 'up' : 'down', 16, 'currentColor', 2.2) + '</button>' + (on ? '<div class="chgrid bl-g">' + cells + '</div>' : '');
    }
    var body = '<h1 class="ptitle" style="margin-top:110px">Bible</h1><p class="meta" style="margin:4px 20px 14px">Berean Standard Bible · the Gospel of John is available now</p><button class="wsearch" data-act="search" style="margin:0 20px 10px;width:calc(100% - 40px)">' + I('search', 17, 'currentColor', 2) + 'Find a chapter, event, or verse</button>';
    ['ot', 'nt'].forEach(function (k) {
      var on = ui.libT === k, l = BIB[k][1].split('|');
      body += '<section class="bl-t"><button class="bl-h" data-act="blt" data-id="' + k + '" aria-expanded="' + on + '"><b>' + BIB[k][0] + '</b><span class="n">' + l.length + ' ' + plural(l.length, 'book', 'books', 'books') + '</span>' + I(on ? 'up' : 'down', 16, 'currentColor', 2.2) + '</button>' + (on ? '<div class="bl-l">' + l.map(book).join('') + '</div>' : '') + '</section>';
    });
    return shell(body);
  }
  function openChPreview(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, gp = gPlan(), gc = gp && gp.chapters && gp.chapters[n - 1];
    var tabs = chapterTabs(n), pl = 0, pe = 0; tabs.forEach(function (t) { if (t.id === 'people') pe = t.items.length; else pl = t.items.length; });
    var f = H.on('bsa.research') ? (H.zone('chapter.footer', { chapterId: 'JHN.' + n }).filter(function (x) { return (x.block || {}).type === 'factsSummary'; })[0] || {}).block : null;
    var st = [[pl, 'places'], [pe, 'people'], [chEvents(n).length, 'events'], [f && f.total, 'facts']].filter(function (x) { return x[0]; });
    var cells = CH[n].verses.map(function (v) { return '<button data-act="goverse" data-id="' + v.id + '" aria-label="Verse ' + vOf(v.id) + '">' + vOf(v.id) + '</button>'; }).join('');
    openSheet('<div class="bpv"><div class="bpi' + (img ? '' : ' typo') + '">' + (img ? '<img src="' + img + '" alt="Illustration for chapter ' + n + '" data-focus="' + (b.focus || 0.5) + '" data-t="0.43">' : '<span class="bn">' + n + '</span>') + '<span class="shade"></span>' + (H.isRead(n) ? '<span class="chip rd">' + I('check', 14, 'currentColor', 2.6) + 'Read</span>' : '') + '</div><div class="pad" style="padding-top:14px"><div><span class="mono">THE GOSPEL OF JOHN · CHAPTER ' + n + '</span><h2 style="margin-top:6px">' + esc((gc && gc.title) || 'Chapter ' + n) + '</h2><span class="meta">' + chMeta(n) + '</span></div>' +
      (st.length ? '<div class="bst">' + st.map(function (x) { return '<span><b>' + x[0] + '</b>' + x[1] + '</span>'; }).join('') + '</div>' : '') +
      '<button class="btn w" data-act="read" data-ch="' + n + '">Read' + I('arrow', 18, 'currentColor', 2.4) + '</button><div><span class="meta">Go to verse</span><div class="chgrid vgrid">' + cells + '</div></div></div></div>', { label: 'Chapter ' + n, x: true });
    document.querySelectorAll('#layer img[data-focus]').forEach(function (im) { if (im.complete) frame(im); else im.onload = function () { frame(im); }; });
  }
  var LANGS = [['ru', 'Русский'], ['en', 'English']], LANG = window.BSA_LANG || 'ru';
  function langName() { return LANGS.filter(function (l) { return l[0] === LANG; })[0][1]; }
  function openLang(instant) {
    openSheet('<div class="pad"><h2>Language</h2><div class="radio" role="radiogroup" aria-label="Language">' + LANGS.map(function (l) { var on = l[0] === LANG; return '<button role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-act="setlang" data-id="' + l[0] + '" lang="' + l[0] + '">' + l[1] + '</button>'; }).join('') + '</div>' +
      '<p class="meta" style="margin:0;line-height:1.5">This changes the screens, cards, map, game, and Bible text: the Synodal Translation in Russian, the Berean Standard Bible in English. Your progress is kept.</p></div>', { instant: instant, label: 'Language' });
  }
  function setLang(id) {
    if (id === LANG) return;
    saveUi();
    try { localStorage.setItem('bsa.lang', id); sessionStorage.setItem('bsa.lang.set', '1'); } catch (e) {}
    try { history.replaceState(null, '', '#lang=' + id); } catch (e) {}
    location.reload();
  }
  function openAa(instant) {
    function radio(items, cur, act) { return '<div class="radio" role="radiogroup">' + items.map(function (x) { return '<button role="radio" aria-checked="' + (x[0] == cur) + '"' + (act === 'fs' ? ' aria-label="Size ' + x[0] + ' px"' : '') + ' class="' + (x[0] == cur ? 'on' : '') + '" data-act="' + act + '" data-id="' + x[0] + '"' + (x[2] ? ' style="font-size:' + x[2] + '"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
    openSheet('<div class="pad"><h2>Text</h2><p style="margin:0;padding:14px 16px;border-radius:18px;background:var(--ground);font:400 ' + ui.fs + 'px/1.55 var(--f);color:var(--text)"><sup class="mono" style="letter-spacing:0;margin-right:6px">14</sup>But whoever drinks the water I give him will never thirst…</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Size</span>' + radio([[13, 'A', '12px'], [14, 'A', '14px'], [16, 'A', '16px'], [18, 'A', '18px'], [20, 'A', '20px'], [22, 'A', '22px'], [24, 'A', '24px'], [26, 'A', '26px']], ui.fs, 'fs') + '<span class="meta" id="fslab" aria-live="polite">' + ({ 13: 'Small', 14: 'Regular', 16: 'Slightly larger', 18: 'Large', 20: 'Extra large', 22: 'Huge', 24: 'Huge+', 26: 'Maximum' }[ui.fs] || '') + ' · ' + ui.fs + ' px</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Theme</span>' + radio([['dark', 'Graphite'], ['light', 'Light']], ui.theme, 'theme') + '</div>' +
      (H.on('bsa.map') ? '<div style="display:flex;flex-direction:column;gap:8px"><span class="meta">Map</span>' + radio(MAP_PALS, mapPal(), 'mappal') + '</div>' : '') +
      '<button class="setrow" style="margin:0;width:100%;border:0;height:auto;padding:6px 0" data-act="marks"><span style="display:flex;flex-direction:column;gap:2px"><b style="font:700 16px var(--f)">Highlights in the text</b><span class="meta">Underlines and margin icons</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>', { instant: instant, label: 'Text, theme, and map' });
  }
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
    var lockT = setTimeout(function () { if (parted === h) locked.forEach(function (c) { c.inert = true; }); }, T + 40);
    if (!still) {
      top.forEach(function (p) { h.add(p.el, [{ translate: '0px 0px' }, { translate: '0px ' + -dT + 'px' }], D); });
      bot.forEach(function (p) { h.add(p.el, [{ translate: '0px 0px' }, { translate: '0px ' + dB + 'px' }], D); });
    }
    return (parted = h);
  }
  function join(done) { if (parted) parted.join(done); else if (done) done(); }
  function moveTime(y) {
    var lo = 0, hi = 1, u = 0.5;
    for (var i = 0; i < 20; i++) { u = (lo + hi) / 2; if (u * u * (3 - 2 * u) < y) lo = u; else hi = u; }
    return 3 * (1 - u) * (1 - u) * u * 0.65 + 3 * (1 - u) * u * u * 0.35 + u * u * u;
  }
  var viewer = null, byKeys = false;
  var EASE_TINT = 'cubic-bezier(.3,.22,.7,.78)';
  window.addEventListener('keydown', function () { byKeys = true; }, true);
  window.addEventListener('pointerdown', function () { byKeys = false; }, true);
  function openViewer(opts) {
    var n = ui.ch, b = ill(n), now = !!(opts && opts.instant); if (!b || !b.image || viewer) return;
    finishTrans(); closeAsk(true); if (sheetOn) closeSheet(true);
    var set = styleSet(n), list = set && set.list.length ? set.list : [{ id: b.styleId, name: styleName(b), image: b.image }], cur = set && set.list.length ? set.k : 0, count = list.length;
    var R = app.getBoundingClientRect(), W = R.width, H = R.height;
    var cover = app.querySelector(':scope > .screen .cover.rc'), cim = cover && cover.querySelector('img.ill'), cr = cim && cover.getBoundingClientRect();
    if (!cim || cr.bottom - R.top < 160 || !cim.naturalWidth) { cover = cim = null; }
    var still = reduced(), back = document.createElement('div'), d = document.createElement('div');
    var ret = document.activeElement && document.activeElement !== document.body && app.contains(document.activeElement) ? document.activeElement : null;
    function img(k) { var i = (k + count) % count, mid = k === cur, im = new Image(); im.decoding = mid ? 'sync' : 'async'; im.alt = ''; im.draggable = false; im.src = list[i].image; return im; }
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
      ims[1].alt = 'Illustration for chapter ' + n + ', style ' + list[cur].name;
    }
    function addSides() { if (count > 1 && !ims[0].parentNode) { strip.insertBefore(ims[0], ims[1]); strip.appendChild(ims[2]); [ims[0], ims[2]].forEach(function (im) { if (im.decode) im.decode().catch(function () {}); }); } }
    strip.appendChild(ims[1]); place();
    function fromCover(splitY, dB) {
      var c = coverBox(ims[1]), k = c.w / box.w, b0 = c.y + box.h * k, b1 = box.y + box.h;
      var p = Math.max(0.01, Math.min(0.99, (H - splitY) / dB)), q = Math.max(p, Math.min(1, (H - b0) / (b1 - b0 || 1)));
      function at(q) { return 'translate3d(' + (c.x - box.x) * (1 - q) + 'px,' + (c.y - box.y) * (1 - q) + 'px,0) scale(' + (k + (1 - k) * q) + ')'; }
      return [{ transform: at(0), offset: 0 }, { transform: at(q), offset: p }, { transform: at(1), offset: 1 }];
    }
    d.className = 'viewer'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Chapter illustration ' + n);
    d.innerHTML = '<div class="vsh"><div class="vshade"></div></div>' +
      '<div class="vtop"><button class="glass back" data-act="vclose" aria-label="To chapter ' + n + '">' + I('left', 20, 'currentColor', 2) + '</button>' +
      '<div class="vtitle"><span class="mono">The Gospel of John</span><b>Chapter ' + n + '</b></div>' +
      '<button class="glass vshare" data-act="vimg" aria-label="Share image">' + I('share', 20, 'currentColor', 2) + '</button></div>' +
      '<div class="vbot"><div class="slabel" aria-live="polite"><b></b><span class="mono"></span></div>' +
      (count > 1 ? '<button class="sbtn" data-act="vnext" aria-label="Next illustration style"></button>' : '') + '</div>';
    var label = d.querySelector('.slabel'), sbtn = d.querySelector('.sbtn');
    function caption(i) {
      var name = list[i].name, len = name.length;
      label.firstChild.textContent = name; label.firstChild.style.fontSize = (len <= 9 ? 38 : len <= 14 ? 28 : 24) + 'px';
      label.lastChild.textContent = count > 1 ? 'Style ' + (i + 1) + ' of ' + count : 'Chapter illustration';
      if (sbtn) sbtn.innerHTML = segRing(count, i, 40, 92, 4, 'var(--lime)', 'rgba(242,246,248,.35)') + '<span class="c">' + I('style', 30) + '</span>';
    }
    caption(cur);
    var coverTop = cim ? cr.top - R.top : 0, splitY = cim ? cr.bottom - R.top : Math.round(H * 0.5);
    var h = part(app, splitY, { through: cover ? [cover] : [], skip: cover ? [cim, cover.querySelector('.shade'), cover.querySelector('.dust')].filter(Boolean) : [], down: cover ? [cover.querySelector('.poster')].filter(Boolean) : [], duration: 520, total: 680 });
    var y0a = cim ? Math.min(0, coverTop) : splitY, y0b = cim ? y0a : splitY - h.dT, y1a = splitY, y1b = splitY + h.dB, anchor = null;
    function ty(v) { return 'translate3d(0,' + v + 'px,0)'; }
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
      h.add(w1, [{ transform: ty(y1a - 2 * H) }, { transform: ty(y1b - 2 * H) }], 520);
      h.add(w2, [{ transform: ty(y0a - y1a + 2 * H) }, { transform: ty(y0b - y1b + 2 * H) }], 520);
      h.add(pic, [{ transform: ty(-y0a) }, { transform: ty(-y0b) }], 520);
      anchor = h.add(flip, cim ? fromCover(splitY, h.dB) : [{ transform: 'translate3d(' + -W * 0.04 + 'px,' + -H * 0.04 + 'px,0) scale(1.08)' }, { transform: 'translate3d(0px,0px,0) scale(1)' }], 520);
      var edge = back.querySelector('.vedge');
      h.add(edge, [{ transform: ty(splitY) }, { transform: ty(splitY + h.dB) }], 520);
      var soft = cim ? .45 : 1;
      h.add(edge, [{ opacity: cim ? 0 : 1 }, { opacity: soft, offset: .5 }, { opacity: soft, offset: .62 }, { opacity: 0 }], 520, 'linear');
      if (cover) {
        cover.classList.add('parted');
        var tint = cover.querySelector('.shade'), dots = cover.querySelector('.dust'), gone = [{ opacity: 1 }, { opacity: 0 }];
        var long = h.T - 2;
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
    setTimeout(function () { if (viewer === d) { addSides(); sprinkle(); } }, h.T + 60);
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
      sprinkle();
      if (ui.tab === 'bible' && !ui.stack.length) nextStyle(n, list[cur].id, dir, ims[1]);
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
      if (slide) { slide.cancel(); slide = null; commit(); x = 0; }
      pending = dir;
      relabel((cur + dir + count) % count);
      settle(x || 0, -dir * W, commit);
    }
    d.next = function (dir) { step(dir || 1); };
    var g = null;
    d.addEventListener('pointerdown', function (e) {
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
      else if (g.lock === 'y' && !still) {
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
      } else if (!cancel && !s.lock && e.timeStamp - s.t < 500 && (still || h.time() >= h.T - 1)) d.classList.toggle('bare');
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
  var LIVE2 = [['bsa.map', 'fmap', 'Map'], ['bsa.dossier', 'fperson', 'Characters'], ['bsa.research', 'fguide', 'Guide'], ['bsa.illustrations', 'fill', 'Illustrations']];
  var SOON2 = [['faudio', 'Read Aloud'], ['fchrono', 'Timeline'], ['flex', 'Original'], ['fmusic', 'Music'], ['fquiz', 'Quiz'], ['fnotes', 'Notes'], ['fcards', 'Postcards'], ['ffeast', 'Feasts'], ['ftree', 'Genealogy'], ['ftr', 'Translations'], ['fpod', 'Podcast'], ['ffriend', 'Together'], ['fjournal', 'Journal'], ['fcomic', 'Comics'], ['fmem', 'Memorize']];
  function soonMsg(n) { return 'In the full version: “' + n + '”, a format from the community.'; }
  function fold() { return '<i class="fold"><b></b><b></b><b></b><b></b></i>'; }
  var SOFT = { 'Guide': 'Guide', 'Illustrations': 'Illus&shy;trations', 'Timeline': 'Timeline', 'Genealogy': 'Gene&shy;alogy', 'Feasts': 'Feasts', 'Key verses': 'Key verses' };
  var SOON_TONE = { faudio: 'c', fchrono: 'c', flex: 'c', fmusic: 'w', fquiz: 'v', fnotes: 'c', fcards: 'w', ffeast: 'w', ftree: 'c', ftr: 'c', fpod: 'v', ffriend: 'v', fjournal: 'w', fcomic: 'w', fmem: 'c' };
  function launcher() {
    var act = LIVE2.slice(); if (H.status('bsa.keyverses').installed) act.push(['bsa.keyverses', 'star', 'Key verses']);
    var lab = function (t) { return SOFT[t] || esc(t); }, k = 0, cell = function (cls, attrs, ic, t) { var c = k % 5, r = Math.floor(k / 5); k++; return '<button class="wc ' + cls + '" style="--c:' + c + ';--r:' + r + '" ' + attrs + '><i>' + ic + '</i><span>' + lab(t) + '</span></button>'; };
    var live = act.map(function (x) { return cell('live' + (H.status(x[0]).enabled ? '' : ' off'), 'data-act="fmtlib" data-id="' + x[0] + '"', FMT[x[0]] ? fthumb(x[0]) : I(x[1], 24), x[2]); });
    live.push(cell('live' + (H.status('bsa.game').enabled ? '' : ' off'), 'data-act="fmtlib" data-id="bsa.game"', fthumb('bsa.game'), 'Games'));
    k = Math.ceil(k / 5) * 5;
    var soon = SOON2.map(function (x) { return cell('soon t-' + (SOON_TONE[x[0]] || 'c'), 'data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"', I(x[0], 23, 'currentColor', 1.75), x[1]); });
    var on = act.filter(function (x) { return H.status(x[0]).enabled; }).length + (H.status('bsa.game').enabled ? 1 : 0), all = act.length + 1 + SOON2.length;
    return '<section class="wow" aria-label="Formats"><div class="wglow" aria-hidden="true"></div><div class="wh"><b>Formats</b><span class="cnt"><em>' + on + '</em> of ' + all + '</span><button class="wplus" data-act="ws" data-id="shop" aria-label="Workshop: add a format">' + I('plus', 18, 'currentColor', 2.4) + '</button></div>' +
      '<div class="wgrid">' + live.join('') + '</div><div class="wsep"><span>Coming soon to the Workshop</span><i></i><em>' + SOON2.length + '</em></div><div class="wgrid soon">' + soon.join('') + '</div></section>';
  }
  function banners(n) {
    var b = H.on('bsa.illustrations') ? ill(n) : null, img = b && b.image, bm = ui.bm && ui.bm.ch === n ? ui.bm : { ch: n, v: 1 }, total = CH[n].verses.length;
    var left = Math.max(1, Math.round(words(n) * (1 - (bm.v - 1) / total) / 150));
    var pct = Math.round(100 * (bm.v - 1) / total), cont = bm.v > 1 || H.readCount();
    var go = '<span class="go3"><span class="t"><span class="m">' + (cont ? 'Continue · verse ' + bm.v : 'Start reading') + '</span><span class="idt"><b>' + n + '</b><span><em>Chapter</em>The Gospel of John</span></span><span class="s">' + (bm.v > 1 ? left + ' min left · ' + pct + '%' : chMeta(n)) + '</span><span class="bar"><i style="width:' + pct + '%"></i></span></span><span class="go">' + I('arrow', 22, 'currentColor', 2.2) + '</span></span>', out = [];
    out.push('<div class="bn hero' + (img ? '' : ' typo') + '"><button class="pic" data-act="continue" aria-label="' + (cont ? 'Continue' : 'Start') + ' to read the chapter ' + n + '">' + (img ? '<img src="' + img + '" alt="" data-focus="' + (b.focus || 0.5) + '" data-safe="' + (b.safe || [b.focus - 0.11, b.focus + 0.11]).join(',') + '"' + (b.heads ? ' data-heads="' + b.heads.join(',') + '"' : '') + '>' : '') + '</button>' +
      '<button class="gob" data-act="continue">' + go + '</button></div>');
    var vd = VERSE['JHN.4.24'];
    if (vd) out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/verse.webp)"><span class="m">Verse of the day · ' + ref(vd.id) + '</span><q>' + esc(bq(vd.t)) + '</q><button class="cta" data-act="goverse" data-id="' + vd.id + '">Open in the text</button></div>');
    var gb = gz('home.banners')[0];
    if (gb) out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/guide.webp)"><span class="mas">' + MASCOT(104, 'joy') + '</span><span class="m">Guide</span><b>' + esc(gb.title) + '</b><span class="s">' + esc(gb.subtitle || '') + '</span><button class="cta" data-act="open" data-open="' + esc(gb.open) + '" data-params="' + esc(JSON.stringify(gb.params || {})) + '">' + esc(gb.cta || 'Open') + '</button></div>');
    out.push('<div class="bn txt pic" style="background-image:linear-gradient(180deg,rgba(25,37,42,0) 28%,rgba(25,37,42,.82) 62%,#19252A 100%),url(assets/home/chrono.webp)"><span class="m">Coming soon to the Workshop</span><b>Timeline</b><span class="s">Events of the four Gospels on one line · 1.2K waiting</span><button class="cta" data-act="ws" data-id="shop">See ideas</button></div>');
    return out;
  }
  function renderHome() {
    var n = (ui.bm && ui.bm.ch) || ui.ch, bs = banners(n);
    var intro = !ui.homeSeen; ui.homeSeen = true;
    return '<div class="screen home-wow' + (intro ? ' intro' : '') + '"><div class="scroll" id="hscroll"><header class="hhd"><img src="assets/brand/logo.webp" alt="Bible Super App"><button class="glass" data-act="search" aria-label="Search">' + I('search', 18, 'currentColor', 2) + '</button></header>' +
      '<div class="hcar"><div class="htr" id="htr">' + bs.join('') + '</div><div class="hdots" id="hdots" aria-hidden="true">' + bs.map(function (x, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div></div>' +
      '<div class="hfade" aria-hidden="true"></div>' + launcher() + '<p class="hpromise">The Bible text never changes. Formats work around it.</p>' + '<div class="pad-nav"></div></div></div>';
  }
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
  var STY_CACHE = {};
  function styleSet(n) {
    var b = ill(n); if (!b) return null;
    if (!STY_CACHE[n]) {
      var orig = b.styleId, list = [];
      (b.styles || []).forEach(function (s) { BSA.settings.set('bsa.illustrations', 'styleId', s.id); var x = ill(n); if (x && x.image && x.image.indexOf('-' + s.id + '.webp') > 0) list.push({ id: s.id, name: s.name, image: x.image }); });
      BSA.settings.set('bsa.illustrations', 'styleId', orig);
      STY_CACHE[n] = list;
    }
    var l = STY_CACHE[n], k = Math.max(0, l.map(function (s) { return s.image; }).indexOf(b.image));
    return { list: l, k: k };
  }
  function styleBtn(n, b, s) {
    var nmx = esc((s.list[s.k] || {}).name || styleName(b));
    return '<div class="sbtn3" role="group" aria-label="Illustration style"><button class="ar" data-act="nextstyle" data-ch="' + n + '" data-dir="-1" aria-label="Previous style">' + I('left', 14, 'currentColor', 2.4) + '</button><button class="mid" data-act="nextstyle" data-ch="' + n + '" aria-label="Illustration style: ' + nmx + '. Next"><span class="sw">' + s.list.slice(0, 4).map(function (x) { return '<img src="' + x.image + '" alt="">'; }).join('') + '</span><span class="nm">' + nmx + '</span><span class="ct" aria-hidden="true">' + s.list.map(function (x, i) { return '<i' + (i === s.k ? ' class="on"' : '') + '></i>'; }).join('') + '</span></button><button class="ar" data-act="nextstyle" data-ch="' + n + '" data-dir="1" aria-label="Next style">' + I('right', 14, 'currentColor', 2.4) + '</button></div>';
  }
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
      pre.className = im.className + ' flowin'; pre.style.cssText = im.style.cssText; pre.alt = ''; pre.setAttribute('aria-hidden', 'true'); Object.keys(im.dataset).forEach(function (k) { pre.dataset[k] = im.dataset[k]; }); put(pre);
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
  function labelFlow(el, dir) {
    if (el && el.animate) el.animate(reduced() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: (dir < 0 ? -8 : 8) + 'px 0' }, { opacity: 1, translate: '0px 0' }], { duration: 360, easing: EASE_IN });
  }
  function styleBtnSwap(bt, n, b, s, dir) {
    var w0 = bt.offsetWidth, nm = bt.querySelector('.nm'), ct = bt.querySelector('.ct'), name = (s.list[s.k] || {}).name || styleName(b);
    if (!nm || !ct) { bt.outerHTML = styleBtn(n, b, s); return; }
    nm.textContent = name; [].forEach.call(ct.children, function (d, i) { d.classList.toggle('on', i === s.k); }); bt.querySelector('.mid').setAttribute('aria-label', 'Illustration style: ' + name + '. Next');
    labelFlow(nm, dir);
    var w1 = bt.offsetWidth; if (!bt.animate || reduced() || w0 === w1) return;
    bt.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: 300, easing: EASE_IN });
  }
  function nextStyle(n, pick, dir, ready) {
    var s = styleSet(n); if (!s || !s.list.length) return;
    if (!ui.styleHint) { ui.styleHint = true; saveUi(); }
    if (pick) { var to = s.list.map(function (x) { return x.id; }).indexOf(pick); if (to === s.k) return; dir = to < s.k ? -1 : 1; }
    else { dir = dir || 1; pick = s.list[(s.k + dir + s.list.length) % s.list.length].id; }
    BSA.settings.set('bsa.illustrations', 'styleId', pick);
    var bb = ill(n); if (!bb) return render();
    var data = { focus: bb.focus || 0.5 }; if (bb.safe) data.safe = bb.safe.join(','); if (bb.heads) data.heads = bb.heads.join(',');
    if (ui.tab === 'bible' && !ui.stack.length) {
      app.querySelectorAll('.sty').forEach(function (r) { var on = r.dataset.id === pick; r.classList.toggle('on', on); r.setAttribute('aria-pressed', on); r.querySelector('.ck').innerHTML = on ? I('check', 16, 'currentColor', 2.6) : ''; r.querySelector('.t span').textContent = on ? 'Now on the cover' : 'Show on the cover'; });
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
    if (him) {
      styleFlow(him, bb.image, data, dir, function () { var sc = document.getElementById('hscroll'); if (sc) chapterLight(sc); });
      return;
    }
    render();
  }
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
  var hintQ = [], hintT = null;
  function hintBusy() { return !!app.querySelector('.gcl,.gbub:not(.wait):not(.out),.shint,.gn,.gchip.hint'); }
  function hintAdd(fn) { hintQ.push(fn); hintPump(); }
  function hintPump() {
    clearTimeout(hintT); hintT = null;
    for (var i = 0; i < hintQ.length && !hintBusy();) { if (hintQ[i]()) hintQ.splice(i, 1); else i++; }
    if (hintQ.length) hintT = setTimeout(hintPump, 600);
  }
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
      if (sc.scrollTop > 120 || sheetOn || app.querySelector('#layer .sheet,.gmo,.qwin')) return false;
      ui.styleHint = true; saveUi();
      var d = document.createElement('div'); d.className = 'toast shint'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite'); d.textContent = 'Swipe the picture to change the style'; app.appendChild(d);
      setTimeout(function () { d.style.transition = 'opacity .3s'; d.style.opacity = 0; setTimeout(function () { d.remove(); }, 320); }, 3000);
      return true;
    });
  }
  function chEvents(n) { return (ENT.events || []).filter(function (e) { return chOf(e.ref) === n; }); }
  function ribbon(n) {
    var it = [['text', 'ftext', 'Text', '']];
    chapterTabs(n).forEach(function (t) { it.push([t.id, t.id === 'people' ? 'fperson' : 'fmap', t.id === 'people' ? 'Characters' : 'Places', t.items.length]); });
    var ev = (H.on('bsa.map') || H.on('bsa.dossier')) ? chEvents(n).length : 0; if (ev) it.push(['events', 'fevent', 'Events', ev]);
    var h = it.map(function (x) { var on = ui.chTab === x[0]; return '<button class="' + (on ? 'on' : '') + '" data-act="chtab" data-id="' + x[0] + '" aria-pressed="' + on + '"><i>' + I(x[1], 19) + (x[3] ? '<em>' + x[3] + '</em>' : '') + '</i><span>' + x[2] + '</span></button>'; }).join('');
    function tb(id, ic, nm) { var on = ui.chTab === id; return '<button class="' + (on ? 'on' : '') + '" data-act="chtab" data-id="' + id + '" aria-pressed="' + on + '"><i>' + I(ic, 19) + '</i><span>' + nm + '</span></button>'; }
    if (G()) h += tb('plan', 'fguide', 'Plan');
    if (H.on('bsa.illustrations') && ill(n) && ill(n).image) h += tb('ill', 'fill', 'Illustrations');
    h += SOON2.slice(0, 3).map(function (x) { return '<button class="soon" data-act="toast" data-msg="' + esc(soonMsg(x[1])) + '"><i>' + I(x[0], 19) + '</i><span>' + x[1] + '</span></button>'; }).join('');
    h += '<button class="soon" data-act="ws" data-id="shop"><i>' + I('plus', 19) + '</i><span>' + (SOON2.length - 3) + ' more</span></button>';
    return '<nav class="rib" aria-label="Chapter formats"><div class="tr" id="ribtr">' + h + '</div><div class="trk" id="ribth"></div></nav>';
  }
  function wireRibbon() {
    var tr = document.getElementById('ribtr'), dt = document.getElementById('ribth'); if (!tr || !dt) return;
    var pg = Math.max(1, Math.ceil(tr.scrollWidth / Math.max(1, tr.clientWidth - 40))), maxS = tr.scrollWidth - tr.clientWidth;
    dt.innerHTML = Array.apply(null, Array(pg)).map(function (x, i) { return '<button data-i="' + i + '" aria-label="Feed, page ' + (i + 1) + '"></button>'; }).join('');
    dt.style.visibility = pg > 1 && maxS > 4 ? '' : 'hidden';
    function upd() { var k = maxS > 0 ? Math.round((pg - 1) * tr.scrollLeft / maxS) : 0; dt.querySelectorAll('button').forEach(function (d, i) { d.classList.toggle('on', i === k); }); }
    tr.addEventListener('scroll', upd, { passive: true }); upd();
    dt.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tr.scrollTo({ left: maxS * (+b.dataset.i) / Math.max(1, pg - 1), behavior: 'smooth' }); });
    var x0 = null, s0 = 0, moved = false;
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = tr.scrollLeft; moved = false; });
    tr.addEventListener('pointermove', function (e) { if (x0 == null) return; var d = e.clientX - x0; if (Math.abs(d) > 5 && !moved) { moved = true; tr.setPointerCapture(e.pointerId); tr.classList.add('drag'); } if (moved) tr.scrollLeft = s0 - d; });
    function end() { if (x0 == null) return; x0 = null; tr.classList.remove('drag'); if (moved) swallowClick(); }
    tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
    var on = tr.querySelector('.on'); if (on && on.offsetLeft > tr.clientWidth - 60) tr.scrollLeft = on.offsetLeft - 20;
  }
  function chHead(n) {
    return '<div class="chh"><button class="ar" data-act="read" data-ch="' + (n - 1) + '"' + (n === 1 ? ' disabled' : '') + ' aria-label="Previous chapter">' + I('left', 18, 'currentColor', 2) + '</button><button class="md" data-act="chpick" aria-label="All chapters"><em>The Gospel of John</em><b>Chapter ' + n + '</b></button><button class="ar" data-act="read" data-ch="' + (n + 1) + '"' + (n === LAST ? ' disabled' : '') + ' aria-label="Next chapter">' + I('right', 18, 'currentColor', 2) + '</button><i class="cprog" id="cbar" role="progressbar" aria-label="Chapter progress"></i></div>';
  }
  function tlRow(kind, act, id, title, meta, extra) {
    return '<button class="cev ' + kind + '" data-act="' + act + '" data-id="' + esc(id) + '"><span class="n"><i></i></span><span class="x"><b>' + esc(title) + '</b><span class="m">' + esc(meta) + '</span>' + (extra || '') + '</span>' + I('right', 16, 'var(--accent)', 2) + '</button>';
  }
  function whoRow(ids, max) {
    var p = (ids || []).filter(function (x) { return x.indexOf('person:') === 0 || x.indexOf('group:') === 0; });
    return p.length ? '<span class="who"><span class="mini">' + p.slice(0, max || 4).map(function (x) { return avatarOf(x, 's22'); }).join('') + '</span><span class="nm">' + esc(p.slice(0, 3).map(function (x) { return ent(x).name; }).join(', ') + (p.length > 3 ? ' +' + (p.length - 3) : '')) + '</span></span>' : '';
  }
  function placeChip(id) { return id ? '<span class="plc" role="link" aria-label="' + esc(ent(id).name) + ': on the map" ' + (H.on('bsa.map') ? 'data-act="page" data-id="map" data-p="' : 'data-act="ent" data-id="') + esc(id) + '">' + I('pin', 13, 'currentColor', 2) + esc(ent(id).name) + '</span>' : ''; }
  function eventsTab(n) {
    var evs = chEvents(n);
    return '<div class="rail rd">' + evs.map(function (e, i) {
      return tlRow('ev', 'goverse', e.ref.split('-')[0], e.title, rangeRef(e.ref), placeChip(e.place) + whoRow(e.participants, 5));
    }).join('') + '</div>';
  }
  var FIRSTCH = null;
  function firstCh(id) {
    if (!FIRSTCH) { FIRSTCH = {}; Object.keys(MENT).forEach(function (v) { var c = chOf(v); MENT[v].forEach(function (m) { if (!(FIRSTCH[m.e] <= c)) FIRSTCH[m.e] = c; }); }); }
    return FIRSTCH[id] || 99;
  }
  function planTab(n) {
    var p = gPlan(), c = p && p.chapters[n - 1], pts = [], seen = {};
    function vn(v) { return vOf(v); }
    ((c && c.events) || []).forEach(function (e) { var v = String(e.ref).split('-')[0]; pts.push({ n: vn(v), h: tlRow('ev' + (e.state === 'done' ? ' done' : e.state === 'current' ? ' now' : ''), 'goverse', v, e.title, rangeRef(e.ref) + (e.state === 'done' ? ' · read' : '')) }); });
    ((p && p.images && p.images.items) || []).forEach(function (t) {
      var tv = t.verseId; if (!tv || chOf(tv) !== n) return;
      pts.push({ n: vn(tv) + 0.5, h: tlRow('tr' + (t.open ? ' done' : ''), 'goverse', tv, t.open ? 'Image: ' + t.line : 'Image ' + t.n + ' · opens in the text', rangeRef(tv)) });
    });
    chapterTabs(n).filter(function (t) { return t.id === 'people'; }).forEach(function (t) { t.items.forEach(function (it) {
      var first = it.verses.slice().sort(function (a, b) { return vn(a) - vn(b); })[0], e = ent(it.entityId), pb = personBlock(it.entityId);
      if (!first || e.type !== 'person' || firstCh(it.entityId) < n) return;
      pts.push({ n: vn(first) + 0.2, h: tlRow('pe', 'ent', it.entityId, e.name, 'New face · ' + rangeRef(first), '<span class="who"><span class="mini">' + avatarOf(it.entityId, 's22') + '</span><span class="nm">' + esc((pb && pb.subtitle) || e.short || '') + '</span></span>') });
    }); });
    pts.sort(function (a, b) { return a.n - b.n; });
    var mine = G() ? gMarks(n).filter(function (g) { return g.mark.kind === 'question' && g.mark.answered; }) : [];
    var mh = mine.length ? '<div class="myans"><h4>My answers</h4>' + mine.map(function (g) { var a = g.mark.answered; return '<button data-act="goverse" data-id="' + g.verseId + '"><b>' + esc(g.mark.text) + '</b><span>' + esc(a.text || a.label || '') + ' · ' + esc(ref(g.verseId)) + '</span></button>'; }).join('') + '</div>' : '';
    return mh + '<div class="rail rd">' + (pts.length ? pts.map(function (x) { return x.h; }).join('') : '<p class="meta lmore">The plan for this chapter is coming later</p>') + '</div><button class="link-card" style="margin:6px 18px 0;width:calc(100% - 36px);justify-content:space-between" data-act="rguide">Plan for the whole book' + I('right', 18, 'var(--accent)', 2) + '</button>';
  }
  function stylesTab(n) {
    var s = styleSet(n); if (!s || !s.list.length) return '';
    return '<div class="stl">' + s.list.map(function (x, i) {
      var on = i === s.k;
      return '<button class="sty' + (on ? ' on' : '') + '" data-act="nextstyle" data-ch="' + n + '" data-id="' + x.id + '" aria-pressed="' + on + '"><img loading="lazy" decoding="async" src="' + x.image + '" alt=""><span class="t"><b>' + esc(x.name) + '</b><span>' + (on ? 'Now on the cover' : 'Show on the cover') + '</span></span><span class="ck">' + (on ? I('check', 16, 'currentColor', 2.6) : '') + '</span></button>';
    }).join('') + '</div>';
  }
  function openLayers(instant) {
    var rows = LIVE2.concat([['bsa.game', 'fgame', 'Pilate’s Deputy']], H.status('bsa.keyverses').installed ? [['bsa.keyverses', 'star', 'Key verses']] : []).map(function (x) {
      var st = H.status(x[0]), f = FMT[x[0]];
      return '<button class="lrow" data-act="lswitch" data-id="' + x[0] + '"><span class="li">' + I(x[1], 20) + '</span><span class="t"><b>' + x[2] + '</b><span>' + esc(!st.enabled && st.wanted ? 'Waiting for: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span><span class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '"></span></button>';
    }).join('');
    openSheet('<div class="pad"><div><h2>Chapter layers</h2><span class="meta">Formats on top of the text. The text itself doesn’t change.</span></div><div class="lrows">' + rows +
      '<button class="lrow" data-act="lmarks"><span class="li">' + I('ftext', 20) + '</span><span class="t"><b>Highlights in the text</b><span>Underlines and margin icons</span></span><span class="switch' + (ui.marks ? ' on' : '') + '" role="switch" aria-checked="' + ui.marks + '"></span></button></div>' +
      '<button class="link-card" style="justify-content:space-between" data-act="meet">Meeting material' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="aa">Text size and theme' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="link-card" style="justify-content:space-between" data-act="ws" data-id="shop">' + SOON2.length + ' more formats in the Workshop' + I('right', 18, 'var(--accent)', 2) + '</button></div>', { instant: instant, label: 'Layers' });
  }
  function meetData(n) {
    var m = (window.BSA_MEETING || {})['JHN.' + n]; if (!m) return null;
    var vs = ((window.BSA_KEYVERSES || {})[n] || []).map(function (k) {
      var id = 'JHN.' + n + '.' + k[0], t = VERSE[id].t, r = 'John ' + n + ':' + k[0], nx = VERSE['JHN.' + n + '.' + (k[0] + 1)];
      if (/[:,]$/.test(t) && nx) { t += ' ' + nx.t; r += '–' + (k[0] + 1); }
      return { id: id, r: r, t: t, why: k[1] };
    });
    var src = m.s.map(function (s) { var a = s.split('-'); return { id: 'JHN.' + n + '.' + a[0], r: 'John ' + n + ':' + a[0] + (a[1] ? '–' + a[1] : '') }; });
    var ev = chEvents(n).map(function (e) { return { id: e.ref.split('-')[0], ref: rangeRef(e.ref), t: e.title }; });
    return { m: m, vs: vs, src: src, ev: ev };
  }
  function meetText(n) {
    var d = meetData(n); if (!d) return '';
    return 'John ' + n + ': meeting material\n\nAbout the chapter\n' + d.m.sum + (d.m.ctx ? '\n\nHistorical context\n' + d.m.ctx + ' (' + d.m.ctxSrc + ')' : '') + '\n\nQuestions\n' + d.m.q.map(function (q, i) { return (i + 1) + '. ' + q; }).join('\n') +
      '\n\nKey verses\n' + d.vs.map(function (v) { return v.r + ' — ' + bq(v.t) + '\n' + v.why; }).join('\n') + '\n\nSources\n' + (d.ev.length ? d.ev.map(function (e) { return e.ref + ' — ' + e.t; }) : d.src.map(function (s) { return s.r; })).join('\n') +
      '\n\n(BSA editorial draft: needs review by a pastor)';
  }
  var meetCur = 0, meetBack = null;
  function meetBtn(n) { return (window.BSA_MEETING || {})['JHN.' + n] ? '<button class="link-card" style="justify-content:space-between;margin:0 16px 14px;width:auto" data-act="meet" data-ch="' + n + '"><span class="t"><b>Meeting material</b><span class="s">Questions and key verses for your group</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' : ''; }
  function openMeeting(n, y) {
    n = n || ui.ch; var d = meetData(n), h; meetCur = n;
    if (!d) { toast('The material for this chapter is still being prepared'); return; }
    function go(x) { return '<button class="link-card" data-act="mgo" data-id="' + x.id + '"><span class="t"><b>' + esc(x.r) + '</b></span>' + I('right', 16, 'var(--accent)', 2) + '</button>'; }
    function nb(k, l) { return meetData(k) ? '<button class="btn ghost" data-act="mnav" data-ch="' + k + '" style="flex:1">' + l + '</button>' : '<span style="flex:1"></span>'; }
    h = '<div class="pad"><div class="mtbar" style="position:static;padding:0">' + nb(n - 1, '‹ John ' + (n - 1)) + nb(n + 1, 'John ' + (n + 1) + ' ›') + '</div><div><h2>John ' + n + ': meeting material</h2><span class="meta">BSA editorial draft: needs review by a pastor</span></div>' +
      '<div class="sh3" style="margin:0"><b>About the chapter</b></div><p style="margin:0;font:400 15px/1.5 var(--f);color:var(--ink)">' + esc(d.m.sum) + '</p>' +
      (d.m.note ? '<p class="meta">' + esc(d.m.note) + '</p>' : '') + (d.m.ctx ? '<div class="sh3" style="margin:6px 0 0"><b>Historical context</b></div><p style="margin:0;font:400 15px/1.5 var(--f);color:var(--ink)">' + esc(d.m.ctx) + '</p><p class="meta">' + esc(d.m.ctxSrc) + '</p>' : '') +
      '<div class="sh3" style="margin:6px 0 0"><b>Questions</b></div><ol class="mtq">' + d.m.q.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>' +
      '<div class="sh3" style="margin:6px 0 0"><b>Key verses</b></div>' + d.vs.map(function (v) { return '<button class="link-card mtv" data-act="mgo" data-id="' + v.id + '"><span class="t"><b>' + v.r + '</b><span class="s">' + esc(v.t) + '</span><span class="s" style="opacity:.7">' + esc(v.why) + '</span></span></button>'; }).join('') +
      '<div class="sh3" style="margin:6px 0 0"><b>Sources</b></div>' + (d.ev.length ? '' : d.src.map(go).join('')) + d.ev.map(function (e) { return go({ id: e.id, r: e.ref + ' — ' + e.t }); }).join('') +
      '<div class="mtbar"><button class="btn" data-act="mcopy">Copy</button><button class="btn" data-act="mshare">Share</button></div></div>';
    openSheet(h, { label: 'Meeting material' });
    if (y) { var mb = document.querySelector('#layer .body'); if (mb) mb.scrollTop = y; }
  }
  function openGames() {
    var gs = H.status('bsa.game'), r = H.readCount();
    openSheet('<div class="pad"><div><h2>Games</h2><span class="meta">Games based on the events of the Gospel</span></div><div class="lrows">' +
      '<button class="lrow" data-act="fmtopen" data-id="bsa.game"><span class="li">' + I('fgame', 20) + '</span><span class="t"><b>Pilate’s Deputy</b><span>' + (gs.enabled ? 'Game · 16+' : 'This format is turned off') + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Group quiz')) + '"><span class="li">' + I('fquiz', 20) + '</span><span class="t"><b>Group quiz</b><span>Idea · coming soon</span></span></button>' +
      '<button class="lrow dim" data-act="toast" data-msg="' + esc(soonMsg('Memorize a verse')) + '"><span class="li">' + I('fmem', 20) + '</span><span class="t"><b>Memorize a verse</b><span>Idea · coming soon</span></span></button></div></div>', { label: 'Games' });
  }
  var WSCAT = [['all', 'All'], ['study', 'Study'], ['art', 'Illustrations'], ['maps', 'Maps'], ['games', 'Games'], ['audio', 'Audio'], ['make', 'Creative']];
  var PACKS = [
    { id: 'youth', name: 'Youth Group: First Meeting', by: 'Artyom, group leader', bg: '#3A5A2E', img: 'assets/home/guide.webp', items: ['bsa.research', 'bsa.map', 'bsa.dossier', 'fquiz'], desc: 'A kit for a youth group’s first meeting: a reading plan, a map, people, and a 10-minute quiz.' },
    { id: 'deep', name: 'Deeper into the Text', by: 'Maria S.', bg: '#2B3E5C', img: 'assets/home/chrono.webp', items: ['flex', 'fchrono', 'ftr', 'bsa.dossier'], desc: 'For slow readers: the original, a timeline, translations side by side, and the people of the chapter.' },
    { id: 'kids', name: 'Reading with Kids', by: 'BSA Team', off: true, bg: '#5A3A4A', img: 'assets/home/verse.webp', items: ['bsa.illustrations', 'faudio', 'fcomic'], desc: 'Illustrations, reading aloud, and comics, so the chapter sticks as a picture.' }
  ];
  var NEWW = [
    { k: 'bsa.illustrations', d: 'A picture for every chapter', ic: 'fill', name: 'Illustration Styles', by: 'BSA Team', off: true, cat: 'art', meta: '★ 4.8', dl: '1.2K' },
    { k: 'bsa.keyverses', d: 'The main verses right in the text', ic: 'star', name: 'Key verses', by: 'BSA Team', off: true, cat: 'study', meta: 'Draft' },
    { k: 'fchrono', d: 'A timeline of Gospel events', ic: 'fchrono', name: 'Timeline', by: 'Maria S.', cat: 'study', meta: '1.2K waiting' },
    { k: 'faudio', d: 'The chapter in a narrator’s voice', ic: 'faudio', name: 'Read Aloud', by: 'Daniil K.', cat: 'audio', meta: '890 waiting' },
    { k: 'bsa.map', d: 'Places and routes from the text', ic: 'fmap', name: '“Land of the Gospels” map', by: 'BSA Team', off: true, cat: 'maps', meta: '★ 4,9', dl: '2.4K' },
    { k: 'fquiz', d: 'Questions for a group meeting', ic: 'fquiz', name: 'Group quiz', by: 'Artyom, group leader', cat: 'games', meta: '410 waiting' },
    { k: 'fcards', d: 'A verse postcard in a minute', ic: 'fcards', name: 'Verse Postcards', by: 'Anya L.', cat: 'make', meta: '260 waiting' }
  ];
  function fmtIc(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0] || SOON2.filter(function (x) { return x[0] === k; })[0]; return k === 'bsa.game' ? 'fgame' : !l ? 'plus' : l[0].indexOf('bsa.') === 0 ? l[1] : l[0]; }
  function fmtName(k) { var l = LIVE2.filter(function (x) { return x[0] === k; })[0]; if (l) return l[2]; var s = SOON2.filter(function (x) { return x[0] === k; })[0]; return s ? s[1] : k; }
  function newRow(x) {
    var live = x.k.indexOf('bsa.') === 0, added = live && H.status(x.k).wanted;
    return '<div class="wit"' + (live ? ' role="button" tabindex="0" data-act="fmtopen" data-id="' + x.k + '"' : ' role="button" tabindex="0" data-act="toast" data-msg="' + esc(soonMsg(x.name)) + '"') + '><span class="li">' + I(x.ic, 21) + '</span><span class="t"><b>' + (x.off ? esc(x.name.replace(/\s+\S+$/, '')) + ' <span class="nw">' + esc(x.name.split(/\s+/).pop()) + '<span class="shield" title="Official format">' + I('shield', 14, 'var(--lime)', 2) + '</span></span>' : esc(x.name)) + '</b><span class="d">' + esc(x.d || '') + '</span><span>' + esc(x.by + ' · ' + x.meta) + '</span></span>' +
      (live ? (added ? '<span class="inst">' + I('check', 15, 'currentColor', 2.6) + 'Installed</span>' : '<button class="add" data-act="lswitch2" data-id="' + x.k + '">Add</button>') : '<button class="soonb" data-act="toast" data-msg="' + esc(soonMsg(x.name)) + '">Soon</button>') + '</div>';
  }
  function wsShop() {
    var cat = ui.wsCat || 'all', list = NEWW.filter(function (x) { return cat === 'all' || x.cat === cat; });
    var live = list.filter(function (x) { return x.k.indexOf('bsa.') === 0; }), soon = list.filter(function (x) { return x.k.indexOf('bsa.') !== 0; });
    var feat = cat === 'all' || cat === 'games' ? '<button class="wfeat" data-act="fmtopen" data-id="bsa.game"><img src="formats/game/assets/cover.webp" alt="" loading="lazy"><span class="sh"></span><span class="t"><span class="k">Editors’ choice · 16+</span><b>Pilate’s Deputy</b><span class="s">Caesarea, AD 29. Every decision has a price</span></span><span class="cta">Play' + I('right', 16, 'currentColor', 2.4) + '</span></button>' : '';
    return '<div class="chips3" role="tablist" aria-label="Categories">' + WSCAT.map(function (c) { return '<button role="tab" class="' + (cat === c[0] ? 'on' : '') + '" data-act="wscat" data-id="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' + feat +
      '<div class="sh3"><b>Collections</b><span>From leaders and the team</span></div><div class="packs3">' + PACKS.map(function (p) {
        return '<button class="pack3" style="--pbg:' + p.bg + '" data-act="page" data-id="pack" data-p="' + p.id + '">' + (p.img ? '<img class="pim" src="' + p.img + '" alt="" loading="lazy">' : '') + '<span class="psh"></span><span class="ics">' + p.items.slice(0, 4).map(function (k) { return '<i>' + I(fmtIc(k), 17) + '</i>'; }).join('') + '</span><b>' + esc(p.name) + '</b><span>' + esc(p.by) + ' · ' + p.items.length + ' ' + plural(p.items.length, 'format', 'formats', 'formats') + '</span></button>';
      }).join('') + '</div>' +
      (live.length ? '<div class="sh3"><b>Available now</b><span>' + live.length + '</span></div><div class="wlist">' + live.map(newRow).join('') + '</div>' : '') +
      (soon.length ? '<div class="sh3"><b>Soon</b><span>Readers are waiting for these</span></div><div class="wlist soon">' + soon.map(newRow).join('') + '</div>' : '') +
      (!live.length && !soon.length ? '<div class="empty" style="padding:18px">Nothing in this category yet</div>' : '') +
      '<div class="wauth"><button class="author3 main" data-act="page" data-id="author"><span class="li">' + I('plus', 26, 'currentColor', 2.2) + '</span><span class="t"><b>Become a creator</b><span>Make your own format for BSA and share it with readers</span></span>' + I('right', 22, 'var(--ink)', 2.2) + '</button>' +
      '<button class="author3 qr" data-act="toast" data-msg="In the full version: adding a format by QR code."><span class="li">' + I('qr', 26, 'currentColor', 2) + '</span><span class="t"><b>Add by QR code</b><span>A format from a group leader or a friend</span></span>' + I('right', 22, 'var(--accent)', 2.2) + '</button></div>';
  }
  function pagePack(id) {
    var p = PACKS.filter(function (x) { return x.id === id; })[0]; if (!p) return titled('Collection', '');
    var rows = p.items.map(function (k) { var live = k.indexOf('bsa.') === 0, st = live ? H.status(k) : null; return '<div class="wit"><span class="li">' + I(fmtIc(k), 21) + '</span><span class="t"><b>' + esc(fmtName(k)) + '</b><span>' + (live ? (st.wanted ? 'Added' : 'Official format') : 'Idea · coming soon') + '</span></span>' + (live ? (st.wanted ? I('check', 18, 'var(--lime)', 2.4) : '') : '') + '</div>'; }).join('');
    var avail = p.items.filter(function (k) { return k.indexOf('bsa.') === 0; }), onN = avail.filter(function (k) { return H.status(k).wanted; }).length, soonN = p.items.length - avail.length;
    return shell('<div class="pkhead" style="--pbg:' + p.bg + '">' + (p.img ? '<img class="pim" src="' + p.img + '" alt="">' : '') + '<span class="psh"></span><span class="ics">' + p.items.map(function (k) { return '<i>' + I(fmtIc(k), 22) + '</i>'; }).join('') + '</span><span class="mono">Collection · ' + esc(p.by) + '</span><h1>' + esc(p.name) + '</h1><p>' + esc(p.desc) + '</p></div><div class="wlist" style="margin-top:6px">' + rows + '</div><p class="meta" style="margin:14px 20px">Ideas marked “soon” will switch on by themselves when they arrive in the Workshop.</p>',
      { fix: (onN < avail.length ? '<button class="btn w" data-act="packadd" data-id="' + p.id + '">Add ' + (avail.length - onN) + ' ' + plural(avail.length - onN, 'format', 'formats', 'formats') + '</button>' : '<div class="pkdone">' + I('check', 18, 'currentColor', 2.4) + 'Everything available is added</div>') });
  }
  function pageAuthor() {
    return shell('<div class="pkhead" style="background:linear-gradient(160deg,color-mix(in srgb,var(--lime) 22%,var(--surface)),var(--ground) 92%)"><span class="ics"><i>' + I('plus', 22) + '</i></span><span class="mono">Workshop · for creators</span><h1>Become a creator</h1><p>A format is data and logic on top of the text: maps, games, illustrations, plans. A format never changes the text of Scripture.</p></div>' +
      '<ol class="steps3"><li><b>Idea</b><span>Describe the format and who needs it.</span></li><li><b>Package</b><span>Build it to the format contract: zones, verse anchors, data.</span></li><li><b>Review</b><span>The team checks the text and sources and adds a trust badge.</span></li><li><b>Release</b><span>The format appears in the catalog, and people add it to collections.</span></li></ol>',
      { fix: '<button class="btn w" data-act="toast" data-msg="In the full version: a creator dashboard.">Apply</button>' });
  }
  function fmtFind(q) {
    var all = LIVE2.map(function (x) { return [x[0], x[1], x[2], 'Official format']; }).concat([['bsa.game', 'fgame', 'Pilate’s Deputy', 'Game · 16+']]).concat(SOON2.map(function (x) { return [x[0], x[0], x[1], 'Idea · coming soon']; }))
      .concat(PACKS.map(function (p) { return ['pack:' + p.id, 'fws', p.name, 'Collection · ' + p.by]; }));
    return all.filter(function (x) { return x[2].toLowerCase().indexOf(q) >= 0; }).slice(0, 6).map(function (x) {
      var act = x[0].indexOf('pack:') === 0 ? 'data-act="page" data-id="pack" data-p="' + x[0].slice(5) + '"' : x[0].indexOf('bsa.') === 0 ? 'data-act="fmtopen" data-id="' + x[0] + '"' : 'data-act="toast" data-msg="' + esc(soonMsg(x[2])) + '"';
      return '<button class="erow" ' + act + '><span class="evi">' + I(x[1], 20) + '</span><span class="t"><b>' + esc(x[2]) + '</b><span>' + esc(x[3]) + '</span></span></button>';
    });
  }
  function profMine() {
    var mine = LIVE2.filter(function (x) { return H.status(x[0]).wanted; });
    return '<div class="sec-h">My formats <button data-act="ws" data-id="mine">All</button></div><div class="flow3 pm"><div class="grid">' + mine.map(function (x) { return '<button class="ap" data-act="fmtopen" data-id="' + x[0] + '"><i>' + I(x[1], 23) + '</i><span>' + (SOFT[x[2]] || x[2]) + '</span></button>'; }).join('') +
      '</div></div>' +
      '<div class="sec-h">My collections</div><button class="card" style="width:calc(100% - 32px)" data-act="ws" data-id="shop"><span class="thumb" style="background:var(--surface-2)">' + I('fws', 24) + '</span><span class="t"><b style="font:700 15px var(--f)">No collections yet</b><span class="meta">Ready-made sets of formats from leaders</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<div class="sec-h">Creators</div><div class="auths">' + [['B', 'BSA Team', 'var(--lime)', 'var(--ground)'], ['M', 'Maria S.', '#2B3E5C', 'var(--ink)'], ['A', 'Artyom, group leader', '#3A5A2E', 'var(--ink)']].map(function (a) { return '<span><i style="background:' + a[2] + ';color:' + a[3] + '">' + a[0] + '</i>' + a[1] + '</span>'; }).join('') + '</div>';
  }
  var onb = 0, obCard = '', obPend = [], obT = [];
  var OB_FMT = [['bsa.map', 'Map'], ['bsa.dossier', 'Characters'], ['bsa.research', 'Guide'], ['bsa.illustrations', 'Illus&shy;trations'], ['bsa.game', 'Games']];
  var OB = [
    ['Add <br>formats', 'You add formats in the Workshop. The Bible text never changes.', 'Next'],
    ['Tap <br>the text', 'Underlined words and buttons open formats.', 'Start reading']
  ];
  var OB_CARD = {
    jesus: ['bsa.dossier', 'Jesus Christ', 'Weary from His journey, He sat down by the well (4:6)'],
    woman: ['bsa.dossier', 'The Samaritan woman', 'Came to the well to draw water (4:7)'],
    place: ['bsa.map', 'Samaria', 'The road from Judea to Galilee ran through it (4:3–4)'],
    ask: ['bsa.research', 'Why did this request surprise the woman?', 'The Guide answers with references to its sources'],
    ill: ['bsa.illustrations', 'Illustration for chapter 4', 'The style changes right on the picture'],
    game: ['bsa.game', 'Pilate’s Deputy', 'A game inspired by the story · 16+']
  };
  function obSel() { return ui.onbSel || OB_FMT.map(function (x) { return x[0]; }).filter(function (f) { return H.status(f).wanted; }); }
  function obOn(f) { return obSel().indexOf(f) >= 0 && obPend.indexOf(f) < 0; }
  function obStop() { obT.forEach(clearTimeout); obT = []; obPend = []; }
  function obReset() { obStop(); onb = 0; obCard = ''; ui.onbSel = null; }
  function obLater(ms, fn) { obT.push(setTimeout(function () { if (app.querySelector('.onb:not(.ob-ghost)')) fn(); }, ms)); }
  function obFinger(el) {
    var d = app.querySelector('.onb:not(.ob-ghost)'); if (!d || !el) return;
    var r = el.getBoundingClientRect(), a = d.getBoundingClientRect(), k = a.width / d.offsetWidth || 1, f = document.createElement('i');
    f.className = 'ob-finger'; f.setAttribute('aria-hidden', 'true'); f.style.left = (r.left + r.width / 2 - a.left) / k + 'px'; f.style.top = (r.top + r.height / 2 - a.top) / k + 'px';
    d.appendChild(f); setTimeout(function () { f.remove(); }, 700);
  }
  function obBuild(d) {
    var st = styleSet(4), pic = st && st.list.length ? (st.list.filter(function (s) { return s.id === 'anime'; })[0] || st.list[0]).image : 'assets/ill/jhn4-anime.webp';
    var w = function (k, cls, text) { return '<button class="ob-w ' + cls + '" data-act="onbtap" data-id="' + k + '">' + text + '</button>'; };
    var v = esc(VERSE['JHN.4.7'].t).replace('woman', w('woman', 'per', 'woman')).replace('Samaritan', w('place', 'pl', 'Samaritan')).replace('Jesus', w('jesus', 'per', 'Jesus'));
    d.innerHTML = '<div class="ob-top"><img class="ob-logo" src="assets/brand/logo-mark.webp" alt="BSA"><ol class="ob-dots" aria-hidden="true"><li></li><li></li></ol><button class="ob-skip" data-act="onb" data-id="skip">Skip</button></div>' +
      '<div class="ob-stage"><button class="ob-art" data-act="onbtap" data-id="ill" aria-label="Illustration for chapter 4"><img src="' + pic + '" alt=""></button>' +
      '<div class="ob-verse"><span class="ob-eye">Gospel of John · chapter 4</span><p><sup>4:7</sup>' + v + '<button class="ob-qm" data-act="onbtap" data-id="ask" aria-label="Question about the verse">?</button></p>' +
      '<button class="ob-game" data-act="onbtap" data-id="game">' + I('game', 18, 'currentColor', 2) + 'Play the story</button></div>' +
      '<div class="ob-under"><div class="ob-fmts" role="group" aria-label="Formats">' + OB_FMT.map(function (x) { return '<button role="switch" data-act="onbsel" data-id="' + x[0] + '"><span class="ob-ic">' + fthumb(x[0]) + '</span><span class="ob-nm">' + x[1] + '</span><i class="ob-sw" aria-hidden="true"></i></button>'; }).join('') + '</div>' +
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
    if (none) { card.dataset.k = ''; card.textContent = 'Formats are off, so only the text remains. You can turn them on in the Workshop.'; }
    card.classList.toggle('none', none); card.classList.toggle('show', !!show || none);
    var h = d.querySelector('.ob-foot h1'), go = d.querySelector('.ob-go');
    if (go.dataset.id !== (onb ? 'done' : 'next')) {
      h.innerHTML = s[0]; d.querySelector('.ob-foot p').textContent = s[1]; go.textContent = s[2]; go.dataset.id = onb ? 'done' : 'next';
      var wrap = h.parentNode; wrap.classList.remove('ob-in'); void wrap.offsetWidth; wrap.classList.add('ob-in');
    }
    d.setAttribute('aria-label', 'Getting to know BSA, screen ' + (onb + 1) + ' of 2');
  }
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
  function obToggle(id) {
    var sel = obSel().slice(), k = sel.indexOf(id), was = obPend.indexOf(id) >= 0;
    obStop();
    if (!was) { if (k >= 0) sel.splice(k, 1); else sel.push(id); }
    ui.onbSel = sel; showOnboarding();
  }
  function obTap(k) { obStop(); obCard = k; showOnboarding(); }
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
  var VITRINE = [
    { id: 'styles', name: 'Illustration Styles', desc: 'One chapter scene in four worlds', long: 'Every chapter gets an illustrated cover. The style changes right on it: Cyber Antiquity, Anime, Dinotopia, or Cube World.', by: 'BSA Team', off: true, rating: '4.8', votes: 210, dl: '1.2K', fid: 'bsa.illustrations' },
    { id: 'chrono', name: 'Timeline', desc: 'Gospel events on one line', long: 'The events of the four Gospels on a single timeline: what came first, what came later, and where.', by: 'Maria S.', rating: '4,6', votes: 48, dl: '340', icon: 'line', bg: 'linear-gradient(135deg,#2B3E5C,#1E2A2F)' },
    { id: 'audio', name: 'Read Aloud', desc: 'The chapter read aloud, with the text highlighted', long: 'A voice reads the chapter, and the text is highlighted along the way.', by: 'Daniil K.', rating: '4,7', votes: 96, dl: '890', icon: 'wave', bg: 'linear-gradient(135deg,#4A2F55,#1E2A2F)' }
  ];
  var vOpen = null;
  function split4() { return '<span class="split">' + ['anime', 'cube', 'lowpoly', 'dino'].map(function (k) { return '<img loading="lazy" decoding="async" src="assets/ill/jhn4-' + k + '.webp" alt="">'; }).join('') + '</span>'; }
  function vmeta(x) { return '<span class="vmeta"><span class="by"><span class="b' + (x.off ? '' : ' c') + '">' + (x.off ? 'B' : '') + '</span>' + esc(x.by) + '</span><span>' + starIc(12) + x.rating + '</span><span>' + I('dl', 12, 'var(--muted)', 2.2) + x.dl + '</span><span class="exm">Example</span></span>'; }
  function renderWorkshop() {
    var h = '<div class="screen"><div class="scroll"><h1 class="ptitle">Workshop</h1><button class="wsearch" data-act="search">' + I('search', 17, 'currentColor', 2) + 'Formats, creators, collections</button><div class="seg" role="tablist"><button role="tab" class="' + (ui.wsTab === 'mine' ? 'on' : '') + '" data-act="ws" data-id="mine">My formats</button><button role="tab" class="' + (ui.wsTab === 'shop' ? 'on' : '') + '" data-act="ws" data-id="shop">Catalog</button></div>';
    if (ui.wsTab === 'mine') {
      var kvIn = H.status('bsa.keyverses').installed;
      h += '<p class="meta wcnt">' + 'On ' + OFFICIAL.concat(kvIn ? ['bsa.keyverses'] : []).filter(function (f) { return H.status(f).wanted; }).length + ' · in the catalog ' + (LIVE2.length + SOON2.length + 1) + '</p><ul class="list">' + OFFICIAL.concat(kvIn ? ['bsa.keyverses'] : []).sort(function (a, b) { return (a === 'bsa.game') - (b === 'bsa.game'); }).map(function (fid) {
        var st = H.status(fid), f = FMT[fid];
        var blocked = !st.enabled && st.wanted;
        return (fid === 'bsa.game' ? '<li class="lsub">Games</li>' : '') + '<li><div class="frow"><button style="display:contents;text-align:left" data-act="page" data-id="format" data-p="' + fid + '"><span class="thumb">' + fthumb(fid) + '</span><span class="t"><b>' + f.name + '</b><span class="s">' + esc(blocked ? 'Waiting for: ' + (st.blockedBy || []).map(function (b) { return b.label; }).join(', ') : f.sub()) + '</span></span></button><button class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '" aria-label="' + f.name + '" data-act="fswitch" data-id="' + fid + '"></button></div></li>';
      }).join('') + '</ul>';
    } else h += wsShop();
    return h + '<div class="pad-nav"></div></div></div>';
  }
  var delArm = null;
  function fToggle(fid) { var on = !H.status(fid).wanted; setFormat(fid, on); toast((on ? 'On: ' : 'Off: ') + FMT[fid].name); }
  function setFormat(fid, on) {
    try {
      if (!on) BSA.setEnabled(fid, false);
      else {
        if (!H.status(fid).installed) BSA.setInstalled(fid, true); ((H.man(fid) || {}).requires || []).forEach(function (d) { if (!H.status(d).wanted) BSA.setEnabled(d, true); }); BSA.setEnabled(fid, true); }
    } catch (x) { toast(x.message || String(x)); }
  }
  function renderProfile() {
    var libs = [['research', 'Facts', BSA.discoveries.list('bsa.research', 'fact').length, OWL(26)], ['illustrations', 'Illustrations', H.readCount(), '<img loading="lazy" decoding="async" src="assets/ill/jhn4-anime.webp" alt="">'],
      ['map', 'Places', Object.keys(ENT.entities).filter(function (k) { return ENT.entities[k].type === 'place'; }).length, '<img loading="lazy" decoding="async" src="assets/map/flat/place-samaria.webp" alt="">'],
      ['dossier', 'Characters', Object.keys(ENT.entities).filter(function (k) { return ENT.entities[k].type === 'person'; }).length, '<img loading="lazy" decoding="async" src="assets/chars/jesus-christ.webp" alt="" style="background:#1F555B">']];
    var path = ''; for (var i = 1; i <= LAST; i++) path += '<span style="height:8px;border-radius:4px;background:' + (H.isRead(i) ? 'var(--ink)' : i === ui.ch ? 'var(--lime)' : 'var(--track)') + '"></span>';
    var h = '<div class="screen"><div class="scroll"><h1 class="ptitle">Profile</h1>' +
      '<section class="jcard" aria-label="Path through the book">' + '<div style="display:flex;justify-content:space-between;align-items:flex-end"><span style="display:flex;flex-direction:column;gap:4px"><span class="mono">The Gospel of John</span><b style="font:900 34px/1 var(--f)">' + H.readCount() + ' <span class="meta" style="font-size:16px">of ' + LAST + ' ' + plural(LAST, 'chapters', 'chapters', 'chapters') + '</span></b></span><span class="ach plus" style="position:static;animation:none;box-shadow:none;border:0;background:rgba(184,224,38,.14);height:36px;padding:0 12px;border-radius:18px;color:var(--lime);font:900 15px var(--f);display:flex;align-items:center;gap:5px">' + starIc(15, 'var(--lime)') + H.sparks() + '</span></div><div style="display:grid;grid-template-columns:repeat(21,minmax(0,1fr));gap:3px">' + path + '</div>' + '</section>' +
      profMine() +
      '<div class="sec-h">Discoveries</div><ul class="list" style="margin-top:0">' + libs.map(function (l) { return '<li><button class="frow" style="padding:12px 14px" data-act="page" data-id="' + l[0] + '"><span class="thumb" style="width:40px;height:40px;border-radius:12px">' + l[3] + '</span><b style="flex:1;font:700 15px var(--f)">' + l[1] + '</b><span class="meta">' + (l[0] === 'map' || l[0] === 'dossier' ? 'in the catalog ' : '') + l[2] + '</span>' + I('right', 18, 'var(--accent)', 2) + '</button></li>'; }).join('') + '</ul>' +
      '<div class="sec-h">Settings</div>' +
      '<button class="setrow" data-act="aa">Text, theme, and map' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="setrow" data-act="lang">Language<span class="setval">' + langName() + I('right', 18, 'var(--accent)', 2) + '</span></button>' +
      '<button class="setrow" data-act="ws" data-id="mine">My formats' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="setrow" data-act="showmode">Demo mode<span class="switch' + (ui.show ? ' on' : '') + '" role="switch" aria-checked="' + ui.show + '"></span></button>' +
      '<button class="setrow" data-act="howto">How to use BSA' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="setrow" data-act="about">About the app' + I('right', 18, 'var(--accent)', 2) + '</button>' +
      '<button class="setrow" data-act="demo" data-id="resetc" style="color:' + (rstArm ? 'var(--ink)' : 'var(--meta)') + '">' + (rstArm ? 'Reset for sure? Tap again' : 'Start over') + '</button>';
    return h + '<div class="pad-nav"></div></div></div>';
  }
  function shell(body, opt) {
    opt = opt || {};
    return '<div class="screen"><div class="scroll">' + body + '<div class="pad-nav"></div></div><div class="ptop"><button class="glass" data-act="back" aria-label="Back">' + I('left', 20, 'currentColor', 2) + '</button><span class="ptt"></span>' + (opt.right || '') + '</div>' + (opt.fix ? '<div class="fixbtn">' + opt.fix + '</div>' : '') + '</div>';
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
    return titled('Page', '');
  }
  var ADDS = {
    'bsa.keyverses': [['star', 'Key verses in the text', 'A lime bar on the left and a label by the main verses of each chapter'], ['doc', 'Why it’s a key verse', 'Tap the label for a one-line explanation'], ['shield', 'Draft', 'BSA editorial draft: needs review by a pastor'], ['lock', 'What data it uses', 'Only the chapter text. It sends and collects nothing']],
    'bsa.illustrations': [['image', 'Chapter cover', 'A vertical illustration before the text of each chapter'], ['style', 'Five styles', 'Cyber Antiquity, Anime, Dinotopia, Cube World'], ['book', 'Collection', 'Illustrations of the chapters you’ve read are collected in your profile']],
    'bsa.map': [['pin', 'Places in the text', 'Underlined places open a preview and the map'], ['route', 'Routes', 'A path icon in the margin: where they came from and where they went'], ['map', 'Map', 'The land of the Gospels with its events and the people in them']],
    'bsa.dossier': [['person', 'People in the text', 'Underlined names open a preview'], ['group', 'Connections', 'Family, allies, opponents, encounters: only from Scripture'], ['book', 'Full profile', 'Everything about each person in one place']],
    'bsa.research': [['q', 'Questions in the margin', 'A “?” icon at difficult places in the text'], ['doc', 'Sources', 'Every answer refers to Scripture and history'], ['star', 'Fact collections', 'Facts about places and peoples, and Sparks for discoveries']],
    'bsa.game': [['game', 'Game mode', 'Decisions and their consequences, set among the events of the Gospel'], ['book', 'Saves by chapter', 'You can return to any chapter'], ['book', 'Tip: read the whole book first', 'You can play right away; it’s better after John 21']]
  };
  var REV = { _: ['Alina', 'I like that everything is right beside the text and doesn’t pull me out of the chapter.'], 'bsa.illustrations': ['Alina', 'My little brother opened a chapter just to look at the picture. Then he read it to the end.'], 'bsa.map': ['Oleg', 'I finally understood where Sychar is and why the road went through Samaria. The map opens straight from the verse.'], 'bsa.dossier': ['Irina', 'I tapped a name and saw at once who it is and who they’re connected to. A real help for our group.'], 'bsa.research': ['Timur', 'The 21-day plan keeps me in rhythm, and the questions after each chapter work well at our meetings.'], 'bsa.game': ['Denis', 'At first I thought it was just cards, but the decisions catch up with you. It made me want to reread chapter 18.'] };
  function pageFormat(fid) {
    var f = FMT[fid], st = H.status(fid), m = H.man(fid) || {};
    var cover = fid === 'bsa.illustrations' ? split4() : fid === 'bsa.research' ? '<span class="fmasc"><img class="bg" src="assets/home/guide.webp" alt="">' + MPEEK('hello') + '</span>' : (f.cover || f.thumb) ? '<img src="' + (f.cover || f.thumb) + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '<span style="position:absolute;inset:0;background:linear-gradient(135deg,#2B3A41,#19252A);display:flex;align-items:center;justify-content:center">' + (f.icon === 'owl' ? OWL(120) : I(f.icon, 96, '#F2F6F8', 1.4)) + '</span>';
    var nw = (NEWW.filter(function (x) { return x.k === fid; })[0] || {}), rm = /★ ([\d.]+)/.exec(nw.meta || ''), rate = rm ? rm[1] : '4.8', dl = nw.dl || '1.2K';
    var stRow = '<div class="fstate"><span class="t"><b>' + (st.wanted ? (st.enabled ? 'Format is on' : 'On, waiting for its conditions') : st.installed ? 'This format is turned off' : 'Not added') + '</b><span>' + (st.wanted ? 'Works in the reader and on the home screen' : 'Turn it on to see it in the reader') + '</span></span><button class="switch' + (st.wanted ? ' on' : '') + '" role="switch" aria-checked="' + !!st.wanted + '" aria-label="' + esc(f.name) + '" data-act="fswitch" data-id="' + fid + '"></button></div>';
    var body = '<div class="fcov">' + cover + '<span class="grad"></span></div><div class="fbody"><h1>' + esc(f.name) + '</h1>' + vmeta({ off: true, by: 'BSA Team', rating: rate, dl: dl }) + stRow +
      '<p class="desc">' + esc(f.sub()) + '.</p>' + ((m.requires || []).length ? '<p class="meta">Works together with: ' + m.requires.map(function (r) { return FMT[r] ? FMT[r].name : r; }).join(', ') + '</p>' : '') +
      '<h2 style="margin:6px 0 0;font:700 17px var(--f)">What it adds to the app</h2>' + (ADDS[fid] || []).map(function (a) { return '<div class="adds"><span class="i">' + I(a[0], 20, 'var(--ink)', 1.7) + '</span><span class="t"><b>' + a[1] + '</b><span>' + a[2] + '</span></span></div>'; }).join('');
    if (fid === 'bsa.illustrations' && st.enabled) { var b = ill(ui.ch) || {}; body += '<h2 style="margin:6px 0 0;font:700 17px var(--f)">Style</h2><div class="radio" style="grid-auto-flow:row;grid-template-columns:1fr 1fr;height:auto">' + (b.styles || []).map(function (s) { return '<button style="height:40px" class="' + (s.id === b.styleId ? 'on' : '') + '" data-act="setstyle" data-id="' + s.id + '">' + esc(s.name) + '</button>'; }).join('') + '</div>'; }
    body += '<div class="sec-h" style="margin:10px 0 0">Reviews · sample<a href="#" data-act="toast" data-msg="In the full version: reviews of formats.">All ›</a></div><div style="display:flex;align-items:center;gap:14px"><b style="font:900 40px/1 var(--f)">' + rate + '</b><span style="display:flex;flex-direction:column;gap:4px"><span>' + [1, 1, 1, 1, 1].map(function () { return starIc(15); }).join('') + '</span><span class="meta">Reader ratings · sample</span></span></div>' +
      '<div class="review"><b style="font:700 14px var(--f)">' + esc((REV[fid] || REV._)[0]) + ' ' + [1, 1, 1, 1, 1].map(function () { return starIc(11); }).join('') + '</b><p>' + esc((REV[fid] || REV._)[1]) + '</p></div><div style="height:90px"></div></div>';
    var fix = (st.enabled && LIVE2.some(function (x) { return x[0] === fid; }) ? '<button class="btn w" data-act="fmtlib" data-id="' + fid + '">Open</button>' : '') + (fid === 'bsa.keyverses' && st.enabled ? '<button class="btn w" data-act="kvgo">See it in the chapter</button>' : '') + (st.wanted ? (fid === 'bsa.game' ? '<button class="btn w" data-act="fmtopen" data-id="bsa.game">Play</button>' : '') : '<button class="btn w" data-act="fswitch" data-id="' + fid + '">' + (st.installed ? 'Turn on' : 'Add') + '</button>') + (fid === 'bsa.keyverses' && st.installed ? '<button class="btn w ghost" data-act="fdel" data-id="' + fid + '">' + (delArm === fid ? 'Tap again to remove' : 'Remove format') + '</button>' : '');
    return shell(body, { fix: fix });
  }
  function pageVitrine(id) { var x = VITRINE.filter(function (v) { return v.id === id; })[0]; if (x.fid) return pageFormat(x.fid); return shell('<div class="fcov"><span style="position:absolute;inset:0;background:' + x.bg + ';display:flex;align-items:center;justify-content:center">' + I(x.icon, 96, '#F2F6F8', 1.4) + '</span><span class="grad"></span></div><div class="fbody"><h1>' + esc(x.name) + '</h1>' + vmeta(x) + '<p class="desc">' + esc(x.long) + '</p><p class="meta">A format idea from the community. It will appear in the open Workshop.</p></div>', { fix: '<button class="btn w" data-act="toast" data-msg="In the full version: formats from the community.">Add</button>' }); }
  var GEO = { 'Jerusalem': [35.23, 31.78], 'Nazareth': [35.30, 32.70], 'Cana': [35.34, 32.75], 'Capernaum': [35.57, 32.88], 'Bethsaida': [35.63, 32.91], 'Tiberias': [35.53, 32.79], 'Galilee': [35.38, 32.85], 'Samaria': [35.20, 32.25], 'Sychar': [35.29, 32.21], 'Judea': [35.05, 31.55], 'Bethany': [35.26, 31.77], 'Ephraim': [35.31, 31.95], 'Aenon': [35.53, 32.40], 'Jordan': [35.56, 32.30], 'Gerizim': [35.27, 32.20], 'Sea of Galilee': [35.59, 32.82], 'The well': [35.285, 32.205] };
  function geo(id) { var e = ent(id), n = e.name || ''; if (GEO[n]) return GEO[n]; for (var k in GEO) if (n.indexOf(k) === 0 || (e.aka || []).indexOf(k) >= 0) return GEO[k]; return null; }
  function mapSvg(o) {
    var W = 390, Hh = o.h || 480;
    function P(ll) { return [(ll[0] - 34.75) / (35.9 - 34.75) * W, (33.05 - ll[1]) / (33.05 - 31.35) * Hh]; }
    var coast = [[34.95, 33.05], [34.92, 32.9], [34.88, 32.5], [34.78, 32.1], [34.65, 31.75], [34.55, 31.35]].map(function (p) { return P(p).join(','); }).join(' ');
    var lake = P([35.59, 32.82]), dead = P([35.5, 31.5]);
    var s = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" width="100%" height="' + Hh + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map diagram" style="position:absolute;inset:0"><rect width="' + W + '" height="' + Hh + '" fill="#1B4D63"/><polygon points="' + coast + ' ' + W + ',' + Hh + ' ' + W + ',0" fill="#3A4B33"/>' +
      '<ellipse cx="' + lake[0] + '" cy="' + lake[1] + '" rx="12" ry="22" fill="#2F7AA0"/><ellipse cx="' + dead[0] + '" cy="' + dead[1] + '" rx="11" ry="40" fill="#2F7AA0"/><path d="M' + lake[0] + ' ' + (lake[1] + 22) + ' C' + (lake[0] - 8) + ' ' + (lake[1] + 100) + ',' + (dead[0] + 10) + ' ' + (dead[1] - 120) + ',' + dead[0] + ' ' + (dead[1] - 40) + '" fill="none" stroke="#2F7AA0" stroke-width="3"/>';
    ['Galilee', 'Samaria', 'Judea'].forEach(function (n) { var p = P(GEO[n]); s += '<text x="' + (p[0] - 30) + '" y="' + p[1] + '" font-family="Roboto" font-weight="700" font-size="12" letter-spacing="1" fill="#F2F6F8" opacity=".6">' + n.toUpperCase() + '</text>'; });
    if (o.route) { var pts = o.route.map(geo).filter(Boolean).map(P); if (pts.length > 1) { var d = 'M' + pts[0].join(' '); for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i]; d += ' Q' + ((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.15) + ' ' + ((a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.15) + ' ' + b.join(' '); } s += '<path d="' + d + '" fill="none" stroke="#5FC2C9" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round"/>'; pts.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === pts.length - 1 ? 9 : 7) + '" fill="' + (i === pts.length - 1 ? '#5FC2C9' : '#F2F6F8') + '" stroke="#19252A" stroke-width="3"/>'; }); } }
    (o.pins || []).forEach(function (pn) { var p = P(pn.ll), on = pn.on; s += '<g data-act="' + pn.act + '" data-id="' + esc(pn.id) + '" style="cursor:pointer"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="transparent"/>' + (pn.event ? '<rect x="' + (p[0] - 8) + '" y="' + (p[1] - 8) + '" width="16" height="16" rx="5" transform="rotate(45 ' + p[0] + ' ' + p[1] + ')" fill="' + (on ? '#B8E026' : '#F2F6F8') + '" stroke="#19252A" stroke-width="2"/>' : '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (on ? 8 : 5.5) + '" fill="' + (on ? '#B8E026' : '#F2F6F8') + '" stroke="#19252A" stroke-width="2"/>') + (pn.label ? '<text x="' + (p[0] + 11) + '" y="' + (p[1] + 4) + '" font-family="Roboto" font-weight="700" font-size="11" fill="#F2F6F8" style="paint-order:stroke" stroke="#19252A" stroke-width="3">' + esc(pn.label) + '</text>' : '') + '</g>';
      if (on && pn.ring && pn.ring.length) { var show = pn.ring.slice(0, 3), extra = pn.ring.length - show.length, k = show.length + (extra > 0 ? 1 : 0); for (var j = 0; j < k; j++) { var an = -Math.PI / 2 + j * 2 * Math.PI / k, cx = p[0] + 40 * Math.cos(an), cy = p[1] + 40 * Math.sin(an), pid = show[j], b2 = pid ? personBlock(pid) : null; s += '<g' + (pid ? ' data-act="ent" data-id="' + esc(pid) + '"' : '') + '>' + (b2 && b2.avatar ? '<clipPath id="c' + j + '"><circle cx="' + cx + '" cy="' + cy + '" r="15"/></clipPath><image href="' + b2.avatar + '" x="' + (cx - 15) + '" y="' + (cy - 15) + '" width="30" height="30" clip-path="url(#c' + j + ')"/><circle cx="' + cx + '" cy="' + cy + '" r="15" fill="none" stroke="#B8E026" stroke-width="2"/>' : '<circle cx="' + cx + '" cy="' + cy + '" r="15" fill="#2B3A41" stroke="#B8E026" stroke-width="2"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-family="Roboto" font-weight="800" font-size="10.5" fill="#F2F6F8">' + (pid ? esc(initials(ent(pid).name)) : '+' + extra) + '</text>') + '</g>'; } } });
    return s + '</svg>';
  }
  var mapCam = null;
  function mapKey(src) { var m = /[?&]((?:place|route)=[^&]*)/.exec(src || ''); return m ? decodeURIComponent(m[1]) : ''; }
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
  var MAP_PALS = [['color', 'Color'], ['graphite', 'Dark'], ['parchment', 'Light']];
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
    mapHost.innerHTML = '<iframe class="mapfull" title="Map of the Gospels" allow="fullscreen"></iframe><div class="mapground" aria-hidden="true"><i class="mapposter"><img alt="" draggable="false" src="' + MAP_POSTER + '"></i><b></b></div>';
    app.parentNode.insertBefore(mapHost, app);
    window.addEventListener('resize', mapFit);
  }
  function mapLoad(src, prewarm) {
    var fr = mapHost.firstElementChild;
    fr.setAttribute('src', src + (src.indexOf('?') < 0 ? '?' : '&') + 'inapp=1&mv=20&pal=' + mapPal() + '&ui=' + mapUi() + (prewarm ? '&prewarm=1' : ''));
  }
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
  function mapBack() {
    if (mapBusy) return;
    mapBusy = true; mapPost({ active: false });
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
      openPlace(mapId(d.key), null, true);
    }
  });
  function mapLive(sel) {
    var selEv = (ENT.events || []).some(function (e) { return e.id === sel; }), rt = ROUTE_BY_ID[sel];
    if (selEv || !H.on('bsa.map')) return null;
    return isM(sel) ? { embed: { src: 'map/index.en.html?place=' + encodeURIComponent(String(sel).slice(4)), title: 'The Land of the Gospels' } } : H.zone('pages', rt ? { routeId: sel } : sel ? { entityId: sel } : {}).filter(function (f) { return f.formatId === 'bsa.map' && f.embed; })[0] || null;
  }
  function pageMap(sel) {
    var pins = [], selEv = (ENT.events || []).filter(function (e) { return e.id === sel; })[0], rt = ROUTE_BY_ID[sel];
    var live = mapLive(sel);
    if (live) {
      mapWant = { sel: String(sel || ''), src: live.embed.src };
      return '<div class="screen mapscr"><div class="ptop"><button class="glass" data-act="back" aria-label="Back">' + I('left', 20, 'currentColor', 2) + '</button>' + '</div></div>';
    }
    if (H.on('bsa.dossier')) H.ext('map.layers', { chapterId: 'JHN.' + ui.ch }).forEach(function (layer) { (layer.items || []).forEach(function (pt) { var ll = geo(pt.place); if (!ll) return; pins.push({ id: pt.eventId, ll: [ll[0] + 0.05, ll[1] - 0.04], event: true, on: pt.eventId === sel, ring: H.ext('map.eventParticipants', { eventId: pt.eventId }).map(function (a) { return a.entityId; }).filter(function (p) { return /^person:/.test(p); }), act: 'mapev' }); }); });
    Object.keys(ENT.entities).forEach(function (k) { var e = ENT.entities[k]; if (e.type === 'place' && geo(k)) pins.push({ id: k, ll: geo(k), label: (e.chapters || []).indexOf(ui.ch) >= 0 || k === sel ? e.name : '', on: k === sel, act: 'ent' }); });
    var body = '<div style="position:relative;height:560px">' + mapSvg({ pins: pins, h: 560, route: rt ? [rt.from].concat(rt.via || [], rt.to) : null }) + '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(25,37,42,.6) 0%,rgba(25,37,42,0) 20%,rgba(25,37,42,0) 80%,var(--ground) 100%);pointer-events:none"></div></div>';
    if (selEv) body += '<div style="margin:0 16px" class="link-card"><span class="t"><span class="mono" style="font-size:10px">Event · ' + esc(rangeRef(selEv.ref)) + '</span><b>' + esc(selEv.title) + '</b><span class="stack" style="margin-top:8px">' + (selEv.participants || []).map(function (p) { return '<span data-act="ent" data-id="' + esc(p) + '" style="display:inline-flex;border-radius:20px">' + avatarOf(p, 's40') + '</span>'; }).join('') + '</span></span></div>';
    body += '<p class="meta" style="margin:16px 20px">Diamonds are the events of the chapter. Around the selected event are the people who took part.</p>';
    return shell(body, { right: '<span class="chip" style="background:rgba(15,23,26,.55);height:32px;line-height:32px;padding:0 12px">Map</span>' });
  }
  var famCnt = { n: 0, hid: 0 }, famSeen = '';
  function famTree(t, heroId) {
    var COL = 82, AV = 48, HA = 60, MAX = 6, PAD = 6;
    var N = {}; t.nodes.forEach(function (n) { N[n.entityId] = n; });
    var par = {}, kids = {}, sp = {}, sib = {};
    function push(o, k, v) { (o[k] = o[k] || []).push(v); }
    t.edges.forEach(function (e) { if (!N[e.from] || !N[e.to]) return; if (e.kind === 'parent') { push(par, e.to, e); push(kids, e.from, e); } else if (e.kind === 'spouse') { push(sp, e.from, e.to); push(sp, e.to, e.from); } else { push(sib, e.from, e); push(sib, e.to, e); } });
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
      if (g) { var pairs = []; ids.forEach(function (id) { if (pairs.indexOf(id) >= 0) return; pairs.push(id); (function mates(a) { (sp[a] || []).forEach(function (o) { if (ids.indexOf(o) >= 0 && pairs.indexOf(o) < 0) { pairs.push(o); mates(o); } }); })(id); }); ids = pairs; }
      var last = -1e9; ids.forEach(function (id) { var x = Math.max(k[id] >= 1e6 || (g && (sp[id] || []).some(function (o) { return X[o] === last; })) ? last + COL : k[id], last + COL); X[id] = x; last = x; });
      if (g) { var kk = ids.filter(function (id) { return k[id] < 1e6; }); if (kk.length) { var sh = kk.reduce(function (a, id) { return a + k[id] - X[id]; }, 0) / kk.length; ids.forEach(function (id) { X[id] += sh; }); last += sh; } }
      if (hidden[g]) X['+' + g] = last + COL;
    }
    function avg(list) { list = list.filter(vis); return list.length ? list.reduce(function (a, id) { return a + X[id]; }, 0) / list.length : null; }
    var r0 = rows[0] || [], hsp = (sp[heroId] || []), left = r0.filter(function (id) { return id !== heroId && hsp.indexOf(id) < 0 && !(sp[id] || []).some(function (o) { return o === heroId; }); }), right = r0.filter(function (id) { return hsp.indexOf(id) >= 0; });
    var hl = Math.ceil(left.length / 2), ord = {}; left.slice(0, hl).concat([heroId], right, left.slice(hl)).forEach(function (id, i) { ord[id] = i * COL; });
    place(0, function (id) { return ord[id]; });
    [-1, -2].forEach(function (g) { place(g, function (id) { return avg((kids[id] || []).map(function (e) { return e.to; })); }); });
    [1, 2].forEach(function (g) { place(g, function (id) { return avg((par[id] || []).map(function (e) { return e.from; })); }); });
    var gens = Object.keys(rows).map(Number).sort(function (a, b) { return a - b; }), g0 = gens[0];
    var minX = Math.min.apply(null, Object.keys(X).map(function (k) { return X[k]; })), maxX = Math.max.apply(null, Object.keys(X).map(function (k) { return X[k]; }));
    var off = PAD + COL / 2 - minX, W = Math.round(maxX - minX + COL + PAD * 2);
    function cx(id) { return Math.round(X[id] + off); } function av(id) { return id === heroId ? HA : AV; }
    var KT = { U: ['father', 'mother', 'parent'], D: ['son', 'daughter', 'child'], B: ['brother', 'sister', 'sibling'], S: ['husband', 'wife', 'spouse'], UU: ['grandfather', 'grandmother', 'grandparent'], DD: ['grandson', 'granddaughter', 'grandchild'], UB: ['uncle', 'aunt', 'uncle/aunt'], BD: ['nephew', 'niece', 'nephew/niece'], UBD: ['cousin', 'cousin', 'cousin'], UUU: ['great-grandfather', 'great-grandmother', 'great-grandparent'], DSD: ['grandson', 'granddaughter', 'grandchild'], DDD: ['great-grandson', 'great-granddaughter', 'great-grandchild'], DS: ['son-in-law', 'daughter-in-law', 'child’s spouse'], BDD: ['great-nephew', 'great-niece', 'great-nephew/niece'], SU: ['father-in-law', 'mother-in-law', 'parent-in-law'], SB: ['brother-in-law', 'sister-in-law', 'sibling-in-law'] };
    var SW = { BS: ['brother’s', 'sister’s'], DDS: ['grandson’s', 'granddaughter’s'], UUS: ['grandfather’s', 'grandmother’s'], UBS: ['uncle’s', 'aunt’s'], BDS: ['nephew’s', 'niece’s'], US: ['father’s', 'mother’s'] }, spSoft = {}; t.edges.forEach(function (e) { if (e.kind === 'spouse') spSoft[e.from + '|' + e.to] = spSoft[e.to + '|' + e.from] = e.soft; });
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
      var adopt = /pharaoh-daughter-moses$/;
      if (p === 'U' && adopt.test(id)) return 'adoptive mother';
      if (p === 'D' && adopt.test(heroId)) return 'adopted son';
      if (/^D[UB]$/.test(p) && adopt.test(heroId)) return 'adopted son’s ' + (p === 'DU' ? KT.U[k] : KT.B[k]);
      if (KT[p]) w = KT[p][k];
      else if (p === 'DU') w = (mid.sex === 'm' ? 'son’s' : mid.sex === 'f' ? 'daughter’s' : 'child’s') + ' ' + KT.U[k];
      else if (p === 'BU') w = (mid.sex === 'm' ? 'brother’s' : mid.sex === 'f' ? 'sister’s' : 'sibling’s') + ' ' + KT.U[k];
      else if (SW[p] && sx === 'f' && mid.sex === 'm') w = SW[p][0] + ' wife';
      else if (SW[p] && sx === 'm' && mid.sex === 'f') w = SW[p][1] + ' husband';
      else if (p === 'UUB' && sx) w = sx === 'm' ? 'great-uncle' : 'great-aunt';
      else if (/^U{4,}$/.test(p)) w = 'ancestor, ' + p.length + ' gen.';
      else if (/^D{4,}$/.test(p)) w = 'descendant, ' + p.length + ' gen.';
      else w = 'relative';
      return r[1] ? softKin(id, p, w, k) : w;
    }
    function softKin(id, p, w, k) {
      var a = id.slice(7), h = heroId.slice(7), BRO = /-brother-jesus$/;
      if (BRO.test(a)) return BRO.test(h) || h === 'jesus-christ' ? 'called His brother' : 'called a brother of Jesus';
      if (BRO.test(h) && a === 'jesus-christ') return 'called His brother';
      if (BRO.test(h) && a === 'mary-mother-jesus') return 'mother of Jesus';
      if (a === 'jacob-father-joseph') return h === 'joseph-husband-mary' ? 'father, according to Matthew' : 'in Matthew';
      if (h === 'jacob-father-joseph') return a === 'joseph-husband-mary' ? 'son, according to Matthew' : a === 'jesus-christ' ? 'called son of Joseph' : a === 'mary-mother-jesus' ? 'Joseph’s wife' : w;
      if (a === 'joseph-husband-mary') return 'Mary’s husband';
      if (h === 'joseph-husband-mary' && a === 'jesus-christ') return 'called his son';
      if (p === 'S') return w + ', on one reading';
      return w;
    }
    function famName(id, hero) { var n = ent(id).name || N[id].title; return !hero && /-brother-jesus$|mary-mother-jesus$|joseph-husband-mary$/.test(id) ? n.split(',')[0] : n; }
    function lines(t, n) { var c = 0, k = 1; String(t).split(/\s+/).forEach(function (w) { if (c && c + 1 + w.length > n) { k++; c = w.length; } else c += (c ? 1 : 0) + w.length; while (c > n) { k++; c -= n; } }); return t ? k : 0; }
    var ids = Object.keys(X).filter(function (x) { return x.charAt(0) !== '+'; }), KIN = {}, TXT = {};
    ids.forEach(function (id) { KIN[id] = id === heroId ? '' : kin(id); TXT[id] = lines(famName(id, id === heroId), 11) * 15 + (KIN[id] ? lines(KIN[id], 11) * 14 + 2 : 0); });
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
    function elbow(ox, oy, tx, ty, my) {
      var dx = tx - ox, r = Math.min(8, Math.abs(dx) / 2), sg = dx < 0 ? -1 : 1;
      if (Math.abs(dx) < 2) return 'M' + ox + ' ' + oy + 'V' + ty;
      return 'M' + ox + ' ' + oy + 'V' + (my - r) + 'Q' + ox + ' ' + my + ' ' + (ox + sg * r) + ' ' + my + 'H' + (tx - sg * r) + 'Q' + tx + ' ' + my + ' ' + tx + ' ' + (my + r) + 'V' + ty;
    }
    var seen = {}; Object.keys(sp).forEach(function (a) { sp[a].forEach(function (b) { var k2 = [a, b].sort().join('|'); if (seen[k2] || !vis(a) || !vis(b)) return; seen[k2] = 1; var l = Math.min(cx(a), cx(b)), r = Math.max(cx(a), cx(b)); path('M' + l + ' ' + mid(N[a].gen) + 'H' + r); }); });
    Object.keys(par).forEach(function (c) {
      if (!vis(c)) return; var all = par[c].filter(function (e) { return vis(e.from); }); if (!all.length) return;
      var hard = all.filter(function (e) { return !e.soft; }), soft = all.filter(function (e) { return e.soft; }), my = rowY[N[c].gen] - 19, tx = cx(c), ty = top(c) - 3;
      var couple = hard.length > 1 && (sp[hard[0].from] || []).indexOf(hard[1].from) >= 0;
      if (couple) { var ox = Math.round((cx(hard[0].from) + cx(hard[1].from)) / 2); path(elbow(ox, mid(N[hard[0].from].gen), tx, ty, my)); }
      else hard.forEach(function (e) { path(elbow(cx(e.from), Math.min(bottom(e.from), my - 4), tx, ty, my)); });
      var sy = hard.length && !couple ? my - 9 : my;
      soft.forEach(function (e) { path(elbow(cx(e.from), Math.min(bottom(e.from), sy - 4), tx, ty, sy), 'd'); });
    });
    var bs = {}; Object.keys(sib).forEach(function (a) { sib[a].forEach(function (e) { var b = e.from === a ? e.to : e.from, k2 = [a, b].sort().join('|'); if (e.soft || bs[k2] || !vis(a) || !vis(b) || par[a] || par[b]) return; bs[k2] = 1; var yy = top(a) - 12; path('M' + cx(a) + ' ' + top(a) + 'V' + yy + 'H' + cx(b) + 'V' + top(b), 'l'); }); });
    var tag = '';
    if (named.length > 1) {
      var yb = rowY[bg] + HA + 6 + labH[bg] + 20, xs = named.map(cx), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
      named.forEach(function (id) { path('M' + cx(id) + ' ' + Math.min(bottom(id), yb - 8) + 'V' + yb, 'b'); });
      path('M' + x0 + ' ' + yb + 'H' + x1, 'b');
      tag = '<span class="fbro" style="left:' + Math.round((x0 + x1) / 2) + 'px;top:' + (yb + 8) + 'px">called brothers</span>';
    }
    var key = heroId + '|' + t.nodes.length, fresh = famSeen !== key; famSeen = key;
    var h = '<div class="ftree' + (fresh ? ' draw' : '') + '"><div class="fin" style="width:' + W + 'px;height:' + Hh + 'px"><svg width="' + W + '" height="' + Hh + '" aria-hidden="true">' + svg + '</svg>' + tag;
    Object.keys(X).forEach(function (id) {
      if (id.charAt(0) === '+') { var g = +id.slice(1); h += '<button class="fmore" data-act="famrow" data-id="' + g + '" style="left:' + Math.round(X[id] + off - 26) + 'px;top:' + (rowY[g] + (HA - 52) / 2) + 'px" aria-label="Show more ' + hidden[g] + '">+' + hidden[g] + '</button>'; return; }
      var hero = id === heroId;
      h += '<button class="fnode' + (hero ? ' hero' : '') + '" ' + (hero ? 'aria-current="true"' : 'data-act="page" data-id="person" data-p="' + esc(id) + '"') + ' style="left:' + (cx(id) - COL / 2) + 'px;top:' + top(id) + 'px;width:' + COL + 'px;--i:' + (N[id].gen - g0) + '">' + avatarOf(id, hero ? 'fh' : 's48') + '<span>' + esc(famName(id, hero)) + '</span>' + (hero ? '' : '<em>' + esc(KIN[id]) + '</em>') + '</button>';
    });
    var hid = Object.keys(hidden).reduce(function (a, g) { return a + hidden[g]; }, 0);
    famCnt = { n: ids.length - 1, hid: hid };
    var hx = cx(heroId), prev = ui.famX && ui.famX.key === key ? ui.famX.x : null;
    setTimeout(function () { famPan(W, hx, prev, key); }, 0);
    var hasDash = /class="d"/.test(svg), leg = '<span><i></i>direct kinship in the text</span>' + (hasDash ? '<span><i class="d"></i>by genealogy, adoption, or “called father”</span>' : '') + (named.length > 1 ? '<span><i class="b"></i>called brothers: traditions understand the degree of kinship differently</span>' : '') + (hid ? '<span>' + hid + ' more hidden: tap the “+” circle in the row</span>' : '');
    return h + '</div></div><p class="meta fleg">' + leg + '</p>';
  }
  function famPan(W, hx, prev, key) {
    var el = app.querySelector('.screen:last-of-type .ftree') || app.querySelector('.ftree'); if (!el) return;
    var fin = el.firstElementChild, base = el.clientWidth >= 600 ? 1.3 : 1, fit = el.clientWidth / W, k = fit >= base ? base : fit >= base * .84 ? fit : base;
    fin.style.zoom = k;
    el.scrollLeft = prev != null ? prev : Math.round(hx * k - el.clientWidth / 2);
    var mark = function () { var m = el.scrollWidth - el.clientWidth; el.classList.toggle('more-l', el.scrollLeft > 4); el.classList.toggle('more-r', el.scrollLeft < m - 4); ui.famX = { key: key, x: el.scrollLeft }; };
    el.addEventListener('scroll', mark, { passive: true }); mark();
  }
  var FDIR = {
    power: { name: 'Power and Law', short: 'Power', color: '#A596E0', path: '<path d="M12 4v16M7.5 20h9M5 7h14M5 7l-2.6 6h5.2zM19 7l-2.6 6h5.2z"/><path d="M2.4 13a2.6 2.6 0 0 0 5.2 0M16.4 13a2.6 2.6 0 0 0 5.2 0"/>' },
    faith: { name: 'Faith and Customs', short: 'Faith', color: '#D9AE5E', path: '<path d="M3 14c0-2 3-3.5 7-3.5 2.8 0 5 .7 6.4 1.9L21 11.5l-.3 2-3.5 2.2C16 18 13.4 19 10 19c-4 0-7-2-7-5zM7 21h7"/><path d="M19.2 8.8c-1.6-.9-1.8-2.9.1-5.6 1.9 2.7 1.7 4.7-.1 5.6zM8 10.5c0-1 .8-1.5 2-1.5s2 .5 2 1.5"/>' },
    life: { name: 'Daily Life and Crafts', short: 'Daily life', color: '#D08A6E', path: '<path d="M9 3h6M10 3v3.2C7.2 7.8 5.8 10.2 5.8 13c0 3.4 2 6.4 4 8h4.4c2-1.6 4-4.6 4-8 0-2.8-1.4-5.2-4.2-6.8V3M6 13.5h12M10 5.5C8 5.2 7 6.8 7.2 9M14 5.5c2-.3 3 1.3 2.8 3.5"/>' },
    nature: { name: 'Land and Nature', short: 'Nature', color: '#7DBB93', path: '<path d="M2.5 19.5 9 9.5l4 6 2.5-3.5 6 7.5zM6.8 12.9 9 14.5l2.2-1.7"/><circle cx="17" cy="6" r="2.3"/>' },
    word: { name: 'Words and Manuscripts', short: 'Words', color: '#7FA8D8', path: '<path d="M8 16V6.5A2.5 2.5 0 0 0 5.5 4h11A2.5 2.5 0 0 1 19 6.5V18a2 2 0 0 1-2 2H6a2.5 2.5 0 0 1-2.5-2.5V16H14v1.5a2.5 2.5 0 0 0 2.5 2.5M5.5 4A2.5 2.5 0 0 0 3 6.5V8h5M11.5 8.5h4M11.5 12h4"/>' },
    people: { name: 'People and Lives', short: 'People', color: '#D593B6', path: '<circle cx="11" cy="4.5" r="2"/><path d="M10.5 8.5 9 14.5l-2.5 6M9.2 14l4 3 .8 4M10.5 8.5l3 3 3 1M10.2 9 7 11v3M18.5 7.5V21"/>' }
  };
  var FOLD = { events: 'people', mission: 'faith', legacy: 'word' };
  function factDir(f) { var d = f.dir || f.cat; d = FOLD[d] || d; return FDIR[d] ? d : null; }
  function factIcon(dir, s, col) { return I('x', s || 20, col || FDIR[dir].color, 1.9).replace('</svg>', FDIR[dir].path + '</svg>'); }
  var FPAT = {
    power: [24, 24, '<path d="M0 21H24M21 21V3H3V15H15V9H9"/>'],
    faith: [40, 40, '<circle cx="20" cy="23" r="7.5"/><path d="M16.5 16.4l.3-4.9 3.2 2.8 3.2-2.8.3 4.9M0 0l8 8M40 0l-8 8M0 40l8-8M40 40l-8-8"/><path d="M20 21v.1M17 25v.1M23 25v.1" stroke-width="2.2"/>'],
    life: [24, 24, '<path d="M2 3h8M2 6.5h8M2 10h8M15 2v8M18.5 2v8M22 2v8M3 14v8M6.5 14v8M10 14v8M14 15h8M14 18.5h8M14 22h8"/>'],
    nature: [48, 48, '<path d="M0 10q6-7 12 0t12 0 12 0 12 0M24 45V27M24 31q-5-1-6-6 5 1 6 6 1-5 6-6-1 5-6 6M24 39q-5-1-6-6 5 1 6 6 1-5 6-6-1 5-6 6"/>'],
    word: [64, 36, '<path d="M4 7h13M22 7h7M34 7h21M55 7v5M9 19h20M34 19h9M43 19v-5M49 19h11M4 31h8M17 31h19M36 31v4M41 31h17"/>'],
    people: [44, 52, '<circle cx="11" cy="9" r="3.6"/><path d="M4 24v-3a7 7 0 0 1 14 0v3"/><circle cx="33" cy="35" r="3.6"/><path d="M26 50v-3a7 7 0 0 1 14 0v3"/>']
  }, fpatN = 0;
  function factPattern(dir, cls) {
    var p = FPAT[dir]; if (!p) return '';
    var pid = 'fpat' + (++fpatN);
    return '<svg class="fpat ' + (cls || '') + '" aria-hidden="true" focusable="false" style="--c:' + FDIR[dir].color + '"><defs><pattern id="' + pid + '" width="' + p[0] + '" height="' + p[1] + '"' + (dir === 'life' ? ' patternTransform="scale(1.25)"' : '') + ' patternUnits="userSpaceOnUse" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' + p[2] + '</pattern></defs><rect width="100%" height="100%" fill="url(#' + pid + ')"/></svg>';
  }
  var LCAT = { family: ['Family', '#E3B76B'], companions: ['Companions', '#8FD3A8'], ministers: ['Servants', '#8FB7E3'], met: ['Encounters', '#A9B6BC'], adversaries: ['Opponents', '#D9897D'], twelve: ['The Twelve', '#7FCFD6'], army: ['Army', '#B3A6F0'], court: ['Court', '#E0A6C8'] };
  var FCAT = { events: 'Events', mission: 'Ministry and Mission', life: 'Life and Daily Work', legacy: 'Name and Legacy' };
  function chOpen(n) { return !n || H.isRead(n) || n === ui.ch; }
  function chOf(r) { var m = /^JHN\.(\d+)/.exec(r || ''); return m ? +m[1] : 0; }
  function pDesc(b) { return b.descEarly && !chOpen(b.descFullFrom) ? b.descEarly : b.desc; }
  function pLinks(b) { var all = b.links || [], vis = all.filter(function (l) { return chOpen(l.seen); }); return { vis: vis, hidden: all.length - vis.length }; }
  function inCat(l, c) { return l.cat === c || l.cat2 === c; }
  function pEvents(id) { return (ENT.events || []).filter(function (ev) { return (ev.participants || []).indexOf(id) >= 0; }); }
  function pFacts(id) { var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; return f && f.categories && f.counter && f.counter.total ? f : null; }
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
  function catCounts(vis) { var c = {}; vis.forEach(function (l) { c[l.cat] = (c[l.cat] || 0) + 1; }); return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 3).map(function (k) { return '<span><i style="background:' + (LCAT[k] || ['', '#9FB0B7'])[1] + '"></i><small>' + (LCAT[k] || ['Other'])[0] + '</small>' + c[k] + '</span>'; }).join(''); }
  var SHOW_FACTS = false;
  function pTiles(id, b, one) {
    var wideChr = one && !SHOW_FACTS, L = pLinks(b), fam = L.vis.filter(function (l) { return inCat(l, 'family'); }), evs = pEvents(id), le = lastEvent(evs), f = pFacts(id), t = [];
    var hd = function (ico, title, c, cnt, arrow) { return '<span class="hd">' + (ico ? '<span class="ic">' + ico + '</span>' : '') + '<b>' + title + '</b>' + (cnt !== '' ? '<span class="c">' + cnt + (arrow ? I('right', 14, 'var(--accent)', 2.2) : '') + '</span>' : '') + '</span>'; };
    if (fam.length || b.familyTree) t.push(['fam', '<button class="ptile" data-act="page" data-id="pfamily" data-p="' + esc(id) + '">' + hd(famIco('#E3B76B'), 'Family', '', fam.length || '') + (fam.length ? '<span class="stk">' + stackAv(fam, 3) + '</span>' : '<span class="evl">Family Tree</span>') + '</button>']);
    if (L.vis.length) t.push(['lnk', '<button class="ptile" data-act="page" data-id="plinks" data-p="' + esc(id) + '">' + hd(lnkIco('#8FD3A8'), one ? 'Connections' : 'Biblical Connections', '', '') + '<span class="num3">' + catCounts(L.vis) + '</span></button>']);
    if (wideChr) one = false;
    if (evs.length) t.push(['chr', '<button class="ptile' + (one ? '' : ' wide') + (wideChr ? ' span' : '') + '" data-act="page" data-id="pchron" data-p="' + esc(id) + '">' + hd(chrIco('#5FC2C9'), 'Chronicle', '', one ? '' : evs.length + ' ' + plural(evs.length, 'event', 'events', 'events'), !one) + '<span class="bars' + (one ? ' sm' : '') + '">' + bars(id, evs) + '</span>' +
      (le ? (one ? '<span class="evl">' + esc(le.title) + ' · John ' + chOf(le.ref) + '</span>' : '<span class="ev"><span class="c">' + chOf(le.ref) + '</span><span><strong>' + esc(le.title) + '</strong><span class="m">Last read · ' + esc(rangeRef(le.ref)) + '</span></span></span>') : '<span class="evl">' + evs.length + ' ' + plural(evs.length, 'event', '', 'events') + ' ahead</span>') + '</button>']);
    if (wideChr) one = true;
    if (f && SHOW_FACTS) { var cats = f.categories; t.push(['fct', '<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="pfacts" data-p="' + esc(id) + '"><span class="hd">' + factIco(cats) + '<b>Facts</b>' + (one ? '' : '<span class="c">' + f.counter.open + ' of ' + f.counter.total + I('right', 14, 'var(--accent)', 2.2) + '</span>') + '</span>' +
      (one ? '<span class="fn">' + f.counter.open + ' <i>of ' + f.counter.total + '</i></span><span class="bar"><i style="width:' + Math.round(100 * f.counter.open / f.counter.total) + '%"></i></span>' :
        '<span class="fc">' + cats.filter(function (c) { return c.total; }).map(function (c) { return '<span class="f"><span class="t">' + esc(c.id === 'mission' ? 'Ministry' : c.title || FCAT[c.id]) + '<i>' + c.open + '/' + c.total + '</i></span><span class="bar"><i style="width:' + Math.round(100 * c.open / c.total) + '%"></i></span></span>'; }).join('') + '</span>') + '</button>']); }
    if (one) return t.length ? '<div class="ptiles g2">' + t.map(function (x) { return x[1]; }).join('') + '</div>' : '';
    var pair = t.filter(function (x) { return x[0] === 'fam' || x[0] === 'lnk'; }), rest = t.filter(function (x) { return x[0] !== 'fam' && x[0] !== 'lnk'; });
    return '<div class="ptiles">' + (pair.length ? '<div class="g2">' + pair.map(function (x) { return x[1]; }).join('') + '</div>' : '') + rest.map(function (x) { return x[1]; }).join('') + '</div>';
  }
  function openPerson(id, verse) {
    var e = ent(id), b = personBlock(id) || {}, d = pDesc(b);
    var h = pHead(id, b, { h: 224, base: '--sheet', bw: 200, bh: 192, pad: 0, top: 40, cw: 190, tags: 2 }) +
      '<div class="pbody"><div id="alltags"></div>' + (d ? '<p class="desc">' + esc(d) + '</p>' : '') + firstLine(e, id) + pTiles(id, b, true) +
      '<button class="btn w" data-act="page" data-id="person" data-p="' + esc(id) + '">More</button></div>';
    openSheet(h, { label: e.name, x: 1, cls: 'hero', re: function () { openPerson(id, verse); } });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
  }
  function pagePerson(id) {
    var e = ent(id), b = personBlock(id) || {}, d = pDesc(b);
    var body = pHead(id, b, { h: 296, base: '--ground', hold: 62, bw: 250, bh: 224, pad: 4, top: 100, cw: 168, tags: 3 }) +
      '<div class="pbody hub"><div id="alltags"></div>' + (d ? '<p class="desc">' + esc(d) + '</p>' : '') + firstLine(e, id) + pTiles(id, b, false) + (b.nameNote ? '<p class="meta" style="margin:0 4px">' + esc(b.nameNote) + '</p>' : '') + '</div>';
    return shell(body);
  }
  function pTop(id, title, sub) { return '<div class="ptop2">' + (!isM(id) ? avatarOf(id, 's40') : landThumb(String(id).slice(4)) ? '<span class="av land s40">' + landThumb(String(id).slice(4)) + '</span>' : '<span class="av s40" style="display:flex;align-items:center;justify-content:center;background:var(--surface-2)">' + I('pin', 20, 'var(--m-place)', 2) + '</span>') + '<span><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span></div>'; }
  function linkRow(l) {
    var sub = chOpen(l.ch) ? esc(l.verb || '') + (l.ref ? ' <i>· ' + esc(l.ref) + '</i>' : '') : '<i>details come later in the book</i>';
    return '<button class="lrow" data-act="ent" data-id="' + esc(l.entityId) + '">' + avatarOf(l.entityId, 's40') + '<span><b>' + esc(ent(l.entityId).name || l.title) + '</b><small>' + sub + '</small></span></button>';
  }
  function pageLinks(id) {
    var b = personBlock(id) || {}, L = pLinks(b), e = ent(id), n = L.vis.length;
    var body = pTop(id, 'Biblical Connections', e.name + ' · ' + n + ' ' + plural(n, 'person', '', 'people'));
    var order = (b.linkOrder || Object.keys(LCAT)).filter(function (c) { return L.vis.some(function (l) { return l.cat === c; }); });
    if (n < 5) {
      body += '<div class="lgrp">' + order.map(function (c) { return '<div class="lsub">' + esc(LCAT[c][0].toUpperCase()) + (L.vis.some(function (l) { return l.cat === c && l.special; }) ? ' <em class="spec">special</em>' : '') + '</div>' + L.vis.filter(function (l) { return l.cat === c; }).map(linkRow).join(''); }).join('') + '</div>';
      var pl = []; pEvents(id).forEach(function (ev) { if (ev.place && chOpen(chOf(ev.ref)) && !pl.some(function (x) { return x[0] === ev.place; })) pl.push([ev.place, ev.ref]); });
      if (pl.length) body += '<div class="lsub" style="padding-top:26px">WHERE IT HAPPENED</div>' + pl.map(function (x) { var p = ent(x[0]); return '<button class="lrow pl" data-act="ent" data-id="' + esc(x[0]) + '"><span class="ic">' + I('pin', 20, 'var(--m-place)') + '</span><span><b>' + esc(p.name) + '</b><small>' + esc((p.short ? p.short + ' · ' : '') + rangeRef(x[1])) + '</small></span></button>'; }).join('');
    } else {
      var op = ui.lgOpen && ui.lgOpen.hero === id ? ui.lgOpen.cat : null;
      body += '<div class="lgrp">' + order.map(function (c) {
        var ls = L.vis.filter(function (l) { return l.cat === c; }), sp = ls.some(function (l) { return l.special; }), on = op === c;
        return '<button class="lg' + (sp ? ' lgsp' : '') + '" data-act="lgopen" data-id="' + c + '" aria-expanded="' + on + '"><i class="dot" style="background:' + LCAT[c][1] + '"></i><b>' + esc(LCAT[c][0]) + (sp ? ' <em class="spec">special</em>' : '') + '</b><span class="st">' + (on ? '' : ls.slice(0, 3).map(function (l) { return avatarOf(l.entityId, 's28'); }).join('')) + '</span><span class="n">' + ls.length + '</span>' + I(on ? 'down' : 'right', 16, on ? 'currentColor' : 'var(--accent)', 2.2) + '</button>' +
          (on ? '<div class="lopen">' + ls.map(linkRow).join('') + '</div>' : '');
      }).join('') + '</div>';
    }
    if (L.hidden) body += '<p class="meta lmore">' + L.hidden + ' more ' + plural(L.hidden, 'connection', '', 'connections') + ' ahead in the book</p>';
    return shell(body);
  }
  function pageChron(id) {
    var e = ent(id), evs = pEvents(id), open = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); });
    var body = pTop(id, 'Chronicle', e.name + ' · ' + evs.length + ' ' + plural(evs.length, 'event', 'events', 'events'));
    body += '<div class="cdash"><span class="bars big">' + bars(id, evs) + '</span><span class="cnum"><span>JOHN 1</span><span>5</span><span>10</span><span>15</span><span>21</span></span><span class="clg"><span><i style="background:#5FC2C9"></i>read</span><span><i style="background:var(--ink)"></i>now</span><span><i style="background:#3A4A51"></i>ahead</span></span></div>';
    var last = 0; body += '<div class="rail">' + open.map(function (ev) {
      var c = chOf(ev.ref), s = '';
      if (c !== last) { last = c; s += '<div class="chap' + (c === ui.ch && !H.isRead(c) ? ' now' : '') + '"><span class="c">' + c + '</span><b>Chapter ' + c + (c === ui.ch && !H.isRead(c) ? ' · now' : '') + '</b></div>'; }
      var who = (ev.participants || []).filter(function (p) { return p !== id && p.indexOf('person:') === 0; });
      return s + '<button class="cev" data-act="goverse" data-id="' + ev.ref.split('-')[0] + '"><span class="n"><i></i></span><span class="x"><b>' + esc(ev.title) + '</b><span class="m">' + esc(rangeRef(ev.ref) + (ev.place ? ' · ' + ent(ev.place).name : '')) + '</span>' + (who.length ? '<span class="mini">' + who.slice(0, 5).map(function (p) { return avatarOf(p, 's22'); }).join('') + '</span>' : '') + '</span></button>';
    }).join('') + '</div>';
    var ahead = evs.length - open.length; if (ahead) body += '<p class="meta lmore">' + ahead + ' ' + plural(ahead, 'event', '', 'events') + ' ahead</p>';
    return shell(body);
  }
  function pageFactsP(id) {
    var e = ent(id), f = pFacts(id); if (!f) return shell(pTop(id, 'Facts', e.name));
    var op = ui.fcOpen && ui.fcOpen.hero === id ? ui.fcOpen.cat : (f.categories.filter(function (c) { return c.total; })[0] || {}).id;
    var body = pTop(id, 'Facts', e.name + ' · ' + f.counter.open + ' of ' + f.counter.total);
    body += '<div class="lgrp">' + f.categories.filter(function (c) { return c.total; }).map(function (c) {
      var on = op === c.id;
      return '<button class="lg fcg" data-act="fcopen" data-id="' + c.id + '" aria-expanded="' + on + '"><b>' + esc(c.title || FCAT[c.id]) + '</b><span class="fbar"><span class="bar"><i style="width:' + Math.round(100 * c.open / c.total) + '%"></i></span></span><span class="n">' + c.open + '/' + c.total + '</span>' + I(on ? 'down' : 'right', 16, on ? 'currentColor' : 'var(--accent)', 2.2) + '</button>' +
        (on ? '<div class="lopen facts">' + (c.items || []).map(function (x) { return '<div class="fact"><b>' + esc(x.title) + '</b><p>' + lr(esc(x.short)) + '</p>' + srcChips((x.sources || []).length ? x.sources : [ref(x.ref)]) + '</div>'; }).join('') +
          (c.locked || []).map(function (x) { return '<button class="fact lock" data-act="findday" data-id="' + esc(x.factId) + '" data-v="' + x.ref + '"><span class="q">' + OWL(30) + '</span><span class="t"><b>' + esc(x.question) + '</b><span class="mono">Answer in the text · ' + esc(ref(x.ref)) + '</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button>'; }).join('') + '</div>' : '');
    }).join('') + '</div>';
    return shell(body);
  }
  function pageFamily(id) {
    var e = ent(id), b = personBlock(id) || {}, L = pLinks(b), fam = L.vis.filter(function (l) { return inCat(l, 'family'); }), inTree = {};
    var tr = '', n = fam.length, k = 0;
    if (b.familyTree) { b.familyTree.nodes.forEach(function (x) { inTree[x.entityId] = 1; }); tr = famTree(b.familyTree, id); n = famCnt.n; k = famCnt.hid; }
    var body = pTop(id, 'Family', e.name + (n ? ' · ' + n + ' ' + plural(n, 'person', '', 'people') + (k ? ' (+' + k + ')' : '') : '')) + (tr ? '<div class="sec-h" style="margin:8px 20px 4px">Family Tree</div>' + tr : '');
    var rest = fam.filter(function (l) { return !inTree[l.entityId]; });
    if (rest.length) body += '<div class="lgrp">' + (b.familyTree ? '<div class="lsub">MORE FAMILY</div>' : '') + rest.map(function (l) { return linkRow(l.famVerb ? Object.assign({}, l, { verb: l.famVerb }) : l); }).join('') + '</div>';
    return shell(body);
  }
  function gearBtn(fid) { return '<button class="glass" data-act="page" data-id="format" data-p="' + fid + '" aria-label="Format settings">' + I('gear', 20, 'currentColor', 2) + '</button>'; }
  function libTitle(t, sub) { return '<h1 class="ptitle" style="margin-top:110px">' + esc(t) + '</h1>' + (sub ? '<p class="meta" style="margin:4px 20px 0">' + sub + '</p>' : ''); }
  function pageLib(fid) {
    var st = H.status(fid), f = FMT[fid], body, o = { right: gearBtn(fid) };
    if (fid === 'bsa.dossier') return pageDossier();
    if (!st.enabled && fid !== 'bsa.game') return shell(libTitle(f.name, esc(f.sub())) + '<div class="empty" style="padding:24px">This format is turned off</div>', { right: o.right, fix: '<button class="btn w" data-act="fswitch" data-id="' + fid + '">Turn on</button>' });
    if (fid === 'bsa.map') {
      body = libBody(fid);
      return shell(body, { right: o.right, fix: '<button class="btn w" data-act="page" data-id="map" data-p="">' + I('map', 20, 'currentColor', 2) + 'Open map</button>' });
    }
    if (fid === 'bsa.research') {
      var p = gPlan(), done = H.readCount();
      body = libTitle('Plans', 'Guide to the Gospel') + '<div class="lcards">' + (p ? '<button class="lplan on" data-act="page" data-id="research" data-p=""><span class="mas">' + MASCOT(64, 'joy') + '</span><span class="t"><span class="mono">My plan</span><b>' + esc(p.plan.title) + '</b><span>' + done + ' of ' + LAST + ' chapters</span><span class="bar"><i style="width:' + Math.round(100 * done / LAST) + '%"></i></span></span>' + I('right', 18, 'currentColor', 2) + '</button>' : '') +
        [['The Life of Jesus in the Four Gospels', 'ffriend'], ['The Gospel in 21 Days', 'fchrono'], ['Reading as a Family', 'fcomic']].map(function (x) { return '<button class="lplan soon" data-act="toast" data-msg="' + esc(soonMsg(x[0])) + '"><span class="mas">' + I(x[1], 30) + '</span><span class="t"><span class="mono">In the full version</span><b>' + esc(x[0]) + '</b></span></button>'; }).join('') + '</div>';
      return shell(body, o);
    }
    if (fid === 'bsa.illustrations') {
      var cur = ill(ui.ch) || {}, ss = cur.styles || [];
      body = libTitle('Illustration Styles', 'The style you choose is used for every chapter cover') + '<div class="lsty">' + ss.map(function (s) { var on = s.id === cur.styleId; return '<button class="' + (on ? 'on' : '') + '" data-act="setstyle" data-id="' + s.id + '" aria-pressed="' + on + '"><img loading="lazy" decoding="async" src="assets/ill/jhn4-' + s.id + '.webp" alt=""><span class="sh"></span><b>' + esc(s.name) + '</b><span class="m">' + (on ? 'Selected' : 'Select') + '</span></button>'; }).join('') + '</div>' +
        '<button class="link-card" style="margin:14px 16px 0;width:calc(100% - 32px);justify-content:space-between" data-act="page" data-id="illustrations" data-p="">All chapter illustrations' + I('right', 18, 'var(--accent)', 2) + '</button>';
      return shell(body, o);
    }
    var gs = H.status('bsa.game');
    body = libTitle('Games', 'Games based on the events of the Gospel') + '<div class="lcards"><button class="lgame" data-act="fmtopen" data-id="bsa.game"><span class="pv"><i></i><i></i><i>' + I('fgame', 34, '#F4E6C6', 1.5) + '</i></span><span class="t"><b>Pilate’s Deputy</b><span>' + (gs.enabled ? 'Game · 16+ · decide with a swipe' : 'This format is turned off') + '</span></span>' + I(gs.enabled ? 'right' : 'lock', 18, 'var(--accent)', 2) + '</button>' +
      [['Group quiz', 'fquiz'], ['Memorize a verse', 'fmem']].map(function (x) { return '<button class="lgame soon" data-act="toast" data-msg="' + esc(soonMsg(x[0])) + '"><span class="pv">' + I(x[1], 34, 'var(--muted)', 1.5) + '</span><span class="t"><b>' + x[0] + '</b><span>In the full version</span></span></button>'; }).join('') + '</div>';
    return shell(body, { right: o.right });
  }
  function pageDossier() {
    return shell(libBody('bsa.dossier'), { right: gearBtn('bsa.dossier') });
  }
  var lib = { fid: '', q: {}, f: {} };
  var PL = { jerusalem: ['city', 'Judea'], bethabara: ['city', 'Beyond the Jordan'], jordan: ['water', 'Jordan Valley'], galilee: ['region', 'Galilee'], bethsaida: ['city', 'Galilee'], nazareth: ['city', 'Galilee'], cana: ['city', 'Galilee'], capernaum: ['city', 'Galilee'], 'jerusalem-temple': ['site', 'Jerusalem'], judea: ['region', 'Judea'], aenon: ['city', 'Jordan Valley'], salim: ['city', 'Jordan Valley'], samaria: ['region', 'Samaria'], sychar: ['city', 'Samaria'], 'jacobs-well': ['water', 'Samaria'], bethesda: ['water', 'Jerusalem'], 'sheep-gate': ['site', 'Jerusalem'], 'galilee-sea': ['water', 'Galilee'], tiberias: ['city', 'Galilee'], 'tiberias-outskirts': ['city', 'Galilee'], 'capernaum-synagogue': ['site', 'Galilee'], bethlehem: ['city', 'Judea'], 'mt-olives': ['mount', 'Jerusalem'], 'temple-treasury': ['site', 'Jerusalem'], siloam: ['water', 'Jerusalem'], 'solomons-portico': ['site', 'Jerusalem'], bethany: ['city', 'Judea'], ephraim: ['city', 'Judea'], zion: ['mount', 'Jerusalem'], kidron: ['water', 'Jerusalem'], 'kidron-garden': ['site', 'Jerusalem'], 'high-priest-courtyard': ['site', 'Jerusalem'], praetorium: ['site', 'Jerusalem'], gabbatha: ['site', 'Jerusalem'], golgotha: ['mount', 'Jerusalem'], arimathea: ['city', 'Judea'], 'jesus-tomb': ['site', 'Jerusalem'], 'mt-gerizim': ['mount', 'Samaria'], 'lazarus-tomb': ['site', 'Judea'] };
  var LBF = {
    'bsa.dossier': [['all', 'All'], ['open', 'Chapters you’ve read'], ['family', 'Family'], ['ally', 'Companions'], ['met', 'Encounters'], ['enemy', 'Opponents']],
    'bsa.map': [['all', 'All'], ['open', 'Unlocked'], ['city', 'Cities'], ['region', 'Regions'], ['water', 'Water'], ['mount', 'Mountains'], ['site', 'Buildings and Sites']]
  };
  var LBX = null, SUBC = {};
  function nrm(s) { return String(s || '').toLowerCase().replace(/’/g, "'"); }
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
    var note = '<p class="meta lbn">Open ' + n + ' of ' + r.all.length + (r.locked ? ' · the rest will open as you read' : '') + '</p>';
    if (!r.out.length) return note + '<div class="lbe">' + I('search', 28, 'currentColor', 1.6) + '<b>' + (map ? 'No such place' : 'No such character') + '</b><span>Check the spelling or clear the filter' + (r.locked ? '. Entries locked by chapter aren’t searched; their names open as you read' : '') + '</span></div>';
    return note + '<div class="' + (map ? 'lbl' : 'lbg') + '">' + r.out.map(function (it) {
      var k = it.k, e = it.e, act = it.open ? (map ? 'data-act="ent" data-id="' + esc(k) + '"' : 'data-act="page" data-id="person" data-p="' + esc(k) + '"') : 'data-act="toast" data-msg="Opens when you finish John ' + it.fc + '"';
      var av = it.open ? avatarOf(k, 's56') : '<span class="av s56 lk">' + I('lock', 20, 'currentColor', 2) + '</span>';
      if (map) { var ev = x.ev[k] || 0, mn = x.mn[k] || 0, reg = (PL[k.slice(6)] || [0, ''])[1];
        return '<button class="lbr' + (it.open ? '' : ' lock') + '" ' + act + '>' + av + '<span class="t"><b>' + (it.open ? esc(e.name) : 'Place locked') + '</b><span>' + (it.open ? esc(e.short || '') : 'Opens in John ' + it.fc) + '</span>' + (it.open ? '<span class="lm">' + esc(reg) + (ev ? ' · ' + ev + ' ' + plural(ev, 'event', 'events', 'events') : '') + ' · ' + mn + ' ' + plural(mn, 'mention', 'mentions', 'mentions') + '</span>' : '') + '</span>' + I(it.open ? 'right' : 'lock', 16, 'var(--accent)', 2) + '</button>'; }
      return '<button class="lbk' + (it.open ? '' : ' lock') + '" ' + act + '>' + av + '<b>' + (it.open ? esc(e.name) : 'Locked') + '</b><span class="ls">' + (it.open ? esc(lbSub(k, e)) : 'Opens in John ' + it.fc) + '</span>' + (it.open && e.firstRef ? '<span class="lr">First mentioned<b>' + esc(ref(e.firstRef)) + '</b></span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function lbChips(fid) { var f = lib.f[fid] || 'all'; return LBF[fid].map(function (c) { return '<button data-act="libf" data-id="' + c[0] + '" aria-pressed="' + (c[0] === f) + '"' + (c[0] === f ? ' class="on"' : '') + '>' + c[1] + '</button>'; }).join(''); }
  function libBody(fid) {
    var map = fid === 'bsa.map'; lib.fid = fid;
    return libTitle(map ? 'Map' : 'Characters', map ? 'The land of the Gospels: places and events' : 'The people of the Gospel and their connections') + '<div class="search lbq"><label>' + I('search', 20, 'currentColor', 2) + '<input id="lsq" type="search" autocomplete="off" placeholder="' + (map ? 'Find a place' : 'Find by name') + '" value="' + esc(lib.q[fid] || '') + '" aria-label="Search"></label></div><div class="lbc" id="lchips">' + lbChips(fid) + '</div><div id="llist">' + lbList(fid) + '</div><div style="height:100px"></div>';
  }
  function libRefresh() { var c = document.getElementById('lchips'), l = document.getElementById('llist'); if (c) c.innerHTML = lbChips(lib.fid); if (l) l.innerHTML = lbList(lib.fid); }
  app.addEventListener('input', function (e) { if (e.target.id === 'lsq') { lib.q[lib.fid] = e.target.value; libRefresh(); } });
  function pageFacts() {
    var list = BSA.discoveries.list('bsa.research', 'fact').map(function (d) { return markOf(d.id); }).filter(Boolean);
    return titled('Facts', (list.length ? '<ul class="list">' + list.map(function (g) { return '<li><button class="frow" data-act="goverse" data-id="' + g.verseId + '"><span class="thumb">' + OWL(30) + '</span><span class="t"><b>' + esc(g.mark.answer.title) + '</b><span class="s">' + esc(ref(g.verseId)) + '</span></span>' + I('right', 18, 'var(--accent)', 2) + '</button></li>'; }).join('') + '</ul>' : '<div class="empty">No facts yet<button class="btn sm" data-act="read" data-ch="4">Read John 4</button></div>'));
  }
  function pageIll() {
    var b = ill(4) || {};
    return titled('Illustrations', '<div style="margin:16px;display:grid;grid-template-columns:1fr 1fr;gap:10px">' + TEXT.chapters.map(function (c) { var bb = ill(c.n), open = H.isRead(c.n) || !!(bb && bb.image); return '<button data-act="read" data-ch="' + c.n + '" style="position:relative;height:200px;border-radius:18px;overflow:hidden;background:' + (open ? 'var(--surface)' : 'none') + ';border:' + (open ? '0' : '1px dashed rgba(242,246,248,.18)') + '">' + (bb && bb.image ? '<img loading="lazy" decoding="async" src="' + bb.image + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : '') + '<span style="position:absolute;left:12px;bottom:10px;font:900 28px/1 var(--f);color:#F2F6F8">' + c.n + '</span></button>'; }).join('') + '</div>');
  }
  var GAME_CH = 'JHN.18';
  var SP = { panel: 0, team: [], key: '', sheet: null, led: null, anim: null, cache: {}, busy: 0 };
  var SP_SC = {
    pilate: '<path d="M12 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM9 14.5L7.5 21l4.5-2.5 4.5 2.5-1.5-6.5"/>',
    order: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
    communities: '<path d="M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3 3 0 0 1 0 5.5M18 14a6 6 0 0 1 3.5 6"/>',
    treasury: '<path d="M9 4h6l-2 3h-2zM7.5 9C5 12 4.5 15.5 5.5 18c.8 2 3 3 6.5 3s5.7-1 6.5-3c1-2.5.5-6-2-9z"/>'
  };
  var SP_DESK = { praetorium: 'Praetorium', gate: 'The city gate' };
  function spSvg(d, c, s, w) { return '<svg width="' + (s || 30) + '" height="' + (s || 30) + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var SP_X = '<path d="M6 6l12 12M18 6L6 18"/>';
  var SP_IC = { folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', people: '<path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6"/>', house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8"/><path d="M6 4a2 2 0 0 0-2 2v2h4V6a2 2 0 0 0-2-2zM8 20a2 2 0 0 1-2-2V8"/><path d="M10 9h6M10 13h6"/>', purse: '<path d="M8 6l2-3h4l2 3"/><path d="M6 7h12l1.5 4.5c1 3.5-1.5 9.5-7.5 9.5S3.5 15 4.5 11.5z"/><path d="M10 13h4"/>', ring: '<circle cx="12" cy="15" r="5.5"/><path d="M9.5 9.5L8 6l4-2.5L16 6l-1.5 3.5"/><path d="M10.5 6.5h3"/>', shell: '<path d="M12 20c-4.5 0-8-3.5-8-7.5C4 8 7.5 4 12 4s8 4 8 8.5c0 4-3.5 7.5-8 7.5z"/><path d="M12 20V4M12 20L6.5 7M12 20l5.5-13M12 20L4.5 11M12 20l7.5-9"/>', letters: '<rect x="3" y="8" width="16" height="11" rx="1.5"/><path d="M3 9.5l8 5.5 8-5.5"/><path d="M6 8V5.5h15V16h-2"/>', ship: '<path d="M3 16l2 4h14l2-4z"/><path d="M12 3v13M12 4l6 9h-6M12 6l-4.5 7H12"/>' };
  var COINS = '<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true"><ellipse cx="9" cy="15.5" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="14" rx="7" ry="2.6" fill="#E8C15A"/><ellipse cx="9" cy="11" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="9.5" rx="7" ry="2.6" fill="#F2D27A"/><ellipse cx="9" cy="9.5" rx="4" ry="1.2" fill="none" stroke="#B8902E" stroke-width=".9"/><ellipse cx="15.5" cy="16" rx="5.5" ry="2.2" fill="#8A6A22"/><ellipse cx="15.5" cy="14.6" rx="5.5" ry="2.2" fill="#E8C15A"/></svg>';
  var SP_WAX = '<svg class="wax" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><path fill="#7C1F24" d="M26 2c5 0 7 4 11 5s9 0 11 5-1 8 0 13 5 7 3 12-8 4-11 8-3 7-9 7-7-4-11-3-8 4-13 1-2-8-5-11-6-5-5-10 5-6 5-11-3-9 1-12 8 0 12-2 7-2 12-2z"/><circle cx="26" cy="27" r="13" fill="none" stroke="#B4555A" stroke-width="1.6"/><path d="M22 35c-5-3-6-10-3-15M30 35c5-3 6-10 3-15M20 22l3 1M19 27l3 1M21 31l3-1M32 22l-3 1M33 27l-3 1M31 31l-3-1" fill="none" stroke="#D99A92" stroke-width="1.8" stroke-linecap="round"/><path d="M26 21l1.6 3.4 3.6.4-2.7 2.5.8 3.7-3.3-1.9-3.3 1.9.8-3.7-2.7-2.5 3.6-.4z" fill="#D99A92"/></svg>';
  function spG() { var p = H.zone('pages', { chapterId: GAME_CH }).filter(function (x) { return x.formatId === 'bsa.game'; })[0]; return p && p.sections && p.sections[0]; }
  function spKey(g) { return String(g.log) + '|' + (g.screen.id || g.screen.kind); }
  function spReduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function spAnim(el, frames, opt) {
    if (!el || !el.animate) return null;
    if (spReduced()) { frames = [{ opacity: 0 }, { opacity: 1 }]; opt = { duration: 120, fill: 'backwards' }; }
    return el.animate(frames, opt);
  }
  var SP_IN = 'cubic-bezier(.16,1,.3,1)', SP_OUT = 'cubic-bezier(.7,0,.84,0)';
  function spAct(a) {
    var ok = BSA.command('bsa.game', 'act', { chapterId: GAME_CH, action: a });
    if (ok === false) { toast('This action isn’t available right now'); return; }
    var g = spG();
    SP.anim = g && g.delta ? g.delta : null;
    SP.panel = 0; SP.team = []; SP.sheet = null;
    setTimeout(function () { spRefresh(g); }, 0);
  }
  function spTone(w) { return 't-' + ((w && w.tone) || 'own'); }
  function spCardFace(s) {
    var w = s.who || {};
    return '<div class="spc ' + spTone(w) + (s.tone === 'fall' ? ' pat' : '') + '">' + (w.portrait ? '<img src="' + w.portrait + '" alt="" draggable="false" decoding="async">' : '') + '</div>';
  }
  function spCardName(s, dos) {
    var w = s.who || {}, main = s.kind === 'ledger' ? 'Home' : w.name || w.role || w.label || '', sub = s.kind === 'ledger' ? SP_MONTH[s.home - 1] + ' month' : w.name ? w.role : '';
    if (!main) return '<div class="sp-name"></div>';
    var inner = '<b>' + esc(main) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '');
    return dos ? '<button class="sp-name dos" data-act="spsheet" data-id="p:' + esc(w.key) + '" aria-label="File: ' + esc(main) + '">' + inner + '</button>' : '<div class="sp-name">' + inner + '</div>';
  }
  function spSheetKind(s) {
    if (s.kind === 'letter' || s.kind === 'order' || s.kind === 'home') return true;
    if (s.kind === 'doc') return !s.who || s.id === 'fin_news';
    return false;
  }
  function spLines(ls, hideBy) { return (ls || []).map(function (l) { var by = l.by && l.by !== hideBy ? l.by : null; return '<div class="ln">' + (by ? '<span class="who">' + esc(by) + '</span>' : '') + '<p>' + esc(l.text) + '</p></div>'; }).join(''); }
  function spWin(s) {
    var b = '';
    if (s.kind === 'card') b = '<p class="tx">' + esc(s.text) + '</p>' + (s.quote ? '<p class="q">' + esc(s.quote.text) + '<span>' + esc(s.quote.by) + '</span></p>' : '') + (s.ask ? '<p class="ask">' + esc(s.ask) + '</p>' : '');
    else if (s.kind === 'doc') b = spLines(s.lines, s.who && s.who.name);
    else if (s.kind === 'ledger') b = '<p class="tx">The scroll with your family’s money is open on top of the deck.</p>';
    return '<div class="sp-win"><div class="wb" id="spwb">' + b + '</div><div class="more" aria-hidden="true">' + spSvg('<path d="M6 9l6 6 6-6"/>', 'currentColor', 16, 2.4) + '</div><svg class="tl" width="26" height="14" viewBox="0 0 26 14" aria-hidden="true"><path d="M0 0h26L13 14z"/></svg></div>';
  }
  var SP_MONTH = ['First', 'Second', 'Third'];
  function spHead(t, sub) { return '<header class="sh-h">' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '<h2>' + esc(t) + '</h2></header>'; }
  function spPaper(s, g) {
    var k = s.kind, cls = 'edict', b = '';
    if (k === 'letter' && (s.hand === 'family' || s.hand === 'father')) {
      cls = 'letter ' + s.hand + (s.id === 'F05' ? ' last' : '');
      b = '<span class="cord" aria-hidden="true"></span>' + spHead(s.hand === 'father' ? 'Your letter home' : 'A letter from home', s.hand === 'father' ? 'by the messenger Felix' : 'from your wife') +
        '<div class="hand">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l) + '</p>'; }).join('') + '</div>';
    } else if (k === 'letter') {
      cls = 'edict pilate';
      var from = typeof s.from === 'string' ? s.from : '';
      b = spHead(from, 'Pontius Pilate, prefect of Judea') + '<div class="serif">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l) + '</p>'; }).join('') + '</div>' + SP_WAX;
    } else if (k === 'order') {
      cls = 'order';
      b = spOrder(s, g);
    } else if (k === 'home') {
      cls = 'letter home';
      b = spHead(s.final ? 'Home' : SP_MONTH[s.home - 1] + ' month is behind you', s.final ? 'end of service' : 'news from home') + '<div class="body">' + (s.lines || []).map(function (l) { return '<p class="rv">' + (l.by ? '<span class="who">' + esc(l.by) + '</span>' : '') + esc(l.text) + '</p>'; }).join('') + '</div>';
    } else {
      var tn = s.tone || '';
      if (s.id === 'fin_news') {
        cls = 'edict news';
        var intro = (s.lines || [])[0], rest = (s.lines || []).slice(1);
        b = '<div class="from">' + (s.who ? '<img src="' + s.who.portrait + '" alt="">' : '') + '<span><b>' + esc(s.who ? s.who.name : '') + '</b>' + esc(s.who ? s.who.role : '') + '</span></div>' + spHead('The latest news') + (intro ? '<p class="lead rv">' + esc(intro.text) + '</p>' : '') +
          rest.map(function (l) { return '<div class="item rv"><span class="who">' + esc(l.by) + '</span><p>' + esc(l.text) + '</p></div>'; }).join('');
      } else if (tn === 'report') {
        cls = 'edict report';
        b = spHead('Report', (s.team || []).join(', ')) + '<b class="stamp ' + (s.result || '') + '">' + ({ full: 'Done', partial: 'Partly done', fail: 'Failed' })[s.result] + '</b>' + '<div class="body">' + spLines(s.lines, (s.team || [])[0]) + '</div>';
      } else if (tn === 'fall') {
        cls = 'edict fall';
        b = spHead(s.caseTitle || 'Order', s.title) + '<div class="body">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l.text) + '</p>'; }).join('') + '</div>' + SP_WAX;
      } else if (tn === 'bell') {
        cls = 'edict bell';
        b = '<span class="sig">' + spSvg(SP_SC[s.scale] || SP_SC.pilate, 'currentColor', 44, 1.8) + '</span>' + spHead('Troubling news', ({ pilate: 'Pilate', treasury: 'Treasury', order: 'Order', communities: 'Communities' })[s.scale]) + '<div class="body">' + spLines(s.lines) + '</div>';
      } else {
        cls = 'edict' + (tn === 'name' ? ' name' : ' wait');
        b = spHead(tn === 'name' ? (s.caseTitle || '') : (s.title || 'On duty'), tn === 'name' ? s.title : '') + '<div class="body">' + (s.lines || []).map(function (l) { return '<p class="rv">' + esc(l.text) + '</p>'; }).join('') + '</div>';
      }
    }
    return { cls: cls, html: b };
  }
  function spScroll(s) {
    var ch = SP.led || (SP.led = s.items.map(function (i) { return i.id; }));
    var shiftM = s.shiftMoney || [], inc = shiftM.filter(function (m) { return m.amount > 0; }), out = shiftM.filter(function (m) { return m.amount < 0; });
    var start = s.start != null ? s.start : s.purse - shiftM.reduce(function (a, m) { return a + m.amount; }, 0);
    var row = function (l, v, cls) { return '<div class="lr' + (cls ? ' ' + cls : '') + '"><span>' + l + '</span><b>' + v + '</b></div>'; };
    var plus = function (n) { return '+' + n; }, minus = function (n) { return '−' + Math.abs(n); };
    var h = '<h3 class="st">' + (SP_MONTH[s.home - 1] || 'Month ' + s.home) + ' month is behind you</h3><p class="sub">What came in, what went out, and what to send your family</p>' + row('Was in the purse', Math.max(0, start), 'base');
    var ins = (s.salary ? row('Pay', plus(s.salary), 'in') : '') + inc.map(function (m) { return row(esc(m.label), plus(m.amount), 'in'); }).join('');
    var outs = out.map(function (m) { return row(esc(m.label), minus(m.amount), 'out'); }).join('') + (s.move ? row('Move', minus(s.move), 'out') : '') +
      (s.rent ? row(spSvg('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>', 'currentColor', 14, 2.2) + esc(s.rent.label) + (s.rent.debt ? ' · with debt' : ''), minus(s.rent.due), 'out') : '');
    if (ins) h += '<span class="sh in">Came in</span>' + ins;
    if (outs) h += '<span class="sh out">Went out</span>' + outs;
    if (s.short) h += row('Not enough, borrowed', '−' + s.short, 'out');
    h += row('On hand', s.budget, 'mid');
    var cost = function (i) { return ch.indexOf(i.id) >= 0 ? i.amount : (i.min != null ? i.min : 0); };
    var sum = s.items.reduce(function (a, i) { return a + cost(i); }, 0), left = s.budget - sum;
    h += '<span class="sh">' + (s.family ? 'Family · choose how much to send' : 'Home · check what you’ll pay for') + '</span>' + s.items.map(function (i) { var on = ch.indexOf(i.id) >= 0; return '<button class="lr chk' + (on ? ' on' : '') + '" data-act="spled" data-id="' + i.id + '" aria-pressed="' + on + '"><span><i class="bx">' + (on ? spSvg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'currentColor', 14, 3) : '') + '</i>' + esc(i.label) + (!on && i.min != null ? ' · less by ' + (i.amount - i.min) : '') + '</span><b>−' + cost(i) + '</b></button>' + (!on && i.min != null ? '<p class="sub nt">' + (i.prev ? 'You’ve already sent less before. ' : '') + 'Your wife will write: “' + esc(i.missed || '') + '”</p>' : ''); }).join('') + (s.items.some(function (i) { return i.min != null; }) ? '<p class="sub">A check mark means you send the full amount. Clear it to send less.</p>' : '');
    var cheapest = Math.min.apply(null, s.items.map(function (i) { return i.amount; }).concat([Infinity]));
    var can = ch.length > 0 || cheapest > s.budget || s.items.some(function (i) { return i.min != null; });
    return '<div class="sp-scroll" role="dialog" aria-label="Month’s total"><div class="rod"></div><div class="wb">' + h + '</div><div class="foot">' + row(left < 0 ? 'Short by' : 'Left over', left < 0 ? minus(left) : left, 'tot' + (left < 0 ? ' neg' : '')) + (s.rome ? row(esc(s.rome.label) + (s.rome.left ? ' · paydays ahead: ' + s.rome.left : ''), Math.max(0, left) + ' of ' + s.rome.target, 'base') : '') +
      '<button class="go" data-act="spgo"' + (can ? '' : ' disabled') + '>' + (can ? 'Continue' : 'Check at least one expense') + '</button></div><div class="rod b"></div></div>';
  }
  function spOrder(s, g) {
    var n = s.slots || 1, team = SP.team.slice(0, n), pick = g.agents[team[0]], od = pick && pick.odds;
    return spHead(s.title, 'Assignment · ' + '★'.repeat(s.stars || 1)) + (s.text ? '<p class="lead">' + esc(s.text) + '</p>' : '') +
      '<div class="opk">' + g.agents.map(function (a) { var on = team.indexOf(a.index) >= 0; return '<button class="opa' + (on ? ' on' : '') + '" data-act="spag" data-id="' + a.index + '"' + (a.free ? '' : ' disabled') + ' aria-pressed="' + on + '"><img src="' + a.portrait + '" alt=""><span>' + esc(a.name) + '<em>' + esc(a.free ? a.skill : 'busy') + '</em></span></button>'; }).join('') + '</div>' +
      '<p class="oh" aria-live="polite">' + (team.length ? esc((pick || {}).name || '') + (od ? ' — ' + esc(od.label.toLowerCase()) : '') : 'Whom will you send? What each person can do is written under the name.') + '</p>' +
      '<div class="obt">' + (s.noDefer ? '' : '<button class="sec" data-act="spdefer">Put off</button>') + '<button class="pri" data-act="spsend"' + (team.length ? '' : ' disabled') + '>Send</button></div>';
  }
  function spTopHtml(g) {
    var h = g.hud, dp = SP.anim && SP.anim.purse;
    return '<button class="hb" data-act="spmenu" data-id="pause" aria-label="To the game menu (your game is saved)">' + spSvg(SP_X, '#D9CCB4', 20, 2) + '</button><div class="nm"><b>' + esc(h.name) + '</b><span>Month ' + h.shift + (h.turns ? ' · request ' + h.turn + ' of ' + h.turns : '') + '</span></div>' +
      '<button class="hb purse' + (dp ? ' chg' : '') + '" data-act="spobj" data-id="purse" aria-label="Purse: ' + h.purse + ' denarii"><span class="chip">' + COINS + '<b>' + h.purse + '</b></span></button>' +
      '<button class="hb" data-act="spsheet" data-id="people" aria-label="Files: your people and those you’ve met"><span class="chip">' + spSvg(SP_IC.people, 'currentColor', 18, 2) + '</span></button>';
  }
  function spScaleState(v, edge) { return edge || v <= 0 || v >= 100 ? 'edge' : v <= 15 || v >= 85 ? 'near' : ''; }
  function spScalesHtml(g) {
    return g.hud.scales.map(function (x) {
      var v = Math.max(0, Math.min(100, x.value)), ic = SP_SC[x.id] || SP_SC.pilate;
      return '<button class="sc ' + spScaleState(v, x.edge) + '" data-act="spschelp" data-id="' + x.id + '" aria-label="' + esc(x.label) + (v <= 15 ? ', almost empty' : v >= 85 ? ', almost at the limit' : '') + '"><span class="pv" aria-hidden="true"></span><span class="ic">' + spSvg(ic, 'rgba(239,230,216,.24)', 30, 2) + '<span class="fc" style="transform:translateY(' + (100 - v) + '%)"><span style="transform:translateY(-' + (100 - v) + '%)">' + spSvg(ic, 'currentColor', 30, 2) + '</span></span></span><span class="lab">' + esc(x.label) + '</span></button>';
    }).join('');
  }
  function spDeskItems(g) { return (g.desk || []).filter(function (o) { return o.kind !== 'purse'; }); }
  function spDeskHtml(g) {
    var keep = spDeskItems(g);
    return '<span class="dl">' + esc(SP_DESK[(g.table || {}).desk] || '') + '</span><div class="row">' + (g.agents || []).filter(function (a) { return !a.dismissed; }).map(function (a) {
      var on = SP.team.indexOf(a.index) >= 0;
      return '<button class="tok' + (a.free ? '' : ' busy') + (on ? ' on' : '') + '" data-act="spag" data-id="' + a.index + '" aria-label="' + esc(a.name) + (a.onMission ? ', on assignment' : '') + '"><span class="coin"><img src="' + a.portrait + '" alt=""></span><span class="tn">' + esc(a.name) + '</span></button>';
    }).join('') + '<span class="sep" aria-hidden="true"></span><button class="tok keep" data-act="spsheet" data-id="keep" aria-label="Home: letters and things, ' + keep.length + '"><span class="coin">' + spSvg(SP_IC.house, '#3A2E24', 22, 1.9) + (keep.length ? '<i>' + keep.length + '</i>' : '') + '</span><span class="tn">Home</span></button></div>';
  }
  function spLabels(s) {
    if (s.kind === 'finale') return ['', ''];
    return [(s.left && s.left.label) || 'Next', (s.right && s.right.label) || 'Next'];
  }
  function spA11y(s) {
    if (s.input !== 'swipe' && s.input !== 'tap') return '';
    var lb = spLabels(s), b = function (side, t) { return '<button type="button" data-side="' + side + '">' + esc(t) + '</button>'; };
    return '<div class="sp-a11y" role="group" aria-label="Answers">' + (lb[0] === lb[1] ? b('right', lb[1]) : b('left', lb[0]) + b('right', lb[1])) + '</div>';
  }
  function spTeaching(g, s) { return (s.input === 'swipe' || s.input === 'tap') && g.log <= 1 && !BSA.storage.get('bsa.game', 'taught', false); }
  function spMainHtml(g, s) {
    var lb = spLabels(s), teach = spTeaching(g, s);
    var card = function (inner, cls, label) {
      return '<div class="sp-card' + (cls ? ' ' + cls : '') + '" id="spcard" tabindex="0" role="group" aria-roledescription="card" aria-label="' + esc(label) + '">' + inner + '<div class="bandw" aria-hidden="true"><div class="band"><span></span></div></div></div>';
    };
    var hint = s.input === 'swipe' || s.input === 'tap' ? ' Left and right arrows: “' + lb[0] + '”, “' + lb[1] + '”.' : '';
    var line = teach ? '<p class="sp-teach">Drag the card to the side</p>' : '';
    if (spSheetKind(s)) {
      var p = spPaper(s, g);
      return '<div class="sp-big' + (s.kind === 'order' ? ' static' : '') + '"><div class="sp-cw big"><span class="sp-back b1"></span><span class="sp-back b2"></span>' +
        card('<div class="paper ' + p.cls + '"><div class="pb" id="spwb">' + p.html + '</div></div>', 'big', (s.kind === 'order' ? 'Assignment' : 'Sheet') + '.' + (s.kind === 'order' ? '' : hint)) + '</div>' + line + spA11y(s) + '</div>';
    }
    var dz = s.who && (g.dossier || []).filter(function (d) { return d.key === s.who.key; })[0];
    return '<div class="sp-wz">' + spWin(s) + '</div><div class="sp-stage"><div class="sp-cw"><span class="sp-back b1"></span><span class="sp-back b2"></span>' +
      card(s.kind === 'ledger' ? '<div class="spc t-own house">' + spSvg(SP_IC.house, '#F1E6D2', 72, 1.5) + '</div>' : spCardFace(s), '',
        (s.who ? s.who.label + '.' : '') + hint) + '</div>' + spCardName(s, dz && (dz.facts || []).length) + line + spA11y(s) + '</div>';
  }
  function spFinalHtml(g, s) {
    var notes = BSA.storage.get('bsa.game', 'notes', {}) || {};
    var rv = function (x) { return '<div class="fr">' + x + '</div>'; };
    var h = rv('<span class="kick">Three months in Caesarea</span><h1>End of part one</h1>');
    if ((s.news || []).length) h += rv('<h2>What you leave behind</h2>' + s.news.map(function (n) { return '<div class="item"><span class="who">' + esc(n[0]) + '</span><p>' + esc(n[1]) + '</p></div>'; }).join(''));
    if (s.home) h += rv('<h2>Home</h2><p>' + esc(s.home) + '</p>');
    if ((s.reflect || []).length) h += rv('<h2>Questions for yourself</h2><p class="mute">There are no right answers here. Think it over or write it down; only you can see it.</p>' + s.reflect.map(function (q, i) {
      var v = notes[q.id] || '';
      return '<div class="ask"><p>' + esc(q.text) + '</p>' + (v ? '' : '<button class="nb" data-note="' + i + '">Write down a thought</button>') + '<textarea data-q="' + esc(q.id) + '" rows="3" aria-label="Your thought: ' + esc(q.text) + '"' + (v ? '' : ' hidden') + ' placeholder="Your thought…">' + esc(v) + '</textarea></div>';
    }).join(''));
    h += rv('<h2>Read on</h2><p>' + esc((s.lines || []).slice(1).join(' ')) + '</p>' +
      '<button class="pri" data-act="spref" data-id="' + esc(s.gestures.right.ref) + '">' + esc(s.gestures.right.label) + '</button>' +
      (s.gestures.alt ? '<button class="sec" data-act="spref" data-id="' + esc(s.gestures.alt.ref) + '">' + esc(s.gestures.alt.label) + '</button>' : ''));
    h += rv('<div class="row"><button class="sec" data-act="spsheet" data-id="truth">What’s true here</button><button class="sec" data-act="spsheet" data-id="people">File</button></div><button class="ghost" data-act="greset">' + esc(s.gestures.left.label === 'Start over' ? 'Play again' : s.gestures.left.label) + '</button><p class="mute fin-end">' + esc(s.deck.plate) + '</p>');
    return '<div class="sp-final" id="spfinal">' + h + '</div>';
  }
  function spOverHtml(g, s) { return (s.kind === 'ledger' ? spScroll(s) : '') + (SP.sheet ? spSheet(g) : ''); }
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
    if (!st.enabled) return titled('Pilate’s Deputy', '<div class="game">' + I('game', 40, 'var(--accent)', 1.6) + '<b style="font:900 20px var(--f)">The game is turned off</b><span class="meta">' + esc((st.blockedBy || []).map(function (b) { return b.label; }).join(' · ') || 'Turn on the “Pilate’s Deputy” format in the Workshop.') + '</span><button class="btn sm ghost" data-act="page" data-id="format" data-p="bsa.game">Open format settings</button></div>');
    var g = spG(); if (!g || !g.screen) return titled('Pilate’s Deputy', '<div class="game"><b>The game didn’t load</b></div>');
    var vis = ui.stack[ui.stack.length - 1]; if (SP.visit !== vis) { SP.visit = vis; SP.menu = true; SP.msheet = null; SP.mconf = false; SP.sheet = null; }
    if (SP.menu) return spMenu(g);
    SP.fresh = spFresh(g);
    var p = spParts(g);
    SP.cache = p;
    return '<div class="' + p.cls + '" id="sp"><header class="sp-top">' + p.top + '</header><div class="sp-sc" role="group" aria-label="Scales">' + p.sc + '</div><div class="sp-main">' + p.main + '</div><div class="sp-desk d-' + esc((g.table || {}).desk || 'praetorium') + '">' + p.desk + '</div><div class="sp-over">' + p.over + '</div><div class="sp-help" role="status" aria-live="polite"></div><div class="sp-live" aria-live="polite"></div></div>';
  }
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
  var SP_NAMES = { pilate: 'Pilate', treasury: 'Treasury', order: 'Order', communities: 'Communities' };
  function spSay(g) {
    var live = document.querySelector('.sp-live'); if (!live) return;
    var parts = SP.anim.scales.filter(function (x) { return x.d; }).map(function (x) { return SP_NAMES[x.id] + (x.d > 0 ? ' higher' : ' lower'); });
    if (SP.anim.purse) parts.push('purse ' + (SP.anim.purse > 0 ? 'has grown' : 'has shrunk'));
    live.textContent = parts.join(', ');
  }
  function spRec() {
    var r = H.readCount(); if (r >= LAST) return '';
    return '<div class="sp-rec" role="note"><b>A tip before you play</b><span>You can play right away. The Gospel of John will help you understand this story more deeply, and chapters 18 and 19 tell about Pilate himself. Read so far: ' + r + ' of ' + LAST + '.</span></div>';
  }
  function spTruthHtml(g) {
    var t = g.truth; if (!t) return '';
    var sec = function (h, list) { return '<h3>' + h + '</h3><ul>' + list.map(function (x) { return '<li><p>' + esc(x[0]) + '</p>' + (x[1] ? '<cite>' + esc(x[1]) + '</cite>' : '') + '</li>'; }).join('') + '</ul>'; };
    return '<span class="who">What’s true here</span>' + sec('What really happened', t.real) + sec('Invented for the game', t.made) + '<p class="mute">' + esc(t.note) + '</p>';
  }
  function spPopup(body, close, label) {
    return '<div class="sp-ov" ' + close + '></div><div class="sp-pop" role="dialog" aria-label="' + esc(label || '') + '"><div class="wb">' + body + '</div><button class="x" ' + close + ' aria-label="Close">' + spSvg(SP_X, 'currentColor', 18, 2.2) + '</button></div>';
  }
  function spMenu(g) {
    var prog = g.log > 1 && !g.finished, b = function (id, t, cls) { return '<button class="' + (cls || 'sec') + '" data-act="spmenu" data-id="' + id + '">' + t + '</button>'; };
    var sheets = {
      help: ['How to play', ['Live through three months in Pilate’s service. Keep order in the city, take care of your family, and decide what price you’re willing to pay to help the people you answer for.', 'The people of Caesarea come to you with requests. Drag the card to the side to see an answer, then release it farther out. Until you let go, dots above the scales show which ones the decision will touch; a bigger dot means a stronger effect.', 'At the top are four scales: Pilate, treasury, order, communities. If any of them reaches the edge, the prefect will take away your authority. An empty scale is dangerous, and so is a full one: too much trust stirs up envy too.', 'At the bottom are your people, the beneficiarii: soldiers detached for special assignments. When an assignment comes, choose the person who suits it, because the outcome moves the scales.', 'At the end of the month your purse opens: your pay, gifts, and what to send your family. Housing and bread for the family always come first. Firewood and a doctor can be paid in full or in part.', 'You can also play without dragging: tap the left or right side of the card to see the answer, and tap again to choose it. On a computer the arrow keys work the same way. Tapping the name under the card opens the person’s file.']],
      about: ['About the game', ['You play a fictional aide to Pontius Pilate. His work, family, and visitors were created for this story. Caesarea Maritima in AD 29 is real.', 'The money in the game is simplified: the pay and prices were made up for the game.', 'Jesus does not appear in the game. News of Him reaches the hero through rumors and letters.', 'Game 16+. Story by Samuil, BSA.']] };
    var sh = SP.msheet && sheets[SP.msheet];
    var pop = '';
    if (SP.msheet === 'truth') pop = spPopup(spTruthHtml(g), 'data-act="spmenu" data-id="close"', 'What’s true here');
    else if (sh) pop = spPopup('<span class="who">' + sh[0] + '</span>' + sh[1].map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + (SP.msheet === 'about' ? '<button class="go" data-act="spmenu" data-id="truth">What’s true here</button>' : ''), 'data-act="spmenu" data-id="close"', sh[0]);
    var main = prog ? b('go', 'Continue', 'pri') + b('new', SP.mconf ? 'Start over for sure?' : 'New game', SP.mconf ? 'warn' : 'sec') : g.finished ? b('go', 'Open the ending', 'pri') + b('new', 'New game') : b('new', 'New game', 'pri');
    return '<div class="screen sp spm" id="sp"><div class="cov" style="background-image:url(formats/game/assets/cover.webp)"></div><div class="shade"></div>' +
      '<button class="hb x" data-act="spmenu" data-id="exit" aria-label="Leave the game">' + spSvg(SP_X, '#EFE6D8', 20, 2) + '</button>' +
      '<div class="mt"><span class="k">Caesarea Maritima · AD 29</span><h1>Pilate’s<br>Deputy</h1><span class="age">Game 16+</span></div>' +
      '<div class="mb">' + spRec() + main + '<div class="row">' + b('help', 'How to play') + b('about', 'About the game') + '</div></div>' + pop + '</div>';
  }
  function spPerson(d) {
    var w = d.who;
    return '<div class="dos"><div class="dp ' + spTone(w) + '">' + (w.portrait ? '<img src="' + w.portrait + '" alt="">' : '') + '</div><div class="dt"><b>' + esc(w.name || w.role) + '</b><span>' + esc(w.name ? w.role : '') + '</span><em>' + (d.first ? 'First met · month ' + d.first : '') + (d.times > 1 ? ' · meetings: ' + d.times : '') + '</em></div></div>' +
      ((d.facts || []).length ? '<ul class="facts">' + d.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '<p class="mute">You haven’t decided anything about this person yet.</p>');
  }
  function spAgInfo(a) {
    var f0 = String((a.facts || [])[0] || ''), m = /strength\s*(\d)/i.exec(f0);
    return { rank: f0.split(' · ')[0] || 'Beneficiarius', pow: m ? +m[1] : 0, traits: (a.facts || []).slice(1),
      st: a.dismissed ? ['off', 'Dismissed'] : a.onMission ? ['mis', 'On assignment'] : a.free ? ['free', 'Free'] : ['busy', 'Busy'] };
  }
  function spPips(n) { var h = ''; for (var i = 1; i <= 3; i++) h += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return '<span class="pips" aria-label="Strength ' + n + ' of 3">' + h + '</span>'; }
  function spPeople(g) {
    var ag = (g.agents || []), met = (g.dossier || []);
    var h = '<span class="who">File</span><div class="dsec"><b>Your people</b><span>' + ag.filter(function (a) { return !a.dismissed; }).length + '</span></div><div class="agrid">' + ag.map(function (a) {
      var k = spAgInfo(a);
      return '<button class="agc s-' + k.st[0] + '" data-act="spsheet" data-id="a:' + a.index + '"><span class="ph"><img src="' + (a.full || a.portrait) + '" alt=""></span><b>' + esc(a.name) + '</b><span class="sk">' + esc(a.skill || k.rank) + '</span>' + spPips(k.pow) + '<span class="stp">' + k.st[1] + '</span></button>';
    }).join('') + '</div>';
    h += '<div class="dsec"><b>People you’ve met</b><span>' + met.length + '</span></div>' + (met.map(function (d) { return '<button class="cr pr" data-act="spdos" data-id="' + esc(d.key) + '">' + (d.who.portrait ? '<img src="' + d.who.portrait + '" alt="" loading="lazy">' : '') + '<span><b>' + esc(d.who.name || d.who.role) + '</b>' + esc(d.who.name ? d.who.role : '') + '</span>' + ((d.facts || []).length ? '<em>' + d.facts.length + '</em>' : '') + '</button>'; }).join('') || '<p class="mute">No one yet. People will appear here after you first meet them.</p>');
    return h;
  }
  function spAgent(g, i) {
    var a = (g.agents || [])[i]; if (!a) return '<p>This person is not in your service.</p>';
    var k = spAgInfo(a);
    return '<button class="dback" data-act="spsheet" data-id="people">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'File</button>' +
      '<div class="agh"><span class="ph"><img src="' + (a.full || a.portrait) + '" alt=""></span><div><span class="who">' + esc(k.rank) + '</span><b>' + esc(a.name) + '</b><span class="stp s-' + k.st[0] + '">' + k.st[1] + '</span></div></div>' +
      '<div class="agst"><div><span>Strength</span>' + spPips(k.pow) + '</div><div><span>Skill</span><b>' + esc(a.skill || '—') + '</b></div></div>' +
      (k.traits.length ? '<ul class="facts">' + k.traits.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="mute">' + (a.dismissed ? 'Dismissed from service and no longer takes assignments.' : a.onMission ? 'Away on an assignment. Will return with news.' : 'Waiting for an assignment. When an order comes, choose this person.') + '</p>';
  }
  var SP_KEEPIC = { ring: 'ring', shell: 'shell', ship: 'ship', letters: 'letters' };
  function spSheet(g) {
    var b = '', id = SP.sheet, label = 'File';
    if (id === 'people') b = spPeople(g);
    else if (id === 'truth') { b = spTruthHtml(g); label = 'What’s true here'; }
    else if (id === 'keep') {
      label = 'Home';
      var items = spDeskItems(g);
      b = '<span class="who">Home</span>' + (items.map(function (o) { return '<button class="cr pr keep" data-act="spobj" data-id="' + esc(o.id) + '"><i>' + spSvg(SP_IC[SP_KEEPIC[o.icon]] || SP_IC.scroll, 'currentColor', 22, 1.8) + '</i><span><b>' + esc(o.title) + '</b></span></button>'; }).join('') || '<p class="mute">Letters from home, and the things you keep for your family, will be here.</p>');
    }
    else if (id.indexOf('p:') === 0) { var d = (g.dossier || []).filter(function (x) { return x.key === id.slice(2); })[0]; b = d ? (SP.fromList ? '<button class="dback" data-act="spsheet" data-id="people">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'File</button>' : '') + spPerson(d) : '<p>You haven’t met this person yet.</p>'; }
    else if (id.indexOf('a:') === 0) b = spAgent(g, +id.slice(2));
    else if (id.indexOf('o:') === 0) {
      var o = (g.desk || []).filter(function (x) { return x.id === id.slice(2); })[0] || {};
      label = o.title || '';
      if (o.kind === 'purse') return '<div class="sp-ov" data-act="spsheet" data-id=""></div><div class="sp-purse" role="dialog" aria-label="Purse"><div class="flap"></div><div class="in"><div class="coins">' + COINS + COINS + COINS + '</div><b class="sum">' + o.amount + ' <small>den.</small></b>' +
        '<div class="slip"><span class="who">This month</span>' + ((o.entries || []).length ? o.entries.map(function (m) { return '<div class="lr ' + (m.amount > 0 ? 'in' : 'out') + '"><span>' + esc(m.label) + '</span><b>' + (m.amount > 0 ? '+' : '−') + Math.abs(m.amount) + '</b></div>'; }).join('') : '<p class="mute">No money came in or went out.</p>') + '</div></div>' +
        '<button class="x" data-act="spsheet" data-id="" aria-label="Close">' + spSvg(SP_X, 'currentColor', 18, 2.2) + '</button></div>';
      b = '<button class="dback" data-act="spsheet" data-id="keep">' + spSvg('<path d="M15 6l-6 6 6 6"/>', 'currentColor', 16, 2.2) + 'Home</button><span class="who">' + esc(o.title || '') + '</span>' + (o.lines || []).map(function (l) { return '<p' + (o.id === 'letters' ? ' class="hand"' : '') + '>' + esc(l) + '</p>'; }).join('');
    }
    return spPopup(b, 'data-act="spsheet" data-id=""', label);
  }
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
  function spFit(wb) {
    var win = wb.parentNode;
    wb.classList.remove('tight');
    if (wb.scrollHeight - wb.clientHeight > 4) wb.classList.add('tight');
    var upd = function () { var over = wb.scrollHeight - wb.clientHeight; win.classList.toggle('ovf', over > 4); win.classList.toggle('atend', wb.scrollTop >= over - 4); };
    wb.addEventListener('scroll', upd, { passive: true }); upd();
  }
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
    function preview(side, p) {
      if (shown && shown !== side) marks[shown].forEach(function (m) { m.pv.style.opacity = ''; m.b.classList.remove('big'); });
      shown = side;
      if (!side) return;
      marks[side].forEach(function (m) { m.pv.style.opacity = Math.min(1, p * 1.6); m.b.classList.toggle('big', m.size > 1); });
    }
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
      band.style.opacity = side ? p : 0;
      band.style.transform = 'translate3d(0,' + ((p - 1) * 14).toFixed(1) + 'px,0) rotate(' + (-deg * .9).toFixed(2) + 'deg)';
      preview(p > .05 ? side : null, p);
    }
    card.spShow = show;
    function glide(dx, ms) {
      var from = card.style.transform || 'none', op = band.style.opacity || 0, bf = band.style.transform || 'none';
      show(dx, 0, 0);
      if (spReduced() || !card.animate) return;
      card.animate([{ transform: from }, { transform: card.style.transform || 'none' }], { duration: ms, easing: SP_IN });
      band.animate([{ opacity: op, transform: bf }, { opacity: band.style.opacity, transform: band.style.transform }], { duration: ms, easing: SP_IN });
    }
    function live(t) { var l = root.querySelector('.sp-live'); if (l) l.textContent = t; }
    var peeked = null, peekAt = 0;
    function settle() { peeked = null; glide(0, 260); }
    function peek(side) {
      w = card.offsetWidth; H0 = card.offsetHeight; card.spTouched = true; card.style.transition = '';
      peeked = side; peekAt = Date.now();
      glide((side === 'left' ? -1 : 1) * w * (card.classList.contains('big') ? .2 : .26), 240);
      live('Answer: ' + lb[side === 'left' ? 0 : 1] + '. Tap again to choose it.');
    }
    function choose(side) {
      if (SP.busy > Date.now()) return;
      if (peeked !== side) peek(side);
      else if (Date.now() - peekAt > 280) commit(side, 0);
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
        else if (id === 'exit') { var ge = spG(); if (ge && ge.log > 1 && !ge.finished) setTimeout(function () { toast('Game saved: “Continue” will bring you back to the same place'); }, 0); ui.stack.pop(); render(); }
        else { SP.msheet = id === 'close' ? null : id; render(); }
        break;
      case 'spled': var c = SP.led || [], i = c.indexOf(id); if (i >= 0) c.splice(i, 1); else c.push(id); SP.led = c; spRefresh(); break;
      case 'spgo': case 'spstamp': spAct({ t: 'ledger', checked: (SP.led || []).slice() }); break;
      case 'spag':
        var ag = g.agents[+id]; if (!ag) break;
        if (s.kind !== 'order') { SP.sheet = 'a:' + id; spRefresh(); break; }
        if (!ag.free) { toast(ag.onMission ? ag.name + ' on assignment' : ag.name + ' busy'); break; }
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
    var SYN = [['sea', 'lake'], ['walk', 'went'], ['guy', 'man'], ['lady', 'woman']];
    function alts(t) { var r = [t.slice(0, Math.max(4, t.length - 2))]; SYN.forEach(function (g) { if (g.some(function (a) { return t.indexOf(a) === 0; })) r = r.concat(g); }); return r; }
    function tm(w, t) { return alts(t).some(function (a) { return w.some(function (x) { return x.indexOf(a) === 0; }); }); }
    function wm(text) { var w = nrm(text).split(/[^a-z0-9]+/); return q.split(/\s+/).every(function (t) { return tm(w, t); }); }
    if (q.length > 1) {
      var gp = gPlan(), seen = {};
      function addEv(ev, hint) { if (seen[ev.id]) return; seen[ev.id] = 1; found.push({ t: ev.title, v: ev.ref.split('-')[0], s: ref(ev.ref.split('-')[0]) + (ev.ref.indexOf('-') > 0 ? '–' + ev.ref.split('-')[1].split('.').pop() : '') + ' · ' + (hint || 'Event') }); }
      (ENT.events || []).forEach(function (ev) { if (wm(ev.title)) addEv(ev); });
      for (var n = 1; n <= LAST; n++) { var gt = gp && gp.chapters && gp.chapters[n - 1]; if (gt && wm(gt.title)) found.push({ t: gt.title, v: 'JHN.' + n + '.1', s: 'John ' + n + ' · Chapter ' + n }); }
      Object.keys(ENT.entities).forEach(function (k) { var e = ENT.entities[k]; if (e.type !== 'group' && (wm(e.name) || (e.aka || []).some(wm))) { (k.indexOf('place:') === 0 ? places : people).push(k); if (k.indexOf('place:') === 0) plEvents(k).forEach(function (ev) { addEv(ev, e.name); }); } });
      var qw = q.replace(/[^a-z0-9\s]+/g, ' ').split(/\s+/).filter(Boolean), exact = [], loose = [];
      TEXT.chapters.forEach(function (c) { c.verses.forEach(function (v) {
        if (nrm(v.t).indexOf(q) >= 0) return exact.push(v);
        var w = nrm(v.t).replace(/[^a-z0-9\s]+/g, ' ').split(/\s+/);
        if (qw.length && qw.every(function (t) { return tm(w, t); })) loose.push(v);
      }); });
      verses = exact.concat(loose);
      var rm = /^(?:(?:jn|john)\.?\s*)?(\d{1,2})\s*[:,.\s]\s*(\d{1,3})$/.exec(q), rc = /^(?:(?:jn|john|ch|chapter)\.?\s*)(\d{1,2})$/.exec(q);
      if (rc && +rc[1] >= 1 && +rc[1] <= LAST) found.unshift({ t: 'Chapter ' + +rc[1], v: 'JHN.' + +rc[1] + '.1', s: 'John ' + +rc[1] + ' · Go to chapter' });
      var mq = /(^|\s)(meet|material|group|question)/.test(q) ? /\d{1,2}/.exec(q) : null, mch = mq && +mq[0] >= 1 && +mq[0] <= LAST ? +mq[0] : ui.ch;
      if (/(^|\s)(meet|material|group|question)/.test(q) && (window.BSA_MEETING || {})['JHN.' + mch]) found.unshift({ t: 'Meeting material', v: 'JHN.' + mch + '.1', a: 'meet', c: mch, s: 'Meeting material · John ' + mch });
      if (rm) { var rv = null; TEXT.chapters.forEach(function (c) { c.verses.forEach(function (v) { if (v.id === 'JHN.' + +rm[1] + '.' + +rm[2]) rv = v; }); }); if (rv) verses = [rv].concat(verses.filter(function (v) { return v !== rv; })); }
    }
    function hl(t) { var i = nrm(t).indexOf(q); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); }
    function erows(l) { return '<div class="elist" style="padding-top:0">' + l.slice(0, 6).map(function (k) { return '<button class="erow" data-act="ent" data-id="' + esc(k) + '">' + avatarOf(k) + '<span class="t"><b>' + esc(ent(k).name) + '</b><span>' + esc(ent(k).short || '') + '</span></span></button>'; }).join('') + '</div>'; }
    var fm = q.length > 1 ? fmtFind(q) : [];
    var body = '<div class="search"><label>' + I('search', 20, 'currentColor', 2) + '<input id="sq" type="search" placeholder="A word, name, place, or format" value="' + esc(sq) + '" aria-label="Search"></label><button class="scancel" style="height:44px;color:#C9D5DA;font:500 15px var(--f)" data-act="back">Cancel</button></div>';
    if (found.length) body += '<div class="sec-h">Chapters and events <span class="meta">' + found.length + '</span></div><div class="elist" style="padding-top:0">' + found.slice(0, 8).map(function (x) { return '<button class="erow" data-act="' + (x.a || 'goverse') + '" data-id="' + x.v + '"' + (x.c ? ' data-ch="' + x.c + '"' : '') + '><span class="evi">' + I('book', 20) + '</span><span class="t"><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></span></button>'; }).join('') + '</div>';
    if (people.length) body += '<div class="sec-h">Characters</div>' + erows(people);
    if (places.length) body += '<div class="sec-h">Places</div>' + erows(places);
    if (fm.length) body += '<div class="sec-h">Formats</div><div class="elist" style="padding-top:0">' + fm.join('') + '</div>';
    if (verses.length) body += '<div class="sec-h">In the text <span class="meta">' + verses.length + '</span></div>' + verses.slice(0, 20).map(function (v) { return '<button class="vres" data-act="goverse" data-id="' + v.id + '"><span class="mono">' + esc(ref(v.id)) + '</span><span>' + hl(v.t) + '</span></button>'; }).join('');
    if (q.length > 1 && !fm.length && !people.length && !places.length && !found.length && !verses.length) body += '<div class="empty">Nothing found<br><span class="meta">You can search by words, names, or a reference like “3:16”</span></div>';
    if (q.length < 2) body += (rq().length ? '<div class="sec-h">Recent</div><div class="sqex">' + rq().map(function (w) { return '<button data-act="sqex" data-id="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>' : '') + '<div class="sec-h">Try</div><div class="sqex">' + ['The raising of Lazarus', 'Nicodemus', 'well', 'Samaria', 'God is Spirit'].map(function (w) { return '<button data-act="sqex" data-id="' + w + '">' + w + '</button>'; }).join('') + '</div>';
    return '<div class="screen"><div class="scroll">' + body + '<div class="pad-nav"></div></div></div>';
  }
  var PCAT = {}, PCS = {};
  Object.keys(FDIR).forEach(function (k) { PCAT[k] = [FDIR[k].name, FDIR[k].color]; PCS[k] = FDIR[k].short; });
  function pcIco(c, sz, col) { return factIcon(c, sz, col || PCAT[c][1]); }
  var MOBJ = {};
  function isM(id) { return String(id).indexOf('map:') === 0; }
  var MAT = null;
  function atOf(k) { var b = placeBlock(k), m = b && /[?&]place=([^&]*)/.exec(b.embed || ''); return m ? decodeURIComponent(m[1]) : ''; }
  function mapEnt(spec) {
    if (!H.on('bsa.map')) return null;
    if (!MAT) { MAT = {}; Object.keys(ENT.entities).forEach(function (k) { var at = k.indexOf('place:') === 0 && atOf(k); if (at && (!MAT[at] || k === at || (MAT[at] !== at && INNER_BY[MAT[at]] && !INNER_BY[k]))) MAT[at] = k; }); }
    return MAT[spec] || null;
  }
  function mapId(spec) { return mapEnt(spec) || 'map:' + spec; }
  function mCol(c) {
    if (Array.isArray(c)) return c; var m = /^#?([0-9a-f]{6})$/i.exec(c || '#7d8a90'); if (!m) return null;
    var n = parseInt(m[1], 16), g = [0x1c, 0x27, 0x2c];
    function mx(k) { return '#' + [16, 8, 0].map(function (s, j) { var v = Math.round(((n >> s) & 255) * (1 - k) + g[j] * k); return ('0' + v.toString(16)).slice(-2); }).join(''); }
    return [mx(0.55), mx(0.72)];
  }
  function mBlock(id) {
    var key = String(id).slice(4), c = MOBJ[key] || {};
    return { desc: c.desc || '', sub: c.sub || '', region: c.region || '', certainty: c.certainty || '', color: mCol(c.color), subtitle: c.kind || 'Place on the map', tagSet: c.tags || (c.kind ? { type: c.kind } : null),
      flatEmbed: /^(pt|place|region|unit|area):/.test(key) ? 'map/index.en.html?preview=1&flat=1&place=' + encodeURIComponent(key) : null, path: c.path || null, inside: c.inside || null, gospel: c.gospel || '', refs: c.refs || [], mtype: c.type || '' };
  }
  function mInside(id) { var seen = {}, out = []; (function add(k) { ((MOBJ[k] || {}).inside || []).forEach(function (x) { if (!seen[x[0]]) { seen[x[0]] = 1; out.push(x[0]); add(x[0]); } }); })(String(id).slice(4)); return out; }
  function mEntIn(id) {
    var specs = {}, names = {}; [String(id).slice(4)].concat(mInside(id)).forEach(function (k) { specs[k] = 1; var c = MOBJ[k]; if (c) { names[c.name] = 1; if (c.short) names[c.short] = 1; } });
    return Object.keys(ENT.entities).filter(function (k) { if (k.indexOf('place:') !== 0) return false; var b = placeBlock(k); return !!b && (specs[atOf(k)] || names[b.region] || (b.sub || '').split(' · ').some(function (x) { return names[x]; })); });
  }
  function pBlock(id) { return isM(id) ? mBlock(id) : placeBlock(id) || {}; }
  function pName(id) { return isM(id) ? (MOBJ[String(id).slice(4)] || {}).name || 'Place' : ent(id).name; }
  function plOpenTag(id, label) { return '<button class="tag" data-act="' + (isM(id) ? 'mplace" data-id="' + esc(String(id).slice(4)) : 'ent" data-id="' + esc(id)) + '">' + esc(label) + '</button>'; }
  function mFacts(key) { var a = (window.BSA_PLACE_FACTS || {})[key]; return a && a.length ? a.map(function (x) { return { cat: factDir(x), title: x.text, short: x.note || '', ref: x.label || '', verseId: /^JHN\.\d+\.\d+/.test(x.ref || '') ? x.ref.split('-')[0] : null, source: x.source, src: x.src === 'history' ? 'history' : 'scripture' }; }) : null; }
  function plFirst(k) { var x = INNER_BY[k]; if (x && x.firstRef) return chOf(x.firstRef); var m = 99; (ENT.mentions || []).forEach(function (r) { if (r.e === k) m = Math.min(m, chOf(r.v)); }); return m === 99 ? 0 : m; }
  function placeByName(name) { var r = null; Object.keys(ENT.entities).forEach(function (k) { if (!r && k.indexOf('place:') === 0 && ENT.entities[k].name === name) r = k; }); return r; }
  function plPath(id, b) {
    var e = { name: pName(id) }, out = [];
    if (b.path) out = b.path.map(function (x) { return [x[1], mapId(x[0])]; });
    else {
      if (b.sub) out.push([b.sub, placeByName(b.sub)]);
      if (b.region && b.region !== e.name && b.region !== b.sub) out.push([b.region, placeByName(b.region)]);
    }
    return out.length ? '<div class="plpath">' + out.map(function (x, i) { return (i ? '<i>›</i>' : '') + (x[1] ? '<button data-act="page" data-id="place" data-p="' + esc(x[1]) + '">' + esc(x[0]) + '</button>' : '<span>' + esc(x[0]) + '</span>'); }).join('') + '</div>' : '';
  }
  function plAt(id, list) {
    if (isM(id)) { var set = {}; mEntIn(id).forEach(function (k) { set[k] = 1; plInside(k).forEach(function (q) { set[q] = 1; }); }); return list.filter(function (ev) { return set[ev.place] || set[INNER.ev[ev.id]]; }); }
    var inside = {}; plInside(id).forEach(function (k) { inside[k] = 1; });
    return list.filter(function (ev) { return ev.place === id || inside[ev.place] || inside[INNER.ev[ev.id]] || INNER.ev[ev.id] === id; });
  }
  function plEvents(id) { return plAt(id, ENT.events || []); }
  function vKey(r) { var m = /^JHN\.(\d+)\.(\d+)/.exec(r || ''); return m ? m[1] * 1000 + +m[2] : 1e9; }
  function verseCut(vid) { var t = verseQuote(vid, true).slice(1, -1); return t.length > 110 ? bq(t.slice(0, 108).replace(/\s+\S*$/, '') + '…') : bq(t); }
  function plChron(id) {
    var sc = plAt(id, ENT.scenes || []).map(function (x) { return { id: x.id, ref: x.ref, place: x.place, participants: x.participants || [], title: x.title || x.text || verseCut(x.ref.split('-')[0]) }; });
    return plEvents(id).concat(sc).sort(function (a, b) { return vKey(a.ref) - vKey(b.ref); });
  }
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
  var LAND = window.BSA_LAND || null, LAND_TH = {}, LAND_GEO = {}, landImg = false;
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
  function landFrame(s, x0, z0, vw, vh) {
    var v = [x0, z0, vw, vh].map(function (n) { return n.toFixed(2); });
    return s.replace(/viewBox="[^"]*"/, 'viewBox="' + v.join(' ') + '"').replace(/<rect x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"/g, '<rect x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '"');
  }
  function landDot(p, k, r, fill) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r * k).toFixed(2) + '" fill="' + fill + '" stroke="#0e191d" stroke-width="' + (2.5 * k).toFixed(2) + '"/>'; }
  var LANDMARKS = [['region:galilee', 'Galilee'], ['region:samaria', 'Samaria'], ['region:judea', 'Judea'], ['region:perea', 'Perea'], ['region:decapolis', 'Decapolis'], ['region:idumea', 'Idumea'], ['region:phoenicia', 'Phoenicia'], ['region:gaulanitis', 'Gaulanitis'], ['region:syria', 'Syria'], ['place:jerusalem', 'Jerusalem'], ['place:capernaum', 'Capernaum'], ['place:caesarea-maritima', 'Caesarea']];
  function landText(x, y, k, t, size, extra) { return '<text x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" font-family="Roboto,sans-serif" font-size="' + (size * k).toFixed(2) + '" fill="#F6F8F7" stroke="#0b1518" stroke-opacity=".75" stroke-width="' + (3 * k).toFixed(2) + '" stroke-linejoin="round" style="paint-order:stroke"' + (extra || '') + '>' + esc(t) + '</text>'; }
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
  function landHead(live, hh) {
    var m = /[?&](place|route)=([^&]*)/.exec(live || ''); if (!LAND || !m) return '';
    var list = m[2].split(',').map(decodeURIComponent).filter(function (x) { return LAND.has(x); }); if (!list.length) return '';
    var o = { w: Math.min(app.clientWidth || 390, 640), h: hh, light: ui.theme === 'light' };
    if (m[1] === 'place' || list.length < 2) { var one = landShared(LAND.svg(list[0], o)), oa = LAND.area(list[0]); return landAdd(one, landLabels(one, o.w, list[0], oa && oa.pt ? [oa.pt] : [])); }
    var pts = list.map(function (s) { var g = landGeo(s); return g && [+((g.b[0] + g.b[1]) / 2).toFixed(1), +((g.b[2] + g.b[3]) / 2).toFixed(1)]; }).filter(Boolean);
    if (pts.length < 2) return landShared(LAND.svg(list[0], o));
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
  var placeBlockBase = placeBlock, avatarBase = avatarOf;
  placeBlock = function (id) {
    var b = placeBlockBase(id), m = b && LAND && /[?&]place=([^&]*)/.exec(b.embed || ''), sp = m ? decodeURIComponent(m[1]) : '';
    return sp && LAND.has(sp) ? Object.assign({}, b, { land: sp, flat: '', image: null }) : b;
  };
  avatarOf = function (id, cls) {
    if (LAND && ent(id).type === 'place') { var b = placeBlock(id), s = b && b.land ? landThumb(b.land) : ''; if (s) return '<span class="av land ' + (cls || '') + '">' + s + '</span>'; }
    return avatarBase(id, cls);
  };
  if (LAND) setTimeout(function () { (window.requestIdleCallback || setTimeout)(function () { landShared(LAND.svg('area:mediterranean', { w: 8, h: 8 })); }); }, 500);
  function plFacts(id) {
    if (isM(id)) return mFacts(String(id).slice(4));
    var f = H.on('bsa.research') ? (H.zone('entity.facts', { entityId: id })[0] || {}).block : null; if (!f) return null;
    var items = [];
    if (f.categories) f.categories.forEach(function (c) { (c.items || []).forEach(function (x) { items.push(Object.assign({ cat: c.id }, x)); }); });
    else (f.items || []).concat(f.locked || []).forEach(function (x) { items.push({ cat: x.cat || null, title: x.title || x.question, short: x.short || '', ref: x.ref, verseId: x.verseId, source: x.source, src: x.src || 'scripture' }); });
    items.forEach(function (x) { x.cat = factDir(x); });
    return items.length ? items : null;
  }
  function plHead(id, b, base, chip) {
    var e = isM(id) ? { name: pName(id), short: '' } : ent(id), h = flatHead(b.flatSvg || b.flat, b.color, chip || '', e.name, b.tagSet ? b.tagSet.type + (b.tagSet.role && b.tagSet.role.length ? ' · ' + b.tagSet.role.join(', ').toLowerCase() : '') : (b.subtitle || e.short || 'Place'), b.flatEmbed, b.backdrop, { 'probable': 'The location is probable, not certain', 'traditional': 'The location is known from tradition' }[b.certainty] || '', base === '--ground' ? 300 : 240);
    if (base === '--ground') h = h.replace('var(--sheet) 100%', 'var(--ground) 100%').replace('<div class="phead"', '<div class="phead plpg"');
    var path = plPath(id, b); if (path) h = h.replace('<div style="display:flex;flex-direction:column;gap:4px"><h2', path + '<div style="display:flex;flex-direction:column;gap:4px"><h2');
    return h;
  }
  function plTiles(id, one) {
    var evs = plChron(id), le = lastEvent(evs), fs = plFacts(id), ins = plInside(id), t = [];
    var hd = function (ico, title, cnt) { return '<span class="hd"><span class="ic">' + ico + '</span><b>' + title + '</b>' + (cnt !== '' ? '<span class="c">' + cnt + I('right', 14, 'var(--accent)', 2.2) + '</span>' : '') + '</span>'; };
    if (!evs.length) {
      var ms = isM(id) ? [] : plMentions(id), msOpen = ms.filter(function (m) { return chOpen(chOf(m.v)); }), mb = isM(id) ? mBlock(id) : null;
      if (ms.length) t.push('<div class="ptile wide plbib">' + hd(chrIco('#5FC2C9'), 'In the text', '') + (msOpen.length ? msOpen.slice(0, 4).map(function (m) { return '<button class="plref" data-act="goverse" data-id="' + m.v + '"><b>' + esc(ref(m.v)) + '</b>' + esc(verseCut(m.v)) + '</button>'; }).join('') : '<span class="evl">First mentioned in John ' + chOf(ms[0].v) + '. Opens as you read</span>') + '</div>');
      else if (mb && !mb.refs.length && !mb.gospel) t.push('<div class="ptile wide">' + hd(chrIco('#5FC2C9'), 'Chronicle', '') + '<span class="evl">The Bible does not mention this place by name</span></div>');
      else if (!mb) t.push('<div class="ptile wide">' + hd(chrIco('#5FC2C9'), 'Chronicle', '') + '<span class="evl">No events take place here in the Gospel of John</span></div>');
    }
    if (evs.length) {
      var who = le ? (le.participants || []).filter(function (p) { return p.indexOf('person:') === 0; }) : [];
      t.push('<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="plchron" data-p="' + esc(id) + '">' + hd(chrIco('#5FC2C9'), 'Chronicle', one ? '' : 'John') + '<span class="bars' + (one ? ' sm' : '') + '">' + bars(id, evs) + '</span>' +
        (le && one ? '<span class="evl">' + esc(le.title) + ' · John ' + chOf(le.ref) + '</span>' : le ? '<span class="ev">' + (who.length && H.on('bsa.dossier') ? '<span class="stk">' + who.slice(0, 2).map(function (p) { return '<span class="sav">' + avatarOf(p, 's28') + '</span>'; }).join('') + '</span>' : '<span class="c">' + chOf(le.ref) + '</span>') + '<span><strong>' + esc(le.title) + '</strong><span class="m">Last read · ' + esc(rangeRef(le.ref)) + '</span></span></span>' : '<span class="evl">No events here yet in the chapters you’ve read</span>') + '</button>');
    }
    if (fs) {
      var byc = {}; fs.forEach(function (f) { (byc[f.cat || 'none'] = byc[f.cat || 'none'] || []).push(f); });
      var cats = Object.keys(PCAT).filter(function (c) { return byc[c]; });
      t.push('<button class="ptile' + (one ? '' : ' wide') + '" data-act="page" data-id="plfacts" data-p="' + esc(id) + '">' + hd(I('info', 14, 'var(--lime)', 2.2), 'Facts about the location', fs.length) +
        (cats.length && !one ? '<span class="plcats">' + cats.map(function (c) { return '<span class="plc" style="--c:' + PCAT[c][1] + '">' + factPattern(c, 'sm') + '<span class="pi" style="background:' + PCAT[c][1] + '2E">' + pcIco(c, 16) + '</span><b>' + PCAT[c][0] + '</b><span class="fig">' + byc[c].map(function (f) { return '<i class="' + (f.src === 'history' ? 'h' : 's') + '" style="--c:' + PCAT[c][1] + '"></i>'; }).join('') + '</span></span>'; }).join('') + '</span><span class="plleg"><span><i class="s"></i>from Scripture</span><span><i class="h"></i>from history</span></span>' :
          '<span class="evl">' + fs.length + ' ' + plural(fs.length, 'fact', 'facts', 'facts') + (cats.length ? ' · ' + cats.map(function (c) { return PCS[c].toLowerCase(); }).join(', ') : '') + '</span>') + '</button>');
    }
    if (isM(id) && !one) {
      var b = mBlock(id), mi = (b.inside || []).map(function (x) { return [mapId(x[0]), x[1]]; }), mOpen = mi.filter(function (x) { return isM(x[0]) || chOpen(plFirst(x[0])); }), mMore = mi.length - mOpen.length;
      if (mi.length) t.push('<div class="ptile wide plins">' + hd(I('pin', 14, 'var(--m-place)', 2.2), b.mtype === 'unit' ? 'Regions and Sites' : b.mtype === 'place' ? 'Inside the city' : 'Inside the region', '') + '<span class="tags">' + mOpen.map(function (x) { return plOpenTag(x[0], x[1]); }).join('') + (mMore ? '<span class="tag more">more ' + mMore + '</span>' : '') + '</span></div>');
      if (b.gospel || b.refs.length) t.push('<div class="ptile wide plbib">' + hd(I('book', 14, 'var(--lime)', 2.2), 'In the Bible', '') + (b.gospel ? '<p class="plgos">' + esc(b.gospel) + '</p>' : '') + b.refs.map(function (r) { return '<button class="plref" data-act="srcx" data-s="' + esc(r.r) + '"><b>' + esc(r.r) + '</b>' + esc(r.t) + '</button>'; }).join('') + (b.refs.length ? '<span class="plleg">Berean Standard Bible</span>' : '') + '</div>');
    }
    var insOpen = ins.filter(function (k) { return chOpen(plFirst(k)); }), insMore = ins.length - insOpen.length;
    if (ins.length && !one) t.push('<div class="ptile wide plins">' + hd(I('pin', 14, 'var(--m-place)', 2.2), placeBlock(id) && placeBlock(id).tagSet && placeBlock(id).tagSet.type === 'City' ? 'Inside the city' : 'Inside the region', '') + '<span class="tags">' + insOpen.map(function (k) { return (ent(k).type === 'place' ? '<button class="tag" data-act="ent" data-id="' + esc(k) + '">' : '<span class="tag">') + esc(plName(k)) + (INNER_BY[k] && INNER_BY[k].certainty && INNER_BY[k].certainty !== 'certain' ? ' <i class="cert">?</i>' : '') + (ent(k).type === 'place' ? '</button>' : '</span>'); }).join('') + (insMore ? '<span class="tag more">more ' + insMore + '</span>' : '') + '</span></div>');
    return t.length ? '<div class="ptiles' + (one ? ' g2' : '') + '">' + t.join('') + '</div>' : '';
  }
  function plPlain(id, b, chip) { var path = plPath(id, b); return '<div class="pad plplain">' + (chip ? '<span class="chip">' + chip + '</span>' : '') + path + '<h2 style="font-size:' + nameSize(pName(id)) + 'px">' + esc(pName(id)) + '</h2><span class="role">' + esc(b.tagSet ? b.tagSet.type : b.subtitle || 'Place') + '</span>' + ({ 'probable': '<span class="meta">The location is probable, not certain</span>', 'traditional': '<span class="meta">The location is known from tradition</span>' }[b.certainty] || '') + '</div>'; }
  function openPlace(id, verse, onMap) {
    var e = { name: pName(id) }, b = pBlock(id);
    var h = onMap || isM(id) ? plPlain(id, b, verse ? esc(ref(verse)) : '') : (b.land || b.flatSvg || b.flat) ? plHead(id, b, '--sheet', verse ? esc(ref(verse)) : '') :
      '<div class="pad"><span class="mono">' + esc(b.subtitle || e.short || 'Place') + '</span><h2 style="font-size:' + nameSize(e.name) + 'px">' + esc(e.name) + '</h2></div>';
    h += '<div class="pbody" data-place="' + esc(id) + '" style="padding-top:12px">' + (b.desc && b.desc !== (b.subtitle || e.short) ? '<p class="desc">' + esc(b.desc) + '</p>' + (srcNote(id) || PLNOTE) : '') + plTiles(id, false) +
      (H.on('bsa.map') && !onMap ? '<button class="btn nbtn w" data-act="page" data-id="map" data-p="' + esc(id) + '">' + I('map', 18, 'currentColor', 2) + 'On the map</button>' : '') + '</div>';
    openSheet(h, { label: e.name, x: 1, cls: onMap || isM(id) || !(b.land || b.flatSvg || b.flat) ? '' : 'hero', re: function () { openPlace(id, verse, onMap); } });
    var sh = app.querySelector('.sheet'); if (sh) sh.style.background = 'var(--sheet)';
  }
  function pagePlace(id) {
    var e = { name: pName(id) }, b = pBlock(id);
    var body = (b.land || b.flatSvg || b.flat || b.flatEmbed ? plHead(id, b, '--ground') : '<div style="height:96px"></div>' + plPlain(id, b)) + '<div class="pbody hub" style="padding-top:12px">' + (b.desc ? '<p class="desc">' + esc(b.desc) + '</p>' + (srcNote(id) || PLNOTE) : '') + plTiles(id, false) + '</div>';
    return shell(body, { right: H.on('bsa.map') ? '<button class="glass" data-act="page" data-id="map" data-p="' + esc(id) + '" aria-label="On the map">' + I('map', 20, 'currentColor', 2) + '</button>' : '' });
  }
  function pagePlChron(id) {
    var e = { name: pName(id) }, evs = plChron(id), open = evs.filter(function (ev) { return chOpen(chOf(ev.ref)); });
    var body = pTop(id, 'Chronicle', e.name);
    body += '<button class="plbook" data-act="g" data-g="plbook" aria-expanded="' + !!ui.plBook + '"><b>The Gospel of John</b>' + I(ui.plBook ? 'up' : 'down', 18, 'currentColor', 2.2) + '</button>';
    if (ui.plBook) body += '<div class="plbooks"><span class="lsub">Books that mention ' + esc(e.name) + '</span><button class="on" data-act="g" data-g="plbook"><b>The Gospel of John</b><span>' + evs.length + '</span></button>' + ['Gospel of Matthew', 'Gospel of Mark', 'Gospel of Luke'].map(function (x) { return '<span class="off"><b>' + x + '</b><span>soon</span></span>'; }).join('') + '</div>';
    body += '<div class="cdash"><span class="bars big">' + bars(id, evs) + '</span><span class="cnum"><span>JOHN 1</span><span>5</span><span>10</span><span>15</span><span>21</span></span><span class="clg"><span><i style="background:#5FC2C9"></i>read</span><span><i style="background:var(--ink)"></i>now</span><span><i style="background:#3A4A51"></i>ahead</span></span></div>';
    var last = 0; body += '<div class="rail">' + open.map(function (ev) {
      var c = chOf(ev.ref), s = '';
      if (c !== last) { last = c; s += '<div class="chap' + (c === ui.ch && !H.isRead(c) ? ' now' : '') + '"><span class="c">' + c + '</span><b>Chapter ' + c + (c === ui.ch && !H.isRead(c) ? ' · now' : '') + '</b></div>'; }
      var who = (ev.participants || []).filter(function (p) { return p.indexOf('person:') === 0; });
      return s + '<button class="cev" data-act="goverse" data-id="' + ev.ref.split('-')[0] + '"><span class="n"><i></i></span><span class="x"><b>' + esc(ev.title) + '</b><span class="m">' + esc(rangeRef(ev.ref) + (INNER.ev[ev.id] && INNER.ev[ev.id] !== id ? ' · ' + plName(INNER.ev[ev.id]) : ev.place && ev.place !== id ? ' · ' + ent(ev.place).name : '')) + '</span>' + (who.length && H.on('bsa.dossier') ? '<span class="mini">' + who.slice(0, 5).map(function (p) { return avatarOf(p, 's22'); }).join('') + '</span>' : '') + '</span></button>';
    }).join('') + '</div>';
    var ahead = evs.length - open.length; if (ahead) body += '<div class="plahead"><b>' + ahead + '</b><span><b>' + plural(ahead, 'event', 'events', 'events') + ' ahead</b><span>will open as you read</span></span></div>';
    return shell(body);
  }
  function pagePlFacts(id) {
    var e = { name: pName(id) }, all = plFacts(id) || [], src = ui.plSrc || 'all';
    var fs = all.filter(function (f) { return src === 'all' || (src === 'history' ? f.src === 'history' : f.src !== 'history'); });
    var cats = Object.keys(PCAT).filter(function (c) { return fs.some(function (f) { return f.cat === c; }); }), cat = cats.indexOf(ui.plCat) >= 0 ? ui.plCat : cats[0];
    var list = cat ? fs.filter(function (f) { return f.cat === cat; }) : fs, i = Math.max(0, Math.min(list.length - 1, ui.plFi || 0)), f = list[i];
    var body = pTop(id, 'Facts about the location', e.name) + '<button class="plsrc" data-act="g" data-g="plsrc"><i class="s"></i><i class="h"></i><b>' + { all: 'Everything', scripture: 'From Scripture', history: 'From history' }[src] + '</b><span>· change</span>' + I('down', 14, 'currentColor', 2) + '</button>';
    if (cats.length) body += '<div class="pltabs' + (cats.length > 4 ? ' six' : '') + '">' + cats.map(function (c) { var n = fs.filter(function (f) { return f.cat === c; }).length; return '<button class="' + (c === cat ? 'on' : '') + '" style="--c:' + PCAT[c][1] + '" data-act="g" data-g="plcat" data-id="' + c + '" aria-label="' + PCAT[c][0] + ', ' + n + '">' + pcIco(c, 18) + '<b>' + PCS[c] + '</b><i>' + n + '</i></button>'; }).join('') + '</div>';
    if (!f) return shell(body + '<div class="empty">No facts yet</div>');
    var col = (PCAT[f.cat] || ['Fact', '#8FA3AB'])[1];
    body += '<div class="plfact" id="plfact" style="--c:' + col + '">' + factPattern(f.cat, 'big') + '<div class="plfh"><span class="pi">' + (f.cat ? pcIco(f.cat, 20, col) : I('info', 18, col, 2)) + '</span><span><span class="glab" style="color:' + col + '">' + esc((PCAT[f.cat] || ['Fact'])[0]) + '</span><span class="plsr"><i class="' + (f.src === 'history' ? 'h' : 's') + '"></i>' + (f.src === 'history' ? 'A fact from history' : 'A fact from Scripture') + '</span></span></div>' +
      '<b class="plft">' + esc(f.title) + '</b>' + (f.short ? '<p class="plfs">' + lr(esc(f.short)) + '</p>' : '') + srcChips([f.ref || f.verseId, f.source].concat(f.sources || []), { cls: 'mid' }) + '</div>';
    body += '<div class="plnav"><button data-act="g" data-g="plfi" data-id="' + (i - 1) + '"' + (i ? '' : ' disabled') + ' aria-label="Previous fact">' + I('left', 18, 'currentColor', 2) + '</button><span><b>Fact ' + (i + 1) + ' of ' + list.length + '</b><span class="dots">' + list.map(function (x, k) { return '<i class="' + (k === i ? 'on' : '') + '" style="--c:' + col + '"></i>'; }).join('') + '</span></span><button data-act="g" data-g="plfi" data-id="' + (i + 1) + '"' + (i < list.length - 1 ? '' : ' disabled') + ' aria-label="Next fact">' + I('right', 18, 'currentColor', 2) + '</button></div>';
    return shell(body);
  }
  function plSwipe() {
    var c = document.getElementById('plfact'); if (!c) return; var x0 = null;
    c.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    c.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { ui.plFi = (ui.plFi || 0) + (dx < 0 ? 1 : -1); render(); } });
  }
  function plSrcSheet() {
    var opts = [['scripture', 'From Scripture', 'Only what the Bible says, with the verse'], ['history', 'From history', 'What we know from historians and archaeology'], ['all', 'Everything', 'Both kinds of facts, with the source marked']];
    openSheet('<div class="pad"><h2 style="font-size:22px">Which facts to show</h2>' + opts.map(function (o) { return '<button class="setrow" data-act="g" data-g="plsrcset" data-id="' + o[0] + '" style="flex-direction:column;align-items:flex-start;gap:2px"><b>' + o[1] + ((ui.plSrc || 'all') === o[0] ? ' ✓' : '') + '</b><span class="meta">' + o[2] + '</span></button>'; }).join('') + '</div>', { label: 'Facts' });
  }
  var GR = 'bsa.research';
  function G() { return H.on(GR); }
  function gz(zone, ctx) { return G() ? H.zone(zone, ctx || {}).filter(function (x) { return x.formatId === GR; }) : []; }
  function gpage(p) { return gz('pages', p || {})[0] || null; }
  function gcmd(name, p) { return BSA.command(GR, name, p || {}); }
  var GMA = 'assets/guide/';
  var MPOSE = { calm: 'w6-lean', think: 'w2-think', fact: 'w3-point', joy: 'w5-joy', hello: 'w1-hello', read: 'w4-book' };
  function MASCOT(s) { return '<span class="mascot mhead" style="width:' + s + 'px;height:' + s + 'px"><img src="' + GMA + 'icon-head.webp" alt="" decoding="async"></span>'; }
  function MPEEK(face, cls) { return '<img class="gpk' + (cls ? ' ' + cls : '') + '" src="' + GMA + (MPOSE[face] || MPOSE.calm) + '.webp" alt="" aria-hidden="true" decoding="async">'; }
  var gPoses = null;
  function gWarm() {
    if (gPoses || !G()) return; gPoses = [];
    (window.requestIdleCallback || setTimeout)(function () { ['w3-point', 'w2-think', 'w5-joy', 'w4-book', 'w1-hello', 'w6-lean'].forEach(function (n) { var im = new Image(); im.src = GMA + n + '.webp'; if (im.decode) im.decode().catch(function () {}); gPoses.push(im); }); });
  }
  function gPeekIn(box) {
    var im = box.querySelector('img'), done = false; if (!im) return;
    function go() { if (!done) { done = true; box.classList.add('in'); } }
    if (im.decode) im.decode().then(go, go); else if (im.complete) go(); else im.onload = go;
    setTimeout(go, 1800);
  }
  setTimeout(gWarm, 1500);
  function MFIG(name) { return '<img class="gfig" src="' + GMA + name + '.webp" alt="" aria-hidden="true" decoding="async">'; }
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
  function gText(t) {
    if (!t) return ''; var s = esc(t.text || t);
    (t.refs || []).forEach(function (r) { var l = gref(r); s = s.replace(l, '<button class="gref" data-act="g" data-g="ref" data-v="' + r + '">' + l + '</button>'); });
    return lr(s);
  }
  function gTextPlain(t) { return lr(esc((t && (t.text || t)) || '')); }
  var gPlanCache = null, gBookCache = {};
  function gPlan() { if (!G()) return null; if (!gPlanCache) gPlanCache = gpage({}); return gPlanCache; }
  function gReset() { gPlanCache = null; gMarkCache = {}; gBookCache = {}; }
  function gBook(n) { if (!gBookCache[n]) gBookCache[n] = gpage({ page: 'book', chapter: n }); return gBookCache[n]; }
  function gStop(n, id) { var b = gBook(n); return b ? b.stops.filter(function (s) { return s.id === id; })[0] : null; }
  var GCERT = { disputed: '<b>Scholars disagree.</b> The sources differ or can be read in more than one way.', likely: '<b>Likely.</b> This is a likely explanation, not an established fact.', tradition: '<b>By tradition.</b> This is what tradition says; the text itself doesn’t say it.' };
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
  function gGutter(v) {
    var n = chOf(v.id), ms = gMarks(n).filter(function (g) { return g.verseId === v.id; }).sort(function (a, b) { return (a.mark.kind === 'question' ? 0 : 1) - (b.mark.kind === 'question' ? 0 : 1); }).slice(0, 2);
    var h = ms.map(function (g) { var m = g.mark, d = gDone(m), on = gOpenNow && gOpenNow.id === m.id; return '<button class="gm g' + (on ? ' on' : d ? ' done' : '') + '" data-act="g" data-g="' + (m.kind === 'question' ? 'q' : 'f') + '" data-id="' + esc(m.id) + '" data-v="' + v.id + '" aria-label="' + (m.kind === 'question' ? 'Question about the verse ' : 'Fact on the verse ') + vOf(v.id) + '">' + (d && !on ? GOK : m.kind === 'question' ? GQ : GI) + '</button>'; }).join('');
    if (ms.length < 2 && gCtx(n).mode === 'step') { var sm = gInline(n).filter(function (x) { return x.after === v.id && (x.block || {}).type === 'guideSummary'; })[0]; if (sm) h += '<span class="gm g flag" aria-hidden="true">' + GFLAG + '</span>'; }
    return h ? '<span class="gms">' + h + '</span>' : '';
  }
  var gOpenNow = null, gPill = null;
  function gAllMarks(n) { var k = 'all' + n; if (!gMarkCache[k]) gMarkCache[k] = gz('reader.gutter', { chapterId: 'JHN.' + n }); return gMarkCache[k]; }
  function gMarkBy(id, vid) {
    var f = function (g) { return g.mark.id === id; }, n = chOf(vid), r = gMarks(n).filter(f)[0] || gAllMarks(n).filter(f)[0];
    return r && r.mark;
  }
  function gCloseCloud(keep) {
    app.querySelectorAll('.gsh:not(.out)').forEach(function (w) { w.classList.add('out'); var g = w.querySelector('.gcl'); if (g) g.classList.add('gone'); setTimeout(function () { w.remove(); }, 260); });
    app.querySelectorAll('.gpkw').forEach(function (x) { if (!x.closest('.gsh')) x.remove(); });
    unlit(false);
    var was = gOpenNow; if (!keep) gOpenNow = null;
    if (was) { var b = app.querySelector('.gm.g.on'); if (b) { b.classList.remove('on'); b.classList.add('dim'); var m = gMarkBy(was.id, was.vid); if (m && gDone(m)) { b.classList.add('done'); b.innerHTML = GOK; } } }
  }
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
    var prevW = app.querySelector('.gsh:not(.out)'); if (prevW) prevW.remove();
    gnClose(); gCloseCloud(); gPillOff(); app.querySelectorAll('.gbub,.shint').forEach(function (x) { x.remove(); });
    var m = gMarkBy(id, vid), sc = document.getElementById('rscroll'), row = sc && sc.querySelector('.v[data-vid="' + vid + '"]'); if (!m || !row) return;
    var fresh = false;
    gOpenNow = { kind: kind, id: id, vid: vid };
    if (kind === 'f' && !m.open) { fresh = gcmd('openFact', { factId: id }); gMarkCache = {}; m = gMarkBy(id, vid) || m; setTimeout(function () { gRefresh(chOf(vid)); }, 420); }
    litWrap(vid, !m.origin || m.origin === vid || m.origin.verseId === vid ? m.phrase : null);
    var btn = row.querySelector('.gm.g[data-id="' + id + '"]'); if (btn) { btn.classList.add('on'); btn.classList.remove('done', 'dim'); btn.innerHTML = kind === 'q' ? GQ : GI; }
    var d = document.createElement('div'); d.className = 'gcl gsheet'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', kind === 'q' ? 'Question' : 'Fact');
    d.innerHTML = kind === 'q' ? gQuestionHtml(m, vid) : gFactHtml(m, vid);
    var host = app.querySelector('.screen') || app, w = document.createElement('div'); w.className = 'gsh';
    var st0 = kind === 'f' && gStop(chOf(vid), id), dir = st0 && factDir(st0);
    w.dataset.kind = kind; w.style.setProperty('--gd', dir ? FDIR[dir].color : '#B8E026'); row.style.setProperty('--gd', dir ? FDIR[dir].color : '#B8E026');
    var pk = document.createElement('div'); pk.className = 'gpkw'; pk.innerHTML = MPEEK(kind === 'q' ? (m.answered ? 'joy' : 'think') : 'fact');
    w.appendChild(pk); w.appendChild(d); host.appendChild(w);
    if (fresh) gNoteFact(id, vid);
    gPeekIn(pk);
    if (prevW) { w.style.animation = 'none'; if (d.animate && !reduced() && d.firstElementChild) d.firstElementChild.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE_IN }); }
    if (!keepScroll) gFit(w, row);
    gSwipe(d);
  }
  function gQuestionHtml(m, vid) {
    var a = m.answered, h = '<p class="gq">' + esc(m.text) + '</p>';
    var ao = a && a.option;
    h = '<span class="gdir"><i>' + GQ + '</i><span><b>Question</b>' + esc(ref(vid)) + '</span></span>' + h;
    h += '<div class="gopts">' + m.options.map(function (o) { return '<button class="gopt' + (ao === o.id ? ' on' : '') + '" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="' + o.id + '" aria-pressed="' + (ao === o.id) + '">' + esc(o.label) + '</button>'; }).join('') + (m.own ? '<button class="gopt own' + (ao === 'own' ? ' on' : '') + '" data-act="g" data-g="own"' + (ao === 'own' ? ' hidden' : '') + '>' + (m.think ? 'Write down my own thought' : 'In your own words') + '</button>' + (m.think && !a ? '<button class="gopt" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="think">Think it over without writing</button>' : '') + '<div class="gown"' + (ao === 'own' ? '' : ' hidden') + '><textarea rows="3" maxlength="500" placeholder="Only you can see your answer" aria-label="Answer in your own words">' + esc(ao === 'own' ? a.text || '' : '') + '</textarea><button class="btn sm" data-act="g" data-g="ans" data-id="' + esc(m.id) + '" data-o="own">Save</button></div>' : '') + '</div>';
    if (a) h += '<p class="gsaved" role="status">' + I('check', 14, 'currentColor', 3) + (ao === 'think' ? 'The question stays with you' : 'Saved to your journal') + '</p>' + (m.reply ? '<div class="gnote"><b>Margin note</b><p class="grep">' + gText(m.reply) + '</p></div>' : '');
    return h + '<button class="gcx" data-act="g" data-g="close" aria-label="Close">×</button><button class="sr" data-act="g" data-g="close">Close</button>';
  }
  function gFactHtml(m, vid) {
    var s = gStop(chOf(vid), m.id), dir = s && factDir(s), at = esc(ref((s && s.origin) || vid));
    var h = (dir ? factPattern(dir, 'gpat') + '<span class="gdir"><i>' + factIcon(dir, 20, 'currentColor') + '</i><span><b>' + FDIR[dir].name + '</b>' + at + '</span></span>' : '<span class="glab">Fact · ' + at + '</span>') +
      '<b class="gft">' + esc(m.title) + '</b>' + (m.body || []).map(function (p) { return '<p class="gfb">' + lr(esc(p)) + '</p>'; }).join('') + (s && GCERT[s.certainty] ? '<p class="gcert">' + GCERT[s.certainty] + '</p>' : '');
    h += srcChips((m.sources || []).length ? m.sources : [ref((s && s.origin) || vid)]);
    if (m.event) h += '<button class="gev" data-act="g" data-g="chron"><i></i>See “' + esc(m.event.title) + '” in the chronicle</button>';
    return h + '<button class="gcx" data-act="g" data-g="close" aria-label="Close">×</button><button class="sr" data-act="g" data-g="close">Close</button>';
  }
  function gSwipe(d) { var y0 = null; d.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true }); d.addEventListener('touchend', function (e) { if (y0 != null && e.changedTouches[0].clientY - y0 > 70) gCloseCloud(); y0 = null; }); }
  function gPillOn() { gPillOff(); if (!gOpenNow) return; gPill = gOpenNow; var d = document.createElement('button'); d.className = 'gpill'; d.setAttribute('data-act', 'g'); d.setAttribute('data-g', 'back'); d.innerHTML = MASCOT(26, 'calm') + 'Back to the thought at ' + gref(gPill.vid); (app.querySelector('.screen') || app).appendChild(d); setTimeout(function () { if (d.isConnected) d.remove(); }, 20000); }
  function gPillOff() { var p = app.querySelector('.gpill'); if (p) p.remove(); }
  function gChipHtml(n) {
    var st = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideStep'; })[0]; if (!st) return '';
    var b = st.block;
    if (b.offPlan) { var pa = b.offPlan.planAt; return '<div class="gchip quiet" id="gchip">' + MASCOT(30, 'calm') + '<span class="t">' + esc(b.offPlan.label) + ' will count toward your plan.' + (pa ? ' It’s waiting at ' + esc(pa.label) : '') + '</span>' + (pa ? '<button class="gl" data-act="open" data-open="' + esc(pa.open) + '" data-params="' + esc(JSON.stringify(pa.params || {})) + '">To ' + esc(pa.label.split(':')[0]) + '</button>' : '') + '</div>'; }
    var msg = b.welcome || b.hook, cloud = '';
    if (msg && !ui.gHookOff[b.stepId]) cloud = '<div class="gbub" id="gbub">' + (b.welcome ? '<span class="glab">Welcome back</span>' : b.hook.theme ? '<span class="glab">Topic “' + esc(b.hook.theme.title) + '”</span>' : '') + '<p>' + gText(msg) + '</p></div>';
    return cloud + '<div class="gchip' + (ui.gChipMode === 'fig' ? ' fig' : '') + '" id="gchip" data-step="' + esc(b.stepId) + '"' + (b.hint ? ' data-hint="' + esc(JSON.stringify(b.hint)) + '"' : '') + '>' + gChipMas() + '<span class="t"><b>' + esc(b.title) + '</b><span class="gcn">' + gCnt() + '</span><span class="gpr"><i id="gprog"></i></span></span><span class="gmin">~' + b.minutes + ' min</span></div>';
  }
  function gChipMas() { return ui.gChipMode === 'fig' ? MFIG('f1-read') : '<span class="gcm">' + MASCOT(40) + '</span>'; }
  function gHint(h) {
    var c = document.getElementById('gchip'); if (!c || c.classList.contains('hint') || gOpenNow) return;
    var old = c.innerHTML; c.classList.add('hint');
    c.innerHTML = gChipMas() + '<span class="t"><b>' + esc(h.text) + '</b></span><button class="gl" data-act="g" data-g="hint">Open</button>';
    c._hint = h; gcmd('seen', { kind: 'hint', id: h.formatId });
    setTimeout(function () { if (c.isConnected && c.classList.contains('hint')) { c.classList.remove('hint'); c.innerHTML = old; } }, 9000);
  }
  function gMoment(html) { var o = app.querySelector('.gmo'); if (o) o.remove(); var d = document.createElement('div'); d.className = 'gmo'; d.setAttribute('role', 'dialog'); d.innerHTML = html; (app.querySelector('.screen') || app).appendChild(d); return d; }
  function gEvList(evs) { return '<div class="gevs">' + evs.map(function (e) { return '<div class="gerow ' + e.state + '"><span class="gdot">' + (e.state === 'done' ? I('check', 11, 'currentColor', 3.6) : '') + '</span><span class="t">' + esc(e.title) + '</span>' + (e.ref ? '<span class="r">' + esc(rangeRef(e.ref).replace('John ', '')) + '</span>' : '') + '</div>'; }).join('') + '</div>'; }
  function gSummary(b) {
    var nx = b.next, h = '<div class="gmc pk">' + MPEEK('joy', 'top') + '<span class="glab">John ' + b.chapter.n + '</span><b class="gtt">' + esc(b.chapter.title) + '</b>' + gEvList(b.chapter.events.map(function (e) { return Object.assign({}, e, { state: e.state === 'current' ? 'done' : e.state }); })) + '<i class="gsep"></i>' +
      (b.thought ? '<p class="gth">' + gTextPlain(b.thought) + '</p>' : '') +
      ((b.opened || []).length ? '<div class="gop"><span class="glab">Unlocked · facts</span><div>' + b.opened.map(function (f) { return '<button class="gfc" data-act="g" data-g="factsheet" data-id="' + esc(f.factId) + '"><i></i>' + esc(f.title) + '</button>'; }).join('') + '</div></div>' : '') + '</div>';
    h += '<div class="gbtm">' + (b.finale ? '<button class="btn w" data-act="g" data-g="scene" data-id="finale">Look back at the book</button>' : nx ? '<button class="btn w" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">Next: ' + esc(nx.label) + ' · ~' + nx.minutes + ' min</button>' : '') + '<button class="glink" data-act="g" data-g="plan">' + esc(b.toPathLabel || 'To the plan') + '</button></div>';
    return h;
  }
  function gImageHtml(t, cells, note) {
    var h = '<div class="gmc truth"><span class="glab">Image ' + t.n + ' of ' + (cells ? cells.length : 5) + '</span><span class="gorig">' + GIMGS(t.form, 84) + '</span><b class="gtt">' + esc(t.title || t.line) + '</b>' + (t.verse ? '<p class="gverse">' + esc(bq(t.verse.text)) + '<span>' + esc(ref(t.verse.id)) + '</span></p>' : '') + (t.text ? '<p class="gth">' + gTextPlain(t.text) + '</p>' : '') +
      (t.question ? '<p class="gth gimq">' + esc(t.question) + '</p>' : '') +
      (cells ? '<div class="gcells">' + gCells(cells) + '</div>' : '') + (note ? '<span class="glab" style="text-align:center">' + esc(note) + '</span>' : '') + '</div>';
    return h + '<div class="gbtm"><button class="btn w" data-act="g" data-g="mclose">Continue</button></div>';
  }
  var gSum = null;
  function gStepEnd(n) {
    var sm = gInline(n).filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0]; if (!sm) return;
    var b = sm.block; if (ui.gShown[b.stepId]) return; ui.gShown[b.stepId] = 1;
    gcmd('stepDone', { stepId: b.stepId }); gReset(); gSum = b;
    gPlaque(b);
  }
  function gCnt() { var r = H.readCount(), a = BSA.discoveries.list('bsa.research', 'fact').length; return 'Read ' + r + ' of ' + LAST + ' chapters · to go: ' + (LAST - r) + (a ? ' · answers: ' + a : ''); }
  var gnQ = [], gnCur = null, gnAt = 0, gnT = 0, GN_C = 204.8;
  function gNote(o) {
    var i = gnQ.map(function (x) { return x.key; }).indexOf(o.key);
    if (i >= 0) { o.n = (gnQ[i].n || 1) + (o.n || 1); gnQ[i] = o; } else gnQ.push(o);
    gnPump();
  }
  function gnBusy() {
    var top = ui.stack[ui.stack.length - 1];
    return document.hidden || !!viewer || (!!top && (top.id === 'game' || top.id === 'map')) || !!app.querySelector('.gsh:not(.out),.qwin,.gmo,#layer .sheet,.onb,.coach,.gbub:not(.wait):not(.out),.gchip.hint');
  }
  function gnPump() {
    clearTimeout(gnT); gnT = 0;
    if (gnCur && !gnCur.el.isConnected) { clearTimeout(gnCur.t); gnCur = null; }
    if (!gnQ.length) return;
    if (!gnCur && !gnBusy() && Date.now() - gnAt >= 4000) gnShow(gnQ.shift());
    if (gnQ.length) gnT = setTimeout(gnPump, 400);
  }
  function gnShow(o) {
    var n = o.n || 1, total = Math.max(1, o.total), to = Math.min(1, o.done / total), from = Math.max(0, o.done - n) / total;
    var ring = function (cls, extra) { return '<circle class="' + cls + '" cx="35" cy="35" r="32.6"' + (extra || '') + '/>'; };
    var el = document.createElement('div'); el.className = 'gn'; el.setAttribute('role', 'status'); app.appendChild(el);
    el.innerHTML = '<button class="gn-c" aria-label="' + esc([o.title, o.name.replace(/[.?!…]+$/, ''), o.label, o.act || 'Open'].join('. ')) + '">' +
      '<span class="gn-ar" aria-hidden="true"><svg viewBox="0 0 70 70">' + ring('tr') + ring('fl', ' style="stroke-dashoffset:' + (GN_C * (1 - from)).toFixed(1) + '"') + ring('nt') + '</svg><img src="' + GMA + 'icon-head.webp" alt="" decoding="async">' + (o.dir ? '<i class="gn-d" style="--d:' + FDIR[o.dir].color + '">' + factIcon(o.dir, 15, 'currentColor') + '</i>' : '') + '</span>' +
      '<span class="gn-t"><b>' + esc(o.title) + '</b><em>' + esc(o.name) + '</em><small>' + esc(o.label) + '</small></span>' +
      '<span class="gn-p">' + esc(o.badge || '+' + n) + '</span></button>';
    var c = gnCur = { el: el, t: 0 }, b = el.firstChild, y0 = null, moved = false;
    gnAt = Date.now();
    void el.offsetWidth;
    el.classList.add('in');
    el.querySelector('.fl').style.strokeDashoffset = (GN_C * (1 - to)).toFixed(1);
    function wait(ms) { clearTimeout(c.t); c.t = setTimeout(function () { if (gnCur === c) gnClose(); }, ms); }
    wait(4800);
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
  function gOf(n, one, many) { return n === 1 ? one : many; }
  function gNoteGo(kind, id, vid) {
    function open() { scrollToVerse(vid); gOpenCloud(kind, id, vid); }
    if (!ui.stack.length && app.querySelector('#rscroll .v[data-vid="' + vid + '"]')) return open();
    goRead(chOf(vid), vid); setTimeout(open, 450);
  }
  function gNoteFact(id, vid) {
    gBookCache = {};
    var n = chOf(vid), b = gBook(n), s = b && gStop(n, id); if (!s) return;
    gNote({ key: 'fact:' + n, dir: factDir(s), title: 'Fact unlocked', name: s.title, done: b.found, total: b.total,
      label: b.found + ' of ' + b.total + ' ' + gOf(b.total, 'discovery', 'discoveries') + ' in this chapter', go: function () { gNoteGo('f', id, vid); } });
  }
  function gNoteQuestion(id, vid) {
    gBookCache = {};
    var n = chOf(vid), b = gBook(n), q = b && b.questions.filter(function (x) { return x.id === id; })[0]; if (!q) return;
    var done = b.questions.filter(function (x) { return x.answered; }).length, total = b.questions.length;
    gNote({ key: 'q:' + n, title: 'Question answered', name: q.text, done: done, total: total,
      label: done + ' of ' + total + ' ' + gOf(total, 'question', 'questions') + ' in this chapter', go: function () { gNoteGo('q', id, vid); } });
  }
  function gNoteChapter(n) {
    if (!G()) return;
    var r = H.readCount();
    gNote({ key: 'ch', title: 'Chapter read', name: 'John ' + n, done: r, total: LAST,
      label: 'read ' + r + ' of ' + LAST + ' ' + gOf(LAST, 'chapters', 'chapters'), go: function () { guideAct('plan', { dataset: {} }); } });
  }
  function gPlaque(b) {
    var c = document.getElementById('gchip'); if (c) c.remove(); var bb = document.getElementById('gbub'); if (bb) bb.remove();
    var nx = b.next, evs = (b.chapter || {}).events || [], cur = evs.filter(function (e) { return e.state === 'current'; });
    var done = cur.length + evs.filter(function (e) { return e.state === 'done'; }).length;
    var name = (cur[0] ? cur[0].title : b.chapter.title) + (b.image ? ' · an image has opened' : '');
    gNote({ key: 'step:' + b.chapter.n, n: cur.length || 1, title: b.finale ? 'You’ve read the whole book' : 'Step completed', name: name,
      done: done, total: evs.length, label: done + ' of ' + evs.length + ' ' + gOf(evs.length, 'events', 'events') + ' in this chapter',
      badge: !b.finale && nx ? 'Next ›' : '+1', act: !b.finale && nx ? 'Next: ' + nx.label : 'Open',
      go: function () {
        if (b.finale) guideAct('scene', { dataset: { id: 'finale' } });
        else if (nx) openTarget(nx.open, nx.params || {});
        else guideAct('plan', { dataset: {} });
      } });
  }
  function pqEnd() {
    var sc = document.getElementById('rscroll'), c = document.getElementById('gchip');
    if (!sc || !c) return;
    var f = sc.querySelector('.gfn'), seen = false;
    if (f) { var fr = f.getBoundingClientRect(), sr = sc.getBoundingClientRect(); seen = fr.top < sr.bottom - 150 && fr.bottom > sr.bottom - 150; }
    c.classList.toggle('fin', seen);
  }
  function gWireReader() {
    var sc = document.getElementById('rscroll'); if (!sc || !G() || ui.chTab !== 'text') return;
    var n = ui.ch, chip = document.getElementById('gchip'), ctx = gCtx(n), y0 = sc.scrollTop;
    gFindWatch(sc);
    setTimeout(function () { if (sc.isConnected) gBook(n); }, 900);
    var inl = gInline(n), st = inl.filter(function (x) { return (x.block || {}).type === 'guideStep' && !x.block.offPlan; })[0], sm = inl.filter(function (x) { return (x.block || {}).type === 'guideSummary'; })[0];
    var hint = st && st.block.hint, hintOk = hint && H.on(hint.formatId);
    function reached(vid) { var r = sc.querySelector('.v[data-vid="' + vid + '"]'); if (!r) return false; return r.getBoundingClientRect().bottom < sc.getBoundingClientRect().top + sc.clientHeight * .5; }
    function vis(vid, k) { var r = sc.querySelector('.v[data-vid="' + vid + '"]'); if (!r) return false; var b = r.getBoundingClientRect(), s = sc.getBoundingClientRect(); return b.top < s.top + s.height * (k || .7) && b.bottom > s.top; }
    var bub0 = document.getElementById('gbub'); if (bub0) bub0.classList.add('wait');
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
  function gEnd(n) {
    var f = gz('chapter.footer', gCtx(n)).filter(function (x) { return (x.block || {}).type === 'guidePath'; })[0]; if (!f) return '';
    var b = f.block, read = H.isRead(n), segs = '';
    for (var i = 1; i <= b.path.total; i++) segs += '<i class="' + (H.isRead(i) ? 'on' : i === n ? 'now' : '') + '"></i>';
    var h = '<section class="gend" id="end"><div class="gh"><span class="ok' + (read ? ' on' : '') + '">' + I('check', 18, 'currentColor', 2.6) + '</span><span><h2 data-done="John ' + n + ' completed">' + (read ? 'John ' + n + ' completed' : 'John ' + n) + '</h2>' + (b.title ? '<span class="meta">' + esc(b.title) + '</span>' : '') + '</span></div>' +
      '<div class="gseg">' + segs + '</div><span class="meta gpl">' + gCnt() + '</span>';
    if (b.empty || !(b.events || []).length) h += '<p class="meta gempty">The events of this chapter are coming later</p>';
    else h += '<div class="grail">' + b.events.map(function (e) {
      var ppl = H.on('bsa.dossier') ? (e.people || []).filter(function (p) { return ent(p).type === 'person'; }) : [];
      return '<div class="gnode ' + (read || e.state === 'done' ? 'done' : '') + '"><span class="gdot">' + (read || e.state === 'done' ? I('check', 11, 'currentColor', 3.4) : '') + '</span><span class="x"><b>' + esc(e.title) + '</b>' + (e.key ? '<button class="gkey" data-act="goverse" data-id="' + e.key.ref + '"><i>' + esc(bq(e.key.text)) + '</i> ' + esc(gref(e.key.ref)) + '</button>' : '') + '</span>' + (ppl.length ? '<span class="stack sm">' + ppl.slice(0, 3).map(function (p) { return avatarOf(p, 's28'); }).join('') + '</span>' : '') + '</div>';
    }).join('') + '</div>';
    if (b.image) h += '<p class="gtline">' + GIMGS(b.image.form, 16, '#B8E026') + 'A new image has opened: “' + esc(b.image.line || '') + '”</p>';
    return h + gFindSlot(n) + '<button class="gto" data-act="g" data-g="plan">' + esc(b.label || 'To the plan') + ' ›</button></section>';
  }
  var GDIRS = ['power', 'life', 'faith', 'nature', 'word', 'people'], gfnOpen = null;
  function gFnPanel(n, id) {
    var s = gStop(n, id); if (!s) return '';
    var d = factDir(s) || 'word', v = s.verseId, at = gref(v), head = '<div class="gfn-p" style="--d:' + FDIR[d].color + '">';
    if (!s.open) return head + '<p class="gfn-x">This discovery is waiting in the text, at verse ' + at + '. The icon in the margin opens it.</p><button class="gfn-go" data-act="g" data-g="goto" data-id="' + esc(s.id) + '" data-v="' + v + '">Open at verse ' + at + I('arrow', 16, 'currentColor', 2.4) + '</button></div>';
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
      return '<button class="gfn-d' + (x.m ? '' : ' none') + (x.n ? ' has' : '') + '" style="--d:' + FDIR[d].color + '" data-act="g" data-g="fdir" data-id="' + d + '"' + (x.m ? '' : ' disabled') + ' aria-label="' + FDIR[d].name + ': found ' + x.n + ' of ' + x.m + '"><i>' + factIcon(d, 22, 'currentColor') + '</i><b>' + (x.m ? x.n + '<small>/' + x.m + '</small>' : '<small>—</small>') + '</b><span>' + FDIR[d].short + '</span></button>';
    }).join('');
    var tiles = b.stops.map(function (s) {
      var d = factDir(s) || 'word', at = gref(s.verseId);
      return '<button class="gfn-t' + (s.open ? ' open' : '') + '" style="--d:' + FDIR[d].color + '" data-act="g" data-g="fnd" data-id="' + esc(s.id) + '" data-ch="' + n + '" data-dir="' + d + '" aria-expanded="' + (on === s.id) + '" aria-controls="gfn-acc">' + factPattern(d, 'gpt') + '<i>' + factIcon(d, 28, 'currentColor') + '</i><em>' + FDIR[d].name + '</em><b>' + (s.open ? esc(s.title) : 'Waiting at verse ' + at) + '</b><span>' + (s.open ? 'Verse ' + at : 'Not opened yet') + '</span></button>';
    }).join('');
    var sum = b.found ? '<b>' + b.found + '</b><span>of ' + b.total + ' found</span>' : '<b>' + b.total + '</b><span>' + plural(b.total, 'discovery waiting', 'discoveries waiting', 'discoveries waiting') + ' in the text</span>';
    return '<div class="gfn" data-ch="' + n + '"><div class="gfn-top"><div><h3>Chapter discoveries</h3><p class="gfn-sum">' + sum + '</p></div><span class="gfn-m">' + MPEEK(b.found ? 'joy' : 'read') + '</span></div><div class="gfn-six">' + six + '</div><div class="gfn-car" role="group" aria-label="Discoveries: swipe sideways">' + tiles + '</div><div class="gfn-acc" id="gfn-acc">' + (on ? gFnPanel(n, on) : '') + '</div></div>';
  }
  function gFindSlot(n) { return '<div class="gfn" data-ch="' + n + '" data-lazy></div>'; }
  function gFindFill(el) { var d = document.createElement('div'); d.innerHTML = gFindBlock(+el.dataset.ch); if (d.firstChild) el.parentNode.replaceChild(d.firstChild, el); else el.remove(); }
  function gFindWatch(sc) {
    var el = sc.querySelector('.gfn[data-lazy]'); if (!el) return;
    if (!window.IntersectionObserver) return gFindFill(el);
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); if (el.isConnected) gFindFill(el); } }, { root: sc, rootMargin: '0px 0px 900px 0px' });
    io.observe(el);
  }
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
    var sc = document.getElementById('rscroll'); if (!sc) return;
    var top = car.getBoundingClientRect().top - sc.getBoundingClientRect().top, over = top + car.offsetHeight + h1 - (sc.clientHeight - 90);
    if (over > 0 && top > 104) { ui.gJump = Date.now() + 1500; sc.scrollBy({ top: Math.min(over, top - 104), behavior: reduced() ? 'auto' : 'smooth' }); }
  }
  function gTop(title, right) { return '<div class="gtop" style="padding-left:72px;padding-top:0;min-height:44px"><b>' + esc(title) + '</b>' + (right || '') + '</div>'; }
  function gMenuBtn() { return '<button class="gib" data-act="g" data-g="menu" aria-label="More"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg></button>'; }
  function pageGuide(prm) {
    prm = prm || {};
    if (prm.page === 'chronicle') return pageGChron();
    if (prm.page === 'scene') return pageGScene(prm.scene || 'onboard');
    gReset(); var p = gPlan(); if (!p) return titled('Guide', '<div class="empty">Turn on the “Guide” format in the Workshop</div>');
    if (!p.onboarded && !p.started) return pageGScene('onboard');
    var here = (p.here && p.here.chapter) || 1, cn = Math.max(1, Math.min(LAST, ui.planCh || here)), c = p.chapters[cn - 1], cur = cn === here;
    var body = '<div class="gplan">' + '<div class="gtop"><button class="glass" data-act="back" aria-label="Back">' + I('left', 20, 'currentColor', 2) + '</button><b>' + esc(p.plan.title) + '</b><button class="gib s" data-act="g" data-g="chron" aria-label="Chronicle"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M18 7v12a2 2 0 0 1-2 2H8" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>' + gMenuBtn() + '</div>';
    body += '<div class="gareas" role="img" aria-label="Plan: you are on chapter ' + here + '">' + p.areas.map(function (a) {
      var mine = a.state === 'done' || a.state === 'current', nextA = a.state === 'open', d = '';
      for (var k = a.from; k <= a.to; k++) d += '<i class="' + (H.isRead(k) ? 'r' : k === here ? 'c' : '') + '"></i>';
      return '<button class="ga ' + (mine ? 'mine' : nextA ? 'next' : 'fog') + (a.state === 'current' ? ' cur' : '') + '" style="flex:' + (a.to - a.from + 1) + '" data-act="g" data-g="pch" data-id="' + a.from + '"><span class="bx">' + d + '</span><span class="nm">' + esc(mine || a.reveal ? a.title : '···') + '</span></button>';
    }).join('') + '<span class="ga soon" style="flex:2.2"><span class="bx"></span><span class="nm">soon</span></span></div>';
    var nx = p.next;
    body += '<p class="meta gcnt" style="margin:8px 20px 0">' + gCnt() + '</p><div class="gstage" id="gcar" data-start="' + (cn - 1) + '">' + p.chapters.map(function (c, i) { var cn = i + 1, cur = cn === here, steps = c.steps || []; return '<div class="gcw" data-ch="' + cn + '"><div class="gccard"><span class="corner"></span><span class="glab">Chapter ' + cn + ' · John ' + cn + '</span><b class="gtt">' + esc(c.title || 'Chapter ' + cn) + '</b>' +
      ((c.events || []).length ? gEvList(c.events.map(function (e) { return Object.assign({}, e, { state: e.state === 'current' ? 'current' : e.state }); })) : '<p class="meta" style="color:#4A5A61;margin:0">The events of this chapter are coming later</p>') + '<span style="margin-top:auto"></span>' +
      (cur && nx ? '<button class="gcta" data-act="open" data-open="' + esc(nx.open) + '" data-params="' + esc(JSON.stringify(nx.params || {})) + '">' + esc(nx.cta || 'Continue') + ': ' + esc(nx.title) + ' <span>· ~' + nx.minutes + ' min</span></button>' : '<button class="gcta ghost" data-act="read" data-ch="' + cn + '">' + (c.state === 'done' ? 'Reread John ' + cn : 'Read John ' + cn) + '</button>') + '</div>' +
      (c.thought ? '<button class="gmasb" data-act="g" data-g="thought" data-id="' + cn + '" aria-label="The mascot’s thought about the chapter">' + MASCOT(72, 'joy') + (cur ? '<i></i>' : '') + '</button>' : '') + '</div>'; }).join('') + '</div><div class="hdots gdots" id="gdots" aria-hidden="true">' + p.chapters.map(function (x, i) { return '<i class="' + (i === cn - 1 ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    var t = p.images;
    body += '<div class="gtruths"><span class="cells">' + gCells(t.items) + '</span><span class="t"><b>Images · ' + t.open + ' of ' + t.total + '</b><span>They open as you read.</span></span></div>';
    if (p.draft) body += '<p class="gdraft">The texts are a draft</p>';
    return '<div class="screen">' + body + '</div></div>';
  }
  function gAfterPlan() {
    var p = gPlan(); if (!p || !document.getElementById('gcar')) return;
    var pt = (p.pendingImages || [])[0]; if (pt && !ui.gImageSeen[pt.id]) { ui.gImageSeen[pt.id] = 1; gMoment(gImageHtml(pt, p.images.items, 'Opened as you read')); gcmd('seen', { kind: 'scene', id: pt.id }); gReset(); }
    else if (p.mascot && p.mascot.text && !ui.gWelcome) { ui.gWelcome = 1; gThought({ text: p.mascot.text, refs: p.mascot.refs }, 'About the plan'); }
  }
  function gThought(t, label) {
    var d = gMoment('<div class="gmc glass pk">' + MPEEK('fact', 'top') + '<span class="glab">' + esc(label || 'About the chapter as a whole') + '</span><p class="gth big">' + gTextPlain(t) + '</p><div class="two"><button class="btn" data-act="g" data-g="mclose">Got it</button></div></div>');
    d.classList.add('soft');
  }
  function pageGChron() {
    var c = gpage({ page: 'chronicle' }); if (!c) return titled('Chronicle', '');
    var body = gTop('Chronicle', gMenuBtn()), t = c.images;
    var got = t.items.filter(function (x) { return x.open; });
    body += '<div class="gtruths top"><span class="cells">' + gCells(t.items) + '</span><span class="t"><b>Images · ' + t.open + ' of ' + t.total + '</b><span class="gimgs">' + (got.length ? got.map(function (x) { return '<button class="glink" data-act="g" data-g="image" data-id="' + esc(x.id) + '">' + esc(x.line) + '</button>'; }).join('') : 'Not open yet') + '</span></span></div>';
    var chs = c.chapters || [];
    if (!chs.length) body += '<div class="empty">Events will appear here once you complete the first step</div>';
    body += '<div class="grail chron">' + chs.map(function (ch) {
      return '<div class="gchap"><span class="c">' + ch.chapter + '</span><b>' + esc(ch.title || 'Chapter ' + ch.chapter) + '</b></div>' + ch.events.map(function (e) {
        var ppl = H.on('bsa.dossier') ? (e.people || []).filter(function (p) { return ent(p).type === 'person'; }) : [];
        return '<div class="gnode done"><span class="gdot">' + I('check', 11, 'currentColor', 3.4) + '</span><span class="x"><b>' + esc(e.title) + '</b><span class="meta">' + esc(e.label) + (e.place && H.on('bsa.map') ? ' · ' + esc(ent(e.place).name) : '') + '</span>' +
          (e.thought ? '<p class="gcth">' + gTextPlain(e.thought) + '</p>' : '') +
          (e.answers || []).map(function (x) { return '<button class="gansb" data-act="g" data-g="ansshow">Your answer · show</button><span class="gansv" hidden>' + esc(x.question) + '<br>“' + esc(x.text || x.label) + '”</span>'; }).join('') +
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
    openSheet('<div class="pad"><span class="mono">Fact · ' + esc(ref(f.verseId)) + '</span><h2 style="font-size:22px">' + esc(f.mark.title) + '</h2>' + (f.mark.body || []).map(function (p) { return '<p class="desc">' + lr(esc(p)) + '</p>'; }).join('') + srcChips((f.mark.sources || []).length ? f.mark.sources : [ref(f.verseId)]) + '<button class="btn w" data-act="goverse" data-id="' + f.verseId + '">Read ' + esc(ref(f.verseId)) + '</button></div>', { label: f.mark.title });
  }
  function pageGScene(scene) {
    var s = gpage({ page: 'scene', scene: scene }); if (!s) return titled('Guide', '');
    if (scene === 'onboard') {
      var o = ui.gOnb || (ui.gOnb = { i: 0, a: {} }), q = s.questions[o.i], pk = o.a[q.key], pick = q.multi ? (pk && pk.length ? pk[0] : null) : pk;
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="g" data-g="onbback" aria-label="Back">' + I('left', 20, 'currentColor', 2) + '</button><span class="gdots">' + s.questions.map(function (x, i) { return '<i class="' + (i <= o.i ? 'on' : '') + '"></i>'; }).join('') + '</span><button class="glink" data-act="g" data-g="onbskip">Skip all</button></div>' +
        '<div class="gsc">' + MPEEK(pick ? 'joy' : 'hello', 'big') + '<div class="gsay"><b>' + esc(q.question) + '</b><span>' + esc(pick ? q.reply[pick] : q.subtitle) + '</span></div>' +
        '<div class="gcards">' + q.cards.map(function (c) { var on = q.multi ? pk && pk.indexOf(c.id) >= 0 : pick === c.id; return '<button class="gcardo' + (on ? ' on' : '') + '" data-act="g" data-g="onbpick" data-id="' + esc(c.id) + '" aria-pressed="' + !!on + '">' + esc(c.label) + '</button>'; }).join('') + '</div></div>' +
        '<div class="gbtm fixed"><button class="btn w"' + (pick ? '' : ' disabled') + ' data-act="g" data-g="onbnext">' + (o.i < s.questions.length - 1 ? 'Next' : 'Let’s begin') + '</button></div>' + (s.draft ? '<p class="gdraft abs">The texts are a draft</p>' : '') + '</div>';
    }
    if (scene === 'finale' || scene === 'after') {
      var sq = s.questions[0], aq = s.questions[1];
      return '<div class="screen gscene">' + '<div class="gtop"><button class="glass" data-act="back" aria-label="Back">' + I('left', 20, 'currentColor', 2) + '</button><span></span></div>' +
        '<div class="gsc gfin">' + MPEEK('read', 'big') + '<div class="gsay"><b>' + esc(s.title) + '</b><span>' + gTextPlain(s.text) + '</span></div>' +
        (sq.options.length ? '<p class="gfq">' + esc(sq.question) + '</p><div class="gmcs gfsc">' + sq.options.map(function (o) { var on = sq.chosen === o.id; return '<button class="gmco' + (on ? ' on' : '') + '" data-act="g" data-g="finscene" data-id="' + esc(o.id) + '" aria-pressed="' + on + '">' + esc(o.title) + '<span>' + esc(o.label) + '</span></button>'; }).join('') + '</div>' : '') +
        '<p class="gfq">' + esc(aq.question) + '</p><div class="gown gfown"><textarea id="gfinq" rows="3" placeholder="You can write here; only you can see it" aria-label="' + esc(aq.question) + '">' + esc(aq.value) + '</textarea><button class="btn sm" data-act="g" data-g="finsave">Save</button></div>' +
        '<div class="gmcs">' + s.actions.map(function (a, i) { return '<button class="gmco' + (i ? '' : ' main') + '" data-act="open" data-open="' + esc(a.open) + '" data-params="' + esc(JSON.stringify(a.params || {})) + '">' + esc(a.label) + '</button>'; }).join('') + '</div>' + (s.draft ? '<p class="gdraft">The texts are a draft</p>' : '') + '</div></div>';
    }
    return titled('Guide', '');
  }
  function gMenu() {
    var p = gPlan() || {}, th = p.themes || {};
    openSheet('<div class="pad"><h2 style="font-size:22px">Plan</h2><span class="mono">What interests you</span>' + ((p.likes || []).length > 1 ? '<p class="meta">Selected: ' + esc(p.likes.map(function (k) { return th[k]; }).join(' · ')) + '. The question before each step follows the first topic.</p>' : '') + '<div class="chips">' + Object.keys(th).map(function (k) { return '<button class="tag' + (p.theme && p.theme.id === k ? ' on' : '') + '" data-act="g" data-g="theme" data-id="' + k + '">' + esc(th[k]) + '</button>'; }).join('') + '</div>' +
      '<button class="setrow" data-act="g" data-g="chipmode">Mascot beside the step card: ' + (ui.gChipMode === 'fig' ? 'full height' : 'in a circle') + '</button><button class="setrow" data-act="g" data-g="clear">Delete my answers</button><button class="setrow" data-act="g" data-g="restart" style="color:var(--meta)">Start the plan over</button></div>', { label: 'Plan' });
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
      case 'chipmode': ui.gChipMode = ui.gChipMode === 'fig' ? 'circle' : 'fig'; saveUi(); closeSheet(); toast(ui.gChipMode === 'fig' ? 'Mascot beside the card: full height' : 'Mascot beside the card: in a circle'); render(); break;
      case 'theme': gcmd('setTheme', { like: id }); gReset(); closeSheet(); toast('Topic changed'); break;
      case 'clear': gcmd('clearAnswers'); gReset(); closeSheet(); toast('Answers deleted from this device'); render(); break;
      case 'restart': gcmd('restart'); gReset(); ui.gShown = {}; ui.gOnb = null; closeSheet(); render(); break;
      case 'ansshow': var v = t.nextElementSibling; if (v) { v.hidden = !v.hidden; t.textContent = v.hidden ? 'Your answer · show' : 'Your answer · hide'; } break;
      case 'onbpick': var oq = gpage({ page: 'scene', scene: 'onboard' }).questions[ui.gOnb.i], oa = ui.gOnb.a; if (oq.multi) { var ol = oa[oq.key] || []; oa[oq.key] = ol.indexOf(id) >= 0 ? ol.filter(function (k) { return k !== id; }) : ol.concat(id); } else oa[oq.key] = id; render(); break;
      case 'onbnext': var sq2 = gpage({ page: 'scene', scene: 'onboard' }); if (ui.gOnb.i < sq2.questions.length - 1) { ui.gOnb.i++; render(); } else { var oan = ui.gOnb.a; gcmd('onboard', { answers: { like: (oan.like || [])[0], likes: oan.like || [] } }); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); } break;
      case 'onbback': if (ui.gOnb && ui.gOnb.i > 0) { ui.gOnb.i--; render(); } else { ui.gOnb = null; ui.stack.pop(); render(); } break;
      case 'onbskip': gcmd('skipOnboard'); ui.gOnb = null; gReset(); ui.stack[ui.stack.length - 1] = { id: 'research', params: {} }; render(); break;
      case 'finscene': gcmd('reflect', { scene: id }); var fs = gpage({ page: 'scene', scene: 'finale' }), rr = fs.actions[0], rb = app.querySelector('.gfin .gmco.main'); app.querySelectorAll('.gfsc .gmco').forEach(function (x) { var on = x.dataset.id === id; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }); if (rb) { rb.textContent = rr.label; rb.dataset.open = rr.open; rb.dataset.params = JSON.stringify(rr.params); } break;
      case 'finsave': var ta = document.getElementById('gfinq'); if (ta) { gcmd('reflect', { question: ta.value.trim() }); toast('Saved on this device'); } break;
      case 'plbook': ui.plBook = !ui.plBook; render(); break;
      case 'plsrc': plSrcSheet(); break;
      case 'plsrcset': ui.plSrc = id; ui.plFi = 0; closeSheet(); render(); break;
      case 'plcat': ui.plCat = id; ui.plFi = 0; render(); break;
      case 'plfi': ui.plFi = +id; render(); break;
    }
  }
  function gTopItem() { return ui.stack[ui.stack.length - 1]; }
  ui.gHookOff = {}; ui.gShown = {}; ui.gImageSeen = {};
  var TOUR = [
    { t: 'Welcome', d: 'Two screens: formats and tapping the text.', say: 'The app starts with what matters most: the Bible text never changes, and everything else is formats, like apps on a phone, right beside it.', run: function () { obReset(); ui.onboarded = false; go('home'); } },
    { t: 'A chapter with a cover', d: 'John 4: an illustration and the format feed.', say: 'Every chapter opens with an illustration. Below it is the format feed: the people, places, and events of the chapter, plus whatever else you’ve added.', run: function () { enable(['bsa.illustrations', 'bsa.map', 'bsa.dossier']); goRead(4); } },
    { t: 'A person from the text', d: 'Tap a name to see a preview.', say: 'Names are underlined. We tap one and see who it is: family, biblical connections, and a chronicle of what you’ve read so far, with no spoilers.', run: function () { enable(['bsa.dossier']); goRead(4, 'JHN.4.9'); setTimeout(function () { openPerson('person:samaritan-woman', 'JHN.4.9'); }, 400); } },
    { t: 'Route', d: 'From Judea to Galilee.', say: 'The path icon in the margin shows where Jesus came from and where He was going.', run: function () { enable(['bsa.map']); goRead(4, 'JHN.4.3'); setTimeout(function () { var r = (ROUTES['JHN.4.3'] || [])[0]; if (r) openRoute(r.id); }, 400); } },
    { t: 'A question in the margin', d: 'The owl asks, and the answer comes with sources.', say: 'The Guide asks a question about a difficult place. The answer is right there in the text, with sources.', run: function () { enable(['bsa.map', 'bsa.dossier', 'bsa.research']); goRead(4, 'JHN.4.9'); setTimeout(function () { openAsk('samaritan-water', 'JHN.4.9'); }, 500); } },
    { t: 'End of chapter', d: 'A summary and a preview of the next chapter.', say: 'At the end there’s a quiet summary and an invitation to the next chapter.', run: function () { goRead(4); setTimeout(function () { var sc = document.getElementById('rscroll'), e = document.getElementById('end'); if (sc && e) sc.scrollTo({ top: e.offsetTop - 120, behavior: 'smooth' }); }, 300); } },
    { t: 'Home', d: 'Continue, and 20 formats.', say: 'At the top, you pick up reading from your bookmark. Below are all the formats: live ones, community ideas, and empty slots for new ones. It’s an ecosystem, not just a reader.', run: function () { go('home'); } },
    { t: 'Workshop', d: 'Catalog: collections, what’s new, creators.', say: 'Everything extra is a format. You turn them on and off, and new ones come from the community.', run: function () { ui.wsTab = 'shop'; go('workshop'); } },
    { t: 'Adding a format', d: 'The format’s page and the add button.', say: 'Every format has its own page: what it does and who made it. Add it, and it appears in the chapter feed and on the home screen.', run: function () { ui.tab = 'workshop'; ui.stack = [{ id: 'format', params: { id: 'bsa.research' } }]; render(); } },
    { t: 'Map and Characters together', d: 'Events and the people in them.', say: 'Formats strengthen each other: the map shows events and the people who took part.', run: function () { enable(['bsa.map', 'bsa.dossier']); ui.stack = [{ id: 'map', params: { id: 'jhn-4-samaritan' } }]; var ev = (ENT.events || []).filter(function (e) { return e.ref.indexOf('JHN.4.') === 0; })[0]; if (ev) ui.stack[0].params.id = ev.id; render(); } },
    { t: 'Game mode', d: 'Open right away; the tip is to read the whole book first.', say: 'The game inspired by the story is open right away. Before you start, the app suggests reading all 21 chapters of John, but it doesn’t stop you from playing.', run: function () { enable(['bsa.dossier', 'bsa.game']); ui.stack = [{ id: 'game', params: {} }]; render(); } }
  ];
  function enable(ids) { ids.forEach(function (id) { if (!H.status(id).wanted) setFormat(id, true); }); }
  function go(tab) { closeSheet(true); ui.stack = []; tabBack = jumpBack = null; ui.tab = tab; saveUi(); render(); }
  function runStep(i) { ui.step = i; if (i > 0) ui.onboarded = true; TOUR[i].run(); renderPresenter(); }
  function renderPresenter() {
    var s = TOUR[ui.step];
    if (presenter) presenter.innerHTML = '<div class="p-head"><img src="assets/brand/logo-mark.webp" alt="BSA"><span><b>Guide</b><small>BSA DEMO · 5 MINUTES</small></span></div><div class="p-list">' + TOUR.map(function (x, i) { return '<button class="p-step' + (ui.step === i ? ' on' : '') + '" data-act="step" data-id="' + i + '"><span class="n">' + (i + 1) + '</span><span><b>' + x.t + '</b><span>' + x.d + '</span></span></button>'; }).join('') + '</div>' +
      '<div class="p-say"><b>' + (s ? 'WHAT TO SAY' : 'HOW TO PRESENT') + '</b>' + esc(s ? s.say : 'Tap the steps in order, and the app will open the right screen by itself. After that you can use the phone by hand.') + '</div>' +
      '<div class="p-tools"><button data-act="demo" data-id="enableAll">All formats</button><button data-act="demo" data-id="disableAll">No formats</button><button data-act="demo" data-id="readAll">Book finished</button><button data-act="demo" data-id="reset">Reset</button></div>';
    var old = app.querySelector('.pstrip'); if (old) old.remove();
    if (ui.show && window.innerWidth < 1080) { var d = document.createElement('div'); d.className = 'pstrip'; d.innerHTML = (ui.step > 0 ? '<button data-act="step" data-id="' + (ui.step - 1) + '" aria-label="Step back">Back</button>' : '') + '<span class="t">' + (s ? (ui.step + 1) + '/' + TOUR.length + ' · ' + s.t : 'Demo') + '</span><button class="nx" data-act="step" data-id="' + Math.min(TOUR.length - 1, ui.step + 1) + '">Next</button><button data-act="showmode" aria-label="Exit demo">×</button>'; app.appendChild(d); }
    app.classList.toggle('pshow', !!app.querySelector('.pstrip'));
  }
  function toast(msg) { var o = app.querySelector('.toast'); if (o) o.remove(); var d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite'); d.textContent = msg; app.appendChild(d); setTimeout(function () { d.style.transition = 'opacity .3s'; d.style.opacity = 0; setTimeout(function () { d.remove(); }, 320); }, 2400); }
  function openTarget(open, params) {
    var c = /^chapter:JHN\.(\d+)/.exec(open || '');
    if (c) { var mo = app.querySelector('.gmo'); if (mo) mo.remove(); var n = +c[1]; ui.gStep = params && params.stepId ? { id: params.stepId, ch: n } : null; gReset(); var tv0 = params && params.verseId && params.verseId !== 'JHN.' + n + '.1' ? params.verseId : null, rf = !(params && params.stepId), b0 = ui.bm;
      if (!rf && b0 && b0.ch === n && b0.v > (tv0 ? vOf(tv0) : 1)) { var nx0 = (gPlan() || {}).next, em = nx0 && nx0.stepId === params.stepId && /:(\d+)(?:[–-](\d+))?$/.exec(nx0.label || ''); if (!em || b0.v <= +(em[2] || em[1])) tv0 = 'JHN.' + n + '.' + b0.v; else rf = true; }
      goRead(n, tv0, rf); return; }
    var m = /^page:([\w.-]+)/.exec(open || ''); if (!m) return;
    var id = m[1] === 'dossier' && params && params.entityId ? 'person' : m[1];
    closeSheet(true); var mo2 = app.querySelector('.gmo'); if (mo2) mo2.remove(); ui.stack.push({ id: id, params: Object.assign({}, params || {}, { id: params && (params.entityId || params.routeId || params.eventId) }) }); render();
  }
  function setTheme(id) {
    ui.theme = id; saveUi();
    var radios = app.querySelectorAll('#layer [data-act=theme]');
    if (!radios.length || app.querySelector('iframe')) { render(); openAa(true); return; }
    app.setAttribute('data-theme', id === 'light' ? 'light' : 'dark');
    radios.forEach(function (b) { var on = b.dataset.id === id; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }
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
    var t = e.target.closest('[data-act]'); if (!t) { if (!ui.vHint && e.target.closest('.scr .v')) { ui.vHint = true; saveUi(); toast('Press and hold a verse to copy or share it'); } return; }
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
      case 'vcopy': case 'vshare': var vt = verseQuote(t.dataset.vid); if (t.dataset.act === 'vshare') { if (navigator.share) { navigator.share({ text: vt }).catch(function () {}); break; } } copyText(vt); toast('Copied'); break;
      case 'ent': remQ(); closeAsk(true); if (t.classList.contains('e')) t.classList.add('on'); var row = t.closest('.v'); openEntity(id, row ? row.dataset.vid : null); break;
      case 'alltags': var b = personBlock(id) || {}, box = document.getElementById('alltags'); if (box) box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px"><b style="font:700 15px var(--f)">All tags <span class="meta">' + b.tags.length + '</span></b><button class="meta" data-act="tagsclose">Collapse</button></div><div class="tags">' + b.tags.map(function (x) { return '<span class="tag" style="background:var(--surface-2)">' + esc(x) + '</span>'; }).join('') + '</div>'; break;
      case 'tagsclose': var bx = document.getElementById('alltags'); if (bx) bx.innerHTML = ''; break;
      case 'route': closeAsk(true); gCloseCloud(); openRoute(id, t.closest('.v') && t.closest('.v').dataset.vid, t); break;
      case 'ask': if (ask && ask.fid === id) closeAsk(true); else openAsk(id, t.dataset.v); break;
      case 'askgo': if (ask) { if (!ask.was) BSA.discoveries.report({ formatId: 'bsa.research', kind: 'fact', id: ask.fid }); ask.stage = 'a'; drawAsk(); } break;
      case 'askclose': closeAsk(true); break;
      case 'askdone': askDone(); break;
      case 'sclose': closeSheet(); break;
      case 'goverse': remQ(); closeSheet(true); goRead(chOf(id), id, 1); break;
      case 'mplace': openPlace(mapId(id)); break;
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
      case 'fdel': if (delArm === id) { delArm = null; BSA.setInstalled(id, false); toast(FMT[id].name + ': removed. You can add it back in the Catalog'); } else { delArm = id; toast('Tap “Remove” again'); setTimeout(function () { if (delArm === id) { delArm = null; if (ui.stack.length && ui.stack[ui.stack.length - 1].id === 'format') render(); } }, 4000); } render(); break;
      case 'setstyle': BSA.settings.set('bsa.illustrations', 'styleId', id); render(); break;
      case 'vt': vOpen = vOpen === id ? null : id; render(); break;
      case 'vmore': ui.stack.push({ id: 'vitrine', params: { id: id } }); render(); break;
      case 'vadd': var x = VITRINE.filter(function (v) { return v.id === id; })[0]; if (x.fid) { setFormat(x.fid, true); render(); } else toast('In the full version: formats from the community.'); break;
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
      case 'mcopy': case 'mshare': var mt = meetText(meetCur); if (t.dataset.act === 'mshare' && navigator.share) { navigator.share({ text: mt }).catch(function () {}); break; } copyText(mt); toast('Copied'); break;
      case 'lswitch': fToggle(id); render(); openLayers(true); break;
      case 'nextstyle': nextStyle(+t.dataset.ch || ui.ch, t.dataset.id, +t.dataset.dir || 1); break;
      case 'hedit': ui.hedit = !ui.hedit; render(); if (ui.hedit) toast('In the full version: the order and set of tiles.'); break;
      case 'folder': openGames(); break;
      case 'wscat': ui.wsCat = id; render(); break;
      case 'onbsel': obToggle(id); break;
      case 'onbtap': obTap(id); break;
      case 'rguide': openTarget('page:research', {}); break;
      case 'marks2': ui.marks = !ui.marks; saveUi(); closeAsk(true); (function () {
        var scr = document.getElementById('scr'), mk = app.querySelector('.mk');
        if (!scr || !mk) { render(); return; }
        scr.classList.toggle('clean', !ui.marks); scr.innerHTML = CH[ui.ch].verses.map(function (v) { return verseRow(v); }).join('');
        mk.outerHTML = marksBtn();
        var ch0 = app.querySelector('.gchip'); if (ch0) ch0.remove();
        if (G() && ui.marks && ui.chTab === 'text') { var scn = scr.closest('.screen'); if (scn) scn.insertAdjacentHTML('beforeend', gChipHtml(ui.ch)); }
      })(); break;
      case 'lmarks': ui.marks = !ui.marks; saveUi(); render(); openLayers(true); break;
      case 'lswitch2': setFormat(id, true); render(); toast(id === 'bsa.keyverses' ? 'Turned on: open a chapter and find the key verses' : 'Format added'); break;
      case 'packadd': PACKS.filter(function (p) { return p.id === id; })[0].items.forEach(function (k) { if (k.indexOf('bsa.') === 0 && !H.status(k).wanted) setFormat(k, true); }); render(); toast('Collection added. In the full version: adding idea formats.'); break;
      case 'lgopen': var lh = (ui.stack[ui.stack.length - 1].params || {}).id; ui.lgOpen = { hero: lh, cat: ui.lgOpen && ui.lgOpen.hero === lh && ui.lgOpen.cat === id ? null : id }; render(); break;
      case 'fcopen': var fh = (ui.stack[ui.stack.length - 1].params || {}).id; ui.fcOpen = { hero: fh, cat: ui.fcOpen && ui.fcOpen.hero === fh && ui.fcOpen.cat === id ? null : id }; render(); break;
      case 'famrow': var hero = (ui.stack[ui.stack.length - 1].params || {}).id; if (!ui.famOpen || ui.famOpen.hero !== hero) ui.famOpen = { hero: hero }; ui.famOpen[id] = !ui.famOpen[id]; render(); break;
      case 'gswipe': BSA.command('bsa.game', 'choose', { chapterId: GAME_CH, cardId: ((H.zone('pages', { chapterId: GAME_CH }).filter(function (x) { return x.formatId === 'bsa.game'; })[0] || {}).sections || [{}])[0].items[(((H.zone('pages', { chapterId: GAME_CH }).filter(function (x) { return x.formatId === 'bsa.game'; })[0] || {}).sections || [{}])[0].index) || 0].id, choice: id }); render(); break;
      case 'greset': BSA.storage.set('bsa.game', GAME_CH, []); render(); break;
      case 'spmenu': case 'spled': case 'spstamp': case 'spgo': case 'spag': case 'spslot': case 'spsend': case 'spdefer': case 'sptag': case 'spsheet': case 'sppurse': case 'spref': case 'spdos': case 'spobj': case 'spschelp': spDo(a, t); break;
      case 'step': runStep(+id); break;
      case 'howto': obReset(); ui.onboarded = false; render(); break;
      case 'about': openSheet('<div class="pad"><div><h2>About the app</h2><span class="meta">Bible Super App · prototype</span></div><p>The Bible. Word for word. The text never changes, and everything else sits beside it.</p><p>The map, characters, guide, illustrations, and game are formats. You add them from the Workshop and remove them with one tap.</p><p>Formats work together: tap a place in the text, and the map shows it, Characters shows who was there, and the Guide tells you what’s worth knowing.</p><p class="meta">This is a demo version: some formats are shown as placeholders.</p></div>', { label: 'About the app' }); break;
      case 'onb': if (id === 'next') { onb = 1; showOnboarding(); } else obFinish(id === 'done'); break;
      case 'demo':
        var D = BSA.demo;
        if (id === 'resetc' && !rstArm) { rstArm = 1; setTimeout(function () { rstArm = 0; render(); }, 4000); render(); break; }
        if (id === 'reset' || id === 'resetc') { rstArm = 0; D.reset(); try { localStorage.removeItem(UI_KEY); localStorage.removeItem('bsa.rq'); } catch (x) {} ui.theme = 'dark'; ui.fs = 14; ui.fsv = ui.styleHint = ui.vHint = undefined; ui.marks = true; ui.wsTab = 'mine'; ui.onboarded = false; ui.tab = 'home'; ui.stack = []; ui.step = -1; ui.bm = { ch: 1, v: 1 }; ui.pos = {}; ui.eng = null; obReset(); }
        else if (id === 'readAll') { D.readAll(); toast('The whole book is marked as read'); }
        else if (id === 'enableAll') D.enableAll(); else if (id === 'disableAll') D.disableAll();
        render(); break;
    }
  });
  window.addEventListener('message', function (e) {
    var t = e.data && e.data.type, fr = Array.prototype.filter.call(app.querySelectorAll('iframe.live, iframe.lv'), function (f) { return f.contentWindow === e.source; })[0];
    if (!fr) return;
    if (t === 'bsa-map-ready') fr.classList.add('on');
    if (e.data.cam && fr.classList.contains('lv')) mapCam = { k: mapKey(fr.src), cam: e.data.cam };
  });
  app.addEventListener('scroll', function (e) {
    var sc = e.target; if (!sc.classList || !sc.classList.contains('scroll')) return;
    var top = sc.parentElement && sc.parentElement.querySelector(':scope > .ptop'); if (!top) return;
    var h1 = sc.querySelector('h1'), lim = h1 ? h1.offsetTop + h1.offsetHeight - 56 : 220, on = sc.scrollTop > lim;
    if (on !== top.classList.contains('solid')) { top.classList.toggle('solid', on); var t = top.querySelector('.ptt'); if (t && h1) t.textContent = h1.textContent; }
  }, true);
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
      if ((d < 0 && el.scrollLeft <= 0) || (d > 0 && el.scrollLeft >= max - 1)) return;
      el.scrollLeft += d; e.preventDefault();
    }, { passive: false });
  })();
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (srcOn()) closeSrc(); else if (viewer) closeViewer(); else if (ask) closeAsk(true); else closeSheet(); } });
  try { if (!localStorage.getItem(UI_KEY)) { BSA.demo.enableAll(); } } catch (e) {}
  TYPES = H.types({});
  BSA.on && BSA.on('format:changed', function () { TYPES = H.types({}); });
  var _render = render; render = function () { TYPES = H.types({}); _render(); };
  var coldVid = null;
  if (ui.tab === 'bible') { ui.ch = ui.bm.ch; ui.eng = ui.ch; if (ui.bm.v > 1) coldVid = 'JHN.' + ui.ch + '.' + ui.bm.v; }
  render();
  if (coldVid) { setTimeout(function () { scrollToVerse(coldVid); }, 30); hintAdd(function () { toast('Picking up at ' + ref(coldVid)); return true; }); }
  try { if (sessionStorage.getItem('bsa.lang.set')) { sessionStorage.removeItem('bsa.lang.set'); openLang(true); } } catch (e) {}
  window.BSA_UI = { render: function () { render(); }, ui: ui, runStep: runStep, openAsk: openAsk, openPerson: openPerson, openRoute: openRoute, openPlace: openPlace, openViewer: openViewer, goRead: goRead, openTarget: openTarget, nextStyle: nextStyle, gReset: function () { gReset(); } };
})();
