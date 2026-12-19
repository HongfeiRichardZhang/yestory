import { useMemo, useState } from 'react'
import { BadgeCheck, ChevronRight, Search, SearchX } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, LinearProgress, PageHeader, StatusPill, StoryArt } from '../components/ui'
import { chapters, polished, reviewQueue, storiesByDate, useStore } from '../store'
import { formatDuration } from '../lib/format'
import { TOPICS, type Story, type Topic } from '../data/types'

export const StoryCard = ({ story }: { story: Story }) => (
  <Card pad={12}>
    <div className="flex items-start gap-3.5">
      {story.photos[0]
        ? <img src={story.photos[0]} alt="" className="shrink-0 object-cover" style={{ width: 84, height: 84, borderRadius: 12 }} />
        : <StoryArt topic={story.topic} size={84} />}
      <div className="min-w-0 flex-1 flex flex-col gap-1.5">
        <div className="text-base font-bold text-ink">{story.title}</div>
        <div className="text-xs text-gray">{story.teller} · {story.topic} · {formatDuration(story.duration)}</div>
        <div className="text-[13px] text-gray truncate">{story.summary}</div>
        <div className="pt-0.5"><StatusPill status={story.status} /></div>
      </div>
    </div>
  </Card>
)

export default function LibraryScreen() {
  const stories = useStore(s => s.stories)
  const push = useStore(s => s.push)
  const queue = reviewQueue(stories)
  const done = chapters(stories).length
  const confirmed = stories.filter(s => s.status === 'confirmed').length
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<Topic | null>(null)
  const results = useMemo(() => storiesByDate(stories).filter(s => {
    const q = query.trim()
    return (topic === null || s.topic === topic) && (!q || [s.title, s.summary, s.original, polished(s)].some(t => t.includes(q)))
  }), [stories, query, topic])

  const chip = (label: string, sel: boolean, on: () => void) => (
    <button key={label} onClick={on} aria-pressed={sel} className="press shrink-0 px-3.5 min-h-9 rounded-full text-[13px] transition-colors"
      style={{ background: sel ? '#49583F' : '#FEFCF6', color: sel ? '#fff' : '#717465', fontWeight: sel ? 700 : 500, border: `1px solid ${sel ? 'transparent' : '#E2DCCE'}` }}>{label}</button>
  )

  return (
    <Screen className="flex flex-col gap-4">
      <div className="pt-2"><PageHeader eyebrow={`${stories.length} 个故事 · ${confirmed} 个已核对`} title="记忆库" subtitle="把家人的故事、照片和声音好好珍藏。" /></div>

      {/* 整理状态：先看有什么要核对，再看回忆录整理到哪了 */}
      <div className="flex flex-col gap-2.5">
        {queue[0] ? (
          <button onClick={() => push({ name: 'story', id: queue[0].id })} className="press text-left">
            <Card pad={14} fill="rgba(208,218,196,.45)" stroke={false}>
              <div className="flex items-center gap-3.5">
                <div className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-olive" style={{ background: 'rgba(208,218,196,.7)' }}><BadgeCheck size={22} strokeWidth={1.7} /></div>
                <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                  <span className="text-xs font-bold text-clay">{queue.length} 个故事等你核对</span>
                  <span className="text-base font-semibold text-ink truncate">{queue[0].title}</span>
                </div>
                <span className="text-[13px] font-semibold text-olive">去核对</span>
                <ChevronRight size={14} strokeWidth={2.6} className="text-olive" />
              </div>
            </Card>
          </button>
        ) : (
          <Card><span className="flex items-center gap-2 text-[15px] font-semibold text-olive"><BadgeCheck size={18} />所有故事都核对好了</span></Card>
        )}
        <Card pad={14} fill="#F6E9D6" stroke={false}>
          <section className="flex flex-col gap-2" aria-label="回忆录整理进度">
            <div className="text-xs font-bold text-clay">回忆录整理进度</div>
            <div className="text-[15px] font-medium text-ink">已完成 {done} / {TOPICS.length} 个章节 · {confirmed} 个故事</div>
            <LinearProgress value={done} total={TOPICS.length} />
          </section>
        </Card>
      </div>

      {/* 查找与筛选 */}
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-2 h-11 px-3.5 rounded-full bg-black/[.06] text-gray">
          <Search size={17} />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="搜索故事、人物或地点" aria-label="搜索故事" className="flex-1 min-w-0 bg-transparent text-base text-ink" />
        </label>
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5">
          {chip('全部', topic === null, () => setTopic(null))}
          {TOPICS.map(t => chip(t, topic === t, () => setTopic(t)))}
        </div>
      </div>

      {/* 故事列表 */}
      <div className="flex flex-col gap-3">
        <div className="text-xs font-bold text-clay">{topic ?? '全部'} · {results.length} 个故事</div>
        {results.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-10 text-gray"><SearchX size={40} strokeWidth={1.4} /><div className="text-lg font-semibold text-ink">无结果</div><div className="text-sm">没有找到“{query}”相关的故事。</div></div>
        )}
        {results.map(s => <button key={s.id} onClick={() => push({ name: 'story', id: s.id })} className="press text-left"><StoryCard story={s} /></button>)}
      </div>
    </Screen>
  )
}
