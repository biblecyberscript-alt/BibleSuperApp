import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
p = 'mk_v5.py'
L = open(p, encoding='utf-8').read().split('\n')
i = [k for k, l in enumerate(L) if 'aria-label="Кошелёк' in l][0]
assert 'aria-label="Дело' in L[i + 1]
COINS = ('<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true">'
         '<ellipse cx="9" cy="15.5" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="14" rx="7" ry="2.6" fill="#E8C15A"/>'
         '<ellipse cx="9" cy="11" rx="7" ry="2.6" fill="#8A6A22"/><ellipse cx="9" cy="9.5" rx="7" ry="2.6" fill="#F2D27A"/>'
         '<ellipse cx="9" cy="9.5" rx="4" ry="1.2" fill="none" stroke="#B8902E" stroke-width=".9"/>'
         '<ellipse cx="15.5" cy="16" rx="5.5" ry="2.2" fill="#8A6A22"/><ellipse cx="15.5" cy="14.6" rx="5.5" ry="2.2" fill="#E8C15A"/></svg>')
L[i] = ('    <button class="hb" aria-label="Кошелёк: {ps} денариев"><span class="chip" style="gap: 7px; padding: 0 12px 0 9px;">'
        + COINS + '<b style="font: 700 15px JetBrains Mono, monospace; color: #F6E3A8;">{ps}</b></span></button>')
L[i + 1] = ('    <button class="hb" aria-label="Дело"><span class="chip" style="padding: 0 9px;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">'
            '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span></button>')
open(p, 'w', encoding='utf-8').write('\n'.join(L))
print('ok')
