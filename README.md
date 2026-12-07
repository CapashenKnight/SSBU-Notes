# SSBU Notes

Offline phone app for Super Smash Bros. Ultimate character notes.

- Notes live in `notes/<character>.md` and `notes/glossary.txt`. Each page starts with `## Title`.
- Page markup: `### header`, markdown `| tables |`, `+ pro` / `- con` / `* bullet` lists, `1. steps`, `> card`, `**bold**`, `[text](url)`.
- Portrait grid: one line per tile, `@ Name | {g:61%} | image url | link url`. Tapping a tile opens the link; `#link/vs/sheik` opens an in-app matchup page. If the image cannot load, the first two letters of the name show instead.
- Colors: `{g:safe}` green, `{r:unsafe}` red, `{k:kill}` orange, `{p:50%}` blue; tags `{tg:..}` `{tr:..}` `{ty:..}` `{tk:..}` `{tp:..}`. Move names are bolded automatically and `->` becomes an arrow.
- Fighter portraits: `img/fighters/<slug>.webp` (180x180, from The Spriters Resource). These are the default portraits used on matchup tiles. The home list shows `img/home/<id>.webp` (custom costume alt, home page only) if it exists, otherwise the default portrait. `build.py` adds them to the offline cache.
- Matchup pages: `notes/matchups/<character>.md`, one section per opponent starting `## slug: Name` (e.g. `## sheik: Sheik`). They don't show in the page list; they open from portrait tiles and work offline.
- Home list order: `notes/order.txt`, one character id per line (top first). Characters not listed follow alphabetically.
- After editing notes, run `python3 build.py` to rebuild `notes.json` and refresh the offline cache.
- Extra home entries (e.g. Techniques): `notes/extra/<id>.md`, same format as a character file (`# Name`, then `## Page` sections). They show on the home list just above the Glossary.
