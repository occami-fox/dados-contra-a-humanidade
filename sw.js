
/* ========================================
   DADOS CONTRA A HUMANIDADE
   Service Worker - Versão 0.2
   ======================================== */

"use strict";


// ========================================
// IDENTIFICAÇÃO DA VERSÃO
// ========================================

const VERSAO = "0.2.0";

const CACHE = "dch-app-v" + VERSAO;


// ========================================
// ARQUIVOS ESSENCIAIS
// ========================================

const ARQUIVOS = [

    "./",

    "./index.html",

    "./style.css",

    "./sistema.js",

    "./app.js",

    "./manifest.json"

];


// ========================================
// INSTALAÇÃO
// ========================================

self.addEventListener(

    "install",

    evento => {

        evento.waitUntil(

            (async () => {

                const cache =

                    await caches.open(CACHE);

                await cache.addAll(

                    ARQUIVOS.map(arquivo =>

                        new Request(arquivo, {

                            cache: "reload"

                        })

                    )

                );

                await self.skipWaiting();

            })()

        );

    }

);


// ========================================
// ATIVAÇÃO E LIMPEZA DE VERSÕES ANTIGAS
// ========================================

self.addEventListener(

    "activate",

    evento => {

        evento.waitUntil(

            (async () => {

                const cachesExistentes =

                    await caches.keys();

                await Promise.all(

                    cachesExistentes

                        .filter(chave =>

                            chave.startsWith("dch-app-") &&

                            chave !== CACHE

                        )

                        .map(chave =>

                            caches.delete(chave)

                        )

                );

                await self.clients.claim();

            })()

        );

    }

);


// ========================================
// VERIFICAÇÃO DE REQUISIÇÕES
// ========================================

self.addEventListener(

    "fetch",

    evento => {

        const pedido = evento.request;

        const endereco = new URL(pedido.url);

        const escopo = self.registration.scope;


        // Ignora métodos diferentes de GET.

        if (pedido.method !== "GET") {

            return;

        }


        // Ignora arquivos de outros sites.

        if (

            endereco.origin !==

            self.location.origin

        ) {

            return;

        }


        // Limita o funcionamento ao aplicativo.

        if (!pedido.url.startsWith(escopo)) {

            return;

        }


        // Prioriza a versão atual da internet.

        evento.respondWith(

            buscarArquivo(pedido)

        );

    }

);


// ========================================
// BUSCA DE ARQUIVOS
// ========================================

async function buscarArquivo(pedido) {

    const cache = await caches.open(CACHE);

    try {

        const resposta = await fetch(

            pedido,

            {

                cache: "no-cache"

            }

        );


        // Salva a versão mais recente.

        if (resposta.ok) {

            try {

                await cache.put(

                    pedido,

                    resposta.clone()

                );

            } catch (erro) {

                console.warn(

                    "Não foi possível atualizar o cache.",

                    erro

                );

            }

            return resposta;

        }


        // Se o servidor estiver indisponível,
        // utiliza a versão salva.

        const anterior =

            await cache.match(pedido);

        return anterior || resposta;


    } catch (erro) {


        // Funcionamento sem internet.

        const salvo =

            await cache.match(pedido);

        if (salvo) {

            return salvo;

        }


        // Recuperação da página inicial.

        if (pedido.mode === "navigate") {

            const paginaInicial =

                await cache.match("./index.html");

            if (paginaInicial) {

                return paginaInicial;

            }

        }


        // Arquivo não disponível.

        return new Response(

            "Conteúdo indisponível sem internet.",

            {

                status: 503,

                headers: {

                    "Content-Type":

                        "text/plain; charset=UTF-8"

                }

            }

        );

    }

}
