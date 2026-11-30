# 心航线 · 情侣双人互动游戏

打开浏览器就能玩的双人互动游戏：航线飞行棋、心动抽卡、默契扫雷、主题骰子、姿势模式。手机竖屏优先，电脑有完整布局；不用注册、不用下载，默认同一台设备轮流玩。

> **当前版本：** 主题制题库 + 轮流抽姿势卡。题库不再分级；18 套主题直接可用，姿势模式改为男方女方轮流抽卡。  
> 方向：情侣任务航线 + 同屏双人 + 主题题库 + 多种轻量玩法 + 本地优先。

---

## 在线试玩（GitHub Pages）

**<https://cerluc866-lgtm.github.io/QQFlyChess/>**

源代码仓库：**<https://github.com/cerluc866-lgtm/QQFlyChess>**

手机、电脑打开同一个网址即可，不需要这台电脑在线，也不需要安装。

- 由 GitHub Pages 托管，地址长期有效，没有第三方托管标识。
- 对局进度和主题修改只留在浏览器里，不会上传。
- 仓库公开；源代码、主题文案与姿势插画公开可见。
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

- **航线飞行棋**：24 / 36 / 48 格蛇形航线，掷骰走格；所有任务格统一从选中的主题抽题，气流 / 乱流仍会前进或后退 2 格。
- **心动抽卡**：从选中的主题抽 10 张，完成任务得分，跳过失去一枚徽章。
- **默契扫雷**：5×5 格子，真心话 / 大冒险 / 主题任务分别从对应题库抽题；炸弹只扣徽章不淘汰。
- **主题骰子**：先选一个动作主题和一个部位主题，两颗骰子组合出一张提示卡，共 8 轮。
- **姿势模式**：男方女方轮流抽姿势卡，展示姿势插画；每局 6 轮，抽过的卡本局不重复，确认或跳过都算一轮。

### 规则与回退

- 必须恰好落在终点；步数超出时原路退回，退回后不再抽任务。
- **跳过任务会退回掷骰前的位置**，并失去一枚心动徽章；终点卡也不能靠跳过抵达。
- 「换一个」只是换任务，不改变位置；最终跳过时才回退。
- 6 点额外一次；连续两个 6 后停止。
- 主题任务可以指定男方、女方或双方执行；若任务带移动步数，完成后会按步数前进或后退。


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
    engine.test.ts 15 个引擎测试
  data/
    defaultThemes.ts  18 套主题 + 扫雷 / 骰子词库
    packs.ts          主题 → TaskPack 映射、扫雷题库、兜底卡
    diceThemes.ts     动作主题 × 部位主题
    poseImages.ts     121 张姿势插画、分类与名称解析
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
  img/             121 张姿势插画（11 个分类目录）
```

### 关键设计

- **规则与渲染分离**：`engine.ts` 不依赖 React、不直接调用 `Math.random()`；所有动作返回新快照与日志，UI 只负责呈现。
- **可复现**：随机源由种子驱动，测试可以对固定种子验证移动、抽卡、额外回合与终点。
- **本地优先**：无后端；对局、主题覆盖和自定义主题都在 localStorage。
- **主题模型**：每套主题是一组任务；棋盘任务格不再区分甜蜜 / 真心话 / 大冒险，统一从选中主题抽题。
- **任务元数据**：任务带执行者（男方 / 女方 / 双方）和完成后移动步数，编辑器和任务卡都会展示。
- **素材来源**：界面图标、纸飞机、音效为代码生成或自绘；姿势插画来自项目内 `public/img` 素材目录。

---

## 参考与素材说明

- 玩法和主题结构参考了 [Youlookfunny/couple-flying-chess](https://github.com/Youlookfunny/couple-flying-chess)。
- 主题文案与任务数据来自项目内 `temp/src/data/defaultThemes.ts`（已迁移为 `src/data/defaultThemes.ts`）。
- 姿势插画来自项目内 `temp/public/img`（已迁移为 `public/img`）；画面右下角带有 `Bad Girls Bible` 水印。
- 这些插画的版权与再分发许可未在本仓库中声明；如果你要公开发布或商用，请先向原作者确认授权，或替换为自己的素材。
- 界面图标、纸飞机、音效为代码生成或自绘。

---

## 已知限制

- 在线双人房间尚未实现（规划为二期）。
- 主题 JSON 导入/导出、分享成图尚未实现。
- 迷你玩法和姿势模式是会话内模式，不写入飞行棋存档；刷新后重新开始。
- 自定义主题一次批量创建时只能选一种默认执行者，保存后可逐条改。
- 姿势插画的版权/许可尚未确认；公开发布前请先处理素材授权。
- 姿势图片共约 10 MB，首次抽到某张图时需要联网加载；PWA 预缓存不包含这些 JPG。
- GitHub Pages 免费版要求仓库公开；源代码、主题和姿势插画会公开可见。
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
