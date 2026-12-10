import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BOOK_NAMES = {
    1: "Быт", 2: "Исх", 3: "Лев", 4: "Чис", 5: "Втор",
    6: "Нав", 7: "Суд", 8: "Руфь", 9: "1 Цар", 10: "2 Цар",
    11: "3 Цар", 12: "4 Цар", 13: "1 Пар", 14: "2 Пар", 15: "Ездр",
    16: "Неем", 19: "Пс", 23: "Ис", 24: "Иер", 26: "Иез", 27: "Дан",
    33: "Мих", 38: "Зах", 39: "Мал", 40: "Мф", 41: "Мк", 42: "Лк",
    43: "Ин", 44: "Деян",
}
CATEGORIES = {"power", "faith", "life", "nature"}
FACT_FIELDS = {"factId", "about", "cat", "src", "title", "short"}
SOURCE_FIELDS = {"scripture": {"ref", "verse", "quote"}, "history": {"source"}}
WORDS = re.compile(r"[^\W_]+(?:[-–‑’'][^\W_]+)*")
FACT_ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)+")
SENTENCE_END = re.compile(r"[.!?…]+(?=\s|$)")


def load_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def load_verses():
    tree = ET.parse(ROOT / "genealogy/src/rus-synodal.zefania.xml")
    verses = {
        (int(book.attrib["bnumber"]), int(chapter.attrib["cnumber"]), int(verse.attrib["vnumber"])):
        "".join(verse.itertext())
        for book in tree.findall("BIBLEBOOK")
        for chapter in book.findall("CHAPTER")
        for verse in chapter.findall("VERS")
    }
    john_js = (ROOT / "data/john-v1.js").read_text(encoding="utf-8-sig").strip()
    assignment, john_json = john_js.split("=", 1)
    if assignment.strip() != "window.BSA_TEXT":
        raise ValueError("Не найдено присваивание window.BSA_TEXT")
    verses.update({
        (43, chapter["n"], verse["n"]): verse["t"]
        for chapter in json.loads(john_json.rstrip(";"))["chapters"]
        for verse in chapter["verses"]
    })
    return verses


def check_scripture(fact, verses):
    location = fact.get("verse")
    if (
        not isinstance(location, dict)
        or location.keys() != {"book", "c", "v"}
        or any(type(number) is not int or number < 1 for number in location.values())
    ):
        return ["verse должен содержать целые положительные book, c и v"]

    book, chapter, number = (location[key] for key in ("book", "c", "v"))
    original = verses.get((book, chapter, number))
    if book not in BOOK_NAMES or original is None:
        return ["указанный стих отсутствует в источниках"]

    errors = []
    expected_ref = f"{BOOK_NAMES[book]} {chapter}:{number}"
    if fact.get("ref") != expected_ref:
        errors.append(f"ref должен быть {expected_ref}")
    quote = fact.get("quote")
    if not isinstance(quote, str) or not 3 <= len(WORDS.findall(quote)) <= 15:
        errors.append("quote должен содержать от 3 до 15 слов")
    elif not re.search(r"(?<!\w)" + re.escape(quote) + r"(?!\w)", original):
        errors.append("quote должен быть дословной подстрокой стиха по границам слов")
    return errors


def validate(facts, places, verses):
    errors = []
    counts = Counter()
    sources = Counter()
    fact_ids = set()
    descriptions = set()
    for position, fact in enumerate(facts, start=1):
        if not isinstance(fact, dict):
            errors.append(f"Запись {position} должна быть объектом")
            continue
        fact_id = fact.get("factId")
        label = fact_id if isinstance(fact_id, str) else f"запись {position}"
        issues = []
        about = fact.get("about")
        if not isinstance(about, str) or about not in places:
            issues.append("about отсутствует в пакете C")
        else:
            counts[about] += 1
            if isinstance(fact_id, str) and not fact_id.startswith(about.split(":", 1)[1] + "-"):
                issues.append("factId должен начинаться с ключа места")
        if not isinstance(fact_id, str) or not FACT_ID.fullmatch(fact_id):
            issues.append("factId должен быть в kebab-case латиницей")
        elif fact_id in fact_ids:
            issues.append("повтор factId")
        else:
            fact_ids.add(fact_id)

        category = fact.get("cat")
        if not isinstance(category, str) or category not in CATEGORIES:
            issues.append("недопустимая категория cat")
        for field, limit in (("title", 40), ("short", 220)):
            value = fact.get(field)
            if not isinstance(value, str) or not value or value != value.strip() or len(value) > limit:
                issues.append(f"{field} должен содержать от 1 до {limit} знаков без пробелов по краям")
            elif "!" in value:
                issues.append(f"{field} содержит восклицательный знак")
        short = fact.get("short")
        if isinstance(short, str):
            endings = list(SENTENCE_END.finditer(short))
            if not 1 <= len(endings) <= 2 or endings[-1].end() != len(short):
                issues.append("short должен состоять из одного или двух законченных предложений")
            normalized = " ".join(WORDS.findall(short.casefold()))
            if normalized in descriptions:
                issues.append("повтор текста short")
            descriptions.add(normalized)

        source_type = fact.get("src")
        if not isinstance(source_type, str) or source_type not in SOURCE_FIELDS:
            issues.append("недопустимый тип src")
        else:
            sources[source_type] += 1
            if fact.keys() != FACT_FIELDS | SOURCE_FIELDS[source_type]:
                issues.append("набор полей не соответствует типу источника")
            if source_type == "scripture":
                issues.extend(check_scripture(fact, verses))
            elif not isinstance(fact.get("source"), str) or not fact["source"].strip():
                issues.append("для history нужен непустой source")
        errors.extend(f"{label}: {issue}" for issue in issues)

    for about, name in places.items():
        minimum = 2
        maximum = 3 if about == "place:lazarus-tomb" else 6
        if not minimum <= counts[about] <= maximum:
            errors.append(f"{name}: {counts[about]} фактов, требуется {minimum}–{maximum}")
    return errors, counts, sources


def main():
    try:
        batch = load_json(HERE / "batch_C.json")
        facts = load_json(HERE / "out/C.json")
        if not isinstance(facts, list):
            raise ValueError("C.json должен содержать массив фактов")
        places = {place["id"]: place["name"] for place in batch}
        errors, counts, sources = validate(facts, places, load_verses())
    except (OSError, ValueError, ET.ParseError) as error:
        print(f"Ошибка чтения исходных данных: {error}", file=sys.stderr)
        return 1

    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1

    print(f"Проверка пройдена. {len(facts)} фактов, {len(places)} мест.")
    print(f"Писание: {sources['scripture']}. История: {sources['history']}.")
    for key, name in places.items():
        print(f"{name}: {counts[key]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
