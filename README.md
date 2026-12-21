# TFT-Hextech-Helper —— 云顶之弈挂机小助手

# 目前支持最新的棱彩音乐盛典版本

<!-- PROJECT SHIELDS -->

<br>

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
  <a href="https://img.shields.io/github/issues/xiangye277/TFT-Hextech-Helper-Ai.svg">
    <img src="https://img.shields.io/github/issues/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square" alt="Issues" style="height: 30px">
  </a>
  &nbsp;
  <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square" alt="MIT License" style="height: 30px">
  </a>

</div>

<br><br>

<!-- PROJECT LOGO -->

<p align="center">
  <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/">
    <img src="public/icon.png" alt="Logo" width="150" height="150" style="margin: 0; border-radius: 24px;">
  </a>
  <h1 align="center">TFT Hextech Helper</h1>
  <p align="center">
    <br>
    <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai">查看Demo</a>
    ·
    <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/issues">报告Bug</a>
    ·
    <a href="https://github.com/xiangye277/TFT-Hextech-Helper-Ai/issues">提出新特性</a>
  </p>
</p>

<p align="center">
  <a href="https://www.bilibili.com/video/BV1vx4y1t7rH">
    <img src="markdown/深蓝雨.jpg" alt="深蓝雨">
  </a>
</p>
<h2 align="center">"尽握在手沉重的花束名誉&nbsp;沾着泥土的指尖始终&nbsp;怯于靠近&nbsp;那脸庞遥不可及"</h2>

## 目录

- [TFT Hextech Helper](#tft-hextech-helper)
    - [目录](#目录)
    - [项目简介](#项目简介)
    - [功能特性](#功能特性)
    - [使用教程](#使用教程)
    - [获取更新](#获取更新)
    - [交流渠道](#交流渠道)
    - [技术栈](#技术栈)
    - [版权说明](#版权说明)
    - [鸣谢](#鸣谢)
    - [重要声明](#重要声明)

## 项目简介

TFT Hextech Helper 是一款基于 Electron + React + TypeScript 开发的云顶之弈自动下棋助手。它可以帮助你在云顶之弈(包括S19 棱彩音乐盛典的匹配和排位、发条鸟的试炼)中自动进行对局，解放你的双手，让你可以边挂机边做其他事情。（当然挂机的时候你就不能玩电脑了，因为软件会使用你的鼠标！）

<p align="center">
  <img src="markdown/项目示意图.png" alt="软件截图" width="80%">
</p>

## ⚠️ 注意事项

- **必须以管理员身份运行**，否则无法正常控制游戏
- **游戏语言必须设置为简体中文**，否则软件无法正确识别棋子
- 支持**Windows & MacOS**
- 暂不支持外服。

## 功能特性

- 🎮 **自动下棋** - 智能识别游戏状态，自动购买英雄、整理阵容
- 🎯 **阵容推荐** - 内置多套热门阵容配置，一键选择
- ⌨️ **快捷键控制** - F1 开启/关闭挂机，F2 本局结束后停止
- 🎨 **现代化界面** - 美观的 UI 设计，超级酷
- 📊 **实时日志** - 查看详细的运行日志，了解程序状态

## 使用教程

### 1. 下载并安装

从 [Release](https://github.com/xiangye277/TFT-Hextech-Helper-Ai/releases) 页面下载最新版本：
- **安装版** (.exe setup) - 不推荐，走正常软件安装流程，会留注册表
- **便携版** (.zip) - 推荐，解压即用，无需安装

### 2. 启动软件

> ⚠️ **重要**：本软件需要**以管理员身份运行**才能正常工作！目前只支持Windows系统运行。

<p align="center">
  <img src="markdown/软件首页.png" alt="软件截图" width="80%">
</p>

### 3. 连接游戏客户端

启动英雄联盟客户端，软件会自动检测并连接。如果出现打开了客户端却显示未连接的情况，请检查是否使用管理员模式启动软件！

<!-- TODO: 添加连接成功截图 -->

### 4. 开始挂机

1. 选择你想要的阵容配置
2. 点击"开始挂机"按钮或按 **F1** 快捷键
3. 程序会自动开始匹配并进行对局

### 快捷键说明

| 快捷键 | 功能 |
|:------:|:----:|
| F1 | 开启/关闭挂机 |
| F2 | 本局结束后自动停止 |

## 获取更新

#### [前往 Release 页面](https://github.com/xiangye277/TFT-Hextech-Helper-Ai/releases)

## 交流渠道

<p align="center">
  <img src="markdown/交流群.png" alt="软件截图" width="50%">
</p>

## 技术栈

- **前端框架**: React 18 + TypeScript
- **桌面框架**: Electron 32
- **构建工具**: electron-vite
- **UI 组件**: MUI (Material-UI) + styled-components
- **图像识别**: OpenCV.js + Tesseract.js
- **自动化**: nut-js (鼠标键盘控制)

## 关联资源仓库（Git submodule）

下列第三方数据/资源目录已拆分为独立仓库，并通过 submodule 保留在原路径：

| 路径 | 独立仓库 |
|---|---|
| `public/TFTInfo` | [TFT-Hextech-Helper-Ai-TFTInfo](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-TFTInfo) |
| `public/resources` | [TFT-Hextech-Helper-Ai-Resources](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-Resources) |
| `public/GameConfig` | [TFT-Hextech-Helper-Ai-GameConfig](https://github.com/xiangye277/TFT-Hextech-Helper-Ai-GameConfig) |

```bash
git clone --recurse-submodules https://github.com/xiangye277/TFT-Hextech-Helper-Ai.git
# 已克隆则运行：git submodule update --init --recursive
```

GitHub 的源码 ZIP 下载不包含子模块内容，请用克隆方式获取完整资源。上述资源属第三方游戏数据/素材，原始权利不因主仓库的 MIT 许可而改变，商业再分发前请自行核实。

## 版权说明

本项目采用 **MIT** 协议，这意味着：

- ✅ 可以下载、使用、修改、合并、发布、分发、再许可及销售
- ✅ 允许商业使用与二次开发（须保留版权与许可声明）
- ✅ 允许修改后发布，需注明原作者出处

详情请参阅 [LICENSE](https://github.com/xiangye277/TFT-Hextech-Helper-Ai/blob/main/LICENSE)

## 鸣谢

- 感谢所有为这个项目提供建议和反馈的朋友们

## 重要声明

### 本项目采用 MIT 许可，可自由使用、修改与商业分发；使用本软件产生的任何后果由用户自行承担。(｡•́︿•̀｡)

## 📝 To Do List

- [x] **基础挂机功能**

- [x] **阵容配置系统**

- [x] **快捷键支持**

- [x] **更多阵容配置**

- [x] **支持自定义阵容**

## 如果您喜欢本项目，请给我点个⭐吧(๑>◡<๑)！

## ⭐ Star 历史

[![Star History Chart](https://api.star-history.com/svg?repos=xiangye277/TFT-Hextech-Helper-Ai&type=Date)](https://star-history.com/#xiangye277/TFT-Hextech-Helper-Ai&Date)

## 🔗 友情链接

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

<!-- 时至今日，你依然在我的梦境中挥之不去。 -->

[contributors-shield]: https://img.shields.io/github/contributors/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square
[contributors-url]: https://github.com/xiangye277/TFT-Hextech-Helper-Ai/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square
[forks-url]: https://github.com/xiangye277/TFT-Hextech-Helper-Ai/network/members
[stars-shield]: https://img.shields.io/github/stars/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square
[stars-url]: https://github.com/xiangye277/TFT-Hextech-Helper-Ai/stargazers
[issues-shield]: https://img.shields.io/github/issues/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square
[issues-url]: https://img.shields.io/github/issues/xiangye277/TFT-Hextech-Helper-Ai.svg
[license-shield]: https://img.shields.io/github/license/xiangye277/TFT-Hextech-Helper-Ai.svg?style=flat-square
[license-url]: https://github.com/xiangye277/TFT-Hextech-Helper-Ai/blob/main/LICENSE
