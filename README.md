<div align="center">

<img src="public/icon.png" alt="TFT Hextech Helper" width="112" height="112" />

# TFT Hextech Helper · Ai

**云顶之弈桌面辅助工具 · 识别 · 策略 · 自动对局**

[![Stars](https://img.shields.io/github/stars/xiangye277/TFT-Hextech-Helper-Ai?style=for-the-badge&logo=github&logoColor=white&color=f5c518)](https://github.com/xiangye277/TFT-Hextech-Helper-Ai/stargazers)
[![Forks](https://img.shields.io/github/forks/xiangye277/TFT-Hextech-Helper-Ai?style=for-the-badge&logo=git&logoColor=white&color=3fb950)](https://github.com/xiangye277/TFT-Hextech-Helper-Ai/network/members)
[![Issues](https://img.shields.io/github/issues/xiangye277/TFT-Hextech-Helper-Ai?style=for-the-badge&logo=github&logoColor=white&color=db61a2)](https://github.com/xiangye277/TFT-Hextech-Helper-Ai/issues)
[![License](https://img.shields.io/github/license/xiangye277/TFT-Hextech-Helper-Ai?style=for-the-badge&logo=opensourceinitiative&logoColor=white&color=2f81f7)](https://github.com/xiangye277/TFT-Hextech-Helper-Ai/blob/main/LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/xiangye277/TFT-Hextech-Helper-Ai?style=for-the-badge&logo=git&logoColor=white&color=8957e5)](https://github.com/xiangye277/TFT-Hextech-Helper-Ai/commits/main)

<br>

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Electron](https://img.shields.io/badge/Electron%2032-47848F?style=for-the-badge&logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React%2018-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite%207-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![OpenCV](https://img.shields.io/badge/OpenCV.js-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)
![Tesseract](https://img.shields.io/badge/Tesseract.js-1A1A1A?style=for-the-badge&logo=tesseract&logoColor=white)
![Windows](https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D4?style=for-the-badge&logo=windows11&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-22.12%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

<br>

[**🖥️ 界面预览**](#-界面预览) · [**⚡ 快速开始**](#-快速开始) · [**🧩 资源子模块**](#-关联资源仓库) · [**📚 文档导航**](#-文档导航) · [**🛡️ 安全说明**](docs/SECURITY.md)

</div>

---

> [!IMPORTANT]
> 仓库名里的 **"Ai"** 只是名称的一部分：**主程序当前没有接入 DeepSeek 或其他大模型 API**，所有决策都由本地规则代码完成。
> 本仓库源自 [WJZ-P/TFT-Hextech-Helper](https://github.com/WJZ-P/TFT-Hextech-Helper)（基线 `1dd8bc8`，v2.1.2），并迁至 `xiangye277/TFT-Hextech-Helper-Ai`。

---

## 🧭 项目概览

| | |
|:--|:--|
| 🎯 **定位** | 云顶之弈（TFT）桌面自动化助手：截图识别画面 → 本地策略决策 → 模拟输入执行 |
| 🧠 **技术栈** | Electron 32 · React 18 · TypeScript · Vite 7 · OpenCV.js · Tesseract.js · nut-js |
| 🗓️ **当前赛季** | **S19 棱彩音乐盛典**（初步适配），保留 S4 / S16 / S17 / S18 数据与阵容 |
| 🖥️ **运行平台** | Windows 10/11 x64（管理员权限、游戏简体中文、窗口化 `1280×720`） |
| 🎮 **支持模式** | 主赛季匹配 `1090` · 主赛季排位 `1100` · 发条鸟的试炼 `1220` · 回归赛季 S4 `6110` |
| 📦 **当前发布** | **尚未发布 Release 安装包**，请按 [快速开始](#-快速开始) 从源码构建 |
| 📜 **许可** | MIT（原上游基线为 CC BY-NC-ND 4.0，详见 [NOTICE.md](NOTICE.md)） |

---

## ✨ 核心能力

| | 能力 | 说明 |
|:--:|:--|:--|
| 🔁 | **自动对局闭环** | 客户端日志 + SGP 接口 + LCU 事件驱动完整流程：排队 → 接受对局 → 加载进入 → 结算 → 再玩一次，自动开始下一局 |
| 👁️ | **视觉识别引擎** | 屏幕截图 + Tesseract.js OCR + OpenCV.js 模板匹配，识别阶段、商店、备战席、棋盘、装备、等级/经验与金币 |
| 🧩 | **本地策略与运营** | 买牌、自动上阵与站位、装备合成/分配、升人口与刷新商店、连败止损、战利品球拾取、防挂机移动 |
| 📚 | **多赛季阵容库** | 内置 5 个赛季共 **78 套** JSON 阵容（S4 10 · S16 14 · S17 15 · S18 12 · S19 27），支持界面选择与自建阵容 |
| ⏱️ | **定时投降** | 在设置中开启后，到达指定回合（最早 `3-1`）自动通过游戏界面投降，衔接下一局 |
| 🪟 | **桌面体验** | 自绘标题栏、设置页、阵容页、调试页、对局信息浮窗、全局快捷键（默认 `F1` / `F2`）、Toast 通知与运行统计 |

---

## 🖥️ 界面预览

<p align="center">
  <img src="markdown/项目示意图.png" alt="软件主界面" width="88%">
</p>

<p align="center">
  <img src="markdown/软件首页.png" alt="软件首页" width="72%">
</p>

---

## ⚡ 快速开始

### 📋 环境要求

| 项目 | 要求 |
|:--|:--|
| 🖥️ 系统 | Windows 10/11 x64 |
| 🟢 Node.js | 推荐 22.12+ 或 24 LTS，质量检查使用 22.x |
| 📦 包管理 | npm（随 Node.js 安装） |
| 🌿 Git | 需支持 `git submodule` |
| 🛡️ 权限 | 运行应用时**必须以管理员身份运行** |
| 🎮 游戏 | 云顶之弈独立客户端（虚幻引擎版），游戏语言**简体中文**，窗口化运行 |

### 📥 克隆与运行

```bash
# ① 克隆（必须带子模块，ZIP 下载不含子模块内容）
git clone --recurse-submodules https://github.com/xiangye277/TFT-Hextech-Helper-Ai.git
cd TFT-Hextech-Helper-Ai

# 已经普通克隆过时补检出子模块
# git submodule update --init --recursive

# ② 安装依赖（postinstall 会按 Electron ABI 重建原生模块）
npm install

# ③ 常用命令
npm run dev           # 开发模式启动 Electron
npm run verify        # 子模块、离线测试、lint、类型检查、生产构建和入口校验
npm run typecheck     # Electron、后端、渲染层和测试
npm run lint          # ESLint 检查
npm run build         # typecheck + electron-vite 构建到 out/
npm run dist:win      # 打包 Windows 安装包 / 便携版到 release/
```

> [!WARNING]
> GitHub 网页端的 **Download ZIP 不包含子模块**（`public/TFTInfo`、`public/resources`、`public/GameConfig`）。构建前请确保子模块已经检出，否则打包会缺少数据与模板。

### ⚙️ 运行须知

- 快捷方式默认：`F1` 开启/关闭挂机，`F2` 本局结束后停止（可在设置页修改或取消绑定）；开发版额外提供 `F3` 窗口截图调试。
- 开始挂机时程序会把游戏客户区调整为 **1280×720**，停止后还原；运行期间请勿手动拖动/缩放游戏窗口。
- 主程序会读取本地客户端日志与接口，并包含内嵌的 Google Analytics 统计（当前设置页没有关闭项）。

---

## 🧩 关联资源仓库

以下第三方数据/资源目录由**独立仓库**管理，并在主仓库中通过 **git submodule** 保留原路径：

| 📁 主仓库路径 | 📦 独立仓库 | 🔖 当前子模块提交 |
|:--|:--|:--|
| `public/TFTInfo` | [TFT-Hextech-Helper-Ai-TFTInfo](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-TFTInfo) | [`cc3e8c1`](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-TFTInfo/commit/cc3e8c16cf77a206ae069b73289c1f69d7256790) · 28 个数据文件 + README（S4/S15/S16/S17/S18/S19 原始数据） |
| `public/resources` | [TFT-Hextech-Helper-Ai-Resources](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-Resources) | [`eb85575`](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-Resources/commit/eb85575a54e65db636c790ed67670f942789d46b) · 1,274 个资源文件 + README 和 `.gitignore`（模板图片、tessdata 等） |
| `public/GameConfig` | [TFT-Hextech-Helper-Ai-GameConfig](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-GameConfig) | [`68699b9`](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-GameConfig/commit/68699b966b2f93382e8ad54f63564b5f733676fb) · 3 个配置文件 + README 和 `.gitignore`（TFTConfig 预设） |

<details>
<summary><b>🔄 如何更新子模块</b></summary>
<br>

```bash
# 使用项目时：先确认没有未提交的本地更改，再检出当前主仓锁定的版本
git submodule update --init --recursive
node scripts/verify-project.mjs source
```

仅维护者在需要升级子模块时执行以下步骤，核对差异并确保子仓提交已推送：

```bash
# 更新到各子模块 main 的最新提交，这会改变主仓的版本指针
git submodule update --remote public/TFTInfo public/resources public/GameConfig
git diff --submodule=log
git add public/TFTInfo public/resources public/GameConfig
git commit -m "chore: 更新资源子模块"
npm run verify
```

</details>

<details>
<summary><b>🗂️ 资源与数据流向</b></summary>
<br>

| 路径 | 位置 | 说明 |
|:--|:--|:--|
| `public/TFTInfo/S*/{chess,equip,race,job}.ts` | 子模块 | 官方数据站导出的原始数据 |
| `src-backend/TFTInfo/{chess,equip,trait}.ts` | 主仓库 | 后端生成的映射（`_TFT_19_CHESS_DATA` 等） |
| `src-backend/TFTInfo/SeasonRegistry.ts` | 主仓库 | 赛季切换（`CURRENT_SEASON = 'S19'`） |
| `public/resources/assets/images/` | 子模块 | OCR / 模板匹配用的棋子、装备、海克斯、HUD 数字模板等 |
| `public/lineups/S*/**.json` | 主仓库 | 78 套阵容配置，按人口 `level4` ~ `level10` 分阶段 |
| `public/GameConfig/TFTConfig/` | 子模块 | 客户端配置预设与备份 |
| `public/gamePhotos/`、`markdown/`、`public/icon*` | 主仓库 | 开发截图参考、文档图片与图标 |

</details>

---

## 📚 文档导航

| 文档 | 说明 |
|:--|:--|
| 🏗️ [public/ARCHITECTURE.md](public/ARCHITECTURE.md) | 当前代码架构：进程拓扑、状态机、服务层、识别/操作层、IPC 与数据流 |
| 🗺️ [docs/ROADMAP.md](docs/ROADMAP.md) | 开发路线：可靠性 → 数据契约 → 录制回放 → 影子运行与复盘 |
| 🛡️ [docs/SECURITY.md](docs/SECURITY.md) | 安全模型、当前已知风险类别与加固方向 |
| 🛠️ [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | 环境搭建、脚本、数据生成与子模块维护 |
| 📝 [CHANGELOG.md](CHANGELOG.md) | 版本变更记录（含 `Unreleased`） |
| ⚖️ [NOTICE.md](NOTICE.md) | 来源、许可与第三方资源声明 |

---

## ⚠️ 当前状态与已知限制

> [!NOTE]
> [M1.1 源码修订](https://github.com/xiangye277/TFT-Hextech-Helper-Ai/commit/736c109eba67131211e80c560b21789ce624a7b7) 已通过离线回归。金币读取失败不再触发点击或购买，失效后也会跳过同回合依赖该快照的战斗输入。成功读取的 `0` 仍然有效。后续工作见 [开发路线](docs/ROADMAP.md)。

- 🧪 **回归范围**：`npm test` 用仓内图片检查金币模板回退，覆盖余额无效时的停止与恢复。尚未覆盖完整对局、停止与重启竞态。见 [Agent 开发约定](AGENTS.md)。
- 📦 **没有 Release 产物**：请从源码构建；应用内“检查更新”指向本仓库 Release，在发布产物前会提示检查失败。
- 🧱 **数据契约缺口**：阶段棋子配置仅含 `name/isCore/position`（缺 `starTarget/items`），推荐装备只在 `finalComp` 且未被策略层消费，`augments` 字段全量缺省。
- 🖥️ **平台范围**：运行流程依赖 Windows PowerShell、`tasklist`、Windows 日志路径与管理员权限；macOS / Linux 仅有打包配置，运行链路**未验证**。
- 🛰️ **赛季状态**：S19 为初步适配，识别与流程仍在实机校准中。

---

## 🛡️ 安全与合规

- 🚫 **不提供反检测/绕过反作弊能力**，也不接受相关功能请求。
- ⚠️ 本工具通过模拟鼠标键盘操作游戏客户端，**可能违反游戏服务条款并导致账号处罚**，请自行评估风险。
- 🔐 当前版本的渲染层桥接与 IPC 权限面偏宽、`sandbox: false`、无 CSP、统计默认开启等已知风险，详见 [docs/SECURITY.md](docs/SECURITY.md)。

---

## 📜 许可与来源

- 本仓库的 [LICENSE](LICENSE) 当前声明为 **MIT**，`package.json` 的 `license` 字段同步为 `MIT`；版权行保留 `Copyright (c) 2024-2026 WJZ_P` 与 `Copyright (c) 2026 xiangye277`。
- 上游基线 `WJZ-P/TFT-Hextech-Helper`（`1dd8bc8`）原发布许可为 **CC BY-NC-ND 4.0**。fork 维护者对许可证的调整不能自动解除原始作者的权利约束；**对外分发或商业使用前，请先确认原始授权链**。
- 三个资源子模块中的游戏数据、图片、配置与字体等属于第三方素材，**不因主仓库的 MIT 声明而改变权利归属**；其仓库未单独声明许可。
- 本仓库内容不构成法律意见；游戏服务条款与账号风险请自行核对。

---

## 🙏 致谢

- 原项目作者 **WJZ_P** 与所有贡献者：[WJZ-P/TFT-Hextech-Helper](https://github.com/WJZ-P/TFT-Hextech-Helper)
- 以及所有提出建议和反馈的朋友们

---

## 📈 Star 历史

[![Star History Chart](https://api.star-history.com/svg?repos=xiangye277/TFT-Hextech-Helper-Ai&type=Date)](https://star-history.com/#xiangye277/TFT-Hextech-Helper-Ai&Date)

---

<details>
<summary align="center"><b>🌙 另一条时间线</b></summary>
<br>
<p align="center">
  <img src="markdown/艾克与爆爆.jpg" alt="Ekko & Jinx" width="90%">
</p>
<p align="center"><i>"但至少在这里，他们在一起。"</i></p>
</details>

<div align="center">

**[⬆ 回到顶部](#tft-hextech-helper--ai)**

<sub>Made with ❤️ for the TFT community · 基于 Electron & TypeScript</sub>

</div>
