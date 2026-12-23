import shutil, json, zipfile, datetime
from pathlib import Path
from PIL import Image

# Офлайн-сборка dist/BSA-prototype(.zip): те же файлы, что публикуются в артефакт (список app/publish.txt).
PRJ = Path(__file__).resolve().parent.parent
OUT = PRJ / "dist" / "BSA-prototype"
shutil.rmtree(OUT, ignore_errors=True)
for rel in (PRJ / "publish.txt").read_text(encoding="utf-8").split():
    (OUT / rel).parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(PRJ / rel, OUT / rel)

# icons
logo = Image.open(OUT / "assets/brand/logo-mark.webp").convert("RGBA")
for n in (192, 512):
    bg = Image.new("RGBA", (n, n), (0x19, 0x25, 0x2A, 255))
    k = int(n * 0.68) / max(logo.size)
    l = logo.resize((max(1, round(logo.width * k)), max(1, round(logo.height * k))), Image.LANCZOS)
    bg.paste(l, ((n - l.width) // 2, (n - l.height) // 2), l)
    bg.convert("RGB").save(OUT / f"assets/brand/icon-{n}.png")

# index.html
p = OUT / "index.html"
h = p.read_text(encoding="utf-8")
if "charset" not in h:  # копия публикации без head: хост артефакта добавляет его сам, офлайн — нет
    h = '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' + h
if not h.lstrip().lower().startswith("<!doctype"):
    h = "<!doctype html>\n" + h
head = ('<link rel="manifest" href="manifest.webmanifest">\n'
        '<meta name="theme-color" content="#19252A">\n'
        '<link rel="apple-touch-icon" href="assets/brand/icon-192.png">\n')
D = "<!doctype html>" + chr(10)
h = h.replace("</head>", head + "</head>", 1) if "</head>" in h else h.replace(D, D + head, 1)
reg = ("<script>if('serviceWorker' in navigator && location.protocol.startsWith('http')) "
       "try{navigator.serviceWorker.register('sw.js')}catch(e){}</script>" + chr(10))
h = h.replace("</body>", reg + "</body>", 1) if "</body>" in h else h.rstrip() + chr(10) + reg
p.write_text(h, encoding="utf-8")

(OUT / "manifest.webmanifest").write_text(json.dumps({
    "name": "BSA — Bible Super App (прототип)", "short_name": "BSA", "start_url": "./",
    "display": "standalone", "background_color": "#19252A", "theme_color": "#19252A",
    "icons": [{"src": f"assets/brand/icon-{n}.png", "sizes": f"{n}x{n}", "type": "image/png"} for n in (192, 512)],
}, ensure_ascii=False, indent=1), encoding="utf-8")

(OUT / "README.txt").write_text("""BSA — Bible Super App (прототип)

Это ранняя пробная версия приложения, не готовый продукт.

Как открыть:
1. Откройте папку и дважды щёлкните по файлу index.html.
2. Приложение откроется в браузере и работает без интернета.
3. Без интернета только не загрузятся красивые шрифты (вид будет чуть проще).

Как «установить» как приложение (по желанию):
запустите любой локальный сервер в этой папке (например, py -m http.server 8000),
откройте http://localhost:8000/ в Chrome или Edge и нажмите «Установить приложение».
""", encoding="utf-8")

# sw.js
files = sorted(f.relative_to(OUT).as_posix() for f in OUT.rglob("*") if f.is_file() and f.name != "sw.js")
urls = ["./"] + files
ver = datetime.date.today().isoformat()
(OUT / "sw.js").write_text(f"""const CACHE='bsa-{ver}';
const FILES={json.dumps(urls, ensure_ascii=False)};
self.addEventListener('install',e=>{{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(u=>c.add(u).catch(()=>{{}})))).then(()=>self.skipWaiting()))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{
  const r=e.request; if(r.method!=='GET')return;
  const ext=new URL(r.url).origin!==location.origin;
  if(ext){{e.respondWith(fetch(r).then(x=>{{const y=x.clone();caches.open(CACHE).then(c=>c.put(r,y));return x}}).catch(()=>caches.match(r).then(m=>m||Response.error())));return}}
  e.respondWith(caches.match(r,{{ignoreSearch:true}}).then(m=>m||fetch(r).catch(()=>caches.match('./'))));
}});
""", encoding="utf-8")

z = PRJ / "dist" / "BSA-prototype.zip"
z.unlink(missing_ok=True)
with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as zf:
    for f in OUT.rglob("*"):
        if f.is_file():
            zf.write(f, Path("BSA-prototype") / f.relative_to(OUT))
print(len(files) + 1, "files", round(z.stat().st_size / 1e6, 1), "MB")
