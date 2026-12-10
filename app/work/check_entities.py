"""Check the generated files and print annotated verses (John 4 by default)."""

import argparse
import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from runpy import run_path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "work" / "entities_src"
ENTITY_ID = r"(person|place|group):[a-z0-9]+(?:-[a-z0-9]+)*"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def span(row, verse):
    start, length = row["s"], row["l"]
    if type(start) is int and type(length) is int and 0 <= start < start + length <= len(verse):
        return verse[start:start + length]
    return None


def reference_verses(ref):
    match = re.fullmatch(r"JHN\.([1-9]\d*)\.([1-9]\d*)(?:-([1-9]\d*))?", ref)
    if not match:
        return []
    chapter, start, end = match.groups()
    return [f"JHN.{chapter}.{n}" for n in range(int(start), int(end or start) + 1)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("chapters", type=int, nargs="*", help="chapters to print (default: 4)")
    args = parser.parse_args()
    book = read_json(ROOT / "data" / "john.json")
    chapters = {chapter["n"]: chapter["verses"] for chapter in book["chapters"]}
    for chapter in args.chapters:
        if chapter not in chapters:
            parser.error(f"нет главы {chapter}")
    verses = {row["id"]: row["t"] for chapter in chapters.values() for row in chapter}
    verse_order = {ref: i for i, ref in enumerate(verses)}
    raw = (ROOT / "data" / "entities.json").read_text(encoding="utf-8")
    data = json.loads(raw)
    entities = data["entities"]
    definitions = read_json(SOURCE / "entities.json")
    errors = []

    def check(condition, message):
        if not condition:
            errors.append(message)

    def is_place(entity_id):
        return entities.get(entity_id, {}).get("type") == "place"

    javascript = (ROOT / "data" / "entities-v1.js").read_text(encoding="utf-8")
    check(javascript == f"window.BSA_ENTITIES={raw.rstrip()};\n", "JS и JSON различаются")
    check(set(entities) == set(definitions), "Набор сущностей отличается от исходного")
    check(data["events"] == read_json(SOURCE / "events.json"), "События отличаются от исходных")
    check(data["sections"] == read_json(SOURCE / "sections.json"), "Смысловые отрывки отличаются от исходных")
    allowed = defaultdict(set)
    local = defaultdict(set)
    excluded = set()
    for entity_id, definition in definitions.items():
        for form in definition.get("forms", []):
            allowed[form.lower()].add(entity_id)
        for ref, forms in definition.get("at", {}).items():
            check(f"JHN.{ref}" in verses, f"Нет стиха JHN.{ref} в словаре")
            for form in forms:
                local[(f"JHN.{ref}", form.lower())].add(entity_id)
        for ref, forms in definition.get("except", {}).items():
            check(f"JHN.{ref}" in verses, f"Нет стиха JHN.{ref} в исключениях")
            for form in forms:
                excluded.add((f"JHN.{ref}", form.lower(), entity_id))

    by_verse = defaultdict(list)
    by_entity = defaultdict(set)
    for mention in data["mentions"]:
        ref, entity_id = mention["v"], mention["e"]
        check(entity_id in entities, f"{ref}: неизвестная сущность {entity_id}")
        check(ref in verses, f"Нет стиха {ref} в упоминаниях")
        surface = span(mention, verses.get(ref, ""))
        if surface is None:
            errors.append(f"{ref}: смещение или длина вне стиха, {mention}")
            continue
        start, end = mention["s"], mention["s"] + mention["l"]
        verse = verses[ref]
        adjacent = verse[max(0, start - 1):start] + verse[end:end + 1]
        check(not re.search(r"\w", adjacent), f"{ref}: выделена часть слова {surface!r}")
        form = surface.lower()
        scoped = local.get((ref, form))
        check(
            entity_id in (scoped or allowed.get(form, ())) and (ref, form, entity_id) not in excluded,
            f"{ref}: {surface!r} не соответствует {entity_id}",
        )
        by_verse[ref].append(mention)
        by_entity[entity_id].add(ref)

    build_mentions = run_path(str(ROOT / "work" / "build_entities.py"))["build_mentions"]
    try:
        expected_mentions = build_mentions(verses, definitions)
    except ValueError as exc:
        errors.append(str(exc))
    else:
        check(data["mentions"] == expected_mentions, "Разметка упоминаний отличается от сборки по исходникам")

    for ref, mentions in by_verse.items():
        mentions.sort(key=lambda mention: mention["s"])
        end = 0
        for mention in mentions:
            check(mention["s"] >= end, f"{ref}: пересечение на позиции {mention['s']}")
            end = max(end, mention["s"] + mention["l"])

    for entity_id, entity in entities.items():
        match = re.fullmatch(ENTITY_ID, entity_id)
        check(match and match[1] == entity["type"], f"Некорректный ID или тип: {entity_id}")
        check(bool(entity["name"].strip()), f"{entity_id}: пустое имя")
        check(2 <= len(entity["short"].split()) <= 5, f"{entity_id}: short должен быть из 2–5 слов")
        check(isinstance(entity["aka"], list), f"{entity_id}: aka должен быть списком")
        if "new" in entity:
            check(entity["new"] is True and entity["type"] != "group", f"{entity_id}: неверный флаг new")
        refs = sorted(by_entity[entity_id], key=verse_order.__getitem__)
        check(bool(refs) and entity["firstRef"] == refs[0], f"{entity_id}: неверный firstRef")
        expected_chapters = sorted({int(ref.split(".")[1]) for ref in refs})
        check(entity["chapters"] == expected_chapters, f"{entity_id}: неверный список глав")

    route_sources = {route["id"]: route for route in read_json(SOURCE / "routes.json")}
    route_ids = set()
    for route in data["routes"]:
        route_id, ref = route["id"], route["v"]
        check(route_id not in route_ids, f"Повтор маршрута {route_id}")
        route_ids.add(route_id)
        check(ref in verses, f"{route_id}: нет стиха {ref}")
        source = route_sources.get(route_id, {})
        check(
            {key: value for key, value in route.items() if key not in ("s", "l")}
            == {key: value for key, value in source.items() if key != "text"},
            f"{route_id}: поля не совпадают с исходным маршрутом",
        )
        check(
            bool(source.get("text")) and span(route, verses.get(ref, "")) == source["text"],
            f"{route_id}: неверный выделенный фрагмент",
        )
        for entity_id in [route["from"], route["to"], *route.get("via", [])]:
            check(is_place(entity_id), f"{route_id}: неизвестное место {entity_id}")
        check(route["from"] != route["to"], f"{route_id}: совпадают пункты отправления и назначения")
        if "inferred" in route:
            check(route["inferred"] is True, f"{route_id}: неверный флаг inferred")
    check(route_ids == set(route_sources), "Набор маршрутов отличается от исходного")

    event_ids = set()
    event_chapters = set()
    for event in data["events"]:
        event_id, ref = event["id"], event["ref"]
        check(event_id.startswith("event:") and event_id not in event_ids, f"Некорректный ID {event_id}")
        event_ids.add(event_id)
        refs = reference_verses(ref)
        check(bool(refs) and all(v in verses for v in refs), f"{event_id}: неверная ссылка {ref}")
        if refs:
            event_chapters.add(int(ref.split(".")[1]))
        check(is_place(event["place"]), f"{event_id}: неизвестное место {event['place']}")
        for entity_id in event["participants"]:
            check(
                entities.get(entity_id, {}).get("type") in ("person", "group"),
                f"{event_id}: неизвестный участник {entity_id}",
            )
    check(event_chapters == set(chapters), "События должны охватывать все главы")

    section_refs = []
    for section in data["sections"]:
        ref = section["ref"]
        refs = reference_verses(ref)
        check(bool(refs) and all(v in verses for v in refs), f"Отрывок: неверная ссылка {ref}")
        section_refs.extend(refs)
    check(section_refs == list(verses), "Смысловые отрывки должны покрывать все стихи по порядку")

    counts = Counter(row["type"] for row in entities.values())
    print(f"Глав: {len(chapters)}. Стихов: {len(verses)}.")
    print(f"Сущностей: {len(entities)} (люди: {counts['person']}, места: {counts['place']}, группы: {counts['group']}).")
    print(f"Упоминаний: {len(data['mentions'])}. Маршрутов: {len(data['routes'])}. "
          f"Событий: {len(data['events'])}. Смысловых отрывков: {len(data['sections'])}.")
    print(f"Ошибок: {len(errors)}.")
    for error in errors:
        print(error)
    if errors:
        return 1

    for chapter in args.chapters or [4]:
        print(f"\nИн {chapter}")
        for verse in chapters[chapter]:
            annotated = verse["t"]
            for mention in reversed(by_verse[verse["id"]]):
                start, end = mention["s"], mention["s"] + mention["l"]
                annotated = f"{annotated[:start]}[{annotated[start:end]}|{mention['e']}]{annotated[end:]}"
            print(f"{verse['id']} {annotated}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
