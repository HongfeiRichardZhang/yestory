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

const FLIP_MS = 620
interface Leaf { dir: 'next' | 'prev'; angle: number; anim: boolean }
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * 逐页阅读，带真实翻书效果：
 * 翻页的那一张纸绕左侧书脊转动，露出下一页，并带有阴影；
 * 可以用手指（或鼠标）拖着翻，松手时过了三分之一就翻过去，否则弹回；也可点页面左/右半边或按钮翻页。
 */
export function BookReader({ id }: { id: string }) {
  const book = BOOKS.find(b => b.id === id) as Book | undefined
  const [page, setPage] = useState(1)
  const [leaf, setLeaf] = useState<Leaf | null>(null)
  const busy = useRef(false)
  const timer = useRef<number | undefined>(undefined)
  const drag = useRef<{ x: number; y: number; w: number; dir: 'next' | 'prev' | null } | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const total = book?.pages ?? 1

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    // 预加载前后各两页，翻页时不会露出空白
    if (!book) return
    ;[page - 2, page - 1, page + 1, page + 2].filter(n => n >= 1 && n <= total).forEach(n => { new Image().src = pageUrl(book, n) })
  }, [book, page, total])

  const jump = (n: number) => {
    if (busy.current) return
    setPage(Math.min(total, Math.max(1, n))); scroller.current?.scrollTo({ top: 0 })
  }

  const settle = (dir: 'next' | 'prev', completed: boolean) => {
    busy.current = true
    const angle = dir === 'next' ? (completed ? -180 : 0) : (completed ? 0 : -180)
    setLeaf({ dir, angle, anim: true })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setLeaf(null); busy.current = false
      if (completed) { setPage(p => p + (dir === 'next' ? 1 : -1)); scroller.current?.scrollTo({ top: 0 }) }
    }, FLIP_MS)
  }

  const flip = (dir: 'next' | 'prev') => {
    if (busy.current || (dir === 'next' && page >= total) || (dir === 'prev' && page <= 1)) return
    if (reduceMotion()) { jump(page + (dir === 'next' ? 1 : -1)); return }
    busy.current = true
    setLeaf({ dir, angle: dir === 'next' ? 0 : -180, anim: false })
    requestAnimationFrame(() => requestAnimationFrame(() => settle(dir, true)))
  }

  if (!book) return <NavPage title="回忆集" onBack={() => history.back()}><div className="p-10 text-center text-gray">这本书不存在</div></NavPage>

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busy.current) return
    drag.current = { x: e.clientX, y: e.clientY, w: e.currentTarget.getBoundingClientRect().width, dir: null }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || reduceMotion()) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.dir) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) return
      if (dx < 0 && page < total) d.dir = 'next'
      else if (dx > 0 && page > 1) d.dir = 'prev'
      else return
      busy.current = true
    }
    const p = Math.min(1, Math.max(0, (d.dir === 'next' ? -dx : dx) / (d.w * 0.9)))
    setLeaf({ dir: d.dir, angle: d.dir === 'next' ? -180 * p : -180 + 180 * p, anim: false })
  }
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current; drag.current = null
    if (!d) return
    if (d.dir && leaf) {
      const p = d.dir === 'next' ? -leaf.angle / 180 : 1 + leaf.angle / 180
      settle(d.dir, p > 0.33)
    } else if (!d.dir && Math.abs(e.clientX - d.x) < 8 && Math.abs(e.clientY - d.y) < 8) {
      const r = e.currentTarget.getBoundingClientRect()
      flip(e.clientX - r.left > r.width / 2 ? 'next' : 'prev')
    }
  }
  const onCancel = () => {
    const d = drag.current; drag.current = null
    if (d?.dir) settle(d.dir, false)
  }

  const f = leaf ? Math.abs(leaf.angle) / 180 : 0     // 0 平放在上面，1 已翻到书脊左侧
  const baseNo = leaf?.dir === 'next' ? page + 1 : page
  const leafNo = leaf?.dir === 'next' ? page : page - 1
  const t = leaf?.anim ? `${FLIP_MS}ms cubic-bezier(.45,.05,.3,1)` : 'none'
  const paper = { borderRadius: 6, background: '#fff' } as const

  const bar = (
    <div className="shrink-0 px-5 pt-3 flex flex-col gap-2" style={{ background: '#FEFCF6', boxShadow: '0 -2px 6px rgba(0,0,0,.05)', paddingBottom: 'calc(max(var(--safe-bottom), 14px) + 64px + 8px)' }}>
      <div className="flex items-center gap-3">
        <button onClick={() => flip('prev')} disabled={page === 1} aria-label="上一页" className="press w-11 h-11 rounded-full flex items-center justify-center text-olive disabled:opacity-30" style={{ background: 'rgba(73,88,63,.1)' }}><ChevronLeft size={22} /></button>
        <input type="range" min={1} max={total} value={page} onChange={e => jump(Number(e.target.value))} aria-label="跳转到页码" className="flex-1 accent-[#49583F]" />
        <button onClick={() => flip('next')} disabled={page === total} aria-label="下一页" className="press w-11 h-11 rounded-full flex items-center justify-center text-olive disabled:opacity-30" style={{ background: 'rgba(73,88,63,.1)' }}><ChevronRight size={22} /></button>
      </div>
      <div className="text-xs text-gray text-center" aria-live="polite">第 {page} / {total} 页 · 拖动或点按页面两侧翻页</div>
    </div>
  )

  return (
    <NavPage title={book.title} onBack={() => history.back()} bottomBar={bar}>
      <div ref={scroller} className="absolute inset-0 scroll-y no-scrollbar px-4 pt-1 pb-3 flex justify-center" style={{ overflowX: 'hidden' }}>
        <div className="relative w-full self-start select-none" role="group" aria-label={`《${book.title}》第 ${page} 页`}
          style={{ maxWidth: 440, aspectRatio: '442 / 663', perspective: 1800, touchAction: 'pan-y', cursor: 'grab' }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel}>
          {/* 底下那一页 */}
          <div className="absolute inset-0 overflow-hidden" style={{ ...paper, boxShadow: '0 6px 22px rgba(60,50,30,.18)' }}>
            <img src={pageUrl(book, baseNo)} alt={leaf ? '' : `《${book.title}》第 ${page} 页`} draggable={false} className="w-full h-full block" />
            {/* 被翻起的纸遮住时的阴影，随翻开逐渐变淡 */}
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(to right, rgba(40,30,15,.38), rgba(40,30,15,.04) 60%)', opacity: leaf ? 1 - f : 0, transition: leaf?.anim ? `opacity ${FLIP_MS}ms ease` : 'none' }} />
          </div>
          {/* 正在翻的那一张纸：绕左侧书脊转动，背面是空白纸 */}
          {leaf && (
            <div className="absolute inset-0 pointer-events-none" style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d', transform: `rotateY(${leaf.angle}deg)`, transition: leaf.anim ? `transform ${FLIP_MS}ms cubic-bezier(.45,.05,.3,1)` : 'none', willChange: 'transform' }}>
              <div className="absolute inset-0 overflow-hidden" style={{ ...paper, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', boxShadow: '0 0 18px rgba(40,30,15,.28)' }}>
                <img src={pageUrl(book, leafNo)} alt="" draggable={false} className="w-full h-full block" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(40,30,15,.0), rgba(40,30,15,.55))', opacity: Math.sin(f * Math.PI) * 0.6, transition: t === 'none' ? 'none' : undefined }} />
              </div>
              <div className="absolute inset-0" style={{ ...paper, background: 'linear-gradient(to left, #F6F1E4, #EAE3D1)', transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }} />
            </div>
          )}
        </div>
      </div>
    </NavPage>
  )
}
