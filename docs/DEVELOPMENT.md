# 🛠️ 开发与维护（DEVELOPMENT）

> [!TIP]
> 环境：推荐 Node.js 22.12+ · npm · Git（支持子模块）· Windows 10/11 x64

**📑 章节：** [🧰 环境](#-1-环境) · [📥 获取代码](#-2-获取代码) · [⚡ 常用命令](#-3-常用命令packagejson) · [🗂️ 仓库布局](#-4-仓库布局要点) · [🧬 数据与模板维护](#-5-数据与模板维护) · [📦 构建与发布](#-6-构建与发布) · [🤝 贡献约定](#-7-贡献约定)


## 🧰 1. 环境

- 推荐 Node.js 22.12+ 或 24 LTS。质量检查使用 22.x，既有发布工作流使用 20.x。
- Git（需要支持 submodule）
- Windows 10/11 x64 运行构建出的 Electron 应用
- 可选：Python（仅用于阅读文档脚本产物，不是构建依赖）

## 📥 2. 获取代码

```bash
git clone --recurse-submodules https://github.com/xiangye277/TFT-Hextech-Helper-Ai.git
cd TFT-Hextech-Helper-Ai

# 已普通克隆的仓库：
git submodule update --init --recursive
```

GitHub 网页的 **Download ZIP 不包含子模块**（`public/TFTInfo`、`public/resources`、`public/GameConfig`），下载后用 `npm install` 构建前请先克隆子模块，否则打包会缺失数据与模板。

## ⚡ 3. 常用命令（`package.json`）

| 命令 | 作用 |
|---|---|
| `npm install` | 安装依赖（`postinstall` 执行 `electron-builder install-app-deps`，原生模块按 Electron ABI 重建） |
| `npm run dev` | 开发模式启动（`chcp 65001 && electron-vite dev`） |
| `npm run build` | `typecheck` + `electron-vite build`（产物 `out/`） |
| `npm run typecheck` | 依次检查根、Node 和 Web 三份配置，覆盖 Electron、后端、渲染层、Vite 配置和测试 |
| `npm test` | Vitest 离线回归。测试使用真实 OpenCV 与仓内图片，不连接游戏 |
| `npm run verify` | 校验子模块锁定版本、测试、lint、构建及主进程、预加载和两个渲染入口 |
| `npm run lint` | `eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0` |
| `npm run pack` | 构建 + `electron-builder --dir` |
| `npm run dist:win` / `dist:mac` / `dist:linux` / `dist` | 构建安装包/便携包到 `release/` |

- **只跑离线验收**：在新的递归检出中执行 `npm ci --ignore-scripts --no-audit --no-fund`，再执行 `npm run verify`。该安装不下载 Electron 桌面运行时，也不重建原生模块。运行桌面程序前需单独按上表正常安装。
- `npm run verify` 要求 Git 可用、子模块已初始化且受跟踪内容与主仓锁定提交一致。先保留自己的更改，确认 `git submodule status` 后再更新。`out/` 是本地生成目录，不再跟踪旧入口文件。
- `tests/coin-read.test.ts` 使用 `public/gamePhotos/S18` 与数字模板验证回退。`scripts/verify_hud_digits.mjs` 是另一项可选检查，依赖未入库的 F3 本地样本，不计入离线通过项。
- 应用内调试：仅开发版注册 `F3` 窗口截图（`public/resources/debug/tft_window_snapshots/`，已在 `.gitignore` 忽略）；调试页默认隐藏，由设置项 `showDebugPage` 控制。

## 🗂️ 4. 仓库布局要点

- `electron/`：主进程、preload、IPC 频道枚举。
- `src/`：React 渲染层（主窗口 + 浮层）。
- `src-backend/`：状态机、服务、识别、LCU/SGP、工具；通过 `electron/protocol.ts` 的频道与渲染层通信。
- `public/TFTInfo`、`public/resources`、`public/GameConfig`：**git submodule**（独立维护、锁定提交，见下文）。
- `public/lineups/`、`public/gamePhotos/`、`public/icon*`、`public/ARCHITECTURE.md`：留在主仓库。
- `scripts/`：数据与模板生成/转换脚本。
- `docs/`：路线、安全与本文档；`public/ARCHITECTURE.md` 为架构说明。

## 🧬 5. 数据与模板维护

- **赛季原始数据**在 `public/TFTInfo/S*/`（子模块），来源为官方数据站导出；**后端映射** `src-backend/TFTInfo/{chess,equip,trait}.ts` 由脚本生成，生成区间以 `<generated:…>` 注释标记，重跑脚本只替换标记内内容。
- 阵容：`public/lineups/S*/**.json`。S19 起使用 `scripts/convert-tencent-lineup.cjs`（官方资料站阵容）转换；旧赛季使用 `scripts/convert-opgg-lineup.cjs` 等；模板见 `scripts/manual-lineup-template.json`。
- 模板：`scripts/generate_s*_champion_templates.cjs`、`generate_hud_digit_templates.cjs` 等按赛季/识别类型生成到 `public/resources/assets/images/`（子模块）；`scripts/verify_hud_digits.mjs` 可用本地 F3 截图离线检查数字模板。
- 数据契约注意事项：阶段棋子目前只有 `name/isCore/position`（无 `starTarget/items`），推荐装备仅在 `finalComp`，`augments` 无数据——改动策略前先处理数据一致性（见 `docs/ROADMAP.md` 阶段二）。

### 🔄 子模块更新流程

```bash
# 在子模块仓库改完后推送，然后在主仓库更新 gitlink
git -C public/resources add -A && git -C public/resources commit -m "..."
git -C public/resources push
git add public/resources && git commit -m "chore: 更新资源子模块"
# 或直接采用子模块远端最新 main：
git submodule update --remote public/TFTInfo public/resources public/GameConfig
```

## 📦 6. 构建与发布

- `electron.vite.config.ts`：主进程 `electron/main.ts → out/main/index.js`、preload `electron/preload.ts → out/preload/preload.cjs`（CJS）、渲染层双入口 `src/index.html` 与 `src/overlay/overlay.html`。
- `electron-builder.yml`：`extraResources` 把 `public/lineups`、`public/TFTInfo`、`public/GameConfig`、`public/gamePhotos`、`public/resources` 与图标复制到打包后的 `resources/`；`asarUnpack` 解包 `sharp`、`@nut-tree-fork/**`、`uiohook-napi`；Windows `nsis`+`zip`（`requireAdministrator`），macOS `dmg`（`build/entitlements.mac.plist` 缺失，未验证），Linux `AppImage`/`deb`（未验证）。
- `.github/workflows/release.yml`：推送 `v*` 标签触发三平台构建并创建 Release；`actions/checkout@v4` 已启用 `submodules: recursive`。

## 🤝 7. 贡献约定

- 不提交 `node_modules/`、`out/`、`release/`、日志、崩溃日志、本地截图目录与任何密钥/令牌。
- 文档与 Markdown 使用 LF；生成的 `src-backend/TFTInfo/*.ts` 请通过脚本更新，不手改生成区间。
- 修改 IPC 频道时同步更新 `electron/protocol.ts`、`electron/main.ts`、`electron/preload.ts` 与 `public/ARCHITECTURE.md` 的频道统计。
- 提交前执行 `npm run verify`，按 [Agent 开发约定](../AGENTS.md) 记录基线和剩余风险。涉及真实客户端的验收单独授权、单独记录。不要加入反检测或绕过反作弊的功能。
