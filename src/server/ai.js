// Optional AI writer for the editors, served by the Vite dev server at /api/ai/*.
// It is off unless credentials are available: ANTHROPIC_API_KEY in .env, or a profile from
// `ant auth login` with AI_ENABLED=1 in .env. Without them the AI buttons stay hidden and
// everything else works as normal.
import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

export function aiAvailable() {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.AI_ENABLED === '1');
}

let client = null;
const getClient = () => (client ||= new Anthropic());

/** Pulls the first JSON value out of the model's reply (it may wrap it in a code fence). */
export function parseJsonReply(text) {
  const t = String(text).trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  const start = t.search(/[[{]/);
  if (start < 0) throw new Error('no JSON in reply');
  for (let end = t.length; end > start; end--) {
    try { return JSON.parse(t.slice(start, end)); } catch { /* keep trimming */ }
  }
  throw new Error('could not parse JSON reply');
}

/**
 * Runs one of the editors' prompts (kept word for word from the prototypes) and returns parsed JSON.
 * Errors carry a `code` the editors already understand: 'not_granted' when AI is off.
 */
export async function sampleJson(prompt) {
  if (!aiAvailable()) { const e = new Error('AI is not configured'); e.code = 'not_granted'; throw e; }
  const response = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort: 'medium' },
    // If the model declines, the API retries on a fallback model inside the same call.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: 'Reply with a single JSON value only, no commentary. Use British/Australian spelling, curly quotes and apostrophes, and spaced en dashes.',
    messages: [{ role: 'user', content: prompt }],
  });
  if (response.stop_reason === 'refusal') throw new Error('The model declined this request.');
  const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('');
  return parseJsonReply(text);
}

/** Vite plugin exposing GET /api/ai/status and POST /api/ai/json { prompt }. */
export function aiPlugin() {
  return {
    name: 'retro-repro-ai',
    configureServer(server) {
      server.middlewares.use('/api/ai', async (req, res) => {
        const send = (status, body) => { res.statusCode = status; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(body)); };
        try {
          if (req.method === 'GET' && req.url.startsWith('/status')) return send(200, { available: aiAvailable(), model: MODEL });
          if (req.method === 'POST' && req.url.startsWith('/json')) {
            let body = '';
            for await (const chunk of req) body += chunk;
            const { prompt } = JSON.parse(body || '{}');
            if (typeof prompt !== 'string' || !prompt) return send(400, { error: 'missing prompt' });
            return send(200, { result: await sampleJson(prompt) });
          }
          send(404, { error: 'not found' });
        } catch (err) {
          send(err.code === 'not_granted' ? 403 : 500, { error: err.message, code: err.code || 'error' });
        }
      });
    },
  };
}
