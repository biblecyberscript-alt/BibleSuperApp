import json
p='/tmp/w/app3/formats/game/index.js';s=open('/home/user/app5/app/formats/game/index.js').read()
i=s.index('const DATA = ')+13;d,e=json.JSONDecoder().raw_decode(s[i:])
T={'P10_A':'Господин, урожай погиб. Если отдадим зерно за налог, весной нечего будет сеять. Отмените нашему селению сбор налогов на этот год?',
'P02_A':'Буря разрушила причал. Корабли не могут разгрузиться, а грузчики сидят без работы. Дадите денег на новый причал?',
'P11_A':'В южном квартале нет воды. Каждое утро дети носят её в кувшинах через весь город. Дадите серебро на водопровод?',
'P06_A':'Новая дорога сократит путь к Кесарии на полдня. Но она пройдёт через оливковую рощу Матфия. Прикажете вырубить рощу?',
'P04_A':'Мы привезли комедию о жадном чиновнике. Народ будет смеяться, но ваш казначей может обидеться. Разрешите её сыграть?',
'P09_A':'Кесарии нужна новая статуя императора Тиберия. Половину оплатит моя семья. Дадите средства на вторую половину?'}
for n in d['nodes']:
    if n['id'] in T:n['text']=T[n['id']]
d['opening']=['P10_A','P02_A','P11_A','P06_A','P04_A','P09_A']
open(p,'w').write(s[:i]+json.dumps(d,ensure_ascii=False)+s[i+e:])
t=open(p).read();a='function getNext() {';assert t.count(a)==1
t=t.replace(a,a+' while(opening.length&&seen.has(opening[0]))opening.shift(); if(opening.length&&queue.has(opening[0]))return queue.get(opening[0]);');open(p,'w').write(t)
