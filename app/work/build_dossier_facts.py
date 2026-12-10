# Вставляет факты Досье (guide/facts_people_src.json) в formats/research/index.js между маркерами DOSSIER_FACTS.
# Запуск: py -3.11 work/build_dossier_facts.py  (сначала work/check_facts_people.py)
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = json.loads((root / 'formats/research/guide/facts_people_src.json').read_text(encoding='utf-8'))
for f in src:
    for s in f['sources']:
        if s.get('ref') == 'Оксфордский университет':
            s['ref'] = 'Lexicon of Greek Personal Names'
            s['title'] = 'Оксфорд · Φίλιππος'
keep = ['factId', 'about', 'cat', 'certainty', 'verseId', 'phrase', 'title', 'body', 'sources']
rows = ',\n'.join('    ' + json.dumps({k: f[k] for k in keep}, ensure_ascii=False) for f in src)
block = ('/* DOSSIER_FACTS:BEGIN — генерирует work/build_dossier_facts.py из guide/facts_people_src.json (Codex gpt-6.2-sol), не править руками */\n'
         '  const dossierFacts = [\n' + rows + '];\n  /* DOSSIER_FACTS:END */')
p = root / 'formats/research/index.js'
s = p.read_text(encoding='utf-8')
a, b = s.index('/* DOSSIER_FACTS:BEGIN'), s.index('/* DOSSIER_FACTS:END */') + len('/* DOSSIER_FACTS:END */')
p.write_text(s[:a] + block + s[b:], encoding='utf-8', newline='\n')
print('вставлено фактов:', len(src))
