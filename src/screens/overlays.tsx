import { useEffect, useRef, useState } from 'react'
import { Download, Share } from 'lucide-react'
import { Card, FormRow, FormSection, PlusCircle, PrimaryButton, SectionTitle, Sheet, Spinner, Switch, TOPIC_TINT, XMark } from '../components/ui'
import { PlayerCard } from '../components/Player'
import { MemoirCover } from './Memoir'
import { PROFILES } from '../data/profiles'
import { Avatar } from '../components/ui'
import { chapters, countFor, polished, spokenVersion, useStore } from '../store'
import { SAMPLE_QUESTIONS, sampleFor, TOPICS, TOPIC_SUBTITLE, topicNumber, type Topic } from '../data/types'
import { usePlayer } from '../lib/player'
import { suggestQuestions, type AiQuestion } from '../lib/ai'
import { cn } from '../lib/format'

export function Overlays() {
  const overlay = useStore(s => s.overlay)
  const close = useStore(s => s.closeOverlay)
  if (!overlay) return null
  const onClose = () => close()
  switch (overlay.kind) {
    case 'ask': return <AskSheet onClose={onClose} />
    case 'invite': return <InviteSheet onClose={onClose} />
    case 'edit': return <EditSheet onClose={onClose} storyId={overlay.storyId} segmentId={overlay.segmentId} initial={overlay.text} />
    case 'addDevice': return <AddDeviceSheet onClose={onClose} />
    case 'ebook': return <EbookSheet onClose={onClose} />
    case 'preview': return <Preview onClose={onClose} />
    case 'profiles': return <ProfileSheet onClose={onClose} />
    default: return null
  }
}

// ---------------------------------------------------------------- 给爷爷出个题
function AskSheet({ onClose }: { onClose: () => void }) {
  const st = useStore()
  const { elderCall, addQuestion, removeQuestion, questions, showToast, stories } = st
  const [selected, setSelected] = useState<Topic | null>(null)
  const [custom, setCustom] = useState('')
  const [ai, setAi] = useState<{ phase: 'idle' | 'loading' | 'done' | 'error'; items: AiQuestion[]; msg?: string }>({ phase: 'idle', items: [] })
  useEffect(() => { setAi({ phase: 'idle', items: [] }) }, [selected])
  const askAi = async () => {
    if (!selected) { showToast('先在上面选一个人生主题'); return }
    setAi({ phase: 'loading', items: [] })
    const r = await suggestQuestions({
      elderName: st.elderName, elderCall, topic: selected, existing: questions.map(q => q.text),
    })
    if (r.ok) setAi({ phase: 'done', items: r.questions })
    else setAi({ phase: 'error', items: [], msg: r.error === 'busy' ? '问得有点频繁，请过一分钟再试。' : r.error === 'offline' ? '网络好像不通，请检查网络后再试。' : 'AI 暂时没有回应，请稍后再试。你也可以先从上面的主题里挑题。' })
  }
  const empty = custom.trim() === ''
  return (
    <Sheet title={`给${elderCall}出个题`} tall onClose={onClose} left={<span />}
      right={close => <button onClick={close} className="press h-10 px-4 rounded-full bg-white/80 text-base font-semibold text-olive" style={{ boxShadow: '0 1px 8px rgba(0,0,0,.1)' }}>完成</button>}>
      {() => (
        <div className="flex-1 min-h-0 scroll-y no-scrollbar p-5 flex flex-col gap-5">
          <Card>
            <div className="flex flex-col gap-2.5">
              <div className="text-[15px] font-medium text-ink">想问什么，直接写下来</div>
              <textarea value={custom} onChange={e => setCustom(e.target.value)} rows={3} aria-label="想问的问题" placeholder="比如：你年轻时最喜欢的一首歌是什么？" className="w-full resize-none rounded-xl bg-bg p-3 text-base" />
              {!empty && <div className="flex flex-col gap-1"><span className="text-xs font-bold text-clay">机器人会这样问</span><span className="text-sm text-ink">{spokenVersion(elderCall, custom)}</span></div>}
              <PrimaryButton fill="#BD6C52" disabled={empty} onClick={() => { addQuestion(spokenVersion(elderCall, custom), selected ?? undefined, '自定义'); setCustom(''); showToast('已加入队列') }}>加入提问队列</PrimaryButton>
            </div>
          </Card>
          <section className="flex flex-col gap-3">
            <SectionTitle title="选一个人生主题" />
            <div className="grid grid-cols-2 gap-3">
              {TOPICS.map(t => {
                const n = countFor(stories, t), sel = selected === t
                return (
                  <button key={t} onClick={() => setSelected(sel ? null : t)} aria-pressed={sel} className="press text-left rounded-[14px] bg-card p-3 flex flex-col gap-2" style={{ border: `${sel ? 2 : 1}px solid ${sel ? '#49583F' : '#E2DCCE'}`, padding: sel ? 11 : 12 }}>
                    <span className="flex items-center gap-2"><span className="w-7 h-7 rounded-[7px] flex items-center justify-center text-xs font-bold text-olive tabular-nums" style={{ background: TOPIC_TINT[t] }}>{String(topicNumber(t)).padStart(2, '0')}</span><span className="text-sm font-bold text-ink">{t}</span></span>
                    <span className="text-xs text-gray truncate">{TOPIC_SUBTITLE[t]}</span>
                    <span className="text-xs font-semibold" style={{ color: n === 0 ? '#BD6C52' : '#49583F' }}>{n === 0 ? '未开始' : `已聊 ${n} 次`}</span>
                  </button>
                )
              })}
            </div>
          </section>
          {selected && (
            <section className="flex flex-col gap-2.5 anim-row">
              <div className="text-[15px] font-medium text-ink">「{selected}」可以这样问</div>
              {SAMPLE_QUESTIONS[selected].map(q => sampleFor(elderCall, q)).filter(q => !questions.some(x => x.text.includes(q))).map(q => (
                <Card key={q} pad={12} radius={12}><div className="flex items-center justify-between gap-2"><span className="text-sm text-ink">{q}</span>
                  <button aria-label="加入队列" onClick={() => { addQuestion(`${elderCall}，${q}`, selected, '主题'); showToast('已加入队列') }}><PlusCircle size={24} /></button></div></Card>
              ))}
              {SAMPLE_QUESTIONS[selected].map(q => sampleFor(elderCall, q)).every(q => questions.some(x => x.text.includes(q))) && <p className="m-0 text-sm text-gray">这个主题的问题都已加入队列。</p>}
            </section>
          )}
          <section className="flex flex-col gap-2.5" aria-label="AI 建议的问题">
            <Card>
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2"><span className="text-[17px] font-semibold text-ink">让 AI 帮我想想</span><span className="text-xs font-bold text-clay bg-clay/10 rounded-full px-2 py-0.5">AI 建议</span></div>
                <div className="text-[13px] text-gray leading-relaxed">AI 辅助信息，人类最终选择。{selected ? `它会围绕「${selected}」，想几个可以问${elderCall}的问题。` : '先在上面选一个人生主题，它再围绕这个主题想几个问题。'}问不问，由你来定。</div>
                <PrimaryButton fill="#49583F" disabled={ai.phase === 'loading' || !selected} onClick={askAi}>{ai.phase === 'loading' ? 'AI 正在想问题…' : !selected ? '先选一个主题' : ai.phase === 'done' ? '换一批' : `AI 帮我想「${selected}」的问题`}</PrimaryButton>
                {ai.phase === 'loading' && <div className="flex items-center gap-2 text-sm text-gray" role="status"><Spinner size={16} />一般需要 5 到 15 秒</div>}
                {ai.phase === 'error' && <p className="m-0 text-sm text-clay" role="alert">{ai.msg}</p>}
                {ai.phase === 'done' && ai.items.length === 0 && <p className="m-0 text-sm text-gray">这次没想出新问题，换一批试试。</p>}
              </div>
            </Card>
            {ai.items.filter(q => !questions.some(x => x.text.includes(q.text))).map(q => (
              <Card key={q.text} pad={12} radius={12}>
                <div className="flex items-start gap-2.5">
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <span className="text-[15px] text-ink leading-snug">{q.text}</span>
                    <span className="text-xs text-gray leading-snug">{q.topic} · {q.reason}</span>
                  </div>
                  <button onClick={() => setAi(a => ({ ...a, items: a.items.filter(x => x.text !== q.text) }))} aria-label="不要这个问题" className="shrink-0 w-9 h-9 flex items-center justify-center text-gray"><XMark /></button>
                  <button aria-label="加入队列" onClick={() => { addQuestion(`${elderCall}，${q.text}`, q.topic, 'AI建议'); showToast('已加入队列') }} className="shrink-0"><PlusCircle size={28} /></button>
                </div>
              </Card>
            ))}
          </section>
          <section className="flex flex-col gap-2.5" aria-label="提问队列">
            <SectionTitle title={`提问队列 · ${questions.length} 个`} />
            {questions.length === 0
              ? <Card pad={12} radius={12}><span className="text-sm text-gray">队列是空的，从下面挑一个问题吧。</span></Card>
              : <Card pad={12} radius={12}>
                {questions.map((q, i) => (
                  <div key={q.id} className="anim-row flex items-start gap-2.5 py-2" style={{ borderBottom: i < questions.length - 1 ? '1px solid rgba(60,60,67,.14)' : 'none' }}>
                    <span className="shrink-0 w-[22px] h-[22px] rounded-full bg-olive text-white text-xs font-bold tabular-nums flex items-center justify-center">{i + 1}</span>
                    <span className="flex-1 text-sm text-ink leading-[1.45]">{q.text}</span>
                    <button onClick={() => removeQuestion(q.id)} aria-label="删除这个问题" className="shrink-0 w-7 h-7 flex items-center justify-center text-gray"><XMark /></button>
                  </div>
                ))}
              </Card>}
          </section>
        </div>
      )}
    </Sheet>
  )
}

// ---------------------------------------------------------------- 邀请家人
function InviteSheet({ onClose }: { onClose: () => void }) {
  const { elderCall, familyName, invite, showToast } = useStore()
  const [name, setName] = useState(''); const [rel, setRel] = useState('')
  const text = `邀请你加入${familyName}的家庭记忆档案，一起听${elderCall}讲故事。`
  const share = async () => {
    try { if (navigator.share) await navigator.share({ title: '昔语 Yestory', text, url: location.origin }); else { await navigator.clipboard.writeText(`${text} ${location.origin}`); showToast('邀请链接已复制') } } catch { /* 用户取消 */ }
  }
  return (
    <Sheet title="邀请家人" onClose={onClose}
      right={close => <button disabled={!name.trim()} onClick={() => { invite(name.trim(), rel.trim() || '家人'); close() }} className="press h-10 px-4 rounded-full bg-white/80 text-base font-semibold text-olive disabled:opacity-40" style={{ boxShadow: '0 1px 8px rgba(0,0,0,.1)' }}>添加</button>}>
      {() => (
        <div className="flex-1 scroll-y p-5 flex flex-col gap-5">
          <FormSection header="家人信息">
            <FormRow><input value={name} onChange={e => setName(e.target.value)} placeholder="名字" aria-label="名字" className="w-full bg-transparent text-base" /></FormRow>
            <FormRow><input value={rel} onChange={e => setRel(e.target.value)} placeholder={`和${elderCall}的关系，比如孙女`} aria-label="关系" className="w-full bg-transparent text-base" /></FormRow>
          </FormSection>
          <FormSection>
            <button onClick={share} className="w-full"><FormRow className="justify-start text-olive"><Share size={18} /><span>通过微信或短信发送邀请</span></FormRow></button>
          </FormSection>
        </div>
      )}
    </Sheet>
  )
}

// ---------------------------------------------------------------- 修改这一段
function EditSheet({ onClose, storyId, segmentId, initial }: { onClose: () => void; storyId: string; segmentId: string; initial: string }) {
  const update = useStore(s => s.updateSegment)
  const [text, setText] = useState(initial)
  return (
    <Sheet title="修改这一段" onClose={onClose}
      right={close => <button disabled={!text.trim()} onClick={() => { update(storyId, segmentId, text.trim()); close() }} className="press h-10 px-4 rounded-full bg-white/80 text-base font-semibold text-olive disabled:opacity-40" style={{ boxShadow: '0 1px 8px rgba(0,0,0,.1)' }}>保存</button>}>
      {() => (
        <div className="flex-1 p-5 flex flex-col gap-2.5 min-h-0">
          <textarea value={text} onChange={e => setText(e.target.value)} aria-label="段落内容" className="flex-1 min-h-0 resize-none rounded-xl bg-card p-3 text-base" style={{ border: '1px solid #E2DCCE', lineHeight: 1.7 }} />
          <p className="m-0 text-xs text-gray">修改会被记录，原话版本不受影响。</p>
        </div>
      )}
    </Sheet>
  )
}

// ---------------------------------------------------------------- 添加设备
function AddDeviceSheet({ onClose }: { onClose: () => void }) {
  const bind = useStore(s => s.bindDevice)
  const [code, setCode] = useState(''); const [elder, setElder] = useState(''); const [err, setErr] = useState<string | null>(null); const [working, setWorking] = useState(false)
  const can = !working && code && elder.trim()
  return (
    <Sheet title="添加设备" onClose={onClose}
      right={close => <button disabled={!can} onClick={async () => { setWorking(true); const e = await bind(code, elder.trim()); setWorking(false); setErr(e); if (!e) close() }} className="press h-10 px-4 rounded-full bg-white/80 text-base font-semibold text-olive disabled:opacity-40" style={{ boxShadow: '0 1px 8px rgba(0,0,0,.1)' }}>{working ? '绑定中…' : '绑定'}</button>}>
      {() => (
        <div className="p-5">
          <FormSection footer={<span style={{ color: err ? '#BD6C52' : undefined }}>{err ?? '编号印在机器人底部。'}</span>}>
            <FormRow><input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="设备编号，例如 FM-9X8Y7Z" aria-label="设备编号" autoCapitalize="characters" autoCorrect="off" className="w-full bg-transparent text-base" /></FormRow>
            <FormRow><input value={elder} onChange={e => setElder(e.target.value)} placeholder="绑定的老人姓名" aria-label="老人姓名" className="w-full bg-transparent text-base" /></FormRow>
          </FormSection>
        </div>
      )}
    </Sheet>
  )
}

// ---------------------------------------------------------------- 生成电子书（演示）
const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
function ebookHtml(withPreface: boolean) {
  const st = useStore.getState()
  let out = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(st.elderName)}的人生故事</title>
<style>body{font-family:serif;max-width:640px;margin:0 auto;padding:24px;line-height:1.9;color:#222;background:#faf7ef}h1{text-align:center;margin:80px 0 8px}h2{margin-top:56px;border-bottom:1px solid #ccc;padding-bottom:6px}h3{margin-top:32px}.sub{text-align:center;color:#777}.preface{font-style:italic;color:#444}</style></head><body>
<h1>${esc(st.elderName)}的人生故事</h1><p class="sub">由${esc(st.elderCall)}亲口讲述，${esc(st.userName)}整理</p>`
  if (withPreface) out += `<h2>前言</h2><p class="preface">这本书里的每一个故事，都是${esc(st.elderCall)}一句一句讲出来的。时间会走远，但这些话留了下来，愿后来的人读到它，就像坐在${esc(st.elderCall)}身边，听他慢慢说起从前。</p>`
  for (const c of chapters(st.stories)) {
    out += `<h2>第 ${topicNumber(c.topic)} 章 · ${esc(c.topic)}</h2>`
    for (const s of c.stories) { out += `<h3>${esc(s.title)}</h3>`; for (const p of polished(s).split('\n').filter(Boolean)) out += `<p>${esc(p)}</p>` }
  }
  return out + '</body></html>'
}

function EbookSheet({ onClose }: { onClose: () => void }) {
  const { stories, elderName, showToast } = useStore()
  const ch = chapters(stories), count = stories.filter(s => s.status === 'confirmed').length
  const [useAI, setUseAI] = useState(true)
  const [phase, setPhase] = useState<'idle' | 'working' | 'done'>('idle'); const [step, setStep] = useState('')
  const [blobUrl, setBlobUrl] = useState<string | null>(null)
  useEffect(() => () => { if (blobUrl) URL.revokeObjectURL(blobUrl) }, [blobUrl])
  const generate = async () => {
    setPhase('working')
    const steps = useAI ? ['正在整理已核对的故事…', '正在写前言…', '正在排版成电子书…'] : ['正在整理已核对的故事…', '正在排版成电子书…']
    for (const s of steps) { setStep(s); await new Promise(r => setTimeout(r, 700)) }
    setBlobUrl(URL.createObjectURL(new Blob([ebookHtml(useAI)], { type: 'text/html;charset=utf-8' })))
    setPhase('done')
  }
  return (
    <Sheet title="生成电子书" onClose={onClose} left={<button onClick={() => onClose()} className="press h-10 px-4 rounded-full bg-white/80 text-base" style={{ boxShadow: '0 1px 8px rgba(0,0,0,.1)' }}>{phase === 'done' ? '完成' : '取消'}</button>}>
      {() => (
        <div className="flex-1 scroll-y p-5 flex flex-col gap-5">
          <FormSection header="电子书内容">
            <FormRow><span className="text-sm">《{elderName}的人生故事》</span><span className="text-sm text-gray">{ch.length} 章 · {count} 个故事</span></FormRow>
            <FormRow><span>加一篇前言</span><Switch on={useAI} onChange={setUseAI} label="加一篇前言" /></FormRow>
                      </FormSection>
          <FormSection>
            {phase === 'idle' && <button disabled={ch.length === 0} onClick={generate} className="w-full min-h-11 text-base font-bold text-olive disabled:opacity-40">生成电子书</button>}
            {phase === 'working' && <FormRow className="justify-start text-sm"><Spinner size={18} /><span>{step}</span></FormRow>}
            {phase === 'done' && <>
              <FormRow className="justify-start text-olive"><span>✓</span><span>电子书已生成</span></FormRow>
              <FormRow>
                <a href={blobUrl ?? '#'} download={`${elderName}的人生故事.html`} className="flex items-center gap-2 text-olive"><Download size={17} />保存电子书</a>
                {'share' in navigator && <button onClick={() => { void navigator.share({ title: `${elderName}的人生故事`, url: location.origin }).catch(() => showToast('已取消')) }} className="flex items-center gap-1.5 text-olive"><Share size={16} />分享</button>}
              </FormRow></>}
          </FormSection>
        </div>
      )}
    </Sheet>
  )
}

// ---------------------------------------------------------------- 翻页预览
function Preview({ onClose }: { onClose: () => void }) {
  const { stories, elderName } = useStore()
  const stop = usePlayer(s => s.stop)
  const ch = chapters(stories)
  const pages = ch.flatMap(c => c.stories.map(s => ({ chapter: c.topic, story: s })))
  const scroller = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(0)
  const [closing, setClosing] = useState(false)
  const total = pages.length + 1
  const close = () => { stop(); setClosing(true); setTimeout(onClose, 240) }
  useEffect(() => () => stop(), [stop])
  return (
    <div className={cn('absolute inset-0 z-40 bg-bg flex flex-col', closing ? 'anim-sheet-out' : 'anim-sheet')} role="dialog" aria-label="预览回忆录">
      <div className="relative shrink-0 flex items-center justify-center h-14" style={{ marginTop: 'max(var(--safe-top), 8px)' }}>
        <button onClick={close} className="press absolute left-4 top-2 h-10 px-4 rounded-full bg-white/80 text-base text-olive" style={{ boxShadow: '0 1px 10px rgba(0,0,0,.1)' }}>关闭</button>
        <h2 className="m-0 text-[17px] font-semibold">预览回忆录</h2>
      </div>
      <div ref={scroller} onScroll={e => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex-1 min-h-0 flex overflow-x-auto no-scrollbar" style={{ scrollSnapType: 'x mandatory' }}>
        <div className="shrink-0 w-full h-full flex flex-col items-center justify-center gap-3 p-6" style={{ scrollSnapAlign: 'center' }}>
          <MemoirCover name={elderName} /><div className="text-[13px] text-gray">共 {pages.length} 个故事</div>
        </div>
        {pages.map(({ chapter, story }) => (
          <div key={story.id} className="shrink-0 w-full h-full px-5 pt-3 pb-14" style={{ scrollSnapAlign: 'center' }}>
            <article className="h-full overflow-y-auto no-scrollbar rounded-md bg-card p-7 flex flex-col gap-4" style={{ boxShadow: '0 4px 10px rgba(0,0,0,.06)' }}>
              <div className="text-xs font-bold text-clay">第 {topicNumber(chapter)} 章 · {chapter}</div>
              <h3 className="m-0 font-serif text-2xl font-medium text-ink">{story.title}</h3>
              <p className="m-0 font-serif text-base text-ink" style={{ lineHeight: 1.9 }}>{polished(story)}</p>
              <div className="flex-1" />
              <div className="flex flex-col gap-2.5">
                <PlayerCard story={story} label={`${story.teller}的原声`} />
              </div>
            </article>
          </div>
        ))}
      </div>
      <div className="absolute left-0 right-0 flex justify-center" style={{ bottom: 'max(var(--safe-bottom), 14px)' }}>
        <div className="flex gap-2 px-3 py-2 rounded-full bg-black/[.06]" aria-label={`第 ${page + 1} 页，共 ${total} 页`}>
          {Array.from({ length: total }, (_, i) => <span key={i} className="w-[7px] h-[7px] rounded-full" style={{ background: i === page ? '#fff' : 'rgba(0,0,0,.25)' }} />)}
        </div>
      </div>
    </div>
  )
}



// ---------------------------------------------------------------- 切换档案
function ProfileSheet({ onClose }: { onClose: () => void }) {
  const { profileId, switchProfile } = useStore()
  return (
    <Sheet title="切换档案" onClose={onClose} left={<span />}
      right={close => <button onClick={close} className="press h-10 px-4 rounded-full bg-white/80 text-base font-semibold text-olive" style={{ boxShadow: '0 1px 8px rgba(0,0,0,.1)' }}>完成</button>}>
      {close => (
        <div className="flex-1 scroll-y p-5 flex flex-col gap-3">
          <p className="m-0 text-[15px] text-gray">每位老人有自己的故事、回忆录和数字人。</p>
          {PROFILES.map(p => {
            const on = p.id === profileId
            return (
              <button key={p.id} onClick={() => { if (!on) switchProfile(p.id); close() }} aria-pressed={on}
                className="press flex items-center gap-3.5 p-3.5 rounded-[20px] text-left" style={{ background: on ? '#E4EBDA' : '#FEFCF6', border: `1.5px solid ${on ? '#637857' : '#E2DCCE'}` }}>
                <Avatar text={p.elderName.slice(-1)} size={52} fill={on ? '#fff' : '#D0DAC4'} />
                <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                  <span className="text-[17px] font-bold text-ink">{p.elderName} · {p.elderCall}</span>
                  <span className="text-[14px] text-gray">{p.familyName} · {p.tagline}</span>
                </div>
                {on && <span className="text-[14px] font-semibold text-olive">正在查看</span>}
              </button>
            )
          })}
        </div>
      )}
    </Sheet>
  )
}
