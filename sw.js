
const CACHE = "dch-app-v1";

const ARQUIVOS = [
    "./",
    "./index.html",
    "./style.css",
    "./sistema.js",
    "./app.js",
    "./manifest.json"
];

self.addEventListener("install", evento => {
    evento.waitUntil(
        caches.open(CACHE)
            .then(cache => cache.addAll(ARQUIVOS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", evento => {
    evento.waitUntil(
        caches.keys().then(chaves => {
            return Promise.all(
                chaves
                    .filter(chave =>
                        chave.startsWith("dch-app-") &&
                        chave !== CACHE
                    )
                    .map(chave => caches.delete(chave))
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", evento => {
    const pedido = evento.request;

    if (pedido.method !== "GET") return;

    if (new URL(pedido.url).origin !== self.location.origin) {
        return;
    }

    evento.respondWith(
        fetch(pedido).then(resposta => {

            if (resposta.ok) {
                const copia = resposta.clone();

                caches.open(CACHE).then(cache => {
                    cache.put(pedido, copia);
                });
            }

            return resposta;

        }).catch(async () => {
            const salvo = await caches.match(pedido);

            if (salvo) return salvo;

            if (pedido.mode === "navigate") {
                const pagina = await caches.match("./index.html");
                if (pagina) return pagina;
            }

            return new Response("Conteúdo indisponível offline", {
                status: 503
            });
        })
    );
});

