/* Contas locais: nickname + senha.
   - A senha NUNCA é guardada: guardamos sal + SHA-256 iterado (3000x) da senha.
   - O progresso fica no navegador (localStorage) em "fj.save.<nick>".
   - Para levar o progresso para outro computador: Exportar / Importar arquivo. */
const ACC_KEY='fj.accounts',SESSION_KEY='fj.session';
const accounts=()=>{try{return JSON.parse(localStorage.getItem(ACC_KEY)||'{}')}catch{return{}}};
const hashPw=(salt,pw)=>{let h=salt+':'+pw;for(let i=0;i<3000;i++)h=sha256(salt+h);return h};
const newSalt=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');

function openAuth(tab){const accs=accounts(),known=Object.values(accs).map(a=>a.nick);
  $('#authBox').innerHTML=`<div class="alogo">🌾☕</div><h2>Fazenda Java</h2><div class="sub">Aprenda lógica e POO cultivando sua fazenda.</div>
  <div class="atabs"><button class="${tab!=='new'?'on':''}" onclick="openAuth('in')">Entrar</button><button class="${tab==='new'?'on':''}" onclick="openAuth('new')">Criar conta</button></div>
  <form onsubmit="event.preventDefault();${tab==='new'?'doRegister()':'doLogin()'}">
    <label>Nickname<input id="aNick" maxlength="16" autocomplete="username" spellcheck="false" ${known.length&&tab!=='new'?'list="aKnown"':''} placeholder="ex.: ju_dev" required></label>
    ${known.length?`<datalist id="aKnown">${known.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`:''}
    <label>Senha<input id="aPw" type="password" maxlength="64" autocomplete="${tab==='new'?'new-password':'current-password'}" required></label>
    ${tab==='new'?'<label>Repita a senha<input id="aPw2" type="password" maxlength="64" autocomplete="new-password" required></label>':''}
    <label class="chk"><input type="checkbox" id="aKeep" checked> Manter conectado neste navegador</label>
    <div id="aErr" class="aerr"></div>
    <button class="pbtn go big" type="submit">${tab==='new'?'🌱 Criar e começar':'▶ Entrar'}</button>
  </form>
  <button class="pbtn ghost" onclick="startGuest()">Jogar como convidado</button>
  <p class="anote">🔒 Sua conta fica salva <b>neste navegador</b>. Para jogar em outro computador use <b>Exportar progresso</b> (menu 👤) e importe lá.</p>`;
  $('#mAuth').classList.add('on');setTimeout(()=>$('#aNick')?.focus(),50)}
function aErr(m){$('#aErr').textContent=m;$('#authBox').classList.remove('shake');void $('#authBox').offsetWidth;$('#authBox').classList.add('shake')}
function doRegister(){const nick=$('#aNick').value.trim(),pw=$('#aPw').value,pw2=$('#aPw2').value;
  if(!/^[A-Za-z0-9_.-]{3,16}$/.test(nick))return aErr('O nickname precisa de 3 a 16 caracteres (letras, números, _ . -).');
  if(pw.length<4)return aErr('A senha precisa ter pelo menos 4 caracteres.');
  if(pw!==pw2)return aErr('As senhas não conferem.');
  const accs=accounts(),key=nick.toLowerCase();if(accs[key])return aErr('Esse nickname já existe neste navegador. Escolha outro ou entre.');
  const salt=newSalt();accs[key]={nick,salt,hash:hashPw(salt,pw),created:Date.now()};localStorage.setItem(ACC_KEY,JSON.stringify(accs));
  /* primeira conta herda o progresso de convidado / versão antiga, se houver */
  const guest=readSave('fj.save.__convidado')||readSave(LEGACY_SAVE);
  enterAccount(nick,guest&&confirm('Encontrei um progresso salvo sem conta neste navegador. Quer levar ele para a conta "'+nick+'"?')?guest:null,$('#aKeep').checked,true)}
function doLogin(){const nick=$('#aNick').value.trim(),pw=$('#aPw').value,a=accounts()[nick.toLowerCase()];
  if(!a)return aErr('Não encontrei esse nickname neste navegador. Confira a escrita ou crie uma conta.');
  if(hashPw(a.salt,pw)!==a.hash)return aErr('Senha incorreta.');
  enterAccount(a.nick,readSave('fj.save.'+a.nick.toLowerCase()),$('#aKeep').checked)}
function startGuest(){enterAccount(null,readSave('fj.save.__convidado')||readSave(LEGACY_SAVE),false)}
function enterAccount(nick,raw,keep,fresh){ACCOUNT=nick;
  if(keep&&nick)localStorage.setItem(SESSION_KEY,nick);else localStorage.removeItem(SESSION_KEY);
  $('#mAuth').classList.remove('on');bootGame(raw,fresh)}
function logout(){save();localStorage.removeItem(SESSION_KEY);location.reload()}
function tryAutoLogin(){const nick=localStorage.getItem(SESSION_KEY);const a=nick&&accounts()[nick.toLowerCase()];
  if(a){ACCOUNT=a.nick;bootGame(readSave(saveKey()));return true}return false}

/* ---------- menu da conta ---------- */
function openAccount(){const f=S.farm,secs=Math.round((Date.now()-S.created)/1000);
  $('#accBox').innerHTML=`<button class="pbtn mclose" onclick="closeM('mAcc')">✕</button><h3>👤 ${ACCOUNT?esc(ACCOUNT):'Convidado'}</h3>
  <div class="sub">${ACCOUNT?'Progresso salvo automaticamente neste navegador.':'Você está sem conta: o progresso fica neste navegador, mas sem senha. Crie uma conta para protegê-lo.'}</div>
  <div class="stats"><div><b>${level()}</b><span>nível</span></div><div><b>${doneCount()}/${C.length}</b><span>missões</span></div><div><b>${S.trained||0}</b><span>treinos</span></div><div><b>${fmtN(f.stats.earned)}</b><span>🪙 ganhos</span></div><div><b>${f.day}</b><span>dias</span></div></div>
  <div class="sec">TRANSFERIR PROGRESSO</div>
  <p class="sub">Para continuar em outro computador/celular: exporte aqui, abra o site lá, entre (ou crie a mesma conta) e importe o arquivo.</p>
  <div class="row"><button class="pbtn" onclick="exportSave()">⬇ Exportar progresso</button><label class="pbtn">⬆ Importar progresso<input type="file" accept=".json,application/json" hidden onchange="importSave(this.files[0])"></label></div>
  <div class="sec">SESSÃO</div>
  <div class="row">${ACCOUNT?'':'<button class="pbtn go" onclick="closeM(\'mAcc\');save();openAuth(\'new\')">🌱 Criar conta</button>'}<button class="pbtn" onclick="logout()">🚪 ${ACCOUNT?'Sair da conta':'Trocar de conta'}</button></div>`;
  $('#mAcc').classList.add('on')}
function exportSave(){save();const blob=new Blob([JSON.stringify({app:'fazenda-java',v:2,nick:ACCOUNT,exported:new Date().toISOString(),save:S})],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`fazenda-java-${ACCOUNT||'convidado'}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('⬇ Arquivo de progresso baixado!')}
function importSave(file){if(!file)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(j.app!=='fazenda-java'||!j.save)throw 0;
    if(!confirm(`Substituir o progresso atual por este arquivo${j.nick?' (conta '+j.nick+')':''}, com ${Object.keys(j.save.done||{}).length} missões feitas?`))return;
    loadState(j.save);save();location.reload()}catch{alert('Arquivo inválido. Use um arquivo exportado pela Fazenda Java.')}};r.readAsText(file)}
