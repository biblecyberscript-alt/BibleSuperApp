#!/usr/bin/env python3
# Сцены карточек фактов: по 6 на каждое из 6 направлений, вырезаны из иллюстраций глав.
# Спрайт 600×9000 (36 полос 600×250), порядок = порядок в SCENES (его же знает 08-fact-card.js).
# Запуск из app/: python3 work/make_fact_scenes.py  →  assets/facts/scenes.webp
import os
from PIL import Image, ImageEnhance
# (файл, x, y, ширина кадра) — высота всегда ширина*5/12; по N_VAR кадров на направление, лица не режутся
N_VAR = 6
SCENES = [
    # power — Власть и закон: колонны храма, спор с начальниками, римская дорога, стены города, ночной допрос, толпа в притворе
    ('ill/jhn8-lowpoly', 0, 136, 720), ('ill/jhn7-lowpoly', 0, 450, 720), ('home/chrono', 0, 228, 720),
    ('ill/jhn12-lowpoly', 0, 215, 720), ('ill/jhn18-lowpoly', 0, 540, 720), ('ill/jhn8-lowpoly', 0, 430, 720),
    # life — Быт и ремёсла: стол с хлебом и кувшином, обрезка лозы, овчарня, каменные водоносы, улов и хлеб, лодка в море
    ('ill/jhn14-lowpoly', 0, 1092, 720), ('ill/jhn15-lowpoly', 0, 440, 720), ('ill/jhn10-lowpoly', 0, 500, 720),
    ('ill/jhn2-lowpoly', 0, 1050, 440), ('ill/jhn21-lowpoly', 0, 1240, 720), ('ill/jhn6-lowpoly', 0, 380, 720),
    # faith — Вера и обычаи: умывание у Силоама, молитва при лампе, свадебный пир, омовение ног, гробница, купальня Вифезда
    ('ill/jhn9-lowpoly', 0, 560, 720), ('ill/jhn17-lowpoly', 0, 190, 720), ('ill/jhn2-lowpoly', 0, 560, 720),
    ('ill/jhn13-lowpoly', 0, 430, 720), ('ill/jhn11-lowpoly', 0, 580, 720), ('ill/jhn5-lowpoly', 0, 330, 720),
    # nature — Земля и природа: холмы Самарии, закат над морем, долина в тумане, волны, рассвет над долиной, река
    ('ill/jhn4-lowpoly', 0, 196, 720), ('ill/jhn21-lowpoly', 0, 118, 720), ('ill/jhn10-lowpoly', 0, 140, 720),
    ('ill/jhn6-lowpoly', 0, 1180, 720), ('ill/jhn20-lowpoly', 0, 330, 720), ('ill/jhn1-lowpoly', 0, 1100, 720),
    # word — Слова и рукописи: свиток, письмо пальцем на земле, ночная беседа, разговор за столом, слово в притворе, свет над Иерусалимом
    ('home/verse', 0, 268, 720), ('ill/jhn8-lowpoly', 130, 1010, 560), ('ill/jhn3-lowpoly', 0, 440, 720),
    ('ill/jhn14-lowpoly', 0, 540, 720), ('ill/jhn7-lowpoly', 0, 440, 500), ('ill/jhn19-lowpoly', 0, 300, 720),
    # people — Люди и судьбы: встреча у реки, круг у костра, ученики за столом, беседа у колодца, мать и младенец, въезд в город
    ('ill/jhn1-lowpoly', 0, 370, 720), ('ill/jhn21-lowpoly', 0, 450, 720), ('ill/jhn17-lowpoly', 0, 560, 720),
    ('ill/jhn4-lowpoly', 0, 590, 720), ('ill/jhn16-lowpoly', 0, 560, 720), ('ill/jhn12-lowpoly', 0, 470, 720),
]
W, H = 600, 250
sheet = Image.new('RGB', (W, H * len(SCENES)))
for i, (f, x, y, w) in enumerate(SCENES):
    im = Image.open('assets/%s.webp' % f).convert('RGB').crop((x, y, x + w, y + w * 5 // 12)).resize((W, H), Image.LANCZOS)
    if f.startswith('home/'):  # живописные фоны главной темнее — подтягиваем под общий свет
        im = ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(1.28)).enhance(1.12)
    sheet.paste(im, (0, i * H))
os.makedirs('assets/facts', exist_ok=True)
assert len(SCENES) == 6 * N_VAR
sheet.save('assets/facts/scenes.webp', quality=62, method=6)
print(os.path.getsize('assets/facts/scenes.webp'))
