#!/usr/bin/env python3
"""Разрезает большие файлы интерфейса на части и склеивает обратно.

Зачем: core/app-v3.js (~380 КБ) и core/app-v3.css (~160 КБ) слишком большие,
чтобы каждый раз читать их целиком. Части лежат рядом, в папках
core/app-v3.js.parts/ и core/app-v3.css.parts/. Правим нужную часть, потом
склеиваем — получается тот же файл байт в байт (порядок частей = порядок в файле).

Команды (запускать из папки app/ или передать путь к ней через --app):
  python bsa_parts.py split   — большой файл → части (перезаписывает части)
  python bsa_parts.py join    — части → большой файл (перезаписывает файл)
  python bsa_parts.py check   — проверить, что части и файл совпадают

Части сами по себе — не самостоятельный JS: весь app-v3.js — одна функция
(function () { ... })(), её начало в первой части, конец — в последней.
Поэтому в index.html по-прежнему подключается только склеенный файл.
"""
import argparse, os, sys

# (файл части, кусок строки-заголовка, с которой часть начинается)
LAYOUT = {
    'core/app-v3.js': [
        ('00-host-state-icons.js', None),
        ('01-formats-bridge.js', '/* ---------- Форматы: данные для интерфейса'),
        ('02-cover-reader.js', '/* ---------- Обложка главы'),
        ('03-sources.js', '/* ---------- Источники: кнопки под фактом'),
        ('03-question-sheets-bible.js', '/* ---------- Вопрос → ответ'),
        ('04-viewer.js', '/* ---------- Полная иллюстрация'),
        ('04-home.js', '/* ---------- Главная ---------- */'),
        ('05-workshop-onboarding.js', '/* ---------- Мастерская: каталог'),
        ('07-profile-pages.js', '/* ---------- Профиль'),
        ('08-fact-card.js', '/* ---------- Карточка факта'),
        ('08-person-card.js', '/* ---------- Карточка персонажа v2'),
        ('09-game-screen.js', '/* ---------- «Слон в претории»'),
        ('10-place-card.js', '/* ---------- Карточка места'),
        ('11-guide.js', '/* ---------- Путеводитель (bsa.research)'),
        ('12-misc-events-start.js', '/* ---------- Путеводитель ---------- */'),
    ],
    'core/app-v3.css': [
        ('00-base-reader-sheets.css', None),
        ('01-home-workshop-pages.css', '/* ---------- Главная ---------- */'),
        ('02-light-theme.css', '/* ---------- Светлая тема'),
        ('04-fact-card.css', '/* ---------- Карточка факта'),
        ('04-person-card.css', '/* ---------- Карточка персонажа v2'),
        ('05-guide.css', '/* ---------- Путеводитель (bsa.research)'),
        ('06-place-card.css', '/* ---------- Карточка места'),
        ('07-core-v2-brief.css', '/* ---------- Бриф ядра v2'),
        ('08-game-screen.css', '/* ---------- «Слон в претории»'),
        ('09-ux-waves.css', '/* ---------- UX-волна 5'),
        ('10-premium.css', '/* ---------- Премиальная доводка'),
        ('11-motion.css', '/* ---------- Движение'),
    ],
}

def cuts(data, layout, name):
    pos = [0]
    for part, marker in layout[1:]:
        m = marker.encode('utf-8')
        i = data.find(m, pos[-1])
        if i < 0:
            sys.exit(f'{name}: не найден заголовок части {part!r}: {marker!r}')
        while i > 0 and data[i - 1:i] not in (b'\n',):
            i -= 1  # к началу строки (с отступом)
        pos.append(i)
    pos.append(len(data))
    return [data[pos[k]:pos[k + 1]] for k in range(len(layout))]

def main():
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')  # консоль Windows (cp1251) падает на «→»
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['split', 'join', 'check'])
    ap.add_argument('--app', default='.', help='папка app/ (где лежат core/, data/, formats/)')
    a = ap.parse_args()
    bad = 0
    for rel, layout in LAYOUT.items():
        big = os.path.join(a.app, rel)
        pdir = big + '.parts'
        if a.cmd == 'split':
            data = open(big, 'rb').read()
            os.makedirs(pdir, exist_ok=True)
            for (part, _), chunk in zip(layout, cuts(data, layout, rel)):
                open(os.path.join(pdir, part), 'wb').write(chunk)
            print(f'{rel}: {len(layout)} частей → {pdir}')
        else:
            joined = b''.join(open(os.path.join(pdir, p), 'rb').read() for p, _ in layout)
            if a.cmd == 'join':
                open(big, 'wb').write(joined)
                print(f'{rel}: склеен из {len(layout)} частей, {len(joined)} байт')
            else:
                same = os.path.exists(big) and open(big, 'rb').read() == joined
                print(f'{rel}: ' + ('OK, части = файл' if same else 'РАЗНИЦА — запусти join (правили части) или split (правили файл)'))
                bad |= not same
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
