# Проба: выше обложка + центр безопасной зоны (без правки интерфейса). py -3.11 work/ill_try_cover.py [высота] [t]
import sys, asyncio, shots_v3 as S
H = sys.argv[1] if len(sys.argv) > 1 else '520'
T = sys.argv[2] if len(sys.argv) > 2 else '0.40'
CSS = (".cover.rc{height:" + H + "px!important}.cover.rc .shade{background:linear-gradient(180deg,rgba(25,37,42,.5),rgba(25,37,42,0) 20%,rgba(25,37,42,0) 62%,var(--ground) 100%)!important}")
FR = ("var st=document.createElement('style');st.textContent=`" + CSS + "`;document.head.appendChild(st);" + S.W.format(100) +
      "document.querySelectorAll('.cover.rc img.ill').forEach(im=>{im.dataset.t='" + T + "';"
      "var hs=im.naturalHeight*im.clientWidth/im.naturalWidth,hc=im.clientHeight,room=hs-hc;"
      "var off=Math.max(0,Math.min(room,+im.dataset.focus*hs-+im.dataset.t*hc));im.style.objectPosition='50% '+(100*off/room).toFixed(1)+'%';});")
names = []
for n in range(1, 22):
    S.STEPS['c%d' % n] = S.ON + "BSA.settings.set('bsa.illustrations','styleId','" + (sys.argv[3] if len(sys.argv) > 3 else 'lowpoly') + "');BSA_UI.goRead(%d);" % n + S.W.format(300) + (FR if H != '0' else '') + S.W.format(200)
    names.append('c%d' % n)
asyncio.run(S.main(names))
