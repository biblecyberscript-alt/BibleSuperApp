# Соответствие персонажей прототипа (data/characters-v2.js) узлам родословия (bible-tree-v1.json) -> crosswalk.json
# Запуск: py -3.11 -X utf8 crosswalk.py  (из папки genealogy). data/* только читается.
import json, os, re, collections
D = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(D, '..', 'data', 'characters-v2.js'), encoding='utf8').read()
CH = json.loads(src[src.index('{'):src.rindex('}') + 1])
T = json.load(open(os.path.join(D, 'bible-tree-v1.json'), encoding='utf8'))
N = {n['k']: n for n in T['nodes']}
norm = lambda s: re.sub(r'\s*\(.*?\)|,.*$', '', s).strip().lower().replace('ё', 'е')
stem = lambda s: re.sub(r'[ауяоеиыйьюэ]+$', '', norm(s))
by = collections.defaultdict(set)
for k, n in N.items():
    for f in [n['ru']] + n['alt']: by[stem(f)].add(k)
fam = collections.defaultdict(set)
for a, b, *_ in T['parent']: fam[a].add(b); fam[b].add(a)
for a, b in T['spouse']: fam[a].add(b); fam[b].add(a)
# английское имя из ключа прототипа помогает, когда русские формы расходятся
EN = lambda key: key.split('-')[0]
out, low, none = {}, [], []
for key, c in CH.items():
    cand = set(by.get(stem(c['n']), set()))
    cand |= {k for k, n in N.items() if n['en'].lower().split(' ')[0] == EN(key)}
    if not cand: none.append(f"{key} ({c['n']})"); continue
    rel_names = {stem(CH[r[0]]['n']) for r in c.get('rel', []) if r[0] in CH and r[1] == 'family'}
    W = lambda t: {re.sub(r'[ауяоеиыйьюэ]+$', '', w)[:6] for w in re.findall(r'[а-яё]{4,}', t.lower())}
    cw = W(c['n'] + ' ' + c.get('r', '') + ' ' + c.get('o', ''))
    def score(k):
        names = {stem(N[x]['ru']) for x in fam[k]} | {stem(a) for x in fam[k] for a in N[x]['alt']}
        return (len(rel_names & names), len(cw & W(N[k]['hint'] + ' ' + ' '.join(N[k]['alt']))), stem(N[k]['ru']) == stem(c['n']), N[k]['n'])
    best = max(cand, key=score); sc = score(best)
    conf = 'high' if sc[0] >= 1 or sc[1] >= 2 or (len(cand) == 1 and sc[2]) else 'low'
    out[key] = {'tree': best, 'ru_app': c['n'], 'ru_tree': N[best]['ru'], 'conf': conf, 'shared_kin': sc[0]}
    if conf == 'low': low.append(f"{key} ({c['n']}) → {best} ({N[best]['ru']}, {N[best]['hint']}) из {len(cand)}")
json.dump(out, open(os.path.join(D, 'crosswalk.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
diff = [f"{k}: {v['ru_app']} ≠ {v['ru_tree']}" for k, v in out.items() if v['conf'] == 'high' and norm(v['ru_app']) != norm(v['ru_tree'])]
open(os.path.join(D, 'crosswalk-report.md'), 'w', encoding='utf8').write(
    f"# Соответствие персонажей прототипа и родословия\n\nВсего в прототипе {len(CH)}; сопоставлено уверенно {len(out) - len(low)}, неуверенно {len(low)}, не найдено {len(none)}.\n\n"
    f"## Имена расходятся (уверенные пары) · {len(diff)}\n" + '\n'.join('- ' + x for x in diff) +
    f"\n\n## Неуверенно · {len(low)}\n" + '\n'.join('- ' + x for x in low) + f"\n\n## Нет в родословии · {len(none)}\n" + '\n'.join('- ' + x for x in none) + '\n')
print('прототип', len(CH), 'уверенно', len(out) - len(low), 'неуверенно', len(low), 'нет', len(none), 'имена расходятся', len(diff))
