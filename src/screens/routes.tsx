import { useEffect, useState } from 'react'
import { BadgeCheck, BatteryMedium, ChevronRight, Clock, Hand, MessageSquareText, Plus, TriangleAlert, Volume1, Volume2, Wifi, WifiOff, CirclePause, Zap, ArrowDown, ArrowUp } from 'lucide-react'
import { Card, FormRow, FormSection, NavPage, PrimaryButton, SecondaryButton, SectionTitle, Segmented, StatusPill, Switch, TimeField, XMark, Spinner } from '../components/ui'
import { PlayerCard } from '../components/Player'
import { BookReader } from './Books'
import { ActionMenu, Dialog } from '../components/Dialog'
import { useLongPress } from '../lib/useLongPress'
import { isOpenDoubt, useStore, type Route } from '../store'
import { formatDay, relativeDay, shortTime } from '../lib/format'
import { PACE_HINT, TOPICS, type ChatPace, type Segment, type Story } from '../data/types'

const back = () => history.back()
const tabPad = { paddingBottom: 'calc(var(--tab-h) + max(var(--safe-bottom), 14px) + 24px)' }

export function RouteView({ route }: { route: Route }) {
  switch (route.name) {
    case 'story': return <StoryDetail id={route.id} />
    case 'devices': return <Devices />
    case 'device': return <DeviceDetail id={route.id} />
    case 'aiStudio': return <AIStudio />
    case 'deviceSettings': return <DeviceSettingsPage />
    case 'queue': return <QueuePage />
    case 'book': return <BookReader id={route.id} />
  }
}

// ------------------------------------------------------------------ 故事详情
const SegmentText = ({ seg, onEdit }: { seg: Segment; onEdit: () => void }) => {
  const lp = useLongPress(onEdit)
  return <p {...lp} className="m-0 text-base text-ink select-none" style={{ lineHeight: 1.75 }}>{seg.text}</p>
}

function StoryDetail({ id }: { id: string }) {
  const story = useStore(s => s.stories.find(x => x.id === id))
  const { elderCall, confirm, reopen, askElder, addPhotos, removePhoto, openOverlay } = useStore()
  const [original, setOriginal] = useState(false)
  const [menuFor, setMenuFor] = useState<Segment | null>(null)
  const [warn, setWarn] = useState(false)

  if (!story) return <NavPage title="故事详情" onBack={back}><div className="p-10 text-center text-gray">故事不存在</div></NavPage>
  const openDoubts = story.segments.filter(g => isOpenDoubt(g.flag)).length
  const edit = (g: Segment) => openOverlay({ kind: 'edit', storyId: story.id, segmentId: g.id, text: g.text })
  const onFiles = (files: FileList | null) => {
    if (!files?.length) return
    addPhotos(story.id, Array.from(files).slice(0, 6).map(f => URL.createObjectURL(f)))
  }

  const bar = (
    <div className="shrink-0 px-5 pt-2.5 flex flex-col gap-1.5 z-20" style={{ background: '#FEFCF6', boxShadow: '0 -2px 6px rgba(0,0,0,.05)', paddingBottom: 'calc(max(var(--safe-bottom), 14px) + 64px + 6px)' }}>
      {story.status === 'confirmed' ? (
        <div className="flex items-center gap-2.5">
          <span className="flex-1 flex items-center gap-1.5 text-sm font-semibold text-olive min-h-12"><BadgeCheck size={18} />已核对，已编入回忆录</span>
          <SecondaryButton onClick={() => reopen(story.id)}>退回待核对</SecondaryButton>
        </div>
      ) : (
        <div className="flex gap-2.5">
          <SecondaryButton tint="#717465" onClick={back} className="shrink-0">稍后再看</SecondaryButton>
          <PrimaryButton onClick={() => (openDoubts === 0 ? confirm(story.id) : setWarn(true))}>核对无误，加入回忆录</PrimaryButton>
        </div>
      )}
      <div className="text-[11px] text-gray text-center">原声会一直保留，回忆录中可扫码收听</div>
    </div>
  )

  return (
    <NavPage title="故事详情" onBack={back} bottomBar={bar}>
      <div className="absolute inset-0 scroll-y no-scrollbar">
        <div className="p-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <h2 className="m-0 text-[26px] font-medium text-ink">{story.title}</h2>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] text-gray">{story.teller}讲述 · {story.topic} · {formatDay(story.date)}</span>
              <StatusPill status={story.status} />
            </div>
          </div>
          <PlayerCard story={story} label={`${story.teller}的原声`} />
          <div role="tablist" aria-label="版本"><Segmented options={['AI 整理版', `${story.teller}原话`]} value={original ? `${story.teller}原话` : 'AI 整理版'} onChange={v => setOriginal(v !== 'AI 整理版')} /></div>

          <Card className="flex flex-col gap-3.5">
            {original ? (
              <>
                <p className="m-0 text-base text-ink" style={{ lineHeight: 1.75 }}>{story.original}</p>
                <p className="m-0 text-xs text-gray">原话是逐字转写，作为依据永久保留，不能修改。</p>
              </>
            ) : (
              <>
                {story.segments.map(g => g.flag ? <Flagged key={g.id} story={story} seg={g} onEdit={() => edit(g)} onAsk={() => askElder(story.id, g.id)} elderCall={elderCall} /> : <SegmentText key={g.id} seg={g} onEdit={() => setMenuFor(g)} />)}
                <p className="m-0 text-xs text-gray">长按任意段落可以修改。</p>
              </>
            )}
          </Card>

          <section className="flex flex-col gap-2.5">
            <h3 className="m-0 text-[15px] font-medium text-ink">补充老照片，让故事更完整</h3>
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pt-2 pr-2 pb-1">
              {story.photos.map((src, i) => (
                <div key={src + i} className="relative shrink-0 anim-row">
                  <img src={src} alt={`老照片 ${i + 1}`} className="object-cover" style={{ width: 84, height: 84, borderRadius: 12 }} />
                  <button onClick={() => removePhoto(story.id, i)} aria-label="删除这张照片" className="absolute -top-1.5 -right-1.5 w-[22px] h-[22px] rounded-full flex items-center justify-center text-white" style={{ background: 'rgba(0,0,0,.55)' }}><XMark size={9} /></button>
                </div>
              ))}
              <label aria-label="添加照片" className="press shrink-0 flex items-center justify-center text-gray cursor-pointer bg-card" style={{ width: 84, height: 84, borderRadius: 12, border: '1px dashed #E2DCCE' }}>
                <Plus size={22} /><input type="file" accept="image/*" multiple className="hidden" onChange={e => { onFiles(e.target.files); e.target.value = '' }} />
              </label>
            </div>
          </section>
        </div>
      </div>
      {menuFor && <ActionMenu onClose={() => setMenuFor(null)} items={[{ label: '修改这一段', onClick: () => edit(menuFor) }]} />}
      {warn && <Dialog title={`还有 ${openDoubts} 处疑问没有处理`} message="确认后这些疑问会被清除，故事直接编入回忆录。"
        buttons={[{ label: '再看看', role: 'cancel', onClick: () => setWarn(false) }, { label: '仍然核对无误', onClick: () => { confirm(story.id); setWarn(false) } }]} />}
    </NavPage>
  )
}

const Flagged = ({ seg, onEdit, onAsk, elderCall }: { story: Story; seg: Segment; onEdit: () => void; onAsk: () => void; elderCall: string }) => {
  const waiting = !!seg.flag?.startsWith('已交给')
  return (
    <div className="rounded-xl p-3 flex flex-col gap-2.5 bg-peachbg" style={{ border: '1px solid #F0DBBF' }}>
      <p className="m-0 text-base font-medium text-ink" style={{ lineHeight: 1.75 }}>{seg.text}</p>
      <div className="flex items-start gap-1.5 text-[13px] text-clay">
        {waiting ? <Clock size={15} className="shrink-0 mt-0.5" /> : <TriangleAlert size={15} className="shrink-0 mt-0.5" />}<span>{seg.flag}</span>
      </div>
      {!waiting && (
        <div className="flex gap-2">
          <PrimaryButton fill="#BD6C52" onClick={onAsk}>让机器人再问问{elderCall}</PrimaryButton>
          <SecondaryButton onClick={onEdit} className="shrink-0">我来修改</SecondaryButton>
        </div>
      )}
    </div>
  )
}

// ------------------------------------------------------------------ 设备管理
const DeviceRow = ({ id }: { id: string }) => {
  const d = useStore(s => s.devices.find(x => x.id === id))!
  return (
    <Card pad={14}>
      <div className="flex items-center gap-3">
        <span className="w-[9px] h-[9px] rounded-full shrink-0" style={{ background: d.online ? '#599461' : '#717465' }} />
        <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
          <span className="text-[15px] font-bold text-ink">{d.name}</span>
          <span className="text-xs text-gray">{d.online ? '在线' : '离线'} · 电量 {d.battery}% · 最近活动 {relativeDay(d.lastActive)}</span>
        </div>
        <ChevronRight size={18} className="text-gray" />
      </div>
    </Card>
  )
}

function Devices() {
  const { devices, push, openOverlay } = useStore()
  return (
    <NavPage title="设备管理" onBack={back}>
      <div className="absolute inset-0 scroll-y no-scrollbar"><div className="px-5 flex flex-col gap-3.5" style={tabPad}>
        {devices.length === 0 && <Card><span className="text-sm text-gray">还没有绑定设备。点下面的按钮，输入机器人底部的设备编号。</span></Card>}
        {devices.map(d => <button key={d.id} className="press text-left" onClick={() => push({ name: 'device', id: d.id })}><DeviceRow id={d.id} /></button>)}
        <SecondaryButton tint="#49583F" full onClick={() => openOverlay({ kind: 'addDevice' })}><Plus size={16} />添加新设备</SecondaryButton>
      </div></div>
    </NavPage>
  )
}

const Stat = ({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) => (
  <Card pad={14}><div className="flex flex-col gap-1.5"><span className="text-olive">{icon}</span><span className="text-base font-semibold text-ink">{value}</span><span className="text-xs text-gray">{title}</span></div></Card>
)

function DeviceDetail({ id }: { id: string }) {
  const d = useStore(s => s.devices.find(x => x.id === id))
  const busy = useStore(s => s.busyDevices.includes(id))
  const { commitVolume, reboot, simulateOffline, push } = useStore()
  const [volume, setVolume] = useState(d?.volume ?? 0.5)
  const [msg, setMsg] = useState<string | null>(null)
  const [confirmReboot, setConfirmReboot] = useState(false)
  if (!d) return <NavPage title="设备详情" onBack={back}><div className="p-10 text-center text-gray">设备不存在</div></NavPage>
  const commit = async () => { const e = await commitVolume(d.id, volume); if (e) { setMsg(e); setVolume(d.volume) } }
  return (
    <NavPage title="设备详情" onBack={back}>
      <div className="absolute inset-0 scroll-y no-scrollbar"><div className="px-5 flex flex-col gap-[18px]" style={tabPad}>
        <Card>
          <div className="flex flex-col gap-2 text-ink">
            <div className="flex items-center gap-2"><span className="w-[9px] h-[9px] rounded-full" style={{ background: d.online ? '#599461' : '#717465' }} /><span className="text-[13px] font-semibold">{d.online ? '在线' : '离线'}</span>{busy && <Spinner size={14} />}</div>
            <div className="text-[22px] font-medium">{d.name}</div>
            <div className="text-xs text-gray">绑定档案：{d.elderName} · 设备编号 {d.code}</div>
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Stat title="电量" value={d.charging ? `${d.battery}% 充电中` : `${d.battery}%`} icon={d.charging ? <Zap size={20} /> : <BatteryMedium size={20} />} />
          <Stat title="网络" value={d.online ? ['弱', '较弱', '良好', '很好'][Math.min(d.signal, 3)] : '未连接'} icon={d.online ? <Wifi size={20} /> : <WifiOff size={20} />} />
        </div>
        {d.pausedByElder && <Card fill="#F6E9D6" stroke={false}><span className="flex items-center gap-2 text-[13px] text-ink"><CirclePause size={16} />{d.elderName}已在设备上暂停采集。控制端不能覆盖老人的决定。</span></Card>}
        <section className="flex flex-col gap-2.5">
          <SectionTitle title="远程控制" />
          <Card>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 text-gray"><Volume1 size={18} /><input type="range" min={0} max={1} step={0.01} value={volume} aria-label="音量" onChange={e => setVolume(+e.target.value)} onPointerUp={commit} onKeyUp={commit} /><Volume2 size={18} /></div>
              <div className="text-xs text-gray">音量 {Math.round(volume * 100)}%</div>
              <SecondaryButton disabled={busy} onClick={() => setConfirmReboot(true)}>远程重启</SecondaryButton>
            </div>
          </Card>
          <button onClick={() => push({ name: 'deviceSettings' })} className="press text-left"><Card pad={14}><div className="flex items-center justify-between text-[15px] font-semibold text-ink">对话时间与免打扰<ChevronRight size={18} className="text-gray" /></div></Card></button>
        </section>
        <section className="flex flex-col gap-2.5">
          <SectionTitle title="最近动态" />
          <Card><div className="flex flex-col gap-3">
            {d.events.slice(0, 3).map(e => (
              <div key={e.id} className="flex items-start gap-2.5">
                <span className="w-[52px] shrink-0 text-[11px] font-bold" style={{ color: e.kind === '提醒' ? '#BD6C52' : '#49583F' }}>{e.kind}</span>
                <div className="flex flex-col gap-0.5"><span className="text-sm text-ink">{e.text}</span><span className="text-[11px] text-gray">{relativeDay(e.date)}</span></div>
              </div>))}
          </div></Card>
        </section>
        <label className="flex items-center justify-between text-[13px] text-gray">演示：模拟设备断网<Switch on={!d.online} onChange={v => simulateOffline(d.id, v)} label="模拟设备断网" /></label>
      </div></div>
      {msg && <Dialog title="提示" message={msg} buttons={[{ label: '好的', role: 'cancel', onClick: () => setMsg(null) }]} />}
      {confirmReboot && <Dialog title="重启后设备会暂时停止对话，约 3 秒。确定重启吗？" buttons={[
        { label: '重启设备', role: 'destructive', onClick: () => { setConfirmReboot(false); void reboot(d.id).then(e => setMsg(e ?? '已重启，设备恢复在线。')) } },
        { label: '取消', role: 'cancel', onClick: () => setConfirmReboot(false) }]} />}
    </NavPage>
  )
}

// ------------------------------------------------------------------ 机器人怎么问
function AIStudio() {
  const { elderCall, enabledTopics, toggleTopic, pace, setPace, device, questions, push, openOverlay } = useStore()
  return (
    <NavPage title={`机器人怎么问${elderCall}`} onBack={back}>
      <div className="absolute inset-0 scroll-y no-scrollbar"><div className="px-5 pt-1 flex flex-col gap-[22px]" style={tabPad}>
        <section className="flex flex-col gap-2.5">
          <SectionTitle title="想聊哪些话题" />
          <p className="m-0 text-xs text-gray">点亮的话题，机器人才会去问{elderCall}。</p>
          <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))' }}>
            {TOPICS.map(t => {
              const on = enabledTopics.includes(t)
              return <button key={t} onClick={() => toggleTopic(t)} aria-pressed={on} className="press min-h-10 rounded-full text-sm font-semibold transition-colors"
                style={{ background: on ? '#49583F' : '#FEFCF6', color: on ? '#fff' : '#717465', border: '1px solid #E2DCCE' }}>{t}</button>
            })}
          </div>
        </section>
        <section className="flex flex-col gap-2.5">
          <SectionTitle title="聊天节奏" />
          <Segmented options={['慢一点', '适中', '多聊聊'] as ChatPace[]} value={pace} onChange={setPace} />
          <p className="m-0 text-xs text-gray">{PACE_HINT[pace](elderCall)}</p>
          <button onClick={() => push({ name: 'deviceSettings' })} className="press text-left"><Card pad={14}><div className="flex items-center justify-between text-[15px] font-semibold text-ink">每天 {shortTime(device.askTime)} 提问<ChevronRight size={18} className="text-gray" /></div></Card></button>
        </section>
        <section className="flex flex-col gap-2.5">
          <SectionTitle title="接下来会问" trailing={`${questions.length} 个`} />
          <button onClick={() => push({ name: 'queue' })} className="press text-left"><Card pad={14}><div className="flex items-center justify-between text-[15px] font-semibold text-ink">查看和调整问题<ChevronRight size={18} className="text-gray" /></div></Card></button>
          <PrimaryButton fill="#BD6C52" onClick={() => openOverlay({ kind: 'ask' })}>＋ 添加新问题</PrimaryButton>
        </section>
        <p className="m-0 flex items-start gap-2 text-xs text-gray"><Hand size={14} className="shrink-0 mt-px" />{elderCall}随时可以对机器人说“先不聊了”，这个决定优先于所有设置。</p>
      </div></div>
    </NavPage>
  )
}

// ------------------------------------------------------------------ 机器人设置
function DeviceSettingsPage() {
  const { device, patchDeviceSettings: set, questions, push, elderCall } = useStore()
  return (
    <NavPage title="机器人设置" onBack={back}>
      <div className="absolute inset-0 scroll-y no-scrollbar"><div className="px-5 pt-1 flex flex-col gap-5" style={tabPad}>
        <FormSection header="状态">
          <FormRow><span>设备</span><span className="text-gray">{device.name}</span></FormRow>
          <FormRow><span>位置</span><span className="text-gray">{device.room}</span></FormRow>
          <FormRow><span>今天对话</span><span className="text-gray">{device.talkedTodayMinutes} 分钟</span></FormRow>
        </FormSection>
        <FormSection header="主动提问" footer="建议每天一次、每次不超过 15 分钟，避免老人疲劳。">
          <FormRow><span>每天提问时间</span><TimeField label="每天提问时间" value={device.askTime} onChange={v => v && set({ askTime: v })} /></FormRow>
          <FormRow><span>每次最多 {device.sessionMinutes} 分钟</span>
            <span className="flex items-center rounded-lg bg-black/[.06]">
              <button aria-label="减少" onClick={() => set({ sessionMinutes: Math.max(5, device.sessionMinutes - 5) })} className="w-11 h-8 text-xl">−</button>
              <span className="w-px h-4 bg-black/20" />
              <button aria-label="增加" onClick={() => set({ sessionMinutes: Math.min(30, device.sessionMinutes + 5) })} className="w-11 h-8 text-xl">+</button>
            </span></FormRow>
        </FormSection>
        <FormSection header="免打扰">
          <FormRow><span>午休免打扰</span><Switch on={device.dndEnabled} onChange={v => set({ dndEnabled: v })} label="午休免打扰" /></FormRow>
          {device.dndEnabled && <>
            <FormRow><span>开始</span><TimeField label="免打扰开始" value={device.dndStart} onChange={v => v && set({ dndStart: v })} /></FormRow>
            <FormRow><span>结束</span><TimeField label="免打扰结束" value={device.dndEnd} onChange={v => v && set({ dndEnd: v })} /></FormRow>
          </>}
        </FormSection>
        <FormSection header="音量">
          <FormRow><Volume1 size={18} className="text-gray" /><input type="range" min={0} max={1} step={0.01} value={device.volume} onChange={e => set({ volume: +e.target.value })} aria-label="音量" /><Volume2 size={18} className="text-gray" /></FormRow>
        </FormSection>
        <FormSection header="提问队列">
          <button onClick={() => push({ name: 'queue' })} className="w-full"><FormRow><span>查看接下来要问的 {questions.length} 个问题</span><ChevronRight size={18} className="text-gray" /></FormRow></button>
        </FormSection>
        <p className="m-0 text-xs text-gray">{elderCall}随时可以让机器人暂停，这个决定优先于以上所有设置。</p>
      </div></div>
    </NavPage>
  )
}

// ------------------------------------------------------------------ 提问队列
function QueuePage() {
  const { questions, removeQuestion, moveQuestion, elderCall } = useStore()
  const [editing, setEditing] = useState(false)
  useEffect(() => { if (questions.length === 0) setEditing(false) }, [questions.length])
  return (
    <NavPage title="提问队列" onBack={back} trailing={<button onClick={() => setEditing(e => !e)} className="text-base font-semibold text-olive h-8 px-2">{editing ? '完成' : '编辑'}</button>}>
      <div className="absolute inset-0 scroll-y no-scrollbar"><div className="px-5 pt-1 flex flex-col gap-2" style={tabPad}>
        {questions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-gray"><MessageSquareText size={44} strokeWidth={1.3} /><div className="text-lg font-semibold text-ink">队列是空的</div><div className="text-sm">回到上一页给{elderCall}出个题。</div></div>
        ) : (
          <div className="rounded-xl bg-white overflow-hidden px-4">
            {questions.map((q, i) => (
              <div key={q.id} className="anim-row flex items-center gap-3 py-3" style={{ borderBottom: i < questions.length - 1 ? '1px solid rgba(60,60,67,.12)' : 'none' }}>
                {editing && <button onClick={() => removeQuestion(q.id)} aria-label="删除" className="shrink-0 w-6 h-6 rounded-full bg-[#d1352b] text-white flex items-center justify-center"><span className="block w-2.5 h-[2px] bg-white" /></button>}
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <span className="text-[15px] text-ink leading-snug">{q.text}</span>
                  <span className="text-xs" style={{ color: q.source === '核对追问' ? '#BD6C52' : '#717465' }}>{[q.source, q.topic].filter(Boolean).join(' · ')}</span>
                </div>
                {editing && <div className="shrink-0 flex flex-col text-gray">
                  <button onClick={() => moveQuestion(q.id, -1)} disabled={i === 0} aria-label="上移" className="p-1 disabled:opacity-30"><ArrowUp size={16} /></button>
                  <button onClick={() => moveQuestion(q.id, 1)} disabled={i === questions.length - 1} aria-label="下移" className="p-1 disabled:opacity-30"><ArrowDown size={16} /></button>
                </div>}
              </div>
            ))}
          </div>
        )}
        <p className="m-0 px-4 pt-1.5 text-[13px] text-gray">机器人会按顺序提问。核对时交给机器人的追问会排在最前面。</p>
      </div></div>
    </NavPage>
  )
}

