# 🌾☕ Fazenda Java

Jogo educativo para aprender **lógica de programação e Programação Orientada a Objetos em Java** enquanto você administra uma fazenda pixel-art no estilo tycoon.

**Jogar:** https://vzpst.github.io/fazenda-de-ju/

## Como funciona

- **Esquerda — estudo:** missões com lição, editor de código (com autocompletar) e uma tutora que explica cada erro: *onde*, *o que*, *por que* e *como corrigir*.
- **Direita — fazenda:** cada missão concluída dá moedas e XP e libera sementes, animais, construções e empregados.
- **Conta:** entre com nickname e senha. O progresso fica salvo no navegador. Para usar em outro computador, use **👤 → Exportar progresso** e depois importe o arquivo lá.

### Trilha de estudo (33 missões)
1. Primeiros passos (saída, variáveis, Scanner)
2. Simulado da prova (operadores, tabela verdade)
3. Decisões (if/else/switch) + 🔬 laboratório interativo
4. Laços e validação (for/while/do-while) + 🔬 laboratório interativo
5. **POO: classes e objetos** — classes, métodos, construtores, `this`, encapsulamento, `ArrayList`
6. **POO: herança e polimorfismo** — `extends`, `super`, `@Override`, classes abstratas

### Tipos de exercício
Código com testes automáticos · múltipla escolha · ligar pares · completar lacunas · montar o código (Parsons) · caça ao bug · prever a saída · teste de mesa.

### Fazenda (tycoon)
- Arraste o mapa com o mouse, rodinha = zoom, WASD/setas também movem.
- 7 plantações, 6 animais, máquinas de processamento (moinho, laticínio, padaria, confeitaria, geleiaria), silo, irrigador, espantalho, feira e decoração (beleza aumenta o preço de venda).
- Empregados que trabalham sozinhos — cada um é uma classe filha de `Empregado`, liberada pelas missões de POO.
- Pedidos da vila, ciclo de dia e noite, chuva, compra de terrenos e progresso enquanto você está fora (até 2 h).

## Estrutura do código

```
index.html            página (só estrutura; carrega CSS e JS)
css/                  base, estudo, exercícios, fazenda, janelas
js/util.js            utilitários + SHA-256
js/java/              simulador Java: lexer → structure → analyzer → transpiler → runtime
js/content/           missões básicas, laboratórios, POO, trilha (curriculo.js) e treino
js/game/              economia, estado/salvamento, contas, sprites, mundo e menus da fazenda
js/ui/                editor, autocompletar, missão, exercícios, ajuda e janelas
js/main.js            inicialização
```

Não precisa de build: abra o `index.html` ou sirva a pasta (`python -m http.server`). No console do navegador, `selfTest()` roda todas as soluções contra os testes.

> O simulador cobre o Java dos cursos introdutórios (tipos primitivos, String, Scanner, Math, vetores, laços, classes, herança, interfaces, `ArrayList`). Não é uma JVM completa.
