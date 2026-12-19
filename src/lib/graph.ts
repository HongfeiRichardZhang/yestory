import { TOPICS, type Story } from '../data/types'

export type NodeType = 'elder' | 'topic' | 'story' | 'person' | 'place' | 'time' | 'thing' | 'doubt'

export interface GNode {
  id: string
  type: NodeType
  label: string
  r: number
  x: number
  y: number
  vx: number
  vy: number
  fx?: number | null
  fy?: number | null
  storyId?: string
  detail?: string
  confirmed?: boolean
}
export interface GLink { a: string; b: string; len: number; kind: string; label?: string }
export interface Graph { nodes: GNode[]; links: GLink[]; byId: Map<string, GNode>; adj: Map<string, Set<string>> }

export const TYPE_META: Record<NodeType, { label: string; color: string }> = {
  elder: { label: '讲述者', color: '#49583F' },
  topic: { label: '主题', color: '#637857' },
  story: { label: '故事', color: '#BD6C52' },
  person: { label: '人物', color: '#4F7596' },
  place: { label: '地点', color: '#B8892F' },
  time: { label: '时间', color: '#8466A3' },
  thing: { label: '物件与事件', color: '#5F8F7B' },
  doubt: { label: '待确认', color: '#C23B3B' },
}
/** 可以用顶部按钮开关的类型（顺序即显示顺序） */
export const FILTER_TYPES: NodeType[] = ['topic', 'story', 'person', 'place', 'time', 'thing', 'doubt']

interface Entity { label: string; type: 'person' | 'place' | 'time' | 'thing'; re: RegExp }
/** 从故事文字里认出来的人物、地点、时间和物件。新增故事时，认得出的词会自动长进图谱里。 */
const ENTITIES: Entity[] = [
  { label: '奶奶', type: 'person', re: /奶奶/ },
  { label: '爸爸', type: 'person', re: /爸爸/ },
  { label: '哥哥', type: 'person', re: /哥哥|阿哥/ },
  { label: '妹妹', type: 'person', re: /妹妹/ },
  { label: '小伙伴', type: 'person', re: /小伙伴/ },
  { label: '上海', type: 'place', re: /上海/ },
  { label: '杨浦纺织厂', type: 'place', re: /杨浦|纺织机械厂/ },
  { label: '火车站', type: 'place', re: /车站/ },
  { label: '河边', type: 'place', re: /河边/ },
  { label: '江苏老家', type: 'place', re: /江苏|老家/ },
  { label: '医院', type: 'place', re: /医院/ },
  { label: '1968 年', type: 'time', re: /1968/ },
  { label: '1970 年', type: 'time', re: /1970/ },
  { label: '十九岁', type: 'time', re: /十九/ },
  { label: '夏天', type: 'time', re: /夏天/ },
  { label: '冬天', type: 'time', re: /冬天/ },
  { label: '联欢会', type: 'thing', re: /联欢会/ },
  { label: '摸鱼', type: 'thing', re: /摸鱼/ },
  { label: '枣树', type: 'thing', re: /枣树/ },
  { label: '帆布包', type: 'thing', re: /帆布包/ },
  { label: '火车', type: 'thing', re: /火车/ },
  { label: '第一份工资', type: 'thing', re: /工资/ },
  { label: '阿良', type: 'person', re: /阿良/ },
  { label: '姑姑', type: 'person', re: /姑姑/ },
  { label: '沈老师', type: 'person', re: /沈老师/ },
  { label: '林秋月', type: 'person', re: /秋月/ },
  { label: '李文静', type: 'person', re: /李文静/ },
  { label: '嘉兴南湖', type: 'place', re: /南湖|嘉兴/ },
  { label: '图书馆', type: 'place', re: /图书馆/ },
  { label: '供销社', type: 'place', re: /供销社/ },
  { label: '柳湾村', type: 'place', re: /柳湾/ },
  { label: '北戴河', type: 'place', re: /北戴河/ },
  { label: '县城东街', type: 'place', re: /东街/ },
  { label: '缝纫机', type: 'thing', re: /缝纫机/ },
  { label: '收音机', type: 'thing', re: /收音机/ },
  { label: '冰箱', type: 'thing', re: /冰箱/ },
  { label: '红包', type: 'thing', re: /红包/ },
  { label: '苹果箱', type: 'thing', re: /苹果箱/ },
  { label: '修理铺', type: 'thing', re: /修理铺/ },
  { label: '木刨子', type: 'thing', re: /木刨/ },
  { label: '铃铛', type: 'thing', re: /铃铛/ },
  { label: '花裙子', type: 'thing', re: /裙子/ },
  { label: '金婚', type: 'thing', re: /金婚/ },
  { label: '葱花饼', type: 'thing', re: /葱花饼/ },
  { label: '纸船', type: 'thing', re: /纸船/ },
  { label: '搪瓷杯', type: 'thing', re: /搪瓷杯/ },
  { label: '风车', type: 'thing', re: /风车/ },
  { label: '速写簿', type: 'thing', re: /速写簿/ },
  { label: '粽子', type: 'thing', re: /粽/ },
  { label: '水彩', type: 'thing', re: /水彩/ },
  { label: '书包', type: 'thing', re: /书包/ },
  { label: '陈荣根', type: 'person', re: /陈荣根/ },
  { label: '徐兰英', type: 'person', re: /徐兰英/ },
  { label: '陈舟', type: 'person', re: /陈舟/ },
  { label: '鸿飞', type: 'person', re: /鸿飞|豆豆/ },
  { label: '王阿婆', type: 'person', re: /王阿婆/ },
  { label: '外婆', type: 'person', re: /外婆/ },
  { label: '周老师', type: 'person', re: /周老师/ },
  { label: '顾老师', type: 'person', re: /顾老师/ },
  { label: '小满', type: 'person', re: /小满/ },
  { label: '老孙', type: 'person', re: /老孙/ },
  { label: '周守义', type: 'person', re: /守义/ },
  { label: '赵大勇', type: 'person', re: /赵大勇/ },
  { label: '建平', type: 'person', re: /建平/ },
  { label: '晓燕', type: 'person', re: /晓燕/ },
  { label: '周悦', type: 'person', re: /周悦/ },
  { label: '春梅', type: 'person', re: /春梅/ },
  { label: '师傅', type: 'person', re: /师傅/ },
  { label: '嘉兴一中', type: 'place', re: /嘉兴一中/ },
  { label: '文化馆', type: 'place', re: /文化馆/ },
  { label: '红旗小学', type: 'place', re: /红旗小学/ },
  { label: '王江泾', type: 'place', re: /王江泾/ },
  { label: '杭州西湖', type: 'place', re: /杭州|西湖|苏堤/ },
  { label: '北京故宫', type: 'place', re: /故宫|北京/ },
  { label: '乌镇', type: 'place', re: /乌镇/ },
  { label: '照相馆', type: 'place', re: /照相馆/ },
  { label: '外滩', type: 'place', re: /外滩|黄浦江/ },
  { label: '县农机修配厂', type: 'place', re: /农机修配厂/ },
  { label: '1964 年', type: 'time', re: /一九六四/ },
  { label: '1965 年', type: 'time', re: /一九六五/ },
  { label: '1969 年', type: 'time', re: /一九六九/ },
  { label: '1972 年', type: 'time', re: /一九七二/ },
  { label: '1975 年', type: 'time', re: /一九七五/ },
  { label: '1976 年', type: 'time', re: /一九七六/ },
  { label: '1978 年', type: 'time', re: /一九七八/ },
  { label: '1985 年', type: 'time', re: /一九八五/ },
  { label: '1993 年', type: 'time', re: /一九九三/ },
  { label: '2001 年', type: 'time', re: /二〇〇一/ },
  { label: '2008 年', type: 'time', re: /二〇〇八/ },
  { label: '2012 年', type: 'time', re: /二〇一二/ },
  { label: '退休那年', type: 'time', re: /退休那天|退休那年/ },
  { label: '电视机', type: 'thing', re: /电视机/ },
  { label: '石榴树', type: 'thing', re: /石榴/ },
  { label: '黑板报', type: 'thing', re: /黑板报/ },
  { label: '石膏像', type: 'thing', re: /石膏像/ },
  { label: '自行车', type: 'thing', re: /自行车/ },
  { label: '梧桐树', type: 'thing', re: /梧桐/ },
  { label: '珍珠婚', type: 'thing', re: /珍珠婚/ },
  { label: '象棋', type: 'thing', re: /象棋|下棋/ },
  { label: '蓝印花布', type: 'thing', re: /蓝印花布/ },
  { label: '乌篷船', type: 'thing', re: /乌篷船/ },
  { label: '小木桶', type: 'thing', re: /小木桶/ },
  { label: '裁缝剪子', type: 'thing', re: /剪子/ },
  { label: '红棉袄', type: 'thing', re: /棉袄/ },
  { label: '旗袍', type: 'thing', re: /旗袍/ },
  { label: '软尺', type: 'thing', re: /软尺/ },
  { label: '高铁', type: 'thing', re: /高铁/ },
  { label: '红领巾', type: 'thing', re: /红领巾/ },
]

/** 人物与人物、人物与地点之间已知的关系（两头都出现在图谱里才会连上）。'elder' 指讲述者本人。 */
const RELATIONS: [string, string, string][] = [
  ['elder', '林秋月', '妻子'], ['elder', '陈舟', '儿子'], ['elder', '陈荣根', '父亲'], ['elder', '徐兰英', '母亲'], ['elder', '鸿飞', '孙辈'],
  ['陈舟', '李文静', '夫妻'], ['陈舟', '鸿飞', '父子'], ['李文静', '鸿飞', '母子'], ['陈荣根', '徐兰英', '夫妻'],
  ['elder', '阿良', '儿时玩伴'], ['elder', '沈老师', '小学图画老师'], ['elder', '周老师', '中学班主任'], ['elder', '顾老师', '素描老师'],
  ['elder', '老孙', '同事、棋友'], ['elder', '小满', '学生'], ['elder', '外婆', '外婆'], ['elder', '王阿婆', '邻居'],
  ['林秋月', '图书馆', '工作地'], ['elder', '嘉兴南湖', '出生地'], ['elder', '红旗小学', '任教'], ['elder', '嘉兴一中', '就读'], ['elder', '文化馆', '学画'],
  ['小满', '杭州西湖', '后来在杭州教书'], ['外婆', '王江泾', '住在'], ['陈荣根', '小木桶', '亲手箍的'], ['林秋月', '搪瓷杯', '一起用的'],
  ['elder', '周守义', '丈夫'], ['elder', '建平', '儿子'], ['elder', '晓燕', '女儿'], ['elder', '周悦', '孙女'], ['elder', '春梅', '儿时伙伴'],
  ['周守义', '建平', '父子'], ['周守义', '晓燕', '父女'], ['建平', '晓燕', '兄妹'], ['周守义', '赵大勇', '发小'], ['elder', '师傅', '裁剪师傅'],
  ['elder', '柳湾村', '出生地'], ['elder', '供销社', '任职'], ['elder', '裁缝剪子', '用了三十年'], ['elder', '缝纫机', '最亲的伙伴'], ['elder', '县农机修配厂', '婚后住的家属院'],
]

const textOf = (s: Story) => [s.title, s.summary, s.original, ...s.segments.map(x => x.text), ...s.segments.map(x => x.flag ?? '')].join('\n')

/** 简单的确定性伪随机，保证每次打开的初始布局一致 */
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }

export function buildGraph(stories: Story[], elderName: string): Graph {
  const nodes: GNode[] = []; const links: GLink[] = []
  const rand = rng(20261219)
  const add = (n: Omit<GNode, 'x' | 'y' | 'vx' | 'vy'>, ring: number) => {
    const ang = rand() * Math.PI * 2
    const node: GNode = { ...n, x: Math.cos(ang) * ring * (0.7 + rand() * 0.6), y: Math.sin(ang) * ring * (0.7 + rand() * 0.6), vx: 0, vy: 0 }
    nodes.push(node); return node
  }
  add({ id: 'elder', type: 'elder', label: elderName, r: 27 }, 0)
  const topics = TOPICS.filter(t => stories.some(s => s.topic === t))
  for (const t of topics) { add({ id: `t:${t}`, type: 'topic', label: t, r: 19 }, 90); links.push({ a: 'elder', b: `t:${t}`, len: 125, kind: 'HAS_TOPIC' }) }
  for (const s of stories) {
    add({ id: `s:${s.id}`, type: 'story', label: s.title, r: 15, storyId: s.id, confirmed: s.status === 'confirmed' }, 160)
    links.push({ a: `t:${s.topic}`, b: `s:${s.id}`, len: 110, kind: 'HAS_STORY' })
  }
  for (const e of ENTITIES) {
    const hit = stories.filter(s => e.re.test(textOf(s)))
    if (hit.length === 0) continue
    add({ id: `e:${e.label}`, type: e.type, label: e.label, r: 10 + Math.min(hit.length, 3) * 1.5 }, 230)
    for (const s of hit) links.push({ a: `s:${s.id}`, b: `e:${e.label}`, len: 85, kind: 'MENTIONS' })
  }
  for (const s of stories) {
    s.segments.filter(g => g.flag).forEach(g => {
      add({ id: `d:${g.id}`, type: 'doubt', label: '待确认', r: 11, storyId: s.id, detail: g.flag ?? '' }, 230)
      links.push({ a: `s:${s.id}`, b: `d:${g.id}`, len: 70, kind: 'HAS_DOUBT' })
    })
  }
  const idOf = (x: string) => (x === 'elder' ? 'elder' : `e:${x}`)
  const have = new Set(nodes.map(n => n.id))
  for (const [a, b, label] of RELATIONS) if (have.has(idOf(a)) && have.has(idOf(b))) links.push({ a: idOf(a), b: idOf(b), len: 105, kind: 'RELATED_TO', label })
  const byId = new Map(nodes.map(n => [n.id, n]))
  const adj = new Map<string, Set<string>>(nodes.map(n => [n.id, new Set<string>()]))
  for (const l of links) { adj.get(l.a)!.add(l.b); adj.get(l.b)!.add(l.a) }
  return { nodes, links, byId, adj }
}

/** 力导向布局的一步：互相排斥、连线像弹簧、整体向中心收拢。 */
export function stepLayout(g: Graph, visible: Set<string>, alpha: number) {
  const ns = g.nodes.filter(n => visible.has(n.id))
  for (let i = 0; i < ns.length; i++) {
    const a = ns[i]
    for (let j = i + 1; j < ns.length; j++) {
      const b = ns[j]
      let dx = b.x - a.x, dy = b.y - a.y
      let d2 = dx * dx + dy * dy
      if (d2 < 1) { dx = Math.random() - .5; dy = Math.random() - .5; d2 = 1 }
      const d = Math.sqrt(d2)
      const f = Math.min(9000 / d2, 16) * alpha
      const ux = dx / d, uy = dy / d
      a.vx -= ux * f; a.vy -= uy * f; b.vx += ux * f; b.vy += uy * f
      const min = a.r + b.r + 16
      if (d < min) { const push = (min - d) * 0.25; a.vx -= ux * push; a.vy -= uy * push; b.vx += ux * push; b.vy += uy * push }
    }
  }
  for (const l of g.links) {
    if (!visible.has(l.a) || !visible.has(l.b)) continue
    const a = g.byId.get(l.a)!, b = g.byId.get(l.b)!
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1
    const f = (d - l.len) * 0.07 * Math.max(alpha, 0.2)
    const ux = dx / d, uy = dy / d
    a.vx += ux * f; a.vy += uy * f; b.vx -= ux * f; b.vy -= uy * f
  }
  for (const n of ns) {
    n.vx -= n.x * 0.006 * alpha; n.vy -= n.y * 0.006 * alpha
    if (n.fx != null && n.fy != null) { n.x = n.fx; n.y = n.fy; n.vx = n.vy = 0; continue }
    n.vx *= 0.82; n.vy *= 0.82
    n.x += n.vx; n.y += n.vy
  }
}

export const bounds = (g: Graph, visible: Set<string>) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const n of g.nodes) if (visible.has(n.id)) { x0 = Math.min(x0, n.x - n.r - 30); x1 = Math.max(x1, n.x + n.r + 30); y0 = Math.min(y0, n.y - n.r - 8); y1 = Math.max(y1, n.y + n.r + 26) }
  return isFinite(x0) ? { x0, y0, x1, y1 } : { x0: -100, y0: -100, x1: 100, y1: 100 }
}

// ------------------------------------------------------------ 导出，方便导入图数据库
const NEO_LABEL: Record<NodeType, string> = { elder: 'Elder', topic: 'Topic', story: 'Story', person: 'Person', place: 'Place', time: 'Time', thing: 'Thing', doubt: 'Doubt' }
const REL_NAME: Record<string, string> = { HAS_TOPIC: '包含主题', HAS_STORY: '包含故事', MENTIONS: '提到', HAS_DOUBT: '有待确认', RELATED_TO: '关系' }

export function exportGraph(g: Graph, stories: Story[], elder: string) {
  const sById = new Map(stories.map(s => [s.id, s]))
  const nodes = g.nodes.map(n => {
    const s = n.storyId ? sById.get(n.storyId) : undefined
    const props: Record<string, string | number | boolean> = { name: n.label }
    if (n.type === 'story' && s) Object.assign(props, { topic: s.topic, teller: s.teller, summary: s.summary, status: s.status, durationSec: s.duration, date: new Date(s.date).toISOString().slice(0, 10) })
    if (n.type === 'doubt') props.detail = n.detail ?? ''
    if (['person', 'place', 'time', 'thing'].includes(n.type)) props.storyCount = (g.adj.get(n.id) ?? new Set()).size
    return { id: n.id, label: NEO_LABEL[n.type], type: n.type, properties: props }
  })
  const relationships = g.links.map((l, i) => ({ id: `r${i + 1}`, from: l.a, to: l.b, type: l.kind, description: REL_NAME[l.kind] ?? l.kind, ...(l.label ? { label: l.label } : {}) }))
  return { elder, exportedAt: new Date().toISOString(), nodeCount: nodes.length, relationshipCount: relationships.length, nodes, relationships }
}

const cq = (v: string | number | boolean) => (typeof v === 'string' ? `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ')}'` : String(v))
/** Neo4j 的 Cypher 建图语句：粘贴进 Neo4j Browser 就能导入 */
export function toCypher(g: Graph, stories: Story[], elder: string) {
  const d = exportGraph(g, stories, elder)
  const out: string[] = [`// ${elder} 的人生图谱 · ${d.nodeCount} 个节点 · ${d.relationshipCount} 条关系`]
  for (const n of d.nodes) out.push(`CREATE (:${n.label} {id: ${cq(n.id)}, ${Object.entries(n.properties).map(([k, v]) => `${k}: ${cq(v)}`).join(', ')}});`)
  for (const r of d.relationships) out.push(`MATCH (a {id: ${cq(r.from)}}), (b {id: ${cq(r.to)}}) CREATE (a)-[:${r.type}${'label' in r ? ` {label: ${cq((r as { label: string }).label)}}` : ''}]->(b);`)
  return out.join('\n') + '\n'
}
