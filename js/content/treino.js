/* Área de treino: questões aleatórias geradas (verdade, saída, conceitos, mini-programas, interativas e POO). */
function mkQ(q,code,right,wrongs,e,h){const o=shuf([right,...[...new Set(wrongs.filter(w=>w!==right))].slice(0,3)]);return{q,code,o,a:o.indexOf(right),e,h}}
const evalJ=s=>Function('"use strict";return ('+s+')')();
function genRel(){const a=ri(0,20),b=ri(1,20),t=pick(['cmp','cmp','mod','arit','char']);
  if(t==='cmp')return`${a} ${pick(['<','>','<=','>=','==','!='])} ${b}`;
  if(t==='mod'){const k=ri(2,7);return`${a} % ${k} ${pick(['==','!='])} ${ri(0,k-1)}`}
  if(t==='arit')return`${a} + ${ri(1,5)} * ${ri(1,4)} ${pick(['>','<','=='])} ${ri(5,30)}`;
  const c=pick([["'a'","'A'"],["'B'","'b'"],["'C'","'C'"],["'z'","'Z'"],["'d'","'e'"]]);return`${c[0]} ${pick(['<','>','==','!='])} ${c[1]}`}
function genTruth(){const n=ri(2,3);const ps=Array.from({length:n},()=>Math.random()<.2?`!(${genRel()})`:genRel());const ops=Array.from({length:n-1},()=>pick(['&&','||']));
  let s=ps[0];if(n===3&&Math.random()<.45)s=`${ps[0]}  ${ops[0]}  ( ${ps[1]} ${ops[1]} ${ps[2]} )`;else for(let i=1;i<n;i++)s+=`  ${ops[i-1]}  ${ps[i]}`;
  const v=evalJ(s);const det=ps.map(p=>`${p} → ${evalJ(p)}`).join(' ; ');
  return mkQ('Resultado da expressão:',s,v?'T (true)':'F (false)',[v?'F (false)':'T (true)'],`Partes: ${det}. Juntando (&& antes de ||, parênteses primeiro): ${v}.`,"Calcule cada comparação separadamente (lembre: 'A'=65, 'a'=97; % é resto), depois aplique ! , && e por último ||.")}
function runBody(b){const r=compile(W(b));if(r.errors)return'ERRO';const e=execJava(r.js,'');return e.err?'ERRO':e.out.trim().replace(/\n/g,' | ')||'(nada)'}
const OUT_T=[
 ()=>{const q={a:ri(0,3),b:ri(6,12),s:ri(1,3),op:pick(['<','<='])};const f=x=>`for (int i = ${x.a}; i ${x.op} ${x.b}; i += ${x.s}) {\n    System.out.print(i + " ");\n}`;return[f(q),[f({...q,op:q.op==='<'?'<=':'<'}),f({...q,a:q.a+1}),f({...q,s:q.s+1})],'O for começa no valor inicial, testa a condição antes de cada volta e soma o passo no fim de cada volta.']},
 ()=>{const q={a:ri(1,5),b:ri(20,90),op:pick(['<','<='])};const f=x=>`int x = ${x.a};\nwhile (x ${x.op} ${x.b}) {\n    x = x * 2;\n}\nSystem.out.println(x);`;return[f(q),[f({...q,op:q.op==='<'?'<=':'<'}),f({...q,a:q.a+1}),f({...q,b:Math.floor(q.b/2)})],'O while só para quando a condição fica falsa — então x termina no PRIMEIRO valor que não satisfaz a condição.']},
 ()=>{const q={n:ri(8,20),k:ri(2,5),op:'<='};const f=x=>`int soma = 0;\nfor (int i = 1; i ${x.op} ${x.n}; i++) {\n    if (i % ${x.k} == 0) {\n        soma += i;\n    }\n}\nSystem.out.println(soma);`;return[f(q),[f({...q,op:'<'}),f({...q,k:q.k+1}),f({...q,n:q.n+1})],'Some apenas os i que são múltiplos de '+q.k+' (resto 0), de 1 até '+q.n+'.']},
 ()=>{const a=ri(7,29),b=ri(2,6);const f=(x,y)=>`int a = ${x}, b = ${y};\nSystem.out.println(a / b);\nSystem.out.println(a % b);\ndouble c = (double) a / b;\nSystem.out.println(c);`;return[f(a,b),[f(a+1,b),f(a,b+1),f(a-1,b)],'int/int descarta o decimal; % é o resto; com (double) a divisão mantém as casas.']},
 ()=>{const n=ri(1,30),L=ri(3,15);const f=x=>`int n = ${x};\nif (n % 2 == 0 && n > ${L}) {\n    System.out.println("A");\n} else if (n % 3 == 0) {\n    System.out.println("B");\n} else {\n    System.out.println("C");\n}`;return[f(n),[],'O if testa na ordem e para no primeiro verdadeiro. && exige as duas condições.',['A','B','C','A | B']]},
 ()=>{const k=ri(1,4);const f=x=>`int op = ${x};\nswitch (op) {\n    case 1:\n        System.out.print("um ");\n    case 2:\n        System.out.print("dois ");\n        break;\n    case 3:\n        System.out.print("tres ");\n    default:\n        System.out.print("outro");\n}`;return[f(k),[1,2,3,4].filter(x=>x!==k).map(f),'Sem break, o switch "cai" (fall-through) nos cases de baixo até achar um break ou o fim.']},
 ()=>{const q={a:ri(0,30),k:ri(3,8),n:ri(10,25),dw:1};const f=x=>x.dw?`int c = ${x.a};\ndo {\n    c += ${x.k};\n} while (c < ${x.n});\nSystem.out.println(c);`:`int c = ${x.a};\nwhile (c < ${x.n}) {\n    c += ${x.k};\n}\nSystem.out.println(c);`;return[f(q),[f({...q,dw:0}),f({...q,k:q.k+1}),f({...q,a:q.a+1})],'O do-while executa o bloco ao menos uma vez ANTES de testar — mesmo se a condição já começar falsa.']},
 ()=>{const q={a:ri(2,5),b:ri(2,5),op:pick(['<','<='])};const f=x=>`int cont = 0;\nfor (int i = 1; i <= ${x.a}; i++) {\n    for (int j = 1; j ${x.op} ${x.b}; j++) {\n        cont++;\n    }\n}\nSystem.out.println(cont);`;return[f(q),[f({...q,op:q.op==='<'?'<=':'<'}),f({...q,a:q.a+1}),f({...q,b:q.b+1})],'Laço dentro de laço: o de dentro roda COMPLETO para cada volta do de fora (multiplica).']}];
function genOut(){const[code,muts,e,fixed]=pick(OUT_T)();const right=runBody(code);const wrongs=fixed?fixed:muts.map(runBody);
  if(!fixed)for(let t=0;wrongs.filter(w=>w!==right).length<3&&t<5;t++)wrongs.push(right.replace(/-?\d+/,m=>String(+m+ri(1,3))));
  return mkQ('O que este código mostra na tela? ( | = quebra de linha)',code,right,wrongs.filter(w=>w!=='ERRO'),e,'Faça o "teste de mesa": anote o valor de cada variável a cada linha/volta, no papel.')}
const BANK=[
 ['Qual tipo guarda 3.75?',['double','int','char','boolean'],'int só guarda inteiros; char um caractere; boolean true/false.'],
 ['Qual o resultado de 9 / 2 em Java, sendo ambos int?',['4','4.5','5','4.0'],'int/int descarta a parte decimal (não arredonda).'],
 ['Qual o resultado de 9 % 4?',['1','2','0','2.25'],'9 = 4·2 + 1 → resto 1.'],
 ['Como comparar se duas Strings a e b têm o mesmo texto?',['a.equals(b)','a == b','a = b','equals(a == b)'],'== compara referência (objeto na memória), não o conteúdo.'],
 ['Qual laço SEMPRE executa pelo menos uma vez?',['do-while','while','for','nenhum'],'O do-while testa a condição só no final.'],
 ['O que faz o break dentro de um switch?',['Sai do switch','Pula para o próximo case','Encerra o programa','Repete o case'],'Sem break o fluxo cai no próximo case.'],
 ['Como ler UM caractere com Scanner?',['sc.next().charAt(0)','sc.nextChar()','sc.char()','sc.nextLine(0)'],'Não existe nextChar(); lê-se uma palavra e pega a posição 0.'],
 ['Qual é o operador lógico "OU" em Java?',['||','&&','!','OR'],'|| (duas barras verticais).'],
 ['Quantas vezes roda: for (int i = 0; i < 5; i++)?',['5','4','6','infinitas'],'i vale 0,1,2,3,4 → 5 voltas.'],
 ['Quantas vezes roda: for (int i = 1; i <= 5; i++)?',['5','4','6','1'],'i vale 1..5 → 5 voltas.'],
 ['O que acontece com: int x; x++; ?',['Erro: variável não inicializada','x vale 1','x vale 0','x vale null'],'Variáveis locais precisam de valor antes de serem usadas.'],
 ['Qual declaração está correta?',['String nome = "Ana";',"String nome = 'Ana';",'string nome = "Ana";','String = nome "Ana";'],"Texto usa aspas duplas e String com S maiúsculo."],
 ['Qual o valor de: 2 + 3 * 4?',['14','20','24','9'],'* é feito antes de +: 3*4=12, +2 = 14.'],
 ['Qual o valor de: (2 + 3) * 4?',['20','14','24','9'],'Parênteses primeiro: 5*4 = 20.'],
 ['Erro de compilação mais comum de esquecer no fim de uma instrução:',[';','.',':',','],'Toda instrução termina com ;'],
 ["'A' == 'a' resulta em:",['false','true','erro','65'],"Java diferencia maiúsculas: 'A'=65, 'a'=97."],
 ['Qual o valor final de x? int x = 10; x -= 3; x *= 2;',['14','17','7','26'],'10-3 = 7; 7*2 = 14.'],
 ['Qual o resultado de 5 / 2.0?',['2.5','2','2.0','3'],'Com um double na conta, o resultado tem decimais.'],
 ['Qual destes NÃO é um nome válido de variável?',['2nota','nota2','notaFinal','_nota'],'Nomes não podem começar com número.'],
 ['while (x > 0) { } — com x = 5 e nada mudando x dentro, o laço:',['nunca termina (infinito)','roda 5 vezes','não roda','roda 1 vez'],'Se nada muda a condição, ela continua verdadeira para sempre.'],
 ['O que o ! faz em !(x > 3) quando x = 5?',['false','true','5','erro'],'x > 3 é true; ! inverte → false.'],
 ['Qual método lê um número decimal?',['sc.nextDouble()','sc.nextInt()','sc.next()','sc.nextDecimal()'],'nextDouble lê double.'],
 ['O que mostra: System.out.println("Total: " + 2 + 3);',['Total: 23','Total: 5','Total: 2 3','Erro'],'Da esquerda p/ direita: texto + 2 = "Total: 2", + 3 = "Total: 23". Use (2 + 3) para somar.'],
 ['Para aceitar S ou s, qual condição está certa?',["r == 'S' || r == 's'","r == 'S' && r == 's'","r == 'S' || 's'","r = 'S' || r = 's'"],"Cada lado do || precisa de uma comparação completa, e não pode ser && (nunca é as duas ao mesmo tempo)."]];
function genConcept(){const pool=[...BANK.map(([q,o,e])=>({q,o,a:0,e})),...C.filter(c=>c.qs).flatMap(c=>c.qs).filter(q=>!q.t)];return shuf(pool).slice(0,6).map(q=>{const r=q.o[q.a];return mkQ(q.q,q.code,r,q.o,q.e)})}
/* mini-programas aleatórios */
const DRILLS=[
 {t:'Soma de N números',task:'Leia um inteiro N e depois N números inteiros. Mostre <code>Soma: X</code>.',b:`        int n = sc.nextInt();\n        int soma = 0;\n        for (int i = 1; i <= n; i++) {\n            soma += sc.nextInt();\n        }\n        System.out.println("Soma: " + soma);`,g:()=>{const n=ri(2,5);return[n,...Array.from({length:n},()=>ri(-5,30))].join('\n')}},
 {t:'O maior de três',task:'Leia três inteiros e mostre <code>Maior: X</code>.',b:`        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int c = sc.nextInt();\n        int maior = a;\n        if (b > maior) {\n            maior = b;\n        }\n        if (c > maior) {\n            maior = c;\n        }\n        System.out.println("Maior: " + maior);`,g:()=>[ri(-9,50),ri(-9,50),ri(-9,50)].join('\n')},
 {t:'Pares até N',task:'Leia N e mostre todos os números pares de 1 até N (um por linha). No final, <code>Quantidade: X</code>.',b:`        int n = sc.nextInt();\n        int qtd = 0;\n        for (int i = 1; i <= n; i++) {\n            if (i % 2 == 0) {\n                System.out.println(i);\n                qtd++;\n            }\n        }\n        System.out.println("Quantidade: " + qtd);`,g:()=>String(ri(5,16))},
 {t:'Fatorial',task:'Leia N (1 a 10) e mostre <code>Fatorial: X</code> (ex.: 5! = 120). Use um laço.',b:`        int n = sc.nextInt();\n        int fat = 1;\n        for (int i = 2; i <= n; i++) {\n            fat = fat * i;\n        }\n        System.out.println("Fatorial: " + fat);`,g:()=>String(ri(1,10)),req:/\b(for|while)\b/},
 {t:'Contagem regressiva',task:'Leia N e mostre N, N-1, ..., 1 (um por linha) e depois <code>Fim!</code>.',b:`        int n = sc.nextInt();\n        while (n >= 1) {\n            System.out.println(n);\n            n--;\n        }\n        System.out.println("Fim!");`,g:()=>String(ri(3,9)),keys:['fim']},
 {t:'Faixa etária',task:'Leia a idade. Menor que 12: <code>Criança</code>; menor que 18: <code>Adolescente</code>; menor que 60: <code>Adulto</code>; senão <code>Idoso</code>.',b:`        int idade = sc.nextInt();\n        if (idade < 12) {\n            System.out.println("Criança");\n        } else if (idade < 18) {\n            System.out.println("Adolescente");\n        } else if (idade < 60) {\n            System.out.println("Adulto");\n        } else {\n            System.out.println("Idoso");\n        }`,g:()=>String(pick([ri(1,11),ri(12,17),ri(18,59),ri(60,95),12,18,60])),keys:['crianca','adolescente','adulto','idoso'],nonum:1},
 {t:'Desconto na feira',task:'Leia o valor da compra (double). Se for 100 ou mais, dá 10% de desconto. Mostre <code>Valor final: X</code>.',b:`        double valor = sc.nextDouble();\n        if (valor >= 100) {\n            valor = valor * 0.9;\n        }\n        System.out.println("Valor final: " + valor);`,g:()=>String(pick([ri(20,99),ri(100,300),100]))},
 {t:'Potência sem Math.pow',task:'Leia base e expoente (inteiros, expoente ≥ 0) e calcule a potência com um laço. Mostre <code>Resultado: X</code>.',b:`        int base = sc.nextInt();\n        int exp = sc.nextInt();\n        int res = 1;\n        for (int i = 1; i <= exp; i++) {\n            res = res * base;\n        }\n        System.out.println("Resultado: " + res);`,g:()=>[ri(2,6),ri(0,5)].join('\n'),req:/\b(for|while)\b/},
 {t:'Média até -1',task:'Leia notas (double) até digitar <code>-1</code>. Mostre <code>Média: X</code>, ou <code>Nenhuma nota</code> se a primeira já for -1.',b:`        double soma = 0;\n        int qtd = 0;\n        double nota = sc.nextDouble();\n        while (nota != -1) {\n            soma += nota;\n            qtd++;\n            nota = sc.nextDouble();\n        }\n        if (qtd == 0) {\n            System.out.println("Nenhuma nota");\n        } else {\n            System.out.println("Média: " + (soma / qtd));\n        }`,g:()=>Math.random()<.2?'-1':[...Array.from({length:ri(2,4)},()=>ri(0,10)),-1].join('\n'),keys:['nenhum']},
 {t:'Positivos e negativos',task:'Leia 5 números inteiros. Mostre <code>Positivos: X</code> e <code>Negativos: Y</code> (zero não conta).',b:`        int pos = 0;\n        int neg = 0;\n        for (int i = 1; i <= 5; i++) {\n            int x = sc.nextInt();\n            if (x > 0) {\n                pos++;\n            } else if (x < 0) {\n                neg++;\n            }\n        }\n        System.out.println("Positivos: " + pos);\n        System.out.println("Negativos: " + neg);`,g:()=>Array.from({length:5},()=>ri(-9,9)).join('\n')},
 {t:'Vogal ou consoante',task:'Leia uma letra (maiúscula ou minúscula) e mostre <code>Vogal</code> ou <code>Consoante</code>.',b:`        char c = Character.toUpperCase(sc.next().charAt(0));\n        if (c == 'A' || c == 'E' || c == 'I' || c == 'O' || c == 'U') {\n            System.out.println("Vogal");\n        } else {\n            System.out.println("Consoante");\n        }`,g:()=>pick('aeiouAEIObcdfgBCDMxz'.split('')),keys:['vogal','consoante'],nonum:1},
 {t:'É primo?',task:'Leia N (≥ 2) e mostre <code>Primo</code> ou <code>Não é primo</code>.',b:`        int n = sc.nextInt();\n        int divisores = 0;\n        for (int i = 1; i <= n; i++) {\n            if (n % i == 0) {\n                divisores++;\n            }\n        }\n        if (divisores == 2) {\n            System.out.println("Primo");\n        } else {\n            System.out.println("Não é primo");\n        }`,g:()=>String(pick([2,3,5,7,11,13,17,19,23,4,6,9,15,21,25,27])),keys:['nao e primo','primo'],nonum:1},
 {t:'Conversor de temperatura',task:'Leia graus Celsius (double) e mostre <code>Fahrenheit: X</code> (F = C × 1.8 + 32). Se F > 86 mostre também <code>Quente!</code>',b:`        double c = sc.nextDouble();\n        double f = c * 1.8 + 32;\n        System.out.println("Fahrenheit: " + f);\n        if (f > 86) {\n            System.out.println("Quente!");\n        }`,g:()=>String(ri(-5,40)),keys:['quente']}];
function genDrill(){const d=pick(DRILLS);const sol=W(d.b,1);const r=compile(sol);const ins=[];for(let k=0;k<12&&ins.length<3;k++){const x=d.g();if(!ins.includes(x))ins.push(x)}
  const tests=ins.map(x=>{const o=norm(execJava(r.js,x).out);const want=[],not=[];if(!d.nonum)(o.match(/-?\d+(\.\d+)?/g)||[]).forEach(n=>want.push(N(n.replace('.','\\.'))));
    (d.keys||[]).forEach(k=>(o.includes(k)?want:not).push(k));return{in:x,want,not,ord:d.nonum?0:1,desc:execJava(r.js,x).out.trim()}});
  return{id:'tr'+Date.now(),train:1,kind:'mini-programa',title:'🏋 '+d.t,task:d.task+'<br><small>Dica: mostre os números do resultado; textos extras (como "Digite...") são permitidos.</small>',concept:'',ch:C[S.cur].ch,starter:W('        \n',1),input:ins[0],tests,req:d.req?[[d.req,'Este treino pede um laço (for ou while).']]:[],sol,xp:20,gold:12}}
/* ---------- treinos interativos novos ---------- */
function genTrace(){const kind=pick(['soma','mult','while','cond']);
  if(kind==='soma'||kind==='mult'){const n=ri(3,5),s0=kind==='soma'?ri(0,5):1,k=ri(1,3),op=kind==='soma'?'+':'*';let s=s0;const rows=[];
    for(let i=1;i<=n;i++){s=kind==='soma'?s+i*k:s*(i%3+1);rows.push([String(i),String(s)])}
    const expr=kind==='soma'?`s = s + i${k>1?' * '+k:''};`:'s = s * (i % 3 + 1);';
    return{t:'trace',q:'Teste de mesa: valores de i e s ao FIM de cada volta.',code:`int s = ${s0};\nfor (int i = 1; i <= ${n}; i++) {\n    ${expr}\n}`,cols:['i','s'],rows,labels:rows.map((_,i)=>'volta '+(i+1)),e:'Em cada volta: '+rows.map(r=>`i=${r[0]} → s=${r[1]}`).join('; ')+'.'}}
  if(kind==='while'){let x=pick([40,64,80,100,96]);const d=pick([2,3]);const rows=[];let c=0;const x0=x;while(x>5&&rows.length<6){x=Math.trunc(x/d);c++;rows.push([String(x),String(c)])}
    return{t:'trace',q:'Teste de mesa do while: x e cont ao fim de cada volta (divisão inteira!).',code:`int x = ${x0};\nint cont = 0;\nwhile (x > 5) {\n    x = x / ${d};\n    cont++;\n}`,cols:['x','cont'],rows,labels:rows.map((_,i)=>'volta '+(i+1)),e:`int / int descarta a parte decimal. O laço para quando x fica ≤ 5 (x=${rows[rows.length-1][0]}).`}}
  const vals=Array.from({length:4},()=>ri(1,20)),lim=ri(6,14);let p=0,g=0;const rows=vals.map(v=>{if(v>lim)g+=v;else p++;return[String(g),String(p)]});
  return{t:'trace',q:'Para cada valor lido, como ficam grande e peq?',code:`int grande = 0, peq = 0;\nint[] v = {${vals.join(', ')}};\nfor (int i = 0; i < 4; i++) {\n    if (v[i] > ${lim}) grande += v[i];\n    else peq++;\n}`,cols:['grande','peq'],rows,labels:vals.map(v=>'v = '+v),e:`Só os maiores que ${lim} somam em grande; os outros só contam em peq.`}}
const BUGS=[
 ()=>{const n=ri(5,12),v=pick(['i','k','n']);return{t:'bug',q:'Este laço nunca para. Clique na linha culpada:',code:`int ${v} = 1;\nwhile (${v} <= ${n}) {\n    System.out.println(${v});\n    ${v}--;\n}`,line:3,e:`${v} só diminui, então ${v} <= ${n} nunca fica falso. O certo é ${v}++.`}},
 ()=>{const n=ri(3,6);return{t:'bug',q:'Este código estoura o vetor (ArrayIndexOutOfBounds). Onde?',code:`int[] v = new int[${n}];\nfor (int i = 0; i <= v.length; i++) {\n    v[i] = i * 2;\n}\nSystem.out.println(v[0]);`,line:1,e:`As posições vão de 0 a ${n-1}. Com <= o laço tenta v[${n}]. Use i < v.length.`}},
 ()=>({t:'bug',q:'Compila, mas nunca entra no if quando o usuário digita "sair". Por quê? Clique:',code:'String cmd = sc.next();\nif (cmd == "sair") {\n    System.out.println("Tchau!");\n}',line:1,e:'== compara referências. Para comparar textos use cmd.equals("sair").'}),
 ()=>({t:'bug',q:'Com op = 1 aparece "Um" e "Dois". Qual linha causa isso?',code:'switch (op) {\n    case 1:\n        System.out.println("Um");\n    case 2:\n        System.out.println("Dois");\n        break;\n}',line:2,e:'Faltou break depois do case 1 — sem ele a execução "cai" no case 2.'}),
 ()=>{const k=ri(10,30);return{t:'bug',q:'A mensagem SEMPRE aparece, mesmo com x pequeno. Clique na linha:',code:`int x = sc.nextInt();\nif (x > ${k}); {\n    System.out.println("Grande!");\n}`,line:1,e:'O ; logo após o if termina o if ali mesmo. O bloco { } vira um bloco solto que sempre roda.'}},
 ()=>({t:'bug',q:'A média sai errada (sem casas decimais). Onde está o problema?',code:'int soma = 7;\nint qtd = 2;\ndouble media = soma / qtd;\nSystem.out.println(media);',line:2,e:'int / int dá int (3), e só depois vira 3.0. Use (double) soma / qtd para obter 3.5.'}),
 ()=>({t:'bug',q:'Esta classe não guarda o nome. Clique na linha errada:',code:'class Gato {\n    String nome;\n    Gato(String nome) {\n        nome = nome;\n    }\n}',line:3,e:'Sem this, o parâmetro é atribuído a ele mesmo. Use this.nome = nome;'}),
 ()=>({t:'bug',q:'Dá erro de compilação: o construtor do pai pede um nome. Onde?',code:'class Animal {\n    String nome;\n    Animal(String n) { nome = n; }\n}\nclass Pato extends Animal {\n    Pato(String n) {\n        System.out.println("Quack");\n        super(n);\n    }\n}',line:7,e:'super(...) precisa ser a PRIMEIRA instrução do construtor da filha.'})];
function genFill(){return pick([
 ()=>({t:'fill',q:'Complete para somar de 1 até 10:',code:'int soma = 0;\nfor (int i = 1; i ___ 10; i++) {\n    soma ___ i;\n}',ans:[['<='],['+=']],e:'i <= 10 inclui o 10; soma += i acumula.'}),
 ()=>({t:'fill',q:'Complete a leitura de um decimal:',code:'Scanner sc = new Scanner(System.in);\ndouble preco = sc.___();',ans:[['nextDouble']],e:'nextDouble() lê números com casas decimais.'}),
 ()=>({t:'fill',q:'Complete o getter:',code:'private int idade;\npublic int getIdade() {\n    ___ idade;\n}',ans:[['return']],e:'Um getter devolve o valor do atributo com return.'}),
 ()=>({t:'fill',q:'Complete a herança:',code:'class Gato ___ Animal {\n    Gato(String n) {\n        ___(n);\n    }\n}',ans:[['extends'],['super']],e:'extends cria a herança; super(n) chama o construtor do pai.'}),
 ()=>({t:'fill',q:'Complete para percorrer a lista:',code:'ArrayList<String> nomes = new ArrayList<>();\nfor (String n ___ nomes) {\n    System.out.println(n);\n}',ans:[[':']],e:'for-each usa dois-pontos: "para cada n EM nomes".'}),
 ()=>({t:'fill',q:'Complete a condição "não é zero e é par":',code:'if (x ___ 0 && x % 2 ___ 0) { }',ans:[['!='],['==']],e:'x != 0 (diferente de zero) e x % 2 == 0 (resto zero = par).'})])()}
const POO_BANK=[
 ['Qual palavra cria um objeto?',['new','class','this','static'],'new reserva memória e chama o construtor.'],
 ['Um construtor...',['tem o nome da classe e nenhum tipo de retorno','sempre retorna void','precisa ser static','é chamado com objeto.construtor()'],'Construtor = nome da classe, sem retorno, chamado pelo new.'],
 ['O que significa private em um atributo?',['Só a própria classe acessa diretamente','Ninguém pode ler o valor','O atributo é constante','Só as filhas acessam'],'private esconde o atributo; o acesso externo é por getters/setters (encapsulamento).'],
 ['Qual relação é de HERANÇA?',['Cachorro é um Animal','Carro tem um Motor','Fazenda tem Vacas','Pedido tem Itens'],'Herança = "é um". "Tem um" é composição (um atributo).'],
 ['O que @Override indica?',['Que o método sobrescreve um do pai','Que o método é estático','Que o método é privado','Que a classe é abstrata'],'É um aviso ao compilador: confira se esse método realmente existe no pai.'],
 ['É possível fazer new de uma classe abstract?',['Não','Sim, sempre','Só dentro do main','Só se tiver construtor'],'Classe abstrata é um molde incompleto: só as filhas concretas viram objetos.'],
 ['Animal a = new Vaca(); a.falar(); — qual falar() roda?',['O da Vaca (se ela sobrescreveu)','Sempre o do Animal','Nenhum, dá erro','Os dois'],'Polimorfismo: vale o tipo do OBJETO criado, não da variável.'],
 ['Para que serve this?',['Referir-se ao próprio objeto','Criar outro objeto','Chamar o pai','Deixar o método estático'],'this = "este objeto". Muito usado quando o parâmetro tem o mesmo nome do atributo.'],
 ['Qual o índice do primeiro elemento de um ArrayList?',['0','1','-1','depende'],'Como vetores, listas começam na posição 0.'],
 ['Método static pertence...',['à classe (não precisa de objeto)','a cada objeto','só às classes filhas','ao construtor'],'static é da classe: chamamos Classe.metodo() sem criar objeto.']];
function genPOO(){const typed=C.filter(c=>c.ch>=4&&c.qs).flatMap(c=>c.qs);const mcs=POO_BANK.map(([q,o,e])=>mkQ(q,null,o[0],o.slice(1),e));
  return shuf([...shuf(typed).slice(0,3),...shuf(mcs).slice(0,2),pick(BUGS.slice(6))()])}
function genMix(){const typed=C.filter(c=>c.qs&&c.qs.some(q=>q.t)).flatMap(c=>c.qs.filter(q=>q.t));return shuf([genTrace(),pick(BUGS)(),genFill(),...shuf(typed).slice(0,3)])}
const TRAIN={verdade:{n:'Tabela Verdade',ic:'⚖️',d:'Expressões com && || ! geradas na hora.',f:()=>Array.from({length:5},genTruth)},
  saida:{n:'Qual a saída?',ic:'🔎',d:'Teste de mesa: códigos aleatórios de for, while, do-while, switch e if.',f:()=>Array.from({length:4},genOut)},
  conceitos:{n:'Conceitos da prova',ic:'📚',d:'Sorteio de questões sobre tipos, operadores, laços e sintaxe.',f:genConcept},
  mesa:{n:'Teste de mesa',ic:'📋',d:'Preencha a tabela com o valor das variáveis a cada volta do laço.',f:()=>[genTrace(),genTrace(),genTrace()]},
  bugs:{n:'Caça ao bug',ic:'🐞',d:'Encontre a linha com erro de lógica ou de compilação.',f:()=>shuf(BUGS).slice(0,4).map(g=>g())},
  lacunas:{n:'Complete o código',ic:'✏️',d:'Preencha as lacunas para o programa funcionar.',f:()=>{const a=[];while(a.length<4){const q=genFill();if(!a.some(x=>x.code===q.code))a.push(q)}return a}},
  poo:{n:'POO: objetos e classes',ic:'🧱',d:'Classes, construtores, encapsulamento, herança e polimorfismo — em vários formatos.',f:genPOO},
  mix:{n:'Desafios mistos',ic:'🎲',d:'Um pouco de tudo: teste de mesa, bugs, lacunas, montar código e ligar pares.',f:genMix},
  programa:{n:'Mini-programa',ic:'💻',d:'Um programa sorteado para escrever, corrigido com entradas aleatórias.',f:null},
  internet:{n:'Da internet 🌐',ic:'🌐',d:'Perguntas de computação do Open Trivia Database (em inglês). Precisa de internet.',f:null}};
let lastKind='verdade';
function openTrain(){$('#mapBox').innerHTML=`<button class="pbtn mclose" onclick="closeM('mMap')">✕</button><h3>🏋 Área de Treino</h3><div class="sub">Questões novas a cada vez (geradas com números aleatórios). Treinos não mudam as missões, mas dão XP e 🪙. Feitos até agora: <b>${S.trained||0}</b></div><div class="grid">${Object.entries(TRAIN).map(([k,t])=>`<div class="item"><div class="ic">${t.ic}</div><b>${t.n}</b><span>${t.d}</span><button class="pbtn go" onclick="closeM('mMap');startTrain('${k}')">Treinar</button></div>`).join('')}</div>`;$('#mMap').classList.add('on')}
function trainNext(){startTrain(lastKind)}
async function startTrain(k){lastKind=k;const t=TRAIN[k];
  if(k==='programa')return show(genDrill());
  let qs;
  if(k==='internet'){tutor('info','🌐 Buscando questões...','<p>Conectando ao Open Trivia Database…</p>');
    try{const r=await fetch('https://opentdb.com/api.php?amount=5&category=18&type=multiple');const j=await r.json();if(!j.results?.length)throw 0;
      const dec=s=>{const x=document.createElement('textarea');x.innerHTML=s;return x.value};
      qs=j.results.map(q=>mkQ(dec(q.question),null,dec(q.correct_answer),q.incorrect_answers.map(dec),'Resposta: '+dec(q.correct_answer)+' (fonte: opentdb.com)','Pergunta em inglês de computação geral. Elimine as alternativas absurdas primeiro!'))}
    catch(e){toast('Sem conexão — usando questões geradas');k='conceitos';qs=genConcept()}}
  else qs=t.f();
  show({id:'tr'+Date.now(),train:1,type:'quiz',kind:TRAIN[k].n,title:TRAIN[k].ic+' '+TRAIN[k].n,task:'Acerte todas para concluir o treino. Errou? Eu explico e você tenta de novo.',concept:k==='verdade'?C.find(c=>c.id==='q3').concept:'',ch:C[S.cur].ch,qs,xp:12,gold:8})}

/* auto-teste (console: selfTest()) */
