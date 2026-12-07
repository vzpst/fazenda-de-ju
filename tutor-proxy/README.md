# 🤖 Servidor da Tutora IA (Fazenda Java)

O jogo é um site **estático** no GitHub Pages: tudo que está nele pode ser lido por qualquer pessoa.
Por isso a chave do provedor de IA **não pode** ficar no JavaScript do site. Este pequeno servidor
(um *Cloudflare Worker*) guarda a chave em uma variável de ambiente secreta e faz a ponte:

```
navegador do aluno ──(pergunta)──▶ Worker (chave secreta) ──▶ API de IA
                   ◀──(resposta)──                       ◀──
```

Sem o servidor configurado, o jogo mostra as instruções de ativação e **todas as ferramentas locais continuam funcionando**
(Executar com a Vovó Lurdes, Lupa, Me ajuda, Treino e o analisador local). Nenhuma resposta de IA é simulada.

## Qual IA e por quê

Pesquisa feita em dezembro de 2026, comparando opções para um tutor de estudantes iniciantes em português:

| Critério | **Claude (Anthropic)** ✅ escolhido | Gemini (Google) | GPT (OpenAI) |
|---|---|---|---|
| Português e didática | Muito bom; segue bem formatos fixos (seções, dicas graduais) | Muito bom | Muito bom |
| Explicar código / questões | Excelente em código e raciocínio passo a passo | Muito bom | Muito bom |
| Custo (por milhão de tokens, entrada/saída) | Opus 5.5: US$ 4/20 · Sonnet 5.5: US$ 2/10 · Haiku 5.5: US$ 0,10/0,50 | Tem nível gratuito (só modelos Flash) | GPT-5 mini: ~US$ 0,25/2 |
| Privacidade | Dados da API **não** são usados para treino; retenção limitada | No **nível gratuito o conteúdo é usado para melhorar produtos do Google** — ruim para dados de alunos; no pago, não | API não treina por padrão |
| Integração | SDK oficial `@anthropic-ai/sdk`, funciona no Cloudflare Workers | SDK oficial | SDK oficial |

**Escolha:** Claude, pelo SDK oficial. Motivos: qualidade de explicação em português e em código, obediência ao formato
didático (tema → explicação → erros → passo a passo → exercício com dicas → solução), política de dados adequada a estudantes
e integração simples com Workers. O nível gratuito do Gemini foi descartado justamente porque usa o conteúdo enviado para
melhorar produtos — não é apropriado para perguntas de alunos.

**Modelo padrão:** `claude-opus-5-5` (o mais capaz), com `effort: medium`. Uma resposta típica custa alguns centavos de dólar.
Se o orçamento for apertado, troque a variável `MODEL` (sem mexer no código):

- `claude-sonnet-5-5` — cerca de metade do custo, ainda muito bom;
- `claude-haiku-5-5` — dezenas de vezes mais barato; explicações mais curtas e menos cuidadosas.

Também é possível usar **outro provedor**: crie `src/providers/<nome>.js` exportando `DEFAULT_MODEL`, `isConfigured(env)` e
`ask({env, model, system, messages})`, registre em `src/index.js` e defina `PROVIDER=<nome>`. O site não muda.

Fontes: [preços do Claude](https://platform.claude.com/docs/en/about-claude/pricing) ·
[retenção de dados da API da Anthropic](https://platform.claude.com/docs/en/build-with-claude/api-and-data-retention) ·
[preços e uso de dados do Gemini](https://ai.google.dev/gemini-api/docs/pricing) ·
[preços da OpenAI](https://openai.com/api/pricing/) ·
[limites do Cloudflare Workers](https://developers.cloudflare.com/workers/platform/limits/).

## Publicar (uma vez)

Requisitos: Node.js 20+ e uma conta gratuita no Cloudflare. A chave da API você cria no
[Console da Anthropic](https://platform.claude.com/) (a API é paga por uso; compra mínima de créditos US$ 5).

```bash
cd tutor-proxy
npm install
npx wrangler login                          # abre o navegador para entrar no Cloudflare
npx wrangler secret put ANTHROPIC_API_KEY   # cole a chave quando pedir (ela NÃO fica em nenhum arquivo)
npx wrangler deploy                         # mostra o endereço, ex.: https://fazenda-tutora.SEU-SUBDOMINIO.workers.dev
```

Depois, no site, edite `js/ai/config.js`:

```js
endpoint:'https://fazenda-tutora.SEU-SUBDOMINIO.workers.dev',
```

e publique o site de novo (commit + push). Pronto: o botão **🤖 Tutora IA** passa a mostrar "● Ativa".

> Dica: para testar um servidor sem publicar o site, abra a Tutora IA → "Sou quem mantém o site — como ativar?" e cole o endereço.
> Ele fica salvo só naquele navegador.

## Variáveis de ambiente

| Variável | Onde | Para quê |
|---|---|---|
| `ANTHROPIC_API_KEY` | **secret** (`wrangler secret put`) | Chave da API. Nunca em arquivo nem no site. |
| `ALLOWED_ORIGINS` | `wrangler.toml` | Sites que podem chamar a tutora (padrão: GitHub Pages + localhost:5173). |
| `PROVIDER` | `wrangler.toml` | `anthropic` (padrão). |
| `MODEL` | `wrangler.toml` | Modelo (padrão `claude-opus-5-5`). |
| `EFFORT` | `wrangler.toml` | `low`, `medium` (padrão) ou `high`. Mais alto = respostas mais pensadas, mais caras e lentas. `none` = não enviar. |
| `MAX_TOKENS` | `wrangler.toml` | Limite de tamanho da resposta (inclui o raciocínio). Padrão 8000. |
| `FALLBACKS` | `wrangler.toml` (opcional) | `off` desliga a nova tentativa automática em outro modelo quando o filtro de segurança recusa um pedido legítimo (ligada por padrão nos modelos Opus 5.x). |
| `TUTOR_ACCESS_CODE` | **secret** (opcional) | Se definido, os alunos precisam digitar este "código da turma" no jogo. Ajuda a evitar uso por estranhos (e gastos). |

O `wrangler.toml` também cria um **limite de 8 perguntas por minuto por IP** (binding `TUTOR_LIMITER`).
Para controlar gastos, defina também um **limite de gasto mensal** no Console da Anthropic.

## Segurança e privacidade

- A chave fica só no Cloudflare (secret). O site recebe apenas o texto da resposta.
- CORS: só os sites em `ALLOWED_ORIGINS` podem usar o servidor pelo navegador.
- Tamanhos limitados (pergunta ≤ 4.000 caracteres, código ≤ 12.000, histórico ≤ 6 mensagens) e validação de todos os campos.
- O servidor **não grava nem registra** perguntas, códigos ou respostas (não há `console.log` de conteúdo).
- No jogo, a conversa fica só na memória da aba: não entra no salvamento nem no arquivo exportado, e o aluno é avisado
  do que é enviado antes de perguntar.

## Testar localmente

```bash
npm test          # testes sem rede e sem chave (validação, CORS, "não configurado")
cp .dev.vars.example .dev.vars   # coloque sua chave nesse arquivo (ele é ignorado pelo git)
npm run dev       # sobe em http://localhost:8787 — cole esse endereço na tela da tutora
```
