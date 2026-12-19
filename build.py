"""Turn notes/*.md into notes.json and bump the offline cache version.
Note format: '# Name', then each page starts with '## Title' followed by its markdown (see README)."""
import json, pathlib, re, hashlib
root = pathlib.Path(__file__).parent
chars = []
# Home list order: ids in notes/order.txt first (top to bottom), then any others alphabetically.
order = [l.strip() for l in (root / "notes" / "order.txt").read_text().splitlines() if l.strip()] if (root / "notes" / "order.txt").exists() else []
files = sorted((root / "notes").glob("*.md"), key=lambda f: (order.index(f.stem) if f.stem in order else len(order), f.stem))
for f in files:
    text = f.read_text()
    name = re.search(r"^# (.+)$", text, re.M).group(1).strip()
    parts = re.split(r"^## (.+)$", text, flags=re.M)[1:]
    pages = [{"title": t.strip(), "body": b.strip("\n")} for t, b in zip(parts[::2], parts[1::2])]
    # Optional matchup pages: notes/matchups/<id>.md, each section '## slug: Name'.
    m = root / "notes" / "matchups" / f"{f.stem}.md"
    matchups = {}
    if m.exists():
        mparts = re.split(r"^## (.+)$", m.read_text(), flags=re.M)[1:]
        for head, body in zip(mparts[::2], mparts[1::2]):
            slug, mname = [x.strip() for x in head.split(":", 1)]
            matchups[slug] = {"name": mname, "body": body.strip("\n")}
    chars.append({"id": f.stem, "name": name, "pages": pages, "matchups": matchups})
# Extra page sets on the home screen next to the Glossary (e.g. Techniques): notes/extra/<id>.md, same format as a character.
extras = []
for f in sorted((root / "notes" / "extra").glob("*.md")):
    text = f.read_text()
    parts = re.split(r"^## (.+)$", text, flags=re.M)[1:]
    extras.append({"id": f.stem, "name": re.search(r"^# (.+)$", text, re.M).group(1).strip(),
                   "pages": [{"title": t.strip(), "body": b.strip("\n")} for t, b in zip(parts[::2], parts[1::2])], "matchups": {}})
gloss = [l.split(" = ", 1) for l in (root / "notes" / "glossary.txt").read_text().splitlines() if " = " in l]
out = json.dumps({"characters": chars, "extras": extras, "glossary": gloss}, indent=1)
(root / "notes.json").write_text(out)
files = ["index.html", "app.js", "style.css", "notes.json"]
h = hashlib.sha1(b"".join((root / p).read_bytes() for p in files + ["manifest.json", "icon-180.png", "icon-512.png"])).hexdigest()[:8]
sw = (root / "sw.js").read_text()
# Precache fighter images so portraits work offline from the first launch.
imgs = sorted(f"img/{d}/{p.name}" for d in ("fighters", "home") for p in (root / "img" / d).glob("*.webp"))
sw = re.sub(r"const IMAGES = \[[^\]]*\];", "const IMAGES = " + json.dumps(imgs) + ";", sw)
(root / "sw.js").write_text(re.sub(r'const VERSION = "[^"]*"', f'const VERSION = "{h}"', sw))
print(len(chars), "characters,", sum(len(c["pages"]) for c in chars), "pages,", sum(len(c["matchups"]) for c in chars), "matchups, cache", h)
