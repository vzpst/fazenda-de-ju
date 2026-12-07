// Provedor: Anthropic (Claude), pelo SDK oficial. A chave fica só aqui no servidor,
// lida da variável de ambiente ANTHROPIC_API_KEY (um "secret" do Cloudflare).
import Anthropic from '@anthropic-ai/sdk';
import { TutorError } from '../errors.js';

export const DEFAULT_MODEL = 'claude-opus-5-5';

export function isConfigured(env) {
  return typeof env.ANTHROPIC_API_KEY === 'string' && env.ANTHROPIC_API_KEY.length > 0;
}

export async function ask({ env, model, system, messages }) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const params = {
    model,
    max_tokens: Number(env.MAX_TOKENS) || 8000, // inclui o "pensamento" do modelo + a resposta
    system,
    messages,
  };
  // Profundidade do raciocínio: low | medium | high (padrão medium). "none" = não enviar o parâmetro.
  const effort = (env.EFFORT || 'medium').toLowerCase();
  if (effort !== 'none') params.output_config = { effort };

  // Se o filtro de segurança recusar um pedido legítimo, a API tenta de novo em outro modelo
  // recomendado pela Anthropic ("fallbacks: default"). Não existe para os modelos Haiku.
  const useFallback = env.FALLBACKS !== 'off' && /^claude-(opus-5|fable-5)/.test(model);

  let res;
  try {
    res = useFallback
      ? await client.beta.messages.create({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
      : await client.messages.create(params);
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError)
      throw new TutorError(503, 'provider_auth', 'A chave do provedor de IA configurada no servidor é inválida. Avise quem mantém o site.');
    if (e instanceof Anthropic.PermissionDeniedError)
      throw new TutorError(503, 'provider_permission', 'A conta do provedor de IA não tem acesso a este modelo. Avise quem mantém o site.');
    if (e instanceof Anthropic.RateLimitError)
      throw new TutorError(429, 'provider_rate', 'A tutora está recebendo muitas perguntas agora. Tente de novo em alguns minutos.');
    if (e instanceof Anthropic.BadRequestError)
      throw new TutorError(502, 'provider_bad_request', 'O provedor de IA não aceitou o pedido (configuração do servidor). Avise quem mantém o site.');
    if (e instanceof Anthropic.APIError)
      throw new TutorError(502, 'provider_error', `O provedor de IA respondeu com erro${e.status ? ' ' + e.status : ' de conexão'}. Tente de novo daqui a pouco.`);
    throw new TutorError(502, 'provider_unreachable', 'Não foi possível falar com o provedor de IA.');
  }

  if (res.stop_reason === 'refusal')
    throw new TutorError(422, 'refusal', 'A tutora não pode responder a esse pedido. Reformule a pergunta com foco no conteúdo de estudo.');

  const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
  if (!text) throw new TutorError(502, 'empty', 'A IA não devolveu texto. Tente de novo.');
  return { text, model: res.model, truncated: res.stop_reason === 'max_tokens' };
}
