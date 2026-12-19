import { useEffect, useRef, useState } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { NavPage, SectionTitle } from '../components/ui'
import { BOOKS, pageUrl, type Book } from '../data/books'
import { useStore } from '../store'

/** 回忆录页里的「家里的回忆集」书架：预设的已出版书籍，点封面即可阅读 */
export function BookShelf() {
  const push = useStore(s => s.push)
  const showToast = useStore(s => s.showToast)
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle title="家里的回忆集" trailing="演示档案" />
      {BOOKS.map(b => (
        <button key={b.id} onClick={() => push({ name: 'book', id: b.id })} aria-label={`阅读《${b.title}》`}
          className="press w-full flex gap-4 p-3.5 text-left" style={{ borderRadius: 22, background: '#FEFCF6', border: '1px solid #E2DCCE' }}>
          <img src={pageUrl(b, 1)} alt={`《${b.title}》封面`} width={96} height={144} loading="lazy"
            className="shrink-0 object-cover" style={{ width: 96, height: 144, borderRadius: 8, boxShadow: '0 6px 14px rgba(60,50,30,.22)' }} />
          <div className="flex-1 min-w-0 flex flex-col justify-center gap-1">
            <div className="text-[13px] text-gray">{b.teller} · 口述</div>
            <div className="font-serif text-[22px] font-bold text-ink leading-snug">{b.title}</div>
            <div className="text-[13px] text-gray">{b.memories ? `${b.memories} 则记忆 · ` : ''}{b.pages} 页</div>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-olive"><BookOpen size={17} />翻开阅读</div>
          </div>
        </button>
      ))}
      <button onClick={() => showToast('演示版暂不开放新增回忆集')} className="press w-full h-[60px] rounded-[20px] flex items-center justify-center gap-2 text-ink"
        style={{ border: '1.5px dashed #B8B29F' }}><Plus size={18} />新增回忆集</button>
      <p className="m-0 text-xs text-gray">书中人物与内容均为演示档案，封面与肖像为 AI 插画。</p>
    </section>
  )
}

/** 逐页阅读：左右滑动或点按钮翻页，可拖动进度条跳页 */
export function BookReader({ id }: { id: string }) {
  const book = BOOKS.find(b => b.id === id) as Book | undefined
  const [page, setPage] = useState(1)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const total = book?.pages ?? 1

  const go = (n: number) => { setPage(Math.min(total, Math.max(1, n))); scroller.current?.scrollTo({ top: 0 }) }
  useEffect(() => {
    // 预加载前后一页，翻页不闪白
    if (!book) return
    ;[page - 1, page + 1].filter(n => n >= 1 && n <= total).forEach(n => { new Image().src = pageUrl(book, n) })
  }, [book, page, total])

  if (!book) return <NavPage title="回忆集" onBack={() => history.back()}><div className="p-10 text-center text-gray">这本书不存在</div></NavPage>

  const bar = (
    <div className="shrink-0 px-5 pt-3 flex flex-col gap-2" style={{ background: '#FEFCF6', boxShadow: '0 -2px 6px rgba(0,0,0,.05)', paddingBottom: 'calc(max(var(--safe-bottom), 14px) + 64px + 8px)' }}>
      <div className="flex items-center gap-3">
        <button onClick={() => go(page - 1)} disabled={page === 1} aria-label="上一页" className="press w-11 h-11 rounded-full flex items-center justify-center text-olive disabled:opacity-30" style={{ background: 'rgba(73,88,63,.1)' }}><ChevronLeft size={22} /></button>
        <input type="range" min={1} max={total} value={page} onChange={e => go(Number(e.target.value))} aria-label="跳转到页码" className="flex-1 accent-[#49583F]" />
        <button onClick={() => go(page + 1)} disabled={page === total} aria-label="下一页" className="press w-11 h-11 rounded-full flex items-center justify-center text-olive disabled:opacity-30" style={{ background: 'rgba(73,88,63,.1)' }}><ChevronRight size={22} /></button>
      </div>
      <div className="text-xs text-gray text-center" aria-live="polite">第 {page} / {total} 页 · 左右滑动翻页</div>
    </div>
  )

  return (
    <NavPage title={book.title} onBack={() => history.back()} bottomBar={bar}>
      <div ref={scroller} className="absolute inset-0 scroll-y no-scrollbar px-4 pt-1 pb-3 flex justify-center"
        onTouchStart={e => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
        onTouchEnd={e => {
          const t = touch.current; touch.current = null
          if (!t) return
          const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(page + (dx < 0 ? 1 : -1))
        }}>
        <img key={page} src={pageUrl(book, page)} alt={`《${book.title}》第 ${page} 页`} draggable={false}
          className="anim-row w-full h-auto self-start select-none" style={{ maxWidth: 440, borderRadius: 6, boxShadow: '0 6px 22px rgba(60,50,30,.18)', background: '#fff', aspectRatio: '442 / 663' }} />
      </div>
    </NavPage>
  )
}
