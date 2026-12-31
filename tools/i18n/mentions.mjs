// Имена людей, мест и групп в английском тексте Иоанна: чем названы в стихе. Верхний список — имена (отмечаем все вхождения в стихе),
// нижний — описательные слова (отмечаем столько, сколько отмечено в русском стихе). Порядок вариантов важен: сначала длинные.
const NAMES = {
  'person:jesus-christ': 'Lord Jesus Christ|Jesus Christ|Jesus of Nazareth|Lamb of God|Son of God|King of Israel|King of the Jews|(?:Messiah|Christ|Savior)\\b|Holy One of God|Jesus',
  'person:john-baptist': 'John', 'person:moses': 'Moses', 'person:elijah': 'Elijah', 'person:isaiah': 'Isaiah', 'person:andrew': 'Andrew', 'person:peter': 'Simon son of John|Simon Peter|Simon|Cephas|Peter', 'person:philip-apostle': 'Philip', 'person:nathanael': 'Nathanael', 'person:nicodemus': 'Nicodemus', 'person:david': 'David', 'person:abraham': 'Abraham', 'person:lazarus-bethany': 'Lazarus', 'person:martha': 'Martha', 'person:thomas': 'Thomas|Didymus', 'person:caiaphas': 'Caiaphas', 'person:annas': 'Annas', 'person:malchus': 'Malchus', 'person:pontius-pilate': 'Pilate', 'person:barabbas': 'Barabbas', 'person:caesar': 'Caesar', 'person:joseph-husband-mary': 'Joseph', 'person:joseph-son-jacob': 'Joseph', 'person:joseph-arimathea': 'Joseph', 'person:mary-magdalene': 'Mary Magdalene|Mary', 'person:mary-bethany': 'Mary', 'person:mary-clopas': 'Mary the wife of Clopas', 'person:judas-iscariot': 'Judas,? (?:the )?son of Simon Iscariot|Judas Iscariot(?:, the son of Simon)?|Judas', 'person:thaddaeus': 'Judas \\(not Iscariot\\)|Judas', 'person:jacob-patriarch': 'Jacob',
  'group:jews': 'Jews|Jew\\b|Jewish', 'group:pharisees': 'Pharisees', 'group:levites': 'Levites', 'group:samaritans': 'Samaritans|Samaritan', 'group:galileans': 'Galileans', 'group:romans': 'Romans', 'group:greeks': 'Greeks', 'group:chief-priests': 'chief priests', 'group:israelites': 'Israelite|Israel', 'group:sons-of-zebedee': 'sons of Zebedee', 'group:scribes': 'scribes',
  'place:jerusalem': 'Jerusalem', 'place:galilee': 'Galilee', 'place:judea': 'Judean countryside|Judea', 'place:samaria': 'Samaria|Samaritan', 'place:nazareth': 'Nazareth', 'place:cana': 'Cana in Galilee|Cana', 'place:capernaum': 'Capernaum', 'place:bethsaida': 'Bethsaida in Galilee|Bethsaida', 'place:bethlehem': 'Bethlehem', 'place:jordan': 'Jordan', 'place:aenon': 'Aenon', 'place:salim': 'Salim', 'place:tiberias': 'Tiberias', 'place:ephraim': 'Ephraim', 'place:zion': 'Zion', 'place:kidron': 'Kidron Valley|Kidron', 'place:mt-olives': 'Mount of Olives', 'place:solomons-portico': 'Solomon’s Colonnade', 'place:siloam': '(?:the )?Pool of Siloam|Siloam', 'place:arimathea': 'Arimathea', 'place:praetorium': 'Praetorium', 'place:sheep-gate': 'Sheep Gate',
};
const WORDS = {
  'group:priests': 'priests', 'group:john-disciples': 'disciples of John|John’s disciples|his disciples|two disciples|disciples', 'group:disciples': 'disciples|disciple|My brothers', 'group:jesus-brothers': 'brothers', 'group:jewish-leaders': 'leader of the Jews|ruler of the Jews|rulers|leaders', 'group:twelve': 'the Twelve|twelve disciples|twelve', 'group:jerusalemites': 'people of Jerusalem', 'group:temple-guards': 'officers of the Jews|officers|servants', 'group:blind-mans-parents': 'parents', 'group:moses-disciples': 'disciples of Moses', 'group:roman-soldiers': 'band of soldiers|soldiers|company of soldiers|soldier',
  'person:mary-mother-jesus': 'mother of Jesus|Jesus’ mother|mother of Jesus|mother|Woman|woman', 'person:wedding-master': 'master of the banquet|steward of the feast', 'person:cana-bridegroom': 'bridegroom', 'person:samaritan-woman': 'Samaritan woman|woman|Woman', 'person:royal-official-capernaum': 'royal official|official|father|man', 'person:official-son': 'son|child|boy', 'person:bethesda-paralytic': 'One man|man who had been healed|disabled man|invalid|man', 'person:boy-five-loaves': 'boy', 'person:woman-adultery': 'woman caught in adultery|woman', 'person:man-born-blind': 'man blind from birth|man who had been blind|man who used to be blind|formerly blind man|blind man|blind|man', 'person:beloved-disciple': 'One of His disciples|disciple whom He loved|disciple whom Jesus loved|other disciple|disciple|one who had leaned', 'person:high-priest-acquaintance': 'other disciple|another disciple|disciple', 'person:high-priest-maid': 'servant girl|doorkeeper|girl', 'person:temple-officer-jesus': 'one of the officers|officers|officer', 'person:malchus-relative': 'One of the high priest’s servants|a relative of the man', 'person:soldier-pierced-side': 'one of the soldiers',
  'person:lazarus-bethany': 'their brother|My friend|your brother|my brother|man who had died|dead man|dead|brother', 'person:mary-bethany': 'her sister|sister', 'person:judas-iscariot': 'His betrayer|son of destruction|betrayer', 'person:malchus': 'servant of the high priest|high priest’s servant|servant', 'person:caiaphas': 'high priest', 'person:joseph-husband-mary': 'carpenter', 'person:annas': 'high priest',
  'place:bethabara': 'Bethany beyond the Jordan|Bethany', 'place:bethany': 'Bethany|the village|village|outside the village', 'place:jerusalem-temple': 'temple courts|temple|My Father’s house|house', 'place:sychar': 'Sychar|town', 'place:jacobs-well': 'Jacob’s well|this well|well', 'place:mt-gerizim': 'this mountain', 'place:bethesda': 'Bethesda|pool', 'place:galilee-sea': 'Sea of Galilee|Sea of Tiberias|sea|lake|shore', 'place:tiberias-outskirts': 'near the place|Tiberias|place', 'place:capernaum-synagogue': 'synagogue', 'place:temple-treasury': 'treasury', 'place:siloam': 'pool', 'place:lazarus-tomb': 'tomb|cave', 'place:kidron-garden': 'garden', 'place:high-priest-courtyard': 'courtyard of the high priest|courtyard', 'place:gabbatha': 'judgment seat|Stone Pavement|Gabbatha', 'place:golgotha': 'Place of the Skull|Golgotha', 'place:jesus-tomb': 'new tomb|tomb', 'group:greeks': 'Greeks',
};
// Стихи, где общее правило даёт не то слово: «стих|кто» → точные куски английского стиха
export const FIX = {
  'JHN.1.45|person:jesus-christ': ['Jesus'], 'JHN.1.45|place:nazareth': ['Nazareth'], 'JHN.3.18|person:jesus-christ': ['God’s one and only Son'], 'JHN.9.28|group:moses-disciples': ['disciples of Moses'],
  'JHN.15.1|person:jesus-christ': ['I am'], 'JHN.19.19|person:jesus-christ': ['JESUS OF NAZARETH', 'THE KING OF THE JEWS'],
};
const EVERY = ['person:jesus-christ', 'person:pontius-pilate', 'person:peter'];  // по-английски имя стоит чаще, чем по-русски («Он сказал» → «Jesus said»)
const rx = s => new RegExp('(?<![A-Za-z])(?:' + s + ')(?![A-Za-z])', 'g');
export function alignMentions(mentions, V) {
  const by = {}, out = [], miss = []; mentions.forEach(m => ((by[m.v] ??= {})[m.e] ??= []).push(m));
  for (const v in V) {
    const t = V[v], es = by[v] || {}, taken = [];
    const free = (s, l) => taken.every(x => s + l <= x.s || s >= x.s + x.l), put = (e, s, l) => taken.push({ v, e, s, l });
    const ids = Object.keys(es); if (/Jesus/.test(t) && !es[EVERY[0]]) ids.push(EVERY[0]); if (/Pilate/.test(t) && !es[EVERY[1]]) ids.push(EVERY[1]); if (/Peter/.test(t) && !es[EVERY[2]]) ids.push(EVERY[2]);
    const got = {};
    for (const e of ids) if (FIX[v + '|' + e]) for (const p of FIX[v + '|' + e]) { const i = t.indexOf(p); if (i < 0) miss.push([v, e, 'FIX', p]); else if (free(i, p.length)) { put(e, i, p.length); got[e] = 1; } }
    for (const table of [NAMES, WORDS]) for (const e of ids) if (!FIX[v + '|' + e] && !got[e] && table[e]) {
      let n = 0; const max = table === NAMES ? 99 : (es[e] || []).length;
      const vars = table === NAMES ? [table[e]] : table[e].split('|');   // описания: сначала самый точный вариант по всему стиху
      for (const w of vars) for (const m of t.matchAll(rx(w))) if (n < max && free(m.index, m[0].length)) { put(e, m.index, m[0].length); n++; }
      if (n) got[e] = n;
    }
    for (const e of ids) if (!got[e] && es[e]) miss.push([v, e, es[e].length, t]);
    out.push(...taken.sort((a, b) => a.s - b.s));
  }
  return { out, miss };
}
