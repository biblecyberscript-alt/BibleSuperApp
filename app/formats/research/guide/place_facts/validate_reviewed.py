import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter

from validate_C import (
    CATEGORIES, FACT_FIELDS, FACT_ID, HERE, SENTENCE_END, SOURCE_FIELDS,
    WORDS, check_scripture, load_json, load_verses,
)


LARGE_PLACES = {
    "jerusalem", "jerusalem-temple", "samaria", "galilee", "capernaum",
    "judea", "galilee-sea",
}
SMALL_PLACES = {"sheep-gate", "salim", "lazarus-tomb"}
FORBIDDEN_TERMS = re.compile(
    r"\b(?:стран(?:а|ы|е|у|ой|ою|ам|ами|ах)?|палестин(?:а|ы|е|у|ой|ою))\b",
    re.IGNORECASE,
)


def validate(facts, places, verses):
    errors = []
    counts = Counter()
    sources = Counter()
    seen_ids = set()
    seen_descriptions = set()

    for position, fact in enumerate(facts, 1):
        if not isinstance(fact, dict):
            errors.append(f"Запись {position} должна быть объектом")
            continue

        issues = []
        fact_id = fact.get("factId")
        about = fact.get("about")
        if not isinstance(about, str) or about not in places:
            issues.append("неизвестное место в about")
        else:
            counts[about] += 1

        if not isinstance(fact_id, str) or not FACT_ID.fullmatch(fact_id):
            issues.append("factId должен быть в kebab-case латиницей")
        else:
            if fact_id in seen_ids:
                issues.append("повтор factId")
            seen_ids.add(fact_id)
            if isinstance(about, str) and about in places:
                if not fact_id.startswith(about.removeprefix("place:") + "-"):
                    issues.append("factId должен начинаться с ключа места")

        category = fact.get("cat")
        if not isinstance(category, str) or category not in CATEGORIES:
            issues.append("недопустимая категория cat")

        for field, limit in (("title", 40), ("short", 220)):
            value = fact.get(field)
            if not isinstance(value, str) or not value.strip() or value != value.strip() or len(value) > limit:
                issues.append(f"{field} должен содержать от 1 до {limit} знаков без пробелов по краям")
            elif "!" in value or FORBIDDEN_TERMS.search(value):
                issues.append(f"{field} содержит восклицание или запрещенный термин")

        short = fact.get("short")
        if isinstance(short, str):
            sentence_text = re.sub(r"\bн\. э\.(?=\s)", "нашей эры", short)
            endings = list(SENTENCE_END.finditer(sentence_text))
            if not 1 <= len(endings) <= 2 or endings[-1].end() != len(sentence_text):
                issues.append("short должен состоять из одного или двух законченных предложений")
            normalized = " ".join(WORDS.findall(short.casefold()))
            if normalized in seen_descriptions:
                issues.append("повтор текста short")
            seen_descriptions.add(normalized)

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

        errors.extend(f"{fact_id or position}: {issue}" for issue in issues)

    for about, name in places.items():
        key = about.removeprefix("place:")
        minimum, maximum = 2, 6
        if key in LARGE_PLACES:
            minimum, maximum = 6, 10
        elif key in SMALL_PLACES:
            maximum = 3
        if not minimum <= counts[about] <= maximum:
            errors.append(f"{name}: {counts[about]} фактов, требуется {minimum}–{maximum}")

    return errors, counts, sources


def main():
    try:
        batches = [load_json(HERE / f"batch_{name}.json") for name in "ABC"]
        places = {place["id"]: place["name"] for batch in batches for place in batch}
        facts = load_json(HERE / "out/reviewed.json")
        if not isinstance(facts, list):
            raise ValueError("reviewed.json должен содержать массив фактов")
        errors, counts, sources = validate(facts, places, load_verses())
    except (OSError, ValueError, ET.ParseError) as error:
        print(f"Ошибка чтения данных: {error}", file=sys.stderr)
        return 1

    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1

    print(f"Проверка пройдена. {len(facts)} фактов, {len(places)} мест, 0 ошибок.")
    print(f"Писание: {sources['scripture']}. История: {sources['history']}.")
    for about, name in places.items():
        print(f"{name}: {counts[about]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
