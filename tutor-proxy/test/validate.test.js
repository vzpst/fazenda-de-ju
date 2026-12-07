// Testes sem rede e sem chave: validação do pedido, montagem das mensagens e rotas do Worker.
// Rode com:  npm test   (depois de npm install)
import assert from 'node:assert/strict';
import { validate, buildMessages, buildSystem } from '../src/prompt.js';
import worker from '../src/index.js';

let n = 0;
const ok = (name, fn) => Promise.resolve(fn()).then(() => { n++; console.log('✔', name); });

await ok('rejeita pedido vazio', () => assert.ok(validate({ mode: 'duvida' }).error));
await ok('rejeita modo desconhecido', () => assert.ok(validate({ mode: 'hack', question: 'oi' }).error));
await ok('aceita dúvida simples', () => assert.equal(validate({ mode: 'duvida', question: ' O que é um laço? ' }).question, 'O que é um laço?'));
await ok('limita tamanho do código', () => assert.ok(validate({ mode: 'codigo', code: 'x'.repeat(13000) }).error));
await ok('continuação exige histórico', () => assert.ok(validate({ mode: 'duvida', followup: 'simples' }).error));
await ok('histórico começa pelo aluno', () => {
  const v = validate({ mode: 'duvida', question: 'e agora?', history: [{ role: 'assistant', content: 'a' }, { role: 'user', content: 'b' }, { role: 'assistant', content: 'c' }] });
  assert.equal(v.history[0].role, 'user');
  const m = buildMessages(v);
  assert.equal(m.at(-1).role, 'user');
  assert.match(m.at(-1).content, /e agora\?/);
});
await ok('código e analisador vão marcados', () => {
  const m = buildMessages(validate({ mode: 'codigo', question: 'por que não compila?', code: 'int x = 1', localCheck: 'Falta ;' }));
  assert.match(m[0].content, /<codigo>[\s\S]*int x = 1/);
  assert.match(m[0].content, /não é IA/);
});
await ok('prompt pede português e seções', () => { const s = buildSystem(); assert.match(s, /português do Brasil/); assert.match(s, /### Dica 1/); assert.match(s, /Preciso de mais contexto/); });

const env = { ALLOWED_ORIGINS: 'https://vzpst.github.io' };
const req = (path, init = {}, origin = 'https://vzpst.github.io') =>
  new Request('https://tutora.example' + path, { ...init, headers: { Origin: origin, 'Content-Type': 'application/json', ...(init.headers || {}) } });

await ok('CORS bloqueia outra origem', async () => assert.equal((await worker.fetch(req('/api/health', {}, 'https://malicioso.example'), env)).status, 403));
await ok('preflight liberado para o site', async () => {
  const r = await worker.fetch(req('/api/tutor', { method: 'OPTIONS' }), env);
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'https://vzpst.github.io');
});
await ok('health sem chave = não configurado (e não vaza nada)', async () => {
  const j = await (await worker.fetch(req('/api/health'), env)).json();
  assert.equal(j.ok, false);
  assert.equal(j.provider, 'anthropic');
  assert.ok(!JSON.stringify(j).includes('KEY'));
});
await ok('tutor sem chave responde 503 com instrução', async () => {
  const r = await worker.fetch(req('/api/tutor', { method: 'POST', body: JSON.stringify({ mode: 'duvida', question: 'oi' }) }), env);
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error, 'not_configured');
});
await ok('código da turma é exigido quando configurado', async () => {
  const e2 = { ...env, ANTHROPIC_API_KEY: 'definida-apenas-para-o-teste', TUTOR_ACCESS_CODE: 'turma' };
  const r = await worker.fetch(req('/api/tutor', { method: 'POST', body: JSON.stringify({ mode: 'duvida', question: 'oi' }) }), e2);
  assert.equal(r.status, 401);
});
await ok('pedido inválido é recusado antes de chamar a IA', async () => {
  const e2 = { ...env, ANTHROPIC_API_KEY: 'definida-apenas-para-o-teste' };
  const r = await worker.fetch(req('/api/tutor', { method: 'POST', body: JSON.stringify({ mode: 'duvida' }) }), e2);
  assert.equal(r.status, 400);
});
console.log(`\n${n} testes passaram.`);
