# BSA (Bible Super App) — правила для Claude

Сначала прочитай `README.md` (карта проекта) и `MODULES.md` (какие файлы у какого экрана/формата).

- Отвечай по-русски, простыми словами: владелец проекта, Самуил, только начинает в разработке.
- Не читай `app/core/app-v3.js` и `app-v3.css` целиком. Читай и правь части в `app/core/app-v3.js.parts/` и `app-v3.css.parts/`, затем `python tools/bsa_parts.py join --app app` и `check`.
- Если большой файл поменяли напрямую (например, скриптом) — `python tools/bsa_parts.py split --app app`.
- `app/formats/game/index.js` — собранный файл, исходник `app/formats/game/src/`.
- Живой артефакт https://claude.ai/artifact/QdxizmHXtAJhKfRhTHywpe перезаписывать только с согласия Самуила.
- Итог работы коротко дописывать в `docs/STATE.md`.
