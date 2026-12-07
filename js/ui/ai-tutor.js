/* Janela "🧑‍🏫 Tutora".
   - PADRÃO: tutora automática (js/tutor/engine.js) — regras + simulador do jogo, SEM IA, grátis,
     roda no navegador e não envia nada. Cartões VERDES.
   - OPCIONAL (seção "Avançado"): IA externa via tutor-proxy/, só se quem mantém o site configurar.
     Respostas de IA aparecem em cartões ROXOS marcados "Resposta gerada por IA".
   - A conversa fica só na memória desta aba: não vai para o salvamento nem para o arquivo exportado. */
const AI={mode:'duvida',q:'',code:'',inp:'',hist:[],cards:[],busy:false,st:null,showPriv:false,ext:false,nid:1,exUsed:[]};
const AI_MODES={duvida:{n:'Dúvida de estudo'},codigo:{n:'Explicar meu código'},questao:{n:'Questão ou exercício'}};

function openAiTutor(){renderAi();$('#mAi').classList.add('on');
  if(TUTOR_CONFIG.endpoint||TutorClient.isCustom()){AI.st=AI.st||{state:'checking'};TutorClient.check(true).then(s=>{AI.st=s;renderAiStatus()})}else AI.st={state:'off'}}
function aiSaveDraft(){const q=$('#aiQ'),c=$('#aiCode'),i=$('#aiIn');if(q)AI.q=q.value;if(c)AI.code=c.value;if(i)AI.inp=i.value}

function aiStatusHtml(){const s=AI.st||{state:'checking'};
  if(s.state==='on')return`<span class="aipill on">● Ativa · ${esc(s.provider==='anthropic'?'Claude (Anthropic)':s.provider)} · <code>${esc(s.model||'')}</code></span>`;
  if(s.state==='checking')return'<span class="aipill">… verificando</span>';
  if(s.state==='nokey')return'<span class="aipill warn">● Servidor no ar, mas sem chave de IA</span>';
  if(s.state==='down')return'<span class="aipill warn">● Servidor da IA fora do ar</span>';
  return'<span class="aipill off">● Não configurada (não é necessária)</span>'}

function aiSetupHtml(){const s=AI.st||{};if(s.state==='on'||s.state==='checking')return'';
  const why={off:'Este site não tem um servidor de IA configurado — e não precisa: a tutora automática acima funciona sem ele.',nokey:'O servidor respondeu, mas a chave do provedor de IA ainda não foi cadastrada nele.',down:'Não consegui falar com o servidor de IA configurado.'}[s.state]||'';
  return`<div class="aisetup"><p>${why}</p>
  <details><summary>Sou quem mantém o site — como ligar uma IA externa? (tem custo por uso)</summary><ol>
   <li>Publique o servidor da pasta <code>tutor-proxy/</code> (Cloudflare Workers): <code>npm install</code> e <code>npx wrangler deploy</code>.</li>
   <li>Cadastre a chave como <i>secret</i> (nunca no código do site): <code>npx wrangler secret put ANTHROPIC_API_KEY</code>.</li>
   <li>Coloque o endereço do servidor em <code>js/ai/config.js</code> → <code>endpoint</code> e publique o site de novo.</li></ol>
   <p>Passo a passo completo em <code>tutor-proxy/README.md</code>.</p>
   ${TUTOR_CONFIG.allowCustomEndpoint?`<div class="aiurl"><input id="aiUrl" placeholder="https://fazenda-tutora.SEU-SUBDOMINIO.workers.dev" value="${esc(TutorClient.isCustom()?TutorClient.base():'')}"><button class="pbtn" onclick="aiSetUrl()">Testar este servidor</button></div><small>Fica salvo só neste navegador. É só o endereço público — nunca cole chaves aqui.</small>`:''}
  </details></div>`}
function aiSetUrl(){const u=$('#aiUrl').value;if(!TutorClient.setCustom(u))return toast('Endereço inválido (use https://...).');AI.st={state:'checking'};renderAi();TutorClient.check(true).then(s=>{AI.st=s;renderAi()})}
function renderAiStatus(){const p=$('#aiStatus');if(p)p.innerHTML=aiStatusHtml();const su=$('#aiSetupSlot');if(su)su.innerHTML=aiSetupHtml();const sb=$('#aiSend');if(sb)sb.disabled=AI.busy||AI.st?.state!=='on';
  const ac=$('#aiAccess');if(ac)ac.style.display=AI.st?.accessCode?'':'none'}

function aiExtHtml(){const on=AI.st?.state==='on';
  return`<details class="aiext" ${AI.ext?'open':''} ontoggle="AI.ext=this.open"><summary>🤖 Avançado: IA externa (opcional) <span id="aiStatus">${aiStatusHtml()}</span></summary>
   <div id="aiSetupSlot">${aiSetupHtml()}</div>
   ${on?`<div class="aipriv"><b>🔒 Se você usar a IA externa:</b><ul><li>O texto e o código das caixas acima vão para o servidor da tutora e para o provedor de IA (<b>Anthropic</b>) <b>só para gerar a resposta</b>, e só quando você clicar no botão roxo.</li>
     <li>Para os botões “explicar mais”, as últimas perguntas e respostas desta conversa são enviadas de novo.</li>
     <li>O servidor não grava perguntas. Pela <a href="https://platform.claude.com/docs/en/build-with-claude/api-and-data-retention" target="_blank" rel="noopener">política de dados da API da Anthropic</a>, o conteúdo não é usado para treinar modelos e fica guardado por tempo limitado.</li>
     <li><b>Não escreva dados pessoais.</b> A tutora automática (botão verde) não envia nada.</li></ul></div>
   <label class="chk"><input type="checkbox" id="aiIncLocal" checked> Enviar junto o resultado do analisador do jogo</label>
   <div id="aiAccess" style="display:${AI.st?.accessCode?'':'none'}"><label class="ailbl">Código da turma</label><input id="aiCodeTurma" type="password" autocomplete="off" value="${esc(TutorClient.code())}" placeholder="peça ao professor" onchange="TutorClient.setCode(this.value.trim())"></div>
   <div class="row aibtns"><button class="pbtn ai" id="aiSend" onclick="aiAsk()" ${AI.busy?'disabled':''}>🤖 Perguntar à IA externa</button></div>`:''}
  </details>`}

function renderAi(){   // as caixas salvam em AI a cada digitação (oninput), então redesenhar não perde nada
  $('#mAiBox').innerHTML=`<button class="pbtn mclose" onclick="closeM('mAi')">✕</button><h3>🧑‍🏫 Tutora</h3>
  <div class="sub">Mande seu <b>código</b>, uma <b>dúvida</b>, a <b>mensagem de erro</b> ou o <b>enunciado</b> de um exercício, e ela explica. <span class="aipill on">● Grátis · sem IA · nada sai do seu navegador</span></div>
  <label class="ailbl">Pergunta, enunciado ou mensagem de erro</label>
  <textarea id="aiQ" oninput="AI.q=this.value" rows="3" maxlength="4000" placeholder="Ex.: Qual a diferença entre while e do-while? · error: ';' expected · Faça um programa que leia 5 notas e mostre a média.">${esc(AI.q)}</textarea>
  <div class="aiattach"><label class="ailbl">Código Java (opcional)</label><button class="pbtn ghost" onclick="aiPasteEditor()" title="Copia o código do editor para esta caixa">📎 Copiar do editor</button>${CUR&&!CUR.train?`<button class="pbtn ghost" onclick="aiPasteTask()" title="Copia o enunciado da missão atual">📎 Enunciado da missão</button>`:''}</div>
  <textarea id="aiCode" oninput="AI.code=this.value" class="mono" rows="${AI.code?8:3}" maxlength="12000" spellcheck="false" placeholder="Cole aqui o código (programa completo ou só um trecho).">${esc(AI.code)}</textarea>
  <details class="aiinp" ${AI.inp?'open':''}><summary>⌨️ Entradas para testar o código (opcional)</summary><textarea id="aiIn" oninput="AI.inp=this.value" class="mono" rows="2" spellcheck="false" placeholder="Um valor por linha. Se ficar vazio e o programa pedir dados, eu invento alguns.">${esc(AI.inp)}</textarea></details>
  <div class="row aibtns"><button class="pbtn tgo" onclick="tutorRun()">🧑‍🏫 Analisar e explicar</button>
   <button class="pbtn ghost" onclick="aiClear()" ${AI.cards.length||AI.q||AI.code?'':'disabled'}>🧹 Limpar</button></div>
  <details class="ttemas"><summary>📚 Temas que eu sei explicar</summary><div class="tchips">${KB.map(k=>`<button class="tchip" onclick="tutorTopic('${k.id}')">${esc(k.t)}</button>`).join('')}</div></details>
  <div id="aiOut">${AI.cards.map(aiCardHtml).join('')}</div>
  ${TUTOR_CONFIG.endpoint||TUTOR_CONFIG.allowCustomEndpoint?aiExtHtml():''}`}

function aiPasteEditor(){aiSaveDraft();AI.code=$('#ta').value;const si=$('#stdin');if(si&&si.value.trim()&&!AI.inp)AI.inp=si.value;renderAi();toast('📎 Código do editor copiado para a caixa.')}
function aiPasteTask(){aiSaveDraft();const d=document.createElement('div');d.innerHTML=CUR.task;AI.q=(AI.q?AI.q+'\n\n':'')+'Enunciado da missão "'+CUR.title+'": '+d.textContent.trim();renderAi()}
function aiClear(){if(AI.busy)TutorClient.cancel();AI.hist=[];AI.cards=[];AI.q='';AI.code='';AI.inp='';AI.exUsed=[];const q=$('#aiQ'),c=$('#aiCode'),i=$('#aiIn');if(q)q.value='';if(c)c.value='';if(i)i.value='';renderAi();toast('🧹 Conversa apagada desta aba.')}

/* ---------- tutora automática (sem IA) ---------- */
function tutorRun(){aiSaveDraft();const q=AI.q.trim(),code=AI.code.trim();
  if(!q&&!code)return toast('Escreva uma pergunta, cole um código, um erro ou um enunciado.');
  let r;try{r=tutorAnalyze(q,code,AI.inp)}catch(e){console.error(e);r={title:'Não consegui analisar',secs:[{t:'',html:'<p>Algo neste texto me confundiu. Tente mandar só o código, ou só a pergunta.</p>'}],topics:[],ex:null}}
  if(!r)return toast('Escreva uma pergunta ou cole um código.');
  AI.cards.push({id:AI.nid++,kind:'me',text:q||'(código enviado para análise)',code});
  tutorPush(r);AI.q='';renderAi();aiScroll()}
function tutorPush(r){if(r.ex)AI.exUsed.push(r.ex.from);AI.cards.push({id:AI.nid++,kind:'tutor',r,hints:0,sol:false})}
function tutorTopic(id){aiSaveDraft();AI.cards.push({id:AI.nid++,kind:'me',text:'📚 Me explica: '+KBI[id].t});tutorPush(tTopicCard(id));renderAi();aiScroll()}
function tutorFromEditor(){AI.code=$('#ta').value;AI.inp=$('#stdin')?.value||'';AI.q='';openAiTutor();tutorRun()}
function tutorGo(i){closeM('mAi');load(i)}
function tutorTrain(k){closeM('mAi');startTrain(k)}
function tMain(r){return r.ex?.from||tMainTopic(r.topics)||r.topics[0]}
function tutorFollow(id,what){const c=AI.cards.find(x=>x.id===id);if(!c)return;const m=tMain(c.r);if(!m)return;const k=KBI[m];aiSaveDraft();
  const label={simples:'🤔 Explica mais simples',detalhes:'🔬 Quero mais detalhes',exercicio:'🏋 Outro exercício'}[what];AI.cards.push({id:AI.nid++,kind:'me',text:label+' ('+k.t+')'});
  if(what==='simples'){const LX=tLines(k.example,cleanSrc(k.example));
    tutorPush({title:'De um jeito mais simples: '+k.t,secs:[{t:'🌱 Imagine assim',html:md(k.simple)},{t:'👣 Lendo o exemplo devagar, linha por linha',html:`<pre class="ex">${esc(k.example)}</pre><ul class="tlines">${LX.map(x=>`<li><span class="tln">${x.n}</span> <code>${esc(x.code)}</code><br>${mdi(x.ex)}</li>`).join('')}</ul>`}],topics:[m],ex:null})}
  else if(what==='detalhes'){const d=DIFFS.filter(x=>x.a.concat(x.b).some(w=>k.kw.includes(tnorm(w))));
    tutorPush({title:'Mais detalhes: '+k.t,secs:[{t:'🧠 Como funciona',html:md(k.explain)},{t:'⚠️ Cuidados e erros comuns',html:'<ul>'+k.more.map(x=>`<li>${mdi(x)}</li>`).join('')+'</ul>'}].concat(d.length?[{t:'⚖️ Não confunda',html:d.map(x=>`<p><b>${esc(x.t)}:</b> ${mdi(x.d)}</p>`).join('')}]:[]),topics:c.r.topics.slice(0,3),ex:null})}
  else{const cand=[...c.r.topics,...T_ADV.slice(T_ADV.indexOf(m)+1),...T_ADV].filter(x=>KBI[x]&&!AI.exUsed.includes(x));const nx=cand[0]||m;if(!cand.length)AI.exUsed=[];
    tutorPush({title:'Outro exercício',secs:[{t:'',html:`<p class="tnote">Tema: <b>${esc(KBI[nx].t)}</b>. Para questões novas a cada vez, use também o <b>🏋 Treino</b> (botões abaixo).</p>`}],topics:[nx],ex:{...KBI[nx].ex,from:nx}})}
  renderAi();aiScroll()}
function tExHtml(c){const e=c.r.ex;let h=md(e.task);
  e.hints.forEach((x,i)=>{if(i<c.hints)h+=`<div class="aihint"><h5>💡 Dica ${i+1}</h5>${md(x)}</div>`});
  if(c.sol)h+=`<div class="aisol"><h5>✅ Solução comentada</h5><pre class="ex">${esc(e.sol)}</pre><p><small>Cole a sua versão aqui e clique em Analisar para eu conferir.</small></p></div>`;
  const b=[];if(c.hints<e.hints.length)b.push(`<button class="pbtn" onclick="aiReveal(${c.id},'hint')">💡 Ver dica ${c.hints+1} de ${e.hints.length}</button>`);
  if(!c.sol)b.push(`<button class="pbtn ghost" onclick="aiReveal(${c.id},'sol')" title="Tente resolver antes!">✅ Ver solução comentada</button>`);
  return h+(b.length?`<div class="row">${b.join('')}</div>`:'')}
function tCardHtml(c){const r=c.r,last=AI.cards.filter(x=>x.kind==='tutor').at(-1)===c,m=tMain(r);
  let h=`<div class="aicard tcard" id="aic${c.id}"><div class="aitag">🧑‍🏫 Tutora automática · regras do jogo, sem IA · nada foi enviado</div><h4 class="ttitle">${esc(r.title)}</h4>`;
  h+=r.secs.map(s=>s.t?`<div class="aisec ${s.cls||''}"><h4>${esc(s.t)}</h4>${s.html}</div>`:s.html).join('');
  if(r.ex)h+=`<div class="aisec tex"><h4>🏋 Exercício para praticar · ${esc(KBI[r.ex.from].t)}</h4>${tExHtml(c)}</div>`;
  const P=tPractice(r.topics),tr=[...new Set(r.topics.slice(0,2).map(id=>KBI[id].train))].filter(k=>TRAIN[k]);
  if(P.length||tr.length)h+=`<div class="aisec play"><h4>🎮 Pratique no jogo</h4><div class="row">${P.map(p=>`<button class="pbtn" ${p.ok?`onclick="tutorGo(${p.i})"`:'disabled title="Ainda bloqueada: conclua as missões anteriores"'}>${p.ok?(S.done[p.c.id]?'🔁':'▶'):'🔒'} Missão ${p.i+1}: ${esc(p.c.title)}</button>`).join('')}${tr.map(k=>`<button class="pbtn ghost" onclick="tutorTrain('${k}')">${TRAIN[k].ic} Treino: ${esc(TRAIN[k].n)}</button>`).join('')}</div></div>`;
  const chips=r.showAll?KB.map(k=>k.id):r.topics.slice(0,5);
  if(chips.length)h+=`<div class="tchips"><small>${r.showAll?'Temas:':'Ver o tema:'}</small> ${chips.map(id=>`<button class="tchip" onclick="tutorTopic('${id}')">${esc(KBI[id].t)}</button>`).join('')}</div>`;
  if(last&&m)h+=`<div class="row tfollow"><button class="pbtn" onclick="tutorFollow(${c.id},'simples')">🤔 Mais simples</button><button class="pbtn" onclick="tutorFollow(${c.id},'detalhes')">🔬 Mais detalhes</button><button class="pbtn" onclick="tutorFollow(${c.id},'exercicio')">🏋 Outro exercício</button></div>`;
  return h+'</div>'}

/* resumo em texto do analisador do jogo (enviado junto, se o aluno quiser, para a IA externa) */
function localCheck(src){if(!src.trim())return null;let r;try{r=compile(src)}catch{return{text:'O analisador do jogo não conseguiu ler este código.'}}
  if(r.errors)return{text:r.errors.slice(0,3).map(e=>`Linha ${e.line||'?'}: ${e.title} — ${strip(e.what)}`).join('\n')};
  let u;try{u=execJava(r.js,AI.inp||'')}catch{u=null}
  const out=u?u.disp.map(d=>d.v).join('').slice(0,300):'';
  if(u&&u.err&&u.err.k==='noinput')return{text:'Compilou. O programa pede entradas do teclado (Scanner).'};
  if(u&&u.err){const x=rtError(u.err,false);return{text:`Compilou, mas deu erro ao rodar: ${x.title} — ${strip(x.what)}`}}
  return{text:'Compilou e rodou sem erros.'+(out?' Saída: '+out:'')}}
const strip=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};

/* ---------- perguntar à IA ---------- */
async function aiAsk(followup){if(AI.busy)return;aiSaveDraft();
  if(AI.st?.state!=='on')return toast('A tutora de IA não está ativa. Veja as instruções na janela.');
  const q=AI.q.trim(),code=AI.code.trim();if(!followup&&!q&&!code)return toast('Escreva uma pergunta ou cole um código.');
  if(AI.st.accessCode&&!TutorClient.code())return toast('Digite o código da turma.');
  AI.mode=code?'codigo':isStatement(tnorm(q))?'questao':'duvida';
  const inc=$('#aiIncLocal')?.checked;const lc=!followup&&inc&&code?localCheck(code):null;
  const payload={mode:AI.mode,question:followup?'':q,code:followup?'':code,localCheck:lc?lc.text.slice(0,2000):'',history:AI.hist.slice(-6),followup:followup||null};
  const asked=followup?{simples:'🤔 Explique de um jeito mais simples',detalhes:'🔬 Quero mais detalhes',exercicio:'🏋 Outro exercício parecido'}[followup]:q||'(código enviado)';
  AI.cards.push({id:AI.nid++,kind:'me',text:asked,code:followup?'':code,local:!!lc});
  const wait={id:AI.nid++,kind:'wait'};AI.cards.push(wait);AI.busy=true;renderAi();aiScroll();
  try{const r=await TutorClient.ask(payload);
    const userTurn=followup?payload.followup&&asked:`[${AI_MODES[AI.mode].n}] ${q}${code?'\n\nCódigo:\n'+code:''}${lc?'\n\nAnalisador local: '+lc.text:''}`;
    AI.hist.push({role:'user',content:userTurn},{role:'assistant',content:r.text});AI.hist=AI.hist.slice(-6);
    AI.cards[AI.cards.indexOf(wait)]={id:wait.id,kind:'ai',text:r.text,model:r.model,provider:r.provider,truncated:r.truncated,hints:0,sol:false};
    if(!followup){AI.q='';}}
  catch(e){AI.cards[AI.cards.indexOf(wait)]={id:wait.id,kind:'err',text:e.message||'Erro desconhecido.',code:e.error}}
  finally{AI.busy=false;renderAi();aiScroll()}}
function aiScroll(){const o=$('#aiOut');if(o&&o.lastElementChild)o.lastElementChild.scrollIntoView({behavior:'smooth',block:'start'})}

/* ---------- renderização das respostas ---------- */
function md(s){const blocks=[];s=esc(s).replace(/```[a-zA-Z]*\n?([\s\S]*?)```/g,(_,c)=>{blocks.push(c.replace(/\n$/,''));return`\u0000${blocks.length-1}\u0000`});
  let h='',list=null;const close=()=>{if(list){h+=`</${list}>`;list=null}};
  for(const ln of s.split('\n')){const t=ln.trim();let m;
    if(/^\u0000\d+\u0000$/.test(t)){close();h+=`<pre class="ex">${blocks[+t.slice(1,-1)]}</pre>`;continue}
    if(!t){close();continue}
    if((m=t.match(/^#{3,6}\s+(.*)/))){close();h+=`<h5>${inl(m[1])}</h5>`;continue}
    if((m=t.match(/^[-*•]\s+(.*)/))){if(list!=='ul'){close();h+='<ul>';list='ul'}h+=`<li>${inl(m[1])}</li>`;continue}
    if((m=t.match(/^\d+[.)]\s+(.*)/))){if(list!=='ol'){close();h+='<ol>';list='ol'}h+=`<li>${inl(m[1])}</li>`;continue}
    close();h+=`<p>${inl(t)}</p>`}
  close();return h.replace(/\u0000(\d+)\u0000/g,(_,i)=>`<pre class="ex">${blocks[+i]}</pre>`)}
const inl=s=>s.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');   // sem itálico: "2*3*4" em contas não pode virar formatação
function sections(text){const parts=text.split(/^##\s+/m);const out=[];if(parts[0].trim())out.push({t:'',b:parts[0]});
  for(const p of parts.slice(1)){const i=p.indexOf('\n');out.push({t:(i<0?p:p.slice(0,i)).trim(),b:i<0?'':p.slice(i+1)})}return out}
function exercise(card,b){const parts=b.split(/^###\s+/m);let h=md(parts[0]);const hints=[],sol=[];
  for(const p of parts.slice(1)){const i=p.indexOf('\n'),t=(i<0?p:p.slice(0,i)).trim(),body=i<0?'':p.slice(i+1);(/^solu/i.test(t)?sol:hints).push({t,body})}
  hints.forEach((x,i)=>{h+=i<card.hints?`<div class="aihint"><h5>💡 ${inl(esc(x.t))}</h5>${md(x.body)}</div>`:''});
  const btns=[];if(card.hints<hints.length)btns.push(`<button class="pbtn" onclick="aiReveal(${card.id},'hint')">💡 Ver ${esc(hints[card.hints].t.toLowerCase())}</button>`);
  if(sol.length&&!card.sol)btns.push(`<button class="pbtn ghost" onclick="aiReveal(${card.id},'sol')" title="Tente resolver antes!">✅ Ver solução comentada</button>`);
  if(card.sol)h+=sol.map(x=>`<div class="aisol"><h5>✅ ${inl(esc(x.t))}</h5>${md(x.body)}</div>`).join('');
  return h+(btns.length?`<div class="row">${btns.join('')}</div>`:'')}
function aiReveal(id,what){const c=AI.cards.find(x=>x.id===id);if(!c)return;if(what==='hint')c.hints++;else c.sol=true;aiSaveDraft();
  const el=$('#aic'+id);if(el)el.outerHTML=aiCardHtml(c);else renderAi()}
function aiCardHtml(c){
  if(c.kind==='tutor')return tCardHtml(c);
  if(c.kind==='me')return`<div class="aicard me" id="aic${c.id}"><div class="aitag">🙋 Você perguntou</div><p>${esc(c.text).replace(/\n/g,'<br>')}</p>${c.code?`<pre class="ex small">${esc(c.code.length>600?c.code.slice(0,600)+'\n…':c.code)}</pre>`:''}${c.local?'<small>+ resultado do analisador do jogo</small>':''}</div>`;
  if(c.kind==='wait')return`<div class="aicard ai wait" id="aic${c.id}"><div class="aitag">🤖 Tutora IA</div><p>⏳ Pensando na explicação… (pode levar até 1 minuto)</p><button class="pbtn ghost" onclick="TutorClient.cancel()">Cancelar</button></div>`;
  if(c.kind==='err')return`<div class="aicard err" id="aic${c.id}"><div class="aitag">⚠️ A tutora de IA não respondeu</div><p>${esc(c.text)}</p><p><small>Nenhuma resposta foi inventada. A tutora automática (botão verde) continua funcionando.</small></p></div>`;
  if(c.kind==='local')return`<div class="aicard local" id="aic${c.id}"><div class="aitag">🧩 Analisador local · regras do jogo, <b>sem IA</b> · nada foi enviado</div>${c.html}</div>`;
  const secs=sections(c.text);const last=AI.cards.filter(x=>x.kind==='ai').at(-1)===c;
  return`<div class="aicard ai" id="aic${c.id}"><div class="aitag">🤖 Resposta gerada por IA <small>(${esc(c.model||'')})</small></div>
   ${secs.map(s=>s.t?`<div class="aisec ${/exerc/i.test(s.t)?'ex':''}${/contexto/i.test(s.t)?' ctx':''}"><h4>${inl(esc(s.t))}</h4>${/exerc/i.test(s.t)?exercise(c,s.b):md(s.b)}</div>`:md(s.b)).join('')}
   ${c.truncated?'<p><small>⚠️ A resposta foi cortada por ser longa. Peça “mais detalhes” para continuar.</small></p>':''}
   <p class="aiwarn">A IA pode errar. Confira testando o código (▶ Executar) ou com a tutora automática e, na dúvida, pergunte ao professor.</p>
   ${last?`<div class="row"><button class="pbtn" onclick="aiAsk('simples')" ${AI.busy?'disabled':''}>🤔 Explicar mais simples</button><button class="pbtn" onclick="aiAsk('detalhes')" ${AI.busy?'disabled':''}>🔬 Mais detalhes</button><button class="pbtn" onclick="aiAsk('exercicio')" ${AI.busy?'disabled':''}>🏋 Outro exercício</button></div>`:''}</div>`}
