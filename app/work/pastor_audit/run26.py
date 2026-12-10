from common import *
CJS = r"""()=>{
const p=c=>{const m=c.match(/[\d.]+/g).map(Number);return {r:m[0],g:m[1],b:m[2],a:m.length>3?m[3]:1}};
const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
const bgOf=e=>{let col=null,x=e;const layers=[];while(x&&x!==document.documentElement){const s=getComputedStyle(x);if(s.backgroundImage!=='none'&&!/gradient/.test(s.backgroundImage))return null;const c=p(s.backgroundColor);if(c.a>0){layers.push(c);if(c.a>=.99)break}x=x.parentElement}
 let base={r:20,g:30,b:34,a:1};if(!layers.length)return null;let out=layers[layers.length-1];for(let i=layers.length-2;i>=0;i--){const t=layers[i];out={r:t.r*t.a+out.r*(1-t.a),g:t.g*t.a+out.g*(1-t.a),b:t.b*t.a+out.b*(1-t.a),a:1}}return out};
const res={};
document.querySelectorAll('#app *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0||r.bottom<0||r.top>innerHeight)return;
 if(![...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim()))return;
 const s=getComputedStyle(e);if(s.visibility==='hidden'||+s.opacity===0)return;const fg=p(s.color);const bg=bgOf(e);if(!bg)return;
 const fa=fg.a;const f2={r:fg.r*fa+bg.r*(1-fa),g:fg.g*fa+bg.g*(1-fa),b:fg.b*fa+bg.b*(1-fa)};
 const l1=L(f2),l2=L(bg);const cr=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
 if(cr<4.5){const k=e.textContent.trim().slice(0,22);res[k]=[cr.toFixed(2),s.fontSize,String(e.className.baseVal!==undefined?'':e.className).slice(0,14)]}});
return res}"""
with sync_playwright() as p:
    b,pg=start(p)
    print('HOME dark', pg.evaluate(CJS))
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    pg.mouse.wheel(0,800); pg.wait_for_timeout(500)
    print('READ dark', pg.evaluate(CJS))
    pg.click('[data-act=aa] >> visible=true >> nth=0'); pg.wait_for_timeout(900)
    pg.click('[data-act=theme][data-id=light]'); pg.wait_for_timeout(600); pg.mouse.click(195,80); pg.wait_for_timeout(700)
    print('READ light', pg.evaluate(CJS))
    pg.click('[data-act=tab][data-id=home]'); pg.wait_for_timeout(1000)
    pg.screenshot(path=S+'45_home_light.png')
    print('HOME light', pg.evaluate(CJS))
    b.close()
