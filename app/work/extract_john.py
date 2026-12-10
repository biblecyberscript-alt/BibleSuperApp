# Синодальный текст Ин 1–21 -> data/john.json и data/john-v1.js (window.BSA_TEXT)
import json, re, xml.etree.ElementTree as ET, pathlib
src = pathlib.Path(__file__).resolve().parents[2] / "лендинг BSA/map/raw/synodal/rus-synodal.zefania.xml"
root = ET.parse(src).getroot()
book = next(b for b in root.iter("BIBLEBOOK") if b.get("bnumber") == "43")
chs = []
for c in book.iter("CHAPTER"):
    n = int(c.get("cnumber"))
    vs = []
    for v in c.iter("VERS"):
        t = re.sub(r"\s+", " ", "".join(v.itertext())).strip()
        vs.append({"id": f"JHN.{n}.{v.get('vnumber')}", "n": int(v.get("vnumber")), "t": t})
    chs.append({"id": f"JHN.{n}", "n": n, "verses": vs})
out = {"book": "JHN", "name": "Евангелие от Иоанна", "short": "Ин", "translation": "SYNO", "chapters": chs}
d = pathlib.Path(__file__).resolve().parents[1] / "data"
(d / "john.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf8")
(d / "john-v1.js").write_text("window.BSA_TEXT=" + json.dumps(out, ensure_ascii=False) + ";\n", encoding="utf8")
print(len(chs), sum(len(c["verses"]) for c in chs), chs[3]["verses"][8]["t"])
