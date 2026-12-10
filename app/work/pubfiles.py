# Список файлов для публикации прототипа в артефакт.
# Запуск: py -3.11 work/pubfiles.py [файл со списком путей] [доп. пути...] → JSON карты files (путь в артефакте → файл на диске).
# Без аргументов берёт весь список публикации app/publish.txt. Путь с «-» впереди — удалить файл из артефакта.
# Файлы берутся прямо из папки app/ репозитория (раньше — из копии в Obsidian).
import json, sys, os
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(A, 'publish.txt')
paths = open(lst, encoding='utf-8').read().split() + sys.argv[2:]
out = {}
for p in paths:
    if p.startswith('-'): out[p[1:]] = None
    else: out[p] = os.path.join(A, *p.split('/'))
print(json.dumps(out, ensure_ascii=False))
