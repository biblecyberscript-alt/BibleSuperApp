import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        pg.on('console', lambda m: print('CONSOLE', m.type, m.text))
        await pg.goto('http://localhost:8769/'); await pg.wait_for_timeout(500)
        print(await pg.evaluate(sys.argv[1]))
        await b.close()
asyncio.run(main())
