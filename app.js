
const CHAVE = "dados-contra-humanidade-v1";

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

const elemento = id => document.getElementById(id);

let personagens = [];
let selecionado = null;

// SALVAMENTO

function salvar() {
    try {
        localStorage.setItem(CHAVE, JSON.stringify({
            personagens,
            selecionado
        }));

        document.querySelector(".status").textContent =
            "Alterações salvas automaticamente";

    } catch (erro) {
        document.querySelector(".status").textContent =
            "Não foi possível salvar. Exporte um backup.";
    }
}

function carregar() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE));

        if (dados && Array.isArray(dados.personagens)) {
            personagens = dados.personagens;
            selecionado = dados.selecionado;
        }
    } catch (erro) {
        console.error(erro);
    }
}

function agenteAtual() {
    return personagens.find(p => p.id === selecionado);
}

// CRIAÇÃO DE PERSONAGENS

function novoAgente(nome = "Novo agente") {
    return {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        nome,
        origem: "Humano",
        profissao: "Especialista",
        nivel: 1,
        vida: 2,
        dinheiro: 0,
        atributos: {
            "Físico": 0,
            "Agilidade": 0,
            "Intelecto": 0,
            "Presença": 0,
            "Vontade": 0
        },
        inventario: "",
        habilidadesOrigem: "",
        habilidadesProfissao: "",
        motivacao: "",
        medo: "",
        fraqueza: "",
        observacoes: ""
    };
}

function criarPersonagem() {
    const nome = prompt("Qual é o nome do personagem?");

    if (!nome || !nome.trim()) return;

    const agente = novoAgente(nome.trim());

    personagens.push(agente);
    selecionado = agente.id;

    salvar();
    atualizarTela();
}

function excluirPersonagem() {
    const agente = agenteAtual();

    if (!agente) return;

    if (!confirm("Excluir a ficha de " + agente.nome + "?")) {
        return;
    }

    personagens = personagens.filter(
        p => p.id !== selecionado
    );

    selecionado = personagens[0]?.id || null;

    salvar();
    atualizarTela();
}

// INTERFACE

function atualizarLista() {
    const lista = elemento("personagens");

    lista.innerHTML = "";

    personagens.forEach(personagem => {
        const opcao = document.createElement("option");

        opcao.value = personagem.id;
        opcao.textContent = personagem.nome;

        lista.appendChild(opcao);
    });

    lista.value = selecionado || "";
}

function atualizarTela() {
    atualizarLista();

    const agente = agenteAtual();

    elemento("ficha").hidden = !agente;

    if (!agente) return;

    campos.forEach(campo => {
        elemento(campo).value = agente[campo] ?? "";
    });

    atualizarVida();
    atualizarAtributos();

    elemento("resultado").textContent =
        "Nenhuma rolagem realizada.";
}

// PONTOS DE VIDA

function atualizarVida() {
    const agente = agenteAtual();

    if (!agente) return;

    const maximo = SISTEMA.vidaMaxima(agente.nivel);

    elemento("vida").textContent =
        agente.vida + " / " + maximo;

    elemento("barraVida").max = maximo;
    elemento("barraVida").value = agente.vida;
}

function alterarVida(valor) {
    const agente = agenteAtual();

    if (!agente) return;

    const maximo = SISTEMA.vidaMaxima(agente.nivel);

    agente.vida = Math.max(
        0,
        Math.min(maximo, agente.vida + valor)
    );

    atualizarVida();
    salvar();
}

// ATRIBUTOS

function atualizarAtributos() {
    const agente = agenteAtual();
    const area = elemento("atributos");

    if (!agente) return;

    area.innerHTML = "";

    SISTEMA.atributos.forEach(atributo => {
        const valor = agente.atributos[atributo];

        const linha = document.createElement("div");
        linha.className = "atributo";

        const nome = document.createElement("span");
        nome.textContent = atributo;

        const menos = document.createElement("button");
        menos.textContent = "−";
        menos.onclick = () => alterarAtributo(atributo, -1);

        const numero = document.createElement("strong");
        numero.textContent = valor >= 0 ? "+" + valor : valor;

        const mais = document.createElement("button");
        mais.textContent = "+";
        mais.onclick = () => alterarAtributo(atributo, 1);

        const teste = document.createElement("button");
        teste.textContent = "Teste";
        teste.onclick = () => rolarTeste(atributo);

        linha.append(nome, menos, numero, mais, teste);

        area.appendChild(linha);
    });
}

function alterarAtributo(atributo, valor) {
    const agente = agenteAtual();

    if (!agente) return;

    agente.atributos[atributo] += valor;

    atualizarAtributos();
    salvar();
}

// ROLAGENS

function rolarTeste(atributo) {
    const agente = agenteAtual();

    if (!agente) return;

    const modificador = agente.atributos[atributo];

    const teste = SISTEMA.realizarTeste(modificador);

    const sinal = modificador >= 0 ? " + " : " − ";

    elemento("resultado").innerHTML = `
        <small>TESTE DE ${atributo.toUpperCase()}</small>
        <h1>${teste.total}</h1>
        <p>
            ${teste.dado1} + ${teste.dado2}
            ${sinal}${Math.abs(modificador)}
        </p>
    `;
}

// EDIÇÃO AUTOMÁTICA

campos.forEach(campo => {

    elemento(campo).addEventListener("input", evento => {
        const agente = agenteAtual();

        if (!agente) return;

        let valor = evento.target.value;

        if (campo === "nivel") {
            if (valor === "") return;

            valor = Math.max(
                1,
                Math.min(10, Math.trunc(Number(valor) || 1))
            );

            agente.nivel = valor;

            agente.vida = Math.min(
                agente.vida,
                SISTEMA.vidaMaxima(valor)
            );

            atualizarVida();
        }

        if (campo === "dinheiro") {
            valor = Math.max(0, Number(valor) || 0);
        }

        agente[campo] = valor;

        if (campo === "nome") {
            atualizarLista();
        }

        salvar();
    });

    elemento(campo).addEventListener("change", () => {
        const agente = agenteAtual();
        if (agente) {
            elemento(campo).value = agente[campo];
        }
    });
});

elemento("personagens").addEventListener("change", evento => {
    selecionado = evento.target.value;

    salvar();
    atualizarTela();
});

// EXPORTAÇÃO DE BACKUP

function exportarFichas() {
    const dados = JSON.stringify({
        versao: 1,
        personagens
    }, null, 2);

    const arquivo = new Blob([dados], {
        type: "application/json"
    });

    const url = URL.createObjectURL(arquivo);

    const link = document.createElement("a");

    link.href = url;
    link.download = "backup-agentes.json";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// IMPORTAÇÃO DE BACKUP

elemento("importacao").addEventListener("change", async evento => {
    const arquivo = evento.target.files[0];

    if (!arquivo) return;

    try {
        const dados = JSON.parse(await arquivo.text());

        if (!Array.isArray(dados.personagens)) {
            throw new Error("Arquivo inválido");
        }

        const importados = dados.personagens.map(p => {
            if (!p || typeof p.nome !== "string") {
                throw new Error("Ficha inválida");
            }

            const novo = novoAgente(p.nome);

            campos.forEach(campo => {
                if (typeof p[campo] === "string") {
                    novo[campo] = p[campo];
                }
            });

            novo.nivel = Math.max(1, Math.min(
                10, Math.trunc(Number(p.nivel) || 1)
            ));

            novo.dinheiro = Math.max(0, Number(p.dinheiro) || 0);

            novo.vida = Math.max(0, Math.min(
                SISTEMA.vidaMaxima(novo.nivel),
                Math.trunc(Number(p.vida) || 0)
            ));

            SISTEMA.atributos.forEach(a => {
                novo.atributos[a] =
                    Math.trunc(Number(p.atributos?.[a]) || 0);
            });

            if (!Array.from(elemento("origem").options)
                .some(o => o.value === novo.origem)) {
                novo.origem = "Humano";
            }

            if (!Array.from(elemento("profissao").options)
                .some(o => o.value === novo.profissao)) {
                novo.profissao = "Especialista";
            }

            return novo;
        });

        if (!confirm("Adicionar as fichas importadas?")) {
            return;
        }

        personagens.push(...importados);

        selecionado = personagens[0]?.id || null;

        salvar();
        atualizarTela();

        alert("Fichas importadas com sucesso.");

    } catch (erro) {
        alert("Não foi possível importar o arquivo.");
    } finally {
        evento.target.value = "";
    }
});

// INICIALIZAÇÃO

carregar();

if (!personagens.length && !localStorage.getItem(CHAVE)) {
    const primeiro = novoAgente("Agente 001");
    personagens.push(primeiro);
    selecionado = primeiro.id;
}

if (!agenteAtual()) {
    selecionado = personagens[0]?.id || null;
}

salvar();
atualizarTela();

// FUNCIONAMENTO OFFLINE

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js")
        .catch(erro => console.log(erro));
}

