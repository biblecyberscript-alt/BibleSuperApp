# Сборка нового лендинга BSA (v2): python3 landing/v2/build.py
# 1) копирует собранный сайт landing/reel-live/dist/ в landing/v2/dist/ (кроме его index.html) — картинки, карта, файлы приложения;
# 2) пересобирает схемы блока «Проблема → решение» (src/schemes.py);
# 3) пишет одну страницу v2/dist/index.html: src/index.html + встроенные CSS и JS (свои и перенесённые из reel-live).
# Пути к картинкам относительные, dist/ работает как обычный статический сайт.
import json, pathlib, re, shutil, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE / 'src'
VEN = SRC / 'vendor'
DIST = HERE / 'dist'
REEL = HERE.parent / 'reel-live' / 'dist'
PROTO = 'https://claude.ai/artifact/QdxizmHXtAJhKfRhTHywpe'
LUC = pathlib.Path('/tmp/luc/package/icons')
DROP = ['reel.html', 'reel.js', 'core', 'data', 'assets/home', 'assets/map']


def icons():
    cache = SRC / 'gen' / 'lucide.json'
    ic = json.loads(cache.read_text()) if cache.exists() else {}
    def get(n):
        if n not in ic:
            s = (LUC / (n + '.svg')).read_text()
            ic[n] = ''.join(re.findall(r'<(?:path|circle|rect|line|polyline|polygon|ellipse)[^>]*/>', s))
            cache.write_text(json.dumps(ic))
        return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + ic[n] + '</svg>'
    return get


def main():
    if not (REEL / 'index.html').exists():
        sys.exit('нет %s — сначала соберите reel-live (python landing/reel-live/build.py)' % REEL)
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(REEL, DIST, ignore=lambda d, names: ['index.html', 'files.txt'] if pathlib.Path(d) == REEL else [])
    # новой странице не нужно живое приложение (reel.html и его файлы): убираем, чтобы уложиться в лимит файлов артефакта.
    # Остаются: img/ (кадры), map/ (живая карта в карусели), assets/{brand,chars,guide,ill,thumbs}, formats/game/assets (сцена миссии).
    for rel in DROP:
        t = DIST / rel
        if t.is_dir():
            shutil.rmtree(t)
        elif t.exists():
            t.unlink()
    for f in (DIST / 'formats').iterdir():
        if f.name != 'game':
            shutil.rmtree(f) if f.is_dir() else f.unlink()
    for f in (DIST / 'formats' / 'game').iterdir():
        if f.name != 'assets':
            shutil.rmtree(f) if f.is_dir() else f.unlink()
    # кадры первого экрана (3D-сцена): снятые из приложения окна — src/img-hero/ → dist/img/hero/
    shutil.copytree(SRC / 'img-hero', DIST / 'img' / 'hero')
    # шрифт заголовков (Unbounded, OFL) — свой, без внешних запросов
    shutil.copytree(SRC / 'fonts', DIST / 'fonts')
    subprocess.run([sys.executable, str(SRC / 'schemes.py')], check=True)
    sch = json.loads((SRC / 'gen' / 'schemes.json').read_text())
    ico = icons()

    html = (SRC / 'index.html').read_text(encoding='utf-8')
    parts = {
        'PHONE_CSS': (VEN / 'phone.css').read_text(encoding='utf-8'),
        'MISSION_CSS': (VEN / 'mission.css').read_text(encoding='utf-8'),
        'HC_CSS': (VEN / 'hc.css').read_text(encoding='utf-8'),
        'SITE_CSS': (SRC / 'site.css').read_text(encoding='utf-8'),
        'SITE_JS': (SRC / 'site.js').read_text(encoding='utf-8'),
        'MISSION_JS': (VEN / 'mission.js').read_text(encoding='utf-8'),
        'HC_JS': (VEN / 'hc.js').read_text(encoding='utf-8'),
        'PHONE_TEMPLATE': (VEN / 'phone-template.html').read_text(encoding='utf-8'),
        'PROTO': PROTO,
        'ICON_TURN': ico('corner-down-right'),
        'ICON_ARROW': ico('arrow-right'),
    }
    html = re.sub(r'\{\{SCHEME:(\w+)\}\}', lambda m: sch[m.group(1)], html)
    html = re.sub(r'\{\{ICON:([\w-]+)\}\}', lambda m: ico(m.group(1)), html)
    # подстановки текстом, а не re.sub: в JS бывают обратные слэши
    for k, v in parts.items():
        html = html.replace('{{' + k + '}}', v)
    left = re.findall(r'\{\{[A-Z_:a-z-]+\}\}', html)
    assert not left, left
    (DIST / 'index.html').write_text(html, encoding='utf-8')
    files = sorted(str(p.relative_to(DIST)) for p in DIST.rglob('*') if p.is_file())
    (DIST / 'files.txt').write_text('\n'.join(files) + '\n', encoding='utf-8')
    print('v2/dist: index.html %d КБ, всего файлов %d' % (len(html.encode()) // 1024, len(files)))


if __name__ == '__main__':
    main()
