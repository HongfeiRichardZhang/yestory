import { ChevronRight } from 'lucide-react'
import { Screen } from '../components/Screen'
import { PageHeader, PrimaryButton } from '../components/ui'
import { chapters, useStore } from '../store'
import { BookShelf } from './Books'

export const MemoirCover = ({ name, height = 210, hint }: { name: string; height?: number; hint?: string }) => (
  <div className="relative overflow-hidden w-full" style={{ height, borderRadius: 18, background: '#DBD1BA' }} role="img" aria-label={`一生的故事 ${name}`}>
    <div className="absolute rounded-full" style={{ width: 74, height: 74, background: '#F5D9A4', right: 36, top: 18 }} />
    <div className="absolute rounded-[50%]" style={{ width: 200, height: 96, background: '#C2B596', left: -40, bottom: -34 }} />
    <div className="absolute rounded-[50%]" style={{ width: 220, height: 90, background: '#6F8560', left: 110, bottom: -40 }} />
    <div className="absolute flex flex-col gap-1.5 text-ink" style={{ left: 20, top: 20 }}>
      <div className="font-serif text-[26px] font-medium">一生的故事</div>
      <div className="font-serif text-[26px] font-medium">{name}</div>
      <div className="text-xs">把走过的岁月，留给家人</div>
    </div>
    {hint && <div className="absolute right-3 bottom-3 h-9 pl-3.5 pr-2.5 rounded-full bg-white/85 text-[14px] font-semibold text-olive flex items-center gap-0.5">{hint}<ChevronRight size={16} /></div>}
  </div>
)

export default function MemoirScreen() {
  const { stories, elderName, elderCall, openOverlay, push } = useStore()
  const ch = chapters(stories)
  return (
    <Screen className="flex flex-col gap-5">
      <div className="pt-2"><PageHeader eyebrow="把一生，写成一本书" title={`${elderName}的人生故事`} subtitle={`由${elderCall}亲口讲述，慢慢整理成书。`} /></div>
      <button onClick={() => push({ name: 'graph' })} className="press text-left" aria-label="打开人生图谱"><MemoirCover name={elderName} hint="看人生图谱" /></button>
      <div className="flex flex-col gap-2.5" style={{ opacity: ch.length === 0 ? 0.45 : 1, pointerEvents: ch.length === 0 ? 'none' : 'auto' }}>
        <PrimaryButton onClick={() => openOverlay({ kind: 'preview' })}>预览回忆录</PrimaryButton>
        <PrimaryButton fill="#EDE8D9" color="#49583F" onClick={() => openOverlay({ kind: 'ebook' })}>生成电子书</PrimaryButton>
      </div>
      <BookShelf />
    </Screen>
  )
}
