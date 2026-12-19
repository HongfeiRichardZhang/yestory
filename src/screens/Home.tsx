import { useState } from 'react'
import { Check, ArrowUp, RefreshCw, BatteryLow, ChevronsUpDown, CirclePause, CircleHelp, WifiOff } from 'lucide-react'
import { Screen } from '../components/Screen'
import { CartoonAvatar, Card, PlusCircle, XMark, TOPIC_TINT } from '../components/ui'
import { notices, reviewQueue, spokenVersion, suggestions, useStore } from '../store'
import { greeting, shortTime } from '../lib/format'
import { PROFILES } from '../data/profiles'

const NOTICE_ICON = { 'wifi-off': WifiOff, battery: BatteryLow, pause: CirclePause, question: CircleHelp }

export default function HomeScreen() {
  const st = useStore()
  const { stories, questions, elderCall, elderName, userName, device, push, openOverlay, addQuestion, removeQuestion, profileId, switchProfile } = st
  const [menu, setMenu] = useState(false)
  const cur = PROFILES.find(p => p.id === profileId) ?? PROFILES[0]
  const [draft, setDraft] = useState('')
  const queue = reviewQueue(stories)
  const urgent = notices(st).find(n => n.urgent)
  const [shift, setShift] = useState(0)
  const sugg = suggestions(st, shift)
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
        <div className="relative shrink-0">
          <button onClick={() => setMenu(m => !m)} aria-label={`当前档案：${elderName}，点击切换`} aria-expanded={menu} aria-haspopup="menu"
            className="press h-11 pl-1.5 pr-3 rounded-full flex items-center gap-1.5 bg-white" style={{ boxShadow: '0 1px 8px rgba(0,0,0,.1)' }}>
            <CartoonAvatar kind={cur.cartoon} size={34} /><span className="text-[15px] font-semibold text-ink">{elderName}</span><ChevronsUpDown size={16} className="text-gray" />
          </button>
          {menu && (
            <>
              <button aria-label="关闭" onClick={() => setMenu(false)} className="fixed inset-0 z-30 cursor-default" />
              <div role="menu" className="anim-row absolute right-0 top-[calc(100%+8px)] z-40 w-[260px] rounded-[20px] bg-white p-1.5 flex flex-col" style={{ boxShadow: '0 8px 28px rgba(0,0,0,.18)' }}>
                {PROFILES.map(p => {
                  const on = p.id === profileId
                  return (
                    <button key={p.id} role="menuitemradio" aria-checked={on} onClick={() => { if (!on) switchProfile(p.id); setMenu(false) }}
                      className="press flex items-center gap-3 p-2.5 rounded-2xl text-left" style={{ background: on ? '#E4EBDA' : 'transparent' }}>
                      <CartoonAvatar kind={p.cartoon} size={44} />
                      <div className="flex-1 min-w-0 flex flex-col"><span className="text-[16px] font-bold text-ink">{p.elderName}</span><span className="text-[13px] text-gray">{p.elderCall} · {p.familyName}</span></div>
                      {on && <Check size={18} className="text-olive" strokeWidth={2.6} />}
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </header>

      {urgent && (() => {
        const Icon = NOTICE_ICON[urgent.icon]
        return (
          <button onClick={() => push({ name: 'devices' })} className="press text-left">
            <Card pad={12} fill="#F6E9D6" stroke={false}><span className="flex items-center gap-2 text-[13px] text-clay"><Icon size={16} />{urgent.text}</span></Card>
          </button>
        )
      })()}

      {/* 格子一：提问队列（机器人今晚要问的问题） */}
      <section className="rounded-[22px] bg-olive p-[18px] flex flex-col gap-3" aria-label="今晚的提问">
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-[22px] font-bold text-white">今晚 {shortTime(device.askTime)} 的提问</h2>
          {questions.length > 0 && <span className="text-xs" style={{ color: 'rgba(237,232,217,.85)' }}>共 {questions.length} 个</span>}
        </div>
        {questions.length === 0 ? (
          <p className="m-0 rounded-[14px] bg-card p-3.5 text-sm text-ink">还没有要问的问题。在下面挑一个，或者自己写一个。</p>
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
      </section>

      {/* 格子二：提问（挑推荐题或自己写，加入上面的队列） */}
      <section className="rounded-[22px] bg-olive p-[18px] flex flex-col gap-3.5" aria-label={`问问${elderCall}`}>
        <h2 className="m-0 text-[26px] font-bold text-white">问问{elderCall}</h2>

        {sugg.length > 0 && (
          <>
            <div className="flex items-center justify-between">
              <div className="text-xs" style={{ color: 'rgba(237,232,217,.85)' }}>点一下，加入提问</div>
              <button onClick={() => setShift(n => n + 1)} aria-label="换一批问题" className="press h-9 px-3 -mr-2 rounded-full flex items-center gap-1.5 text-[13px] font-semibold text-cream">
                <RefreshCw size={16} />换一批
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {sugg.map(([topic, text]) => (
                <button key={text} onClick={() => { addQuestion(`${elderCall}，${text}`, topic, '主题'); navigator.vibrate?.(8) }}
                  className="press flex items-center gap-2 rounded-xl bg-card p-2.5 min-h-[46px] text-left" style={{ border: '1px solid #E2DCCE' }}>
                  <span className="shrink-0 text-xs font-bold text-olive px-2 py-[3px] rounded-full" style={{ background: TOPIC_TINT[topic] }}>{topic}</span>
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
    </Screen>
  )
}
