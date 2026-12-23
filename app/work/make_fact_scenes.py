#!/usr/bin/env python3
# Сцены карточек фактов: по 3 на каждое из 6 направлений, вырезаны из иллюстраций глав.
# Спрайт 720×5400 (18 полос 720×300), порядок = порядок в SCENES (его же знает 08-fact-card.js).
# Запуск из app/: python3 work/make_fact_scenes.py  →  assets/facts/scenes.webp
import os
from PIL import Image, ImageEnhance
# (файл, x, y, ширина кадра) — высота всегда ширина*5/12
SCENES = [
    # power — Власть и закон: стена и колонны храма, спор с начальниками, римская дорога с мильным камнем
    ('ill/jhn8-lowpoly', 0, 136, 720), ('ill/jhn7-lowpoly', 0, 440, 720), ('home/chrono', 0, 228, 720),
    # life — Быт и ремёсла: стол с хлебом и кувшином, обрезка лозы, овчарня
    ('ill/jhn14-lowpoly', 0, 1092, 720), ('ill/jhn15-lowpoly', 0, 440, 720), ('ill/jhn10-lowpoly', 0, 452, 720),
    # faith — Вера и обычаи: умывание у Силоама, молитва при лампе, свадебный пир
    ('ill/jhn9-lowpoly', 0, 530, 720), ('ill/jhn17-lowpoly', 0, 165, 720), ('ill/jhn2-lowpoly', 0, 530, 720),
    # nature — Земля и природа: холмы Самарии, закат над морем, долина в тумане
    ('ill/jhn4-lowpoly', 0, 196, 720), ('ill/jhn21-lowpoly', 0, 118, 720), ('ill/jhn10-lowpoly', 0, 140, 720),
    # word — Слова и рукописи: свиток, письмо пальцем на земле, ночная беседа учителя
    ('home/verse', 0, 268, 720), ('ill/jhn8-lowpoly', 130, 1010, 560), ('ill/jhn3-lowpoly', 0, 458, 720),
    # people — Люди и судьбы: встреча у реки, круг у костра, ученики за столом
    ('ill/jhn1-lowpoly', 0, 424, 720), ('ill/jhn21-lowpoly', 0, 418, 720), ('ill/jhn13-lowpoly', 0, 392, 720),
]
W, H = 720, 300
sheet = Image.new('RGB', (W, H * len(SCENES)))
for i, (f, x, y, w) in enumerate(SCENES):
    im = Image.open('assets/%s.webp' % f).convert('RGB').crop((x, y, x + w, y + w * 5 // 12)).resize((W, H), Image.LANCZOS)
    if f.startswith('home/'):  # живописные фоны главной темнее — подтягиваем под общий свет
        im = ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(1.28)).enhance(1.12)
    sheet.paste(im, (0, i * H))
os.makedirs('assets/facts', exist_ok=True)
sheet.save('assets/facts/scenes.webp', quality=68, method=6)
print(os.path.getsize('assets/facts/scenes.webp'))
