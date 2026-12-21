# ⚖️ NOTICE · 来源与许可

> 来源、许可与第三方资源边界 · 当前主许可 **MIT**


本仓库是 `WJZ-P/TFT-Hextech-Helper`（基线提交 `1dd8bc8daa451462fef6dfb97b0e8bf1a16b78a4`，v2.1.2）的 fork：`xiangye277/TFT-Hextech-Helper-Ai`。

## 📜 许可与来源

- 上游基线当时的 `LICENSE` 文本为 **CC BY-NC-ND 4.0**，`README.md` 的徽章文字则写为 MIT，两者曾不一致。
- 本 fork 在提交 `377d6ae` 把 `LICENSE` 改为 **MIT**（版权行保留 `Copyright (c) 2024-2026 WJZ_P`，新增 `Copyright (c) 2026 xiangye277`），并同步了 `package.json`、`package-lock.json`、`README.md` 与界面内的链接/声明。GitHub 当前将其识别为 MIT License。
- 该修改是 fork 维护者的声明。**原上游代码的授权能否被重新许可，取决于 fork 维护者是否拥有相应权利或获得原作者的许可**；本文档不构成法律意见。对外分发、商业使用或以训练等目的再利用前，请自行确认原始授权链。
- 本仓库原创的文档与 fork 维护者自行编写的代码变更按 MIT 分发；原作者的贡献仍应保留署名与原始出处。

## 🗃️ 第三方数据与资源

- 以下目录属于第三方游戏数据、素材或配置，**不因本仓库的 MIT 声明而改变原始权利归属**，也未在本仓库中获得额外许可：
  - `public/TFTInfo/`：各赛季棋子/羁绊/装备原始数据（来自官方数据站导出）。
  - `public/resources/`：识别模板图片、字体与 `tessdata` 等。
  - `public/GameConfig/`：游戏客户端配置预设。
  - `public/gamePhotos/`、`public/lineups/`：截图/素材与阵容 JSON（其中阵容数据来自官方资料站或 OP.GG 等公开来源的转换）。
- 游戏授权方（如腾讯/Riot）对游戏客户端、数据与自动化工具的服务条款独立于本仓库许可；使用本软件可能违反相关条款并导致账号处罚，详见 `docs/SECURITY.md`。

## 🧩 子模块仓库

以下目录拆分为独立仓库并以 git submodule 固定在原路径，当前主仓库引用的提交：

| 路径 | 仓库 | 当前提交 |
|---|---|---|
| `public/TFTInfo` | https://github.com/xiangye277/TFT-Hextech-Helper-Ai-TFTInfo | `cc3e8c16cf77a206ae069b73289c1f69d7256790` |
| `public/resources` | https://github.com/xiangye277/TFT-Hextech-Helper-Ai-Resources | `eb85575a54e65db636c790ed67670f942789d46b` |
| `public/GameConfig` | https://github.com/xiangye277/TFT-Hextech-Helper-Ai-GameConfig | `68699b966b2f93382e8ad54f63564b5f733676fb` |

M1.1 同步只更新子仓说明和 Git 忽略规则，没有修改原始游戏数据、图片、语言包或配置预设。`public/resources/debug/` 与配置库中的个人备份不应进入提交或构建产物。Git 忽略规则不控制打包，请从干净的递归检出构建。

这三个资源仓库目前**没有单独声明许可证**，只用于将原有资源内容独立版本化；其内容权利归原权利人所有。

## 📦 依赖许可

`package-lock.json`（lockfileVersion 3，862 个 package 条目，含根包）记录了依赖及其声明许可，主要包括 MIT、ISC、Apache-2.0、BSD、MPL-2.0、LGPL-3.0-or-later（`@img/sharp-libvips-*` 预编译库）等。打包分发时请按各依赖许可自行核对并附带必要的声明文件；本仓库未汇总完整的 THIRD-PARTY 清单。

## ⚠️ 无担保

本软件按“现状”提供，不附带任何明示或暗示担保；使用本软件产生的任何后果由使用者自行承担。
