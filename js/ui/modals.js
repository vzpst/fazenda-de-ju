/* Ajudas de estudo (Lupa / Pergaminho), loja de ajudas e mapa de missões. */
function useLupa(){const c=CUR;const n=S.hints[c.id]||0;if(n>=c.hints.length)return tutor('info','🔍 Sem mais dicas','<p>Você já revelou todas as dicas desta missão. Releia a lição e o enunciado com calma!</p>');
  if(!(S.inv.lupa>0))return tutor('info','🔍 Sem Lupas','<p>Você não tem Lupas do Ferreiro. Compre na <b>🔍 Loja de ajudas</b> com suas moedas!</p><div class="row"><button class="pbtn" onclick="openShop()">🔍 Loja de ajudas</button></div>');
  S.inv.lupa--;S.hints[c.id]=n+1;save();hud();tutor('info','🔍 Lupa do Ferreiro',c.hints.slice(0,n+1).map((h,i)=>`<p><b>Dica ${i+1}:</b> <code>${esc(h)}</code></p>`).join(''))}
function usePerg(){const c=CUR;if(!(S.inv.perg>0))return tutor('info','📜 Sem Pergaminhos','<p>Compre Pergaminhos Antigos na <b>🔍 Loja de ajudas</b>.</p><div class="row"><button class="pbtn" onclick="openShop()">🔍 Loja de ajudas</button></div>');
  S.inv.perg--;save();hud();$('#pergBox').innerHTML=`<button class="pbtn mclose" onclick="closeM('mPerg')">✕</button><h3>📜 Pergaminho Antigo</h3><div class="sub">Um exemplo de sintaxe parecido (não é a resposta!)</div><pre class="ex" style="font-size:12.5px">${esc(c.example)}</pre>`;$('#mPerg').classList.add('on')}
const SHOP=[
{id:'lupa',ic:'🔍',n:'Lupa do Ferreiro',d:'Revela uma dica extra na missão atual.',p:15},
{id:'perg',ic:'📜',n:'Pergaminho Antigo',d:'Mostra um exemplo de sintaxe Java parecido com o desafio.',p:20}];
function openShop(){const box=$('#shopBox');
  box.innerHTML=`<button class="pbtn mclose" onclick="closeM('mShop')">✕</button><h3>🔍 Loja de Ajudas</h3><div class="sub">Você tem <b>${fmtN(S.gold)} 🪙</b>. Itens para destravar missões difíceis.</div><div class="grid">${SHOP.map(s=>`<div class="item"><div class="ic">${s.ic}</div><b>${s.n} <small>(tem ${S.inv[s.id]||0})</small></b><span>${s.d}</span><div class="foot"><span class="price">${s.p} 🪙</span><button class="pbtn go" ${S.gold<s.p?'disabled':''} onclick="buy('${s.id}')">Comprar</button></div></div>`).join('')}</div>
  <p class="sub">💡 Para a fazenda (construções, animais, empregados) use os botões da barra da fazenda.</p>`;
  $('#mShop').classList.add('on')}
function buy(id){const s=SHOP.find(x=>x.id===id);if(S.gold<s.p)return;S.gold-=s.p;S.inv[id]=(S.inv[id]||0)+1;save();hud();openShop();toast(s.ic+' '+s.n+' adquirido!')}
function unlocked(i){return i===0||!!S.done[C[i].id]||!!S.done[C[i-1].id]}
function openMap(){const nu=nextUnlock();let h=`<button class="pbtn mclose" onclick="closeM('mMap')">✕</button><h3>🗺 Mapa de Missões</h3><div class="sub">${doneCount()}/${C.length} concluídas. Missões liberam em sequência.${nu?` Próximo prêmio na fazenda: <b>${nu.txt}</b> (falta${nu.left>1?'m':''} ${nu.left}).`:''}</div>`;
  CHAPTERS.forEach((nm,k)=>{h+=`<div class="sec">${nm.toUpperCase()}</div>`;C.forEach((c,i)=>{if(c.ch!==k)return;const u=unlocked(i),st=Object.entries(STAFF).find(([,s])=>s.unlock===c.id);
    h+=`<div class="mrow ${u?'':'lock'}" onclick="${u?`closeM('mMap');load(${i})`:''}"><span class="st">${S.done[c.id]?'✅':u?'▶':'🔒'}</span><span>${i+1}. ${c.title}${c.type==='quiz'?' 🎮':''}${st?` <small class="unl">libera ${st[1].ic} ${st[1].n}</small>`:''}</span><span class="rw">+${c.xp}XP · +${c.gold}🪙</span></div>`})});
  $('#mapBox').innerHTML=h;$('#mMap').classList.add('on')}
function closeM(id){$('#'+id).classList.remove('on')}
document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m&&m.id!=='mAuth')m.classList.remove('on')}));
