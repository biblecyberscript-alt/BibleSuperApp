async def swipe(pg,x1,y1,x2,y2,steps=8):
    cdp=await pg.context.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x1,'y':y1}]})
    for i in range(1,steps+1):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x1+(x2-x1)*i/steps,'y':y1+(y2-y1)*i/steps}]})
        await pg.wait_for_timeout(15)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    await pg.wait_for_timeout(500)
