const $ = (id) => document.getElementById(id);
let data;

function esc(s) {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
}

let backTo = "";
function setBar(title, showBack, back = "") {
  backTo = back;
  $("title").textContent = title;
  $("back").hidden = !showBack;
  $("count").textContent = "";
  $("index").hidden = true;
}

function showHome() {
  setBar("SSBU Notes", false);
  const items = data.characters.map((c) =>
    `<li><button data-go="${c.id}"><img class="av" src="img/home/${c.id}.webp" alt="" onerror="this.onerror=()=>this.remove();this.src='img/fighters/${c.id}.webp'">` +
    `<span>${esc(c.name)}</span><small>${c.pages.length} pages</small></button></li>`);
  for (const x of data.extras || []) items.push(`<li><button data-go="${x.id}"><span>${esc(x.name)}</span><small>${x.pages.length} pages</small></button></li>`);
  items.push(`<li><button data-go="glossary">Glossary<small>${data.glossary.length} terms</small></button></li>`);
  $("view").innerHTML = `<ul class="list">${items.join("")}</ul>`;
}

function showGlossary() {
  setBar("Glossary", true);
  const rows = data.glossary.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("");
  $("view").innerHTML = `<div class="page"><table class="gloss">${rows}</table></div>`;
}

// Moves get bolded automatically wherever they appear.
const MOVES = ["Nair1","Nair2","Nair","Fair2","Fair","Bair1","Bair","Upair","Dair","Uptilt","Dtilt","Ftilt","Zair","Dash attack","Upsmash","Dsmash","Fsmash",
  "jab","NB","SideB","UpB","DB","grab","Fthrow","Bthrow","Upthrow","Dthrow"];
const MOVE_RE = new RegExp(`\\b(${MOVES.join("|")})\\b`, "g");
const COLORS = { g: "g", r: "r", k: "k", p: "pct", tg: "tag tg", tr: "tag tr", ty: "tag ty", tk: "tag tk", tp: "tag tp" };

// Inline markup: **bold**, [text](url), {g:green} {r:red} {k:kill} {p:percent} {tg:/tr:/ty: tags}, -> arrow.
function inline(s) {
  const links = [];
  s = s.replace(/\[([^\]]+)\]\(((?:https?:|#)[^)\s]+)\)/g, (_, t, u) => { links.push([t, u]); return `\u0000${links.length - 1}\u0000`; });
  s = esc(s)
    .replace(/-&gt;/g, '<span class="ar">→</span>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(MOVE_RE, '<b class="mv">$1</b>')
    .replace(/\{(\w+):([^}]*)\}/g, (m, c, t) => COLORS[c] ? `<span class="${COLORS[c]}">${t}</span>` : m);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<a href="${links[i][1]}"${links[i][1].startsWith("#") ? "" : ' target="_blank" rel="noopener"'}>${esc(links[i][0])}</a>`);
}

// Block markup: ### header, | tables |, @ portrait grid, + pro / - con / * bullet lists, 1. steps, > card.
function render(md) {
  const out = [];
  const lines = md.split("\n");
  for (let i = 0; i < lines.length; ) {
    const l = lines[i];
    const take = (re) => { const b = []; while (i < lines.length && re.test(lines[i])) b.push(lines[i++]); return b; };
    if (!l.trim()) { i++; continue; }
    if (l.startsWith("### ")) { out.push(`<h3>${inline(l.slice(4))}</h3>`); i++; continue; }
    if (l.startsWith("|")) {
      const rows = take(/^\|/).map((r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      let head = "";
      if (rows[1] && rows[1].every((c) => /^-+$/.test(c))) {
        const h = rows.shift(); rows.shift();
        if (h.some((c) => c)) head = `<thead><tr>${h.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>`;
      }
      out.push(`<div class="tbl"><table>${head}<tbody>${rows.map((r) =>
        `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^[+\-*] /.test(l)) {
      const kind = { "+": "p", "-": "m", "*": "d" };
      out.push(`<ul class="card">${take(/^[+\-*] /).map((x) => `<li class="${kind[x[0]]}">${inline(x.slice(2))}</li>`).join("")}</ul>`);
      continue;
    }
    if (/^\d+\. /.test(l)) { out.push(`<ol class="card">${take(/^\d+\. /).map((x) => `<li>${inline(x.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`); continue; }
    if (l.startsWith("@ ")) {
      // Portrait grid: "@ Name | {g:61%} | image url | link". Tapping a tile opens the link ("#link/vs/sheik" = in-app matchup page).
      out.push(`<div class="grid">${take(/^@ /).map((x) => {
        const [name, pct, img, url] = x.slice(2).split("|").map((c) => c.trim());
        const ext = url.startsWith("#") ? "" : ` target="_blank" rel="noopener"`;
        return `<a class="tile" href="${esc(url)}"${ext}>` +
          `<span class="pic"><img src="${esc(img)}" alt="" loading="lazy" onerror="this.remove()"><i>${esc(name.slice(0, 2))}</i></span>` +
          `<span class="nm">${esc(name)}</span><span class="wr">${inline(pct)}</span></a>`;
      }).join("")}</div>`);
      continue;
    }
    if (l.startsWith("> ")) { out.push(`<div class="card">${take(/^> /).map((x) => `<p>${inline(x.slice(2))}</p>`).join("")}</div>`); continue; }
    out.push(`<p>${inline(l)}</p>`); i++;
  }
  return out.join("");
}

function showCharacter(c, startPage) {
  setBar(c.name, true);
  const idx = $("index");
  idx.hidden = false;
  idx.innerHTML = c.pages.map((p, i) => `<button data-page="${i}">${esc(p.title)}</button>`).join("");
  $("view").innerHTML = `<div class="pages">${c.pages.map((p) =>
    `<section class="page"><h2>${esc(p.title)}</h2>${render(p.body)}</section>`).join("")}</div>`;
  const pages = $("view").firstChild;

  let current = -1;
  const mark = (i) => {
    if (i === current) return;
    current = i;
    $("count").textContent = `${i + 1}/${c.pages.length}`;
    idx.querySelectorAll("button").forEach((b, j) => b.classList.toggle("on", j === i));
    idx.children[i].scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    history.replaceState(null, "", `#${c.id}/${i + 1}`);
    localStorage.setItem("last", `${c.id}/${i + 1}`);
  };
  pages.addEventListener("scroll", () => mark(Math.round(pages.scrollLeft / pages.clientWidth)), { passive: true });
  idx.onclick = (e) => {
    const b = e.target.closest("[data-page]");
    if (b) pages.scrollTo({ left: b.dataset.page * pages.clientWidth, behavior: "smooth" });
  };
  const start = Math.min(Math.max(startPage, 0), c.pages.length - 1);
  pages.scrollLeft = start * pages.clientWidth;
  mark(start);
}

// One matchup page (from notes/matchups/<character>.md), opened from a portrait tile. Back returns to the tile's page.
function showMatchup(c, slug) {
  const m = (c.matchups || {})[slug];
  if (!m) return showCharacter(c, 0);
  const from = c.pages.findIndex((p) => p.body.includes(`#${c.id}/vs/`));
  setBar(`vs ${m.name}`, true, `${c.id}/${from + 1}`);
  $("view").innerHTML = `<section class="page solo">${render(m.body)}</section>`;
}

function route() {
  const [id, page, slug] = location.hash.slice(1).split("/");
  const c = data.characters.concat(data.extras || []).find((x) => x.id === id);
  if (c && page === "vs") showMatchup(c, slug);
  else if (c) showCharacter(c, (parseInt(page) || 1) - 1);
  else if (id === "glossary") showGlossary();
  else showHome();
}

$("view").addEventListener("click", (e) => {
  const b = e.target.closest("[data-go]");
  if (b) location.hash = b.dataset.go;
});
$("back").onclick = () => { location.hash = backTo; };
window.addEventListener("hashchange", route);

fetch("notes.json").then((r) => r.json()).then((d) => { data = d; route(); });

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
