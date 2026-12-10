# Проверка гармонии и вставка в formats/research/index.js: py -3.11 work/build_harmony.py
import io, json, re, sys
J = 'formats/research/journey/'
H = json.load(io.open(J + 'harmony_src.json', encoding='utf-8'))
I = json.load(io.open(J + 'harmony_inputs.json', encoding='utf-8'))
specs = {m['spec'] for m in json.load(io.open(J + 'map_places.json', encoding='utf-8'))}
t = io.open('data/john-v1.js', encoding='utf-8').read()
verses = {c['n']: len(c['verses']) for c in json.loads(t[t.index('{'):t.rstrip().rstrip(';').rindex('}') + 1])['chapters']}
ents = {e['id'] for e in I['entities']}
pat = re.compile(r'^(MAT|MRK|LUK|JHN)\.(\d+)\.(\d+)(?:-(?:(\d+)\.)?(\d+))?$')
err, seen = [], {}
for i, h in enumerate(H):
    for b, r in h['refs'].items():
        m = pat.match(r)
        if not m or m[1] != b: err.append(('ссылка', h['n'], r)); continue
        if b == 'JHN':
            c, c2 = int(m[2]), int(m[4] or m[2])
            if int(m[3]) > verses.get(c, 0) or int(m[5] or m[3]) > verses.get(c2, 0): err.append(('стих Ин', h['n'], r))
    for e in h['johnEvent'] if isinstance(h['johnEvent'], list) else [h['johnEvent']] if h['johnEvent'] else []:
        seen.setdefault(e, []).append(i)
    if h['place'] and h['place'] not in ents and h['place'] not in specs: err.append(('место', h['n'], h['place']))
    err += [('участник', h['n'], x) for x in h['participants'] if x not in ents]
evs = [e['id'] for e in I['johnEvents']]
err += [('событие Ин', e, len(seen.get(e, []))) for e in evs if len(seen.get(e, [])) != 1]
order = [seen[e][0] for e in evs if e in seen]
err += [('порядок Ин', evs[k]) for k in range(1, len(order)) if order[k] < order[k - 1]]
chapters = {int(pat.match(h['refs']['JHN'])[2]) for h in H if 'JHN' in h['refs']} | {int(e['ref'].split('.')[1]) for e in I['johnEvents']}
err += [('нет главы', c) for c in range(1, 22) if c not in chapters]
if err: sys.exit('Ошибки:\n' + '\n'.join(map(str, err)))

rows = [{k: v for k, v in dict(h, note=h['note'] if h.get('dispute') else None).items() if v not in (None, [], {})} for h in H]
block = '  /* HARMONY:BEGIN — генерирует work/build_harmony.py из journey/harmony_src.json (Робертсон 1922), не править руками */\n' \
    + '  const HARMONY = ' + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + ';\n  /* HARMONY:END */'
p = 'formats/research/index.js'
s = io.open(p, encoding='utf-8').read()
s2, n = re.subn(r'  /\* HARMONY:BEGIN.*?/\* HARMONY:END \*/', lambda _: block, s, flags=re.S)
if not n: sys.exit('Нет меток HARMONY в ' + p)
io.open(p, 'w', encoding='utf-8', newline='\n').write(s2)
print('OK: разделов', len(H), ', событий Ин', len(evs), ', споров', len({h['dispute'] for h in H if h.get('dispute')}))
