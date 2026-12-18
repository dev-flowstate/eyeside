import type { Lang } from './i18n';
import { hasUrduVoice } from './speech';

export type AiMode = 'describe' | 'read';
/** ur-roman: Urdu in Latin letters, so a phone with no Urdu voice can still speak the answer. */
type ReplyLang = 'ur' | 'en' | 'ur-roman';
export type AiError = 'busy' | 'offline' | 'failed';
export type AiResult = { ok: true; text: string } | { ok: false; error: AiError };

const TIMEOUT_MS = 15_000;

function replyLanguage(lang: Lang): ReplyLang {
  if (lang === 'en') return 'en';
  return hasUrduVoice() ? 'ur' : 'ur-roman';
}

/** Sends one JPEG frame (base64, no data: prefix) to /api/describe. Never throws. */
export async function askAi(mode: AiMode, lang: Lang, image: string): Promise<AiResult> {
  if (!navigator.onLine) return { ok: false, error: 'offline' };
  try {
    const res = await fetch('/api/describe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, lang: replyLanguage(lang), image }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 429) return { ok: false, error: 'busy' };
    const data = (await res.json().catch(() => null)) as { text?: unknown } | null;
    if (!res.ok || typeof data?.text !== 'string' || !data.text.trim()) return { ok: false, error: 'failed' };
    return { ok: true, text: data.text.trim() };
  } catch {
    // Timed out, or the connection dropped on the way.
    return { ok: false, error: navigator.onLine ? 'failed' : 'offline' };
  }
}
