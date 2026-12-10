# Проба: обложка с другим data-t (только в тесте, интерфейс не меняется). py -3.11 work/ill_try_t.py 0.4
import sys, asyncio, shots_v3 as S
T = sys.argv[1] if len(sys.argv) > 1 else '0.4'
FR = ("document.querySelectorAll('.cover img.ill').forEach(im=>{im.dataset.t='" + T + "';"
      "var hs=im.naturalHeight*im.clientWidth/im.naturalWidth,hc=im.clientHeight,room=hs-hc;"
      "var off=Math.max(0,Math.min(room,+im.dataset.focus*hs-+im.dataset.t*hc));im.style.objectPosition='50% '+(100*off/room).toFixed(1)+'%';});")
names = []
for n in (1, 3, 4, 6, 9, 17, 19, 21):
    S.STEPS['t_ch%d' % n] = S.rd(n, FR + S.W.format(200)); names.append('t_ch%d' % n)
asyncio.run(S.main(names))
