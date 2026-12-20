import type { Lang } from './i18n';
import { hasUrduVoice } from './speech';

export type AiMode = 'describe' | 'read';
/** ur-roman: Urdu in Latin letters, so a phone with no Urdu voice can still speak the answer. */
type ReplyLang = 'ur' | 'en' | 'ur-roman';
export type AiError = 'busy' | 'offline' | 'failed';
export type AiResult = { ok: true; text: string } | { ok: false; error: AiError };

/**
 * Longest side of the photo sent, in px. A scene needs little detail; small print needs all the
 * camera has (a 720p frame is about 250 KB as base64, well under the 1.5 MB the server accepts).
 */
export const PHOTO_LONG_SIDE: Record<AiMode, number> = { describe: 768, read: 1280 };

const TIMEOUT_MS = 15_000;

function replyLanguage(lang: Lang): ReplyLang {
  if (lang === 'en') return 'en';
  return hasUrduVoice() ? 'ur' : 'ur-roman';
}

/** What the phone's own detector measured in this frame: the AI is told to use these positions. */
export interface Seen {
  label: string;
  clock: number;
  steps: number;
}

/** Sends one JPEG frame (base64, no data: prefix) to /api/describe. Never throws. */
export async function askAi(mode: AiMode, lang: Lang, image: string, seen: Seen[] = []): Promise<AiResult> {
  if (!navigator.onLine) return { ok: false, error: 'offline' };
  try {
    const res = await fetch('/api/describe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, lang: replyLanguage(lang), image, seen: seen.slice(0, 8) }),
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
