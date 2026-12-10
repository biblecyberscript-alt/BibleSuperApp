# Выжимка прототипа для загрузки в «Проекты» Claude (claude.ai): только тексты и ключевой код, без картинок и больших данных.
# Запуск: py -3.11 work/build_projects_pack.py  →  Documents\Obsidian\BSAproject\BSA-Projects-pack\
import os, shutil, io
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # корень app/
OUT = r'C:\Users\Samuil843\Documents\Obsidian\BSAproject\BSA-Projects-pack'
FILES = [
    # документы лежат в docs/ репозитория, рядом с app/
    '../docs/STATE.md', '../docs/briefs/ux-upgrade.md', '../docs/briefs/requirements.md', '../docs/briefs/ux-brief.md', '../docs/briefs/design-brief.md',
    '../docs/briefs/home-brief.md', '../docs/briefs/person-card-brief.md', '../docs/briefs/place-card-brief.md', '../docs/briefs/ui-progress.md',
    '../docs/FORMAT_CONTRACT.md', '../docs/data-brief.md', 'formats/research/guide/ui-rules.md',
    'formats/game/ui/design-brief.md',
    '../docs/audit/AUDIT.md', '../docs/audit/audit_sources.md',
    '../docs/feedback/2026-12-04_samuil.md', '../docs/feedback/2026-12-05_samuil.md',
    'index.html', 'core/sdk.js', 'core/app-v3.js', 'core/app-v3.css',
    'formats/keyverses/index.js', 'formats/illustrations/index.js', 'formats/dossier/index.js', 'formats/map/index.js',
    'formats/game/ENGINE.md', 'formats/game/src/game20.js', 'formats/game/narrative/pilate20/CAMPAIGN.md', 'formats/game/narrative/pilate20/NOTES.md',
    'formats/research/JOURNEY_CONCEPT.md', 'data/meeting-v1.js',
]
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
rows = []
for f in FILES:
    src = os.path.join(ROOT, f)
    name = f.replace('../', '').replace('/', '__')
    shutil.copyfile(src, os.path.join(OUT, name))
    rows.append('| `%s` | `%s` | %d КБ |' % (name, f, (os.path.getsize(src) + 1023) // 1024))
readme = io.open(os.path.join(ROOT, 'work/projects_pack_readme.md'), encoding='utf-8').read()
readme = readme.replace('{{FILES}}', '\n'.join(rows))
io.open(os.path.join(OUT, '00_README.md'), 'w', encoding='utf-8', newline='\n').write(readme)
total = sum(os.path.getsize(os.path.join(OUT, n)) for n in os.listdir(OUT))
print('ok: %d файлов, %.1f МБ -> %s' % (len(os.listdir(OUT)), total / 1048576, OUT))
