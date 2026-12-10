import asyncio,sys,json
sys.path.insert(0,'.')
from lib import *
T=[('jesus-christ','Иисус'),('john-baptist','Креститель'),('zechariah-baptist','Захария'),('elizabeth','Елисавета'),('peter','Пётр'),('andrew','Андрей'),
('james-zebedee','Иаков'),('john-zebedee','Иоанн'),('zebedee','Зеведей'),('lazarus-bethany','Лазарь'),('martha','Марфа'),('mary-bethany','Мария'),
('moses','Моисей'),('david','Давид'),('abraham','Авраам'),('isaac','Исаак'),('jacob-patriarch','Иаков')]
async def main():
    out={}
    async with async_playwright() as p:
        b,c,pg,errs=await boot(p)
        for pid,q in T:
            await pg.reload(); await pg.wait_for_timeout(900)
            await pg.locator('[data-act=search]').first.tap(); await pg.wait_for_timeout(500)
            await pg.keyboard.type(q); await pg.wait_for_timeout(800)
            loc=pg.locator('[data-act=ent][data-id="person:%s"]'%pid)
            if not await loc.count():
                res=await btns(pg,'[data-act=ent]'); out[pid]={'err':'not in search','res':res}; print(pid,'NOT FOUND',res); continue
            await loc.first.tap(); await pg.wait_for_timeout(800)
            sheet=[x for x in await btns(pg,'[data-act=page]')]
            fam=pg.locator('[data-act=page][data-id=pfamily]')
            if not await fam.count(): out[pid]={'err':'no family card','sheet':sheet}; print(pid,'NO FAM',sheet); continue
            await fam.first.tap(); await pg.wait_for_timeout(800)
            hdr=(await txt(pg))[:80].replace('\n',' | ')
            d=await famdump(pg); d['hdr']=hdr; full=await txt(pg); d['rest']=full.split('ЕЩЁ РОДСТВО')[1].split(chr(10)) if 'ЕЩЁ РОДСТВО' in full else []; d['sheet']=sheet; out[pid]=d
            await shot(pg,'t_'+pid)
            print(pid,hdr[:60],'| inW',d['inW'],'trW',d['trW'],'dashed',d['dashed'],'/',d['total'],'more',d['more'])
            for n in d['nodes']: print('   ',n['id'].replace('person:',''),'|',n['name'].replace('\n',' '),'|',n['kin'],'|',n['x'],n['y'])
        print(errs); await b.close()
    json.dump(out,open('work/ux/family_r6/audit.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
asyncio.run(main())
