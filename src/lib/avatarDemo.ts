import type { Story, Topic } from '../data/types'
import { AVATAR_PRESET } from '../data/preset'
import { AVATAR_MAP } from '../data/profiles'

export interface AvatarReply { text: string; source?: string; known: boolean; audio?: string; video?: string; duration?: number }

const RULES: { keys: string[]; story: number }[] = [
  { keys: ['工资', '第一份工作', '上海', '工厂', '厂里', '火车'], story: 0 },
  { keys: ['奶奶', '结婚', '认识', '恋爱', '婚礼', '吵过架'], story: 1 },
  { keys: ['小时候', '河边', '游戏', '摸鱼', '童年'], story: 2 },
  { keys: ['房子', '老家', '村', '院子', '兄弟', '父母', '过年', '枣树'], story: 3 },
  { keys: ['爸爸', '孩子', '儿子', '当父亲'], story: 4 },
]

/**
 * 演示版数字人的“回答”：不连接真实数字人服务，只从已收录的口述故事里找最相关的一篇，
 * 用爷爷的原话回答；没有相关记忆时坦白说还没讲过，并建议加入今晚的提问。
 */
export const answerFor = (question: string, stories: Story[], call = '爷爷'): AvatarReply => {
  const q = question.replace(/\s/g, '')
  const mapped = AVATAR_MAP[question.trim()] ? stories.find(x => x.title === AVATAR_MAP[question.trim()]) : undefined
  if (mapped) return { text: mapped.original, source: mapped.title, known: true, audio: mapped.audio }
  const hit = RULES.find(r => r.keys.some(k => q.includes(k)))
  // 故事在 mock 数据里按固定顺序：0 上海工作 / 1 初次相遇 / 2 夏日 / 3 从哪里开始 / 4 当爸爸
  const order = ['我在上海的第一份工作', '和奶奶的初次相遇', '爷爷的夏日记忆', '从哪里开始', '第一次当爸爸']
  if (hit) {
    const s = stories.find(x => x.title === order[hit.story])
    if (s) return { text: s.original, source: s.title, known: true, audio: s.audio }
  }
  // 其余档案：按问题里的词，在故事里找重合最多的一篇
  const best = bestStory(q.replaceAll(call, ''), stories)
  if (best) return { text: best.original, source: best.title, known: true, audio: best.audio }
  return { text: '这个事儿啊，我还没跟家里人细讲过。你让机器人晚上问问我，我慢慢想，想好了再讲给你听。', known: false, audio: AVATAR_PRESET.fallbackAudio ?? stories[0]?.audio?.replace(/[^/]+$/, 'fallback.m4a') }
}

export const topicOfQuestion = (q: string, all: Record<Topic, string[]>): Topic | undefined =>
  (Object.keys(all) as Topic[]).find(t => all[t].includes(q))

const STOP = new Set(['什么', '时候', '怎么', '是什', '么样', '样的', '难忘', '最难', '您的', '一件', '给我', '我讲', '讲讲', '的事', '是怎', '么回', '回事', '有没', '没有', '您是', '是什么', '为什', '什么'])
/** 把问题切成两个字一组，数每个故事里命中了几组，命中不少于 2 组才算“讲过” */
const bestStory = (q: string, stories: Story[]): Story | null => {
  const text = q.replace(/[，。？！、\s?]/g, '')
  const grams = new Set<string>()
  for (let i = 0; i + 2 <= text.length; i++) { const g = text.slice(i, i + 2); if (!STOP.has(g)) grams.add(g) }
  let best: Story | null = null, top = 1
  for (const s of stories) {
    const hay = s.title + s.summary + s.original
    let n = 0; for (const g of grams) if (hay.includes(g)) n++
    if (n > top) { top = n; best = s }
  }
  return best
}
