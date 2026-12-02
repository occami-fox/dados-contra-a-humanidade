
const SISTEMA = {

    atributos: [
        "Físico",
        "Agilidade",
        "Intelecto",
        "Presença",
        "Vontade"
    ],

    vidaPorNivel: {
        1: 2,
        2: 2,
        3: 4,
        4: 4,
        5: 8,
        6: 8,
        7: 16,
        8: 16,
        9: 32,
        10: 32
    },

    vidaMaxima(nivel) {
        return this.vidaPorNivel[nivel] || 2;
    },

    rolarDado(lados = 6) {
        return Math.floor(Math.random() * lados) + 1;
    },

    realizarTeste(modificador) {
        const dado1 = this.rolarDado();
        const dado2 = this.rolarDado();

        return {
            dado1,
            dado2,
            modificador,
            total: dado1 + dado2 + modificador
        };
    }

};

