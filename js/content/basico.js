/* Missões básicas: saída, variáveis, simulado da prova, decisões e laços. */
/* =========================================================
   1. CURRÍCULO
   ========================================================= */
const W=(b,sc)=>`${sc?'import java.util.Scanner;\n\n':''}public class Main {\n    public static void main(String[] args) {\n${sc?'        Scanner sc = new Scanner(System.in);\n\n':''}${b}\n    }\n}\n`;
const L=(label,num)=>`${label}[^\\n]*?(?<![\\d.])${num}(?![\\d])`;
const N=num=>`(?<![\\d.])${num}(?![\\d])`;

const MISSOES_BASICAS=[
/* ---------- CAPÍTULO 1 ---------- */
{id:'c1',ch:0,title:'O Primeiro Plantio',npc:'👨‍🌾 Seu Zé, o fazendeiro vizinho',
concept:`<p>Todo programa Java mora dentro de uma <b>classe</b> e começa a rodar pelo método <code>main</code>. Para mostrar algo na tela usamos:</p>
<pre class="ex">System.out.println("texto");  // mostra e pula linha
System.out.print("texto");    // mostra SEM pular linha</pre>
<p>Regras de ouro: texto vai entre <b>aspas duplas</b>, e toda instrução termina com <b>;</b> (ponto e vírgula). Java diferencia maiúsculas: <code>System</code> ≠ <code>system</code>.</p>`,
task:`"Ô vizinho, me ajuda a preparar a terra?" Mostre exatamente estas duas linhas:<br><code>Preparando a terra...</code><br><code>Plantando sementes!</code>`,
starter:W(`        // Escreva aqui as duas mensagens
        `),input:'',
tests:[{in:'',want:['preparando a terra\\.\\.\\.','plantando sementes!'],ord:1,desc:'Linha 1: Preparando a terra...\nLinha 2: Plantando sementes!'}],
req:[[/System\s*\.\s*out\s*\.\s*println/,'Use System.out.println para mostrar cada mensagem.']],
hints:['Você precisa de DOIS comandos System.out.println, um em cada linha.','Copie o texto com cuidado: os três pontinhos e a exclamação também fazem parte da resposta.'],
example:`System.out.println("Olá, fazenda!");\nSystem.out.println("Bom dia!");`,
sol:W(`        System.out.println("Preparando a terra...");
        System.out.println("Plantando sementes!");`),xp:20,gold:20},

{id:'c2',ch:0,title:'Contando Sementes',npc:'🧺 Dona Cida, do armazém',
concept:`<p><b>Variáveis</b> são caixinhas com nome que guardam valores. Em Java, cada caixinha tem um <b>tipo</b>:</p>
<pre class="ex">int quantidade = 12;      // números inteiros
double preco = 2.5;        // números com casas decimais (use PONTO)
String nome = "Milho";     // texto
boolean chovendo = true;   // verdadeiro/falso
char letra = 'A';          // UM caractere, aspas simples</pre>
<p>Para juntar texto e número usamos <code>+</code>: <code>"Total: " + total</code>.</p>`,
task:`"Recebi 12 sementes de milho e 8 de trigo. Cada semente custa R$ 2.5." Crie as variáveis <code>int sementesMilho</code>, <code>int sementesTrigo</code> e <code>double precoSemente</code>, calcule e mostre:<br><code>Total de sementes: 20</code><br><code>Custo total: 50.0</code>`,
starter:W(`        // 1) Declare as variáveis com os tipos corretos

        // 2) Calcule o total de sementes e o custo

        // 3) Mostre os resultados
        `),input:'',
tests:[{in:'',want:['sementes\\D*20(?!\\d)','custo\\D*50(?!\\d)'],desc:'Total de sementes: 20\nCusto total: 50.0'}],
req:[[/\bint\s+\w+/,'Declare as quantidades de sementes como int.'],[/\bdouble\s+\w+/,'Declare o preço como double (ele tem casa decimal).']],
hints:['int total = sementesMilho + sementesTrigo;','O custo é total * precoSemente, e o resultado deve ir numa variável double.'],
example:`int a = 5;\nint b = 3;\nint soma = a + b;\ndouble preco = 1.5;\ndouble custo = soma * preco;\nSystem.out.println("Soma: " + soma);`,
sol:W(`        int sementesMilho = 12;
        int sementesTrigo = 8;
        double precoSemente = 2.5;
        int total = sementesMilho + sementesTrigo;
        double custo = total * precoSemente;
        System.out.println("Total de sementes: " + total);
        System.out.println("Custo total: " + custo);`),xp:25,gold:20},

{id:'c3',ch:0,title:'O Clima da Colheita',npc:'🌦 Prefeito Otávio',
concept:`<p>O <code>if</code> executa um bloco só quando a condição é <b>verdadeira</b>. O <code>else</code> cobre o caso contrário:</p>
<pre class="ex">if (condicao) {
    // roda se for true
} else {
    // roda se for false
}</pre>
<p>Uma variável <code>boolean</code> já é uma condição: <code>if (estaChovendo)</code> é o mesmo que <code>if (estaChovendo == true)</code>.</p>
<p>Para ler do teclado usamos o <b>Scanner</b>: <code>sc.nextInt()</code>, <code>sc.nextDouble()</code>, <code>sc.next()</code>, <code>sc.nextBoolean()</code>.</p>`,
task:`Leia <code>boolean estaChovendo</code> (true/false). Se estiver chovendo mostre <code>Não precisa regar hoje!</code>, senão mostre <code>Hora de regar a plantação!</code>`,
starter:W(`        System.out.println("Está chovendo? (true/false)");
        boolean estaChovendo = sc.nextBoolean();

        // Decida com if / else
        `,1),input:'true',
tests:[{in:'true',want:['nao precisa regar'],not:['hora de regar'],desc:'Entrada true → "Não precisa regar hoje!"'},
{in:'false',want:['hora de regar'],not:['nao precisa regar'],desc:'Entrada false → "Hora de regar a plantação!"'}],
req:[[/\bif\s*\(/,'Use um if para decidir.'],[/\belse\b/,'Use else para o caso contrário.']],
hints:['A condição pode ser só a variável: if (estaChovendo) { ... }','Cuidado para não inverter: chovendo = NÃO regar.'],
example:`boolean temSol = sc.nextBoolean();\nif (temSol) {\n    System.out.println("Dia bonito!");\n} else {\n    System.out.println("Dia nublado.");\n}`,
sol:W(`        boolean estaChovendo = sc.nextBoolean();
        if (estaChovendo) {
            System.out.println("Não precisa regar hoje!");
        } else {
            System.out.println("Hora de regar a plantação!");
        }`,1),xp:30,gold:25},

{id:'c4',ch:0,title:'Regando a Fileira',npc:'💧 Lia, a jardineira',
concept:`<p>O laço <code>for</code> repete um bloco um número conhecido de vezes. Ele tem 3 partes separadas por <b>;</b>:</p>
<pre class="ex">for (int i = 1; i <= 5; i++) {
//   início     condição  passo
    System.out.println(i);
}</pre>
<p>Fluxo: inicia <code>i = 1</code> → testa <code>i <= 5</code> → executa o bloco → faz <code>i++</code> → testa de novo... até a condição ficar falsa.</p>`,
task:`Use um <code>for</code> para mostrar <code>Regando planta 1</code> até <code>Regando planta 5</code> (uma por linha) e, depois do laço, <code>Fileira regada!</code>`,
starter:W(`        // Use um for de 1 até 5

        `),input:'',
tests:[{in:'',want:['regando planta 1\\b','regando planta 2\\b','regando planta 3\\b','regando planta 4\\b','regando planta 5\\b','fileira regada'],ord:1,count:['regando planta',5],not:['planta 0','planta 6'],desc:'Regando planta 1\n...\nRegando planta 5\nFileira regada!'}],
req:[[/\bfor\s*\(/,'Este desafio pede um laço for (nada de copiar 5 printlns 😉).']],
hints:['for (int i = 1; i <= 5; i++) — repare no <= para incluir o 5.','O "Fileira regada!" vai DEPOIS da chave } que fecha o for, senão aparece 5 vezes.'],
example:`for (int i = 1; i <= 3; i++) {\n    System.out.println("Volta " + i);\n}\nSystem.out.println("Fim!");`,
sol:W(`        for (int i = 1; i <= 5; i++) {
            System.out.println("Regando planta " + i);
        }
        System.out.println("Fileira regada!");`),xp:35,gold:30},

{id:'c5',ch:0,title:'Colheita Automática',npc:'🍎 Bento, o pomareiro',
concept:`<p>O <code>while</code> repete <b>enquanto</b> a condição for verdadeira — ótimo quando não sabemos quantas voltas serão:</p>
<pre class="ex">int x = 0;
while (x < 10) {
    x = x + 3;     // algo PRECISA mudar a condição,
}                  // senão o laço nunca acaba!</pre>
<p>Operadores úteis: <code>+=</code> (soma e guarda), <code>++</code> (soma 1), <code>&lt;</code> <code>&lt;=</code> <code>&gt;</code> <code>&gt;=</code> <code>==</code> <code>!=</code>.</p>`,
task:`O cesto começa vazio (0) e cabe 20 frutas. Cada colheita adiciona 4. Enquanto o cesto tiver menos de 20, colha e mostre <code>Cesto com X frutas</code>. No final mostre <code>Cesto cheio! Colheitas: 5</code>`,
starter:W(`        int cesto = 0;
        int colheitas = 0;

        // Use while para colher até encher
        `),input:'',
tests:[{in:'',want:['cesto com 4 frutas','cesto com 8 frutas','cesto com 20 frutas','colheitas\\D*5(?!\\d)'],ord:1,count:['cesto com',5],not:['cesto com 24','cesto com 0 '],desc:'Cesto com 4 frutas\nCesto com 8 frutas\n...\nCesto com 20 frutas\nCesto cheio! Colheitas: 5'}],
req:[[/\bwhile\s*\(/,'Use um laço while.']],
hints:['Condição: while (cesto < 20). Dentro: cesto += 4; colheitas++;','Mostre a mensagem DEPOIS de somar, para aparecer 4, 8, 12...'],
example:`int agua = 0;\nwhile (agua < 9) {\n    agua += 3;\n    System.out.println("Balde: " + agua);\n}`,
sol:W(`        int cesto = 0;
        int colheitas = 0;
        while (cesto < 20) {
            cesto += 4;
            colheitas++;
            System.out.println("Cesto com " + cesto + " frutas");
        }
        System.out.println("Cesto cheio! Colheitas: " + colheitas);`),xp:40,gold:35},

/* ---------- CAPÍTULO 2: SIMULADO ---------- */
{id:'q1',ch:1,type:'quiz',title:'Prova: Operadores e Declarações',npc:'📚 Professora Marta',
concept:`<p><b>Aritméticos:</b> <code>+ - * / %</code> (o <code>%</code> é o RESTO da divisão).<br><b>Relacionais</b> (comparam, resultam em true/false): <code>== != &lt; &gt; &lt;= &gt;=</code><br><b>Lógicos</b> (juntam condições): <code>&amp;&amp;</code> (E), <code>||</code> (OU), <code>!</code> (NÃO).</p><p>Declaração: <b>tipo</b> primeiro, depois o <b>nome</b> (sem espaços): <code>double salario;</code></p>`,
task:'Questões no estilo da prova (Questões 01 e 02). Responda todas certo para avançar.',
qs:[
{q:'Classifique o operador:',code:'&&',o:['A — Aritmético','L — Lógico','R — Relacional'],a:1,e:'&& é o "E" lógico: junta duas condições e só dá true se as duas forem true.'},
{q:'Classifique o operador:',code:'==',o:['A — Aritmético','L — Lógico','R — Relacional'],a:2,e:'== COMPARA dois valores (igual a?). Comparação = relacional. Não confunda com = que ATRIBUI.'},
{q:'Classifique o operador:',code:'%',o:['A — Aritmético','L — Lógico','R — Relacional'],a:0,e:'% é aritmético: devolve o resto da divisão. 7 % 2 = 1.'},
{q:'Classifique o operador:',code:'!=',o:['A — Aritmético','L — Lógico','R — Relacional'],a:2,e:'!= compara "diferente de". Resulta em true/false → relacional.'},
{q:'Classifique o operador:',code:'*',o:['A — Aritmético','L — Lógico','R — Relacional'],a:0,e:'* é multiplicação → aritmético.'},
{q:'Classifique o operador:',code:'||',o:['A — Aritmético','L — Lógico','R — Relacional'],a:1,e:'|| é o "OU" lógico: basta UMA condição ser true.'},
{q:'Assinale a declaração de variável CORRETA (vale para C e Java):',o:['peso float;','char codigo;','declare nome;','salario double;','int maior hora;'],a:1,e:'O tipo vem ANTES do nome (char codigo;). "declare" não existe, e nomes não podem ter espaço (maiorHora seria válido).'}
],xp:30,gold:30},

{id:'q2',ch:1,type:'quiz',title:'Prova: Sintaxe e Divisão',npc:'📚 Professora Marta',
concept:`<p><b>Erro de sintaxe</b> = código que quebra as regras de escrita e nem compila. <b>Divisão:</b> se os DOIS lados forem <code>int</code>, o Java descarta a parte decimal (<code>7 / 2 = 3</code>). Se um dos lados for <code>double</code>, o resultado tem decimais (<code>7.0 / 2 = 3.5</code>).</p>`,
task:'Questões 03 e 04 da prova + pegadinhas parecidas.',
qs:[
{q:'Qual alternativa apresenta ERRO DE SINTAXE?',o:['int cont = 0, acum;','do { … } while ( true );','for (int y=5; y<10; y++) {...}','if ( peso < 50 || > 150 ) {...}','System.out.print( "1" + "2" );'],a:3,e:'Cada lado do || precisa ser uma comparação COMPLETA. O certo seria: if (peso < 50 || peso > 150). As outras são válidas (o print mostra 12).'},
{q:'int divisor = 3; double dividendo = 7.5;\ndouble resultado = dividendo / divisor;\nint resposta = divisor / 2;\nQuais os valores de resultado e resposta?',o:['2.5 e 1','2.5 e 1.0','2.0 e 0','2.0 e 1','2.0 e 1.0'],a:0,e:'7.5 / 3 tem um double → 2.5. Já 3 / 2 é int/int → 1 (a parte .5 é descartada), e int nunca mostra ".0".'},
{q:'O que aparece na tela?',code:'System.out.print("1" + "2");',o:['3','12','"1""2"','Erro de compilação'],a:1,e:'"1" e "2" são TEXTOS (estão entre aspas). + entre textos concatena: "12".'},
{q:'Qual o valor de x?',code:'int x = 17 % 5;',o:['3','2','3.4','12'],a:1,e:'17 dividido por 5 dá 3 e sobra 2. O % devolve a sobra: 2.'},
{q:'Qual o valor de d?',code:'double d = 10 / 4;',o:['2.5','2.0','2','Erro'],a:1,e:'Pegadinha! 10 / 4 é calculado ANTES como int/int = 2. Só depois é guardado no double, virando 2.0. Para dar 2.5: 10.0 / 4.'},
{q:'Qual o valor final de n?',code:'int n = 5;\nn += 3;\nn++;',o:['8','9','6','53'],a:1,e:'n += 3 → 8; n++ → 9.'}
],xp:35,gold:30},

{id:'q3',ch:1,type:'quiz',title:'Prova: Tabela Verdade',npc:'📚 Professora Marta',
concept:`<p><b>E (&amp;&amp;)</b>: só é true quando AMBOS são true. <b>OU (||)</b>: só é false quando AMBOS são false. <b>!</b> inverte.</p><p>Precedência: primeiro aritmética (<code>* / %</code> antes de <code>+ -</code>), depois relacionais, depois <code>!</code>, depois <code>&amp;&amp;</code>, e por último <code>||</code>. Caracteres comparam pelo código ASCII: <code>'A'=65</code>, <code>'a'=97</code>.</p>`,
task:'Questão 05 da prova: resolva cada expressão (T = true, F = false).',
qs:[
{q:'Resultado:',code:'3 < 9  &&  5 < 10',o:['T (true)','F (false)'],a:0,e:'3<9 é true, 5<10 é true. true && true = true.'},
{q:'Resultado:',code:'6 == 12/2  &&  5 != 19 % 7',o:['T (true)','F (false)'],a:1,e:'12/2 = 6 → true. 19 % 7 = 5 → 5 != 5 é false. true && false = false.'},
{q:'Resultado:',code:"'a' < 'A'  ||  4 < 2",o:['T (true)','F (false)'],a:1,e:"'a' vale 97 e 'A' vale 65 → 97 < 65 é false. 4 < 2 é false. false || false = false."},
{q:'Resultado:',code:'!(4 % 2 == 0) || 4 + 2 == 6',o:['T (true)','F (false)'],a:0,e:'4%2==0 é true, com ! vira false. 4+2==6 é true. false || true = true.'},
{q:'Resultado:',code:"-5 >= 0  ||  'B' != 'b'  &&  ( 4 == 4  ||  3 + 3 * 2 == 12 )",o:['T (true)','F (false)'],a:0,e:"&& é resolvido antes do ||. Parênteses: 4==4 true → (true). 'B' != 'b' true → true && true = true. -5>=0 false. false || true = true."},
{q:'Resultado:',code:'!(3 > 2) && 1 == 1',o:['T (true)','F (false)'],a:1,e:'3>2 true, ! → false. false && qualquer coisa = false.'},
{q:'Resultado:',code:'10 % 3 == 1 || 2 > 5',o:['T (true)','F (false)'],a:0,e:'10 % 3 = 1 → true. Com || basta um true.'}
],xp:35,gold:30},

/* ---------- CAPÍTULO 3: DECISÕES ---------- */
{id:'c6',ch:2,title:'Par ou Ímpar no Galinheiro',npc:'🐔 Dona Rosa, a criadora',
concept:`<p>O operador <code>%</code> dá o resto da divisão. Todo número par tem resto 0 quando dividido por 2: <code>n % 2 == 0</code>.</p>
<p>Para testar várias possibilidades em sequência use <code>else if</code>:</p>
<pre class="ex">if (n > 0) { ... }
else if (n < 0) { ... }
else { ... }   // sobrou: é zero</pre>`,
task:`Leia um número inteiro de ovos. Mostre <code>Par</code> ou <code>Ímpar</code> e, na linha seguinte, <code>Positivo</code>, <code>Negativo</code> ou <code>Zero</code>.`,
starter:W(`        System.out.println("Quantidade de ovos:");
        int n = sc.nextInt();

        `,1),input:'4',
tests:[{in:'4',want:['\\bpar\\b','positivo'],not:['impar'],desc:'4 → Par / Positivo'},{in:'-7',want:['impar','negativo'],desc:'-7 → Ímpar / Negativo'},{in:'0',want:['\\bpar\\b','zero'],not:['impar','positivo'],desc:'0 → Par / Zero'}],
req:[[/%/,'Use o operador % para descobrir se é par.']],
hints:['if (n % 2 == 0) → Par, senão Ímpar.','São DOIS testes independentes: um if/else para par/ímpar e outro if/else if/else para o sinal.'],
example:`int x = sc.nextInt();\nif (x % 3 == 0) {\n    System.out.println("Múltiplo de 3");\n} else {\n    System.out.println("Não é múltiplo de 3");\n}`,
sol:W(`        int n = sc.nextInt();
        if (n % 2 == 0) {
            System.out.println("Par");
        } else {
            System.out.println("Ímpar");
        }
        if (n > 0) {
            System.out.println("Positivo");
        } else if (n < 0) {
            System.out.println("Negativo");
        } else {
            System.out.println("Zero");
        }`,1),xp:40,gold:35},

{id:'c7',ch:2,title:'Boletim da Escolinha',npc:'📚 Professora Marta',
concept:`<p>Cuidado com a ordem dos <code>else if</code>: o Java testa de cima para baixo e para no <b>primeiro</b> verdadeiro. Por isso teste a faixa maior primeiro:</p>
<pre class="ex">if (media >= 7) ...        // 7 ou mais
else if (media >= 5) ...   // aqui já sabemos que é < 7
else ...                   // menor que 5</pre>
<p>Parênteses importam: <code>(n1 + n2) / 2</code> ≠ <code>n1 + n2 / 2</code>.</p>`,
task:`Leia duas notas (<code>double</code>), calcule a média e mostre <code>Média: X</code>. Depois: média ≥ 7 → <code>Aprovado</code>; ≥ 5 → <code>Recuperação</code>; senão <code>Reprovado</code>.`,
starter:W(`        System.out.println("Nota 1:");
        double nota1 = sc.nextDouble();
        System.out.println("Nota 2:");
        double nota2 = sc.nextDouble();

        `,1),input:'8\n9',
tests:[{in:'8\n9',want:[L('media','8.5'),'aprovado'],desc:'8 e 9 → Média: 8.5 / Aprovado'},{in:'5\n6',want:[L('media','5.5'),'recuperacao'],not:['aprovado'],desc:'5 e 6 → Média: 5.5 / Recuperação'},{in:'3\n4',want:[L('media','3.5'),'reprovado'],desc:'3 e 4 → Média: 3.5 / Reprovado'},{in:'7\n7',want:['aprovado'],not:['recuperacao'],desc:'7 e 7 → Aprovado (7 já aprova!)'},{in:'5\n5',want:['recuperacao'],not:['reprovado'],desc:'5 e 5 → Recuperação (5 já é recuperação)'}],
req:[[/\belse\s+if\b/,'Use else if para a faixa intermediária.']],
hints:['double media = (nota1 + nota2) / 2; — os parênteses são obrigatórios.','Use >= (maior OU igual) para que 7 e 5 entrem nas faixas certas.'],
example:`double t = sc.nextDouble();\nif (t >= 30) {\n    System.out.println("Calor");\n} else if (t >= 15) {\n    System.out.println("Agradável");\n} else {\n    System.out.println("Frio");\n}`,
sol:W(`        double nota1 = sc.nextDouble();
        double nota2 = sc.nextDouble();
        double media = (nota1 + nota2) / 2;
        System.out.println("Média: " + media);
        if (media >= 7) {
            System.out.println("Aprovado");
        } else if (media >= 5) {
            System.out.println("Recuperação");
        } else {
            System.out.println("Reprovado");
        }`,1),xp:45,gold:40},

{id:'c8',ch:2,title:'O Teatro da Vila',npc:'🎭 Diretor Abílio',
concept:`<p>Para combinar condições: <code>&amp;&amp;</code> (todas precisam ser verdade) e <code>||</code> (basta uma). Use parênteses para agrupar:</p>
<pre class="ex">if (exp == 2 && (cat == 'C' || cat == 'I'))</pre>
<p>Para ler UM caractere: <code>char c = sc.next().charAt(0);</code>. Para aceitar maiúscula e minúscula: <code>c = Character.toUpperCase(c);</code></p>`,
task:`<b>Questão da prova!</b> Leia os anos de experiência (1 - menor de 2 | 2 - de 2 a 5 | 3 - mais de 5) e a categoria (A - Adulto | C - Criança | I - Idoso, maiúscula ou minúscula). O ator é <code>Selecionado</code> se tiver experiência <b>de 2 a 5</b> E categoria <b>Criança ou Idoso</b>. Senão: <code>Não selecionado</code>.`,
starter:W(`        System.out.println("Anos de experiência (1 - menor de 2 | 2 - de 2 a 5 | 3 - mais de 5):");
        int experiencia = sc.nextInt();
        System.out.println("Categoria (A - Adulto | C - Criança | I - Idoso):");
        char categoria = sc.next().charAt(0);

        `,1),input:'2\nc',
tests:[{in:'2\nC',want:['selecionado'],not:['nao selecionado'],desc:'2 e C → Selecionado'},{in:'2\ni',want:['selecionado'],not:['nao selecionado'],desc:'2 e i (minúsculo) → Selecionado'},{in:'1\nC',want:['nao selecionado'],desc:'1 e C → Não selecionado'},{in:'2\nA',want:['nao selecionado'],desc:'2 e A → Não selecionado'},{in:'3\nI',want:['nao selecionado'],desc:'3 e I → Não selecionado'}],
req:[[/&&/,'A regra tem duas exigências ao mesmo tempo: use &&.']],
hints:['A experiência válida é só o código 2: experiencia == 2.','Converta a categoria para maiúscula antes de comparar, ou compare com as duas: (categoria == \'C\' || categoria == \'c\' ...). Não esqueça os parênteses em volta do ||!'],
example:`char op = sc.next().charAt(0);\nop = Character.toUpperCase(op);\nif (idade >= 18 && (op == 'S' || op == 'T')) {\n    System.out.println("Pode");\n}`,
sol:W(`        int experiencia = sc.nextInt();
        char categoria = sc.next().charAt(0);
        categoria = Character.toUpperCase(categoria);
        if (experiencia == 2 && (categoria == 'C' || categoria == 'I')) {
            System.out.println("Selecionado");
        } else {
            System.out.println("Não selecionado");
        }`,1),xp:50,gold:45},

{id:'c9',ch:2,title:'Locação de Tratores',npc:'🚜 Bento, o ferreiro',
concept:`<p>Faixas de valores com <code>if / else if / else</code>, e cálculos com <code>double</code>:</p>
<pre class="ex">if (dias <= 10)        diaria = valor;
else if (dias <= 20)   diaria = valor * 0.9;  // 10% off
else                   diaria = valor * 0.8;  // 20% off</pre>
<p>Uma variável declarada sem valor (<code>double diaria;</code>) precisa receber valor em TODOS os caminhos antes de ser usada.</p>`,
task:`<b>Questão da prova!</b> Leia a quantidade de dias e o valor padrão da diária. Até 10 dias: valor padrão. De 11 a 20: 10% de desconto. Acima de 20: 20%. Mostre:<br><code>Diária para o período: X</code><br><code>Total da locação: X</code> (diária × dias)<br><code>Desconto: X</code> (valor padrão × dias − total)`,
starter:W(`        System.out.println("Quantidade de dias:");
        int dias = sc.nextInt();
        System.out.println("Valor padrão da diária:");
        double valorPadrao = sc.nextDouble();

        `,1),input:'15\n100',
tests:[{in:'5\n100',want:[L('periodo','100'),L('total','500'),L('desconto','0')],desc:'5 dias, R$100 → diária 100, total 500, desconto 0'},{in:'10\n100',want:[L('periodo','100'),L('total','1000')],desc:'10 dias (limite!) → ainda SEM desconto: total 1000'},{in:'11\n100',want:[L('periodo','90'),L('total','990'),L('desconto','110')],desc:'11 dias → diária 90, total 990, desconto 110'},{in:'20\n50',want:[L('periodo','45'),L('total','900'),L('desconto','100')],desc:'20 dias, R$50 → diária 45, total 900, desconto 100'},{in:'21\n100',want:[L('periodo','80'),L('total','1680'),L('desconto','420')],desc:'21 dias → diária 80, total 1680, desconto 420'}],
req:[[/\bif\s*\(/,'Use if/else if/else para as faixas de dias.']],
hints:['Faixas: dias <= 10, depois dias <= 20, e o else pega o resto.','desconto = valorPadrao * dias - total;'],
example:`double preco;\nif (qtd <= 5) {\n    preco = base;\n} else {\n    preco = base * 0.95;\n}\ndouble total = preco * qtd;`,
sol:W(`        int dias = sc.nextInt();
        double valorPadrao = sc.nextDouble();
        double diaria;
        if (dias <= 10) {
            diaria = valorPadrao;
        } else if (dias <= 20) {
            diaria = valorPadrao * 0.9;
        } else {
            diaria = valorPadrao * 0.8;
        }
        double total = diaria * dias;
        double desconto = valorPadrao * dias - total;
        System.out.println("Diária para o período: " + diaria);
        System.out.println("Total da locação: " + total);
        System.out.println("Desconto: " + desconto);`,1),xp:55,gold:50},

{id:'c10',ch:2,title:'O Balcão do Armazém',npc:'🧺 Dona Cida, do armazém',
concept:`<p>O <code>switch</code> escolhe um caminho comparando UMA variável com valores fixos:</p>
<pre class="ex">switch (codigo) {
    case 1:
        System.out.println("Um");
        break;        // sem break ele "cai" no próximo case!
    case 2:
        System.out.println("Dois");
        break;
    default:          // nenhum case bateu
        System.out.println("Inválido");
}</pre>`,
task:`Leia o código do produto e a quantidade. Preços: <b>1</b> Semente de Milho R$ 10 · <b>2</b> Adubo R$ 25 · <b>3</b> Regador R$ 40. Mostre o nome do produto e o total (preço × quantidade). Código diferente → <code>Código inválido</code>. Use <code>switch</code>.`,
starter:W(`        System.out.println("Código (1-Semente, 2-Adubo, 3-Regador):");
        int codigo = sc.nextInt();
        System.out.println("Quantidade:");
        int qtd = sc.nextInt();

        `,1),input:'2\n3',
tests:[{in:'2\n3',want:['adubo',N('75')],not:['semente','regador','invalido'],desc:'Código 2, qtd 3 → Adubo, total 75'},{in:'1\n10',want:['semente',N('100')],not:['adubo','regador','invalido'],desc:'Código 1, qtd 10 → Semente, total 100 (e NADA mais — lembre do break!)'},{in:'3\n1',want:['regador',N('40')],not:['invalido'],desc:'Código 3, qtd 1 → Regador, total 40'},{in:'9\n1',want:['invalido'],not:['adubo','semente','regador'],desc:'Código 9 → Código inválido'}],
req:[[/\bswitch\s*\(/,'Use switch para escolher o produto.'],[/\bbreak\s*;/,'Cada case precisa de break.']],
hints:['case 1: System.out.println("Semente de Milho - Total: R$ " + (qtd * 10)); break;','Coloque o cálculo entre parênteses dentro do println: "Total: " + (qtd * 10). Sem eles o Java concatena texto!'],
example:`switch (dia) {\n    case 1:\n        System.out.println("Domingo");\n        break;\n    default:\n        System.out.println("Outro");\n}`,
sol:W(`        int codigo = sc.nextInt();
        int qtd = sc.nextInt();
        switch (codigo) {
            case 1:
                System.out.println("Semente de Milho - Total: R$ " + (qtd * 10));
                break;
            case 2:
                System.out.println("Adubo - Total: R$ " + (qtd * 25));
                break;
            case 3:
                System.out.println("Regador - Total: R$ " + (qtd * 40));
                break;
            default:
                System.out.println("Código inválido");
        }`,1),xp:50,gold:45},

/* ---------- CAPÍTULO 4: LAÇOS ---------- */
{id:'c11',ch:3,title:'Tabuada do Celeiro',npc:'🐄 Seu Zé, o fazendeiro',
concept:`<p>A variável do <code>for</code> (<code>i</code>) muda a cada volta, então dá para usá-la em cálculos:</p>
<pre class="ex">for (int i = 1; i <= 10; i++) {
    System.out.println(n + " x " + i + " = " + (n * i));
}</pre>`,
task:`Leia um número <code>n</code> e mostre a tabuada dele de 1 a 10 no formato <code>7 x 1 = 7</code>.`,
starter:W(`        System.out.println("Tabuada de qual número?");
        int n = sc.nextInt();

        `,1),input:'7',
tests:[{in:'7',want:['7 x 1 = 7\\b','7 x 5 = 35','7 x 10 = 70'],ord:1,count:[' x ',10],desc:'7 x 1 = 7\n...\n7 x 10 = 70 (10 linhas)'},{in:'3',want:['3 x 1 = 3\\b','3 x 10 = 30'],count:[' x ',10],desc:'3 x 1 = 3 ... 3 x 10 = 30'}],
req:[[/\bfor\s*\(/,'Use um for.']],
hints:['for (int i = 1; i <= 10; i++)','Use (n * i) entre parênteses dentro do println.'],
example:`for (int i = 1; i <= 3; i++) {\n    System.out.println(i + " ao quadrado = " + (i * i));\n}`,
sol:W(`        int n = sc.nextInt();
        for (int i = 1; i <= 10; i++) {
            System.out.println(n + " x " + i + " = " + (n * i));
        }`,1),xp:45,gold:40},

{id:'c12',ch:3,title:'O Calendário da Vila',npc:'🗓 Prefeito Otávio',
concept:`<p><b>Validação de entrada</b>: repetir a pergunta enquanto o usuário errar. O <code>do-while</code> executa pelo menos UMA vez e testa no final:</p>
<pre class="ex">int dia;
do {
    dia = sc.nextInt();
    if (dia < 1 || dia > 7) {
        System.out.println("Dia inválido!");
    }
} while (dia < 1 || dia > 7);   // <- tem ; aqui!</pre>`,
task:`<b>Questão da prova!</b> Leia o número do dia (1-Domingo ... 7-Sábado) e se é feriado (S/N, maiúscula ou minúscula). Valide <b>cada entrada separadamente</b>, mostrando erro e pedindo de novo. Depois mostre <code>Dia: Terça</code> e <code>Feriado: Sim</code> (ou Não).`,
starter:W(`        int dia;
        // 1) Valide o dia (1 a 7) com do-while

        char feriado;
        // 2) Valide o feriado (S, s, N ou n)

        // 3) Mostre o nome do dia e Sim/Não
        `,1),input:'9\n3\nx\ns',
tests:[{in:'9\n3\nx\ns',want:['terca','feriado\\W*sim'],count:['invalid|erro',2],desc:'9 (erro), 3, x (erro), s → Dia: Terça / Feriado: Sim, com 2 mensagens de erro'},{in:'1\nN',want:['domingo','nao'],not:['invalid','erro'],desc:'1, N → Domingo / Não (sem erros)'},{in:'0\n8\n7\nn',want:['sabado','nao'],count:['invalid|erro',2],desc:'0 e 8 são inválidos → Sábado / Não'}],
req:[[/\b(do|while)\b/,'Use um laço (do-while ou while) para repetir a entrada errada.']],
hints:['Dia inválido = dia < 1 || dia > 7. Feriado válido = S, s, N ou n.','Feriado inválido: feriado != \'S\' && feriado != \'s\' && feriado != \'N\' && feriado != \'n\' (use && aqui, não ||!).','Para o nome do dia, um switch (dia) com case 1 ... case 7 funciona bem.'],
example:`char r;\ndo {\n    r = sc.next().charAt(0);\n} while (r != 'S' && r != 'N');`,
sol:W(`        int dia;
        do {
            System.out.println("Número do dia (1 a 7):");
            dia = sc.nextInt();
            if (dia < 1 || dia > 7) {
                System.out.println("Dia inválido!");
            }
        } while (dia < 1 || dia > 7);
        char feriado;
        do {
            System.out.println("Feriado? (S/N):");
            feriado = sc.next().charAt(0);
            if (feriado != 'S' && feriado != 's' && feriado != 'N' && feriado != 'n') {
                System.out.println("Opção inválida!");
            }
        } while (feriado != 'S' && feriado != 's' && feriado != 'N' && feriado != 'n');
        String nome;
        switch (dia) {
            case 1: nome = "Domingo"; break;
            case 2: nome = "Segunda"; break;
            case 3: nome = "Terça"; break;
            case 4: nome = "Quarta"; break;
            case 5: nome = "Quinta"; break;
            case 6: nome = "Sexta"; break;
            default: nome = "Sábado";
        }
        System.out.println("Dia: " + nome);
        if (feriado == 'S' || feriado == 's') {
            System.out.println("Feriado: Sim");
        } else {
            System.out.println("Feriado: Não");
        }`,1),xp:60,gold:55},

{id:'c13',ch:3,title:'Pesando Abóboras',npc:'🎃 Lia, a jardineira',
concept:`<p><b>Valor sentinela</b>: um valor especial (ex.: 0) que avisa "acabou". Leia ANTES do laço e de novo no FINAL de cada volta:</p>
<pre class="ex">int x = sc.nextInt();
while (x != 0) {
    // usa x...
    x = sc.nextInt();
}</pre>
<p>Para média com decimais: <code>(double) soma / qtd</code> — sem o <code>(double)</code>, int/int corta as casas!</p>`,
task:`Leia pesos inteiros de abóboras até digitar <code>0</code>. Mostre <code>Quantidade</code>, <code>Soma</code>, <code>Maior</code> e <code>Média</code> (com decimais). Se o primeiro já for 0, mostre <code>Nenhuma abóbora</code>.`,
starter:W(`        int qtd = 0;
        int soma = 0;
        int maior = 0;
        System.out.println("Pesos (0 para parar):");

        `,1),input:'5\n3\n8\n0',
tests:[{in:'5\n3\n8\n0',want:[L('quantidade','3'),L('soma','16'),L('maior','8'),L('media','5.33')],desc:'5, 3, 8, 0 → Quantidade 3, Soma 16, Maior 8, Média 5.33...'},{in:'0',want:['nenhum'],desc:'0 logo de cara → Nenhuma abóbora'},{in:'-2\n-5\n0',want:['maior[^\\n]*-2(?!\\d)'],desc:'-2, -5, 0 → Maior: -2 (cuidado ao começar "maior" com 0!)'}],
req:[[/\bwhile\s*\(/,'Use um while com valor sentinela.']],
hints:['Leia o primeiro peso antes do while, e leia o próximo como ÚLTIMA linha dentro do while.','Para o maior funcionar com negativos: na primeira leitura (qtd == 1) o maior recebe o próprio peso.','double media = (double) soma / qtd;'],
example:`int v = sc.nextInt();\nwhile (v != 0) {\n    soma += v;\n    v = sc.nextInt();\n}`,
sol:W(`        int qtd = 0;
        int soma = 0;
        int maior = 0;
        int peso = sc.nextInt();
        while (peso != 0) {
            qtd++;
            soma += peso;
            if (qtd == 1 || peso > maior) {
                maior = peso;
            }
            peso = sc.nextInt();
        }
        if (qtd == 0) {
            System.out.println("Nenhuma abóbora pesada.");
        } else {
            double media = (double) soma / qtd;
            System.out.println("Quantidade: " + qtd);
            System.out.println("Soma: " + soma);
            System.out.println("Maior: " + maior);
            System.out.println("Média: " + media);
        }`,1),xp:60,gold:55},

{id:'c14',ch:3,title:'O Rodízio da Festa',npc:'🍖 Rafa, o cozinheiro',
concept:`<p>Laços podem ficar um <b>dentro do outro</b>: um while para as mesas e, dentro dele, um do-while para validar as crianças.</p>
<p><b>Acumulador</b>: variável que começa em 0 e vai somando: <code>totalGeral += conta;</code></p>`,
task:`<b>Questão da prova!</b> R$ 70 por adulto e R$ 50 por criança. Para várias mesas leia a quantidade de adultos (0 encerra) e de crianças (se for negativa, <b>repita a leitura</b>). Mostre a conta de cada mesa e, no final, o total das contas.`,
starter:W(`        double totalGeral = 0;

        `,1),input:'2\n1\n3\n-1\n0\n0',
tests:[{in:'2\n1\n3\n-1\n0\n0',want:[N('190'),N('210'),L('total','400')],ord:1,desc:'Mesa 1: 2 adultos + 1 criança = 190\nMesa 2: 3 adultos, -1 (repete), 0 crianças = 210\nTotal: 400'},{in:'1\n0\n0',want:[N('70'),L('total','70')],desc:'1 adulto, 0 criança → 70; total 70'},{in:'0',want:[L('total','0')],desc:'0 → encerra direto, Total: 0'}],
req:[[/\bwhile\s*\(/,'Use while para repetir as mesas.']],
hints:['Leia os adultos antes do while (adultos != 0) e de novo no fim do laço.','Validação das crianças: do { criancas = sc.nextInt(); } while (criancas < 0);','conta = adultos * 70 + criancas * 50;'],
example:`int q;\ndo {\n    q = sc.nextInt();\n} while (q < 0);`,
sol:W(`        double totalGeral = 0;
        int adultos = sc.nextInt();
        while (adultos != 0) {
            int criancas;
            do {
                criancas = sc.nextInt();
                if (criancas < 0) {
                    System.out.println("Quantidade inválida!");
                }
            } while (criancas < 0);
            double conta = adultos * 70.0 + criancas * 50.0;
            totalGeral += conta;
            System.out.println("Conta da mesa: R$ " + conta);
            adultos = sc.nextInt();
        }
        System.out.println("Total das contas: R$ " + totalGeral);`,1),xp:65,gold:60},

{id:'c15',ch:3,title:'A Senha do Celeiro',npc:'🔐 Guarda Nunes',
concept:`<p><b>String se compara com <code>.equals()</code></b>, nunca com <code>==</code>! O <code>==</code> compara se é o MESMO objeto na memória, não se o texto é igual.</p>
<pre class="ex">if (senha.equals("abc")) ...
if (resp.equalsIgnoreCase("sim")) ...  // ignora maiúsculas</pre>
<p>Condições com contador + flag: <code>while (tentativas < 3 && !liberado)</code></p>`,
task:`A senha é <code>fazenda123</code>. O usuário tem no máximo 3 tentativas. Acertou: <code>Acesso liberado!</code> (e para de perguntar). Errou: <code>Senha incorreta.</code>. Se errar as 3: <code>Celeiro bloqueado!</code>`,
starter:W(`        String senhaCorreta = "fazenda123";
        int tentativas = 0;
        boolean liberado = false;

        `,1),input:'abc\nfazenda123',
tests:[{in:'abc\nfazenda123',want:['incorreta','liberado'],not:['bloqueado'],desc:'abc, fazenda123 → incorreta, depois liberado'},{in:'fazenda123',want:['liberado'],not:['incorreta','bloqueado'],desc:'Acertou de primeira → só "Acesso liberado!"'},{in:'a\nb\nc\nfazenda123',want:['bloqueado'],not:['liberado'],count:['incorreta',3],desc:'3 erros → bloqueado (não pode ler a 4ª tentativa!)'}],
req:[[/\.equals(IgnoreCase)?\s*\(/,'Compare Strings com .equals().']],
hints:['while (tentativas < 3 && !liberado) { ... }','String senha = sc.next(); if (senha.equals(senhaCorreta)) ...','Depois do laço: if (!liberado) → bloqueado.'],
example:`String r = sc.next();\nif (r.equals("sim")) {\n    System.out.println("Ok!");\n}`,
sol:W(`        String senhaCorreta = "fazenda123";
        int tentativas = 0;
        boolean liberado = false;
        while (tentativas < 3 && !liberado) {
            String senha = sc.next();
            tentativas++;
            if (senha.equals(senhaCorreta)) {
                liberado = true;
                System.out.println("Acesso liberado!");
            } else {
                System.out.println("Senha incorreta.");
            }
        }
        if (!liberado) {
            System.out.println("Celeiro bloqueado!");
        }`,1),xp:60,gold:55},

{id:'c16',ch:3,title:'Folha de Pagamento',npc:'💼 Dona Rosa, da cooperativa',
concept:`<p><b>Totalizadores</b>: acumulador (soma), contador (conta quantos) e maior/menor:</p>
<pre class="ex">total += salario;              // acumulador
if (salario == 1630.00) qtd++; // contador
if (tempo > maior) maior = tempo;  // maior</pre>
<p>Na prova são 20 funcionários; aqui use a constante <code>QTD = 5</code> para testar mais rápido (é só trocar o número!).</p>`,
task:`<b>Questão da prova!</b> Leia salário (<code>double</code>) e tempo de serviço (<code>int</code>) de <code>QTD</code> funcionários. Mostre: <code>Total dos salários</code>, <code>Maior tempo de serviço</code> e quantos ganham o <code>salário mínimo</code> (R$ 1630.00).`,
starter:W(`        final int QTD = 5;
        double totalSalarios = 0;
        int maiorTempo = 0;
        int qtdMinimo = 0;

        `,1),input:'1630\n3\n2500\n10\n1630\n1\n4000\n7\n1800\n12',
tests:[{in:'1630\n3\n2500\n10\n1630\n1\n4000\n7\n1800\n12',want:[L('total','11560'),L('maior','12'),L('minimo','2')],desc:'Total 11560 · Maior tempo 12 · Salário mínimo: 2'},{in:'1630\n1\n1630\n2\n1630\n5\n1630\n4\n1630\n3',want:[L('total','8150'),L('maior','5'),L('minimo','5')],desc:'Todos ganham 1630 → total 8150, maior 5, mínimo 5'}],
req:[[/\bfor\s*\(/,'Use um for de 1 até QTD.']],
hints:['for (int i = 1; i <= QTD; i++) { leia salario e tempo; atualize os 3 totalizadores }','Mostre os resultados DEPOIS do for, não dentro dele.'],
example:`for (int i = 1; i <= 3; i++) {\n    double v = sc.nextDouble();\n    soma += v;\n}\nSystem.out.println("Soma: " + soma);`,
sol:W(`        final int QTD = 5;
        double totalSalarios = 0;
        int maiorTempo = 0;
        int qtdMinimo = 0;
        for (int i = 1; i <= QTD; i++) {
            double salario = sc.nextDouble();
            int tempo = sc.nextInt();
            totalSalarios += salario;
            if (tempo > maiorTempo) {
                maiorTempo = tempo;
            }
            if (salario == 1630.00) {
                qtdMinimo++;
            }
        }
        System.out.println("Total dos salários: " + totalSalarios);
        System.out.println("Maior tempo de serviço: " + maiorTempo);
        System.out.println("Ganham salário mínimo: " + qtdMinimo);`,1),xp:65,gold:60},

{id:'c17',ch:3,title:'⭐ Chefão: Estacionamento do Parque',npc:'🅿️ Guarda Nunes',
concept:`<p>Desafio final que junta TUDO: laço até "F", validação de tipo e de hora, decisão de preço e acumulador.</p>
<pre class="ex">tipo = Character.toUpperCase(sc.next().charAt(0));
while (tipo != 'A' && tipo != 'V' && tipo != 'O' && tipo != 'F') {
    System.out.println("Tipo inválido!");
    tipo = Character.toUpperCase(sc.next().charAt(0));
}</pre>`,
task:`<b>Questão da prova!</b> Diárias: A (auto) R$ 50 · V (van) R$ 100 · O (ônibus) R$ 200. Leia o tipo (só A, V, O ou <b>F para finalizar</b>) e a hora de entrada (só de 7 a 17). Entrou a partir das 13h paga <b>meia diária</b>. Mostre o valor de cada veículo e, no fim, o <code>Total</code> apurado.`,
starter:W(`        double total = 0;
        char tipo;

        `,1),input:'A\n8\nV\n14\nX\nO\n20\n13\nF',
tests:[{in:'A\n8\nV\n14\nX\nO\n20\n13\nF',want:[N('50'),N('100'),L('total','200')],desc:'A às 8h = 50 · V às 14h = 50 · X inválido · O às 20h inválida, 13h = 100 · Total 200'},{in:'O\n17\nA\n12\nF',want:[N('100'),N('50'),L('total','150')],desc:'O às 17h = 100 (meia) · A às 12h = 50 · Total 150'},{in:'F',want:[L('total','0')],desc:'F direto → Total 0'},{in:'A\n6\n18\n13\nF',want:[N('25'),L('total','25')],desc:'Horas 6 e 18 inválidas; 13h → 25 · Total 25'}],
req:[[/\b(while|do)\b/,'Use laços para repetir até F e para validar.']],
hints:['Estrutura: do { leia tipo (valide); if (tipo != \'F\') { leia hora (valide); calcule; some } } while (tipo != \'F\');','Hora válida: hora >= 7 && hora <= 17. Inválida: hora < 7 || hora > 17.','if (hora >= 13) diaria = diaria / 2;'],
example:`int h;\ndo {\n    h = sc.nextInt();\n} while (h < 7 || h > 17);`,
sol:W(`        double total = 0;
        char tipo;
        do {
            tipo = Character.toUpperCase(sc.next().charAt(0));
            while (tipo != 'A' && tipo != 'V' && tipo != 'O' && tipo != 'F') {
                System.out.println("Tipo inválido!");
                tipo = Character.toUpperCase(sc.next().charAt(0));
            }
            if (tipo != 'F') {
                int hora;
                do {
                    hora = sc.nextInt();
                } while (hora < 7 || hora > 17);
                double diaria;
                if (tipo == 'A') diaria = 50; else if (tipo == 'V') diaria = 100; else diaria = 200;
                if (hora >= 13) diaria = diaria / 2;
                System.out.println("Valor do estacionamento: R$ " + diaria);
                total += diaria;
            }
        } while (tipo != 'F');
        System.out.println("Total apurado no dia: R$ " + total);`,1),xp:100,gold:100}
];
