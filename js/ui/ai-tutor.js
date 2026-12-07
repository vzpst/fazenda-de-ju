/* Janela "🤖 Tutora IA": o aluno escreve uma dúvida ou cola um código.
   - Respostas da IA aparecem em cartões ROXOS marcados "Resposta da IA".
   - O analisador local do jogo (regras, sem IA) aparece em cartões MARRONS marcados "Analisador local".
   - A conversa fica só na memória desta aba: não vai para o salvamento nem para o arquivo exportado. */
const AI={mode:'duvida',q:'',code:'',hist:[],cards:[],busy:false,st:null,showPriv:true,nid:1};
const AI_MODES={duvida:{ic:'💬',n:'Dúvida de estudo',ph:'Ex.: Qual a diferença entre while e do-while? · Como calculo porcentagem? · O que é fotossíntese?'},
  codigo:{ic:'🧩',n:'Explicar meu código',ph:'Ex.: Meu programa não compila e não entendo o erro. / O que esse código faz?'},
  questao:{ic:'📝',n:'Questão ou exercício',ph:'Cole o enunciado da questão e diga onde você travou.'}};

function openAiTutor(){renderAi();$('#mAi').classList.add('on');AI.st=AI.st||{state:'checking'};
  TutorClient.check(true).then(s=>{AI.st=s;renderAiStatus()})}
function aiSaveDraft(){const q=$('#aiQ'),c=$('#aiCode');if(q)AI.q=q.value;if(c)AI.code=c.value}

function aiStatusHtml(){const s=AI.st||{state:'checking'};
  if(s.state==='on')return`<span class="aipill on">● Ativa · ${esc(s.provider==='anthropic'?'Claude (Anthropic)':s.provider)} · <code>${esc(s.model||'')}</code></span>`;
  if(s.state==='checking')return'<span class="aipill">… verificando</span>';
  if(s.state==='nokey')return'<span class="aipill warn">● Servidor no ar, mas sem chave de IA</span>';
  if(s.state==='down')return'<span class="aipill warn">● Servidor da tutora fora do ar</span>';
  return'<span class="aipill off">● Desativada neste site</span>'}

function aiSetupHtml(){const s=AI.st||{};if(s.state==='on'||s.state==='checking')return'';
  const why={off:'Este site ainda não tem um servidor da tutora configurado.',nokey:'O servidor da tutora respondeu, mas a chave do provedor de IA ainda não foi cadastrada nele.',down:'Não consegui falar com o servidor da tutora configurado.'}[s.state]||'';
  return`<div class="aisetup"><b>🔌 A tutora de IA não está disponível agora.</b> ${why}
  <p>Enquanto isso, tudo do jogo continua funcionando: <b>▶ Executar</b> com a Vovó Lurdes, <b>🔍 Lupa</b>, <b>🆘 Me ajuda</b>, <b>🏋 Treino</b> e o botão <b>🧩 Analisador local</b> aqui embaixo.</p>
  <details><summary>Sou quem mantém o site — como ativar?</summary><ol>
   <li>Publique o servidor que está na pasta <code>tutor-proxy/</code> (Cloudflare Workers, plano gratuito): <code>npm install</code> e <code>npx wrangler deploy</code>.</li>
   <li>Cadastre a chave como <i>secret</i> (nunca no código do site): <code>npx wrangler secret put ANTHROPIC_API_KEY</code>.</li>
   <li>Coloque o endereço do servidor em <code>js/ai/config.js</code> → <code>endpoint</code> e publique o site de novo.</li></ol>
   <p>Passo a passo completo em <code>tutor-proxy/README.md</code>.</p>
   ${TUTOR_CONFIG.allowCustomEndpoint?`<div class="aiurl"><input id="aiUrl" placeholder="https://fazenda-tutora.SEU-SUBDOMINIO.workers.dev" value="${esc(TutorClient.isCustom()?TutorClient.base():'')}"><button class="pbtn" onclick="aiSetUrl()">Testar este servidor</button></div><small>Fica salvo só neste navegador. É só o endereço público — nunca cole chaves aqui.</small>`:''}
  </details></div>`}
function aiSetUrl(){const u=$('#aiUrl').value;if(!TutorClient.setCustom(u))return toast('Endereço inválido (use https://...).');AI.st={state:'checking'};renderAi();TutorClient.check(true).then(s=>{AI.st=s;renderAi()})}
function renderAiStatus(){const p=$('#aiStatus');if(p)p.innerHTML=aiStatusHtml();const su=$('#aiSetupSlot');if(su)su.innerHTML=aiSetupHtml();const sb=$('#aiSend');if(sb)sb.disabled=AI.busy||AI.st?.state!=='on';
  const ac=$('#aiAccess');if(ac)ac.style.display=AI.st?.accessCode?'':'none'}

function renderAi(){aiSaveDraft();const m=AI_MODES[AI.mode];
  $('#mAiBox').innerHTML=`<button class="pbtn mclose" onclick="closeM('mAi')">✕</button><h3>🤖 Tutora IA</h3>
  <div class="sub">Tire dúvidas de qualquer matéria — ela é especialmente boa em Java e lógica. <span id="aiStatus">${aiStatusHtml()}</span></div>
  <div id="aiSetupSlot">${aiSetupHtml()}</div>
  <details class="aipriv" ${AI.showPriv?'open':''} ontoggle="AI.showPriv=this.open"><summary>🔒 O que acontece com o que você envia</summary>
   <ul><li>Ao clicar em <b>Perguntar</b>, o texto e o código <b>desta caixa</b> vão para o servidor da tutora e para o provedor de IA (<b>Anthropic</b>) <b>só para gerar a resposta</b>. Nada é enviado sem você clicar.</li>
   <li>O jogo <b>não guarda</b> a conversa no seu progresso nem no arquivo exportado. Ela fica só nesta aba e some ao clicar em <b>🧹 Limpar</b> ou recarregar a página.</li>
   <li>Para os botões “explicar mais”, as últimas perguntas e respostas <b>desta conversa</b> são enviadas de novo, para a tutora lembrar do assunto.</li>
   <li>O servidor da tutora não grava perguntas. Pela <a href="https://platform.claude.com/docs/en/build-with-claude/api-and-data-retention" target="_blank" rel="noopener">política de dados da API da Anthropic</a>, o conteúdo não é usado para treinar modelos e fica guardado por tempo limitado.</li>
   <li><b>Não escreva dados pessoais</b> (nome completo, telefone, senha, endereço).</li></ul></details>
  <div class="aimodes">${Object.entries(AI_MODES).map(([k,v])=>`<button class="${k===AI.mode?'on':''}" onclick="AI.mode='${k}';renderAi()">${v.ic} ${v.n}</button>`).join('')}</div>
  <label class="ailbl">Sua pergunta</label>
  <textarea id="aiQ" rows="3" maxlength="4000" placeholder="${esc(m.ph)}">${esc(AI.q)}</textarea>
  <div class="aiattach"><label class="ailbl">Código (opcional)</label><button class="pbtn ghost" onclick="aiPasteEditor()" title="Copia o código do editor para esta caixa (você vê exatamente o que será enviado)">📎 Copiar do editor</button>${CUR&&!CUR.train?`<button class="pbtn ghost" onclick="aiPasteTask()" title="Copia o enunciado da missão atual para a pergunta">📎 Enunciado da missão</button>`:''}</div>
  <textarea id="aiCode" class="mono" rows="${AI.mode==='codigo'?8:3}" maxlength="12000" spellcheck="false" placeholder="Cole aqui o código Java (ou deixe vazio).">${esc(AI.code)}</textarea>
  <label class="chk"><input type="checkbox" id="aiIncLocal" checked> Enviar junto o resultado do analisador local (ajuda a tutora a achar o erro)</label>
  <div id="aiAccess" style="display:${AI.st?.accessCode?'':'none'}"><label class="ailbl">Código da turma</label><input id="aiCodeTurma" type="password" autocomplete="off" value="${esc(TutorClient.code())}" placeholder="peça ao professor" onchange="TutorClient.setCode(this.value.trim())"></div>
  <div class="row aibtns"><button class="pbtn ai" id="aiSend" onclick="aiAsk()" ${AI.busy||AI.st?.state!=='on'?'disabled':''}>🤖 Perguntar à tutora IA</button>
   <button class="pbtn" onclick="aiLocal()" title="Roda as regras do próprio jogo no código colado. Não usa IA e não envia nada.">🧩 Analisador local (sem IA)</button>
   <button class="pbtn ghost" onclick="aiClear()" ${AI.cards.length||AI.q||AI.code?'':'disabled'}>🧹 Limpar</button></div>
  <div id="aiOut">${AI.cards.map(aiCardHtml).join('')}</div>`}

function aiPasteEditor(){aiSaveDraft();AI.code=$('#ta').value;if(AI.mode==='duvida')AI.mode='codigo';renderAi();toast('📎 Código do editor copiado para a caixa. Revise antes de enviar.')}
function aiPasteTask(){aiSaveDraft();const d=document.createElement('div');d.innerHTML=CUR.task;AI.q=(AI.q?AI.q+'\n\n':'')+'Enunciado da missão "'+CUR.title+'": '+d.textContent.trim();renderAi()}
function aiClear(){if(AI.busy)TutorClient.cancel();AI.hist=[];AI.cards=[];AI.q='';AI.code='';const q=$('#aiQ'),c=$('#aiCode');if(q)q.value='';if(c)c.value='';renderAi();toast('🧹 Conversa apagada desta aba.')}

/* ---------- analisador local (regras do jogo, sem IA, nada sai do navegador) ---------- */
function localCheck(src){if(!src.trim())return null;let r;try{r=compile(src)}catch{return{ok:false,text:'O analisador local não conseguiu ler este código.',html:'<p>O analisador local não conseguiu ler este código.</p>'}}
  if(r.errors){const es=r.errors.slice(0,3);return{ok:false,text:es.map(e=>`Linha ${e.line||'?'}: ${e.title} — ${strip(e.what)}`).join('\n'),
    html:es.map(e=>`<h5>❌ ${e.title}</h5>${errBody(e,src)}`).join('')+(r.errors.length>3?`<small>+ ${r.errors.length-3} outro(s).</small>`:'')}}
  let u;try{u=execJava(r.js,$('#stdin')?.value||'')}catch{u=null}
  const out=u?u.disp.map(d=>d.v).join('').slice(0,1500):'';
  if(u&&u.err&&u.err.k==='noinput')return{ok:true,text:'Compilou. O programa pede entradas do teclado (Scanner).',html:`<p>✅ Nenhum erro de compilação encontrado.</p><p>O programa pede <b>entradas do teclado</b> (Scanner). Para testar, use o editor e o campo <b>⌨️ Entradas</b>.</p>${out?`<pre class="ex small">${esc(out)}</pre>`:''}`};
  if(u&&u.err){const x=rtError(u.err,false);return{ok:false,text:`Compilou, mas deu erro ao rodar: ${x.title} — ${strip(x.what)}`,html:`<p>✅ Compilou, mas <b>💥 ${x.title}</b> ao rodar.</p><p><b>🤔 O que aconteceu:</b> ${x.what}</p><p><b>🛠 Como corrigir:</b> ${x.how}</p>`}}
  return{ok:true,text:'Compilou e rodou sem erros.'+(out?' Saída: '+out.slice(0,300):''),html:`<p>✅ Compilou e rodou sem erros.</p>${out?`<pre class="ex small">${esc(out)}</pre>`:'<p><small>(o programa não mostrou nada na tela)</small></p>'}<p><small>Sem erros não quer dizer que a lógica está certa — confira se a saída é a esperada.</small></p>`}}
const strip=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
function aiLocal(){aiSaveDraft();const src=AI.code.trim()||$('#ta').value;if(!src.trim())return toast('Cole um código na caixa (ou escreva no editor).');
  const r=localCheck(src);AI.cards.push({id:AI.nid++,kind:'local',html:r.html+(AI.code.trim()?'':'<p><small>(analisei o código do editor, porque a caixa estava vazia)</small></p>')+'<p><small>O analisador local espera um programa Java completo (com <code>class</code> e <code>main</code>) e cobre o Java dos cursos introdutórios.</small></p>'});renderAi();aiScroll()}

/* ---------- perguntar à IA ---------- */
async function aiAsk(followup){if(AI.busy)return;aiSaveDraft();
  if(AI.st?.state!=='on')return toast('A tutora de IA não está ativa. Veja as instruções na janela.');
  const q=AI.q.trim(),code=AI.code.trim();if(!followup&&!q&&!code)return toast('Escreva uma pergunta ou cole um código.');
  if(AI.st.accessCode&&!TutorClient.code())return toast('Digite o código da turma.');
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
  if(c.kind==='me')return`<div class="aicard me" id="aic${c.id}"><div class="aitag">🙋 Você perguntou</div><p>${esc(c.text).replace(/\n/g,'<br>')}</p>${c.code?`<pre class="ex small">${esc(c.code.length>600?c.code.slice(0,600)+'\n…':c.code)}</pre>`:''}${c.local?'<small>+ resultado do analisador local</small>':''}</div>`;
  if(c.kind==='wait')return`<div class="aicard ai wait" id="aic${c.id}"><div class="aitag">🤖 Tutora IA</div><p>⏳ Pensando na explicação… (pode levar até 1 minuto)</p><button class="pbtn ghost" onclick="TutorClient.cancel()">Cancelar</button></div>`;
  if(c.kind==='err')return`<div class="aicard err" id="aic${c.id}"><div class="aitag">⚠️ A tutora de IA não respondeu</div><p>${esc(c.text)}</p><p><small>Nenhuma resposta foi inventada. As ferramentas locais continuam disponíveis.</small></p></div>`;
  if(c.kind==='local')return`<div class="aicard local" id="aic${c.id}"><div class="aitag">🧩 Analisador local · regras do jogo, <b>sem IA</b> · nada foi enviado</div>${c.html}</div>`;
  const secs=sections(c.text);const last=AI.cards.filter(x=>x.kind==='ai').at(-1)===c;
  return`<div class="aicard ai" id="aic${c.id}"><div class="aitag">🤖 Resposta gerada por IA <small>(${esc(c.model||'')})</small></div>
   ${secs.map(s=>s.t?`<div class="aisec ${/exerc/i.test(s.t)?'ex':''}${/contexto/i.test(s.t)?' ctx':''}"><h4>${inl(esc(s.t))}</h4>${/exerc/i.test(s.t)?exercise(c,s.b):md(s.b)}</div>`:md(s.b)).join('')}
   ${c.truncated?'<p><small>⚠️ A resposta foi cortada por ser longa. Peça “mais detalhes” para continuar.</small></p>':''}
   <p class="aiwarn">A IA pode errar. Confira testando o código (▶ Executar) e, na dúvida, pergunte ao professor.</p>
   ${last?`<div class="row"><button class="pbtn" onclick="aiAsk('simples')" ${AI.busy?'disabled':''}>🤔 Explicar mais simples</button><button class="pbtn" onclick="aiAsk('detalhes')" ${AI.busy?'disabled':''}>🔬 Mais detalhes</button><button class="pbtn" onclick="aiAsk('exercicio')" ${AI.busy?'disabled':''}>🏋 Outro exercício</button></div>`:''}</div>`}
