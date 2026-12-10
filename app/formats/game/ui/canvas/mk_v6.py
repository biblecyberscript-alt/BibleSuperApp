import os, json
# Экраны v6 «Слон в претории» на утверждённом едином окне и правиле колоды. Тексты — PLAYTHROUGHS.md, путь «Застава (мытарь)», дословно.
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'mk_win.py'), encoding='utf-8').read().split('\nS0 = [50')[0])

FONT = '<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&amp;display=swap" rel="stylesheet">\n'
CSS6 = '''
.hand{font:500 22px/27px Caveat,cursive;color:#2A221C}
.old{font:500 21px/26px Caveat,cursive;color:#3A3128;letter-spacing:.01em}
.old p:nth-child(odd){transform:rotate(-.6deg)}
.old p:nth-child(even){transform:rotate(.5deg)}
.boss{font:400 15px/22px Roboto,sans-serif;color:#2A221C}
.who{font:700 11px/14px Roboto,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#7A6B5A}
.q{border-left:2px solid rgba(42,34,28,.3);padding-left:10px;font:italic 400 15px/21px Roboto,sans-serif;color:#2A221C}
.dots{display:flex;gap:5px;justify-content:flex-end}
.dots i{width:6px;height:6px;border-radius:50%;background:rgba(42,34,28,.22)}
.dots i.on{background:#241C17}
.sheet2{position:absolute;left:24px;right:24px;top:146px;height:234px;border-radius:18px;background:#E2D8C8;box-shadow:0 6px 14px rgba(0,0,0,.3)}
'''
def H6(t, post, purse, sub, case, rule, sc, bg=DAY):
    s = H(t, bg, post, purse, sub, case, rule, sc).replace('</style>', CSS6 + '</style>')
    return s.replace('<style>', FONT + '<style>', 1)
def who(s): return f'<span class="who">{s}</span>'
def dots(n, k): return '<div class="dots" aria-hidden="true">' + ''.join(f'<i class="{"on" if i == k else ""}"></i>' for i in range(n)) + '</div>'
def pic(svg): return f'<svg width="250" height="250" viewBox="0 0 250 250" aria-hidden="true" style="position: absolute; left: 0; top: 0;">{svg}</svg>'
def picture(svg, plate):
    return card('night', None, 'X', '', '', pic(svg)).replace("font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;\">X", "font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;\">" + plate)
DESK0 = '  <div class="desk"></div>\n'
out = []
def put(n, s, t): save(n, s, t); out.append((n, t))

HARBOUR = '<rect x="0" y="0" width="250" height="250" fill="#3D4A55"/><rect x="0" y="120" width="250" height="130" fill="#2B3843"/><path d="M60 118l18-40v40zM70 118h40l-6 8H74z" fill="#C8B79A"/><path d="M150 112l12-28v28zM156 112h28l-4 6h-20z" fill="#A9967A"/><path d="M204 116l9-20v20zM208 116h20l-3 5h-14z" fill="#8F7E66"/><rect x="0" y="0" width="250" height="250" fill="none" stroke="#5A4130" stroke-width="22"/><path d="M125 0v250M0 125h250" stroke="#5A4130" stroke-width="8"/><path d="M40 238c10-14 26-18 40-12l12 6-8 10H44z" fill="#D9B48C"/>'
CURTAIN = '<rect width="250" height="250" fill="#2A221B"/><path d="M20 10c20 60 0 150 18 230h60c-20-80 4-170-14-230z" fill="#6E5A44"/><path d="M110 10c16 60-6 150 10 230h40c-14-80 6-170-8-230z" fill="#5E4C39"/><path d="M175 150h40l-6 70h-28z" fill="#8A6A44"/><ellipse cx="195" cy="150" rx="20" ry="6" fill="#A5835A"/>'
DRAW = '<rect width="250" height="250" fill="#F4EFE6"/><path d="M30 180h190" stroke="#7FA7D8" stroke-width="6" stroke-linecap="round"/><path d="M40 190c30 8 60 10 90 6s60-10 80-4" stroke="#7FA7D8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M150 172l2-70" stroke="#5A4130" stroke-width="4"/><path d="M152 104l40 48h-40z" fill="#D64B3C"/><path d="M118 172h70l-10 14h-50z" fill="#8A5A3A"/><rect x="40" y="70" width="70" height="80" fill="none" stroke="#5A4130" stroke-width="4"/><circle cx="74" cy="118" r="10" fill="none" stroke="#2A221C" stroke-width="3"/><path d="M74 128v18M64 136h20" stroke="#2A221C" stroke-width="3" stroke-linecap="round"/><circle cx="205" cy="40" r="16" fill="#F2C94C"/>'
BOOK = '<rect width="250" height="250" fill="#2E261F"/><path d="M30 70l95 12 95-12v130l-95 12-95-12z" fill="#E9DCC4"/><path d="M125 82v130" stroke="#B8A98F" stroke-width="2"/><path d="M45 95h60M45 108h60M45 121h45M145 100h60M145 113h60" stroke="#B8A98F" stroke-width="2"/>'
ENVELOPE = '<rect width="250" height="250" fill="#2A221B"/><rect x="40" y="70" width="170" height="110" rx="4" fill="#E2D3B5" transform="rotate(-4 125 125)"/><path d="M44 76l81 56 85-62" fill="none" stroke="#B8A57F" stroke-width="2" transform="rotate(-4 125 125)"/><circle cx="125" cy="130" r="14" fill="#7A2E24"/>'
HOOD = '<path d="M125 50c-28 0-44 24-44 54 0 16 5 27 11 35-24 9-36 28-36 61h138c0-33-12-52-36-61 6-8 11-19 11-35 0-30-16-54-44-54z" fill="#15110D"/><path d="M125 80c-14 0-22 13-22 29s8 28 22 28 22-11 22-28-8-29-22-29z" fill="#2A221B"/><rect x="40" y="200" width="170" height="24" rx="3" fill="#E9DCC4"/>'

S1 = [50, 50, 50, 50]
# Y1 · вступление, кадр 1: письмо героя отцу — единственный голос героя, почерк
s = H6('Y1 · Вступление: письмо отцу', 'ЗАМЕСТИТЕЛЬ', 80, None, 0, '<b>ВСТУПЛЕНИЕ · 1/5</b>Письмо отцу в Сихарь', scales(S1))
s += win('<div class="hand"><p>Отец, мы в Кесарии. Ноа считает корабли из окна и говорит, что их больше, чем овец у дяди.</p></div>\n    ' + dots(5, 0), 'doc')
s += DECK + picture(HARBOUR, 'ОКНО НА ГАВАНЬ') + DESK0
put('R16-Y1-Pismo1.dc.html', s, 'Y1 · Вступление: письмо отцу, кадр 1 (почерк героя)')

# Y2 · вступление, кадр 5: подпись
s = H6('Y2 · Вступление: подпись', 'ЗАМЕСТИТЕЛЬ', 80, None, 0, '<b>ВСТУПЛЕНИЕ · 5/5</b>Письмо отцу в Сихарь', scales(S1))
s += win('<div class="hand"><p>Лекари здесь, говорят, с александрийских кораблей. Кланяйся Гаризиму.</p><p style="text-align: right; margin-top: 6px;">Твой Агафон.</p></div>\n    ' + dots(5, 4), 'doc')
s += DECK + picture(CURTAIN, 'ЗА ЗАНАВЕСКОЙ КАШЕЛЬ') + DESK0
put('R16-Y2-Pismo5.dc.html', s, 'Y2 · Вступление: кадр 5, подпись')

# Y3 · визит из 2–3 карт: тот же говорящий, облачко перелистнулось; тихий признак — лист под окном
HN = '''<div class="hint" style="left: 22px;">Принять знакомство<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; left: -12px; top: 12px;"><path d="M14 0L0 9l14 3z" fill="#CDBFA8"/></svg></div>
<div class="hint" style="right: 22px;">Вежливо отказать<svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" style="position: absolute; right: -12px; top: 12px;"><path d="M0 0l14 9L0 12z" fill="#CDBFA8"/></svg></div>
'''
s = H6('Y3 · Визит: продолжение', 'ЗАМЕСТИТЕЛЬ', 80, None, 0, '<b>СМЕНА 1 · 2/6</b>Прилагать смету к каждому расходу.', scales([55, 50, 45, 45]))
s += '  <!-- Тихий признак продолжения разговора: прежний лист выглядывает из-под окна -->\n  <div class="sheet2" aria-hidden="true"></div>\n'
s += win(txt('Раз мы друзья… у меня есть лекарь, грек, хороший. Для вашей девочки. Недорого, а расплатимся потом. Я ведь не для себя, друг мой. Для неё.') + '\n    ' + ask('Позволите прислать лекаря — или обойдётесь сами?', '17px/23px'), 'paper', 'down')
s += DECK + card('treas', 'numeriy', 'Казначей', 'Нумерий') + HN + desk_dep('sack', 'мокрый мешок')
put('R16-Y3-Prodolzhenie.dc.html', s, 'Y3 · Визит из 2–3 карт: тот же говорящий, лист выглядывает из-под окна')

# Y4 · длинная реплика: прокрутка внутри окна, свайп только по карте
s = H6('Y4 · Длинная реплика', 'ЗАМЕСТИТЕЛЬ', 140, None, 4, '<b>СМЕНА 2 · 7/7</b>Оставлять запись по каждой жалобе.', scales([70, 45, 55, 88], glow=(3,)))
s += win(txt('Друг мой, в книге излишек, а излишек, как ни странно, хуже нехватки. Ревизор уже разлиновал лист для имён. Не приложим список — залог возьмут с вас, а не с меня. Меня-то никто не спросит.', '400 16px/23px') + '\n    ' + ask('Назовёте дарителей — или возьмёте залог на себя?', '17px/23px'), 'paper', 'down', mid=False, more=True)
s += DECK + card('treas', 'numeriy', 'Казначей', 'Нумерий') + desk_dep('book', 'платёжная книга')
put('R16-Y4-Dlinnaya.dc.html', s, 'Y4 · Длинная реплика: прокрутка в окне, свайп только по карте')

# Y5 · рисунок Ноа: карта без выбора, приносит тот, кого нет в кадре
DRAWCARD = '''  <div class="card" style="background: #F4EFE6;">
    ''' + pic(DRAW) + '''
    <span style="position: absolute; left: 22px; top: 18px; font: 700 22px/24px Caveat, cursive; color: #2F5FA8; transform: rotate(-5deg);">Папе. Это наш<br>корабль в Рим.</span>
  </div>
'''
TOLLR = '<b>СМЕНА 3 · 4/7</b>Сверять расписку с числом мешков.'
s = H6('Y5 · Рисунок Ноа', 'МЫТАРЬ', 31, 'ЛЕЧЕНИЕ ✓', 7, TOLLR, scales([50, 55, 45, 50]), TOLL)
s += win(who('Помощник-счётчик Симеон') + '\n    ' + txt('Мальчишка с дороги принёс. Сказал — от дочки нашего мытаря.', '400 17px/24px', '#2A221C'), 'paper', 'left')
s += DECK + DRAWCARD + '  <span style="position: absolute; left: 0; right: 0; top: 668px; text-align: center; font: 400 9px/12px \'JetBrains Mono\', monospace; letter-spacing: .14em; color: #B3A48D;">НАЖАТЬ — ПОЛОЖИТЬ НА СТОЛ</span>\n' + desk_poor('book', 'книга сборов')
put('R16-Y5-Risunok.dc.html', s, 'Y5 · Рисунок Ноа: карта без выбора, принёсший говорит из-за кадра')

# Y6 · рисунок лежит на столе до конца смены; следующий визит с выпиской
DRAWMINI = '<div class="prop" aria-label="На столе: рисунок дочери"><i style="width: 56px; height: 48px; background: #F4EFE6; transform: rotate(5deg);"><svg width="52" height="44" viewBox="0 0 250 210" aria-hidden="true">' + DRAW.replace('<rect width="250" height="250" fill="#F4EFE6"/>', '') + '</svg></i><span>рисунок Ноа</span></div>'
s = H6('Y6 · Рисунок на столе', 'МЫТАРЬ', 31, 'ЛЕЧЕНИЕ ✓', 7, '<b>СМЕНА 3 · 5/7</b>Сверять расписку с числом мешков.', scales([50, 55, 45, 50]), TOLL)
s += win(txt('Один рейс остался, господин мытарь. В Иудее крестят Его ученики, у сходней очередь. Квинт платит за место без очереди.') + '\n    <p class="q"><span style="color: #7A6B5A;">Аммон передаёт слова Иоанна со слов перевозчиков:</span> «Ему должно расти, а мне умаляться.»</p>\n    ' + ask('Отдадите рейс его обозу?', '17px/23px'), 'paper', 'down', mid=False, more=True)
s += DECK + card('people', 'ammon', 'Перевозчик', 'Аммон')
s += f'''  <div class="desk poor"></div>
  <div style="position: absolute; left: 0; right: 0; bottom: 24px; display: flex; justify-content: center; gap: 22px;">{prop('doc', 'весло парома').replace('doc', 'doc')}{DRAWMINI}</div>
'''
put('R16-Y6-NaStole.dc.html', s, 'Y6 · Рисунок лежит на столе до конца смены')

# Дом, письма, концовка — вечер; дом и концовка на заставе
LAMPH = '''<span class="flame" style="top: 40px; left: 64px;"></span>
    <div style="position: absolute; left: 52px; top: 70px; width: 42px; height: 22px; border-radius: 50% 50% 40% 40%; background: linear-gradient(180deg,#B48A55,#7A5A33); box-shadow: 0 10px 18px rgba(0,0,0,.5);"></div>'''
HOMEC = lambda p: card('night', None, 'X', '', '', LAMPH + '\n    <div style="position: absolute; left: 118px; top: 60px; width: 96px; height: 120px; background: #F4EFE6; transform: rotate(6deg); box-shadow: 0 10px 20px rgba(0,0,0,.5);"><svg width="96" height="120" viewBox="0 0 250 250" aria-hidden="true">' + DRAW.replace('<rect width="250" height="250" fill="#F4EFE6"/>', '') + '</svg></div>').replace("font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;\">X", "font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;\">" + p)
HS = ('МЫТАРЬ · ДОМ', 31, 'ЛЕЧЕНИЕ ✓', 13, '<b>ДОМ 3</b>Конец месяца на заставе', scales([45, 55, 50, 45]))

# Y7 · дом: реплика семьи после ведомости (без лиц, хвостик сбоку)
s = H6('Y7 · Дом: слово семьи', *HS, bg=EVE)
s += win(who('Ноа') + '\n    ' + txt('Пап, у меня внутри песок. Посиди рядом.', '400 20px/27px', '#2A221C'), 'paper', 'right')
s += DECK + HOMEC('ДОМ · ЗАСТАВА ПОД ИЕРИХОНОМ') + '  <div class="desk poor"></div>\n'
put('R16-Y7-Semya.dc.html', s, 'Y7 · Дом: реплика семьи после ведомости — без лиц, хвостик сбоку')

# Y8 · письмо отца (дом 2): неровный старческий почерк, выписка, прокрутка
s = H6('Y8 · Письмо отца', 'МЫТАРЬ · ДОМ', 439, 'ЛЕЧЕНИЕ ✓', 4, '<b>ДОМ 2</b>Письмо из Сихаря', scales([50, 50, 50, 60]), EVE)
s += win(meta('ОТЕЦ ДОСИФЕЙ · ИЗ СИХАРЯ') + '\n    <div class="old"><p>У нас в Сихаре было дело. Женщина от колодца позвала весь город к Иудею из Галилеи. Он прожил у нас два дня.</p></div>\n    <p class="q">Соседи говорили женщине: «уже не по твоим речам веруем, ибо сами слышали и узнали, что Он истинно Спаситель мира, Христос.»</p>\n    <div class="old"><p>Не знаю, что думать. Ты учёный, ты разберёшь. Поцелуй Ноа.</p></div>', 'doc', None, mid=False, more=True)
s += DECK + picture(ENVELOPE, 'ПИСЬМО ИЗ СИХАРЯ') + '  <div class="desk poor"></div>\n'
put('R16-Y8-OtecDom.dc.html', s, 'Y8 · Письмо отца в доме 2: неровный почерк, выписка, прокрутка')

# Y9 · катсцена перевода, кадр 3
s = H6('Y9 · Катсцена перевода', 'МЫТАРЬ', 31, 'ЗАПАС 439', 4, '<b>ПЕРЕВОД · 3/4</b>Застава у иорданской переправы', scales([50, 50, 50, 50]), TOLL)
s += win(who('Откупщик Квинт') + '\n    ' + txt('Книга твоя, мытарь. Мешок без бирки — твой убыток. Остальное считаю я.', '400 18px/25px', '#2A221C') + '\n    ' + dots(4, 2), 'paper', 'down')
s += DECK + card('boss', 'quintus', 'Откупщик', 'Квинт') + '  <div class="desk poor"></div>\n'
put('R16-Y9-Perevod.dc.html', s, 'Y9 · Катсцена перевода: кадр 3 из 4')

ES = ('МЫТАРЬ', 31, 'ЗАПАС 398', 14, '<b>КОНЦОВКА</b>Дело с именем', scales([45, 55, 50, 45]))
BOOKC = card('night', None, 'X', '', '', pic(BOOK) + '\n    <span style="position: absolute; left: 140px; top: 128px; font: 700 26px/28px Caveat, cursive; color: #2A221C; transform: rotate(-4deg);">Иисус</span>').replace("font: 900 21px/23px Roboto, sans-serif; text-transform: uppercase; color: #F6EFE3;\">X", "font: 400 9px/12px 'JetBrains Mono', monospace; letter-spacing: .14em; color: #CDBFA8;\">КНИГА СБОРОВ · СВОБОДНЫЙ ЛИСТ")

# Y10 · концовка: сцена имени
s = H6('Y10 · Концовка: имя', *ES, bg=EVE)
s += win(who('Путник из Иерусалима') + '\n    ' + txt('Исцелённый пошёл к иудеям и сказал: исцелил меня Иисус. Имя я запомнил.', '400 18px/25px', '#2A221C'), 'paper', 'left')
s += DECK + BOOKC + desk_poor('book', 'книга сборов')
put('R16-Y10-Imya.dc.html', s, 'Y10 · Концовка: сцена имени (путник из-за кадра)')

# Y11 · письмо начальника: деловой почерк
s = H6('Y11 · Письмо начальника', *ES, bg=EVE)
s += win(meta('ОТКУПЩИК КВИНТ · ПРЕДПИСАНИЕ') + '\n    <div class="boss"><p>Считаешь сносно, мытарь. Мешки целы. К Пасхе сведи книгу сборов, строки без расписок не закрывай.</p><p style="margin-top: 6px;">Учти. Бравус подал новый ордер на премию. Сметы нет, и ты не спросил.</p><p style="margin-top: 6px;">Между делом. Квитанции о взносах ушли во взыскание. Соседи считают не хуже меня.</p></div>', 'doc', None, mid=False, more=True)
s += DECK + BOOKC + desk_poor('book', 'книга сборов')
put('R16-Y11-Nachalnik.dc.html', s, 'Y11 · Концовка: письмо начальника — деловая рука')

# Y12 · письмо отца в концовке
s = H6('Y12 · Письмо отца', *ES, bg=EVE)
s += win(meta('ОТЕЦ ДОСИФЕЙ') + '\n    <div class="old"><p>Слышал, ты теперь при заставе под Иерихоном. Дорога та же, что ведёт в Сихарь.</p><p>Откупщик, пишешь, считает людей мешками. Ты считай по-людски.</p><p>Ты спрашивал, где Он. У нас говорят, снова в Галилее. Люди с дороги видели.</p><p>Иерихонская дорога тёплая. Бери плащ, ночью с Иордана тянет.</p><p>Приезжай, когда сможешь. Расскажешь, что сам думаешь.</p></div>', 'doc', None, mid=False, more=True)
s += DECK + picture(ENVELOPE, 'ПИСЬМО ИЗ СИХАРЯ') + desk_poor('book', 'книга сборов')
put('R16-Y12-OtecKonec.dc.html', s, 'Y12 · Концовка: письмо отца')

# Y13 · слово семьи и кнопки
s = H6('Y13 · Слово семьи', *ES, bg=EVE)
s += win(who('Жена') + '\n    ' + txt('Ноа спит. Кашляет меньше, чем в Кесарии. Не обольщайся, но лампу не гаси.', '400 19px/27px', '#2A221C'), 'paper', 'right')
s += DECK + HOMEC('ДОМ · ЛАМПА НЕ ПОГАШЕНА') + '  <div class="desk poor"></div>\n'
put('R16-Y13-Final.dc.html', s, 'Y13 · Концовка: слово семьи · утверждено (кнопки — в финальной карте)')

d = json.load(open('canvas.json', encoding='utf-8'))
for i, (n, t) in enumerate(out):
    if n not in d['boards']:
        d['boards'][n] = {'x': 470 * (i % 5), 'y': 20968 + 1110 * (i // 5), 'w': 390, 'h': 844, 'title': t}; d['order'].append(n)
    else:
        d['boards'][n]['title'] = t
d['notes']['r16'] = {'x': 0, 'y': 20718, 'text': '«Слон в претории» v6 · путь «Застава»: письмо отцу, визит из нескольких карт, длинные реплики, рисунок Ноа, дом без голоса героя, письма и концовка', 'kind': 'title1', 'maxW': 2270}
d['notes']['legend16'] = {'x': 2350, 'y': 20968, 'w': 360, 'fill': 'orange', 'text': 'Почерки: герой (только вступление) — Caveat ровный; отец — Caveat неровный, строки чуть наклонены; начальник — деловой шрифт без наклона; Пилат — сухой римский (как в V4).\n\nПродолжение визита: портрет на месте, облачко перелистывается, из-под окна выглядывает прежний лист (без номера шага).\n\nРисунок Ноа: карта без выбора, по нажатию ложится на стол рядом с предметом посетителя до конца смены.\n\nСемья и принёсший рисунок говорят из-за кадра — хвостик сбоку; лиц нет.\n\nЧисла кошелька и шкал на этих экранах условные; тексты — PLAYTHROUGHS.md дословно.'}
json.dump(d, open('canvas.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('canvas ok', len(out))
