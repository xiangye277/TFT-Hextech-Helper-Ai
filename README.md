# TFT-Hextech-Helper-Ai

> 云顶之弈（TFT）桌面辅助工具：Electron + React + TypeScript，通过截图、OCR 与模板匹配读取游戏画面，再由本地策略脚本执行购买、上阵、装备与经济操作。

本仓库是 [xiangye277/TFT-Hextech-Helper-Ai](https://github.com/xiangye277/TFT-Hextech-Helper-Ai)，来源于 [WJZ-P/TFT-Hextech-Helper](https://github.com/WJZ-P/TFT-Hextech-Helper)（基线 `1dd8bc8`，v2.1.2）。
仓库名里的 "Ai" 只是名称的一部分：**主程序当前没有接入 DeepSeek 或其他大模型 API**，所有决策都在本地代码中完成。

<div align="center">

  <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/graphs/contributors">
    <img src="https://img.shields.io/github/contributors/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square" alt="Contributors" style="height: 30px">
  </a>
  &nbsp;
  <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/network/members">
    <img src="https://img.shields.io/github/forks/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square" alt="Forks" style="height: 30px">
  </a>
  &nbsp;
  <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/stargazers">
    <img src="https://img.shields.io/github/stars/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square" alt="Stargazers" style="height: 30px">
  </a>
  &nbsp;
  <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/issues">
    <img src="https://img.shields.io/github/issues/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square" alt="Issues" style="height: 30px">
  </a>
  &nbsp;
  <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square" alt="MIT License" style="height: 30px">
  </a>

</div>

<br>

<p align="center">
  <img src="public/icon.png" alt="Logo" width="120" height="120" style="border-radius: 24px;">
</p>
<h1 align="center">TFT Hextech Helper</h1>
<p align="center">
  <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai">仓库主页</a>
  ·
  <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/issues">报告问题</a>
  ·
  <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/issues">提出建议</a>
</p>

<p align="center">
  <img src="markdown/项目示意图.png" alt="软件截图" width="80%">
</p>

## 当前状态

- **支持 Windows 桌面客户端**，需要简体中文游戏语言与窗口化运行；macOS / Linux 的打包配置尚不完整，运行链路**未验证**。
- 当前赛季为 **S19 棱彩音乐盛典（初步适配）**，同时保留 S4、S16、S17、S18 的阵容与数据用于回退/参考。
- **本仓库暂未发布 Release 安装包**，请按下方步骤从源码构建。应用内"检查更新"指向本仓库 Release，在没有 Release 时会提示检查失败。
- 主程序目前**没有自动化测试脚本**，`typecheck` 覆盖范围也有限；已知问题与改进顺序见 [docs/ROADMAP.md](docs/ROADMAP.md) 与 [docs/SECURITY.md](docs/SECURITY.md)。
- 第三方数据/素材及原上游授权情况见 [NOTICE.md](NOTICE.md)。

## 功能特性

- **自动对局流程**：通过客户端日志、SGP 接口与 LCU 事件驱动排队、接受对局、进入对局、结算后继续下一局。
- **画面识别**：屏幕截图 + Tesseract.js OCR + OpenCV.js 模板匹配，识别阶段、商店棋子、备战席、棋盘棋子、装备、等级/经验与金币。
- **策略与运营**：购买棋子、自动上阵与站位、装备合成/分配、升人口/刷新商店、连败止损、定时投降、战利品球拾取、防挂机移动。
- **阵容配置**：内置 5 个赛季共 78 套 JSON 阵容（S4: 10、S16: 14、S17: 15、S18: 12、S19: 27），支持在界面里选择与自建阵容。
- **游戏模式**：主赛季匹配（1090）、主赛季排位（1100）、发条鸟的试炼（1220）、回归赛季 S4 瑞兽闹新春（6110）。
- **桌面体验**：自绘标题栏、设置页、阵容页、调试页、对局信息浮窗、全局快捷键、Toast 通知与运行统计。
- **定时投降**：在设置中开启后，到达指定回合（最早 3-1）自动通过游戏界面投降。

> 主程序未内置任何大模型调用。详细架构见 [public/ARCHITECTURE.md](public/ARCHITECTURE.md)。

## 运行环境与注意事项

- Windows 10/11 x64；**必须以管理员身份运行**（客户端窗口与输入控制需要提升权限）。
- 游戏语言设置为 **简体中文**；运行期间请保持游戏窗口化、不要手动改动窗口大小。程序开始挂机时会把游戏客户区调整为 **1280×720**，停止后还原。
- 快捷方式默认 `F1` 开启/关闭挂机、`F2` 本局结束后停止（可在设置页修改或取消绑定）；开发版额外提供 `F3` 窗口截图调试工具。
- 程序会读取本地客户端日志与客户端接口，并包含内嵌的 Google Analytics 使用统计（当前设置页没有关闭项），详见 [docs/SECURITY.md](docs/SECURITY.md)。
- **合规提示**：本工具通过模拟鼠标键盘操作游戏客户端，可能违反游戏服务条款并导致账号处罚。请自行评估风险；本项目不提供、也不接受绕过反作弊或反检测的功能。

## 从源码构建

需要 Node.js 20 或更高版本、npm 与 Git。首次克隆必须带子模块：

```bash
git clone --recurse-submodules https://github.com/xiangye277/TFT-Hextech-Helper-Ai.git
cd TFT-Hextech-Helper-Ai

# 已经普通克隆过：
# git submodule update --init --recursive

npm install
npm run typecheck     # tsc --noEmit（当前只覆盖部分源码，见 docs/DEVELOPMENT.md）
npm run dev           # 开发模式启动 Electron（Windows，需已激活环境）
npm run build         # typecheck + electron-vite 构建到 out/
npm run dist:win      # 构建并用 electron-builder 生成 Windows 安装包/便携包到 release/
```

- GitHub 网页的 **Download ZIP 不包含子模块内容**，请使用带 `--recurse-submodules` 的克隆。
- `electron-builder.yml` 会把 `public/lineups`、`public/TFTInfo`、`public/GameConfig`、`public/gamePhotos`、`public/resources` 复制到打包后的 `resources/` 目录，因此构建前必须确保子模块已检出。
- 构建/运行细节、数据生成脚本与贡献约定见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。

## 关联资源仓库（Git submodule）

以下第三方数据/资源目录由独立仓库管理，并在主仓库中保持原路径（submodule 固定到具体提交）：

| 主仓库路径 | 独立仓库 | 当前子模块提交 |
|---|---|---|
| `public/TFTInfo` | [TFT-Hextech-Helper-Ai-TFTInfo](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-TFTInfo) | `9299bb6`（28 个文件：S4/S15/S16/S17/S18/S19 原始数据） |
| `public/resources` | [TFT-Hextech-Helper-Ai-Resources](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-Resources) | `18c7268`（1274 个文件：模板图片、tessdata 等） |
| `public/GameConfig` | [TFT-Hextech-Helper-Ai-GameConfig](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-GameConfig) | `a7d875b`（3 个文件：TFTConfig 预设） |

仍留在主仓库的资源：`public/lineups/`（78 套阵容 JSON）、`public/gamePhotos/`（截图/测试素材）、`public/icon*` 与 `markdown/`（文档图片）。

更新子模块的命令：

```bash
# 拉取子模块仓库各自 main 的最新提交（会修改主仓库中的 gitlink，需要再提交）
git submodule update --remote public/TFTInfo public/resources public/GameConfig
git add public/TFTInfo public/resources public/GameConfig
git commit -m "chore: 更新资源子模块"
```

### 资源与数据流向

- `public/TFTInfo/S*/{chess,equip,race,job}.ts`：官方数据站导出的原始数据（子模块）。
- `src-backend/TFTInfo/{chess,equip,trait}.ts`：后端使用的生成映射（`_TFT_19_CHESS_DATA` 等）与 `SeasonRegistry.ts` 的赛季切换（主仓库）。
- `public/resources/assets/images/`：OCR/模板匹配用的棋子、装备、海克斯、HUD 数字等模板（子模块）。
- `public/lineups/S*/**.json`：阵容配置，按人口 `level4` ~ `level10` 分阶段（主仓库）。
- `public/GameConfig/TFTConfig/`：游戏客户端配置预设与备份（子模块；运行期用户配置位于本地程序数据目录）。

## 文档

| 文档 | 内容 |
|---|---|
| [public/ARCHITECTURE.md](public/ARCHITECTURE.md) | 当前代码架构：进程拓扑、状态机、服务层、识别/操作层、资源与数据流 |
| [docs/ROADMAP.md](docs/ROADMAP.md) | 开发路线（可靠性 → 数据契约 → 录制回放 → 策略/复盘增强） |
| [docs/SECURITY.md](docs/SECURITY.md) | 安全模型、当前已知风险与加固方向 |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | 环境搭建、脚本、数据生成与子模块维护 |
| [CHANGELOG.md](CHANGELOG.md) | 版本变更记录 |
| [NOTICE.md](NOTICE.md) | 来源、许可与第三方资源声明 |

## 许可与来源

- 本仓库的 [LICENSE](LICENSE) 当前声明为 **MIT**，`package.json` 中 `license` 字段同步为 `MIT`，版权行保留 `Copyright (c) 2024-2026 WJZ_P` 与 `Copyright (c) 2026 xiangye277`。
- 上游基线 `WJZ-P/TFT-Hextech-Helper`（`1dd8bc8`）原发布许可为 **CC BY-NC-ND 4.0**。fork 维护者对许可证的调整不能自动解除原始作者的权利约束；**对外分发或商业使用前，请先确认原始授权链**。
- 三个资源子模块中的游戏数据、图片、配置与字体等属于第三方素材，**不因主仓库的 MIT 声明而改变权利归属**；其仓库未单独声明许可。
- 本文档与仓库内容不构成法律意见；游戏服务条款与账号风险请自行核对。

## 致谢

- 原项目作者 WJZ_P 与所有贡献者：[WJZ-P/TFT-Hextech-Helper](https://github.com/WJZ-P/TFT-Hextech-Helper)。
- 以及所有提出建议和反馈的朋友们。

## Star 历史

[![Star History Chart](https://api.star-history.com/svg?repos=xiangye277/TFT-Hextech-Helper-Ai&type=Date)](https://star-history.com/#xiangye277/TFT-Hextech-Helper-Ai&Date)

## 友情链接

- [LINUX DO](https://linux.do/) - 新的理想型社区

---

<details>
<summary align="center"><b>另一条时间线</b></summary>
<br>
<p align="center">
  <img src="markdown/艾克与爆爆.jpg" alt="Ekko & Jinx" width="90%">
</p>
<p align="center"><i>"但至少在这里，他们在一起。"</i></p>
</details>
