import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Download, Maximize, Minus, Plus, X } from 'lucide-react'
import { NavPage, StatusPill } from '../components/ui'
import { useStore } from '../store'
import { bounds, buildGraph, exportGraph, FILTER_TYPES, stepLayout, toCypher, TYPE_META, type GNode, type NodeType } from '../lib/graph'
import { cn } from '../lib/format'

const back = () => history.back()
const BG = '#F8F5ED'

export function GraphPage() {
  const { stories, elderName, push } = useStore()
  const graph = useMemo(() => buildGraph(stories, elderName), [stories, elderName])
  const [hidden, setHidden] = useState<Set<NodeType>>(new Set())
  const [selected, setSelected] = useState<string | null>(null)
  const [, tick] = useReducer((x: number) => x + 1, 0)
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 360, h: 560 })
  const view = useRef({ x: 0, y: 0, k: 1 })
  const alpha = useRef(1)
  const raf = useRef(0)
  const drag = useRef<{ node: GNode | null; moved: boolean; sx: number; sy: number; vx: number; vy: number } | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; k: number } | null>(null)

  const visible = useMemo(() => {
    const v = new Set<string>()
    for (const n of graph.nodes) if (n.type === 'elder' || !hidden.has(n.type)) v.add(n.id)
    return v
  }, [graph, hidden])
  const visibleRef = useRef(visible); visibleRef.current = visible

  const loop = useCallback(() => {
    cancelAnimationFrame(raf.current)
    const run = () => {
      stepLayout(graph, visibleRef.current, alpha.current)
      alpha.current = Math.max(alpha.current * 0.985, drag.current?.node ? 0.3 : 0)
      tick()
      if (alpha.current > 0.012) raf.current = requestAnimationFrame(run)
    }
    raf.current = requestAnimationFrame(run)
  }, [graph])

  const fit = useCallback((w = size.w, h = size.h) => {
    const b = bounds(graph, visibleRef.current)
    const top = 56, bottom = 230, availH = h - top - bottom
    const k = Math.min((w - 16) / (b.x1 - b.x0), availH / (b.y1 - b.y0), 1.6)
    view.current = { k, x: -((b.x0 + b.x1) / 2) * k, y: -((b.y0 + b.y1) / 2) * k + (top + availH / 2 - h / 2) }
    tick()
  }, [graph, size.w, size.h])

  // 先在后台排好版，再显示，打开时就是一张整齐的图
  useEffect(() => {
    const el = box.current; if (!el) return
    const r = el.getBoundingClientRect(); setSize({ w: r.width, h: r.height })
    for (let i = 0; i < 260; i++) stepLayout(graph, visibleRef.current, Math.max(1 - i / 260, 0.05))
    fit(r.width, r.height); alpha.current = 0.12; loop()
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graph])

  useEffect(() => { alpha.current = Math.max(alpha.current, 0.6); loop() }, [visible, loop])

  const toWorld = (cx: number, cy: number) => {
    const r = box.current!.getBoundingClientRect(), v = view.current
    return { x: (cx - r.left - size.w / 2 - v.x) / v.k, y: (cy - r.top - size.h / 2 - v.y) / v.k }
  }
  const zoomBy = (f: number, cx = size.w / 2, cy = size.h / 2) => {
    const v = view.current, k = Math.min(Math.max(v.k * f, 0.35), 3.5), ratio = k / v.k
    const px = cx - size.w / 2, py = cy - size.h / 2
    view.current = { k, x: px - (px - v.x) * ratio, y: py - (py - v.y) * ratio }; tick()
  }

  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), k: view.current.k }; drag.current = null; return
    }
    const id = (e.target as Element).closest('[data-nid]')?.getAttribute('data-nid')
    drag.current = { node: id ? graph.byId.get(id)! : null, moved: false, sx: e.clientX, sy: e.clientY, vx: view.current.x, vy: view.current.y }
  }
  const onMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch.current && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y), r = box.current!.getBoundingClientRect()
      zoomBy((pinch.current.k * d / pinch.current.d) / view.current.k, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); return
    }
    const d = drag.current; if (!d) return
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy
    if (!d.moved && Math.hypot(dx, dy) < 5) return
    d.moved = true
    if (d.node) { const w = toWorld(e.clientX, e.clientY); d.node.fx = w.x; d.node.fy = w.y; alpha.current = Math.max(alpha.current, 0.35); loop() }
    else { view.current = { ...view.current, x: d.vx + dx, y: d.vy + dy }; tick() }
  }
  const onUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    const d = drag.current; if (!d) return
    if (d.node) { d.node.fx = d.node.fy = null; if (!d.moved) setSelected(s => (s === d.node!.id ? null : d.node!.id)) }
    else if (!d.moved) setSelected(null)
    drag.current = null; alpha.current = Math.max(alpha.current, 0.15); loop()
  }
  const onWheel = (e: React.WheelEvent) => { const r = box.current!.getBoundingClientRect(); zoomBy(e.deltaY < 0 ? 1.12 : 0.89, e.clientX - r.left, e.clientY - r.top) }

  const sel = selected ? graph.byId.get(selected) ?? null : null
  const near = sel ? graph.adj.get(sel.id)! : null
  const lit = (id: string) => !sel || id === sel.id || near!.has(id)
  const v = view.current
  const labelSize = 13 / Math.min(Math.max(v.k, 0.7), 2)
  const count = (t: NodeType) => graph.nodes.filter(n => n.type === t).length
  const storyOf = (n: GNode) => stories.find(s => s.id === n.storyId)
  const links = (id: string) => [...graph.adj.get(id)!].map(i => graph.byId.get(i)!).filter(Boolean)
  const open = (id: string) => push({ name: 'story', id })
  const rel = (a: string, b: string) => graph.links.find(l => l.label && ((l.a === a && l.b === b) || (l.a === b && l.b === a)))?.label
  const save = (name: string, text: string, mime: string) => {
    const url = URL.createObjectURL(new Blob([text], { type: mime }))
    const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
    useStore.getState().showToast(`已导出 ${name}`)
  }
  const exportJson = () => save(`${elderName}-人生图谱.json`, JSON.stringify(exportGraph(graph, stories, elderName), null, 2), 'application/json')
  const exportCypher = () => save(`${elderName}-人生图谱.cypher`, toCypher(graph, stories, elderName), 'text/plain')

  const panel = () => {
    if (!sel) return (
      <div className="text-[15px] text-ink leading-relaxed">
        <div className="font-semibold mb-1">{elderName}的人生图谱</div>
        <div className="text-gray">点一个圆点，看它和谁有关。可以拖动圆点、拖动画布，双指放大缩小。</div>
        <div className="text-[13px] text-gray mt-2">共 {graph.nodes.length} 个节点 · {graph.links.length} 条关系</div>
        <div className="flex gap-2 mt-2">
          <button onClick={exportJson} className="press h-10 px-3 rounded-full bg-white text-[14px] flex items-center gap-1.5" style={{ boxShadow: '0 1px 5px rgba(0,0,0,.08)' }}><Download size={16} />导出 JSON</button>
          <button onClick={exportCypher} className="press h-10 px-3 rounded-full bg-white text-[14px] flex items-center gap-1.5" style={{ boxShadow: '0 1px 5px rgba(0,0,0,.08)' }}><Download size={16} />导出 Neo4j 语句</button>
        </div>
      </div>
    )
    const s = storyOf(sel)
    const chips = (list: GNode[]) => (
      <div className="flex flex-wrap gap-2 mt-2">
        {list.map(n => (
          <button key={n.id} onClick={() => setSelected(n.id)} className="press h-9 px-3 rounded-full bg-white text-[14px] flex items-center gap-1.5" style={{ boxShadow: '0 1px 5px rgba(0,0,0,.08)' }}>
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: TYPE_META[n.type].color }} />{n.type === 'doubt' ? '待确认的疑问' : n.label}{rel(sel!.id, n.id) && <span className="text-gray">· {rel(sel!.id, n.id)}</span>}
          </button>
        ))}
      </div>
    )
    const ln = links(sel.id)
    return (
      <div className="flex flex-col gap-2 text-ink">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full shrink-0" style={{ background: TYPE_META[sel.type].color }} />
          <span className="text-[13px] text-gray">{TYPE_META[sel.type].label}</span>
          {s && <StatusPill status={s.status} />}
        </div>
        <div className="font-serif text-[20px] font-semibold leading-snug">{sel.type === 'doubt' ? '有一处需要确认' : sel.label}</div>
        {sel.type === 'story' && s && <>
          <div className="text-[15px] text-gray">{s.summary}</div>
          <div className="text-[13px] text-gray">相关内容</div>{chips(ln.filter(n => n.type !== 'story'))}
        </>}
        {sel.type === 'doubt' && <div className="text-[15px]">{sel.detail}</div>}
        {sel.type === 'doubt' && <div className="text-[13px] text-gray">所在的故事</div>}
        {sel.type === 'doubt' && chips(ln)}
        {sel.type === 'topic' && <><div className="text-[15px] text-gray">这一章里有 {ln.filter(n => n.type === 'story').length} 个故事</div>{chips(ln.filter(n => n.type === 'story'))}</>}
        {sel.type === 'elder' && <div className="text-[15px] text-gray">一共讲了 {stories.length} 个故事，涉及 {graph.nodes.filter(n => ['person', 'place', 'time', 'thing'].includes(n.type)).length} 个人物、地点和物件。</div>}
        {rel('elder', sel.id) && <div className="text-[15px]">是{elderName}的 <b>{rel('elder', sel.id)}</b></div>}
        {['person', 'place', 'time', 'thing'].includes(sel.type) && <><div className="text-[15px] text-gray">在 {ln.length} 个故事里出现过</div>{chips(ln)}</>}
        {sel.storyId && <button onClick={() => open(sel.storyId!)} className="press mt-1 h-11 rounded-full bg-olive text-white text-[16px] font-semibold">{sel.type === 'doubt' ? '去故事里确认' : '打开这个故事'}</button>}
      </div>
    )
  }

  return (
    <NavPage title="人生图谱" onBack={back}>
      <div ref={box} className="absolute inset-0 overflow-hidden" style={{ background: BG }}>
        <svg width={size.w} height={size.h} className="block select-none" style={{ touchAction: 'none' }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onWheel={onWheel} role="img" aria-label="人生图谱">
          <g transform={`translate(${size.w / 2 + v.x} ${size.h / 2 + v.y}) scale(${v.k})`}>
            {graph.links.map(l => {
              if (!visible.has(l.a) || !visible.has(l.b)) return null
              const a = graph.byId.get(l.a)!, b = graph.byId.get(l.b)!
              const on = sel && (l.a === sel.id || l.b === sel.id)
              return (
                <g key={l.a + l.b}>
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={on ? '#49583F' : l.label ? '#9AA58E' : '#BDB8A6'} strokeWidth={(on ? 2.6 : l.label ? 1.8 : 1.4) / Math.max(v.k, 0.8)}
                    opacity={!sel || on ? 0.85 : 0.15} strokeDasharray={graph.byId.get(l.b)!.type === 'doubt' ? '5 4' : undefined} />
                  {l.label && (on || v.k >= 1.5) && <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2} textAnchor="middle" dy="0.35em" fontSize={labelSize * 0.92} fill="#49583F" fontWeight={600}
                    stroke={BG} strokeWidth={3.5 / Math.min(Math.max(v.k, 0.7), 2)} paintOrder="stroke">{l.label}</text>}
                </g>
              )
            })}
            {graph.nodes.map(n => {
              if (!visible.has(n.id)) return null
              const c = TYPE_META[n.type].color, isSel = sel?.id === n.id, pending = n.type === 'story' && !n.confirmed
              const showLabel = lit(n.id) && (!!sel || v.k >= 1.15 || n.type === 'elder' || n.type === 'topic' || (n.type !== 'story' && n.type !== 'doubt' && n.r >= 14))
              return (
                <g key={n.id} data-nid={n.id} transform={`translate(${n.x} ${n.y})`} opacity={lit(n.id) ? 1 : 0.2} style={{ cursor: 'pointer' }}>
                  <circle r={n.r + 12} fill="transparent" />
                  {isSel && <circle r={n.r + 7} fill="none" stroke={c} strokeWidth={2.5} opacity={0.35} />}
                  <circle r={n.r} fill={pending ? '#fff' : c} stroke={c} strokeWidth={pending ? 3 : 0} strokeDasharray={pending ? '5 3' : undefined} />
                  {n.type === 'doubt' && <text textAnchor="middle" dy="0.36em" fontSize={14} fontWeight={700} fill="#fff">?</text>}
                  {n.type === 'elder' && <text textAnchor="middle" dy="0.36em" fontSize={18} fontFamily="serif" fontWeight={700} fill="#fff">{n.label.slice(-1)}</text>}
                  {showLabel && n.type !== 'doubt' && <text textAnchor="middle" y={n.r + labelSize + 3} fontSize={labelSize} fill="#2B3228" fontWeight={n.type === 'story' || n.type === 'topic' || n.type === 'elder' ? 600 : 400}
                    stroke={BG} strokeWidth={3.5 / Math.min(Math.max(v.k, 0.7), 2)} paintOrder="stroke">{n.label.length > 9 ? n.label.slice(0, 9) + '…' : n.label}</text>}
                </g>
              )
            })}
          </g>
        </svg>

        <div className="absolute left-0 right-0 top-2 flex gap-2 px-3 overflow-x-auto no-scrollbar" role="group" aria-label="显示哪些内容">
          {FILTER_TYPES.filter(t => count(t) > 0).map(t => {
            const off = hidden.has(t)
            return (
              <button key={t} aria-pressed={!off} onClick={() => setHidden(h => { const x = new Set(h); if (x.has(t)) x.delete(t); else x.add(t); return x })}
                className={cn('press shrink-0 h-9 px-3 rounded-full text-[14px] flex items-center gap-1.5', off ? 'bg-white/60 text-gray' : 'bg-white text-ink')} style={{ boxShadow: '0 1px 6px rgba(0,0,0,.1)' }}>
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: off ? '#C9C5B6' : TYPE_META[t].color }} />{TYPE_META[t].label} {count(t)}
              </button>
            )
          })}
        </div>

        <div className="absolute right-3 flex flex-col gap-2" style={{ top: 56 }}>
          {[{ i: <Plus size={20} />, l: '放大', f: () => zoomBy(1.3) }, { i: <Minus size={20} />, l: '缩小', f: () => zoomBy(1 / 1.3) }, { i: <Maximize size={18} />, l: '恢复全景', f: () => { setSelected(null); fit() } }].map(b => (
            <button key={b.l} aria-label={b.l} onClick={b.f} className="press w-10 h-10 rounded-full bg-white flex items-center justify-center" style={{ boxShadow: '0 1px 6px rgba(0,0,0,.12)' }}>{b.i}</button>
          ))}
        </div>

        <div className="absolute left-3 right-3 rounded-[22px] bg-card p-4 anim-row" style={{ bottom: 'calc(var(--tab-h) + max(var(--safe-bottom), 14px) + 8px)', boxShadow: '0 4px 24px rgba(0,0,0,.14)', maxHeight: '44%', overflowY: 'auto' }}>
          {sel && <button aria-label="关闭详情" onClick={() => setSelected(null)} className="press absolute right-3 top-3 w-8 h-8 rounded-full bg-black/5 flex items-center justify-center"><X size={16} /></button>}
          {panel()}
        </div>
      </div>
    </NavPage>
  )
}
