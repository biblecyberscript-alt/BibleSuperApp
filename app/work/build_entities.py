"""Build the John entity index from the curated rules and the BSA catalogs."""

import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "work" / "entities_src"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def load_catalog():
    characters = ROOT.parent / "Персонажи карточек BSA/constructor/data/characters_src.json"
    map_sources = ROOT.parent / "лендинг BSA/map/pipeline"
    catalog = {f"person:{row['id']}": row["name"] for row in read_json(characters)}
    paths = sorted(map_sources.glob("content_src_*.json"))
    if not paths:
        raise FileNotFoundError(map_sources)
    for path in paths:
        data = read_json(path)
        for kind in ("areas", "places", "regions"):
            for row in data.get(kind, []):
                catalog[f"place:{row['key']}"] = row["name"]
    return catalog


def build_mentions(verses, definitions):
    global_forms = defaultdict(list)
    local_forms = defaultdict(lambda: defaultdict(list))
    exceptions = set()
    for entity_id, definition in definitions.items():
        for form in definition.get("forms", []):
            global_forms[form.lower()].append(entity_id)
        for ref, forms in definition.get("at", {}).items():
            for form in forms:
                local_forms[f"JHN.{ref}"][form.lower()].append(entity_id)
        for ref, forms in definition.get("except", {}).items():
            for form in forms:
                exceptions.add((f"JHN.{ref}", form.lower(), entity_id))

    for ref in local_forms.keys() | {case[0] for case in exceptions}:
        if ref not in verses:
            raise ValueError(f"Неизвестный стих в словаре: {ref}")

    mentions = []
    for ref, verse in verses.items():
        forms = {
            form: set(local_forms[ref].get(form) or global_forms[form])
            for form in global_forms.keys() | local_forms[ref].keys()
        }
        candidates = []
        for form, entity_ids in forms.items():
            matches = list(re.finditer(rf"(?<!\w){re.escape(form)}(?!\w)", verse, re.IGNORECASE))
            if not matches:
                continue
            available = entity_ids - {entity for entity in entity_ids if (ref, form, entity) in exceptions}
            if len(available) > 1:
                raise ValueError(f"{ref}: неоднозначная форма {form!r}: {sorted(available)}")
            if available:
                entity_id = next(iter(available))
                candidates.extend((match.start(), -len(match[0]), entity_id) for match in matches)

        used = set()
        end = 0
        for start, negative_length, entity_id in sorted(candidates):
            if start < end:
                continue
            length = -negative_length
            mentions.append({"v": ref, "e": entity_id, "s": start, "l": length})
            end = start + length
            used.add((verse[start:end].lower(), entity_id))

        for form, entity_ids in local_forms[ref].items():
            for entity_id in entity_ids:
                if (form, entity_id) not in used:
                    raise ValueError(f"{ref}: не размечено {form!r} для {entity_id}")
    return mentions


def build():
    book = read_json(ROOT / "data" / "john.json")
    verses = {
        verse["id"]: verse["t"]
        for chapter in book["chapters"]
        for verse in chapter["verses"]
    }
    definitions = read_json(SOURCE / "entities.json")
    catalog = load_catalog()
    mentions = build_mentions(verses, definitions)

    refs = defaultdict(list)
    for mention in mentions:
        refs[mention["e"]].append(mention["v"])

    entities = {}
    for entity_id, definition in definitions.items():
        kind, _ = entity_id.split(":", 1)
        entity_refs = refs[entity_id]
        if not entity_refs:
            raise ValueError(f"Нет упоминаний для {entity_id}")
        entities[entity_id] = {
            "type": kind,
            "name": definition.get("name") or catalog[entity_id],
            "short": definition["short"],
            "aka": definition.get("aka", []),
            "firstRef": entity_refs[0],
            "chapters": sorted({int(ref.split(".")[1]) for ref in entity_refs}),
        }
        if kind != "group" and entity_id not in catalog:
            entities[entity_id]["new"] = True

    routes = []
    for route in read_json(SOURCE / "routes.json"):
        anchor = route.pop("text")
        verse = verses[route["v"]]
        if not anchor or verse.count(anchor) != 1:
            raise ValueError(f"{route['id']}: нужен один точный фрагмент {anchor!r}")
        routes.append({**route, "s": verse.index(anchor), "l": len(anchor)})

    return {
        "entities": entities,
        "mentions": mentions,
        "routes": routes,
        "events": read_json(SOURCE / "events.json"),
        "sections": read_json(SOURCE / "sections.json"),
    }


if __name__ == "__main__":
    payload = json.dumps(build(), ensure_ascii=False, indent=2)
    (ROOT / "data" / "entities.json").write_text(payload + "\n", encoding="utf-8", newline="\n")
    (ROOT / "data" / "entities-v1.js").write_text(
        f"window.BSA_ENTITIES={payload};\n", encoding="utf-8", newline="\n"
    )
