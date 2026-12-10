# Аудит файлов артефакта (лимит 512)  -  только чтение, ничего в коде не менялось

## 1. Портреты assets/chars (329 шт., все с p в data/characters-v2.js)
- В тексте Ин (entities-v3.js: mentions[].e вида `person:<id>`, entities) участвуют 47 id; в speakers-v1.js - 2 (jesus-christ, samaritan-woman), в events/routes - 36 (все из 47).
- Вне Евангелия от Иоанна: 282 портрета (5,57 МБ). Но 212 из них попадают в `bl` («прямые связи») карточек людей из текста (список связей с аватарками, core/app-v3.js ~1221 `linkRow`), 5 в `rel` (плитка «Семья»). Строго «дальше этого» остаётся 70 id (1,70 МБ) - их можно заменять без ущерба для текста/речей/«Люди главы»:
  - tier1 (65, не в bl/rel ни одного текстового персонажа), tier2 (5: clopas, joseph-barsabbas, mary-mother-mark, philip-evangelist, zebedee - только в rel; 'zebedee' в game.js это ключ агента, не chars-файл).
  - Остальные 212 (tier3, 3,87 МБ) можно резать при необходимости более жёсткого сокращения, они видны в списках связей и в древе.
- Список 70 (заменить силуэтом/инициалами):
  adoniram ahijah-scribe ahijah-shiloh ahishar amos-prophet angels-tomb archelaus asenath augustus azariah-son-nathan balaam balak basemath-solomon ben-hadad-ahab blind-parents chuza eldad elihoreph gamaliel hadad-edom hanun-ammon hiram-artisan hiram-tyre hosea jehoram-judah jehoshaphat-judah jehu jeroboam jether-ishmaelite jotham-judah lysanias medad merodach-baladan micah-moresheth micaiah-imlah mother-sister naamah-ammonite nabal naboth other-baptist-disciple others-crucified pekah pharaoh-daughter-solomon pharaoh-solomon philip-tetrarch poti-phera potiphar queen-sheba quirinius rabshakeh rehoboam rezin rezon sargon sennacherib shalmaneser stephen talmai-geshur taphath tiberius tiglath-pileser unnamed-disciples uzziah zabud zelophehad clopas joseph-barsabbas mary-mother-mark philip-evangelist zebedee
- Как выбирается портрет: formats/dossier/index.js:57 `image: c && c.p || null` -> core/app-v3.js:150 (`avatarOf`: если p.image есть - обрезка лица `faceImg`), 1111 (`bustImg` в шапке карточки, только если b.image). ЗАПАСНОЙ ВАРИАНТ ЕСТЬ: avatarOf:152 рисует круг с инициалами (`initials(e.name)`) на цвете toneOf; шапка карточки без image рисует только логотип-подложку (`.ph`). Отдельного «силуэта» нет, но инициалы работают без правок кода.
- Другие потребители chars/: только pontius-pilate (formats/game/index.js:10, game7.js:10) и jesus-christ (app-v3:115, 944) - в списке их нет. research/panorama/зacchaeus/peter-mother-in-law - не файлы chars (id фактов и силуэты сцены).
- work/shots_v3.py: ни один из 70 id не упомянут (шаги tree_* открывают person:jesus-christ/david/moses/peter/abraham; в их деревьях узлы из списка получат инициалы - это нужный эффект, скриншоты деревьев после замены надо перегнать).
- Механизм (минимум): в work/build_characters.py (генератор characters-v2.js) задать `p:null` для этих id, либо в formats/dossier/index.js:57 добавить `const NOPORT=new Set([...70 id...])` и `image: c && !NOPORT.has(key) && c.p || null`. Потом удалить 70 файлов assets/chars/<id>.webp. Проверить, что BSA_FRAMES (portrait-frames-v1.js) для них не нужен (frameOf вызывается только при наличии src).

## 2. Постеры assets/map/flat (75 файлов, 43 уникальных sha256 -> убрать 32)
- Ссылки: formats/map/index.js (MAPDATA, генерируется map/tools/proto_export.py между MAPDATA:BEGIN/END - только упоминание, вне этой папки; пути `assets/map/flat/place-*.webp` / `route-*-jhn-*.webp` берутся оттуда, правке руками не подлежат), поля `flat` в index.js:20 (маршруты) и :27 (места). core/app-v3.js: 114 и 943 (миниатюры place-galilee, place-samaria - уникальные). data/*.js и map/data/*.js на assets/map/flat не ссылаются (map/data/mapdata-v25.js - данные самой карты, flat-путей нет).
- Дубли (sha256 -> файлы), остаётся канон (первый):
  - e752aba7 (23): канон place-jerusalem; дубли: place-bethesda, gabbatha, golgotha, high-priest-courtyard, jerusalem-temple, jesus-tomb, kidron-garden, kidron, mt-olives, praetorium, sheep-gate, siloam, solomons-portico, temple-treasury, zion; route-gabbatha-golgotha-jhn-19-17, route-jerusalem-jerusalem-temple-jhn-7-14, route-jerusalem-kidron-garden-jhn-18-1, route-jerusalem-praetorium-jhn-18-28, route-jerusalem-siloam-jhn-9-7, route-kidron-garden-high-priest-courtyard-jhn-18-15, route-praetorium-gabbatha-jhn-19-13
  - 0b6c517a: place-bethany <- place-lazarus-tomb
  - 8756fed4: place-capernaum <- place-capernaum-synagogue
  - ef29408d: route-cana-capernaum-jhn-2-12 <- ...-4-50
  - 458832bb: route-galilee-jerusalem-jhn-4-45 <- ...-7-10
  - f262451b: route-jacobs-well-sychar-jhn-4-8 <- ...-4-28
  - 114c6a9a: route-jerusalem-bethabara-jhn-1-19 <- ...-10-40
  - ccdeedcf: route-jerusalem-mt-olives-jhn-8-1 <- route-mt-olives-jerusalem-temple-jhn-8-2
  - 4cd5da60: route-judea-galilee-jhn-4-3 <- ...-4-47, ...-4-54
  - be72baa7: route-tiberias-outskirts-capernaum-jhn-6-17 <- ...-6-24
- Все потребители читают b.flat/rb.flat и ВСЕ проходят через три места app-v3.js: avatarOf (стр. 147, `pl.flat`), стр. 292 (`b.image || b.flat`), flatHead (стр. 461, параметр `src`, подставляется в `<img class="flat" src=esc(src)>`).
- Механизм: после стр. 130 (перед `frameOf`) вставить `var FLATDUP={'assets/map/flat/place-bethesda.webp':'assets/map/flat/place-jerusalem.webp', ...32 пары...}; function fl(s){return (typeof s==='string'&&FLATDUP[s])||s;}`; затем: стр. 147 `pl.flat` -> `fl(pl.flat)`; стр. 292 `b.image || b.flat` -> `b.image || fl(b.flat)`; стр. 461 в начале flatHead добавить `src = fl(src);` (SVG-строки проходят нетронутыми). Данные карты и proto_export.py не трогаем; таблицу FLATDUP генерировать скриптом по sha256. Затем удалить 32 файла (экономия 32 файла, ~1,4 МБ).

## Итог по лимиту
- Портреты 70 + постеры 32 = 102 файла (с запасом; можно ограничиться 70+ частью). Достаточно ~40-80: например, только 70 портретов или 32 постера + 40 портретов (tier1 без mother-sister, blind-parents и т.п. не обязательно).
