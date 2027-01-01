# Источники и чужие материалы

Здесь указано, чьи данные и материалы использованы в BSA и на каких условиях. Эти условия действуют для перечисленных файлов независимо от лицензии остального проекта.

## Карта

Файлы: `app/map/data/mapdata-v25.js`, `app/map/data/contours-cabdc49d.js`, `app/map/land-v1.js`, снимки карты `app/assets/map/overture.webp` и `app/assets/thumbs/map.webp`.

| Что | Источник | Условия |
|---|---|---|
| Области, реки, дороги, города | «Herodian Tetrarchy political map», автор DEGA MD, Wikimedia Commons | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): указывать автора, **без коммерческого использования**, производные — на тех же условиях |
| Координаты библейских мест | OpenBible.info, Bible Geocoding Data | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Рельеф | Terrain Tiles (Mapzen / AWS Open Data): SRTM, GMTED2010, ETOPO1 | указывать источник |
| Берега, озёра, Нил | Natural Earth, 1:10 000 000 | общественное достояние |
| Растительность | NASA Blue Marble Next Generation | указывать источник |

Изменения: данные переведены в сетку и контуры приложения, подписи и описания на русском, вид карты свой.

## Родословие

Файлы: `app/genealogy/` (в первую очередь `bible-tree-v1.json` и `work/`).

Источник: [Theographic Bible Metadata](https://github.com/robertrouse/theographic-bible-metadata), автор Robert Rouse. Лицензия [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): указывать автора, производные данные распространять под той же лицензией. Данные родословия в этой папке распространяются под CC BY-SA 4.0.

Изменения: имена по Синодальному переводу, убраны записи не о людях, связи главной семьи сверены со стихами, исправлены или помечены спорные.

## Текст Библии

Синодальный перевод (1876, издание 1956). Файл `app/work/dossier_rel/rus-synodal.zefania.xml`: формат Zefania XML, составитель Jens Grabner, текст предоставлен «Light in East Germany».

Английский текст: Berean Standard Bible (BSB). С 30 апреля 2023 года перевод передан в общественное достояние, указывать авторов не требуется (условия: https://berean.bible/licensing.htm). Файл `tools/i18n/bsb.txt` скачан без изменений с https://bereanbible.com/bsb.txt 1 января 2027 года. В приложении текст стихов не меняется; в карточках, где стих стоит внутри кавычек, его внутренние кавычки показаны одинарными.

Разбор кода при сборке английской версии: библиотека acorn, лицензия MIT (`tools/i18n/vendor/`).

## Шрифты

Roboto, JetBrains Mono, Caveat, Unbounded — SIL Open Font License 1.1. Авторы и полный текст: `app/assets/fonts/LICENSE.txt`.

## Инструменты

Скилл `app/.claude/skills/ux-upgrade` — MIT, © 2026 Jad, AI Tooltip. Текст лицензии лежит рядом с ним.
