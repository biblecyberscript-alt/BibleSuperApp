// Точечные правки app.js: node work/patch2.js
const fs = require('fs'), f = 'core/app.js';
let s = fs.readFileSync(f, 'utf8');
const R = [
  [`esc(b.desc) + '</p>';`, `esc(unstub(b.desc)) + '</p>';`],
  [`esc(b.sourceNote) + '</p>';`, `esc(/^JHN\\./.test(b.sourceNote) ? rangeLabel(b.sourceNote) : b.sourceNote) + '</p>';`],
  [`esc(a.body || '') + '</p>' +`, `esc(unstub(a.body)) + '</p>' +`],
  [`<p>' + esc(it.short || '') + '</p>`, `<p>' + esc(unstub(it.short)) + '</p>`],
  [`<p class="gq">' + esc(card.question || '') + '</p>'`, `<p class="gq">' + esc(unstub(card.question)) + '</p>'`],
  [`        var res = H.report(`, `        var s0 = H.sparks(); H.report(`],
  [`if (fromReader) showAchievement(vid, a.title || m.question, res);`, `if (fromReader) showAchievement(vid, a.title || m.question, H.sparks() - s0);`],
  [`var sum = H.summary(), plus = res && res.sparks != null ? res.sparks : (res && res.awarded) || 0;`, `var sum = H.summary(), plus = res || 0;`],
  [`st.blockedBy[0].label.toLowerCase()`, `lc(st.blockedBy[0].label)`],
  [`return b.label.toLowerCase(); }`, `return lc(b.label); }`],
  [`label: ENT.entities[k].name, act: 'ent' }); });`, `label: here[k] || k === sel ? ENT.entities[k].name : '', act: 'ent' }); });`],
  [`placeIds.forEach(function (k) {`, `var here = entityMentionsIn(ui.ch);\n    placeIds.forEach(function (k) {`],
  [`'<span class="lvl badge warn">Заглушка · здесь подключится «Земля Евангелий»</span>`, `'<span class="lvl badge new">Заглушка · здесь будет «Земля Евангелий»</span>`],
  [`  function initials(name) {`, `  function unstub(t) { return String(t || '').replace(/^Пример[.:]?\\s*/, ''); }\n  function lc(t) { return t ? t[0].toLowerCase() + t.slice(1) : ''; }\n  function initials(name) {`],
];
let bad = 0;
for (const [a, b] of R) { const n = s.split(a).length - 1; if (n !== 1) { console.log('MISS', n, a.slice(0, 80)); bad++; continue; } s = s.replace(a, () => b); }
fs.writeFileSync(f, s); console.log('ok', R.length - bad, '/', R.length);
