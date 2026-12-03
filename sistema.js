
/* ========================================
   DADOS CONTRA A HUMANIDADE
   Sistema de regras - Versão 0.2
   ======================================== */

"use strict";

const SISTEMA = {

    versao: "0.2",

    nivelMaximo: 10,


    // ATRIBUTOS

    atributos: [
        "Físico",
        "Agilidade",
        "Intelecto",
        "Presença",
        "Vontade"
    ],

    descricaoAtributos: {

        "Físico":
            "Força, resistência e combate corporal.",

        "Agilidade":
            "Reflexos, furtividade, precisão e movimentação.",

        "Intelecto":
            "Investigação, tecnologia, medicina e raciocínio.",

        "Presença":
            "Persuasão, manipulação, intimidação e disfarce social.",

        "Vontade":
            "Autocontrole, coragem e resistência psicológica e sobrenatural."

    },


    // ORIGENS

    origens: [
        "Humano",
        "Mutante",
        "Anômalo",
        "Amaldiçoado",
        "Extraterrestre"
    ],


    // PROFISSÕES

    profissoes: {

        "Especialista": {
            atributos: ["Intelecto", "Vontade"],
            descricao:
                "Investigação, tecnologia, medicina e suporte operacional."
        },

        "Combatente": {
            atributos: ["Físico", "Agilidade"],
            descricao:
                "Combate, proteção e neutralização de ameaças."
        },

        "Infiltrador": {
            atributos: ["Presença", "Agilidade"],
            descricao:
                "Espionagem, disfarce, infiltração e manipulação."
        }

    },


    // TABELA DE PROGRESSÃO

    progressao: {

        1: {
            vida: 2,
            atributo: 0,
            habilidade: 0,
            evolucao: false
        },

        2: {
            vida: 2,
            atributo: 1,
            habilidade: 0,
            evolucao: false
        },

        3: {
            vida: 4,
            atributo: 0,
            habilidade: 1,
            evolucao: false
        },

        4: {
            vida: 4,
            atributo: 0,
            habilidade: 1,
            evolucao: false
        },

        5: {
            vida: 8,
            atributo: 1,
            habilidade: 0,
            evolucao: true
        },

        6: {
            vida: 8,
            atributo: 0,
            habilidade: 1,
            evolucao: false
        },

        7: {
            vida: 16,
            atributo: 1,
            habilidade: 0,
            evolucao: false
        },

        8: {
            vida: 16,
            atributo: 0,
            habilidade: 1,
            evolucao: false
        },

        9: {
            vida: 32,
            atributo: 1,
            habilidade: 0,
            evolucao: true
        },

        10: {
            vida: 32,
            atributo: 1,
            habilidade: 0,
            evolucao: false
        }

    },


    // VALIDAÇÃO DE NÚMEROS

    numero(valor, padrao = 0) {

        const convertido = Number(valor);

        return Number.isFinite(convertido)
            ? convertido
            : padrao;

    },


    // VALIDAÇÃO DE NÍVEL

    validarNivel(nivel) {

        return Math.max(
            1,
            Math.min(
                this.nivelMaximo,
                Math.trunc(this.numero(nivel, 1))
            )
        );

    },


    // PONTOS DE VIDA

    vidaMaxima(nivel) {

        const nivelValido = this.validarNivel(nivel);

        return this.progressao[nivelValido].vida;

    },

    calcularVidaMaxima(personagem) {

        const vidaBase = this.vidaMaxima(
            personagem.nivel
        );

        const bonus = this.numero(
            personagem.bonusVida
        );

        return Math.max(
            1,
            Math.trunc(vidaBase + bonus)
        );

    },


    // CRIAÇÃO DOS ATRIBUTOS

    criarAtributos() {

        return Object.fromEntries(

            this.atributos.map(atributo => [

                atributo,
                0

            ])

        );

    },


    // CÁLCULO DOS ATRIBUTOS EFETIVOS

    calcularAtributo(personagem, atributo) {

        if (!this.atributos.includes(atributo)) {

            return 0;

        }

        const base = this.numero(
            personagem.atributos?.[atributo]
        );

        const origem = this.numero(
            personagem.bonusOrigem?.[atributo]
        );

        const profissao = this.numero(
            personagem.bonusProfissao?.[atributo]
        );

        const equipamento = this.numero(
            personagem.bonusEquipamentos?.[atributo]
        );

        const temporario = this.numero(
            personagem.bonusTemporarios?.[atributo]
        );

        return Math.trunc(
            base +
            origem +
            profissao +
            equipamento +
            temporario
        );

    },


    // ROLAGEM DE UM DADO

    rolarDado(lados = 6) {

        lados = Math.max(
            2,
            Math.min(
                100,
                Math.trunc(this.numero(lados, 6))
            )
        );

        return Math.floor(
            Math.random() * lados
        ) + 1;

    },


    // ROLAGEM PERSONALIZADA

    rolarDados(
        quantidade = 2,
        lados = 6,
        modificador = 0
    ) {

        quantidade = Math.max(
            1,
            Math.min(
                20,
                Math.trunc(this.numero(quantidade, 2))
            )
        );

        lados = Math.max(
            2,
            Math.min(
                100,
                Math.trunc(this.numero(lados, 6))
            )
        );

        modificador = Math.trunc(
            this.numero(modificador)
        );

        const dados = [];

        for (let i = 0; i < quantidade; i++) {

            dados.push(
                this.rolarDado(lados)
            );

        }

        const soma = dados.reduce(
            (total, dado) => total + dado,
            0
        );

        return {

            dados,
            quantidade,
            lados,
            modificador,
            soma,

            total: soma + modificador

        };

    },


    // TESTE PADRÃO

    realizarTeste(modificador = 0) {

        const resultado = this.rolarDados(
            2,
            6,
            modificador
        );

        return {

            ...resultado,

            dado1: resultado.dados[0],

            dado2: resultado.dados[1]

        };

    },


    // TESTE ASSOCIADO A UM ATRIBUTO

    testeAtributo(
        personagem,
        atributo,
        quantidade = 2,
        lados = 6,
        bonus = 0
    ) {

        const modificador =
            this.calcularAtributo(
                personagem,
                atributo
            ) + this.numero(bonus);

        return {

            atributo,

            ...this.rolarDados(
                quantidade,
                lados,
                modificador
            )

        };

    },


    // TESTE ASSOCIADO A EQUIPAMENTO

    testeEquipamento(personagem, equipamento) {

        const configuracao =
            equipamento.rolagem || {};

        return this.testeAtributo(

            personagem,

            configuracao.atributo,

            configuracao.quantidade ?? 2,

            configuracao.lados ?? 6,

            configuracao.modificador ?? 0

        );

    },


    // CONSULTA DE BENEFÍCIOS POR NÍVEL

    beneficiosNivel(nivel) {

        const nivelValido =
            this.validarNivel(nivel);

        return {

            ...this.progressao[nivelValido]

        };

    },


    // CONSULTA DA PRÓXIMA EVOLUÇÃO

    proximaEvolucao(personagem) {

        const atual = this.validarNivel(
            personagem.nivel
        );

        if (atual >= this.nivelMaximo) {

            return null;

        }

        const proximo = atual + 1;

        const beneficios =
            this.beneficiosNivel(proximo);

        return {

            nivelAtual: atual,

            novoNivel: proximo,

            vidaAnterior:
                this.vidaMaxima(atual),

            novaVida:
                this.vidaMaxima(proximo),

            ...beneficios

        };

    }

};
