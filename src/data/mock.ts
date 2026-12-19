const B = import.meta.env.BASE_URL
import type { Consent, Device, Member, Question, Segment, Story } from './types'

/** 演示数据。人物与故事均为虚构。与 iOS 版 MockData 保持一致。 */
let n = 0
const uid = (p: string) => `${p}-${++n}`
const DAY = 86_400_000
const daysAgo = (d: number) => Date.now() - d * DAY
const seg = (text: string, flag?: string): Segment => ({ id: uid('seg'), text, flag: flag ?? null })

// 录音时长（秒）取自内置音频文件；加载元数据后会以真实时长为准
export const buildStories = (): Story[] => [
  {
    id: uid('story'), title: '我在上海的第一份工作', topic: '职业生涯', teller: '爷爷', date: daysAgo(1), duration: 33,
    summary: '第一次离开家乡，在上海开始工作。',
    original: '那时候啊，我才十九，头一回一个人坐火车去上海。下车天还没亮呢，我拎着个帆布包，在车站门口站了老半天，也不晓得往哪走。后来么，进了杨浦那个纺织机械厂，一干就是二十多年。头一个月发了三十六块钱，我留了六块，剩下的全寄回老家了。',
    segments: [
      seg('那年我十九岁，第一次一个人坐火车到上海。下车的时候天还没亮，我拎着一个帆布包，在车站门口站了很久。'),
      seg('后来进了杨浦的纺织机械厂，一干就是二十多年。', '爷爷前后说过“1968 年”和“1970 年”进厂，需要确认'),
      seg('第一个月发了三十六块钱工资，我留了六块，剩下的全寄回了老家。'),
    ],
    status: 'pending', photos: [B+'photos/photo-1a.jpg', B+'photos/photo-1b.jpg'], audio: B+'voice/story-1.m4a',
  },
  {
    id: uid('story'), title: '和奶奶的初次相遇', topic: '爱情与婚姻', teller: '爷爷', date: daysAgo(3), duration: 16,
    summary: '一次偶然的相遇，成为我们家庭故事的开始。',
    original: '你奶奶啊，是厂里联欢会上认识的。她唱了一首歌，唱得好听得嘞。我那时候脸皮薄，散了场才敢过去问她名字。',
    segments: [
      seg('我和你奶奶是在厂里的联欢会上认识的。', '录音里有一段听不清，可能是“隔壁厂的篮球赛”'),
      seg('她在台上唱了一首歌，唱得特别好听。我那时候脸皮薄，散场以后才敢过去问她的名字。'),
    ],
    status: 'pending', photos: [B+'photos/photo-2.jpg'], audio: B+'voice/story-2.m4a',
  },
  {
    id: uid('story'), title: '爷爷的夏日记忆', topic: '童年经历', teller: '爷爷', date: daysAgo(7), duration: 16,
    summary: '村庄、夏天，还有河边那些难忘的时光。',
    original: '小时候最欢喜到河边去。夏天放了学，跟几个小伙伴一道去摸鱼，衣裳弄得湿嗒嗒，回去还要挨骂。',
    segments: [
      seg('我小时候最喜欢去河边玩。夏天放学后，常和几个小伙伴一起去摸鱼。'),
      seg('衣服总是弄得湿透，回家少不了挨一顿骂，可第二天照样还去。'),
    ],
    status: 'confirmed', photos: [B+'photos/photo-3.jpg'], audio: B+'voice/story-3.m4a',
  },
  {
    id: uid('story'), title: '从哪里开始', topic: '家庭与亲人', teller: '爷爷', date: daysAgo(14), duration: 13,
    summary: '老家的院子、父母和兄弟姐妹。',
    original: '我们老家在江苏乡下，屋前头有个院子，种了一棵枣树。我上面有个阿哥，下面两个妹妹。',
    segments: [
      seg('我们老家在江苏乡下，屋前有个院子，院子里种着一棵枣树。'),
      seg('我上面有一个哥哥，下面有两个妹妹，一家六口挤在三间平房里。'),
    ],
    status: 'confirmed', photos: [B+'photos/photo-4.jpg'], audio: B+'voice/story-4.m4a',
  },
  {
    id: uid('story'), title: '第一次当爸爸', topic: '家庭与亲人', teller: '爷爷', date: daysAgo(10), duration: 16,
    summary: '你爸爸出生的那个冬天。',
    original: '你爸爸是冬天生的，那天下大雪。我在医院走廊里来来回回走了一夜。',
    segments: [
      seg('你爸爸是冬天出生的，那天下着大雪。'),
      seg('我在医院走廊里来来回回走了一整夜，听到哭声的时候，眼泪一下子就出来了。'),
    ],
    status: 'confirmed', photos: [B+'photos/photo-5.jpg'], audio: B+'voice/story-5.m4a',
  },
]

export const buildQuestions = (): Question[] => [
  { id: uid('q'), text: '爷爷，您年轻时住在上海哪条弄堂？', topic: '职业生涯', source: '主题' },
  { id: uid('q'), text: '爷爷，您还记得结婚那天是什么样子吗？', topic: '爱情与婚姻', source: '主题' },
  { id: uid('q'), text: '爷爷，您上学时最难忘的老师是谁？', topic: '教育经历', source: '自定义' },
]

export const buildMembers = (): Member[] => [
  { id: uid('m'), name: '周守义', relation: '爷爷', role: '故事讲述者' },
  { id: uid('m'), name: '周明', relation: '你', role: '管理员' },
  { id: uid('m'), name: '周悦', relation: '女儿', role: '家庭成员' },
]

export const buildConsents = (): Consent[] => [
  { id: uid('c'), item: '录音与对话', detail: '允许机器人录下对话用于整理故事', granted: true, date: daysAgo(30) },
  { id: uid('c'), item: '整理成书', detail: '允许把已核对的故事编入回忆录并生成电子书', granted: true, date: daysAgo(30) },
  { id: uid('c'), item: '数字人', detail: '允许基于故事与声音生成数字人', granted: true, date: daysAgo(3) },
]

export const buildDevices = (): Device[] => {
  const now = Date.now()
  const ago = (m: number) => now - m * 60_000
  return [{
    id: uid('dev'), code: 'FM-A1B2C3', name: '爷爷的记忆机器人', elderName: '周守义', room: '客厅',
    online: true, battery: 76, charging: false, signal: 3, lastActive: ago(18), volume: 0.6, firmware: '1.2.0', pausedByElder: false,
    events: [
      { id: uid('e'), date: ago(18), text: '与爷爷完成一次对话，约 12 分钟', kind: '对话' },
      { id: uid('e'), date: ago(60 * 5), text: '同步了 2 段新录音到云端', kind: '系统' },
      { id: uid('e'), date: ago(60 * 20), text: '固件更新到 1.2.0', kind: '系统' },
    ],
  }]
}

export { uid }
