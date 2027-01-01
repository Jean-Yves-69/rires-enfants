// Garde l'app et les rires en cache pour qu'elle marche sans connexion.
const CACHE = "rires-v2";
const FILES = [
  "./", "./index.html", "./manifest.json",
  "./icones/icone-192.png", "./icones/icone-512.png", "./icones/apple-touch-icon.png",
  "./sons/02-viktorullri-baby.mp3", "./sons/03-iamgiorgio-newborn.mp3",
  "./sons/04-medyk3d-child.mp3", "./sons/05-bigsoundbank-children.mp3",
  "./sons/06-obxjohn-child.mp3", "./sons/07-stevious42-baby.mp3",
  "./sons/08-stevious42-baby-snort.mp3", "./sons/09-atcraiger-bebe-chatouilles.mp3",
  "./sons/10-bvaudio-enfant.mp3", "./sons/11-amccoy711-bebe-15-mois.mp3",
  "./sons/12-datari-fillette-2-ans.mp3", "./sons/13-alex-fou-rire-deux-enfants.mp3",
  "./sons/14-kapilkant-fillette-1-an.mp3", "./sons/15-funwithsound-chatouilles.mp3",
  "./sons/16-levinj-bebe-9-mois.mp3",
  "./sons/rire-01.mp3",
  "./sons/rire-02.mp3",
  "./sons/rire-03.mp3",
  "./sons/rire-04.mp3",
  "./sons/rire-05.mp3",
  "./sons/rire-07.mp3",
  "./sons/rire-08.mp3",
  "./sons/rire-09.mp3",
  "./sons/rire-10.mp3",
  "./sons/rire-11.mp3",
  "./sons/rire-14.mp3",
  "./sons/rire-15.mp3",
  "./sons/rire-16.mp3",
  "./sons/rire-17.mp3",
  "./sons/rire-18.mp3",
  "./sons/rire-19.mp3",
  "./sons/rire-20.mp3",
  "./sons/rire-21.mp3",
  "./sons/rire-23.mp3",
  "./sons/rire-24.mp3",
  "./sons/rire-25.mp3",
  "./sons/rire-26.mp3"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache d'abord. Les requêtes Range (lecture audio sur iPhone) reçoivent le fichier entier.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = url.origin === location.origin ? url.pathname.endsWith("/") ? "./" : e.request.url : e.request.url;
    const hit = await cache.match(key, { ignoreSearch: true });
    if (hit) {
      const range = e.request.headers.get("range");
      if (range && hit.headers.get("content-type")?.startsWith("audio")) {
        const buf = await hit.clone().arrayBuffer();
        const m = /bytes=(\d+)-(\d*)/.exec(range);
        const start = +m[1], end = m[2] ? +m[2] : buf.byteLength - 1;
        return new Response(buf.slice(start, end + 1), {
          status: 206,
          headers: {
            "Content-Type": hit.headers.get("content-type"),
            "Content-Range": `bytes ${start}-${end}/${buf.byteLength}`,
            "Content-Length": String(end - start + 1),
            "Accept-Ranges": "bytes"
          }
        });
      }
      return hit;
    }
    try {
      const res = await fetch(e.request);
      if (res.ok || res.type === "opaque") cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      return new Response("", { status: 504 });
    }
  })());
});
