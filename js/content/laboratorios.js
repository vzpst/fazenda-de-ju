/* Laboratórios interativos dos capítulos básicos: exercícios de achar bug, prever saída,
   completar lacunas, montar código e rastrear variáveis (teste de mesa). */
const LABS={
decisoes:{id:'lab1',ch:2,type:'quiz',title:'🔬 Laboratório das Decisões',npc:'🧑‍🔬 Dra. Lina, a cientista do moinho',
concept:`<p>Antes de seguir, vamos <b>treinar o olho</b> para ler if/else e switch como um computador:</p>
<ul><li>O <code>if</code> testa uma condição que dá <b>true</b> ou <b>false</b>.</li>
<li>Em uma cadeia <code>if / else if / else</code>, <b>só o primeiro</b> bloco verdadeiro roda.</li>
<li>No <code>switch</code>, sem <code>break</code> o Java "cai" nos próximos cases.</li>
<li>Comparar texto: <code>.equals()</code>; comparar números: <code>==</code>.</li></ul>`,
task:'Seis desafios diferentes. Cada um mostra um jeito novo de pensar sobre decisões.',
qs:[
{t:'out',q:'Qual é a saída?',code:'int nota = 7;\nif (nota >= 9) {\n    System.out.println("A");\n} else if (nota >= 6) {\n    System.out.println("B");\n} else if (nota >= 4) {\n    System.out.println("C");\n} else {\n    System.out.println("D");\n}',ans:'B',e:'7 >= 9 é falso; 7 >= 6 é verdadeiro → mostra B e PULA o resto da cadeia, mesmo 7 >= 4 sendo verdadeiro também.'},
{t:'bug',q:'Este código compila, mas tem um erro de lógica para textos. Clique na linha:',code:'Scanner sc = new Scanner(System.in);\nString resp = sc.next();\nif (resp == "sim") {\n    System.out.println("Confirmado!");\n}',line:2,e:'== compara se são o MESMO objeto na memória, não o conteúdo. Para texto use resp.equals("sim").'},
{t:'fill',q:'Complete a condição para "x entre 1 e 10 (inclusive)":',code:'if (x >= 1 ___ x <= 10) {\n    System.out.println("dentro");\n}',ans:[['&&']],e:'As DUAS condições precisam ser verdadeiras ao mesmo tempo, então usamos E lógico: &&.'},
{t:'out',q:'Faltou um break! O que aparece com op = 2?',code:'switch (op) {\n    case 1: System.out.print("Um ");\n    case 2: System.out.print("Dois ");\n    case 3: System.out.print("Tres ");\n        break;\n    default: System.out.print("Outro");\n}',ans:'Dois Tres',e:'Entra no case 2 e, como não há break, continua executando o case 3 até achar o break. Isso se chama "fall-through".'},
{t:'trace',q:'Teste de mesa: preencha o valor de preco ao fim de cada linha.',code:'double preco = 100;\nboolean vip = true;\nif (preco > 50) preco = preco - 10;\nif (vip) preco = preco * 0.5;\nif (preco < 40) preco = preco + 5;',cols:['preco'],rows:[['90'],['45'],['45']],labels:['após linha 3','após linha 4','após linha 5'],e:'100 > 50 → 90. vip → 90 × 0.5 = 45. 45 < 40 é falso → continua 45.'},
{t:'parsons',q:'Monte o programa que diz se o número é par ou ímpar:',lines:['int n = sc.nextInt();','if (n % 2 == 0) {','    System.out.println("Par");','} else {','    System.out.println("Ímpar");','}'],e:'Primeiro lê, depois testa o resto da divisão por 2: resto 0 = par.'}
],xp:30,gold:25},

lacos:{id:'lab2',ch:3,type:'quiz',title:'🔬 Laboratório dos Laços',npc:'🧑‍🔬 Dra. Lina, a cientista do moinho',
concept:`<p>Laços são o coração da lógica. Para dominar, faça <b>teste de mesa</b>: anote o valor de cada variável a cada volta.</p>
<ul><li><code>for (início; condição; passo)</code> → quando você sabe quantas vezes repetir.</li>
<li><code>while (condição)</code> → repete enquanto for verdade (pode rodar 0 vezes).</li>
<li><code>do { } while (condição);</code> → roda pelo menos 1 vez.</li></ul>`,
task:'Seis desafios sobre repetição. Pense volta por volta!',
qs:[
{t:'match',q:'Ligue cada laço ao caso de uso ideal:',pairs:[['for','Repetir um número conhecido de vezes'],['while','Repetir até o usuário digitar 0'],['do-while','Mostrar um menu pelo menos uma vez'],['break','Sair do laço no meio']],e:'for = contagem; while = condição de parada desconhecida; do-while = executa antes de testar; break = interrompe o laço.'},
{t:'trace',q:'Teste de mesa: valores de i e soma ao FIM de cada volta.',code:'int soma = 0;\nfor (int i = 1; i <= 4; i++) {\n    soma = soma + i;\n}',cols:['i','soma'],rows:[['1','1'],['2','3'],['3','6'],['4','10']],labels:['volta 1','volta 2','volta 3','volta 4'],e:'soma acumula: 0+1=1, 1+2=3, 3+3=6, 6+4=10. Depois i vira 5 e a condição 5 <= 4 é falsa.'},
{t:'out',q:'Quantas vezes "Oi" aparece? (digite só o número)',code:'int i = 10;\nwhile (i < 5) {\n    System.out.println("Oi");\n    i++;\n}',ans:'0',e:'A condição é testada ANTES da primeira volta: 10 < 5 é falso, então o while não roda nenhuma vez.'},
{t:'bug',q:'Este laço nunca termina. Clique na linha culpada:',code:'int n = 1;\nwhile (n <= 10) {\n    System.out.println(n);\n    n--;\n}',line:3,e:'n começa em 1 e só diminui (0, -1, -2...), então n <= 10 é sempre verdade. Deveria ser n++.'},
{t:'fill',q:'Complete para mostrar 10, 8, 6, 4, 2:',code:'for (int i = 10; i ___ 0; i -= 2) {\n    System.out.println(i);\n}',ans:[['>','>=1','> ']],e:'Começa em 10, desce de 2 em 2 e precisa parar antes do 0: condição i > 0.'},
{t:'out',q:'Qual a saída (tudo na mesma linha)?',code:'for (int i = 1; i <= 3; i++) {\n    for (int j = 1; j <= i; j++) {\n        System.out.print("*");\n    }\n    System.out.print(" ");\n}',ans:'* ** ***',e:'O laço de dentro roda i vezes: 1 estrela, depois 2, depois 3 — com um espaço entre os grupos.'}
],xp:30,gold:25}
};
