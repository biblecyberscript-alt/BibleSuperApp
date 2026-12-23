// заменяет слова на скруглённые «линии» того же цвета и ширины
module.exports = function greek(sel){
  const st=document.createElement('style');
  st.textContent=`.lw{display:inline-block!important;height:.44em!important;vertical-align:.24em!important;overflow:hidden!important;background:currentColor!important;border-radius:99px!important;opacity:.5;line-height:1!important;text-decoration:none!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important}
  .lw.hi{opacity:.85}`;
  document.head.appendChild(st);
  const roots=[...document.querySelectorAll(sel)];
  roots.forEach(root=>{
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{
      const p=n.parentElement; if(!p||!n.nodeValue.trim())return 2;
      if(p.closest('svg,style,script,.nolw,.lw'))return 2;
      const cs=getComputedStyle(p); if(cs.visibility==='hidden'||cs.display==='none')return 2; return 1;}});
    const ns=[];while(w.nextNode())ns.push(w.currentNode);
    ns.forEach(n=>{
      const p=n.parentElement, cs=getComputedStyle(p), fw=+cs.fontWeight, fs=parseFloat(cs.fontSize);
      const hi = fw>=650 || fs>=19;
      const frag=document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(t=>{ if(!t)return;
        if(/^\s+$/.test(t)||!/[A-Za-zА-Яа-яЁё]/.test(t)){frag.appendChild(document.createTextNode(t));return;}
        const s=document.createElement('span');s.className='lw'+(hi?' hi':'');s.textContent=t;frag.appendChild(s);});
      n.replaceWith(frag);
    });
  });
};
// подчёркнутые (активные) слова читалки: лаймовая черта под линией
module.exports.ent = function(){
  document.querySelectorAll('[data-act=ent]').forEach(e=>{e.style.setProperty('text-decoration','none','important');e.style.setProperty('border-bottom','2.5px solid #B8E026','important');e.style.setProperty('padding-bottom','1px','important');e.style.setProperty('filter','none','important');});
};
