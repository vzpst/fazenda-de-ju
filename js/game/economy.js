/* Economia da fazenda (tycoon): catálogos de plantações, animais, construções, decoração,
   empregados e produtos + a simulação que roda a cada segundo (crescimento, produção,
   empregados, salários, dias, chuva e pedidos da vila). */
const TILE=16,WORLD_W=48,WORLD_H=40,PARCEL=8,DAY_SECS=900;   // 1 dia do jogo = 15 min reais (1 hora do relógio ≈ 37 s)
const ORDER_SECS=DAY_SECS/2;   // pedidos da vila se renovam 2× por dia (06:00 e 18:00)
const PCOLS=WORLD_W/PARCEL,PROWS=WORLD_H/PARCEL;

/* ---------- produtos (o que vai para o celeiro e é vendido) ---------- */
const ITEMS={
  trigo:{n:'Trigo',ic:'🌾',p:3},milho:{n:'Milho',ic:'🌽',p:5},tomate:{n:'Tomate',ic:'🍅',p:7},morango:{n:'Morango',ic:'🍓',p:9},
  abobora:{n:'Abóbora',ic:'🎃',p:14},girassol:{n:'Girassol',ic:'🌻',p:16},melancia:{n:'Melancia',ic:'🍉',p:22},
  ovo:{n:'Ovo',ic:'🥚',p:8},ovoPata:{n:'Ovo de pata',ic:'🪺',p:13},leite:{n:'Leite',ic:'🥛',p:20},leiteCabra:{n:'Leite de cabra',ic:'🍼',p:17},
  la:{n:'Lã',ic:'🧶',p:30},trufa:{n:'Trufa',ic:'🍄',p:42},mel:{n:'Mel',ic:'🍯',p:35},
  farinha:{n:'Farinha',ic:'🥡',p:20},queijo:{n:'Queijo',ic:'🧀',p:55},pao:{n:'Pão',ic:'🍞',p:48},bolo:{n:'Bolo',ic:'🎂',p:120},geleia:{n:'Geleia',ic:'🫙',p:60}
};

/* ---------- plantações (campo 2x2) ---------- */
const CROPS={
  trigo:{n:'Trigo',grow:40,seed:4,yield:4,req:0,c:['#e8c95a','#c9a43a']},
  milho:{n:'Milho',grow:70,seed:8,yield:4,req:2,c:['#f2d43c','#6aa84f']},
  tomate:{n:'Tomate',grow:100,seed:12,yield:4,req:5,c:['#e0473a','#4e8f34']},
  morango:{n:'Morango',grow:120,seed:15,yield:4,req:8,c:['#e8364e','#3f8f3a']},
  abobora:{n:'Abóbora',grow:160,seed:24,yield:3,req:11,c:['#e88a2a','#5d8f2f']},
  girassol:{n:'Girassol',grow:200,seed:30,yield:3,req:14,c:['#ffd23c','#3f7a2a']},
  melancia:{n:'Melancia',grow:260,seed:40,yield:3,req:18,c:['#3d9a44','#2a6b2e']}
};

/* ---------- animais ---------- */
const ANIMALS={
  galinha:{n:'Galinha',ic:'🐔',cost:60,home:'galinheiro',item:'ovo',every:60,req:4},
  pato:{n:'Pato',ic:'🦆',cost:110,home:'galinheiro',item:'ovoPata',every:90,req:6},
  vaca:{n:'Vaca',ic:'🐄',cost:320,home:'celeiro',item:'leite',every:120,req:8},
  cabra:{n:'Cabra',ic:'🐐',cost:240,home:'celeiro',item:'leiteCabra',every:100,req:9},
  ovelha:{n:'Ovelha',ic:'🐑',cost:380,home:'celeiro',item:'la',every:180,req:11},
  porco:{n:'Porco',ic:'🐖',cost:450,home:'chiqueiro',item:'trufa',every:150,req:13}
};

/* ---------- construções e decoração (w x h em tiles) ---------- */
const BUILD={
  casa:{n:'Casa',w:4,h:3,fixed:1},
  campo:{n:'Campo de plantio',ic:'🟫',w:2,h:2,cost:25,cat:'plant',d:'Terra arada 2×2. Clique nele para escolher a semente.',repeat:1},
  irrigador:{n:'Irrigador',ic:'💦',w:1,h:1,cost:120,cat:'plant',req:6,d:'Campos a até 2 tiles crescem 30% mais rápido.'},
  espantalho:{n:'Espantalho',ic:'🎃',w:1,h:1,cost:60,cat:'plant',req:3,beauty:2,d:'Campos a até 3 tiles rendem +1 colheita.'},
  galinheiro:{n:'Galinheiro',ic:'🛖',w:3,h:3,cost:150,cat:'build',req:4,cap:4,d:'Casa para até 4 aves (galinhas e patos).'},
  celeiro:{n:'Celeiro',ic:'🏚',w:4,h:3,cost:420,cat:'build',req:8,cap:3,d:'Abriga 3 animais grandes: vacas, cabras e ovelhas.'},
  chiqueiro:{n:'Chiqueiro',ic:'🐷',w:3,h:3,cost:380,cat:'build',req:13,cap:3,d:'Lama boa para 3 porcos farejadores de trufas.'},
  colmeia:{n:'Colmeia',ic:'🐝',w:1,h:1,cost:200,cat:'build',req:10,item:'mel',every:200,d:'Produz mel sozinha. Rende mais perto de girassóis.'},
  silo:{n:'Silo',ic:'🗼',w:2,h:2,cost:220,cat:'build',req:3,d:'+60 de espaço no armazém.'},
  moinho:{n:'Moinho',ic:'🌬',w:3,h:3,cost:480,cat:'build',req:12,proc:{in:{trigo:3},out:'farinha',secs:50},d:'3 trigos → 1 farinha.'},
  laticinio:{n:'Laticínio',ic:'🏭',w:3,h:3,cost:650,cat:'build',req:15,proc:{in:{leite:1},out:'queijo',secs:80},d:'1 leite → 1 queijo.'},
  padaria:{n:'Padaria',ic:'🥖',w:3,h:3,cost:800,cat:'build',req:18,proc:{in:{farinha:1,ovo:2},out:'pao',secs:70},d:'1 farinha + 2 ovos → 1 pão.'},
  confeitaria:{n:'Confeitaria',ic:'🧁',w:3,h:3,cost:1400,cat:'build',req:22,proc:{in:{farinha:1,leite:1,ovo:2},out:'bolo',secs:110},d:'Farinha + leite + 2 ovos → 1 bolo.'},
  geleiaria:{n:'Geleiaria',ic:'🫙',w:2,h:2,cost:900,cat:'build',req:20,proc:{in:{morango:3},out:'geleia',secs:90},d:'3 morangos → 1 geleia.'},
  barraca:{n:'Barraca de feira',ic:'⛺',w:2,h:2,cost:500,cat:'build',req:7,max:1,d:'+10% no preço de tudo que você vende.'},
  flores:{n:'Canteiro de flores',ic:'🌷',w:1,h:1,cost:15,cat:'deco',beauty:1,repeat:1},
  arbusto:{n:'Arbusto',ic:'🌳',w:1,h:1,cost:20,cat:'deco',beauty:1,repeat:1},
  arvore:{n:'Árvore frutífera',ic:'🍎',w:1,h:1,cost:45,cat:'deco',beauty:2,repeat:1},
  caminho:{n:'Caminho de pedra',ic:'🪨',w:1,h:1,cost:3,cat:'deco',beauty:0,repeat:1,flat:1},
  cerca:{n:'Cerca',ic:'🪵',w:1,h:1,cost:6,cat:'deco',beauty:0,repeat:1},
  lampiao:{n:'Lampião',ic:'🏮',w:1,h:1,cost:50,cat:'deco',beauty:2,light:1,repeat:1},
  banco:{n:'Banco',ic:'🪑',w:2,h:1,cost:40,cat:'deco',beauty:2},
  poco:{n:'Poço',ic:'🪣',w:1,h:1,cost:90,cat:'deco',beauty:3},
  fonte:{n:'Fonte',ic:'⛲',w:2,h:2,cost:350,cat:'deco',req:10,beauty:7},
  estatua:{n:'Estátua do Duke',ic:'🗿',w:1,h:2,cost:600,cat:'deco',req:16,beauty:10,d:'Homenagem ao mascote do Java.'}
};

/* ---------- empregados (são objetos da classe Empregado!) ---------- */
const STAFF={
  lavrador:{n:'Lavrador',ic:'👨‍🌾',hire:150,wage:110,unlock:'p1',d:'Colhe os campos prontos e replanta a mesma semente.',code:'class Lavrador extends Empregado {\n    void trabalhar(Fazenda f) {\n        for (Campo c : f.campos)\n            if (c.pronto()) { c.colher(); c.plantar(); }\n    }\n}'},
  tratador:{n:'Tratador',ic:'🧑‍🍼',hire:220,wage:150,unlock:'p3',d:'Recolhe ovos, leite, lã e trufas dos animais.',code:'class Tratador extends Empregado {\n    void trabalhar(Fazenda f) {\n        for (Animal a : f.animais)\n            f.armazem.add(a.coletar());\n    }\n}'},
  vendedor:{n:'Vendedor',ic:'🧑‍💼',hire:300,wage:170,unlock:'p6',d:'Atende os pedidos da vila sozinho e vende o excesso do armazém.',code:'class Vendedor extends Empregado {\n    void trabalhar(Fazenda f) {\n        if (f.armazem.cheio()) f.vender();\n        f.atenderPedidos();\n    }\n}'},
  artesao:{n:'Artesão',ic:'🧑‍🍳',hire:400,wage:205,unlock:'p9',d:'Mantém moinho, laticínio e padarias funcionando (+40% de velocidade).',code:'class Artesao extends Empregado {\n    void trabalhar(Fazenda f) {\n        for (Maquina m : f.maquinas)\n            if (!m.ocupada()) m.produzir();\n    }\n}'}
};

/* ---------- estado novo de fazenda ---------- */
function newFarm(){
  const f={seed:(Math.random()*1e9)|0,time:DAY_SECS*0.3,day:1,rain:false,nid:1,objs:[],inv:{trigo:4},staff:[],orders:[],
    parcels:{},stats:{harvest:0,sold:0,earned:0}};
  for(const k of ['2,2','3,2','2,3','3,3'])f.parcels[k]=1;
  const add=(type,x,y,extra)=>f.objs.push(Object.assign({id:f.nid++,type,x,y},extra||{}));
  add('casa',22,17);
  add('campo',18,22,{crop:'trigo',t:0});add('campo',20,22,{crop:'trigo',t:20});add('campo',18,25);
  add('caminho',23,20);add('caminho',23,21);add('caminho',23,22);add('flores',21,19);add('flores',26,19);add('lampiao',27,20);
  tidyYard(f);newOrders(f);return f}

/* ---------- consultas ---------- */
const F=()=>S.farm;
const objAt=(x,y,skip)=>F().objs.find(o=>o!==skip&&x>=o.x&&y>=o.y&&x<o.x+BUILD[o.type].w&&y<o.y+BUILD[o.type].h);
const owned=(tx,ty)=>!!F().parcels[Math.floor(tx/PARCEL)+','+Math.floor(ty/PARCEL)];
function canPlace(type,x,y,skip){const b=BUILD[type];
  for(let i=0;i<b.w;i++)for(let j=0;j<b.h;j++){const tx=x+i,ty=y+j;if(tx<0||ty<0||tx>=WORLD_W||ty>=WORLD_H||!owned(tx,ty)||blockedTile(tx,ty)||objAt(tx,ty,skip))return false}return true}
const countType=t=>F().objs.filter(o=>o.type===t).length;
function capacity(){return 60+60*countType('silo')}
function stored(){return Object.values(F().inv).reduce((a,b)=>a+b,0)}
function beauty(){return F().objs.reduce((a,o)=>a+(BUILD[o.type].beauty||0),0)}
function hasStaff(k){return F().staff.some(s=>s.k===k&&!s.strike)}
function priceBonus(){return Math.min(.25,beauty()*.005)+(countType('barraca')?.10:0)+doneCount()*.01}
function priceOf(item){return Math.round(ITEMS[item].p*(1+priceBonus()))}
function parcelCost(){const n=Object.keys(F().parcels).length;return Math.round(250*Math.pow(1.55,n-4)/10)*10}
function cropUnlocked(k){return doneCount()>=CROPS[k].req}
function reqOk(def){return !def.req||doneCount()>=def.req}
function staffUnlocked(k){return !!S.done[STAFF[k].unlock]}
function near(o,type,r){const b=BUILD[o.type];return F().objs.some(p=>p.type===type&&Math.abs((p.x+BUILD[p.type].w/2)-(o.x+b.w/2))<=r+b.w/2&&Math.abs((p.y+BUILD[p.type].h/2)-(o.y+b.h/2))<=r+b.h/2)}
function growMul(o){return (F().rain?1.5:1)*(near(o,'irrigador',2)?1.3:1)}
function fieldProgress(o){if(!o.crop)return 0;return Math.min(1,o.t/CROPS[o.crop].grow)}
function homeCap(o){return BUILD[o.type].cap||0}

/* ---------- ações ---------- */
function addItem(k,n){const free=capacity()-stored();const q=Math.min(n,free);if(q>0)F().inv[k]=(F().inv[k]||0)+q;return q}
function takeItems(req){for(const[k,n]of Object.entries(req))if((F().inv[k]||0)<n)return false;for(const[k,n]of Object.entries(req)){F().inv[k]-=n;if(!F().inv[k])delete F().inv[k]}return true}
function plant(o,crop,auto){const c=CROPS[crop];if(!cropUnlocked(crop))return'locked';if(S.gold<c.seed)return'gold';S.gold-=c.seed;o.crop=crop;o.t=0;return'ok'}
function harvest(o){if(!o.crop||fieldProgress(o)<1)return 0;const c=CROPS[o.crop];const n=c.yield+(near(o,'espantalho',3)?1:0);
  const got=addItem(o.crop,n);if(!got)return -1;F().stats.harvest+=got;const k=o.crop;o.crop=null;o.t=0;return{k,n:got}}
function collectAnimals(o){let got=0,k=null;for(const a of o.animals||[]){if(a.stock>0){const q=addItem(ANIMALS[a.k].item,a.stock);a.stock-=q;got+=q;k=ANIMALS[a.k].item;if(!q)break}}
  if(o.stock>0){const q=addItem(BUILD[o.type].item,o.stock);o.stock-=q;got+=q;k=BUILD[o.type].item}
  if(o.out>0){const q=addItem(BUILD[o.type].proc.out,o.out);o.out-=q;got+=q;k=BUILD[o.type].proc.out}
  return{got,k}}
function sell(item,n){n=Math.min(n,F().inv[item]||0);if(n<=0)return 0;const v=n*priceOf(item);F().inv[item]-=n;if(!F().inv[item])delete F().inv[item];
  S.gold+=v;F().stats.sold+=n;F().stats.earned+=v;return v}
function buyAnimal(k){const a=ANIMALS[k];if(S.gold<a.cost)return'gold';if(doneCount()<a.req)return'locked';
  const home=F().objs.find(o=>o.type===a.home&&(o.animals||[]).length<homeCap(o));if(!home)return'home';
  S.gold-=a.cost;(home.animals=home.animals||[]).push({k,t:0,stock:0,nm:pick(NOMES_BICHO)});return'ok'}
const NOMES_BICHO=['Mimosa','Pipoca','Estrela','Malhada','Bolota','Paçoca','Cocada','Feijão','Pitoco','Lua','Nuvem','Biscoito','Tapioca','Quindim','Jujuba','Fubá','Canjica','Pudim','Brigadeiro','Amora'];
function hire(k){const s=STAFF[k];if(!staffUnlocked(k))return'locked';if(S.gold<s.hire)return'gold';if(F().staff.some(x=>x.k===k))return'dup';
  S.gold-=s.hire;const h=F().objs.find(o=>o.type==='casa');F().staff.push({k,nm:pick(['Ana','Beto','Caio','Duda','Edu','Fê','Gabi','Hugo','Iara','Juca','Kiko','Lia']),x:(h.x+2)*TILE,y:(h.y+3.5)*TILE,tx:null,ty:null,cd:0,strike:false});return'ok'}
function fire(k){F().staff=F().staff.filter(s=>s.k!==k)}
function buyParcel(px,py){const key=px+','+py;if(F().parcels[key])return'owned';
  const adj=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>F().parcels[(px+dx)+','+(py+dy)]);if(!adj)return'adj';
  const c=parcelCost();if(S.gold<c)return'gold';S.gold-=c;F().parcels[key]=1;return'ok'}

/* ---------- pedidos da vila ---------- */
const CLIENTES=['🧺 Dona Cida','👵 Vovó Lurdes','🍖 Rafa, o cozinheiro','🎭 Diretor Abílio','🚜 Bento','📚 Professora Marta','🐔 Dona Filó','💰 Seu Barão'];
function newOrders(f){f=f||F();const avail=Object.keys(ITEMS).filter(k=>{if(CROPS[k])return doneCount()>=CROPS[k].req;
    const an=Object.values(ANIMALS).find(a=>a.item===k);if(an)return f.objs.some(o=>(o.animals||[]).some(x=>ANIMALS[x.k].item===k));
    const b=Object.values(BUILD).find(b=>b.item===k||(b.proc&&b.proc.out===k));return b&&f.objs.some(o=>BUILD[o.type]===b)});
  f.orders=Array.from({length:3},()=>{const k=pick(avail.length?avail:['trigo']);const q=Math.max(2,Math.round((4+ri(0,8))*12/Math.max(6,ITEMS[k].p)));
    return{k,q,who:pick(CLIENTES),reward:Math.round(q*ITEMS[k].p*1.6),xp:5+Math.round(q*ITEMS[k].p/15)}})}
function deliver(i){const o=F().orders[i];if(!o||o.done)return false;if((F().inv[o.k]||0)<o.q)return false;
  F().inv[o.k]-=o.q;if(!F().inv[o.k])delete F().inv[o.k];S.gold+=o.reward;S.xp+=o.xp;F().stats.earned+=o.reward;o.done=true;return true}

/* ---------- simulação (dt em segundos) ---------- */
const farmEvents=[];   // mensagens para a interface mostrar (toasts / números flutuantes)
function simTick(dt,silent){const f=F();
  const t0=f.time;f.time+=dt;
  if(t0<ORDER_SECS&&f.time>=ORDER_SECS){newOrders(f);if(!silent)farmEvents.push({toast:'📜 Novos pedidos chegaram da vila!'})}
  while(f.time>=DAY_SECS){f.time-=DAY_SECS;f.day++;f.rain=Math.random()<.22;newOrders(f);
    let paid=0;for(const s of f.staff){const w=STAFF[s.k].wage;if(S.gold>=w){S.gold-=w;paid+=w;s.strike=false}else s.strike=true}
    if(!silent)farmEvents.push({toast:`☀️ Dia ${f.day}${f.rain?' · 🌧 chuva (plantas crescem +50%)':''}${paid?` · salários pagos: ${paid} 🪙`:''}${f.staff.some(s=>s.strike)?' · ⚠️ falta dinheiro p/ salário!':''}`})}
  const art=hasStaff('artesao')?1.4:1;
  for(const o of f.objs){const b=BUILD[o.type];
    if(o.type==='campo'&&o.crop&&o.t<CROPS[o.crop].grow)o.t+=dt*growMul(o);
    if(o.animals)for(const a of o.animals){const A=ANIMALS[a.k];if(a.stock>=3)continue;a.t+=dt;if(a.t>=A.every){a.t-=A.every;a.stock++}}
    if(b.item&&!b.proc){o.stock=o.stock||0;if(o.stock<3){o.t=(o.t||0)+dt*(near(o,'campo',3)&&f.objs.some(p=>p.type==='campo'&&p.crop==='girassol')?1.3:1);if(o.t>=b.every){o.t-=b.every;o.stock++}}}
    if(b.proc){o.out=o.out||0;if(o.busy){o.t+=dt*art;if(o.t>=b.proc.secs){o.busy=false;o.t=0;o.out++}}
      else if(o.auto!==false&&o.out<3&&takeItems(b.proc.in)){o.busy=true;o.t=0}}}
  /* empregados: cada um faz uma tarefa a cada ~2s */
  for(const s of f.staff){if(s.strike)continue;s.cd-=dt;if(s.cd>0)continue;s.cd=2;staffWork(s,silent)}
}
function staffWork(s,silent){const f=F();let target=null;
  if(s.k==='lavrador'){target=f.objs.find(o=>o.type==='campo'&&o.crop&&fieldProgress(o)>=1)||f.objs.find(o=>o.type==='campo'&&!o.crop&&o.last);
    if(target){if(target.crop){const k=target.crop,r=harvest(target);if(r&&r!==-1){target.last=k;if(!silent)farmEvents.push({at:target,txt:'+'+r.n,ic:k});if(plant(target,k)!=='ok')target.last=null}}
      else if(plant(target,target.last)!=='ok')target.last=null}}
  else if(s.k==='tratador'){target=f.objs.find(o=>(o.animals||[]).some(a=>a.stock>0)||(BUILD[o.type].item&&o.stock>0));if(target){const r=collectAnimals(target);if(r.got&&!silent)farmEvents.push({at:target,txt:'+'+r.got,ic:r.k})}}
  else if(s.k==='artesao'){target=f.objs.find(o=>BUILD[o.type].proc&&o.out>0);if(target){const r=collectAnimals(target);if(r.got&&!silent)farmEvents.push({at:target,txt:'+'+r.got,ic:r.k})}}
  else if(s.k==='vendedor'){const i=f.orders.findIndex(o=>!o.done&&(f.inv[o.k]||0)>=o.q);
    if(i>=0){const o=f.orders[i];deliver(i);if(!silent)farmEvents.push({toast:`🧑‍💼 ${s.nm} entregou o pedido de ${o.who}: +${o.reward} 🪙`})}
    else if(stored()>capacity()*.85){const k=Object.keys(f.inv).sort((a,b)=>f.inv[b]-f.inv[a])[0];const v=sell(k,Math.ceil(f.inv[k]/2));if(v&&!silent)farmEvents.push({toast:`🧑‍💼 ${s.nm} vendeu ${ITEMS[k].n} na feira: +${v} 🪙`})}
    target=f.objs.find(o=>o.type==='barraca')||f.objs.find(o=>o.type==='casa')}
  if(target&&!silent){s.tx=(target.x+BUILD[target.type].w/2)*TILE;s.ty=(target.y+BUILD[target.type].h)*TILE+4}
}
/* progresso enquanto o jogo estava fechado (até 2h) */
function offlineProgress(){const away=Math.min(7200,(Date.now()-(S.last||Date.now()))/1000);if(away<20)return null;
  const g0=S.gold,inv0=stored();let t=away;while(t>0){const d=Math.min(5,t);simTick(d,true);t-=d}
  return{secs:away,gold:S.gold-g0,items:stored()-inv0}}
