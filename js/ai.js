/**
 * LLM providers for the Profiler and Pivot Strategist agents.
 * - Gemini (gemini-2.5-flash) via the Gemini API, using a key the user pastes at runtime.
 *   The key is held in memory only: never stored, logged or committed.
 * - Claude, when the page runs inside a Claude artifact.
 * If no provider is available, or a call fails, the app falls back to the built-in engine.
 */
export const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const TIMEOUT_MS = 25000;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = () => reject(new Error('Could not read the image'));
    r.readAsDataURL(blob);
  });
}

/** Checks an uploaded file before sending it to a model. */
export function checkImage(file) {
  if (!file) return null;
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) throw new Error('Please upload a PNG, JPG or WEBP image');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Image is larger than 4 MB');
  return file;
}

export function createGeminiProvider(apiKey) {
  const key = String(apiKey || '').trim();
  if (!/^[A-Za-z0-9_-]{20,}$/.test(key)) return null;
  return {
    name: `Gemini (${GEMINI_MODEL})`,
    async generate(prompt, { image, json = false } = {}) {
      const parts = [{ text: prompt }];
      if (image) parts.push({ inline_data: { mime_type: image.type, data: await blobToBase64(image) } });
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
      try {
        const res = await fetch(GEMINI_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            contents: [{ role: 'user', parts }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 800, ...(json ? { responseMimeType: 'application/json' } : {}) },
          }),
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(res.status === 429 ? 'Gemini quota reached' : `Gemini error ${res.status}`);
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.map((x) => x.text || '').join('') || '';
        if (!text) throw new Error('Empty reply from Gemini');
        return text;
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

export async function createClaudeProvider() {
  try {
    if (!globalThis.claude?.use) return null;
    const sample = await globalThis.claude.use('sample');
    if (!sample) return null;
    return {
      name: 'Claude',
      async generate(prompt, { image, onText } = {}) {
        const out = await sample(prompt, { modelTier: 'quick', images: image ? [image] : undefined, onText });
        return out.text;
      },
    };
  } catch {
    return null;
  }
}
