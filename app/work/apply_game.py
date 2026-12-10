# «Слон в претории»: вставить/обновить экран игры в app-v3 из work/game_ui.js и work/game_ui.css.
# Повторный запуск заменяет блок целиком (JS — от маркера до «var sq = '';», CSS — от маркера CM до маркера конца CE включительно;
# всё, что после CE, сохраняется; старый блок без CE считается идущим до конца файла).
# Проверка на копии: APPLY_CSS=<путь к копии app-v3.css> py -3.11 work/apply_game.py — меняется только эта копия.
# Запуск: py -3.11 work/apply_game.py
import io, sys, os
ROOT = __file__.rsplit('work', 1)[0]
JS, CSS = ROOT + 'core/app-v3.js', ROOT + 'core/app-v3.css'
JM, CM = '  /* ---------- «Слон в претории»', '\n/* ---------- «Слон в претории»'
CE = '/* ---------- конец блока игры (apply_game.py) ---------- */\n'
ONLY = os.environ.get('APPLY_CSS')
if ONLY: CSS = ONLY
js = io.open(JS, encoding='utf-8').read(); css = io.open(CSS, encoding='utf-8').read()
new_js = io.open(ROOT + 'work/game_ui.js', encoding='utf-8').read(); new_css = io.open(ROOT + 'work/game_ui.css', encoding='utf-8').read()
def rep(old, new):
    global js
    if js.count(old) != 1: sys.exit('NOT FOUND (%d): %s' % (js.count(old), old[:80]))
    js = js.replace(old, new)
a = js.find(JM)
if a < 0:  # первый запуск: заменить старый pageGame
    a = js.index('  function pageGame() {')
    rep_hooks = True
else:
    rep_hooks = False
b = js.index("  var sq = '';", a)
js = js[:a] + new_js + js[b:]
if rep_hooks:
    rep("    if (top && top.id === 'plfacts') plSwipe();", "    if (top && top.id === 'plfacts') plSwipe();\n    if (top && top.id === 'game') spWire();")
    rep("      case 'greset': BSA.storage.set('bsa.game', GAME_CH, []); render(); break;",
        "      case 'greset': BSA.storage.set('bsa.game', GAME_CH, []); render(); break;\n      case 'spled': case 'spstamp': case 'spag': case 'spslot': case 'spsend': case 'spdefer': case 'sptag': case 'spsheet': case 'sppurse': case 'spref': spDo(a, t); break;")
# Новые data-act игры: добавить имя в строку case ... spDo(a, t) выше (в app-v3.js), иначе нажатие не дойдёт до spDo.
block = '\n' + new_css.strip('\n') + '\n' + CE
c = css.find(CM)
if c < 0: css = css.rstrip('\n') + '\n' + block
else:
    e = css.find(CE, c)
    if e < 0: print('CSS: маркера конца нет, старый блок считается до конца файла'); css = css[:c] + block
    else: css = css[:c] + block + css[e + len(CE):]
io.open(CSS, 'w', encoding='utf-8', newline='\n').write(css)
if ONLY: print('ok (только CSS)'); sys.exit(0)
io.open(JS, 'w', encoding='utf-8', newline='\n').write(js)
for p in [ROOT + 'index.html', r'C:\Users\Samuil843\Documents\Obsidian\BSAproject\.bsa-ui\app\index.html']:
    s = io.open(p, encoding='utf-8').read()
    if 'Caveat' not in s:
        s = s.replace('family=JetBrains+Mono:wght@400;500;700&display=swap', 'family=JetBrains+Mono:wght@400;500;700&family=Caveat:wght@500;700&display=swap')
        io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('ok')
