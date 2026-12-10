from lib import *
async def main():
    async with async_playwright() as p:
        b,c,pg=await open_(p)
        print(await pg.evaluate("(()=>{var d=JSON.parse(localStorage.getItem('bsa.proto.v1'));return JSON.stringify({r:d.readChapters,st:d.storage,disc:d.discoveries.length})})()"))
        print(await pg.evaluate("Object.keys(localStorage)"))
        await b.close()
asyncio.run(main())
