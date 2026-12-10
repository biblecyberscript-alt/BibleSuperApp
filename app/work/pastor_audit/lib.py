from playwright.sync_api import sync_playwright
URL='http://localhost:8769/'
AUDIT_JS = r"""() => {
 const out={small:[],btn:[]};
 const top=e=>{const r=e.getBoundingClientRect();const x=Math.min(Math.max(r.left+r.width/2,1),innerWidth-1),y=Math.min(Math.max(r.top+r.height/2,1),innerHeight-1);const t=document.elementFromPoint(x,y);return t&&(e===t||e.contains(t)||t.contains(e))};
 const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!='hidden'&&s.display!='none'&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&top(e)};
 document.querySelectorAll('#app *').forEach(e=>{
  if(!vis(e))return;
  const s=getComputedStyle(e);
  const hasText=[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim().length>0);
  if(hasText){const fs=parseFloat(s.fontSize);const mono=/mono/i.test(s.fontFamily);
   if(fs<13&&!mono)out.small.push({fs,t:e.textContent.trim().slice(0,24),c:String(e.className.baseVal!==undefined?'svg':e.className).slice(0,20)})}
  if(e.matches('button,a,[role=button],[data-act],input,select')){const r=e.getBoundingClientRect();if(r.width<44||r.height<44)out.btn.push({w:Math.round(r.width),h:Math.round(r.height),t:(e.getAttribute('aria-label')||e.textContent.trim()).slice(0,22),c:String(e.className).slice(0,16),a:e.dataset.act||''})}
 });
 return out}"""
def summarize(a):
    return {'small':sorted({(x['fs'],x['t'],x['c']) for x in a['small']})[:25],'btn':sorted({(x['w'],x['h'],x['t'],x['a']) for x in a['btn']})[:25]}
