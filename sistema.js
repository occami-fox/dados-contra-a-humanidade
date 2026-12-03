const SISTEMA={atributos:['Físico','Agilidade','Intelecto','Presença','Vontade'],vidaMaxima(n){return 2**Math.ceil(Math.max(1,Math.min(10,Math.trunc(Number(n)||1)))/2)},rolarDado(lados=6){return Math.floor(Math.random()*lados)+1},realizarTeste(modificador){const dado1=this.rolarDado(),dado2=this.rolarDado();return{dado1,dado2,modificador,total:dado1+dado2+modificador}}};
// Regras de progressão já estabelecidas; seleção automática será integrada posteriormente.
SISTEMA.nivelMaximo=10;
SISTEMA.progressao=Object.fromEntries(Array.from({length:10},(_,i)=>{const n=i+1;return [n,{vida:SISTEMA.vidaMaxima(n),atributo:[5,9].includes(n)?1:0,habilidade:n>1?1:0,evolucao:n>1,missoes:n-1}]}));
SISTEMA.origens=['Humano'];
SISTEMA.rolarDados=function(q=2,l=6,m=0){q=Math.max(1,Math.min(20,Math.trunc(Number(q)||2)));l=Math.max(2,Math.min(100,Math.trunc(Number(l)||6)));m=Math.trunc(Number(m)||0);const dados=Array.from({length:q},()=>this.rolarDado(l));return {dados,modificador:m,total:dados.reduce((a,b)=>a+b,m)}};
SISTEMA.testeEquipamento=function(personagem,equipamento){const r=equipamento.rolagem||{};return this.rolarDados(r.quantidade??2,r.lados??6,efetivo(personagem,r.atributo)+(Number(r.modificador)||0))};

SISTEMA.modificadoresIniciais=Object.freeze([-1,-1,0,1,2]);
SISTEMA.validarAtributosIniciais=function(a){return this.atributos.every(k=>Number.isInteger(a[k]))&&this.atributos.map(k=>a[k]).sort((a,b)=>a-b).every((v,i)=>v===this.modificadoresIniciais[i])};
SISTEMA.classificarTeste=function(total){return total>=10?'Sucesso completo':total>=7?'Sucesso parcial — com custo ou complicação':'Falha ou consequência negativa'};

SISTEMA.humanas = [
['segunda','Segunda Chance','Universal','cena','Após uma rolagem, role novamente os dois dados e escolha qual resultado manter.'],
['instinto','Instinto de Sobrevivência','Universal','missão','Ao receber dano que reduziria sua vida a zero, permaneça com 1 PV.'],
['potencial','Potencial Humano','Universal','passiva','Aumente permanentemente dois atributos diferentes em +1.'],
['determinacao','Determinação Absoluta','Universal','missão','Elimine uma condição negativa física, psicológica ou sobrenatural. Não recupera PV.'],
['destino','Contra o Destino','Universal','missão','Transforme uma de suas rolagens em sucesso completo, independentemente do resultado.'],
['margem','Margem de Erro','Universal','cena','Ao obter sucesso parcial, realize a ação sem as consequências negativas da rolagem.'],
['superacao','Superação','Universal','missão','Receba +3 nas rolagens de um atributo escolhido até o fim da cena.'],
['mente','Mente Excepcional','Prodígio','passiva','Aumente permanentemente Intelecto e Vontade em +1.'],
['compreensao','Compreensão Imediata','Prodígio','cena','Substitua o atributo exigido por Intelecto quando a ação puder ser realizada com conhecimento ou raciocínio.'],
['genialidade','Genialidade','Prodígio','missão','Até o fim da cena, resultados inferiores a 10 nas rolagens de Intelecto são considerados 10.'],
['condicionamento','Condicionamento Superior','Aprimorado','passiva','Aumente permanentemente Físico e Agilidade em +1.'],
['constituicao','Constituição Excepcional','Aprimorado','passiva','Dobre permanentemente a vida máxima, acompanhando a progressão.'],
['limite','Limite Humano','Aprimorado','cena','Ignore completamente o dano de uma única ação, inclusive após conhecer o valor do dano.'],
['presenca','Presença Marcante','Carismático','passiva','Aumente permanentemente Presença e Vontade em +1.'],
['influencia','Influência Coletiva','Carismático','livre','Uma rolagem de Presença pode afetar simultaneamente vários indivíduos presentes na cena.'],
['conviccao','Convicção Absoluta','Carismático','missão','Obtenha sucesso completo em uma rolagem de Presença. Os afetados mantêm a decisão até o fim da cena, salvo mudança significativa das circunstâncias. Não controla a vontade alheia.']
].map(([id,nome,grupo,limite,descricao])=>({id,nome,grupo,limite,descricao}));
SISTEMA.bonusHumano=(a,k)=>{const h=a.humanoInicial;return Number(!!h&&({potencial:h.atributos||[],mente:['Intelecto','Vontade'],condicionamento:['Físico','Agilidade'],presenca:['Presença','Vontade']}[h.id]||[]).includes(k))};
SISTEMA.profissionais={
Combatente:[
['instinto','Instinto de Sobrevivência','Agilidade','Quando surpreendido por ameaça física, faça uma rolagem de +Agilidade. 10+: evite a ameaça e realize imediatamente uma ação em resposta. 7–9: evite a ameaça, mas perca posição, deixe cair equipamento ou fique exposto a outro perigo. 6 ou menos: sofra as consequências.'],
['suspiro','Até o Último Suspiro','Físico','Uma vez por missão, ao chegar a zero PV, role +Físico. 10+: recupere 3 PV e permaneça consciente. 7–9: recupere 1 PV e permaneça consciente. 6 ou menos: fique incapacitado normalmente. Não impede mortes instantâneas ou ferimentos incompatíveis com a sobrevivência; respeite a vida máxima.','missão'],
['escudo','Escudo Humano','Agilidade','Ao intervir para proteger um aliado próximo de dano físico, role +Agilidade. 10+: receba o dano no lugar dele, reduzido em 2. 7–9: receba todo o dano no lugar dele. 6 ou menos: não consiga proteger o aliado e o Mestre poderá introduzir uma complicação.'],
['golpe','Golpe Brutal',null,'Ao obter 10 ou mais em ataque corporal, escolha: +2 de dano, derrubar, desarmar ou impedir o adversário de se afastar até sua próxima ação. O efeito deve ser compatível com o alvo e o ataque.'],
['precisao','Precisão Letal',null,'Ao dedicar um momento para mirar ou preparar ataque à distância, receba +2 na próxima rolagem de +Agilidade contra o alvo escolhido. Perde o benefício se for interrompido, abandonar a posição ou perder o alvo de vista.'],
['ferro','Feito de Ferro',null,'Uma vez por cena, ao sofrer dano físico, reduza-o em 2, até o mínimo de zero. Não se aplica a dano psicológico.','cena'],
['dominio','Domínio do Campo','Agilidade','Ao avaliar um confronto, role +Agilidade. 10+: faça três perguntas ao Mestre. 7–9: faça uma. 6 ou menos: interprete mal a situação e o Mestre poderá introduzir uma complicação. Pergunte sobre maior ameaça, posição segura, adversário vulnerável, rota de fuga, recursos favoráveis ou novas ameaças. Receba +1 ao agir diretamente com base em uma resposta.'],
['adrenalina','Adrenalina',null,'Uma vez por missão, até o fim da cena, receba +1 nas rolagens de Físico e Agilidade. Ao final, perca 1 PV por desgaste, sem possibilidade de evitar ou reduzir essa perda.','missão'],
['superioridade','Superioridade Tática',['Físico','Agilidade'],'Ao orientar aliados em combate, role +Físico ou +Agilidade. 10+: até três aliados recebem +2 na próxima rolagem relacionada à estratégia. 7–9: um aliado recebe +1. 6 ou menos: a estratégia falha e o Mestre poderá introduzir uma complicação. Cada aliado recebe o benefício apenas uma vez por cena.']
],
Especialista:[
['conhecimento','Conhecimento é Poder','Intelecto','Ao examinar criatura, objeto, fenômeno ou local desconhecido, role +Intelecto. 10+: faça três perguntas ao Mestre. 7–9: faça uma. 6 ou menos: análise inconclusiva e possível complicação.'],
['maos','Mãos que Salvam','Intelecto','Ao prestar atendimento médico, role +Intelecto. 10+: paciente recupera 3 PV. 7–9: recupera 1 PV. 6 ou menos: tratamento falha e pode haver complicação. Cada paciente só pode receber o benefício uma vez por cena, respeitando a vida máxima.'],
['preparado','Sempre Preparado',null,'Uma vez por missão, declare que trouxe equipamento não registrado ou tomou uma precaução antes de um acontecimento. Deve ser compatível com conhecimentos e recursos e não contradizer fatos estabelecidos.','missão'],
['gambiarra','Gambiarra','Intelecto','Ao consertar, modificar ou construir equipamento improvisado com recursos disponíveis, role +Intelecto. 10+: funciona conforme planejado. 7–9: funciona com limitação, duração reduzida ou efeito indesejado. 6 ou menos: falha ou complicação. Deve ser compatível com materiais e conhecimentos.'],
['mente','Mente Inabalável','Intelecto','Ao enfrentar acontecimentos perturbadores, pode rolar +Intelecto em vez de +Vontade se conseguir racionalizar o acontecimento.'],
['ponto','Ponto Fraco',null,'Ao identificar fraqueza de inimigo e comunicar aos aliados, você e os demais agentes recebem +1 na primeira rolagem para explorá-la durante a cena. Pode ser física, psicológica, tecnológica ou sobrenatural.'],
['metodo','Método Científico','Intelecto','Uma vez por cena, após falhar em ação de Intelecto, faça nova rolagem de +Intelecto explicando o aprendizado e a mudança. Aceite o novo resultado mesmo se inferior; consequências anteriores permanecem.','cena'],
['sangue','Sangue Frio','Vontade','Ao realizar tarefa técnica sob ameaça, ferimento ou perigo imediato, pode rolar +Vontade em vez de +Intelecto. 10+: realize sem interferências. 7–9: realize, mas permaneça exposto ou sacrifique recurso. 6 ou menos: perca a oportunidade e o Mestre introduz complicação.'],
['suporte','Suporte de Emergência','Intelecto','Uma vez por missão, quando aliado próximo chega a zero PV, role +Intelecto. 10+: aliado recupera 2 PV. 7–9: recupera 1 PV, mas permanece incapacitado até o fim da cena. 6 ou menos: estabilize-o, inconsciente e necessitando atendimento. Não ressuscita personagens mortos.','missão']
],
Infiltrador:[
['mascara','Máscara Perfeita','Presença','Ao assumir identidade falsa, role +Presença. 10+: identidade aceita sem suspeitas. 7–9: aceita, mas alguém desconfia, exige comprovação ou impõe condição. 6 ou menos: identidade questionada ou descoberta e possível complicação.'],
['sombras','Entre as Sombras','Agilidade','Ao atravessar local vigiado sem ser percebido, role +Agilidade. 10+: atravesse sem detecção nem rastros evidentes. 7–9: atravesse, mas deixe evidências, perca equipamento ou levante suspeitas. 6 ou menos: seja detectado ou fique preso em situação desfavorável.'],
['entrelinhas','Leia nas Entrelinhas','Presença','Ao conversar ou observar alguém, role +Presença. 10+: faça três perguntas ao Mestre. 7–9: uma pergunta. 6 ou menos: não interprete suas intenções com segurança. Pergunte sobre desejos, medos, segredos, intenções, como obter cooperação ou o que pensa de você.'],
['preco','Tudo Tem um Preço','Presença','Ao oferecer algo que alguém realmente deseja em troca de favor, informação ou serviço, role +Presença. 10+: aceita e coopera. 7–9: aceita com garantia, pagamento adicional ou condição. 6 ou menos: recusa e pode usar a proposta contra você.'],
['contatos','Contatos Convenientes',null,'Uma vez por missão, declare conhecer alguém capaz de auxiliar. Descreva quem é, como se conheceram e como poderia ajudar. O Mestre determina disponibilidade e exigências.','missão'],
['desaparecer','Desaparecer sem Vestígios','Agilidade','Uma vez por cena, quando perseguido, cercado ou prestes a ser capturado, role +Agilidade. 10+: escape e despiste perseguidores. 7–9: escape, mas abandone equipamento, separe-se dos aliados ou sofra 1 de dano. 6 ou menos: fuga falha e o Mestre introduz complicação.','cena'],
['oportunidade','Ataque de Oportunidade','Agilidade','Ao atacar inimigo que não percebeu sua presença ou não está preparado, pode usar +Agilidade em vez de +Físico. Com 10 ou mais, cause 2 de dano adicionais.'],
['segredos','Segredos são Armas','Presença','Registre segredo relevante sobre alguém. Ao utilizá-lo em negociação, ameaça ou chantagem, receba +2 na rolagem de +Presença. Cada segredo concede o benefício uma vez; permanece utilizável narrativamente até tornar-se público ou irrelevante.'],
['controle','Controle da Situação','Presença','Ao interromper discussão, evitar confronto ou convencer alguém a reconsiderar ação hostil, role +Presença. 10+: interrompe ação e ouve proposta. 7–9: hesita e concede breve oportunidade de agir. 6 ou menos: palavras falham e a situação pode se agravar.']
]};
for(const job of Object.keys(SISTEMA.profissionais))SISTEMA.profissionais[job]=SISTEMA.profissionais[job].map(([id,nome,atributo,descricao,limite])=>({id,nome,atributo,descricao,limite:limite||'situacional',grupo:job}));
