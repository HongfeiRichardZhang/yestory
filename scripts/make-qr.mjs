// 用法：npm run qr -- https://你的域名.vercel.app
// 生成 qr.png（带白边，扫码更稳）和终端预览
import QRCode from 'qrcode'

const url = process.argv[2]
if (!url || !/^https:\/\//.test(url)) {
  console.error('请传入 https 开头的线上网址，例如：npm run qr -- https://yestory.vercel.app')
  process.exit(1)
}
await QRCode.toFile('qr.png', url, { width: 900, margin: 4, errorCorrectionLevel: 'M', color: { dark: '#2B3228', light: '#FFFFFF' } })
console.log(await QRCode.toString(url, { type: 'terminal', small: true }))
console.log(`已生成 qr.png → ${url}`)
