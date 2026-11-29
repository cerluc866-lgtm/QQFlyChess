# 情侣双人飞行棋 Web 游戏：开源项目调研

> 调研时间：2026-11-29  
> 调研目标：为一个「手机 / 电脑浏览器直接打开」的情侣双人飞行棋，找到可参考的产品、玩法、技术与部署方案，并明确哪些能借鉴、哪些不能直接复用。  
> 调研方式：GitHub 仓库 README、核心代码、许可证与在线 Demo 交叉核对。Star 数只代表社区关注度，不代表代码质量。

---

## 1. 结论先行

1. **市面上叫「情侣飞行棋」的产品，绝大多数不是传统四色飞行棋。** 它们通常是「一张 7×7 / 蛇形棋盘 + 每人一枚棋子 + 掷骰 + 落格抽情侣任务」的轻量约会游戏。真正实现传统四飞机、起飞、跳跃、撞子的项目，反而大多是通用 Ludo，不以情侣为主题。
2. **本地同屏是被验证最多的形态。** 446 Star 的 `woniu9524/couple-flying-chess`、其衍生版 `Youlookfunny/couple-flying-chess` 都是单设备轮流玩 + 本地存档；在线版反而部署复杂、成本高。`love-ludo` 作者甚至明确建议普通用户玩本地版。
3. **最值得借鉴的是「任务内容系统 + 棋盘事件 + 轻量交互」，不是复杂联机。** 主题包、自定义任务、按性别/角色过滤、换一个任务、场景卡、终点奖励，是这类游戏真正的复玩点。
4. **在线双设备是加分项，但不是首版必需项。** 如果首版就做联机，技术复杂度和运维成本会显著上升；更稳妥的路线是「本地同屏 MVP → 同一套规则引擎接在线房间」。
5. **许可证是本次调研最大的坑。** 除 `Khushi25sharma/ludo` 是 MIT 外，几个最热门的情侣飞行棋仓库都没有 LICENSE 文件；`love-ludo` 是 GPL-2.0；`jsntcheng/xxx_party_game` 也没有许可证。**建议全部重写代码与视觉资产，只借鉴不受版权保护的玩法、交互模式与架构思想。**
6. **产品机会：把「经典飞行棋的仪式感」和「情侣任务的互动性」合并，但把规则压到 20–30 分钟一局。** 不做四架飞机、不做淘汰、不做复杂结算；用一条有章节感的航线、两枚纸飞机、一副可自定义的任务卡，把重点放在两个人真正发生互动。

---

## 2. 候选项目对比

### 2.1 总表

| 项目 | Star | 技术栈 | 玩法 | 双人方式 | 许可证 | 参考价值 |
|---|---:|---|---|---|---|---|
| [woniu9524/couple-flying-chess](https://github.com/woniu9524/couple-flying-chess) | 446 | React 18 + Vite + TS + Tailwind | 7×7 螺旋 49 格，幸运/陷阱，任务包，AI 导入 | 单设备轮流 + localStorage | **无 LICENSE**（README 写 MIT，但仓库无文件） | ★★★★★ 产品形态与内容系统 |
| [woniu9524/love-ludo](https://github.com/woniu9524/love-ludo) | 138 | Next.js + Supabase（Auth/Postgres/Realtime） | 7×7 螺旋，幸运星/陷阱/撞机，执行者/观察者判定 | 在线房间 + 账号 | **GPL-2.0** | ★★★☆ 联机流程与任务判定 |
| [jsntcheng/xxx_party_game](https://github.com/jsntcheng/xxx_party_game) | 24 | Next.js 16 + React 19 + TS + Tailwind 4 + MySQL/JSON | 48 格 + 终点区，13 种格子，场景卡，共享计时器 | 在线房间（1 秒轮询 + CAS）+ 同屏 | **无 LICENSE** | ★★★★★ 规则引擎与联机架构 |
| [Youlookfunny/couple-flying-chess](https://github.com/Youlookfunny/couple-flying-chess) | 17 | React 18 + Vite + TS + Tailwind + Supabase JS | 飞行棋 + 抽卡 + 扫雷 + 姿势 + 骰子五种模式 | 单设备 + localStorage | **无 LICENSE**（README 写 MIT） | ★★★☆ 多功能入口与 AI 导入 UI |
| [Khushi25sharma/ludo](https://github.com/Khushi25sharma/ludo) | 0 | 原生 HTML/CSS/JS + Bootstrap | 传统 Ludo，2–4 人，掷 6 起飞、撞子、安全格 | 单设备 | **MIT** | ★★★☆ 传统规则与可复用实现 |
| [zzz1275/feixinqi_zzz](https://github.com/zzz1275/feixinqi_zzz) | 0 | Node.js + Express + Socket.IO + 原生前端 | 传统飞行棋，2–4 人，掷 6 起飞、撞子 | 在线房间 | **无 LICENSE**（README 写“仅供学习”） | ★★☆ Socket.IO 房间模型 |
| [kensindyliu/aeroplaneChess](https://github.com/kensindyliu/aeroplaneChess) | 0 | 原生 HTML/CSS/JS | 60 格环形，人机对战 | 单人 vs 随机电脑 | **无 LICENSE** | ★☆ 最简回合循环 |

> 许可证核验时间：2026-11-29。README 里写 MIT 但仓库没有 LICENSE 文件，不能视为有效授权；转载/复用前应直接联系作者。

---

### 2.2 woniu9524/couple-flying-chess（最值得研究的产品样本）

- 在线体验：<https://cpfly.top/>
- 定位：情侣互动飞行棋，手机竖屏，单设备轮流玩。
- 核心设计：
  - 7×7 螺旋路径，共 49 格，起点到终点一条线。
  - 格子分「幸运 / 陷阱 / 普通」，落格抽任务，任务有接受/拒绝。
  - 双方各自选择任务主题包；主题有适用对象（通用 / 男方 / 女方）。
  - 支持自定义主题、增删任务、AI 批量导入任务。
  - 进度与主题存 localStorage，刷新可继续。
- 优点：
  - 产品闭环最短：选主题 → 开始 → 掷骰 → 抽卡 → 结束，没有账号和房间负担。
  - 任务内容系统是核心资产，用户愿意为「自己的题库」留下来。
  - 移动端优先的深色玻璃拟态 UI，氛围统一。
- 局限：
  - 页面固定 `max-width: 430px`，桌面端只是居中的手机壳，浪费大屏。
  - 7×7 中 16 格幸运、16 格陷阱，随机事件密度过高，容易打断聊天节奏。
  - 没有真正的「经典飞行棋」机制，起飞、跳跃、撞子都没有。
  - 没有在线联机；没有 PWA/离线能力。
  - 仓库无 LICENSE；README 的 MIT 声明缺少文件支撑。
- 可借鉴：单设备优先、主题包、任务接受/拒绝、7×7 方阵、移动端氛围。
- 不照搬：手机壳式桌面布局、过高的随机格比例、无授权代码与素材。

---

### 2.3 jsntcheng/xxx_party_game（最值得研究的架构样本）

- 在线体验：<https://v0-board-game-rules.vercel.app>
- 定位：双人（情侣）飞行棋，同时支持在线房间与同屏。
- 技术栈：Next.js 16 App Router、React 19、TypeScript、Tailwind CSS 4、Radix UI、Framer Motion、MySQL 或 JSON 文件、Vitest。
- 核心设计：
  - 棋盘为 48 个任务格 + 最多 6 个终点区格 + 终点，8 列蛇形排列。
  - 格子类型：甜蜜任务、真心话、大冒险、亲亲、抱抱、惩罚、奖励、前进、后退、停一轮、再掷一次、交换位置、终点冲刺。
  - 规则引擎是纯函数：`applyAction(snapshot, action, ctx) → 新快照`，前后端共用。
  - 服务端权威：服务端执行规则、生成随机数；客户端只提交动作。
  - 房间有递增 `version`，提交带 `baseVersion`，冲突返回 409 并用 CAS 防并发覆盖。
  - 每个座位独立 token，只能操作自己的回合；刷新可重连。
  - 同屏模式复用同一套规则，只是 `actor = null`。
  - 共享倒计时用绝对时间 `endsAt`，避免高频同步。
  - 配置（任务、棋盘长度、固定格、场景卡、终点奖励）可导出/导入 JSON。
- 优点：
  - 规则/渲染/传输分层非常干净，是本次调研中最适合作为架构参考的项目。
  - 同屏与在线共用引擎，避免两套逻辑。
  - 任务按性别过滤、甜蜜任务现抽、每格一次「换一个」等细节考虑周到。
  - 有单元测试，覆盖规则引擎、配置校验、房间服务与安全。
- 局限：
  - 在线同步是 1 秒轮询，不是真正实时；对「掷骰后对方立刻看到」的体验有延迟。
  - Next.js + MySQL/JSON 的部署复杂度，对情侣自用产品偏重。
  - 没有 LICENSE，不能直接复制代码。
  - 信息密度偏高，移动端首屏需要更轻的引导。
- 可借鉴：纯函数引擎、动作/快照模型、同屏与在线共用、配置版本化、座位 token、CAS、事件序号驱动动画。
- 不照搬：轮询方案、Next.js 全栈绑定、复杂 13 类格子、无授权代码。

---

### 2.4 woniu9524/love-ludo（在线形态与任务判定的参考）

- 在线体验：<https://cpfly.top/>（作者说明在线版已不提供，Vercel 免费层撑不住）
- 技术栈：Next.js + React 19 + Supabase（Auth、Postgres、RLS、Realtime）+ Tailwind + Radix + OpenRouter。
- 核心设计：
  - 7×7 螺旋 49 格；双方各自选择主题题库。
  - 幸运星：掷骰者从自己的题库给对方出任务；陷阱：对方从对方题库给你出任务；撞机：两子重合触发任务。
  - 执行者先点「完成任务」，观察者再判定「已执行 / 未执行」；未执行随机后退 0–3 格。
  - 对局结束归档到 `game_history`，可追溯任务完成情况。
  - 支持随机账号注册、AI 生成任务、偏好标签。
- 优点：
  - 「执行者 / 观察者」把线下任务变成了可结算的游戏动作，适合在线。
  - 历史归档给「回忆」价值，不只是输赢。
  - Supabase Realtime 比轮询更接近真实联机。
- 局限：
  - 账号、数据库、RLS、Realtime、AI Key，部署门槛对普通情侣过高；作者自己也不推荐。
  - GPL-2.0 具有传染性，商业闭源产品不能直接复用。
  - 内置任务含成人向内容，公开传播有年龄与合规风险。
  - 强制对方判定，容易把亲密互动变成「打卡监督」。
- 可借鉴：在线房间的完整状态机、任务判定、对局归档、Realtime 思路。
- 不照搬：账号体系、GPL 代码、成人内容默认值、强制判定。

---

### 2.5 Youlookfunny/couple-flying-chess（多功能入口的参考）

- 在线体验：<https://youlookfunny.github.io>
- 定位：在原版基础上扩展出飞行棋、抽卡、扫雷、姿势卡、骰子五种模式。
- 技术栈：React 18 + Vite + TS + Tailwind + Supabase JS。
- 可借鉴：
  - 首页用「模式选择 + 双方主题选择」组织内容，扩展性好。
  - AI 导入弹窗的交互：粘贴文本 → 解析 → 预览 → 批量导入。
  - 任务卡全屏弹层、深色玻璃拟态、手机安全区处理。
- 风险：
  - 五种模式导致代码与内容边界膨胀，首版不应该这样做。
  - 仍是 430px 手机壳布局，桌面体验没有真正设计。
  - 部分内容偏成人向，不适合作为公开默认内容。
  - 无 LICENSE。

---

### 2.6 传统 Ludo 项目（规则与 MIT 参考）

#### Khushi25sharma/ludo

- 技术：原生 HTML/CSS/JS + Bootstrap；MIT。
- 规则：2–4 人、掷 6 起飞、掷 6 加一次、撞子回基地、安全格、四枚棋子全部到终点获胜。
- 价值：
  - 如果最终选择「经典四飞机」路线，这是许可证最干净的规则/实现参考。
  - 可用它的规则清单做测试用例，但视觉与代码仍建议重写。
- 局限：传统十字棋盘在手机上格子小、路径长、单局 30–60 分钟，不适合情侣约会节奏。

#### zzz1275/feixinqi_zzz

- 技术：Node.js + Express + Socket.IO + 原生 JS；2–4 人在线。
- 价值：Socket.IO 房间、加入/开始/掷骰/移动的消息流，可作为在线模块的最小参考。
- 局限：无许可证、无测试、UI 简单，不适合直接作为生产基础。

#### kensindyliu/aeroplaneChess

- 技术：原生 JS，60 格环形，人机对战。
- 价值：最简「掷骰 → 移动 → 胜负」循环，适合用来验证引擎骨架。
- 局限：没有双人、没有任务、没有联机，参考价值有限。

---

## 3. 横向对比：这类产品到底在卖什么

| 维度 | 传统飞行棋 | 热门「情侣飞行棋」 | 我们的建议 |
|---|---|---|---|
| 核心乐趣 | 策略、运气、撞子、翻盘 | 任务、聊天、惊喜、亲密互动 | **任务与聊天为主，骰子与路径提供节奏** |
| 棋子数量 | 每人 4 架 | 每人 1 枚 | 每人 1 枚 |
| 单局时长 | 30–60 分钟 | 15–40 分钟 | **20–30 分钟（默认 36 格）** |
| 棋盘 | 十字四色，15×15 | 7×7 螺旋或蛇形 | **6×6 蛇形航线（默认）/ 8×6 长航线** |
| 互动 | 撞子、叠子、合作 | 抽卡、完成任务、惩罚/奖励 | **落格抽卡 + 相遇双人任务 + 终点仪式** |
| 联机 | 可做 | 少数做，且部署重 | **首版本地同屏；在线作为第二阶段** |
| 内容 | 固定 | 主题包 / 自定义 / AI | **精选内置 + 轻量自定义 + 导入导出** |
| 设备 | PC 为主 | 手机为主 | **手机竖屏优先，桌面双栏** |

### 3.1 关键洞察

1. **「飞行棋」在这里是氛围和节奏，不是硬核规则。** 用户要的是「掷骰子有惊喜、走格子有期待、落格要互动」，不是研究起飞和撞子。
2. **7×7 螺旋适合手机，但阅读路径成本高。** 玩家很难一眼看出「我离终点还有多远」。蛇形路径 + 每行章节标记更直观。
3. **随机事件不是越多越好。** 16 幸运 + 16 陷阱会让一局变成抽奖，打断任务和聊天。建议 60% 甜蜜任务、20% 问答/冒险、20% 事件格。
4. **自定义是护城河，但首版要克制。** 先给 3–4 个高质量内置包 + 一个「新增/编辑/导入/导出」的简单编辑器；AI 生成放二期。
5. **在线不是体验的分水岭，内容才是。** 最受欢迎的版本恰恰是单设备本地版。
6. **亲密内容需要边界设计。** 必须有「跳过 / 暂停 / 安全词 / 亲密度分级」，否则任务会变成压力。

---

## 4. 可借鉴的设计模式

### 4.1 玩法层

- **一条可读完的路径**：起点 → 若干任务格 → 终点，每 6 格一个章节标记（如「出发」「心动」「默契」「冒险」「靠近」「抵达」）。
- **每人一枚棋子**：降低认知负担，所有注意力留给对方。
- **落格抽卡，而不是格子写死内容**：同一棋盘可以复用不同题库，复玩性来自内容而不是地图。
- **任务可换、可跳过**：每局有限次「换一个」，跳过有轻代价，避免死局和尴尬。
- **终点仪式**：到达终点后不是简单弹「你赢了」，而是抽一张「终点卡」（告白 / 拥抱 / 愿望券），给一局一个情绪落点。
- **可选的「相遇」机制**：两枚棋子落在同一格时，触发双人任务；比撞子回基地更符合情侣主题。
- **不做淘汰、不做回基地、不做停一轮**：这些机制会拉长游戏并制造挫败感。

### 4.2 内容层

- 任务字段：`id / 类型 / 文本 / 适用对象 / 建议时长 / 亲密度 / 标签`。
- 内置包按场景拆：日常甜份、心动问答、一起冒险、异地恋、深夜频道（可选，年龄确认）。
- 性别/角色过滤：不是简单「男/女」，而是 `both / a / b`，由玩家自己认领角色，避免刻板印象。
- 每局抽卡不放回：避免同一张卡重复出现；卡池抽完再洗牌。
- 任务卡显示「建议时长」但不强制倒计时；倒计时是可选紧张感，不是监工。

### 4.3 技术层

- **纯函数规则引擎**：`reduce(snapshot, action, rng) → { state, events }`，前端本地和未来服务端共用。
- **事件序列驱动动画**：引擎只产出事件（掷出 4、移动到 12、抽到任务、回合切换），UI 依次播放；不要直接改 React 状态做动画。
- **棋盘数据与渲染分离**：路径是 `Cell[]`，坐标由布局函数生成；渲染用 DOM + SVG 连线，不用 Canvas，保证文字清晰、可点击、可访问。
- **本地优先**：配置、进度、自定义卡存 localStorage / IndexedDB；刷新恢复；支持导出 JSON。
- **可注入随机源**：本地用 `crypto.getRandomValues` 或 seeded RNG；测试用固定种子复现。
- **配置版本化**：`schemaVersion` + 迁移函数，避免以后加字段把老存档打挂。
- **在线适配器**：把「本地 dispatch」和「在线 submit」抽象成 `GameTransport`；首版不实现网络，但接口留好。

### 4.4 体验层

- 手机竖屏：顶部状态条、中央棋盘、底部骰子/任务抽屉；适配安全区与 360px 宽度。
- 桌面：左侧棋盘，右侧玩家卡、计时器、事件记录；不是把手机壳放大。
- 动效：纸飞机沿路径飞行、落格轻微弹跳、任务卡翻面；支持 `prefers-reduced-motion`。
- 声音：掷骰、纸飞机、完成任务的轻音效；首次点击后解锁音频；可静音。
- 触感：Android 支持 `navigator.vibrate`，iOS 用视觉反馈替代。
- 可访问性：不只靠颜色区分格子；按钮 ≥44px；回合变化用 `aria-live` 播报；键盘可完成全部操作。

---

## 5. 许可证与复用边界

| 项目 | 许可证状态 | 能否复用代码 | 建议 |
|---|---|---|---|
| Khushi25sharma/ludo | MIT | 可以，保留版权声明 | 只参考规则，代码仍建议重写 |
| woniu9524/love-ludo | GPL-2.0 | 可以，但衍生作品需 GPL 开源 | 不做代码复用，避免传染 |
| woniu9524/couple-flying-chess | 无 LICENSE | 不可以 | 只借鉴玩法与产品思路 |
| Youlookfunny/couple-flying-chess | 无 LICENSE | 不可以 | 只借鉴交互模式 |
| jsntcheng/xxx_party_game | 无 LICENSE | 不可以 | 只借鉴架构思想 |
| zzz1275/feixinqi_zzz | 无 LICENSE（README 写仅供学习） | 不可以 | 只借鉴 Socket.IO 流程 |
| kensindyliu/aeroplaneChess | 无 LICENSE | 不可以 | 只借鉴最简循环 |

**执行原则：**

1. 不复制任何仓库的源代码、图片、字体、音效、任务文案。
2. 不复制 UI 的具体视觉表达；只借鉴「信息架构」和「交互模式」。
3. 自己编写规则引擎、棋盘布局、任务卡与视觉资产。
4. 如果未来使用 MIT 代码，保留 `LICENSE` 与版权声明，并在关于页注明。
5. 对外发布前，给本项目加一份明确的 LICENSE（建议 MIT 或保留所有权利，取决于是否开源）。

---

## 6. 参考链接

### 情侣飞行棋

- [woniu9524/couple-flying-chess](https://github.com/woniu9524/couple-flying-chess) · [在线体验](https://cpfly.top/)
- [woniu9524/love-ludo](https://github.com/woniu9524/love-ludo)
- [jsntcheng/xxx_party_game](https://github.com/jsntcheng/xxx_party_game) · [在线体验](https://v0-board-game-rules.vercel.app)
- [Youlookfunny/couple-flying-chess](https://github.com/Youlookfunny/couple-flying-chess) · [在线体验](https://youlookfunny.github.io)

### 传统 Ludo / 飞行棋

- [Khushi25sharma/ludo](https://github.com/Khushi25sharma/ludo)（MIT）
- [zzz1275/feixinqi_zzz](https://github.com/zzz1275/feixinqi_zzz)
- [kensindyliu/aeroplaneChess](https://github.com/kensindyliu/aeroplaneChess)
- [维基百科：飞行棋](https://zh.wikipedia.org/zh-cn/%E9%A3%9B%E8%A1%8C%E6%A3%8B)
- [联众世界：飞行棋玩法](https://www.ourgame.com/game/game-intro-new/h2g/flychess_002.html)

### 技术与体验参考

- [web.dev: PWA](https://web.dev/explore/progressive-web-apps)
- [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [MDN: Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [MDN: Pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)

---

## 7. 对下一步的直接影响

本次调研后已确认产品方向：

1. **玩法**：情侣任务航线（每人一枚纸飞机，落格抽任务），不做传统四飞机。
2. **双人方式**：首版同屏，在线二期。
3. **内容尺度**：可切换私密模式（L1/L2 内置，L3 年龄确认后解锁，默认隐藏）。
4. **视觉**：夜空纸飞机。

完整的需求、玩法规格、页面流程、技术架构与 MVP 范围，见 [product-framework.md](./product-framework.md)。
