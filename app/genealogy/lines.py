# Линии родословия Иисуса строго по тексту: Мф 1:1–16 и Лк 3:23–38 (+ Быт 5, 11 для начала линии Матфея) -> lines.json
import json, collections
t = json.load(open('bible-tree-v1.json', encoding='utf8')); N = {n['k']: n for n in t['nodes']}
P = collections.defaultdict(list)
for e in t['parent']: P[e['c']].append(e)
def up(x, via=None):
    l = [x]
    while True:
        fs = [e['p'] for e in P[x] if e['kind'] == 'f']
        if via and x in via: fs = [via[x]]
        if not fs: return l
        x = fs[0]; l.append(x)
ru = lambda k: N[k]['ru']
by = lambda name, cand: [k for k in cand if ru(k) == name]
data = list(reversed(up('jesus_905')))            # по данным: Адам → … → Иисус (через Иосифа)
key = {}
for k in data: key.setdefault(ru(k), k)
# Матфей: опущены Охозия, Иоас, Амасия, Иоаким; после Иехонии — Салафиил (Мф 1:12), не Федаия; до Авраама — Быт 5, 11 (без второго Каинана)
sal = [k for k in N if ru(k) == 'Салафиил' and any(e['c'] in N and ru(e['c']) == 'Зоровавель' for e in t['parent'] if e['p'] == k)][0]
skip_mt = {'Охозия', 'Иоас', 'Амасия', 'Иоаким', 'Федаия'}
mt = []
for i, k in enumerate(data):
    if ru(k) in skip_mt: continue
    if ru(k) == 'Каинан' and mt and ru(mt[-1]) == 'Арфаксад': continue   # Каинан II — только Лк 3:36
    mt.append(k)
    if ru(k) == 'Иехония': mt.append(sal)
lk = list(reversed(up('mary_1938')))               # Лк 3 через Марию (по толкованию: Илий — отец Марии)
def seg(line, a, b):
    i = [ru(k) for k in line].index(a); j = [ru(k) for k in line].index(b); return line[i:j + 1]
out = {'mt': {'ref': 'Мф 1:1–16; до Авраама — Быт 5, 11', 'keys': mt}, 'lk': {'ref': 'Лк 3:23–38', 'keys': lk + ['jesus_905'], 'note': 'Лк 3:23 «как думали, Сын Иосифов, Илиев»; Илий — отец Марии по толкованию'},
       'disputed': [{'child': 'Зоровавель', 'a': 'Салафиил · Мф 1:12, Езд 3:2', 'b': 'Федаия · 1 Пар 3:19'}]}
json.dump(out, open('lines.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
for m in ('mt', 'lk'):
    L = out[m]['keys']; print(m, len(L), ' '.join(ru(k) for k in L))
print('Мф Авраам→Давид', len(seg(mt, 'Авраам', 'Давид')), 'Соломон→Иехония', len(seg(mt, 'Соломон', 'Иехония')), 'Салафиил→Иисус', len(seg(mt, 'Салафиил', 'Иисус Христос')))
