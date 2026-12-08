// Offline cache. build.py updates VERSION whenever the notes or app change.
const VERSION = "02b86838";
const IMAGES = ["img/fighters/banjo.webp", "img/fighters/bayonetta.webp", "img/fighters/bowser-jr.webp", "img/fighters/bowser.webp", "img/fighters/byleth.webp", "img/fighters/captain-falcon.webp", "img/fighters/chrom.webp", "img/fighters/cloud.webp", "img/fighters/corrin.webp", "img/fighters/daisy.webp", "img/fighters/dark-pit.webp", "img/fighters/dark-samus.webp", "img/fighters/diddy-kong.webp", "img/fighters/donkey-kong.webp", "img/fighters/dr-mario.webp", "img/fighters/duck-hunt.webp", "img/fighters/falco.webp", "img/fighters/fox.webp", "img/fighters/ganondorf.webp", "img/fighters/greninja.webp", "img/fighters/hero.webp", "img/fighters/ice-climbers.webp", "img/fighters/ike.webp", "img/fighters/incineroar.webp", "img/fighters/inkling.webp", "img/fighters/isabelle.webp", "img/fighters/jigglypuff.webp", "img/fighters/joker.webp", "img/fighters/kazuya.webp", "img/fighters/ken.webp", "img/fighters/king-dedede.webp", "img/fighters/king-k-rool.webp", "img/fighters/kirby.webp", "img/fighters/link.webp", "img/fighters/little-mac.webp", "img/fighters/lucario.webp", "img/fighters/lucas.webp", "img/fighters/lucina.webp", "img/fighters/luigi.webp", "img/fighters/mario.webp", "img/fighters/marth.webp", "img/fighters/mega-man.webp", "img/fighters/meta-knight.webp", "img/fighters/mewtwo.webp", "img/fighters/mii-brawler.webp", "img/fighters/mii-gunner.webp", "img/fighters/mii-swordfighter.webp", "img/fighters/min-min.webp", "img/fighters/mr-game-and-watch.webp", "img/fighters/ness.webp", "img/fighters/olimar.webp", "img/fighters/pac-man.webp", "img/fighters/palutena.webp", "img/fighters/peach.webp", "img/fighters/pichu.webp", "img/fighters/pikachu.webp", "img/fighters/piranha-plant.webp", "img/fighters/pit.webp", "img/fighters/pokemon-trainer.webp", "img/fighters/pyra-mythra.webp", "img/fighters/richter.webp", "img/fighters/ridley.webp", "img/fighters/rob.webp", "img/fighters/robin.webp", "img/fighters/rosalina.webp", "img/fighters/roy.webp", "img/fighters/ryu.webp", "img/fighters/samus.webp", "img/fighters/sephiroth.webp", "img/fighters/sheik.webp", "img/fighters/shulk.webp", "img/fighters/simon.webp", "img/fighters/snake.webp", "img/fighters/sonic.webp", "img/fighters/sora.webp", "img/fighters/steve.webp", "img/fighters/terry.webp", "img/fighters/toon-link.webp", "img/fighters/villager.webp", "img/fighters/wario.webp", "img/fighters/wii-fit-trainer.webp", "img/fighters/wolf.webp", "img/fighters/yoshi.webp", "img/fighters/young-link.webp", "img/fighters/zelda.webp", "img/fighters/zero-suit-samus.webp", "img/home/captain-falcon.webp", "img/home/link.webp", "img/home/luigi.webp", "img/home/snake.webp"];
const FILES = ["./", "index.html", "app.js", "style.css", "notes.json", "manifest.json", "icon-180.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.concat(IMAGES))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Try the network first so new notes show up when online; fall back to the cache offline.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    // "no-cache" asks the server for the newest file instead of the browser's HTTP cache (GitHub Pages caches for 10 minutes).
    fetch(e.request, { cache: "no-cache" }).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
