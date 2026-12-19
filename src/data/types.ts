export const TOPICS = ['童年经历', '家庭与亲人', '教育经历', '职业生涯', '爱情与婚姻', '旅行经历', '人生感悟'] as const
export type Topic = (typeof TOPICS)[number]

export const topicNumber = (t: Topic) => TOPICS.indexOf(t) + 1

export const TOPIC_SUBTITLE: Record<Topic, string> = {
  童年经历: '成长环境与儿时记忆',
  家庭与亲人: '父母、手足与家庭故事',
  教育经历: '学校、老师与求学岁月',
  职业生涯: '工作、事业与人生转折',
  爱情与婚姻: '相识、相伴与婚姻故事',
  旅行经历: '走过的地方与难忘见闻',
  人生感悟: '人生选择、遗憾与智慧',
}

/** 每个主题的示例问题（首页推荐、出题页使用） */
export const SAMPLE_QUESTIONS: Record<Topic, string[]> = {
  童年经历: ['您小时候住在什么样的房子里？', '小时候最喜欢玩什么？'],
  家庭与亲人: ['您的父母是什么样的人？', '家里过年都怎么过？'],
  教育经历: ['您上学时最难忘的老师是谁？', '那时候上学要走多远？'],
  职业生涯: ['您的第一份工作是怎么找到的？', '工作中最自豪的一件事是什么？'],
  爱情与婚姻: ['您和奶奶是怎么认识的？', '结婚那天是什么样子？'],
  旅行经历: ['您去过最远的地方是哪里？', '有没有一次难忘的出远门？'],
  人生感悟: ['如果能回到二十岁，您想对自己说什么？', '您觉得这辈子最重要的是什么？'],
}

/** 题里提到的“奶奶”，对奶奶本人要换成“爷爷” */
export const sampleFor = (elderCall: string, q: string) => (elderCall === '奶奶' ? q.replace('奶奶', '爷爷') : q)

/** 数字人页的预设问题：每个主题 5 个 */
export const AVATAR_QUESTIONS: Record<Topic, string[]> = {
  童年经历: ['爷爷，您小时候住在什么样的房子里？', '爷爷，小时候最喜欢玩什么游戏？', '爷爷，老家的村子是什么样的？', '爷爷，小时候最怕的人或事是什么？', '爷爷，童年吃过最难忘的一顿饭是什么？'],
  家庭与亲人: ['爷爷，您的父母是什么样的人？', '爷爷，家里过年都怎么过？', '爷爷，您和兄弟姐妹小时候有什么趣事？', '爷爷，您最想念的亲人是谁？', '爷爷，家里传下来什么规矩或故事？'],
  教育经历: ['爷爷，您上学时最难忘的老师是谁？', '爷爷，那时候上学要走多远？', '爷爷，您最喜欢哪门功课？', '爷爷，读书时最难忘的一件事是什么？', '爷爷，毕业的时候您是怎么想的？'],
  职业生涯: ['爷爷，第一份工资你买了什么？', '爷爷，您的第一份工作是怎么找到的？', '爷爷，工作中最自豪的一件事是什么？', '爷爷，遇到过最难的事是什么？', '爷爷，师傅或同事里谁对您影响最大？'],
  爱情与婚姻: ['爷爷，您和奶奶是怎么认识的？', '爷爷，结婚那天是什么样子？', '爷爷，恋爱时最难忘的一件事是什么？', '爷爷，当年的婚礼是怎么准备的？', '爷爷，您和奶奶吵过架吗？怎么和好的？'],
  旅行经历: ['爷爷，您去过最远的地方是哪里？', '爷爷，有没有一次难忘的出远门？', '爷爷，第一次坐火车是什么感觉？', '爷爷，去过的地方里最想再去哪里？', '爷爷，旅途中遇到过什么惊险的事？'],
  人生感悟: ['爷爷，如果能回到二十岁，您想对自己说什么？', '爷爷，您觉得这辈子最重要的是什么？', '爷爷，您最想对孙辈说的一句话是什么？', '爷爷，有什么事是您后悔没做的？', '爷爷，您怎么看幸福？'],
}

export type StoryStatus = 'pending' | 'waitingElder' | 'confirmed'
export const STATUS_LABEL: Record<StoryStatus, string> = { pending: '待核对', waitingElder: '等待补充', confirmed: '已核对' }

export interface Segment { id: string; text: string; flag?: string | null }

export interface Story {
  id: string
  title: string
  topic: Topic
  teller: string
  date: number // ms
  duration: number // 秒
  summary: string
  original: string
  segments: Segment[]
  status: StoryStatus
  photos: string[]
  audio?: string
}

export interface Question { id: string; text: string; topic?: Topic; source: '主题' | '自定义' | '核对追问' | 'AI建议' }

export type MemberRole = '管理员' | '家庭成员' | '故事讲述者'
export interface Member { id: string; name: string; relation: string; role: MemberRole }

export interface Consent { id: string; item: string; detail: string; granted: boolean; date?: number }

export type EventKind = '对话' | '系统' | '远程操作' | '提醒'
export interface DeviceEvent { id: string; date: number; text: string; kind: EventKind }
export interface Device {
  id: string; code: string; name: string; elderName: string; room: string
  online: boolean; battery: number; charging: boolean; signal: number
  lastActive: number; volume: number; firmware: string; pausedByElder: boolean
  events: DeviceEvent[]
}

export type ChatPace = '慢一点' | '适中' | '多聊聊'
export const PACE_HINT: Record<ChatPace, (c: string) => string> = {
  慢一点: c => `每次只问一个问题，${c}累了就少问。`,
  适中: () => '每次聊一两个话题，会根据回答追问。',
  多聊聊: () => '更主动地引导话题，多问几个问题。',
}

export interface DeviceSettings {
  name: string; room: string; talkedTodayMinutes: number
  askTime: string // HH:mm
  sessionMinutes: number
  dndEnabled: boolean; dndStart: string; dndEnd: string
  volume: number
}
