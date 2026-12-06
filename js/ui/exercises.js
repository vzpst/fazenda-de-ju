/* Motor de exercícios interativos: um cartão por vez, só avança acertando.
   Tipos: mc (múltipla escolha), match (ligar), fill (lacunas), parsons (montar código),
          bug (achar a linha errada), out (prever a saída), trace (teste de mesa). */
let quizState=null;
const XLABEL={mc:'Múltipla escolha',match:'Ligue os pares',fill:'Complete a lacuna',parsons:'Monte o código',bug:'Caça ao bug',out:'Qual é a saída?',trace:'Teste de mesa'};
const XICON={mc:'🔘',match:'🔗',fill:'✏️',parsons:'🧩',bug:'🐞',out:'🖥',trace:'📋'};
const nAns=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/["']/g,'').replace(/\s+/g,' ').trim();
const sameVal=(a,b)=>{a=nAns(a).replace(',','.');b=nAns(b).replace(',','.');if(a===b)return true;const x=parseFloat(a),y=parseFloat(b);return /^-?[\d.]+$/.test(a)&&/^-?[\d.]+$/.test(b)&&Math.abs(x-y)<1e-9};

function renderQuiz(c){quizState={c,i:0,tries:0};drawCard();
  tutor('info',c.train?'Treino: '+c.kind:c.qs.some(q=>q.t)?'Laboratório interativo':'Simulado da prova',`<p>${c.qs.length} desafios. Responda um de cada vez — se errar, eu explico o porquê e você tenta de novo.</p>`)}

function drawCard(){const st=quizState,c=st.c,q=c.qs[st.i],t=q.t||'mc',box=$('#quiz');st.sel=null;st.tries=0;
  const dots=c.qs.map((x,k)=>`<i class="${k<st.i?'ok':k===st.i?'cur':''}" title="${XLABEL[x.t||'mc']}">${XICON[x.t||'mc']}</i>`).join('');
  let h=`<div class="xprog">${dots}<span>${st.i+1}/${c.qs.length}</span></div><div class="xcard x-${t}"><div class="xtype">${XICON[t]} ${XLABEL[t]}</div><div class="qt">${esc(q.q).replace(/\n/g,'<br>')}</div>`;
  if(t==='mc'){h+=q.code?`<pre class="ex">${esc(q.code)}</pre>`:'';h+=`<div class="opts">${q.o.map((o,j)=>`<button onclick="xMc(${j},this)">${esc(o)}</button>`).join('')}</div>`}
  else if(t==='match'){const R=shuf(q.pairs.map((p,k)=>k));st.match={L:null,pairs:{},R};
    h+=`<div class="xmatch"><div class="col">${q.pairs.map((p,k)=>`<button class="ml" data-k="${k}" onclick="xMatchL(${k})">${esc(p[0])}</button>`).join('')}</div><div class="col">${R.map(k=>`<button class="mr" data-k="${k}" onclick="xMatchR(${k})">${esc(q.pairs[k][1])}</button>`).join('')}</div></div><div class="xact"><button class="pbtn" onclick="xMatchReset()">↺ Limpar</button><button class="pbtn go" onclick="xCheck()">✔ Conferir</button></div>`}
  else if(t==='fill'){let n=0;h+=`<pre class="ex xfill">${esc(q.code).replace(/___/g,()=>`<input class="blank" data-n="${n++}" size="6" autocomplete="off" spellcheck="false" onkeydown="if(event.key==='Enter')xCheck()">`)}</pre><div class="xact"><button class="pbtn go" onclick="xCheck()">✔ Conferir</button></div>`}
  else if(t==='parsons'){const pool=shuf(q.lines.map((l,k)=>k));if(pool.every((k,i)=>k===i)&&pool.length>1)pool.reverse();st.par={pool,ans:[]};
    h+=`<div class="xpar"><div class="psub">Peças (clique para encaixar):</div><div id="xpool" class="plist"></div><div class="psub">Seu código:</div><div id="xans" class="plist ans"></div></div><div class="xact"><button class="pbtn" onclick="xParReset()">↺ Recomeçar</button><button class="pbtn go" onclick="xCheck()">✔ Conferir</button></div>`}
  else if(t==='bug'){h+=`<div class="xbug">${q.code.split('\n').map((l,k)=>`<div class="bl" onclick="xBug(${k},this)"><span class="bn">${k+1}</span><code>${esc(l)||' '}</code></div>`).join('')}</div>`}
  else if(t==='out'){h+=`<pre class="ex">${esc(q.code)}</pre><div class="xout"><span>Saída:</span><input id="xoutIn" autocomplete="off" spellcheck="false" placeholder="digite exatamente o que aparece" onkeydown="if(event.key==='Enter')xCheck()"><button class="pbtn go" onclick="xCheck()">✔</button></div>`}
  else if(t==='trace'){h+=`<pre class="ex">${esc(q.code)}</pre><table class="xtrace"><tr><th></th>${q.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>${q.rows.map((r,i)=>`<tr><td>${esc(q.labels?q.labels[i]:'#'+(i+1))}</td>${r.map((_,j)=>`<td><input data-r="${i}" data-c="${j}" size="4" autocomplete="off"></td>`).join('')}</tr>`).join('')}</table><div class="xact"><button class="pbtn go" onclick="xCheck()">✔ Conferir</button></div>`}
  h+=`<div class="exp"></div><div class="xnext"></div></div>`;
  box.innerHTML=h;if(t==='parsons')xParDraw();
  const f=box.querySelector('input');if(f&&!matchMedia('(pointer:coarse)').matches)setTimeout(()=>f.focus(),50)}

function xRight(){const st=quizState,c=st.c,q=c.qs[st.i],card=$('#quiz .xcard');card.classList.add('done');
  card.querySelector('.exp').innerHTML='✔ '+esc(q.e);card.querySelectorAll('button:not(.keep),input').forEach(b=>b.disabled=true);
  const last=st.i===c.qs.length-1;
  card.querySelector('.xnext').innerHTML=last?'':`<button class="pbtn go keep" onclick="quizState.i++;drawCard()">Próximo desafio ▶</button>`;
  farm.cheer&&farm.cheer();
  tutor('ok',['✔ Isso mesmo!','🌟 Mandou bem!','✔ Exato!','🎯 Na mosca!'][st.i%4],`<p>${esc(q.e)}</p>`);
  if(last)win(c);else setTimeout(()=>card.querySelector('.xnext button')?.focus(),60)}
function xWrong(msg){const st=quizState,q=st.c.qs[st.i];st.tries++;farm.sad();
  const card=$('#quiz .xcard');card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');
  tutor('err','✘ Ainda não…',`${msg?`<p>${msg}</p>`:''}<p><b>💡 Pense assim:</b> ${esc(hintFor(q))}</p>${st.tries>=3?`<p><small>Travou? Resposta comentada: ${esc(q.e)}</small></p>`:'<p><small>Tente de novo.</small></p>'}`)}

function xMc(j,btn){const q=quizState.c.qs[quizState.i];if(j===q.a){btn.classList.add('ok');xRight()}else{btn.classList.add('bad');btn.disabled=true;xWrong(`Você marcou <code>${esc(q.o[j])}</code>.`)}}
function xMatchL(k){const m=quizState.match;if(m.pairs[k]!==undefined)return;m.L=k;$$('#quiz .ml').forEach(b=>b.classList.toggle('sel',+b.dataset.k===k))}
function xMatchR(r){const m=quizState.match;if(m.L===null||Object.values(m.pairs).includes(r))return;m.pairs[m.L]=r;const col=Object.keys(m.pairs).length;
  const hue=['#5b8def','#e0a020','#3aa76d','#c0567a','#8a5cd0','#2aa0a8'][(col-1)%6];
  $(`#quiz .ml[data-k="${m.L}"]`).style.cssText=`background:${hue};color:#fff;border-color:${hue}`;$(`#quiz .mr[data-k="${r}"]`).style.cssText=`background:${hue};color:#fff;border-color:${hue}`;
  $$('#quiz .ml').forEach(b=>b.classList.remove('sel'));m.L=null;if(col===quizState.c.qs[quizState.i].pairs.length)xCheck()}
function xMatchReset(){const m=quizState.match;m.pairs={};m.L=null;$$('#quiz .ml,#quiz .mr').forEach(b=>{b.style.cssText='';b.classList.remove('sel','bad')})}
function xParDraw(){const p=quizState.par,q=quizState.c.qs[quizState.i];
  $('#xpool').innerHTML=p.pool.map((k,i)=>`<button onclick="xParMove(0,${i})"><code>${esc(q.lines[k].trim())}</code></button>`).join('')||'<em>todas as peças encaixadas ✔</em>';
  $('#xans').innerHTML=p.ans.map((k,i)=>`<button onclick="xParMove(1,${i})"><code>${esc(q.lines[k])}</code></button>`).join('')||'<em>clique nas peças acima, na ordem certa</em>'}
function xParMove(from,i){const p=quizState.par;if(from===0)p.ans.push(p.pool.splice(i,1)[0]);else p.pool.push(p.ans.splice(i,1)[0]);xParDraw()}
function xParReset(){const p=quizState.par;p.pool=p.pool.concat(p.ans);p.ans=[];xParDraw()}
function xBug(k,el){const q=quizState.c.qs[quizState.i];if(k===q.line){el.classList.add('ok');xRight()}else{el.classList.add('bad');xWrong(`A linha ${k+1} está correta. Procure onde o comportamento foge do esperado.`)}}

function xCheck(){const st=quizState,q=st.c.qs[st.i],t=q.t||'mc';if($('#quiz .xcard').classList.contains('done'))return;
  if(t==='match'){const m=st.match;if(Object.keys(m.pairs).length<q.pairs.length)return xWrong('Ligue todos os pares antes de conferir.');
    const bad=Object.entries(m.pairs).filter(([l,r])=>+l!==r);if(!bad.length)return xRight();
    bad.forEach(([l,r])=>{delete m.pairs[l];const a=$(`#quiz .ml[data-k="${l}"]`),b=$(`#quiz .mr[data-k="${r}"]`);[a,b].forEach(x=>{x.style.cssText='';x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),900)})});
    return xWrong(`${bad.length} ${bad.length>1?'pares estão errados':'par está errado'} — eu soltei ${bad.length>1?'eles':'ele'} para você ligar de novo.`)}
  if(t==='fill'){const ins=$$('#quiz .blank');let ok=true;ins.forEach((el,n)=>{const good=(q.ans[n]||[]).some(a=>nAns(a).replace(/ /g,'')===nAns(el.value).replace(/ /g,''));el.classList.toggle('bad',!good);el.classList.toggle('ok',good);if(!good)ok=false});
    return ok?xRight():xWrong('A lacuna marcada em vermelho ainda não está certa.')}
  if(t==='parsons'){const p=st.par;if(p.pool.length)return xWrong('Ainda sobraram peças — use todas.');
    const ok=p.ans.every((k,i)=>q.lines[k]===q.lines[i]);if(ok)return xRight();
    const first=p.ans.findIndex((k,i)=>q.lines[k]!==q.lines[i]);$$('#xans button').forEach((b,i)=>b.classList.toggle('bad',i===first));
    return xWrong(`As primeiras ${first} linha(s) estão certas; a linha ${first+1} está fora do lugar.`)}
  if(t==='out'){const v=$('#xoutIn').value;if(!v.trim())return;return sameVal(v,q.ans)?xRight():xWrong(`Você respondeu <code>${esc(v)}</code>. Simule o código linha por linha, como se fosse o computador.`)}
  if(t==='trace'){let wrong=0;$$('#quiz .xtrace input').forEach(el=>{const ok=sameVal(el.value,q.rows[+el.dataset.r][+el.dataset.c]);el.classList.toggle('bad',!ok);el.classList.toggle('ok',ok);if(!ok)wrong++});
    return wrong?xWrong(`${wrong} célula(s) em vermelho. Volte na primeira errada e refaça a conta a partir dela.`):xRight()}}

function hintFor(q){if(q.h)return q.h;const t=q.t||'mc';
  if(t==='match')return'Comece pelos pares que você tem certeza; os que sobrarem ficam mais fáceis.';
  if(t==='fill')return'Leia a linha inteira em voz alta: que palavra/símbolo faria a frase do Java ter sentido?';
  if(t==='parsons')return'Abra antes de fechar: declaração → { → conteúdo → }. O que precisa existir antes de ser usado vem primeiro.';
  if(t==='bug')return'Para cada linha, pergunte: "isso faz exatamente o que o programa precisa?". Atenção a ==, ++/--, this e condições.';
  if(t==='out')return'Faça um teste de mesa: anote o valor de cada variável a cada linha e só então escreva o que o println mostra.';
  if(t==='trace')return'Faça uma linha por vez, usando o valor ANTERIOR da variável para calcular o novo.';
  if(/Classifique/.test(q.q))return'Aritmético faz conta (+ - * / %). Relacional COMPARA e devolve true/false (== != < > <= >=). Lógico JUNTA condições (&& || !).';
  if(/Resultado/.test(q.q))return'Resolva por partes: primeiro as contas, depois cada comparação vira true/false, depois o ! , depois &&, e por último ||.';
  return'Releia a lição acima com calma e elimine as alternativas que você tem certeza que estão erradas.'}
