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
