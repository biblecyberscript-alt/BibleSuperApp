# Персонажи из экспорта BSA (characters.json, редакция 7) → data/characters-v2.js + assets/chars/*.webp
# Запуск: py -3.11 work/build_characters.py
import json, shutil, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
EXP = pathlib.Path(r'C:/Users/Samuil843/Documents/ChatGPT/Прототип BSA/outputs/BSA-characters-export')
FULL = pathlib.Path(r'C:/Users/Samuil843/Documents/Codex/2026-11-19/x20/outputs/BSA-John')  # полный комплект портретов
OUT_IMG = ROOT / 'assets' / 'chars'
# id сущностей прототипа (entities-v2) → id экспорта, где они расходятся
MAP = {'wedding-master': 'cana-steward', 'cana-bridegroom': 'cana-groom', 'jacob-patriarch': 'jacob',
       'joseph-son-jacob': 'joseph-patriarch', 'royal-official-capernaum': 'royal-official',
       'bethesda-paralytic': 'bethesda-man', 'woman-adultery': 'adultery-woman', 'thaddaeus': 'judas-other',
       'high-priest-maid': 'gatekeeper', 'temple-officer-jesus': 'temple-officer', 'soldier-pierced-side': 'roman-soldier'}
CAT = {'family': 'family', 'allies': 'ally', 'enemies': 'enemy', 'meetings': 'met'}
# Родство для дерева: подпись (кем приходится цель) → вид. parent/child/spouse/sibling — рёбра дерева, other — прочая родня.
# Суффикс ~ — мягкая связь (названа, по преданию/чтению, приёмная): в дереве пунктиром.
KIN = {'Сын': 'child', 'Дочь': 'child', 'Сын и преемник': 'child', 'Назван сыном Иосифа': 'child~',
       'Отец': 'parent', 'Мать': 'parent', 'Назван отцом Иисуса': 'parent~', 'Отец по родословию Матфея': 'parent~', 'Взяла Моисея как сына': 'parent~',
       'Жена': 'spouse', 'Муж': 'spouse', 'Жена и двоюродная сестра': 'spouse', 'Жена; Авраам называет её также сестрой по отцу': 'spouse',
       'Жена Авраама и мать Измаила': 'spouse', 'Мать сыновей Иакова': 'spouse', 'Мать его сыновей': 'spouse', 'Мать его сына Ровоама': 'spouse',
       'Муж по распространённому чтению': 'spouse~', 'Жена по распространённому чтению': 'spouse~',
       'Брат': 'sibling', 'Сестра': 'sibling', 'Брат по отцу': 'sibling', 'Брат по отцу и матери': 'sibling', 'Сестра по отцу': 'sibling',
       'Брат-близнец': 'sibling', 'Назван братом Иисуса': 'sibling~'}
OTHER = {'Племянник', 'Племянница', 'Двоюродный брат', 'Внук', 'Дед', 'Бабушка', 'Дед по отцу', 'Дядя по отцу', 'Дядя по отцу, брат Амрама', 'Тесть', 'Тёща',
         'Зять', 'Родственник; степень родства не уточнена', 'Родственница', 'Двоюродный брат; выступил против Моисея', 'Дед по матери, отец Иохаведы',
         'Жена его брата Аарона', 'Родственник, которого Моисей звал в путь', 'Внук, сын Гирсона', 'Внук, сын Елиезера', 'Внучатый племянник, внук Аарона',
         'Дядя по матери и тесть', 'Дед со стороны матери', 'Племянник, сын Нахора', 'Жена его сына Исаака', 'Тесть Давида, отец Мелхолы',
         'Брат его жены Мелхолы', 'Отец жены Соломона'}
INV = {'parent': 'child', 'child': 'parent', 'spouse': 'spouse', 'sibling': 'sibling', 'other': 'other'}

# Описание без тавтологии: «Имя — …» → «…» с заглавной (как в описаниях карты)
def untaut(name, t):
    if name and t.startswith(name + ' — '):
        t = t[len(name) + 3:]
        t = t[:1].upper() + t[1:]
    return t

def kin(label):
    if label in KIN: return KIN[label]
    assert label in OTHER, 'неразмеченная подпись родства: ' + label
    return 'other'

d = json.load(open(EXP / 'characters.json', encoding='utf-8'))
ents = json.loads((lambda s: s[s.index('{'):s.rindex('}') + 1])(open(ROOT / 'data/entities-v3.js', encoding='utf-8').read()))['entities']
tax = {t['id']: t for t in d['taxonomy']['tags']}
allc = {c['id']: c for c in d['entries'] + d['relatedCharacters']}
rev = {v: k for k, v in MAP.items()}
def key(cid):  # id экспорта → ключ сущности прототипа (без префикса)
    k = rev.get(cid, cid)
    return k if ('person:' + k) in ents or ('group:' + k) in ents else cid

def ru(c, f):
    return ((c.get('localized') or {}).get('ru') or {}).get(f)

rels = {cid: [] for cid in allc}
for c in allc.values():
    for r in c.get('relations', []):
        if r['targetId'] in allc and r['category'] in CAT:
            lab = ru(r, 'label') or r.get('label') or ''
            rels[c['id']].append([r['targetId'], CAT[r['category']], lab] + ([kin(lab)] if CAT[r['category']] == 'family' else []))
clash = 0
for c in allc.values():  # входящие связи: нейтральная подпись категории; вид родства — обратный к виду у источника
    for r in c.get('relations', []):
        t = r['targetId']
        if t not in allc or r['category'] not in CAT: continue
        mine = next((x for x in rels[c['id']] if x[0] == t), None)
        inv = [INV[mine[3].rstrip('~')] + ('~' if mine[3].endswith('~') else '')] if len(mine or []) > 3 else []
        back = next((x for x in rels[t] if x[0] == c['id']), None)
        if back is None: rels[t].append([c['id'], CAT[r['category']], ''] + inv)
        elif inv and len(back) > 3 and back[3].rstrip('~') != inv[0].rstrip('~'): clash += 1; print('противоречие', t, back, '<->', c['id'], mine)

OUT_IMG.mkdir(exist_ok=True)
for f in OUT_IMG.glob('*.webp'): f.unlink()
out, copied = {}, 0
for cid, c in allc.items():
    p = (c.get('portrait') or {}).get('webp')
    src = None
    if p:
        for base in (EXP, FULL):
            if (base / p).exists(): src = base / p; break
    if not src and (ROOT / 'work' / 'ctor_webp' / (cid + '.webp')).exists():  # нет в экспорте — портрет из конструктора (work/ctor_raster.py)
        src = ROOT / 'work' / 'ctor_webp' / (cid + '.webp')
    if src:
        shutil.copyfile(src, OUT_IMG / (cid + '.webp')); copied += 1
    tags = [tax[t['tagId']]['labels']['ru'] for t in c.get('tagAssignments', []) if t['tagId'] in tax and tax[t['tagId']]['type'] != 'era']
    out[key(cid)] = {'n': ru(c, 'name') or c['name'], 'r': c.get('role') or '', 'o': untaut(ru(c, 'name') or c['name'], ru(c, 'overview') or c.get('summary') or ''),
                     'nn': c.get('nameNote') or '', 't': tags, 'p': ('assets/chars/' + cid + '.webp') if src else '',
                     'rel': [[key(x[0])] + x[1:] for x in rels[cid]]}
# «Библейские связи» (work/dossier_rel, Codex + check.py): bl = [[ключ, cat, cat2, подпись, стих]]; st — возраст фигуры на портрете
REL = ROOT / 'work' / 'dossier_rel' / 'out'
REL_FIX = {('jesus-christ', 'judas-other'): {'cat': 'twelve'}}  # правки редакции поверх Codex
SOFT = {'отец': 'назван отцом', 'брат': 'назван братом', 'сын': 'назван сыном'}
if (REL / 'all.json').exists():
    for r in json.load(open(REL / 'all.json', encoding='utf-8')):
        if r.get('keep') and key(r['hero']) in out:
            r.update(REL_FIX.get((r['hero'], r['other']), {}))
            kin = next((x[3] for x in rels[r['hero']] if x[0] == r['other'] and len(x) > 3), '')
            verb = SOFT.get(r['verb'], r['verb']) if kin.endswith('~') else r['verb']  # «назван отцом/братом» — как в родстве
            out[key(r['hero'])].setdefault('bl', []).append([key(r['other']), r['cat'], r.get('cat2'), verb, r['ref']])
if (REL / 'stature.json').exists():
    for k, v in json.load(open(REL / 'stature.json', encoding='utf-8')).items():
        if key(k) in out: out[key(k)]['st'] = v
if (REL / 'desc.json').exists():  # описание без спойлеров Ин (Codex, brief_desc.md): de — к первой главе персонажа, df — с какой главы desc целиком
    for k, v in json.load(open(REL / 'desc.json', encoding='utf-8')).items():
        if key(k) in out and v.get('descEarly'): out[key(k)].update(de=v['descEarly'], df=v['fullFrom'])
js = '/* Персонажи из экспорта BSA (characters.json, ред. ' + str(d['edition']) + '). Генерирует work/build_characters.py */\nwindow.BSA_CHARS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
(ROOT / 'data' / 'characters-v2.js').write_text(js, encoding='utf-8')
print('kin clashes', clash)
print('characters', len(out), 'portraits', copied, 'js bytes', len(js.encode()))
print('entity persons without export record', [k for k, e in ents.items() if e['type'] == 'person' and k[7:] not in out])
