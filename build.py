"""Turn notes/*.md into notes.json and bump the offline cache version.
Note format: '# Name', then each page starts with '## Title' followed by its markdown (see README)."""
import json, pathlib, re, hashlib
root = pathlib.Path(__file__).parent
chars = []
for f in sorted((root / "notes").glob("*.md")):
    text = f.read_text()
    name = re.search(r"^# (.+)$", text, re.M).group(1).strip()
    parts = re.split(r"^## (.+)$", text, flags=re.M)[1:]
    pages = [{"title": t.strip(), "body": b.strip("\n")} for t, b in zip(parts[::2], parts[1::2])]
    chars.append({"id": f.stem, "name": name, "pages": pages})
gloss = [l.split(" = ", 1) for l in (root / "notes" / "glossary.txt").read_text().splitlines() if " = " in l]
out = json.dumps({"characters": chars, "glossary": gloss}, indent=1)
(root / "notes.json").write_text(out)
files = ["index.html", "app.js", "style.css", "notes.json"]
h = hashlib.sha1("".join((root / p).read_text() for p in files).encode()).hexdigest()[:8]
sw = (root / "sw.js").read_text()
(root / "sw.js").write_text(re.sub(r'const VERSION = "[^"]*"', f'const VERSION = "{h}"', sw))
print(len(chars), "characters,", sum(len(c["pages"]) for c in chars), "pages, cache", h)
