import asyncio,sys
sys.path.insert(0,'.')
from lib import *
from a12 import hop,hdr
async def main():
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        await open_fam(pg,'abraham','Авраам')
        await hop(pg,'isaac','isaac')
        await hop(pg,'rebecca','rebecca')
        await open_fam(pg,'jesus-christ','Иисус')
        await hop(pg,'mary-mother-jesus','mary')
        await open_fam(pg,'john-baptist','Креститель')
        await hop(pg,'zechariah-baptist','zech')
        await open_fam(pg,'moses','Моисей')
        await hop(pg,'pharaoh-daughter-moses','pharaohd')
        await b.close(); print(errs)
asyncio.run(main())
