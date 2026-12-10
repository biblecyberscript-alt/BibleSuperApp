import shutil
R = [
 ('formats/dossier/index.js', [
  ("name: 'Досье персонажей', version", "name: 'Персонажи', version"),
  ("{id: 'dossier', title: 'Досье персонажей', subtitle", "{id: 'dossier', title: 'Персонажи', subtitle"),
  ("title: 'Библиотека досье'", "title: 'Библиотека персонажей'"),
  ("{id: 'dossier', title: 'Досье персонажей', count", "{id: 'dossier', title: 'Персонажи', count"),
  ("label: 'Открыть досье'", "label: 'Открыть карточку'"),
  ("title: 'Открыть досье'", "title: 'Открыть карточку'"),
 ]),
 ('core/app-v3.js', [
  ("{ name: 'Досье', sub:", "{ name: 'Персонажи', sub:"),
  ("['book', 'Досье', 'Полная карточка каждого человека']", "['book', 'Полная карточка', 'Всё о каждом человеке в одном месте']"),
  ("data-p=\"' + esc(id) + '\">Досье</button></div>';", "data-p=\"' + esc(id) + '\">Подробнее</button></div>';"),
  (">Досье места</button>", ">Подробнее о месте</button>"),
  ("{ t: 'Карта и досье вместе'", "{ t: 'Карта и персонажи вместе'"),
 ]),
 ('formats/research/index.js', [
  ("'О «' + name + '» есть досье — загляни'", "'О «' + name + '» есть карточка — загляни'"),
 ]),
]
for f, reps in R:
    shutil.copy(f, f.replace('.js', '_before_name.js'))
    s = open(f, encoding='utf-8').read()
    for a, b in reps:
        assert s.count(a) == 1, (f, a, s.count(a))
        s = s.replace(a, b)
    open(f, 'w', encoding='utf-8', newline='').write(s)
print('ok')
