/* Tutora automática (SEM IA): tudo roda no navegador, de graça, e nada é enviado.
   Ela usa o compilador/simulador do próprio jogo + regras + a base em knowledge.js.
   Entrada: pergunta/enunciado/mensagem de erro (q) e código opcional (code).
   Saída: {title, secs:[{t,html,cls}], topics:[ids], ex:{task,hints,sol,from}|null} */

const T_READ={nextInt:'um número inteiro',nextDouble:'um número decimal',nextFloat:'um número decimal',nextLong:'um número inteiro grande',next:'uma palavra',nextLine:'uma linha inteira de texto',nextBoolean:'true ou false'};
const T_TYPES='int|double|float|long|short|byte|char|boolean|String';
const T_TYPEPT={int:'número inteiro',double:'número decimal',float:'número decimal',long:'inteiro grande',short:'inteiro pequeno',byte:'inteiro pequeno',char:'um caractere',boolean:'verdadeiro/falso',String:'texto'};
const T_ADV=['saida','variaveis','operadores','entrada','logicos','if','switch','for','while','acumulador','vetores','string','math','metodos','classes','construtor','encapsulamento','arraylist','heranca','polimorfismo','abstrata'];
const T_JKW=new Set('if else for while do switch case default break continue return new class interface extends implements this super static public private protected final abstract void int double float long short byte char boolean String true false null instanceof import package try catch throw throws'.split(' '));
const tnorm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const mdi=s=>inl(esc(s));                       // markdown de uma linha → html seguro
const lineOf=(s,i)=>s.slice(0,i).split('\n').length;

/* troca textos e comentários por espaços (mesmo tamanho → linhas e posições continuam iguais) */
function cleanSrc(s){return s.replace(/"(?:\\.|[^"\\\n])*"/g,m=>'"'+' '.repeat(Math.max(0,m.length-2))+'"')
  .replace(/'(?:\\.|[^'\\\n])'/g,m=>"'"+' '.repeat(m.length-2)+"'")
  .replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' ')).replace(/\/\/[^\n]*/g,m=>' '.repeat(m.length))}
function closeOf(s,i){const o=s[i],c=o==='('?')':o==='{'?'}':']';let d=0;for(let k=i;k<s.length;k++){if(s[k]===o)d++;else if(s[k]===c&&--d===0)return k}return -1}
/* corpo de um comando (if/for/while...) cuja condição fecha em e: bloco {…} ou uma instrução */
function bodyAfter(s,e){let k=e+1;while(/\s/.test(s[k]||''))k++;if(s[k]==='{'){const z=closeOf(s,k);return{a:k,b:z<0?s.length:z,txt:s.slice(k+1,z<0?s.length:z)}}
  const z=s.indexOf(';',k);return{a:k,b:z<0?s.length:z,txt:s.slice(k,z<0?s.length:z+1)}}

/* ---------------- reconhecer o que o aluno mandou ---------------- */
const looksCode=s=>/(System\.out|public\s+class|static\s+void|;\s*$|^\s*[{}]\s*$|\b(int|double|String)\s+\w+\s*=)/m.test(s)&&(s.match(/;/g)||[]).length>=1;
const isStatement=n=>/\b(faca|escreva|crie|desenvolva|elabore|implemente|construa|fazer|criar|escrever)\b[^.?!]{0,60}\b(programa|algoritmo|codigo|classe|metodo|sistema|aplicacao|calculadora)\b/.test(n)||/(^|\s)(leia|que leia|receba)\s/.test(n)||/^\s*(questao|exercicio|enunciado)\b/.test(n);

function tutorAnalyze(q,code,input){q=(q||'').trim();code=(code||'').replace(/\r/g,'');
  if(!code.trim()&&q&&looksCode(q)&&q.split('\n').length>1){code=q;q=''}
  const n=tnorm(q),errs=ERRMSG.filter(e=>e.re.test(q));
  if(code.trim()){const r=tCode(code,input);
    if(errs.length)r.secs.unshift(tErrSec(errs));
    else if(q){const qt=tTopicsOf(n).slice(0,1);if(qt.length&&!r.topics.includes(qt[0].id)){const k=KBI[qt[0].id];r.secs.splice(1,0,{t:'💬 Sobre a sua pergunta: '+k.t,html:md(k.explain)+`<pre class="ex">${esc(k.example)}</pre>`});r.topics.unshift(k.id)}}
    return r}
  if(!q)return null;
  if(errs.length)return tErrMsg(q,errs);
  if(/^(oi+|ola|bom dia|boa tarde|boa noite|e ai|hey)\b/.test(n)&&n.length<25)return tHello();
  if(isStatement(n)){const st=tStatement(q,n);if(st)return st}
  return tQuestion(q,n)}

/* ---------------- 1) CÓDIGO ---------------- */
function tWrap(src){const clean=cleanSrc(src);
  if(/\b(class|interface)\s+\w+/.test(clean))return{src,map:null,added:''};
  const lines=src.split('\n'),out=[],map=[],push=(l,o)=>{out.push(l);map.push(o)};
  const hasMain=/\bstatic\s+void\s+main\s*\(/.test(clean),hasMethods=/^\s*(public\s+|private\s+)?static\s+[\w<>[\]]+\s+\w+\s*\([^)]*\)\s*\{/m.test(clean);
  const scM=clean.match(/\b(\w+)\.next(Int|Double|Line|Float|Long|Boolean)?\s*\(/);
  const needSc=!hasMain&&!hasMethods&&scM&&!/\bScanner\s+\w+\s*=/.test(clean);
  lines.forEach((l,i)=>{if(/^\s*import\s/.test(l))push(l,i+1)});
  // num trecho, o cabeçalho (imports) costuma ficar de fora: completamos para conseguir testar
  if(!hasMain&&(needSc||/\bScanner\b/.test(clean))&&!/import\s+java\.util\.(Scanner|\*)/.test(clean))push('import java.util.Scanner;',0);
  if(!hasMain&&/\bArrayList\b/.test(clean)&&!/import\s+java\.util\.(ArrayList|\*)/.test(clean))push('import java.util.ArrayList;',0);
  push('public class Main {',0);
  const inMain=!hasMain&&!hasMethods;
  if(inMain){push('public static void main(String[] args) {',0);if(needSc)push(`Scanner ${scM[1]} = new Scanner(System.in);`,0)}
  lines.forEach((l,i)=>{if(!/^\s*import\s/.test(l))push(l,i+1)});
  if(inMain)push('}',0);push('}',0);
  return{src:out.join('\n'),map,added:inMain?(needSc?'main+scanner':'main'):'class',imp:out.some((l,i)=>!map[i]&&/^import/.test(l))}}
function tMapLine(w,l){if(!w.map||!l)return l;for(let k=l-1;k>=0;k--)if(w.map[k])return w.map[k];return 0}

function tCode(src,input){const secs=[],K=cleanSrc(src),topics=tCodeTopics(K);const w=tWrap(src);
  let r;try{r=compile(w.src)}catch(e){r={errors:[{line:0,title:'O simulador não conseguiu ler este código',what:'Algo neste código está fora do que o simulador do jogo entende.',why:'O simulador cobre o Java dos cursos introdutórios (variáveis, if, switch, laços, vetores, Scanner, String, Math, classes, herança, interfaces, ArrayList).',how:'Confira as chaves e os parênteses, ou tente mandar só o trecho com dúvida.'}]}}
  const noMain=!/\bstatic\s+void\s+main\s*\(/.test(cleanSrc(w.src));
  if(w.added)secs.push({t:'',html:`<p class="tnote">ℹ️ ${w.added==='class'?'Seu código não tinha <code>class</code>/<code>main</code>: coloquei dentro de uma classe só para analisar.':'Seu código é um <b>trecho</b> (sem <code>class</code> e <code>main</code>): coloquei dentro de um <code>main</code> só para testar'+(w.added==='main+scanner'?' e criei o <code>Scanner</code> que ele usa':'')+(w.imp?' (e coloquei o <code>import</code> que faltava)':'')+'. Os números de linha abaixo são os do <b>seu</b> trecho.'}</p>`});
  let status='ok',runSec=null;
  if(r.errors){status='err';const es=r.errors.slice(0,2);
    secs.push({t:'❌ O código não compila',cls:'bad',html:`<p>O Java nem chega a rodar enquanto houver erro de compilação. Corrija <b>um de cada vez</b>, começando pelo primeiro.</p>`+es.map(e=>{const l=tMapLine(w,e.line);return`<h5>${esc(e.title)}</h5>${errBody({...e,line:l>0&&l<=src.split('\n').length?l:0},src)}`}).join('')+(r.errors.length>2?`<p><small>+ ${r.errors.length-2} outro(s) aviso(s) — muitas vezes eles somem quando o primeiro é corrigido.</small></p>`:'')});
    const t1=tErrTopic(r.errors[0]);if(t1&&!topics.includes(t1))topics.unshift(t1)}
  else if(noMain){secs.push({t:'✅ Compila',cls:'good',html:'<p>Não encontrei erros de compilação. Como não há um método <code>main</code>, não dá para rodar sozinho — para testar, crie um <code>main</code> que use estas classes.</p>'})}
  else{let u,auto='';const inp=(input||'').trim();
    try{u=execJava(r.js,inp);if(!inp&&u.err&&u.err.k==='noinput'){auto='7\n3\n5\n2\n8\n4\n6\n1\n9\n0';u=execJava(r.js,auto)}}catch(e){u={disp:[],err:e}}
    const tr=u.disp.map(d=>d.k==='i'?d.v+'   ⟵ digitado\n':d.v).join('');const shown=tr.length>1500?tr.slice(0,1500)+'\n… (cortei a saída aqui)':tr;
    const used=inp?'com as entradas que você informou':auto?'com entradas de teste que eu inventei (7, 3, 5, 2, 8, 4, 6, 1, 9, 0) — para escolher outras, use o campo <b>Entradas para testar</b>':'';
    let h=`<p>Compilei e rodei o programa${used?' '+used:''}. Esta foi a tela:</p><pre class="ex small">${esc(shown||'(o programa não mostrou nada)')}</pre>`;
    if(u.err&&u.err.k==='noinput'&&auto)h+='<p><small>O programa pediu mais entradas do que as que eu usei. Se ele só para com um valor específico (ex.: "fim" ou 1234), informe as entradas no campo abaixo da pergunta.</small></p>';
    else if(u.err&&u.err.k==='noinput')h+='<p><small>⚠️ O programa pediu mais entradas do que as informadas.</small></p>';
    else if(u.err){status='rt';const x=rtError(u.err,false);h+=`<h5>💥 ${x.title}</h5><p><b>🤔 O que aconteceu:</b> ${x.what}</p><p><b>⚙️ Por que:</b> ${x.why}</p><p><b>🛠 Como corrigir:</b> ${x.how}</p>`;
      const tk={aioobe:'vetores',ioobe:'arraylist',loop:'while',div0:'operadores',mismatch:'entrada',nfe:'math'}[u.err.k];if(tk&&!topics.includes(tk))topics.unshift(tk)}
    runSec={t:status==='rt'?'💥 Compilou, mas deu erro ao rodar':'▶ Rodei o seu programa',cls:status==='rt'?'bad':'good',html:h}}
  secs.splice(w.added?1:0,0,{t:'🧾 Resumo',html:tSummary(src,K,status)});
  if(runSec)secs.push(runSec);
  const eL=new Set(status==='err'?r.errors.map(e=>tMapLine(w,e.line)):[]);const L=tLint(src,K).filter(f=>!eL.has(f.line));
  if(L.length)secs.push({t:'🔎 Pontos de atenção',cls:'warn',html:'<ul>'+L.slice(0,8).map(f=>`<li><b>Linha ${f.line}:</b> ${mdi(f.msg)}<br><small>🛠 ${mdi(f.fix)}</small></li>`).join('')+'</ul>'+(status==='ok'?'<p><small>Estes avisos vêm de regras sobre erros comuns. Nem todo aviso é erro — confira se faz sentido no seu caso.</small></p>':'')});
  else if(status==='ok')secs.push({t:'🔎 Pontos de atenção',cls:'good',html:'<p>Não encontrei nenhum dos erros comuns que eu conheço (ponto e vírgula depois do <code>if</code>, <code>==</code> com texto, divisão inteira, <code>&lt;=</code> com <code>length</code>, laço que não anda, <code>break</code> faltando…). Lembre: rodar sem erro não garante que a lógica está certa — compare a saída com o que o exercício pede.</p>'});
  const LX=tLines(src,K);
  if(LX.length)secs.push({t:'📖 Linha por linha',html:`<details ${LX.length<=14?'open':''}><summary>${LX.length} linha(s) explicada(s)</summary><ul class="tlines">${LX.map(x=>`<li><span class="tln">${x.n}</span> <code>${esc(x.code.length>70?x.code.slice(0,70)+'…':x.code)}</code><br>${mdi(x.ex)}</li>`).join('')}</ul></details>`});
  const main=tMainTopic(topics);
  return{title:status==='err'?'Análise do código: erro de compilação':status==='rt'?'Análise do código: erro ao rodar':'Análise do código',secs,topics:tOrderTopics(topics),ex:main?{...KBI[main].ex,from:main}:null}}

/* temas usados no código */
const T_FEAT=[['saida',/System\.out\.print/],['variaveis',/\b(int|double|String|boolean|char)\s+\w+\s*[=;,]/],['entrada',/\bScanner\b/],['operadores',/%|\w\s*\/\s*[\w(]/],
 ['logicos',/&&|\|\|/],['if',/\bif\s*\(/],['switch',/\bswitch\s*\(/],['for',/\bfor\s*\(/],['while',/\bwhile\s*\(/],['acumulador',/\b\w+\s*\+=|^\s*\w+\s*\+\+\s*;/m],
 ['vetores',/\w\s*\[\s*\]\s*(?!args\b)\w|new\s+\w+\s*\[/],['string',/\.(equals|equalsIgnoreCase|charAt|substring|toUpperCase|toLowerCase|contains|indexOf|trim)\s*\(|\.length\(\)/],
 ['math',/\bMath\.|\((int|double)\)|parseInt|parseDouble/],['metodos',/\bstatic\s+(?!void\s+main)[\w<>[\]]+\s+\w+\s*\(/],
 ['classes',/\bclass\s+(?!Main\b)\w+|new\s+(?!Scanner|ArrayList|Random|String\b)[A-Z]\w*\s*\(/],['construtor',/\bthis\.\w+\s*=/],['encapsulamento',/\bprivate\s/],
 ['arraylist',/\bArrayList\b/],['heranca',/\bextends\b/],['polimorfismo',/@Override/],['abstrata',/\babstract\b|\binterface\b|\bimplements\b/]];
function tCodeTopics(K){return T_FEAT.filter(([,re])=>re.test(K)).map(([k])=>k)}
const tOrderTopics=ts=>[...new Set(ts)].filter(k=>KBI[k]);
function tMainTopic(ts){let best=null,bi=-1;for(const k of ts){const i=T_ADV.indexOf(k);if(i>bi){bi=i;best=k}}return best||ts[0]||null}
function tErrTopic(e){const s=(e.title+' '+e.what).toLowerCase();
  return /scanner|leitura/.test(s)?'entrada':/vetor|índice/.test(s)?'vetores':/return|método/.test(s)?'metodos':/construtor/.test(s)?'construtor':/private/.test(s)?'encapsulamento':/abstrat|interface/.test(s)?'abstrata':/string|texto/.test(s)?'string':/tipo|double|int\b/.test(s)?'variaveis':null}

/* resumo do que o programa faz */
function tSummary(src,K,status){const it=[],cnt=re=>(K.match(re)||[]).length;
  const cls=[...K.matchAll(/\b(?:abstract\s+)?(class|interface)\s+(\w+)(?:\s+extends\s+(\w+))?/g)];
  const own=cls.filter(m=>m[2]!=='Main');
  if(own.length)it.push(`Define ${own.length===1?'a classe':'as classes'} ${own.map(m=>'`'+m[2]+'`'+(m[3]?' (filha de `'+m[3]+'`)':'')+(m[1]==='interface'?' (interface)':'')).join(', ')}.`);
  const reads=[...K.matchAll(/\.(nextInt|nextDouble|nextLine|next|nextFloat|nextLong|nextBoolean)\s*\(/g)];
  if(reads.length){const kinds=[...new Set(reads.map(m=>T_READ[m[1]]))];it.push(`Lê do teclado ${reads.length} vez(es) no código: ${kinds.join(', ')}.`)}
  const vars=[...K.matchAll(new RegExp(`\\b(${T_TYPES})(\\[\\])?\\s+(\\w+)\\s*[=;,)]`,'g'))].filter(m=>m[3]!=='args');
  if(vars.length)it.push(`Usa ${vars.length} variável(is)/parâmetro(s): ${vars.slice(0,8).map(m=>'`'+m[3]+'`'+' ('+m[1]+(m[2]?'[]':'')+')').join(', ')}${vars.length>8?'…':''}.`);
  const ifs=cnt(/\bif\s*\(/g),sw=cnt(/\bswitch\s*\(/g),fo=cnt(/\bfor\s*\(/g),wh=cnt(/\bwhile\s*\(/g),dw=cnt(/\bdo\s*\{/g);
  if(ifs||sw)it.push('Toma decisões com '+[ifs&&ifs+'× `if`',sw&&sw+'× `switch`'].filter(Boolean).join(' e ')+'.');
  if(fo||wh)it.push('Repete instruções com '+[fo&&fo+'× `for`',wh-dw>0&&(wh-dw)+'× `while`',dw&&dw+'× `do-while`'].filter(Boolean).join(', ')+'.');
  const meth=[...K.matchAll(/^\s*((?:public|private|protected|static|final|abstract)\s+)*([\w<>[\]]+)\s+(\w+)\s*\([^)]*\)\s*\{/gm)].filter(m=>!T_JKW.has(m[3])&&m[3]!=='main'&&!['new','return','else'].includes(m[2]));
  if(meth.length)it.push(`Tem ${meth.length} método(s) além do main: ${[...new Set(meth.map(m=>'`'+m[3]+'()`'))].slice(0,6).join(', ')}.`);
  const outs=cnt(/System\.out\.print/g);if(outs)it.push(`Mostra informações na tela em ${outs} ponto(s) do código.`);
  if(!it.length)it.push('É um trecho curto, sem leitura, decisões ou laços.');
  return'<ul>'+it.map(x=>`<li>${mdi(x)}</li>`).join('')+'</ul>'+(status==='err'?'':'')}

/* explicação linha a linha (regras) */
function tCond(c){return c.replace(/(\w+(?:\[\w+\])?)\.equals(IgnoreCase)?\(\s*([^)]*)\)/g,(_,a,ic,b)=>`${a} igual a ${b}${ic?' (ignorando maiúsculas)':''}`)
  .replace(/(\w+)\s*%\s*(\w+)/g,'o resto de $1 ÷ $2').replace(/\s*&&\s*/g,' E ').replace(/\s*\|\|\s*/g,' OU ').replace(/\s*==\s*/g,' igual a ').replace(/\s*!=\s*/g,' diferente de ')
  .replace(/\s*>=\s*/g,' maior ou igual a ').replace(/\s*<=\s*/g,' menor ou igual a ').replace(/\s*>\s*/g,' maior que ').replace(/\s*<\s*/g,' menor que ').replace(/!\s*(\w)/g,'NÃO $1').replace(/\s+/g,' ').trim()}
function tPrintArg(a){a=a.trim();if(!a)return'uma linha em branco';if(/^"[^"]*"$/.test(a))return`o texto ${a}`;if(/^\w+$/.test(a))return`o valor de \`${a}\``;
  if(/"/.test(a)&&/\+/.test(a))return'texto e valores juntos (o `+` com texto **junta**)';return`o resultado de \`${a.length>40?a.slice(0,40)+'…':a}\``}
function tLines(src,K){const R=src.split('\n'),C=K.split('\n'),out=[];const classes=new Set([...K.matchAll(/\b(?:class|interface)\s+(\w+)/g)].map(m=>m[1]));
  for(let i=0;i<R.length&&out.length<45;i++){const raw=R[i].trim(),k=C[i].trim();if(!k||/^[{}();\s]*$/.test(k))continue;const ex=tLine(raw,k,classes);if(ex)out.push({n:i+1,code:raw,ex})}
  return out}
function tLine(L,K,classes){let m;const ty=T_TYPES;const arg=(s,re)=>{const mm=s.match(re);if(!mm)return null;const p=s.indexOf('(',mm.index+mm[0].length-1);const e=closeOf(s,p);return e<0?s.slice(p+1):s.slice(p+1,e)};
  if(/^import\s+java\.util\.Scanner/.test(K))return'Traz a ferramenta **Scanner**, que lê o que a pessoa digita.';
  if(/^import\s+java\.util\.(ArrayList|List|\*)/.test(K))return'Traz classes prontas do pacote `java.util` (como ArrayList e Scanner).';
  if((m=K.match(/^import\s+([\w.*]+)/)))return`Importa \`${m[1]}\` para poder usar neste arquivo.`;
  if((m=K.match(/^(?:public\s+)?(abstract\s+)?class\s+(\w+)(?:\s+extends\s+(\w+))?(?:\s+implements\s+([\w,\s]+?))?\s*\{?$/)))
    return`${m[1]?'Classe **abstrata** (molde incompleto, não pode usar `new`) ':'Começa a classe '}\`${m[2]}\`${m[3]?` — ela **herda** tudo de \`${m[3]}\``:''}${m[4]?` e **promete** os métodos de \`${m[4].trim()}\``:''}.${m[2]==='Main'?' Todo programa Java mora dentro de uma classe.':''}`;
  if((m=K.match(/^(?:public\s+)?interface\s+(\w+)/)))return`Cria a **interface** \`${m[1]}\`: uma lista de métodos que outras classes prometem ter.`;
  if(/^public\s+static\s+void\s+main\s*\(/.test(K))return'O método **main**: é por aqui que o programa começa a rodar.';
  if(/^@Override/.test(K))return'Avisa que o método abaixo **sobrescreve** (substitui) um método herdado.';
  if((m=K.match(/Scanner\s+(\w+)\s*=\s*new\s+Scanner\s*\(\s*System\.in\s*\)/)))return`Cria o leitor de teclado chamado \`${m[1]}\`.`;
  if((m=K.match(new RegExp(`^(?:final\\s+)?(${ty})\\s+(\\w+)\\s*=\\s*\\w+\\.(nextInt|nextDouble|nextLine|next|nextBoolean|nextLong|nextFloat)\\s*\\(\\)`))))return`Espera a pessoa digitar ${T_READ[m[3]]} e guarda na nova variável \`${m[2]}\` (${T_TYPEPT[m[1]]}).`;
  if((m=K.match(/^(\w+(?:\[\w+\])?)\s*=\s*\w+\.(nextInt|nextDouble|nextLine|next|nextBoolean|nextLong|nextFloat)\s*\(\)/)))return`Lê ${T_READ[m[2]]} e guarda em \`${m[1]}\` (o valor antigo é substituído).`;
  if((m=K.match(/^\w+\.nextLine\s*\(\)\s*;/)))return'Descarta o "Enter" que sobrou da leitura anterior (truque depois de `nextInt`/`nextDouble`).';
  if((m=K.match(/^(?:final\s+)?(\w+)(\[\])\s+(\w+)\s*=\s*new\s+\w+\s*\[(.+)\]\s*;/)))return`Cria o vetor \`${m[3]}\` com \`${m[4].trim()}\` posições (de 0 a ${/^\d+$/.test(m[4].trim())?(+m[4]-1):m[4].trim()+'-1'}), todas começando vazias/zeradas.`;
  if((m=K.match(/^(?:final\s+)?(\w+)\[\]\s+(\w+)\s*=\s*\{(.*)\}\s*;/)))return`Cria o vetor \`${m[2]}\` já com ${m[3].split(',').length} valor(es). O primeiro fica na posição 0.`;
  if((m=K.match(/^(?:final\s+)?(?:ArrayList|List)\s*<\s*(\w+)\s*>\s+(\w+)\s*=\s*new\s+ArrayList/)))return`Cria a lista \`${m[2]}\` (ArrayList de ${m[1]}), que começa vazia e cresce com \`add\`.`;
  if((m=K.match(/^(?:final\s+)?([A-Z]\w*)\s+(\w+)\s*=\s*new\s+([A-Z]\w*)\s*\((.*)\)\s*;/)))return`Cria um **objeto** da classe \`${m[3]}\` com \`new\`${m[4].trim()?' (passando valores para o construtor)':''} e guarda em \`${m[2]}\`${m[1]!==m[3]?` — a variável é do tipo \`${m[1]}\`, então isso é **polimorfismo**`:''}.`;
  if((m=K.match(new RegExp(`^(final\\s+)?(${ty})\\s+(\\w+)\\s*=\\s*(.+);$`)))&&!/,/.test(m[4]))return`${m[1]?'Cria a **constante**':'Cria a variável'} \`${m[3]}\` (${T_TYPEPT[m[2]]}) valendo \`${L.replace(/^.*?=\s*/,'').replace(/;\s*(\/\/.*)?$/,'')}\`.`;
  if((m=K.match(new RegExp(`^(${ty})\\s+([\\w\\s,=.]+);$`))))return`Cria ${m[2].split(',').length>1?'as variáveis':'a variável'} ${m[2].split(',').map(s=>'`'+s.split('=')[0].trim()+'`').join(', ')} (${T_TYPEPT[m[1]]}).`;
  if((m=K.match(/^(?:(?:public|private|protected)\s+)?(?:static\s+|final\s+)*(\w+)\s+(\w+)\s*;$/))&&!T_JKW.has(m[2]))return`Declara o atributo/variável \`${m[2]}\` do tipo \`${m[1]}\`${/private/.test(K)?' — **private**: só a própria classe mexe nele':''}.`;
  if(/^System\.out\.println\s*\(/.test(K))return`Mostra ${tPrintArg(arg(L,/println\s*\(/)||'')} e **pula** para a próxima linha.`;
  if(/^System\.out\.print\s*\(/.test(K))return`Mostra ${tPrintArg(arg(L,/print\s*\(/)||'')} **sem** pular linha.`;
  if(/^System\.out\.(printf|format)\s*\(/.test(K))return'Mostra um texto **formatado**: cada `%` é trocado por um valor (`%d` inteiro, `%.2f` decimal com 2 casas, `%s` texto, `%n` pula linha).';
  if(/^(\}\s*)?else\s+if\s*\(/.test(K))return`Se as condições de cima falharam, testa: ${tCond(arg(K,/if\s*\(/)||'')}.`;
  if(/^if\s*\(/.test(K)){const c=arg(K,/if\s*\(/)||'';const tail=K.slice(K.indexOf(c)+c.length+1).trim();return`Se ${tCond(c)} for **verdadeiro**, executa ${tail&&tail!=='{'?'a instrução desta mesma linha':'o bloco de baixo'}.`}
  if(/^(\}\s*)?else\b/.test(K))return'Senão (nenhuma condição de cima foi verdadeira), executa este bloco.';
  if((m=K.match(/^for\s*\(\s*(?:int\s+)?(\w+)\s*=\s*([^;]+);\s*\1\s*(<=|<|>=|>|!=)\s*([^;]+);\s*(\1\s*\+\+|\+\+\s*\1|\1\s*--|--\s*\1|\1\s*[+-]=\s*\w+)\s*\)/))){
    const [,v,a,op,b,st]=m;const up=/\+/.test(st);const step=/\+\+|--/.test(st)?(up?'1':'-1'):st.replace(/.*([+-])=\s*/,'$1');
    return`Repete com \`${v}\` começando em ${a.trim()}, enquanto \`${v} ${op} ${b.trim()}\`, ${up?'somando':'diminuindo'} ${step.replace('-','').replace('+','')} a cada volta${/^\d+$/.test(a.trim())&&/^\d+$/.test(b.trim())?` → ${Math.max(0,Math.floor(((op==='<='||op==='>='?1:0)+Math.abs(+b-(+a)))/Math.abs(+step.replace(/[^\d]/g,'')||1)))} volta(s)`:''}.`}
  if((m=K.match(/^for\s*\(\s*(?:final\s+)?(\w+)\s+(\w+)\s*:\s*(\w+)\s*\)/)))return`Para **cada** elemento de \`${m[3]}\`, guarda em \`${m[2]}\` e executa o bloco (for-each).`;
  if(/^(\}\s*)?while\s*\(.*\)\s*;$/.test(K))return`Fim do do-while: volta para o \`do\` enquanto ${tCond(arg(K,/while\s*\(/)||'')}.`;
  if(/^while\s*\(/.test(K)){const c=arg(K,/while\s*\(/)||'';return c.trim()==='true'?'Repete **para sempre** — só sai com `break` ou `return` lá dentro.':`Enquanto ${tCond(c)}, repete o bloco. Testa **antes** de cada volta.`}
  if(/^do\s*\{?$/.test(K))return'Começa um **do-while**: o bloco roda pelo menos uma vez antes de testar a condição.';
  if(/^switch\s*\(/.test(K))return`Compara \`${(arg(K,/switch\s*\(/)||'').trim()}\` com cada \`case\` abaixo.`;
  if((m=K.match(/^case\s+(.+?)\s*:/)))return`Se o valor for ${L.match(/^\s*case\s+(.+?)\s*:/)?.[1]||m[1]}, começa a executar daqui.`;
  if(/^default\s*:/.test(K))return'Se nenhum `case` combinou, executa daqui.';
  if(/^break\s*;/.test(K))return'Sai do `switch`/laço imediatamente.';
  if(/^continue\s*;/.test(K))return'Pula o resto desta volta e vai para a próxima.';
  if((m=K.match(/^return\s*(.*);/)))return m[1].trim()?`Devolve \`${L.replace(/^\s*return\s*/,'').replace(/;\s*(\/\/.*)?$/,'')}\` para quem chamou o método (e sai dele).`:'Sai do método.';
  if((m=K.match(/^super\s*\((.*)\)\s*;/)))return'Chama o **construtor da classe mãe** (precisa ser a primeira linha do construtor).';
  if((m=K.match(/^this\.(\w+)\s*=\s*(\w+)\s*;/)))return`Guarda o parâmetro \`${m[2]}\` no atributo \`${m[1]}\` **deste** objeto.`;
  if((m=K.match(/^((?:public|private|protected)\s+)?([A-Z]\w*)\s*\(([^)]*)\)\s*\{/))&&classes.has(m[2]))return`**Construtor** de \`${m[2]}\`: roda quando alguém faz \`new ${m[2]}(...)\`${m[3].trim()?` e recebe ${m[3].split(',').map(s=>'`'+s.trim()+'`').join(', ')}`:''}.`;
  if((m=K.match(/^((?:public|private|protected|static|final|abstract)\s+)*([\w<>[\]]+)\s+(\w+)\s*\(([^)]*)\)\s*(\{|;)/))&&!T_JKW.has(m[3])&&!['new','return','else'].includes(m[2])){
    const p=m[4].trim(),abs=m[5]===';';return`${abs?'Método **abstrato** (sem corpo — as filhas escrevem)':'Declara o método'} \`${m[3]}\`${p?' que recebe '+p.split(',').map(s=>'`'+s.trim()+'`').join(', '):' (sem parâmetros)'} e ${m[2]==='void'?'**não devolve** nada (void)':'devolve um `'+m[2]+'`'}${/\bstatic\b/.test(m[1]||'')?'; é `static`: pode ser chamado direto do main':''}.`}
  if((m=K.match(/^(\w+(?:\[[^\]]+\])?)\s*\+\+\s*;|^\+\+\s*(\w+)\s*;/)))return`Soma 1 em \`${m[1]||m[2]}\` (contador).`;
  if((m=K.match(/^(\w+(?:\[[^\]]+\])?)\s*--\s*;|^--\s*(\w+)\s*;/)))return`Diminui 1 de \`${m[1]||m[2]}\`.`;
  if((m=K.match(/^(\w+(?:\[[^\]]+\])?)\s*([+\-*/%])=\s*(.+);/))){const ops={'+':'Soma','-':'Subtrai','*':'Multiplica','/':'Divide','%':'Guarda o resto de'};const val=L.replace(/^.*?[+\-*/%]=\s*/,'').replace(/;\s*(\/\/.*)?$/,'');
    return m[2]==='+'?`Soma \`${val}\` ao que já havia em \`${m[1]}\` (acumulador).`:m[2]==='-'?`Tira \`${val}\` de \`${m[1]}\`.`:`${ops[m[2]]} \`${m[1]}\` por \`${val}\` e guarda o resultado nela mesma.`}
  if((m=K.match(/^(\w+(?:\.\w+)?(?:\[[^\]]+\])?)\s*=\s*(.+);/))){const val=L.replace(/^[^=]*=\s*/,'').replace(/;\s*(\/\/.*)?$/,'');
    if(new RegExp(`^${escRe(m[1])}\\s*\\+`).test(m[2].trim()))return`Pega o valor atual de \`${m[1]}\`, soma e guarda de volta (acumula).`;
    return`Guarda em \`${m[1]}\` o valor \`${val.length>45?val.slice(0,45)+'…':val}\` (o valor antigo é substituído).`}
  if((m=K.match(/^(\w+)\.(add|remove|set|clear)\s*\(/))){const d={add:'Coloca um item no fim da lista',remove:'Remove um item da lista',set:'Troca o item de uma posição da lista',clear:'Esvazia a lista'};return`${d[m[2]]} \`${m[1]}\`.`}
  if((m=K.match(/^(\w+)\.(\w+)\s*\((.*)\)\s*;/)))return`Chama o método \`${m[2]}()\` do objeto \`${m[1]}\`.`;
  if((m=K.match(/^(\w+)\s*\((.*)\)\s*;/))&&!T_JKW.has(m[1]))return`Chama o método \`${m[1]}()\`${m[2].trim()?' passando valores':''}.`;
  return null}

/* regras de erros comuns (o programa pode até compilar) */
function tLint(src,K){const F=[],seen=new Set(),add=(i,msg,fix)=>{const l=lineOf(K,i),key=l+msg;if(!seen.has(key)){seen.add(key);F.push({line:l,msg,fix})}};
  const intV=new Set(),dblV=new Set(),strV=new Set();
  const TV={int:intV,long:intV,short:intV,byte:intV,double:dblV,float:dblV,String:strV};
  for(const m of K.matchAll(/\b(int|long|short|byte|double|float|String)\s+(\w+)\b(?!\s*\()/g))TV[m[1]].add(m[2]);
  for(const m of K.matchAll(/\b(int|long|short|byte|double|float|String)\s+(\w+(?:\s*=\s*[^,;]+)?(?:\s*,\s*\w+(?:\s*=\s*[^,;]+)?)+)\s*;/g))for(const p of m[2].split(','))TV[m[1]].add(p.split('=')[0].trim());
  // 1) ; logo depois de if/for/while
  for(const m of K.matchAll(/\b(if|for|while)\s*\(/g)){const p=K.indexOf('(',m.index),e=closeOf(K,p);if(e<0)continue;
    if(/^\s*;/.test(K.slice(e+1))){if(m[1]==='while'&&/\}\s*$/.test(K.slice(0,m.index)))continue;
      add(m.index,`Tem um \`;\` logo depois do \`${m[1]} (...)\`.`,m[1]==='if'?'Esse `;` termina o if ali mesmo, e o bloco de baixo roda **sempre**. Apague o `;`.':'Esse `;` vira o corpo do laço (ele repete "nada"). Apague o `;`.')}}
  // 2) == com texto
  for(const m of K.matchAll(/([\w\]]+|"\s*")\s*(==|!=)\s*([\w[]+|"\s*")/g)){const a=m[1],b=m[3];if(a==='null'||b==='null')continue;
    if(a.startsWith('"')||b.startsWith('"')||strV.has(a)||strV.has(b))add(m.index,`Comparando texto com \`${m[2]}\`.`,`Para String use \`${m[2]==='!='?'!':''}a.equals(b)\`. O \`==\` compara se é o mesmo objeto na memória, e pode dar falso mesmo com textos iguais.`)}
  // 3) divisão inteira guardada em double
  const intOnly=ex=>/\//.test(ex)&&!/\d\.\d|\d[dDfF]\b|\(\s*double\s*\)|\bMath\.|\.\s*\w+\s*\(/.test(ex)&&(ex.match(/[A-Za-z_]\w*/g)||[]).every(v=>intV.has(v)||v==='length');
  for(const m of K.matchAll(/\b(?:double|float)\s+(\w+)\s*=\s*([^;]+);/g))if(intOnly(m[2]))add(m.index,`\`${m[1]}\` é decimal, mas a conta \`${m[2].trim()}\` só tem inteiros: a divisão corta os decimais **antes** de guardar.`,'Coloque um decimal na conta, por exemplo `/ 2.0`, ou converta: `(double) soma / qtd`.');
  for(const m of K.matchAll(/(?:^|[;{}]\s*)(\w+)\s*=\s*([^;=][^;]*);/g))if(dblV.has(m[1])&&intOnly(m[2]))add(m.index+m[0].indexOf(m[1]),`\`${m[1]}\` é decimal, mas \`${m[2].trim()}\` faz divisão entre inteiros (corta os decimais).`,'Use `(double)` em um dos lados ou divida por um número com ponto (`2.0`).');
  for(const m of K.matchAll(/\(\s*double\s*\)\s*\(\s*(\w+)\s*\/\s*(\w+)\s*\)/g))if(intV.has(m[1])&&(intV.has(m[2])||/^\d+$/.test(m[2])))add(m.index,'O `(double)` está sendo aplicado **depois** da divisão inteira, quando os decimais já foram perdidos.','Converta antes de dividir: `(double) a / b`.');
  // 4) <= com length/size
  for(const m of K.matchAll(/\bfor\s*\([^;]*;\s*(\w+)\s*<=\s*(\w+)\.(length\b|size\s*\(\))/g))add(m.index,`O laço vai até \`${m[1]} <= ${m[2]}.${m[3].replace(/\s/g,'')}\`: a última volta acessa uma posição que não existe.`,`As posições vão de 0 até o tamanho − 1. Use \`<\`: \`${m[1]} < ${m[2]}.${m[3].replace(/\s/g,'')}\`.`);
  // 5) for com condição e passo em direções opostas
  for(const m of K.matchAll(/\bfor\s*\(\s*(?:int\s+)?(\w+)\s*=[^;]*;\s*(\w+)\s*([<>])=?[^;]*;\s*([^)]*)\)/g)){if(m[1]!==m[2])continue;const st=m[4].replace(/\s/g,'');
    const up=new RegExp(`^(${m[1]}\\+\\+|\\+\\+${m[1]}|${m[1]}\\+=)`).test(st),dn=new RegExp(`^(${m[1]}--|--${m[1]}|${m[1]}-=)`).test(st);
    if((m[3]==='<'&&dn)||(m[3]==='>'&&up))add(m.index,`No \`for\`, a condição usa \`${m[3]}\` mas o passo ${up?'aumenta':'diminui'} \`${m[1]}\`: ou o laço nem começa, ou nunca termina.`,m[3]==='<'?`Para contar para cima use \`${m[1]}++\`; para contar para baixo, troque a condição para \`>\`.`:`Para contar para baixo use \`${m[1]}--\`; para contar para cima, troque a condição para \`<\`.`)}
  // 6) while cuja condição nunca muda
  for(const m of K.matchAll(/\bwhile\s*\(/g)){if(/\}\s*$/.test(K.slice(0,m.index)))continue;const p=K.indexOf('(',m.index),e=closeOf(K,p);if(e<0)continue;
    const cond=K.slice(p+1,e),body=bodyAfter(K,e).txt;
    if(/^\s*true\s*$/.test(cond)){if(!/\b(break|return)\b/.test(body))add(m.index,'`while (true)` sem `break` nem `return` lá dentro: o laço nunca termina.','Coloque um `if (...) break;` para sair quando terminar.');continue}
    if(/\w\s*\(/.test(cond.replace(/\.\s*(equals|equalsIgnoreCase|length|size)\s*\(/g,'.')))continue;
    const vars=[...new Set((cond.match(/(?<![.\w])[A-Za-z_]\w*/g)||[]).filter(v=>!T_JKW.has(v)))];if(!vars.length)continue;
    const changed=vars.some(v=>new RegExp(`(?<![.\\w])${v}\\s*(=(?!=)|\\+\\+|--|[+\\-*/%]=)|(\\+\\+|--)\\s*${v}\\b|\\b${v}\\s*\\.\\s*(add|remove|clear|set)\\s*\\(|(?<![.\\w])${v}\\s*\\[[^\\]]*\\]\\s*=(?!=)`).test(body));
    if(!changed&&!/\b(break|return)\b/.test(body))add(m.index,`Nada dentro do \`while\` muda ${vars.map(v=>'`'+v+'`').join(', ')}, que ${vars.length>1?'estão':'está'} na condição: se ela começar verdadeira, o laço nunca para.`,'Dentro do laço, atualize a variável da condição (ex.: `i++;` ou ler um novo valor com o Scanner).')}
  // 7) switch sem break
  for(const m of K.matchAll(/\bswitch\s*\(/g)){const p=K.indexOf('(',m.index),e=closeOf(K,p);if(e<0)continue;const b=bodyAfter(K,e);if(K[b.a]!=='{')continue;
    const parts=[...b.txt.matchAll(/\b(case\s+[^:]+|default)\s*:/g)];
    for(let i=0;i<parts.length-1;i++){const seg=b.txt.slice(parts[i].index+parts[i][0].length,parts[i+1].index);
      if(seg.replace(/[\s{}]/g,'')&&!/\b(break|return|continue|throw)\b/.test(seg))add(b.a+1+parts[i].index,`O \`${parts[i][1].trim()}\` não tem \`break\`: o programa "cai" no próximo \`case\` e executa ele também.`,'Coloque `break;` no fim de cada `case` (a não ser que você queira mesmo juntar os casos).')}}
  // 8) nextInt/nextDouble seguido de nextLine
  const iN=K.search(/\.next(Int|Double|Float|Long)\s*\(/);if(iN>=0){const rest=K.slice(iN);const j=rest.search(/=\s*\w+\.nextLine\s*\(/);
    if(j>=0&&!/^\s*\w+\.nextLine\s*\(\s*\)\s*;/m.test(rest.slice(0,j)))add(iN+j,'Um `nextLine()` vem depois de `nextInt()`/`nextDouble()`: ele vai ler o "Enter" que sobrou e devolver um texto **vazio**.','Coloque um `sc.nextLine();` sozinho logo depois do `nextInt()`/`nextDouble()` para limpar o Enter.')}
  // 9) acumulador criado dentro do laço / Scanner dentro do laço
  for(const m of K.matchAll(/\b(for|while)\s*\(/g)){const p=K.indexOf('(',m.index),e=closeOf(K,p);if(e<0)continue;const b=bodyAfter(K,e);if(K[b.a]!=='{')continue;
    for(const d of b.txt.matchAll(/\b(int|double)\s+(\w+)\s*=\s*0(\.0)?\s*;/g))if(new RegExp(`\\b${d[2]}\\s*(\\+=|\\+\\+|=\\s*${d[2]}\\s*\\+)`).test(b.txt))add(b.a+1+d.index,`\`${d[2]}\` é criado **dentro** do laço, então volta a zero a cada volta e nunca acumula.`,`Declare \`${d[1]} ${d[2]} = 0;\` **antes** do laço e só atualize lá dentro.`);
    const sc=b.txt.search(/new\s+Scanner\s*\(/);if(sc>=0)add(b.a+1+sc,'Um `Scanner` novo é criado a cada volta do laço.','Crie **um** Scanner só, antes do laço, e reutilize.')}
  // 10) if/for/while sem chaves com duas linhas indentadas
  const RL=K.split('\n');for(let i=0;i<RL.length-2;i++){const a=RL[i];if(!/^\s*(\}?\s*else\s+if|if|for|while)\s*\(.*\)\s*$/.test(a)&&!/^\s*\}?\s*else\s*$/.test(a))continue;
    const ind=s=>s.match(/^\s*/)[0].length,n1=RL[i+1],n2=RL[i+2];if(!n1.trim()||/^\s*\{/.test(n1)||!n2.trim())continue;
    if(ind(n1)>ind(a)&&ind(n2)===ind(n1)&&!/^\s*[}]/.test(n2)){const pos=RL.slice(0,i+2).join('\n').length+1;add(pos,'Esta linha está recuada como se fizesse parte do bloco de cima, mas sem `{ }` só **uma** instrução faz parte dele.','Coloque o bloco entre chaves: `if (...) { linha1; linha2; }`.')}}
  // 11) variável que nunca é usada
  for(const m of K.matchAll(new RegExp(`\\b(?:${T_TYPES})\\s+(\\w+)\\s*=`,'g'))){const v=m[1];if((K.match(new RegExp(`(?<![.\\w])${v}\\b`,'g'))||[]).length===1)add(m.index,`A variável \`${v}\` é criada mas nunca usada depois.`,'Pode ser só sobra — ou talvez você esqueceu de usá-la (ex.: mostrar o resultado).')}
  return F.sort((a,b)=>a.line-b.line)}

/* ---------------- 2) MENSAGEM DE ERRO ---------------- */
function tErrSec(errs){return{t:'🧯 A mensagem de erro que você colou',cls:'bad',html:errs.slice(0,2).map(e=>`<h5>${esc(e.t)}</h5><p><b>🤔 O que significa:</b> ${mdi(e.w)}</p><p><b>🛠 Como resolver:</b> ${mdi(e.f)}</p>`).join('')}}
function tErrMsg(q,errs){const ln=(q.match(/(?:line|linha|:)\s*(\d+)/i)||[])[1];const secs=[tErrSec(errs)];
  if(ln)secs.push({t:'📍 Onde olhar',html:`<p>A mensagem aponta a <b>linha ${ln}</b>. Olhe essa linha e também a de <b>cima</b> — muitas vezes o erro (como um <code>;</code> faltando) está na linha anterior.</p>`});
  secs.push({t:'💡 Quer uma análise completa?',html:'<p>Cole também o <b>código</b> na caixa de código e clique em <b>Analisar</b>: eu compilo, mostro a linha exata e explico o código linha por linha.</p>'});
  const tp=errs.map(e=>({'Índice fora do vetor':'vetores','Posição fora do texto/lista':'string','Entrada do tipo errado':'entrada','Faltou entrada':'entrada','Divisão por zero':'operadores','Faltou return':'metodos','Construtor chamado com parâmetros errados':'construtor','Acesso a algo private':'encapsulamento','Método abstrato não implementado':'abstrata','NullPointerException (objeto nulo)':'classes','Tipos incompatíveis':'variaveis','Possível perda de precisão':'math','Variável sem valor':'variaveis','else sem if':'if'})[e.t]).filter(Boolean);
  return{title:'Explicando a mensagem de erro',secs,topics:tOrderTopics(tp.length?tp:['debug']),ex:null}}

/* ---------------- 3) DÚVIDA ---------------- */
function tHas(n,kw){const k=tnorm(kw);return /^[a-z0-9 .\-]+$/.test(k)?new RegExp(`(^|[^a-z0-9_])${escRe(k)}([^a-z0-9_]|$)`).test(n):n.includes(k)}
function tTopicsOf(n){return KB.map((k,i)=>{let s=0;for(const kw of k.kw)if(tHas(n,kw))s+=1+(kw.includes(' ')?1:0);return{id:k.id,s,i}}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||a.i-b.i)}
function tTopicSecs(k,opt={}){const s=[];
  s.push({t:'🌱 Explicando de um jeito simples',html:md(k.simple)});
  if(!opt.short)s.push({t:'🧠 Como funciona',html:md(k.explain)});
  s.push({t:'💻 Exemplo',html:`<pre class="ex">${esc(k.example)}</pre>`});
  if(!opt.short)s.push({t:'⚠️ Cuidados e erros comuns',html:'<ul>'+k.more.map(x=>`<li>${mdi(x)}</li>`).join('')+'</ul>'});
  return s}
function tTopicCard(id,why){const k=KBI[id];return{title:k.t,secs:(why?[{t:'',html:`<p class="tnote">${mdi(why)}</p>`}]:[]).concat(tTopicSecs(k)),topics:[id],ex:{...k.ex,from:id}}}
function tQuestion(q,n){
  if(/(diferen|versus|\bvs\b|compar|quando (usar|uso)|qual usar|melhor usar)/.test(n)||/\s(x|ou)\s/.test(n))
    for(const d of DIFFS)if(d.a.some(a=>tHas(n,a))&&d.b.some(b=>tHas(n,b))){const ts=tTopicsOf(n).map(x=>x.id).slice(0,2);
      return{title:'Comparando: '+d.t,secs:[{t:'⚖️ '+d.t,html:md(d.d)}].concat(ts.map(id=>({t:'💻 Exemplo · '+KBI[id].t,html:`<pre class="ex">${esc(KBI[id].example)}</pre>`}))),topics:ts,ex:ts[0]?{...KBI[ts[0]].ex,from:ts[0]}:null}}
  const ts=tTopicsOf(n);
  if(!ts.length)return tUnknown(n);
  const best=ts[0],k=KBI[best.id],also=ts.slice(1,3).filter(x=>x.s>=best.s*0.6).map(x=>x.id);
  const r=tTopicCard(best.id);r.topics=tOrderTopics([best.id,...also]);
  if(/\bexemplo/.test(n)){const ex=r.secs.findIndex(s=>/Exemplo/.test(s.t));if(ex>0)r.secs.unshift(r.secs.splice(ex,1)[0])}
  if(also.length)r.secs.push({t:'🔗 Também pode ter a ver com',html:`<p>Sua pergunta também lembra: ${also.map(id=>`<b>${esc(KBI[id].t)}</b>`).join(', ')}. Clique nos temas lá embaixo para ver.</p>`});
  return r}
function tUnknown(n){const other=/(fotossintese|celula|historia|geografia|portugues|ingles|quimica|fisica|biologia|equacao|fracao|verbo|guerra|planeta)/.test(n);
  return{title:'Não encontrei esse assunto',secs:[{t:'🤷 Não sei responder isso (ainda)',html:`<p>Sou uma <b>tutora automática</b>: não sou uma IA, então não invento respostas. Eu conheço o <b>Java e a lógica de programação do curso</b>${other?' — esse assunto parece ser de outra matéria, e aí é melhor perguntar ao professor ou consultar o livro':''}.</p><p>Tente assim:</p><ul><li>Use palavras do Java: <i>“como funciona o for?”</i>, <i>“diferença entre while e do-while”</i>, <i>“o que é construtor?”</i></li><li>Cole o seu <b>código</b> na caixa de código — eu compilo, rodo e explico linha por linha.</li><li>Cole a <b>mensagem de erro</b> que apareceu.</li><li>Cole o <b>enunciado</b> do exercício — eu monto um plano e um esqueleto para você completar.</li></ul><p>Ou escolha um dos temas abaixo.</p>`}],topics:[],ex:null,showAll:true}}
function tHello(){return{title:'Oi! 👋',secs:[{t:'',html:'<p>Oi! Eu sou a tutora da fazenda. Posso:</p><ul><li>🧩 <b>analisar seu código</b> (compilo, rodo, aponto erros comuns e explico linha por linha);</li><li>🧯 explicar uma <b>mensagem de erro</b>;</li><li>📝 te ajudar a <b>começar um exercício</b> a partir do enunciado;</li><li>💬 explicar um <b>tema do Java</b>, com exemplo e exercício com dicas.</li></ul><p>Tudo aqui é feito no seu navegador, sem IA e sem enviar nada para lugar nenhum.</p>'}],topics:[],ex:null,showAll:true}}

/* ---------------- 4) ENUNCIADO ---------------- */
const T_NUMW={dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,doze:12,quinze:15,vinte:20,trinta:30,cem:100};
function tStatement(q,n){n=n.replace(/\b(dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|doze|quinze|vinte|trinta|cem)\b/g,w=>T_NUMW[w]);
  const has=re=>re.test(n),f={};
  f.reads=has(/\b(leia|ler|le|receba|receber|digite|digitar|digitado|informe|informar|informado|solicite|peca|pedir|entrada|usuario|registra|registre)\b/);
  const qty=n.match(/\b(\d+)\s+(numeros|notas|valores|alunos|pessoas|produtos|idades|nomes|elementos|inteiros|vezes|funcionarios|animais|precos|salarios|palavras|itens|clientes|cidades|dias|meses|temperaturas|vendas|jogadores|times|livros|carros|frutas)\b/);
  f.sentinel=has(/(ate que|ate o usuario|ate ser|enquanto|para parar|encerra|finaliz|\bfim\b|digitar 0|digitado 0|for zero|for 0|negativo para|sair)/);
  f.loop=!!qty||f.sentinel||has(/\b(repita|repetir|varios|varias|todos os|cada um|sequencia|tabuada|de 1 a|de 1 ate|vezes|lista)\b/);
  // comparar cada valor com a média (ou mostrar de novo depois) exige GUARDAR os valores: a média só existe depois de ler tudo
  f.vsMedia=has(/\b(acima|abaixo|maior\w*|menor\w*|superior\w*|inferior\w*|igua\w*)\s+(que\s+|a\s+|da\s+|de\s+|do\s+)?(a\s+)?media\b|em relacao a media/);
  f.later=f.vsMedia||has(/\b(ordem inversa|inverso|invertid\w*|depois mostre|em seguida mostre|ao final mostre os)\b/);
  f.store=f.later||has(/\b(vetor|array|armazen\w*|guard\w*|posic\w*)\b/);f.list=has(/\barraylist\b/);
  f.menu=has(/\b(menu|opcao|opcoes)\b/);
  f.avg=has(/\bmedia\b/);f.sum=has(/\b(soma|somar|total)\b/);f.count=has(/\b(quantos|quantas|conte|contar|contagem)\b/);
  f.pct=has(/\b(porcentagem|percentual)\b/);f.acc=f.avg||f.sum||f.count||f.pct||has(/\bacumul\w*/);
  f.mult=(has(/\bprecos?\b/)&&has(/\bquantidades?\b/))||has(/\bmultiplic\w*/);
  f.max=has(/\b(o|a|qual o|qual a|mostre o|mostre a) maior\b(?! ou igual)|\bmaior (valor|numero|nota|idade|preco|salario|altura|peso|temperatura)\b|\bmaximo\b|\bmais (caro|velho|alto|pesado|rapido|vendido|longo)\b/);
  f.min=has(/\b(o|a|qual o|qual a|mostre o|mostre a) menor\b(?! ou igual)|\bmenor (valor|numero|nota|idade|preco|salario|altura|peso|temperatura)\b|\bminimo\b|\bmais (barato|novo|jovem|baixo|leve|lento|curto)\b/);
  f.maxmin=f.max||f.min;f.withName=f.maxmin&&has(/\bnomes?\b/);f.reverse=has(/\b(ordem inversa|inverso|invertid\w*|de tras para frente)\b/);
  f.decide=!f.vsMedia&&has(/\b(se|caso|verifique|verificar|diga se|aprovado|reprovado|par|impar|positivo|negativo|classifi\w*|valido|invalido|desconto|faixa|categoria)\b/);
  f.poo=has(/\b(classe|objeto|objetos|atributo|atributos|construtor|metodo|metodos|getter|setter|encapsul\w*|heranca|herd\w*|subclasse|polimorf\w*|interface|abstrat\w*)\b/);
  f.math=has(/\b(raiz|potencia|elevado|arredond\w*|area|hipotenusa|aleatori\w*|imc)\b/);
  f.str=has(/\b(letra|letras|caractere\w*|maiuscul\w*|minuscul\w*|palindromo|vogal|vogais)\b/)||has(/\binvert\w* (a|o) (palavra|texto|frase|nome)\b/);
  f.fmt=has(/(duas casas|2 casas|casas decimais)/);
  const score=Object.values(f).filter(Boolean).length;if(score<1)return null;
  const tv=[];if(has(/\b(nome|nomes|palavra|palavras|texto|frase|cidade|sexo)\b/))tv.push('texto → `String` com `sc.next()` (uma palavra) ou `sc.nextLine()` (frase)');
  if(has(/\b(nota|notas|preco|precos|salario|salarios|peso|altura|valor|valores|decimal|real|reais|temperatura|temperaturas|distancia|imc)\b/))tv.push('decimal → `double` com `sc.nextDouble()`');
  if(has(/\b(idade|idades|quantidade|quantidades|inteiro|inteiros|numero|numeros|ano|dia|mes|opcao|codigo)\b/))tv.push('inteiro → `int` com `sc.nextInt()`');
  f.vt=tv.some(x=>/double/.test(x))||!tv.length?'double':'int';
  const N=qty?qty[1]:'n',big=f.max&&f.min?'o maior e o menor':f.max?'o maior':'o menor';
  const ins=[],proc=[],outs=[],steps=[],topics=[];
  if(f.reads){ins.push('Dados digitados pelo usuário'+(qty?` (${qty[1]} ${qty[2]})`:'')+'.');if(tv.length)ins.push('Tipos prováveis: '+tv.join('; ')+'.');topics.push('entrada')}else ins.push('O enunciado não fala em ler do teclado: os valores podem ser fixos no código.');
  if(!qty&&f.loop&&!f.sentinel)ins.push('O enunciado não diz quantos valores são: leia essa quantidade primeiro (`int n = sc.nextInt();`) ou confira de novo a questão.');
  if(f.loop)proc.push(f.sentinel?'Repetir até uma condição de parada (laço `while` / `do-while`).':`Repetir ${qty?qty[1]+' vezes':'n vezes'} (laço \`for\`).`);
  if(f.vsMedia)proc.push('**Guardar os valores num vetor.** A média só existe **depois** de ler todos os valores; só então dá para comparar cada um com ela. Por isso não dá para resolver com um laço só.');
  else if(f.later)proc.push('Guardar os valores num vetor, porque eles serão usados de novo depois da leitura.');
  else if(f.store)proc.push('Guardar os valores para usar depois (vetor).');
  if(f.list)proc.push('Guardar numa lista que cresce (ArrayList).');
  if(f.mult)proc.push('Para cada item, multiplicar **preço × quantidade** antes de somar ao total.');
  const accP=[f.sum&&'somar',f.avg&&'calcular a média',f.count&&'contar',f.pct&&'calcular a porcentagem'].filter(Boolean);
  if(f.acc)proc.push((accP.length?accP.join(' / ').replace(/^./,c=>c.toUpperCase()):'Acumular valores')+' (acumuladores e contadores).');
  if(f.vsMedia)proc.push('Percorrer o vetor **de novo** (um segundo `for`) comparando cada valor com a média e contando os que passam no teste.');
  if(f.maxmin)proc.push(`Descobrir ${big} valor.`);
  if(f.decide)proc.push('Tomar decisões (if / else if / else).');if(f.menu)proc.push('Escolher entre opções de um menu (switch).');
  if(f.math)proc.push('Usar contas prontas da classe `Math`.');if(f.str)proc.push('Trabalhar com letras de um texto (métodos de String).');
  if(f.poo)proc.push('Modelar com classes: atributos, construtor e métodos.');
  outs.push(has(/\b(mostre|mostrar|exiba|exibir|imprima|imprimir|apresente|escreva|informe|diga)\b/)?'Mostrar o(s) resultado(s) na tela com `System.out.println`.':'Mostrar o resultado na tela.');
  if(f.fmt)outs.push('Números com 2 casas decimais: `System.out.printf("%.2f%n", valor);`');
  if(f.decide&&has(/\b(diga se|informe se|aprovado|reprovado|valido|invalido|positivo|negativo|par|impar)\b/))outs.push('Uma mensagem diferente para cada caso (ela vem dos `if`s).');
  steps.push('Releia o enunciado e sublinhe: o que **entra**, o que o programa **faz** e o que **sai**.');
  if(f.poo)steps.push('Crie a(s) classe(s): primeiro os **atributos** (o que o objeto tem), depois o **construtor** e os **métodos** (o que ele faz).');
  if(f.reads)steps.push('Crie o `Scanner` e leia os dados com o método do tipo certo.');
  if(f.store)steps.push(`Crie o vetor com ${qty?qty[1]:'n'} posições (de 0 a ${qty?qty[1]-1:'n-1'}).`);
  if(f.acc)steps.push('**Antes** do laço, crie o acumulador começando em 0 (se ele nascer dentro do laço, zera a cada volta).');
  if(f.loop)steps.push(f.sentinel?'Monte o laço que para na condição pedida e, **dentro dele**, leia o próximo valor (senão o laço nunca termina).':`Monte um \`for\` de ${qty?qty[1]:'n'} voltas: leia cada valor${f.store?', guarde em `v[i]`':''}${f.mult?', calcule `preco * quantidade`':''}${f.acc&&(f.sum||f.avg||f.mult)?' e some ao acumulador':''}.`);
  if(f.avg)steps.push(`**Depois** do laço, calcule a média: \`soma / ${qty?qty[1]:'n'}\`.`);
  if(f.vsMedia)steps.push('Faça um **segundo** `for` pelo vetor: se `v[i]` estiver acima (ou abaixo) da média, some 1 no contador. Atenção: "acima" é `>` e **não** inclui quem é igual à média.');
  if(f.maxmin)steps.push(`Para ${big}: comece com o **primeiro** valor (não com 0) e troque sempre que achar um ${f.max&&f.min?'maior (ou menor)':f.max?'maior':'menor'}.`+(f.withName?' Como o enunciado pede o **nome**, guarde o nome junto, na mesma hora em que trocar o valor.':''));
  if(f.reverse)steps.push('Depois de ler tudo, percorra o vetor **de trás para frente**: `for (int i = tamanho - 1; i >= 0; i--)`.');
  if(f.decide)steps.push('Escreva os `if`s com a condição mais **específica** primeiro; confira os limites (`>` ou `>=`?).');
  if(f.menu)steps.push('Use `switch (opcao)` com um `case` para cada opção e `break` no fim de cada um.');
  if(!f.avg)steps.push('**Depois** do laço, calcule o que falta e mostre o resultado.');else steps.push('Mostre os resultados.');
  steps.push('Teste com os exemplos do enunciado e com casos-limite (0, negativo, o valor exato do limite'+(f.vsMedia?'; todos os valores iguais → ninguém fica acima da média':'')+').');
  if(f.loop)topics.push(f.sentinel?'while':'for');if(f.store)topics.push('vetores');if(f.list)topics.push('arraylist');if(f.acc||f.maxmin)topics.push('acumulador');
  if(f.decide)topics.push('if');if(f.menu)topics.push('switch');if(f.math)topics.push('math');if(f.str)topics.push('string');if(f.poo)topics.push('classes','construtor');
  return{title:'Plano para resolver o exercício',secs:[
    {t:'🧭 Entendendo o enunciado',html:`<p><b>📥 Entradas</b></p><ul>${ins.map(x=>`<li>${mdi(x)}</li>`).join('')}</ul><p><b>⚙️ Processamento</b></p><ul>${(proc.length?proc:['Calcular o que o enunciado pede.']).map(x=>`<li>${mdi(x)}</li>`).join('')}</ul><p><b>📤 Saídas</b></p><ul>${outs.map(x=>`<li>${mdi(x)}</li>`).join('')}</ul>`},
    {t:'🪜 Passo a passo',html:'<ol>'+steps.map(x=>`<li>${mdi(x)}</li>`).join('')+'</ol>'},
    {t:'🧱 Esqueleto para você completar',html:`<p>Não é a resposta pronta: os <code>// TODO</code> são a sua parte. Quando terminar, cole o código aqui para eu analisar.</p><pre class="ex">${esc(tSkeleton(f,N,qty))}</pre><p><small>Montei o esqueleto a partir de palavras do enunciado — confira se ele combina com o que a questão pede.</small></p>`}],
    topics:tOrderTopics(topics),ex:null}}
/* esqueleto com // TODO. '§' marca linha em branco; null é ignorado */
function tSkeleton(f,N,qty){const L=[],I='        ',J=I+'    ',B='§',add=(...x)=>L.push(...x);
  const mx=f.max||!f.min,cmp=mx?'>':'<',nm=f.max&&f.min?'maior':mx?'maior':'menor';
  if(f.reads)add('import java.util.Scanner;');if(f.list)add('import java.util.ArrayList;');if(L.length)add(B);
  if(f.poo)add('class NomeDaClasse {          // TODO: dê um nome','    // TODO: atributos (ex.: private String nome;)',B,'    NomeDaClasse(/* TODO: parâmetros */) {','        // TODO: this.atributo = parametro;','    }',B,'    // TODO: métodos (ex.: double calcular() { return ...; })','}',B);
  add('public class Main {','    public static void main(String[] args) {');
  if(f.reads)add(I+'Scanner sc = new Scanner(System.in);');
  if(!qty&&f.loop&&!f.sentinel)add(I+(f.reads?'int n = sc.nextInt();          // TODO: quantos valores serão lidos?':'int n = 5;                      // TODO: quantos valores?'));
  if(f.store)add(I+`${f.vt}[] v = new ${f.vt}[${N}];`);
  if(f.acc&&(f.sum||f.avg||f.mult||f.pct||!f.count))add(I+'double soma = 0;   // acumulador: nasce ANTES do laço');
  if(f.count&&!f.vsMedia)add(I+'int cont = 0;      // contador');
  if(f.maxmin&&!f.store)add(I+`double ${nm} = 0;  // recebe o 1º valor na 1ª volta (veja o TODO no laço)`,f.withName?I+`String nome${nm==='maior'?'Maior':'Menor'} = "";`:null);
  if(f.poo)add(I+'// TODO: NomeDaClasse obj = new NomeDaClasse(...);');
  if(f.list)add(I+'ArrayList<String> lista = new ArrayList<>();');
  if(f.loop&&!f.sentinel){add(B,I+`for (int i = 0; i < ${N}; i++) {`,J+'// TODO: leia o valor desta volta');
    if(f.store)add(J+'// TODO: v[i] = valor lido;');
    if(f.mult)add(J+'// TODO: soma += preco * quantidade;');else if(f.acc&&(f.sum||f.avg||f.pct))add(J+(f.store?'// TODO: soma += v[i];':'// TODO: soma += valor;'));
    if(f.count&&!f.vsMedia)add(J+'// TODO: if (/* condição */) cont++;');
    if(f.maxmin&&!f.store)add(J+(f.withName?`// TODO: if (i == 0 || preco ${cmp} ${nm}) { ${nm} = preco; nome${nm==='maior'?'Maior':'Menor'} = nome; }`:`// TODO: if (i == 0 || valor ${cmp} ${nm}) ${nm} = valor;`));
    if(!f.store&&!f.acc&&!f.maxmin)add(J+'// TODO: processe o valor');
    add(I+'}')}
  if(f.loop&&f.sentinel)add(B,I+'// TODO: leia o primeiro valor',I+'while (/* TODO: condição para continuar */) {',J+'// TODO: processe o valor',J+'// TODO: leia o PRÓXIMO valor (senão o laço não para)',I+'}');
  if(f.avg)add(B,I+`double media = soma / ${N};`);
  if(f.vsMedia)add(B,I+'int cont = 0;      // contador',I+`for (int i = 0; i < ${N}; i++) {`,J+'if (/* TODO: compare v[i] com a média */) {',J+'    cont++;',J+'}',I+'}');
  if(f.maxmin&&f.store)add(B,I+`double ${nm} = v[0];   // começa com o PRIMEIRO valor`,I+`for (int i = 1; i < ${N}; i++) {`,J+`// TODO: if (v[i] ${cmp} ${nm}) ${nm} = v[i];`,I+'}');
  if(f.reverse&&f.store)add(B,I+`for (int i = ${qty?qty[1]-1:'n - 1'}; i >= 0; i--) {   // de trás para frente`,J+'// TODO: mostre v[i]',I+'}');
  if(f.menu)add(B,I+'int opcao = sc.nextInt();',I+'switch (opcao) {',J+'case 1:',J+'    // TODO',J+'    break;',J+'default:',J+'    System.out.println("Opção inválida");',I+'}');
  if(f.decide&&!f.menu)add(B,I+'if (/* TODO: condição mais específica */) {',J+'// TODO',I+'} else if (/* TODO */) {',J+'// TODO',I+'} else {',J+'// TODO',I+'}');
  add(B);const P=(lbl,v)=>add(I+(f.fmt?`System.out.printf("${lbl}: %.2f%n", ${v});`:`System.out.println("${lbl}: " + ${v});`));
  let any=false;
  if(f.avg){P('Média','media');any=true}else if(f.sum||f.mult){P('Total','soma');any=true}
  if(f.count||f.vsMedia){add(I+'System.out.println("Quantidade: " + cont);   // TODO: ajuste o texto');any=true}
  if(f.maxmin){if(f.withName)add(I+`System.out.println("${nm==='maior'?'Maior':'Menor'}: " + nome${nm==='maior'?'Maior':'Menor'} + " (" + ${nm} + ")");`);else P(nm==='maior'?'Maior':'Menor',nm);any=true}
  if(f.reverse)any=true;
  if(!any)add(I+(f.fmt?'System.out.printf("%.2f%n", /* TODO */);':'System.out.println(/* TODO: resultado */);'));
  while(L[L.length-1]===B)L.pop();
  add('    }','}');
  return L.filter(x=>x!=null).map(x=>x===B?'':x).join('\n').replace(/\n\n\n+/g,'\n\n')}

/* ---------------- missões e treinos ligados a cada tema ---------------- */
/* só sugere missões que o aluno já pode abrir (prefere uma ainda não concluída) */
function tPractice(topics){const out=[],seen=new Set();
  for(const id of topics.slice(0,3)){const fe=T_FEAT.find(f=>f[0]===id);if(!fe)continue;
    for(let i=0;i<C.length&&out.length<3;i++){const c=C[i];if(c.type==='quiz'||c.train||seen.has(i)||!unlocked(i))continue;
      const txt=cleanSrc(c.sol||'')+' '+strip(c.concept||'');if(!fe[1].test(txt))continue;
      if(S.done[c.id]&&C.slice(i+1).some((d,j)=>!S.done[d.id]&&unlocked(i+1+j)&&fe[1].test(cleanSrc(d.sol||'')+' '+strip(d.concept||''))))continue;
      seen.add(i);out.push({i,c,id});break}}
  return out}
