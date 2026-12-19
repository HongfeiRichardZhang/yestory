import { useRef } from 'react'

/** 长按（触屏 500ms）或右键 / 双击（电脑）触发 */
export const useLongPress = (cb: () => void, ms = 500) => {
  const t = useRef<ReturnType<typeof setTimeout>>(undefined)
  const clear = () => clearTimeout(t.current)
  return {
    onTouchStart: () => { t.current = setTimeout(cb, ms) },
    onTouchEnd: clear, onTouchMove: clear, onTouchCancel: clear,
    onContextMenu: (e: React.MouseEvent) => { e.preventDefault(); cb() },
    onDoubleClick: cb,
  }
}
