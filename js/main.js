/* Ponto de entrada: login → carrega o progresso → liga a fazenda e a missão atual. */
let booted=false;
function bootGame(raw,fresh){if(booted)return;booted=true;
  loadState(raw);
  const off=raw?offlineProgress():null;      // a fazenda continuou trabalhando enquanto você estava fora
  save();farm.start();load(Math.min(S.cur||0,C.length-1));hud();
  setTimeout(()=>{
    if(fresh||!raw)toast(`🌱 Bem-vindo${ACCOUNT?', '+esc(ACCOUNT):''}! Faça missões para ganhar 🪙 e liberar coisas na fazenda.`);
    else toast(`👋 Bem-vindo de volta${ACCOUNT?', '+esc(ACCOUNT):''}!`);
    if(off&&(off.gold||off.items))setTimeout(()=>toast(`⏳ Enquanto você estava fora (${Math.round(off.secs/60)} min): ${off.items>0?'+'+off.items+' itens no armazém':''}${off.gold?` · ${off.gold>0?'+':''}${fmtN(off.gold)} 🪙`:''}`),1500);
    if(!raw){setTimeout(()=>toast('💡 Clique no campo de trigo pronto para colher, e arraste o mapa com o mouse!'),4200);setTimeout(()=>openCustom('char',true),900)}},400);
  addEventListener('beforeunload',save);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})}

/* auto-teste das missões (abra o console e digite selfTest()) */
window.selfTest=()=>C.filter(c=>c.sol).map(c=>{const r=compile(c.sol);if(r.errors)return c.id+' COMPILE: '+r.errors[0].title+' @'+r.errors[0].line;const t=runTests(c,r.js);return c.id+(t.ok?' ok':' FAIL t'+t.n+' '+(t.miss||t.extra||t.count||t.rt?.title))});

if(!tryAutoLogin())openAuth(Object.keys(accounts()).length?'in':'new');
