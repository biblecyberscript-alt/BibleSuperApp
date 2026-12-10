# Точечные замены в файле: py -3.11 work/patch.py <файл> <пары.json>  (пары: [[старое, новое], ...])
import json, pathlib, sys
p = pathlib.Path(sys.argv[1]); s = p.read_text(encoding='utf8')
pairs = json.loads(pathlib.Path(sys.argv[2]).read_text(encoding='utf8'))
bad = 0
for a, b in pairs:
    n = s.count(a)
    if n != 1:
        print('MISS', n, a[:90]); bad += 1; continue
    s = s.replace(a, b)
p.write_text(s, encoding='utf8')
print('ok', len(pairs) - bad, '/', len(pairs))
