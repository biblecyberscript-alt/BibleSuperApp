import json
import re
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BOOK_NAMES = {
    1: "Быт", 2: "Исх", 3: "Лев", 4: "Чис", 5: "Втор", 6: "Нав",
    7: "Суд", 8: "Руфь", 9: "1 Цар", 10: "2 Цар", 11: "3 Цар", 12: "4 Цар",
    13: "1 Пар", 14: "2 Пар", 15: "Ездр", 16: "Неем", 19: "Пс", 23: "Ис",
    24: "Иер", 26: "Иез", 27: "Дан", 33: "Мих", 38: "Зах", 39: "Мал",
    40: "Мф", 41: "Мк", 42: "Лк", 43: "Ин", 44: "Деян",
}
CATEGORIES = {"power", "faith", "life", "nature"}
LARGE_PLACES = {
    "place:jerusalem", "place:jerusalem-temple", "place:samaria",
    "place:galilee", "place:capernaum", "place:judea", "place:galilee-sea",
}
SMALL_PLACES = {"place:sheep-gate", "place:salim", "place:lazarus-tomb"}
COMMON_FIELDS = {"factId", "about", "cat", "src", "title", "short"}
SOURCE_FIELDS = {"scripture": {"ref", "verse", "quote"}, "history": {"source"}}


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def load_verses():
    xml = ET.parse(ROOT / "genealogy/src/rus-synodal.zefania.xml")
    verses = {
        (int(book.attrib["bnumber"]), int(chapter.attrib["cnumber"]), int(verse.attrib["vnumber"])):
        "".join(verse.itertext())
        for book in xml.findall("BIBLEBOOK")
        for chapter in book.findall("CHAPTER")
        for verse in chapter.findall("VERS")
    }
    script = (ROOT / "data/john-v1.js").read_text(encoding="utf-8-sig").strip()
    john = json.loads(script.removeprefix("window.BSA_TEXT=").removesuffix(";"))
    verses.update({
        (43, chapter["n"], verse["n"]): verse["t"]
        for chapter in john["chapters"]
        for verse in chapter["verses"]
    })
    return verses


def valid_text(value, limit):
    return isinstance(value, str) and value == value.strip() and 0 < len(value) <= limit


def validate_scripture(fact, verses):
    verse = fact.get("verse")
    if not isinstance(verse, dict) or set(verse) != {"book", "c", "v"}:
        return ["verse должен содержать book, c и v"]
    book, chapter, number = (verse[key] for key in ("book", "c", "v"))
    if any(type(value) is not int or value < 1 for value in (book, chapter, number)):
        return ["книга, глава и стих должны быть целыми положительными числами"]
    verse_text = verses.get((book, chapter, number))
    if book not in BOOK_NAMES or not verse_text:
        return ["стих отсутствует в источнике"]

    errors = []
    if fact.get("ref") != f"{BOOK_NAMES[book]} {chapter}:{number}":
        errors.append("ref не соответствует verse")
    quote = fact.get("quote")
    if isinstance(quote, str) and quote == quote.strip() and quote in verse_text:
        words = re.findall(r"[^\W_]+(?:[-–][^\W_]+)*", quote)
        if not 3 <= len(words) <= 15:
            errors.append("в quote должно быть от 3 до 15 слов")
    else:
        errors.append("quote не является дословной подстрокой стиха")
    return errors


def validate_fact(fact, places, verses, seen_ids):
    errors = []
    fact_id = fact.get("factId")
    about = fact.get("about")
    if about not in places:
        errors.append("место отсутствует в пакете A")
    if not isinstance(fact_id, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)+", fact_id):
        errors.append("factId должен быть в формате kebab-case")
    else:
        if fact_id in seen_ids:
            errors.append("factId повторяется")
        seen_ids.add(fact_id)
        if about in places and not fact_id.startswith(about.removeprefix("place:") + "-"):
            errors.append("factId должен начинаться с ключа места")
    if fact.get("cat") not in CATEGORIES:
        errors.append("неизвестная категория")
    for field, limit in (("title", 40), ("short", 220)):
        if not valid_text(fact.get(field), limit):
            errors.append(f"{field} должен содержать от 1 до {limit} знаков")
    short = fact.get("short", "")
    if isinstance(short, str) and valid_text(short, 220):
        prose = re.sub(r"\b(?:до н\. э\.|н\. э\.)", "", short)
        if len(re.findall(r"[.!?](?=\s|$)", prose)) not in (1, 2) or "!" in short:
            errors.append("short должен состоять из 1–2 предложений без восклицаний")

    src = fact.get("src")
    if src not in SOURCE_FIELDS:
        errors.append("неизвестный тип источника")
    else:
        if set(fact) != COMMON_FIELDS | SOURCE_FIELDS[src]:
            errors.append("набор полей не соответствует формату")
        if src == "scripture":
            errors.extend(validate_scripture(fact, verses))
        elif not isinstance(fact.get("source"), str) or not fact["source"].strip():
            errors.append("у исторического факта должен быть источник")
    return errors


def main():
    batch = read_json(HERE / "batch_A.json")
    facts = read_json(HERE / "out/A.json")
    if not isinstance(facts, list):
        raise ValueError("A.json должен содержать массив фактов")
    places = {place["id"]: place["name"] for place in batch}
    verses = load_verses()
    seen_ids = set()
    errors = []
    place_counts = Counter()
    source_counts = Counter()
    category_counts = Counter()
    for position, fact in enumerate(facts, 1):
        if not isinstance(fact, dict):
            errors.append(f"Запись {position}: ожидался объект")
            continue
        label = fact.get("factId", f"Запись {position}")
        errors.extend(f"{label}: {error}" for error in validate_fact(fact, places, verses, seen_ids))
        place_counts[fact.get("about")] += 1
        source_counts[fact.get("src")] += 1
        category_counts[fact.get("cat")] += 1
    for place_id, name in places.items():
        minimum = 6 if place_id in LARGE_PLACES else 2
        maximum = 10 if place_id in LARGE_PLACES else 3 if place_id in SMALL_PLACES else 6
        count = place_counts[place_id]
        if not minimum <= count <= maximum:
            errors.append(f"{name}: {count} фактов, требуется {minimum}–{maximum}")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"A.json: {len(facts)} фактов, {len(places)} мест. Ошибок нет.")
    print("Источники:", ", ".join(f"{key}={source_counts[key]}" for key in SOURCE_FIELDS))
    print("Категории:", ", ".join(f"{key}={category_counts[key]}" for key in sorted(CATEGORIES)))
    for place_id, name in places.items():
        print(f"  {name}: {place_counts[place_id]}")


if __name__ == "__main__":
    main()
