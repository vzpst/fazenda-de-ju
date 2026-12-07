/* Sprites em pixel art desenhados por código (sem imagens externas).
   Todas as funções desenham em coordenadas de MUNDO (pixels), no contexto G. */
let G=null;                                   // contexto 2D atual (definido pelo farm-world)
const R=(x,y,w,h,c)=>{G.fillStyle=c;G.fillRect(Math.round(x),Math.round(y),w,h)};
const SEASONS=[
  {g:'#7cc55a',g2:'#6bb24b',g3:'#8fd468',dirt:'#9a6b43',tree:'#3f8a3f',tree2:'#2f7232',flower:['#f06292','#ffd54f','#ba68c8','#ffffff']},
  {g:'#6ebd4c',g2:'#5aa83e',g3:'#82cc5c',dirt:'#93633c',tree:'#2f7a35',tree2:'#24602a',flower:['#ff7043','#ffd54f','#ec407a','#ffffff']},
  {g:'#b9b052',g2:'#a59a42',g3:'#c9c066',dirt:'#8a5a34',tree:'#d9822b',tree2:'#b8452a',flower:['#ffb74d','#e57373','#fff176','#ffffff']},
  {g:'#dfe8ee',g2:'#cfdbe3',g3:'#eef4f7',dirt:'#8f7a66',tree:'#5f8a75',tree2:'#4a6e5d',flower:['#90caf9','#ffffff','#b3e5fc','#e1f5fe'],snow:1}
];
let SEA=SEASONS[0];

/* ---------- terreno (pré-renderizado num canvas offscreen) ---------- */
let WATER=new Set();
function genWater(seed){WATER=new Set();const g=rng(seed);
  for(let y=0;y<WORLD_H;y++){const cx=3+Math.round(Math.sin(y/5+seed%7)*1.5+g()*.6);for(let x=cx-1;x<=cx+1;x++)WATER.add(x+','+y)}
  const px=36+Math.floor(g()*4),py=31+Math.floor(g()*3);for(let y=-3;y<=3;y++)for(let x=-5;x<=5;x++)if(x*x/30+y*y/10<=1)WATER.add((px+x)+','+(py+y))}
const blockedTile=(x,y)=>WATER.has(x+','+y);
function renderTerrain(seed){const c=document.createElement('canvas');c.width=WORLD_W*TILE;c.height=WORLD_H*TILE;const prev=G;G=c.getContext('2d');const g=rng(seed);
  R(0,0,c.width,c.height,SEA.g);
  for(let i=0;i<WORLD_W*WORLD_H*3;i++){const x=g()*c.width,y=g()*c.height,k=g();R(x,y,1,k<.5?2:1,k<.5?SEA.g2:SEA.g3)}
  for(let i=0;i<220;i++){const x=g()*c.width,y=g()*c.height;if(g()<.5){R(x,y,1,3,SEA.g2);R(x+2,y+1,1,2,SEA.g2)}else R(x,y,2,2,SEA.flower[Math.floor(g()*4)])}
  for(const k of WATER){const[x,y]=k.split(',').map(Number);const X=x*TILE,Y=y*TILE;R(X,Y,TILE,TILE,'#4f9ad0');
    const edge=(dx,dy)=>!WATER.has((x+dx)+','+(y+dy));
    if(edge(0,-1))R(X,Y,TILE,2,'#c8b98a');if(edge(0,1))R(X,Y+TILE-2,TILE,2,'#a0906a');if(edge(-1,0))R(X,Y,2,TILE,'#c8b98a');if(edge(1,0))R(X+TILE-2,Y,2,TILE,'#a0906a');
    if(g()<.4)R(X+4+g()*6,Y+4+g()*6,4,1,'#8fc3e8')}
  G=prev;return c}

/* ---------- elementos reutilizáveis ---------- */
function shadow(x,y,w){G.fillStyle='rgba(0,0,0,.18)';G.beginPath();G.ellipse(x,y,w/2,Math.max(2,w/7),0,0,7);G.fill()}
function roof(x,y,w,rows,c1,c2){for(let i=0;i<rows;i++)R(x+i*2,y+i*3,w-i*4,3,i%2?c1:c2)}
function sign(x,y,k){R(x-7,y-7,14,13,'#8a6a45');R(x-6,y-6,12,11,'#f3e2c8');R(x-6,y+4,12,1,'#d9c8a6');icon(k,x-4,y-5)}
function bubble(x,y,k,n,t){const b=Math.round(Math.sin(t/300)*1.5);R(x-8,y-15+b,16,14,'#ffffff');R(x-7,y-16+b,14,1,'#ffffff');R(x-1,y-1+b,3,2,'#ffffff');R(x-8,y-2+b,16,1,'#d8d8d8');
  icon(k,x-4,y-12+b);
  if(n>1){R(x+5,y-19+b,7,7,'#d9423a');G.fillStyle='#fff';G.font='bold 6px monospace';G.fillText(n,x+6.5,y-13.5+b)}}
function bar(x,y,w,p,c){R(x,y,w,3,'#00000060');R(x,y,Math.round(w*p),3,c||'#8fd468')}

/* ---------- construções ---------- */
const SPR={
casa(o,t,X,Y){shadow(X+32,Y+47,66);R(X+2,Y+14,60,33,'#c98a5a');for(let i=0;i<6;i++)R(X+2,Y+18+i*5,60,1,'#b57848');
  roof(X-3,Y-6,70,7,'#a8453a','#bd5143');R(X+46,Y-14,7,12,'#7d5a44');R(X+45,Y-15,9,2,'#5d4434');
  R(X+26,Y+28,12,19,'#6b4426');R(X+27,Y+29,10,17,'#7d5233');R(X+35,Y+37,1,2,'#e2b04a');
  const lit=nightAlpha()>.25;for(const wx of[X+8,X+44]){R(wx,Y+22,12,10,'#5d4434');R(wx+1,Y+23,10,8,lit?'#ffe28a':'#a8d8ef');R(wx+5,Y+23,1,8,'#5d4434');R(wx+1,Y+27,10,1,'#5d4434')}
  R(X+22,Y+45,20,2,'#8a6a45');if(t%4000<2000){G.fillStyle='rgba(220,220,220,.5)';G.beginPath();G.arc(X+50+Math.sin(t/500)*2,Y-20-(t%2000)/200,2+(t%2000)/700,0,7);G.fill()}},
campo(o,t,X,Y){R(X+1,Y+1,30,30,'#7a5230');for(let i=0;i<4;i++)R(X+2,Y+3+i*7,28,3,'#6a4428');R(X+1,Y+1,30,1,'#8f6640');
  if(!o.crop){if(o.last)seedMarker(o.last,X+16,Y+17,t);return}
  const p=fieldProgress(o),C0=CROPS[o.crop],st=p>=1?3:p>.66?2:p>.33?1:0;
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=X+4+c*7,y=Y+2+r*7,sw=Math.round(Math.sin(t/650+r+c*1.7)*.7);plantSprite(o.crop,st,x+sw,y,C0,r+c)}
  if(p<1)bar(X+4,Y+29,24,p,F().rain?'#7fc4ff':'#8fd468');else bubble(X+16,Y+2,o.crop,0,t)},
irrigador(o,t,X,Y){shadow(X+8,Y+15,10);R(X+7,Y+4,2,11,'#7a7f88');R(X+4,Y+2,8,3,'#5f6670');const a=t/200;for(let i=0;i<6;i++){const ang=a+i;R(X+8+Math.cos(ang)*(4+(t/60+i*3)%9),Y+3+Math.sin(ang)*3+((t/60+i*3)%9)/2,1,1,'#9fd8ff')}},
espantalho(o,t,X,Y){shadow(X+8,Y+15,10);const s=Math.sin(t/700);R(X+7,Y-4,2,19,'#6b4426');R(X+1+s,Y+2,14,2,'#6b4426');R(X+3,Y+1,10,8,'#4a7fb5');R(X+4,Y-6,8,7,'#f2c27a');R(X+5,Y-4,1,1,'#222');R(X+9,Y-4,1,1,'#222');R(X+3,Y-8,10,2,'#c99a4b');R(X+5,Y-10,6,2,'#c99a4b')},
galinheiro(o,t,X,Y){shadow(X+24,Y+46,48);R(X+2,Y+18,44,28,'#e7c983');for(let i=0;i<5;i++)R(X+2,Y+21+i*5,44,1,'#d2b06a');roof(X-2,Y+4,52,5,'#a8453a','#bd5143');
  R(X+18,Y+32,12,14,'#6b4426');R(X+20,Y+34,8,12,'#3a2a1a');R(X+6,Y+26,7,6,'#3a2a1a');R(X+35,Y+26,7,6,'#3a2a1a');R(X+16,Y+44,16,3,'#c9a96a');animalsOf(o,t,X,Y)},
celeiro(o,t,X,Y){shadow(X+32,Y+47,66);R(X+2,Y+10,60,37,'#b8473c');for(let i=0;i<9;i++)R(X+2+i*7,Y+10,1,37,'#9a3a31');
  for(let i=0;i<8;i++)R(X-1+i*1.5,Y+10-i*2.5,66-i*3,3,i%2?'#6e2a24':'#7a2f28');R(X+22,Y+24,20,23,'#f3e2c8');R(X+24,Y+26,16,21,'#8a3a32');R(X+24,Y+26,16,1,'#f3e2c8');
  for(let i=0;i<16;i++){R(X+24+i,Y+26+i*1.3,1,1,'#f3e2c8');R(X+39-i,Y+26+i*1.3,1,1,'#f3e2c8')}R(X+28,Y+12,8,7,'#f3e2c8');R(X+29,Y+13,6,5,'#5d2a24');animalsOf(o,t,X,Y)},
chiqueiro(o,t,X,Y){R(X+1,Y+8,46,38,'#8a6a45');for(let i=0;i<14;i++)R(X+4+((i*37)%40),Y+12+((i*23)%30),5,2,'#6f5236');
  for(let x=0;x<48;x+=6){R(X+x,Y+6,2,10,'#a07a4e');R(X+x,Y+40,2,8,'#a07a4e')}R(X,Y+8,48,2,'#c19a68');R(X,Y+42,48,2,'#c19a68');for(let y=6;y<46;y+=6){R(X,Y+y,2,6,'#a07a4e');R(X+46,Y+y,2,6,'#a07a4e')}
  R(X+30,Y+2,16,14,'#c98a5a');roof(X+28,Y-4,20,3,'#a8453a','#bd5143');animalsOf(o,t,X,Y)},
colmeia(o,t,X,Y){shadow(X+8,Y+15,12);R(X+6,Y+9,4,6,'#6b4426');R(X+2,Y,12,10,'#f2c230');R(X+3,Y+3,10,1,'#c99a1a');R(X+3,Y+6,10,1,'#c99a1a');R(X+7,Y+7,2,2,'#3a2a1a');
  for(let i=0;i<3;i++)R(X+8+Math.cos(t/150+i*2)*7,Y+3+Math.sin(t/110+i)*5,1,1,'#222');readyBubble(o,X+8,Y-1,t)},
silo(o,t,X,Y){shadow(X+16,Y+31,28);R(X+6,Y-6,20,37,'#c9c3b8');for(let i=0;i<7;i++)R(X+6,Y-2+i*5,20,1,'#a9a398');R(X+8,Y-12,16,6,'#8a3a32');R(X+12,Y-15,8,3,'#8a3a32');R(X+6,Y-6,2,37,'#ddd8cf');R(X+14,Y+20,5,11,'#6b4426')},
moinho(o,t,X,Y){shadow(X+24,Y+46,40);R(X+12,Y+6,24,40,'#e8dcc8');for(let i=0;i<6;i++)R(X+12,Y+10+i*6,24,1,'#cfc2aa');roof(X+9,Y-2,30,3,'#7a4a2a','#8a5a34');R(X+20,Y+34,8,12,'#6b4426');
  const cx=X+24,cy=Y+8,a=t/(procBusy(o)?400:2000);for(let i=0;i<4;i++){const an=a+i*Math.PI/2;for(let r=3;r<20;r++)R(cx+Math.cos(an)*r,cy+Math.sin(an)*r,2,2,'#f3ead8');for(let r=8;r<19;r++)R(cx+Math.cos(an+.18)*r,cy+Math.sin(an+.18)*r,1,1,'#b9a98c')}R(cx-2,cy-2,4,4,'#5d4434');procUI(o,X+24,Y+2,t)},
laticinio(o,t,X,Y){factory(o,t,X,Y,'#e8eef5','#5b8def','queijo')},padaria(o,t,X,Y){factory(o,t,X,Y,'#f3d9b1','#c0662a','pao')},confeitaria(o,t,X,Y){factory(o,t,X,Y,'#f8d5e3','#c0567a','bolo')},
geleiaria(o,t,X,Y){shadow(X+16,Y+31,32);R(X+2,Y+8,28,23,'#f3e2c8');roof(X-1,Y,34,3,'#8a3a62','#a2457a');R(X+12,Y+20,8,11,'#6b4426');sign(X+16,Y+12,'geleia');procUI(o,X+16,Y-2,t)},
barraca(o,t,X,Y){shadow(X+16,Y+31,32);R(X+3,Y+10,2,21,'#6b4426');R(X+27,Y+10,2,21,'#6b4426');for(let i=0;i<7;i++)R(X+1+i*4.3,Y+2,4,9,i%2?'#ffffff':'#d9423a');R(X+1,Y+11,30,2,'#b8352d');
  R(X+3,Y+20,26,8,'#a07a4e');R(X+3,Y+20,26,2,'#c19a68');const it=['#e0473a','#f2d43c','#e88a2a','#8fd468'];for(let i=0;i<4;i++)R(X+6+i*6,Y+17,4,3,it[i])},
flores(o,t,X,Y){const c=SEA.flower;for(let i=0;i<5;i++){const x=X+2+((i*7+o.id)%12),y=Y+4+((i*5+o.id*3)%9),sw=Math.round(Math.sin(t/800+i)*.6);R(x+1,y+2,1,3,'#4e8f34');R(x+sw,y,3,2,c[(i+o.id)%4]);R(x+1+sw,y,1,1,'#ffeb3b')}},
arbusto(o,t,X,Y){shadow(X+8,Y+15,14);R(X+2,Y+5,12,10,SEA.tree);R(X+4,Y+3,8,3,SEA.tree);R(X+3,Y+6,4,3,'#ffffff22');R(X+4,Y+12,8,3,SEA.tree2)},
arvore(o,t,X,Y){shadow(X+8,Y+15,14);R(X+6,Y+6,4,9,'#6b4426');const s=Math.round(Math.sin(t/1500+o.id)*.6);R(X-2+s,Y-10,20,16,SEA.tree);R(X+1+s,Y-14,14,5,SEA.tree);R(X-1+s,Y+2,18,3,SEA.tree2);R(X+2+s,Y-8,4,3,'#ffffff22');
  if(!SEA.snow)for(let i=0;i<4;i++)R(X+((i*5+o.id)%14)+s,Y-8+((i*7)%10),2,2,'#e0473a')},
caminho(o,t,X,Y){R(X,Y,16,16,'#b9b2a6');R(X+1,Y+1,6,6,'#cfc8bc');R(X+9,Y+2,6,5,'#c6bfb2');R(X+2,Y+9,5,6,'#c6bfb2');R(X+8,Y+9,7,6,'#cfc8bc')},
cerca(o,t,X,Y){const n=(dx,dy)=>{const p=objAt(o.x+dx,o.y+dy);return p&&p.type==='cerca'};R(X+6,Y+2,4,13,'#8a5a34');R(X+6,Y+2,4,1,'#a87444');
  if(n(-1,0)){R(X,Y+5,7,2,'#a07a4e');R(X,Y+10,7,2,'#a07a4e')}if(n(1,0)){R(X+9,Y+5,7,2,'#a07a4e');R(X+9,Y+10,7,2,'#a07a4e')}if(n(0,-1))R(X+7,Y-2,2,5,'#a07a4e')},
lampiao(o,t,X,Y){shadow(X+8,Y+15,8);R(X+7,Y,2,15,'#3a3a3a');R(X+4,Y-5,8,6,'#2a2a2a');R(X+5,Y-4,6,4,nightAlpha()>.2?'#ffe28a':'#d8d0b0');R(X+3,Y-6,10,1,'#2a2a2a')},
banco(o,t,X,Y){shadow(X+16,Y+15,26);R(X+3,Y+4,26,3,'#a07a4e');R(X+3,Y+8,26,3,'#8a6a45');R(X+4,Y+11,2,4,'#3a3a3a');R(X+26,Y+11,2,4,'#3a3a3a')},
poco(o,t,X,Y){shadow(X+8,Y+15,14);R(X+1,Y+7,14,8,'#8b8f98');R(X+2,Y+8,12,2,'#3b6f9a');R(X+1,Y-2,2,10,'#6b4426');R(X+13,Y-2,2,10,'#6b4426');R(X-1,Y-4,18,3,'#a8453a');R(X+7,Y,2,5,'#555')},
fonte(o,t,X,Y){shadow(X+16,Y+30,30);R(X+2,Y+14,28,15,'#a9a398');R(X+4,Y+16,24,10,'#5aa5d8');R(X+13,Y+4,6,14,'#c9c3b8');R(X+10,Y+3,12,3,'#c9c3b8');
  for(let i=0;i<6;i++){const k=((t/90+i*5)%14);R(X+16+(i%2?k*.6:-k*.6),Y+3+k*.9-(k<4?k:4),1,2,'#9fd8ff')}R(X+6+Math.sin(t/400)*3,Y+20,3,1,'#9fd8ff')},
estatua(o,t,X,Y){shadow(X+8,Y+31,14);R(X+1,Y+24,14,7,'#a9a398');R(X+3,Y+6,10,18,'#d6d0c4');R(X+4,Y,8,8,'#d6d0c4');R(X+6,Y+3,4,3,'#c0392b');R(X+3,Y+12,10,1,'#bdb6a8')}
};
function factory(o,t,X,Y,wall,accent,ic){shadow(X+24,Y+46,48);R(X+2,Y+12,44,34,wall);R(X+2,Y+12,44,3,accent);roof(X-1,Y+4,50,3,accent,'#00000030');R(X+34,Y-4,6,14,'#7a7f88');
  if(procBusy(o)){G.fillStyle='rgba(230,230,230,.55)';for(let i=0;i<3;i++){const k=(t/40+i*30)%90;G.beginPath();G.arc(X+37+Math.sin(k/9)*2,Y-6-k/3,2+k/30,0,7);G.fill()}}
  R(X+18,Y+30,12,16,'#6b4426');R(X+6,Y+22,8,7,'#a8d8ef');R(X+34,Y+22,8,7,'#a8d8ef');sign(X+24,Y+20,ic);procUI(o,X+24,Y+4,t)}
const procBusy=o=>!!o.busy;
function procUI(o,x,y,t){const b=BUILD[o.type].proc;if(o.out>0)bubble(x,y,b.out,o.out,t);else if(o.busy)bar(x-12,y-6,24,o.t/b.secs,'#ffd54f');else sleepZ(x,y,t)}
function readyBubble(o,x,y,t){if(o.stock>0)bubble(x,y,BUILD[o.type].item,o.stock,t)}

/* placa de madeira fincada no campo vazio: mostra a planta que será replantada */
function seedMarker(k,x,y,t){const C0=CROPS[k];if(!C0)return;const sw=Math.round(Math.sin(t/900)*.4);
  R(x-1,y,2,9,'#6b4426');R(x,y,1,9,'#5d4434');R(x-3,y+8,6,1,'rgba(0,0,0,.25)');          // estaca + sombra
  R(x-7,y-11,14,12,'#5d4434');R(x-6,y-10,12,10,'#c19a68');R(x-6,y-10,12,1,'#d9b88a');R(x-6,y-6,12,1,'#b08858');  // tábua
  R(x-6,y-1,12,1,'#a07a4e');R(x-5,y-9,1,1,'#7a5c3c');R(x+4,y-9,1,1,'#7a5c3c');          // pregos
  plantSprite(k,3,x-3+sw,y-7,C0,0)}
/* ---------- plantas ---------- */
function plantSprite(k,st,x,y,C0,i){const leaf='#4e8f34',lf2='#6fb34a';
  if(st===0){R(x+2,y+3,2,2,'#7cc04f');return}
  if(st===1){R(x+2,y+1,2,4,leaf);R(x,y+2,2,1,lf2);R(x+4,y+1,2,1,lf2);return}
  if(k==='trigo'){for(let j=0;j<3;j++){R(x+j*2,y-1+(j%2),1,6,'#c9a43a');if(st===3)R(x+j*2-.5,y-2+(j%2),2,3,'#e8c95a')}return}
  if(k==='milho'){R(x+2,y-3,2,8,leaf);R(x,y,2,1,lf2);R(x+4,y-1,2,1,lf2);if(st===3){R(x+3,y-2,2,4,'#f2d43c');R(x+3,y-3,1,1,'#6aa84f')}return}
  if(k==='girassol'){R(x+2,y-3,1,8,leaf);R(x+3,y+1,2,1,lf2);if(st===3){R(x,y-6,6,5,'#ffd23c');R(x+2,y-5,2,3,'#6b4426')}else R(x+1,y-4,3,2,lf2);return}
  if(k==='abobora'||k==='melancia'){R(x,y+2,6,2,leaf);R(x+1,y+1,2,1,lf2);if(st===3){R(x,y-1,6,5,C0.c[0]);R(x+1,y-1,4,1,'#ffffff30');if(k==='melancia'){R(x+1,y,1,3,'#2a6b2e');R(x+4,y,1,3,'#2a6b2e')}else R(x+2,y-2,2,1,'#5d8f2f')}return}
  R(x+2,y-1,2,6,leaf);R(x,y+1,2,2,lf2);R(x+4,y,2,2,lf2);if(st===3){R(x,y-1,2,2,C0.c[0]);R(x+4,y+2,2,2,C0.c[0]);R(x+2,y-2,2,2,C0.c[0])}}

/* ---------- animais ---------- */
function animalsOf(o,t,X,Y){const b=BUILD[o.type],an=o.animals||[];const W=b.w*TILE,H=b.h*TILE;
  an.forEach((a,i)=>{const ph=o.id*3+i*2.1,ax=X+6+((Math.sin(t/2600+ph)*.5+.5)*(W-22)),ay=Y+H+3+((Math.cos(t/3300+ph)*.5+.5)*10),face=Math.cos(t/2600+ph)>0?1:-1;
    animalSprite(a.k,ax,ay,t+i*400,face)});
  const ready=an.reduce((s,a)=>s+a.stock,0);if(ready)bubble(X+W/2,Y+6,ANIMALS[an.find(a=>a.stock).k].item,ready,t)}
function animalSprite(k,x,y,t,face){const b=Math.sin(t/180)>0.6?1:0;G.save();if(face<0){G.translate(Math.round(x)*2+12,0);G.scale(-1,1)}
  shadow(x+6,y+8,10);
  if(k==='galinha'||k==='pato'){const body=k==='pato'?'#f4f4f4':'#fbf7ee';R(x+2,y+2-b,7,5,body);R(x+7,y-1-b,4,4,body);R(x+11,y+1-b,2,1,k==='pato'?'#f2a23a':'#e2a23a');R(x+9,y-b,1,1,'#222');if(k==='galinha')R(x+8,y-2-b,2,1,'#d9423a');else R(x+7,y-1-b,4,1,'#3a8a4a');R(x+3,y+7,1,2,'#e2a23a');R(x+6,y+7,1,2,'#e2a23a');R(x+1,y+2-b,2,2,body)}
  else if(k==='vaca'){R(x,y,14,7,'#f4f1ea');R(x+2,y+1,4,3,'#2b2b2b');R(x+8,y+3,3,3,'#2b2b2b');R(x+12,y-3,5,5,'#f4f1ea');R(x+15,y,2,2,'#e8a8a0');R(x+13,y-4,1,1,'#ccc');R(x+14,y-2,1,1,'#222');R(x+1,y+7,2,3,'#ddd');R(x+11,y+7,2,3,'#ddd');R(x+5,y+7,2,2,'#e8a8a0')}
  else if(k==='cabra'){R(x+1,y,11,6,'#e9e2d0');R(x+10,y-4,4,5,'#e9e2d0');R(x+10,y-6,1,2,'#8a7a5a');R(x+13,y-6,1,2,'#8a7a5a');R(x+12,y+1,1,2,'#d8d0bc');R(x+12,y-3,1,1,'#222');R(x+2,y+6,1,3,'#bbb');R(x+10,y+6,1,3,'#bbb')}
  else if(k==='ovelha'){R(x,y,13,7,'#f7f5f0');R(x+1,y-1,11,2,'#f7f5f0');for(let i=0;i<4;i++)R(x+1+i*3,y-2,2,1,'#ece8df');R(x+11,y-1,4,5,'#3a3a3a');R(x+13,y,1,1,'#fff');R(x+2,y+7,2,2,'#3a3a3a');R(x+9,y+7,2,2,'#3a3a3a')}
  else if(k==='porco'){R(x,y,13,7,'#f2a8b0');R(x+11,y-1,5,6,'#f2a8b0');R(x+15,y+1,2,3,'#e48a96');R(x+13,y,1,1,'#222');R(x+12,y-2,2,2,'#e48a96');R(x-1,y+1,2,1,'#e48a96');R(x+2,y+7,2,2,'#e48a96');R(x+9,y+7,2,2,'#e48a96')}
  G.restore()}

/* ---------- pessoas ---------- */
const PEOPLE={farmer:{shirt:'#4a7fb5',pants:'#3a5f8f',hat:'#c99a4b',skin:'#f2c9a0'},lavrador:{shirt:'#6aa84f',pants:'#5d4434',hat:'#e2c26a',skin:'#d9a37a'},
  tratador:{shirt:'#e88a2a',pants:'#3a5f8f',hat:null,hair:'#3a2a1a',skin:'#f2c9a0'},vendedor:{shirt:'#8a5cd0',pants:'#2b2b2b',hat:null,hair:'#a0522d',skin:'#c68a5a'},artesao:{shirt:'#ffffff',pants:'#5b6670',hat:'#ffffff',skin:'#f2c9a0'}};
function person(look,x,y,t,walking,face,mood){const p=PEOPLE[look]||PEOPLE.farmer;x=Math.round(x);y=Math.round(y);let jy=0;if(mood==='happy')jy=-Math.abs(Math.sin(t/120))*5;y+=jy;
  const st=walking&&Math.floor(t/160)%2;shadow(x+4.5,y+16-jy,9);
  R(x+1,y+10,3,4+(st?0:1),p.pants);R(x+5,y+10,3,4+(st?1:0),p.pants);R(x+1,y+5,7,6,p.shirt);R(x,y+6,1,4,p.skin);R(x+8,y+6,1,4,p.skin);
  R(x+2,y,5,5,p.skin);R(face>0?x+5:x+3,y+2,1,1,'#2b2b2b');
  if(p.hat){R(x,y-1,9,2,p.hat);R(x+2,y-3,5,2,p.hat)}else{R(x+2,y-1,5,2,p.hair);R(face>0?x+2:x+6,y,1,3,p.hair)}
  if(mood==='sad'){R(x+10,y-4,2,3,'#7fc4ff');G.fillStyle='#fff';G.font='bold 8px monospace';G.fillText('?',x+10,y-6)}}
