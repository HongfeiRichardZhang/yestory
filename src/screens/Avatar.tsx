import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, BookMarked, Camera, Hand, Mic, Phone, Square, Volume2, AudioLines } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Spinner } from '../components/ui'
import { useStore } from '../store'
import { AVATAR_QUESTIONS, TOPICS, type Topic } from '../data/types'
import { answerFor, type AvatarReply } from '../lib/avatarDemo'
import { AVATAR_PRESET } from '../data/preset'
import { PROFILES, videoAnswerFor } from '../data/profiles'

const GREEN = '#175947'

type Phase = 'offline' | 'connecting' | 'ready' | 'thinking' | 'speaking' | 'recording'

interface SR { start: () => void; stop: () => void; abort: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; lang: string; interimResults: boolean }

export default function AvatarScreen() {
  const { stories, elderCall, elderName, profileId, elderPhoto, setElderPhoto, addQuestion, showToast } = useStore()
  const meta = PROFILES.find(p => p.id === profileId) ?? PROFILES[0]
  const questionsFor = (t: Topic) => meta.avatarQuestions?.[t] ?? AVATAR_QUESTIONS[t].map(q => q.replace(/^爷爷，/, `${elderCall}，`))
  const [phase, setPhase] = useState<Phase>('offline')
  const [draft, setDraft] = useState('')
  const [topic, setTopic] = useState<Topic>('童年经历')
  const [asked, setAsked] = useState('')
  const [reply, setReply] = useState<AvatarReply | null>(null)
  const [shown, setShown] = useState('')
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const rec = useRef<SR | null>(null)
  const clip = useRef<HTMLAudioElement | null>(null)

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const stopAll = () => { clearTimers(); rec.current?.abort(); window.speechSynthesis?.cancel(); clip.current?.pause() }
  useEffect(() => () => stopAll(), [])

  const connect = () => { setPhase('connecting'); timers.current.push(setTimeout(() => setPhase('ready'), 900)) }
  const disconnect = () => { stopAll(); setPhase('offline'); setReply(null); setShown(''); setAsked('') }

  // 老人的回答一律播放事先录好的原声（与记忆库里的录音同一音色），不用浏览器自带的机器朗读
  const [playing, setPlaying] = useState(false)
  const playClip = (url: string) => {
    clip.current?.pause()
    const a = new Audio(url); clip.current = a
    a.onplay = () => setPlaying(true); a.onpause = () => setPlaying(false); a.onended = () => setPlaying(false)
    a.play().catch(() => setPlaying(false))
  }
  const toggleClip = (url: string) => { if (playing) clip.current?.pause(); else playClip(url) }

  const ask = (q: string) => {
    const text = q.trim()
    if (!text || text.length > 300) return
    clearTimers(); window.speechSynthesis?.cancel(); clip.current?.pause()
    setAsked(text); setReply(null); setShown(''); setPhase('thinking')
    timers.current.push(setTimeout(() => {
      const preset = AVATAR_PRESET.answers[text]
      const va = videoAnswerFor(profileId, text)
      const r: AvatarReply = va ? { text: va.text, known: true, video: va.video, duration: va.duration } : preset ? { text: preset.text, source: preset.source, known: true, audio: preset.audio } : answerFor(text, stories, elderCall)
      if (r.audio && !r.video) playClip(r.audio)   // 若浏览器拦截自动播放，用户点「朗读」即可
      setReply(r); setPhase('speaking')
      let i = 0
      const chars = Array.from(r.text)
      const step = r.video && r.duration ? Math.max(55, (r.duration * 1000 * 0.92) / Math.ceil(chars.length / 2)) : 55   // 视频回复：字幕跟着视频走
      const tick = () => {
        i = Math.min(i + 2, chars.length); setShown(chars.slice(0, i).join(''))
        if (i < chars.length) timers.current.push(setTimeout(tick, step)); else if (!r.video) setPhase('ready')
      }
      tick()
    }, 1100))
  }

  const toggleRecord = () => {
    if (phase === 'recording') { rec.current?.stop(); return }
    const Ctor = (window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }).SpeechRecognition
      ?? (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition
    if (!Ctor) { showToast('这个浏览器不支持语音输入，请直接打字'); return }
    const r = new Ctor(); rec.current = r; r.lang = 'zh-CN'; r.interimResults = false
    let got = ''
    r.onresult = e => { got = e.results[0][0].transcript }
    r.onerror = () => { showToast('没有听清，请再试一次'); setPhase('ready') }
    r.onend = () => { if (got) ask(got); else setPhase(p => (p === 'recording' ? 'ready' : p)) }
    setPhase('recording'); r.start()
  }

  const busy = phase === 'thinking' || phase === 'speaking'
  const status = { offline: '未连接', connecting: '正在连接…', ready: '已连接 · 可以提问', thinking: `${elderCall}正在想…`, speaking: `${elderCall}正在回答`, recording: '正在听你说…' }[phase]
  const connected = phase !== 'offline' && phase !== 'connecting'

  return (
    <Screen className="flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5 pt-2" style={{ color: '#1a3329' }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white" style={{ background: GREEN }}><AudioLines size={20} strokeWidth={2.4} /></div>
        <h1 className="m-0 font-serif text-[22px] font-bold" style={{ letterSpacing: 2 }}>数字人</h1>
        <div className="flex-1" />
        <label aria-label="上传老人的照片" className="press w-[38px] h-[38px] rounded-full overflow-hidden flex items-center justify-center cursor-pointer" style={{ background: 'rgba(23,89,71,.08)', color: GREEN }}>
          {elderPhoto ? <img src={elderPhoto} alt="" className="w-full h-full object-cover" /> : <Camera size={19} />}
          <input type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) { setElderPhoto(URL.createObjectURL(f)); showToast('照片已更新（只保存在本机）') } e.target.value = '' }} />
        </label>
        {connected && <button onClick={disconnect} className="rounded-full text-sm font-medium px-3.5 py-2" style={{ color: GREEN, background: 'rgba(23,89,71,.08)' }}>断开</button>}
      </div>

      {/* 形象 */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '0.96', borderRadius: 24, background: 'linear-gradient(135deg, rgba(23,89,71,.8), #175947)' }}>
        {phase === 'speaking' && reply?.video
          ? <video key={reply.video} src={reply.video} autoPlay playsInline onEnded={() => setPhase('ready')} onClick={e => { const v = e.currentTarget; if (v.paused) void v.play() }}
              className="absolute inset-0 w-full h-full object-cover" />
          : !elderPhoto && AVATAR_PRESET.idleVideo
          ? <video src={AVATAR_PRESET.idleVideo} autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover" />
          : <img src={elderPhoto ?? meta.portrait} alt={elderPhoto ? '老人的照片' : '数字人预设形象（占位）'}
              className={`absolute inset-0 w-full h-full object-cover ${!elderPhoto && connected ? (phase === 'speaking' ? 'avatar-speak' : 'avatar-idle') : ''}`} style={{ objectPosition: 'center 22%' }} />}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,.66))' }} />
        <div className="absolute inset-0 p-[17px] flex flex-col text-white">
          <div className="flex"><span className="text-xs font-medium px-2.5 py-1.5 rounded-full" style={{ background: 'rgba(0,0,0,.42)' }}>AI 合成形象</span></div>
          <div className="flex-1" />
          <div className="flex items-baseline gap-2"><span className="font-serif text-[28px] font-semibold">{elderName}</span></div>
          <div className="text-sm">{meta.tagline}</div>
        </div>
      </div>

      {/* 对话 */}
      <div className="flex items-center gap-[7px] text-sm">
        <span className="w-[7px] h-[7px] rounded-full" style={{ background: phase === 'offline' ? '#717465' : GREEN }} /><span>{status}</span>
        <span className="flex-1" />
        {busy && <Spinner size={14} />}
      </div>
      {asked && <p className="m-0 text-sm text-right text-gray">{asked}</p>}
      {reply ? (
        <div className="flex flex-col gap-2">
          <p className="m-0 font-serif text-xl font-medium select-text" style={{ lineHeight: 1.7 }}>{shown}</p>
          {phase !== 'speaking' && reply.source && <div className="text-xs flex items-center gap-1" style={{ color: GREEN }}><BookMarked size={13} />口述记忆 · {reply.source}</div>}
          {phase !== 'speaking' && (
            <div className="flex gap-2 flex-wrap">
              {reply.audio && <button onClick={() => toggleClip(reply.audio!)} className="press text-xs rounded-full px-3 py-1.5 flex items-center gap-1" style={{ background: 'rgba(23,89,71,.09)', color: GREEN }}>{playing ? <><Square size={12} fill="currentColor" />停止</> : <><Volume2 size={13} />朗读</>}</button>}
              {!reply.known && <button onClick={() => { addQuestion(`${elderCall}，${asked.replace(/^[^，]{1,3}，/, '')}`, undefined, '自定义'); showToast('已加入今晚的提问') }}
                className="press text-xs rounded-full px-3 py-1.5" style={{ background: 'rgba(189,108,82,.12)', color: '#BD6C52' }}>让机器人今晚问问{elderCall}</button>}
            </div>
          )}
        </div>
      ) : connected ? (
        <div className="flex flex-col gap-3">
          {!busy && <h2 className="m-0 font-serif text-[22px] font-semibold">和{elderCall}聊聊天</h2>}
          {phase === 'thinking' && <div className="flex gap-1.5 py-2" aria-hidden>{[0, 1, 2].map(i => <span key={i} className="w-2 h-2 rounded-full pulse-dot" style={{ background: GREEN, animationDelay: `${i * 0.18}s` }} />)}</div>}
        </div>
      ) : (
        <p className="m-0 text-[15px] text-gray">点「连接{elderCall}」，就可以和{elderCall}聊聊天了。</p>
      )}

      {/* 预设问题 */}
      {phase === 'ready' && (
        <div className="flex flex-col gap-2.5">
          <div className="text-[13px] font-semibold text-gray">{reply ? '再问一个' : '可以这样问'}</div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5">
            {TOPICS.map(t => (
              <button key={t} onClick={() => setTopic(t)} className="press shrink-0 px-3 py-[7px] rounded-full text-sm font-semibold transition-colors"
                style={{ background: topic === t ? GREEN : 'rgba(23,89,71,.1)', color: topic === t ? '#fff' : GREEN }}>{t}</button>
            ))}
          </div>
          {questionsFor(topic).map(q => (
            <button key={q} onClick={() => ask(q)} className="press flex items-center gap-2.5 p-3.5 rounded-[14px] text-left" style={{ background: 'rgba(255,255,255,.78)' }}>
              <span className="flex-1 text-sm">{q.replace(/^[^，]{1,3}，/, '')}</span><ArrowUpRight size={15} strokeWidth={2.6} style={{ color: GREEN }} />
            </button>
          ))}
        </div>
      )}

      {/* 输入区 */}
      <div className="flex flex-col gap-2.5">
        {phase === 'offline' && <button onClick={connect} className="press w-full h-[52px] rounded-2xl text-white font-semibold flex items-center justify-center gap-2" style={{ background: GREEN }}><Phone size={18} fill="currentColor" />连接{elderCall}</button>}
        {phase === 'connecting' && <div className="flex justify-center p-3" style={{ color: GREEN }}><Spinner size={26} /></div>}
        {(phase === 'ready' || phase === 'recording') && (
          <>
            {phase === 'ready' && (
              <div className="flex items-center gap-2 bg-white rounded-2xl py-2 pl-4 pr-2.5">
                <input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && draft.trim()) { ask(draft); setDraft('') } }} enterKeyHint="send"
                  placeholder={`想问${elderCall}什么？`} aria-label={`想问${elderCall}什么`} maxLength={300} className="flex-1 min-w-0 text-base bg-transparent" />
                <button onClick={() => { ask(draft); setDraft('') }} disabled={!draft.trim()} aria-label="提交问题" className="disabled:opacity-40" style={{ color: GREEN }}>
                  <span className="w-9 h-9 rounded-full flex items-center justify-center text-white" style={{ background: GREEN }}><ArrowUp size={20} strokeWidth={2.6} /></span>
                </button>
              </div>
            )}
            <button onClick={toggleRecord} className="press w-full h-[52px] rounded-2xl text-white font-semibold flex items-center justify-center gap-2" style={{ background: phase === 'recording' ? '#8B6B4A' : GREEN }}>
              {phase === 'recording' ? <><Square size={16} fill="currentColor" />结束并发送</> : <><Mic size={18} fill="currentColor" />点击说话</>}
            </button>
          </>
        )}
        {busy && <button onClick={() => { clearTimers(); clip.current?.pause(); setShown(reply?.text ?? ''); setPhase('ready') }} className="press w-full h-[52px] rounded-2xl text-white font-semibold flex items-center justify-center gap-2" style={{ background: '#8B6B4A' }}><Hand size={18} fill="currentColor" />打断</button>}
      </div>
    </Screen>
  )
}
