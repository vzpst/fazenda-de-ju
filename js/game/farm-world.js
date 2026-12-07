/* Mundo da fazenda: canvas, câmera (arrastar com o mouse, roda = zoom, WASD/setas),
   desenho com ordenação por profundidade, dia/noite, chuva, modo de construção e cliques. */
const farm=(()=>{
  const cv=$('#cv'),ctx=cv.getContext('2d');G=ctx;
  const cam={x:0,y:0,z:2};let dpr=1,VW=0,VH=0,terrain=null,terrainKey='';
  const floats=[],parts=[],drops=[];
  const P={x:0,y:0,tx:0,ty:0,mode:'walk',until:0,face:1};   // o fazendeiro (você)
  let place=null,hover={tx:-1,ty:-1},drag=null,lastT=performance.now(),acc=0,saveAcc=0,keys={};

  function resize(){const r=cv.parentElement.getBoundingClientRect();if(!r.width)return;dpr=window.devicePixelRatio||1;
    cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);cv.style.width=r.width+'px';cv.style.height=r.height+'px';VW=r.width;VH=r.height;clampCam()}
  new ResizeObserver(resize).observe(cv.parentElement);
  function clampCam(){const ww=WORLD_W*TILE,wh=WORLD_H*TILE,vw=VW/cam.z,vh=VH/cam.z,m=TILE*2;
    cam.x=vw>ww+2*m?(ww-vw)/2:clamp(cam.x,-m,ww+m-vw);cam.y=vh>wh+2*m?(wh-vh)/2:clamp(cam.y,-m,wh+m-vh)}
  function centerOn(wx,wy){cam.x=wx-VW/cam.z/2;cam.y=wy-VH/cam.z/2;clampCam()}
  const toWorld=(sx,sy)=>({x:sx/cam.z+cam.x,y:sy/cam.z+cam.y});
  const toScreen=(wx,wy)=>({x:(wx-cam.x)*cam.z,y:(wy-cam.y)*cam.z});
  function zoomAt(sx,sy,nz){nz=clamp(nz,1,4);const w=toWorld(sx,sy);cam.z=nz;cam.x=w.x-sx/nz;cam.y=w.y-sy/nz;clampCam();closePop()}

  /* ---------- entrada: mouse / toque / teclado ---------- */
  const evPos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  cv.addEventListener('pointerdown',e=>{if(e.button===2)return;cv.setPointerCapture(e.pointerId);const p=evPos(e);drag={sx:p.x,sy:p.y,cx:cam.x,cy:cam.y,moved:false,id:e.pointerId}});
  cv.addEventListener('pointermove',e=>{const p=evPos(e),w=toWorld(p.x,p.y);hover={tx:Math.floor(w.x/TILE),ty:Math.floor(w.y/TILE)};
    if(drag&&drag.id===e.pointerId){const dx=p.x-drag.sx,dy=p.y-drag.sy;if(Math.hypot(dx,dy)>5)drag.moved=true;if(drag.moved){cam.x=drag.cx-dx/cam.z;cam.y=drag.cy-dy/cam.z;clampCam();cv.style.cursor='grabbing';closePop()}}
    else cv.style.cursor=place?'crosshair':(objAt(hover.tx,hover.ty)||petAt(w.x,w.y)?'pointer':'grab')});
  cv.addEventListener('pointerup',e=>{if(!drag)return;const moved=drag.moved;drag=null;cv.style.cursor=place?'crosshair':'grab';if(!moved){const p=evPos(e);click(p.x,p.y,e)}});
  cv.addEventListener('wheel',e=>{e.preventDefault();const p=evPos(e);zoomAt(p.x,p.y,cam.z*(e.deltaY<0?1.25:0.8))},{passive:false});
  cv.addEventListener('contextmenu',e=>{e.preventDefault();if(place)cancelPlace()});
  addEventListener('keydown',e=>{if(e.target.closest('textarea,input'))return;if(e.key==='Escape'){cancelPlace();closePop()}
    if(/^(w|a|s|d|arrowup|arrowdown|arrowleft|arrowright)$/i.test(e.key)&&e.target===document.body){keys[e.key.toLowerCase()]=1;e.preventDefault()}
    if((e.key==='r'||e.key==='R')&&place&&place.move===undefined)toast('Dica: Esc ou botão direito cancela a construção.')});
  addEventListener('keyup',e=>{delete keys[e.key.toLowerCase()]});

  function click(sx,sy,e){const w=toWorld(sx,sy),tx=Math.floor(w.x/TILE),ty=Math.floor(w.y/TILE);
    if(place)return tryPlace(tx,ty,e);
    if(tx<0||ty<0||tx>=WORLD_W||ty>=WORLD_H)return closePop();
    if(!owned(tx,ty))return parcelPop(Math.floor(tx/PARCEL),Math.floor(ty/PARCEL),sx,sy);
    const pet=petAt(w.x,w.y);if(pet){closePop();return petPop(pet,sx,sy)}
    const o=objAt(tx,ty);if(o)return objPop(o,sx,sy);closePop();
    P.tx=w.x-4;P.ty=w.y-14;P.mode='walk'}

  /* ---------- modo construção ---------- */
  function startPlace(type,moveObj){closePop();place={type,move:moveObj};if(moveObj)moveObj.hidden=true;$('#placeBar').innerHTML=`<span>${moveObj?'📦 Movendo':'🏗 Construindo'}: <b>${BUILD[type].n}</b>${moveObj?'':' · '+BUILD[type].cost+' 🪙'}</span><span class="hint">clique no terreno · Esc/botão direito cancela</span><button class="pbtn" onclick="farm.cancelPlace()">✕</button>`;$('#placeBar').classList.add('on')}
  function cancelPlace(){if(place?.move)place.move.hidden=false;place=null;$('#placeBar').classList.remove('on')}
  function tryPlace(tx,ty,e){const b=BUILD[place.type],x=tx-Math.floor((b.w-1)/2),y=ty-Math.floor((b.h-1)/2);
    if(!canPlace(place.type,x,y,place.move)){farm.sad();return toast('🚫 Não dá para construir aí — precisa ser no seu terreno, longe da água e sem nada em cima.')}
    if(place.move){place.move.x=x;place.move.y=y;place.move.hidden=false;place=null;$('#placeBar').classList.remove('on');save();return}
    if(S.gold<b.cost){cancelPlace();return toast('🪙 Moedas insuficientes. Complete missões ou venda produtos!')}
    S.gold-=b.cost;const o={id:F().nid++,type:place.type,x,y};F().objs.push(o);puff((x+b.w/2)*TILE,(y+b.h/2)*TILE);save();hud();
    if(place.type==='campo')toast('🟫 Campo pronto! Clique nele para plantar.');
    if(!(b.repeat||e.shiftKey)||S.gold<b.cost)cancelPlace()}

  /* ---------- popups ---------- */
  const pop=$('#farmPop');
  function showPop(html,sx,sy){pop.innerHTML=html;pop.classList.add('on');const r=cv.parentElement.getBoundingClientRect();
    const w=pop.offsetWidth,h=pop.offsetHeight;pop.style.left=clamp(sx-w/2,6,r.width-w-6)+'px';pop.style.top=clamp(sy-h-14,6,r.height-h-6)+'px'}
  function closePop(){pop.classList.remove('on');pop.dataset.id=''}
  function objPop(o,sx,sy){pop.dataset.id=o.id;const b=BUILD[o.type];let h=`<div class="ph"><b>${b.ic||'🏠'} ${b.n}</b><button onclick="farm.closePop()">✕</button></div>`;
    if(o.type==='campo'){if(o.crop){const p=fieldProgress(o),c=CROPS[o.crop];h+=`<div>${ITEMS[o.crop].ic} ${c.n} · ${p>=1?'<b>pronto!</b>':Math.round(p*100)+'% · falta '+Math.ceil((c.grow-o.t)/growMul(o))+'s'}</div>`;
        if(p>=1)h+=`<button class="pbtn go" onclick="farm.act('harvest',${o.id})">🧺 Colher</button>`}
      else{h+=`<div class="sub">Escolha a semente:</div><div class="seeds">${Object.entries(CROPS).map(([k,c])=>{const ok=cropUnlocked(k);
        return`<button ${ok?'':'disabled'} title="${ok?c.n+': '+c.grow+'s, rende '+c.yield+'x '+ITEMS[k].p+'🪙':'Libera com '+c.req+' missões concluídas'}" onclick="farm.act('plant',${o.id},'${k}')">${ok?ITEMS[k].ic:'🔒'}<small>${ok?c.seed+'🪙':c.req+'✔'}</small></button>`}).join('')}</div>
        <label class="chk"><input type="checkbox" id="plantAll"> plantar em todos os campos vazios</label>`}}
    else if(b.cap){const an=o.animals||[];h+=`<div class="sub">${an.length}/${b.cap} animais</div>${an.map(a=>`<div class="arow">${ANIMALS[a.k].ic} ${esc(a.nm)} <span>${a.stock?`${a.stock}× ${ITEMS[ANIMALS[a.k].item].ic}`:Math.round(a.t/ANIMALS[a.k].every*100)+'%'}</span></div>`).join('')||'<div class="sub">Vazio — compre animais em 🐾 Animais.</div>'}`;
      if(an.some(a=>a.stock))h+=`<button class="pbtn go" onclick="farm.act('collect',${o.id})">🧺 Recolher</button>`;h+=`<button class="pbtn" onclick="closePop();openAnimals('farm')">🐾 Comprar animais</button>`}
    else if(b.proc){const pr=b.proc;h+=`<div class="sub">${Object.entries(pr.in).map(([k,n])=>n+'× '+ITEMS[k].ic).join(' + ')} → ${ITEMS[pr.out].ic} ${ITEMS[pr.out].n} (${pr.secs}s)</div><div>${o.busy?'⚙️ Produzindo… '+Math.round(o.t/pr.secs*100)+'%':o.out>=3?'📦 Cheio — recolha!':'💤 Esperando ingredientes no armazém'}</div>`;
      if(o.out)h+=`<button class="pbtn go" onclick="farm.act('collect',${o.id})">🧺 Recolher ${o.out}× ${ITEMS[pr.out].ic}</button>`}
    else if(b.item){h+=`<div>${o.stock?o.stock+'× '+ITEMS[b.item].ic+' prontos':'Produzindo '+ITEMS[b.item].n+'… '+Math.round((o.t||0)/b.every*100)+'%'}</div>`;if(o.stock)h+=`<button class="pbtn go" onclick="farm.act('collect',${o.id})">🧺 Recolher</button>`}
    else if(o.type==='casa')h+=`<div class="sub">Sua casa. Armazém: ${stored()}/${capacity()} · Beleza: ${beauty()} (+${Math.round(Math.min(.25,beauty()*.005)*100)}% nos preços)</div><button class="pbtn" onclick="closePop();openMarket()">🧺 Armazém</button><button class="pbtn" onclick="closePop();openStaff()">👷 Equipe</button><button class="pbtn go" onclick="closePop();openCustom('house')">🎨 Personalizar casa</button>`;
    else if(b.beauty)h+=`<div class="sub">Decoração · +${b.beauty} de beleza</div>`;
    else if(b.d)h+=`<div class="sub">${b.d}</div>`;
    if(!b.fixed)h+=`<div class="pfoot"><button class="pbtn ghost" onclick="farm.act('move',${o.id})">✥ Mover</button><button class="pbtn ghost" onclick="farm.act('sell',${o.id})">💲 Vender (${Math.floor((b.cost||0)/2)})</button></div>`;
    const s=toScreen((o.x+b.w/2)*TILE,o.y*TILE);showPop(h,s.x,s.y)}
  function parcelPop(px,py,sx,sy){const c=parcelCost(),adj=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>F().parcels[(px+dx)+','+(py+dy)]);
    showPop(`<div class="ph"><b>🌲 Terreno à venda</b><button onclick="farm.closePop()">✕</button></div><div class="sub">${adj?'Área 8×8 para expandir sua fazenda.':'Compre primeiro um terreno vizinho ao seu.'}</div>${adj?`<button class="pbtn go" ${S.gold<c?'disabled':''} onclick="farm.act('parcel',${px},${py})">Comprar por ${fmtN(c)} 🪙</button>`:''}`,sx,sy)}
  function act(a,id,arg){const o=F().objs.find(x=>x.id===id);
    if(a==='parcel'){const r=buyParcel(id,arg);if(r==='ok'){toast('🌲 Terreno comprado! Mais espaço para crescer.');celebrate(0,0);for(let i=0;i<30;i++)puff((id*PARCEL+Math.random()*PARCEL)*TILE,(arg*PARCEL+Math.random()*PARCEL)*TILE,1)}else toast(r==='gold'?'🪙 Moedas insuficientes.':'Compre um terreno vizinho primeiro.');closePop();save();hud();return}
    if(!o)return;const b=BUILD[o.type];
    if(a==='plant'){const all=$('#plantAll')?.checked;const list=all?F().objs.filter(x=>x.type==='campo'&&!x.crop):[o];let n=0,why='';
      for(const f of list){const r=plant(f,arg);if(r==='ok'){n++;f.last=arg}else{why=r;break}}
      if(n)toast(`🌱 ${n} campo(s) de ${CROPS[arg].n} plantado(s)!`);if(why==='gold')toast('🪙 Moedas insuficientes para as sementes.');closePop()}
    if(a==='harvest'){const r=harvest(o);if(r===-1)toast('📦 Armazém cheio! Venda produtos ou construa um Silo.');else if(r){float((o.x+1)*TILE,o.y*TILE,`+${r.n}`,'#ffe08a',r.k);puff((o.x+1)*TILE,(o.y+1)*TILE);if(o.last||true){o.last=r.k}}closePop()}
    if(a==='collect'){const r=collectAnimals(o);if(r.got)float((o.x+b.w/2)*TILE,o.y*TILE,`+${r.got}`,'#ffe08a',r.k);else toast('📦 Armazém cheio!');closePop()}
    if(a==='move')startPlace(o.type,o);
    if(a==='sell'){if(!confirm(`Vender ${b.n} por ${Math.floor((b.cost||0)/2)} 🪙?${(o.animals||[]).length?' Os animais dentro dele também vão embora!':''}`))return;
      F().objs=F().objs.filter(x=>x!==o);S.gold+=Math.floor((b.cost||0)/2);closePop()}
    save();hud();if(pop.classList.contains('on')&&a!=='move')objPop(o,parseFloat(pop.style.left)+pop.offsetWidth/2,parseFloat(pop.style.top)+pop.offsetHeight+14)}

  /* ---------- efeitos ---------- */
  function float(x,y,s,c,ic){floats.push({x,y,s,c:c||'#fff',ic,l:90})}
  function puff(x,y,leaf){for(let i=0;i<10;i++)parts.push({x,y,vx:(Math.random()-.5)*1.6,vy:-Math.random()*1.5,l:30+Math.random()*20,c:leaf?'#8fd468':'#e8dcc8'})}
  function celebrate(xp,gold){P.mode='happy';P.until=performance.now()+2200;for(let i=0;i<40;i++)parts.push({x:P.x+4,y:P.y,vx:(Math.random()-.5)*2,vy:-Math.random()*2.2,l:50+Math.random()*30,c:['#ffd54f','#8fd468','#f06292','#64b5f6'][i%4]});
    if(xp)float(P.x-4,P.y-8,'+'+xp+' XP','#a8dc72');if(gold)float(P.x-4,P.y+2,'+'+gold,'#ffd54f','moeda')}
  function sad(){P.mode='sad';P.until=performance.now()+1800}
  function cheer(){for(let i=0;i<12;i++)parts.push({x:P.x+4,y:P.y,vx:(Math.random()-.5)*1.5,vy:-Math.random()*1.8,l:35,c:'#ffd54f'})}

  /* ---------- simulação visual ---------- */
  function stepPeople(dt,t){const h=F().objs.find(o=>o.type==='casa');
    if(P.mode!=='walk'&&t>P.until)P.mode='walk';
    const dx=P.tx-P.x,dy=P.ty-P.y,d=Math.hypot(dx,dy);if(d>1){P.x+=dx/d*Math.min(d,dt*28);P.y+=dy/d*Math.min(d,dt*28);P.face=dx>=0?1:-1;P.walking=true}
    else{P.walking=false;if(Math.random()<dt*.15){P.tx=(h.x+2)*TILE+(Math.random()-.5)*110;P.ty=(h.y+3.5)*TILE+(Math.random()-.2)*70}}
    for(const s of F().staff){if(s.tx===null||s.tx===undefined){s.tx=s.x;s.ty=s.y}const dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy);
      if(d>1){const v=Math.min(d,dt*(s.strike?8:36));s.x+=dx/d*v;s.y+=dy/d*v;s.face=dx>=0?1:-1;s.walking=true}else{s.walking=false;if(Math.random()<dt*.2){s.tx=s.x+(Math.random()-.5)*60;s.ty=s.y+(Math.random()-.5)*40}}}
    stepPets(dt,t,P)}
  let lastSeason=-1;
  function update(dt,t){acc+=dt;while(acc>=1){simTick(1);acc-=1;hud()}
    saveAcc+=dt;if(saveAcc>10){saveAcc=0;save()}
    while(farmEvents.length){const ev=farmEvents.shift();if(ev.toast)toast(ev.toast);if(ev.at)float((ev.at.x+BUILD[ev.at.type].w/2)*TILE,ev.at.y*TILE,ev.txt,'#ffe08a',ev.ic)}
    const sp=dt*220/cam.z;if(keys.w||keys.arrowup)cam.y-=sp;if(keys.s||keys.arrowdown)cam.y+=sp;if(keys.a||keys.arrowleft)cam.x-=sp;if(keys.d||keys.arrowright)cam.x+=sp;if(Object.keys(keys).length)clampCam();
    stepPeople(dt,t);
    const se=SEASON_OF[(CUR&&CUR.ch)||0]||0;if(se!==lastSeason){lastSeason=se;SEA=SEASONS[se];terrain=null}
    if(pop.classList.contains('on')&&pop.dataset.id&&Math.floor(t/1000)!==Math.floor((t-dt*1000)/1000)){const o=F().objs.find(x=>x.id==pop.dataset.id);if(o&&!document.activeElement.closest?.('#farmPop')){const r=pop.getBoundingClientRect(),pr=cv.parentElement.getBoundingClientRect();objPop(o,r.left-pr.left+r.width/2,r.top-pr.top+r.height+14)}}}

  /* ---------- desenho ---------- */
  function draw(t){const f=F();G=ctx;ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
    ctx.fillStyle=SEA.snow?'#4a6e5d':'#2f6b34';ctx.fillRect(0,0,cv.width,cv.height);
    const k=cam.z*dpr;ctx.setTransform(k,0,0,k,-Math.round(cam.x*k),-Math.round(cam.y*k));
    if(!terrain){genWater(f.seed);terrain=renderTerrain(f.seed)}ctx.drawImage(terrain,0,0);
    /* floresta fora do mapa */
    const tr=rng(5);for(let i=0;i<70;i++){const x=tr()*(WORLD_W+8)*TILE-4*TILE,y=tr()<.5?-TILE*(1+tr()*2):WORLD_H*TILE+tr()*TILE*2;R(x,y,18,14,SEA.tree2);R(x+3,y-5,12,6,SEA.tree)}
    /* terrenos não comprados */
    for(let py=0;py<PROWS;py++)for(let px=0;px<PCOLS;px++)if(!f.parcels[px+','+py]){const X=px*PARCEL*TILE,Y=py*PARCEL*TILE,W=PARCEL*TILE;
      ctx.fillStyle='rgba(20,40,20,.42)';ctx.fillRect(X,Y,W,W);const g=rng(px*31+py*7+1);for(let i=0;i<6;i++){const x=X+8+g()*(W-24),y=Y+10+g()*(W-30);R(x+5,y+10,4,6,'#5d4434');R(x,y,14,12,SEA.tree2);R(x+2,y-3,10,4,SEA.tree)}
      const adj=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>f.parcels[(px+dx)+','+(py+dy)]);if(adj&&cam.z>=1.5){ctx.font='7px "Press Start 2P",monospace';ctx.textAlign='center';ctx.fillStyle='#00000080';const lbl=fmtN(parcelCost()),lw=ctx.measureText(lbl).width,lx=X+W/2-(lw+11)/2;ctx.textAlign='left';icon('cadeado',X+W/2-4,Y+W/2-9);icon('moeda',lx+10,Y+W/2+3);ctx.fillStyle='#00000080';ctx.fillText(lbl,lx+20+1,Y+W/2+11);ctx.fillStyle='#ffe08a';ctx.fillText(lbl,lx+20,Y+W/2+10)}}
    /* bordas do terreno próprio */
    ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1;ctx.setLineDash([3,3]);for(const key in f.parcels){const[px,py]=key.split(',').map(Number);ctx.strokeRect(px*PARCEL*TILE+.5,py*PARCEL*TILE+.5,PARCEL*TILE-1,PARCEL*TILE-1)}ctx.setLineDash([]);
    /* objetos planos primeiro, depois o resto ordenado pela base (profundidade) */
    const list=[];for(const o of f.objs){if(o.hidden)continue;const b=BUILD[o.type];if(b.flat){SPR[o.type](o,t,o.x*TILE,o.y*TILE);continue}list.push({y:(o.y+b.h)*TILE,d:()=>SPR[o.type](o,t,o.x*TILE,o.y*TILE)})}
    list.push({y:P.y+16,d:()=>avatar(S.look,P.x,P.y,t,P.walking,P.face,P.mode==='walk'?null:P.mode)});
    for(const s of f.staff)list.push({y:s.y+16,d:()=>{person(s.k,s.x,s.y,t,s.walking,s.face||1);if(s.strike)icon('raiva',s.x+9,s.y-7)}});
    for(const p of f.pets||[])if(p.x!==undefined)list.push({y:p.y+11,d:()=>petSprite(p.k,p.v,p.x,p.y,t,p.face||1,p.st)});
    list.sort((a,b)=>a.y-b.y).forEach(e=>e.d());
    /* fantasma do modo construção */
    if(place){const b=BUILD[place.type],x=hover.tx-Math.floor((b.w-1)/2),y=hover.ty-Math.floor((b.h-1)/2),ok=canPlace(place.type,x,y,place.move);
      ctx.globalAlpha=.55;SPR[place.type](place.move||{id:0,type:place.type,x,y},t,x*TILE,y*TILE);ctx.globalAlpha=1;
      ctx.fillStyle=ok?'rgba(120,220,120,.35)':'rgba(230,80,80,.4)';ctx.fillRect(x*TILE,y*TILE,b.w*TILE,b.h*TILE);ctx.strokeStyle=ok?'#b8f5a8':'#ff9a9a';ctx.strokeRect(x*TILE+.5,y*TILE+.5,b.w*TILE-1,b.h*TILE-1);
      if(place.type==='irrigador'||place.type==='espantalho'){const r=place.type==='irrigador'?2:3;ctx.strokeStyle='rgba(159,216,255,.6)';ctx.strokeRect((x-r)*TILE,(y-r)*TILE,(2*r+1)*TILE,(2*r+1)*TILE)}}
    else if(hover.tx>=0&&owned(hover.tx,hover.ty)&&!objAt(hover.tx,hover.ty)){ctx.strokeStyle='rgba(255,255,255,.25)';ctx.strokeRect(hover.tx*TILE+.5,hover.ty*TILE+.5,TILE-1,TILE-1)}
    /* partículas e textos */
    for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.x+=q.vx;q.y+=q.vy;q.vy+=.05;q.l--;R(q.x,q.y,2,2,q.c);if(q.l<=0)parts.splice(i,1)}
    ctx.font='8px "Press Start 2P",monospace';for(let i=floats.length-1;i>=0;i--){const fl=floats[i];fl.y-=.3;fl.l--;ctx.globalAlpha=Math.min(1,fl.l/30);ctx.fillStyle='#000000a0';ctx.fillText(fl.s,fl.x-10+1,fl.y+1);ctx.fillStyle=fl.c;ctx.fillText(fl.s,fl.x-10,fl.y);if(fl.ic)icon(fl.ic,fl.x-10+ctx.measureText(fl.s).width+2,fl.y-8);ctx.globalAlpha=1;if(fl.l<=0)floats.splice(i,1)}
    /* chuva / neve */
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(f.rain||SEA.snow){while(drops.length<(SEA.snow?90:160))drops.push({x:Math.random()*VW,y:Math.random()*VH,v:SEA.snow?.5+Math.random()*.6:6+Math.random()*4});
      ctx.fillStyle=SEA.snow?'#ffffff':'rgba(170,200,255,.6)';for(const d of drops){d.y+=d.v;d.x+=SEA.snow?Math.sin(t/900+d.y/30)*.4:-1;if(d.y>VH){d.y=-8;d.x=Math.random()*VW}if(d.x<0)d.x+=VW;ctx.fillRect(d.x,d.y,SEA.snow?2:1,SEA.snow?2:7)}
      if(f.rain&&!SEA.snow){ctx.fillStyle='rgba(40,60,90,.12)';ctx.fillRect(0,0,VW,VH)}}else drops.length=0;
    /* noite com luzes */
    const na=nightAlpha();if(na>0.01){const L=lightCv();L.ctx.globalCompositeOperation='source-over';L.ctx.clearRect(0,0,VW,VH);L.ctx.fillStyle=`rgba(18,22,60,${na})`;L.ctx.fillRect(0,0,VW,VH);L.ctx.globalCompositeOperation='destination-out';
      const glow=(wx,wy,r)=>{const s=toScreen(wx,wy),rr=r*cam.z;const g=L.ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,rr);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(1,'rgba(0,0,0,0)');L.ctx.fillStyle=g;L.ctx.fillRect(s.x-rr,s.y-rr,rr*2,rr*2)};
      for(const o of f.objs){if(o.type==='lampiao')glow(o.x*TILE+8,o.y*TILE-2,46);if(o.type==='casa'){glow(o.x*TILE+14,o.y*TILE+27,30);glow(o.x*TILE+50,o.y*TILE+27,30)}if(BUILD[o.type].proc&&o.busy)glow((o.x+BUILD[o.type].w/2)*TILE,(o.y+2)*TILE,28)}
      glow(P.x+4,P.y+8,22);ctx.drawImage(L.c,0,0,VW,VH);
      ctx.fillStyle=`rgba(255,200,120,${na*.35})`;for(const o of f.objs)if(o.type==='lampiao'){const s=toScreen(o.x*TILE+8,o.y*TILE-2);ctx.beginPath();ctx.arc(s.x,s.y,3*cam.z,0,7);ctx.fill()}}
  }
  let LC=null;function lightCv(){if(!LC||LC.c.width!==Math.round(VW)||LC.c.height!==Math.round(VH)){const c=document.createElement('canvas');c.width=Math.round(VW);c.height=Math.round(VH);LC={c,ctx:c.getContext('2d')}}return LC}
  function loop(t){const dt=Math.min(.25,(t-lastT)/1000);lastT=t;if(S.farm&&VW){try{update(dt,t);draw(t)}catch(e){console.error(e)}}requestAnimationFrame(loop)}

  function start(){resize();const h=F().objs.find(o=>o.type==='casa');P.x=P.tx=(h.x+2)*TILE;P.y=P.ty=(h.y+3.4)*TILE;cam.z=VW<520?2:3;if(VW>900)cam.z=3;centerOn((h.x+2)*TILE,(h.y+3)*TILE);requestAnimationFrame(t=>{lastT=t;loop(t)})}
  function hearts(x,y){for(let i=0;i<3;i++)floats.push({x:x+6+(i-1)*7,y:y-i*5,s:'',c:'#fff',ic:'coracao',l:70+i*12});for(let i=0;i<10;i++)parts.push({x,y,vx:(Math.random()-.5)*1.4,vy:-Math.random()*1.6,l:30,c:'#f06292'})}
  return{start,startPlace,cancelPlace,closePop,act,celebrate,sad,cheer,float,showPop,hearts,
    zoom:d=>zoomAt(VW/2,VH/2,cam.z*(d>0?1.25:.8)),home:()=>{const h=F().objs.find(o=>o.type==='casa');centerOn((h.x+2)*TILE,(h.y+3)*TILE)}};
})();
function nightAlpha(){const f=S.farm;if(!f)return 0;const h=(f.time/DAY_SECS*24+6)%24;if(h>=7&&h<18)return 0;if(h>=18&&h<20)return (h-18)/2*.45;if(h>=20||h<5)return .45;return (7-h)/2*.45}
const closePop=()=>farm.closePop();
