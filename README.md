# 心航线 · 情侣双人互动游戏

打开浏览器就能玩的双人互动游戏：航线飞行棋、心动抽卡、默契扫雷、主题骰子、姿势模式。手机竖屏优先，电脑有完整布局；不用注册、不用下载，默认同一台设备轮流玩。

> **当前版本：** 主题题库重构版。题库不再分级；所有主题直接可用。  
> 方向：情侣任务航线 + 同屏双人 + 主题题库 + 多种轻量玩法 + 本地优先。

---

## 在线试玩（GitHub Pages）

**<https://cerluc866-lgtm.github.io/QQFlyChess/>**

源代码仓库：**<https://github.com/cerluc866-lgtm/QQFlyChess>**

手机、电脑打开同一个网址即可，不需要这台电脑在线，也不需要安装。

- 由 GitHub Pages 托管，地址长期有效，没有第三方托管标识。
- 对局进度、主题修改和本地图片都只留在浏览器里，不会上传。
- 仓库公开；源代码、内置主题与姿势线稿公开可见。
- 页面通过 `gh-pages` 分支发布，`main` 分支保存源代码。

---

## 本地运行

```bash
npm install
npm run dev
```

打开 <http://localhost:5173>。同一 Wi-Fi 下用手机打开终端显示的 Network 地址即可。

```bash
npm test           # 引擎单元测试
npm run build      # 本地根路径构建 + PWA
npm run build:pages # GitHub Pages 子路径构建
npm run preview    # 预览本地生产构建
```

---

## 界面预览

| 手机首页 | 设置玩法 |
|---|---|
| ![手机首页](screenshots/refactor-home.png) | ![设置玩法](screenshots/refactor-setup.png) |

| 主题骰子 | 姿势模式 |
|---|---|
| ![主题骰子](screenshots/refactor-dice.png) | ![姿势模式](screenshots/refactor-pose.png) |

| 主题题库 | 扫雷模式 |
|---|---|
| ![主题题库](screenshots/refactor-packs.png) | ![扫雷模式](screenshots/mini-mine-desktop.png) |

更多截图在 [`screenshots/`](screenshots/)。

---

## 已实现

### 五种玩法

- **航线飞行棋**：24 / 36 / 48 格蛇形航线，掷骰走格，落到格子抽主题卡。
- **心动抽卡**：从选中的主题抽 10 张，完成任务得分，跳过失去一枚徽章。
- **默契扫雷**：5×5 格子，任务格抽对应类型卡，炸弹只扣徽章不淘汰；翻完全部格子按任务数和徽章结算。
- **主题骰子**：先选一个动作主题和一个部位主题，两颗骰子组合出一张提示卡，共 8 轮。
- **姿势模式**：内置含蓄双人姿势线稿，抽卡拍照；也可以从手机/电脑本地选择照片加入牌堆。

### 规则与回退

- 必须恰好落在终点；步数超出时原路退回，退回后不再抽任务。
- **跳过任务会退回掷骰前的位置**，并失去一枚心动徽章；终点卡也不能靠跳过抵达。
- 「换一个」只是换任务，不改变位置；最终跳过时才回退。
- 6 点额外一次；连续两个 6 后停止。

### 主题题库

- **5 套内置主题，共 132 张卡**：
  - 日常温度（30）
  - 真心话（25）
  - 大冒险（25）
  - 慢热夜晚（28）
  - 幼稚鬼（24）
- 题库不再分级，所有主题直接可用，不再有 L1 / L2 / L3 选择。
- 点击任意主题查看全部卡片；内置主题可直接增删改，修改保存在本机并标记「已修改」。
- 可一键恢复默认；可复制任意主题为「我的主题」；也可新建自己的主题。
- 自定义主题先选一种卡片类型批量写入，保存后可逐张修改类型和时长。

### 主题骰子

- 动作主题：温柔动作、顽皮动作、慢热动作。
- 部位主题：安全区、靠近一点、只属于今晚。
- 每个主题 6 个选项，两颗骰子分别抽取动作和部位，组合成提示卡。
- 所有提示都保持含蓄、非露骨；双方同意、边界优先、随时可以停。

### 姿势模式

- 内置 6 张原创 SVG 线稿，分布在「日常合照」「电影感」两个主题中。
- 卡面会展示姿势参考图和一句拍摄提示。
- 支持在页面内从手机/电脑选择本地照片；图片只在当前页面通过 `URL.createObjectURL` 显示，不上传、不写入工程、不进入仓库。
- 本地照片只存在当前页面，刷新后消失。

### 设备与体验

- 手机 360px 起、桌面 1440px 双栏布局；手机安全区与固定底部操作栏。
- 纯静态、零后端、可离线；PWA 可添加到主屏。
- 本地自动存档，刷新或关标签页后可继续。
- 音效、触感反馈、减少动效开关。
- 后台自动遮罩可选；隐私内容不会被上传。

---

## 技术结构

```text
src/
  game/
    types.ts       领域类型
    rng.ts         可注入的确定性随机源
    board.ts       棋盘生成、布局与章节
    tasks.ts       主题抽卡、兜底卡与数量计算
    engine.ts      纯函数规则引擎
    storage.ts     localStorage 存档、设置、主题覆盖
    engine.test.ts 14 个引擎测试
  data/
    packs.ts       5 套主题（132 张卡）
    diceThemes.ts  动作主题 × 部位主题
    poseThemes.ts  姿势主题与线稿路径
  minigames/
    MiniGameScreen.tsx  抽卡 / 扫雷 / 主题骰子 / 姿势
  hooks/
    useGame.ts     游戏控制器、存档、音效、主题编辑
  components/
    Board / Dice / TaskSheet / Icons / Ui / Sky
  screens/
    Home / Setup / Play / Result / Packs / Settings
  styles.css       设计 token、响应式布局、动效
public/
  pose/            6 张原创含蓄姿势线稿
```

### 关键设计

- **规则与渲染分离**：`engine.ts` 不依赖 React、不直接调用 `Math.random()`；所有动作返回新快照与日志，UI 只负责呈现。
- **可复现**：随机源由种子驱动，测试可以对固定种子验证移动、抽卡、额外回合与终点。
- **本地优先**：无后端；对局、主题覆盖和自定义主题都在 localStorage。
- **主题模型**：主题不再带等级；抽卡只按选中的主题和卡片类型。
- **无外部素材**：界面图标、纸飞机、姿势线稿、音效均为代码生成或自绘。

---

## 参考与素材说明

- 玩法和主题结构参考了 [Youlookfunny/couple-flying-chess](https://github.com/Youlookfunny/couple-flying-chess)。
- 未复制其代码、图片或任务文案；本项目使用原创任务、原创含蓄姿势线稿和原创动作/部位主题。
- 参考工程中的成人向素材没有加入本仓库，也不会随 GitHub Pages 发布。
- 当前项目没有复制任何参考项目的代码、图片、字体或音效。调研中多数「情侣飞行棋」仓库没有 LICENSE；`love-ludo` 为 GPL-2.0；仅 `Khushi25sharma/ludo` 为 MIT。

---

## 已知限制

- 在线双人房间尚未实现（规划为二期）。
- 主题 JSON 导入/导出、分享成图尚未实现。
- 迷你玩法和姿势模式是会话内模式，不写入飞行棋存档；刷新后重新开始。
- 自定义主题一次批量创建时只能选一种卡片类型，保存后可逐张改。
- 本地照片不会持久化；刷新页面后需要重新选择。
- GitHub Pages 免费版要求仓库公开；源代码、内置主题和姿势线稿会公开可见。
- 如果仓库改名，需要同步修改 `vite.config.ts` 中的 `REPO_NAME` 并重新构建 `gh-pages`。

---

## 更新 GitHub Pages

当前 `gh-pages` 分支保存构建产物，`main` 保存源码。

```bash
npm run build:pages
# 将 dist/ 内容发布到 gh-pages 分支（保持 .nojekyll）
```

GitHub Pages 地址：<https://cerluc866-lgtm.github.io/QQFlyChess/>

## 文档

- [开源项目调研](research/open-source-reference.md)
- [需求与设计框架 v1.0](research/product-framework.md)
- [视觉概念稿](design/visual-concept.html)
- [视觉概念稿截图](design/visual-concept-desktop.png)
