# 🏗️ TFT-Hextech-Helper-Ai 架构说明

> [!NOTE]
> 文档状态：基于 `main` 分支源码整理 · 对应版本 v2.1.2 · 许可 MIT（第三方资源见 [NOTICE.md](../NOTICE.md)）

**📑 章节：** [🏗️ 整体架构](#-一整体架构) · [📁 目录结构](#-二目录结构) · [🔌 进程与 IPC](#-三进程窗口与-ipc) · [🔁 状态机](#-四状态机src-backendstates) · [⚙️ 服务层](#-五服务层src-backendservices) · [🎯 操作层与识别](#-六操作层与识别src-backendtftoperatortssrc-backendtft) · [🌐 客户端接口](#-七客户端接口与外部通信) · [🗃️ 数据与资源](#-八数据与资源) · [🖥️ 前端页面](#-九前端页面src) · [📦 构建与发布](#-十构建类型检查与发布) · [⚠️ 已知限制](#-十一已知结构限制摘要)


> 本文档依据当前 `main` 分支源码整理，描述已经存在的模块、职责与运行流程；尚未合入的规划见 [`docs/ROADMAP.md`](../docs/ROADMAP.md)。
> 阅读约定：`路径` 相对仓库根；本仓库已把 `public/TFTInfo`、`public/resources`、`public/GameConfig` 拆为 git submodule（见 `README.md` 与 `NOTICE.md`）。

---

## 🏛️ 一、整体架构

```
┌─────────────────────────────────────────────────────────────────────┐
│                       Electron 32 应用                              │
├────────────────────────────────┬────────────────────────────────────┤
│      渲染进程 (React 18)        │           主进程 (Node.js)          │
│                                │                                    │
│  主窗口 (src/index.html)        │   electron/main.ts                  │
│   ├─ HomePage / LineupsPage    │    ├─ 主窗口（无边框自绘标题栏）      │
│   ├─ SettingsPage / DebugPage  │    ├─ 对局浮窗 overlayWindow        │
│   └─ KeepAlivePages 懒加载保活  │    ├─ 65 个 ipcMain.handle          │
│                                │    ├─ 窗口/快捷键/截图调试工具       │
│  浮窗 (src/overlay/overlay.html)│    └─ IPC 注册到 src-backend         │
│        └─ OverlayApp           │                 │                    │
│            ▲                   │                 ▼                    │
│            │ contextBridge     │   ┌──────────────────────────────┐  │
│   electron/preload.ts ─────────┼──►│        src-backend           │  │
│   （12 个 window 全局对象）     │   │  状态机 states/              │  │
│                                │   │  服务 services/              │  │
│                                │   │  操作 TftOperator            │  │
│                                │   │  识别 tft/recognition        │  │
│                                │   │  客户端 lcu/ + 日志 + 窗口   │  │
│                                │   └──────────┬───────────────────┘  │
└────────────────────────────────┴──────────────┼──────────────────────┘
                                                ▼
                   游戏客户端（TFT 虚幻客户端）、本地日志、本机 2999 接口、
                   LCU / SGP 接口、GitHub Releases、GA4 统计等
```

| 层 | 技术 |
|---|---|
| 桌面框架 | Electron `^32.1.2`（渲染 `sandbox: false`，preload 为 CJS） |
| 构建 | electron-vite `^4.0.1` + Vite `^7.2.2` + Rollup |
| 前端 | React 18、react-router-dom 7（Hash 路由）、MUI 7 + styled-components、自建轻量 stores |
| 图像 / OCR | `@techstark/opencv-js` 4.12、`tesseract.js` 6、`sharp` 0.34 |
| 输入模拟 | `@nut-tree-fork/nut-js` 4.2（鼠标）；`uiohook-napi` 1.5（全局快捷键钩子） |
| 存储 / 网络 | `electron-store` 11、`axios`、`ws` |

---

## 📁 二、目录结构

```
TFT-Hextech-Helper-Ai/
├── electron/                        # Electron 主进程
│   ├── main.ts                      # 入口：窗口、IPC、快捷键、更新检查、截图调试
│   ├── preload.ts                   # contextBridge 暴露 12 个全局对象
│   └── protocol.ts                  # IpcChannel 枚举（74 个频道）
│
├── src/                             # 渲染进程 React 应用
│   ├── index.html / main.tsx        # 主窗口入口
│   ├── overlay/overlay.html         # 对局浮窗入口（OverlayApp）
│   ├── Router.tsx / constants/routes.ts
│   ├── components/
│   │   ├── pages/{HomePage,LineupsPage,SettingsPage,DebugPage,ErrorPage}.tsx
│   │   ├── MainLayout.tsx、Sidebar.tsx、TitleBar.tsx、KeepAlivePages.tsx
│   │   ├── StartButton.tsx、LogPanel.tsx、FirstLaunchModal.tsx、HextechDialog.tsx
│   │   └── toast/…
│   ├── stores/{settingsStore,logStore}.ts
│   ├── hooks/usePageActive.ts
│   ├── assets/{backgrounds,modes,splash}/  # 界面图片
│   └── styles/、constants/、overlay/
│
├── src-backend/                     # 后端（纯 Node/Electron 主进程侧）
│   ├── services/
│   │   ├── HexService.ts            # 状态机引擎（启动/停止/主循环/定时停止/统计）
│   │   ├── StrategyService.ts       # 阶段调度与策略
│   │   ├── GameStageMonitor.ts      # 阶段轮询 + 战斗检测 + 发条鸟死亡轮询
│   │   ├── GameStateManager.ts      # 游戏状态快照（内存）
│   │   └── index.ts
│   ├── states/                      # 状态机状态（IState 接口）
│   │   ├── IdleState.ts / StartState.ts / LobbyState.ts
│   │   ├── GameLoadingState.ts / GameRunningState.ts / EndState.ts
│   │   └── IState.ts
│   ├── TftOperator.ts               # 游戏识别与操作入口
│   ├── TFTProtocol.ts               # 阶段/模式枚举、点位与区域常量（S17 及以前）
│   ├── TFTProtocolS18.ts            # S18/S19 虚幻客户端点位与区域
│   ├── TFTInfo/
│   │   ├── SeasonRegistry.ts        # 赛季注册中心（CURRENT_SEASON = 'S19'）
│   │   ├── chess.ts / equip.ts / trait.ts   # 各赛季生成映射（棋子/装备/羁绊）
│   │   └── （原始数据在子模块 public/TFTInfo）
│   ├── tft/
│   │   ├── recognition/{ScreenCapture,OcrService,TemplateLoader,TemplateMatcher,HudDigits}.ts
│   │   ├── input/MouseController.ts
│   │   ├── utils/{GameStageParser,SurrenderSchedule}.ts
│   │   └── types.ts / index.ts
│   ├── lcu/
│   │   ├── LCUManager.ts            # LCU REST + WebSocket 事件
│   │   ├── TftSgpApi.ts             # SGP 排队接口
│   │   ├── InGameApi.ts             # 本机 2999 Live Client Data
│   │   └── utils/{LCUProtocols,LcuConnector}.ts
│   ├── lineup/{LineupLoader,LineupTypes,index}.ts
│   ├── utils/                       # TftWindowLocator、TftLogWatcher、SettingsStore、
│   │                                # GlobalHotkeyManager、AnalyticsManager、GameConfigHelper、
│   │                                # ToastBridge、OverlayBridge、CrashLogger、Logger 等
│   └── types/AppTypes.ts            # 日志模式等无依赖类型
│
├── public/
│   ├── ARCHITECTURE.md              # 本文档
│   ├── lineups/                     # 78 套阵容 JSON（S4/S16/S17/S18/S19）
│   ├── gamePhotos/                  # 开发/识别参考截图
│   ├── icon*、*.svg                 # 图标与构建资源
│   ├── TFTInfo/                     # [submodule] 各赛季原始数据导出
│   ├── resources/                   # [submodule] 模板图片、tessdata 等
│   └── GameConfig/                  # [submodule] 客户端配置预设
│
├── scripts/                         # 数据/模板转换与生成脚本（*.cjs / verify_hud_digits.mjs）
├── markdown/                        # README 引用的截图
├── tests/                            # Vitest 离线回归
├── .github/workflows/quality.yml    # Windows 质量检查
├── .github/workflows/release.yml    # tag 触发的多平台构建与 Release
├── electron-builder.yml             # 打包配置
├── package.json / package-lock.json / LICENSE / CHANGELOG.md / NOTICE.md
├── tsconfig.json / tsconfig.node.json / tsconfig.web.json
└── docs/{ROADMAP,SECURITY,DEVELOPMENT}.md
```

---

## 🪟 三、进程、窗口与 IPC

### 3.1 主进程（`electron/main.ts`）

- 创建主窗口：`frame: false`（标题栏由 `src/components/TitleBar.tsx` 自绘）、`preload` 指向 `out/preload/preload.cjs`、`sandbox: false`，窗口位置/大小记忆在 `settingsStore.window.bounds`（默认 `1024×600`）。
- 创建对局浮窗 `overlayWindow`：透明、无边框、`focusable: false`、`skipTaskbar: true`、宽度 160，由 `OVERLAY_*` 频道控制显示/更新/关闭。
- `setWindowOpenHandler`：渲染层触发的 `http(s)` 新窗口一律交给系统浏览器，`deny` 在应用内打开新窗口。
- 启动参数含 `disable-gpu-sandbox`；`electron-builder.yml` 为 Windows 安装包声明 `requestedExecutionLevel: requireAdministrator`。
- 负责的 IPC：hex 启停/状态、TFT 操作与调试、阵容读写、设置读写、LCU 通用请求、快捷键、定时停止、统计、版本检查、浮窗、窗口控制、开发版截图调试等。

### 3.2 预加载与 IPC 频道

`electron/preload.ts` 通过 `contextBridge.exposeInMainWorld` 暴露 **12 个全局对象**：

| 全局对象 | 说明 |
|---|---|
| `ipcRenderer` | 直接暴露原始 `ipcRenderer`（`on/off/send/invoke`） |
| `ipc` | 对 `on/off/send/invoke` 的薄封装 |
| `config` | 客户端配置备份/恢复 |
| `hex` | 启停挂机、状态、快捷键触发、本局结束后停止、定时停止 |
| `tft` | 调试/识别/操作入口（`buyAtSlot`、`getShopInfo`、`getBenchInfo`、`getFightBoardInfo`、`getEquipInfo`、`getLevelInfo`、`getCoinCount`、`getLootOrbs`、`getStageInfo`、`surrender`、`setDebugClockwork` 等） |
| `lineup` | 阵容列表/详情/选中 ID/自建保存删除，以及 TFT 模式、日志模式、自动清理阈值读写 |
| `util` | 快捷键、管理员权限查询、版本、检查更新 |
| `debugTools` | 开发版截图调试（F3） |
| `windowControls` | 自绘标题栏的最小化/最大化/关闭/状态监听 |
| `stats` | 统计数据读取与更新推送 |
| `settings` | 设置读写（`settingsGet` / `settingsSet`） |
| `lcu` | LCU 连接状态、召唤师信息与若干封装请求 |

`electron/protocol.ts` 的 `IpcChannel` 共 **74** 个频道：**65** 个由 `ipcMain.handle` 处理，**9** 个是主进程 → 渲染进程的单向推送（`SHOW_TOAST`、`STATS_UPDATED`、`LCU_CONNECT`、`LCU_DISCONNECT`、`HEX_TOGGLE_TRIGGERED`、`HEX_STOP_AFTER_GAME_TRIGGERED`、`HEX_SCHEDULED_STOP_TRIGGERED`、`WINDOW_MAXIMIZED_CHANGED`、`DEBUG_SCREENSHOT_TAKEN`）；`OVERLAY_UPDATE_PLAYERS` 同时有 handler 与推送。

> 安全相关的现状（原始 `ipcRenderer` 暴露、`sandbox: false`、无 CSP 等）汇总在 [`docs/SECURITY.md`](../docs/SECURITY.md)。

---

## 🔁 四、状态机（`src-backend/states/`）

### 4.1 状态转换

```mermaid
stateDiagram-v2
    [*] --> IdleState
    IdleState --> StartState : hexService.start()
    StartState --> GameLoadingState : 已在游戏中（SGP 查询或日志）
    StartState --> LobbyState : 未在对局中
    LobbyState --> GameLoadingState : 匹配成功并连上游戏服务器
    LobbyState --> LobbyState : 排队被取消（重新排队）
    LobbyState --> StartState : 排队超时 / 客户端退出
    LobbyState --> EndState : 用户停止（取消排队）
    GameLoadingState --> GameRunningState : 场景加载完成（presentation_ready）
    GameLoadingState --> LobbyState : 对局未进成
    GameLoadingState --> StartState : 客户端退出
    GameLoadingState --> EndState : 加载被中断
    GameRunningState --> LobbyState : 对局正常结束
    GameRunningState --> StartState : 对局中客户端退出
    GameRunningState --> EndState : 用户停止 / 本局结束后停止触发
    EndState --> IdleState
```

| 状态 | 文件 | 当前职责 |
|---|---|---|
| `IdleState` | `states/IdleState.ts` | 返回自身；仅作为初始/空闲态 |
| `StartState` | `states/StartState.ts` | 把游戏客户区调整为 1280×720（失败抛错终止）；启动日志监听；查询是否已在对局 |
| `LobbyState` | `states/LobbyState.ts` | 等客户端空闲、离开结算界面（点“再玩一次”）、选队列（带重试）、开始匹配、等对局开始（接受对局） |
| `GameLoadingState` | `states/GameLoadingState.ts` | 等日志出现 `InGame` 与 `presentation_ready`；`tftOperator.init()` 定位窗口并校验尺寸 |
| `GameRunningState` | `states/GameRunningState.ts` | 启动策略服务与阶段监视器，等待对局结束/客户端退出/用户停止；管理浮窗与发条鸟死亡处理 |
| `EndState` | `states/EndState.ts` | `strategyService.reset()`、停止日志监听、恢复窗口大小，返回 `IdleState` |

### 4.2 HexService（引擎）

- 单例 `hexService`；持有 `abortController`、`currentState`、定时停止定时器、会话统计。
- `start()`：校验是否重复启动；非发条鸟模式下要求至少选中一套阵容；创建 `AbortController`，`currentState = new StartState()`，异步启动 `runMainLoop()` 立即返回。
- 主循环：

```ts
while (true) {
    signal.throwIfAborted();
    const nextState = await this.currentState.action(signal);
    if (nextState === null) break;
    this.currentState = nextState;
    await sleep(200);            // STATE_TRANSITION_DELAY_MS
}
// catch: AbortError 记日志并上报 hex_stop；其他错误记 logger.error
// finally: this.currentState = await new EndState().action(signal); this.abortController = null;
```

- `stop()`：累加本次运行时长、清理定时停止、`abortController.abort("user stop")` 并立即返回；真正的清理在 `runMainLoop` 的 `finally` 中完成。**这意味着 `stop()` 返回时旧循环可能仍在执行 `action()`**，属于已知的退出/重启竞态来源（见 `docs/SECURITY.md` 与 `docs/ROADMAP.md`）。
- 其他：`stopAfterCurrentGame`（本局结束后停止）、`setScheduledStop("HH:mm")`（到点后把 `stopAfterCurrentGame` 置 true 并推送前端）、`getStatistics()`（会话局数/累计局数/运行秒数）、`recordGameCompleted()`（写 `settingsStore` 并报 GA）。

---

## ⚙️ 五、服务层（`src-backend/services/`）

### 5.1 GameStateManager（内存状态）

- 单例；`GameStateSnapshot` 字段：`benchUnits`（9 槽）、`boardUnits`（28 槽 = 4×7）、`shopUnits`（5 槽）、`equipments`、`level`、`currentXp`、`totalXp`、`gold`、`timestamp`。
- `GameProgress`：`currentStage`、`currentStageType`、`hasFirstPvpOccurred`、`isGameRunning`、`gameStartTime`。
- 60+ 个读写方法：整体替换/局部更新快照、查库存/空位、增删装备、移动棋子（`moveBenchToBoard`、`moveBoardToBench`、`moveBoardToBoard`）、金币增减、升级经验、开局/结束/重置等。
- **快照语义**：`refreshGameState()` 先清除旧快照。只有同一代采集获得有效金币和完整商店槽位并完成扫描后才发布快照。金额 `0` 有效。用 `getSnapshotSync()` 检查快照是否存在，并核对 `confirmedVersion` 与 `observationVersion`，不要用 `getGold()` 的默认值推断识别成功。

### 5.2 GameStageMonitor（阶段监视器）

- `extends EventEmitter`，单例 `gameStageMonitor`；事件：`stageChange(GameStageEvent)`、`fightingStart()`、`clockworkDead()`。
- `start(interval)` 默认 2000 ms，`GameRunningState` 实际传入 **1000 ms**；每轮调用 `tftOperator.getGameStage()`：
  - OCR 文本变化 → 正则解析 `^\d-\d$`；大阶段 >7 且为多位数时取最后一位（修正误识别）；重置 `isFighting`，`emit('stageChange', {stageText,type,stage,round,isNewStage})`。
  - 随后 `checkFightingPhase()`：截取 `combatPhaseTextRegion`，用 `COMBAT_PHASE` OCR worker 识别，结果含“战斗”则进入战斗并 `emit('fightingStart')`；只检测进入战斗，新回合自动复位。
- 发条鸟模式额外 `startClockworkDeadPoll()`：每 1000 ms 请求本机 2999 `allgamedata`，非 Bot 玩家 `isDead === true` 时 `emit('clockworkDead')`（不去重）。

### 5.3 StrategyService（决策大脑）

- 单例 `strategyService`；`subscribe()` 监听 `stageChange` 与 `fightingStart`，`unsubscribe()` 取消。
- 阵容选择状态：`NOT_INITIALIZED → PENDING → LOCKED`；`initialize(mode)` 读取用户选中的阵容，单套直接锁定，多套在 2-1 前保持 PENDING，2-1 用 `matchAndLockLineup()` 按匹配分数锁定。

```mermaid
flowchart TD
    A[stageChange] --> B{isGameEnded?}
    B -- 是 --> Z[忽略]
    B -- 否 --> C{发条鸟模式?}
    C -- 是 --> D[handleClockworkTrailsStage]
    C -- 否 --> E{到达定时投降回合?}
    E -- 是 --> F[trySurrenderOnSchedule 投降]
    E -- 否 --> G{2-1 且 PENDING?}
    G -- 是 --> H[matchAndLockLineup]
    G -- 否 --> I{阶段需要刷新状态?}
    H --> I
    I -- 是 --> J[refreshGameState 采集]
    I -- 否 --> K[switch stage type 分发 handler]
    J --> M{本轮快照有效?}
    M -- 是 --> K
    M -- 否 --> N[停止本轮，拒绝后续战斗输入]
    K --> L[EARLY_PVE/PVE/PVP/CAROUSEL/AUGMENT/STAR_GOD_*/GRAND_BLESSING/MINOR_BLESSING]
```

- `refreshGameState()`：先 `Promise.all` 并行无鼠标操作的四项（`getShopInfo`、`getEquipInfo`、`getLevelInfo`、`getCoinCount`）。商品与金币检查通过且采集仍属本轮，才串行执行需要右键扫描的 `getBenchInfo`、`getFightBoardInfo`，最后 `gameStateManager.updateSnapshot(...)` 并在等级变化时更新目标棋子集合。
- 阶段分发：`handleEarlyPVE`（1-1~1-4 前期买牌）、`handlePVE`（通用运营 + 捡球）、`handlePVP`（核心运营）、`handleCarousel`（选秀）、`handleAugment`（海克斯）、`handleStarGodChoose(type)`（S17 星神/恩赐阶段，S18+ 不走该分支）。
- `onFightingStart()`：除商店未开放的 1-1、1-2 外，战斗入口只接受当前采集版本已确认且快照仍存在的回合。采集中、读数无效或商店重读期间，直接跳过该事件。通过后，`EARLY_PVE`/`PVE` → `handlePVEFighting()`（循环拾取战利品球直到战斗结束）；`PVP`/`AUGMENT` → `handlePVPFighting()`。
- 主要策略方法（按职责）：
  - 购买/商店：`analyzePurchaseDecision`、`getBuyReason`、`autoBuyFromShop`、`buyAndUpdateState`、`tryBuySynergyUnitsFromShop`、`hasThreeStarCopy`。
  - 棋盘/站位：`optimizeBoard`、`autoPlaceUnitsToEmptySlots`、`autoReplaceWeakestUnit`、`adjustPositions`、`calculateUnitScore`、`calculateSynergyScore`、`findBestPositionForUnit`。
  - 经济/血量：`executeLevelUpStrategy`、`executeRollStrategy`、`executeRollingLoop`、`planLossStreakRoll`（连败 ≥3 且金币 >50 时按 60%/30%/10% 概率把金币 D 到 ≥50/≥30/≥10）、`getCriticalLevelTarget`。
  - 装备：`executeEquipStrategy`、`getEquipStrategyGateDecision`、`findBestEquipmentTargetLocation`、`doesUnitMatchEquipRole`、`checkSynthesis`、`synthesizeAndEquip`、`equipItemToUnit`。
  - 出售/清理：`sellExcessUnits`、`trySellTrashUnits`、`trySellForGold`。
  - 其他：`pickUpLootOrbs`、`handleItemForges`（锻造器）、`antiAfk`（定时移动/随机走位）、`trySurrenderOnSchedule`、`handleClockworkTrailsStage`、`reset`。
- 定时投降：`SurrenderSchedule.ts` 定义最早 `3-1`，`clampSurrenderRound` 把阶段限制在 3–7、回合限制在 1–7，旧版 `2-7` 设置整体迁移到 `3-1`。
- **现状**：阵容 JSON 中 `finalComp` 只在渲染层（`LineupsPage`）展示，策略层未消费；`augments` 字段无任何阵容使用；阶段配置的实际字段见第八节。

---

## 🎯 六、操作层与识别（`src-backend/TftOperator.ts`、`src-backend/tft/`）

### 6.1 TftOperator（眼睛和手）

- 单例 `tftOperator`；`init()` 通过 `syncWindowOrigin()` 定位游戏客户区，`startWindowSync()` 每 **500 ms** 重新读取窗口位置（窗口可拖动）；`prepareForDebug()` 供调试页使用。
- 识别类方法：

| 方法 | 读取内容 | 是否操作鼠标 |
|---|---|---|
| `getGameStage()` | 阶段文本（OCR / 数字模板兜底） | 否 |
| `getShopInfo()` | 商店 5 槽棋子（OCR + 模板） | 否 |
| `getEquipInfo()` | 装备栏 | 否 |
| `getLevelInfo()` / `getCoinCount()` | 等级、经验、金币（OCR 与同帧模板回退） | 金币读取不发送输入 |
| `getBenchInfo()` | 备战席 9 槽（逐槽悬停/右键 + 识别） | 是 |
| `getFightBoardInfo()` | 棋盘 28 槽 | 是 |
| `getLootOrbs()` | 战利品球（模板匹配） | 否 |
| `getStreak()`、`isPlayAgainButtonVisible()`、`isExitGameButtonVisible()` 等 | 连胜/连败、结算/退出/再玩一次按钮 | 否 |

- 操作类方法：`buyAtSlot(slot)`、`refreshShop()`、`buyExperience()`、`sellUnit()`、`moveBenchToBoard()`、`moveBoardToBench()`、`moveBoardToBoard()`、`equipToBoardUnit()`、`surrender()`、`clickPlayAgainButton()`、`clickExitGameButton()`、`bringGameWindowToFront()`、`openItemForge()`、`identifyForgeEquipments()` 等。需要鼠标的识别与操作必须串行执行。
- **金币失败路径**：`getCoinCount()` 返回 `null`，不点击关闭遮挡。`readShopWithGold()` 把商店和余额作为一组读取。失败时不启动后续操作。商店重读失败会清空本轮快照，跳过买卖和收尾操作。无法撤销识别前已经发生的选择或刷新。
- 调试/诊断方法：`saveStageSnapshots`、`saveBenchSlotSnapshots`、`saveFightBoardSlotSnapshots`、`equipRandomForDebug`、`setDebugMode`。

### 6.2 识别子模块（`src-backend/tft/recognition/`）

- **ScreenCapture**：`@nut-tree-fork/nut-js` 截屏；基于 `sharp` 的 OCR 预处理：默认亮度灰度 + 阈值 160，可指定 `minChannel`（取 RGB 最小通道以去掉紧邻数字的彩色图标）与自定义阈值；输出放大 3× → 灰度 → 阈值 → 锐化 → PNG。
- **OcrService**：`tesseract.js`，按用途分 4 种 Worker：`GAME_STAGE`（阶段数字）、`CHESS`（棋子中文名，字符白名单按当前赛季切换）、`LEVEL`（等级/经验）、`COMBAT_PHASE`（“战斗环节”）；懒加载、复用。
- **TemplateMatcher**：OpenCV `matchTemplate(TM_CCOEFF_NORMED)`；关键阈值常量：装备 0.60、棋子 0.40、星级 0.85、空槽标准差 10、战利品球普通 0.75 / 蓝色 0.50 / 金色 0.65、阶段数字 0.70。
- **TemplateLoader**：按赛季目录加载棋子名称模板（`champion/<season>`）、装备、星级、战利品球、HUD 数字等；`switchSeason()` 在进入对局时切换。
- **HudDigits**：等级、金币、经验数字的模板匹配兜底；模板位于 `public/resources/assets/images/hudDigit/`，可用 `scripts/verify_hud_digits.mjs` 用本地 F3 截图离线验证。

### 6.3 输入与阶段解析

- **MouseController**：封装 nut-js 的鼠标移动/点击/拖拽；`MOUSE_CONFIG`（移动后 10 ms、点击后 20 ms、拖拽前 100 ms）；装备拖拽使用 `EQUIP_DRAG_OPTIONS`（悬停 300 ms、按住 300 ms）；带 `FRAME_MS = 34` 的节奏控制。
- **GameStageParser**：`AUGMENT_ROUNDS = {2-1, 3-2, 4-2}`；`CAROUSEL_ROUNDS = {2-4, 3-4, 4-4, 5-4, 6-4, 7-4}`；`x-7` 为 PVE；`1-1~1-4` 为 `EARLY_PVE`；其余为 PVP。S17 专属的星神/恩赐规则保留在文件末尾的历史函数中，S18+ 不进入。
- **GameStageType 枚举**（`src-backend/TFTProtocol.ts`）：`EARLY_PVE`、`PVE`、`CAROUSEL`（S17 下线后 S18 恢复）、`AUGMENT`、`STAR_GOD_CHOOSE`、`GRAND_BLESSING`、`MINOR_BLESSING`、`PVP`、`UNKNOWN`。`TFTMode`：`CLASSIC`、`NORMAL`、`RANK`、`CLOCKWORK_TRAILS`、`S4_RUISHOU`。

---

## 🌐 七、客户端接口与外部通信

| 渠道 | 实现 | 用途 |
|---|---|---|
| LCU REST + WebSocket | `src-backend/lcu/LCUManager.ts` | 读取客户端连接信息与召唤师信息；订阅 `/lol-matchmaking/v1/ready-check`、`/lol-gameflow/v1/session`、`/lol-champ-select/v1/session`、`/lol-tft-pass/v1/battle-pass`；通用 `request()` 给渲染层；`killGameProcess()` 等 |
| SGP（league edge） | `src-backend/lcu/TftSgpApi.ts` | 虚幻客户端排队：`getTftParty`、`setGameMode`（PUT gamemode）、`startMatchmaking`（startAction）、`stopMatchmaking`、`acceptMatch`（indicateAfkReadiness）、`isInGame`（`/gsm/v1/ledge/region/...`）；Bearer token 来自 LCU 的 league-session-token |
| 本机 2999 | `src-backend/lcu/InGameApi.ts` | `https://127.0.0.1:2999/liveclientdata/allgamedata`（自签名证书），发条鸟模式 `isDead` 轮询 |
| 客户端日志 | `src-backend/utils/TftLogWatcher.ts` | 每 250 ms 读取 `%LOCALAPPDATA%\TFT\Saved\Logs\TFT.log` 增量；维护 `TftLobbyState`（`Frontend`/`SoloMode`/`SocialMode`/`Matchmaking`/`Reconnect`/`InGame`/`EndOfGameInterstitial`/`EndOfGameSummary`）；事件 `lobbyState`、`gameLoaded`、`matchFinished`、`clientExit`、`partyEvent`、`joiningGameServer` |
| 窗口定位 | `src-backend/utils/TftWindowLocator.ts` | 按进程 `TFTTencentClient-Win64-Shipping` / 标题 `TFT` 找窗口；PowerShell 查询客户区偏移；`applyTargetClientSize()` 把客户区调为 1280×720，`restoreWindowSize()` 还原 |
| 全局快捷键 | `src-backend/utils/GlobalHotkeyManager.ts` | `uiohook-napi` 低级键盘钩子；默认 `F1` 启停、`F2` 本局结束后停止（可在设置中修改/清空） |
| 配置备份 | `src-backend/utils/GameConfigHelper.ts` | 备份/恢复 `%LOCALAPPDATA%\TFT\Saved` 下 `Config/WindowsClient` 与 `SaveGames`；`tasklist` 判断客户端是否运行 |
| 使用统计 | `src-backend/utils/AnalyticsManager.ts` | GA4 Measurement Protocol（源码内嵌配置）；事件：`app_start`、`hex_start`、`hex_stop`、`game_completed`、`mode_changed`、`lineup_selected` 等；本机匿名 `client_id` 存于设置 |
| 更新检查 | `electron/main.ts` | 请求 `api.github.com/repos/xiangye277/TFT-Hextech-Helper-Ai/releases/latest` |
| 前端图片 | `src/components/pages/LineupsPage.tsx`、`HomePage.tsx` | 渲染层直接请求 `game.gtimg.cn` 与 `opgg-static.akamaized.net` 的图标/原画 |
| 存储 | `electron-store` | 设置与统计写入用户数据目录；窗口状态、选中阵容、快捷键、功能开关等 |

---

## 🗃️ 八、数据与资源

### 8.1 赛季数据（TFTInfo）

- 原始导出（**子模块** `public/TFTInfo/S4|S15|S16|S17|S18|S19/`）：`chess.js/ts`、`race.ts`、`job.ts`、`equip.ts` 等官方数据站格式。
- 生成映射（主仓库 `src-backend/TFTInfo/`）：`chess.ts`（3,730 行，`TFT_4/16/17/18/19_CHESS_DATA`）、`equip.ts`（5,807 行，`TFT_*_EQUIP_DATA`）、`trait.ts`（529 行，羁绊数据）；由 `scripts/generate_s*_*.cjs` 生成，保留 `<generated:…>` 标记区间。
- `SeasonRegistry.ts`：`SeasonId = 'S4'|'S16'|'S17'|'S18'|'S19'`；`CURRENT_SEASON = 'S19'`，展示名 `S19 棱彩音乐盛典`；`getSeasonIdByMode(mode)`（仅 `S4_RUISHOU → S4`，其余当前赛季）；`getSeasonTemplateDirById`（`s19` 等）；`getScreenshotTemplateDir` 把 `s19` 映射到 `s18`（截图模板沿用 S18）；`getCurrentChessData/Equip/Trait` 与 `get*BySeasonId` 统一出口。

### 8.2 阵容（`public/lineups/`，主仓库）

当前共 **78** 套：S19 27、S17 15、S16 14、S18 12、S4 10。类型见 `src-backend/lineup/LineupTypes.ts`：

```ts
interface LineupConfig {
  id: string; name: string; season?: string; isUserCreated?: boolean;
  finalComp?: StageConfig;
  stages: { level4?; level5?; level6?; level7?; level8; level9?; level10? };
  augments?: { first?; second?; third? };
}
interface ChampionConfig { name: ChampionKey; isCore: boolean; starTarget: 1|2|3; items?: EquipKey[]; position?: BoardPosition; }
```

**数据现状（与类型定义不一致的地方）**：

- 78 套阵容的 `stages.*.champions`（合计 3,309 条）实际字段只有 `name`、`isCore`、`position`：**没有 `starTarget`，也没有 `items`**；
- 推荐装备只在 `finalComp.champions` 中出现（293 条带 `items`），而 `finalComp` 目前只被渲染层用于阵容卡片展示，策略层不读取；
- `augments` 字段在 78 个文件中**全部缺省**；
- S4、S16 文件不含 `season` 字段；S4 有 10 个文件带 `level3`，多数阵容带 `level9`（69）或 `level10`（33）。

这些是后续“数据契约”工作的输入（见 `docs/ROADMAP.md` 第二阶段）。

### 8.3 模板与配置（子模块）

- `public/resources/`（1,274 个文件，约 25 MB）：`tessdata/`（Tesseract 英文语言数据）与 `assets/images/`（棋子名称、装备、星级、战利品球、HUD 数字、空槽位、截图类模板等；按 `scripts/` 中的目录约定分类型存放）。
- `public/GameConfig/`（3 个文件）：`TFTConfig/` 下的客户端配置预设；运行期备份写入软件资源目录或用户数据目录（见 `GameConfigHelper`）。
- `public/gamePhotos/`（70 张，约 85 MB，仍在主仓库）：开发期间使用的游戏截图参考。
- `public/lineups/`（78 个 JSON，仍在主仓库）。
- 模板与阵容的对应关系由 `scripts/` 提供转换/生成：`convert-tencent-lineup.cjs`（S19 官方资料站→`public/lineups`）、`convert-opgg-lineup.cjs`、`generate_s19_chess_data.cjs`、`generate_s19_champion_templates.cjs`、`generate_hud_digit_templates.cjs`、`verify_hud_digits.mjs` 等。

---

## 🖥️ 九、前端页面（`src/`）

| 路由 | 页面 | 说明 |
|---|---|---|
| `/` | `HomePage.tsx` | 模式卡片、开始/停止按钮、运行状态、对局统计、更新提示、轮询客户端是否打开 |
| `/lineups` | `LineupsPage.tsx` | 浏览/选择内置阵容、展示 `finalComp`、编辑自建阵容（保存/删除） |
| `/debug` | `DebugPage.tsx` | 识别调试入口（默认隐藏，由设置 `showDebugPage` 控制显示） |
| `/settings` | `SettingsPage.tsx` | 模式/队列、快捷键、日志、定时停止、自动投降、浮窗、备份恢复、更新检查等 |

- 路由为 `createHashRouter`，`MainLayout` 内 `KeepAlivePages` 懒加载四个页面并在切换时**不卸载**，页面内的轮询/监听通过 `usePageActive()` 暂停与恢复。
- 状态管理：`src/stores/settingsStore.ts` 订阅 `window.settings`；`src/stores/logStore.ts` 维护日志面板；无第三方状态库。
- 浮窗：`src/overlay/OverlayApp.tsx`（第二 HTML 入口），由 `OverlayBridge` 推送内容。
- 首次启动弹窗：`src/components/FirstLaunchModal.tsx`（提示运行要求与风险）。

---

## 📦 十、构建、类型检查与发布

| 脚本 | 命令 |
|---|---|
| `dev` | `chcp 65001 && electron-vite dev` |
| `build` | `npm run typecheck && electron-vite build` |
| `typecheck` | 无输出编译检查，依次执行根、Node 和 Web 三份配置 |
| `test` / `verify` | Vitest 回归 / 从子模块到产物的本地检查 |
| `lint` | `eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0` |
| `pack` / `dist` / `dist:win` / `dist:mac` / `dist:linux` | `electron-vite build` + `electron-builder` 对应目标 |

- **入口**：`electron.vite.config.ts` 指定 `main: electron/main.ts → out/main/index.js`、`preload: electron/preload.ts → out/preload/preload.cjs`、`renderer` 根为 `src/`，双入口 `src/index.html` 与 `src/overlay/overlay.html`；别名 `@ → src`、`@mui/styled-engine → @mui/styled-engine-sc`。`out/` 已提交过构建产物。
- **类型检查覆盖**：根配置包含 `src`、`src-backend`、`electron`、`electron.vite.config.ts` 及 `tests`。`tsconfig.node.json` 与 `tsconfig.web.json` 继承同一组严格规则。
- **打包**（`electron-builder.yml`）：`appId: com.wjz.tft-hextech-helper`，产物目录 `release/`；`extraResources` 把 `public/lineups`、`public/TFTInfo`、`public/GameConfig`、`public/gamePhotos`、`public/resources`、`public/icon*` 复制到打包后的 `resources/`；`asarUnpack` 解包 `sharp`、`@nut-tree-fork/**`、`uiohook-napi`；Windows `nsis` + `zip`（x64，`requireAdministrator`）；macOS `dmg`（`build/entitlements.mac.plist` 在仓库中缺失，macOS 链路未验证）；Linux `AppImage`/`deb`。
- **发布工作流**（`.github/workflows/release.yml`）：`v*` 标签触发，矩阵 Windows/macOS/Linux，`actions/checkout@v4` 已启用 `submodules: recursive`，Node 20，`npm ci` 后构建并上传产物，最后 `softprops/action-gh-release` 创建 Release。当前仓库尚无 Release 标签与产物。

---

## ⚠️ 十一、已知结构限制（摘要）

1. **回归范围**：主仓已覆盖金币读取、快照失效和恢复，尚未验证完整桌面生命周期。
2. **感知有效性**：金币失效会中止本轮。等级、经验和阶段仍缺少统一的有效性与置信度约定。
3. **停止/重启竞态**：`HexService.stop()` 立即返回，旧循环清理在 `finally`；`sleep` 不可取消；部分定时器与监听器的清理依赖路径。
4. **数据契约缺口**：阵容阶段配置缺 `starTarget`/`items`，`finalComp` 未被策略层使用，`augments` 无数据。
5. **渲染层权限面偏宽**：preload 暴露原始 `ipcRenderer`，主进程部分 IPC 参数校验宽松；`sandbox: false`、无 CSP（详见 `docs/SECURITY.md`）。
6. **遥测无界面开关**：GA4 统计默认开启，设置页暂无关闭项。
7. **跨平台未验证**：运行流程依赖 Windows PowerShell、`tasklist`、Windows 日志路径与管理员权限；macOS/Linux 仅有打包配置。

上述问题的改进顺序与验收建议见 [`docs/ROADMAP.md`](../docs/ROADMAP.md)。
