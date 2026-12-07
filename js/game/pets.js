/* Pets domésticos: só companhia! Comprados apenas com moedas (não dependem de missões),
   passeiam pela fazenda, recebem carinho e podem ganhar outro nome.
   Ficam salvos em S.farm.pets = [{id, k (espécie), v (pelagem/cor), nm (nome)}]. */
const PETS={
  coelho:{n:'Coelho',ic:'🐰',cost:150,spd:26,d:'Saltitante e curioso. Adora ficar perto das flores.',
    v:{branco:{n:'Branco',c:'#f7f5f0',d:'#d8d0c4'},cinza:{n:'Cinza',c:'#a9a398',d:'#7a756c'},marrom:{n:'Marrom',c:'#a0724a',d:'#7a5232'}}},
  tartaruga:{n:'Tartaruga',ic:'🐢',cost:120,spd:5,d:'Bem devagar, sem pressa nenhuma.',
    v:{verde:{n:'Verde',c:'#5d8f3a',d:'#3a5c28'},marrom:{n:'Marrom',c:'#8a6a3a',d:'#5d4434'}}},
  gato:{n:'Gato',ic:'🐱',cost:220,spd:22,d:'Passeia, mas adora tirar uma soneca no sol.',
    v:{laranja:{n:'Laranja',c:'#e8963a',d:'#b86a1a',st:1},cinza:{n:'Cinza',c:'#9a9aa2',d:'#6a6a72',st:1},preto:{n:'Preto',c:'#2e2a2e',d:'#1a161a'},siames:{n:'Siamês',c:'#efe2c8',d:'#5d4434',pt:1}}},
  cachorro:{n:'Cachorro',ic:'🐶',cost:280,spd:32,d:'Seu fiel escudeiro: vive seguindo você pela fazenda.',
    v:{caramelo:{n:'Caramelo',c:'#c98a4a',d:'#8a5a2a'},preto:{n:'Preto',c:'#3a3236',d:'#1e1a1c'},branco:{n:'Branco',c:'#f2ede4',d:'#c9c0b0'},malhado:{n:'Malhado',c:'#f2ede4',d:'#7a4a2a',sp:1}}},
  papagaio:{n:'Papagaio',ic:'🦜',cost:420,spd:34,d:'Voa por cima da fazenda e pousa perto de você.',
    v:{verde:{n:'Verde',c:'#4caf50',d:'#2e7d32',a:'#ffd54f'},azul:{n:'Azul',c:'#3a7fd0',d:'#2a5a9a',a:'#ffd54f'},vermelho:{n:'Arara',c:'#d9423a',d:'#9a2a24',a:'#3a7fd0'}}}
};
const PET_MAX=8;
const NOMES_PET=['Thor','Mel','Bidu','Nina','Luna','Pipoca','Paçoca','Fred','Lola','Toddy','Bolinha','Pingo','Chico','Frida','Zeca','Kiwi','Café','Teca','Duque','Mia'];
const pets=()=>F().pets||(F().pets=[]);
const petVariant=(k,v)=>PETS[k].v[v]||Object.values(PETS[k].v)[0];
function buyPet(k,v){const p=PETS[k];if(!p||!p.v[v])return'bad';if(pets().length>=PET_MAX)return'max';if(S.gold<p.cost)return'gold';
  S.gold-=p.cost;const used=new Set(pets().map(p=>p.nm)),free=NOMES_PET.filter(n=>!used.has(n));
  const pet={id:F().nid++,k,v,nm:pick(free.length?free:NOMES_PET)};pets().push(pet);return pet}

/* ---------- desenho (≈14×12 px de mundo, olhando para a direita) ---------- */
function petSprite(k,v,x,y,t,face,st){const P=petVariant(k,v),c=P.c,d=P.d;x=Math.round(x);y=Math.round(y);
  const moving=st==='walk',step=moving&&Math.floor(t/140)%2,fly=k==='papagaio'&&(st==='walk'||st==='happy');
  shadow(x+7,y+11,fly?6:k==='tartaruga'?12:10);
  G.save();if(face<0){G.translate(x*2+14,0);G.scale(-1,1)}
  if(fly)y-=10+Math.round(Math.sin(t/220)*2);
  if(k==='cachorro'){const wag=Math.floor(t/(st==='happy'?70:220))%2;
    R(x,y+2+wag,1,3,c);R(x+1,y+3,1,1,c);R(x+1,y+4,9,4,c);if(P.sp){R(x+3,y+4,3,2,d);R(x+7,y+6,2,2,d)}R(x+1,y+7,9,1,'rgba(0,0,0,.12)');
    R(x+2,y+8,2,2+(step?0:1),c);R(x+7,y+8,2,2+(step?1:0),c);R(x+8,y+1,5,5,c);R(x+12,y+3,2,2,c);R(x+13,y+3,1,1,'#222');R(x+11,y+2,1,1,'#222');
    R(x+8,y,2,3,d);R(x+8,y+5,4,1,'#d9423a');if(st==='happy')R(x+12,y+5,1,2,'#e8808a')}
  else if(k==='gato'){if(st==='nap'){R(x+2,y+5,9,5,c);R(x+1,y+6,1,3,c);R(x+8,y+4,4,4,c);R(x+8,y+3,1,1,c);R(x+11,y+3,1,1,c);R(x+9,y+6,2,1,'#222');R(x+2,y+9,9,1,'rgba(0,0,0,.15)');
      if(P.st)for(let i=0;i<3;i++)R(x+3+i*2,y+5,1,3,d);if(P.pt){R(x+8,y+3,4,2,d);R(x+1,y+6,1,3,d)}sleepZ(x+12,y+2,t)}
    else{R(x,y+1,1,4,P.pt?d:c);R(x+1,y,1,1,P.pt?d:c);R(x+1,y+5,8,3,c);if(P.st)for(let i=0;i<3;i++)R(x+3+i*2,y+5,1,3,d);
      R(x+2,y+8,1,2+(step?0:1),P.pt?d:c);R(x+7,y+8,1,2+(step?1:0),P.pt?d:c);R(x+8,y+2,5,4,c);R(x+8,y+1,1,1,P.pt?d:c);R(x+12,y+1,1,1,P.pt?d:c);
      if(P.pt)R(x+10,y+3,3,3,d);R(x+11,y+3,1,1,k==='gato'&&v==='preto'?'#ffd54f':'#3f8f3a');R(x+12,y+4,1,1,'#e89a90')}}
  else if(k==='coelho'){const hop=moving?-Math.abs(Math.round(Math.sin(t/110)*3)):0;y+=hop;
    R(x+1,y+5,2,2,'#ffffff');R(x+2,y+5,6,4,c);R(x+2,y+8,6,1,d);R(x+7,y+3,4,4,c);R(x+8,y-1,1,4,c);R(x+10,y-1,1,4,c);R(x+10,y,1,2,'#f2a8b0');
    R(x+10,y+4,1,1,'#222');R(x+11,y+5,1,1,'#e89a90');R(x+3,y+9,2,1,d);R(x+6,y+9,2,1,d)}
  else if(k==='tartaruga'){R(x+10,y+6+(step?1:0),3,2,'#8fbf6a');R(x+12,y+6,1,1,'#222');R(x+2,y+9,2,1+(step?1:0),'#8fbf6a');R(x+8,y+9,2,1+(step?0:1),'#8fbf6a');R(x+1,y+8,1,1,'#8fbf6a');
    R(x+3,y+4,7,1,c);R(x+2,y+5,9,4,c);R(x+4,y+5,2,2,d);R(x+7,y+5,2,2,d);R(x+5,y+7,3,1,d);R(x+2,y+8,9,1,'#c9b98a')}
  else if(k==='papagaio'){const flap=fly&&Math.floor(t/90)%2;
    R(x+3,y+7,2,4,P.a);R(x+2,y+9,1,2,P.d);R(x+3,y+2,4,6,c);R(x+4,y,4,3,c);R(x+8,y+1,2,2,'#3a3a3a');R(x+9,y+2,1,1,'#3a3a3a');R(x+6,y+1,1,1,'#222');
    if(flap){R(x+1,y,3,4,d);R(x,y-1,2,2,d)}else R(x+3,y+3,3,4,d);if(!fly){R(x+4,y+8,1,2,'#7a7a7a');R(x+6,y+8,1,2,'#7a7a7a')}}
  G.restore()}

/* ---------- comportamento ---------- */
function stepPets(dt,t,me){const h=F().objs.find(o=>o.type==='casa');if(!h)return;const hx=(h.x+2)*TILE,hy=(h.y+4)*TILE;
  for(const p of pets()){const D=PETS[p.k];if(!D)continue;
    if(p.x===undefined){p.x=hx+(Math.random()-.5)*60;p.y=hy+Math.random()*30;p.tx=p.x;p.ty=p.y;p.face=1;p.st='idle'}
    if(p.st==='happy'&&t>p.until)p.st='idle';
    if(p.st==='nap'){if(t>p.until)p.st='idle';continue}
    const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);
    if(d>1.5){const v=Math.min(d,dt*D.spd*(p.st==='happy'?1.4:1));p.x+=dx/d*v;p.y+=dy/d*v;p.face=dx>=0?1:-1;if(p.st!=='happy')p.st='walk'}
    else{if(p.st==='walk')p.st='idle';
      const follow=(p.k==='cachorro'&&Math.random()<dt*.9)||(p.k==='papagaio'&&Math.random()<dt*.25);
      if(follow){p.tx=me.x+(Math.random()<.5?-14:16);p.ty=me.y+6+Math.random()*6}
      else if(Math.random()<dt*(p.k==='tartaruga'?.08:.3)){
        if(p.k==='gato'&&Math.random()<.35){p.st='nap';p.until=t+6000+Math.random()*9000;continue}
        for(let i=0;i<6;i++){const nx=hx+(Math.random()-.5)*170,ny=hy-10+(Math.random()-.2)*110,tx=Math.floor((nx+7)/TILE),ty=Math.floor((ny+10)/TILE);
          if(owned(tx,ty)&&!blockedTile(tx,ty)){p.tx=nx;p.ty=ny;break}}}}}}
function petAt(wx,wy){let best=null;for(const p of pets()){if(p.x===undefined)continue;const fy=p.k==='papagaio'&&(p.st==='walk'||p.st==='happy')?12:0;
  if(wx>=p.x-2&&wx<=p.x+15&&wy>=p.y-4-fy&&wy<=p.y+12-fy&&(!best||p.y>best.y))best=p}return best}

/* ---------- interação ---------- */
function petPop(p,sx,sy){const D=PETS[p.k],V=petVariant(p.k,p.v);
  farm.showPop(`<div class="ph"><b>${D.ic} ${esc(p.nm)}</b><button onclick="farm.closePop()">✕</button></div>
  <div class="sub">${D.n} · ${V.n}${p.st==='nap'?' · 💤 dormindo':''}</div><div class="sub">${D.d}</div>
  <button class="pbtn go" onclick="petAct(${p.id},'pet')">💕 Fazer carinho</button><button class="pbtn" onclick="petAct(${p.id},'name')">✏️ Nome</button>
  <div class="pfoot"><button class="pbtn ghost" onclick="petAct(${p.id},'give')">🏡 Doar para um vizinho</button></div>`,sx,sy)}
function petAct(id,a){const p=pets().find(x=>x.id===id);if(!p)return;
  if(a==='pet'){p.st='happy';p.until=performance.now()+1800;p.tx=p.x;p.ty=p.y;farm.hearts(p.x+7,p.y-2);toast(`💕 ${esc(p.nm)} adorou o carinho!`);farm.closePop()}
  if(a==='name'){const n=prompt('Novo nome para o seu pet:',p.nm);if(n&&n.trim()){p.nm=n.trim().slice(0,16);save();toast(`✏️ Agora se chama ${esc(p.nm)}.`)}farm.closePop()}
  if(a==='give'){if(!confirm(`Doar ${p.nm} para um vizinho? Ele vai ser bem cuidado, mas sai da sua fazenda (as moedas não voltam).`))return;
    F().pets=pets().filter(x=>x!==p);save();toast(`🏡 ${esc(p.nm)} foi morar com um vizinho.`);farm.closePop()}}

/* ---------- loja (aba "Pets" da janela de animais) ---------- */
const PET_SEL={};
function petShopHtml(){let h=`<div class="sub">Pets são só companhia: não produzem nada e não precisam de missões — basta ter moedas. Você tem <b>${pets().length}/${PET_MAX}</b> pets e <b>${fmtN(S.gold)} 🪙</b>.</div><div class="grid">`;
  for(const[k,D]of Object.entries(PETS)){const sel=PET_SEL[k]||Object.keys(D.v)[0],n=pets().filter(p=>p.k===k).length,full=pets().length>=PET_MAX,cant=S.gold<D.cost;
    h+=`<div class="item"><canvas class="petpv" data-k="${k}" data-v="${sel}" width="72" height="64"></canvas><b>${D.n}${n?` <small>(tem ${n})</small>`:''}</b><span>${D.d}</span>
    <div class="sw small">${Object.entries(D.v).map(([vk,V])=>`<button class="${vk===sel?'on':''}" title="${V.n}" aria-label="${V.n}" style="background:linear-gradient(135deg,${V.c} 55%,${V.d} 55%)" onclick="PET_SEL['${k}']='${vk}';openAnimals('pets')"></button>`).join('')}<span class="swn">${D.v[sel].n}</span></div>
    <div class="foot"><span class="price">${D.cost} 🪙</span><button class="pbtn ${cant||full?'':'go'}" ${cant||full?'disabled':''} onclick="adoptPetUI('${k}','${sel}')">${full?'Máx. de pets':'Adotar'}</button></div></div>`}
  return h+'</div>'}
function drawPetPreviews(){const t=performance.now();for(const c of document.querySelectorAll('canvas.petpv')){const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.imageSmoothingEnabled=false;
  const prev=G;G=x;x.setTransform(4,0,0,4,0,0);try{petSprite(c.dataset.k,c.dataset.v,2,3,t,1,'idle')}finally{G=prev}}}
function adoptPetUI(k,v){const r=buyPet(k,v);if(r==='gold')return toast('🪙 Moedas insuficientes.');if(r==='max')return toast(`Você já tem ${PET_MAX} pets.`);if(typeof r!=='object')return;
  save();hud();closeM('mBuild');toast(`${PETS[k].ic} ${esc(r.nm)} chegou! Clique nele para fazer carinho.`);farm.celebrate(0,0);farm.home()}
