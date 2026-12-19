const B = import.meta.env.BASE_URL

export interface PresetAnswer { text: string; source?: string; audio?: string }

/**
 * 观众看到的「预设版」数字人。目前是占位：静态肖像 + 呼吸动画 + 取自口述故事的回答。
 * 以后要换成真实素材，只改这里，不用动页面代码：
 *   - idleVideo：待机循环视频（放在 public/preset/，如 `${B}preset/idle.mp4`）
 *   - answers：预设问题 → 预先录好的回答。key 必须与问题原文完全一致，audio 为 public/preset/ 下的音频
 */
export const AVATAR_PRESET = {
  label: '预设演示版 · 3D 形象占位',
  portrait: `${B}preset/avatar-portrait.webp`,
  idleVideo: null as string | null,
  answers: {} as Record<string, PresetAnswer>,
  /** 「这个事儿啊，我还没跟家里人细讲过…」这句兜底回答的录音，需与老人原声同一音色（dates-preset），放在 public/preset/ */
  fallbackAudio: null as string | null,
}
