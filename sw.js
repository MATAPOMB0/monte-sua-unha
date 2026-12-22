// Faz o app abrir rápido e funcionar sem internet.
// Ao mudar arquivos do app, troque a versão abaixo para as clientes receberem a atualização.
const VERSAO = "unhas-v26";
const ARQUIVOS = [
  "./", "index.html", "styles.css", "app.js", "agenda.js", "config.js", "manifest.webmanifest",
  "maos/mao-muito-clara.jpg", "maos/mao-clara.jpg", "maos/mao-media.jpg",
  "maos/mao-morena.jpg", "maos/mao-retinta.jpg",
  "insp/hero_unha.jpg", "insp/01_francesinha.jpg", "insp/02_babyboomer.jpg", "insp/03_vermelho.jpg",
  "insp/04_nude.jpg", "insp/05_cromado.jpg", "insp/06_preto.jpg", "insp/07_marmorizada.jpg", "insp/08_cateye.jpg",
  "carregar.js", "painel.js", "icones/icone-192.png", "icones/icone-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// rede primeiro (pega a versão nova), cache se estiver sem internet
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(VERSAO).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
