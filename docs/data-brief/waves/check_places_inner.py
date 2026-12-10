"""Проверка places_inner.json: стихи существуют, цитаты дословные, ссылки событий в своём диапазоне.
Запуск: py -3.11 check_places_inner.py [файл]"""
import json, re, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
here = __file__.rsplit('\\', 1)[0].rsplit('/', 1)[0]
f = sys.argv[1] if len(sys.argv) > 1 else here + '/places_inner.json'
V = {}
for line in open(here + '/_input_john.txt', encoding='utf8'):
    k, t = line.rstrip('\n').split('\t', 1); V[k] = t
E = json.load(open(here + '/_input_entities.json', encoding='utf8'))
D = json.load(open(f, encoding='utf8'))
norm = lambda s: re.sub(r'[^\wа-яё ]', '', s.lower().replace('ё', 'е'))
norm2 = lambda s: re.sub(r'\s+', ' ', norm(s)).strip()
def key(r):
    b, c, v = r.split('.'); return (int(c), int(v))
def inrange(ref, rng):
    a = rng.split('-'); s = key(a[0])
    if len(a) == 1: e = s
    else:
        p = a[1].split('.'); e = (int(p[0]), int(p[1])) if len(p) == 2 else (s[0], int(p[0]))
    return s <= key(ref) <= e
errs, warn = [], []
ids = set(E['places']) | {x['id'] for x in D['inner']}
for x in D['inner']:
    if x['parent'] not in ids: errs.append(f"{x['id']}: parent {x['parent']} нет")
    for r in [x['firstRef']] + x.get('refs', []):
        if r not in V: errs.append(f"{x['id']}: стиха {r} нет")
    if x['firstRef'] in V and norm2(x['quote']) not in norm2(V[x['firstRef']]):
        errs.append(f"{x['id']}: цитата не дословна в {x['firstRef']}: «{x['quote']}»")
    if x['certainty'] not in ('точно', 'предположительно', 'по преданию'): errs.append(f"{x['id']}: certainty")
    if x['id'] in E['places'] and E['places'][x['id']]['name'] != x['name']: warn.append(f"{x['id']}: имя «{x['name']}» ≠ «{E['places'][x['id']]['name']}»")
evs = {e['id']: e for e in E['events']}
got = {x['event'] for x in D['events']}
for m in set(evs) - got: errs.append(f"нет записи события {m}")
bound = 0
for x in D['events']:
    if not x.get('innerPlace'): continue
    bound += 1; e = evs.get(x['event'])
    if x['innerPlace'] not in ids: errs.append(f"{x['event']}: innerPlace {x['innerPlace']} нет")
    if x['ref'] not in V: errs.append(f"{x['event']}: стиха {x['ref']} нет"); continue
    if e and not inrange(x['ref'], e['ref']):
        warn.append(f"{x['event']}: {x['ref']} вне диапазона {e['ref']}")
    if norm2(x['quote']) not in norm2(V[x['ref']]): errs.append(f"{x['event']}: цитата не дословна в {x['ref']}: «{x['quote']}»")
print(f"мест внутри: {len(D['inner'])} (новых {len(ids) - len(E['places'])}), событий с местом внутри: {bound} из {len(evs)}")
print('ОШИБКИ:', len(errs)); [print(' -', e) for e in errs]
print('ЗАМЕЧАНИЯ:', len(warn)); [print(' -', w) for w in warn]
