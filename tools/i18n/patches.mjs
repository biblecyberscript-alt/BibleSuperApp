// Места, где перевода слова за словом мало: порядок слов, множественное число, разбор ссылок, поиск, родство.
// { файл: [[что найти, чем заменить], …] }. Правки применяются к русскому коду ДО словаря; если место не нашлось, сборка останавливается.
const APPJS = 'core/app-v3.js', SRC = 'core/sources.js', GAME = 'formats/game/index.js', MAP = 'map/index.html';
const BK = 'Gen|Exod|Lev|Num|Deut|Josh|Judg|Ruth|[12] ?Sam|[12] ?Kgs|[12] ?Chr|Ezra|Neh|Esth|Job|Ps|Prov|Eccl|Song|Isa|Jer|Lam|Ezek|Dan|Hos|Joel|Amos|Obad|Jonah|Mic|Nah|Hab|Zeph|Hag|Zech|Mal|Matt|Mark|Luke|[1-3] ?John|John|Acts|Jas|[12] ?Pet|Jude|Rom|[12] ?Cor|Gal|Eph|Phlm|Phil|Col|[12] ?Thess|[12] ?Tim|Titus|Heb|Rev|[1-3] ?Macc|Tob|Sir';
const KIN = `    var KT = { U: ['father', 'mother', 'parent'], D: ['son', 'daughter', 'child'], B: ['brother', 'sister', 'sibling'], S: ['husband', 'wife', 'spouse'], UU: ['grandfather', 'grandmother', 'grandparent'], DD: ['grandson', 'granddaughter', 'grandchild'], UB: ['uncle', 'aunt', 'uncle/aunt'], BD: ['nephew', 'niece', 'nephew/niece'], UBD: ['cousin', 'cousin', 'cousin'], UUU: ['great-grandfather', 'great-grandmother', 'great-grandparent'], DSD: ['grandson', 'granddaughter', 'grandchild'], DDD: ['great-grandson', 'great-granddaughter', 'great-grandchild'], DS: ['son-in-law', 'daughter-in-law', 'child’s spouse'], BDD: ['great-nephew', 'great-niece', 'great-nephew/niece'], SU: ['father-in-law', 'mother-in-law', 'parent-in-law'], SB: ['brother-in-law', 'sister-in-law', 'sibling-in-law'] };
    var SW = { BS: ['brother’s', 'sister’s'], DDS: ['grandson’s', 'granddaughter’s'], UUS: ['grandfather’s', 'grandmother’s'], UBS: ['uncle’s', 'aunt’s'], BDS: ['nephew’s', 'niece’s'], US: ['father’s', 'mother’s'] }`;

export const PATCHES = {
  [APPJS]: [
    [/return m === 1 && h !== 11 \? a : m >= 2 && m <[^;]*;/, 'return n === 1 ? a : c;'],
    [/var BK = '[^']*';/, `var BK = '${BK}';`],
    ["'(?<![\\\\wА-Яа-яЁё])", "'(?<![\\\\w])"],
    [/function gOf\(n, one, many\) \{.*?\}/, 'function gOf(n, one, many) { return n === 1 ? one : many; }'],
    [/\/км\/\.test/g, '/km/.test'], ["replace(/ё/g, 'е')", "replace(/’/g, \"'\")"],
    [/    var KT = \{[\s\S]*?\n    var SW = \{.*?\}(?=, spSoft)/, KIN],
    [/if \(\/\^D\[UB\]\$\/\.test\(p\) && adopt\.test\(heroId\)\) return .*?;/, `if (/^D[UB]$/.test(p) && adopt.test(heroId)) return 'adopted son’s ' + (p === 'DU' ? KT.U[k] : KT.B[k]);`],
    [/      else if \(p === 'SU'\)[\s\S]*?      else w = 'родственник';/, `      else if (p === 'DU') w = (mid.sex === 'm' ? 'son’s' : mid.sex === 'f' ? 'daughter’s' : 'child’s') + ' ' + KT.U[k];
      else if (p === 'BU') w = (mid.sex === 'm' ? 'brother’s' : mid.sex === 'f' ? 'sister’s' : 'sibling’s') + ' ' + KT.U[k];
      else if (SW[p] && sx === 'f' && mid.sex === 'm') w = SW[p][0] + ' wife';
      else if (SW[p] && sx === 'm' && mid.sex === 'f') w = SW[p][1] + ' husband';
      else if (p === 'UUB' && sx) w = sx === 'm' ? 'great-uncle' : 'great-aunt';
      else if (/^U{4,}$/.test(p)) w = 'ancestor, ' + p.length + ' gen.';
      else if (/^D{4,}$/.test(p)) w = 'descendant, ' + p.length + ' gen.';
      else w = 'relative';`],
    ['([А-Яа-яЁё]{1,2})', '([A-Za-z]{1,2})'],
    [/≈\\s\*\(\\d\+\)\\s\*км/g, '≈\\s*(\\d+)\\s*km'], [/≈\\s\*\\d\+\\s\*км/g, '≈\\s*\\d+\\s*km'],
    [".replace('Слепорождённый', 'Слепо\\u00ADрождённый')", ''],
    ["s.home + '-й'", "'Month ' + s.home"],
    [/сила\\s\*\(\\d\)\//, 'strength\\s*(\\d)/i'],
    // поиск
    [/var SYN = \[.*?\]\];/, "var SYN = [['sea', 'lake'], ['walk', 'went'], ['guy', 'man'], ['lady', 'woman']];"],
    [/\[\^а-яa-z0-9(\\s)?\]/g, '[^a-z0-9$1]'],
    ['(?:ин|иоанн)[а-я]*', '(?:jn|john)'], ['(?:ин|иоанн|глав)[а-я]*', '(?:jn|john|ch|chapter)'],
    [/встреч\|материал\|групп\|вопрос/g, 'meet|material|group|question'],
    ["replace('женщина', w('woman', 'per', 'женщина')).replace('Самарии', w('place', 'pl', 'Самарии')).replace('Иисус', w('jesus', 'per', 'Иисус'))", "replace('woman', w('woman', 'per', 'woman')).replace('Samaritan', w('place', 'pl', 'Samaritan')).replace('Jesus', w('jesus', 'per', 'Jesus'))"],
    [".replace('Ин ', '')", ".replace('John ', '')"],
    [/gOf\(([^()]*?), '([^']*)', '([^']*)'\) \+ ' главы'/g, "gOf($1, '$2', '$3') + ' in this chapter'"],
    ["План: ты на ' + here + '-й главе", "Plan: you are on chapter ' + here + '"],
    [/plural\(n, 'человек', 'человека', 'человек'\)/g, "plural(n, 'person', '', 'people')"], ["' глава · прочитано '", "' chapters · read '"], ["name: 'Иоанна ' + n", "name: 'John ' + n"], [/4,8/g, '4.8'], ['★ ([\\d,]+)', '★ ([\\d.]+)'],
    // стих в кавычках: у английского стиха часто есть свои, внешние остаются двойными, внутренние становятся одинарными
    [/function verseQuote\(vid, bare\) \{ (.*?) return bare \? .*?; \}/, `function bq(t) {
    var o = 0; t = t.replace(/[“”]/g, function (c) { if (c === '“') { o++; return c; } if (!o) return ''; o--; return c; });
    while (o-- > 0) t += '”';
    if (/^“[^“”]*”$/.test(t)) return t;
    return '“' + t.replace(/“/g, '‘').replace(/”/g, '’') + '”';
  }
  function verseQuote(vid, bare) { $1 return bq(t) + (bare ? '' : ' — ' + ref(vid)); }`],
    [/function verseCut\(vid\) \{.*?\n/, "function verseCut(vid) { var t = verseQuote(vid, true).slice(1, -1); return t.length > 110 ? bq(t.slice(0, 108).replace(/\\s+\\S*$/, '') + '…') : bq(t); }\n"],
    ["«' + esc(CH[m].verses[0].t) + '»", "' + esc(bq(CH[m].verses[0].t)) + '"], ["«' + v.t + '»", "' + bq(v.t) + '"], ["«' + esc(t.verse.text) + '»", "' + esc(bq(t.verse.text)) + '"], ["«' + esc(e.key.text) + '»", "' + esc(bq(e.key.text)) + '"],
    ["<q>' + esc(vd.t) + '</q>", "<q>' + esc(bq(vd.t)) + '</q>"], [' — материал к встрече\\n\\nО главе\\n', ': meeting material\\n\\nAbout the chapter\\n'], [' — материал к встрече<', ': meeting material<'], ['<b>О главе</b>', '<b>About the chapter</b>'],
    // порядок слов
    ["' · ещё ' + left + ' мин'", "' · ' + left + ' min left'"], ["' · ещё ' + (c - 1)", "' · ' + (c - 1) + ' more'"], ["'ещё ' + left + ' мин · '", "left + ' min left · '"],
    ["<span>Ещё ' + (SOON2.length - 3) + '</span>", "<span>' + (SOON2.length - 3) + ' more</span>"], [">Ещё ' + SOON2.length + ' форматов в Мастерской'", ">' + SOON2.length + ' more formats in the Workshop'"],
    ["'<span>Ещё ' + hid + ' скрыто: круг «+» в ряду</span>'", "'<span>' + hid + ' more hidden: tap the “+” circle in the row</span>'"],
    ["lmore\">Ещё ' + L.hidden + ' ' + plural(L.hidden, 'связь', 'связи', 'связей') + ' впереди по книге</p>'", "lmore\">' + L.hidden + ' more ' + plural(L.hidden, 'connection', '', 'connections') + ' ahead in the book</p>'"],
    ["evl\">Впереди ' + evs.length + ' ' + plural(evs.length, 'событие', 'события', 'событий') + '</span>'", "evl\">' + evs.length + ' ' + plural(evs.length, 'event', '', 'events') + ' ahead</span>'"],
    ["lmore\">Впереди ' + ahead + ' ' + plural(ahead, 'событие', 'события', 'событий') + '</p>'", "lmore\">' + ahead + ' ' + plural(ahead, 'event', '', 'events') + ' ahead</p>'"],
    ["'data/scripture-'", "'en/scripture-'"],
    [/'map\/index\.html\?/g, "'map/index.en.html?"],
  ],
  [SRC]: [
    ["'Лев': 'Левит'", "'Lev': 'Leviticus'"], ["'Наум': 'Наум'", "'Nah': 'Nahum'"], ["'Ин': 'Евангелие от Иоанна'", "'John': 'Gospel of John'"],
    [/\[А-Я\]\[а-я\]\+/, '[A-Z][a-z]+'], [".replace(/Царств$/, 'Цар')", ''], [/var ALIAS = \{.*?\};/, 'var ALIAS = {};'], [/  var ORD = .*\n/, ''],
    [/  function wiki\(t\).*\n/, "  var PJ = 'https://penelope.uchicago.edu/josephus/';\n  function joseph(w) { return function (n) { return [PJ + w + '-' + n[0] + '.html', 'Penelope, University of Chicago']; }; }\n"],
    [/\[\/Иудейские древности\/, FLAV, wiki\(.*?\)\]/, "[/Jewish Antiquities/, FLAV, joseph('ant')]"], [/\[\/Иудейская война\/, FLAV, wiki\(.*?\)\]/, "[/Jewish War/, FLAV, joseph('war')]"],
    ['/^Страбон/', '/^Strabo/'], ['/^Тацит, «?Анналы/', '/^Tacitus, “?Annals/'], ['/^Тацит, «?История/', '/^Tacitus, “?Histories/'], ['/^Светоний, «?Калигула/', '/^Suetonius, “?Caligula/'], ['/Светоний, «?Тиберий/', '/Suetonius, “?Tiberius/'],
    ['/^Плиний Старший/', '/^Pliny the Elder/'], ['/Дион Кассий|Кассий Дион/', '/Cassius Dio/'], ['/^Иосиф Флавий/', '/^(Flavius )?Josephus/'], [/\/\^Филон\//g, '/^Philo/'], ['/^Евсевий.*Церковная история/', '/^Eusebius.*Church History/'], ['/^Плиний Младший/', '/^Pliny the Younger/'], ['/^Евсевий/', '/^Eusebius/'], [/\/\^Мишна\//g, '/^Mishnah/'],
    [/var TRACT = \{.*?\};/, "var TRACT = { 'Kelim': 'Kelim', 'Shekalim': 'Shekalim', 'Avot': 'Avot', 'Shabbat': 'Shabbat', 'Sukkah': 'Sukkah', 'Oholot': 'Oholot', 'Ketubot': 'Ketubot', 'Middot': 'Middot', 'Peah': 'Peah', 'Sanhedrin': 'Sanhedrin', 'Pesachim': 'Pesachim', 'Pesahim': 'Pesachim', 'Bava Kamma': 'Bava_Kamma', 'Sotah': 'Sotah', 'Berakhot': 'Berakhot', 'Rosh Hashanah': 'Rosh_Hashanah' };"],
    ['/ЮНЕСКО.*Петра/', '/UNESCO.*Petra/'], ['/ЮНЕСКО.*Масада/', '/UNESCO.*Masada/'], ['/ЮНЕСКО.*Путь благовоний/', '/UNESCO.*Incense Route/'], ['/ЮНЕСКО.*Босра/', '/UNESCO.*Bos[t]?ra/'], ['/ЮНЕСКО.*Пальмира/', '/UNESCO.*Palmyra/'], ['/ЮНЕСКО.*Cedars/', '/UNESCO.*Cedars/'], ['/ЮНЕСКО.*Мареш/', '/UNESCO.*Maresha/'], ['/объект 1446/', '/(site|property|no\\.) 1446/i'],
    ['/Камень Пилата|Надпись Пилата|надпись Понтия Пилата/', '/Pilate Stone|Pilate inscription|inscription of Pontius Pilate/i'], ['/Стела из Тель-Дана/', '/Tel Dan Stele/i'], ['/Стела Меши/', '/Mesha Stele/i'], ['/Талмуд, Менахот 85а/', '/Talmud, Mena[c]?hot 85a/'],
    [/return \/Американская Библия.*?\.test\(s\);/, 'return /American Bible|NET Bible|^Greek text|^Textual variants|^Papyrus P|\\(P\\d+\\)|Codex Sinaiticus|Isaiah Scroll|Samaritan Pentateuch|Greek[- ]English Lexicon of the New/.test(s);'],
    ['/Библия|Bible/', '/Bible/'],
    ['/апокриф|Протоевангелие|Деяния Фомы|Евангелие от Фомы|Дидахе|Варуха|Чакос|Berolinensis/', '/apocryph|Protoevangelium|Protevangelium|Acts of Thomas|Gospel of Thomas|Didache|Baruch|Tchacos|Berolinensis/i'],
    ['/^Сифра|[Рр]абба|Раввинист/', '/^Sifra|Rabbah|Rabbinic/'], ['/Тейер|Стронг|словарь/', '/Thayer|Strong’s|[Ll]exicon/'], ['/Августин|Ориген|Феодорит|Григорий Великий|Платон|Бордоск|Деяния божественного|История Августов/', '/Augustine|Origen|Theodoret|Gregory the Great|Plato\\b|Bordeaux|Deeds of the Divine|Res Gestae|Historia Augusta/'],
    ['/ЮНЕСКО|UNESCO/', '/UNESCO/'], ['/Талмуд/', '/Talmud/'], ['/[Нн]адпись|[Сс]тела|Камень|Inscriptionum|Оссуарий|IPalmyra/', '/[Ii]nscription|[Ss]tele|Stone\\b|Inscriptionum|Ossuary|IPalmyra/'], ['/[Мм]онет|Coin/', '/[Cc]oin/'], ['/[Рр]аскопки|Expedition|Project|археолог|Archaeolog|древностей|Atiqot|ADAJ/', '/[Ee]xcavation|Expedition|Project|[Aa]rchaeolog|Antiquities Authority|Atiqot|ADAJ/'],
    ['/Britannica|Encyclop|энциклопед|Dictionary|Handbook|Атлас|атлас|Atlas|Reference/i', '/Britannica|Encyclop|Dictionary|Handbook|Atlas|Reference/i'], ['/[Мм]узей/', '/[Mm]useum/'], ['/Кумран|1QS|3Q15/', '/Qumran|1QS|3Q15/'], ['/Диодор|Птолемей|Итинерарий|Аврелий|Цезарь|Иероним|Ириней|Эгери/', '/Diodorus|Ptolemy|Itinerar|Aurelius|Caesar,|Jerome|Irenaeus|Egeria/'],
    ['/[«»]/g', '/[“”]/g'], ['\\s+и\\s+(?=\\d+\\.\\d)', '\\s+and\\s+(?=\\d+\\.\\d)'], ['/Мишна, (\\D+?)\\s\\d/', '/Mishnah, (\\D+?)\\s\\d/'],
  ],
  'formats/dossier/index.js': [[/\/\^Ин /g, '/^John ']],
  'formats/research/index.js': [[/, \{"ref": "Большой толковый словарь русских существительных".*?\]\]\}/, '']],  // словарь русских слов английскому читателю не источник
  'formats/map/index.js': [[/'map\/index\.html/g, "'map/index.en.html"]],
  [GAME]: [
    [/const coins = n >= 11 && n <= 14 \?.*?;/, "const coins = Math.abs(frame.wallet) === 1 ? 'denarius' : 'denarii';"],
    [/const coins = n => \{.*?\};/, "const coins = n => n + ' ' + (Math.abs(n) === 1 ? 'denarius' : 'denarii');"],
    ["' и ещё ' + (h.length - 2) + '.'", "' and ' + (h.length - 2) + ' more.'"],
    ['/^Перстень/', '/^(Ring|The ring|Signet)/i'],
    ["'Лекарю вы ' + (ps === 1 ? 'один раз' : ps + ' раза') + ' посылали меньше.'", "'You sent the doctor less than he asked ' + (ps === 1 ? 'once' : ps === 2 ? 'twice' : ps + ' times') + '.'"],
    ["' На дровах сэкономили ' + (fs === 1 ? 'один раз' : fs + ' раза') + '.'", "' You saved on firewood ' + (fs === 1 ? 'once' : fs === 2 ? 'twice' : fs + ' times') + '.'"],
  ],
  [MAP]: [
    [/const plural = .*?;/, 'const plural = (n, one, few, many) => n === 1 ? one : many;'],
    ["replace(/ё/g, 'е')", "replace(/’/g, \"'\")"],
    ['[А-ЯЁA-Z«"]', '[A-Z“"]'],
    ["content: 'BSA · карта и пути условны'", "content: 'BSA · map and routes are approximate'"],
    ['data/mapdata-v25.js', 'data/mapdata-en.js'],
  ],
};
