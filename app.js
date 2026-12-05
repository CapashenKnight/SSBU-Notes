const $ = (id) => document.getElementById(id);
let data;

function esc(s) {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
}

function setBar(title, showBack) {
  $("title").textContent = title;
  $("back").hidden = !showBack;
  $("count").textContent = "";
  $("index").hidden = true;
}

function showHome() {
  setBar("SSBU Notes", false);
  const items = data.characters.map((c) =>
    `<li><button data-go="${c.id}">${esc(c.name)}<small>${c.pages.length} pages</small></button></li>`);
  items.push(`<li><button data-go="glossary">Glossary<small>${data.glossary.length} terms</small></button></li>`);
  $("view").innerHTML = `<ul class="list">${items.join("")}</ul>`;
}

function showGlossary() {
  setBar("Glossary", true);
  const rows = data.glossary.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("");
  $("view").innerHTML = `<div class="page"><table class="gloss">${rows}</table></div>`;
}

// Shrink the font so the widest line of a page fits the phone width (down to a floor).
function fitFont(pre) {
  const longest = Math.max(...pre.textContent.split("\n").map((l) => l.length));
  const avail = pre.clientWidth - 26;
  const size = Math.max(10, Math.min(15, avail / (longest * 0.61)));
  pre.style.fontSize = size.toFixed(1) + "px";
}

function showCharacter(c, startPage) {
  setBar(c.name, true);
  const idx = $("index");
  idx.hidden = false;
  idx.innerHTML = c.pages.map((p, i) => `<button data-page="${i}">${esc(p.title)}</button>`).join("");
  $("view").innerHTML = `<div class="pages">${c.pages.map((p) =>
    `<section class="page"><h2>${esc(p.title)}</h2><pre>${esc(p.body)}</pre></section>`).join("")}</div>`;
  const pages = $("view").firstChild;
  pages.querySelectorAll("pre").forEach(fitFont);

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

function route() {
  const [id, page] = location.hash.slice(1).split("/");
  const c = data.characters.find((x) => x.id === id);
  if (c) showCharacter(c, (parseInt(page) || 1) - 1);
  else if (id === "glossary") showGlossary();
  else showHome();
}

$("view").addEventListener("click", (e) => {
  const b = e.target.closest("[data-go]");
  if (b) location.hash = b.dataset.go;
});
$("back").onclick = () => { location.hash = ""; };
window.addEventListener("hashchange", route);
window.addEventListener("resize", () => document.querySelectorAll(".page pre").forEach(fitFont));

fetch("notes.json").then((r) => r.json()).then((d) => { data = d; route(); });

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
