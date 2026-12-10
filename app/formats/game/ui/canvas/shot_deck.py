import re, sys, os, pathlib
from playwright.sync_api import sync_playwright
os.makedirs('shots', exist_ok=True)
names = sys.argv[1:]
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    pg = b.new_page(viewport={'width':390,'height':844})
    for n in names:
        s = open(f'project/{n}.dc.html', encoding='utf-8').read()
        helm = re.search(r'<helmet>(.*?)</helmet>', s, re.S).group(1)
        body = s.split('</helmet>',1)[1].split('</x-dc>')[0]
        body = body.replace('/_blob/58a8fbd51e24465055c458942712d5ff','../up/bravus.webp').replace('/_blob/40fee2b3461e3ca6fc03fdae3e02cc76','../up/pisec.webp').replace('/_blob/185982aab61e344201e833075bc26190','../up/avdiy.webp').replace('/_blob/cf26b7c5f256bb9e848d24a8cf678722','../up/numeriy.webp').replace('/_blob/a1691b5325f30f1765b0b2832fc6cbbb','../up/narod.webp').replace('/_blob/0e447f3b64558e635e9d32ef49b25621','../up/roman.webp').replace('/_blob/0d08b5b051c949cb9cfc0c858f59c175','../up/ag_priscus_head.webp').replace('/_blob/46c2690dabb5007d3e5a6d409d51b253','../up/ag_fabius_head.webp').replace('/_blob/ada361dac16f1133ad9497939db24560','../up/ag_parvus_head.webp').replace('/_blob/e23258da4a241714835ebe4f0357ad11','../up/ag_felix_head.webp').replace('/_blob/7e249fe0603e4318b19d1f0c4b6961a5','../up/ag_guard.webp').replace('/_blob/7cb892be6b4ad090bdf1646a75c0c399','../up/lucius.webp').replace('/_blob/8b227ad27ce9195df8ebd289fee5f4d0','../up/quintus.webp').replace('/_blob/bbf113a616092979443e00e3b0352cc9','../up/severus.webp').replace('/_blob/d6251db5a67ea982ffb30a6d25ac32fb','../up/sabinus.webp').replace('/_blob/bee4d514c24bdd4b1f849d166a5ec16b','../up/ammon.webp')
        open('shots/t.html','w',encoding='utf-8').write(f'<!doctype html><meta charset=utf-8>{helm}<body style="margin:0">{body}')
        pg.goto(pathlib.Path('shots/t.html').resolve().as_uri()); pg.wait_for_timeout(700)
        pg.screenshot(path=f'shots/{n}.png')
    b.close()
