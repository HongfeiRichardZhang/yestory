import { useEffect, useRef, useState } from 'react'
import { BookOpen, Heart, House } from 'lucide-react'
import { consumeIgnoredPop, useStore, type Route, type Tab } from './store'
import { PersonWave, StackIcon, Toast } from './components/ui'
import { cn } from './lib/format'
import HomeScreen from './screens/Home'
import LibraryScreen from './screens/Library'
import AvatarScreen from './screens/Avatar'
import MemoirScreen from './screens/Memoir'
import FamilyScreen from './screens/Family'
import { RouteView } from './screens/routes'
import { Overlays } from './screens/overlays'

const TABS: { id: Tab; label: string; icon: (a: boolean) => React.ReactNode }[] = [
  { id: 'home', label: '总览', icon: a => <House size={24} strokeWidth={1.8} fill={a ? 'currentColor' : 'none'} /> },
  { id: 'library', label: '记忆库', icon: a => <StackIcon fill={a} /> },
  { id: 'avatar', label: '数字人', icon: a => <PersonWave fill={a} /> },
  { id: 'memoir', label: '回忆录', icon: a => <BookOpen size={24} strokeWidth={1.8} fill={a ? 'currentColor' : 'none'} /> },
  { id: 'family', label: '家庭', icon: a => <Heart size={24} strokeWidth={1.8} fill={a ? 'currentColor' : 'none'} /> },
]

function TabBar() {
  const tab = useStore(s => s.tab)
  const setTab = useStore(s => s.setTab)
  // 阅读书籍时收起标签栏，整页都留给书
  const reading = useStore(s => s.stacks[s.tab].some(r => r.name === 'book'))
  return (
    <nav aria-label="主导航" aria-hidden={reading} className="absolute z-30 left-5 right-5 rounded-full flex items-center p-1.5"
      style={{ transform: reading ? 'translateY(160%)' : 'none', opacity: reading ? 0 : 1, pointerEvents: reading ? 'none' : 'auto', transition: 'transform .3s ease, opacity .25s ease', bottom: 'max(var(--safe-bottom), 14px)', height: 64, background: 'rgba(254,252,246,.82)', backdropFilter: 'blur(22px) saturate(1.6)', WebkitBackdropFilter: 'blur(22px) saturate(1.6)', boxShadow: '0 8px 30px rgba(60,50,30,.16), inset 0 0 0 1px rgba(255,255,255,.6)' }}>
      {TABS.map(t => {
        const active = tab === t.id
        return (
          <button key={t.id} onClick={() => setTab(t.id)} aria-current={active ? 'page' : undefined}
            className={cn('press flex-1 h-full rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors', active ? 'text-olive' : 'text-ink')}
            style={{ background: active ? 'rgba(73,88,63,.10)' : 'transparent' }}>
            {t.icon(active)}
            <span className="text-[10px] font-medium leading-none">{t.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

/** 每个标签页自带一个导航栈：推入时从右滑入，返回时向右滑出 */
function TabStack({ tab, children }: { tab: Tab; children: React.ReactNode }) {
  const stack = useStore(s => s.stacks[tab])
  const active = useStore(s => s.tab === tab)
  const prev = useRef<Route[]>(stack)
  const [ghost, setGhost] = useState<Route | null>(null)
  useEffect(() => {
    if (stack.length < prev.current.length) {
      setGhost(prev.current[prev.current.length - 1])
      const t = setTimeout(() => setGhost(null), 260)
      prev.current = stack
      return () => clearTimeout(t)
    }
    prev.current = stack
  }, [stack])
  return (
    <div className="absolute inset-0" style={{ display: active ? 'block' : 'none' }}>
      <div className="absolute inset-0">{children}</div>
      {stack.map((r, i) => (
        <div key={i} className="absolute inset-0 anim-push" style={{ zIndex: 10 + i, boxShadow: '-6px 0 24px rgba(0,0,0,.08)' }}>
          <RouteView route={r} />
        </div>
      ))}
      {ghost && <div className="absolute inset-0 anim-pop" style={{ zIndex: 9 + stack.length, pointerEvents: 'none' }}><RouteView route={ghost} /></div>}
    </div>
  )
}

export default function App() {
  const toast = useStore(s => s.toast)

  // 手机的返回键 / 浏览器后退：先关弹层，再退一层页面
  useEffect(() => {
    const onPop = () => {
      if (consumeIgnoredPop()) return
      const s = useStore.getState()
      if (s.overlay) s.closeOverlay(true)
      else if (s.stacks[s.tab].length) s.pop()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  return (
    <div className="device">
      <TabStack tab="home"><HomeScreen /></TabStack>
      <TabStack tab="library"><LibraryScreen /></TabStack>
      <TabStack tab="avatar"><AvatarScreen /></TabStack>
      <TabStack tab="memoir"><MemoirScreen /></TabStack>
      <TabStack tab="family"><FamilyScreen /></TabStack>
      <TabBar />
      <Overlays />
      <Toast text={toast} />
    </div>
  )
}
