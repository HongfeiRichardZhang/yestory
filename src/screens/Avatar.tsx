import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Hand, Phone, Play, AudioLines } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Spinner } from '../components/ui'
import { useStore } from '../store'
import { TOPICS, type Topic } from '../data/types'
import { PROFILES, VIDEO_ANSWERS, videoAnswerFor } from '../data/profiles'

const GREEN = '#175947'

type Phase = 'offline' | 'connecting' | 'ready' | 'thinking' | 'speaking'

const Header = ({ right }: { right?: React.ReactNode }) => (
  <div className="flex items-center gap-2.5 pt-2" style={{ color: '#1a3329' }}>
    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white" style={{ background: GREEN }}><AudioLines size={20} strokeWidth={2.4} /></div>
    <h1 className="m-0 font-serif text-[22px] font-bold" style={{ letterSpacing: 2 }}>数字人</h1>
    <div className="flex-1" />{right}
  </div>
)

/** 没有授权的老人：不生成数字人 */
const Unauthorized = () => (
  <Screen className="flex flex-col gap-3.5">
    <Header />
    <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-24 text-gray">
      <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(23,89,71,.08)', color: GREEN }}><AudioLines size={30} /></div>
      <p className="m-0 text-lg font-semibold text-ink">用户未授权形象生成数字人</p>
    </div>
  </Screen>
)

export default function AvatarScreen() {
  const profileId = useStore(s => s.profileId)
  return profileId === 'chen' ? <ChenAvatar /> : <Unauthorized />
}

/** 陈海生：只有 10 段「孩子提问 → 爷爷视频回复」的演示，问题只能从下面挑 */
function ChenAvatar() {
  const { elderCall, elderName } = useStore()
  const meta = PROFILES.find(p => p.id === 'chen')!
  const topics = TOPICS.filter(t => (meta.avatarQuestions?.[t]?.length ?? 0) > 0)
  const [phase, setPhase] = useState<Phase>('offline')
  const [topic, setTopic] = useState<Topic>(topics[0])
  const [asked, setAsked] = useState('')
  const [video, setVideo] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [shown, setShown] = useState('')
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const vref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)   // 视频真的开始播了
  const [blocked, setBlocked] = useState(false)   // 浏览器拦了自动播放，需要点一下
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => () => clearTimers(), [])

  const connect = () => { Object.values(VIDEO_ANSWERS.chen).forEach(a => { void fetch(a.video).catch(() => {}) }); setPhase('connecting'); timers.current.push(setTimeout(() => setPhase('ready'), 900)) }
  const disconnect = () => { clearTimers(); setPhase('offline'); setVideo(null); setText(''); setShown(''); setAsked('') }
  const stop = () => { clearTimers(); setShown(text); setVideo(null); setPhase('ready') }

  const ask = (q: string) => {
    const a = videoAnswerFor('chen', q)
    if (!a) return
    clearTimers(); setPlaying(false); setBlocked(false); setAsked(q); setVideo(null); setText(''); setShown(''); setPhase('thinking')
    timers.current.push(setTimeout(() => {
      setVideo(a.video); setText(a.text); setPhase('speaking')
      const chars = Array.from(a.text); const step = Math.max(55, (a.duration * 1000 * 0.92) / Math.ceil(chars.length / 2))
      let i = 0
      const tick = () => { i = Math.min(i + 2, chars.length); setShown(chars.slice(0, i).join('')); if (i < chars.length) timers.current.push(setTimeout(tick, step)) }
      tick()
    }, 800))
  }

  const busy = phase === 'thinking' || phase === 'speaking'
  const connected = phase !== 'offline' && phase !== 'connecting'
  const status = { offline: '未连接', connecting: '正在连接…', ready: '已连接 · 可以提问', thinking: `${elderCall}正在想…`, speaking: `${elderCall}正在回答` }[phase]

  return (
    <Screen className="flex flex-col gap-3.5">
      <Header right={connected && <button onClick={disconnect} className="rounded-full text-sm font-medium px-3.5 py-2" style={{ color: GREEN, background: 'rgba(23,89,71,.08)' }}>断开</button>} />

      <div className="relative overflow-hidden" style={{ aspectRatio: '0.96', borderRadius: 24, background: 'linear-gradient(135deg, rgba(23,89,71,.8), #175947)' }}>
        {phase === 'speaking' && video
          ? <video key={video} ref={vref} src={video} autoPlay playsInline preload="auto"
              onLoadedData={e => { void e.currentTarget.play().catch(() => setBlocked(true)) }}
              onPlaying={() => { setPlaying(true); setBlocked(false) }}
              onEnded={() => { setShown(text); setPhase('ready') }}
              onError={() => { setShown(text); setPhase('ready') }}
              className="absolute inset-0 w-full h-full object-cover" />
          : <img src={meta.portrait} alt="数字人形象" className={`absolute inset-0 w-full h-full object-cover ${connected ? 'avatar-idle' : ''}`} style={{ objectPosition: 'center 22%' }} />}
        {phase === 'speaking' && video && !playing && (
          blocked
            ? <button onClick={() => { void vref.current?.play() }} className="absolute inset-0 z-10 flex items-center justify-center bg-black/25 text-white text-lg font-semibold gap-2"><Play size={26} fill="currentColor" />点击播放</button>
            : <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/25 text-white pointer-events-none" role="status"><Spinner size={26} /><span className="text-sm font-medium">视频加载中…</span></div>
        )}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,.66))' }} />
        <div className="absolute inset-0 p-[17px] flex flex-col text-white pointer-events-none">
          <div className="flex"><span className="text-xs font-medium px-2.5 py-1.5 rounded-full" style={{ background: 'rgba(0,0,0,.42)' }}>AI 合成形象</span></div>
          <div className="flex-1" />
          <div className="flex items-baseline gap-2"><span className="font-serif text-[28px] font-semibold">{elderName}</span></div>
          <div className="text-sm">{meta.tagline}</div>
        </div>
      </div>

      <div className="flex items-center gap-[7px] text-sm">
        <span className="w-[7px] h-[7px] rounded-full" style={{ background: phase === 'offline' ? '#717465' : GREEN }} /><span>{status}</span>
        <span className="flex-1" />{busy && <Spinner size={14} />}
      </div>
      {asked && <p className="m-0 text-sm text-right text-gray">{asked}</p>}
      {shown
        ? <p className="m-0 font-serif text-xl font-medium select-text" style={{ lineHeight: 1.7 }}>{shown}</p>
        : connected
          ? <h2 className="m-0 font-serif text-[22px] font-semibold">{busy ? '' : `和${elderCall}聊聊天`}</h2>
          : <p className="m-0 text-[15px] text-gray">点「连接{elderCall}」，就可以和{elderCall}聊聊天了。</p>}

      {phase === 'ready' && (
        <div className="flex flex-col gap-2.5">
          <div className="text-[13px] font-semibold text-gray">{shown ? '再问一个' : '选一个问题'}</div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5">
            {topics.map(t => (
              <button key={t} onClick={() => setTopic(t)} className="press shrink-0 px-3 py-[7px] rounded-full text-sm font-semibold transition-colors"
                style={{ background: topic === t ? GREEN : 'rgba(23,89,71,.1)', color: topic === t ? '#fff' : GREEN }}>{t}</button>
            ))}
          </div>
          {(meta.avatarQuestions?.[topic] ?? []).map(q => (
            <button key={q} onClick={() => ask(q)} className="press flex items-center gap-2.5 p-3.5 rounded-[14px] text-left" style={{ background: 'rgba(255,255,255,.78)' }}>
              <span className="flex-1 text-sm">{q.replace(/^[^，]{1,3}，/, '')}</span><ArrowUpRight size={15} strokeWidth={2.6} style={{ color: GREEN }} />
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {phase === 'offline' && <button onClick={connect} className="press w-full h-[52px] rounded-2xl text-white font-semibold flex items-center justify-center gap-2" style={{ background: GREEN }}><Phone size={18} fill="currentColor" />连接{elderCall}</button>}
        {phase === 'connecting' && <div className="flex justify-center p-3" style={{ color: GREEN }}><Spinner size={26} /></div>}
        {busy && <button onClick={stop} className="press w-full h-[52px] rounded-2xl text-white font-semibold flex items-center justify-center gap-2" style={{ background: '#8B6B4A' }}><Hand size={18} fill="currentColor" />打断</button>}
      </div>
    </Screen>
  )
}
