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
