
    /* ---- 04Б · карусель «Как это работает»: прокрутка двигает экраны, у экрана в фокусе — своя мини-анимация ---- */
    (function () {
      var T = document.getElementById('hct'), S = document.getElementById('hcstage'); if (!T || !S) return;
      var G = ['Путь пользователя', 'Направления развития'];
      // кадры в img/hc/scr.webp (сетка 5×4, экран 390×844)
      var F = { shop: 0, reader: 1, peter: 2, links: 3, chron: 4, guide: 5, pl: 6, mapA: 7, mapZ: 8, reg1: 9, rtop: 10, i0: 11, i1: 12, i2: 13, i3: 14, i4: 15, home: 16, splash: 17, gbgS: 18, gbgA: 19 };
      var SCX = [82, 157, 232, 308], HIT = { S: [2, 3], A: [1] };
      var TALL = [[134, 82, 39, 16, 0], [203, 126, 42, 16, 0], [92, 159, 39, 16, 0], [104, 206, 44, 16, 1], [262, 206, 57, 16, 1], [272, 239, 62, 16, 1], [203, 272, 90, 16, 1], [106, 294, 47, 16, 1], [73, 315, 59, 16, 0], [224, 315, 50, 16, 0], [88, 348, 129, 16, 1], [225, 348, 39, 16, 0], [196, 370, 62, 16, 1], [96, 425, 61, 16, 0], [180, 425, 59, 16, 1], [58, 447, 39, 16, 0], [231, 480, 38, 16, 1], [29, 549, 155, 16, 0], [256, 571, 74, 16, 0], [36, 625, 39, 16, 0], [36, 724, 63, 16, 0], [154, 745, 61, 16, 1], [258, 800, 49, 16, 0], [133, 822, 93, 16, 1], [36, 876, 39, 16, 0], [36, 1029, 63, 16, 0], [36, 1106, 39, 16, 0], [36, 1161, 63, 16, 0], [16, 1182, 39, 16, 0], [36, 1314, 63, 16, 0], [223, 1368, 62, 16, 1], [99, 1412, 81, 16, 1], [36, 1445, 39, 16, 0], [154, 1466, 55, 16, 1], [257, 1466, 81, 16, 1], [36, 1729, 63, 16, 0], [16, 1751, 161, 16, 0], [36, 1805, 39, 16, 0], [169, 1882, 73, 16, 0], [77, 1958, 61, 16, 0], [74, 1980, 38, 16, 1], [281, 2035, 54, 16, 0], [134, 2082, 45, 16, 1], [36, 2279, 39, 16, 0]], GM = [[346, 188, 44, 44], [346, 297, 44, 44], [346, 374, 44, 44], [346, 483, 44, 44], [346, 530, 44, 44], [346, 574, 44, 44], [346, 1393, 44, 44], [346, 1809, 44, 44], [346, 1907, 44, 44], [346, 1962, 44, 44], [346, 2063, 44, 44]];
      // шаги: [кадр, переход, параметр] · ['tap', x, y] · ['wait', мс] · особые: strip, ach, card
      var D = [
        { g: 0, t: 'Выбираете', p: 'Устанавливаете нужные инструменты в&nbsp;Мастерской.', f0: 'shop',
          m: { shop: [[261, 656, 102, 38, 19, 1]] }, s: [] },
        { g: 0, t: 'Открываете Писание', p: 'Инструменты появляются рядом со&nbsp;стихами. Сам текст остаётся нетронутым.', strip: 1,
          s: [['wait', 700], ['strip', 820, 2600], ['wait', 900], ['strip', 1500, 2400], ['wait', 900], ['strip', 380, 2800], ['wait', 900], ['strip', 0, 1500], ['wait', 500]] },
        { g: 0, t: 'Взаимодействуете', p: 'Выделенные слова и&nbsp;кнопки раскрывают дополнительные окна — например, карточку апостола Петра.', f0: 'peter',
          m: { peter: [[197, 489, 179, 129, 18], [14, 622, 362, 139, 18]] },
          s: [['wait', 1500], ['tap', 287, 553], ['links', 'left'], ['wait', 1500], ['tap', 36, 87], ['peter', 'right'], ['wait', 1300], ['tap', 195, 691], ['chron', 'left'], ['wait', 1500], ['tap', 36, 87], ['peter', 'right'], ['wait', 600]] },
        { g: 1, t: 'Контекст и разбор', p: 'Путеводители, комментарии, вопросы, персонажи и&nbsp;помощники.', f0: 'guide', pk: 1,
          m: { guide: [[5, 533, 380, 306, 26, 1]] },
          s: [['wait', 1700], ['tap', 358, 563], ['pk', 0], ['wait', 170], ['reader', 'down', 529], ['wait', 250], ['ach', 1], ['wait', 2900], ['ach', 0], ['wait', 350], ['tap', 368, 301], ['guide', 'up', 529], ['wait', 160], ['pk', 1], ['wait', 300]] },
        { g: 1, t: 'Наглядность и пространство', p: 'Карты, хронология, схемы и&nbsp;реконструкции.', f0: 'pl',
          s: [['wait', 1300], ['tap', 103, 798], ['load', 1], ['wait', 1000], ['mapA', 'fade'], ['load', 0], ['wait', 450], ['mapZ', 'zfly', [213, 445, 1.55, 222, 451]], ['reg1', 'zfly', [185, 425, 1.93, 170, 446]], ['wait', 500], ['tap', 36, 87], ['pl', 'right'], ['wait', 300]] },
        { g: 1, t: 'Визуальные форматы', p: 'Иллюстрации, комиксы и&nbsp;любые художественные стили.', f0: 'rtop',
          m: { i0: [[282, 724, 88, 88, 44]], i1: [[282, 724, 88, 88, 44]], i2: [[282, 724, 88, 88, 44]], i3: [[282, 724, 88, 88, 44]], i4: [[282, 724, 88, 88, 44]] },
          s: [['wait', 1000], ['tap', 195, 250], ['i0', 'down', 0], ['wait', 900], ['tap', 326, 768], ['i1', 'tiles'], ['wait', 1000], ['tap', 326, 768], ['i2', 'tiles'], ['wait', 1000], ['tap', 326, 768], ['i3', 'tiles'], ['wait', 1000], ['tap', 326, 768], ['i4', 'tiles'], ['wait', 1100], ['tap', 36, 87], ['rtop', 'up', 0], ['wait', 500]] },
        { g: 1, t: 'Простые игры', p: 'Карточные, пошаговые и&nbsp;сюжетные сценарии по&nbsp;мотивам Библии.', f0: 'home',
          m: { home: [[309, 374, 73, 96, 16]] },
          s: [['wait', 900], ['tap', 345, 415], ['splash', 'left'], ['wait', 1200], ['tap', 195, 730], ['gbgS', 'fade'], ['card', 'deal', 'S'], ['wait', 300], ['card', 'swipe', -1, 'S'], ['gbgA', 'fade'], ['tb', 0], ['card', 'deal', 'R'], ['wait', 300], ['card', 'swipe', 1, 'A'], ['wait', 600], ['tap', 28, 77], ['card', 'off'], ['tb', 0], ['home', 'fade'], ['wait', 400]] },
        { g: 1, t: 'И многое другое', p: 'Интерактив, аудио, справочники и&nbsp;новые идеи сообщества.', f0: 'home', fly: 1, cells: 1,
          m: { home: [[7, 475, 376, 252, 16, 1]] }, s: [['wait', 250], ['cells', 1], ['wait', 3400], ['cells', 0], ['wait', 500]] }
      ];
      // значки вокруг экрана 08 — Lucide (ISC License, lucide.dev)
      var ICO = ["<path d=\"M12 7v14\" /> <path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\" />", "<path d=\"M15 12h-5\" /> <path d=\"M15 8h-5\" /> <path d=\"M19 17V5a2 2 0 0 0-2-2H4\" /> <path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />", "<path d=\"M10 9h4\" /> <path d=\"M12 7v5\" /> <path d=\"M14 22v-4a2 2 0 0 0-4 0v4\" /> <path d=\"M18 22V5.618a1 1 0 0 0-.553-.894l-4.553-2.277a2 2 0 0 0-1.788 0L6.553 4.724A1 1 0 0 0 6 5.618V22\" /> <path d=\"m18 7 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.618a1 1 0 0 1 .553-.894L6 7\" />", "<path d=\"M4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4a1 1 0 0 1 1 1v4a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4a1 1 0 0 1 1-1h4a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-4a1 1 0 0 1-1-1V4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4a1 1 0 0 1-1 1z\" />", "<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\" />", "<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" />", "<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\" />", "<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\" />", "<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\" /> <path d=\"M20 3v4\" /> <path d=\"M22 5h-4\" /> <path d=\"M4 17v2\" /> <path d=\"M5 18H3\" />", "<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\" /> <path d=\"M5 21h14\" />", "<line x1=\"3\" x2=\"21\" y1=\"22\" y2=\"22\" /> <line x1=\"6\" x2=\"6\" y1=\"18\" y2=\"11\" /> <line x1=\"10\" x2=\"10\" y1=\"18\" y2=\"11\" /> <line x1=\"14\" x2=\"14\" y1=\"18\" y2=\"11\" /> <line x1=\"18\" x2=\"18\" y1=\"18\" y2=\"11\" /> <polygon points=\"12 2 20 7 4 7\" />", "<path d=\"M22 20v-9H2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2Z\" /> <path d=\"M18 11V4H6v7\" /> <path d=\"M15 22v-4a3 3 0 0 0-3-3a3 3 0 0 0-3 3v4\" /> <path d=\"M22 11V9\" /> <path d=\"M2 11V9\" /> <path d=\"M6 4V2\" /> <path d=\"M18 4V2\" /> <path d=\"M10 4V2\" /> <path d=\"M14 4V2\" />", "<path d=\"M3.5 21 14 3\" /> <path d=\"M20.5 21 10 3\" /> <path d=\"M15.5 21 12 15l-3.5 6\" /> <path d=\"M2 21h20\" />", "<path d=\"m8 3 4 8 5-5 5 15H2L8 3z\" /> <path d=\"M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19\" />", "<path d=\"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z\" /> <path d=\"M7 16v6\" /> <path d=\"M13 19v3\" /> <path d=\"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5\" />", "<path d=\"M7 20h10\" /> <path d=\"M10 20c5.5-2.5.8-6.4 3-10\" /> <path d=\"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z\" /> <path d=\"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z\" />", "<path d=\"M2 22 16 8\" /> <path d=\"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" /> <path d=\"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z\" /> <path d=\"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" /> <path d=\"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" />", "<path d=\"M22 5V2l-5.89 5.89\" /> <circle cx=\"16.6\" cy=\"15.89\" r=\"3\" /> <circle cx=\"8.11\" cy=\"7.4\" r=\"3\" /> <circle cx=\"12.35\" cy=\"11.65\" r=\"3\" /> <circle cx=\"13.91\" cy=\"5.85\" r=\"3\" /> <circle cx=\"18.15\" cy=\"10.09\" r=\"3\" /> <circle cx=\"6.56\" cy=\"13.2\" r=\"3\" /> <circle cx=\"10.8\" cy=\"17.44\" r=\"3\" /> <circle cx=\"5\" cy=\"19\" r=\"3\" />", "<path d=\"M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z\" /> <path d=\"M18 12v.5\" /> <path d=\"M16 17.93a9.77 9.77 0 0 1 0-11.86\" /> <path d=\"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33\" /> <path d=\"M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4\" /> <path d=\"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98\" />", "<path d=\"M16 7h.01\" /> <path d=\"M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20\" /> <path d=\"m20 7 2 .5-2 .5\" /> <path d=\"M10 18v3\" /> <path d=\"M14 17.75V21\" /> <path d=\"M7 18a6 6 0 0 0 3.84-10.61\" />", "<path d=\"M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4Z\" /> <path d=\"M21 14 10 2 3 14h18Z\" /> <path d=\"M10 2v16\" />", "<path d=\"M12 22V8\" /> <path d=\"M5 12H2a10 10 0 0 0 20 0h-3\" /> <circle cx=\"12\" cy=\"5\" r=\"3\" />", "<path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\" /> <circle cx=\"12\" cy=\"12\" r=\"10\" />", "<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /> <path d=\"M15 5.764v15\" /> <path d=\"M9 3.236v15\" />", "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />", "<circle cx=\"6\" cy=\"19\" r=\"3\" /> <path d=\"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15\" /> <circle cx=\"18\" cy=\"5\" r=\"3\" />", "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\" /> <path d=\"M2 12h20\" />", "<path d=\"m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44\" /> <path d=\"m13.56 11.747 4.332-.924\" /> <path d=\"m16 21-3.105-6.21\" /> <path d=\"M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z\" /> <path d=\"m6.158 8.633 1.114 4.456\" /> <path d=\"m8 21 3.105-6.21\" /> <circle cx=\"12\" cy=\"13\" r=\"2\" />", "<path d=\"M5 22h14\" /> <path d=\"M5 2h14\" /> <path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\" /> <path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\" />", "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <polyline points=\"12 6 12 12 16 14\" />", "<path d=\"M8 2v4\" /> <path d=\"M16 2v4\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M3 10h18\" /> <path d=\"M8 14h.01\" /> <path d=\"M12 14h.01\" /> <path d=\"M16 14h.01\" /> <path d=\"M8 18h.01\" /> <path d=\"M12 18h.01\" /> <path d=\"M16 18h.01\" />", "<path d=\"M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9\" /> <path d=\"M10.3 21a1.94 1.94 0 0 0 3.4 0\" />", "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" />", "<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\" /> <path d=\"M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66\" /> <path d=\"m18 15-2-2\" /> <path d=\"m15 18-2-2\" />", "<path d=\"M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16\" /> <path d=\"m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\" /> <path d=\"m2 15 6 6\" /> <path d=\"M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z\" />", "<rect x=\"3\" y=\"8\" width=\"18\" height=\"4\" rx=\"1\" /> <path d=\"M12 8v13\" /> <path d=\"M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7\" /> <path d=\"M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5\" />", "<path d=\"m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4\" /> <path d=\"m21 2-9.6 9.6\" /> <circle cx=\"7.5\" cy=\"15.5\" r=\"5.5\" />", "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />", "<polyline points=\"14.5 17.5 3 6 3 3 6 3 17.5 14.5\" /> <line x1=\"13\" x2=\"19\" y1=\"19\" y2=\"13\" /> <line x1=\"16\" x2=\"20\" y1=\"16\" y2=\"20\" /> <line x1=\"19\" x2=\"21\" y1=\"21\" y2=\"19\" /> <polyline points=\"14.5 6.5 18 3 21 3 21 6 17.5 9.5\" /> <line x1=\"5\" x2=\"9\" y1=\"14\" y2=\"18\" /> <line x1=\"7\" x2=\"4\" y1=\"17\" y2=\"20\" /> <line x1=\"3\" x2=\"5\" y1=\"19\" y2=\"21\" />", "<path d=\"M6 3h12l4 6-10 13L2 9Z\" /> <path d=\"M11 3 8 9l4 13 4-13-3-6\" /> <path d=\"M2 9h20\" />", "<circle cx=\"8\" cy=\"8\" r=\"6\" /> <path d=\"M18.09 10.37A6 6 0 1 1 10.34 18\" /> <path d=\"M7 6h1v4\" /> <path d=\"m16.71 13.88.7.71-2.82 2.82\" />", "<path d=\"m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\" /> <path d=\"m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\" /> <path d=\"M7 21h10\" /> <path d=\"M12 3v18\" /> <path d=\"M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2\" />", "<path d=\"m14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8\" /> <path d=\"m16 16 6-6\" /> <path d=\"m8 8 6-6\" /> <path d=\"m9 7 8 8\" /> <path d=\"m21 11-8-8\" />", "<path d=\"M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z\" /> <path d=\"M16 8 2 22\" /> <path d=\"M17.5 15H9\" />", "<path d=\"M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z\" /> <path d=\"m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18\" /> <path d=\"m2.3 2.3 7.286 7.286\" /> <circle cx=\"11\" cy=\"11\" r=\"2\" />", "<circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" /> <circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\" /> <path d=\"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z\" />", "<path d=\"m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08\" /> <path d=\"M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z\" />", "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /> <circle cx=\"9\" cy=\"9\" r=\"2\" /> <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" />", "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /> <path d=\"M7 3v18\" /> <path d=\"M3 7.5h4\" /> <path d=\"M3 12h18\" /> <path d=\"M3 16.5h4\" /> <path d=\"M17 3v18\" /> <path d=\"M17 7.5h4\" /> <path d=\"M17 16.5h4\" />", "<path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z\" /> <path d=\"m6.2 5.3 3.1 3.9\" /> <path d=\"m12.4 3.4 3.1 4\" /> <path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\" />", "<path d=\"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z\" /> <circle cx=\"12\" cy=\"13\" r=\"3\" />", "<path d=\"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5\" /> <rect x=\"2\" y=\"6\" width=\"14\" height=\"12\" rx=\"2\" />", "<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\" />", "<path d=\"M4.9 19.1C1 15.2 1 8.8 4.9 4.9\" /> <path d=\"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5\" /> <path d=\"M19.1 4.9C23 8.8 23 15.1 19.1 19\" />", "<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\" /> <line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\" /> <line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\" /> <line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\" /> <path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z\" />", "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /> <path d=\"M16 8h.01\" /> <path d=\"M8 8h.01\" /> <path d=\"M8 16h.01\" /> <path d=\"M16 16h.01\" /> <path d=\"M12 12h.01\" />", "<path d=\"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z\" />", "<path d=\"M6 9H4.5a2.5 2.5 0 0 1 0-5H6\" /> <path d=\"M18 9h1.5a2.5 2.5 0 0 0 0-5H18\" /> <path d=\"M4 22h16\" /> <path d=\"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22\" /> <path d=\"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22\" /> <path d=\"M18 2H6v7a6 6 0 0 0 12 0V2Z\" />", "<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\" /> <path d=\"M11 12 5.12 2.2\" /> <path d=\"m13 12 5.88-9.8\" /> <path d=\"M8 7h8\" /> <circle cx=\"12\" cy=\"17\" r=\"5\" /> <path d=\"M12 18v-2h-.5\" />", "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <circle cx=\"12\" cy=\"12\" r=\"6\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" />", "<path d=\"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z\" /> <line x1=\"4\" x2=\"4\" y1=\"22\" y2=\"15\" />", "<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\" />", "<path d=\"m16 6 4 14\" /> <path d=\"M12 6v14\" /> <path d=\"M8 8v12\" /> <path d=\"M4 4v16\" />", "<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\" /> <path d=\"M22 10v6\" /> <path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\" />", "<path d=\"M9 12h.01\" /> <path d=\"M15 12h.01\" /> <path d=\"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5\" /> <path d=\"M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1\" />", "<circle cx=\"11\" cy=\"11\" r=\"8\" /> <path d=\"m21 21-4.3-4.3\" />", "<path d=\"m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z\" /> <path d=\"m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65\" /> <path d=\"m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65\" />", "<rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\" /> <rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\" /> <rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\" /> <path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\" /> <path d=\"M12 12V8\" />", "<circle cx=\"12\" cy=\"4.5\" r=\"2.5\" /> <path d=\"m10.2 6.3-3.9 3.9\" /> <circle cx=\"4.5\" cy=\"12\" r=\"2.5\" /> <path d=\"M7 12h10\" /> <circle cx=\"19.5\" cy=\"12\" r=\"2.5\" /> <path d=\"m13.8 17.7 3.9-3.9\" /> <circle cx=\"12\" cy=\"19.5\" r=\"2.5\" />", "<path d=\"M12 13v8\" /> <path d=\"M12 3v3\" /> <path d=\"M18 6a2 2 0 0 1 1.387.56l2.307 2.22a1 1 0 0 1 0 1.44l-2.307 2.22A2 2 0 0 1 18 13H6a2 2 0 0 1-1.387-.56l-2.306-2.22a1 1 0 0 1 0-1.44l2.306-2.22A2 2 0 0 1 6 6z\" />", "<path d=\"M8 2h8l4 10H4L8 2Z\" /> <path d=\"M12 12v6\" /> <path d=\"M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z\" />", "<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\" />", "<path d=\"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\" /> <path d=\"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\" /> <path d=\"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\" />", "<path d=\"M12 2v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"M20 12h2\" /> <path d=\"m19.07 4.93-1.41 1.41\" /> <path d=\"M15.947 12.65a4 4 0 0 0-5.925-4.128\" /> <path d=\"M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z\" />", "<path d=\"M22 17a10 10 0 0 0-20 0\" /> <path d=\"M6 17a6 6 0 0 1 12 0\" /> <path d=\"M10 17a2 2 0 0 1 4 0\" />", "<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\" /> <path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\" />", "<path d=\"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1\" /> <circle cx=\"12\" cy=\"8\" r=\"2\" /> <path d=\"M12 10v12\" /> <path d=\"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z\" /> <path d=\"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z\" />", "<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\" /> <path d=\"M7 2v20\" /> <path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7\" />", "<path d=\"M8 22h8\" /> <path d=\"M7 10h10\" /> <path d=\"M12 15v7\" /> <path d=\"M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z\" />", "<path d=\"M13 4h3a2 2 0 0 1 2 2v14\" /> <path d=\"M2 20h3\" /> <path d=\"M13 20h9\" /> <path d=\"M10 12v.01\" /> <path d=\"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z\" />", "<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z\" /> <path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z\" /> <path d=\"M16 17h4\" /> <path d=\"M4 13h4\" />", "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />", "<circle cx=\"6\" cy=\"15\" r=\"4\" /> <circle cx=\"18\" cy=\"15\" r=\"4\" /> <path d=\"M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2\" /> <path d=\"M2.5 13 5 7c.7-1.3 1.4-2 3-2\" /> <path d=\"M21.5 13 19 7c-.7-1.3-1.5-2-3-2\" />", "<path d=\"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z\" /> <path d=\"M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z\" /> <path d=\"M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4\" /> <path d=\"M17.599 6.5a3 3 0 0 0 .399-1.375\" /> <path d=\"M6.003 5.125A3 3 0 0 0 6.401 6.5\" /> <path d=\"M3.477 10.896a4 4 0 0 1 .585-.396\" /> <path d=\"M19.938 10.5a4 4 0 0 1 .585.396\" /> <path d=\"M6 18a4 4 0 0 1-1.967-.516\" /> <path d=\"M19.967 17.484A4 4 0 0 1 18 18\" />", "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M8 14s1.5 2 4 2 4-2 4-2\" /> <line x1=\"9\" x2=\"9.01\" y1=\"9\" y2=\"9\" /> <line x1=\"15\" x2=\"15.01\" y1=\"9\" y2=\"9\" />", "<path d=\"M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z\" /> <path d=\"M14 3v4a2 2 0 0 0 2 2h4\" /> <path d=\"M8 13h.01\" /> <path d=\"M16 13h.01\" /> <path d=\"M10 16s.8 1 2 1c1.3 0 2-1 2-1\" />", "<path d=\"M5 22h14\" /> <path d=\"M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z\" /> <path d=\"M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.66 0-3 1-3 3s1 2 1 3.5V13\" />", "<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\" /> <path d=\"M13 5v2\" /> <path d=\"M13 17v2\" /> <path d=\"M13 11v2\" />"];
      var N = D.length, C = [], seg = document.getElementById('hcseg'), num = document.getElementById('hcnum'), bars = [];
      var pc = function (v, b) { return (v / b * 100).toFixed(3) + '%'; };
      var pos = function (k) { var i = F[k]; return ((i % 5) * 25) + '% ' + (Math.floor(i / 5) * 100 / 3).toFixed(4) + '%'; };
      var box = function (r, h) { h = h || 844; return 'left:' + pc(r[0], 390) + ';top:' + pc(r[1], h) + ';width:' + pc(r[2], 390) + ';height:' + pc(r[3], h); };
      function marks(list) { return (list || []).map(function (r) { return '<i class="hcm' + (r[5] ? ' pri' : ' s') + '" style="' + box(r) + ';border-radius:' + (r[4] || 8) + 'px"></i>'; }).join(''); }
      // летающие значки будущих форматов (экран 08): раскладываются вокруг мокапа без наложений
      function fly() { return '<div class="hcfly" aria-hidden="true"></div>'; }
      function layFly(pw, ph, cw, tw, top, capH, vw, vh, barH, mob) {
        var box = S.querySelector('.hcfly'); if (!box) return;
        var seed = 5, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        var placed = [], h = '', want = Math.min(ICO.length, mob ? 30 : 60), cx = cw / 2, m = 16;
        var TN = ['184,224,38', '95,194,201', '227,183,107', '160,140,255', '255,128,110', '110,170,255', '120,220,160'];
        var X0 = -vw / 2 + 6, X1 = vw / 2 - 6, Y0 = -top + 6, Y1 = vh - barH - top - 10;
        for (var t = 0; t < 5000 && placed.length < want; t++) {
          var z = rnd(), sz = mob ? 20 + z * z * 34 : 24 + z * z * 58, r = sz / 2;
          var near = rnd() < .7, ang = rnd() * Math.PI * 2, dist = near ? r + 10 + rnd() * (mob ? 60 : pw * .55) : r + 10 + rnd() * vw * .5;
          // точка вокруг прямоугольника телефона: ближайшая к нему область — чаще
          var px = Math.cos(ang), py = Math.sin(ang), x = px * (pw / 2 + dist), y = ph / 2 + py * (ph / 2 + dist * .8);
          if (x - r < X0 || x + r > X1 || y - r < Y0 || y + r > Y1) continue;
          if (Math.abs(x) < pw / 2 + r + m && y > -r - m && y < ph + r + m) continue;
          if (Math.abs(x) < tw / 2 + r && y > ph - r) continue;
          var hit = false; for (var k = -3; k <= 3; k++) { if (!k || N - 1 + k < 0 || N - 1 + k >= N) continue; var sc2 = 1 - Math.min(Math.abs(k), 2) * .17; if (Math.abs(x - k * gap) < sc2 * cw / 2 + r + m) hit = true; } if (hit) continue;
          var ok = true; for (var j = 0; j < placed.length; j++) { var q = placed[j], dx = q[0] - x, dy = q[1] - y; if (dx * dx + dy * dy < Math.pow(q[2] + r + m, 2)) { ok = false; break; } }
          if (!ok) continue;
          placed.push([x, y, r]);
          var bl = z < .3 ? (.3 - z) * 7 : 0;
          h += '<i class="hcf" style="left:' + (cx + x).toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + sz.toFixed(0) + 'px;height:' + sz.toFixed(0) + 'px;--z:' + z.toFixed(2) + ';--o:' + (.35 + z * .65).toFixed(2) + ';filter:blur(' + bl.toFixed(1) + 'px);animation-duration:' + (5 + rnd() * 5).toFixed(1) + 's;animation-delay:-' + (rnd() * 6).toFixed(1) + 's;--t:' + TN[placed.length % TN.length] + '"><b><svg viewBox="0 0 24 24">' + ICO[placed.length - 1] + '</svg></b></i>';
        }
        box.innerHTML = h;
      }
      // накладки поверх кадра, нужные конкретному экрану
      function extra(d) {
        var h = '', f = d.f0, sc = d.s.map(function (x) { return x[0]; }).join(' ');
        if (d.pk) h += '<span class="hcov hq-pkw"><i class="hq-pk in"></i></span>';
        if (/ach/.test(sc)) h += '<div class="hcov hq-ach"><span class="ar"></span><span class="at"><b>Факт открыт</b><em>Гора Гаризим · Ин&nbsp;4</em><span class="ab"><i></i></span><small>4 из 12 фактов главы</small></span><span class="ap">+10</span></div>';
        if (/load/.test(sc)) h += '<div class="hcov hq-ld"><span class="hq-lw"><i class="hq-lr"></i><i class="hq-lg"></i></span><span class="hq-lt">Bible Super App</span></div>';
        if (/card/.test(sc)) h += '<i class="hcov hq-tb"></i><span class="hcov hq-dt">' + SCX.map(function (x) { return '<i style="left:' + pc(x, 390) + '"></i>'; }).join('') + '</span><i class="hcov hq-card"><i class="ca"></i><i class="cb"></i><i class="bk"></i></i>';
        if (d.cells) { var q = ''; for (var k = 0; k < 15; k++) q += '<i style="' + box([10 + (k % 5) * 75.25, 506 + Math.floor(k / 5) * 74, 69, 66]) + '"></i>'; h += '<span class="hcov hq-cells">' + q + '</span>'; }
        return h;
      }
      D.forEach(function (d, i) {
        var c = document.createElement('div'); c.className = 'hcc';
        var inner = d.strip
          ? '<div class="hcst"><div class="hcsi">' + TALL.map(function (r) { return '<i class="hcu' + (r[4] ? ' dt' : '') + '" style="left:' + pc(r[0], 390) + ';top:' + pc(r[1] + r[3] - 1.5, 2450) + ';width:' + pc(r[2], 390) + '"></i>'; }).join('') +
            GM.map(function (r) { return '<i class="hcg" style="left:' + pc(r[0] + r[2] / 2, 390) + ';top:' + pc(r[1] + r[3] / 2, 2450) + '"></i>'; }).join('') + '</div></div><i class="hcov hq-top"></i><i class="hcov hq-nav"></i>'
          : '<div class="hl" style="background-position:' + pos(d.f0) + '"></div><div class="hmk">' + marks(d.m && d.m[d.f0]) + '</div>';
        c.innerHTML = (d.fly ? fly() : '') + (d.cells ? '<div class="hcin" aria-hidden="true"></div>' : '') + '<div class="hcp"><div class="hcsc"><div class="hci"><div class="hcimg">' + inner + extra(d) + '<span class="htp"><i></i></span></div></div></div><span class="hisl"></span></div>' +
          '<div class="hccap"><div class="hk"><b>' + ('0' + (i + 1)) + '</b>' + G[d.g] + '</div><h3>' + d.t + '</h3><p>' + d.p + '</p></div>';
        S.appendChild(c);
        C.push({ el: c, d: d, img: c.querySelector('.hci'), scr: c.querySelector('.hcimg'), cap: c.querySelector('.hccap'), fl: c.querySelector('.hcfly'), tm: [], run: 0, k: d.f0 });
        var b = document.createElement('i'); if (i === 3) b.className = 'g'; seg.appendChild(b); bars.push(b);
      });

      // ---- проигрыватель мини-сценария ----
      function later(c, fn, ms) { c.tm.push(setTimeout(fn, ms)); }
      function layer(c, k, cls) { var l = document.createElement('div'); l.className = 'hl' + (cls ? ' ' + cls : ''); l.style.backgroundPosition = pos(k); return l; }
      function setMarks(c, k) { var m = c.scr.querySelector('.hmk'); if (m) { m.classList.remove('in'); m.innerHTML = marks(c.d.m && c.d.m[k]); void m.offsetWidth; m.classList.add('in'); } }
      function tap(c, x, y) { var t = c.scr.querySelector('.htp'); t.style.left = pc(x, 390); t.style.top = pc(y, 844); t.classList.remove('go'); void t.offsetWidth; t.classList.add('go'); }
      function go(c, k, tr, a) {
        var base = c.scr.querySelector('.hl:not(.dead)'), mk = c.scr.querySelector('.hmk'), done = 420;
        var put = function (l) { c.scr.insertBefore(l, mk); };
        var sweep = function (keep) { c.scr.querySelectorAll('.hl').forEach(function (l) { if (l !== keep) l.remove(); }); };
        var nl = layer(c, k);
        mk.classList.remove('in');
        if (tr === 'fade') { nl.style.opacity = 0; put(nl); void nl.offsetWidth; nl.style.transition = 'opacity .32s'; nl.style.opacity = 1; done = 340; }
        else if (tr === 'zin') { nl.style.opacity = 0; nl.style.transform = 'scale(.86)'; put(nl); void nl.offsetWidth; nl.style.transition = 'opacity .5s, transform .7s cubic-bezier(.2,.8,.2,1)'; nl.style.opacity = 1; nl.style.transform = 'none'; base.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)'; base.style.transform = 'scale(1.12)'; done = 720; }
        else if (tr === 'left' || tr === 'right') {
          var l2 = tr === 'left';
          nl.style.transform = l2 ? 'translateX(100%)' : 'translateX(-28%)'; if (!l2) { nl.style.filter = 'brightness(.6)'; c.scr.insertBefore(nl, base); } else put(nl);
          void nl.offsetWidth; var e = 'transform .42s cubic-bezier(.3,.7,.2,1), filter .42s';
          nl.style.transition = e; base.style.transition = e; nl.style.transform = 'none'; nl.style.filter = 'none';
          base.style.transform = l2 ? 'translateX(-28%)' : 'translateX(100%)'; if (l2) base.style.filter = 'brightness(.6)'; base.style.zIndex = l2 ? 0 : 2; done = 440;
        }
        else if (tr === 'up') {
          var y = pc(a, 844), yb = pc(844 - a, 844), mv = pc(844 - a, 844);
          var top = layer(c, k), sh = layer(c, k);
          top.style.clipPath = 'inset(0 0 ' + yb + ' 0)'; top.style.opacity = 0; sh.style.clipPath = 'inset(' + y + ' 0 0 0)'; sh.style.transform = 'translateY(' + mv + ')';
          put(top); put(sh); void sh.offsetWidth; var ft = a ? .44 : .52;
          top.style.transition = 'opacity .3s'; sh.style.transition = 'transform ' + ft + 's cubic-bezier(.2,.85,.25,1)'; top.style.opacity = 1; sh.style.transform = 'none';
          later(c, function () { put(nl); top.remove(); sh.remove(); sweep(nl); }, 460); c.k = k; later(c, function () { setMarks(c, k); }, 470); return;
        }
        else if (tr === 'down') {
          var y2 = pc(a, 844), yb2 = pc(844 - a, 844), mv2 = pc(844 - a, 844);
          var top2 = layer(c, c.k), sh2 = layer(c, c.k);
          top2.style.clipPath = 'inset(0 0 ' + yb2 + ' 0)'; sh2.style.clipPath = 'inset(' + y2 + ' 0 0 0)';
          c.scr.insertBefore(nl, base); put(top2); put(sh2); base.remove(); void sh2.offsetWidth;
          top2.style.transition = 'opacity .3s'; sh2.style.transition = 'transform ' + (a ? .36 : .46) + 's cubic-bezier(.5,0,.75,.4)'; top2.style.opacity = 0; sh2.style.transform = 'translateY(' + mv2 + ')';
          later(c, function () { top2.remove(); sh2.remove(); sweep(nl); }, 380); c.k = k; later(c, function () { setMarks(c, k); }, 390); return;
        }
        else if (tr === 'zfly') {
          // наезд камеры: старый кадр растёт вокруг точки, новый (крупнее по масштабу) проявляется из уменьшенного
          var q = a, zs = q[2], dx = q[3] - q[0], dy = q[4] - q[1], zo = function (x, y) { return pc(x, 390) + ' ' + pc(y, 844); };
          var ez = 'cubic-bezier(.45,.05,.25,1)';
          base.style.transformOrigin = zo(q[0], q[1]); nl.style.transformOrigin = zo(q[3], q[4]);
          nl.style.transform = 'translate(' + pc(-dx, 390) + ',' + pc(-dy, 844) + ') scale(' + (1 / zs).toFixed(4) + ')'; nl.style.opacity = 0; put(nl); void nl.offsetWidth;
          base.style.transition = 'transform .95s ' + ez; nl.style.transition = 'transform .95s ' + ez + ', opacity .5s .3s';
          base.style.transform = 'translate(' + pc(dx, 390) + ',' + pc(dy, 844) + ') scale(' + zs + ')'; nl.style.transform = 'none'; nl.style.opacity = 1; done = 980;
        }
        else if (tr === 'tiles') {
          // смена стиля, как в приложении: старая картинка рассыпается на квадратики 6×12
          var fi = F[c.k], tz = document.createElement('div'); tz.className = 'hctz'; var th = '';
          for (var tr2 = 0; tr2 < 12; tr2++) for (var tc = 0; tc < 6; tc++)
            th += '<i style="left:' + (tc * 100 / 6).toFixed(3) + '%;top:' + (tr2 * 100 / 12).toFixed(3) + '%;background-position:' + (((fi % 5) * 6 + tc) * 100 / 29).toFixed(3) + '% ' + ((Math.floor(fi / 5) * 12 + tr2) * 100 / 47).toFixed(3) + '%;animation-delay:' + ((tr2 + tc) * 13) + 'ms"></i>';
          tz.innerHTML = th; nl.style.transform = 'scale(1.05)'; put(nl); c.scr.insertBefore(tz, mk); base.remove(); base = null; void nl.offsetWidth;
          nl.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1)'; nl.style.transform = 'none'; tz.classList.add('go');
          later(c, function () { tz.remove(); }, 520); done = 520;
        }
        else if (tr === 'drop') { c.scr.insertBefore(nl, base); void nl.offsetWidth; base.style.transition = 'transform .45s cubic-bezier(.5,0,.75,.4)'; base.style.transform = 'translateY(100%)'; done = 460; }
        else if (tr === 'zoom' || tr === 'unzoom') {
          var r = a, ins = pc(r[1], 844) + ' ' + pc(390 - r[0] - r[2], 390) + ' ' + pc(844 - r[1] - r[3], 844) + ' ' + pc(r[0], 390);
          if (tr === 'zoom') { nl.style.clipPath = 'inset(' + ins + ')'; put(nl); void nl.offsetWidth; nl.style.transition = 'clip-path .55s cubic-bezier(.3,.7,.2,1)'; nl.style.clipPath = 'inset(0 0 0 0)'; }
          else { c.scr.insertBefore(nl, base); base.style.clipPath = 'inset(0 0 0 0)'; void base.offsetWidth; base.style.transition = 'clip-path .5s cubic-bezier(.5,0,.3,1), opacity .5s .2s'; base.style.clipPath = 'inset(' + ins + ')'; base.style.opacity = 0; }
          done = 560;
        }
        if (base) base.classList.add('dead');
        c.k = k; later(c, function () { sweep(nl); nl.style.transition = ''; setMarks(c, k); }, done);
      }
      function stripTo(c, y, ms) { var s = c.scr.querySelector('.hcsi'); s.style.transition = 'transform ' + ms + 'ms cubic-bezier(.45,.05,.3,1)'; s.style.transform = 'translateY(' + (-y / 2450 * 100).toFixed(3) + '%)'; }
      // столбцы шкал игры (x центра, экран 390): Пилат, Казна, Порядок, Общины
      function tbSet(c, img) { var t = c.scr.querySelector('.hq-tb'); if (!img) { t.classList.remove('in'); return; } t.style.backgroundImage = 'url(img/hc/' + img + '.webp)'; t.classList.add('in'); }
      function cardDo(c, m, n, who) {
        var e = c.scr.querySelector('.hcov.hq-card'), ca = e.querySelector('.ca'), cb = e.querySelector('.cb');
        if (m === 'deal') {
          ca.style.backgroundImage = 'url(img/hc/card' + n + '1.webp)'; cb.style.backgroundImage = 'url(img/hc/card' + n + '2.webp)';
          e.style.transition = 'none'; e.style.transform = 'none'; e.style.opacity = 1; cb.style.opacity = 0;
          e.classList.remove('deal'); void e.offsetWidth; e.classList.add('deal');
        } else if (m === 'swipe') {
          // тянем карточку: над шкалами, на которые повлияет выбор, вырастают кружки
          e.classList.remove('deal');
          var dts = c.scr.querySelectorAll('.hq-dt i'); dts.forEach(function (d) { d.classList.remove('in'); });
          (HIT[who] || []).forEach(function (k, j) { later(c, function () { dts[k].classList.add('in'); }, 120 + j * 90); });
          e.style.transition = 'transform .55s cubic-bezier(.3,.6,.3,1)'; e.style.transform = 'translateX(' + (n * 30) + '%) rotate(' + (n * 8) + 'deg)'; cb.style.opacity = 1;
          // отпускаем: карточка улетает и падает за край экрана
          later(c, function () { e.style.transition = 'transform .62s cubic-bezier(.45,0,.85,.6)'; e.style.transform = 'translate(' + (n * 150) + '%, 165%) rotate(' + (n * 48) + 'deg)'; }, 640);
          later(c, function () { dts.forEach(function (d) { d.classList.remove('in'); }); tbSet(c, 'tbR' + who); }, 760);
          later(c, function () { tbSet(c, 'tbS' + who); }, 1450);
        } else { e.classList.remove('deal'); e.style.transition = 'opacity .25s'; e.style.opacity = 0; }
      }
      // экран 08: форматы залетают в пустые ячейки «Скоро в мастерской»
      var GEO = {}, SX = [24, 99, 174, 249, 324], SY = [508, 582, 656];
      function cellsDo(c, on) {
        var cl = c.scr.querySelector('.hq-cells'), box = c.el.querySelector('.hcin');
        if (!on) { box.innerHTML = ''; cl.querySelectorAll('i').forEach(function (q) { q.classList.remove('off'); }); return; }
        var u = (GEO.pw - 2 * GEO.bz) / 390, ox = (GEO.cw - GEO.pw) / 2 + GEO.bz, oy = GEO.bz, sz = 42 * u, cells = cl.querySelectorAll('i');
        var seed = 11, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        box.innerHTML = '';
        for (var k = 0; k < 15; k++) (function (k) {
          var tx = ox + SX[k % 5] * u, ty = oy + SY[Math.floor(k / 5)] * u;
          var ang = (k / 15) * Math.PI * 2 + rnd() * .6, R = GEO.pw * (1.05 + rnd() * .4);
          var sx = ox + 195 * u + Math.cos(ang) * R * 1.1 - sz / 2, sy = oy + 600 * u + Math.sin(ang) * R * .9 - sz / 2;
          var f = document.createElement('i'); f.style.width = f.style.height = sz.toFixed(1) + 'px'; f.style.backgroundPosition = (k * 100 / 14).toFixed(3) + '% 0'; box.appendChild(f);
          var rot = (rnd() - .5) * 60, t0 = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) scale(1.3) rotate(' + rot.toFixed(0) + 'deg)', t1 = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px)';
          f.style.transform = t0; f.style.opacity = 0;
          later(c, function () {
            if (!f.animate) { f.style.transform = t1; f.style.opacity = 1; cells[k].classList.add('off'); return; }
            f.animate([{ transform: t0, opacity: 0 }, { transform: t0, opacity: 1, offset: .12 }, { transform: t1 + ' scale(1.14)', opacity: 1, offset: .72 }, { transform: t1 + ' scale(.94)', offset: .86 }, { transform: t1 + ' scale(1)', opacity: 1 }],
              { duration: 620, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' });
            later(c, function () { cells[k].classList.add('off'); }, 470);
            later(c, function () { f.style.transition = 'opacity .3s'; f.getAnimations().forEach(function (an) { an.commitStyles && an.commitStyles(); an.cancel(); }); f.style.opacity = 0; }, 900);
          }, k * 110);
        })(k);
      }
      function step(c, i) {
        if (!c.run) return;
        var s = c.d.s; if (!s.length) return;
        if (i >= s.length) i = 0;
        var x = s[i], w = 0;
        if (x[0] === 'wait') w = x[1];
        else if (x[0] === 'tap') { tap(c, x[1], x[2]); w = 380; }
        else if (x[0] === 'strip') { stripTo(c, x[1], x[2]); w = x[2]; }
        else if (x[0] === 'ach') { c.scr.querySelector('.hcov.hq-ach').classList.toggle('in', !!x[1]); w = 450; }
        else if (x[0] === 'card') { cardDo(c, x[1], x[2], x[3]); w = x[1] === 'deal' ? 950 : x[1] === 'swipe' ? 1550 : 0; }
        else if (x[0] === 'pk') { c.scr.querySelector('.hq-pk').classList.toggle('in', !!x[1]); w = 0; }
        else if (x[0] === 'load') { c.scr.querySelector('.hq-ld').classList.toggle('in', !!x[1]); w = 0; }
        else if (x[0] === 'tb') { tbSet(c, 0); w = 0; }
        else if (x[0] === 'cells') { cellsDo(c, x[1]); w = 0; }
        else { go(c, x[0], x[1], x[2]); w = x[1] === 'up' ? 520 : x[1] === 'down' ? 480 : x[1] === 'zfly' ? 1000 : 560; }
        later(c, function () { step(c, i + 1); }, w);
      }
      function reset(c) {
        c.tm.forEach(clearTimeout); c.tm = []; c.k = c.d.f0;
        if (c.d.strip) { var s = c.scr.querySelector('.hcsi'); s.style.transition = 'none'; s.style.transform = 'none'; }
        else { c.scr.querySelectorAll('.hl').forEach(function (l, j) { if (j) l.remove(); else { l.className = 'hl'; l.removeAttribute('style'); l.style.backgroundPosition = pos(c.d.f0); } }); var m = c.scr.querySelector('.hmk'); m.innerHTML = marks(c.d.m && c.d.m[c.d.f0]); }
        c.scr.querySelectorAll('.hcov.hq-ach').forEach(function (e) { e.classList.remove('in'); });
        c.scr.querySelectorAll('.hcov.hq-card').forEach(function (e) { e.classList.remove('deal'); e.removeAttribute('style'); });
        var pk = c.scr.querySelector('.hq-pk'); if (pk) pk.classList.add('in');
        c.scr.querySelectorAll('.hq-ld, .hq-tb, .hq-dt i').forEach(function (e) { e.classList.remove('in'); });
        c.scr.querySelectorAll('.hctz').forEach(function (e) { e.remove(); });
        if (c.d.cells) cellsDo(c, 0);
      }
      function play(c, on) {
        if (on === !!c.run) return;
        c.run = on ? 1 : 0; c.el.classList.toggle('on', on);
        if (on) { var m = c.scr.querySelector('.hmk'); if (m) m.classList.add('in'); later(c, function () { step(c, 0); }, 250); } else reset(c);
      }

      // ---- раскладка и прокрутка ----
      var gap = 300, cur = 0, tgt = 0, run = false, last = -1;
      function size() {
        var vw = innerWidth, vh = innerHeight, mob = vw < 900, barH = 52;
        var capH = mob ? 150 : 150, gp = mob ? 16 : 22;
        var ph = Math.max(300, Math.min(vh - barH - capH - gp - 24, mob ? (vw * .74) * 844 / 390 : 860));
        var bz = Math.max(6, ph * .013), pw = (ph - 2 * bz) * 390 / 844 + 2 * bz;
        var tw0 = Math.min(mob ? vw - 36 : 440, 460), cw;
        var top = Math.max(10, (vh - barH - (ph + gp + capH)) / 2 + 4);
        gap = mob ? pw * 1.08 : Math.max(pw * 1.3, Math.min(vw * .28, pw * 1.65));
        var tw = Math.min(tw0, gap * (mob ? .9 : .94)); cw = Math.max(pw, tw);
        var st = S.style; st.setProperty('--pw', pw + 'px'); st.setProperty('--ph', ph + 'px'); st.setProperty('--bz', bz + 'px');
        st.setProperty('--cw', cw + 'px'); st.setProperty('--tw', tw + 'px'); st.setProperty('--top', top + 'px'); st.setProperty('--gap', gp + 'px');
        GEO = { pw: pw, ph: ph, bz: bz, cw: cw }; layFly(pw, ph, cw, tw, top, capH, vw, vh, barH, mob);
        last = -1; draw();
      }
      function prog() {
        var r = T.getBoundingClientRect(), len = T.offsetHeight - innerHeight;
        var t = Math.min(1, Math.max(0, -r.top / Math.max(1, len))) * (N - 1 + .5) - .25;
        t = Math.min(N - 1, Math.max(0, t));
        var k = Math.floor(t), f = t - k, e = Math.min(1, Math.max(0, (f - .3) / .4));
        e = e * e * (3 - 2 * e);
        return Math.min(N - 1, k + e);
      }
      var vis = false;
      function draw() {
        var p = cur;
        C.forEach(function (c, i) {
          var d = i - p, a = Math.abs(d), ac = Math.min(a, 2.4);
          var sc = 1 - Math.min(a, 2) * .17, x = d * gap, ry = Math.max(-1, Math.min(1, d)) * -16;
          c.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (ac * 18).toFixed(1) + 'px,' + (-ac * 120).toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
          c.el.style.opacity = a > 2.6 ? 0 : (1 - Math.min(a, 2) * .34).toFixed(3);
          c.el.style.filter = a < .02 ? 'none' : 'blur(' + Math.min(Math.max(0, a - .25) * 4.2, 5).toFixed(2) + 'px) saturate(' + (1 - Math.min(a, 1) * .45).toFixed(2) + ')';
          c.el.style.zIndex = 100 - Math.round(a * 10);
          c.img.style.transform = 'translate3d(' + (Math.max(-1, Math.min(1, d)) * -3.2).toFixed(2) + '%,0,0) scale(' + (1 + Math.min(a, 1) * .08).toFixed(3) + ')';
          c.cap.style.transform = 'translate3d(' + (Math.max(-1.5, Math.min(1.5, d)) * gap * .1).toFixed(1) + 'px,0,0)';
          c.cap.style.opacity = Math.max(.55, 1 - a * .45).toFixed(3);
          if (c.fl) { c.fl.style.opacity = Math.max(0, 1 - a * 1.6).toFixed(3); c.fl.style.setProperty('--px', (d * gap * .5).toFixed(1) + 'px'); }
          play(c, vis && a < .12);
        });
        bars.forEach(function (b, i) { b.style.setProperty('--f', Math.max(0, Math.min(1, p - i + 1)).toFixed(3)); });
        var n = Math.round(p) + 1; if (n !== last) { num.textContent = (n < 10 ? '0' : '') + n; last = n; }
      }
      var lt = 0;
      function tick(now) { var dt = lt ? Math.min(100, now - lt) : 16; lt = now; var dlt = tgt - cur; cur += dlt * (1 - Math.exp(-dt / 110)); if (Math.abs(dlt) < .0005) { cur = tgt; run = false; lt = 0; draw(); return; } draw(); requestAnimationFrame(tick); }
      function onScroll() { var r = T.getBoundingClientRect(); vis = r.top < innerHeight * .5 && r.bottom > innerHeight * .5; tgt = prog(); if (!run) { run = true; requestAnimationFrame(tick); } }
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', size);
      onScroll(); cur = tgt; size();
    })();
