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
