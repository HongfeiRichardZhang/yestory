import { create } from 'zustand'
import { uid } from './data/mock'
import { buildBundle, PROFILES, type Bundle } from './data/profiles'
import {
  SAMPLE_QUESTIONS, sampleFor, TOPICS,
  type ChatPace, type Consent, type Device, type DeviceSettings, type Member, type Question, type Story, type Topic,
} from './data/types'

export type Tab = 'home' | 'library' | 'avatar' | 'memoir' | 'family'

export type Route =
  | { name: 'story'; id: string }
  | { name: 'devices' }
  | { name: 'device'; id: string }
  | { name: 'aiStudio' }
  | { name: 'deviceSettings' }
  | { name: 'queue' }
  | { name: 'book'; id: string }
  | { name: 'graph' }

export type Overlay =
  | { kind: 'ask' }
  | { kind: 'invite' }
  | { kind: 'edit'; storyId: string; segmentId: string; text: string }
  | { kind: 'addDevice' }
  | { kind: 'ebook' }
  | { kind: 'preview' }
  | { kind: 'photo' }
  | { kind: 'profiles' }

export interface Notice { icon: 'wifi-off' | 'battery' | 'pause' | 'question'; text: string; urgent: boolean }

interface State {
  profileId: string; saved: Record<string, Bundle>
  userName: string; elderName: string; elderCall: string; familyName: string
  stories: Story[]; questions: Question[]; members: Member[]; consents: Consent[]
  devices: Device[]; device: DeviceSettings
  enabledTopics: Topic[]; pace: ChatPace; busyDevices: string[]
  tab: Tab
  stacks: Record<Tab, Route[]>
  overlay: Overlay | null
  toast: string | null
  elderPhoto: string | null

  setTab: (t: Tab) => void
  push: (r: Route) => void
  pop: () => void
  openOverlay: (o: Overlay) => void
  closeOverlay: (fromPop?: boolean) => void
  showToast: (t: string) => void
  setElderPhoto: (url: string | null) => void
  switchProfile: (id: string) => void

  setDuration: (id: string, seconds: number) => void
  confirm: (id: string) => void
  reopen: (id: string) => void
  askElder: (storyId: string, segId: string) => void
  updateSegment: (storyId: string, segId: string, text: string) => void
  addPhotos: (storyId: string, urls: string[]) => void
  removePhoto: (storyId: string, index: number) => void
  addQuestion: (text: string, topic: Topic | undefined, source: Question['source']) => void
  removeQuestion: (id: string) => void
  moveQuestion: (id: string, dir: -1 | 1) => void
  invite: (name: string, relation: string) => void
  toggleTopic: (t: Topic) => void
  setPace: (p: ChatPace) => void
  patchDeviceSettings: (p: Partial<DeviceSettings>) => void
  commitVolume: (id: string, v: number) => Promise<string | null>
  reboot: (id: string) => Promise<string | null>
  bindDevice: (code: string, elder: string) => Promise<string | null>
  simulateOffline: (id: string, off: boolean) => void
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
let toastTimer: ReturnType<typeof setTimeout> | undefined
let histOverlay = false
let ignorePop = 0
export const consumeIgnoredPop = () => (ignorePop > 0 ? (ignorePop--, true) : false)

export const useStore = create<State>((set, get) => {
  const logEvent = (id: string, text: string, kind: Device['events'][number]['kind']) =>
    set(s => ({ devices: s.devices.map(d => d.id === id ? { ...d, events: [{ id: uid('e'), date: Date.now(), text, kind }, ...d.events] } : d) }))
  const patchStory = (id: string, f: (s: Story) => Story) =>
    set(s => ({ stories: s.stories.map(x => x.id === id ? f(x) : x) }))

  return {
    profileId: 'chen', saved: {},
    userName: PROFILES[0].userName, elderName: PROFILES[0].elderName, elderCall: PROFILES[0].elderCall, familyName: PROFILES[0].familyName,
    ...buildBundle('chen'),
    enabledTopics: [...TOPICS], pace: '适中', busyDevices: [],
    tab: 'home',
    stacks: { home: [], library: [], avatar: [], memoir: [], family: [] },
    overlay: null, toast: null, elderPhoto: null,

    setTab: t => set(s => (s.tab === t ? { stacks: { ...s.stacks, [t]: [] } } : { tab: t })),
    push: r => { history.pushState({ y: 1 }, ''); set(s => ({ stacks: { ...s.stacks, [s.tab]: [...s.stacks[s.tab], r] } })) },
    pop: () => set(s => ({ stacks: { ...s.stacks, [s.tab]: s.stacks[s.tab].slice(0, -1) } })),
    openOverlay: o => { history.pushState({ y: 2 }, ''); histOverlay = true; set({ overlay: o }) },
    closeOverlay: (fromPop = false) => {
      set({ overlay: null })
      if (histOverlay && !fromPop) { ignorePop++; history.back() }
      histOverlay = false
    },
    showToast: t => {
      set({ toast: t })
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => set({ toast: null }), 1500)
    },
    setElderPhoto: url => set({ elderPhoto: url }),
    switchProfile: id => {
      const s = get(); const meta = PROFILES.find(p => p.id === id)
      if (!meta || id === s.profileId) return
      const cur: Bundle = { stories: s.stories, questions: s.questions, members: s.members, consents: s.consents, devices: s.devices, device: s.device }
      const next = s.saved[id] ?? buildBundle(id)
      set({
        saved: { ...s.saved, [s.profileId]: cur }, profileId: id, ...next,
        userName: meta.userName, elderName: meta.elderName, elderCall: meta.elderCall, familyName: meta.familyName,
        enabledTopics: [...TOPICS], pace: '适中', elderPhoto: null, tab: 'home',
        stacks: { home: [], library: [], avatar: [], memoir: [], family: [] },
      })
      get().showToast(`已切换到${meta.elderName}${meta.elderCall === '爷爷' ? '爷爷' : '奶奶'}的档案`)
    },

    setDuration: (id, seconds) => patchStory(id, s => ({ ...s, duration: seconds })),

    confirm: id => patchStory(id, s => ({ ...s, status: 'confirmed', segments: s.segments.map(g => ({ ...g, flag: null })) })),
    reopen: id => patchStory(id, s => ({ ...s, status: 'pending' })),
    askElder: (storyId, segId) => {
      const story = get().stories.find(s => s.id === storyId)
      const seg = story?.segments.find(g => g.id === segId)
      if (!story || !seg) return
      const doubt = seg.flag ?? ''
      const text = `上次您讲《${story.title}》时提到：${seg.text}${doubt ? `（${doubt}）` : ''}您再想想？`
      set(s => ({ questions: [{ id: uid('q'), text, topic: story.topic, source: '核对追问' as const }, ...s.questions] }))
      patchStory(storyId, st => ({
        ...st, status: 'waitingElder',
        segments: st.segments.map(g => g.id === segId ? { ...g, flag: `已交给机器人，等${get().elderCall}回答` } : g),
      }))
    },
    updateSegment: (storyId, segId, text) => patchStory(storyId, s => ({
      ...s, segments: s.segments.map(g => g.id === segId ? { ...g, text, flag: null } : g),
    })),
    addPhotos: (storyId, urls) => patchStory(storyId, s => ({ ...s, photos: [...s.photos, ...urls] })),
    removePhoto: (storyId, index) => patchStory(storyId, s => ({ ...s, photos: s.photos.filter((_, i) => i !== index) })),

    addQuestion: (text, topic, source) => set(s => ({ questions: [...s.questions, { id: uid('q'), text, topic, source }] })),
    removeQuestion: id => set(s => ({ questions: s.questions.filter(q => q.id !== id) })),
    moveQuestion: (id, dir) => set(s => {
      const i = s.questions.findIndex(q => q.id === id), j = i + dir
      if (i < 0 || j < 0 || j >= s.questions.length) return {}
      const q = [...s.questions]; [q[i], q[j]] = [q[j], q[i]]
      return { questions: q }
    }),

    invite: (name, relation) => set(s => ({ members: [...s.members, { id: uid('m'), name, relation, role: '家庭成员' }] })),
    toggleTopic: t => set(s => {
      const on = s.enabledTopics.includes(t)
      if (on && s.enabledTopics.length <= 1) return {}
      return { enabledTopics: on ? s.enabledTopics.filter(x => x !== t) : [...s.enabledTopics, t] }
    }),
    setPace: pace => set({ pace }),
    patchDeviceSettings: p => set(s => ({ device: { ...s.device, ...p } })),

    commitVolume: async (id, v) => {
      const d = get().devices.find(x => x.id === id); if (!d) return null
      set(s => ({ busyDevices: [...s.busyDevices, id] }))
      try {
        await sleep(400)
        if (!d.online) throw new Error('设备当前离线，指令没有送达。')
        set(s => ({ devices: s.devices.map(x => x.id === id ? { ...x, volume: v } : x) }))
        logEvent(id, `远程把音量调到 ${Math.round(v * 100)}%`, '远程操作')
        return null
      } catch (e) {
        const m = (e as Error).message
        logEvent(id, `音量调整失败：${m}`, '提醒')
        return m
      } finally { set(s => ({ busyDevices: s.busyDevices.filter(x => x !== id) })) }
    },
    reboot: async id => {
      const d = get().devices.find(x => x.id === id); if (!d) return null
      set(s => ({ busyDevices: [...s.busyDevices, id] }))
      try {
        await sleep(300)
        if (!d.online) throw new Error('设备当前离线，指令没有送达。')
        await sleep(3000)
        set(s => ({ devices: s.devices.map(x => x.id === id ? { ...x, lastActive: Date.now() } : x) }))
        logEvent(id, '已远程重启，设备恢复在线', '远程操作')
        return null
      } catch (e) {
        const m = (e as Error).message
        logEvent(id, `远程重启失败：${m}`, '提醒')
        return m
      } finally { set(s => ({ busyDevices: s.busyDevices.filter(x => x !== id) })) }
    },
    bindDevice: async (code, elder) => {
      await sleep(700)
      const c = code.toUpperCase().trim()
      if (get().devices.some(d => d.code === c)) return '这台设备已经绑定过了。'
      if (!c.startsWith('FM-') || c.length < 7) return '没有找到这个设备编号，请检查后重试。'
      const d: Device = {
        id: uid('dev'), code: c, name: `${elder}的记忆机器人`, elderName: elder, room: '卧室', online: true, battery: 100,
        charging: true, signal: 3, lastActive: Date.now(), volume: 0.5, firmware: '1.2.0', pausedByElder: false,
        events: [{ id: uid('e'), date: Date.now(), text: `设备已绑定到${elder}的档案`, kind: '系统' }],
      }
      set(s => ({ devices: [...s.devices, d] }))
      return null
    },
    simulateOffline: (id, off) => {
      set(s => ({ devices: s.devices.map(d => d.id === id ? { ...d, online: !off } : d) }))
      logEvent(id, off ? '设备失去网络连接' : '设备重新连上网络', off ? '提醒' : '系统')
    },
  }
})

// ---------- 派生数据（与 iOS AppStore 一致）----------
export const storiesByDate = (s: Story[]) => [...s].sort((a, b) => b.date - a.date)
export const reviewQueue = (s: Story[]) => storiesByDate(s).filter(x => x.status !== 'confirmed')
export const confirmedStories = (s: Story[]) => storiesByDate(s).filter(x => x.status === 'confirmed')
export const chapters = (s: Story[]) =>
  TOPICS.map(topic => ({ topic, stories: confirmedStories(s).filter(x => x.topic === topic).sort((a, b) => a.date - b.date) }))
    .filter(c => c.stories.length > 0)
export const countFor = (s: Story[], t: Topic) => s.filter(x => x.topic === t).length
export const flagCount = (s: Story) => s.segments.filter(g => g.flag).length
export const isOpenDoubt = (flag?: string | null) => !!flag && !flag.startsWith('已交给')
export const polished = (s: Story) => s.segments.map(g => g.text).join('')

export const notices = (st: State): Notice[] => {
  const list: Notice[] = []
  for (const d of st.devices) {
    if (!d.online) list.push({ icon: 'wifi-off', text: `${d.name}已离线，最近活动 ${rel(d.lastActive)}`, urgent: true })
    else if (d.battery < 20 && !d.charging) list.push({ icon: 'battery', text: `${d.name}电量只剩 ${d.battery}%，请提醒${d.elderName}充电`, urgent: true })
    if (d.pausedByElder) list.push({ icon: 'pause', text: `${d.elderName}暂时暂停了采集，已尊重老人的决定`, urgent: false })
  }
  const flagged = st.stories.reduce((n, x) => n + flagCount(x), 0)
  if (flagged > 0) list.push({ icon: 'question', text: `有 ${flagged} 处 AI 标出的疑问等待确认`, urgent: false })
  return list
}
import { relativeDay } from './lib/format'
const rel = relativeDay

/** 首页推荐：已启用主题里“故事最少”的两个，每个主题取第一条没问过的 */
export const suggestions = (st: State, shift = 0): [Topic, string][] => {
  const askedTexts = st.questions.map(q => q.text)
  const asked = new Set(TOPICS.flatMap(t => SAMPLE_QUESTIONS[t]).map(q => sampleFor(st.elderCall, q)).filter(q => askedTexts.some(a => a.includes(q))))
  const ordered = TOPICS.filter(t => st.enabledTopics.includes(t))
    .map((t, i) => ({ t, i, n: countFor(st.stories, t) })).sort((a, b) => a.n - b.n || a.i - b.i)
  // 所有还没问过的题，按“聊得少的主题优先”排好；点“换一批”就往后翻两个
  const pool: [Topic, string][] = []
  for (let k = 0; k < 2; k++) for (const { t } of ordered) {
    const q = SAMPLE_QUESTIONS[t].map(x => sampleFor(st.elderCall, x)).filter(x => !asked.has(x))[k]
    if (q) pool.push([t, q])
  }
  if (pool.length <= 2) return pool
  const start = (shift * 2) % pool.length
  return [pool[start], pool[(start + 1) % pool.length]]
}

/** 把子女的问题改写成适合对老人说的口语问法（演示规则，与 iOS 一致） */
export const spokenVersion = (call: string, question: string) => {
  let q = question.trim()
  if (!q) return ''
  q = q.replaceAll('你', '您')
  if (!q.endsWith('？') && !q.endsWith('?')) q += '？'
  return `${call}，想听您讲讲：${q}慢慢说，不着急。`
}
