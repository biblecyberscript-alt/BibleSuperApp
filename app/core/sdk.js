(function (window) {
  'use strict';

  const key = 'bsa.proto.v1';
  const registry = new Map();
  const listeners = new Map();
  const chapters = Array.from({length: 21}, (_, i) => 'JHN.' + (i + 1));
  const zones = new Set(['home.banners', 'home.tiles', 'chapter.cover', 'chapter.header',
    'reader.entity', 'reader.verse', 'reader.gutter', 'reader.inline', 'reader.toast', 'chapter.footer', 'verse.actions',
    'entity.facts', 'pages', 'settings', 'search', 'library']);
  const limits = {'chapter.cover': 1, 'chapter.header': 2, 'chapter.footer': 2,
    'reader.gutter': 2, 'verse.actions': 3, 'home.tiles': 1, 'home.banners': 3};
  const dailyLimit = 10, inlineLimit = 6;
  // Глубокая копия данных (как через JSON, но в разы быстрее: без превращения в текст и обратно).
  function copy(v) {
    if (v === null || typeof v !== 'object') return typeof v === 'number' && !isFinite(v) ? null : v;
    if (typeof v.toJSON === 'function') return copy(v.toJSON());
    if (Array.isArray(v)) return v.map(x => (x === undefined || typeof x === 'function' ? null : copy(x)));
    const out = {};
    for (const k of Object.keys(v)) { const x = v[k]; if (x !== undefined && typeof x !== 'function') out[k] = copy(x); }
    return out;
  }
  const owns = (obj, prop) => Object.prototype.hasOwnProperty.call(obj, prop);
  const dictionary = obj => obj && typeof obj === 'object' && !Array.isArray(obj);

  function defaults() {
    return {formats: {}, settings: {}, storage: {}, readChapters: [], discoveries: [],
      sparks: [], theme: 'system', translation: 'SYNO', onboarding: false};
  }
  function load() {
    const state = defaults();
    try {
      const saved = JSON.parse(window.localStorage.getItem(key));
      if (!dictionary(saved)) return state;
      for (const k of Object.keys(state)) {
        const initial = state[k], value = saved[k];
        if (Array.isArray(initial) ? Array.isArray(value) :
          dictionary(initial) ? dictionary(value) : typeof value === typeof initial) state[k] = value;
      }
      state.readChapters = chapters.filter(id => state.readChapters.includes(id));
      state.sparks = state.sparks.filter(item => item && Number.isInteger(item.n) && item.n > 0);
      state.discoveries = state.discoveries.filter(item => item && item.formatId && item.id);
    } catch (_) { /* При запрете хранилища или повреждении записи работаем в памяти. */ }
    return state;
  }
  let state = load();

  function on(name, fn) {
    if (!listeners.has(name)) listeners.set(name, new Set());
    listeners.get(name).add(fn);
    return () => off(name, fn);
  }
  function off(name, fn) {
    if (listeners.has(name)) listeners.get(name).delete(fn);
  }
  function emit(name, payload) {
    for (const fn of Array.from(listeners.get(name) || [])) fn(payload);
  }
  function save() {
    try { window.localStorage.setItem(key, JSON.stringify(state)); } catch (_) { /* Только в памяти. */ }
    // копия всего состояния дорогая — делаем её, только если событие кто-то слушает
    if (listeners.has('state') && listeners.get('state').size) emit('state', copy(state));
  }
  function status(id, path) {
    const entry = registry.get(id), flags = state.formats[id], blockedBy = [];
    const installed = Boolean(entry && flags && flags.installed);
    if (entry) {
      const seen = new Set(path).add(id);
      for (const dep of entry.manifest.requires || []) {
        if (seen.has(dep) || !status(dep, seen).enabled) {
          const target = registry.get(dep);
          const name = target && target.manifest.name;
          blockedBy.push({type: 'format', id: dep, label: 'Включите формат «' +
            (typeof name === 'string' ? name : (name && name.ru) || dep) + '»'});
        }
      }
      const book = entry.manifest.requiresProgress;
      if (book && (book !== 'JHN' || state.readChapters.length !== chapters.length)) {
        blockedBy.push({type: 'progress', id: book, label: 'Прочитайте все главы Евангелия от Иоанна'});
      }
    }
    const available = installed && !blockedBy.length;
    return {installed, enabled: Boolean(available && flags.enabled), wanted: Boolean(installed && flags.enabled), available, blockedBy};
  }
  function statuses() {
    return Array.from(registry.keys(), id => [id, JSON.stringify(status(id))]);
  }
  function changed(before) {
    save();
    for (const [id, old] of before) {
      const next = status(id);
      if (JSON.stringify(next) !== old) emit('format:changed', Object.assign({id}, next));
    }
  }
  function register(manifest, impl) {
    const id = manifest.id;
    if (!/^[a-z][\w-]*(\.[a-z][\w-]*)+$/.test(id) || registry.has(id)) {
      throw new Error('Некорректный или повторный идентификатор формата: ' + id);
    }
    const before = statuses();
    before.push([id, JSON.stringify(status(id))]);
    registry.set(id, {manifest: copy(manifest), impl});
    // optIn: формат не стоит, пока читатель сам не поставит его из Мастерской.
    if (!dictionary(state.formats[id])) state.formats[id] = {installed: !manifest.optIn, enabled: !manifest.optIn};
    changed(before);
  }
  function setEnabled(id, enabled) {
    const current = status(id);
    // Включить можно и заблокированный формат: он ждёт зависимостей или прогресса и заработает сам.
    if (!current.installed) return current;
    const before = statuses();
    state.formats[id].enabled = Boolean(enabled);
    changed(before);
    return status(id);
  }
  function setInstalled(id, installed) {
    if (!registry.has(id) || status(id).installed === Boolean(installed)) return status(id);
    const before = statuses();
    state.formats[id] = {installed: Boolean(installed), enabled: false};
    changed(before);
    return status(id);
  }
  function bookChapters(book) { return book === 'JHN' ? chapters : []; }
  function summary(book, current) {
    const path = bookChapters(book || 'JHN');
    let total = 0, open = 0;
    for (const [id, entry] of registry) {
      if (!status(id).installed) continue;
      const totals = entry.manifest.factTotals || {};
      if (!owns(totals, book || 'JHN')) continue;
      total += totals[book || 'JHN'];
      open += state.discoveries.filter(d => d.formatId === id && d.kind === 'fact' && d.book === (book || 'JHN')).length;
    }
    const journey = path.map((chapterId, i) => {
      let step = 'locked';
      if (chapterId === current) step = 'current';
      else if (state.readChapters.includes(chapterId)) step = 'read';
      else if (!i || state.readChapters.includes(path[i - 1])) step = 'open';
      return {chapterId, state: step, label: 'Ин ' + (i + 1)};
    });
    return {chapters: {read: path.filter(id => state.readChapters.includes(id)).length, total: path.length},
      facts: {open, total}, journey, sparks: state.sparks.reduce((sum, row) => sum + row.n, 0)};
  }
  function markChapters(ids) {
    const added = ids.filter(id => chapters.includes(id) && !state.readChapters.includes(id));
    if (!added.length) return false;
    const before = statuses();
    state.readChapters.push(...added);
    changed(before);
    added.forEach(chapterId => emit('chapter:read', {chapterId}));
    return true;
  }
  function allowed(id, permission) {
    return status(id).enabled && (registry.get(id).manifest.permissions || []).includes(permission);
  }
  function award(formatId, n, reason) {
    if (!allowed(formatId, 'sparks') || !Number.isSafeInteger(n) || n <= 0 || !reason) return 0;
    const day = new Date().toISOString().slice(0, 10);
    const used = state.sparks.reduce((sum, r) => sum + (r.formatId === formatId && r.day === day ? r.n : 0), 0);
    n = Math.min(n, dailyLimit - used);
    if (n <= 0) return 0;
    const row = {formatId, day, n, reason};
    state.sparks.push(row);
    save();
    emit('sparks', copy(row));
    return n;
  }
  function report({formatId, kind, id, book = 'JHN'}) {
    if (!allowed(formatId, 'discoveries') || !['fact', 'place', 'person', 'truth', 'form'].includes(kind) ||
        typeof id !== 'string' || !id || book !== 'JHN') return false;
    if (state.discoveries.some(d => d.formatId === formatId && d.kind === kind && d.id === id)) return false;
    const discovery = {formatId, kind, id, book};
    state.discoveries.push(discovery);
    // Истины и формы Путеводителя Искр не дают.
    if (['truth', 'form'].includes(kind) || !BSA.sparks.award(formatId, 1, 'Открытие: ' + id)) save();
    emit('discovery', copy(discovery));
    return true;
  }
  function namespace(bucket) {
    return {
      get(id, field, fallback) {
        const values = state[bucket][id];
        return values && owns(values, field) ? copy(values[field]) : fallback;
      },
      set(id, field, value) {
        if (!status(id).installed || !/^[a-zA-Z0-9_.:-]+$/.test(field) ||
            ['__proto__', 'constructor', 'prototype'].includes(field)) return false;
        if (bucket === 'storage' && !allowed(id, 'storage')) return false;
        const stored = copy(value);
        if (!dictionary(state[bucket][id])) state[bucket][id] = {};
        state[bucket][id][field] = stored;
        save();
        return true;
      }
    };
  }
  function data() {
    return Object.assign({entities: {}, mentions: [], routes: [], events: [], sections: []}, window.BSA_ENTITIES);
  }
  // Упоминания не меняются: один раз раскладываем по главам, чтобы не перебирать всю книгу на каждый вызов.
  let byChapter = null, byChapterOf = null;
  function mentionsOf(db, chapterId) {
    if (byChapterOf !== db.mentions) {
      byChapterOf = db.mentions; byChapter = new Map();
      for (const m of db.mentions) {
        const ch = m.v.split('.').slice(0, 2).join('.');
        if (!byChapter.has(ch)) byChapter.set(ch, []);
        byChapter.get(ch).push(m);
      }
    }
    return byChapter.get(chapterId) || [];
  }
  function entityList(type, ctx) {
    const db = data(), items = new Map();
    for (const {e, v} of ctx.chapterId ? mentionsOf(db, ctx.chapterId) : db.mentions) {
      if (!db.entities[e] || db.entities[e].type !== type) continue;
      if (ctx.verseId && ctx.verseId !== v) continue;
      if (!items.has(e)) items.set(e, new Set());
      items.get(e).add(v);
    }
    return Array.from(items, ([entityId, verses]) => ({entityId, verses: Array.from(verses)}));
  }
  function collect(name, ctx) {
    const rows = [];
    for (const [formatId, {manifest, impl}] of registry) {
      if (!owns(manifest.contributes, name)) continue;
      const active = status(formatId);
      let result;
      if (active.enabled) {
        if (typeof impl[name] !== 'function') continue;
        try {
          result = impl[name](ctx);
        } catch (err) {
          if (window.console) window.console.warn('Ошибка формата ' + formatId + ' в зоне ' + name, err);
          continue;
        }
      } else {
        // Ядро может показать объявленную в каталоге карточку заблокированного формата.
        const teaser = name === 'home.banners' && manifest.contributes[name].lockedBanner;
        if (!teaser || !active.installed || !state.formats[formatId].enabled || !active.blockedBy.length) continue;
        result = Object.assign({}, teaser, {owner: 'core', locked: {
          reason: active.blockedBy.map(b => b.label).join('. '), progress: summary('JHN').chapters}});
      }
      for (const row of [].concat(result || [])) {
        if (name === 'reader.gutter' && (!row.verseId ||
            (ctx.verseId && row.verseId !== ctx.verseId) ||
            (ctx.chapterId && !row.verseId.startsWith(ctx.chapterId + '.')))) continue;
        if (name === 'reader.inline') {
          // Ровно один якорь: before или after, стих из текущей главы.
          const v = row.before || row.after;
          if (typeof v !== 'string' || (row.before && row.after) ||
              (ctx.chapterId && !v.startsWith(ctx.chapterId + '.'))) continue;
        }
        const kind = row.contentKind || manifest.contentKinds[0];
        const item = Object.assign({contentKind: kind, stub: Boolean(manifest.stub)}, row, {formatId});
        if (row.block) item.block = Object.assign({contentKind: kind, stub: item.stub}, row.block);
        rows.push(item);
      }
    }
    const order = item => item.tab ? item.tab.order : item.order || 0;
    return rows.sort((a, b) => order(a) - order(b) || a.formatId.localeCompare(b.formatId, 'en'));
  }
  function zone(name, ctx = {}) {
    const rows = zones.has(name) ? collect(name, ctx) : [];
    const visible = [], overflow = [], counts = new Map();
    for (const row of rows) {
      if (name === 'reader.inline') {
        // 1 блок на якорь (before:v и after:v — разные), не больше inlineLimit на главу.
        const anchor = row.before ? 'before:' + row.before : 'after:' + row.after;
        const chapter = (row.before || row.after).split('.').slice(0, 2).join('.');
        const used = counts.get(chapter) || 0;
        if (!counts.has(anchor) && used < inlineLimit) {
          counts.set(anchor, 1);
          counts.set(chapter, used + 1);
          visible.push(row);
        } else overflow.push(row);
        continue;
      }
      const group = name === 'reader.gutter' ? row.verseId : name === 'home.tiles' ? row.formatId : name;
      const count = counts.get(group) || 0;
      counts.set(group, count + 1);
      if (count < (limits[name] || Infinity)) visible.push(row);
      else overflow.push(row);
    }
    return Object.assign(visible, {overflow});
  }
  function extensions(name, ctx = {}) {
    for (const [id, {manifest}] of registry) {
      if ((manifest.extensionPoints || []).includes(name) && status(id).enabled) return collect(name, ctx);
    }
    return [];
  }
  function highlightTypes(ctx = {}) {
    if (ctx.entityId || ctx.routeId) {
      return Array.from(new Set(zone('reader.entity', ctx).flatMap(row => row.types)));
    }
    if (ctx.chapterId || ctx.verseId) {
      const db = data();
      const matches = v => (!ctx.chapterId || v.startsWith(ctx.chapterId + '.')) && (!ctx.verseId || v === ctx.verseId);
      const ids = new Set(db.mentions.filter(m => matches(m.v)).map(m => m.e));
      const found = Array.from(ids, entityId => highlightTypes(Object.assign({}, ctx, {entityId})));
      for (const route of db.routes) {
        if (matches(route.v)) found.push(highlightTypes(Object.assign({}, ctx, {routeId: route.id})));
      }
      return Array.from(new Set(found.flat())).sort();
    }
    const types = new Set();
    for (const [id, {manifest}] of registry) {
      const facet = manifest.contributes['reader.entity'];
      if (facet && status(id).enabled) (facet.types || []).forEach(t => types.add(t));
    }
    return Array.from(types).sort();
  }
  function snapshot(source) {
    const out = {};
    for (const k of Object.keys(source)) {
      let value, done = false;
      Object.defineProperty(out, k, {enumerable: true, configurable: true,
        get() { if (!done) { done = true; const v = source[k]; value = v && typeof v === 'object' ? copy(v) : v; } return value; },
        set(v) { done = true; value = v; }});
    }
    return out;
  }
  function bulk(enabled) {
    const before = statuses();
    for (const id of registry.keys()) {
      if (state.formats[id].installed) state.formats[id].enabled = enabled;
    }
    changed(before);
  }
  const BSA = window.BSA = {
    register, status, setEnabled, setInstalled, zone, extensions, highlightTypes, on, off, emit,
    manifests: () => Array.from(registry.values(), e => copy(e.manifest)),
    // Снимок состояния: копия каждого поля делается, только когда его читают
    // (раньше на каждое обращение копировалось всё — это главная трата времени в дневнике и читалке).
    get state() { return snapshot(state); },
    entities: {data, list: entityList}, settings: namespace('settings'), storage: namespace('storage'),
    setPreference(field, value) {
      if (field === 'onboarding' ? typeof value !== 'boolean' :
          !['theme', 'translation'].includes(field) || typeof value !== 'string' || !value) return false;
      state[field] = value;
      save();
      return true;
    },
    command(id, name, params = {}) {
      const entry = registry.get(id);
      if (status(id).enabled && entry.impl.commands && owns(entry.impl.commands, name)) {
        return entry.impl.commands[name](params);
      }
      return false;
    },
    progress: {summary, markRead: id => markChapters([id])},
    sparks: {dailyLimit, award},
    discoveries: {report, list: (formatId, kind) => copy(state.discoveries.filter(d =>
      d.formatId === formatId && d.kind === kind))},
    demo: {
      enableAll: () => bulk(true), disableAll: () => bulk(false), readAll: () => markChapters(chapters),
      preset(name) {
        if (name === 'reader' || name === 'full') bulk(name === 'full');
      },
      reset() {
        const before = statuses();
        state = defaults();
        for (const [id, e] of registry) state.formats[id] = {installed: !e.manifest.optIn, enabled: !e.manifest.optIn};
        changed(before);
      }
    }
  };
})(window);
