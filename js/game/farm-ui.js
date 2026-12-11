/* Menus do tycoon: construir, animais, equipe, armazém/mercado e pedidos da vila. */
const lockTxt=req=>`🔒 ${req} missões (${doneCount()}/${req})`;
function mbox(id,html){$('#'+id+'Box').innerHTML=html;$('#'+id).classList.add('on')}

function openBuild(cat){cat=cat||openBuild.cat||'plant';openBuild.cat=cat;
  const tabs=[['plant','🌱 Plantação'],['build','🏗 Construções'],['deco','🌷 Decoração'],['land','🌲 Terrenos']];
  let h=`<button class="pbtn mclose" onclick="closeM('mBuild')">✕</button><h3>🏗 Construir</h3><div class="sub">Você tem <b>${fmtN(S.gold)} 🪙</b>. Escolha e clique no terreno para posicionar · <b>Shift</b> mantém construindo.</div>
  <div class="tabs">${tabs.map(([k,n])=>`<button class="${k===cat?'on':''}" onclick="openBuild('${k}')">${n}</button>`).join('')}</div><div class="grid">`;
  if(cat==='land'){h+=`</div><p>Seu terreno: <b>${Object.keys(F().parcels).length}</b> lotes de 8×8. Próximo lote custa <b>${fmtN(parcelCost())} 🪙</b>.</p><p class="sub">Feche este menu e clique em qualquer área escura (🔒) <b>vizinha</b> da sua fazenda para comprar. Use o mouse para arrastar o mapa e a rodinha para dar zoom.</p>`}
  else{for(const[k,b]of Object.entries(BUILD)){if(b.cat!==cat)continue;const ok=reqOk(b),max=b.max&&countType(k)>=b.max,cant=S.gold<b.cost;
      h+=`<div class="item ${ok&&!max?'':'lock'}"><div class="ic">${b.ic}</div><b>${b.n}</b><span>${b.d||(b.beauty?`+${b.beauty} de beleza (cada ponto = +0,5% no preço de venda, até 25%).`:'')}</span>
      <div class="foot"><span class="price">${b.cost} 🪙</span><small>${b.w}×${b.h}${countType(k)?' · tem '+countType(k):''}</small>
      <button class="pbtn ${cant?'':'go'}" ${!ok||max||cant?'disabled':''} onclick="closeM('mBuild');farm.startPlace('${k}')">${!ok?lockTxt(b.req):max?'Máx.':'Construir'}</button></div></div>`}h+='</div>'}
  if(cat==='plant')h+=`<div class="sec">SEMENTES DISPONÍVEIS</div><div class="chips">${Object.entries(CROPS).map(([k,c])=>`<span class="chip ${cropUnlocked(k)?'':'lock'}">${cropUnlocked(k)?ITEMS[k].ic:'🔒'} ${c.n} · ${c.grow}s · ${c.yield}×${priceOf(k)}🪙${cropUnlocked(k)?'':' · '+c.req+' missões'}</span>`).join('')}</div>`;
  mbox('mBuild',h)}

function openAnimals(tab){tab=tab||openAnimals.tab||'farm';openAnimals.tab=tab;let h=`<button class="pbtn mclose" onclick="closeM('mBuild')">✕</button><h3>🐾 Animais</h3><div class="tabs"><button class="${tab==='farm'?'on':''}" onclick="openAnimals('farm')">🐄 Da fazenda</button><button class="${tab==='pets'?'on':''}" onclick="openAnimals('pets')">🐶 Pets</button></div>`;
  if(tab==='pets'){mbox('mBuild',h+petShopHtml());drawPetPreviews();return}
  h+=`<div class="sub">Cada animal mora numa construção e produz sozinho. Recolha clicando na casa dele — ou contrate um <b>Tratador</b>.</div><div class="grid">`;
  for(const[k,a]of Object.entries(ANIMALS)){const homes=F().objs.filter(o=>o.type===a.home),free=homes.reduce((s,o)=>s+homeCap(o)-(o.animals||[]).length,0),ok=doneCount()>=a.req,n=F().objs.reduce((s,o)=>s+(o.animals||[]).filter(x=>x.k===k).length,0);
    h+=`<div class="item ${ok?'':'lock'}"><div class="ic">${a.ic}</div><b>${a.n}${n?` <small>(tem ${n})</small>`:''}</b><span>Produz ${ITEMS[a.item].ic} ${ITEMS[a.item].n} (${priceOf(a.item)}🪙) a cada ${a.every}s. Mora no ${BUILD[a.home].n.toLowerCase()}${homes.length?` — ${free} vaga(s)`:' (construa um!)'}.</span>
    <div class="foot"><span class="price">${a.cost} 🪙</span><button class="pbtn go" ${!ok||!free||S.gold<a.cost?'disabled':''} onclick="buyAnimalUI('${k}')">${!ok?lockTxt(a.req):!homes.length?'Sem '+BUILD[a.home].n.toLowerCase():!free?'Sem vaga':'Comprar'}</button></div></div>`}
  mbox('mBuild',h+'</div>')}
function buyAnimalUI(k){const r=buyAnimal(k);if(r==='ok'){toast(`${ANIMALS[k].ic} ${ANIMALS[k].n} chegou na fazenda!`);farm.celebrate(0,0)}save();hud();openAnimals()}

function openStaff(){let h=`<button class="pbtn mclose" onclick="closeM('mBuild')">✕</button><h3>👷 Equipe</h3><div class="sub">Cada empregado é um <b>objeto</b> de uma classe filha de <code>Empregado</code> — igualzinho às missões de POO! Eles trabalham sozinhos e recebem salário todo dia (${DAY_SECS/60} min).</div>
  <pre class="ex small">abstract class Empregado {\n    String nome;\n    double salario;\n    abstract void trabalhar(Fazenda f);\n}</pre><div class="grid staff">`;
  for(const[k,s]of Object.entries(STAFF)){const me=F().staff.find(x=>x.k===k),ok=staffUnlocked(k),mi=C.findIndex(c=>c.id===s.unlock);
    h+=`<div class="item ${ok?'':'lock'}"><div class="ic">${s.ic}</div><b>${s.n}${me?` · ${esc(me.nm)}`:''}</b><span>${s.d}</span><pre class="ex small">${esc(s.code)}</pre>
    <div class="foot"><span class="price">${me?(me.strike?'⚠️ sem salário':'✅ trabalhando'):s.hire+' 🪙'}<small> · ${s.wage}🪙/dia</small></span>
    ${me?`<button class="pbtn" onclick="fire('${k}');save();openStaff()">Demitir</button>`:ok?`<button class="pbtn go" ${S.gold<s.hire?'disabled':''} onclick="hireUI('${k}')">Contratar</button>`:`<button class="pbtn" onclick="closeM('mBuild');${unlocked(mi)?`load(${mi})`:'openMap()'}">🔒 Missão: ${esc(C[mi].title)}</button>`}</div></div>`}
  mbox('mBuild',h+'</div>')}
function hireUI(k){const r=hire(k);if(r==='ok'){toast(`${STAFF[k].ic} new ${STAFF[k].n}("${F().staff.find(s=>s.k===k).nm}") contratado!`);farm.celebrate(0,0)}save();hud();openStaff()}

function openMarket(){const f=F(),items=Object.entries(f.inv).filter(([,n])=>n>0),pb=priceBonus();
  let h=`<button class="pbtn mclose" onclick="closeM('mBuild')">✕</button><h3>🧺 Armazém & Feira</h3>
  <div class="capbar"><i style="width:${Math.min(100,stored()/capacity()*100)}%"></i><span>${stored()}/${capacity()} itens</span></div>
  <div class="sub">Bônus nos preços: <b>+${Math.round(pb*100)}%</b> = beleza ${Math.round(Math.min(.25,beauty()*.005)*100)}% + feira ${countType('barraca')?10:0}% + conhecimento ${doneCount()}% (1% por missão concluída 🎓)</div>`;
  if(!items.length)h+='<p class="sub">Armazém vazio. Colha campos e recolha produtos dos animais!</p>';
  else{h+=`<div class="inv">${items.map(([k,n])=>`<div class="irow"><span class="ic">${ITEMS[k].ic}</span><b>${ITEMS[k].n}</b><span>${n}×</span><span class="price">${priceOf(k)}🪙</span><button class="pbtn" onclick="sellUI('${k}',1)">Vender 1</button><button class="pbtn go" onclick="sellUI('${k}',${n})">Tudo (${fmtN(n*priceOf(k))})</button></div>`).join('')}</div>
    <div class="row"><button class="pbtn go" onclick="sellAllUI()">💰 Vender tudo</button></div>`}
  h+=`<div class="sec">ESTATÍSTICAS</div><div class="stats"><div><b>${fmtN(f.stats.harvest)}</b><span>colhidos</span></div><div><b>${fmtN(f.stats.sold)}</b><span>vendidos</span></div><div><b>${fmtN(f.stats.earned)}</b><span>🪙 ganhos</span></div><div><b>${beauty()}</b><span>beleza</span></div></div>`;
  mbox('mBuild',h)}
function sellUI(k,n){const v=sell(k,n);if(v){toast(`💰 +${fmtN(v)} 🪙`);farm.float&&0}save();hud();openMarket()}
function sellAllUI(){let v=0;for(const k of Object.keys(F().inv))v+=sell(k,F().inv[k]);if(v)toast(`💰 Vendeu tudo: +${fmtN(v)} 🪙`);save();hud();openMarket()}

function openOrders(){const f=F(),left=Math.ceil((f.time<ORDER_SECS?ORDER_SECS:DAY_SECS)-f.time);
  let h=`<button class="pbtn mclose" onclick="closeM('mBuild')">✕</button><h3>📜 Pedidos da Vila</h3><div class="sub">Pagam <b>60% a mais</b> que a feira e dão XP. Novos pedidos em ${Math.floor(left/60)}min ${left%60}s.${hasStaff('vendedor')?' Seu Vendedor entrega sozinho quando tiver estoque.':''}</div><div class="orders">`;
  f.orders.forEach((o,i)=>{const have=f.inv[o.k]||0;h+=`<div class="order ${o.done?'done':''}"><div class="who">${o.who}</div><div class="want">${ITEMS[o.k].ic} <b>${o.q}× ${ITEMS[o.k].n}</b></div>
    <div class="have">${o.done?'✅ entregue':`tem ${Math.min(have,o.q)}/${o.q}`}</div><div class="rw">+${o.reward} 🪙 · +${o.xp} XP</div>
    ${o.done?'':`<button class="pbtn ${have>=o.q?'go':''}" ${have>=o.q?'':'disabled'} onclick="deliverUI(${i})">Entregar</button>`}</div>`});
  mbox('mBuild',h+'</div>')}
function deliverUI(i){const lv=level();if(deliver(i)){const o=F().orders[i];toast(`📜 Pedido entregue! +${o.reward} 🪙 +${o.xp} XP`);farm.celebrate(o.xp,o.reward);if(level()>lv)setTimeout(()=>toast('⭐ Subiu para o nível '+level()+'!'),1200)}save();hud();openOrders()}

/* novidades liberadas ao concluir missões */
function unlockNews(prev,mid){const n=doneCount(),out=[];
  for(const[k,c]of Object.entries(CROPS))if(c.req>prev&&c.req<=n)out.push(ITEMS[k].ic+' semente de '+c.n);
  for(const[k,a]of Object.entries(ANIMALS))if(a.req>prev&&a.req<=n)out.push(a.ic+' '+a.n);
  for(const[k,b]of Object.entries(BUILD))if(b.req&&b.req>prev&&b.req<=n)out.push(b.ic+' '+b.n);
  for(const[k,s]of Object.entries(STAFF))if(s.unlock===mid)out.push(s.ic+' empregado '+s.n);
  return out}
function nextUnlock(){const n=doneCount();let best=null;
  const consider=(req,txt)=>{if(req>n&&(!best||req<best.req))best={req,txt}};
  for(const[k,c]of Object.entries(CROPS))consider(c.req,ITEMS[k].ic+' '+c.n);for(const a of Object.values(ANIMALS))consider(a.req,a.ic+' '+a.n);for(const b of Object.values(BUILD))if(b.req)consider(b.req,b.ic+' '+b.n);
  return best&&{left:best.req-n,txt:best.txt}}
