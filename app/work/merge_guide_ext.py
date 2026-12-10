import json, re, sys, glob
P = 'formats/research/index.js'
src = open(P, encoding='utf8').read()
files = sorted(glob.glob('work/guide_ext/ch*.json'))
D = {'chapters': {}, 'steps': [], 'events': [], 'questions': {}, 'facts': []}
for f in files:
    d = json.load(open(f, encoding='utf8'))
    D['chapters'].update(d['chapters']); D['steps'] += d['steps']; D['events'] += d['events']
    D['questions'].update(d['questions']); D['facts'] += d['facts']
D['steps'].sort(key=lambda s: (s['chapter'], s['id']))
D['events'].sort(key=lambda e: (e['chapter'], int(re.sub(r'\D.*', '', e['ref'].split('.')[2]))))

# --- проверки перед слиянием
base = open(P, encoding='utf8').read()
base = re.sub(r'/\* EXT:(\w+):START \*/.*?/\* EXT::END \*/', '', base, flags=re.S)
def dup(name, ids):
    d = {i for i in ids if ids.count(i) > 1}
    assert not d, (name, d)
old_ids = re.findall(r"id: '((?:ev|step|q):[^']+)'", base) + re.findall(r"'(q:[^']+)': \{", base)
old_f = re.findall(r"factId[\"']?: [\"']([\w-]+)", base)
# повторы factId между файлами: переименовать позднее вхождение в <id>-<глава события>
seen_f = set(old_f)
for f in D['facts']:
    if f['factId'] in seen_f:
        new = '%s-%s' % (f['factId'], f['event'].split(':')[1].split('-')[0])
        ev = next(e for e in D['events'] if e['id'] == f['event'])
        ev['facts'] = [new if x == f['factId'] else x for x in ev['facts']]
        f['factId'] = new
    seen_f.add(f['factId'])
new_ids = [x['id'] for x in D['steps'] + D['events']] + list(D['questions'])
dup('ids', old_ids + new_ids)
dup('facts', old_f + [f['factId'] for f in D['facts']])
steps = {s['id'] for s in D['steps']}
assert all(e['step'] in steps for e in D['events'])
assert all(e.get('question') in D['questions'] or not e.get('question') for e in D['events'])
evs = {e['id'] for e in D['events']}
assert all(f['event'] in evs for f in D['facts'])
sc = [s['chapter'] for s in D['steps']]; assert sc == sorted(sc)
print('checks ok')
dump = lambda o: json.dumps(o, ensure_ascii=False)
def block(name, text):
    return '/* EXT:%s:START */' % name + text + '/* EXT:%s:END */' % name
def patch(src, const, name, text):
    src = re.sub(r'\s*/\* EXT:%s:START \*/.*?/\* EXT:%s:END \*/' % (name, name), '', src, flags=re.S)
    a = src.index('const %s = ' % const)
    b = src.index(';\n', a)
    assert src[b-1] in ']}', (const, src[b-5:b])
    return src[:b-1] + '\n    ' + block(name, text) + src[b-1:]
ch = ''.join(',\n    %s: %s' % (k, dump(v)) for k, v in sorted(D['chapters'].items(), key=lambda kv: int(kv[0])))
src = patch(src, 'CHAPTERS', 'CHAPTERS', ch)
for const, key in (('EVENTS', 'events'), ('STEPS', 'steps'), ('facts', 'facts')):
    src = patch(src, const, const, ''.join(',\n    ' + dump(x) for x in D[key]))
q = ''.join(',\n    %s: %s' % (dump(k), dump(v)) for k, v in D['questions'].items())
src = patch(src, 'QUESTIONS', 'QUESTIONS', q)
open(P, 'w', encoding='utf8', newline='').write(src)
print({k: len(v) for k, v in D.items()})
