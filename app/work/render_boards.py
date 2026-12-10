# Снимки досок холста (.dc.html) без support.js: py -3.11 work/render_boards.py <папка> <out_prefix> <имя>...
import sys, asyncio, pathlib
from playwright.async_api import async_playwright
D = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(__file__).resolve().parent / 'shots_v3'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome')
        pg = await b.new_page(viewport={'width': 1300, 'height': 900})
        for n in sys.argv[3:]:
            await pg.goto((D / (n + '.dc.html')).as_uri()); await pg.wait_for_timeout(500)
            await pg.screenshot(path=str(OUT / (sys.argv[2] + n + '.png')), full_page=True)
            print(n)
        await b.close()
asyncio.run(main())
