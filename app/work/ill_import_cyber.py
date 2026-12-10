# Кибердревность 04-Кибердревность, все 21 глава (заменяет jhn4/jhn6-cyber). Та же раскадровка, что у Аниме → SAFE общий.
import os
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'ill')
SRC = r'C:\Users\Samuil843\Documents\ChatGPT\Прототип BSA\outputs\Иоанн — Финальная серия\04-Кибердревность'
for n in range(1, 22):
    Image.open(os.path.join(SRC, '%02d.png' % n)).convert('RGB').resize((720, 1600), Image.LANCZOS) \
        .save(os.path.join(OUT, 'jhn%d-cyber.webp' % n), 'WEBP', quality=80, method=6)
print('ok')
