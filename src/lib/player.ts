import { create } from 'zustand'
import type { Story } from '../data/types'

interface PlayerState {
  currentId: string | null
  playing: boolean
  progress: number
  /** 原声正在加载，还不能播放 */
  loading: boolean
  failed: boolean
  toggle: (story: Story, onDuration?: (id: string, seconds: number) => void) => void
  seek: (story: Story, fraction: number, onDuration?: (id: string, seconds: number) => void) => void
  stop: () => void
}

let audio: HTMLAudioElement | null = null
let utter: SpeechSynthesisUtterance | null = null
let pendingSeek: number | null = null

const ensureAudio = () => {
  if (!audio) { audio = new Audio(); audio.preload = 'auto'; (audio as HTMLAudioElement & { playsInline?: boolean }).playsInline = true }
  return audio
}

export const usePlayer = create<PlayerState>((set, get) => {
  const bind = (a: HTMLAudioElement, story: Story, onDuration?: (id: string, s: number) => void) => {
    a.onloadedmetadata = () => {
      if (isFinite(a.duration) && a.duration > 0) onDuration?.(story.id, Math.round(a.duration))
      if (pendingSeek != null) { a.currentTime = pendingSeek * a.duration; pendingSeek = null }
    }
    a.ontimeupdate = () => { if (a.duration > 0) set({ progress: Math.min(a.currentTime / a.duration, 1) }) }
    a.onended = () => set({ playing: false, progress: 0, currentId: null })
    a.onpause = () => { if (!a.ended) set({ playing: false }) }
    a.onplay = () => set({ playing: true })
    a.onwaiting = () => set({ loading: true })
    a.onplaying = () => set({ loading: false, failed: false, playing: true })
    a.oncanplay = () => set({ loading: false })
    a.onerror = () => set({ playing: false, loading: false, failed: true })
  }

  const speak = (story: Story, from: number) => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const chars = Array.from(story.original)
    const text = chars.slice(Math.min(Math.floor(chars.length * from), Math.max(chars.length - 1, 0))).join('')
    utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'zh-CN'; utter.rate = 0.9; utter.pitch = 0.85
    utter.onboundary = e => set({ progress: Math.min(from + (1 - from) * ((e.charIndex + 1) / Math.max(text.length, 1)), 1) })
    utter.onend = () => set({ playing: false, progress: 0, currentId: null })
    window.speechSynthesis.speak(utter)
  }

  const start = (story: Story, from: number, onDuration?: (id: string, s: number) => void) => {
    get().stop()
    set({ currentId: story.id, progress: from, playing: true, loading: !!story.audio, failed: false })
    if (story.audio) {
      const a = ensureAudio()
      bind(a, story, onDuration)
      pendingSeek = from > 0 ? from : null
      a.src = story.audio
      a.play().catch(() => set({ playing: false }))
    } else speak(story, from)
  }

  return {
    currentId: null, playing: false, progress: 0, loading: false, failed: false,
    toggle: (story, onDuration) => {
      const { currentId, playing } = get()
      if (currentId === story.id) {
        if (story.audio && audio) { if (playing) audio.pause(); else void audio.play(); return }
        if ('speechSynthesis' in window) {
          if (playing) { window.speechSynthesis.pause(); set({ playing: false }) } else { window.speechSynthesis.resume(); set({ playing: true }) }
        }
        return
      }
      start(story, 0, onDuration)
    },
    seek: (story, f, onDuration) => {
      const frac = Math.min(Math.max(f, 0), 1)
      if (get().currentId === story.id && story.audio && audio && audio.duration > 0) {
        audio.currentTime = frac * audio.duration
        set({ progress: frac })
        if (audio.paused) void audio.play()
        return
      }
      start(story, frac, onDuration)
    },
    stop: () => {
      if (audio) { audio.pause(); audio.onended = null; audio.onpause = null }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      pendingSeek = null
      set({ currentId: null, playing: false, progress: 0, loading: false, failed: false })
    },
  }
})
