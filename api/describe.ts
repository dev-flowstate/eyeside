// POST /api/describe: one camera frame in, a short answer to speak out.
// The Gemini key only lives here on the server. The image is never logged or stored.

// Just enough of Node's `process` for env vars, so the function needs no @types/node.
declare const process: { env: Record<string, string | undefined> };

type Mode = 'describe' | 'read';
/** ur-roman: Urdu in Latin letters, for phones with no Urdu voice (an English voice can read it). */
type ReplyLang = 'ur' | 'en' | 'ur-roman';

const MODES: readonly string[] = ['describe', 'read'];
const LANGS: readonly string[] = ['ur', 'en', 'ur-roman'];
const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024;
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;
// Below the browser's 15 s timeout, so a slow answer still ends in a clean, spoken error.
const GEMINI_TIMEOUT_MS = 12_000;
// Counts thinking tokens too: a small cap makes thinking models return an empty answer.
// The prompts keep the spoken answer short (35 / 60 words).
const MAX_OUTPUT_TOKENS = 1024;
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

const LANGUAGE: Record<ReplyLang, string> = {
  ur: 'Urdu written in Urdu script',
  en: 'simple English',
  'ur-roman': 'Urdu written in Roman (English) letters',
};
const NOTE_EXAMPLE: Record<ReplyLang, string> = {
  ur: 'پانچ سو روپے کا نوٹ',
  en: 'Five hundred rupee note',
  'ur-roman': 'Paanch sau rupay ka note',
};
const DOCTOR_ADVICE: Record<ReplyLang, string> = {
  ur: 'ڈاکٹر کی ہدایت کے مطابق استعمال کریں',
  en: 'Use as your doctor advised',
  'ur-roman': 'Doctor ki hidayat ke mutabiq istemal karein',
};

interface Seen {
  label: string;
  clock: number;
  steps: number;
}

const CLOCKS = [9, 10, 11, 12, 1, 2, 3];

/** How to place things in the photo on the clock, and what the phone already measured. */
function positionGuide(seen: Seen[]): string {
  const rules =
    'Give every position as a clock direction from the walker and a rough distance in steps. The photo shows only about 60 degrees, from about 11 o\'clock at its left edge to about 1 o\'clock at its right edge: something in the left third of the photo is at 11 o\'clock, the middle third is 12 o\'clock, the right third is 1 o\'clock. Only use 12 o\'clock for things in the middle third. Something at the very edge or cut off by the edge may be at 10 or 2 o\'clock.';
  if (!seen.length) return rules;
  const list = seen.map((s) => `${s.label} at ${s.clock} o'clock, about ${s.steps} steps`).join('; ');
  return `${rules} The phone measured these objects in this photo: ${list}. Use exactly these clock directions and steps for them (name them in the reply language), and use the photo for anything else.`;
}

function instruction(mode: Mode, lang: ReplyLang, seen: Seen[]): string {
  if (mode === 'describe') {
    return `You are the eyes of a blind person in Pakistan who is walking. Look at the photo from their phone camera. Reply in ${LANGUAGE[lang]} only. Use at most 2 short sentences, under 35 words. First say any danger or obstacle in their path: steps, stairs, open drains, holes, kerbs, wet floor, vehicles, people very close, doors, walls. ${positionGuide(seen)} Then say the most useful thing about the place. Do not describe colours or decoration unless useful. Do not guess people's identity, age, race or emotions. If the image is too dark or blurry, say so in one sentence and ask them to point the camera again.`;
  }
  return `You read text aloud for a blind person in Pakistan. Reply in ${LANGUAGE[lang]} only, under 60 words. If the photo shows a Pakistani bank note, say only its value, for example '${NOTE_EXAMPLE[lang]}'. If it shows a medicine box or strip, say the medicine name, strength, and expiry date if visible, and add '${DOCTOR_ADVICE[lang]}'. Otherwise read the main text exactly as written, Urdu or English, most important first. Never invent text you cannot see; if it is unreadable, say so and ask them to bring the camera closer.`;
}

/** Keeps answers fast. Gemini 2.5 takes a thinking budget; Gemini 3 and 4 take a level ("low" works on all of them). */
function thinkingConfig(model: string): Record<string, unknown> | undefined {
  if (/^gemini-2\.5/.test(model)) return { thinkingBudget: 0 };
  if (/^gemini-[34]/.test(model)) return { thinkingLevel: 'low' };
  return undefined; // Older or unknown models: leave the model's default.
}

// Best effort: each warm server instance counts on its own. Enough to stop one phone
// (or one script) from using up the free quota.
const hits = new Map<string, { start: number; count: number }>();

function rateLimited(ip: string, now: number): boolean {
  const entry = hits.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    if (hits.size > 5000) hits.clear(); // keep memory bounded
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

/** Optional detections from the phone. Anything malformed is dropped, never trusted as text. */
function parseSeen(raw: unknown): Seen[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 8).flatMap((item): Seen[] => {
    if (typeof item !== 'object' || item === null) return [];
    const { label, clock, steps } = item as Record<string, unknown>;
    if (typeof label !== 'string' || !/^[a-z ]{1,20}$/.test(label)) return [];
    if (typeof clock !== 'number' || !CLOCKS.includes(clock)) return [];
    if (typeof steps !== 'number' || !Number.isInteger(steps) || steps < 1 || steps > 30) return [];
    return [{ label, clock, steps }];
  });
}

function parse(body: unknown): { mode: Mode; lang: ReplyLang; image: string; seen: Seen[] } | null {
  if (typeof body !== 'object' || body === null) return null;
  const { mode, lang, image, seen } = body as Record<string, unknown>;
  if (typeof mode !== 'string' || !MODES.includes(mode)) return null;
  if (typeof lang !== 'string' || !LANGS.includes(lang)) return null;
  if (typeof image !== 'string' || !image || image.length * 0.75 > MAX_IMAGE_BYTES) return null;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(image)) return null;
  return { mode: mode as Mode, lang: lang as ReplyLang, image, seen: parseSeen(seen) };
}

function reply(body: Record<string, string>, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

interface GeminiResponse {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  promptFeedback?: { blockReason?: string };
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') return reply({ error: 'method' }, 405);

    const input = parse(await request.json().catch(() => null));
    if (!input) return reply({ error: 'invalid' }, 400);

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (rateLimited(ip, Date.now())) return reply({ error: 'busy' }, 429);

    // Pasted keys sometimes carry spaces, line breaks or quote marks; Google rejects those as "not valid".
    const key = process.env.GEMINI_API_KEY?.trim().replace(/^["']+|["']+$/g, '');
    // Accept "models/gemini-…", stray spaces or quotes; anything that is not a model name falls back.
    const rawModel = process.env.GEMINI_MODEL?.trim().replace(/^["']+|["']+$/g, '').replace(/^models\//, '');
    const model = rawModel && /^gemini-[\w.-]+$/.test(rawModel) ? rawModel : DEFAULT_MODEL;
    if (model !== rawModel) console.error('GEMINI_MODEL is not a Gemini model name; using', DEFAULT_MODEL);
    if (!key) {
      console.error('GEMINI_API_KEY is not set in the Vercel environment variables');
      return reply({ error: 'failed' }, 500);
    }

    const thinking = thinkingConfig(model);
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: instruction(input.mode, input.lang, input.seen) }] },
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: input.image } },
            { text: input.mode === 'describe' ? 'What is in front of me?' : 'Read this for me.' },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        ...(thinking ? { thinkingConfig: thinking } : {}),
      },
    });
    const call = (url: string) =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
        body,
      });

    const started = Date.now();
    try {
      const name = encodeURIComponent(model);
      let res = await call(`https://generativelanguage.googleapis.com/v1beta/models/${name}:generateContent`);
      // Newer Google keys start with "AQ." and are often Vertex AI express-mode keys, which the
      // AI Studio endpoint refuses ("API key not valid"). Same request, Vertex express endpoint.
      if (key.startsWith('AQ') && [400, 401, 403].includes(res.status)) {
        console.error('AI Studio endpoint refused an AQ. key in the header; trying it as ?key=', res.status);
        res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${name}:generateContent?key=${encodeURIComponent(key)}`,
          { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS), body },
        );
      }
      if (key.startsWith('AQ') && [400, 401, 403].includes(res.status)) {
        console.error('AI Studio endpoint refused an AQ. key; trying Vertex AI express', res.status, (await res.clone().text()).slice(0, 200));
        res = await call(`https://aiplatform.googleapis.com/v1/publishers/google/models/${name}:generateContent`);
      }

      if (res.status === 429) return reply({ error: 'busy' }, 429);
      if (!res.ok) {
        // Gemini's error text names the problem (bad key, unknown model); it never contains the image.
        console.error('Gemini error', res.status, (await res.text()).slice(0, 300));
        return reply({ error: 'failed' }, 502);
      }

      const data = (await res.json()) as GeminiResponse;
      const candidate = data.candidates?.[0];
      const text = (candidate?.content?.parts ?? [])
        .filter((part) => !part.thought && part.text)
        .map((part) => part.text)
        .join('')
        .trim();
      if (!text) {
        console.error('Gemini gave no text', candidate?.finishReason, data.promptFeedback?.blockReason);
        return reply({ error: 'failed' }, 502);
      }
      console.log('Gemini answered', model, Date.now() - started, 'ms');
      return reply({ text });
    } catch (err) {
      console.error('Gemini request failed', err instanceof Error ? err.name : 'unknown', Date.now() - started, 'ms');
      return reply({ error: 'failed' }, 502);
    }
  },
};
