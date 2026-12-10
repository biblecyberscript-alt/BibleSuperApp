p='core/app-v3.js'; s=open(p,encoding='utf-8',newline='').read()
r=[("function pGrad(c0, c1, base) { var s = 'linear-gradient(180deg,' + c0 + ' 0%,' + c1 + ' 40%'; for (var i = 1; i <= 10; i++) { var t = i / 10, k = t * t * (3 - 2 * t); s += ',color-mix(in srgb,' + c1 + ' ' + Math.round(100 * (1 - k)) + '%,var(' + base + ')) ' + (40 + 6 * i) + '%'; }",
"function pGrad(c0, c1, base, hold) { hold = hold || 40; var s = 'linear-gradient(180deg,' + c0 + ' 0%,' + c1 + ' ' + hold + '%'; for (var i = 1; i <= 10; i++) { var t = i / 10, k = t * t * (3 - 2 * t); s += ',color-mix(in srgb,' + c1 + ' ' + Math.round(100 * (1 - k)) + '%,var(' + base + ')) ' + (hold + (100 - hold) * t).toFixed(1) + '%'; }"),
("background:' + pGrad(col[0], col[1], o.base) + '","background:' + pGrad(col[0], col[1], o.base, o.hold) + '"),
("{ h: 296, base: '--ground', bw: 250,","{ h: 296, base: '--ground', hold: 62, bw: 250,")]
for a,b in r:
    assert a in s, a[:40]; s=s.replace(a,b)
open(p,'w',encoding='utf-8',newline='').write(s); print('ok')
