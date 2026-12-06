/* Monta a trilha completa de missões (C) na ordem em que o aluno joga. */
const CHAPTERS=['Primavera · Primeiros Passos','Verão · Simulado da Prova','Outono · Decisões (if/else/switch)','Inverno · Laços e Validação','Primavera II · POO: Classes e Objetos','Verão II · POO: Herança e Polimorfismo'];
const SEASON_OF=[0,1,2,3,0,1];
const C=(()=>{const out=[];
  for(const m of MISSOES_BASICAS){
    if(m.id==='c11')out.push(LABS.decisoes);   // fecha o capítulo de decisões
    if(m.id==='c17')out.push(LABS.lacos);      // antes do chefão de laços
    out.push(m)}
  return out.concat(MISSOES_POO)})();
/* o que cada missão desbloqueia na fazenda (ver js/game/economy.js) */
const mDone=id=>!!(typeof S!=='undefined'&&S.done&&S.done[id]);
