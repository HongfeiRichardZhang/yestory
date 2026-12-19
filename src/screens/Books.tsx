import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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

const FLIP_MS = 700
const STRIPS = 18            // 翻起的那张纸切成这么多竖条，逐条递增弯曲角度，才有"卷起来"的弧度
const RATIO = 442 / 663      // 书页宽高比
const SPINE = 'linear-gradient(to right, rgba(60,45,20,.20) 0, rgba(60,45,20,.07) 3%, rgba(60,45,20,0) 8%)'
type Dir = 'next' | 'prev'
interface Leaf { dir: Dir; angle: number }
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
const rad = (d: number) => (d * Math.PI) / 180

/** 一条竖条：嵌套在上一条里，绕自己的左边缘再转一点，整张纸就弯成弧形 */
function Strip({ i, w, h, src, angle, bend, last }: { i: number; w: number; h: number; src: string; angle: number; bend: number; last: boolean }) {
  const sw = w / STRIPS
  const cum = angle + bend * i                       // 这一条相对于书页平面的累计角度
  const edgeOn = Math.abs(Math.sin(rad(cum)))        // 越接近侧立越暗
  const face = { position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' } as const
  return (
    <div style={{ position: 'absolute', top: 0, left: i === 0 ? 0 : sw, width: sw + 0.7, height: h, transformOrigin: 'left center', transformStyle: 'preserve-3d', transform: `rotateY(${i === 0 ? angle : bend}deg)` }}>
      <div style={{ ...face, backgroundImage: `${SPINE}, url(${src})`, backgroundSize: `${w}px ${h}px`, backgroundPosition: `${-i * sw}px 0` }}>
        <div style={{ position: 'absolute', inset: 0, background: '#241a0b', opacity: edgeOn * 0.5 }} />
      </div>
      <div style={{ ...face, transform: 'rotateY(180deg)', background: 'linear-gradient(to left, #F7F2E5, #EBE4D2)' }}>
        <div style={{ position: 'absolute', inset: 0, background: '#241a0b', opacity: edgeOn * 0.35 }} />
      </div>
      {!last && <Strip i={i + 1} w={w} h={h} src={src} angle={angle} bend={bend} last={i + 1 === STRIPS - 1} />}
    </div>
  )
}

/**
 * 逐页阅读，像翻真书：
 * 翻起的纸绕左侧书脊转动并带弧度，下面的书页上有它投下的阴影，页边有纸张叠起的厚度；
 * 页面按屏幕可用空间等比缩放，整页始终完整可见。
 * 可拖着翻（过三分之一就翻过去，否则弹回），也可点页面左/右半边或按钮翻页。
 */
export function BookReader({ id }: { id: string }) {
  const book = BOOKS.find(b => b.id === id) as Book | undefined
  const [page, setPage] = useState(1)
  const [leaf, setLeaf] = useState<Leaf | null>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [chrome, setChrome] = useState(false)          // 点一下中间弹出按钮和进度条，几秒不操作自动收起
  const hideTimer = useRef<number | undefined>(undefined)
  const area = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const raf = useRef(0)
  const cur = useRef<Leaf | null>(null)
  const drag = useRef<{ x: number; y: number; dir: Dir | null } | null>(null)
  const total = book?.pages ?? 1

  // 按可用空间把整页放进去，不被底部按钮和标签栏遮挡
  useLayoutEffect(() => {
    const el = area.current
    if (!el) return
    const fit = () => {
      const aw = el.clientWidth - 28, ah = el.clientHeight - 32
      const scale = Math.min(aw / RATIO, ah)
      setBox({ w: Math.max(0, Math.floor(scale * RATIO)), h: Math.max(0, Math.floor(scale)) })
    }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const poke = (show = true) => {
    window.clearTimeout(hideTimer.current)
    setChrome(show)
    if (show) hideTimer.current = window.setTimeout(() => setChrome(false), 3500)
  }
  useEffect(() => () => { cancelAnimationFrame(raf.current); window.clearTimeout(hideTimer.current) }, [])
  useEffect(() => {
    if (!book) return
    ;[page - 2, page - 1, page + 1, page + 2].filter(n => n >= 1 && n <= total).forEach(n => { new Image().src = pageUrl(book, n) })
  }, [book, page, total])

  const put = (l: Leaf | null) => { cur.current = l; setLeaf(l) }
  const jump = (n: number) => { if (!busy.current) setPage(Math.min(total, Math.max(1, n))) }

  const run = (dir: Dir, from: number, to: number, done: () => void) => {
    cancelAnimationFrame(raf.current)
    const ms = Math.max(260, FLIP_MS * Math.abs(to - from) / 180)
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      put({ dir, angle: from + (to - from) * ease(k) })
      if (k < 1) raf.current = requestAnimationFrame(step); else done()
    }
    raf.current = requestAnimationFrame(step)
  }
  const settle = (dir: Dir, completed: boolean) => {
    busy.current = true
    const from = cur.current?.angle ?? (dir === 'next' ? 0 : -180)
    const to = dir === 'next' ? (completed ? -180 : 0) : (completed ? 0 : -180)
    run(dir, from, to, () => { put(null); busy.current = false; if (completed) setPage(p => p + (dir === 'next' ? 1 : -1)) })
  }
  const flip = (dir: Dir) => {
    if (busy.current || (dir === 'next' && page >= total) || (dir === 'prev' && page <= 1)) return
    if (reduceMotion()) { jump(page + (dir === 'next' ? 1 : -1)); return }
    busy.current = true
    put({ dir, angle: dir === 'next' ? 0 : -180 })
    settle(dir, true)
  }

  if (!book) return <NavPage title="回忆集" onBack={() => history.back()}><div className="p-10 text-center text-gray">这本书不存在</div></NavPage>

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busy.current) return
    drag.current = { x: e.clientX, y: e.clientY, dir: null }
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
    const p = Math.min(1, Math.max(0, (d.dir === 'next' ? -dx : dx) / (box.w * 0.9)))
    put({ dir: d.dir, angle: d.dir === 'next' ? -180 * p : -180 + 180 * p })
  }
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current; drag.current = null
    if (!d) return
    const l = cur.current
    if (d.dir && l) {
      const p = d.dir === 'next' ? -l.angle / 180 : 1 + l.angle / 180
      settle(d.dir, p > 0.33)
    } else if (!d.dir && Math.abs(e.clientX - d.x) < 8 && Math.abs(e.clientY - d.y) < 8) {
      const r = e.currentTarget.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      if (x > 0.7) flip('next'); else if (x < 0.3) flip('prev'); else poke(!chrome)
    }
  }
  const onCancel = () => { const d = drag.current; drag.current = null; if (d?.dir) settle(d.dir, false) }

  const angle = leaf?.angle ?? 0
  const f = Math.abs(angle) / 180
  const baseNo = leaf?.dir === 'next' ? page + 1 : page
  const leafNo = leaf?.dir === 'next' ? page : page - 1
  const bend = leaf ? (leaf.dir === 'next' ? -1 : 1) * Math.sin(f * Math.PI) * 34 / STRIPS : 0
  const edgeX = Math.abs(angle) < 90 ? box.w * Math.cos(rad(angle)) : -1     // 翻起那张纸的自由边落在底页的哪里
  const shadowOn = leaf && edgeX >= 0 ? Math.min(1, Math.sin(rad(Math.abs(angle))) * 1.8) : 0

  const hidden = { opacity: chrome ? 1 : 0, transform: chrome ? 'none' : undefined, pointerEvents: chrome ? 'auto' : 'none', transition: 'opacity .22s ease, transform .22s ease' } as const

  return (
    <div className="absolute inset-0 bg-bg overflow-hidden">
      <div ref={area} className="absolute inset-0 flex items-center justify-center" style={{ paddingTop: 'max(var(--safe-top), 8px)', paddingBottom: 'max(var(--safe-bottom), 8px)', paddingRight: 12 }}>
        {box.w > 0 && (
          <div className="relative select-none" role="group" aria-label={`《${book.title}》第 ${page} 页`}
            style={{ width: box.w, height: box.h, perspective: box.w * 6.5, touchAction: 'pan-y', cursor: 'grab' }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel}>
            {/* 底页：带纸张叠起的厚度、书脊处的暗部、以及翻起的纸投下的阴影 */}
            <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: '2px 5px 5px 2px', background: '#fff', boxShadow: '2px 0 0 #EEE8D9, 4px 0 0 #DED6C2, 6px 1px 0 #EEE8D9, 8px 2px 0 #D5CCB6, 10px 8px 18px rgba(60,50,30,.28)' }}>
              <img src={pageUrl(book, baseNo)} alt={leaf ? '' : `《${book.title}》第 ${page} 页`} draggable={false} className="w-full h-full block" />
              <div className="absolute inset-0 pointer-events-none" style={{ background: SPINE }} />
              {leaf && shadowOn > 0 && <div className="absolute top-0 bottom-0 pointer-events-none" style={{ left: edgeX - box.w * 0.12, width: box.w * 0.42, opacity: shadowOn, background: 'linear-gradient(to right, rgba(30,20,5,0), rgba(30,20,5,.34) 28%, rgba(30,20,5,.12) 60%, rgba(30,20,5,0))' }} />}
            </div>
            {/* 正在翻的那张纸 */}
            {leaf && (
              <div className="absolute inset-0 pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
                <Strip i={0} w={box.w} h={box.h} src={pageUrl(book, leafNo)} angle={angle} bend={bend} last={false} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* 顶部：返回与书名（点一下中间才出现） */}
      <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-center" style={{ height: 56, paddingTop: 'max(var(--safe-top), 8px)', boxSizing: 'content-box', background: 'rgba(254,252,246,.94)', backdropFilter: 'blur(14px)', ...hidden, transform: chrome ? 'none' : 'translateY(-12px)' }}>
        <button onClick={() => history.back()} aria-label="返回" className="press absolute left-3.5 w-11 h-11 rounded-full flex items-center justify-center bg-white/80" style={{ boxShadow: '0 2px 10px rgba(0,0,0,.1)', top: 'calc(max(var(--safe-top), 8px) + 6px)' }}><ChevronLeft size={24} strokeWidth={2.4} /></button>
        <h1 className="m-0 text-[17px] font-semibold">{book.title}</h1>
      </div>

      {/* 底部：翻页按钮与进度条 */}
      <div className="absolute left-0 right-0 bottom-0 z-10 px-5 pt-3 flex flex-col gap-1" style={{ background: 'rgba(254,252,246,.94)', backdropFilter: 'blur(14px)', paddingBottom: 'max(var(--safe-bottom), 14px)', ...hidden, transform: chrome ? 'none' : 'translateY(12px)' }}>
        <div className="flex items-center gap-3">
          <button onClick={() => { flip('prev'); poke() }} disabled={page === 1} aria-label="上一页" className="press w-10 h-10 rounded-full flex items-center justify-center text-olive disabled:opacity-30" style={{ background: 'rgba(73,88,63,.1)' }}><ChevronLeft size={22} /></button>
          <input type="range" min={1} max={total} value={page} onChange={e => { jump(Number(e.target.value)); poke() }} aria-label="跳转到页码" className="flex-1 accent-[#49583F]" />
          <button onClick={() => { flip('next'); poke() }} disabled={page === total} aria-label="下一页" className="press w-10 h-10 rounded-full flex items-center justify-center text-olive disabled:opacity-30" style={{ background: 'rgba(73,88,63,.1)' }}><ChevronRight size={22} /></button>
        </div>
        <div className="text-xs text-gray text-center" aria-live="polite">第 {page} / {total} 页</div>
      </div>
    </div>
  )
}
