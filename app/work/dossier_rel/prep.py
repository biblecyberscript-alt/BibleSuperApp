# Задание Codex: связи персонажей → категория, глагол, стих. Запуск: py -3.11 work/dossier_rel/prep.py
import json, pathlib, collections
ROOT = pathlib.Path(__file__).resolve().parents[2]; W = ROOT / 'work' / 'dossier_rel'
d = json.load(open(r'C:/Users/Samuil843/Documents/ChatGPT/Прототип BSA/outputs/BSA-characters-export/characters.json', encoding='utf-8'))
A = {c['id']: c for c in d['entries'] + d['relatedCharacters']}
tax = {t['id']: t['labels']['ru'] for t in d['taxonomy']['tags']}
GROUPS = {'angels-tomb', 'blind-parents', 'greeks', 'jesus-brothers', 'others-crucified', 'unnamed-disciples', 'mother-sister', 'other-baptist-disciple'}
ru = lambda c, f: ((c.get('localized') or {}).get('ru') or {}).get(f)
def person(cid):
    c = A[cid]
    return {'id': cid, 'ru': ru(c, 'name') or c['name'], 'role': c.get('role') or '', 'tags': [tax.get(t['tagId'], '') for t in c.get('tagAssignments', [])],
            'about': (ru(c, 'overview') or c.get('summary') or '')[:220]}
pairs = collections.OrderedDict()
for c in A.values():
    for r in c.get('relations', []):
        t = r['targetId']
        if t not in A or c['id'] in GROUPS or t in GROUPS or t == c['id']: continue
        k = tuple(sorted((c['id'], t)))
        pairs.setdefault(k, {}).setdefault(c['id'], {'cat': r['category'], 'label': ru(r, 'label') or r.get('label') or '',
                                                     'refs': [x['label'] for x in r.get('references', [])]})
items = []
for (a, b), side in pairs.items():
    refs = sorted({x for s in side.values() for x in s['refs']})
    for h, o in ((a, b), (b, a)):
        s = side.get(h) or {}
        items.append({'i': len(items), 'hero': h, 'other': o, 'exportCat': (s or next(iter(side.values())))['cat'], 'exportLabel': s.get('label', ''), 'refs': refs})
people = {k: person(k) for k in {x for it in items for x in (it['hero'], it['other'])}}
# части по ~150, обе стороны пары в одной части
N = 6; size = -(-len(items) // N)
for n in range(N):
    part = items[n * size:(n + 1) * size]
    for it in part: it['i_global'] = it['i']
    json.dump({'people': {k: people[k] for k in {x for it in part for x in (it['hero'], it['other'])}}, 'items': part},
              open(W / 'in' / f'p{n}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({k: person(k) for k in A if k not in GROUPS}, open(W / 'in' / 'stature.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('pairs', len(pairs), 'items', len(items), 'chunk', size)
