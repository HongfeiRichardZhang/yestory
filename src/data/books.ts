const B = import.meta.env.BASE_URL

export interface Book {
  id: string
  title: string
  teller: string        // 讲述人
  family: string
  dedication: string    // 讲给谁听
  memories?: number     // 记忆条数（原书目未提供时留空）
  pages: number
  dir: string           // public/books/<dir>/p-01.webp …
}

/** 预设的三本已出版回忆集（演示档案）。页面图片由 PDF 转出，放在 public/books/ 下。 */
export const BOOKS: Book[] = [
  { id: 'zaoshu', title: '枣树下的竹竿', teller: '周守义', family: '周家', dedication: '讲给小满的故事', memories: 64, pages: 28, dir: 'zaoshu' },
  { id: 'chelin', title: '车铃响了两下', teller: '周守义', family: '周家', dedication: '讲给小满的故事 · 肖像版', pages: 24, dir: 'chelin' },
  { id: 'liu', title: '针线里的春秋', teller: '刘桂芳', family: '周家', dedication: '漫画传记', memories: 13, pages: 11, dir: 'liu' },
  { id: 'zhichuan', title: '纸船与风车', teller: '陈海生', family: '陈家', dedication: '讲给豆豆的故事', memories: 32, pages: 16, dir: 'zhichuan' },
]

export const pageUrl = (b: Book, n: number) => `${B}books/${b.dir}/p-${String(n).padStart(2, '0')}.webp`
