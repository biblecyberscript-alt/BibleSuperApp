# Проверка выхода Codex: py -3.11 work/dossier_rel/check.py  → out/check.md, out/all.json (свод по всем частям)
import json, re, pathlib, xml.etree.ElementTree as ET, collections
W = pathlib.Path(__file__).resolve().parent
AB = ['Быт', 'Исх', 'Лев', 'Чис', 'Втор', 'Нав', 'Суд', 'Руф', '1 Цар', '2 Цар', '3 Цар', '4 Цар', '1 Пар', '2 Пар', 'Езд', 'Неем', 'Есф', 'Иов',
      'Пс', 'Притч', 'Еккл', 'Песн', 'Ис', 'Иер', 'Плач', 'Иез', 'Дан', 'Ос', 'Иоил', 'Ам', 'Авд', 'Ион', 'Мих', 'Наум', 'Авв', 'Соф', 'Агг', 'Зах',
      'Мал', 'Мф', 'Мк', 'Лк', 'Ин', 'Деян', 'Рим', '1 Кор', '2 Кор', 'Гал', 'Еф', 'Флп', 'Кол', '1 Фес', '2 Фес', '1 Тим', '2 Тим', 'Тит', 'Флм',
      'Евр', 'Иак', '1 Пет', '2 Пет', '1 Ин', '2 Ин', '3 Ин', 'Иуд', 'Откр']
ALT = {'Иис Нав': 'Нав', 'Иисус Навин': 'Нав', 'Екк': 'Еккл', 'Мат': 'Мф', 'Мар': 'Мк', 'Лук': 'Лк', 'Иоан': 'Ин', 'Деяния': 'Деян', 'Флп': 'Флп', 'Фил': 'Флп',
       '1 Фесс': '1 Фес', '2 Фесс': '2 Фес', '1 Петр': '1 Пет', '2 Петр': '2 Пет', 'Иоиль': 'Иоил', 'Иона': 'Ион', 'Откр': 'Откр', 'Есфирь': 'Есф'}
BN = {a: i + 1 for i, a in enumerate(AB)}
T = {}
for b in ET.parse(W / 'rus-synodal.zefania.xml').getroot().iter('BIBLEBOOK'):
    for c in b.iter('CHAPTER'):
        for v in c.iter('VERS'): T[(int(b.get('bnumber')), int(c.get('cnumber')), int(v.get('vnumber')))] = ''.join(v.itertext())
def verses(ref):
    m = re.match(r'^\s*(.+?)\s+(\d+):(\d+)(?:\s*[–-]\s*(\d+))?\s*$', ref or '')
    if not m: return None
    b = ALT.get(m[1].strip(), m[1].strip())
    if b not in BN: return None
    v0 = int(m[3]); v1 = int(m[4] or v0)
    out = [T.get((BN[b], int(m[2]), v)) for v in range(v0, v1 + 1)]
    return None if not out or None in out else ' '.join(out)
norm = lambda s: re.sub(r'[^а-яёa-z0-9 ]', '', re.sub(r'\s+', ' ', (s or '').lower().replace('ё', 'е'))).strip()
CATS = {'family', 'companions', 'ministers', 'met', 'adversaries', 'twelve', 'army', 'court'}
SPECIAL = {'jesus-christ': {'twelve'}, 'david': {'army', 'court'}, 'saul-king': {'army', 'court'}, 'solomon': {'court'}}
items, outs, probs = {}, {}, []
for f in sorted((W / 'in').glob('p*.json')):
    inp = json.load(open(f, encoding='utf-8'))['items']
    o = W / 'out' / f.name
    if not o.exists(): probs.append(f'{f.stem}: нет выхода'); continue
    res = json.load(open(o, encoding='utf-8'))
    if len(res) != len(inp): probs.append(f'{f.stem}: {len(res)} записей вместо {len(inp)}')
    for it in inp: items[it['i']] = it
    for r in res: outs[r['i']] = r
for i, it in items.items():
    r = outs.get(i)
    if not r: probs.append(f'{i}: нет записи'); continue
    if not r.get('keep'): continue
    tag = f"{it['hero']}→{it['other']}"
    sp = SPECIAL.get(it['hero'], set())
    for k in ('cat', 'cat2'):
        c = r.get(k)
        if c and (c not in CATS or (c in {'twelve', 'army', 'court'} and c not in sp)): probs.append(f'{tag}: недопустимая {k}={c}')
    if not r.get('verb') or len(r['verb'].split()) > 4: probs.append(f'{tag}: подпись «{r.get("verb")}»')
    txt = verses(r.get('ref'))
    if txt is None: probs.append(f'{tag}: ссылка не найдена «{r.get("ref")}»')
    elif norm(r.get('quote'))[:40] not in norm(txt): probs.append(f'{tag}: цитата не из {r["ref"]}: «{r.get("quote")}»')
# согласованность пары
by = {(it['hero'], it['other']): outs.get(i) for i, it in items.items()}
for (h, o), r in by.items():
    b = by.get((o, h))
    if r and b and bool(r.get('keep')) != bool(b.get('keep')): probs.append(f'{h}↔{o}: keep различается')
kept = [i for i, r in outs.items() if r.get('keep')]
st = collections.Counter(outs[i]['cat'] for i in kept)
(W / 'out' / 'check.md').write_text(f'# Проверка\nзаписей {len(outs)} из {len(items)}, оставлено {len(kept)}; {dict(st)}\n\n## Проблемы ({len(probs)})\n' + '\n'.join('- ' + p for p in probs), encoding='utf-8')
json.dump([dict(outs[i], hero=items[i]['hero'], other=items[i]['other']) for i in sorted(outs)], open(W / 'out' / 'all.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(outs), 'of', len(items), 'kept', len(kept), dict(st), 'problems', len(probs))
