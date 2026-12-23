# Сейчас: кампания «20 историй» (v20, с 2026-12-04)

- Сборка: `node build20.mjs` → `index.js`. Логика партии вставляется **дословно** из `narrative/pilate20/sim.mjs` (эталон), данные — `narrative/pilate20/data/campaign.json`. Правишь правила — правь sim.mjs и пересобирай.
- `src/game20.js` — только переходник: кадр симулятора → экран `sections[0]` (контракт ниже, `v: 20`). Журнал хода: `[{t:'seed',seed}, действия…]`, зерно ставится при первом действии.
- Экраны: `doc` (вступление, эпилоги, «дежурство», приказ о разжаловании `tone:'name'`), `letter` (письма жены, `hand:'family'`), `card` (решение), `ledger` (`family:true`, обязательное «Семье на жильё» в `rent`, пересылки — `items`, копилка `rome` после F03), `finale`.
- Шкалы: `pilate`, `treasury`, `order`, `communities`. Должности: `deputy` → стол `praetorium`, `gate` → стол `gate`.
- С версии сценария 5 (2026-12-22): на финале `screen.news`, `screen.reflect`, `screen.home`; `sections[0].truth` — страница «Что здесь правда»; команда `peek` отдаёт портреты следующих экранов для предзагрузки. Заметки игрока — `BSA.storage('bsa.game','notes')`. Тексты карт меняются сразу в `data/campaign.json` и `source/*.md` (сверяет `narrative/pilate20/check.mjs`).
- Подписи сторон — направление («Да / Нет», «Наказать / Простить»), берутся из `choices[].label`; поля `labels` в данных больше нет. На картах без выбора с говорящим человеком — «Понятно» или «Хорошо».
- Экран (2026-12-23): ответ показывается полосой на карте, имя под картой, над шкалами точка только о масштабе (`hint.size`), направление (`hint.dir`) интерфейс не показывает.
- Проверка: `node test_engine20.mjs 2000` — сверка с sim.mjs по 5 стилям. Прежние сборки: `build7.mjs` (v7), бэкап `src/index_v7_backup.js`.

---

# «Слон в претории» — движок формата bsa.game (v6)

Формат готов: в `formats/game/index.js` вся партия v6 — вступление, 2 смены заместителя, приказы, лазейки, падение, пат, перевод, третья смена на одном из пяти столов, три дома с ведомостью, концовка и финальная карта. Логика — пошаговый перенос `narrative/v6/sim.mjs`. Сверка `node formats/game/test_engine.mjs` даёт 25 000 партий, все совпадают с симулятором (должность, кошелёк, шкалы, семья, флаги, письма).

- Сборка после правок текстов: `node formats/game/build.mjs` (src/game.js + narrative/v6/*.json → index.js, 193 КБ).
- Источник кода: `formats/game/src/game.js`. Старая заглушка: `src/index_stub_v1.js`.
- Утверждённый UI: `side-session-notes/local_9518…/game-ui-handover-v6.md`, холст RcoRm5bm57eBCQTNFcVovm.

## Данные для экрана

`BSA.zone('pages', {chapterId:'JHN.18'})` → формат `bsa.game` → `sections[0]`:

| Поле | Что это |
|---|---|
| `screen` | текущая сцена (виды ниже); `screen.input` — какое действие она ждёт |
| `hud` | `name` (Агафон), `postLabel`, `purse` (одно число), `scales[4]` {id boss/temple/people/treasury, label, value, edge}, `shift`, `turn`/`turns`, `rule` (правило смены), `orders` (только у заместителя: `deferred`, `title`, `deadlineSec`, `cardsLeft`; иначе null) |
| `table` | `desk` (praetorium/gate/toll/temple/market), `drawing` (рисунок Ноа до конца смены), `prop` (предмет посетителя), `ledgerStamp` (печать «Выдано») |
| `agents[4]` | `name`, `portrait` (голова для жетона), `full`, `free`, `dismissed`, `onMission` |
| `case[]` | записи дела {id Д.., text, ref}; число — `hud.records` |
| `family` | `illness` (sick/easier/worse/grave), `flags` |
| `finished`, `ending` | партия дошла до финальной карты; путь (toll/gate/temple/market/held) |
| `scales`, `items`, `index`, `command:'choose'` | совместимость со старым `pageGame` (вопрос + «Да/Нет») |

### Виды `screen`

- **`cutscene`** (`tap`): `panels[{by, text, shows}]`. `hand:'hero'` — вступление, письмо отцу почерком героя (5 кадров). Перевод — без `hand`, 4 кадра, `by:null` — подпись-документ.
- **`card`** (`swipe`): `who {label, role, name, portrait, tone}`, `text`, `ask`, `quote {by,text}|null`, `left.label`, `right.label`, `cont` (продолжение визита: портрет тот же, лист перелистывается), `prop`, `tone` ('loophole' | 'pat' | null). У пата `tone:'pat'` — тяжёлый тон F3. `who.tone` задаёт фон карты: boss пурпур, temple синий, people зелёный, treasury золото, army тёмно-красный (Бравус, стража), own — свои (Писец).
- **`aside`** (необязательное поле любой сцены): `{by, text}` — исход ушедшей карты, реплика из-за кадра с хвостиком сбоку. Показывать над новой картой.
- **`order`** (`order`): лист приказа W4 — `title`, `stars`, `slots` (1–2 гнезда), `deadlineSec`, `deadlineCards`. Агентов брать из `agents` (`free`).
- **`doc`** (`tap`): документ или событие. `lines[{by|null, text}]`, `who`, `tone`: 'bell' (звонок края шкалы, `scale`), 'report' (рапорт приказа, `result` full/partial/fail, `team`), 'expired' (просрочка O3), 'fall' (причина падения F1, `scale`, `edge`), 'transfer' (приказ о переводе F4, `to`), 'name' (сцена имени в концовке: `title`, `caseTitle`, `ref` JHN.5.15).
- **`note`** (`tap`): рисунок Ноа — `drawing {caption, shows}`, `by` (кто принёс), `line`. После нажатия рисунок уходит в `table.drawing`.
- **`ledger`** (`ledger`): ведомость дома L1–L4 — `rows` (подписи), `purse` (до жалованья), `salary`, `move`, `rent {label, due, paid, debt}|null` (замок), `items[{id,label,amount,extra}]` (перо), `budget` (свободно после жилья), `uncheckOrder` (порядок автоснятия при нехватке). «Останется» = `budget` − сумма отмеченного. До печати последствий не показывать.
- **`home`** (`tap`): `pre:true` — слова до ведомости (диагноз в доме 1, лекарь в доме 2), показывать перед листом; иначе после печати — `lines[{by,text}]` (Жена/Сын/Ноа/Лекарь… — хвостик сбоку; `by:null` — строка ведомости), `paid`, `left`, `illness`. `final:true` — слово семьи в концовке.
- **`letter`** (`tap`): `hand` 'father' (неровный почерк) | 'boss' (деловой) | 'pilate' (сухой римский), `from`, `lines[]`, `quote` (в письме отца дома 2: выписка Ин 4:42 с атрибуцией), `close`.
- **`finale`** (`finale`): карта Z2 — `title`, `lines` (решения и записи уже подставлены), `deck {tag, plate}`, `gestures {left, right, tap}` → `{label, action: restart|read|open_case, ref}`.

## Действия

`BSA.command('bsa.game', 'act', {chapterId:'JHN.18', action})`, где `action`:
- `{t:'tap'}` — для `tap`;
- `{t:'swipe', side:'left'|'right'}` — для `card` (подписи сторон — `left.label`/`right.label`);
- `{t:'ledger', checked:[id…]}` — печать «Выдано». Лишнее движок снимет сам по `uncheckOrder`;
- `{t:'send', team:[индексы агентов]}` / `{t:'defer'}` — на листе приказа;
- `{t:'send', team}` — отправить отложенный приказ с бирки, на любой сцене, пока `hud.orders.deferred`;
- `{t:'expire'}` — таймер бирки дошёл до нуля. Без него движок сам просрочит приказ, когда кончатся `cardsLeft` карт.

Неверное действие возвращает `false`. Финал: `restart` — `BSA.command('bsa.game','restart',{chapterId})`. `read` и `open_case` обрабатывает UI (читалка JHN.5, папка «Дело» из `case`).

Ход хранится журналом действий в `BSA.storage` под ключом главы, так что старый `greset` (`set(..., [])`) по-прежнему сбрасывает партию. Отладка в консоли: `BSA_GAME.replay(log)`.

## Портреты

`formats/game/assets/` (25 webp, ~1 МБ): Нумерий, Бравус, Авдий, Писец, Луций, Квинт, Север, Сабин, Аммон, Иона, Малх, Симеон, Завдей, гонец/канцелярия (`roman`), агенты (`ag_*` и `ag_*_head`), остальные — `narod`. Пилат — `assets/chars/pontius-pilate.webp`. Путь уже лежит в `screen.who.portrait`.

## Открытые вопросы (не блокируют)

- В доме 1 слова лекаря о диагнозе и 600 денариях идут после ведомости (так в данных и в sim), а в строке «Рим: … из 600» цель уже видна. Вопрос порядка — к сессии нарратива.
- `work/test_sdk.mjs` проверял старую заглушку. Замена блока — `formats/game/test_sdk_game_check.js` (с ней тест ядра проходит целиком), передана сессии ядра.
