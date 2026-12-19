import type { Topic } from '../data/types'

/** AI 出题服务（Cloudflare Worker）。密钥只在服务端，网页里没有任何密钥。 */
export const AI_URL = (import.meta.env.VITE_AI_URL as string | undefined) ?? 'https://yestory-ai.yestory-web.workers.dev'

export interface AiQuestion { text: string; topic: Topic; reason: string }
export type AiError = 'busy' | 'offline' | 'unavailable'

export async function suggestQuestions(p: {
  elderName: string; elderCall: string; topic?: Topic
  stories: { title: string; topic: string; summary: string }[]; existing: string[]
}): Promise<{ ok: true; questions: AiQuestion[] } | { ok: false; error: AiError }> {
  try {
    const r = await fetch(`${AI_URL}/questions`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(30_000),
      body: JSON.stringify({ ...p, count: 4 }),
    })
    if (r.status === 429) return { ok: false, error: 'busy' }
    if (!r.ok) return { ok: false, error: 'unavailable' }
    const d = (await r.json()) as { questions?: AiQuestion[] }
    return { ok: true, questions: d.questions ?? [] }
  } catch { return { ok: false, error: 'offline' } }
}
