# Проверка фактов о местах: py -3.11 work/check_place_facts.py [путь к json]
import json, re, sys, xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'formats/research/guide/place_facts/out/reviewed.json'
facts = json.loads(src.read_text(encoding='utf-8'))
ents = (root / 'data/entities-v3.js').read_text(encoding='utf-8')
places = set(re.findall(r'"(place:[\w-]+)": \{\s*"type": "place"', ents))
bible = {}
for b in ET.parse(root / 'genealogy/src/rus-synodal.zefania.xml').getroot().iter('BIBLEBOOK'):
    for ch in b.iter('CHAPTER'):
        for v in ch.iter('VERS'):
            bible[(int(b.get('bnumber')), int(ch.get('cnumber')), int(v.get('vnumber')))] = ''.join(v.itertext()).strip()
john_js = (root / 'data/john-v1.js').read_text(encoding='utf-8')
john = json.loads(john_js[john_js.index('{'):john_js.rindex('}') + 1])
for c in john['chapters']:
    for i, v in enumerate(c['verses']):
        bible[(43, c['n'], i + 1)] = v['t']  # Ин — как в прототипе
ABBR = {'Быт': 1, 'Исх': 2, 'Лев': 3, 'Чис': 4, 'Числ': 4, 'Втор': 5, 'Нав': 6, 'Суд': 7, 'Руфь': 8, '1 Цар': 9, '2 Цар': 10,
        '3 Цар': 11, '4 Цар': 12, '1 Пар': 13, '2 Пар': 14, 'Езд': 15, 'Ездр': 15, 'Неем': 16, 'Пс': 19, 'Ис': 23, 'Иер': 24,
        'Иез': 26, 'Дан': 27, 'Ос': 28, 'Иоил': 29, 'Ам': 30, 'Мих': 33, 'Зах': 38, 'Мал': 39, 'Мф': 40, 'Мк': 41, 'Лк': 42,
        'Ин': 43, 'Деян': 44, 'Иак': 45, '1 Пет': 46, 'Евр': 58, 'Откр': 66}
norm = lambda t: re.sub(r'\s+', ' ', t).strip()
err, warn = [], []
ids = Counter(f.get('factId') for f in facts)
for f in facts:
    fid = f.get('factId', '?')
    if ids[fid] > 1: err.append(f'{fid}: повтор factId')
    if f.get('about') not in places: err.append(f'{fid}: about {f.get("about")}')
    if f.get('cat') not in ('power', 'faith', 'life', 'nature'): err.append(f'{fid}: cat {f.get("cat")}')
    if len(f.get('title', '')) > 40: err.append(f'{fid}: title {len(f["title"])}')
    if not f.get('short') or len(f['short']) > 220: err.append(f'{fid}: short {len(f.get("short", ""))}')
    if re.search(r'Палестин|\bстран[аеуы]\b', f.get('short', '')): warn.append(f'{fid}: «страна/Палестина»')
    if f.get('src') == 'scripture':
        v = f.get('verse') or {}
        key = (v.get('book'), v.get('c'), v.get('v'))
        if key not in bible: err.append(f'{fid}: нет стиха {key}'); continue
        if norm(f.get('quote', '')) not in norm(bible[key]): err.append(f'{fid}: цитата не дословна {f.get("ref")}: «{f.get("quote")}»')
        m = re.match(r'^(\d\s)?([А-ЯЁ][а-яё]+)\.?\s(\d+):(\d+)', f.get('ref', ''))
        if not m: err.append(f'{fid}: ref {f.get("ref")}')
        else:
            book = ABBR.get((m.group(1) or '') + m.group(2))
            if book is None: warn.append(f'{fid}: неизвестная книга в ref {f["ref"]}')
            elif (book, int(m.group(3)), int(m.group(4))) != key: err.append(f'{fid}: ref {f["ref"]} ≠ verse {key}')
    elif f.get('src') == 'history':
        if not f.get('source') or len(f['source']) < 8: err.append(f'{fid}: нет источника')
    else: err.append(f'{fid}: src {f.get("src")}')
per = Counter(f.get('about') for f in facts)
for p in sorted(places):
    if per[p] < 2: err.append(f'{p}: фактов {per[p]}')
print(f'Мест: {len(per)} из {len(places)}; фактов: {len(facts)}; scripture {sum(f.get("src") == "scripture" for f in facts)}, history {sum(f.get("src") == "history" for f in facts)}')
print('По категориям:', dict(Counter(f.get('cat') for f in facts)))
for w in warn: print('?', w)
for e in err: print('✗', e)
print('Итог:', 'ошибок нет' if not err else f'ошибок {len(err)}')
sys.exit(1 if err else 0)
