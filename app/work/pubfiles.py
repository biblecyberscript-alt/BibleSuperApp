# Список файлов для публикации прототипа: py -3.11 work/pubfiles.py <файл со списком путей> [доп. пути...] → JSON карты files
import json, sys, os
A = r'C:\Users\Samuil843\Documents\Obsidian\BSAproject\.bsa-ui\app'
paths = open(sys.argv[1], encoding='utf-8').read().split() + sys.argv[2:]
out = {}
for p in paths:
    if p.startswith('-'): out[p[1:]] = None
    else: out[p] = os.path.join(A, *p.split('/'))
print(json.dumps(out, ensure_ascii=False))
