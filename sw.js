// Archana offline cache.
// To publish an update: change files → bump RELEASE.v in js/version.js → push.
// Installed apps download the new version in the background, then ask the user before switching (their own data is never touched).
importScripts("js/version.js");
const VERSION = "archana-" + RELEASE.v;
const FILES = [
  "./", "./index.html", "./manifest.webmanifest",
  "./css/styles.css", "./js/version.js", "./js/data.js", "./js/gita.js", "./js/panchang.js", "./js/app.js",
  "./icons/logo.png", "./icons/favicon.png", "./icons/favicon.svg", "./icons/art.webp", "./icons/shrine.webp",
  "./images/gita.webp", "./images/brahma-bg.webp", "./images/shiva-bg.webp", "./images/vishnu-bg.webp", "./images/brahma-dark-bg.webp", "./images/shiva-dark-bg.webp", "./images/vishnu-light-bg.webp", "./images/ayyappa-p.webp", "./images/ayyappa.webp", "./images/brahma-p.webp", "./images/brahma.webp", "./images/chaitanya-p.webp", "./images/chaitanya.webp", "./images/dattatreya-p.webp", "./images/dattatreya.webp", "./images/durga-p.webp", "./images/durga.webp", "./images/ganesha-p.webp", "./images/ganesha.webp", "./images/gayatri-p.webp", "./images/gayatri.webp", "./images/goda-p.webp", "./images/goda.webp", "./images/hanuman-p.webp", "./images/hanuman.webp", "./images/krishna-p.webp", "./images/krishna.webp", "./images/lakshmi-p.webp", "./images/lakshmi.webp", "./images/madhva-p.webp", "./images/madhva.webp", "./images/narasimha-p.webp", "./images/narasimha.webp", "./images/rama-p.webp", "./images/rama.webp", "./images/ramakrishna-p.webp", "./images/ramakrishna.webp", "./images/ramanuja-p.webp", "./images/ramanuja.webp", "./images/saibaba-p.webp", "./images/saibaba.webp", "./images/saraswati-p.webp", "./images/saraswati.webp", "./images/shankara-p.webp", "./images/shankara.webp", "./images/shiva-p.webp", "./images/shiva.webp", "./images/subrahmanya-p.webp", "./images/subrahmanya.webp", "./images/surya-p.webp", "./images/surya.webp", "./images/valmiki-p.webp", "./images/valmiki.webp", "./images/varahi-p.webp", "./images/varahi.webp", "./images/venkateswara-p.webp", "./images/venkateswara.webp", "./images/vinayaka-p.webp", "./images/vinayaka.webp", "./images/vishnu-p.webp", "./images/vishnu.webp", "./images/vyasa-p.webp", "./images/vyasa.webp",
    "./fonts/PottiSreeramulu.otf", "./fonts/Marcellus-latin.woff2", "./fonts/Lora-latin.woff2",
  "./fonts/Mandali-latin.woff2", "./fonts/Mandali-telugu.woff2",
  "./fonts/Ramabhadra-latin.woff2", "./fonts/Ramabhadra-telugu.woff2",
  "./fonts/SreeKrushnadevaraya-latin.woff2", "./fonts/SreeKrushnadevaraya-telugu.woff2",
  "./audio/Harivarasanam.m4a", "./audio/bell-brass.m4a"
];

// fetch every file fresh from the network (not the browser's HTTP cache) so a new version never mixes in old files
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))));
// the page sends this when the user taps "ఇప్పుడే నవీకరించు"
self.addEventListener("message", e => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

// Reminders from the archana-push worker: {title, body, go?, img?, lang?}, texts already written by the phone in the user's language.
// Android shows the picture (img), the lotus badge in the status bar, the two buttons and the bell-like vibration; iPhone shows title, body and icon.
const PUSH_URL = "https://archana-push.archana-push.workers.dev";
const BTN = { te: ["ప్రారంభించండి", "10 ని. తర్వాత"], en: ["Begin", "In 10 min"] };
self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  const b = BTN[d.lang] || BTN.te;
  e.waitUntil(self.registration.showNotification(d.title || "అర్చన", {
    body: d.body || "", icon: "icons/icon-192.png", badge: "icons/badge.png", image: d.img || undefined,
    vibrate: [180, 90, 180, 90, 420], tag: d.go || d.title || "archana", renotify: true,
    actions: d.lang || d.go ? [{ action: "open", title: b[0] }, { action: "snooze", title: b[1] }] : [],   // the "reminders are on" hello has no buttons
    data: d
  }));
});
// A tap (or "Begin") opens what the reminder is for (go = "p:<pooja>" / "s:<section>"): in the open app, or a fresh one via #go=.
// "In 10 min" asks the worker to send the same reminder once more, ~10 minutes later.
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const d = e.notification.data || {}, go = d.go;
  if (e.action === "snooze") return e.waitUntil(self.registration.pushManager.getSubscription().then(sub => sub && fetch(PUSH_URL + "/snooze", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint: sub.endpoint, title: d.title || "అర్చన", body: d.body || " ", go: go || null, img: d.img || null })
  })).catch(() => {}));
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    if (!ws.length) return clients.openWindow(go ? "./#go=" + encodeURIComponent(go) : "./");
    if (go) ws[0].postMessage({ go });
    return ws[0].focus();
  }));
});

// Audio seeking sends Range requests; answer them from the cached file with a 206.
async function ranged(req, res) {
  const buf = await res.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  const start = m && m[1] ? +m[1] : 0, end = m && m[2] ? +m[2] : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    "Content-Type": "audio/mp4", "Content-Range": `bytes ${start}-${end}/${buf.byteLength}`,
    "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
}

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const page = req.mode === "navigate";
  e.respondWith((async () => {
    const cache = await caches.open(VERSION), key = page ? "./index.html" : url.pathname.endsWith("/") ? "./" : req;
    const hit = await cache.match(key, { ignoreSearch: true });
    // the page itself: show the cached copy instantly, refresh it in the background for next time
    if (page) {
      const fresh = fetch(req).then(r => { if (r.ok) cache.put("./index.html", r.clone()); return r; }).catch(() => null);
      return hit || (await fresh) || new Response("ఆఫ్‌లైన్", { status: 503 });
    }
    // media (the song) always goes through the ranged path: it seeks, and needs a playable audio/mp4 type
    if (hit) return req.headers.has("range") || url.pathname.endsWith(".m4a") ? ranged(req, hit) : hit;
    // audio not in the list above (namarchana voices): fetch it whole once, keep it, and answer seekably from then on.
    // Passed straight through, the first play could not seek (resume from a name, Back) until it was cached.
    if (url.pathname.endsWith(".m4a")) {
      const r = await fetch(url.origin + url.pathname);
      if (!r.ok) return r;
      await cache.put(url.origin + url.pathname, r.clone());
      return ranged(req, r);
    }
    const r = await fetch(req);
    if (r.ok && r.status === 200) cache.put(req, r.clone());
    return r;
  })());
});
