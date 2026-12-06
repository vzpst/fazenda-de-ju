/* Runtime: executa o JS gerado simulando a JVM (Scanner, println, exceções). */
/* ---------- runtime ---------- */
class JErr extends Error{constructor(k,a,b){super(k);this.k=k;this.a=a;this.b=b}}
Object.defineProperties(String.prototype,{__eq:{value(o){return this.valueOf()===String(o)},configurable:true},__eqi:{value(o){return this.toLowerCase()===String(o).toLowerCase()},configurable:true},__cmp:{value(o){return this<o?-1:this>o?1:0},configurable:true},__isEmpty:{value(){return this.length===0},configurable:true},__contains:{value(o){return this.includes(String(o))},configurable:true}});
/* objetos Java: toda classe do aluno herda de __JObject */
let __hashSeq=0x1b6d3586;
class __JObject{
  __hash(){if(!this.__h)this.__h=(__hashSeq=(__hashSeq*1103515245+12345)>>>0).toString(16).slice(0,8);return this.__h}
  toString(){return (this.constructor.__jname||'Object')+'@'+this.__hash()}
  hashCode(){return parseInt(this.__hash(),16)|0}
  __eq(o){const f=this.equals||this.equals$1;return f&&f!==__JObject.prototype.equals?!!f.call(this,o):this===o}
  equals(o){return this===o}
  __cmp(o){const f=this.compareTo||this.compareTo$1;if(!f)throw new TypeError('compareTo is not a function');return f.call(this,o)}
  __isEmpty(){const f=this.isEmpty||this.isEmpty$0;return f.call(this)}
  __contains(o){const f=this.contains||this.contains$1;return f.call(this,o)}
  getClass(){const n=this.constructor.__jname||'Object';return{getSimpleName:()=>n,getName:()=>n}}
}
__JObject.__jname='Object';
const __jeq=(a,b)=>a===b||(a!==null&&a!==undefined&&typeof a==='object'&&a.__eq?a.__eq(b):typeof a==='string'?a===String(b):false);
class __ArrayList extends __JObject{
  constructor(){super();this.a=[]}
  __ix(i,lim){if(typeof i!=='number'||i<0||i>=lim)throw new JErr('ioobe',i,this.a.length);return i}
  add(x,y){if(y!==undefined){this.__ix(x,this.a.length+1);this.a.splice(x,0,y)}else this.a.push(x);return true}
  get(i){return this.a[this.__ix(i,this.a.length)]}
  set(i,v){this.__ix(i,this.a.length);const o=this.a[i];this.a[i]=v;return o}
  size(){return this.a.length}
  remove(x){if(typeof x==='number'&&Number.isInteger(x)){this.__ix(x,this.a.length);return this.a.splice(x,1)[0]}const k=this.indexOf(x);if(k<0)return false;this.a.splice(k,1);return true}
  indexOf(x){return this.a.findIndex(e=>__jeq(e,x))}
  __contains(x){return this.indexOf(x)>=0}contains(x){return this.__contains(x)}
  __isEmpty(){return this.a.length===0}isEmpty(){return this.a.length===0}
  clear(){this.a.length=0}
  addAll(o){(o.a||o).forEach(x=>this.a.push(x));return true}
  [Symbol.iterator](){return this.a[Symbol.iterator]()}
  toString(){return '['+this.a.map(jstr).join(', ')+']'}
}
['add','get','set','size','remove','indexOf','contains','isEmpty','clear','addAll'].forEach(m=>{for(let k=0;k<=3;k++)__ArrayList.prototype[m+'$'+k]=__ArrayList.prototype[m]});
__ArrayList.__jname='ArrayList';
class __Random extends __JObject{nextInt(a,b){if(b!==undefined)return a+Math.floor(Math.random()*(b-a));return Math.floor(Math.random()*a)}nextDouble(){return Math.random()}nextBoolean(){return Math.random()<.5}}
__Random.__jname='Random';
function __arrWrap(arr){return new Proxy(arr,{get(t,k){if(typeof k==='string'&&/^-?\d+$/.test(k)){const i=+k;if(i<0||i>=t.length)throw new JErr('aioobe',i,t.length)}return t[k]},
  set(t,k,v){if(typeof k==='string'&&/^-?\d+$/.test(k)){const i=+k;if(i<0||i>=t.length)throw new JErr('aioobe',i,t.length)}t[k]=v;return true}})}
function __arr(n,def){if(typeof n!=='number'||n<0)throw new RangeError('Invalid array length');return __arrWrap(new Array(n).fill(def===undefined?0:def))}
function __arrL(a){return __arrWrap(a)}
function jstr(x){if(x===null)return'null';if(x===undefined)return'';if(typeof x==='number'){if(Object.is(x,-0))return'0';return String(x)}if(Array.isArray(x))return'[I@1b6d3586';if(typeof x==='object'&&typeof x.toString==='function')return String(x.toString());return String(x)}
function jfmt(f,a){let k=0;return String(f).replace(/%([-+0 ,#]*)(\d+)?(?:\.(\d+))?([dfscbnx%])/g,(m,fl,w,p,c)=>{if(c==='n')return'\n';if(c==='%')return'%';const v=a[k++];let s;
  if(v===undefined)throw new JErr('fmtmiss',m);
  if(c==='d'){if(typeof v!=='number'||!Number.isInteger(v))throw new JErr('fmt',m,v);s=String(v)}else if(c==='f'){if(typeof v!=='number')throw new JErr('fmt',m,v);s=Number(v).toFixed(p!==undefined?+p:6)}else if(c==='b')s=String(!!v);else if(c==='c')s=String(v);else s=jstr(v);
  if(fl.includes(',')&&(c==='d'||c==='f')){const[ip,dp]=s.split('.');s=ip.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(dp?'.'+dp:'')}
  if(w&&s.length<+w)s=fl.includes('-')?s.padEnd(+w):s.padStart(+w,fl.includes('0')?'0':' ');return s})}
function makeScanner(text,echo){let p=0;const s=text||'';
  const ws=()=>{while(p<s.length&&/\s/.test(s[p]))p++};
  const tok=()=>{ws();if(p>=s.length)throw new JErr('noinput');const st=p;while(p<s.length&&!/\s/.test(s[p]))p++;const v=s.slice(st,p);echo(v);return v};
  const num=(v,re,ty)=>{if(!re.test(v))throw new JErr('mismatch',v,ty);return Number(v.replace(',','.'))};
  return{next:tok,nextInt:()=>num(tok(),/^[+-]?\d+$/,'int'),nextLong:()=>num(tok(),/^[+-]?\d+$/,'long'),nextDouble:()=>num(tok(),/^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/,'double'),nextFloat:()=>num(tok(),/^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/,'float'),
    nextBoolean:()=>{const v=tok();if(!/^(true|false)$/i.test(v))throw new JErr('mismatch',v,'boolean');return v.toLowerCase()==='true'},
    nextLine:()=>{if(p>=s.length)throw new JErr('noinput');let e=s.indexOf('\n',p);if(e<0)e=s.length;const v=s.slice(p,e).replace(/\r$/,'');p=e+1;echo(v);return v},
    hasNext:()=>{ws();return p<s.length},hasNextInt:()=>{ws();return /^[+-]?\d+(\s|$)/.test(s.slice(p))},close:()=>{}}}
function execJava(js,input){
  const out=[],disp=[];let ticks=0;
  const P=x=>{out.push(x);disp.push({k:'o',v:x})};
  const api={__println:(x)=>P((arguments.length,x===undefined?'':jstr(x))+'\n'),__print:x=>P(jstr(x)),__printf:(f,...a)=>P(jfmt(f,a)),__format:(f,...a)=>P(jfmt(f,a)),
    __sc:makeScanner(input,v=>disp.push({k:'i',v})),__t:()=>{if(++ticks>100000)throw new JErr('loop');return true},
    __idiv:(a,b)=>{if(b===0)throw new JErr('div0');return Math.trunc(a/b)},__int:x=>typeof x==='string'?x.charCodeAt(0):Math.trunc(x),__chr:x=>typeof x==='number'?String.fromCharCode(x):x,
    __D:v=>typeof v==='number'&&Number.isInteger(v)?v+'.0':jstr(v),__arr,__arrL,__ArrayList,__Random,__JObject,Math,
    Integer:{parseInt:s=>{if(!/^\s*[+-]?\d+\s*$/.test(s))throw new JErr('nfe',s);return parseInt(s)},MAX_VALUE:2147483647,MIN_VALUE:-2147483648,toString:x=>jstr(x)},
    Double:{parseDouble:s=>{const n=Number(String(s).trim());if(isNaN(n))throw new JErr('nfe',s);return n},toString:x=>jstr(x)},
    Character:{toUpperCase:c=>String(c).toUpperCase(),toLowerCase:c=>String(c).toLowerCase(),isDigit:c=>/\d/.test(c),isLetter:c=>/\p{L}/u.test(c)},
    __Str:{valueOf:x=>jstr(x),format:(f,...a)=>jfmt(f,a)}};
  let err=null;
  try{new Function(...Object.keys(api),js)(...Object.values(api))}catch(e){err=e}
  return{out:out.join(''),disp,err};
}
function rtError(e,inTest){
  const k=e.k;
  if(k==='noinput')return{title:'O programa pediu mais dados do que havia',what:'Uma leitura <code>sc.next...()</code> foi executada, mas não sobrou nenhum valor para ler (em Java: <i>NoSuchElementException</i>).',why:'Cada <code>sc.nextInt()</code> / <code>next()</code> / <code>nextDouble()</code> consome UM valor digitado. Se o laço lê mais vezes do que deveria — ou não para quando deveria — o "teclado acaba".',how:inTest?'Confira a condição de parada (ex.: parar quando ler 0 ou F) e se você não está lendo algo duas vezes por volta.':'Preencha a caixa ⌨️ <b>Entradas</b> com um valor por linha, ou confira se o laço para quando deveria.'};
  if(k==='mismatch')return{title:'Tipo de dado errado na leitura',what:`O Scanner tentou ler um <b>${e.b}</b>, mas encontrou <code>${esc(e.a)}</code> (em Java: <i>InputMismatchException</i>).`,why:'Cada método do Scanner espera um formato: <code>nextInt()</code> só aceita inteiros, <code>nextDouble()</code> aceita decimais, <code>next()</code> aceita qualquer palavra.',how:inTest?'Confira se a ORDEM das suas leituras bate com a ordem pedida no enunciado e se o tipo de cada leitura está certo.':'Confira os valores na caixa Entradas, ou o método de leitura usado.'};
  if(k==='loop')return{title:'Laço infinito detectado ♾️',what:'O programa repetiu mais de 100.000 vezes e foi interrompido.',why:'Um laço só termina quando a condição fica <b>false</b>. Se nada dentro dele muda a variável da condição (ex.: esqueceu o <code>i++</code>, ou de ler o próximo valor), ele roda para sempre.',how:'Garanta que, a cada volta, algo aproxima a condição do fim — e confira se o sinal (&lt;, &gt;, !=) está correto.'};
  if(k==='div0')return{title:'Divisão por zero',what:'Uma divisão de inteiros por 0 aconteceu (<i>ArithmeticException: / by zero</i>).',why:'Não existe resultado inteiro para divisão por zero, então o Java encerra o programa.',how:'Antes de dividir, teste com um if se o divisor é diferente de 0 (ex.: quando nenhum valor foi digitado).'};
  if(k==='fmt')return{title:'Formato do printf incompatível',what:`O formato <code>${e.a}</code> recebeu o valor <code>${esc(jstr(e.b))}</code>.`,why:'<code>%d</code> é só para inteiros e <code>%f</code> só para decimais. Misturar dá <i>IllegalFormatConversionException</i>.',how:'Use <code>%.2f</code> para double e <code>%d</code> para int.'};
  if(k==='nfe')return{title:'Texto não é um número',what:`Tentou converter <code>${esc(e.a)}</code> em número (<i>NumberFormatException</i>).`,why:'parseInt/parseDouble só funcionam com textos numéricos.',how:'Verifique o texto antes de converter.'};
  if(k==='aioobe')return{title:'Posição fora do vetor',what:`Tentou acessar a posição <b>${e.a}</b> de um vetor com <b>${e.b}</b> posições (<i>ArrayIndexOutOfBoundsException</i>).`,why:`As posições de um vetor vão de <b>0</b> até <b>tamanho-1</b> (aqui: 0 a ${e.b-1}). O erro clássico é usar <code>&lt;=</code> no for em vez de <code>&lt;</code>.`,how:'Confira os limites do laço: <code>for (int i = 0; i &lt; v.length; i++)</code>.'};
  if(k==='ioobe')return{title:'Posição fora da lista',what:`Tentou acessar a posição <b>${e.a}</b> de uma ArrayList com <b>${e.b}</b> elementos (<i>IndexOutOfBoundsException</i>).`,why:`Uma lista com ${e.b} elementos tem posições de 0 a ${e.b-1}. Lista vazia não tem posição nenhuma!`,how:'Use <code>i &lt; lista.size()</code> no laço, ou confira se a lista não está vazia antes do <code>get</code>.'};
  if(e instanceof TypeError&&/(null|undefined)/.test(e.message)&&/(reading|properties|setting)/.test(e.message))return{title:'Objeto nulo (NullPointerException)',what:'Você chamou um método ou acessou um atributo de uma variável que vale <code>null</code> — ela ainda não aponta para nenhum objeto.',why:'Declarar <code>Vaca v;</code> só cria a "etiqueta". O objeto só existe depois de <code>new Vaca(...)</code>. Atributos de tipo objeto (ex.: <code>ArrayList</code>) começam como <code>null</code> se você não fizer <code>new</code>.',how:'Crie o objeto antes de usar: <code>lista = new ArrayList&lt;&gt;();</code> (geralmente no construtor).'};
  if(e instanceof TypeError&&/is not a function/.test(e.message)){const m=(e.message.match(/\.?([\w$]+) is not a function/)||[])[1]||'?';return{title:'Método inexistente',what:`O método <code>${esc(m.replace(/\$\d+$/,''))}</code> não existe nesse objeto (ou o simulador não o conhece).`,why:'Cada classe só tem os métodos que foram escritos nela (ou herdados). Confira o nome exato — Java diferencia maiúsculas.',how:'Verifique o nome do método e em qual classe ele foi declarado.'}}
  if(e instanceof RangeError&&/call stack/.test(e.message))return{title:'Recursão infinita (StackOverflowError)',what:'Um método chamou a si mesmo sem parar.',why:'Todo método recursivo precisa de um caso base que para as chamadas. Também acontece quando um getter chama ele mesmo em vez de devolver o atributo.',how:'Confira se o método devolve <code>this.atributo</code> e não chama a si próprio.'};
  if(e instanceof RangeError&&/Invalid array length/.test(e.message))return{title:'Tamanho de vetor inválido',what:'Um vetor foi criado com tamanho negativo.',why:'Vetores precisam de tamanho ≥ 0.',how:'Confira o valor usado no new tipo[tamanho].'};
  return{title:'Erro durante a execução',what:`O simulador encontrou um problema: <code>${esc(e.message||String(e))}</code>`,why:'Pode ser uma construção Java que este simulador ainda não suporta (ele cobre: variáveis, if/else, switch, laços, vetores, Scanner, String, Math, classes, herança, interfaces e ArrayList), ou uma chamada de método inexistente.',how:'Confira a escrita dos métodos (ex.: <code>sc.nextInt()</code>, <code>.charAt(0)</code>, <code>.equals()</code>) e simplifique a linha suspeita.'};
}
function norm(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/(\d),(\d)/g,'$1.$2').replace(/\d+\.\d+/g,m=>String(Math.round(parseFloat(m)*100)/100))}
function stripCode(toks){return toks.filter(t=>t.t!=='str'&&t.t!=='chr').map(t=>t.v).join(' ')}
function compile(src){const a=analyze(src);if(a.E.length)return{errors:a.E};try{const js=transpile(a.toks,a.decls,a.ST);new Function(js);return{js,toks:a.toks}}catch(e){return{errors:[{line:0,title:'Estrutura que o simulador não entendeu',what:'O código passou pelas checagens básicas, mas a estrutura não pôde ser montada.',why:'Pode ser algo que o simulador não cobre (lambdas, genéricos complexos, classes internas) ou uma combinação de símbolos fora do lugar.',how:'Revise a linha que você mexeu por último. Detalhe técnico: <code>'+esc(e.message)+'</code>'}]}}}
function runTests(ch,js){
  for(let n=0;n<ch.tests.length;n++){const T=ch.tests[n];const r=execJava(js,T.in);const o=norm(r.out);
    if(r.err)return{ok:false,n,T,r,rt:rtError(r.err,true)};
    let pos=0;for(const w of T.want){const re=new RegExp(w,'m');const sub=T.ord?o.slice(pos):o;const m=re.exec(sub);if(!m)return{ok:false,n,T,r,miss:w};if(T.ord)pos+=m.index+m[0].length}
    for(const w of T.not||[])if(new RegExp(w,'m').test(o))return{ok:false,n,T,r,extra:w};
    if(T.count){const c=(o.match(new RegExp(T.count[0],'g'))||[]).length;if(T.ord?c!==T.count[1]:c<T.count[1])return{ok:false,n,T,r,count:c}}
  }return{ok:true}}

