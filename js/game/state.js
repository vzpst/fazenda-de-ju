/* Estado do jogador (progresso de estudo + fazenda) e salvamento por conta. */
const LEGACY_SAVE='fazendaJava.v1';
function defaultState(){return{v:2,xp:0,gold:80,done:{},cur:0,codes:{},inv:{lupa:2,perg:2},hints:{},fails:{},sol:{},trained:0,farm:null,look:null,house:null,created:Date.now(),last:Date.now()}}
let S=defaultState();
let ACCOUNT=null;            // nickname logado (null = convidado)
const saveKey=()=>ACCOUNT?'fj.save.'+ACCOUNT.toLowerCase():'fj.save.__convidado';
function save(){S.last=Date.now();try{localStorage.setItem(saveKey(),JSON.stringify(S))}catch(e){console.warn('save falhou',e)}}
function loadState(raw){
  S=Object.assign(defaultState(),raw||{});
  S.inv=Object.assign({lupa:0,perg:0},S.inv);
  if(!S.farm||!S.farm.objs)S.farm=newFarm();
  if(!Array.isArray(S.farm.pets))S.farm.pets=[];S.farm.pets=S.farm.pets.filter(p=>p&&PETS[p.k]);
  /* aparência: valida e, na 1ª vez com a casa nova, arruma os arredores (só em espaços livres) */
  const firstHouse=!S.house;S.look=cleanLook(S.look);S.house=cleanHouse(S.house);if(firstHouse&&raw&&raw.farm)tidyYard(S.farm);
  /* saves antigos (v1) tinham "owned": vira moedas de compensação */
  if(S.owned){const bonus=Object.values(S.owned).reduce((a,b)=>a+b,0)*40;S.gold+=bonus;delete S.owned}
  S.v=2}
function readSave(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}

const doneCount=()=>C.filter(c=>S.done[c.id]).length;
const level=()=>1+Math.floor(S.xp/100);
function hud(){const l=level();$('#hLvl').textContent='NV '+l;const x=S.xp%100;$('#hXp').style.width=x+'%';$('#hXpT').textContent=x+'/100';
  $('#hGold').textContent=fmtN(S.gold);$('#hNick').textContent=ACCOUNT?'👤 '+ACCOUNT:'👤 Convidado';
  const f=S.farm;if(f){const h=Math.floor(f.time/DAY_SECS*24+6)%24,m=Math.floor((f.time/DAY_SECS*24*60)%60/10)*10;
    $('#hDay').textContent=`${f.rain?'🌧':h>=6&&h<18?'☀️':'🌙'} Dia ${f.day} · ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`}
  if(CUR&&$('#bLupa')){$('#bLupa').textContent='🔍 Lupa ('+(S.inv.lupa||0)+')';$('#bPerg').textContent='📜 Pergaminho ('+(S.inv.perg||0)+')'}}
function toast(m){const t=$('#toast');const d=document.createElement('div');d.className='tmsg';d.innerHTML=m;t.appendChild(d);
  setTimeout(()=>d.classList.add('on'),10);setTimeout(()=>{d.classList.remove('on');setTimeout(()=>d.remove(),400)},3200);
  while(t.children.length>4)t.firstChild.remove()}
