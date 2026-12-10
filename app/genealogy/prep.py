# Подготовка родословия: Theographic people.json + verses.json + Синодальный (zefania) -> work/people_min.json и задания для Codex.
# Запуск: py -3.11 -I -X utf8 genealogy/prep.py  (из папки «Приложение BSA»)
import json, os, re, xml.etree.ElementTree as ET
D = os.path.dirname(os.path.abspath(__file__))
src = lambda f: os.path.join(D, 'src', f)
os.makedirs(os.path.join(D, 'work', 'chunks'), exist_ok=True)

people = json.load(open(src('people.json'), encoding='utf8'))
verses = json.load(open(src('verses.json'), encoding='utf8'))
V = {v['id']: v['fields'] for v in verses}

OSIS = ['Gen','Exod','Lev','Num','Deut','Josh','Judg','Ruth','1Sam','2Sam','1Kgs','2Kgs','1Chr','2Chr','Ezra','Neh','Esth','Job','Ps','Prov','Eccl','Song','Isa','Jer','Lam','Ezek','Dan','Hos','Joel','Amos','Obad','Jonah','Mic','Nah','Hab','Zeph','Hag','Zech','Mal',
        'Matt','Mark','Luke','John','Acts','Rom','1Cor','2Cor','Gal','Eph','Phil','Col','1Thess','2Thess','1Tim','2Tim','Titus','Phlm','Heb','Jas','1Pet','2Pet','1John','2John','3John','Jude','Rev']
RU = {}
for b in ET.parse(src('rus-synodal.zefania.xml')).getroot().iter('BIBLEBOOK'):
    o = OSIS[int(b.get('bnumber')) - 1]
    for c in b.iter('CHAPTER'):
        for v in c.iter('VERS'):
            RU[f"{o}.{c.get('cnumber')}.{v.get('vnumber')}"] = ''.join(v.itertext()).strip()

ids = {p['id']: p['fields'] for p in people}
def refs(f):
    out = []
    for vid in f.get('verses') or []:
        v = V.get(vid)
        if v: out.append(v['osisRef'])
    return out

# синодальная нумерация местами сдвинута на стих — берём соседние стихи тоже
def ctx(r):
    b, c, v = r.rsplit('.', 2)
    return ' | '.join(RU[k] for k in (f'{b}.{c}.{int(v)-1}', r, f'{b}.{c}.{int(v)+1}') if k in RU)

out = []
for pid, f in ids.items():
    rel = {k: [x for x in (f.get(k) or []) if x in ids] for k in ('father', 'mother', 'partners', 'children', 'siblings')}
    r = refs(f)
    # стих для сверки имени: первый, где есть синодальный текст
    probe = [x for x in r if x in RU][:2]
    out.append({'id': pid, 'key': f.get('personLookup'), 'en': f.get('displayTitle') or f.get('name'), 'name': f.get('name'),
                'g': 'm' if f.get('gender') == 'Male' else 'f', 'n': f.get('verseCount') or 0, 'refs': r[:3],
                'probe': [{'ref': x, 'en': '','ru': ctx(x)} for x in probe], **rel})
# английский текст стихов
EN = {v['osisRef']: v.get('verseText', '') for v in V.values()}
for p in out:
    for pr in p['probe']: pr['en'] = EN.get(pr['ref'], '')
fam = [p for p in out if any(p[k] for k in ('father', 'mother', 'partners', 'children', 'siblings'))]
json.dump(out, open(os.path.join(D, 'work', 'people_min.json'), 'w', encoding='utf8'), ensure_ascii=False)
print('всего', len(out), 'в семейном графе', len(fam), 'без синодального стиха', sum(1 for p in out if not p['probe']))

# задания для Codex: только имена (структура родства берётся как есть)
N = 8
step = -(-len(out) // N)
for i in range(N):
    part = [{'id': p['id'], 'en': p['en'], 'g': p['g'], 'probe': p['probe'],
             'father': [ids[x].get('displayTitle') for x in p['father']], 'mother': [ids[x].get('displayTitle') for x in p['mother']]}
            for p in out[i * step:(i + 1) * step]]
    json.dump(part, open(os.path.join(D, 'work', 'chunks', f'c{i}.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('частей', N, 'по', step)
