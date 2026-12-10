# Проверка фактов Досье от Codex: py -3.11 work/check_facts_people.py [путь к json]
import json, re, sys, xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'formats/research/guide/facts_people_src.json'
facts = json.loads(src.read_text(encoding='utf-8'))
john_js = (root / 'data/john-v1.js').read_text(encoding='utf-8')
john = json.loads(john_js[john_js.index('{'):john_js.rindex('}') + 1])
jv = {f"JHN.{c['n']}.{i + 1}": v['t'] for c in john['chapters'] for i, v in enumerate(c['verses'])}
bible = {}  # (номер стиха, текст) — для проверки цитат других книг
for vers in ET.parse(root / 'genealogy/src/rus-synodal.zefania.xml').getroot().iter('VERS'):
    bible.setdefault(''.join(vers.itertext()).strip(), set()).add(vers.get('vnumber'))
existing = set(re.findall(r"factId: '([\w-]+)'", (root / 'formats/research/index.js').read_text(encoding='utf-8')))
PEOPLE = ['person:jesus-christ', 'person:john-baptist', 'person:andrew', 'person:peter', 'person:philip-apostle',
          'person:nathanael', 'person:nicodemus', 'person:mary-mother-jesus']
CATS = ['events', 'mission', 'life', 'legacy']
err, warn = [], []
ids = Counter(f.get('factId') for f in facts)
per_verse = Counter(f.get('verseId') for f in facts)
for f in facts:
    fid = f.get('factId', '?')
    if ids[fid] > 1: err.append(f'{fid}: повтор factId')
    if fid in existing: err.append(f'{fid}: совпадает с существующим')
    if f.get('about') not in PEOPLE: err.append(f'{fid}: about {f.get("about")}')
    if f.get('cat') not in CATS: err.append(f'{fid}: cat {f.get("cat")}')
    if f.get('certainty') not in ('sure', 'probable', 'tradition'): err.append(f'{fid}: certainty')
    v = f.get('verseId', '')
    if not re.fullmatch(r'JHN\.[1-4]\.\d+', v) or v not in jv: err.append(f'{fid}: якорь {v}')
    elif f.get('phrase', '') not in jv[v]: err.append(f'{fid}: фраза не в стихе {v}: «{f.get("phrase")}»')
    if len(f.get('title', '')) > 40: err.append(f'{fid}: title {len(f["title"])}')
    blen = sum(len(x) for x in f.get('body', []))
    if not f.get('body') or blen > 260: err.append(f'{fid}: body {blen}')
    if f.get('certainty') == 'tradition' and 'по преданию' not in ' '.join(f['body']).lower(): err.append(f'{fid}: предание без «по преданию»')
    if not 1 <= len(f.get('sources', [])) <= 3: err.append(f'{fid}: источников {len(f.get("sources", []))}')
    for s in f.get('sources', []):
        if s.get('john'):
            if s['john'] not in jv: err.append(f'{fid}: john {s["john"]}')
        elif not s.get('external'):
            for num, text in s.get('text', []):
                if text not in bible: err.append(f'{fid}: цитата не дословна ({s.get("ref")}:{num}) «{text[:50]}»')
                elif num and num not in bible[text]: err.append(f'{fid}: номер стиха {num} не совпадает ({s.get("ref")})')
        if not s.get('john') and not s.get('text'): err.append(f'{fid}: источник без текста {s.get("ref")}')
    if f.get('about') == 'person:jesus-christ':  # строчные местоимения могут относиться к Иисусу — смотреть глазами
        for m in re.finditer(r'(?<![А-Яа-яЁё])(он|его|ему|нём)(?![А-Яа-яЁё])', ' '.join(f.get('body', []))):
            warn.append(f'{fid}: проверь местоимение «{m.group(0)}»')
for v, n in per_verse.items():
    if n > 2: err.append(f'{v}: фактов на стих {n}')
cover = Counter((f.get('about'), f.get('cat')) for f in facts)
for p in PEOPLE:
    for c in CATS:
        if not cover[(p, c)]: err.append(f'{p}: нет категории {c}')
trad = Counter(f['about'] for f in facts if f.get('certainty') == 'tradition')
for p, n in trad.items():
    if n > 1: err.append(f'{p}: преданий {n}')
print(f'Фактов: {len(facts)}; по людям: ' + ', '.join(f'{p.split(":")[1]} {sum(1 for f in facts if f.get("about") == p)}' for p in PEOPLE))
print('certainty:', dict(Counter(f.get('certainty') for f in facts)))
for w in warn: print('?', w)
for e in err: print('✗', e)
print('Итог:', 'ошибок нет' if not err else f'ошибок {len(err)}')
sys.exit(1 if err else 0)
