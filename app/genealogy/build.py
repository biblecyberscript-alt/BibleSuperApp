# Сборка родословия: work/people_min.json + work/names/*.json -> bible-tree-v1.json + check-report.md
# Запуск: py -3.11 -X utf8 build.py  (из папки genealogy)
import json, glob, os, re, collections
D = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(D, 'work', 'people_min.json'), encoding='utf8'))
N = {}
for f in sorted(glob.glob(os.path.join(D, 'work', 'names', '*.json'))):
    for r in json.load(open(f, encoding='utf8')): N[r['id']] = r

OV = json.load(open(os.path.join(D, 'overrides.json'), encoding='utf8'))
DROP = set(OV['drop'])
P = [p for p in P if p['id'] not in DROP]
for p in P:
    for k in ('father', 'mother', 'partners', 'children', 'siblings'): p[k] = [x for x in p[k] if x not in DROP]
    if p['id'] in OV['gender']: p['g'] = OV['gender'][p['id']]
SRC = {x['id']: x['fields'] for x in json.load(open(os.path.join(D, 'src', 'people.json'), encoding='utf8'))}
VREF = {v['id']: v['fields']['osisRef'] for v in json.load(open(os.path.join(D, 'src', 'verses.json'), encoding='utf8'))}
ids = {p['id']: p for p in P}
key = {p['id']: p['key'] for p in P}
rep, nodes, par, sp = [], [], [], set()
stem = lambda s: re.sub(r'[ауяоеиыйьюэё]+$', '', s.lower())[:5]
import xml.etree.ElementTree as ET
OSIS = ['Gen','Exod','Lev','Num','Deut','Josh','Judg','Ruth','1Sam','2Sam','1Kgs','2Kgs','1Chr','2Chr','Ezra','Neh','Esth','Job','Ps','Prov','Eccl','Song','Isa','Jer','Lam','Ezek','Dan','Hos','Joel','Amos','Obad','Jonah','Mic','Nah','Hab','Zeph','Hag','Zech','Mal','Matt','Mark','Luke','John','Acts','Rom','1Cor','2Cor','Gal','Eph','Phil','Col','1Thess','2Thess','1Tim','2Tim','Titus','Phlm','Heb','Jas','1Pet','2Pet','1John','2John','3John','Jude','Rev']
CH, RV = {}, {}
for b in ET.parse(os.path.join(D, 'src', 'rus-synodal.zefania.xml')).getroot().iter('BIBLEBOOK'):
    o = OSIS[int(b.get('bnumber')) - 1]
    for c in b.iter('CHAPTER'):
        CH[(o, int(c.get('cnumber')))] = ' '.join(''.join(v.itertext()) for v in c.iter('VERS')).lower()
        for v in c.iter('VERS'): RV[f"{o}.{c.get('cnumber')}.{v.get('vnumber')}"] = ''.join(v.itertext()).lower()
def near(ref):
    b, c, _ = ref.rsplit('.', 2); c = int(c)
    return ' '.join(CH.get((b, x), '') for x in (c - 1, c, c + 1))
def own(pid):
    # синодальный текст собственных стихов человека (±2 стиха на сдвиг нумерации)
    out = []
    for vid in (SRC[pid].get('verses') or []):
        r = VREF.get(vid)
        if not r: continue
        b, c, v = r.rsplit('.', 2)
        out += [RV.get(f'{b}.{c}.{int(v)+d}', '') for d in (-2, -1, 0, 1, 2)]
    return ' '.join(out)
SOFT = {('joseph_1715', 'jesus_905'): 'назван отцом (Лк 3:23)', ('heli_1484', 'mary_1938'): 'по толкованию: родословие Луки через Марию'}
miss = 0
for p in P:
    n = N.get(p['id'])
    if not n: miss += 1; continue
    ru = n['ru'].strip()
    forms = [ru] + [a for a in n.get('alt', []) if a and a != ru]
    T = own(p['id']); ST = {f: stem(f) for f in forms}
    raw = lambda w: T.count(ST[w]) if len(ST[w]) >= 3 else 0
    # «Сара» не должна засчитывать «Сарра»: вычитаем совпадения более длинных основ с тем же началом
    cnt = lambda w: raw(w) - sum(raw(o) for o in forms if ST[o] != ST[w] and ST[o].startswith(ST[w]))
    best = max(forms, key=cnt)
    if cnt(best) > cnt(ru) and best != ru: n['alt'] = [f for f in forms if f != best]; ru = best
    # проверка: основа имени встречается в синодальном тексте стихов
    text = ' '.join(near(r) for r in p['refs'][:3])
    seen = any(stem(w) and stem(w) in text for w in [ru] + n.get('alt', []))
    if not n.get('ok') or not seen:
        rep.append(f"- {p['en']} → **{ru}** ({', '.join(x['ref'] for x in p['probe'])}) {'' if seen else '· имя не найдено в стихе'} {n.get('note','')}")
    nodes.append({'k': p['key'], 'ru': ru, 'en': p['en'], 'g': p['g'], 'hint': n.get('hint', ''), 'alt': n.get('alt', []),
                  'ref': p['refs'][0] if p['refs'] else '', 'n': p['n']})
    for f in p['father']:
        if not key[f].startswith('god_'): par.append([key[f], p['key'], 'f'])
    for m in p['mother']: par.append([key[m], p['key'], 'm'])
    for s in p['partners']: sp.add(tuple(sorted([p['key'], key[s]])))
# дети, у которых родитель записан только со стороны родителя
have = {(a, b) for a, b, _ in par}
for p in P:
    for c in p['children']:
        if (p['key'], key[c]) not in have and not p['key'].startswith('god_'):
            par.append([p['key'], key[c], 'f' if p['g'] == 'm' else 'm']); have.add((p['key'], key[c]))
# сверка связей по стихам (Codex, work/edges_out): confirmed / inferred / doubtful / wrong
CHK = {}
for i in range(6):
    fe, fo = os.path.join(D, 'work', 'edges', f'e{i}.json'), os.path.join(D, 'work', 'edges_out', f'e{i}.json')
    if not os.path.exists(fo): continue
    E, O = json.load(open(fe, encoding='utf8')), json.load(open(fo, encoding='utf8'))
    for o in O:
        e = E[o['i']]
        k = (e['parent']['k'], e['child']['k']) if e['type'] == 'parent' else tuple(sorted([e['a']['k'], e['b']['k']]))
        CHK[(e['type'],) + k] = o
CONC = re.compile('наложниц')
P2, S2, dropped = [], [], 0
for a, b, kind in par:
    o = CHK.get(('parent', a, b), {}); st = o.get('status', 'unchecked')
    if st == 'wrong': dropped += 1; continue
    e = {'p': a, 'c': b, 'kind': kind, 'status': st}
    if o.get('ref'): e['ref'] = o['ref']
    note = SOFT.get((a, b)) or (o.get('note') if st == 'doubtful' else '')
    if note: e['note'] = note
    P2.append(e)
for a, b in sorted(sp):
    o = CHK.get(('spouse', a, b), {}); st = o.get('status', 'unchecked'); e = {'a': a, 'b': b, 'status': st}
    if st == 'wrong' and CONC.search(o.get('note', '')): e.update(status='confirmed', rel='наложница')
    elif st == 'wrong': dropped += 1; continue
    if o.get('ref'): e['ref'] = o['ref']
    if st == 'doubtful' and o.get('note'): e['note'] = o['note']
    S2.append(e)
par = P2
print('по сверке убрано связей', dropped, '·', dict(collections.Counter(x['status'] for x in P2 + S2)))
out = {'source': 'Theographic Bible Metadata (CC BY-SA 4.0); имена по Синодальному переводу; связи главной семьи сверены со стихами', 'nodes': nodes, 'parent': P2, 'spouse': S2}
json.dump(out, open(os.path.join(D, 'bible-tree-v1.json'), 'w', encoding='utf8'), ensure_ascii=False)
open(os.path.join(D, 'check-report.md'), 'w', encoding='utf8').write(
    f"# Проверка имён\n\nЛюдей: {len(nodes)} (нет имени: {miss}); связей родитель→ребёнок: {len(par)}; супружеских пар: {len(sp)}.\n\nК проверке: {len(rep)}\n\n" + '\n'.join(rep) + '\n')
print('узлов', len(nodes), 'без имени', miss, 'родитель→ребёнок', len(P2), 'пар', len(S2), 'к проверке', len(rep))
