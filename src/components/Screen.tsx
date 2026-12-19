import type { ReactNode } from 'react'
import { cn } from '../lib/format'

/** 标签页根页面：可滚动，顶部避开刘海，底部给悬浮标签栏留空 */
export const Screen = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className="absolute inset-0 scroll-y no-scrollbar bg-bg">
    <div className={cn('px-5', className)} style={{ paddingTop: 'max(var(--safe-top), 14px)', paddingBottom: 'calc(var(--tab-h) + max(var(--safe-bottom), 14px) + 24px)' }}>
      {children}
    </div>
  </div>
)
