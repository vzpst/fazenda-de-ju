/* Aparência personalizável: a CASA e o PERSONAGEM (o fazendeiro que é você).
   Tudo é desenhado por código, com as mesmas cores usadas no resto da fazenda.
   As escolhas ficam em S.house e S.look e são salvas junto com o progresso. */

/* ================= CASA ================= */
const HOUSE_OPTS={
  parede:{t:'Paredes',o:{
    madeira:{n:'Madeira mel',c:['#c98a5a','#b57848']},creme:{n:'Creme',c:['#e7c983','#d2b06a']},branca:{n:'Tábua branca',c:['#f3e2c8','#dccbad']},
    pedra:{n:'Pedra',c:['#c9c3b8','#a9a398']},azul:{n:'Azul-claro',c:['#e8eef5','#cdd7e2']},rosa:{n:'Rosa',c:['#f8d5e3','#e3b6c8']},tijolo:{n:'Tijolo',c:['#b8473c','#9a3a31']}}},
  telhado:{t:'Telhado',o:{
    vermelho:{n:'Vermelho',c:['#a8453a','#bd5143']},vinho:{n:'Vinho',c:['#6e2a24','#7a2f28']},marrom:{n:'Marrom',c:['#7a4a2a','#8a5a34']},
    ameixa:{n:'Ameixa',c:['#8a3a62','#a2457a']},azul:{n:'Azul',c:['#3f5f8f','#4a6fa5']},verde:{n:'Verde',c:['#3a5c28','#4a6e34']},palha:{n:'Palha',c:['#c9a43a','#e2c26a']}}},
  porta:{t:'Porta e venezianas',o:{
    madeira:{n:'Madeira',c:['#6b4426','#7d5233']},vermelha:{n:'Vermelha',c:['#8a3a32','#a8453a']},azul:{n:'Azul',c:['#2f4f7a','#3a5f8f']},
    verde:{n:'Verde',c:['#3a5c28','#557f3c']},amarela:{n:'Amarela',c:['#b8892a','#e2b04a']}}},
  janela:{t:'Janelas',o:{simples:{n:'Simples'},floreira:{n:'Com floreira'},venezianas:{n:'Com venezianas'},ambas:{n:'Floreira + venezianas'}}},
  chamine:{t:'Chaminé',o:{pedra:{n:'De pedra'},tijolo:{n:'De tijolo'},nenhuma:{n:'Sem chaminé'}}},
  varanda:{t:'Entrada',o:{nenhuma:{n:'Só o degrau'},alpendre:{n:'Alpendre de madeira'},toldo:{n:'Toldo listrado'}}},
  detalhe:{t:'Detalhes',o:{nenhum:{n:'Nenhum'},lanterna:{n:'Lanterna na porta'},correio:{n:'Caixa de correio'},ambos:{n:'Lanterna + correio'}}}
};
const HOUSE_DEF={parede:'madeira',telhado:'vermelho',porta:'madeira',janela:'floreira',chamine:'pedra',varanda:'nenhuma',detalhe:'lanterna'};
const HOUSE_PRESETS=[
  {n:'🏡 Clássica',h:HOUSE_DEF},
  {n:'🌲 Chalé',h:{parede:'branca',telhado:'azul',porta:'azul',janela:'ambas',chamine:'tijolo',varanda:'alpendre',detalhe:'ambos'}},
  {n:'🪨 Rústica',h:{parede:'pedra',telhado:'marrom',porta:'madeira',janela:'venezianas',chamine:'pedra',varanda:'alpendre',detalhe:'lanterna'}},
  {n:'🌸 Jardim',h:{parede:'rosa',telhado:'palha',porta:'amarela',janela:'floreira',chamine:'nenhuma',varanda:'toldo',detalhe:'correio'}},
  {n:'🧱 Colonial',h:{parede:'tijolo',telhado:'vinho',porta:'verde',janela:'ambas',chamine:'tijolo',varanda:'toldo',detalhe:'ambos'}}
];
const hopt=(k,v)=>HOUSE_OPTS[k].o[v]||HOUSE_OPTS[k].o[HOUSE_DEF[k]];

/* desenha a casa (64×48 px de mundo, 4×3 tiles). lit = janelas acesas */
function drawHouse(h,t,X,Y,lit){h=h||HOUSE_DEF;
  const wc=hopt('parede',h.parede).c,rc=hopt('telhado',h.telhado).c,dc=hopt('porta',h.porta).c,trim='#f3e2c8';
  shadow(X+32,Y+47,66);
  /* paredes */
  R(X+2,Y+14,60,31,wc[0]);
  if(h.parede==='tijolo'){for(let r=0;r<7;r++){R(X+2,Y+17+r*4,60,1,wc[1]);for(let c=0;c<9;c++)R(X+2+((c*7+(r%2?3:0))%60),Y+14+r*4,1,3,wc[1])}}
  else if(h.parede==='pedra'){for(let r=0;r<6;r++){R(X+2,Y+18+r*5,60,1,wc[1]);for(let c=0;c<6;c++)R(X+4+((c*11+r*5)%56),Y+14+r*5,1,4,wc[1])}}
  else for(let i=0;i<6;i++)R(X+2,Y+18+i*5,60,1,wc[1]);
  R(X+2,Y+14,60,2,'rgba(0,0,0,.18)');                       // sombra do beiral
  R(X+1,Y+42,62,5,'#8b8f98');for(let i=0;i<8;i++)R(X+2+i*8,Y+43,6,2,'#a3a7ae');   // base de pedra
  /* telhado (quatro águas) + cumeeira */
  for(let i=0;i<8;i++){const w=30+i*6;R(X+32-w/2,Y-8+i*3,w,3,i%2?rc[0]:rc[1]);for(let k=(i%2)*3;k<w-2;k+=6)R(X+32-w/2+k,Y-6+i*3,1,1,'rgba(0,0,0,.15)')}
  R(X+17,Y-9,30,1,'rgba(0,0,0,.25)');R(X-4,Y+15,72,1,'rgba(0,0,0,.3)');
  /* chaminé */
  if(h.chamine!=='nenhuma'){const cc=h.chamine==='tijolo'?['#a8453a','#7d3a30']:['#8b8f98','#6f747c'];R(X+46,Y-14,8,12,cc[0]);R(X+46,Y-10,8,1,cc[1]);R(X+46,Y-6,8,1,cc[1]);R(X+49,Y-13,1,3,cc[1]);R(X+45,Y-15,10,2,'#5d4434');
    if(t%4000<2000){G.fillStyle='rgba(220,220,220,.5)';G.beginPath();G.arc(X+50+Math.sin(t/500)*2,Y-20-(t%2000)/200,2+(t%2000)/700,0,7);G.fill()}}
  /* janelas */
  const shut=h.janela==='venezianas'||h.janela==='ambas',box=h.janela==='floreira'||h.janela==='ambas';
  for(const wx of[X+8,X+44]){
    if(shut){for(const sx of[wx-4,wx+13]){R(sx,Y+21,3,12,dc[0]);for(let k=0;k<5;k++)R(sx,Y+22+k*2,3,1,dc[1])}}
    R(wx-1,Y+21,14,12,trim);R(wx+1,Y+23,10,8,lit?'#ffe28a':'#a8d8ef');R(wx+5,Y+23,2,8,trim);R(wx+1,Y+26,10,1,trim);
    if(!lit){R(wx+2,Y+24,2,1,'#ffffffa0');R(wx+8,Y+27,2,1,'#ffffff70')}
    R(wx-2,Y+33,16,1,'#a07a4e');
    if(box){R(wx-1,Y+34,14,3,'#7a4a2a');R(wx-1,Y+34,14,1,'#8a5a34');const fl=SEA.flower;for(let k=0;k<5;k++){R(wx+k*3,Y+32,1,2,'#4e8f34');R(wx+k*3-(k%2),Y+31-(k%2),2,2,fl[(k+(wx>X+20?1:0))%4])}}}
  /* entrada */
  if(h.varanda==='alpendre'){R(X+19,Y+42,26,5,'#a07a4e');for(let i=0;i<4;i++)R(X+19+i*7,Y+42,1,5,'#8a6a45');R(X+19,Y+42,26,1,'#c19a68')}
  R(X+24,Y+26,16,19,trim);R(X+26,Y+28,12,17,dc[0]);R(X+27,Y+29,10,16,dc[1]);R(X+28,Y+31,8,4,dc[0]);R(X+28,Y+37,8,6,dc[0]);R(X+29,Y+32,6,2,dc[1]);R(X+35,Y+37,2,2,'#e2b04a');
  R(X+22,Y+45,20,2,'#a9a398');R(X+27,Y+44,10,2,'#b8473c');R(X+27,Y+44,10,1,'#d9605a');      // degrau + capacho
  if(h.varanda==='alpendre'){R(X+19,Y+25,2,17,'#8a5a34');R(X+43,Y+25,2,17,'#8a5a34');R(X+17,Y+22,30,3,rc[0]);R(X+17,Y+25,30,1,'rgba(0,0,0,.3)')}
  if(h.varanda==='toldo'){for(let i=0;i<8;i++){R(X+21+i*3,Y+21,3,4,i%2?'#ffffff':dc[1]);R(X+21+i*3+1,Y+25,1,1,i%2?'#ffffff':dc[1])}R(X+21,Y+21,24,1,'rgba(0,0,0,.25)')}
  if(h.detalhe==='lanterna'||h.detalhe==='ambos'){R(X+41,Y+28,3,1,'#2a2a2a');R(X+41,Y+29,3,4,'#2a2a2a');R(X+42,Y+30,1,2,lit?'#ffe28a':'#d8d0b0')}
  if(h.detalhe==='correio'||h.detalhe==='ambos'){R(X+59,Y+39,2,8,'#6b4426');R(X+56,Y+35,8,5,'#3a5f8f');R(X+56,Y+35,8,1,'#4a7fb5');R(X+63,Y+33,1,4,'#d9423a');R(X+62,Y+33,1,1,'#d9423a')}}

SPR.casa=(o,t,X,Y)=>drawHouse(S.house,t,X,Y,nightAlpha()>.25);

/* ================= PERSONAGEM ================= */
const LOOK_OPTS={
  body:{t:'Apresentação',o:{m:'Masculina',f:'Feminina'}},
  skin:{t:'Tom de pele',c:['#f6d5b8','#f2c9a0','#e0b089','#c68a5a','#9a6440','#6b4630']},
  hair:{t:'Cabelo',o:{curto:'Curto',longo:'Longo',rabo:'Rabo de cavalo',coque:'Coque',cacheado:'Cacheado',raspado:'Raspado'}},
  hairC:{t:'Cor do cabelo',c:['#2b1d14','#4a3020','#7a4a2a','#a0522d','#c0392b','#d9a54a','#efe0a8','#9a9a9a']},
  hat:{t:'Chapéu',o:{nenhum:'Sem chapéu',palha:'Palha',florido:'Florido',bone:'Boné',touca:'Touca',cowboy:'Caubói',lenco:'Lenço'}},
  hatC:{t:'Cor do chapéu',c:['#c99a4b','#e2c26a','#d9423a','#3a5f8f','#557f3c','#ffffff','#8a5cd0','#2b2b2b']},
  shirt:{t:'Blusa',c:['#4a7fb5','#6aa84f','#e88a2a','#8a5cd0','#ffffff','#d9423a','#f2c230','#c0567a','#5d4434']},
  bottom:{t:'Parte de baixo',o:{calca:'Calça',bermuda:'Bermuda',saia:'Saia',vestido:'Vestido',macacao:'Macacão'}},
  bottomC:{t:'Cor de baixo',c:['#3a5f8f','#5d4434','#2b2b2b','#5b6670','#7a4a2a','#8a3a62','#557f3c','#c99a4b']}
};
const LOOK_DEF={body:'m',skin:'#f2c9a0',hair:'curto',hairC:'#4a3020',hat:'palha',hatC:'#c99a4b',shirt:'#4a7fb5',bottom:'calca',bottomC:'#3a5f8f'};
const LOOK_DEF_F={body:'f',skin:'#c68a5a',hair:'longo',hairC:'#2b1d14',hat:'florido',hatC:'#e2c26a',shirt:'#c0567a',bottom:'saia',bottomC:'#3a5f8f'};

/* garante que só existam valores válidos (protege contra arquivos importados estranhos) */
function cleanLook(l){const r={};for(const k in LOOK_DEF){const O=LOOK_OPTS[k],v=l&&l[k];r[k]=(O.o?Object.hasOwn(O.o,v||''):O.c.includes(v))?v:LOOK_DEF[k]}return r}
function cleanHouse(h){const r={};for(const k in HOUSE_DEF){const v=h&&h[k];r[k]=Object.hasOwn(HOUSE_OPTS[k].o,v||'')?v:HOUSE_DEF[k]}return r}
const sameObj=(a,b)=>Object.keys(a).every(k=>a[k]===b[k]);

/* desenha o personagem (≈ 9×18 px de mundo). A apresentação muda só o visual. */
function avatar(L,x,y,t,walking,face,mood){L=L||LOOK_DEF;x=Math.round(x);y=Math.round(y);let jy=0;if(mood==='happy')jy=-Math.abs(Math.sin(t/120))*5;y+=jy;
  const st=walking&&Math.floor(t/160)%2,sk=L.skin,hc=L.hairC,sc=L.shirt,bc=L.bottomC,fem=L.body==='f',f=face>0;
  shadow(x+4.5,y+16-jy,9);
  const l1=4+(st?0:1),l2=4+(st?1:0),shoe='#4a3320';
  /* cabelo comprido fica atrás do corpo */
  if(L.hair==='longo')R(f?x+1:x+6,y,2,8,hc);
  if(L.hair==='rabo'){R(f?x:x+8,y+1,1,5,hc);R(f?x+1:x+7,y,1,2,hc)}
  /* pernas */
  if(L.bottom==='calca'||L.bottom==='macacao'){R(x+1,y+10,3,l1,bc);R(x+5,y+10,3,l2,bc)}
  else if(L.bottom==='bermuda'){R(x+1,y+10,3,l1,sk);R(x+5,y+10,3,l2,sk);R(x+1,y+10,3,2,bc);R(x+5,y+10,3,2,bc)}
  else{R(x+2,y+10,2,l1,sk);R(x+5,y+10,2,l2,sk)}
  R(x+1,y+9+l1,3,1,shoe);R(x+5,y+9+l2,3,1,shoe);
  /* tronco */
  if(fem){R(x+1,y+5,7,3,sc);R(x+2,y+8,5,3,sc)}else R(x+1,y+5,7,6,sc);
  if(L.bottom==='saia'){R(x+1,y+10,7,2,bc);R(x,y+12,9,1,bc)}
  if(L.bottom==='vestido'){R(x+1,y+10,7,2,sc);R(x,y+12,9,1,sc);R(x+1,y+10,7,1,'rgba(0,0,0,.15)')}
  if(L.bottom==='macacao'){R(x+2,y+7,5,4,bc);R(x+2,y+5,1,2,bc);R(x+6,y+5,1,2,bc);R(x+3,y+8,1,1,'#e2b04a')}
  R(x,y+5,1,2,sc);R(x+8,y+5,1,2,sc);R(x,y+7,1,3,sk);R(x+8,y+7,1,3,sk);
  /* cabeça */
  R(x+2,y,5,5,sk);const ex=f?x+5:x+3;R(ex,y+2,1,1,'#2b2b2b');
  if(fem){R(f?ex+1:ex-1,y+1,1,1,'#2b2b2b');R(f?x+4:x+4,y+3,1,1,'#e89a90')}else R(ex,y+1,1,1,hc);
  /* cabelo (frente) */
  const hh=L.hair;
  if(hh==='raspado')R(x+2,y-1,5,1,hc);
  else if(hh==='cacheado'){R(x+1,y-2,7,3,hc);R(f?x+1:x+6,y,2,4,hc);R(x+2,y-2,1,1,'rgba(255,255,255,.15)');R(x+5,y-1,1,1,'rgba(255,255,255,.15)')}
  else{R(x+2,y-1,5,2,hc);R(f?x+2:x+6,y,1,3,hc);if(hh==='coque'){R(x+3,y-3,3,2,hc);R(x+3,y-3,1,1,'rgba(255,255,255,.15)')}}
  /* chapéu (sem chapéu = o cabelo aparece inteiro) */
  const c=L.hatC;
  if(L.hat==='palha'){R(x,y-1,9,2,c);R(x+2,y-3,5,2,c);R(x+2,y-2,5,1,'rgba(0,0,0,.2)')}
  else if(L.hat==='florido'){R(x-1,y-1,11,2,c);R(x+2,y-3,5,2,c);R(f?x+5:x+2,y-4,2,2,'#f06292');R(f?x+5:x+3,y-4,1,1,'#ffd54f')}
  else if(L.hat==='bone'){R(x+2,y-2,5,2,c);R(f?x+5:x+1,y,3,1,c);R(x+4,y-2,1,1,'rgba(255,255,255,.4)')}
  else if(L.hat==='touca'){R(x+2,y-2,5,3,c);R(x+2,y,5,1,'rgba(0,0,0,.25)');R(x+4,y-3,1,1,'#ffffff')}
  else if(L.hat==='cowboy'){R(x-1,y-1,11,1,c);R(x+2,y-4,5,3,c);R(x+3,y-5,3,1,c);R(x+2,y-2,5,1,'#5d4434')}
  else if(L.hat==='lenco'){R(x+2,y-1,5,2,c);R(f?x+1:x+7,y,1,2,c);R(x+3,y-1,1,1,'#ffffff');R(x+5,y,1,1,'#ffffff')}
  if(mood==='sad'){R(x+10,y-4,2,3,'#7fc4ff');G.fillStyle='#fff';G.font='bold 8px monospace';G.fillText('?',x+10,y-6)}}

/* arredores mais aconchegantes: só coloca enfeites em espaços livres (nunca tapa nada) */
const YARD=[['caminho',1,3],['caminho',2,3],['caminho',1,4],['caminho',1,5],['flores',0,3],['flores',3,3],['arbusto',-1,1],['arbusto',4,1],['flores',-1,2],['flores',4,2],['arvore',-2,0],['arvore',5,0],['lampiao',5,3],['banco',3,4]];
function tidyYard(f){genWater(f.seed);const h=f.objs.find(o=>o.type==='casa');if(!h)return 0;let n=0;
  const free=(x,y)=>x>=0&&y>=0&&x<WORLD_W&&y<WORLD_H&&f.parcels[Math.floor(x/PARCEL)+','+Math.floor(y/PARCEL)]&&!blockedTile(x,y)&&!f.objs.some(o=>x>=o.x&&y>=o.y&&x<o.x+BUILD[o.type].w&&y<o.y+BUILD[o.type].h);
  for(const[type,dx,dy]of YARD){const x=h.x+dx,y=h.y+dy,b=BUILD[type];let ok=true;for(let i=0;i<b.w;i++)for(let j=0;j<b.h;j++)if(!free(x+i,y+j))ok=false;
    if(ok){f.objs.push({id:f.nid++,type,x,y});n++}}
  return n}
