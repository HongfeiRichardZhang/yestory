import { useState } from 'react'
import { ArrowRight, ArrowUp, BadgeCheck, BatteryLow, ChevronRight, CirclePause, CircleHelp, WifiOff, X } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Avatar, Card, PlusCircle, XMark, TOPIC_TINT, LinearProgress } from '../components/ui'
import { chapters, notices, reviewQueue, spokenVersion, suggestions, useStore } from '../store'
import { greeting, shortTime } from '../lib/format'
import { TOPICS } from '../data/types'

const NOTICE_ICON = { 'wifi-off': WifiOff, battery: BatteryLow, pause: CirclePause, question: CircleHelp }

export default function HomeScreen() {
  const st = useStore()
  const { stories, questions, elderCall, elderName, userName, device, push, openOverlay, setTab, addQuestion, removeQuestion } = st
  const [draft, setDraft] = useState('')
  const [hint, setHint] = useState(true)
  const queue = reviewQueue(stories)
  const urgent = notices(st).find(n => n.urgent)
  const sugg = suggestions(st)
  const done = chapters(stories).length
  const empty = draft.trim() === ''

  const send = () => {
    const t = draft.trim()
    if (!t) return
    addQuestion(t, undefined, '自定义'); setDraft('')
    navigator.vibrate?.(8)
  }

  return (
    <Screen className="flex flex-col gap-5">
      <header className="flex items-start justify-between pt-2">
        <div className="flex flex-col gap-1.5">
          <h1 className="m-0 text-[28px] font-medium text-ink leading-tight">{greeting()}，{userName}</h1>
          <p className="m-0 text-sm text-gray">{queue.length === 0 ? '所有故事都已核对，去听听新的吧。' : `${elderCall}最近讲了新故事。`}</p>
        </div>
        <Avatar text={userName.slice(0, 1)} size={42} />
      </header>

      {hint && (
        <div className="flex items-center gap-2 rounded-xl bg-sage/50 px-3 py-2 text-xs text-olive" role="note">
          <span className="flex-1">这是 Yestory 的网页演示版：无需登录，人物与故事均为虚构，刷新页面会重置。</span>
          <button onClick={() => setHint(false)} aria-label="关闭提示" className="p-1"><X size={14} /></button>
        </div>
      )}

      {urgent && (() => {
        const Icon = NOTICE_ICON[urgent.icon]
        return (
          <button onClick={() => push({ name: 'devices' })} className="press text-left">
            <Card pad={12} fill="#F6E9D6" stroke={false}><span className="flex items-center gap-2 text-[13px] text-clay"><Icon size={16} />{urgent.text}</span></Card>
          </button>
        )
      })()}

      {/* 问问爷爷 */}
      <section className="rounded-[22px] bg-olive p-[18px] flex flex-col gap-3.5" aria-label={`问问${elderCall}`}>
        <div className="flex flex-col gap-1">
          <h2 className="m-0 text-[26px] font-bold text-white">问问{elderCall}</h2>
          <p className="m-0 text-[13px]" style={{ color: 'rgba(237,232,217,.85)' }}>想听什么故事，让机器人替你去问</p>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-bold text-cream">今晚 {shortTime(device.askTime)} 的提问</span>
            {questions.length > 0 && <span className="text-xs" style={{ color: 'rgba(237,232,217,.85)' }}>共 {questions.length} 个</span>}
          </div>
          {questions.length === 0 ? (
            <p className="m-0 rounded-[14px] bg-card p-3.5 text-sm text-ink">还没有要问的问题。点下面的推荐，或者自己写一个。</p>
          ) : (
            <ol className="m-0 list-none rounded-[14px] bg-card px-3.5 py-1">
              {questions.map((q, i) => (
                <li key={q.id} className="anim-row flex items-start gap-3 py-2.5" style={{ borderBottom: i < questions.length - 1 ? '1px solid rgba(60,60,67,.14)' : 'none' }}>
                  <span className="shrink-0 w-[22px] h-[22px] rounded-full bg-olive text-white text-xs font-bold tabular-nums flex items-center justify-center">{i + 1}</span>
                  <span className="flex-1 text-[15px] text-ink leading-[1.45]">{q.text}</span>
                  <button onClick={() => removeQuestion(q.id)} aria-label="删除这个问题" className="shrink-0 w-[30px] h-[30px] flex items-center justify-center text-gray"><XMark /></button>
                </li>
              ))}
            </ol>
          )}
        </div>

        {sugg.length > 0 && (
          <>
            <div className="text-xs" style={{ color: 'rgba(237,232,217,.85)' }}>点一下，加入提问</div>
            <div className="flex flex-col gap-2">
              {sugg.map(([topic, text]) => (
                <button key={text} onClick={() => { addQuestion(text, topic, '主题'); navigator.vibrate?.(8) }}
                  className="press flex items-center gap-2 rounded-xl bg-card p-2.5 min-h-[46px] text-left" style={{ border: '1px solid #E2DCCE' }}>
                  <span className="shrink-0 text-[11px] font-bold text-olive px-2 py-[3px] rounded-full" style={{ background: TOPIC_TINT[topic] }}>{topic}</span>
                  <span className="flex-1 text-[13px] text-ink">{text}</span>
                  <PlusCircle />
                </button>
              ))}
            </div>
          </>
        )}

        <div className="flex gap-2">
          <input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} enterKeyHint="send"
            placeholder={`或者，自己想问${elderCall}什么…`} aria-label="自己写一个问题"
            className="flex-1 min-w-0 min-h-11 px-3 rounded-xl bg-card text-sm" style={{ border: '1px solid #E2DCCE' }} />
          <button onClick={send} disabled={empty} aria-label="加入提问队列"
            className="press shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-white transition-colors" style={{ background: empty ? 'rgba(113,116,101,.4)' : '#BD6C52' }}>
            <ArrowUp size={18} strokeWidth={2.6} />
          </button>
        </div>
        {!empty && <p className="m-0 text-xs leading-[1.6]" style={{ color: 'rgba(237,232,217,.85)' }}>机器人会这样说：{spokenVersion(elderCall, draft)}</p>}

        <div className="flex justify-end">
          <button onClick={() => openOverlay({ kind: 'ask' })} className="text-[13px] font-semibold text-cream">更多题目 ›</button>
        </div>
      </section>

      {/* 待核对 */}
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

      {/* 回忆录进度 */}
      <button onClick={() => setTab('memoir')} className="press text-left">
        <Card fill="#F6E9D6" stroke={false}>
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-ink">{elderName}的人生故事 · 已完成 {done} / {TOPICS.length} 章</span>
              <ArrowRight size={16} className="text-clay" />
            </div>
            <LinearProgress value={done} total={TOPICS.length} />
          </div>
        </Card>
      </button>
    </Screen>
  )
}
