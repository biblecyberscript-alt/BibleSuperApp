import asyncio, shots_v3 as S
st = S.ON + "BSA.settings.set('bsa.illustrations','styleId','lowpoly');"
for n in (1, 6, 9, 19): S.STEPS['lp%d' % n] = st + "BSA_UI.goRead(%d);" % n + S.W.format(300)
S.STEPS['lpv'] = st + "BSA_UI.goRead(4);" + S.W.format(300) + "document.querySelector('.cover [data-act=viewer].style').click();" + S.W.format(500)
S.STEPS['lpv2'] = st + "BSA_UI.goRead(4);" + S.W.format(300) + "document.querySelector('.cover [data-act=viewer].style').click();" + S.W.format(200) + "document.querySelector('[data-act=vnext]').click();" + S.W.format(500)
asyncio.run(S.main(['lp1', 'lp6', 'lp9', 'lp19', 'lpv', 'lpv2', 'reader', 'home']))
