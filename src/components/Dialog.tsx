import type { ReactNode } from 'react'

export interface DialogButton { label: string; onClick: () => void; role?: 'cancel' | 'destructive' | 'default' }

/** 居中提示框（对应 iOS alert） */
export const Dialog = ({ title, message, buttons, children }: { title: string; message?: string; buttons: DialogButton[]; children?: ReactNode }) => (
  <div className="absolute inset-0 z-50 flex items-center justify-center p-8 anim-fade" role="alertdialog" aria-label={title}>
    <div className="absolute inset-0 bg-black/35" />
    <div className="relative w-full max-w-[290px] rounded-[20px] overflow-hidden text-center" style={{ background: 'rgba(254,252,246,.97)', boxShadow: '0 12px 40px rgba(0,0,0,.25)' }}>
      <div className="px-5 pt-5 pb-4">
        <div className="text-[17px] font-semibold text-ink">{title}</div>
        {message && <div className="mt-1.5 text-[13px] text-gray leading-snug">{message}</div>}
        {children}
      </div>
      <div className={buttons.length > 2 ? '' : 'flex'} style={{ borderTop: '1px solid rgba(60,60,67,.18)' }}>
        {buttons.map((b, i) => (
          <button key={b.label} onClick={b.onClick} className="press flex-1 w-full h-11 text-[17px]"
            style={{ color: b.role === 'destructive' ? '#d1352b' : '#49583F', fontWeight: b.role === 'cancel' ? 400 : 600, borderLeft: i > 0 && buttons.length <= 2 ? '1px solid rgba(60,60,67,.18)' : 'none', borderTop: i > 0 && buttons.length > 2 ? '1px solid rgba(60,60,67,.18)' : 'none' }}>
            {b.label}
          </button>
        ))}
      </div>
    </div>
  </div>
)

/** 长按弹出的小菜单（对应 iOS contextMenu） */
export const ActionMenu = ({ items, onClose }: { items: { label: string; destructive?: boolean; onClick: () => void }[]; onClose: () => void }) => (
  <div className="absolute inset-0 z-50 flex items-end justify-center p-4 anim-fade" onClick={onClose}>
    <div className="absolute inset-0 bg-black/25" />
    <div className="relative w-full max-w-[340px] mb-24 rounded-2xl overflow-hidden" style={{ background: 'rgba(254,252,246,.98)', boxShadow: '0 12px 40px rgba(0,0,0,.25)' }} role="menu">
      {items.map((it, i) => (
        <button key={it.label} role="menuitem" onClick={() => { it.onClick(); onClose() }} className="press w-full h-12 text-base px-4 text-left"
          style={{ color: it.destructive ? '#d1352b' : '#2B3228', borderTop: i ? '1px solid rgba(60,60,67,.14)' : 'none' }}>{it.label}</button>
      ))}
    </div>
  </div>
)
