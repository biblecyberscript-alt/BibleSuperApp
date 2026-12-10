# Бриф I: блоки текстов v6

Сначала прочитай `I_texts_common.md`. Ниже описан только твой блок. Раскладка каждого визита — в `../SCENARIO.md` (раздел указан). Если раскладка в SCENARIO короткая, развивай её в духе §3 (персонажи) и SKILL. Механику не меняй.

---

## Блок a — вступление и смена 1 → `v6/parts/a.json`

SCENARIO §6.0–6.1.

Карточки:
- `cutscene_intro` — письмо отцу, 5 кадров `{by:"Агафон", caption, shows}`. Единственное место, где звучит голос героя. `lines` — одна строка-документ или пусто.
- `dep1_premium`, `dep1_grain_contract`, `dep1_aqueduct`, `dep1_double_ledger`, `dep1_water_carts`, `dep1_pilate_letter`.
- Новые:
  - `dep1_grain_contract_b`: после правой стороны «Подписать у шурина»;
  - `dep1_grain_contract_c`: после левой стороны;
  - `dep1_water_carts_b`: после обеих сторон.

Особенно важно: это первая встреча игрока с каждым человеком.
- Каждый **представляется по-своему** или выдаёт себя манерой.
- Герой для всех — новичок по чужому письму, и это слышно.
- Пилат — только письмом.

---

## Блок b — смена 2, рисунок 1, приказы, лазейки → `v6/parts/b.json`

SCENARIO §6.3, §6.4, §6.5 («Лазейки»), §6.9.

Карточки:
- `dep2_avdiy`, `dep2_nephew`, `dep2_caravan`, `dep2_races`, `dep2_paid_letters`.
- Новые:
  - `dep2_avdiy_b` — `next` с обеих сторон `dep2_avdiy`;
  - `dep2_nephew_b` — `next` с обеих сторон `dep2_nephew`;
  - `note_drawing_1` — только `post: "deputy"` в `bringer` и `line`, `shift: 2`, `after: 2`.
- Все `dep_hold_*` (16 шт.) — лазейки. Говорит докладчик своим голосом. Подписи — направления («Пусть идёт как есть» / «Взять своё»). В `variants` добавь по одной строке на `flag:samaritan_admitted` там, где это естественно (Авдий, Бравус).
- `missions` — объект целиком из `v5/A_deputy.json` → `missions`. Перепиши только `title` и `lines` исходов. Это рапорты-документы с одной живой деталью, без «я».

---

## Блок c — падение → `v6/parts/c.json`

SCENARIO §6.5.

Карточки:
- `notice_*` (8): короткие донесения, документ.
- `cause_*` (8): документ, назван докладчик, одна живая деталь отношения к герою.
- `cause_lower_*` (4): документ на нижней должности.
- `crisis_aqueduct`.
- `pat_*` (8): самая тяжёлая карточка. Говорит человек без защиты. `homeLine` → `familyLine {by, text}`. Это реплика семьи (жена, сын, мать жены), которая прозвучит в доме 2.
- `transfer_*` (4): приказ-документ. `bindings.bossReply` — первая реплика нового начальника в его регистре (SCENARIO §3, §6.7).
- `cutscene_transfer`: 4 кадра `{by, caption, shows}` по SCENARIO §6.5. Героя нет. Кадр 4 — жена и Ноа у порога, Ноа 5 лет.

---

## Блок d — застава и ворота → `v6/parts/d.json`

SCENARIO §6.7 («Застава», «Ворота», общее про `capernaum_b`).

Карточки:
- `toll3_*` (8);
- новые: `toll3_cana_b` (после левой стороны `toll3_cana`, где `search_toll`), `toll3_sychar_b` (после обеих сторон);
- `gate3_*` (9);
- новые: `gate3_capernaum_b` (после левой стороны, где `search_gate`), `gate3_pilgrims_b` (после обеих сторон).

Новый начальник в первой карточке задаёт тон смены. Свои люди от карточки к карточке привыкают к начальнику-самарянину — это должно быть слышно.

---

## Блок e — Храм и рынок → `v6/parts/e.json`

SCENARIO §6.7 («Храм», «Рынок»).

Карточки:
- `temple3_*` (9);
- новые: `temple3_capernaum_b` (после левой, `search_temple`), `temple3_threshold_b` (после обеих);
- `market3_*` (8);
- новые: `market3_capernaum_b` (после **правой**, где `search_market`), `market3_sychar_b` (после обеих).

Сабин на рынке — бывший Писец, теперь начальник героя. Он наслаждается этим, но не карикатурно.

---

## Блок g — «Удержался» → `v6/parts/g.json`

SCENARIO §6.7 («Удержался»), §3 (кабинет).

Карточки:
- `held3_*` (8);
- новые: `held3_cana_b` (после левой, `search_held`), `held3_sychar_b` (после обеих).

Кабинет помнит, чем куплено удержание. Это слышно в `variants` по `scapegoat_*`, `bribe_*`, `called_debt_*`, `blackmail_*` (они уже есть у `held3_pilate_letter`, перепиши их живо).

---

## Блок f — дома, рисунок 2, концовки → `v6/parts/f.json`

SCENARIO §1 (семья), §6.2, §6.6, §6.8, §6.9. NARRATIVE §3.3a — ведомость и цепочки.

Карточки:
- `home_1`, `home_2`, `home_3`:
  - удалить `thoughts`;
  - все строки — голоса семьи `{by, text}` или документ ведомости;
  - переписать **все** `lineEvents`: и ведомость (`hungry`, `cold`, `mother_left`, `daughter_*`, `rent_*`, `ledger_*`), и цену лазеек (`scapegoat_*`, `bribe_*`, `called_debt_*`, `blackmail_*`, `pat_*`, `expired_*`). Цену лазейки приносят люди к дверям: жена Парвуса, гонец Бравуса, племянник Писца — их реплики.
  - `home_1`: `lineEvents` на `flag:numerius_doctor`.
  - `home_2`: `fatherLetter` с выпиской `JHN.4.42` и `patFamilyLine: true`.
- `note_drawing_2` (`shift: 3`, `after: 3`): все 5 путей в `bringer` и `line`, `drawing` по статусу дочери.
- `ending_toll`, `ending_gate`, `ending_temple`, `ending_market`, `ending_held`:
  - `lines` — сцена имени (Ин 5:15), без героя;
  - `letter` — голосом нового начальника (у «Удержался» — Пилата), вставки переписать в его голосе;
  - `fatherLetter` со вставками по `search_*`, `flag:search_sent`, `flag:father_greeting`, `flag:heard_sychar`, `flag:samaritan_admitted`, `family:daughter_*`, `post:*`;
  - `familyLines`;
  - удалить `heroLine` и `homeLine`;
  - `lineEvents`, если остаются, — только документы и голоса.

Ноа — 5 лет: её реплики короткие, детские, без пафоса. Отец не решает за читателя, уверовал ли он.
