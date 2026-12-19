import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { Spinner } from './ui'
import { usePlayer } from '../lib/player'
import { useStore } from '../store'
import { formatDuration } from '../lib/format'
import type { Story } from '../data/types'

const HEIGHTS = [10, 18, 26, 14, 30, 22, 12, 24, 32, 18, 10, 20, 28, 16, 24, 12, 20, 30, 14, 22, 10, 18, 26, 12]

export const Waveform = ({ progress, played = '#F0DBBF', rest = '#94A684' }: { progress: number; played?: string; rest?: string }) => (
  <div className="flex items-center justify-between w-full overflow-hidden" style={{ gap: 3 }} aria-hidden>
    {HEIGHTS.map((h, i) => <span key={i} className="shrink-0 rounded-full" style={{ width: 4, height: h, background: i / HEIGHTS.length < progress ? played : rest, transition: 'background .12s' }} />)}
  </div>
)

export const PlayerControls = ({ story }: { story: Story }) => {
  const { currentId, playing, progress, toggle, seek, loading, failed } = usePlayer()
  const { setDuration, showToast } = useStore()
  // 打开故事时先把原声下载好，点播放就不用等
  useEffect(() => { if (story.audio) void fetch(story.audio).catch(() => {}) }, [story.audio])
  const [drag, setDrag] = useState<number | null>(null)
  const bar = useRef<HTMLDivElement>(null)
  const isCurrent = currentId === story.id
  const busy = isCurrent && loading
  const bad = isCurrent && failed
  useEffect(() => { if (bad) showToast('原声没有加载成功，请检查网络后再点一次播放') }, [bad, showToast])
  const shown = drag ?? (isCurrent ? progress : 0)
  const tap = () => { if (busy) { showToast('原声正在加载，加载好会自动播放，请稍等…'); return } toggle(story, setDuration) }
  const frac = (e: React.PointerEvent) => {
    const r = bar.current!.getBoundingClientRect()
    return Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1)
  }
  return (
    <div className="flex items-center gap-3">
      <button onClick={tap} aria-label={busy ? '原声加载中' : isCurrent && playing ? '暂停' : '播放原声'} aria-busy={busy}
        className="press shrink-0 w-11 h-11 rounded-full bg-bg flex items-center justify-center text-olive">
        {busy ? <Spinner size={20} /> : isCurrent && playing ? <Pause size={18} fill="currentColor" strokeWidth={0} /> : <Play size={18} fill="currentColor" strokeWidth={0} style={{ marginLeft: 2 }} />}
      </button>
      <div ref={bar} role="slider" aria-label="播放进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(shown * 100)} tabIndex={0}
        className="flex-1 min-w-0 h-11 flex items-center touch-none cursor-pointer"
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setDrag(frac(e)) }}
        onPointerMove={e => { if (drag !== null) setDrag(frac(e)) }}
        onPointerUp={e => { const f = frac(e); setDrag(null); seek(story, f, setDuration) }}
        onPointerCancel={() => setDrag(null)}
        onKeyDown={e => { if (e.key === 'ArrowRight') seek(story, shown + 0.1, setDuration); if (e.key === 'ArrowLeft') seek(story, shown - 0.1, setDuration) }}>
        <Waveform progress={shown} />
      </div>
      <span className="shrink-0 text-xs font-semibold tabular-nums text-cream whitespace-nowrap">
        {busy ? '加载中…' : `${formatDuration(Math.floor(story.duration * shown))} / ${formatDuration(story.duration)}`}
      </span>
    </div>
  )
}

export const PlayerCard = ({ story, label = '爷爷的原声' }: { story: Story; label?: string }) => (
  <div className="rounded-[18px] bg-olive p-4 flex flex-col gap-2.5">
    <div className="text-xs font-bold text-cream">{label}</div>
    <PlayerControls story={story} />
  </div>
)
