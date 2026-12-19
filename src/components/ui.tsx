import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ChevronLeft, Check } from 'lucide-react'
import { cn } from '../lib/format'
import { STATUS_LABEL, topicNumber, type Member, type StoryStatus, type Topic } from '../data/types'

export const TOPIC_TINT: Record<Topic, string> = {
  童年经历: '#D0DAC4', 家庭与亲人: '#E8DCC8', 教育经历: '#E6DCCB', 职业生涯: '#EDBFA4',
  爱情与婚姻: '#CBDAE0', 人生感悟: '#EAD5B0', 旅行经历: '#EFC2A6',
}

/** plus.circle.fill */
export const PlusCircle = ({ size = 22, color = '#BD6C52' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="12" fill={color} /><path d="M12 6.5v11M6.5 12h11" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" /></svg>
)
export const XMark = ({ size = 11, color = 'currentColor' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke={color} strokeWidth="1.9" strokeLinecap="round" /></svg>
)
/** person.wave.2 */
export const PersonWave = ({ size = 24, fill = false }: { size?: number; fill?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
    <circle cx="9" cy="8" r="3.4" fill={fill ? 'currentColor' : 'none'} />
    <path d="M2.8 20c.4-3.4 3-5.3 6.2-5.3s5.8 1.9 6.2 5.3z" fill={fill ? 'currentColor' : 'none'} strokeLinejoin="round" />
    <path d="M16.3 6.3a3.8 3.8 0 0 1 0 5.4M18.9 4a7 7 0 0 1 0 10" />
  </svg>
)
/** square.stack 的 “记忆罐” 形状 */
export const StackIcon = ({ size = 24, fill = false }: { size?: number; fill?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M8 3.2h8M7 6h10" />
    <rect x="5" y="8.6" width="14" height="12.2" rx="3.2" fill={fill ? 'currentColor' : 'none'} />
  </svg>
)

export const Spinner = ({ size = 20 }: { size?: number }) => (
  <svg className="spin" width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="加载中">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".2" strokeWidth="3" /><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
)

export const Card = ({ children, className, style, pad = 16, radius = 16, fill = '#FEFCF6', stroke = true, onClick }: {
  children: ReactNode; className?: string; style?: CSSProperties; pad?: number; radius?: number; fill?: string; stroke?: boolean; onClick?: () => void
}) => (
  <div onClick={onClick} className={cn('w-full text-left', className)}
    style={{ padding: pad, borderRadius: radius, background: fill, border: `1px solid ${stroke ? '#E2DCCE' : 'transparent'}`, ...style }}>
    {children}
  </div>
)

export const PrimaryButton = ({ children, onClick, disabled, fill = '#49583F', color = '#fff', className }: {
  children: ReactNode; onClick?: () => void; disabled?: boolean; fill?: string; color?: string; className?: string
}) => (
  <button onClick={onClick} disabled={disabled} className={cn('press w-full min-h-12 rounded-[14px] text-[15px] font-bold flex items-center justify-center', className)}
    style={{ background: fill, color, opacity: disabled ? 0.45 : undefined }}>{children}</button>
)

export const SecondaryButton = ({ children, onClick, disabled, tint = '#BD6C52', className, full }: {
  children: ReactNode; onClick?: () => void; disabled?: boolean; tint?: string; className?: string; full?: boolean
}) => (
  <button onClick={onClick} disabled={disabled} className={cn('press min-h-11 px-4 rounded-xl text-sm font-semibold bg-card flex items-center justify-center gap-1.5', full && 'w-full', className)}
    style={{ color: tint, border: `1px solid ${tint}`, opacity: disabled ? 0.45 : undefined }}>{children}</button>
)

export const SectionTitle = ({ title, trailing }: { title: string; trailing?: string }) => (
  <div className="flex items-center justify-between">
    <h2 className="m-0 text-[19px] font-medium text-ink">{title}</h2>
    {trailing && <span className="text-[13px] font-bold text-clay">{trailing}</span>}
  </div>
)

export const PageHeader = ({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle: string }) => (
  <div className="flex flex-col gap-1.5">
    {eyebrow && <div className="text-xs font-bold text-clay">{eyebrow}</div>}
    <h1 className="m-0 text-[30px] font-medium text-ink leading-tight">{title}</h1>
    <p className="m-0 text-sm text-gray">{subtitle}</p>
  </div>
)

export const Avatar = ({ text, size = 44, fill = '#D0DAC4' }: { text: string; size?: number; fill?: string }) => (
  <div className="rounded-full flex items-center justify-center font-bold text-olive shrink-0" style={{ width: size, height: size, background: fill, fontSize: size * 0.36 }}>{text}</div>
)

export const MemberAvatar = ({ member, size = 44 }: { member: Member; size?: number }) => {
  const st = member.role === '故事讲述者' ? { fill: '#BD6C52', text: '#fff', badge: '' }
    : member.role === '管理员' ? { fill: '#49583F', text: '#fff', badge: '' }
      : { fill: '#CADBE4', text: '#3E5866', badge: '' }
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="rounded-full flex items-center justify-center font-serif font-bold w-full h-full" style={{ background: st.fill, color: st.text, fontSize: size * 0.4 }}>{member.name.slice(-1)}</div>
      {st.badge && <div className="absolute -right-[3px] -bottom-[3px] rounded-full bg-peach flex items-center justify-center text-olive font-bold"
        style={{ width: size * 0.38, height: size * 0.38, fontSize: size * 0.2, border: '2px solid #FEFCF6' }}>{st.badge}</div>}
    </div>
  )
}

export const StatusPill = ({ status }: { status: StoryStatus }) => (
  <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full" style={{ color: status === 'confirmed' ? '#49583F' : '#BD6C52', background: status === 'confirmed' ? '#D0DAC4' : '#F0DBBF' }}>
    {STATUS_LABEL[status]}
  </span>
)

export const StoryArt = ({ topic, size = 84 }: { topic: Topic; size?: number }) => (
  <div className="relative shrink-0 overflow-hidden" style={{ width: size, height: size, borderRadius: 12, background: TOPIC_TINT[topic] }} aria-hidden>
    <div className="absolute rounded-full" style={{ width: size * 0.28, height: size * 0.28, background: '#F5D9A4', left: size * 0.5 - size * 0.14 + size * 0.12, top: size * 0.22 }} />
    <div className="absolute left-0 right-0 bottom-0" style={{ height: size * 0.34, background: '#8F9A74' }} />
  </div>
)

export const ProgressRing = ({ number, done, total }: { number: number; done: number; total: number }) => {
  const f = total === 0 ? 0 : done / total
  const r = 17, c = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: 38, height: 38 }} role="img" aria-label={total === 0 ? '还没有故事' : `已核对 ${done} 个，共 ${total} 个`}>
      <svg width="38" height="38" viewBox="0 0 38 38" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="19" cy="19" r={r} fill="none" stroke={total === 0 ? '#E2DCCE' : '#F0DBBF'} strokeWidth="4" />
        <circle cx="19" cy="19" r={r} fill="none" stroke="#49583F" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - f)} style={{ transition: 'stroke-dashoffset .5s ease' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold tabular-nums" style={{ color: total === 0 ? '#717465' : '#49583F' }}>
        {total > 0 && done === total ? <Check size={14} strokeWidth={3} /> : String(number).padStart(2, '0')}
      </div>
    </div>
  )
}

export const LinearProgress = ({ value, total }: { value: number; total: number }) => (
  <div className="h-1 rounded-full bg-black/10 overflow-hidden" role="progressbar" aria-valuenow={value} aria-valuemax={total}>
    <div className="h-full rounded-full bg-olive" style={{ width: `${total ? (value / total) * 100 : 0}%`, transition: 'width .5s ease' }} />
  </div>
)

export const Segmented = <T extends string>({ options, value, onChange }: { options: T[]; value: T; onChange: (v: T) => void }) => (
  <div className="flex p-0.5 rounded-[9px] bg-black/[.06]" role="tablist">
    {options.map(o => (
      <button key={o} role="tab" aria-selected={o === value} onClick={() => onChange(o)}
        className="flex-1 h-8 rounded-[7px] text-[13px] font-semibold transition-all"
        style={{ background: o === value ? '#fff' : 'transparent', boxShadow: o === value ? '0 1px 3px rgba(0,0,0,.14)' : 'none' }}>{o}</button>
    ))}
  </div>
)

export const Switch = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
  <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
    className="relative shrink-0 rounded-full transition-colors" style={{ width: 51, height: 31, background: on ? '#49583F' : '#78788029' }}>
    <span className="absolute top-0.5 rounded-full bg-white transition-all" style={{ width: 27, height: 27, left: on ? 22 : 2, boxShadow: '0 2px 4px rgba(0,0,0,.25)' }} />
  </button>
)

export const Divider = ({ inset = 0 }: { inset?: number }) => <div style={{ height: 1, background: 'rgba(60,60,67,.14)', marginLeft: inset }} />

/** iOS 分组表单：浅底白卡 */
export const FormSection = ({ header, footer, children }: { header?: string; footer?: ReactNode; children: ReactNode }) => (
  <section>
    {header && <div className="px-4 pb-1.5 text-[13px] uppercase text-gray">{header}</div>}
    <div className="rounded-xl bg-white overflow-hidden px-4">{children}</div>
    {footer && <div className="px-4 pt-1.5 text-[13px] text-gray leading-snug">{footer}</div>}
  </section>
)
export const FormRow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn('min-h-11 py-2 flex items-center justify-between gap-3 border-b border-black/[.08] last:border-b-0', className)}>{children}</div>
)

/** 时间输入：用系统时间选择器 */
export const TimeField = ({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) => (
  <input type="time" aria-label={label} value={value} onChange={e => onChange(e.target.value)}
    className="rounded-lg bg-black/[.06] px-2.5 py-1.5 text-[15px]" />
)

export const NavPage = ({ title, onBack, children, trailing, bottomBar }: {
  title: string; onBack: () => void; children: ReactNode; trailing?: ReactNode; bottomBar?: ReactNode
}) => (
  <div className="absolute inset-0 bg-bg flex flex-col">
    <div className="relative shrink-0 flex items-center justify-center" style={{ height: 56, marginTop: 'max(var(--safe-top), 8px)' }}>
      <button onClick={onBack} aria-label="返回" className="press absolute left-3.5 top-1.5 w-11 h-11 rounded-full flex items-center justify-center bg-white/80"
        style={{ boxShadow: '0 2px 10px rgba(0,0,0,.1)', backdropFilter: 'blur(10px)' }}><ChevronLeft size={24} strokeWidth={2.4} /></button>
      <h1 className="m-0 text-[17px] font-semibold">{title}</h1>
      {trailing && <div className="absolute right-4 top-3">{trailing}</div>}
    </div>
    <div className="flex-1 min-h-0 relative">{children}</div>
    {bottomBar}
  </div>
)

/** 底部弹层：支持向下收起动画 */
export const Sheet = ({ title, onClose, left, right, children, tall = false }: {
  title: string; onClose: () => void; left?: ReactNode; right?: (close: () => void) => ReactNode; children: (close: () => void) => ReactNode; tall?: boolean
}) => {
  const [closing, setClosing] = useState(false)
  const close = () => { if (closing) return; setClosing(true); setTimeout(onClose, 240) }
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.focus() }, [])
  return (
    <div className="absolute inset-0 z-40">
      <div className={cn('absolute inset-0 bg-black/30', closing ? 'anim-fade-out' : 'anim-fade')} onClick={close} />
      <div ref={ref} tabIndex={-1} role="dialog" aria-label={title}
        className={cn('absolute left-0 right-0 bottom-0 bg-bg flex flex-col outline-none', closing ? 'anim-sheet-out' : 'anim-sheet')}
        style={{ height: tall ? '94%' : '62%', borderRadius: '28px 28px 0 0', boxShadow: '0 -8px 40px rgba(0,0,0,.18)' }}>
        <div className="relative shrink-0 flex items-center justify-center h-14">
          <div className="absolute left-4 top-2.5">{left ?? <button onClick={close} className="press h-10 px-4 rounded-full bg-white/80 text-[16px]" style={{ boxShadow: '0 1px 8px rgba(0,0,0,.1)' }}>取消</button>}</div>
          <h2 className="m-0 text-[17px] font-semibold">{title}</h2>
          <div className="absolute right-4 top-2.5">{right?.(close)}</div>
        </div>
        <div className="flex-1 min-h-0 flex flex-col">{children(close)}</div>
      </div>
    </div>
  )
}

export const Toast = ({ text }: { text: string | null }) =>
  text ? <div className="absolute left-0 right-0 z-[60] flex justify-center pointer-events-none" style={{ bottom: 'calc(var(--tab-h) + 24px)' }}>
    <div className="anim-toast px-4 py-2.5 rounded-full text-sm font-medium text-white" style={{ background: 'rgba(43,50,40,.88)' }} role="status">{text}</div>
  </div> : null

export { topicNumber }

/** 卡通头像：爷爷（鸭舌帽 + 圆眼镜）、奶奶（发髻）、Family C 的老人（白发 + 方眼镜） */
export type CartoonKind = 'grandpa' | 'grandma' | 'elder'
const SKIN = '#F4D4B4'
export const CartoonAvatar = ({ kind, size = 44 }: { kind: CartoonKind; size?: number }) => {
  const bg = { grandpa: '#CFE0D2', grandma: '#F3D9CF', elder: '#D3DDEA' }[kind]
  const shirt = { grandpa: '#7C8B5C', grandma: '#C8745A', elder: '#5E7DA3' }[kind]
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="shrink-0 rounded-full" role="img" aria-hidden>
      <circle cx="50" cy="50" r="50" fill={bg} />
      <path d="M14 100 Q50 64 86 100 Z" fill={shirt} />
      {kind === 'grandma' && <><circle cx="50" cy="15" r="10" fill="#C9C6C2" /><ellipse cx="50" cy="44" rx="29" ry="30" fill="#D8D5D1" /></>}
      {kind === 'elder' && <ellipse cx="50" cy="48" rx="28" ry="28" fill="#EFEDEA" />}
      {kind === 'grandpa' && <ellipse cx="50" cy="52" rx="27" ry="24" fill="#EFEDEA" />}
      <rect x="44" y="68" width="12" height="12" rx="4" fill={SKIN} />
      <ellipse cx="50" cy="52" rx="22" ry="25" fill={SKIN} />
      <ellipse cx="28" cy="53" rx="4" ry="6" fill={SKIN} /><ellipse cx="72" cy="53" rx="4" ry="6" fill={SKIN} />
      {kind === 'grandma' && <path d="M27 46 Q30 22 50 22 Q70 22 73 46 Q62 34 50 34 Q38 34 27 46Z" fill="#D8D5D1" />}
      {kind === 'elder' && <path d="M30 40 Q50 20 70 40 Q50 30 30 40Z" fill="#EFEDEA" />}
      {kind === 'grandpa' && <><path d="M26 42 Q50 8 74 42 Z" fill="#D9BE95" /><ellipse cx="50" cy="42" rx="28" ry="5" fill="#C6A878" /></>}
      <circle cx="41" cy="53" r="2.6" fill="#3a2c22" /><circle cx="59" cy="53" r="2.6" fill="#3a2c22" />
      <circle cx="35" cy="62" r="4" fill="#F0A58E" opacity=".55" /><circle cx="65" cy="62" r="4" fill="#F0A58E" opacity=".55" />
      <path d="M42 64 Q50 72 58 64" stroke="#8a4b3a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {kind !== 'grandma' && <path d="M43 61 Q50 57 57 61" stroke="#EFEDEA" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
      {kind === 'grandpa' && <g stroke="#5b4a3a" strokeWidth="2" fill="none"><circle cx="41" cy="53" r="7" /><circle cx="59" cy="53" r="7" /><path d="M48 52 H52" /></g>}
      {kind === 'elder' && <g stroke="#3b4a5e" strokeWidth="2" fill="none"><rect x="33" y="47" width="15" height="11" rx="3" /><rect x="52" y="47" width="15" height="11" rx="3" /><path d="M48 52 H52" /></g>}
    </svg>
  )
}
