import { ChevronRight, MessageSquareText, Plus } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, Divider, MemberAvatar, PageHeader, SecondaryButton, SectionTitle } from '../components/ui'
import { useStore } from '../store'
import { formatDay } from '../lib/format'
import { CircleCheck, Circle } from 'lucide-react'

export default function FamilyScreen() {
  const { members, devices, consents, elderCall, push, openOverlay } = useStore()
  const online = devices.filter(d => d.online).length
  return (
    <Screen className="flex flex-col gap-5">
      <div className="pt-2"><PageHeader eyebrow="家人和故事都在这里" title="家庭成员" subtitle="管理家人和机器人。" /></div>

      <section className="flex flex-col gap-2.5">
        <SectionTitle title="成员列表" />
        <Card pad={14}>
          {members.map((m, i) => (
            <div key={m.id} className="anim-row">
              <div className="flex items-center gap-3.5 py-2.5">
                <MemberAvatar member={m} />
                <div className="flex flex-col gap-[3px]"><span className="text-[15px] font-bold text-ink">{m.name}</span><span className="text-xs text-gray">{m.relation} · {m.role}</span></div>
              </div>
              {i < members.length - 1 && <Divider inset={58} />}
            </div>
          ))}
        </Card>
        <SecondaryButton tint="#49583F" full onClick={() => openOverlay({ kind: 'invite' })}><Plus size={16} />邀请家人加入</SecondaryButton>
      </section>

      <section className="flex flex-col gap-2.5">
        <SectionTitle title="机器人" />
        <Card pad={14}>
          <button onClick={() => push({ name: 'devices' })} className="w-full flex items-center gap-3 py-2.5 text-left">
            <span className="w-[22px] flex justify-center"><span className="w-[9px] h-[9px] rounded-full" style={{ background: online > 0 ? '#599461' : '#717465' }} /></span>
            <div className="flex-1 flex flex-col gap-[3px]"><span className="text-[15px] font-bold text-ink">机器人状态</span><span className="text-xs text-gray">{online > 0 ? '在线' : '离线'}</span></div>
            <ChevronRight size={18} className="text-gray" />
          </button>
          <Divider />
          <button onClick={() => push({ name: 'aiStudio' })} className="w-full flex items-center gap-3 py-2.5 text-left">
            <MessageSquareText size={20} className="w-[22px] text-olive" />
            <div className="flex-1 flex flex-col gap-[3px]"><span className="text-[15px] font-bold text-ink">机器人怎么问{elderCall}</span><span className="text-xs text-gray">话题、节奏、接下来的问题</span></div>
            <ChevronRight size={18} className="text-gray" />
          </button>
        </Card>
      </section>

      <section className="flex flex-col gap-2.5">
        <SectionTitle title={`${elderCall}的授权记录`} />
        <Card>
          <div className="flex flex-col gap-3">
            {consents.map(c => (
              <div key={c.id} className="flex items-start gap-3">
                {c.granted ? <CircleCheck size={20} className="shrink-0 text-olive" fill="#49583F" stroke="#FEFCF6" /> : <Circle size={20} className="shrink-0 text-gray" />}
                <div className="flex flex-col gap-[3px]">
                  <span className="text-[15px] font-semibold text-ink">{c.item}</span>
                  <span className="text-xs text-gray">{c.detail}</span>
                  <span className="text-xs" style={{ color: c.granted ? '#49583F' : '#BD6C52' }}>{c.granted ? `${elderCall}已在设备上语音确认 · ${c.date ? formatDay(c.date) : ''}` : '未授权'}</span>
                </div>
              </div>
            ))}
            <p className="m-0 text-xs text-gray">授权只能由{elderCall}本人在机器人上确认；撤回授权后会停止录音。</p>
          </div>
        </Card>
      </section>
    </Screen>
  )
}
