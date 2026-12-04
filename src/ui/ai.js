// Browser side of the optional AI writer. connectAI() resolves to null when the dev server has no
// credentials (or when the editors are opened as a static build), which hides the AI buttons, exactly
// like the prototypes did when claude.ai's AI feature was unavailable.
export async function connectAI() {
  try {
    const r = await fetch('/api/ai/status');
    if (!r.ok) return null;
    const { available } = await r.json();
    if (!available) return null;
  } catch { return null; }
  return {
    async json(prompt) {
      const r = await fetch('/api/ai/json', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt }) });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) { const e = new Error(body.error || 'AI request failed'); e.code = body.code; throw e; }
      return body.result;
    },
  };
}
