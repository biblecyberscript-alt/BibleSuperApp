# Проверка списка публикации app/publish.txt: python tools/check_publish.py --app app
# 1) каждый файл из списка есть в app/; 2) файлов не больше лимита артефакта (512);
# 3) всё, что подключает index.html (и map/index.html), есть в списке.
import argparse, os, re, sys

LIMIT = 512
ap = argparse.ArgumentParser()
ap.add_argument('--app', default='app')
app = ap.parse_args().app
paths = open(os.path.join(app, 'publish.txt'), encoding='utf-8').read().split()
listed = set(paths)
errors = []
if len(listed) != len(paths):
    errors.append('в publish.txt есть повторы')
if len(listed) > LIMIT:
    errors.append(f'файлов {len(listed)} — больше лимита артефакта {LIMIT}')
for p in paths:
    if not os.path.isfile(os.path.join(app, p)):
        errors.append(f'нет файла из списка: {p}')
for page in ('index.html', 'map/index.html', 'map/index.en.html'):
    if page not in listed:
        continue
    base = os.path.dirname(page)
    html = open(os.path.join(app, page), encoding='utf-8').read()
    for ref in re.findall(r'(?:src|href)="([^"#?\']+)"', html) + re.findall(r"'([\w./-]+\.js)'", html):  # второе — список файлов в загрузчике index.html
        if re.match(r'^(https?:|data:|//)', ref):
            continue
        rel = os.path.normpath(os.path.join(base, ref)).replace(os.sep, '/')
        if rel not in listed:
            errors.append(f'{page} подключает {ref}, а его нет в publish.txt')
if errors:
    print('\n'.join('ОШИБКА: ' + e for e in errors))
    sys.exit(1)
print(f'publish.txt: OK, {len(listed)} из {LIMIT} файлов')
