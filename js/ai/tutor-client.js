/* Cliente da Tutora IA — não sabe qual empresa de IA está por trás.
   Ele só conversa com o servidor da tutora por um contrato simples (JSON):
     GET  {base}/api/health -> {ok, provider, model, accessCode}
     POST {base}/api/tutor  -> {ok, text, model, provider, truncated} | {ok:false, error, message}
   Trocar de provedor é mudar o servidor; esta interface continua igual. */
const TutorClient=(()=>{
  const LS='fj.tutorEndpoint',SS='fj.tutorCode';
  const okUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'||(x.protocol==='http:'&&/^(localhost|127\.0\.0\.1)$/.test(x.hostname))}catch{return false}};
  function base(){const c=TUTOR_CONFIG.allowCustomEndpoint&&localStorage.getItem(LS);const u=(c||TUTOR_CONFIG.endpoint||'').trim().replace(/\/+$/,'');return okUrl(u)?u:''}
  function setCustom(u){u=(u||'').trim().replace(/\/+$/,'');if(!u){localStorage.removeItem(LS);return true}if(!okUrl(u))return false;localStorage.setItem(LS,u);return true}
  const code=()=>sessionStorage.getItem(SS)||'';
  const setCode=c=>c?sessionStorage.setItem(SS,c):sessionStorage.removeItem(SS);
  let health=null,healthAt=0;
  async function check(force){const b=base();if(!b)return{state:'off'};
    if(!force&&health&&Date.now()-healthAt<60000)return health;
    try{const r=await fetch(b+'/api/health',{cache:'no-store'});const j=await r.json();
      health=j.ok?{state:'on',provider:j.provider,model:j.model,accessCode:!!j.accessCode}:{state:'nokey',provider:j.provider}}
    catch{health={state:'down'}}
    healthAt=Date.now();return health}
  let ctl=null;
  async function ask(payload){const b=base();if(!b)throw{error:'off',message:'A tutora de IA não está ativada neste site.'};
    ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),150000);
    try{const r=await fetch(b+'/api/tutor',{method:'POST',headers:{'Content-Type':'application/json',...(code()?{'X-Tutor-Code':code()}:{})},body:JSON.stringify(payload),signal:ctl.signal});
      let j;try{j=await r.json()}catch{j={ok:false,error:'http',message:'Resposta inesperada do servidor ('+r.status+').'}}
      if(!r.ok||!j.ok)throw{error:j.error||'http',message:j.message||('Erro '+r.status)};
      return j}
    catch(e){if(e&&e.name==='AbortError')throw{error:'abort',message:'Pedido cancelado (ou demorou demais).'};if(e&&e.error)throw e;throw{error:'network',message:'Não consegui falar com o servidor da tutora. Verifique a internet.'}}
    finally{clearTimeout(timer);ctl=null}}
  const cancel=()=>ctl&&ctl.abort();
  return{base,setCustom,check,ask,cancel,code,setCode,isCustom:()=>!!localStorage.getItem(LS)}
})();
