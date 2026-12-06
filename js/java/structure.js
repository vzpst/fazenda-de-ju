/* Estrutura do programa: encontra classes, atributos, métodos e construtores.
   Usado pelo analisador (erros de POO) e pelo transpilador (geração de classes JS). */
let USER_CLASSES=new Set();
const BUILTIN_CLS=new Set(['ArrayList','List','Random','Integer','Double','Character','Boolean','Long','Float','Object','String','Scanner']);
const MODS=new Set(['public','private','protected','static','final','abstract']);
const OBJ_METHODS=new Set(['toString','equals','hashCode','getClass']);
function isType(v){return TYPES.has(v)||USER_CLASSES.has(v)||BUILTIN_CLS.has(v)}

/* índice logo depois de um tipo (pula <Generics> e []); -1 se não for tipo válido */
function typeEnd(toks,i){let j=i+1;
  if(toks[j]?.v==='<'){let d=0;
    for(;j<toks.length;j++){const x=toks[j],v=x.v;
      if(v==='<')d++;else if(v==='>'){d--;if(!d){j++;break}}
      else if(!(x.t==='id'||v===','||v==='?'||v==='['||v===']'||v==='extends'))return -1}}
  while(toks[j]?.v==='['&&toks[j+1]?.v===']')j+=2;
  return j}
function matchClose(toks,i){const o=toks[i].v,c=o==='('?')':o==='{'?'}':']';let d=0;
  for(let k=i;k<toks.length;k++){if(toks[k].t!=='op')continue;if(toks[k].v===o)d++;else if(toks[k].v===c){d--;if(!d)return k}}return toks.length-1}
function argCount(toks,k){const e=matchClose(toks,k);if(e===k+1)return 0;let n=1,d=0;
  for(let q=k+1;q<e;q++){const x=toks[q];if(x.t!=='op')continue;if('([{'.includes(x.v))d++;else if(')]}'.includes(x.v))d--;else if(x.v===','&&!d)n++}return n}
function parseParams(toks,a,b){const ps=[];let k=a+1;
  while(k<b){if(toks[k].v==='final')k++;const te=typeEnd(toks,k);if(te<0||toks[te]?.t!=='id')return ps;
    ps.push({type:toks[k].v,name:toks[te].v,idx:te});k=te+1;if(toks[k]?.v===',')k++;else break}
  return ps}

function parseStructure(toks){
  USER_CLASSES=new Set();const classes=new Map(),errors=[];
  toks.forEach((t,i)=>{if(t.t==='kw'&&(t.v==='class'||t.v==='interface')&&toks[i+1]?.t==='id')USER_CLASSES.add(toks[i+1].v)});
  for(let i=0;i<toks.length;i++){const t=toks[i];
    if(!(t.t==='kw'&&(t.v==='class'||t.v==='interface')))continue;
    const nm=toks[i+1];if(nm?.t!=='id')continue;
    const mods=[];for(let k=i-1;k>=0&&MODS.has(toks[k].v);k--)mods.push(toks[k].v);
    const C={name:nm.v,line:nm.line,idx:i+1,iface:t.v==='interface',abstract:mods.includes('abstract')||t.v==='interface',ext:null,impl:[],fields:[],methods:[],ctors:[]};
    let k=i+2;if(toks[k]?.v==='<')k=typeEnd(toks,i+1);
    if(toks[k]?.v==='extends'){C.ext=toks[k+1]?.v;C.extLine=toks[k+1]?.line;k+=2;if(C.iface){C.impl.push(C.ext);C.ext=null;while(toks[k]?.v===','){C.impl.push(toks[k+1]?.v);k+=2}}}
    if(toks[k]?.v==='implements'){k++;while(toks[k]?.t==='id'){C.impl.push(toks[k].v);k++;if(toks[k]?.v===',')k++;else break}}
    if(toks[k]?.v!=='{')continue;
    C.open=k;C.close=matchClose(toks,k);
    parseMembers(toks,C,errors);
    classes.set(C.name,C);i=C.close;
  }
  return{classes,errors};
}
function parseMembers(toks,C,errors){
  let k=C.open+1;const end=C.close;
  while(k<end){
    if(toks[k].v===';'){k++;continue}
    if(toks[k].v==='@'){k+=2;if(toks[k]?.v==='(')k=matchClose(toks,k)+1;continue}
    const mods=new Set();while(k<end&&MODS.has(toks[k].v)){mods.add(toks[k].v);k++}
    const s=toks[k];if(!s||k>=end)break;
    if(s.v==='{'){k=matchClose(toks,k)+1;continue}
    if(s.t==='kw'&&(s.v==='class'||s.v==='interface')){errors.push({line:s.line,kind:'nested'});let q=k;while(q<end&&toks[q].v!=='{')q++;k=matchClose(toks,q)+1;continue}
    if(s.v===C.name&&toks[k+1]?.v==='('){
      const pc=matchClose(toks,k+1),ps=parseParams(toks,k+1,pc),bo=pc+1;
      if(toks[bo]?.v!=='{'){k=bo+1;continue}
      const bc=matchClose(toks,bo);C.ctors.push({params:ps,open:bo,close:bc,line:s.line,priv:mods.has('private'),idx:k});k=bc+1;continue}
    if(s.t==='id'&&toks[k+1]?.v==='('){
      errors.push({line:s.line,kind:'noret',name:s.v,cls:C.name});
      const pc=matchClose(toks,k+1),bo=pc+1;
      const m={name:s.v,ret:'void',params:parseParams(toks,k+1,pc),static:mods.has('static'),priv:mods.has('private'),abstract:false,line:s.line,idx:k};
      if(toks[bo]?.v==='{'){m.open=bo;m.close=matchClose(toks,bo);k=m.close+1}else k=bo+1;
      C.methods.push(m);continue}
    let te;
    if(s.v==='void')te=k+1;else{if(s.t!=='id'){k++;continue}te=typeEnd(toks,k);if(te<0){k++;continue}}
    const nm=toks[te];if(nm?.t!=='id'){k=te+1;continue}
    if(toks[te+1]?.v==='('){
      const pc=matchClose(toks,te+1);
      const m={name:nm.v,ret:s.v,params:parseParams(toks,te+1,pc),static:mods.has('static'),priv:mods.has('private'),abstract:mods.has('abstract')||C.iface,line:nm.line,idx:te,retIdx:k};
      const bo=pc+1;if(toks[bo]?.v==='{'){m.open=bo;m.close=matchClose(toks,bo);m.abstract=false;k=m.close+1}else k=bo+1;
      C.methods.push(m);continue}
    let j=te;
    while(true){
      const f={name:toks[j].v,type:s.v,static:mods.has('static'),priv:mods.has('private'),final:mods.has('final'),line:toks[j].line,idx:j};
      let q=j+1;
      if(toks[q]?.v==='='){f.i0=q+1;let d=0;for(q=q+1;q<end;q++){const x=toks[q];if(x.t==='op'){if('([{'.includes(x.v))d++;else if(')]}'.includes(x.v))d--;else if(!d&&(x.v===','||x.v===';'))break}}f.i1=q}
      C.fields.push(f);
      if(toks[q]?.v===','&&toks[q+1]?.t==='id'){j=q+1;continue}
      k=q+1;break}
  }
}
function classChain(ST,name){const out=[],seen=new Set();let c=ST.classes.get(name);while(c&&!seen.has(c.name)){seen.add(c.name);out.push(c);c=ST.classes.get(c.ext)}return out}
function findField(ST,cls,name){for(const c of classChain(ST,cls)){const f=c.fields.find(x=>x.name===name);if(f)return{f,owner:c.name}}return null}
function findMethods(ST,cls,name){const r=[];for(const c of classChain(ST,cls)){c.methods.filter(m=>m.name===name).forEach(m=>r.push({m,owner:c.name}));
  for(const iname of c.impl||[]){const I=ST.classes.get(iname);if(I)I.methods.filter(m=>m.name===name).forEach(m=>r.push({m,owner:I.name}))}}return r}
function enclosing(ST,i){for(const c of ST.classes.values())if(i>c.open&&i<c.close){
  const m=c.methods.find(m=>m.open!==undefined&&i>m.open&&i<m.close)||c.ctors.map(x=>({...x,name:c.name,ctor:true,static:false})).find(m=>i>m.open&&i<m.close);
  const f=!m&&c.fields.find(f=>f.i0!==undefined&&i>=f.i0&&i<f.i1);
  return{cls:c,m,field:f}}return{}}
