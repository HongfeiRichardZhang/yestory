export const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export const formatDay = (ms: number) => {
  const d = new Date(ms)
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`
}

export const relativeDay = (ms: number) => {
  const startOf = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() }
  const days = Math.round((startOf(Date.now()) - startOf(ms)) / 86_400_000)
  if (days <= 0) return '今天'
  if (days === 1) return '昨天'
  return days < 7 ? `${days} 天前` : formatDay(ms)
}

export const greeting = () => {
  const h = new Date().getHours()
  if (h >= 5 && h < 11) return '早上好'
  if (h >= 11 && h < 14) return '中午好'
  if (h >= 14 && h < 18) return '下午好'
  return '晚上好'
}

/** "19:00" -> "下午 7:00"，与 iOS 的 .shortened 时间格式一致 */
export const shortTime = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return `${h < 12 ? '上午' : '下午'} ${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')}`
}

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
