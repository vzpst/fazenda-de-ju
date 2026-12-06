/* Transpilador: converte o programa Java (com classes, herança, ArrayList...) em JavaScript.
   Cada classe Java vira uma classe JS; construtores viram métodos __ctor_Classe$N e
   "new X(a,b)" vira X.__make$2(a,b). Métodos sobrecarregados ganham sufixo $aridade. */
const JSRES=new Set(['let','function','delete','in','typeof','arguments','eval','yield','await','with','export','undefined','NaN','Infinity','of','async','constructor','prototype','var','name','length']);
const rn=v=>JSRES.has(v)&&!['name','length'].includes(v)?'_$'+v:v;
const DEFV=t=>INT_T.has(t)||t==='double'||t==='float'?'0':t==='boolean'?'false':t==='char'?"'\\u0000'":'null';
const MAPM={__proto__:null,equals:'__eq',equalsIgnoreCase:'__eqi',compareTo:'__cmp',isEmpty:'__isEmpty',contains:'__contains'};
const CAST={__proto__:null,int:'__int',long:'__int',short:'__int',byte:'__int',char:'__chr',double:'',float:''};

function transpile(toks,decls,ST){
  const typeOf={};decls.forEach(d=>{if(!typeOf[d.name])typeOf[d.name]=d.type});
  for(const C of ST.classes.values())C.fields.forEach(f=>{if(!typeOf[f.name])typeOf[f.name]=f.type});
  const ar=new Map();
  for(const C of ST.classes.values())C.methods.forEach(m=>{if(!ar.has(m.name))ar.set(m.name,new Set());ar.get(m.name).add(m.params.length)});
  const mn=(n,k)=>n==='main'?n:(ar.get(n)?.size>1?n+'$'+k:n);
  const order=[],seen=new Set();
  const visit=C=>{if(!C||seen.has(C.name))return;seen.add(C.name);visit(ST.classes.get(C.ext));order.push(C)};
  ST.classes.forEach(visit);
  const localsIn=m=>{const s=new Set(m.params.map(p=>p.name));decls.forEach(d=>{if(!d.field&&d.idx>m.open&&d.idx<m.close)s.add(d.name)});return s};

  function body(a,b,ctx){
    const out=[],B=toks;let cl=B[a]?B[a].line:0;
    const put=(str,t)=>{let pre='';if(t&&t.line>cl){pre='\n';cl=t.line}out.push(pre+' '+str)};
    const isI=t=>t&&((t.t==='num'&&/^\d+[lL]?$/.test(t.v))||(t.t==='id'&&INT_T.has(typeOf[t.v])));
    const res=v=>{if(ctx.locals.has(v))return rn(v);const ff=findField(ST,ctx.C.name,v);if(ff)return ff.f.static?ff.owner+'.'+v:'this.'+v;return rn(v)};
    const brk=[],brc=[],pst=[],closeAt=new Map();let wrapEnd=-1,pr=null,forH=null,injectW=false,tickBrace=false,strAt=-1;
    const DBL=new Set(['double','float','Double','Float']);
    const chainType=(i)=>{let j=i,last={k:'v',n:B[i].v};
      if(B[j+1]?.v==='('){j=matchClose(B,j+1);last={k:'m',n:B[i].v}}
      while(B[j+1]?.v==='['){j=matchClose(B,j+1)}
      while(B[j+1]?.v==='.'&&B[j+2]?.t==='id'){const n=B[j+2].v;j+=2;if(B[j+1]?.v==='('){j=matchClose(B,j+1);last={k:'m',n}}else last={k:'f',n};while(B[j+1]?.v==='['){j=matchClose(B,j+1)}}
      let ty;if(last.k==='v')ty=B[i].v==='this'?null:typeOf[last.n];
      else if(last.k==='f'){const fs=[...ST.classes.values()].flatMap(c=>c.fields.filter(f=>f.name===last.n));ty=fs.length&&fs.every(f=>DBL.has(f.type))?'double':null}
      else{const ms=[...ST.classes.values()].flatMap(c=>c.methods.filter(m=>m.name===last.n));ty=ms.length&&ms.every(m=>DBL.has(m.ret))?'double':(B[i].v==='Math'&&['sqrt','pow','random','floor','ceil','cbrt','hypot','log','exp','toRadians'].includes(last.n)?'double':null)}
      return{e:j,dbl:DBL.has(ty)}};
    for(let i=a;i<b;i++){const t=B[i],v=t.v,nx=B[i+1];
      if(i===wrapEnd){put(')');wrapEnd=-1}
      if(closeAt.has(i)){put(')'.repeat(closeAt.get(i)));closeAt.delete(i)}
      if(strAt>pst.length)strAt=-1;
      if(t.t==='str')strAt=pst.length;else if(t.t==='op'&&(v===';'||v==='{'||v==='}'||(v===','&&pst.length===strAt)))strAt=-1;
      if((t.t==='id'||v==='this')&&B[i-1]?.v!=='.'&&B[i-1]?.v!=='new'&&!(t.t==='id'&&isType(v)&&B[i+1]?.t==='id')){const ch=chainType(i),af=B[ch.e+1]?.v,bf=B[i-1]?.v;
        if(ch.dbl&&!['.','[','++','--','=','+=','-=','*=','/=','*','/','%'].includes(af)&&!['*','/','%','-'].includes(bf)){
          const single=pr&&pst.length===pr.depth&&bf==='('&&af===')';
          const cc=strAt===pst.length&&bf==='+'&&af!=='-';
          const lead=bf!=='+'&&af==='+'&&B[ch.e+2]?.t==='str';
          if(single||cc||lead){put('__D(',t);closeAt.set(ch.e+1,(closeAt.get(ch.e+1)||0)+1)}}}
      if(v==='final'&&t.t==='kw')continue;
      if(t.t==='op'&&v==='@'){i++;continue}
      if(t.t==='kw'&&v==='for'&&nx?.v==='('&&isType(B[i+2]?.v)){const j=typeEnd(B,i+2);
        if(j>0&&B[j]?.t==='id'&&B[j+1]?.v===':'){ctx.locals.add(B[j].v);put('for',t);put('(');pst.push(')');put('let '+rn(B[j].v)+' of');i=j+1;tickBrace=true;continue}}
      if(t.t==='id'&&isType(v)&&!['.','new','<'].includes(B[i-1]?.v)){const j=typeEnd(B,i);
        if(j>0&&B[j]?.t==='id'&&B[j+1]?.v!=='('){ctx.locals.add(B[j].v);put('let',t);i=j-1;continue}}
      if(v==='new'&&nx?.v==='Scanner'){let k=i+2,dd=0;for(;k<B.length;k++){if(B[k].v==='(')dd++;if(B[k].v===')'){dd--;if(!dd)break}}put('__sc',t);i=k;continue}
      if(v==='new'&&nx&&isType(nx.v)&&B[i+2]?.v==='['){
        if(B[i+3]?.v===']'){i+=3;continue}
        put('__arr(',t);brk.push({def:DEFV(nx.v)});i+=2;continue}
      if(v==='new'&&nx?.t==='id'){const j=typeEnd(B,i+1),X=nx.v;
        if(ST.classes.has(X)&&B[j]?.v==='('){put(X+'.__make$'+argCount(B,j),t);i=j-1;continue}
        if(X==='ArrayList'||X==='LinkedList'||X==='List'){put('new __ArrayList',t);i=j-1;continue}
        if(X==='Random'){put('new __Random',t);i=j-1;continue}
        if(X==='Object'){put('new __JObject',t);i=j-1;continue}}
      if(t.t==='op'&&v==='['){brk.push(null);put('[',t);continue}
      if(t.t==='op'&&v===']'){const q=brk.pop();put(q?','+q.def+')':']',t);continue}
      if(v==='System'&&nx?.v==='.'&&B[i+2]?.v==='out'&&B[i+3]?.v==='.'){const m=B[i+4].v;put('__'+m,t);i+=4;if(m==='println'||m==='print')pr={depth:pst.length+1,str:false};continue}
      if(v==='String'&&nx?.v==='.'){put('__Str',t);continue}
      if(t.t==='op'&&v==='('&&nx&&isType(nx.v)&&!(nx.v in CAST)&&B[i+2]?.v===')'&&B[i+3]&&(B[i+3].t==='id'||B[i+3].v==='('||B[i+3].v==='this')){i+=2;continue}
      if(t.t==='op'&&v==='('&&nx&&nx.v in CAST&&B[i+2]?.v===')'){const fn=CAST[nx.v],n=B[i+3];
        if(fn&&n&&(n.t==='id'||n.t==='num')&&!['(','.','['].includes(B[i+4]?.v)){put(fn+'('+(n.t==='id'?res(n.v):n.v.replace(/[lLfFdD]$/,''))+')',t);i+=3}else{put(fn,t);i+=2}continue}
      if(v==='.'&&nx?.v==='length'&&B[i+2]?.v==='('&&B[i+3]?.v===')'){put('.length',t);i+=3;continue}
      if(v==='.'&&nx&&MAPM[nx.v]&&B[i+2]?.v==='('){put('.'+MAPM[nx.v],t);i++;continue}
      if(v==='.'&&nx?.t==='id'&&B[i+2]?.v==='('&&ar.has(nx.v)){put('.'+mn(nx.v,argCount(B,i+2)),t);i++;continue}
      if(t.t==='id'&&nx?.v==='('&&B[i-1]?.v!=='.'&&B[i-1]?.v!=='new'){const ms=findMethods(ST,ctx.C.name,v);
        if(ms.length){const n=argCount(B,i+1);const m=ms.find(x=>x.m.params.length===n)||ms[0];put((m.m.static?m.owner:'this')+'.'+mn(v,n),t);continue}}
      if(t.t==='num'){put(v.replace(/[lLfFdD]$/,''),t);continue}
      if(t.t==='op'&&v==='/'&&isI(B[i-1])&&isI(nx)&&!['(','.','['].includes(B[i+2]?.v)&&!['*','/','%','.'].includes(B[i-2]?.v)&&!(B[i-2]?.v===')'&&['double','float'].includes(B[i-3]?.v))){
        const p=out.pop();out.push(p.replace(/(\S+)$/,'__idiv($1,')+' '+(nx.t==='id'?res(nx.v):nx.v.replace(/[lL]$/,''))+')');i++;continue}
      if(t.t==='op'&&v==='='&&B[i-1]?.t==='id'&&INT_T.has(typeOf[B[i-1].v])){let k=i+1,dd=0,dv=false;
        for(;k<b;k++){const w=B[k];if(w.t==='op'){if('([{'.includes(w.v))dd++;else if(')]}'.includes(w.v)){if(!dd)break;dd--}else if(!dd&&(w.v===';'||w.v===','))break;if(w.v==='/')dv=true}}
        if(dv){put('= __int(',t);wrapEnd=k;continue}}
      if(t.t==='op'&&v==='{'){if(B[i-1]?.v==='='||B[i-1]?.v===']'){brc.push('a');put('__arrL([',t)}else{brc.push('b');put(tickBrace?'{ __t();':'{',t);tickBrace=false}continue}
      if(t.t==='op'&&v==='}'){put(brc.pop()==='a'?'])':'}',t);continue}
      if(t.t==='kw'&&v==='while'){injectW=true;put('while',t);continue}
      if(t.t==='kw'&&v==='for'){forH={depth:pst.length+1,semis:0,open:false};put('for',t);continue}
      if(t.t==='op'&&v==='('){pst.push(injectW?'))':')');if(injectW){injectW=false;put('( __t() && (',t)}else put('(',t);continue}
      if(t.t==='op'&&v===')'){const c=pst.pop()||')';if(pr&&pst.length<pr.depth)pr=null;if(forH&&pst.length<forH.depth)forH=null;put(c,t);continue}
      if(t.t==='op'&&v===';'&&forH&&pst.length===forH.depth){forH.semis++;
        if(forH.semis===1){if(nx?.v===';')put('; __t()',t);else{put('; __t() && (',t);forH.open=true}}else put(forH.open?') ;':';',t);continue}
      if(t.t==='id'&&B[i-1]?.v!=='.'){put(res(v),t);continue}
      put(v,t)}
    if(wrapEnd>=b)put(')');closeAt.forEach((n,k)=>{if(k>=b)put(')'.repeat(n))});
    return out.join('');
  }

  const out=['"use strict";'];
  for(const C of order){
    if(C.iface){out.push(`class ${C.name} extends __JObject {}`);out.push(`${C.name}.__jname=${JSON.stringify(C.name)};`);continue}
    const hasSup=C.ext&&ST.classes.has(C.ext);
    out.push(`class ${C.name} extends ${hasSup?C.ext:'__JObject'} {`);
    const inst=C.fields.filter(f=>!f.static);
    out.push(`__fi_${C.name}(){`+inst.map(f=>`this.${f.name} = ${f.i0!==undefined?body(f.i0,f.i1,{C,stat:false,locals:new Set()}):DEFV(f.type)};`).join('')+'}');
    const supCall=hasSup?`this.__ctor_${C.ext}$0();`:'';
    if(!C.ctors.length)out.push(`__ctor_${C.name}$0(){${supCall}this.__fi_${C.name}();}`);
    for(const k of C.ctors){const ctx={C,stat:false,locals:localsIn(k)};let s=k.open+1,pro;
      if((toks[s]?.v==='this'||toks[s]?.v==='super')&&toks[s+1]?.v==='('){const n=argCount(toks,s+1),e=matchClose(toks,s+1);
        pro=toks[s].v==='this'?`this.__ctor_${C.name}$${n}(${body(s+2,e,ctx)});`:`this.__ctor_${C.ext}$${n}(${body(s+2,e,ctx)});this.__fi_${C.name}();`;s=e+2}
      else pro=supCall+`this.__fi_${C.name}();`;
      out.push(`__ctor_${C.name}$${k.params.length}(${k.params.map(p=>rn(p.name)).join(',')}){${pro}${body(s,k.close,ctx)}}`)}
    for(const m of C.methods){if(m.open===undefined)continue;
      out.push(`${m.static?'static ':''}${mn(m.name,m.params.length)}(${m.params.map(p=>rn(p.name)).join(',')}){${body(m.open+1,m.close,{C,stat:m.static,locals:localsIn(m)})}}`)}
    (C.ctors.length?[...new Set(C.ctors.map(c=>c.params.length))]:[0]).forEach(n=>out.push(`static __make$${n}(...a){const o=new ${C.name}();o.__ctor_${C.name}$${n}(...a);return o}`));
    out.push('}');out.push(`${C.name}.__jname=${JSON.stringify(C.name)};`)}
  for(const C of order)C.fields.filter(f=>f.static).forEach(f=>out.push(`Object.defineProperty(${C.name},"${f.name}",{writable:true,configurable:true,value:${f.i0!==undefined?body(f.i0,f.i1,{C,stat:true,locals:new Set()}):DEFV(f.type)}});`));
  const MC=[...ST.classes.values()].find(C=>C.methods.some(m=>m.name==='main'&&m.static));
  out.push(`return ${MC.name}.main([]);`);
  return out.join('\n');
}
