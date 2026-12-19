import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Screen } from '../components/Screen'
import { LinearProgress, PageHeader, PrimaryButton, ProgressRing, SectionTitle, StatusPill } from '../components/ui'
import { chapters, countFor, useStore } from '../store'
import { TOPICS, topicNumber } from '../data/types'
import { BookShelf } from './Books'

export const MemoirCover = ({ name, height = 210 }: { name: string; height?: number }) => (
  <div className="relative overflow-hidden w-full" style={{ height, borderRadius: 18, background: '#DBD1BA' }} role="img" aria-label={`一生的故事 ${name}`}>
    <div className="absolute rounded-full" style={{ width: 74, height: 74, background: '#F5D9A4', right: 36, top: 18 }} />
    <div className="absolute rounded-[50%]" style={{ width: 200, height: 96, background: '#C2B596', left: -40, bottom: -34 }} />
    <div className="absolute rounded-[50%]" style={{ width: 220, height: 90, background: '#6F8560', left: 110, bottom: -40 }} />
    <div className="absolute flex flex-col gap-1.5 text-ink" style={{ left: 20, top: 20 }}>
      <div className="font-serif text-[26px] font-medium">一生的故事</div>
      <div className="font-serif text-[26px] font-medium">{name}</div>
      <div className="text-xs">把走过的岁月，留给家人</div>
    </div>
  </div>
)

export default function MemoirScreen() {
  const { stories, elderName, elderCall, push, openOverlay } = useStore()
  const ch = chapters(stories)
  const confirmed = stories.filter(s => s.status === 'confirmed').length
  const [open, setOpen] = useState<string | null>(null)
  return (
    <Screen className="flex flex-col gap-5">
      <div className="pt-2"><PageHeader eyebrow="把一生，写成一本书" title={`${elderName}的人生故事`} subtitle={`由${elderCall}亲口讲述，慢慢整理成书。`} /></div>
      <MemoirCover name={elderName} />
      <section className="flex flex-col gap-2">
        <div className="text-xs font-bold text-clay">回忆录整理进度</div>
        <div className="text-[17px] font-medium text-ink">已完成 {ch.length} / {TOPICS.length} 个章节 · {confirmed} 个故事</div>
        <LinearProgress value={ch.length} total={TOPICS.length} />
      </section>
      <section className="flex flex-col gap-1">
        <div className="pb-1.5"><SectionTitle title="回忆录目录" /></div>
        {TOPICS.map(topic => {
          const all = stories.filter(s => s.topic === topic).sort((a, b) => a.date - b.date)
          const done = all.filter(s => s.status === 'confirmed').length
          const pending = all.length - done
          const isOpen = open === topic
          return (
            <div key={topic} style={{ borderBottom: '1px solid rgba(60,60,67,.1)' }}>
              <button onClick={() => setOpen(isOpen ? null : topic)} aria-expanded={isOpen} className="w-full min-h-[52px] py-1.5 flex items-center gap-3 text-left">
                <ProgressRing number={topicNumber(topic)} done={done} total={all.length} />
                <div className="flex-1 flex flex-col gap-0.5">
                  <span className="text-[15px] font-bold text-ink">{topic}</span>
                  {all.length === 0 ? <span className="text-xs text-gray">还没有故事</span> : (
                    <span className="text-xs"><span style={{ color: done === all.length ? '#49583F' : '#717465' }}>已核对 {done}/{all.length}</span>{pending > 0 && <span className="text-clay"> · {pending} 个待核对</span>}</span>
                  )}
                </div>
                <ChevronRight size={18} className="text-clay transition-transform" style={{ transform: isOpen ? 'rotate(90deg)' : 'none' }} />
              </button>
              {isOpen && (
                <div className="anim-row pb-2 pl-[50px]">
                  {all.length === 0
                    ? <p className="m-0 py-1.5 text-[13px] text-gray">还没有这个主题的故事，可以在首页给{elderCall}出这个主题的题。{countFor(stories, topic) === 0 ? '' : ''}</p>
                    : all.map(s => (
                      <button key={s.id} onClick={() => push({ name: 'story', id: s.id })} className="w-full min-h-10 flex items-center gap-2 text-left">
                        <span className="flex-1 text-sm text-ink">{s.title}</span><StatusPill status={s.status} /><ChevronRight size={14} className="text-gray" />
                      </button>))}
                </div>
              )}
            </div>
          )
        })}
      </section>
      <div className="flex flex-col gap-2.5" style={{ opacity: ch.length === 0 ? 0.45 : 1, pointerEvents: ch.length === 0 ? 'none' : 'auto' }}>
        <PrimaryButton onClick={() => openOverlay({ kind: 'preview' })}>预览回忆录</PrimaryButton>
        <PrimaryButton fill="#EDE8D9" color="#49583F" onClick={() => openOverlay({ kind: 'ebook' })}>生成电子书</PrimaryButton>
      </div>
      <BookShelf />
    </Screen>
  )
}
