# Карта модулей BSA

Как пользоваться: найти строку с тем, что меняется на экране, и читать только указанные файлы. Пути — от `app/` (код) и `docs/` (брифы). «Хозяин» — сессия, которая по договорённости правит этот модуль (из `docs/STATE.md`).

## Каркас (общее для всех)

| Модуль | Код | Стили | Брифы | Хозяин |
|---|---|---|---|---|
| Ядро форматов: регистрация, зоны, хранилище | `core/sdk.js` | — | `FORMAT_CONTRACT.md` | 01 ядро |
| Точка входа, порядок скриптов | `index.html` | — | — | 00 главная |
| Хост, данные, состояние `ui`, иконки, общие функции (`esc`, `ref`, `plural`, `I()`) | `app-v3.js.parts/00-host-state-icons.js` | `00-base-reader-sheets.css` | `briefs/design-brief.md` | 00 |
| Мост к форматам: обложки, метки на полях, аватары, `render()`, нижнее меню | `01-formats-bridge.js` | `00-base…` | `FORMAT_CONTRACT.md` | 00 |
| Язык: выбор и перезагрузка — `openLang`, `setLang`; какие файлы грузить — скрипт в `index.html`. Английская версия собирается из русской | `03-question-sheets-bible.js`, `index.html`, `tools/i18n/` | `10-premium.css` (подписи из стилей) | `docs/WORKFLOW.md`, раздел «Английская версия» | 00 |
| Запуск, тосты, показ-презентер, обработка всех нажатий (`data-act`) | `12-misc-events-start.js` | `09-ux-waves.css` | `briefs/ux-upgrade.md` | 00 |

## Экраны

| Экран | Код (части app-v3.js) | Стили (части app-v3.css) | Брифы и холсты |
|---|---|---|---|
| Читалка: обложка, текст, закладки, «дверь» главы | `02-cover-reader.js` | `00-base…`, `07-core-v2-brief.css` | `briefs/design-brief.md`, `briefs/ux-brief.md`; холст ядра v2: https://claude.ai/artifact/8wtz7gCC3cwJAb1EoNwwbr |
| Вопрос «?», шторки, лист стиха, библиотека Библии, «Аа» | `03-question-sheets-bible.js` | `00-base…` | `briefs/ux-brief.md` |
| Источники под фактами, шторка с текстом стиха или ссылкой | `03-sources.js`, `core/sources.js` | `05-guide.css` | `docs/STATE.md` |
| Главная: карусель, лаунчер форматов, стили, лента, «Слои», материал к встрече, полноэкранная иллюстрация | `04-home.js` (полноэкранная иллюстрация — `04-viewer.js`) | `01-home-workshop-pages.css`, `07-core-v2-brief.css` | `briefs/home-brief.md`; холст https://claude.ai/artifact/SpiWsXvDM4RrECvQQZmHkW |
| Мастерская, каталог, введение (два экрана) | `05-workshop-onboarding.js` | `01-home…`, `07-core-v2…` | `briefs/requirements.md`, `feedback/` |
| Профиль, страницы форматов, витрина, карта-страница, древо | `07-profile-pages.js` | `01-home…` | `briefs/ux-brief.md` |
| Карточка персонажа, библиотеки, факты, иллюстрации | `08-person-card.js` | `04-person-card.css` | `briefs/person-card-brief.md`; холст https://claude.ai/artifact/6AeEX4BaWqYNnmS9GYWK7t |
| Карточка места | `10-place-card.js` | `06-place-card.css` | `briefs/place-card-brief.md` (читать раздел «ИТОГ» и «Дополнение 2026-12-01»); холст https://claude.ai/artifact/PAVMYJrmToQZEcrn9cTTJy |
| Шесть направлений фактов (знак, цвет, узор) | `08-fact-card.js` | `04-fact-card.css` | ландшафт превью: `app/map/land-v1.js` (`BSA_LAND.svg`), собирает `app/work/make_map_poster.mjs` (он же — заставку карты и значок `thumbs/map.webp`) |
| Просмотр иллюстрации и «пиксели света» | `04-viewer.js` (частицы — `dust()` в `02-cover-reader.js`) | `11-motion.css` | интерфейс уходит вверх и вниз и возвращается; подсветка обложки тает вместе с ним; переходы экранов и шторок тоже в `11-motion.css` |
| Путеводитель (экраны) | `11-guide.js` | `05-guide.css` | `formats/research/guide/ui-rules.md`; холст https://claude.ai/artifact/9AX8hahYYFSbBBXVZMfjot |
| Экран игры | `09-game-screen.js` | `08-game-screen.css` | `formats/game/ui/design-brief.md`, `formats/game/ENGINE.md`; холст https://claude.ai/artifact/RcoRm5bm57eBCQTNFcVovm |
| Светлая тема | — | `02-light-theme.css` (+ правки в `07`, `09`) | `briefs/design-brief.md` |
| «Путь» — **удалён** 2026-12-10 (был выключен с 2026-11-24). Вернуть можно из истории GitHub: коммит `6c84f02` — последний, где он есть | — | — | `formats/research/JOURNEY_CONCEPT.md` |

## Форматы (каждый — отдельный файл, правится независимо)

| Формат | id | Файл | Данные | Хозяин |
|---|---|---|---|---|
| Иллюстрации (обложки глав, стили) | `bsa.illustrations` | `formats/illustrations/index.js` | картинки `assets/ill/` (на компьютере) | 40 |
| Карта «Земля Евангелий» | `bsa.map` | `formats/map/index.js` + `map/index.html` | `map/data/mapdata-v25.js` (на компьютере), `data/place-facts-v1.js` | 10 |
| Персонажи | `bsa.dossier` | `formats/dossier/index.js` | `data/characters-v2.js`, `data/portrait-frames-v1.js` | 20 |
| Путеводитель | `bsa.research` | `formats/research/index.js` (1100 строк, в основном тексты; блоки `EXT:…:START/END`) | — | 30 |
| Ключевые стихи | `bsa.keyverses` | `formats/keyverses/index.js` | внутри файла | 00 |
| Игра «Заместитель Пилата» | `bsa.game` | `formats/game/index.js` — **собранный файл**, руками не править; исходник `formats/game/src/game20.js` + симулятор на компьютере, сборка `node formats/game/build20.mjs` | `narrative/pilate20/CAMPAIGN.md`, `NOTES.md` | 50 |

## Данные (`app/data/`)

| Файл | Что внутри |
|---|---|
| `john-v1.js` | Синодальный текст Ин 1–21 |
| `entities-v3.js` | люди, места, события, маршруты, упоминания |
| `characters-v2.js` | профили персонажей (роль, описание, связи) |
| `place-facts-v1.js` | факты о 131 объекте карты вне Ин |
| `places-inner-v1.js`, `portrait-frames-v1.js`, `speakers-v1.js` | места внутри городов, кадрирование портретов, кто говорит |
| `desc-sources-v1.js` | источники описаний 107 сущностей |
| `scripture-*.js` | главы Библии, на которые ссылаются источники (собирает `work/build_scripture.mjs`) |
| `meeting-v1.js` | «Материал к встрече» по главам |

Правило против кэша: при изменении данных — новое имя `-vN.js` и правка `index.html`.

## Известные ловушки

- `chOf` (номер главы по ссылке `JHN.N…`) объявлена один раз — в `08-person-card.js`, а используется во всех частях. Дубль в `00` убран 2026-12-10.
- Экран игры правится прямо в частях `app-v3.js.parts/09-game-screen.js` и `app-v3.css.parts/08-game-screen.css`, потом `bsa_parts.py join`. Старый скрипт `apply_game.py` (вставлял блок игры по меткам и однажды стёр хвост стилей) удалён 2026-12-10.
- Файлы с компьютера — с переводами строк Windows (CRLF). `bsa_parts.py` сохраняет их байт в байт.
