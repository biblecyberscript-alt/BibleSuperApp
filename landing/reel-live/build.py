# Сборка лендинга-шоурила: python landing/reel-live/build.py
# Кладёт в landing/reel-live/dist/ всё, что нужно для артефакта:
#   index.html — страница с мокапом iPhone (отсюда),
#   reel.html  — копия app/index.html + «остров» 59 px, хранилище в памяти и reel.js,
#   reel.js    — сценарий шоу-рила (отсюда),
#   остальное  — файлы приложения из app/publish.txt (те же пути, что в артефакте прототипа).
# dist/ не хранится в репозитории (см. .gitignore). Список файлов для публикации печатается в dist/files.txt.
import pathlib, shutil, re, json
HERE = pathlib.Path(__file__).resolve().parent
APP = HERE.parent.parent / 'app'
DIST = HERE / 'dist'
PRE_CHARS = {'assets/chars/%s.webp' % k for k in ('jesus-christ', 'mary-mother-jesus', 'joseph-husband-mary', 'jacob-father-joseph', 'james-brother-jesus', 'joses-brother-jesus', 'simon-brother-jesus', 'jude-brother-jesus', 'samaritan-woman', 'jesus-brothers')}

HEAD = '''<style>html,body{background:#0b1114}html:not(.reel-on) #app{opacity:0}#app.app{--sate:59px}
/* в шоу-риле превью места — готовая картинка без подгрузки живой карты */
.phead iframe.live{display:none}
/* и без эффекта «проявления» портрета и карты из знака BSA: картинки уже загружены */
.phead .bust,.phead img.flat{opacity:1!important;animation:none!important;filter:none!important;transform:none!important}.phead .bwrap .ph{display:none!important}</style>
<script>/* шоу-рил: хранилище только в памяти — каждый круг начинается с чистого листа, данные прототипа не трогаем */
(function(){var m={};var s={getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]},clear:function(){m={}},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}};
try{Object.defineProperty(window,'localStorage',{value:s,configurable:true})}catch(e){}})();</script>
'''

def main():
    if DIST.exists(): shutil.rmtree(DIST)
    DIST.mkdir()
    files = [l.strip() for l in (APP / 'publish.txt').read_text(encoding='utf-8').splitlines() if l.strip() and not l.startswith('#')]
    files = [f for f in files if f != 'index.html']
    for f in files:
        dst = DIST / f; dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(APP / f, dst)
    src = (APP / 'index.html').read_text(encoding='utf-8')
    src = src.replace('<title>Прототип BSA</title>', '<title>BSA · шоу-рил</title>')
    src = re.sub(r'(<link rel="stylesheet" href="core/app-v3.css">)', r'\1\n' + HEAD.replace('\\', '\\\\'), src, count=1)
    # картинки, которые шоу-рил покажет: грузим заранее, пока экран затемнён, чтобы не было видно подгрузки
    pre = [f for f in files if f.endswith('.webp') and (
        f.startswith(('assets/ill/jhn4-', 'formats/game/assets/', 'assets/home/', 'assets/brand/')) or f in PRE_CHARS or f.startswith('assets/map/flat/place-'))]
    src = src.replace('</body>', '<script>window.REEL_PRELOAD=' + json.dumps(pre) + '</script>\n<script src="reel.js"></script>\n</body>')
    (DIST / 'reel.html').write_text(src, encoding='utf-8')
    for f in ('index.html', 'reel.js'): shutil.copy2(HERE / f, DIST / f)
    shutil.copytree(HERE / 'img', DIST / 'img')  # картинки лендинга (кадры настоящей карты для карточки)
    allf = ['index.html', 'reel.html', 'reel.js'] + files
    (DIST / 'files.txt').write_text('\n'.join(allf) + '\n', encoding='utf-8')
    print('dist:', len(allf), 'файлов (лимит артефакта 512)')

if __name__ == '__main__':
    main()
