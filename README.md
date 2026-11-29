# 心航线 · 情侣双人飞行棋

打开浏览器就能玩的情侣双人互动游戏：航线飞行棋 + 心动抽卡 + 默契扫雷 + 夜色骰子；手机竖屏优先，电脑上有完整的双栏布局；不用注册、不用下载，默认同一台设备轮流玩。

> **当前状态：可玩 MVP 已上线试玩。**  
> 已确认方向：情侣任务航线 + 首版同屏（在线二期）+ 可切换私密模式 + 夜空纸飞机。

---

## 在线试玩（GitHub Pages）

**<https://cerluc866-lgtm.github.io/QQFlyChess/>**

源代码仓库：**<https://github.com/cerluc866-lgtm/QQFlyChess>**

手机、电脑打开同一个网址即可，不需要这台电脑在线，也不需要安装。

- 由 GitHub Pages 托管，地址长期有效，没有第三方托管标识。
- 对局进度、题库和私密内容仍然只保存在各自浏览器的 localStorage 里，不会上传。
- 仓库是公开的；源代码、题库与截图公开可见。
- 页面通过 `gh-pages` 分支发布，`main` 分支保存源代码。

---

## 本地运行

```bash
npm install
npm run dev
```

打开 <http://localhost:5173>。

同一 Wi-Fi 下用手机打开终端里显示的 Network 地址即可（例如 `http://192.168.5.10:5173`）。如果手机打不开，检查 Windows 防火墙是否允许 Node.js 的局域网入站。

其他命令：

```bash
npm test          # 引擎单元测试
npm run build     # 类型检查 + 生产构建 + PWA（本地根路径）
npm run build:pages # GitHub Pages 构建（/QQFlyChess/ 子路径）
npm run preview   # 预览本地生产构建（默认 4173）
```

---

## 界面预览

| 手机首页 | 手机对局 |
|---|---|
| ![手机首页](screenshots/mobile-home.png) | ![手机对局](screenshots/mobile-play.png) |

| 任务卡 | 私密模式任务 |
|---|---|
| ![任务卡](screenshots/mobile-task.png) | ![私密任务](screenshots/mobile-private-task.png) |

| 桌面对局 | 结算页 |
|---|---|
| ![桌面对局](screenshots/desktop-play.png) | ![结算页](screenshots/mobile-result.png) |

更多截图：[视觉概念稿](design/visual-concept.html) · [screenshots/](screenshots/)

档位与终点回退实测：[L1 任务](screenshots/mobile-l1-task.png) · [L2 任务](screenshots/mobile-l2-task.png) · [L3 任务](screenshots/mobile-l3-task.png) · [越过终点回退](screenshots/mobile-360-bounce.png) · [360px 对局](screenshots/mobile-360-play.png)

四种玩法：

| 模式选择 | 夜色骰子 |
|---|---|
| ![模式选择](screenshots/setup-modes-desktop.png) | ![夜色骰子](screenshots/mini-dice.png) |

| 默契扫雷 | 心动抽卡 |
|---|---|
| ![默契扫雷](screenshots/mini-mine-desktop.png) | ![心动抽卡](screenshots/mini-cards.png) |

题库查看与编辑：

| 题库列表 | 内置题库详情 |
|---|---|
| ![题库列表](screenshots/packs-list.png) | ![题库详情](screenshots/pack-detail.png) |

---

## 已实现

### 玩法

- **四种玩法**：航线飞行棋、心动抽卡、默契扫雷、L3 限定的夜色骰子。
- 24 / 36 / 48 格蛇形航线，每人一枚纸飞机。
- 6 类格子：甜蜜任务、真心话、大冒险、合拍、气流、乱流。
- 掷骰、6 点额外一次（连续两个 6 后停止）、逐格移动、终点卡与结算。
- **必须恰好落在终点**；步数超出时原路退回，退回后不再抽任务。
- **跳过任务会退回掷骰前的位置**，并失去一枚心动徽章；终点卡也不能靠跳过抵达。
- 亲密度 L1 / L2 / L3 是**精确档位**：选 L2 只抽 L2 卡，不会混入 L1 或 L3。
- 任务可「换一个」（每人 3 次），可「跳过并退回」。
- **9 套原创题库，共 210 张卡**：日常甜份、心动问答、一起冒险、异地恋指南、夜色私语、旧时光、暧昧频道、午夜剧场、幼稚鬼。
- 结算页包含飞行轨迹、统计、今晚高光与登机牌。

### 迷你玩法

- **心动抽卡**：从选中的题库抽 10 张，完成任务得分，跳过失去一枚徽章。
- **默契扫雷**：5×5 格子，任务格抽对应类型的卡，炸弹只扣徽章不淘汰；翻完全部格子按任务数与徽章结算。
- **夜色骰子**：L3 限定，两颗骰子组合动作与时长，共 8 轮；官方内容保持含蓄，边界优先。
- 迷你玩法中途可随时返回首页，不写入飞行棋存档。

### 设备与体验

- 手机 360px 起、桌面 1440px 双栏布局；手机安全区与固定底部操作栏。
- 桌面端字号整体放大，卡片、棋盘、任务弹层按大屏重新排版，不是手机壳放大。
- 纯静态、零后端、可离线；PWA 可添加到主屏。
- 本地自动存档，刷新或关标签页后可继续。
- 音效、触感反馈、减少动效开关。
- 键盘可操作，任务弹层使用 `role="dialog"`，骰子结果有 `aria-live` 播报。

### 私密模式

- L1 默认，L2 可选，L3「夜色私语」与「午夜剧场」默认隐藏。
- 需要完成年龄确认、双方同意、边界确认三道勾选。
- 只在当前标签页会话内解锁，关闭标签页后重新隐藏。
- 官方 L3 内容保持含蓄；更私密的内容可通过「题库」本地自建。
- 私密任务使用酒红卡片与「仅本机」标记；不进入分享文案、结果高光只显示「一次私密任务」。
- 切后台再回来会显示隐私遮罩。

### 题库

- 点击内置或自定义题库，可查看全部卡片。
- **内置题库可以直接增删改**：修改会保存到本机，并标记「已修改」；可一键恢复默认。
- 可以复制任意内置题库为「我的题库」，再自由修改。
- 可创建自己的题库（一行一张卡，最多 40 张），保存后还能逐张修改类型、等级和建议时长。
- 所有修改只保存在当前浏览器；清除数据后不可恢复。

---

## 技术结构

```text
src/
  game/
    types.ts       领域类型
    rng.ts         可注入的确定性随机源
    board.ts       棋盘生成、布局与章节
    tasks.ts       题库过滤与抽卡
    engine.ts      纯函数规则引擎
    storage.ts     localStorage 存档、设置、自定义题库
    engine.test.ts 14 个引擎测试
  data/
    packs.ts       9 套原创题库（210 张卡）
  minigames/
    MiniGameScreen.tsx  抽卡、扫雷、夜色骰子
  hooks/
    useGame.ts     游戏控制器：动画时序、存档、设置、音效
  components/
    Board / Dice / TaskSheet / PrivateGate / Icons / Ui / Sky
  screens/
    Home / Setup / Play / Result / Packs / Settings
  styles.css       设计 token、响应式布局、动效
```

### 关键设计

- **规则与渲染分离**：`engine.ts` 不依赖 React、不直接调用 `Math.random()`；所有动作返回新快照与日志，UI 只负责呈现。
- **可复现**：随机源由种子驱动，测试可以对固定种子验证移动、抽卡、额外回合与终点。
- **本地优先**：首版无后端，规则引擎和 UI 的边界为未来在线房间保留。
- **无外部素材**：图标、纸飞机、星轨、音效均为代码生成或自绘，避免素材许可证问题。

---

## 已知限制

- 在线双人房间尚未实现（规划为二期）。
- AI 生成任务、题库 JSON 导入/导出、分享成图尚未实现。
- 自定义题库一次性批量创建时只能选一种卡片类型，保存后可逐张改。
- 迷你玩法是会话内的轻量模式，不进入飞行棋存档；刷新后会重新开始。
- 新增的抽卡 / 扫雷 / 骰子玩法参考了 [Youlookfunny/couple-flying-chess](https://github.com/Youlookfunny/couple-flying-chess) 的模式结构；没有复制其代码、图片或任务文案，任务与 L3 文案均为本次原创。
- 隐私 PIN 尚未实现；当前提供的是会话级隐藏与后台遮罩。
- GitHub Pages 免费版要求仓库公开；源代码与题库会公开可见。
- 如果仓库改名，需要同步修改 `vite.config.ts` 中的 `REPO_NAME` 并重新构建 `gh-pages`。

---

## 下一步

1. 真机试玩 2–3 局，记录任务卡完成率、跳过率和单局时长。
2. 根据试玩删改题库，优先调整「尴尬」和「太长」的卡。
3. 再做在线房间：房间码、WebSocket、服务端权威、断线重连。
4. 最后补分享成图、题库导入导出与 AI 辅助写卡。

### 更新 GitHub Pages

当前 `gh-pages` 分支保存构建产物，`main` 保存源码。更新步骤：

```bash
npm run build:pages
# 将 dist/ 内容发布到 gh-pages 分支（保持 .nojekyll）
```

GitHub Pages 地址：<https://cerluc866-lgtm.github.io/QQFlyChess/>

---

## 文档

- [开源项目调研](research/open-source-reference.md)
- [需求与设计框架 v1.0](research/product-framework.md)
- [视觉概念稿](design/visual-concept.html)
- [视觉概念稿截图](design/visual-concept-desktop.png)

## 许可与素材

本项目目前没有复制任何参考项目的代码、图片、字体、音效或任务文案。调研中多数「情侣飞行棋」仓库没有 LICENSE；`love-ludo` 为 GPL-2.0；仅 `Khushi25sharma/ludo` 为 MIT。实现代码与题库均为本次新写。

如未来引入第三方代码或素材，会在 `THIRD_PARTY_NOTICES.md` 中登记来源与许可证。
