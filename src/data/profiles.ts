import type { Consent, Device, DeviceSettings, Member, Question, Segment, Story, StoryStatus, Topic } from './types'
import { buildConsents, uid } from './mock'
import VOICE_SECONDS from './voiceDurations.json'
import { chenMore, liuMore } from './moreStories'

const B = import.meta.env.BASE_URL
const DAY = 86_400_000
const daysAgo = (d: number) => Date.now() - d * DAY

/** 一个老人的完整档案：切换档案时，整包换掉 */
export interface Bundle {
  stories: Story[]; questions: Question[]; members: Member[]; consents: Consent[]
  devices: Device[]; device: DeviceSettings
}
export interface ProfileMeta {
  id: string
  elderName: string; elderCall: string
  userName: string; userRelation: string; familyName: string
  tagline: string
  /** 卡通头像 */
  cartoon: 'grandpa' | 'grandma' | 'elder'
  portrait: string
  /** 数字人页「聊聊天」的推荐问题（没写的主题用通用问题） */
  avatarQuestions?: Partial<Record<Topic, string[]>>
}

export type Spec = { title: string; topic: Topic; ago: number; summary: string; texts: string[]; status?: StoryStatus; flags?: Record<number, string>; teller?: string }
const seg = (text: string, flag?: string): Segment => ({ id: uid('seg'), text, flag: flag ?? null })
const story = (sp: Spec): Story => {
  const joined = sp.texts.join('')
  return {
    id: uid('story'), title: sp.title, topic: sp.topic, teller: sp.teller ?? '爷爷', date: daysAgo(sp.ago),
    duration: Math.max(12, Math.round(joined.length / 4.3)), summary: sp.summary, original: joined,
    segments: sp.texts.map((t, i) => seg(t, sp.flags?.[i])), status: sp.status ?? 'confirmed', photos: [],
  }
}

// ------------------------------------------------------------ 刘桂芳（奶奶）：县供销社缝纫组的裁缝
const liuStories: Spec[] = [
  { title: '碎布头和脚踏缝纫机', topic: '童年经历', ago: 3, teller: '奶奶', summary: '一九五一年三月出生，小时候趴在缝纫机旁捡碎布头。',
    texts: ['我是一九五一年三月生的。小时候家里有一台脚踏缝纫机，我娘踩起来哒哒响。我就蹲在旁边捡碎布头，红的绿的蓝的，攒了一小盒。', '我最爱把碎布头拼成小被子，给布娃娃盖。我娘说，这孩子手巧，将来吃针线饭。'] },
  { title: '软尺要量两遍', topic: '教育经历', ago: 6, teller: '奶奶', summary: '跟师傅学裁剪，落剪子之前一定再量一遍。',
    texts: ['我是跟着师傅学的裁剪。师傅教我，看人一眼，就要知道肩膀多宽。', '可真要落剪子了，还是要拿软尺再量两遍。布剪错了，就回不去了。'] },
  { title: '供销社缝纫组', topic: '职业生涯', ago: 9, teller: '奶奶', summary: '在县供销社缝纫组做裁缝，一直做到二〇〇一年退休。',
    texts: ['我在县供销社缝纫组当裁缝，一直做到二〇〇一年退休。街坊邻居来做衣裳，我先看人，再量尺寸，从来不让人白跑。', '退休以后，还是有街坊拿裤子来让我改裤脚。我说行，就搬出缝纫机，咔哒咔哒踩几下。'] },
  { title: '别拽了，短了一寸', topic: '爱情与婚姻', ago: 14, teller: '奶奶', summary: '缝纫组门口，第一次见到紧张得直拽袖子的守义。',
    texts: ['一九七四年六月，守义的发小赵大勇的姐姐给我们做的介绍，就在缝纫组门口见的面。', '他紧张得直拽袖子。我一看就笑了，说，别拽了，短了一寸，越拽越短。'] },
  { title: '票背面的礼拜天', topic: '爱情与婚姻', ago: 17, teller: '奶奶', summary: '头一回看电影，两张票都塞给了我。',
    texts: ['一九七五年，守义头回约我看电影，把两张票都塞给了我。我问他，那你坐哪儿？他这才伸手要回一张。', '散场的时候我在票背面写了个礼拜天，意思是下个礼拜天还来。这回他看懂了。'] },
  { title: '花布围的床头柜', topic: '爱情与婚姻', ago: 22, teller: '奶奶', summary: '三桌喜酒，借来八条长板凳。',
    texts: ['一九七六年四月十八日，我们在柳湾村老院里办的婚礼，摆了三桌，跟左右邻居借了八条长板凳。晚上还板凳，我俩为找哪条是谁家的，挨户敲门。', '新房是东屋，家具没几件。守义把俩苹果箱钉在一块儿当床头柜，我拿做衣服剩下的花布围了一圈，没人瞧得出来。'] },
  { title: '缝纫机和半盆面', topic: '家庭与亲人', ago: 26, teller: '奶奶', summary: '搬进家属院那天，车上最后一趟拉的是我。',
    texts: ['一九八一年，我们仨从柳湾村搬进县农机修配厂的家属院。一间屋，共用个水池。', '守义借了辆平板车，来回拉了三趟。最后一趟，车上就剩我那台脚踏缝纫机，还有我抱着的半盆面。'] },
  { title: '收音机上的松紧带', topic: '家庭与亲人', ago: 31, teller: '奶奶', summary: '一儿一女，一台总是掉电池盖的收音机。',
    texts: ['我跟守义养了一儿一女。老大建平，老二晓燕，差五岁半，小时候为抢窗户边那个座儿，谁都不肯让谁。', '那台收音机的电池盖老掉，我从缝纫筐里找出一截松紧带，给它勒上了。守义到现在还摆在书架上，说那是我的手艺。'] },
  { title: '酸了的豆腐', topic: '家庭与亲人', ago: 34, teller: '奶奶', summary: '一九九一年夏天，我想买冰箱。',
    texts: ['家里平常是我管钱。一九九一年夏天，我想买冰箱，他嫌贵，跟我拌了几句嘴。', '我也没吵。第二天就让他去买菜做饭。天热，一锅豆腐放到晚上就酸了。他把存折往我跟前一推，说，明儿咱俩去看冰箱。'] },
  { title: '蓝底小白花的裙子', topic: '人生感悟', ago: 38, teller: '奶奶', summary: '一九九五年夏天，给自己做了条裙子。', status: 'pending',
    flags: { 1: '“厂里办联欢会”具体是哪一年，奶奶没有说' },
    texts: ['我喜欢蓝底小白花。一九九五年夏天，我给自己做了条花裙子。', '厂里办联欢会，我拉着守义下去跳舞。他踩了我三回脚，我说，没事，鞋是旧的。'] },
  { title: '头一回看海', topic: '旅行经历', ago: 45, teller: '奶奶', summary: '二〇一五年五月，和守义坐火车去北戴河。',
    texts: ['二〇一五年五月，我和守义坐火车去了趟北戴河，头一回一块儿看海。建平给我俩买的票，隔着过道。', '守义跟旁边的人换了座儿，说，出来一趟，隔这么远，沿途跟谁说话呀？我听了直笑。'] },
  { title: '小阳台和蒜苗', topic: '家庭与亲人', ago: 8, teller: '奶奶', summary: '二〇〇三年搬进县城东街的小两居。', status: 'pending',
    texts: ['二〇〇三年，我们从厂里家属院搬进县城东街附近的小两居，住到现在。', '朝南的小阳台，我占一半晾衣裳，他占一半种蒜苗。有时候衣裳上还沾着蒜苗味。'] },
  { title: '金婚照上的袖子', topic: '人生感悟', ago: 1, teller: '奶奶', summary: '五十年了，快门按下去之前，我还是盯着他的袖子。', status: 'pending',
    texts: ['二〇二六年四月十八日，我和守义正好结婚五十年，金婚。孩子们张罗着照合影。', '快门要按下去，我又盯着他的袖子，说，这回倒是够长了。他嘿嘿地笑。'] },
]

// ------------------------------------------------------------ 陈海生（爷爷）：嘉兴南湖边，教了近三十七年美术
const chenStories: Spec[] = [
  { title: '南湖边的纸船', topic: '童年经历', ago: 2, summary: '下雨天，和阿良用旧挂历折纸船。', status: 'pending',
    flags: { 1: '“阿良”的全名爷爷没有说' },
    texts: ['我叫陈海生，生日是一九五二年四月二十三日，属龙的。生在浙江嘉兴南湖边。名字里有个海，小时候天天见的倒是湖。', '我小时候最盼落雨。嘉兴老屋门口有道浅沟，一下雨就成了河。我跟隔壁的阿良用旧挂历折纸船，在船头点颗红点，就算是我的船了。', '有一回我的纸船钻进了石板底下。我跟阿良趴在另一头等，等出来两条，都有红点。他说他的船是跟我的船学的。哈哈，我俩各捞一条就回家了。'] },
  { title: '箍桶声和粽叶香', topic: '家庭与亲人', ago: 5, summary: '爸爸是箍桶匠，妈妈在点心铺包粽子。',
    texts: ['我爸爸叫陈荣根，是个箍桶匠。你太奶奶叫徐兰英，在点心铺包粽子。我是家里唯一的孩子。小时候一进巷子，先听见箍桶的响声，再闻见粽叶香，就快到家了。', '我爸爸一九九九年去世了。他给你爸箍过一只小木桶，桶底烙了个舟字。好些年我连水也舍不得装，就拿它插几支干莲蓬。', '我妈妈二〇一四年去世了。我跟她学过好几回包粽子，老漏米。如今一听见粽叶折出脆生生那一响，就想起她拿指头替我堵住那个角。'] },
  { title: '沈老师转过来的茶壶', topic: '教育经历', ago: 9, summary: '一九五九年秋天上小学，第一张画是一把茶壶。',
    texts: ['一九五九年秋天我上小学。头一张画画的是把茶壶，壶嘴歪得能往回倒水。教图画的沈老师没笑我，她把壶转了个向，叫我再看一眼。我就喜欢上画画了。'] },
  { title: '画完的梨归谁吃', topic: '职业生涯', ago: 13, summary: '一九七五年九月，第一堂美术课。',
    texts: ['我没上过大学。初中以后在点心铺帮忙记过账，账本底下压张纸，闲了就画人家包粽子的手。一九七二年进了文化馆的业余美术班，晚上学素描。', '我在嘉兴一所小学当了将近三十七年美术老师。一九七五年九月上的第一堂课，画一只梨。铃一响，前排有个小姑娘问我，陈老师，画完的梨归谁吃呀？'] },
  { title: '十二色水彩画南湖', topic: '职业生涯', ago: 16, summary: '头一回领工资，买了一盒十二色水彩。',
    texts: ['头一回领工资，我给自己买了一盒十二色的水彩颜料，扁扁的蓝色铁盒。回去就拿它画南湖，头一张画得太急，桥和桥底下的影子糊成了一块。', '我把画晾在窗台上，吃过饭回来一看，水痕倒像雾。拿干净笔尖蘸点水，轻轻一提，雾里又露出半座桥。那张画后来一直夹在我的备课本里。'] },
  { title: '借书证和两把伞', topic: '爱情与婚姻', ago: 19, summary: '一九七六年五月，在镇图书馆认识了秋月。',
    texts: ['你奶奶叫林秋月，树林的林，秋天的月亮。一九五四年十月十日生的。她在镇图书馆当图书管理员，后来退休了，家里的书她照样要给排个号。', '一九七六年五月，我去镇图书馆办借书证，忘带照片了，问能不能当场画一张。秋月隔着柜台笑，说画可以，证得等照片来了再办。我俩就这么认识了。', '过了一个月，我头回约秋月沿湖散步。我俩各带一把伞，走到她家门口也没落雨。她说，伞白带了，明天再走一回吧。'] },
  { title: '两只搪瓷杯', topic: '爱情与婚姻', ago: 23, summary: '一九七八年十月一日结婚，窗台上两只白搪瓷杯。',
    texts: ['一九七八年十月一日结的婚，我二十六岁，秋月二十三岁。婚礼就在她家院里办的。喜糖一包包自己扎，每包塞张我画的小画，有人连糖都没顾上吃，就忙着跟邻座换画。', '刚结婚那阵，我俩租了学校后街一间朝东的屋子。窗台搁着两只白搪瓷杯，一只喝茶，一只洗笔。有回我差点喝了洗笔水，秋月连夜给喝茶那只缝了个红杯套。', '你爸爸叫陈舟，一九八〇年二月十二日生的。我给他取名叫舟，你奶奶说，这下好了，大的叫海生，小的能在海上划船。'] },
  { title: '一家五口画桥', topic: '家庭与亲人', ago: 27, summary: '父子俩都画桥，一个画漏栏杆，一个不敢马虎。',
    texts: ['我和你奶奶就一个儿子，叫陈舟，没有女儿。后来你爸和李文静成了家，有了你。豆豆，你把你自己也算上，咱们一家五口，正好一只手数完。', '你爸爸小时候最爱听我编一条鱼上岸找鞋的故事。讲到第七天，我实在编不动了。他自己画了条长着四只脚的鱼，说，爸，你接着讲，鞋我给它画。', '你爸陈舟二〇〇二年大学毕业，在嘉兴一家设计院做桥梁设计。我俩都画桥，我画漏一根栏杆，补两笔就成，他可不敢这么马虎。'] },
  { title: '豆豆这小名', topic: '家庭与亲人', ago: 30, summary: '二〇〇五年五月十四日，小拳头攥得紧紧的。',
    texts: ['你妈妈叫李文静，是社区护士。她和陈舟是朋友聚餐认识的。散席时下雨，你爸把好伞给了她，自己撑把漏的跑回家。二〇〇三年他俩结的婚。', '你是二〇〇五年五月十四日生的，是我唯一的孙辈。头一回抱你，小拳头攥得紧紧的，你奶奶说，手里是不是藏了颗豆呀？豆豆这小名就这么叫开了。'] },
  { title: '荷花风车', topic: '人生感悟', ago: 34, summary: '放学路上举着一只红风车。',
    texts: ['我退休以后常去接你放学。你嫌校门口大人太多，找不到我，我就拿张红纸折了个风车举着。你一眼瞧见了，书包颠得一跳一跳朝我跑过来。', '那只红风车淋了雨，吹不动了。你挑了我一张画着荷花的旧画纸，又做了一只。如今荷花风车的四片叶子还在，压平了放在牛皮纸信封里，上头是你写的四个字，爷爷的花。'] },
  { title: '南湖边的速写簿', topic: '旅行经历', ago: 4, summary: '桥边那张长凳，和一个咸蛋黄肉粽。', status: 'pending',
    texts: ['如今我跟你奶奶住在嘉兴南湖边。晴天吃过早饭，我爱去桥边那张长凳坐坐，带本速写簿，画过桥的人。落雨么，就隔着窗子画对面人家晾的衣裳。', '到二〇二六年十月一日，我和秋月结婚四十八年了。你奶奶还爱看书，拿我画坏的纸裁书签。我问哪张画得最好，她说，到底是那张荷塘好，一张能裁八条。', '我最爱吃嘉兴的咸蛋黄肉粽。剥开先不急着咬，拿筷子从中间分开，一半得见蛋黄，一半得见肉。你奶奶看我分半天，说早知道给你拿把尺了。'] },
  { title: '留一页空着', topic: '人生感悟', ago: 1, summary: '每画完一本速写簿，总留最后一页。', status: 'pending',
    texts: ['我爱笑，教小孩子倒有耐心。学生画急了，我就说，慢点儿，等它干一干。豆豆，你哪天心里有事，想讲就慢慢讲，讲到一半歇一歇也成，我不催你。', '每回画完一本速写簿，我总留最后一页空着。等你回来，好让你添点什么。上回你添了只戴眼镜的青蛙，还说画的是我。'] },
]

const members = (list: [string, string, Member['role']][]): Member[] => list.map(([name, relation, role]) => ({ id: uid('m'), name, relation, role }))
const device = (code: string, name: string, elder: string, room: string, battery: number, volume: number): Device => ({
  id: uid('dev'), code, name, elderName: elder, room, online: true, battery, charging: false, signal: 3, lastActive: Date.now() - 22 * 60_000, volume, firmware: '1.2.0', pausedByElder: false,
  events: [
    { id: uid('e'), date: Date.now() - 22 * 60_000, text: `与${elder}完成一次对话，约 15 分钟`, kind: '对话' },
    { id: uid('e'), date: Date.now() - 60 * 6 * 60_000, text: '同步了新录音到云端', kind: '系统' },
  ],
})
const settings = (name: string, room: string, v: number): DeviceSettings => ({ name, room, talkedTodayMinutes: 12, askTime: '19:00', sessionMinutes: 15, dndEnabled: true, dndStart: '12:00', dndEnd: '14:00', volume: v })
const q = (text: string, topic: Topic, source: Question['source'] = '主题'): Question => ({ id: uid('q'), text, topic, source })

/** 陈海生的 10 段「孩子提问 → 爷爷视频回复」演示素材（视频自带声音） */
export interface VideoAnswer { text: string; video: string; duration: number }
const CHEN_VIDEOS: [string, VideoAnswer][] = [
  ["爷爷，你小时候为什么那么盼着下雨呀？", { text: "下起雨来，老屋门口那道浅沟就成了一条小河，能放纸船了。", video: `${B}preset/chen/01.mp4`, duration: 8.0 }],
  ["爷爷，你还记得自己画的第一张画吗？", { text: "记得，画的是一把茶壶。壶嘴歪得能往回倒水，沈老师没笑我，把壶转了个向让我再看一眼。", video: `${B}preset/chen/02.mp4`, duration: 12.4 }],
  ["爷爷，你当美术老师的第一堂课，教大家画了什么？", { text: "第一堂课画的是梨，一九七五年九月的事。画完铃一响，前排小姑娘还问我，陈老师，画完的梨归谁吃呀。", video: `${B}preset/chen/03.mp4`, duration: 13.2 }],
  ["爷爷，你第一次领到工资，买了什么呀？", { text: "头一回领工资，我给自己买了一盒十二色的水彩颜料，扁扁的蓝色铁盒。回去就拿着它画南湖，头一张画得太急，桥和桥底下的影子糊成一块了。", video: `${B}preset/chen/04.mp4`, duration: 17.6 }],
  ["爷爷，你和奶奶是怎么认识的呀？", { text: "一九七六年五月我去镇图书馆办借书证，忘带照片，问能不能当场画一张。你奶奶林秋月隔着柜台笑，说画可以，证得等照片来了再办。就这么认识了。", video: `${B}preset/chen/05.mp4`, duration: 17.2 }],
  ["爷爷，你儿子小时候，最爱听你讲什么故事？", { text: "他小时候最爱听我编的一条鱼上岸找鞋的故事，讲到第七天我实在编不动了，他就自己画了条长着四只脚的鱼，说爸你接着讲，鞋我给它画。", video: `${B}preset/chen/06.mp4`, duration: 14.8 }],
  ["爷爷，以前你来接我放学，为什么总举着一只红风车？", { text: "那红纸风车一举起来，老远就看见了，人堆里你一眼就瞧见。", video: `${B}preset/chen/07.mp4`, duration: 7.4 }],
  ["爷爷，退休前的最后一堂美术课，你让孩子们画了什么？", { text: "我让孩子们画平常上课的我。收上来一看，十张里有八张，都是我低头找眼镜，眼镜还架在脑门上，看着就想笑。", video: `${B}preset/chen/08.mp4`, duration: 14.8 }],
  ["爷爷，听说你的画本总会留一页空白，是留给我的吗？", { text: "是啊，豆豆。每回画完一本速写簿，我总留最后一页空着。等你回来，好让你添点什么。上回你添了只戴眼镜的青蛙，还说画的是我。", video: `${B}preset/chen/09.mp4`, duration: 17.4 }],
  ["爷爷，你还有什么心愿，想和我一起完成呀？", { text: "我想跟你并排坐在湖边，各画一张同样的桥，画完交换，谁也不许改对方的。你奶奶说她来管印章，给咱俩一人盖一个。", video: `${B}preset/chen/10.mp4`, duration: 14.0 }],
]
export const VIDEO_ANSWERS: Record<string, Record<string, VideoAnswer>> = { chen: Object.fromEntries(CHEN_VIDEOS) }
/** 「你」「您」、标点不同也算同一个问题 */
export const normQ = (q: string) => q.replace(/[您]/g, '你').replace(/[，。？！、?!,\s]/g, '')
export const videoAnswerFor = (profileId: string, q: string): VideoAnswer | undefined => {
  const m = VIDEO_ANSWERS[profileId]; if (!m) return undefined
  const k = Object.keys(m).find(x => normQ(x) === normQ(q)); return k ? m[k] : undefined
}

export const PROFILES: ProfileMeta[] = [
  {
    id: 'chen', cartoon: 'grandpa', elderName: '陈海生', elderCall: '爷爷', userName: '家人', userRelation: '孙女', familyName: '陈家', tagline: '爱笑、爱画画的老美术教师', portrait: `${B}preset/chen-portrait.webp`,
    avatarQuestions: {
      童年经历: ['爷爷，你小时候为什么那么盼着下雨呀？'],
      家庭与亲人: ['爷爷，你儿子小时候，最爱听你讲什么故事？', '爷爷，以前你来接我放学，为什么总举着一只红风车？'],
      教育经历: ['爷爷，你还记得自己画的第一张画吗？'],
      职业生涯: ['爷爷，你当美术老师的第一堂课，教大家画了什么？', '爷爷，你第一次领到工资，买了什么呀？', '爷爷，退休前的最后一堂美术课，你让孩子们画了什么？'],
      爱情与婚姻: ['爷爷，你和奶奶是怎么认识的呀？'],
      旅行经历: [],
      人生感悟: ['爷爷，听说你的画本总会留一页空白，是留给我的吗？', '爷爷，你还有什么心愿，想和我一起完成呀？'],
    },
  },
  {
    id: 'liu', cartoon: 'grandma', elderName: '刘桂芳', elderCall: '奶奶', userName: '家人', userRelation: '孙子', familyName: '周家', tagline: '话不多、手很巧的裁缝奶奶', portrait: `${B}preset/liu-portrait.webp`,
    avatarQuestions: {
      童年经历: ['奶奶，您小时候家里有缝纫机吗？', '奶奶，您小时候最爱玩什么？'],
      教育经历: ['奶奶，您的裁剪手艺是跟谁学的？'],
      职业生涯: ['奶奶，您在供销社缝纫组做裁缝的事，给我讲讲？', '奶奶，退休以后还帮街坊改裤脚吗？'],
      爱情与婚姻: ['奶奶，您和爷爷是怎么认识的？', '奶奶，爷爷第一次约您看电影是什么样子？', '奶奶，婚礼那天是什么样子？'],
      家庭与亲人: ['奶奶，搬家那天车上拉的是什么？', '奶奶，那台收音机为什么绑着松紧带？', '奶奶，为什么买冰箱和爷爷拌过嘴？'],
      旅行经历: ['奶奶，您头一回看海是什么感觉？'],
      人生感悟: ['奶奶，您最喜欢哪条裙子？', '奶奶，金婚照上您看着爷爷的袖子说了什么？'],
    },
  },
]

/** 每位老人一个音色（爷爷 / 奶奶 / 另一位爷爷），音频事先合成放在 public/voice/<档案>/ */
const withVoice = (id: string, b: Bundle): Bundle => ({
  ...b, stories: b.stories.map((s, i) => ({ ...s, audio: `${B}voice/${id}/${i + 1}.m4a`, duration: (VOICE_SECONDS as Record<string, number[]>)[id]?.[i] ?? s.duration })),
})
export const buildBundle = (id: string): Bundle => withVoice(id, buildRaw(id))
const buildRaw = (id: string): Bundle => {
  if (id === 'liu') return {
    stories: [...liuStories, ...liuMore].map(story), questions: [q('奶奶，您做过的衣裳里，哪一件最难忘？', '职业生涯'), q('奶奶，您小时候最爱的一块布是什么颜色？', '童年经历', '自定义')],
    members: members([['刘桂芳', '奶奶', '故事讲述者'], ['周悦', '孙女', '家庭成员'], ['Ziyu', '家人', '家庭成员'], ['Hongfei', '家人', '管理员'], ['Luyi', '家人', '家庭成员'], ['Ali', '家人', '家庭成员'], ['Sirui', '家人', '家庭成员'], ['Ee Kok', '家人', '家庭成员']]),
    consents: buildConsents().map(c => c.item === '数字人' ? { ...c, granted: false, date: undefined } : c), devices: [device('FM-D4E5F6', '奶奶的记忆机器人', '刘桂芳', '卧室', 88, 0.5)], device: settings('奶奶的记忆机器人', '卧室', 0.5),
  }
  return {
    stories: [...chenStories, ...chenMore].map(story), questions: [q('爷爷，您和阿良后来还见面吗？', '童年经历'), q('爷爷，您最得意的一幅画是哪一张？', '职业生涯', '自定义'), q('爷爷，您想让我给南湖画一张什么样的画？', '人生感悟')],
    members: members([['陈海生', '爷爷', '故事讲述者'], ['林秋月', '奶奶', '家庭成员'], ['Ziyu', '家人', '家庭成员'], ['Hongfei', '家人', '管理员'], ['Luyi', '家人', '家庭成员'], ['Ali', '家人', '家庭成员'], ['Sirui', '家人', '家庭成员'], ['Ee Kok', '家人', '家庭成员']]),
    consents: buildConsents(), devices: [device('FM-K2L3M4', '爷爷的记忆机器人', '陈海生', '书房', 54, 0.7)], device: settings('爷爷的记忆机器人', '书房', 0.7),
  }
}

/** 数字人页推荐问题 → 用哪篇故事回答（按故事标题） */
export const AVATAR_MAP: Record<string, string> = {
  '奶奶，您小时候家里有缝纫机吗？': '碎布头和脚踏缝纫机', '奶奶，您小时候最爱玩什么？': '碎布头和脚踏缝纫机',
  '奶奶，您的裁剪手艺是跟谁学的？': '软尺要量两遍', '奶奶，您在供销社缝纫组做裁缝的事，给我讲讲？': '供销社缝纫组', '奶奶，退休以后还帮街坊改裤脚吗？': '供销社缝纫组',
  '奶奶，您和爷爷是怎么认识的？': '别拽了，短了一寸', '奶奶，爷爷第一次约您看电影是什么样子？': '票背面的礼拜天', '奶奶，婚礼那天是什么样子？': '花布围的床头柜',
  '奶奶，搬家那天车上拉的是什么？': '缝纫机和半盆面', '奶奶，那台收音机为什么绑着松紧带？': '收音机上的松紧带', '奶奶，为什么买冰箱和爷爷拌过嘴？': '酸了的豆腐',
  '奶奶，您头一回看海是什么感觉？': '头一回看海', '奶奶，您最喜欢哪条裙子？': '蓝底小白花的裙子', '奶奶，金婚照上您看着爷爷的袖子说了什么？': '金婚照上的袖子',
  '爷爷，您小时候和阿良怎么折纸船？': '南湖边的纸船', '爷爷，您生在嘉兴哪里？': '南湖边的纸船', '爷爷，太爷爷箍桶的事给我讲讲？': '箍桶声和粽叶香',
  '爷爷，我的小名豆豆是怎么来的？': '豆豆这小名', '爷爷，爸爸小时候最爱听什么故事？': '一家五口画桥', '爷爷，您第一次画画是什么时候？': '沈老师转过来的茶壶',
  '爷爷，您教了多少年美术？': '画完的梨归谁吃', '爷爷，第一次领工资您买了什么？': '十二色水彩画南湖', '爷爷，您和奶奶是怎么认识的？': '借书证和两把伞',
  '爷爷，那两只搪瓷杯是怎么回事？': '两只搪瓷杯', '爷爷，您常去南湖边做什么？': '南湖边的速写簿', '爷爷，荷花风车是怎么来的？': '荷花风车',
  '爷爷，您为什么每本速写簿都留一页空着？': '留一页空着',
}
