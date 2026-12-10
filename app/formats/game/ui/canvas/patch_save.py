import os
# Вставляет в save() подстановку лиц агентов (бенефициарии 9–14) вместо инициалов в жетонах и гнёздах приказа.
os.chdir(os.path.dirname(os.path.abspath(__file__)))
p = 'mk_v5.py'
s = open(p, encoding='utf-8').read()
OLD = '''def save(n, s, t):
    open(n, 'w', encoding='utf-8').write(s + '</div>\\n' + SCRIPT.replace('</x-dc>', '</x-dc>', 1))'''
NEW = '''HEADS = {'Прискус': '/_blob/0d08b5b051c949cb9cfc0c858f59c175', 'Фабий': '/_blob/46c2690dabb5007d3e5a6d409d51b253',
         'Парвус': '/_blob/ada361dac16f1133ad9497939db24560', 'Феликс': '/_blob/e23258da4a241714835ebe4f0357ad11'}
def faces(s):
    import re
    def coin(m):
        u = HEADS.get(m.group(4))
        if not u: return m.group(0)
        return f'<span class="coin"{m.group(1)}><img src="{u}" alt="" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;"></span><span class="tn"{m.group(3)}>{m.group(4)}</span>'
    s = re.sub(r'<span class="coin"([^>]*)>(.)</span>(\\s*)<span class="tn"([^>]*)>([А-Яа-я]+)</span>', lambda m: coin(type('M', (), {'group': lambda self, i: [m.group(0), m.group(1), m.group(2), m.group(4), m.group(5)][i]})()), s)
    def ini(m):
        u = HEADS.get(m.group(3))
        if not u: return m.group(0)
        return f'<img src="{u}" alt="" style="position: absolute; left: 50%; top: 6px; width: 46px; height: 46px; margin-left: -23px; border-radius: 50%; object-fit: cover;"><b{m.group(2)}>{m.group(3)}</b>'
    s = re.sub(r'<span class="ini"([^>]*)>.</span><b([^>]*)>([А-Яа-я]+)</b>', ini, s)
    return s
def save(n, s, t):
    open(n, 'w', encoding='utf-8').write(faces(s) + '</div>\\n' + SCRIPT.replace('</x-dc>', '</x-dc>', 1))'''
assert OLD in s
s = s.replace(OLD, NEW)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
