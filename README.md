# 昔语 · Yestory Web（PWA 演示版）

`FamilyMemory`（SwiftUI）的网页版：家人端控制台。手机浏览器扫码即用，无需安装、无需登录。
本目录是独立项目，没有改动任何 iOS 代码。

## 技术架构分析（iOS → Web 对照）

| iOS | Web |
|---|---|
| SwiftUI + `@Observable AppStore`（全部本地 Mock 数据） | React 19 + TypeScript + zustand（`src/store.ts` 一一对应） |
| `Theme` 颜色 / 圆角 / 字体 | Tailwind v4 `@theme`（`src/index.css`），数值与 iOS 一致 |
| TabView + NavigationStack | 自绘悬浮标签栏 + 每个标签独立导航栈，浏览器返回键 / 边缘返回手势可用 |
| AVAudioPlayer + 内置 `story-1..5.m4a` | `HTMLAudioElement`，同一批录音放在 `public/voice` |
| 数字人（唯一连真实后端，私有网络 + 配对串） | **演示模式**：回答取自示例故事原话（见下） |
| 电子书（本地生成 HTML） | 浏览器内生成并可下载同样的 HTML |

**后端复用说明**：除数字人外，iOS 本身没有后端，所有数据都是本地 Mock，所以网页版同样使用 `src/data/mock.ts`。
数字人后端在私有网络里、需要配对串这种凭证，不能（也不应）从公网网页访问，也**不要把配对串放进网页**，因此网页版为模拟演示，界面上有明确标注。

## 本地运行

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # 产物在 dist/
```

## 部署到 Vercel

```bash
npx vercel login   # 浏览器里登录你自己的账号
npx vercel --prod  # 一路回车；框架会自动识别为 Vite
```

`vercel.json` 已配置 SPA 回退、Service Worker 不缓存、录音长缓存。部署完成后拿到网址，生成二维码：

```bash
npm run qr -- https://你的项目.vercel.app
```

得到 `qr.png`，印出来或放进 PPT 即可，扫码直接体验。

## PWA

首次打开后会缓存页面与录音，可离线使用。iPhone：Safari → 分享 → 添加到主屏幕；Android：Chrome 菜单 → 安装应用。

## 目录

```
src/App.tsx          标签栏、导航栈、转场
src/store.ts         状态与业务动作（对应 iOS AppStore）
src/screens/         总览 / 记忆库 / 数字人 / 回忆录 / 家庭 / 二级页 / 弹层
src/components/      UI 组件、播放器
src/data/            Mock 数据与类型
```
