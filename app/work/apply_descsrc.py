p='core/app-v3.js';s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
rep("  function firstLine(e) { return e && e.firstRef ? '<p class=\"meta\" style=\"margin:6px 4px 0\">Первое упоминание · ' + esc(ref(e.firstRef)) + '</p>' : ''; }",
"""  function srcNote(id) {
    var r = window.BSA_DESC_SRC && window.BSA_DESC_SRC[id]; if (!r) return '';
    var parts = [].concat(r.refs || [], r.hist || []).filter(Boolean);
    return (parts.length ? '<p class="plnote">Источники: ' + esc(parts.join('; ')) + '</p>' : '') + (r.note ? '<p class="plnote">' + esc(r.note) + '</p>' : '');
  }
  function firstLine(e, id) { return (e && e.firstRef ? '<p class="meta" style="margin:6px 4px 0">Первое упоминание · ' + esc(ref(e.firstRef)) + '</p>' : '') + (id ? srcNote(id) : ''); }""")
rep("'</p>' + firstLine(e)","'</p>' + firstLine(e, id)")
rep("esc(d) + '</p>' : '') + firstLine(e)","esc(d) + '</p>' : '') + firstLine(e, id)",2)
rep("esc(b.desc) + '</p>' + PLNOTE : '')","esc(b.desc) + '</p>' + (srcNote(id) || PLNOTE) : '')",2) if s.count("esc(b.desc) + '</p>' + PLNOTE : '')")==2 else None
open(p,'w',encoding='utf8').write(s)
