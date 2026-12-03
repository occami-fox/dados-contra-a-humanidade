
/* ========================================
   DADOS CONTRA A HUMANIDADE
   Aplicação principal - Versão 0.2
   ======================================== */

"use strict";


// ========================================
// CONFIGURAÇÕES
// ========================================

const CHAVE = "dados-contra-humanidade-v1";

const $ = id => document.getElementById(id);

const $$ = seletor =>
    document.querySelectorAll(seletor);

let personagens = [];

let selecionado = null;

let paginaAtual = "home";

let abaAtual = "identity";

const campos = [

    "nome",
    "origem",
    "profissao",
    "nivel",
    "dinheiro",
    "inventario",
    "habilidadesOrigem",
    "habilidadesProfissao",
    "motivacao",
    "medo",
    "fraqueza",
    "observacoes"

];


// ========================================
// UTILIDADES
// ========================================

function gerarId() {

    if (globalThis.crypto?.randomUUID) {

        return crypto.randomUUID();

    }

    return Date.now().toString() +
        Math.random().toString(36).slice(2);

}


function sinal(valor) {

    return valor >= 0
        ? "+" + valor
        : String(valor);

}


function texto(valor, padrao = "") {

    return typeof valor === "string"
        ? valor
        : padrao;

}


function status(mensagem, erro = false) {

    $("status").textContent = mensagem;

    $("status").style.color = erro
        ? "#cf6262"
        : "#65c6b4";

}


// ========================================
// MODELO DE PERSONAGEM
// ========================================

function novoAgente(nome = "Novo agente") {

    return {

        id: gerarId(),

        nome,

        imagem: "",

        origem: "Humano",

        profissao: "Especialista",

        nivel: 1,

        vida: 2,

        bonusVida: 0,

        dinheiro: 0,

        atributos:
            SISTEMA.criarAtributos(),

        bonusOrigem:
            SISTEMA.criarAtributos(),

        bonusProfissao:
            SISTEMA.criarAtributos(),

        bonusEquipamentos:
            SISTEMA.criarAtributos(),

        bonusTemporarios:
            SISTEMA.criarAtributos(),

        inventario: "",

        equipamentos: [],

        habilidadesOrigem: "",

        habilidadesProfissao: "",

        habilidadesAdquiridas: [],

        historicoEvolucao: [],

        missoesConcluidas: 0,

        motivacao: "",

        medo: "",

        fraqueza: "",

        observacoes: "",

        criadoEm:
            new Date().toISOString()

    };

}


// ========================================
// COMPATIBILIDADE COM FICHAS ANTIGAS
// ========================================

function normalizarAgente(dados) {

    if (
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {

        throw new Error("Ficha inválida.");

    }

    const agente = novoAgente(
        texto(dados.nome, "Novo agente")
    );

    agente.id =
        texto(dados.id) || gerarId();

    campos.forEach(campo => {

        if (typeof dados[campo] === "string") {

            agente[campo] = dados[campo];

        }

    });

    agente.nome =
        agente.nome.trim() || "Novo agente";

    agente.nivel =
        SISTEMA.validarNivel(
            dados.nivel ?? 1
        );

    agente.dinheiro = Math.max(
        0,
        SISTEMA.numero(dados.dinheiro)
    );

    agente.bonusVida =
        SISTEMA.numero(dados.bonusVida);

    if (!SISTEMA.origens.includes(agente.origem)) {

        agente.origem = "Humano";

    }

    if (!Object.keys(SISTEMA.profissoes)
        .includes(agente.profissao)) {

        agente.profissao = "Especialista";

    }

    const grupos = [

        "atributos",

        "bonusOrigem",

        "bonusProfissao",

        "bonusEquipamentos",

        "bonusTemporarios"

    ];

    grupos.forEach(grupo => {

        SISTEMA.atributos.forEach(atributo => {

            agente[grupo][atributo] =
                Math.trunc(

                    SISTEMA.numero(
                        dados[grupo]?.[atributo]
                    )

                );

        });

    });

    const maximo =
        SISTEMA.calcularVidaMaxima(agente);

    agente.vida = Math.max(

        0,

        Math.min(

            maximo,

            Math.trunc(
                SISTEMA.numero(
                    dados.vida ?? maximo
                )
            )

        )

    );

    agente.imagem =
        validarImagem(dados.imagem)
            ? dados.imagem
            : "";

    [

        "equipamentos",

        "habilidadesAdquiridas",

        "historicoEvolucao"

    ].forEach(campo => {

        if (Array.isArray(dados[campo])) {

            agente[campo] = dados[campo];

        }

    });

    agente.missoesConcluidas = Math.max(

        0,

        Math.trunc(
            SISTEMA.numero(
                dados.missoesConcluidas
            )
        )

    );

    agente.criadoEm = texto(
        dados.criadoEm,
        agente.criadoEm
    );

    return agente;

}


// ========================================
// ARMAZENAMENTO
// ========================================

function salvar() {

    try {

        const dados = {

            versao: SISTEMA.versao,

            personagens,

            selecionado

        };

        localStorage.setItem(

            CHAVE,

            JSON.stringify(dados)

        );

        status("Alterações salvas automaticamente.");

        return true;

    } catch (erro) {

        console.error(erro);

        status(
            "Não foi possível salvar. Exporte um backup.",
            true
        );

        return false;

    }

}


function carregar() {

    const registro =
        localStorage.getItem(CHAVE);

    if (registro === null) {

        const primeiro =
            novoAgente("Agente 001");

        personagens = [primeiro];

        selecionado = primeiro.id;

        return true;

    }

    const dados = JSON.parse(registro);

    if (!Array.isArray(dados.personagens)) {

        throw new Error(
            "Armazenamento inválido."
        );

    }

    personagens =
        dados.personagens.map(
            normalizarAgente
        );

    const ids = new Set();

    personagens.forEach(agente => {

        if (ids.has(agente.id)) {

            agente.id = gerarId();

        }

        ids.add(agente.id);

    });

    selecionado =
        dados.selecionado;

    if (!agenteAtual()) {

        selecionado =
            personagens[0]?.id || null;

    }

    return true;

}


function agenteAtual() {

    return personagens.find(

        agente =>
            agente.id === selecionado

    ) || null;

}


// ========================================
// NAVEGAÇÃO ENTRE PÁGINAS
// ========================================

function abrirPagina(pagina) {

    if (!$(pagina)?.classList.contains("page")) {

        return;

    }

    if (pagina === "sheet" && !agenteAtual()) {

        pagina = "agents";

    }

    paginaAtual = pagina;

    $$(".page").forEach(elemento => {

        elemento.hidden =
            elemento.id !== pagina;

    });

    $$("header nav [data-page]")
        .forEach(botao => {

            const ativo =

                botao.dataset.page === pagina ||

                (
                    pagina === "sheet" &&
                    botao.dataset.page === "agents"
                );

            botao.classList.toggle(
                "active",
                ativo
            );

            if (ativo) {

                botao.setAttribute(
                    "aria-current",
                    "page"
                );

            } else {

                botao.removeAttribute(
                    "aria-current"
                );

            }

        });

    if (pagina === "agents") {

        atualizarLista();

    }

    if (pagina === "sheet") {

        atualizarFicha();

    }

    window.scrollTo(0, 0);

}


$$("[data-page]").forEach(botao => {

    botao.addEventListener("click", () => {

        abrirPagina(
            botao.dataset.page
        );

    });

});


// ========================================
// NAVEGAÇÃO ENTRE ABAS
// ========================================

function abrirAba(aba) {

    if (!$("tab-" + aba)) {

        return;

    }

    abaAtual = aba;

    $$(".tab").forEach(elemento => {

        elemento.hidden =

            elemento.id !== "tab-" + aba;

    });

    $$("[data-tab]").forEach(botao => {

        const ativo =

            botao.dataset.tab === aba;

        botao.classList.toggle(

            "active",

            ativo

        );

        botao.setAttribute(

            "aria-selected",

            String(ativo)

        );

    });

}


$$("[data-tab]").forEach(botao => {

    botao.addEventListener("click", () => {

        abrirAba(
            botao.dataset.tab
        );

    });

});


// ========================================
// CRIAÇÃO DE PERSONAGENS
// ========================================

function criarPersonagem() {

    const nome = prompt(

        "Qual é o nome do novo agente?"

    );

    if (!nome?.trim()) {

        return;

    }

    const agente = novoAgente(
        nome.trim()
    );

    personagens.push(agente);

    selecionado = agente.id;

    abaAtual = "identity";

    salvar();

    abrirPagina("sheet");

}


$("newHome").onclick =
    criarPersonagem;

$("newAgent").onclick =
    criarPersonagem;


// ========================================
// EXCLUSÃO DE PERSONAGENS
// ========================================

$("deleteAgent").onclick = () => {

    const agente = agenteAtual();

    if (!agente) {

        return;

    }

    const confirmar = confirm(

        "Deseja excluir permanentemente a ficha de " +

        agente.nome + "?"

    );

    if (!confirmar) {

        return;

    }

    personagens = personagens.filter(

        personagem =>
            personagem.id !== agente.id

    );

    selecionado =
        personagens[0]?.id || null;

    salvar();

    abrirPagina("agents");

};


// ========================================
// IMAGENS DOS PERSONAGENS
// ========================================

function validarImagem(imagem) {

    return (

        typeof imagem === "string" &&

        imagem.length <= 1500000 &&

        /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/
            .test(imagem)

    );

}


function criarRetrato(agente) {

    if (validarImagem(agente.imagem)) {

        const imagem =
            document.createElement("img");

        imagem.src = agente.imagem;

        imagem.alt =
            "Retrato de " + agente.nome;

        imagem.className = "avatar";

        return imagem;

    }

    const espaco =
        document.createElement("div");

    espaco.className =
        "avatar-placeholder";

    espaco.textContent =

        agente.nome.trim()
            .charAt(0)
            .toUpperCase() || "?";

    return espaco;

}


function atualizarRetrato() {

    const agente = agenteAtual();

    if (!agente) {

        return;

    }

    $("portrait").replaceChildren(

        criarRetrato(agente)

    );

    $("removePhoto").hidden =
        !agente.imagem;

}


function processarImagem(arquivo) {

    return new Promise((resolve, reject) => {

        if (!arquivo?.type.startsWith("image/")) {

            reject(
                new Error("Arquivo inválido.")
            );

            return;

        }

        if (arquivo.size > 20 * 1024 * 1024) {

            reject(
                new Error(
                    "A imagem ultrapassa 20 MB."
                )
            );

            return;

        }

        const endereco =
            URL.createObjectURL(arquivo);

        const imagem = new Image();

        imagem.onload = () => {

            try {

                const limite = 480;

                const escala = Math.min(

                    1,

                    limite / Math.max(
                        imagem.naturalWidth,
                        imagem.naturalHeight
                    )

                );

                const canvas =
                    document.createElement("canvas");

                canvas.width = Math.max(

                    1,

                    Math.round(
                        imagem.naturalWidth * escala
                    )

                );

                canvas.height = Math.max(

                    1,

                    Math.round(
                        imagem.naturalHeight * escala
                    )

                );

                const contexto =
                    canvas.getContext("2d");

                contexto.fillStyle = "#101820";

                contexto.fillRect(

                    0,

                    0,

                    canvas.width,

                    canvas.height

                );

                contexto.drawImage(

                    imagem,

                    0,

                    0,

                    canvas.width,

                    canvas.height

                );

                const resultado =
                    canvas.toDataURL(
                        "image/jpeg",
                        0.78
                    );

                if (!validarImagem(resultado)) {

                    throw new Error(
                        "Não foi possível converter a imagem."
                    );

                }

                resolve(resultado);

            } catch (erro) {

                reject(erro);

            } finally {

                URL.revokeObjectURL(endereco);

            }

        };

        imagem.onerror = () => {

            URL.revokeObjectURL(endereco);

            reject(

                new Error(
                    "Formato de imagem incompatível."
                )

            );

        };

        imagem.src = endereco;

    });

}


$("photo").addEventListener(

    "change",

    async evento => {

        const agente = agenteAtual();

        const arquivo =
            evento.target.files[0];

        if (!agente || !arquivo) {

            return;

        }

        try {

            const resultado =
                await processarImagem(arquivo);

            const destino = personagens.find(

                p => p.id === agente.id

            );

            if (!destino) {

                return;

            }

            const anterior =
                destino.imagem;

            destino.imagem = resultado;

            if (!salvar()) {

                destino.imagem = anterior;

                alert(
                    "Armazenamento cheio ou indisponível. " +
                    "A imagem anterior foi mantida."
                );

            }

            if (selecionado === destino.id) {

                atualizarRetrato();

            }

            atualizarLista();

        } catch (erro) {

            alert(erro.message);

        } finally {

            evento.target.value = "";

        }

    }

);


$("removePhoto").onclick = () => {

    const agente = agenteAtual();

    if (!agente) {

        return;

    }

    if (!confirm("Remover o retrato do agente?")) {

        return;

    }

    const anterior = agente.imagem;

    agente.imagem = "";

    if (!salvar()) {

        agente.imagem = anterior;

    }

    atualizarRetrato();

    atualizarLista();

};


// ========================================
// LISTA DE PERSONAGENS
// ========================================

function atualizarLista() {

    const lista = $("agentList");

    lista.replaceChildren();

    if (personagens.length === 0) {

        const mensagem =
            document.createElement("p");

        mensagem.className = "muted";

        mensagem.textContent =
            "Nenhum agente registrado.";

        lista.appendChild(mensagem);

        return;

    }

    personagens.forEach(agente => {

        const cartao =
            document.createElement("button");

        cartao.className = "agent-card";

        cartao.type = "button";

        const retrato =
            criarRetrato(agente);

        const informacoes =
            document.createElement("div");

        const nome =
            document.createElement("h3");

        nome.textContent = agente.nome;

        const descricao =
            document.createElement("p");

        descricao.textContent =

            agente.origem + " · " +

            agente.profissao;

        const nivel =
            document.createElement("p");

        nivel.textContent =

            "Nível " + agente.nivel;

        const vida =
            document.createElement("p");

        vida.textContent =

            "Vida: " + agente.vida +

            "/" +

            SISTEMA.calcularVidaMaxima(
                agente
            );

        informacoes.append(

            nome,

            descricao,

            nivel,

            vida

        );

        cartao.append(

            retrato,

            informacoes

        );

        cartao.onclick = () => {

            selecionado = agente.id;

            abaAtual = "identity";

            $("sheetRoll").textContent =
                "Nenhuma rolagem.";

            salvar();

            abrirPagina("sheet");

        };

        lista.appendChild(cartao);

    });

}


// ========================================
// ATUALIZAÇÃO DA FICHA
// ========================================

function atualizarIdentidade() {

    const agente = agenteAtual();

    if (!agente) {

        return;

    }

    $("agentName").textContent =

        agente.nome || "Novo agente";

    $("agentMeta").textContent =

        agente.origem + " · " +

        agente.profissao + " · Nível " +

        agente.nivel;

    $("levelText").textContent =

        "Nível " + agente.nivel +

        " / " + SISTEMA.nivelMaximo;

}


function atualizarFicha() {

    const agente = agenteAtual();

    if (!agente) {

        return;

    }

    campos.forEach(campo => {

        $(campo).value =

            agente[campo] ?? "";

    });

    atualizarIdentidade();

    atualizarRetrato();

    atualizarVida();

    atualizarAtributos();

    abrirAba(abaAtual);

}


// ========================================
// PONTOS DE VIDA
// ========================================

function atualizarVida() {

    const agente = agenteAtual();

    if (!agente) {

        return;

    }

    const maximo =

        SISTEMA.calcularVidaMaxima(
            agente
        );

    $("hp").textContent =

        agente.vida + " / " + maximo;

    $("hpBar").max = maximo;

    $("hpBar").value = agente.vida;

    $("hpMinus").disabled =
        agente.vida <= 0;

    $("hpPlus").disabled =
        agente.vida >= maximo;

}


function alterarVida(valor) {

    const agente = agenteAtual();

    if (!agente) {

        return;

    }

    const maximo =

        SISTEMA.calcularVidaMaxima(
            agente
        );

    agente.vida = Math.max(

        0,

        Math.min(

            maximo,

            agente.vida + valor

        )

    );

    atualizarVida();

    salvar();

}


$("hpMinus").onclick = () => {

    alterarVida(-1);

};


$("hpPlus").onclick = () => {

    alterarVida(1);

};


// ========================================
// ATRIBUTOS
// ========================================

function atualizarAtributos() {

    const agente = agenteAtual();

    if (!agente) {

        return;

    }

    const lista = $("statsList");

    lista.replaceChildren();

    SISTEMA.atributos.forEach(atributo => {

        const linha =
            document.createElement("div");

        linha.className = "stat-row";

        const nome =
            document.createElement("span");

        nome.textContent = atributo;

        nome.title =
            SISTEMA.descricaoAtributos[atributo];

        const menos =
            document.createElement("button");

        menos.textContent = "−";

        menos.setAttribute(
            "aria-label",
            "Diminuir " + atributo
        );

        menos.onclick = () => {

            alterarAtributo(
                atributo,
                -1
            );

        };

        const valor =
            document.createElement("strong");

        valor.textContent = sinal(

            SISTEMA.calcularAtributo(
                agente,
                atributo
            )

        );

        const mais =
            document.createElement("button");

        mais.textContent = "+";

        mais.setAttribute(
            "aria-label",
            "Aumentar " + atributo
        );

        mais.onclick = () => {

            alterarAtributo(
                atributo,
                1
            );

        };

        const teste =
            document.createElement("button");

        teste.textContent = "Teste";

        teste.onclick = () => {

            rolarAtributo(atributo);

        };

        linha.append(

            nome,

            menos,

            valor,

            mais,

            teste

        );

        lista.appendChild(linha);

    });

}


function alterarAtributo(
    atributo,
    modificador
) {

    const agente = agenteAtual();

    if (!agente) {

        return;

    }

    agente.atributos[atributo] +=
        modificador;

    atualizarAtributos();

    salvar();

}


// ========================================
// RESULTADOS DAS ROLAGENS
// ========================================

function mostrarResultado(
    destino,
    titulo,
    resultado
) {

    const area = $(destino);

    area.replaceChildren();

    const cabecalho =
        document.createElement("small");

    cabecalho.textContent =
        titulo.toUpperCase();

    const total =
        document.createElement("strong");

    total.textContent =
        resultado.total;

    const detalhes =
        document.createElement("p");

    const dados =
        resultado.dados.join(" + ");

    const modificador =

        resultado.modificador >= 0

            ? " + " + resultado.modificador

            : " − " +
                Math.abs(resultado.modificador);

    detalhes.textContent =

        dados + modificador;

    area.append(

        cabecalho,

        total,

        detalhes

    );

}


// ========================================
// ROLAGENS DE ATRIBUTOS
// ========================================

function rolarAtributo(atributo) {

    const agente = agenteAtual();

    if (!agente) {

        return;

    }

    const resultado =

        SISTEMA.testeAtributo(

            agente,

            atributo

        );

    mostrarResultado(

        "sheetRoll",

        "Teste de " + atributo,

        resultado

    );

}


// ========================================
// CENTRAL DE DADOS
// ========================================

$("rollDice").onclick = () => {

    const quantidade =

        Number($("diceCount").value);

    const lados =

        Number($("diceSides").value);

    const modificador =

        Number($("diceMod").value);

    const resultado =

        SISTEMA.rolarDados(

            quantidade,

            lados,

            modificador

        );

    mostrarResultado(

        "diceResult",

        resultado.quantidade +

        "d" + resultado.lados,

        resultado

    );

};


// ========================================
// EDIÇÃO AUTOMÁTICA DOS CAMPOS
// ========================================

campos.forEach(campo => {

    $(campo).addEventListener(

        "input",

        evento => {

            const agente = agenteAtual();

            if (!agente) {

                return;

            }

            let valor =
                evento.target.value;

            if (campo === "nivel") {

                if (valor === "") {

                    return;

                }

                valor =
                    SISTEMA.validarNivel(valor);

                agente.nivel = valor;

                agente.vida = Math.min(

                    agente.vida,

                    SISTEMA.calcularVidaMaxima(
                        agente
                    )

                );

                atualizarVida();

            }

            if (campo === "dinheiro") {

                valor = Math.max(

                    0,

                    SISTEMA.numero(valor)

                );

            }

            agente[campo] = valor;

            if (

                campo === "nome" ||

                campo === "origem" ||

                campo === "profissao" ||

                campo === "nivel"

            ) {

                atualizarIdentidade();

            }

            salvar();

        }

    );

    $(campo).addEventListener(

        "change",

        () => {

            const agente = agenteAtual();

            if (!agente) {

                return;

            }

            if (campo === "nome") {

                agente.nome =

                    agente.nome.trim() ||

                    "Novo agente";

                atualizarIdentidade();

                atualizarRetrato();

            }

            $(campo).value = agente[campo];

            salvar();

        }

    );

});


// ========================================
// EXPORTAÇÃO DE FICHAS
// ========================================

$("export").onclick = () => {

    const dados = {

        sistema:
            "Dados contra a Humanidade",

        versao:
            SISTEMA.versao,

        exportadoEm:
            new Date().toISOString(),

        personagens

    };

    const arquivo = new Blob(

        [JSON.stringify(dados, null, 2)],

        {
            type: "application/json"
        }

    );

    const endereco =
        URL.createObjectURL(arquivo);

    const link =
        document.createElement("a");

    const data =
        new Date().toISOString().slice(0, 10);

    link.href = endereco;

    link.download =

        "DCH-backup-" + data + ".json";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {

        URL.revokeObjectURL(endereco);

    }, 1000);

    status("Arquivo de backup gerado.");

};


// ========================================
// IMPORTAÇÃO DE FICHAS
// ========================================

$("import").addEventListener(

    "change",

    async evento => {

        const arquivo =
            evento.target.files[0];

        if (!arquivo) {

            return;

        }

        try {

            const dados = JSON.parse(

                await arquivo.text()

            );

            if (!Array.isArray(dados.personagens)) {

                throw new Error(
                    "Arquivo de backup inválido."
                );

            }

            const importados =

                dados.personagens.map(p => {

                    const agente =
                        normalizarAgente(p);

                    agente.id = gerarId();

                    return agente;

                });

            if (importados.length === 0) {

                alert(
                    "O arquivo não contém personagens."
                );

                return;

            }

            const confirmar = confirm(

                "Importar " +

                importados.length +

                " personagem(ns)? " +

                "As fichas existentes serão mantidas."

            );

            if (!confirmar) {

                return;

            }

            const anteriores =
                [...personagens];

            const selecaoAnterior =
                selecionado;

            personagens.push(
                ...importados
            );

            selecionado =
                importados[0].id;

            if (!salvar()) {

                personagens = anteriores;

                selecionado = selecaoAnterior;

                throw new Error(
                    "Não há espaço suficiente ou o " +
                    "armazenamento está indisponível."
                );

            }

            abrirPagina("agents");

            alert(
                "Fichas importadas com sucesso."
            );

        } catch (erro) {

            alert(

                "Erro na importação: " +

                erro.message

            );

        } finally {

            evento.target.value = "";

        }

    }

);


// ========================================
// INICIALIZAÇÃO DO APLICATIVO
// ========================================

function iniciar() {

    try {

        carregar();

        salvar();

        atualizarLista();

        abrirPagina("home");

    } catch (erro) {

        console.error(erro);

        status(

            "Não foi possível abrir o armazenamento. " +

            "Os dados originais não foram sobrescritos.",

            true

        );

        // Evita alterações acidentais em dados
        // que não puderam ser carregados.

        document.querySelectorAll(

            "button, input, select, textarea"

        ).forEach(elemento => {

            elemento.disabled = true;

        });

    }

}

iniciar();


// ========================================
// FUNCIONAMENTO OFFLINE
// ========================================

if ("serviceWorker" in navigator) {

    navigator.serviceWorker

        .register("./sw.js")

        .catch(erro => {

            console.warn(

                "Funcionamento offline indisponível.",

                erro

            );

        });

}
