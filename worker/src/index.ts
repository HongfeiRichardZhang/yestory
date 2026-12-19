import { ChatOpenAI } from '@langchain/openai'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import { JsonOutputParser } from '@langchain/core/output_parsers'

/**
 * 昔语 · AI 出题服务
 * - DeepSeek 的密钥只放在 Cloudflare 的 Secret（DEEPSEEK_API_KEY）里，网页和 GitHub 上都没有。
 * - 网页把档案摘要发过来，这里用 LangChain 调用模型，返回几道“候选问题”。
 * - AI 只给建议，加不加入提问队列，永远由家人在网页上决定。
 */
interface Env { DEEPSEEK_API_KEY: string; ALLOWED_ORIGINS: string; MODEL?: string }

const TOPICS = ['童年经历', '家庭与亲人', '教育经历', '职业生涯', '爱情与婚姻', '旅行经历', '人生感悟']
const MAX_BODY = 12_000

// 同一个出口 IP 一分钟最多 8 次（单个实例内的简易限流，防止被刷）
const hits = new Map<string, number[]>()
const limited = (ip: string) => {
  const now = Date.now(), list = (hits.get(ip) ?? []).filter(t => now - t < 60_000)
  list.push(now); hits.set(ip, list)
  if (hits.size > 2000) hits.clear()
  return list.length > 8
}

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '')

const prompt = ChatPromptTemplate.fromMessages([
  ['system',
    `你是一位温柔、细心的家庭记忆访谈助手。家人想请机器人去问{elderCall}（{elderName}）一些问题，把老人的一生写成回忆录。
请围绕主题「{topic}」，提出 {count} 个适合老人回答的新问题。要求：
1. 每个问题像家人聊天的口吻，一句话，不超过 30 个字，用“您”称呼老人，不要带称呼前缀。
2. 问题要具体、好回答，能引出一段小故事（比如某个人、某个地方、某件东西、某一年），不要问泛泛的大道理。
3. {count} 个问题的切入点各不相同，不重复“已有问题”，不要问病痛、死亡、金钱纠纷等让老人难过的事。
4. reason 用一句话说明为什么问这个（不超过 25 个字），让家人能判断要不要问。
只输出 JSON：{{"questions":[{{"text":"…","reason":"…"}}]}}`],
  ['human', `档案：{elderName}，家人称呼“{elderCall}”。主题：{topic}。

已有问题（不要重复）：
{existing}`],
])

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const origin = req.headers.get('Origin') ?? ''
    const allowed = env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
    const cors: Record<string, string> = allowed.includes(origin)
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' }
      : {}
    const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors } })

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    const url = new URL(req.url)
    if (url.pathname === '/health') return json({ ok: true, keyConfigured: !!env.DEEPSEEK_API_KEY })
    if (req.method !== 'POST' || url.pathname !== '/questions') return json({ error: 'not_found' }, 404)
    if (!allowed.includes(origin)) return json({ error: 'forbidden' }, 403)
    if (!env.DEEPSEEK_API_KEY) return json({ error: 'not_configured' }, 503)
    if (limited(req.headers.get('CF-Connecting-IP') ?? 'unknown')) return json({ error: 'rate_limited' }, 429)

    const raw = await req.text()
    if (raw.length > MAX_BODY) return json({ error: 'too_large' }, 413)
    let b: Record<string, unknown>
    try { b = JSON.parse(raw) } catch { return json({ error: 'bad_json' }, 400) }

    const elderName = clip(b.elderName, 20) || '老人', elderCall = clip(b.elderCall, 10) || '爷爷'
    const topic = TOPICS.includes(b.topic as string) ? (b.topic as string) : ''
    if (!topic) return json({ error: 'topic_required' }, 400)
    const existing = (Array.isArray(b.existing) ? b.existing : []).slice(0, 30).map((q: unknown) => `- ${clip(q, 60)}`).join('\n') || '（无）'
    const count = Math.min(Math.max(Number(b.count) || 4, 1), 6)

    try {
      const model = new ChatOpenAI({
        model: env.MODEL || 'deepseek-chat', apiKey: env.DEEPSEEK_API_KEY, temperature: 0.8, maxTokens: 700, timeout: 25_000, maxRetries: 1,
        configuration: { baseURL: 'https://api.deepseek.com' },
        modelKwargs: { response_format: { type: 'json_object' } },
      })
      const chain = prompt.pipe(model).pipe(new JsonOutputParser<{ questions: { text: string; reason: string }[] }>())
      const out = await chain.invoke({
        elderName, elderCall, count, topic, existing,
      })
      const seen = new Set<string>()
      const questions = (out.questions ?? []).map(q => ({
        text: clip(q.text, 60).replace(/^(爷爷|奶奶|您)[，,：:]\s*/, ''),
        topic,
        reason: clip(q.reason, 40),
      })).filter(q => q.text.length >= 4 && !seen.has(q.text) && seen.add(q.text)).slice(0, count)
      return json({ questions })
    } catch (e) {
      console.error('ai_failed', e instanceof Error ? e.message : String(e))
      return json({ error: 'ai_failed' }, 502)
    }
  },
}
