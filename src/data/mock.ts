import type { Consent } from './types'

/** 演示数据。人物与故事均为虚构。与 iOS 版 MockData 保持一致。 */
let n = 0
const uid = (p: string) => `${p}-${++n}`
const DAY = 86_400_000
const daysAgo = (d: number) => Date.now() - d * DAY

export const buildConsents = (): Consent[] => [
  { id: uid('c'), item: '录音与对话', detail: '允许机器人录下对话用于整理故事', granted: true, date: daysAgo(30) },
  { id: uid('c'), item: '整理成书', detail: '允许把已核对的故事编入回忆录并生成电子书', granted: true, date: daysAgo(30) },
  { id: uid('c'), item: '数字人', detail: '允许基于故事与声音生成数字人', granted: true, date: daysAgo(3) },
]

export { uid }
