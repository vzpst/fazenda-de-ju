/* Analisador: encontra erros de compilação e explica de forma didática. */
function analyze(src){
  const E=[];const add=(line,title,what,why,how)=>{if(!E.some(e=>e.line===line&&e.title===title))E.push({line,title,what,why,how})};
  let toks;
  try{toks=tokenize(src)}catch(e){
    if(e.ch==='"')add(e.line,'Texto (String) sem fechar as aspas','Na linha '+e.line+' um texto abre aspas <code>"</code> mas não fecha.','Em Java todo texto literal começa e termina com aspas duplas <b>na mesma linha</b>. Sem a aspa final o compilador acha que o resto da linha ainda é texto e se perde.','Encontre o início do texto e coloque a aspa de fechamento <code>"</code> antes do <code>)</code> ou do <code>+</code>.');
    else if(e.ch==="'")add(e.line,'Caractere (char) sem fechar o apóstrofo','Um <code>\'</code> foi aberto e não foi fechado.','Um <code>char</code> é escrito entre apóstrofos: <code>\'A\'</code>.','Feche com <code>\'</code>. Se for um texto com várias letras, use aspas duplas e o tipo String.');
    else add(e.line,'Símbolo desconhecido: '+e.ch,'O símbolo <code>'+e.ch+'</code> não faz parte da linguagem Java.','O compilador só entende letras, números e símbolos como <code>; { } ( ) + - * / = &lt; &gt; ! &amp; |</code>. Às vezes aspas "curvas" (“ ”) aparecem ao copiar de um PDF/Word.','Apague esse símbolo e digite de novo pelo teclado. Aspas devem ser as retas: <code>"</code>.');
    return{E,toks:null};
  }
  // literais char
  toks.forEach(t=>{if(t.t==='chr'){const s=t.v.slice(1,-1);if(!s.length)add(t.line,'char vazio','<code>\'\'</code> não tem nenhum caractere dentro.','Um char sempre guarda exatamente UM caractere.','Coloque um caractere entre os apóstrofos, ex.: <code>\'S\'</code>.');else if(!(s.length===1||/^\\.$/.test(s)))add(t.line,'char com mais de um caractere',`<code>${esc(t.v)}</code> tem várias letras entre apóstrofos.`,'Apóstrofo simples (<code>\'</code>) é para <b>char</b>, que guarda só UM caractere. Textos usam aspas duplas.',`Troque para <code>"${esc(s)}"</code> e use o tipo <code>String</code>.`)}});
  // digitação / maiúsculas
  toks.forEach((t,i)=>{if(t.t!=='id')return;const fix=Object.hasOwn(TYPO,t.v)?TYPO[t.v]:undefined;
    if(t.v==='scanner'&&toks[i+1]?.t==='id')return add(t.line,'"scanner" com s minúsculo','O tipo <code>scanner</code> não existe.','Java diferencia maiúsculas de minúsculas (é <b>case-sensitive</b>). Nomes de classes como <code>Scanner</code>, <code>String</code> e <code>System</code> começam com letra MAIÚSCULA.','Escreva <code>Scanner</code>.');
    if(fix)add(t.line,`"${t.v}" não existe — seria "${fix}"?`,`O Java não reconhece a palavra <code>${t.v}</code>.`,t.v==='printIn'?'Muito comum! É <b>println</b> com L minúsculo (de "print line" = imprimir linha), não com i maiúsculo.':'Java é <b>case-sensitive</b>: para ele <code>'+t.v+'</code> e <code>'+fix+'</code> são palavras completamente diferentes. Palavras-chave (if, for, int…) são sempre minúsculas; classes (System, String, Scanner) começam com maiúscula.',`Troque por <code>${fix}</code>.`)});
  if(E.length)return{E,toks};
  // balanceamento
  const st=[];const PAIR={')':'(',']':'[','}':'{'};const NM={'(':'parêntese','[':'colchete','{':'chave',')':'parêntese',']':'colchete','}':'chave'};
  for(const t of toks){if(t.t!=='op')continue;
    if('({['.includes(t.v))st.push(t);
    else if(')]}'.includes(t.v)){const top=st.pop();
      if(!top){add(t.line,`${NM[t.v]} "${t.v}" fechando sem ter sido aberta`,`Na linha ${t.line} existe um <code>${t.v}</code> que não tem par de abertura.`,'Todo bloco/expressão em Java abre e fecha em pares: <code>( )</code>, <code>{ }</code>, <code>[ ]</code>. Um fechamento a mais confunde o compilador sobre onde o bloco termina.','Apague o fechamento sobrando ou adicione a abertura que falta. Dica: a auto-indentação ajuda a enxergar os pares.');return{E,toks}}
      if(top.v!==PAIR[t.v]){add(top.line,`${NM[top.v]} "${top.v}" não foi fechado`,`O <code>${top.v}</code> aberto na linha ${top.line} não foi fechado antes do <code>${t.v}</code> da linha ${t.line}.`,'O Java fecha os pares na ordem inversa em que abriu (o último aberto é o primeiro a fechar).',`Feche com <code>${top.v==='('?')':top.v==='{'?'}':']'}</code> no lugar certo — provavelmente no fim da linha ${top.line}.`);return{E,toks}}}}
  if(st.length){const top=st[st.length-1];add(top.line,`${NM[top.v]} "${top.v}" aberta e nunca fechada`,`O <code>${top.v}</code> da linha ${top.line} não tem par de fechamento.`,top.v==='{'?'Cada <code>{</code> de uma classe, método, if, for ou while precisa de um <code>}</code>. Sem ele o compilador chega ao fim do arquivo procurando ("reached end of file while parsing").':'Cada parêntese aberto precisa ser fechado, como em <code>println( ... )</code> ou <code>if ( ... )</code>.',`Adicione <code>${top.v==='('?')':top.v==='{'?'}':']'}</code> onde o bloco/expressão termina.`);return{E,toks}}
  const ST=parseStructure(toks);
  ST.errors.forEach(e=>{
    if(e.kind==='noret')add(e.line,`Faltou o tipo de retorno em "${e.name}"`,`O método <code>${e.name}(...)</code> não diz o que devolve.`,`Todo método precisa do tipo de retorno antes do nome: <code>void</code> (não devolve nada), <code>int</code>, <code>String</code>... Só o <b>construtor</b> não tem tipo — e ele precisa ter exatamente o nome da classe (<code>${e.cls}</code>).`,`Se não devolve nada: <code>public void ${e.name}(...)</code>. Se era para ser o construtor, o nome deve ser <code>${e.cls}</code>.`);
    else add(e.line,'Classe dentro de classe','Este simulador ainda não suporta classes internas (uma classe dentro da outra).','Em Java isso existe, mas é um assunto avançado. Nos exercícios cada classe fica separada.','Mova a classe para fora, depois do <code>}</code> que fecha a outra classe.')});
  if(E.length)return{E,toks};
  if(!toks.some(t=>t.v==='class'))add(1,'Faltou a classe','O código não tem <code>public class Main { ... }</code>.','Todo código Java precisa estar dentro de uma classe.','Use a estrutura do botão ↺ (recomeçar) como base.');
  if(!toks.some((t,i)=>t.v==='main'&&toks[i+1]?.v==='('))add(1,'Faltou o método main','Não encontrei <code>public static void main(String[] args)</code>.','O Java começa a executar SEMPRE pelo método main. Sem ele, não há por onde começar.','Coloque seu código dentro de <code>public static void main(String[] args) { ... }</code>.');
  if(E.length)return{E,toks};
  const fs=toks.find(t=>t.v==='Scanner');
  if(fs&&!/import\s+java\s*\.\s*util\s*\.\s*(Scanner|\*)\s*;/.test(src))add(fs.line,'Faltou importar o Scanner','Você usou <code>Scanner</code>, mas o Java não sabe onde ele está ("cannot find symbol").','O Scanner fica no pacote <code>java.util</code>. Classes de fora de <code>java.lang</code> precisam ser importadas no topo do arquivo.','Na primeira linha do arquivo escreva: <code>import java.util.Scanner;</code>');
  const fa=toks.find(t=>t.v==='ArrayList');
  if(fa&&!/import\s+java\s*\.\s*util\s*\.\s*(ArrayList|\*)\s*;/.test(src))add(fa.line,'Faltou importar o ArrayList','Você usou <code>ArrayList</code>, mas não importou.','Assim como o Scanner, o ArrayList mora no pacote <code>java.util</code>.','No topo do arquivo: <code>import java.util.ArrayList;</code>');
  // ponto e vírgula / estruturas de controle
  const ps=[];const close={};
  for(let i=0;i<toks.length;i++){const t=toks[i],v=t.v,nt=toks[i+1];
    if(t.t==='op'&&v==='('){ps.push({kw:toks[i-1]?.v,i,pp:toks[i-2]?.v})}
    else if(t.t==='op'&&v===')'){const e=ps.pop();if(e)close[i]={kw:e.kw,ctrl:CTRL.includes(e.kw),dw:e.kw==='while'&&e.pp==='}',cast:isType(toks[e.i+1]?.v)&&e.i+2===i}}
    if(t.t==='op'&&v==='='&&ps.length&&['if','while'].includes(ps[ps.length-1].kw))add(t.line,`Atribuição (=) dentro do ${ps[ps.length-1].kw}`,`Na condição do <code>${ps[ps.length-1].kw}</code> foi usado <code>=</code> (um só).`,'<code>=</code> <b>atribui</b> (guarda um valor). Para <b>comparar</b> se é igual usa-se <code>==</code>. A condição precisa resultar em true/false.','Troque <code>=</code> por <code>==</code>.');
    if(t.t==='op'&&v===';'&&toks[i-1]?.v===')'&&close[i-1]?.ctrl&&!close[i-1].dw&&['if','for','while'].includes(close[i-1].kw))add(t.line,`Ponto e vírgula logo depois do ${close[i-1].kw}(...)`,`Existe um <code>;</code> imediatamente após o <code>${close[i-1].kw} (...)</code>.`,`Esse <code>;</code> vira um comando VAZIO: o ${close[i-1].kw} controla o "nada", e o bloco <code>{ }</code> seguinte roda sempre${close[i-1].kw!=='if'?' (ou o laço trava sem fazer nada)':''}. O compilador aceita, mas a lógica quebra — é um dos bugs mais traiçoeiros!`,`Apague o <code>;</code> depois do <code>)</code> do ${close[i-1].kw}.`);
    const ends=['id','num','str','chr'].includes(t.t)||(t.t==='kw'&&['true','false','null','break','continue','return','this','super'].includes(v))||(t.t==='op'&&[')',']','++','--'].includes(v));
    if(!ends||!nt)continue;
    if(toks[i-1]?.v==='@')continue;
    if(nt.line===t.line){
      const okPrev=!(t.t==='op'&&v===')'&&(close[i]?.ctrl&&!close[i].dw||close[i]?.cast));
      if(okPrev&&(['str','num','chr'].includes(t.t)||v===')')&&(nt.t==='id'||nt.t==='num'||nt.t==='str'||(nt.t==='kw'&&!['instanceof'].includes(nt.v))))
        add(t.line,'Faltou um operador ou ponto e vírgula',`Entre <code>${esc(t.v)}</code> e <code>${esc(nt.v)}</code> não há nada ligando os dois.`,t.t==='str'||nt.t==='str'?'Para juntar (concatenar) texto com variável o Java precisa do <code>+</code>. Sem ele, são dois pedaços soltos.':'Duas instruções precisam ser separadas por <code>;</code>, e valores numa conta precisam de um operador entre eles.',t.t==='str'||nt.t==='str'?`Coloque <code>+</code> entre eles: <code>${esc(t.v)} + ${esc(nt.v)}</code>.`:'Adicione o <code>;</code> ou o operador (+, -, *, /) que falta.');
      continue}
    if(ps.length)continue;
    if(v===')'&&close[i]?.ctrl&&!close[i].dw)continue;
    if(nt.t==='op'&&CONT.has(nt.v))continue;
    if(t.t==='id'&&['class','extends','implements','interface',','].includes(toks[i-1]?.v)&&nt.v==='{')continue;
    if(t.t==='id'&&toks[i-1]?.v==='class')continue;
    add(t.line,'Faltou ponto e vírgula ;',`A instrução da linha ${t.line} termina em <code>${esc(t.v)}</code> sem <code>;</code>.`,close[i]?.dw?'O <code>while</code> de um <b>do-while</b> é o único laço que termina com <code>;</code> — porque ele fecha a instrução.':'Em Java o <code>;</code> marca o FIM de cada instrução (como o ponto final de uma frase). Quebrar a linha não basta: sem ele, o compilador "cola" esta linha na próxima e se perde ("\';\' expected").','Coloque <code>;</code> no final da linha '+t.line+'.');
  }
  if(E.length)return{E:E.sort((a,b)=>a.line-b.line),toks};
  // escopos e declarações
  const path=[],braceId={},parenKw=[];let stack=[0],counter=0;const pst=[];const vpop=[];
  for(let i=0;i<toks.length;i++){const t=toks[i],v=t.v;
    if(t.t==='op'&&v==='('){const e={kw:toks[i-1]?.v};if(e.kw==='for')e.fid=counter+1;pst.push(e)}
    parenKw[i]=pst.length?pst[pst.length-1].kw:null;
    const f=pst.find(e=>e.kw==='for');path[i]=f?[...stack,f.fid].join('/'):stack.join('/');
    if(t.t==='op'&&v===')'){const e=pst.pop();if(e?.kw==='for'&&toks[i+1]?.v!=='{'){counter++;stack.push(counter);vpop.push(stack.length)}}
    if(t.t==='op'&&v==='{'){counter++;braceId[i]=counter;stack.push(counter)}
    if(t.t==='op'&&v==='}')stack.pop();
    if(t.t==='op'&&v===';'&&!pst.length&&vpop.length&&vpop[vpop.length-1]===stack.length){stack.pop();vpop.pop()}
  }
  const classBrace=new Set([...ST.classes.values()].map(c=>braceId[c.open]));
  const inScope=(dp,up)=>up===dp||up.startsWith(dp+'/');
  const decls=[],declIdx=new Set(),pend=[];
  const rhsFrom=k=>{const r=[];let d=0;for(;k<toks.length;k++){const w=toks[k];if(w.t==='op'){if(d===0&&[',',';',')'].includes(w.v))break;if('([{'.includes(w.v))d++;if(')]}'.includes(w.v))d--}r.push(w)}return{r,k}};
  const isParamCtx=j=>!!parenKw[j]&&!['for','catch','if','while','switch'].includes(parenKw[j]);
  for(let i=0;i<toks.length;i++){const t=toks[i];
    if(t.t!=='id'||!isType(t.v)||['.','new','<'].includes(toks[i-1]?.v))continue;
    const j0=typeEnd(toks,i);if(j0<0||toks[j0]?.t!=='id'||toks[j0+1]?.v==='(')continue;
    const param=isParamCtx(j0)&&[',',')'].includes(toks[j0+1]?.v);
    if(toks[i-1]?.v===','&&!param)continue;
    let j=j0;
    while(true){const nm=toks[j],nx=toks[j+1]?.v;const init=nx==='='||nx===':';let k=j+1;
      if(nx==='='){const o=rhsFrom(j+2);k=o.k;pend.push({type:t.v,rhs:o.r,line:nm.line,name:nm.v})}
      let p=path[j];
      if(param){let q=j,d=0;for(;q<toks.length;q++){if(toks[q].v==='(')d++;else if(toks[q].v===')'){if(!d)break;d--}}
        const ob=q+1;p=toks[ob]?.v==='{'?path[ob]+'/'+braceId[ob]:'abs'+j}
      const field=!param&&classBrace.has(+String(path[j]).split('/').pop());
      decls.push({name:nm.v,type:t.v,idx:j,line:nm.line,path:p,init:init||param,param,field,foreach:nx===':'});declIdx.add(j);
      if(!param&&toks[k]?.v===','&&toks[k+1]?.t==='id'&&['=',',',';'].includes(toks[k+2]?.v)){j=k+1;continue}break}
  }
  const typeOf=n=>decls.find(d=>d.name===n)?.type;
  for(let i=0;i<decls.length;i++)for(let j=0;j<i;j++){const a=decls[j],b=decls[i];if(a.field!==b.field)continue;if(a.name===b.name&&inScope(a.path,b.path)){add(b.line,`Variável "${b.name}" declarada duas vezes`,`<code>${b.name}</code> já foi declarada na linha ${a.line} e está sendo declarada de novo.`,'Dentro do mesmo escopo (bloco <code>{ }</code>) cada nome de variável só pode ser criado UMA vez. Escrever o tipo (<code>int</code>, <code>double</code>...) na frente significa "crie uma nova variável".',`Na linha ${b.line}, tire o tipo e deixe só <code>${b.name} = ...;</code> para reaproveitar a variável.`);break}}
  const reported=new Set();
  const isImport=i=>{for(let k=i;k>=0&&toks[k].v!==';';k--)if(toks[k].v==='import'||toks[k].v==='package')return true;return false};
  const SKIP_PREV=['.','class','case','@','extends','implements','interface','new'];
  for(let i=0;i<toks.length;i++){const t=toks[i];
    if(t.t!=='id'||declIdx.has(i)||KNOWN.has(t.v)||SKIP_PREV.includes(toks[i-1]?.v)||toks[i+1]?.v==='(')continue;
    if(isType(t.v)&&!decls.some(d=>d.name===t.v))continue;
    if(isImport(i))continue;
    const enc=enclosing(ST,i);
    const ds=decls.filter(d=>d.name===t.v&&!d.field);
    const vis=ds.filter(d=>d.idx<i&&inScope(d.path,path[i]));
    if(!vis.length&&enc.cls){const ff=findField(ST,enc.cls.name,t.v);
      if(ff){const stat=enc.m?enc.m.static:enc.field?enc.field.static:false;
        if(stat&&!ff.f.static&&!reported.has('st'+t.v)){reported.add('st'+t.v);
          add(t.line,`Atributo "${t.v}" usado dentro de método static`,`<code>${t.v}</code> é um atributo de cada <b>objeto</b> ${ff.owner}, mas está sendo usado dentro de <code>${enc.m?enc.m.name:'?'}</code>, que é <b>static</b>.`,'Um método <code>static</code> pertence à CLASSE e não a um objeto específico — então ele não sabe "de qual objeto" é esse atributo ("non-static variable cannot be referenced from a static context").',`Crie um objeto e acesse por ele: <code>${ff.owner} obj = new ${ff.owner}(...);</code> e depois <code>obj.${t.v}</code> — ou declare o atributo como <code>static</code> se ele for da classe toda.`)}
        if(toks[i+1]?.v==='='){const o=rhsFrom(i+2);pend.push({type:ff.f.type,rhs:o.r,line:t.line,name:t.v})}
        continue}}
    if(!ds.length){if(reported.has(t.v))continue;reported.add(t.v);
      const sug=decls.find(d=>similar(d.name,t.v)&&d.name!==t.v);const owner=[...ST.classes.values()].find(c=>c.fields.some(f=>f.name===t.v));
      if(owner&&enc.cls&&owner.name!==enc.cls.name)add(t.line,`"${t.v}" não existe aqui`,`<code>${t.v}</code> é um atributo da classe <b>${owner.name}</b>, mas você está dentro da classe <b>${enc.cls.name}</b>.`,'Cada classe só enxerga direto os PRÓPRIOS atributos. Para usar um atributo de outra classe, você precisa de um <b>objeto</b> dela.',`Crie/pegue um objeto e acesse por ele: <code>obj.get${cap(t.v)}()</code> (ou <code>obj.${t.v}</code> se for público).`);
      else add(t.line,`Variável "${t.v}" não foi declarada`,`O Java não conhece <code>${t.v}</code> ("cannot find symbol").`,'Antes de usar uma variável é preciso <b>declará-la</b> com um tipo, por exemplo <code>int '+t.v+' = 0;</code>. Isso reserva um espaço na memória com aquele nome.'+(sug?` Existe uma parecida: <code>${sug.name}</code> — Java diferencia maiúsculas e letras trocadas contam!`:''),sug?`Você quis dizer <code>${sug.name}</code>? Corrija o nome.`:`Declare antes de usar: <code>tipo ${t.v} = valor;</code>`);continue}
    if(!vis.length){if(reported.has(t.v+'@'+t.line))continue;reported.add(t.v+'@'+t.line);
      if(ds.some(d=>d.idx>i&&inScope(d.path,path[i])))add(t.line,`"${t.v}" usada antes de ser declarada`,`Na linha ${t.line} <code>${t.v}</code> é usada, mas só é criada na linha ${ds.find(d=>d.idx>i).line}.`,'O Java lê o código de cima para baixo. A variável só passa a existir a partir da linha onde é declarada.','Mova a declaração para cima, antes do primeiro uso.');
      else{const d=ds[0];add(t.line,`"${t.v}" está fora do escopo`,`<code>${t.v}</code> foi declarada na linha ${d.line}, dentro de um bloco <code>{ }</code>, e não existe aqui fora.`,'Uma variável só vive dentro do bloco <code>{ }</code> onde foi declarada (e nos blocos internos). Quando o bloco fecha, ela "morre". Isso é <b>escopo</b>.',`Declare <code>${t.v}</code> ANTES do bloco (fora das chaves) e, dentro dele, apenas atribua o valor.`)}continue}
    if(toks[i+1]?.v==='='){const o=rhsFrom(i+2);pend.push({type:vis[vis.length-1].type,rhs:o.r,line:t.line,name:t.v})}
  }
  // não inicializada
  for(const d of decls){if(d.init||d.param||d.field)continue;
    for(let i=d.idx+1;i<toks.length;i++){const t=toks[i];if(t.t==='id'&&t.v===d.name&&toks[i-1]?.v!=='.'&&inScope(d.path,path[i])&&!declIdx.has(i)){
      if(toks[i+1]?.v!=='=')add(t.line,`"${d.name}" pode não ter sido inicializada`,`<code>${d.name}</code> foi declarada na linha ${d.line} sem valor e está sendo usada na linha ${t.line} antes de receber algum.`,'Variáveis locais em Java não começam com zero automaticamente. Usar <code>'+d.name+(toks[i+1]?.v==='+='||toks[i+1]?.v==='++'?'+= ...</code> ou <code>++</code>':'</code>')+' sem valor inicial é erro de compilação ("variable might not have been initialized").',`Dê um valor inicial na declaração: <code>${d.type} ${d.name} = 0;</code>`);break}}}
  // tipos
  const strT=t=>t&&(t.t==='str'||(t.t==='id'&&typeOf(t.v)==='String'&&toks[toks.indexOf(t)+1]?.v!=='.'));
  for(const p of pend){const r=p.rhs,s=r.map(x=>x.v).join(' '),one=r.length===1?r[0]:null,T=p.type,cast=/^\( (int|long|short|byte|char|double|float) \)/.test(s)||/\( (int|long) \)/.test(s);
    const bad=(from,how)=>add(p.line,`Tipo incompatível: ${from} → ${T}`,`Você está guardando um valor do tipo <b>${from}</b> na variável <code>${p.name}</code>, que é <b>${T}</b>.`,'Java é <b>fortemente tipado</b>: cada variável só aceita valores do seu tipo. Uma caixinha <code>'+T+'</code> não cabe '+from+' ("incompatible types").',how);
    if(INT_T.has(T)){
      if(one?.t==='str')bad('String',`Se é um número, tire as aspas: <code>${one.v.slice(1,-1)}</code>.`);
      else if(one?.t==='kw'&&/true|false/.test(one.v))bad('boolean','Use o tipo <code>boolean</code> para true/false.');
      else if(/nextDouble/.test(s))bad('double','Use <code>sc.nextInt()</code> ou declare a variável como <code>double</code>.');
      else if(/\bnext(Line)?\b/.test(s)&&!/parseInt|charAt|length/.test(s))bad('String',`Use <code>sc.nextInt()</code> para ler números inteiros.`);
      else if(!cast&&r.some(x=>x.t==='num'&&/[.eEfFdD]/.test(x.v)))bad('double (possível perda de precisão)',`Um <code>int</code> não guarda casas decimais. Declare <code>${p.name}</code> como <code>double</code>, ou converta com <code>(int)</code>.`);
      else if(!cast&&r.some((x,k)=>x.t==='id'&&['double','float'].includes(typeOf(x.v))&&r[k-1]?.v!=='.'))bad('double (possível perda de precisão)',`A expressão usa uma variável double. Declare <code>${p.name}</code> como <code>double</code>, ou converta com <code>(int)</code>.`);
    }else if(T==='double'||T==='float'){
      if(one?.t==='str')bad('String',`Tire as aspas: <code>${one.v.slice(1,-1)}</code> (e use ponto, não vírgula).`);
      else if(/\bnext(Line)?\b/.test(s)&&!/parse/.test(s))bad('String','Use <code>sc.nextDouble()</code>.');
      else if(one?.t==='kw'&&/true|false/.test(one.v))bad('boolean','Use o tipo <code>boolean</code> para true/false.');
    }else if(T==='String'){
      if(one?.t==='num')bad('int/double',`Texto vai entre aspas: <code>"${one.v}"</code>.`);
      else if(one?.t==='chr')bad('char',`Texto usa aspas DUPLAS: <code>"${one.v.slice(1,-1)}"</code>.`);
      else if(/next(Int|Double|Boolean)/.test(s))bad('número','Para ler texto use <code>sc.next()</code> ou <code>sc.nextLine()</code>.');
      else if(one?.t==='id'&&typeOf(one.v)&&typeOf(one.v)!=='String')bad(typeOf(one.v),`Para virar texto, concatene: <code>"" + ${one.v}</code> ou use <code>String.valueOf(${one.v})</code>.`);
    }else if(T==='char'){
      if(one?.t==='str')bad('String',`Um char usa apóstrofo simples: <code>'${one.v.slice(1,-1).charAt(0)}'</code>.`);
      else if(/\bnext(Line)?\b/.test(s)&&!/charAt/.test(s))bad('String','<code>sc.next()</code> devolve um TEXTO. Pegue só a primeira letra: <code>sc.next().charAt(0)</code>.');
      else if(/next(Int|Double)/.test(s))bad('número','Use <code>sc.next().charAt(0)</code>.');
    }else if(T==='boolean'){
      if(one?.t==='str')bad('String','true/false sem aspas: <code>true</code>.');
      else if(one?.t==='num')bad('int','Em Java boolean só aceita <code>true</code> ou <code>false</code> (não 0/1).');
      else if(/next(Int|Double)/.test(s))bad('número','Use <code>sc.nextBoolean()</code>.');
    }}
  // comparar String com ==
  toks.forEach((t,i)=>{if(t.t==='op'&&(t.v==='=='||t.v==='!=')&&(strT(toks[i-1])||strT(toks[i+1])))add(t.line,'Comparando String com '+t.v,'Textos (String) estão sendo comparados com <code>'+t.v+'</code>.','Para objetos como String, <code>==</code> compara se é o MESMO objeto na memória, e não se o conteúdo é igual. Textos iguais vindos do teclado são objetos diferentes → o resultado dá false mesmo com o texto certo!',t.v==='=='?'Use <code>a.equals(b)</code> (ou <code>equalsIgnoreCase</code>).':'Use <code>!a.equals(b)</code>.')});
  // ===== POO =====
  const NEW_OK=new Set(['Scanner','ArrayList','Random','String','Object','Integer','Double']);
  const allMethodNames=[...new Set([...ST.classes.values()].flatMap(c=>c.methods.map(m=>m.name)))];
  const declIdxM=new Set([...ST.classes.values()].flatMap(c=>[...c.methods.map(m=>m.idx),...c.ctors.map(k=>k.idx)]));
  const recvType=(i,enc)=>{const r=toks[i];if(!r)return null;
    if(r.v==='this')return enc.cls?.name;if(r.v==='super')return enc.cls?.ext;
    if(r.t!=='id')return null;if(ST.classes.has(r.v)&&!decls.some(d=>d.name===r.v))return r.v;
    const loc=decls.filter(d=>d.name===r.v&&!d.field&&d.idx<i).pop();if(loc)return loc.type;
    const ff=enc.cls&&findField(ST,enc.cls.name,r.v);return ff?ff.f.type:null};
  for(const C of ST.classes.values()){
    if(C.ext&&!ST.classes.has(C.ext))add(C.extLine,`Classe-mãe "${C.ext}" não existe`,`<code>${C.name} extends ${C.ext}</code>, mas não há nenhuma classe <code>${C.ext}</code>.`,'Herança (<code>extends</code>) só funciona com uma classe que exista — é dela que vêm os atributos e métodos herdados.',`Confira o nome (maiúsculas contam!) ou crie <code>class ${C.ext} { ... }</code>.`);
    for(const f of C.fields)if(!isType(f.type))add(f.line,`Tipo "${f.type}" desconhecido`,`O atributo <code>${f.name}</code> usa o tipo <code>${f.type}</code>, que não existe.`,'Todo atributo precisa de um tipo válido: <code>int</code>, <code>double</code>, <code>String</code>, <code>boolean</code>... ou o nome de uma classe que você criou.',`Confira a escrita do tipo na linha ${f.line}.`);
    for(const m of C.methods){if(m.open===undefined)continue;const body=toks.slice(m.open,m.close);
      if(m.ret!=='void'&&!body.some(x=>x.v==='return'||x.v==='throw'))add(m.line,`Faltou o return em "${m.name}()"`,`O método <code>${m.name}</code> promete devolver <b>${m.ret}</b>, mas não tem nenhum <code>return</code>.`,`Quando o método não é <code>void</code>, ele É OBRIGADO a devolver um valor do tipo prometido ("missing return statement"). É como uma função na matemática: f(x) sempre dá um resultado.`,`Termine o método com <code>return algumValor;</code> — ou troque o tipo para <code>void</code> se ele não precisa devolver nada.`);
      if(m.ret==='void'){const r=body.findIndex((x,q)=>x.v==='return'&&body[q+1]&&body[q+1].v!==';');if(r>=0)add(body[r].line,`return com valor em método void`,`<code>${m.name}</code> é <b>void</b> (não devolve nada), mas tem <code>return</code> com um valor.`,'<code>void</code> significa "não devolve nada". O <code>return;</code> sozinho até pode ser usado para sair do método, mas não pode levar um valor.',`Troque <code>void</code> pelo tipo do valor (ex.: <code>int</code>, <code>String</code>) ou apague o valor do return.`)}
      if(m.static)body.forEach(x=>{if(x.v==='this'&&x.t==='kw')add(x.line,'this dentro de método static',`<code>this</code> foi usado dentro de <code>${m.name}</code>, que é static.`,'<code>this</code> significa "este objeto". Métodos <b>static</b> são da classe e não rodam dentro de um objeto, então não existe this ali.','Tire o <code>static</code> do método (se ele trabalha com atributos) ou use um objeto criado com <code>new</code>.')})}
    if(!C.abstract){const need=[];
      const scan=(name,seen=new Set())=>{const X=ST.classes.get(name);if(!X||seen.has(name))return;seen.add(name);X.methods.filter(m=>m.abstract).forEach(m=>need.push({m,owner:X.name}));if(X.ext)scan(X.ext,seen);(X.impl||[]).forEach(n=>scan(n,seen))};
      if(C.ext)scan(C.ext);(C.impl||[]).forEach(n=>scan(n));
      for(const{m,owner}of need){const ok=classChain(ST,C.name).some(X=>X.methods.some(y=>y.name===m.name&&!y.abstract&&y.params.length===m.params.length));
        if(!ok)add(C.line,`${C.name} não implementou "${m.name}()"`,`<code>${owner}</code> declarou o método abstrato <code>${m.ret} ${m.name}(...)</code>, e <code>${C.name}</code> não escreveu a versão dele.`,`Método <b>abstrato</b> é um "contrato": a classe-mãe diz QUE o método existe, e cada classe-filha concreta é obrigada a dizer COMO ele funciona.`,`Dentro de <code>${C.name}</code> escreva: <code>@Override public ${m.ret} ${m.name}(${m.params.map(p=>p.type+' '+p.name).join(', ')}) { ... }</code>`)}}
    if(C.ext&&ST.classes.has(C.ext)){const P=ST.classes.get(C.ext);
      if(P.ctors.length&&!P.ctors.some(k=>!k.params.length)){
        const bad=C.ctors.length?C.ctors.filter(k=>!(toks[k.open+1]?.v==='super'||toks[k.open+1]?.v==='this')):[{line:C.line}];
        bad.forEach(k=>add(k.line,`Faltou chamar super(...) em ${C.name}`,`<code>${C.ext}</code> só tem construtor(es) com parâmetros (${P.ctors.map(k=>k.params.length).join(' ou ')}), e o construtor de <code>${C.name}</code> não chama nenhum deles.`,'Na herança, o objeto-filho precisa montar primeiro a "parte mãe". O Java tenta chamar <code>super()</code> sem argumentos automaticamente — mas esse construtor não existe na mãe.',`Na PRIMEIRA linha do construtor de ${C.name} escreva <code>super(${P.ctors[0].params.map(p=>p.name).join(', ')});</code>`))}}
  }
  for(let i=0;i<toks.length;i++){const t=toks[i];
    if(t.v==='new'&&toks[i+1]?.t==='id'){const X=toks[i+1].v;if(toks[i+2]?.v==='[')continue;const k=typeEnd(toks,i+1);if(k<0||toks[k]?.v!=='(')continue;
      if(!ST.classes.has(X)&&!NEW_OK.has(X)){const sug=[...ST.classes.keys()].find(n=>similar(n,X));
        add(t.line,`Classe "${X}" não existe`,`<code>new ${X}(...)</code> tenta criar um objeto de uma classe que não foi definida.`,'Para criar um objeto com <code>new</code>, primeiro é preciso existir a <b>classe</b> (o "molde") com aquele nome exato.'+(sug?` Existe uma parecida: <code>${sug}</code>.`:''),sug?`Corrija para <code>new ${sug}(...)</code>.`:`Crie a classe: <code>class ${X} { ... }</code>`);continue}
      const C=ST.classes.get(X);if(!C)continue;
      if(C.abstract){add(t.line,C.iface?`"${X}" é uma interface`:`"${X}" é abstrata`,`Você tentou fazer <code>new ${X}(...)</code>.`,C.iface?'Interface é só um contrato (lista de métodos) — não dá para criar objeto dela.':'Uma classe <b>abstract</b> é um molde incompleto: serve só para ser herdada. Só as classes-filhas concretas viram objetos.','Crie um objeto de uma classe-filha, por exemplo <code>new '+([...ST.classes.values()].find(c=>c.ext===X||c.impl.includes(X))?.name||'ClasseFilha')+'(...)</code>.');continue}
      const n=argCount(toks,k),ar=C.ctors.length?C.ctors.map(c=>c.params.length):[0];
      if(!ar.includes(n)){const mm=C.methods.find(m=>m.name===X);
        add(t.line,`Construtor de ${X} com ${n} argumento(s) não existe`,`Você fez <code>new ${X}(...)</code> com ${n} valor(es), mas ${C.ctors.length?'os construtores de '+X+' recebem '+ar.join(' ou ')+' parâmetro(s)':X+' não tem construtor declarado, então só existe o padrão, sem parâmetros'}.`,'O <b>construtor</b> é o método especial que monta o objeto. Os valores do <code>new</code> precisam bater — em quantidade e ordem — com os parâmetros dele.'+(mm?` <b>Atenção:</b> você escreveu <code>${mm.ret} ${X}(...)</code> — com tipo de retorno isso vira um método comum, não um construtor! Construtor não tem tipo (nem void).`:''),mm?`Tire o <code>${mm.ret}</code> da linha ${mm.line}.`:`Passe ${ar.join(' ou ')} valor(es) no new, ou crie um construtor <code>public ${X}(...)</code> que receba ${n}.`)}
      continue}
    if(t.t!=='id'||toks[i+1]?.v!=='('||declIdxM.has(i))continue;
    const prev=toks[i-1]?.v;if(prev==='new')continue;
    const enc=enclosing(ST,i);if(!enc.cls)continue;
    const n=argCount(toks,i+1);
    if(prev!=='.'){
      const ms=findMethods(ST,enc.cls.name,t.v);
      if(!ms.length){if(OBJ_METHODS.has(t.v)||reported.has('m'+t.v))continue;reported.add('m'+t.v);
        const other=[...ST.classes.values()].find(c=>c.methods.some(m=>m.name===t.v));const sug=allMethodNames.find(x=>similar(x,t.v)&&x!==t.v);
        add(t.line,`Método "${t.v}()" não encontrado`,other?`<code>${t.v}()</code> existe na classe <b>${other.name}</b>, mas você está dentro de <b>${enc.cls.name}</b>.`:`Não existe nenhum método <code>${t.v}</code> ${sug?'— seria <code>'+sug+'</code>?':''}.`,other?'Um método pertence à classe onde foi escrito. Para chamar de outra classe, é preciso um objeto: <code>objeto.metodo()</code>.':'Só dá para chamar métodos que foram declarados (ou herdados). Maiúsculas e letras trocadas contam.',other?`Crie um objeto <code>${other.name}</code> e chame <code>obj.${t.v}(...)</code>.`:sug?`Troque por <code>${sug}(...)</code>.`:'Declare o método na classe ou corrija o nome.');continue}
      if(!ms.some(x=>x.m.params.length===n)){add(t.line,`"${t.v}()" chamado com ${n} argumento(s)`,`<code>${t.v}</code> espera ${[...new Set(ms.map(x=>x.m.params.length))].join(' ou ')} parâmetro(s), mas recebeu ${n}.`,'Os valores passados na chamada precisam bater com os parâmetros declarados no método — mesma quantidade e mesma ordem.',`Veja a declaração na linha ${ms[0].m.line}: <code>${ms[0].m.name}(${ms[0].m.params.map(p=>p.type+' '+p.name).join(', ')})</code>.`);continue}
      if(enc.m&&enc.m.static&&ms.every(x=>!x.m.static))add(t.line,`Método "${t.v}()" chamado dentro de método static`,`<code>${enc.m.name}</code> é <b>static</b> e chama <code>${t.v}()</code>, que não é static.`,'Um método static pertence à CLASSE, não a um objeto. Ele não tem <code>this</code> — então não sabe de QUAL objeto chamar um método comum ("non-static method cannot be referenced from a static context").',`Crie um objeto e chame por ele: <code>${enc.cls.name} obj = new ${enc.cls.name}(); obj.${t.v}();</code> — ou declare o método como <code>static</code> se ele não usa atributos.`);
    }else{
      const rt=recvType(i-2,enc);if(!rt||!ST.classes.has(rt))continue;
      const ms=findMethods(ST,rt,t.v);
      if(!ms.length){if(OBJ_METHODS.has(t.v))continue;const sug=classChain(ST,rt).flatMap(c=>c.methods.map(m=>m.name)).find(x=>similar(x,t.v));
        add(t.line,`Método "${t.v}()" não existe em ${rt}`,`<code>${toks[i-2].v}</code> é um objeto <b>${rt}</b>, e essa classe não tem o método <code>${t.v}</code>.`,'Um objeto só sabe fazer o que a classe dele (ou a classe-mãe) define.'+(sug?` Existe <code>${sug}()</code>.`:''),sug?`Troque por <code>${sug}(...)</code>.`:`Crie o método na classe ${rt}.`);continue}
      if(!ms.some(x=>x.m.params.length===n)){add(t.line,`"${t.v}()" chamado com ${n} argumento(s)`,`Em <b>${rt}</b>, <code>${t.v}</code> espera ${[...new Set(ms.map(x=>x.m.params.length))].join(' ou ')} parâmetro(s).`,'A chamada precisa passar a mesma quantidade de valores que o método declara.',`Declaração: <code>${ms[0].m.name}(${ms[0].m.params.map(p=>p.type+' '+p.name).join(', ')})</code>.`);continue}
      const pm=ms.find(x=>x.m.params.length===n);
      if(pm.m.priv&&enc.cls.name!==pm.owner)add(t.line,`"${t.v}()" é private em ${pm.owner}`,`Você chamou <code>${toks[i-2].v}.${t.v}()</code> de fora da classe ${pm.owner}.`,'Métodos <code>private</code> são ferramentas internas: só a própria classe pode usar.',`Torne o método <code>public</code> ou chame um método público que o use.`);
    }
  }
  for(let i=0;i<toks.length;i++){const t=toks[i];if(t.t!=='id'||toks[i-1]?.v!=='.'||toks[i+1]?.v==='('||t.v==='length')continue;
    const enc=enclosing(ST,i);const rt=recvType(i-2,enc);if(!rt||!ST.classes.has(rt))continue;
    const ff=findField(ST,rt,t.v);
    if(!ff){add(t.line,`Atributo "${t.v}" não existe em ${rt}`,`<code>${toks[i-2].v}</code> é um objeto <b>${rt}</b>, que não tem o atributo <code>${t.v}</code>.`,'Um objeto só tem os atributos declarados na classe dele (ou herdados da mãe).',`Confira o nome ou declare <code>${t.v}</code> na classe ${rt}.`);continue}
    if(ff.f.priv&&enc.cls?.name!==ff.owner)add(t.line,`"${t.v}" é private em ${ff.owner}`,`Você acessou <code>${toks[i-2].v}.${t.v}</code> de fora da classe <b>${ff.owner}</b>.`,'<b>Encapsulamento</b>: atributos <code>private</code> só podem ser lidos/alterados por métodos da PRÓPRIA classe. Isso protege o objeto de receber valores inválidos ("has private access").',`Use um método público: <code>${toks[i-2].v}.get${cap(t.v)}()</code> para ler ou <code>${toks[i-2].v}.set${cap(t.v)}(valor)</code> para alterar (crie-os em ${ff.owner} se ainda não existem).`)}
  return{E:E.sort((a,b)=>a.line-b.line),toks,decls,ST};
}

