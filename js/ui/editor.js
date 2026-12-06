/* Editor de código: realce de sintaxe, numeração, auto-indentação. */
/* ---------- editor ---------- */
const ta=$('#ta'),hlEl=$('#hl'),gut=$('#gutter');
const HL_RE=/(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?)|('(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?[fFdDlL]?\b)|([\p{L}_$][\p{L}\p{N}_$]*)|([\s\S])/gu;
function highlight(code){let h='',m;HL_RE.lastIndex=0;
  while((m=HL_RE.exec(code))){const[x,c,s,ch,n,w]=m;let cls=null;
    if(c)cls='c';else if(s||ch)cls='s';else if(n)cls='n';else if(w){if(KW.has(w)||TYPES.has(w)&&/^[a-z]/.test(w))cls='k';else if(/^[A-Z]/.test(w))cls='t';else if(code[HL_RE.lastIndex]==='(')cls='m'}
    h+=cls?x.split('\n').map(p=>`<i class="${cls}">${esc(p)}</i>`).join('\n'):esc(x)}
  return h.split('\n').map((l,i)=>`<span class="ln${i+1===errLine?' err':''}">${l||' '}</span>`).join('')}
function render(){const v=ta.value;hlEl.innerHTML=highlight(v+'\n');const n=v.split('\n').length;gut.textContent=Array.from({length:n},(_,i)=>i+1).join('\n');sync()}
function sync(){hlEl.scrollTop=ta.scrollTop;hlEl.scrollLeft=ta.scrollLeft;gut.scrollTop=ta.scrollTop}
let saveT;
ta.addEventListener('input',e=>{if(errLine){errLine=0}render();if(acBusy)acClose();else if(e.inputType&&e.inputType.startsWith('insert'))acUpdate();else if(e.inputType==='deleteContentBackward'&&acItems.length)acUpdate();clearTimeout(saveT);saveT=setTimeout(()=>{if(!CUR.train){S.codes[CUR.id]=ta.value;save()}},400)});
ta.addEventListener('scroll',sync);
function ins(t){if(!document.execCommand('insertText',false,t)){ta.setRangeText(t,ta.selectionStart,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input'))}}
ta.addEventListener('keydown',e=>{
  if(acItems.length){
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();acSel=(acSel+(e.key==='ArrowDown'?1:-1)+acItems.length)%acItems.length;acDraw();return}
    if((e.key==='Enter'&&!e.ctrlKey)||e.key==='Tab'){e.preventDefault();acAccept(acSel);return}
    if(e.key==='Escape'){e.preventDefault();acClose();return}
  }
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();runAll();return}
  const PR={'(':')','[':']','"':'"',"'":"'"};const p0=ta.selectionStart,v0=ta.value,nx0=v0[p0];
  if((e.key===')'||e.key===']'||e.key==='"'||e.key==="'")&&nx0===e.key&&ta.selectionStart===ta.selectionEnd){e.preventDefault();ta.selectionStart=ta.selectionEnd=p0+1;return}
  if(PR[e.key]&&!e.ctrlKey&&ta.selectionStart===ta.selectionEnd&&(!nx0||/[\s)\];,]/.test(nx0))&&!((e.key==='"'||e.key==="'")&&/[\w"']/.test(v0[p0-1]||''))){e.preventDefault();ins(e.key+PR[e.key]);ta.selectionStart=ta.selectionEnd=p0+1;return}
  if(e.key==='Backspace'&&ta.selectionStart===ta.selectionEnd&&PR[v0[p0-1]]&&PR[v0[p0-1]]===nx0){e.preventDefault();ta.selectionStart=p0-1;ta.selectionEnd=p0+1;ins('');return}
  if(e.key==='Enter'&&!e.shiftKey){const ls=v0.lastIndexOf('\n',p0-1)+1;const ind=v0.slice(ls).match(/^ */)[0];
    if(v0.slice(ls,p0).trimEnd().endsWith('{')&&v0[p0]!=='}'&&(v0.match(/\{/g)||[]).length>(v0.match(/\}/g)||[]).length){e.preventDefault();ins('\n'+ind+'    \n'+ind+'}');ta.selectionStart=ta.selectionEnd=p0+1+ind.length+4;return}}
  if(e.key==='Tab'){e.preventDefault();ins('    ');return}
  if(e.key==='Enter'){e.preventDefault();const v=ta.value,p=ta.selectionStart;const ls=v.lastIndexOf('\n',p-1)+1;const ind=v.slice(ls).match(/^ */)[0];
    const before=v.slice(ls,p).trimEnd();const open=before.endsWith('{');
    if(open&&v[p]==='}'){ins('\n'+ind+'    \n'+ind);ta.selectionStart=ta.selectionEnd=ta.selectionStart-ind.length-1}else ins('\n'+ind+(open?'    ':''));return}
  if(e.key==='}'){const v=ta.value,p=ta.selectionStart;const ls=v.lastIndexOf('\n',p-1)+1;const pre=v.slice(ls,p);if(/^ {4,}$/.test(pre)){e.preventDefault();ta.selectionStart=p-4;ins('}')}}
});
function resetCode(){if(!confirm('Voltar o código ao modelo inicial desta missão?'))return;const c=CUR;ta.value=c.starter;delete S.codes[c.id];save();errLine=0;render()}

