/* Janela "🎨 Visual": personaliza o personagem e a casa com PRÉVIA.
   Você mexe numa cópia (rascunho). A fazenda só muda ao clicar em "Aplicar";
   "Cancelar" (ou fechar a janela) descarta o rascunho e nada muda. */
const CUS={tab:'char',look:null,house:null,night:false,raf:0,first:false};

function openCustom(tab,first){CUS.tab=tab||'char';CUS.first=!!first;CUS.look={...S.look};CUS.house={...S.house};CUS.night=nightAlpha()>.25;
  renderCustom();$('#mCustom').classList.add('on');cancelAnimationFrame(CUS.raf);CUS.raf=requestAnimationFrame(cusLoop)}
function closeCustom(){$('#mCustom').classList.remove('on');cancelAnimationFrame(CUS.raf)}
const cusDirty=()=>({char:!sameObj(CUS.look,S.look),house:!sameObj(CUS.house,S.house)});

function renderCustom(){const ch=CUS.tab==='char',d=cusDirty();
  const pend=[d.char&&'personagem',d.house&&'casa'].filter(Boolean);
  let h=`<button class="pbtn mclose" onclick="cusCancel()" title="Fechar sem mudar nada">✕</button><h3>🎨 Personalizar</h3>
  <div class="sub">${CUS.first?'<b>Bem-vindo(a)! Crie seu personagem.</b> Dá para mudar quando quiser no botão <b>🎨 Visual</b> da fazenda. ':''}Experimente à vontade: a prévia mostra como fica, e nada muda no jogo até você clicar em <b>✔ Aplicar</b>.</div>
  <div class="tabs"><button class="${ch?'on':''}" onclick="cusTab('char')">🧑‍🌾 Personagem${d.char?' •':''}</button><button class="${ch?'':'on'}" onclick="cusTab('house')">🏠 Casa${d.house?' •':''}</button></div>
  <div class="cus">
    <div class="cmp ${ch?'char':'house'}">
      <figure><canvas id="pvA"></canvas><figcaption>Como está agora</figcaption></figure>
      <figure class="new"><canvas id="pvB"></canvas><figcaption>${(ch?d.char:d.house)?'✨ Prévia da mudança':'Prévia (igual à atual)'}</figcaption></figure>
      ${ch?'':`<button class="pbtn ghost daynight" onclick="CUS.night=!CUS.night;renderCustom()">${CUS.night?'☀️ Ver de dia':'🌙 Ver à noite'}</button>`}
    </div>
    <div class="copts">${ch?charControls():houseControls()}</div>
  </div>
  <div class="cfoot"><span class="pend">${pend.length?'Mudanças ainda não aplicadas: <b>'+pend.join(' e ')+'</b>':'Nenhuma mudança pendente.'}</span>
    <button class="pbtn ghost" onclick="cusUndo()" ${pend.length?'':'disabled'} title="Voltar o rascunho para a aparência atual">↺ Desfazer</button>
    <button class="pbtn ghost" onclick="cusCancel()">✖ Cancelar</button>
    <button class="pbtn go" onclick="cusApply()" ${pend.length?'':'disabled'}>✔ Aplicar</button></div>`;
  $('#mCustomBox').innerHTML=h}

function swatches(key,list,cur,kind){return `<div class="sw">${list.map(c=>`<button class="${c===cur?'on':''}" style="background:${c}" aria-label="${kind} ${c}" title="${kind}" onclick="cusSet('${key}','${c}')"></button>`).join('')}</div>`}
function choices(key,obj,cur,set='cusSet'){return `<div class="ch">${Object.entries(obj).map(([v,n])=>`<button class="${v===cur?'on':''}" onclick="${set}('${key}','${v}')">${typeof n==='string'?n:n.n}</button>`).join('')}</div>`}
function charControls(){const L=CUS.look,O=LOOK_OPTS;
  return `<div class="cg"><label>${O.body.t}</label>${choices('body',O.body.o,L.body)}<small>Só muda a aparência — nada no jogo depende disso.</small></div>
  <div class="cg"><label>${O.skin.t}</label>${swatches('skin',O.skin.c,L.skin,'tom de pele')}</div>
  <div class="cg"><label>${O.hair.t}</label>${choices('hair',O.hair.o,L.hair)}${swatches('hairC',O.hairC.c,L.hairC,'cor do cabelo')}</div>
  <div class="cg"><label>${O.hat.t}</label>${choices('hat',O.hat.o,L.hat)}${L.hat==='nenhum'?'<small>Sem chapéu: o cabelo aparece inteiro.</small>':swatches('hatC',O.hatC.c,L.hatC,'cor do chapéu')}</div>
  <div class="cg"><label>${O.shirt.t}</label>${swatches('shirt',O.shirt.c,L.shirt,'cor da blusa')}</div>
  <div class="cg"><label>${O.bottom.t}</label>${choices('bottom',O.bottom.o,L.bottom)}${L.bottom==='vestido'?'<small>O vestido usa a cor da blusa.</small>':swatches('bottomC',O.bottomC.c,L.bottomC,'cor da roupa de baixo')}</div>
  <div class="row"><button class="pbtn ghost" onclick="cusRandom()">🎲 Surpresa</button><button class="pbtn ghost" onclick="CUS.look={...(CUS.look.body==='f'?LOOK_DEF_F:LOOK_DEF)};renderCustom()">Visual inicial</button></div>`}
function houseControls(){const H=CUS.house;let h=`<div class="cg"><label>Modelos prontos</label><div class="ch">${HOUSE_PRESETS.map((p,i)=>`<button class="${sameObj(p.h,H)?'on':''}" onclick="CUS.house={...HOUSE_PRESETS[${i}].h};renderCustom()">${p.n}</button>`).join('')}</div></div>`;
  for(const[k,g]of Object.entries(HOUSE_OPTS)){const col=Object.values(g.o)[0].c;
    h+=`<div class="cg"><label>${g.t}</label>${col?`<div class="sw">${Object.entries(g.o).map(([v,o])=>`<button class="${v===H[k]?'on':''}" title="${o.n}" aria-label="${o.n}" style="background:linear-gradient(135deg,${o.c[0]} 50%,${o.c[1]} 50%)" onclick="cusSetH('${k}','${v}')"></button>`).join('')}<span class="swn">${hopt(k,H[k]).n}</span></div>`:choices(k,g.o,H[k],'cusSetH')}</div>`}
  return h+'<small>A casa continua no mesmo lugar e com as mesmas funções (armazém e equipe). Só a aparência muda.</small>'}

function cusTab(t){CUS.tab=t;renderCustom()}
function cusSet(k,v){if(k==='body'&&v!==CUS.look.body){/* sugere um cabelo típico, mas tudo continua liberado */const def=v==='f'?LOOK_DEF_F:LOOK_DEF,other=v==='f'?LOOK_DEF:LOOK_DEF_F;if(CUS.look.hair===other.hair)CUS.look.hair=def.hair}
  CUS.look[k]=v;renderCustom()}
function cusSetH(k,v){CUS.house[k]=v;renderCustom()}
function cusRandom(){const r={};for(const[k,O]of Object.entries(LOOK_OPTS))r[k]=O.o?pick(Object.keys(O.o)):pick(O.c);CUS.look=r;renderCustom()}
function cusUndo(){CUS.look={...S.look};CUS.house={...S.house};renderCustom()}
function cusCancel(){const d=cusDirty();closeCustom();if(d.char||d.house)toast('✖ Mudanças descartadas. Tudo continua como antes.')}
function cusApply(){const d=cusDirty();S.look=cleanLook(CUS.look);S.house=cleanHouse(CUS.house);save();closeCustom();
  toast(`✔ ${[d.char&&'Personagem',d.house&&'Casa'].filter(Boolean).join(' e ')} atualizado${d.char&&d.house?'s':''}! (salvo no seu progresso)`);farm.cheer&&farm.cheer()}

/* ---- prévias animadas (desenhadas com as mesmas funções do jogo) ---- */
function pvDraw(cv,fn,ww,wh){if(!cv)return;const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=window.devicePixelRatio||1;
  const W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const c=cv.getContext('2d'),k=Math.max(1,Math.floor(Math.min(W/ww,H/wh)));c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H);
  const prev=G;G=c;c.setTransform(k,0,0,k,Math.round((W-ww*k)/2),Math.round((H-wh*k)/2));try{fn()}finally{G=prev}}
function grass(w,h,night){R(0,0,w,h,SEA.g);const g=rng(7);for(let i=0;i<w*h/6;i++)R(g()*w,g()*h,1,2,g()<.5?SEA.g2:SEA.g3);if(night){G.fillStyle='rgba(18,22,60,.42)';G.fillRect(0,0,w,h)}}
function sceneChar(L,t){grass(24,26,false);R(3,22,18,2,SEA.g2);const walk=Math.floor(t/2400)%2===1,face=Math.floor(t/4800)%2?-1:1;avatar(L,7,6,t,walk,face,null)}
function sceneHouse(H,L,t,night){const w=104,h=78;grass(w,h,false);
  for(let y=63;y<h;y+=8)for(const x of[45,53])R(x,y,7,7,'#cfc8bc');for(let i=0;i<6;i++){R(6+i*4,64,1,3,'#4e8f34');R(5+i*4,62,3,2,SEA.flower[i%4])}
  drawHouse(H,t,20,16,night);avatar(L,62,56,t,false,-1,null);
  if(night){G.fillStyle='rgba(18,22,60,.42)';G.fillRect(0,0,w,h);G.fillStyle='rgba(255,226,138,.22)';for(const x of[34,70]){G.beginPath();G.arc(x,43,9,0,7);G.fill()}}}
function cusLoop(t){if(!$('#mCustom').classList.contains('on'))return;
  if(CUS.tab==='char'){pvDraw($('#pvA'),()=>sceneChar(S.look,t),24,26);pvDraw($('#pvB'),()=>sceneChar(CUS.look,t),24,26)}
  else{pvDraw($('#pvA'),()=>sceneHouse(S.house,S.look,t,CUS.night),104,78);pvDraw($('#pvB'),()=>sceneHouse(CUS.house,CUS.look,t,CUS.night),104,78)}
  CUS.raf=requestAnimationFrame(cusLoop)}
/* clicar fora da janela = cancelar (o fechamento genérico das janelas também não aplica nada) */
$('#mCustom').addEventListener('click',e=>{if(e.target.id==='mCustom')cusCancel()});
