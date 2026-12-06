/* Missões de Programação Orientada a Objetos (POO).
   Missões de código usam tests/req/sol; missões interativas (type:'quiz') usam qs com vários tipos:
   mc (padrão), match, fill, parsons, bug, out, trace — veja js/ui/exercises.js. */
const WM=(main,classes,sc)=>`${sc?'import java.util.Scanner;\n':''}${/ArrayList/.test(main+classes)?'import java.util.ArrayList;\n':''}${sc||/ArrayList/.test(main+classes)?'\n':''}public class Main {\n    public static void main(String[] args) {\n${sc?'        Scanner sc = new Scanner(System.in);\n\n':''}${main}\n    }\n}\n\n${classes}`;

const MISSOES_POO=[
/* ================= CAPÍTULO 5 · Classes e Objetos ================= */
{id:'p0',ch:4,type:'quiz',title:'O Molde e as Galinhas',npc:'🧑‍🏫 Prof. Otávio, o engenheiro da vila',
concept:`<p>Até agora tudo morava dentro do <code>main</code>. Na <b>Programação Orientada a Objetos</b> (POO) a gente modela o mundo com <b>classes</b> e <b>objetos</b>:</p>
<ul><li><b>Classe</b> = o <i>molde</i> (a planta da galinha): diz que toda galinha tem nome e ovos, e sabe botar ovo.</li>
<li><b>Objeto</b> = uma galinha de verdade, criada a partir do molde com <code>new</code>. Cada uma tem os SEUS valores.</li>
<li><b>Atributo</b> = característica (variável que mora no objeto): <code>nome</code>, <code>ovos</code>.</li>
<li><b>Método</b> = ação/comportamento: <code>botarOvo()</code>.</li></ul>
<pre class="ex">class Galinha {          // o molde
    String nome;         // atributo
    int ovos;            // atributo
    void botarOvo() {    // método
        ovos++;
    }
}

Galinha a = new Galinha();   // objeto 1
Galinha b = new Galinha();   // objeto 2 (independente!)
a.nome = "Pipoca";
a.botarOvo();                // só a Pipoca ganhou ovo</pre>`,
task:'Responda os desafios para entender a ideia de classe × objeto. Cada acerto libera o próximo.',
qs:[
{t:'match',q:'Ligue cada conceito ao seu significado.',pairs:[['Classe','Molde que descreve como algo é'],['Objeto','Coisa concreta criada com new'],['Atributo','Característica guardada no objeto'],['Método','Ação que o objeto sabe fazer']],e:'Classe é o molde; objeto é a "galinha de verdade"; atributos são os dados de cada uma e métodos são o que elas sabem fazer.'},
{q:'Neste código, quantos OBJETOS Galinha existem?',code:'Galinha a = new Galinha();\nGalinha b = new Galinha();\nGalinha c = a;',o:['3','2','1','0'],a:1,e:'Só existem 2 "new". A linha Galinha c = a; não cria galinha nova: c passa a apontar para o MESMO objeto que a (duas etiquetas, uma galinha).',h:'Conte quantas vezes aparece a palavra new.'},
{t:'fill',q:'Complete para criar um objeto da classe Vaca:',code:'Vaca mimosa = ___ Vaca();',ans:[['new']],e:'A palavra-chave new pede para o Java construir um objeto novo na memória a partir do molde (classe).'},
{t:'out',q:'O que este programa mostra?',code:'Galinha a = new Galinha();\nGalinha b = new Galinha();\na.botarOvo();\na.botarOvo();\nb.botarOvo();\nSystem.out.println(a.ovos + " " + b.ovos);',ans:'2 1',e:'Cada objeto tem os SEUS atributos. A galinha a botou 2 ovos e a b botou 1 — elas não dividem o contador.'},
{q:'Qual alternativa é um bom nome de CLASSE em Java?',o:['Galinha','galinha','botarOvo','GALINHA_1'],a:0,e:'Por convenção, classes começam com letra MAIÚSCULA e usam PascalCase (Galinha, ContaBancaria). Variáveis e métodos começam com minúscula (camelCase).',h:'Lembre de Scanner, String, System... como elas começam?'},
{t:'parsons',q:'Monte a classe Galinha na ordem certa (clique nas linhas):',lines:['class Galinha {','    String nome;','    int ovos;','    void botarOvo() {','        ovos++;','    }','}'],e:'Primeiro a declaração da classe, depois os atributos, depois os métodos — e cada { tem o seu }.'}
],xp:30,gold:25},

{id:'p1',ch:4,title:'Minha Primeira Classe',npc:'🐔 Dona Filó, criadora de galinhas',
concept:`<p>Para criar seu próprio tipo, declare uma <b>classe</b> (fora da classe Main, no mesmo arquivo):</p>
<pre class="ex">class Galinha {
    String nome;
    int ovos;
}</pre>
<p>No <code>main</code>, crie um objeto com <code>new</code> e acesse os atributos com <b>ponto</b>:</p>
<pre class="ex">Galinha g = new Galinha();
g.nome = "Cocó";
g.ovos = 5;
System.out.println(g.nome + " tem " + g.ovos);</pre>
<p>O ponto significa "o ... DESTE objeto": <code>g.nome</code> = "o nome da galinha g".</p>`,
task:`"Cada galinha tem nome e uma quantidade de ovos!" Complete a classe <code>Galinha</code> com os atributos <code>String nome</code> e <code>int ovos</code>. No main, leia o nome e a quantidade, guarde num objeto Galinha e mostre:<br><code>Pipoca botou 3 ovos</code>`,
starter:WM(`        // 1) crie um objeto Galinha com new
        // 2) leia o nome (sc.next()) e os ovos (sc.nextInt()) para dentro dos atributos
        // 3) mostre: <nome> botou <ovos> ovos
        `,`class Galinha {
    // declare aqui os atributos nome e ovos
}
`,1),input:'Pipoca\n3',
tests:[{in:'Pipoca\n3',want:['pipoca botou 3 ovos'],desc:'Pipoca botou 3 ovos'},{in:'Cocota\n12',want:['cocota botou 12 ovos'],desc:'Cocota botou 12 ovos'}],
req:[[/class\s+Galinha\s*\{[^}]*\bString\s+nome/,'a classe Galinha precisa ter o atributo String nome.'],[/class\s+Galinha\s*\{[^}]*\bint\s+ovos/,'a classe Galinha precisa ter o atributo int ovos.'],[/new\s+Galinha\s*\(/,'você precisa criar um objeto com new Galinha().'],[/\.\s*ovos/,'use o atributo do objeto (ex.: g.ovos).']],
hints:['Dentro da classe: String nome; e int ovos; (sem valor, cada objeto terá o seu).','No main: Galinha g = new Galinha(); g.nome = sc.next(); g.ovos = sc.nextInt();','System.out.println(g.nome + " botou " + g.ovos + " ovos");'],
example:`class Vaca {\n    String nome;\n    double leite;\n}\n// no main:\nVaca v = new Vaca();\nv.nome = "Mimosa";\nSystem.out.println(v.nome);`,
sol:WM(`        Galinha g = new Galinha();
        g.nome = sc.next();
        g.ovos = sc.nextInt();
        System.out.println(g.nome + " botou " + g.ovos + " ovos");`,`class Galinha {
    String nome;
    int ovos;
}
`,1),xp:40,gold:35},

{id:'p2',ch:4,title:'Galinhas que Sabem Agir',npc:'🐔 Dona Filó, criadora de galinhas',
concept:`<p>Objetos também têm <b>métodos</b>: ações que mexem nos PRÓPRIOS atributos.</p>
<pre class="ex">class Galinha {
    int ovos;

    void botarOvo() {        // void = não devolve nada
        ovos++;              // mexe no atributo DESTE objeto
    }

    int getOvos() {          // int = devolve um número
        return ovos;
    }
}</pre>
<p>Chamamos com ponto: <code>g.botarOvo();</code> e <code>int t = g.getOvos();</code>. O <code>return</code> entrega o valor de volta para quem chamou.</p>`,
task:`Crie na classe <code>Galinha</code> os métodos <code>void botarOvo()</code> (soma 1 ovo) e <code>int getOvos()</code> (devolve os ovos). No main leia <b>N</b> e chame <code>botarOvo()</code> N vezes com um <code>for</code>. Depois mostre <code>Ovos no ninho: N</code> e, se <code>getOvos()</code> for pelo menos 5, <code>Galinha campeã!</code>, senão <code>Precisa de mais milho</code>.`,
starter:WM(`        Galinha g = new Galinha();
        int n = sc.nextInt();
        // use um for para chamar g.botarOvo() n vezes

        // mostre os ovos usando g.getOvos()
        `,`class Galinha {
    int ovos;

    // crie aqui void botarOvo()

    // crie aqui int getOvos()
}
`,1),input:'6',
tests:[{in:'6',want:['ovos no ninho: 6','galinha campea'],not:['mais milho'],ord:1,desc:'Ovos no ninho: 6\nGalinha campeã!'},{in:'2',want:['ovos no ninho: 2','precisa de mais milho'],not:['campea'],ord:1,desc:'Ovos no ninho: 2\nPrecisa de mais milho'},{in:'5',want:['ovos no ninho: 5','galinha campea'],ord:1,desc:'Ovos no ninho: 5\nGalinha campeã!'},{in:'0',want:['ovos no ninho: 0','mais milho'],ord:1,desc:'Ovos no ninho: 0\nPrecisa de mais milho'}],
req:[[/void\s+botarOvo\s*\(\s*\)/,'crie o método void botarOvo() dentro da classe.'],[/int\s+getOvos\s*\(\s*\)/,'crie o método int getOvos().'],[/\breturn\b/,'getOvos precisa de um return.'],[/\bfor\s*\(/,'use um for para repetir botarOvo().'],[/\.\s*botarOvo\s*\(/,'chame g.botarOvo() dentro do laço.'],[/\.\s*getOvos\s*\(/,'use g.getOvos() para consultar os ovos.']],
hints:['void botarOvo() { ovos++; }   e   int getOvos() { return ovos; }','for (int i = 0; i < n; i++) { g.botarOvo(); }','if (g.getOvos() >= 5) ... else ...'],
example:`class Contador {\n    int valor;\n    void somar() { valor++; }\n    int getValor() { return valor; }\n}`,
sol:WM(`        Galinha g = new Galinha();
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            g.botarOvo();
        }
        System.out.println("Ovos no ninho: " + g.getOvos());
        if (g.getOvos() >= 5) {
            System.out.println("Galinha campeã!");
        } else {
            System.out.println("Precisa de mais milho");
        }`,`class Galinha {
    int ovos;

    void botarOvo() {
        ovos++;
    }

    int getOvos() {
        return ovos;
    }
}
`,1),xp:45,gold:40},

{id:'p3',ch:4,title:'O Construtor da Vaca',npc:'🐄 Seu Tonico, do laticínio',
concept:`<p>O <b>construtor</b> é um método especial que roda no <code>new</code>. Ele tem o MESMO nome da classe e <b>nenhum tipo de retorno</b> (nem void):</p>
<pre class="ex">class Vaca {
    String nome;
    double litros;

    Vaca(String nome, double litros) {   // construtor
        this.nome = nome;     // this.nome = atributo
        this.litros = litros; // nome/litros sozinhos = parâmetros
    }

    double producaoSemanal() {
        return litros * 7;
    }
}

Vaca v = new Vaca("Mimosa", 10.5);  // já nasce pronta!</pre>
<p><code>this</code> significa "este objeto". Usamos quando o parâmetro tem o mesmo nome do atributo.</p>`,
task:`Crie a classe <code>Vaca</code> com atributos <code>nome</code> e <code>litros</code> (por dia), um <b>construtor</b> que recebe os dois e o método <code>double producaoSemanal()</code>. No main leia o nome e os litros, crie a vaca com <code>new Vaca(nome, litros)</code> e mostre:<br><code>Mimosa produz 70.0 litros por semana</code>`,
starter:WM(`        String nome = sc.next();
        double litros = sc.nextDouble();
        // crie a Vaca usando o construtor e mostre a produção semanal
        `,`class Vaca {
    String nome;
    double litros;

    // construtor Vaca(String nome, double litros) usando this

    // double producaoSemanal()
}
`,1),input:'Mimosa\n10',
tests:[{in:'Mimosa\n10',want:['mimosa produz 70(\\.0)? litros por semana'],desc:'Mimosa produz 70.0 litros por semana'},{in:'Estrela\n12.5',want:['estrela produz 87.5 litros por semana'],desc:'Estrela produz 87.5 litros por semana'}],
req:[[/Vaca\s*\(\s*String\s+\w+\s*,\s*double\s+\w+\s*\)\s*\{/,'crie o construtor Vaca(String nome, double litros) — sem tipo de retorno.'],[/this\s*\.\s*nome/,'use this.nome = nome; dentro do construtor.'],[/double\s+producaoSemanal\s*\(\s*\)/,'crie o método double producaoSemanal().'],[/new\s+Vaca\s*\([^)]/,'crie a vaca passando os valores: new Vaca(nome, litros).']],
hints:['Vaca(String nome, double litros) { this.nome = nome; this.litros = litros; }','double producaoSemanal() { return litros * 7; }','Vaca v = new Vaca(nome, litros); System.out.println(v.nome + " produz " + v.producaoSemanal() + " litros por semana");'],
example:`class Porco {\n    String nome;\n    Porco(String nome) {\n        this.nome = nome;\n    }\n}\nPorco p = new Porco("Bacon");`,
sol:WM(`        String nome = sc.next();
        double litros = sc.nextDouble();
        Vaca v = new Vaca(nome, litros);
        System.out.println(v.nome + " produz " + v.producaoSemanal() + " litros por semana");`,`class Vaca {
    String nome;
    double litros;

    Vaca(String nome, double litros) {
        this.nome = nome;
        this.litros = litros;
    }

    double producaoSemanal() {
        return litros * 7;
    }
}
`,1),xp:45,gold:40},

{id:'p4',ch:4,type:'quiz',title:'Oficina do this e do new',npc:'🧑‍🏫 Prof. Otávio, o engenheiro da vila',
concept:`<p>Revisão rápida antes de seguir:</p>
<ul><li>O construtor tem o <b>nome da classe</b> e <b>não tem tipo de retorno</b>. Se você escrever <code>void Vaca()</code>, vira um método comum e o <code>new Vaca("x")</code> não compila!</li>
<li><code>this.nome = nome;</code> → copia o parâmetro para o atributo. Sem <code>this</code>, <code>nome = nome;</code> só copia o parâmetro nele mesmo e o atributo fica <code>null</code>.</li>
<li>Se a classe não tem construtor, o Java dá um "vazio" de presente: <code>new Vaca()</code>. Mas se você criar um com parâmetros, o vazio some.</li></ul>`,
task:'Ache os erros e complete os códigos. Errou? A tutora explica.',
qs:[
{t:'bug',q:'Clique na linha que faz o atributo nome continuar null:',code:'class Pato {\n    String nome;\n    Pato(String nome) {\n        nome = nome;\n    }\n}',line:3,e:'nome = nome; atribui o parâmetro a ele mesmo. O certo é this.nome = nome; — o this aponta para o atributo do objeto.'},
{t:'fill',q:'Complete o construtor:',code:'class Cabra {\n    int idade;\n    Cabra(int idade) {\n        ___.idade = idade;\n    }\n}',ans:[['this']],e:'this.idade é o atributo do objeto que está sendo construído; idade sozinho é o parâmetro.'},
{t:'bug',q:'Um destes "construtores" na verdade NÃO é construtor. Clique nele:',code:'class Ovelha {\n    String nome;\n    void Ovelha(String nome) {\n        this.nome = nome;\n    }\n}',line:2,e:'Construtor não tem tipo de retorno. Com void, ele vira um método comum chamado Ovelha — e new Ovelha("Lã") não vai compilar.'},
{q:'Com a classe abaixo, qual linha COMPILA?',code:'class Porco {\n    String nome;\n    Porco(String nome) { this.nome = nome; }\n}',o:['Porco p = new Porco("Bacon");','Porco p = new Porco();','Porco p = Porco("Bacon");','Porco p = new porco("Bacon");'],a:0,e:'O único construtor pede uma String. new Porco() não existe mais (o construtor vazio "de presente" some quando você cria um). Sem new não cria objeto, e Java diferencia maiúsculas.'},
{t:'out',q:'O que aparece na tela?',code:'class Caixa {\n    int qtd = 10;\n    void tirar(int n) { qtd = qtd - n; }\n}\n// no main:\nCaixa a = new Caixa();\nCaixa b = a;\nb.tirar(3);\nSystem.out.println(a.qtd);',ans:'7',e:'b = a não copia a caixa: as duas variáveis apontam para o MESMO objeto. Tirar de b é tirar de a. Variáveis de objeto guardam uma REFERÊNCIA (endereço).'},
{t:'trace',q:'Acompanhe o objeto: qual o valor de ovos depois de cada linha?',code:'Galinha g = new Galinha();   // ovos começa em 0\ng.botarOvo();\ng.botarOvo();\ng.ovos = g.ovos * 3;\ng.botarOvo();',cols:['ovos'],rows:[['1'],['2'],['6'],['7']],labels:['após linha 2','após linha 3','após linha 4','após linha 5'],e:'0 → 1 → 2 → 2*3 = 6 → 7. Cada chamada mexe no atributo do mesmo objeto.'}
],xp:35,gold:30},

{id:'p5',ch:4,title:'O Cofre da Fazenda (Encapsulamento)',npc:'💰 Seu Barão, o banqueiro da vila',
concept:`<p><b>Encapsulamento</b> = proteger os atributos para ninguém colocar valor absurdo. Marcamos como <code>private</code> e só deixamos mexer por métodos que <b>validam</b>:</p>
<pre class="ex">class Cofre {
    private double saldo;            // ninguém de fora mexe direto

    public double getSaldo() {       // GETTER: só leitura
        return saldo;
    }

    public void depositar(double v) {
        if (v > 0) {                 // regra de negócio!
            saldo += v;
        }
    }
}</pre>
<p>Se alguém tentar <code>c.saldo = -999;</code> fora da classe, o Java NEM compila: <i>saldo has private access</i>.</p>`,
task:`Complete a classe <code>Cofre</code> (saldo <b>private</b>): <code>depositar(v)</code> só aceita valores positivos; <code>boolean sacar(v)</code> só saca se <code>v &gt; 0</code> e houver saldo (devolve true/false). No main já existe um laço que lê comandos: <code>D valor</code> (depósito), <code>S valor</code> (saque) e <code>F</code> (fim). Se o saque falhar mostre <code>Saque negado</code>. No final mostre <code>Saldo final: X</code> com 2 casas.`,
starter:WM(`        Cofre c = new Cofre();
        String cmd = sc.next();
        while (!cmd.equals("F")) {
            double v = sc.nextDouble();
            if (cmd.equals("D")) {
                c.depositar(v);
            } else if (cmd.equals("S")) {
                // chame c.sacar(v) e mostre "Saque negado" se devolver false
            }
            cmd = sc.next();
        }
        System.out.printf("Saldo final: %.2f%n", c.getSaldo());`,`class Cofre {
    private double saldo;

    public double getSaldo() {
        return saldo;
    }

    public void depositar(double v) {
        // só deposita se v for positivo
    }

    public boolean sacar(double v) {
        // só saca se v > 0 e v <= saldo; devolva true ou false
        return false;
    }
}
`,1),input:'D 100\nS 30\nS 500\nD -20\nF',
tests:[{in:'D 100\nS 30\nS 500\nD -20\nF',want:['saque negado','saldo final: 70\\b'],count:['saque negado',1],ord:1,desc:'Saque negado\nSaldo final: 70.00'},{in:'D 50\nD 25.5\nS 75.5\nF',want:['saldo final: 0(\\.00?)?\\b'],not:['saque negado'],desc:'Saldo final: 0.00'},{in:'S 10\nD 0\nS -5\nF',want:['saldo final: 0(\\.00?)?\\b'],count:['saque negado',2],desc:'Saque negado\nSaque negado\nSaldo final: 0.00'}],
req:[[/private\s+double\s+saldo/,'o atributo saldo precisa continuar private.'],[/\.\s*sacar\s*\(/,'chame c.sacar(v) no main.'],[/boolean\s+sacar[\s\S]*return\s+true/,'sacar precisa devolver true quando der certo.']],
hints:['depositar: if (v > 0) { saldo += v; }','sacar: if (v > 0 && v <= saldo) { saldo -= v; return true; } return false;','No main: if (!c.sacar(v)) { System.out.println("Saque negado"); }'],
example:`public boolean usar(int n) {\n    if (n <= estoque) {\n        estoque -= n;\n        return true;\n    }\n    return false;\n}`,
sol:WM(`        Cofre c = new Cofre();
        String cmd = sc.next();
        while (!cmd.equals("F")) {
            double v = sc.nextDouble();
            if (cmd.equals("D")) {
                c.depositar(v);
            } else if (cmd.equals("S")) {
                if (!c.sacar(v)) {
                    System.out.println("Saque negado");
                }
            }
            cmd = sc.next();
        }
        System.out.printf("Saldo final: %.2f%n", c.getSaldo());`,`class Cofre {
    private double saldo;

    public double getSaldo() {
        return saldo;
    }

    public void depositar(double v) {
        if (v > 0) {
            saldo += v;
        }
    }

    public boolean sacar(double v) {
        if (v > 0 && v <= saldo) {
            saldo -= v;
            return true;
        }
        return false;
    }
}
`,1),xp:55,gold:50},

{id:'p6',ch:4,title:'O Curral Cheio (ArrayList de objetos)',npc:'🐄 Seu Tonico, do laticínio',
concept:`<p>Um <code>ArrayList</code> é uma lista que <b>cresce sozinha</b> e guarda objetos:</p>
<pre class="ex">import java.util.ArrayList;

ArrayList&lt;Vaca&gt; curral = new ArrayList&lt;&gt;();
curral.add(new Vaca("Mimosa", 12));   // adiciona no fim
curral.size();                          // quantos tem
curral.get(0);                          // o primeiro (posição 0)

for (Vaca v : curral) {                 // for-each: "para cada vaca v do curral"
    System.out.println(v.getNome());
}</pre>
<p>O tipo entre <code>&lt; &gt;</code> diz o que a lista guarda. Para números use <code>Integer</code>/<code>Double</code>.</p>`,
task:`Leia <b>N</b> vacas (nome e litros de cada). Guarde todas num <code>ArrayList&lt;Vaca&gt;</code>. Depois percorra a lista e mostre:<br><code>Total: X litros</code> (soma, 1 casa) e <code>Campeã: NOME</code> (a que dá mais leite).`,
starter:WM(`        int n = sc.nextInt();
        ArrayList<Vaca> curral = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            // leia nome e litros e adicione uma nova Vaca no curral
        }
        double total = 0;
        Vaca campea = curral.get(0);
        // percorra o curral com for (Vaca v : curral)

        System.out.printf("Total: %.1f litros%n", total);
        System.out.println("Campeã: " + campea.getNome());`,`class Vaca {
    private String nome;
    private double litros;

    Vaca(String nome, double litros) {
        this.nome = nome;
        this.litros = litros;
    }

    public String getNome() { return nome; }
    public double getLitros() { return litros; }
}
`,1),input:'3\nMimosa 10\nEstrela 14.5\nMalhada 8',
tests:[{in:'3\nMimosa 10\nEstrela 14.5\nMalhada 8',want:['total: 32.5 litros','campea: estrela'],ord:1,desc:'Total: 32.5 litros\nCampeã: Estrela'},{in:'1\nLua 7',want:['total: 7(\\.0)? litros','campea: lua'],desc:'Total: 7.0 litros\nCampeã: Lua'},{in:'4\nA 5\nB 3\nC 9.5\nD 9',want:['total: 26.5 litros','campea: c\\b'],desc:'Total: 26.5 litros\nCampeã: C'}],
req:[[/ArrayList\s*<\s*Vaca\s*>/,'use ArrayList<Vaca>.'],[/\.\s*add\s*\(\s*new\s+Vaca/,'adicione com curral.add(new Vaca(nome, litros)).'],[/for\s*\(\s*Vaca\s+\w+\s*:\s*curral\s*\)/,'percorra com for (Vaca v : curral).'],[/getLitros\s*\(/,'use v.getLitros() (o atributo é private).']],
hints:['Dentro do primeiro for: String nome = sc.next(); double l = sc.nextDouble(); curral.add(new Vaca(nome, l));','for (Vaca v : curral) { total += v.getLitros(); ... }','if (v.getLitros() > campea.getLitros()) { campea = v; }'],
example:`ArrayList<String> nomes = new ArrayList<>();\nnomes.add("Ana");\nfor (String s : nomes) {\n    System.out.println(s);\n}`,
sol:WM(`        int n = sc.nextInt();
        ArrayList<Vaca> curral = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            String nome = sc.next();
            double l = sc.nextDouble();
            curral.add(new Vaca(nome, l));
        }
        double total = 0;
        Vaca campea = curral.get(0);
        for (Vaca v : curral) {
            total += v.getLitros();
            if (v.getLitros() > campea.getLitros()) {
                campea = v;
            }
        }
        System.out.printf("Total: %.1f litros%n", total);
        System.out.println("Campeã: " + campea.getNome());`,`class Vaca {
    private String nome;
    private double litros;

    Vaca(String nome, double litros) {
        this.nome = nome;
        this.litros = litros;
    }

    public String getNome() { return nome; }
    public double getLitros() { return litros; }
}
`,1),xp:55,gold:50},

/* ================= CAPÍTULO 6 · Herança e Polimorfismo ================= */
{id:'p7',ch:5,type:'quiz',title:'A Árvore Genealógica dos Bichos',npc:'🧑‍🏫 Prof. Otávio, o engenheiro da vila',
concept:`<p><b>Herança</b> (<code>extends</code>) = uma classe <b>reaproveita</b> tudo de outra e acrescenta o que é dela. Lemos como "<b>é um</b>": Vaca <i>é um</i> Animal.</p>
<pre class="ex">class Animal {
    protected String nome;              // protected: filhas enxergam
    Animal(String nome) { this.nome = nome; }
    String falar() { return "..."; }
}

class Vaca extends Animal {
    Vaca(String nome) { super(nome); }  // chama o construtor do pai
    @Override
    String falar() { return "Muuu"; }   // SOBRESCREVE o método do pai
}</pre>
<p><b>Polimorfismo</b>: uma variável do tipo pai pode guardar qualquer filho, e o Java chama a versão certa do método:</p>
<pre class="ex">Animal a = new Vaca("Mimosa");
a.falar();   // "Muuu" — decide pelo OBJETO, não pela variável</pre>`,
task:'Desafios de herança: leia, pense e responda.',
qs:[
{t:'match',q:'Ligue cada palavra-chave ao que ela faz:',pairs:[['extends','Diz quem é a classe pai'],['super(...)','Chama o construtor do pai'],['@Override','Avisa que está sobrescrevendo um método'],['protected','Visível para as classes filhas']],e:'extends cria a herança; super(...) deve ser a 1ª linha do construtor da filha; @Override pede para o compilador conferir a sobrescrita; protected libera o acesso para as filhas.'},
{q:'Qual frase descreve uma herança CORRETA?',o:['Galinha extends Animal','Animal extends Galinha','Fazenda extends Vaca','Vaca extends Leite'],a:0,e:'Herança é a relação "é um": toda Galinha É UM Animal. Animal não é uma galinha; Fazenda TEM vacas (isso é composição, não herança) e Vaca não é um tipo de Leite.',h:'Leia "X extends Y" como "X é um Y".'},
{t:'out',q:'O que é mostrado?',code:'class Animal { String falar() { return "..."; } }\nclass Pato extends Animal {\n    String falar() { return "Quack"; }\n}\nclass Peixe extends Animal { }\n// no main:\nAnimal a = new Pato();\nAnimal b = new Peixe();\nSystem.out.println(a.falar() + " " + b.falar());',ans:'Quack ...',e:'O Pato sobrescreveu falar(), então usa a dele. O Peixe não sobrescreveu, então herda a versão do Animal ("..."). Isso é polimorfismo.'},
{t:'bug',q:'Este código não compila. Clique na linha do problema:',code:'class Animal {\n    String nome;\n    Animal(String nome) { this.nome = nome; }\n}\nclass Cabra extends Animal {\n    Cabra(String nome) {\n        this.nome = nome;\n    }\n}',line:6,e:'O pai só tem construtor com String. A filha precisa chamar super(nome); como PRIMEIRA linha do construtor — senão o Java tenta super() sem argumentos, que não existe.'},
{t:'parsons',q:'Monte a classe Ovelha que herda de Animal:',lines:['class Ovelha extends Animal {','    Ovelha(String nome) {','        super(nome);','    }','    @Override','    String falar() {','        return "Béé";','    }','}'],e:'Declaração com extends → construtor chamando super(nome) primeiro → método sobrescrito com @Override.'},
{t:'trace',q:'Para cada linha, qual versão de falar() roda?',code:'Animal[] bichos = { new Vaca(), new Animal(), new Galinha() };\nfor (Animal b : bichos) {\n    System.out.println(b.falar());\n}\n// Vaca → "Muuu", Galinha → "Cocó", Animal → "..."',cols:['saída'],rows:[['Muuu'],['...'],['Cocó']],labels:['1ª volta','2ª volta','3ª volta'],e:'A variável é sempre do tipo Animal, mas cada OBJETO responde do seu jeito. O Java decide em tempo de execução (ligação dinâmica).'}
],xp:40,gold:35},

{id:'p8',ch:5,title:'Cada Bicho com sua Voz',npc:'🎻 Zeca, o violeiro da vila',
concept:`<p>Vamos juntar <b>herança</b> + <b>polimorfismo</b> + <b>ArrayList</b>:</p>
<pre class="ex">ArrayList&lt;Animal&gt; bichos = new ArrayList&lt;&gt;();
bichos.add(new Vaca("Mimosa"));    // cabe: Vaca é um Animal
bichos.add(new Galinha("Pipoca")); // cabe: Galinha é um Animal

for (Animal a : bichos) {
    System.out.println(a.getNome() + ": " + a.falar());
}</pre>
<p>Uma única lista, um único laço — e cada bicho fala do seu jeito!</p>`,
task:`A classe <code>Animal</code> já existe. Crie as filhas <code>Vaca</code> (fala <code>Muuu</code>) e <code>Galinha</code> (fala <code>Cocorocó</code>) usando <code>extends</code>, <code>super(nome)</code> e <code>@Override</code>. No main leia N animais no formato <code>tipo nome</code> (tipo V ou G), guarde num <code>ArrayList&lt;Animal&gt;</code> e depois mostre cada um como <code>Mimosa: Muuu</code>.`,
starter:WM(`        int n = sc.nextInt();
        ArrayList<Animal> bichos = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            String tipo = sc.next();
            String nome = sc.next();
            // se tipo for "V" adicione uma Vaca, senão uma Galinha
        }
        for (Animal a : bichos) {
            System.out.println(a.getNome() + ": " + a.falar());
        }`,`class Animal {
    protected String nome;

    Animal(String nome) {
        this.nome = nome;
    }

    public String getNome() { return nome; }

    public String falar() { return "..."; }
}

// crie aqui class Vaca extends Animal

// crie aqui class Galinha extends Animal
`,1),input:'3\nV Mimosa\nG Pipoca\nV Estrela',
tests:[{in:'3\nV Mimosa\nG Pipoca\nV Estrela',want:['mimosa: muuu','pipoca: cocoroco','estrela: muuu'],ord:1,desc:'Mimosa: Muuu\nPipoca: Cocorocó\nEstrela: Muuu'},{in:'2\nG Ruiva\nG Branca',want:['ruiva: cocoroco','branca: cocoroco'],ord:1,not:['muuu'],desc:'Ruiva: Cocorocó\nBranca: Cocorocó'}],
req:[[/class\s+Vaca\s+extends\s+Animal/,'crie class Vaca extends Animal.'],[/class\s+Galinha\s+extends\s+Animal/,'crie class Galinha extends Animal.'],[/super\s*\(\s*\w+\s*\)/,'os construtores das filhas devem chamar super(nome).'],[/@\s*Override/,'marque os métodos sobrescritos com @Override.']],
hints:['class Vaca extends Animal { Vaca(String nome) { super(nome); } ... }','@Override public String falar() { return "Muuu"; }','No main: if (tipo.equals("V")) bichos.add(new Vaca(nome)); else bichos.add(new Galinha(nome));'],
example:`class Pato extends Animal {\n    Pato(String nome) {\n        super(nome);\n    }\n    @Override\n    public String falar() {\n        return "Quack";\n    }\n}`,
sol:WM(`        int n = sc.nextInt();
        ArrayList<Animal> bichos = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            String tipo = sc.next();
            String nome = sc.next();
            if (tipo.equals("V")) {
                bichos.add(new Vaca(nome));
            } else {
                bichos.add(new Galinha(nome));
            }
        }
        for (Animal a : bichos) {
            System.out.println(a.getNome() + ": " + a.falar());
        }`,`class Animal {
    protected String nome;

    Animal(String nome) {
        this.nome = nome;
    }

    public String getNome() { return nome; }

    public String falar() { return "..."; }
}

class Vaca extends Animal {
    Vaca(String nome) {
        super(nome);
    }

    @Override
    public String falar() {
        return "Muuu";
    }
}

class Galinha extends Animal {
    Galinha(String nome) {
        super(nome);
    }

    @Override
    public String falar() {
        return "Cocorocó";
    }
}
`,1),xp:60,gold:55},

{id:'p9',ch:5,title:'A Folha de Pagamento (Classe Abstrata)',npc:'👷 Dona Rosa, gerente da fazenda',
concept:`<p>Uma classe <b>abstract</b> é um molde incompleto: <b>não dá para fazer new</b> dela. Ela obriga as filhas a implementar os métodos <code>abstract</code>:</p>
<pre class="ex">abstract class Empregado {
    protected String nome;
    protected double base;
    Empregado(String nome, double base) { this.nome = nome; this.base = base; }

    abstract double calcularSalario();   // sem corpo! cada filha decide
}

class Lavrador extends Empregado {
    Lavrador(String n, double b) { super(n, b); }
    double calcularSalario() { return base + 50; }
}</pre>
<p>É exatamente assim que funcionam os <b>empregados da sua fazenda</b> no jogo! 😉</p>`,
task:`Complete as filhas de <code>Empregado</code>: <code>Lavrador</code> recebe <b>base + 50</b> (adicional de campo); <code>Tratador</code> recebe <b>base + 10 por animal</b> cuidado (atributo extra <code>int animais</code>). Leia N empregados no formato <code>L nome base</code> ou <code>T nome base animais</code>, guarde num <code>ArrayList&lt;Empregado&gt;</code> e mostre cada salário como <code>Ana: 150.00</code> e no fim <code>Folha total: X</code> (2 casas).`,
starter:WM(`        int n = sc.nextInt();
        ArrayList<Empregado> equipe = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            String tipo = sc.next();
            String nome = sc.next();
            double base = sc.nextDouble();
            if (tipo.equals("L")) {
                equipe.add(new Lavrador(nome, base));
            } else {
                int animais = sc.nextInt();
                equipe.add(new Tratador(nome, base, animais));
            }
        }
        double folha = 0;
        for (Empregado e : equipe) {
            // mostre "nome: salario" com printf e some na folha
        }
        System.out.printf("Folha total: %.2f%n", folha);`,`abstract class Empregado {
    protected String nome;
    protected double base;

    Empregado(String nome, double base) {
        this.nome = nome;
        this.base = base;
    }

    public String getNome() { return nome; }

    abstract double calcularSalario();
}

class Lavrador extends Empregado {
    Lavrador(String nome, double base) {
        super(nome, base);
    }
    // implemente calcularSalario()
}

class Tratador extends Empregado {
    private int animais;
    // construtor Tratador(String nome, double base, int animais)

    // implemente calcularSalario()
}
`,1),input:'2\nL Ana 100\nT Beto 80 4',
tests:[{in:'2\nL Ana 100\nT Beto 80 4',want:['ana: 150\\b','beto: 120\\b','folha total: 270\\b'],ord:1,desc:'Ana: 150.00\nBeto: 120.00\nFolha total: 270.00'},{in:'3\nT Caio 50 0\nL Duda 200.5\nT Edu 10 9',want:['caio: 50\\b','duda: 250.5\\b','edu: 100\\b','folha total: 400.5\\b'],ord:1,desc:'Caio: 50.00\nDuda: 250.50\nEdu: 100.00\nFolha total: 400.50'}],
req:[[/class\s+Tratador\s+extends\s+Empregado/,'Tratador deve herdar de Empregado.'],[/Tratador\s*\(\s*String\s+\w+\s*,\s*double\s+\w+\s*,\s*int\s+\w+\s*\)/,'crie o construtor Tratador(String nome, double base, int animais).'],[/calcularSalario\s*\(\s*\)\s*\{[\s\S]*calcularSalario\s*\(\s*\)\s*\{/,'implemente calcularSalario() nas duas filhas.'],[/\.\s*calcularSalario\s*\(/,'chame e.calcularSalario() no laço.']],
hints:['Lavrador: double calcularSalario() { return base + 50; }','Tratador(String nome, double base, int animais) { super(nome, base); this.animais = animais; }','No laço: double s = e.calcularSalario(); System.out.printf("%s: %.2f%n", e.getNome(), s); folha += s;'],
example:`abstract class Forma {\n    abstract double area();\n}\nclass Quadrado extends Forma {\n    double lado;\n    Quadrado(double l) { lado = l; }\n    double area() { return lado * lado; }\n}`,
sol:WM(`        int n = sc.nextInt();
        ArrayList<Empregado> equipe = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            String tipo = sc.next();
            String nome = sc.next();
            double base = sc.nextDouble();
            if (tipo.equals("L")) {
                equipe.add(new Lavrador(nome, base));
            } else {
                int animais = sc.nextInt();
                equipe.add(new Tratador(nome, base, animais));
            }
        }
        double folha = 0;
        for (Empregado e : equipe) {
            double s = e.calcularSalario();
            System.out.printf("%s: %.2f%n", e.getNome(), s);
            folha += s;
        }
        System.out.printf("Folha total: %.2f%n", folha);`,`abstract class Empregado {
    protected String nome;
    protected double base;

    Empregado(String nome, double base) {
        this.nome = nome;
        this.base = base;
    }

    public String getNome() { return nome; }

    abstract double calcularSalario();
}

class Lavrador extends Empregado {
    Lavrador(String nome, double base) {
        super(nome, base);
    }

    double calcularSalario() {
        return base + 50;
    }
}

class Tratador extends Empregado {
    private int animais;

    Tratador(String nome, double base, int animais) {
        super(nome, base);
        this.animais = animais;
    }

    double calcularSalario() {
        return base + 10 * animais;
    }
}
`,1),xp:65,gold:60},

{id:'p10',ch:5,title:'Chefão: O Armazém Inteligente',npc:'🧺 Dona Cida, do armazém',
concept:`<p>Hora de juntar TUDO: classe com atributos <b>private</b>, construtor, getters, uma classe que <b>tem uma lista</b> de outra (composição) e métodos que percorrem essa lista.</p>
<pre class="ex">class Estoque {
    private ArrayList&lt;Produto&gt; itens = new ArrayList&lt;&gt;();

    void adicionar(Produto p) { itens.add(p); }

    Produto buscar(String nome) {
        for (Produto p : itens) {
            if (p.getNome().equals(nome)) return p;
        }
        return null;                // não achou
    }
}</pre>
<p>Para comparar Strings use sempre <code>.equals</code>, nunca <code>==</code>.</p>`,
task:`Implemente na classe <code>Estoque</code>: <code>adicionar(Produto p)</code>, <code>Produto buscar(String nome)</code> (devolve <code>null</code> se não achar) e <code>double valorTotal()</code> (soma de preço × quantidade). O main já lê os comandos: <code>A nome preco qtd</code> adiciona, <code>B nome</code> busca (mostra <code>nome: qtd un</code> ou <code>nome não encontrado</code>) e <code>F</code> mostra <code>Valor do estoque: X</code> (2 casas) e encerra.`,
starter:WM(`        Estoque est = new Estoque();
        String cmd = sc.next();
        while (!cmd.equals("F")) {
            if (cmd.equals("A")) {
                String nome = sc.next();
                double preco = sc.nextDouble();
                int qtd = sc.nextInt();
                est.adicionar(new Produto(nome, preco, qtd));
            } else if (cmd.equals("B")) {
                String nome = sc.next();
                Produto p = est.buscar(nome);
                if (p == null) {
                    System.out.println(nome + " não encontrado");
                } else {
                    System.out.println(p.getNome() + ": " + p.getQtd() + " un");
                }
            }
            cmd = sc.next();
        }
        System.out.printf("Valor do estoque: %.2f%n", est.valorTotal());`,`class Produto {
    private String nome;
    private double preco;
    private int qtd;

    Produto(String nome, double preco, int qtd) {
        this.nome = nome;
        this.preco = preco;
        this.qtd = qtd;
    }

    public String getNome() { return nome; }
    public double getPreco() { return preco; }
    public int getQtd() { return qtd; }
}

class Estoque {
    private ArrayList<Produto> itens = new ArrayList<>();

    // void adicionar(Produto p)

    // Produto buscar(String nome)

    // double valorTotal()
}
`,1),input:'A Ovo 0.5 30\nA Queijo 12 4\nB Queijo\nB Mel\nF',
tests:[{in:'A Ovo 0.5 30\nA Queijo 12 4\nB Queijo\nB Mel\nF',want:['queijo: 4 un','mel nao encontrado','valor do estoque: 63\\b'],ord:1,desc:'Queijo: 4 un\nMel não encontrado\nValor do estoque: 63.00'},{in:'B Leite\nA Leite 3.25 8\nB Leite\nF',want:['leite nao encontrado','leite: 8 un','valor do estoque: 26\\b'],ord:1,desc:'Leite não encontrado\nLeite: 8 un\nValor do estoque: 26.00'},{in:'F',want:['valor do estoque: 0(\\.00?)?\\b'],desc:'Valor do estoque: 0.00'}],
req:[[/void\s+adicionar\s*\(\s*Produto\s+\w+\s*\)/,'crie void adicionar(Produto p).'],[/Produto\s+buscar\s*\(\s*String\s+\w+\s*\)/,'crie Produto buscar(String nome).'],[/return\s+null/,'buscar deve devolver null quando não encontrar.'],[/\.\s*equals\s*\(/,'compare os nomes com .equals.'],[/double\s+valorTotal\s*\(\s*\)/,'crie double valorTotal().']],
hints:['adicionar: itens.add(p);','buscar: for (Produto p : itens) { if (p.getNome().equals(nome)) { return p; } } return null;','valorTotal: double t = 0; for (Produto p : itens) { t += p.getPreco() * p.getQtd(); } return t;'],
example:`int contarCaros(ArrayList<Produto> lista) {\n    int c = 0;\n    for (Produto p : lista) {\n        if (p.getPreco() > 10) c++;\n    }\n    return c;\n}`,
sol:WM(`        Estoque est = new Estoque();
        String cmd = sc.next();
        while (!cmd.equals("F")) {
            if (cmd.equals("A")) {
                String nome = sc.next();
                double preco = sc.nextDouble();
                int qtd = sc.nextInt();
                est.adicionar(new Produto(nome, preco, qtd));
            } else if (cmd.equals("B")) {
                String nome = sc.next();
                Produto p = est.buscar(nome);
                if (p == null) {
                    System.out.println(nome + " não encontrado");
                } else {
                    System.out.println(p.getNome() + ": " + p.getQtd() + " un");
                }
            }
            cmd = sc.next();
        }
        System.out.printf("Valor do estoque: %.2f%n", est.valorTotal());`,`class Produto {
    private String nome;
    private double preco;
    private int qtd;

    Produto(String nome, double preco, int qtd) {
        this.nome = nome;
        this.preco = preco;
        this.qtd = qtd;
    }

    public String getNome() { return nome; }
    public double getPreco() { return preco; }
    public int getQtd() { return qtd; }
}

class Estoque {
    private ArrayList<Produto> itens = new ArrayList<>();

    void adicionar(Produto p) {
        itens.add(p);
    }

    Produto buscar(String nome) {
        for (Produto p : itens) {
            if (p.getNome().equals(nome)) {
                return p;
            }
        }
        return null;
    }

    double valorTotal() {
        double t = 0;
        for (Produto p : itens) {
            t += p.getPreco() * p.getQtd();
        }
        return t;
    }
}
`,1),xp:80,gold:80}
];
