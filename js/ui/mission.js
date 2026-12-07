/* Painel de estudo: mostra a missão, executa o código do aluno e chama a tutora. */
let errLine=0;
let CUR=null;
function load(i){S.cur=i;save();show(C[i])}
function show(c){CUR=c;const i=C.indexOf(c);errLine=0;acClose();
  $('#mission').innerHTML=c.train?`<div class="tag">🏋 ÁREA DE TREINO · ${c.kind.toUpperCase()}</div><h2>${c.title}</h2><div class="row" style="display:flex;gap:6px;margin:6px 0"><button class="pbtn ghost" onclick="trainNext()">🔀 Outra questão</button><button class="pbtn ghost" onclick="openTrain()">Mudar tipo</button><button class="pbtn ghost" onclick="load(S.cur)">↩ Voltar às missões</button></div>${c.concept?`<details><summary>📘 Lembrete</summary>${c.concept}</details>`:''}<div class="task">🎯 ${c.task}</div>`
  :`<div class="tag">${CHAPTERS[c.ch].toUpperCase()} · MISSÃO ${i+1}/${C.length} ${S.done[c.id]?'· ✅ CONCLUÍDA':''}</div><h2>${c.title}</h2><div class="npc">Pedido de ${c.npc}</div>
  <details ${S.done[c.id]?'':'open'}><summary>📘 Lição</summary>${c.concept}</details><div class="task">🎯 ${c.task}</div>`;
  const quiz=c.type==='quiz';
  $('#editorBox').style.display=quiz?'none':'flex';$('#inputsBox').style.display=quiz?'none':'flex';$('#quiz').style.display=quiz?'block':'none';
  ['bLupa','bPerg','bReset','bRun','bSol'].forEach(b=>$('#'+b).style.display=quiz?'none':'');
  if(c.train){$('#bLupa').style.display='none';$('#bPerg').style.display=c.example?'':'none'}
  $('#fname').textContent=quiz?(c.qs.some(q=>q.t)?'🎮 Desafios interativos':'📝 Simulado'):'Main.java';
  $('#out').innerHTML='';$('#tutor').innerHTML='';
  if(quiz)renderQuiz(c);else if(c.train){$('#ta').value=c.starter;$('#stdin').value=c.input;render();tutor('info','Treino livre',`<p>Escreva o programa e clique em <b>▶ Executar</b>. Vou testar com entradas aleatórias. Travou? Use <b>🆘 Me ajuda</b>.</p>`)}
  else{$('#ta').value=S.codes[c.id]??c.starter;$('#stdin').value=c.input;render();
    tutor('info','Nova missão!',`<p>${S.done[c.id]?'Você já concluiu esta missão — pode praticar à vontade.':'Leia a lição, escreva o código e clique em <b>▶ Executar</b>. Eu vou testar seu programa com várias entradas diferentes, igual um professor corrigindo a prova.'}</p>${(S.hints[c.id]||0)?'<p><b>Dicas já reveladas:</b><br>'+c.hints.slice(0,S.hints[c.id]).map(h=>'• '+esc(h)).join('<br>')+'</p>':''}`)}
  hud();
}
function tutor(kind,title,body,extra=''){$('#tutor').innerHTML=`<div class="tutor ${kind}"><div class="tav">👵</div><div style="min-width:0;flex:1"><div class="tname">VOVÓ LURDES · ANALISADOR LOCAL <span class="nobot" title="Estas mensagens vêm das regras do próprio jogo, não de inteligência artificial">(sem IA)</span></div><h4>${title}</h4>${body}${extra}</div></div>`}
function errBody(e,src){const lines=src.split('\n');const lt=e.line?lines[e.line-1]:'';
  return `${e.line?`<p><b>📍 Onde:</b> linha ${e.line} — <code>${esc(lt.trim())}</code></p>`:''}<p><b>🤔 O que aconteceu:</b> ${e.what}</p><p><b>⚙️ Por que:</b> ${e.why}</p><p><b>🛠 Como corrigir:</b> ${e.how}</p>`}

/* ---------- execução ---------- */
function showDisp(disp,note){$('#out').innerHTML=(note?`<span class="sys">${note}</span>\n`:'')+disp.map(d=>d.k==='i'?`<span class="in">${esc(d.v)}</span>\n`:esc(d.v)).join('')}
function fail(c){if(!c.train){S.fails[c.id]=(S.fails[c.id]||0)+1;save()}farm.sad();setTimeout(()=>{const t=$('#tutor .tutor > div:last-child');if(t)t.insertAdjacentHTML('beforeend','<div class="row"><button class="pbtn tgo" onclick="tutorFromEditor()" title="A tutora analisa seu código linha por linha (sem IA, nada é enviado)">🧑‍🏫 Pedir explicação à Tutora</button></div>')},0);if((S.fails[c.id]||0)>=2&&!c.train)setTimeout(()=>$('#tutor .tutor > div:last-child').insertAdjacentHTML('beforeend','<div class="row"><button class="pbtn" onclick="openHelp()">🆘 Travou? Me deixa te ajudar</button></div>'),0)}
function runAll(){const c=CUR;if(c.type==='quiz')return;acClose();const src=ta.value;if(!c.train){S.codes[c.id]=src;save()}
  const r=compile(src);
  if(r.errors){const e=r.errors[0];errLine=e.line;render();if(e.line){const top=(e.line-3)*20;ta.scrollTop=Math.max(0,top)}
    $('#out').innerHTML=`<span class="sys">❌ Erro de compilação — o programa nem chegou a rodar.</span>`;
    tutor('err','❌ '+e.title,errBody(e,src),r.errors.length>1?`<small>+ ${r.errors.length-1} outro(s) problema(s) — corrija este primeiro e execute de novo: ${r.errors.slice(1,4).map(x=>'linha '+x.line+': '+x.title).join(' · ')}</small>`:'');fail(c);return}
  errLine=0;render();
  const code=stripCode(r.toks);
  const u=execJava(r.js,$('#stdin').value);showDisp(u.disp,'▶ Executando com as suas Entradas:');
  if(u.err&&u.err.k!=='noinput'){const x=rtError(u.err,false);tutor('err','💥 '+x.title,`<p><b>🤔 O que aconteceu:</b> ${x.what}</p><p><b>⚙️ Por que:</b> ${x.why}</p><p><b>🛠 Como corrigir:</b> ${x.how}</p>`);fail(c);return}
  for(const[re,msg]of c.req||[])if(!re.test(code)){tutor('err','🧩 Falta usar o conceito da missão',`<p>Seu código compilou${u.out?' e rodou':''}, mas ${msg}</p><p><small>O objetivo aqui é treinar este conceito — é ele que cai na prova!</small></p>`);fail(c);return}
  const t=runTests(c,r.js);
  if(!t.ok){const T=t.T;let body=`<p>Rodei seu programa com outras entradas (teste ${t.n+1} de ${c.tests.length}) e o resultado não bateu.</p>`;
    if(t.rt)body+=`<p><b>💥 ${t.rt.title}:</b> ${t.rt.what}</p><p><b>⚙️ Por que:</b> ${t.rt.why}</p><p><b>🛠 Como corrigir:</b> ${t.rt.how}</p>`;
    else body+=`<p><b>🤔 O que faltou:</b> ${t.extra?'apareceu algo que NÃO deveria aparecer neste caso ('+esc(t.extra.replace(/\\b|\\/g,''))+'). Talvez o if/else esteja invertido, faltou um break, ou a condição pega casos demais.':t.count!==undefined?'a quantidade de linhas está diferente do esperado (encontrei '+t.count+'). Confira os limites do laço (&lt; ou &lt;=) e o que está dentro/fora dele.':'a saída esperada não apareceu. Confira o cálculo, as condições e o texto mostrado.'}</p>`;
    body+=`<div class="cmp"><div><small>Entrada do teste</small><pre>${esc(T.in||'(nenhuma)')}</pre></div><div><small>Esperado</small><pre>${esc(T.desc)}</pre></div></div><div style="margin-top:6px"><small>Seu programa mostrou</small><pre style="background:#161210;padding:6px 8px;border-radius:4px;font-family:JetBrains Mono;font-size:12px;white-space:pre-wrap;max-height:140px;overflow:auto;margin:2px 0">${esc(t.r.out||'(nada)')}</pre></div><p><small>💡 Coloque essa entrada na caixa ⌨️ Entradas e execute para investigar. Use a 🔍 Lupa se travar.</small></p>`;
    tutor('err','🧪 Quase lá! Um teste falhou',body);fail(c);return}
  win(c);
}
function win(c){const lv=level();
  if(c.train){S.xp+=c.xp;S.gold+=c.gold;S.trained=(S.trained||0)+1;save();farm.celebrate(c.xp,c.gold);hud();if(level()>lv)setTimeout(()=>toast('⭐ Subiu para o nível '+level()+'!'),1500);
    return tutor('ok','💪 Treino concluído!',`<p>+${c.xp} XP e +${c.gold} 🪙. Total de treinos feitos: <b>${S.trained}</b>.</p>`,`<div class="row"><button class="pbtn go" onclick="trainNext()">🔀 Próxima questão</button><button class="pbtn ghost" onclick="openTrain()">Mudar tipo</button></div>`)}
  const first=!S.done[c.id];
  let news=[];if(first){const prev=doneCount();S.done[c.id]=1;S.xp+=c.xp;S.gold+=c.gold;save();farm.celebrate(c.xp,c.gold);news=unlockNews(prev,c.id);news.forEach((u,k)=>setTimeout(()=>toast('🔓 Liberado na fazenda: '+u),1200+k*900));if(level()>lv)setTimeout(()=>toast('⭐ Subiu para o nível '+level()+'!'),2600)}else farm.celebrate(0,0);
  hud();const nx=S.cur+1<C.length;
  tutor('ok',first?'🌱 Perfeito! Todos os testes passaram':'✅ Continua certinho!',`<p>${first?`Seu programa passou em ${c.tests?c.tests.length+' testes':'todas as questões'}. Recompensa: <b>+${c.xp} XP</b> e <b>+${c.gold} 🪙</b>. Olha a fazenda! 👉`:'Ótimo treino.'}</p>${news.length?`<p>🔓 <b>Novidades na fazenda:</b> ${news.join(', ')}</p>`:''}`,`<div class="row">${nx?`<button class="pbtn go" onclick="load(${S.cur+1})">Próxima missão ▶</button>`:'<b>🏆 Você completou todas as missões!</b>'}<button class="pbtn ghost" onclick="openBuild()">🏗 Construir</button></div>`);
  load.mission=null;$('#mission .tag').textContent=CHAPTERS[c.ch].toUpperCase()+' · MISSÃO '+(S.cur+1)+'/'+C.length+' · ✅ CONCLUÍDA'}

