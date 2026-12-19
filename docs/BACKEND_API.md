# 昔语 数字人后端接口说明(给网页版对接用)

来源:iOS 端 `FamilyMemory/Avatar/AvatarAPI.swift`、`AvatarSession.swift`、`AvatarAudio.swift`。
当前网页版的数字人是**纯前端模拟**(`src/screens/Avatar.tsx`、`src/lib/avatarDemo.ts`),尚未连接真实后端。

## 0. 先看这里:网页直连的三个障碍

1. **配对串是凭据**,绝不能写进前端代码、仓库或聊天。网页版要对接,必须由「自己的中转服务」持有它,浏览器只和中转服务通信。
2. 后端在私有网络(Tailscale `100.x` 或局域网 `10.x / 172.16-31.x / 192.168.x`)里,公网网页访问不到。
3. 后端使用**自签证书**,iOS 端靠「证书 SHA-256 指纹固定」放行;浏览器无法这样做。

结论:不要让浏览器直连。推荐做一层**网关(BFF)**:
浏览器 ⇄(公网 HTTPS/WSS,带自己的会话鉴权与限流)⇄ 网关 ⇄(私网,持有配对串、固定证书指纹)⇄ 数字人服务。
网关对浏览器暴露的接口,可以直接沿用下面的格式。

## 1. 配对串格式

`RBCC1|<host>|<port>|<certSha256Hex>|<token>`

| 段 | 含义 | 校验 |
|---|---|---|
| RBCC1 | 版本标识 | 固定 |
| host | 服务 IPv4 | `100.64–127.x`(排除 100.100.100.100)、`10.x`、`172.16–31.x`、`192.168.x` |
| port | 端口 | 1024–65535 |
| certSha256Hex | 服务端叶子证书 DER 的 SHA-256 | 64 位小写十六进制 |
| token | 鉴权令牌 | 43 位 `[A-Za-z0-9_-]`;约 2 小时有效 |

## 2. HTTP 接口(HTTPS,pinned 证书)

所有请求带头 `Authorization: Bearer <token>`,响应用 `Content-Length`(不使用分块传输),单个响应 ≤ 5 MiB,不跟随重定向,不用 Cookie。

| 方法与路径 | 作用 | 响应 |
|---|---|---|
| `GET /families` | 家庭列表 | JSON,见下 |
| `GET /portrait.png?family=<id>` | 家庭头像(静态人像) | PNG 二进制 |
| `GET /voice-status` | 语音服务是否就绪 | `{"ready": true}` |

`/families` 响应:

```json
{
  "families": [
    {
      "id": "family-a",
      "name": "…", "user": "…", "family": "…",
      "personality": "…", "voice": "…",
      "device_id": "…",          // 可选
      "audio_only": false          // 可选;true 表示只有语音、没有人像视频
    }
  ],
  "default": "family-a",
  "choose": false                  // 可选;是否允许选择家庭
}
```

App 只使用 `id == "family-a"`(周守义,周家),其他家庭一律忽略。

状态码:200 成功;401 令牌过期/被撤销/网络不在允许范围;403 家庭不可用或无权限;502 对话服务暂不可用。

## 3. 实时会话(WebSocket)

- 地址:`wss://<host>:<port>/live?family=<familyId>`
- 子协议:`rbcc.av2`(握手后必须协商成功,否则断开)
- 头:`Authorization: Bearer <token>`
- 单条消息上限 4 MiB;客户端需自动回应 ping。

### 3.1 客户端 → 服务端(文本帧,JSON)

| action | 字段 | 说明 |
|---|---|---|
| `ask` | `id`(轮次号,从 1 递增), `text`(≤300 个 Unicode 字符) | 文字提问 |
| `listen` | `id` | 请求开始语音输入;服务端回 `listening` 后再发音频 |
| `finish` | `id` | 语音输入结束 |
| `interrupt` | `id`(轮次号 +1) | 打断当前回答 |
| `example` | `id` | 播放示例(仅 family-a) |
| `video_fps` | `fps`(10/15/20/25) | 设置视频帧率,连接后立即发送一次 |
| `seen` | `id`, `offset` | 视频帧确认,至少间隔 100 ms 发一次 |

### 3.2 客户端 → 服务端(二进制帧,上行录音)

16 kHz、单声道、16 位小端 PCM,每包 2560 字节(80 ms)。单次录音最长约 29 秒,到时自动结束并发 `finish`。

### 3.3 服务端 → 客户端(文本帧,JSON)

字段:`id`、`event`、`error`、`text`、`note`、`sources:[{title}]`、`uncertain`。

- 含 `error`:连接失败,展示 error 文本并断开。
- `event: "audio_only"`:本次只有语音,无视频;视为已就绪。
- 其余事件仅在 `id` 等于当前轮次时处理:

| event | 含义 |
|---|---|
| `listening` | 服务端已准备好,可以开始发送录音 |
| `partial` | 语音识别中间结果(`text`) |
| `question` | 确认后的提问(`text`)与引用来源(`sources[].title`,即「口述记忆」标题) |
| `delta` | 回答的增量文字(`text`),需拼接 |
| `audio` | 回答语音即将开始 |
| `queued` | 本轮语音已全部下发完,等播放完即可结束 |
| `stopped` | 已被打断 |
| `issue` | 本轮失败,`note` 为提示 |

### 3.4 服务端 → 客户端(二进制帧,音视频)

包头 12 字节,小端:

| 偏移 | 长度 | 含义 |
|---|---|---|
| 0 | 4 | 标签 ASCII:`PCM2`(音频)或 `JPG2`(视频帧 JPEG) |
| 4 | 4 | uint32 轮次号 `turn`(0 表示待机图) |
| 8 | 4 | uint32 `offset`:该包起点,单位是 **16 kHz 单声道采样数**(不是字节),必须 < 960000 |
| 12 | … | 负载 |

规则:
- `JPG2` 且 `turn == 0`:待机图(idle),收到即视为连接就绪。
- `PCM2` 负载:16 kHz、单声道、16 位小端 PCM;`turn > 0`,字节数为偶数,≤ 32000;包的 `offset` 必须等于已收采样数(连续),不连续就报错重连。
- `JPG2`(turn>0):口型视频帧,按 `offset` 与音频播放位置对齐显示;滞后超过约 2560 采样(160 ms)的帧丢弃。
- 音频起播延迟:纯语音约 45 ms,有视频约 780 ms(缓冲)。

### 3.5 典型流程

文字提问:`connect → (idle JPG2 turn=0 / audio_only) → ask{id:1} → question → delta* → audio → PCM2*/JPG2* → queued → 播放完毕 → 可再问`

语音提问:`listen{id} → listening → 上行二进制录音包 → finish{id} → partial* → question → …(同上)`

### 3.6 超时参考

连接 40 s、等待回复 75 s、播放 100 s、等待麦克风 12 s。

## 4. 网页版对接建议

1. 网关暴露 `GET /api/families`、`GET /api/portrait`、`GET /api/voice-status`、`WS /api/live`,格式照搬上面,但鉴权换成网页自己的会话或访客限流,不要把私网令牌下发给浏览器。
2. 浏览器端:
   - WebSocket 用 `binaryType = "arraybuffer"`,二进制帧按 3.4 解析。
   - 播放用 Web Audio(AudioWorklet 或 `AudioBufferSourceNode`),按 `offset/16000` 秒调度;视频帧在 `<canvas>` 上按音频时钟对齐绘制。
   - 录音用 `getUserMedia` + AudioWorklet,重采样到 16 kHz 后切成 2560 字节包发送(**需要 HTTPS**)。
   - 浏览器 WebSocket 无法自定义 `Authorization` 头,网关需要改用短时 ticket(放在 URL 或子协议里)。
3. 网页端要改的位置:`src/screens/Avatar.tsx`、`src/lib/avatarDemo.ts`(替换为真实客户端,例如新建 `src/lib/avatarLive.ts`)。其余页面(记忆库、回忆录、家庭等)仍是模拟数据,见 `src/data/mock.ts`。

## 5. 安全提醒

- 不要把配对串、令牌、证书指纹、服务器 IP 写进前端代码、仓库、文档或发给任何 AI。
- 请队友在联调结束后撤销该配对串。
