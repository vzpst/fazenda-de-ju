/* =========================================================
   5. AUTOCOMPLETAR
   ========================================================= */
let acItems=[],acSel=0,acWord='',acBusy=false;
const acBox=document.createElement('div');acBox.id='ac';document.querySelector('.code').appendChild(acBox);
const SNIPS=[
{k:'sout',l:'System.out.println(...)',i:'System.out.println($0);',d:'mostra e pula linha'},
{k:'System.out.println',l:'System.out.println(...)',i:'System.out.println($0);',d:'mostra e pula linha'},
{k:'System.out.print',l:'System.out.print(...)',i:'System.out.print($0);',d:'mostra sem pular linha'},
{k:'System.out.printf',l:'System.out.printf("%.2f%n", ...)',i:'System.out.printf("$0%n", );',d:'mostra formatado'},
{k:'souf',l:'System.out.printf(...)',i:'System.out.printf("$0%n", );',d:'mostra formatado'},
{k:'if',l:'if (...) { }',i:'if ($0) {\n    \n}',d:'se'},
{k:'ifelse',l:'if (...) { } else { }',i:'if ($0) {\n    \n} else {\n    \n}',d:'se / senão'},
{k:'else',l:'else { }',i:'else {\n    $0\n}',d:'senão'},
{k:'elseif',l:'else if (...) { }',i:'else if ($0) {\n    \n}',d:'senão se'},
{k:'for',l:'for (int i = 1; i <= n; i++) { }',i:'for (int i = 1; i <= $0; i++) {\n    \n}',d:'repete n vezes'},
{k:'while',l:'while (...) { }',i:'while ($0) {\n    \n}',d:'repete enquanto'},
{k:'do',l:'do { } while (...);',i:'do {\n    $0\n} while ();',d:'repete (testa no fim)'},
{k:'switch',l:'switch (...) { case ... }',i:'switch ($0) {\n    case 1:\n        \n        break;\n    default:\n        \n}',d:'escolha'},
{k:'case',l:'case X: ... break;',i:'case $0:\n    \n    break;',d:'caso do switch'},
{k:'break',l:'break;',i:'break;$0',d:'sai do switch/laço'},
{k:'default',l:'default:',i:'default:\n    $0',d:'nenhum case'},
{k:'int',l:'int nome = 0;',i:'int $0 = 0;',d:'inteiro'},
{k:'double',l:'double nome = 0;',i:'double $0 = 0;',d:'decimal'},
{k:'String',l:'String nome = "";',i:'String $0 = "";',d:'texto'},
{k:'boolean',l:'boolean nome = false;',i:'boolean $0 = false;',d:'verdadeiro/falso'},
{k:'char',l:'char nome = sc.next().charAt(0);',i:'char $0 = sc.next().charAt(0);',d:'um caractere'},
{k:'final',l:'final int CONST = ...;',i:'final int $0 = ;',d:'constante'},
{k:'Scanner',l:'Scanner sc = new Scanner(System.in);',i:'Scanner sc = new Scanner(System.in);$0',d:'leitor do teclado'},
{k:'import',l:'import java.util.Scanner;',i:'import java.util.Scanner;$0',d:'importa o Scanner'},
{k:'Character.toUpperCase',l:'Character.toUpperCase(c)',i:'Character.toUpperCase($0)',d:'deixa maiúscula'},
{k:'Math.pow',l:'Math.pow(base, exp)',i:'Math.pow($0, )',d:'potência'},
{k:'Math.sqrt',l:'Math.sqrt(x)',i:'Math.sqrt($0)',d:'raiz quadrada'},
{k:'Math.abs',l:'Math.abs(x)',i:'Math.abs($0)',d:'valor absoluto'},
{k:'Math.max',l:'Math.max(a, b)',i:'Math.max($0, )',d:'maior de dois'},
{k:'Integer.parseInt',l:'Integer.parseInt(texto)',i:'Integer.parseInt($0)',d:'texto → int'},
{k:'true',l:'true',i:'true$0',d:'boolean'},{k:'false',l:'false',i:'false$0',d:'boolean'},
{k:'return',l:'return;',i:'return;$0',d:'sai do método'},
{k:'class',l:'class Nome { ... }',i:'class $0 {\n    \n}',d:'novo molde (classe)'},
{k:'private',l:'private tipo atributo;',i:'private $0;',d:'atributo escondido'},
{k:'public',l:'public tipo metodo() { }',i:'public $0() {\n    \n}',d:'método visível'},
{k:'this',l:'this.atributo = parametro;',i:'this.$0 = ;',d:'este objeto'},
{k:'new',l:'new Classe(...)',i:'new $0()',d:'cria um objeto'},
{k:'extends',l:'extends Pai',i:'extends $0',d:'herança'},
{k:'super',l:'super(...);',i:'super($0);',d:'chama o construtor do pai'},
{k:'@Override',l:'@Override',i:'@Override\n$0',d:'sobrescreve método do pai'},
{k:'abstract',l:'abstract tipo metodo();',i:'abstract $0();',d:'método sem corpo'},
{k:'get',l:'getter: public tipo getX() { return x; }',i:'public $0 get() {\n    return ;\n}',d:'devolve um atributo'},
{k:'set',l:'setter: public void setX(tipo x) { this.x = x; }',i:'public void set$0( ) {\n    this. = ;\n}',d:'altera um atributo'},
{k:'ArrayList',l:'ArrayList<Tipo> lista = new ArrayList<>();',i:'ArrayList<$0> lista = new ArrayList<>();',d:'lista que cresce'},
{k:'foreach',l:'for (Tipo x : lista) { }',i:'for ($0 x : ) {\n    \n}',d:'percorre a lista'}];
const AL_M=[['add()','adiciona'],['get()','pega pela posição'],['size()','quantidade'],['remove()','remove'],['contains()','contém?'],['isEmpty()','está vazia?'],['set()','troca na posição'],['clear()','esvazia']];
const SC_M=[['nextInt()','lê um inteiro'],['nextDouble()','lê um decimal'],['next()','lê uma palavra'],['next().charAt(0)','lê um caractere'],['nextLine()','lê a linha toda'],['nextBoolean()','lê true/false'],['close()','fecha o Scanner']];
const STR_M=[['equals()','compara textos'],['equalsIgnoreCase()','compara ignorando maiúsc.'],['length()','tamanho'],['charAt()','caractere na posição'],['toUpperCase()','MAIÚSCULAS'],['toLowerCase()','minúsculas'],['trim()','tira espaços'],['contains()','contém?'],['substring()','pedaço do texto'],['indexOf()','posição de']];
function acCandidates(word){const v=ta.value,L=word.toLowerCase(),out=[];
  const vars=[];const re=/\b(int|double|float|long|String|boolean|char|Scanner|ArrayList|[A-Z][\p{L}\p{N}_]*)(?:<[^>\n]*>)?(?:\[\])?\s+([\p{L}_$][\p{L}\p{N}_$]*)/gu;let m;while((m=re.exec(v)))if(!vars.some(x=>x.n===m[2]))vars.push({t:m[1],n:m[2]});
  const dot=word.lastIndexOf('.');
  if(dot>0){const obj=word.slice(0,dot),pre=word.slice(dot+1).toLowerCase();const vt=vars.find(x=>x.n===obj)?.t;
    let list=vt==='Scanner'?SC_M:vt==='String'?STR_M:vt==='ArrayList'?AL_M:null;
    if(!list&&vt){try{const ST=parseStructure(tokenize(v));const ms=[];const seen=new Set();for(const c of classChain(ST,vt)){c.methods.forEach(x=>{if(!x.static&&!seen.has(x.name)){seen.add(x.name);ms.push([x.name+'()',(x.ret||'void')+' · '+c.name])}});c.fields.forEach(f=>{if(!f.static&&!f.priv&&!seen.has(f.name)){seen.add(f.name);ms.push([f.name,'atributo '+f.type])}})}if(ms.length)list=ms}catch(e){}}
    if(list)list.forEach(([mm,d])=>{if(mm.toLowerCase().startsWith(pre)){const body=mm.endsWith('()')&&!['next()','nextInt()','nextDouble()','nextLine()','nextBoolean()','close()','length()','trim()','toUpperCase()','toLowerCase()'].includes(mm)?mm.slice(0,-1)+'$0)':mm+'$0';out.push({l:obj+'.'+mm,i:obj+'.'+body,d,rep:word})}});}
  SNIPS.forEach(s=>{if(s.k.toLowerCase().startsWith(L)&&s.k.length>=word.length)out.push({l:s.l,i:s.i,d:s.d,rep:word})});
  if(dot<0)vars.forEach(x=>{if(x.n.toLowerCase().startsWith(L)&&x.n!==word)out.push({l:x.n,i:x.n+'$0',d:'variável '+x.t,rep:word})});
  const seen=new Set();return out.filter(o=>{const k=o.l;if(seen.has(k))return false;seen.add(k);return true}).slice(0,9)}
function acUpdate(){const p=ta.selectionStart;if(p!==ta.selectionEnd)return acClose();const v=ta.value,ls=v.lastIndexOf('\n',p-1)+1,line=v.slice(ls,p);
  if(line.includes('//')||((line.match(/"/g)||[]).length%2))return acClose();
  const m=line.match(/[\p{L}_$][\p{L}\p{N}_$.]*$/u);if(!m)return acClose();const w=m[0];
  if(w.length<2&&!w.includes('.'))return acClose();
  const it=acCandidates(w);if(!it.length||(it.length===1&&it[0].l===w))return acClose();
  acItems=it;acWord=w;acSel=0;
  const cw=acBox.dataset.cw||(acBox.dataset.cw=(()=>{const c=document.createElement('canvas').getContext('2d');c.font='13.5px "JetBrains Mono", monospace';return c.measureText('MMMMMMMMMM').width/10})());
  const lineN=v.slice(0,p).split('\n').length-1,col=p-ls-w.length;const box=document.querySelector('.code').getBoundingClientRect();
  let top=10+(lineN+1)*20-ta.scrollTop+2,left=12+col*cw-ta.scrollLeft;if(top+230>box.height)top=Math.max(0,top-20-Math.min(230,26*it.length+28));left=Math.max(4,Math.min(left,box.width-300));
  acBox.style.top=top+'px';acBox.style.left=left+'px';acDraw()}
function acDraw(){acBox.innerHTML=acItems.map((x,i)=>`<div class="${i===acSel?'sel':''}" onmousedown="event.preventDefault();acAccept(${i})"><b>${esc(x.l)}</b><span>${esc(x.d)}</span></div>`).join('')+'<div class="hint">↑↓ escolher · Enter/Tab aceitar · Esc fechar</div>';acBox.style.display='block';acBox.children[acSel]?.scrollIntoView({block:'nearest'})}
function acClose(){acItems=[];acBox.style.display='none'}
function acAccept(i){const it=acItems[i];if(!it)return;const p=ta.selectionStart,start=p-it.rep.length,v=ta.value,ls=v.lastIndexOf('\n',start-1)+1,ind=v.slice(ls).match(/^ */)[0];
  let txt=it.i.replace(/\n/g,'\n'+ind);const cur=txt.indexOf('$0');txt=txt.replace('$0','');
  acBusy=true;ta.focus();ta.selectionStart=start;ta.selectionEnd=p;ins(txt);acBusy=false;const pos=start+(cur<0?txt.length:cur);ta.selectionStart=ta.selectionEnd=pos;acClose()}
ta.addEventListener('blur',()=>setTimeout(acClose,150));ta.addEventListener('click',acClose);ta.addEventListener('scroll',acClose);

