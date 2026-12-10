# Схема данных v7 («Чьё имя останется»)

Данные лежат в `v7/data/`: `common.json` + `S1.json` … `S4.json`. Движок — `formats/game/src/game.js`, сборка — `node formats/game/build.mjs`, проверка — `node formats/game/narrative/v7/check.mjs`.

## Условия (`when`, `requires`)
Строка: `flag:x`, `!flag:x`, `post:deputy|gate|market|toll`, `fell` (было понижение), `!fell`, `shift:N`, `scale:rome<20`, `scale:people>=80`, `purse>=30`. Комбинации через `&&` и `|`; `default` — всегда.

## common.json
```json
{
  "hero": { "name": "Луций", "fullName": "Луций Теренций" },
  "scales": [
    { "id": "rome", "label": "Рим", "help": "0 — …; 100 — …", "warnLow": "строка тревоги", "warnHigh": "…" },
    { "id": "temple", ... }, { "id": "people", ... }, { "id": "treasury", ... }
  ],
  "characters": {
    "tirza": { "name": "Тирца", "role": "Дочь перевозчицы", "portrait": "tirza", "tone": "people",
      "wants": "…", "hides": "…",
      "facts": [ { "text": "≤90 знаков", "when": "default" }, { "text": "…", "when": "flag:x", "rumor": true } ] }
  },
  "agents": ["prisk", "terens"],
  "posts": {
    "deputy": { "label": "Заместитель префекта", "place": "Кесария, дворец у моря", "desk": "praetorium", "salary": 100 },
    "gate":   { "label": "Старший у ворот", "place": "Иерусалим", "desk": "gate", "salary": 40 },
    "market": { "label": "Смотритель рынка", "place": "Кесария", "desk": "market", "salary": 35 },
    "toll":   { "label": "Мытарь на заставе", "place": "Дорога через Самарию", "desk": "toll", "salary": 30 }
  },
  "fall": { "loophole": "<id карты-лазейки>", "toPost": { "rome": "gate", "temple": "gate", "people": "market", "treasury": "toll" },
    "cause": { "rome_0": "<id сцены>", "rome_100": "…", "...": "…" }, "transfer": { "gate": "<id сцены>", "market": "…", "toll": "…" },
    "localLoss": { "gate": "<id сцены>", "...": "…" } },
  "ledger": {
    "startPurse": 40,
    "items": [ { "id": "rent", "label": "Хозяину за комнату", "cost": 20, "locked": true },
               { "id": "bread", "label": "Хлеб на месяц", "cost": 15 }, { "id": "oil", "label": "Масло для лампы", "cost": 5 },
               { "id": "doctor", "label": "Лекарю за кашель", "cost": 20, "fromShift": 2 } ],
    "unpaid": { "bread": { "flag": "hungry" }, "oil": { "flag": "cold" }, "doctor": { "flag": "cough_worse" } }
  },
  "finale": { "title": "Конец первой части", "lines": ["…"], "plate": "Следующая колода · Часть II · Пасха в Иерусалиме" }
}
```
`portrait` — ключ файла `formats/game/assets/<ключ>.webp`. Готовые: numeriy (откупщик), bravus (центурион), avdiy (посланец Храма), pisec (писец), lucius (трибун), quintus, severus, sabinus (римляне), ammon (перевозчик), jonah (путник-самарянин), malchus (мытарь), simeon (помощник), zebedee (торговец), ag_priscus (ветеран), ag_fabius, ag_parvus, ag_felix (юнец), ag_guard (стражник), narod (человек из народа), roman. Новый только `tirza`. У Пилата — `pilate`.

## S1.json … S4.json — карты смены
```json
{ "shift": 1, "rule": "Слово префекта на смену (одна строка, по-человечески)",
  "cards": [ … ] }
```
Порядок смены: `intro` (сцены) → работа (карты `slot` 1…4) → `home` → итог месяца (свиток, движок) → домашняя карта (`slot: "home"`) → `after` (сцены дома после решения).

### Карта выбора
```json
{ "id": "s1_flav_girl", "slot": 1, "post": "any",
  "speaker": "flav",
  "text": "≤200 (потолок 260), живая речь", "ask": "≤90, вопрос",
  "variants": [ { "when": "post:gate", "text": "…", "ask": "…", "speaker": "decim" } ],
  "quote": null,
  "left":  { "label": "Нет", "effects": { "rome": 0, "temple": 0, "people": 10, "treasury": 0 }, "purse": 0, "money": "подпись траты/дохода",
             "flags": ["tirza_held"], "next": null },
  "right": { "label": "Да", "effects": { … }, "flags": ["tirza_free"] },
  "desk": [ { "id": "cord", "kind": "item", "title": "Синий шнурок", "lines": ["…"] } ],
  "source": "fiction" }
```
- `post`: `any` или конкретное место. На одну ячейку `slot` можно дать несколько карт с разными `requires`/`post`, движок берёт первую подходящую.
- `next`: id карты-продолжения (тот же говорящий, `cont: true`), не больше 2 подряд.
- `effects`: обычно ±5…±15, редко ±20. Шкалы стартуют с 50.
- `desk`: предметы, которые появляются на столе после этой карты, при любом ответе. В стороне ответа тоже можно указать `desk`.
- **Реплик-исходов нет.** Поля `outcome` нет.

### Сцена без выбора
```json
{ "id": "s1_intro", "kind": "scene", "slot": "intro", "label": "Дальше",
  "panels": [ { "by": "Пилат", "text": "…", "shows": "что на картинке" } ],
  "lines": [ { "by": "Дамарис", "text": "…" }, "строка без говорящего — свиток или записка" ] }
```
`panels` — кадры катсцены, листаются свайпом по одному. `lines` — реплики и строки в одном окне.

### Дом
```json
{ "id": "s1_home", "kind": "home", "slot": "home",
  "preLines": [ … до итога месяца … ],
  "lines": [ … после итога и домашней карты … ],
  "lineEvents": [ { "when": "flag:hungry", "lines": [ … ] } ] }
```
Домашняя карта выбора — обычная карта со `slot: "home"`, говорящий из семьи (`damaris`, `terens`).

### Финал (S4)
```json
{ "id": "ending", "kind": "ending",
  "lines": [ … ], "lineEvents": [ { "when": "post:gate", "lines": [ … ] } ],
  "quote": { "by": "Евангелие от Иоанна", "text": "…", "ref": "JHN.5.15" },
  "after": [ "Ин 5:16 …" ] }
```
