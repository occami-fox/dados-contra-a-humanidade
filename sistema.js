const SISTEMA={atributos:['Físico','Agilidade','Intelecto','Presença','Vontade'],vidaMaxima(n){return 2**Math.ceil(Math.max(1,Math.min(10,Math.trunc(Number(n)||1)))/2)},rolarDado(lados=6){return Math.floor(Math.random()*lados)+1},realizarTeste(modificador){const dado1=this.rolarDado(),dado2=this.rolarDado();return{dado1,dado2,modificador,total:dado1+dado2+modificador}}};
// Regras de progressão já estabelecidas; seleção automática será integrada posteriormente.
SISTEMA.nivelMaximo=10;
SISTEMA.progressao=Object.fromEntries(Array.from({length:10},(_,i)=>{const n=i+1;return [n,{vida:SISTEMA.vidaMaxima(n),atributo:[2,5,7,9,10].includes(n)?1:0,habilidade:[3,4,6,8].includes(n)?1:0,evolucao:[5,9].includes(n)}]}));
SISTEMA.origens=['Humano'];
SISTEMA.rolarDados=function(q=2,l=6,m=0){q=Math.max(1,Math.min(20,Math.trunc(Number(q)||2)));l=Math.max(2,Math.min(100,Math.trunc(Number(l)||6)));m=Math.trunc(Number(m)||0);const dados=Array.from({length:q},()=>this.rolarDado(l));return {dados,modificador:m,total:dados.reduce((a,b)=>a+b,m)}};
SISTEMA.testeEquipamento=function(personagem,equipamento){const r=equipamento.rolagem||{};return this.rolarDados(r.quantidade??2,r.lados??6,efetivo(personagem,r.atributo)+(Number(r.modificador)||0))};
