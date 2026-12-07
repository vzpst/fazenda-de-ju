// Servidor da Tutora IA (Cloudflare Worker).
// O site no GitHub Pages é estático: ele chama ESTE servidor, que guarda a chave do
// provedor de IA em variável de ambiente e repassa a pergunta. O navegador nunca vê a chave.
//
// Rotas:  GET  /api/health  -> se está configurado (sem revelar segredos)
//         POST /api/tutor   -> { mode, question, code?, localCheck?, history?, followup? }
//
// Privacidade: este código NÃO grava nem registra (console.log) perguntas, códigos ou respostas.
import * as anthropic from './providers/anthropic.js';
import { buildSystem, buildMessages, validate, LIMITS } from './prompt.js';
import { TutorError } from './errors.js';

// Para usar outro provedor, crie src/providers/<nome>.js com { DEFAULT_MODEL, isConfigured, ask }
// e registre aqui. O site e o texto da tutora (prompt.js) não mudam.
const PROVIDERS = { anthropic };

const MAX_BODY = 64 * 1024;

function corsHeaders(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!origin || !allowed.includes(origin)) return { ok: false, headers: { Vary: 'Origin' } };
  return {
    ok: true,
    headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Tutor-Code',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    },
  };
}

const json = (obj, status, headers) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
  });

const fail = (status, error, message, headers) => json({ ok: false, error, message }, status, headers);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsHeaders(request.headers.get('Origin'), env);

    if (request.method === 'OPTIONS') return new Response(null, { status: cors.ok ? 204 : 403, headers: cors.headers });
    if (!cors.ok) return fail(403, 'origin', 'Este site não está autorizado a usar a tutora (confira ALLOWED_ORIGINS).', cors.headers);

    const name = (env.PROVIDER || 'anthropic').toLowerCase();
    const provider = PROVIDERS[name];
    const model = env.MODEL || provider?.DEFAULT_MODEL || '';
    const configured = !!provider && provider.isConfigured(env);

    if (url.pathname === '/api/health' && request.method === 'GET')
      return json({ ok: configured, provider: name, model, accessCode: !!env.TUTOR_ACCESS_CODE, limits: LIMITS }, 200, cors.headers);

    if (url.pathname !== '/api/tutor' || request.method !== 'POST') return fail(404, 'not_found', 'Rota inexistente.', cors.headers);
    if (!configured)
      return fail(503, 'not_configured', 'O servidor da tutora está no ar, mas a chave do provedor de IA ainda não foi configurada.', cors.headers);

    if (env.TUTOR_ACCESS_CODE && request.headers.get('X-Tutor-Code') !== env.TUTOR_ACCESS_CODE)
      return fail(401, 'access_code', 'Código de acesso da turma ausente ou incorreto.', cors.headers);

    // Limite de pedidos por IP (binding de rate limit do Cloudflare, se configurado no wrangler.toml).
    if (env.TUTOR_LIMITER) {
      const ip = request.headers.get('CF-Connecting-IP') || 'anon';
      const { success } = await env.TUTOR_LIMITER.limit({ key: ip });
      if (!success) return fail(429, 'rate_limit', 'Muitas perguntas em pouco tempo. Espere um minuto e tente de novo.', cors.headers);
    }

    if (!(request.headers.get('Content-Type') || '').includes('application/json'))
      return fail(415, 'content_type', 'Envie o pedido em JSON.', cors.headers);
    const raw = await request.text();
    if (raw.length > MAX_BODY) return fail(413, 'too_large', 'O pedido ficou grande demais. Envie um trecho menor do código.', cors.headers);
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return fail(400, 'bad_json', 'Pedido em formato inválido.', cors.headers);
    }
    const req = validate(body);
    if (req.error) return fail(400, 'bad_request', req.error, cors.headers);

    try {
      const r = await provider.ask({ env, model, system: buildSystem(), messages: buildMessages(req) });
      return json({ ok: true, provider: name, model: r.model, text: r.text, truncated: r.truncated }, 200, cors.headers);
    } catch (e) {
      if (e instanceof TutorError) return fail(e.status, e.code, e.message, cors.headers);
      console.error('tutor: erro inesperado', e && e.name); // só o tipo do erro, nunca o conteúdo do aluno
      return fail(500, 'internal', 'Erro inesperado no servidor da tutora.', cors.headers);
    }
  },
};
