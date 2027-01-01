# BSA (Bible Super App) — правила для Claude

Сначала прочитай `docs/WORKFLOW.md` (карта папок и правила) и `MODULES.md` (какие файлы у какого экрана/формата).

- Отвечай по-русски, простыми словами: владелец проекта — не разработчик.
- Не читай `app/core/app-v3.js` и `app-v3.css` целиком. Читай и правь части в `app/core/app-v3.js.parts/` и `app-v3.css.parts/`, затем `python tools/bsa_parts.py join --app app` и `check`.
- Если большой файл поменяли напрямую (например, скриптом) — `python tools/bsa_parts.py split --app app`.
- `app/formats/game/index.js` — собранный файл, исходник `app/formats/game/src/`.
- Живой артефакт https://claude.ai/artifact/QdxizmHXtAJhKfRhTHywpe перезаписывать только с согласия владельца.
- Итог работы коротко дописывать в `docs/STATE.md`.
- Поменяли русский текст на экране — добавьте перевод в `tools/i18n/en/` и соберите английскую версию: `node tools/i18n/build_en.mjs` (она сама назовёт строки без перевода). Файлы `app/en/`, `app/map/index.en.html`, `app/map/data/mapdata-en.js` собранные, руками не править.
