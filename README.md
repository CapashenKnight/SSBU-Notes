# SSBU Notes

Offline phone app for Super Smash Bros. Ultimate character notes.

- Notes live in `notes/<character>.md` and `notes/glossary.txt`. Each page starts with `## Title`.
- Page markup: `### header`, markdown `| tables |`, `+ pro` / `- con` / `* bullet` lists, `1. steps`, `> card`, `**bold**`, `[text](url)`.
- Colors: `{g:safe}` green, `{r:unsafe}` red, `{k:kill}` orange, `{p:50%}` blue; tags `{tg:..}` `{tr:..}` `{ty:..}` `{tk:..}` `{tp:..}`. Move names are bolded automatically and `->` becomes an arrow.
- After editing notes, run `python3 build.py` to rebuild `notes.json` and refresh the offline cache.
