import json,re,collections
d=json.load(open('formats/game/narrative/pilate20/data/campaign.json',encoding='utf8'))
S=[] # (where,text)
def add(w,t):
    if isinstance(t,str) and t.strip(): S.append((w,t))
add('setting',d['setting'])
for r in d['remittances']: add('rem '+r['key']+'.label',r['label']); add('rem '+r['key']+'.missed',r.get('missed'))
add('rome',d['rome']['label'])
for k,v in d['demotion_orders'].items():
    for kk,t in v.items(): add('demotion %s %s'%(k,kk),t)
for n in d['nodes']:
    i=n['id']; add(i+'.text',n['text']); add(i+'.speaker',n['speaker']); add(i+'.role',n['speaker_role'])
    for j,c in enumerate(n['choices']): add('%s.choice%d'%(i,j),c['label'])
    for tv in n.get('text_variants',[]) if isinstance(n.get('text_variants'),list) else []: add(i+'.variant',json.dumps(tv,ensure_ascii=False))
    if isinstance(n.get('text_variants'),dict):
        for k,t in n['text_variants'].items(): add(i+'.variant.'+k,t if isinstance(t,str) else json.dumps(t,ensure_ascii=False))
for s in d['stories']: add(s['id']+'.title',s['title'])
out=[]
def rep(tag,w,t): out.append('%s | %s | %s'%(tag,w,t[:140]))
for w,t in S:
    if w.endswith('.text') and not re.search(r'[.!?…»"”)]\s*$',t): rep('NOEND',w,t[-60:])
    if '  ' in t: rep('DBLSPACE',w,t)
    if re.search(r'\s[,.;:!?]',t): rep('SPACEPUNCT',w,t)
    if re.search(r'[,.;:!?][А-Яа-яA-Za-z]',t): rep('NOSPACE',w,t)
    if re.search(r' - ',t) or '--' in t: rep('HYPHEN-AS-DASH',w,t)
    if '"' in t: rep('STRAIGHTQUOTE',w,t)
    if re.search(r'[A-Za-z]',t) and re.search(r'[А-Яа-я]',t):
        for m in re.finditer(r'\w*[A-Za-z]\w*',t):
            if re.search(r'[А-Яа-я]',m.group()): rep('HOMOGLYPH',w,m.group())
    if re.search(r'\b(\w+)\s+\1\b',t,re.I): rep('REPEATWORD',w,re.search(r'\b(\w+)\s+\1\b',t,re.I).group())
    if t!=t.strip(): rep('TRIMSPACE',w,repr(t[-20:]))
    for m in re.finditer(r'\b(еще|ее|нем|идет|берет|придет|придёт|пришел|ушел|нашел|вернется|пойдет|даже? ли|несет|ведет|живет|поведет|зовет|ждет|нет)\b',t,re.I):
        if m.group().lower()!='нет': rep('E-YO?',w,m.group()+' …'+t[max(0,m.start()-25):m.end()+15])
    if re.search(r'[Ёё]',t) is None and re.search(r'\b(все|Все)\b',t) and False: pass
    for m in re.finditer(r'(прокуратор|динари|драхм|сестерц|легион|трибун|консул|игемон|прокуратур|наместник|Цезар|Тиберий|Сеян|Каиаф|Ирод|Антипа)\w*',t,re.I): rep('HIST',w,m.group()+' …'+t[max(0,m.start()-40):m.end()+40])
    if re.search(r'^[а-я]',t) and w.endswith('.text'): rep('LOWERSTART',w,t[:40])
c=collections.Counter(o.split(' | ')[0] for o in out); print(c)
for o in out: print(o)
# portraits
pk=collections.defaultdict(set)
for n in d['nodes']: pk[n['portrait_key']].add(n['speaker']+', '+n['speaker_role'])
print('---PORTRAIT KEYS',len(pk))
for k,v in pk.items(): print(k,'|',sorted(v))
