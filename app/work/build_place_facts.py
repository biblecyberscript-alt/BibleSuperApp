# Вставляет факты о местах (guide/place_facts/out/reviewed.json) в formats/research/index.js между маркерами PLACE_FACTS.
# Запуск: py -3.11 work/check_place_facts.py && py -3.11 work/build_place_facts.py
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = json.loads((root / 'formats/research/guide/place_facts/out/reviewed.json').read_text(encoding='utf-8'))
keep = ['factId', 'about', 'cat', 'dir', 'src', 'title', 'short', 'ref', 'verse', 'source']
rows = ',\n'.join('    ' + json.dumps({k: f[k] for k in keep if f.get(k) is not None}, ensure_ascii=False) for f in src)
block = ('/* PLACE_FACTS:BEGIN — генерирует work/build_place_facts.py из guide/place_facts/out/reviewed.json (Codex gpt-6.2-sol + проверка), не править руками */\n'
         '  const placeFacts = [\n' + rows + '];\n  /* PLACE_FACTS:END */')
p = root / 'formats/research/index.js'
s = p.read_text(encoding='utf-8')
a, b = s.index('/* PLACE_FACTS:BEGIN'), s.index('/* PLACE_FACTS:END */') + len('/* PLACE_FACTS:END */')
p.write_text(s[:a] + block + s[b:], encoding='utf-8', newline='\n')
print('вставлено фактов:', len(src), 'мест:', len({f['about'] for f in src}))
