# Контракт формата BSA · v1

Слоты и действия рисует оболочка. Для замены пакета сохраните путь его скрипта, ID манифеста, страниц, настроек и открытий. Например, `formats/map/index.js` регистрирует `bsa.map` и обслуживает `page:map`. Остальные имена папок — `illustrations`, `dossier`, `research`, `game`. Каждый пакет загружается одним классическим скриптом после `core/sdk.js`. Для автономного артефакта скрипты можно встроить в HTML в том же порядке. Внешние зависимости и загрузка JSON через сеть не нужны.

## Регистрация

```js
(function (bsa) {
  'use strict';
  bsa.register({
    id: 'example.notes', name: 'Заметки', version: '1.0.0', kind: 'tool',
    levels: [1], requires: [], optionalDependencies: [],
    activation: ['onPage:notes'], permissions: [], contributes: {pages: {}},
    extensionPoints: [], contentKinds: ['reference'], ageRating: '0+',
    size: 'Лёгкий', author: 'Редакция', trust: 'Прототип'
  }, {
    pages() {
      return {id: 'notes', title: 'Заметки', icon: 'book', kind: 'stub',
        sections: [{title: 'Материалы', items: []}]};
    }
  });
})(window.BSA);
```

`kind` принимает `tool`, `content-pack` или `extension`. Уровни 1–2 поставляют данные и синхронные вычисления. Страница уровня 3 в прототипе также описана данными. `activation` перечисляет сценарии для каталога. Обработчик вызывается по запросу соответствующей зоны. Классические скрипты работают в общей среде и предназначены для доверенных пакетов прототипа.

Ключи `contributes` соответствуют методам реализации. Метод получает `ctx` и возвращает объект, массив или ничего. Чтение зоны не должно менять состояние. Исключение в обработчике пропускает его вклад. Повторная регистрация ID запрещена. `BSA.manifests()` возвращает копии манифестов.

## Зоны и блоки

`BSA.zone(name, ctx)` возвращает массив видимых вкладов. Скрытые доступны в `result.overflow` на том же массиве. UI показывает их через «ещё N», а для поля стиха считает скрытые элементы по `verseId`. Для передачи через JSON сохраните оба массива отдельными полями. Порядок задаёт `tab.order` у вкладок и необязательный `order` у остальных. При равенстве используется ID формата, затем порядок элементов в ответе.

К каждому вкладу SDK добавляет `formatId`, `contentKind` и `stub`. У вложенного `block` также есть вид содержания и признак примера. По умолчанию берётся первый `manifest.contentKinds`. Допустимы `reference` (справка с источниками), `interpretation` (художественная интерпретация), `game` (игровой сюжет с отсылкой) и `hypothesis` (предположение). Формат с условными материалами объявляет `stub:true` и помечает описания словом «Пример».

| Зона | Форма и поведение |
|---|---|
| `home.tiles` | Одна плитка на формат. `{id,title,subtitle,icon,progress:{value,label},open}`, где `value` от 0 до 1. |
| `home.banners` | `{id,title,subtitle,cta,open}`, до трёх в карусели. Для ожидающего разблокировки пакета ядро читает статический `contributes['home.banners'].lockedBanner`. У карточки ядра `owner:'core'`, ID целевого формата и `locked:{reason,progress:{read,total}}`. Переход `format:<id>` открывает условия в каталоге. |
| `chapter.cover` | Одна обложка `{block}`. Иллюстрации проверяют настройку `cover`, по умолчанию выключенную. Оболочка позволяет закрыть обложку. |
| `chapter.header` | До двух вкладок. `{tab:{id,label,icon,order},block}`. Иллюстрация содержит `type:'illustration',title,styleId,styles:[{id,name}],image,placeholder:{hue},caption,fragments:{open,total}`. Список содержит `type:'entityList',entityType,items:[{entityId,verses}]`. |
| `reader.entity` | `{types,block,action:{label,open,params}}`. Тип блока — `placePreview`, `personPreview` или `routePreview`. Поля — `entityId` либо `routeId`, `image,placeholder,title,subtitle,era,tags,desc,sourceNote`. Для маршрута доступны `from,to,via,path,ref`. |
| `reader.gutter` | До двух значков **на стих**. `{verseId,mark:{kind:'question',id,question,mascot,answer:{title,body,image,mascot,sources,contentKind}}}`. UI ставит знак у последней строки, первым тапом показывает вопрос, вторым открывает ответ. |
| `reader.inline` | Окно поверх текста у якоря: показывается, когда читатель дошёл до стиха. Вклад несёт ровно одно поле `before:verseId` или `after:verseId` и `block`. Ядро отбрасывает строки без якоря, с двумя якорями и из другой главы (по `ctx.chapterId`). Лимит — 1 блок на якорь (`before:v` и `after:v` — разные якоря) и не больше 6 на главу, остальное в `overflow`. `ctx`: `{chapterId, mode:'step'|'read', stepId?}`. |
| `reader.toast` | **Дополнение к архитектуре v1.** `{kind:'achievement',title,subtitle,open,verseId}`. После закрытия нового факта UI запрашивает зону с `{factId,verseId}` и кратко показывает результат возле стиха. |
| `entity.facts` | **Дополнение к архитектуре v1.** `{entityId,block:{type:'factsCarousel',items:[{factId,title,short,ref,isNew}],counter:{open,total},action:{label,open}}}`. Карточки содержат открытые факты, знаменатель учитывает все связанные. `ctx.newFactId` отмечает последнее открытие. |
| `chapter.footer` | До двух блоков. `{block:{type:'dashboard',facts:{open,total},chapters:{read,total},sparks,journey,rewards}}`. Узел пути содержит `chapterId,state,label`; состояния — `locked/open/read/current`. Допустим также `nextUp`. |
| `verse.actions` | До трёх действий первого уровня. `{title,icon,open,params?}`, контекст содержит `verseId`. |
| `pages` | `{id,title,icon,kind:'stub',sections:[{title,items,...}]}`. Цель `page:<id>` открывает страницу и передаёт `params` в контекст. Идентификаторы сущностей и событий в элементах служат для выбора и перехода. |
| `settings` | `{fields:[{key,type,label,options?,default}]}`. Для `toggle` значение логическое, для `select` варианты имеют поля `id,name`. |
| `search` | По `{query}` возвращает результаты `{title,open,params}` в секции формата. |
| `library` | Пункт меню `{id,title,count,open}`. |

`BSA.entities.data()` даёт справочник для чтения. Если он ещё не загружен, коллекции пусты. `BSA.entities.list('place'|'person', ctx)` группирует упоминания по сущности с уникальными стихами. Якоря имеют вид `JHN.4`, `JHN.4.9`, `person:peter`, `place:samaria`, `route:…`. Для маршрута передавайте `routeId`, для остальных сущностей — `entityId`.

`BSA.highlightTypes()` перечисляет типы из объявлений активных граней `contributes['reader.entity'].types`. Для конкретного якоря `BSA.highlightTypes({entityId})` или `({routeId})` проверяет фактический ответ зоны. Оболочка учитывает режим подсветки и рисует подчёркивание по смещениям справочника. Форматы не изменяют текст, нумерацию и названия глав и не открывают шторки самостоятельно. Показать своё окно в тексте можно только через `reader.inline`: окно поверх текста у якоря; оболочка не меняет текст, нумерацию и расположение строк.

## Состояние и зависимости

- `BSA.state` — снимок. Запись идёт через методы SDK в одну JSON-запись `bsa.proto.v1`. При недоступном хранилище те же методы работают в памяти. `setPreference(key,value)` меняет `theme`, `translation` или логический `onboarding`. Начальные значения — `system`, `SYNO`, `false`.
- `BSA.settings.get/set(formatId,key,…)` обслуживает поля формы, включая `bsa.illustrations/styleId`. Третий аргумент `get` — запасное значение. `BSA.storage.get/set` использует отдельную область данных пакета. Запись требует включённого формата с правом `storage`. Значения сериализуются в JSON.
- `BSA.status(id)` возвращает `{installed,enabled,wanted,available,blockedBy:[{type,id,label}]}`. `wanted` — пользователь включил формат, даже если тот ждёт зависимостей или прогресса. `available` означает, что пакет установлен и выполнены условия запуска. `enabled` учитывает и выбор пользователя, и условия. `BSA.setEnabled(id,bool)` возвращает новый статус. Неудачная попытка включения оставляет выбор прежним. `BSA.setInstalled(id,bool)` меняет установку, сохраняя локальные данные.
- Все пять поставляемых пакетов изначально установлены и запрошены. Отключение обязательной зависимости сразу убирает вклады зависимого пакета. После восстановления зависимостей он возобновляется, если пользователь сам его не выключал. Исследованию нужны Карта и Досье. Игре нужны Досье и `requiresProgress:'JHN'` (все 21 разные главы). Оболочка может предложить включить зависимости по `blockedBy`.
- `BSA.progress.markRead('JHN.4')` отмечает главу однократно. `summary('JHN', currentChapterId?)` возвращает `chapters,facts,journey,sparks`. Суммируются `manifest.factTotals.JHN` установленных пакетов, включая приостановленные. В примере объявлены три факта, каждый можно открыть. Иллюстрация попадает в библиотеку при прочтении главы.
- `BSA.demo.readAll()/reset()/enableAll()/disableAll()` и `preset('reader'|'full')` предназначены для ведущего. Наборы меняют запрошенные форматы. Прочтение и разблокировка игры управляются отдельно. Сброс возвращает начальные установки и очищает прогресс, настройки и журнал.

## События и открытия

`BSA.on(name,fn)` возвращает функцию отписки. Доступны также `off(name,fn)` и `emit(name,payload)`. Подписчик `state` получает сохранённый снимок, `format:changed` — `{id,installed,enabled,available,blockedBy}`, `chapter:read` — `{chapterId}`, `discovery` — `{formatId,kind,id,book}`, `sparks` — `{formatId,day,n,reason}`.

При открытии ответа, места или досье вызовите `BSA.discoveries.report({formatId,kind,id})` с правом `discoveries`. Виды — `fact/place/person`, для Путеводителя также `truth` и `form` (без начисления Искры). Для факта используйте `mark.id`, для сущности — её ID. Метод вернёт `true` только для первого открытия данным форматом. Сохраните этот результат до закрытия шторки, чтобы показать ачивку один раз. Получение данных для отрисовки само по себе ничего не открывает.

`BSA.discoveries.list(formatId,kind)` читает открытия. Первое открытие вызывает `BSA.sparks.award(formatId,1,reason)`. Другие начисления используют тот же метод с правом `sparks`. Возвращается фактически начисленное количество. Лимит прототипа — 10 Искр на формат в сутки UTC. Достигнутый лимит не мешает сохранять новые открытия.

## Мод к моду

Держатель объявляет строковое имя в `extensionPoints`, поставщик — в `contributes` и реализации. `BSA.extensions(name,ctx)` возвращает вклады, когда доступны держатель и поставщик. Пакеты не вызывают код друг друга.

- Карта запрашивает `map.layers`. Досье возвращает слой `{id:'events',title,items:[{eventId,title,ref,place}]}` из `events` ядра. Карта запрашивает `map.eventParticipants` по `{eventId}` и получает круглые аватары с `entityId,title,image,placeholder,shape`. Точка страницы содержит `avatars,overflow,selected`. Для выбранного события UI раскладывает аватары вокруг точки и показывает «+N». Вместимость задаёт `ctx.avatarLimit`, по умолчанию 3.
- Иллюстрации принимают `illustrations.styles` в форме `{id,name,hue,images?:{[chapterId]:url}}`. Стабильный ID стиля сохраняет выбор читателя.
- Игра получает образы через `dossier.portraits`. В секции страницы находятся четыре `scales`, колода `items`, индекс следующей карточки `index` и флаг `finished`. Свайп вызывает `BSA.command(formatId,section.command,{chapterId,cardId,choice:'yes'|'no'})`. Значение `true` означает принятый ход. Массив решений хранится под ключом главы в области игры, повторный свайп старой карточки пропускается. Отсылка `ref` открывает исходный текст в читалке.

## Проверка замены

1. Сохраните имя папки и `index.js`. Заполните манифест, стабильные ID и обработчики только своих зон. Медиа положите в пакет, пути укажите относительно HTML приложения.
2. Замените условные описания, картинки и пометки примера, укажите источники и вид содержания. Обновите `factTotals`. Сохраняйте смысл старых ключей, при смене структуры преобразуйте данные в своём формате.
3. Проверьте пустой справочник, недоступную зависимость, повторное открытие, смену стиля и восстановление сохранений. Запустите `node work/test_sdk.mjs` из корня.
