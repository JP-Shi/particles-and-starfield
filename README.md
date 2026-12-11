# 粒子与星空 · Particles & Starfield (for DSH)

> ### 作者 / Author: **@JP-Shi**（JP-Alan，微电子学院最强大的畜生）
> **GitHub 主页: <https://github.com/JP-Shi>**
>
> ⚠ 引用、转载或二次分发本插件时，**必须**注明作者 **@JP-Shi** 并附上主页链接：<https://github.com/JP-Shi>

一款专为 **DeepSeek Harness (DSH)** Web / Desktop 界面打造的全屏星空与粒子美化插件。以极低的渲染成本，为日常对话与工作台增添通透、灵动且不打扰交互的宇宙氛围。

## 视觉效果

- **三层景深漂浮星尘（全主题生效）**：按 `1px`、`1.5px`、`2px` 尺寸与不同上浮速率构成三层视差粒子场，并带有自然的明暗错落层次；粒子颜色自动跟随宿主主题语义色（`--dsw-alias-label-secondary`），浅色与深色模式均协调通透。
- **深色模式专属星空（`body[data-ds-dark-theme]`）**：
  - **闪烁四芒星**：在视口上方区域随机浮现并旋转呼吸闪烁，采用纯 Alpha 透明渐隐收尾，跨过侧边栏、消息卡片与代码块边缘时干净无暗边。
  - **对角流星雨**：`1px` 纤细流星从四个对角方向轻快划过界面，保留灵动感的同时不影响正文阅读。
- **无感交互与无障碍适配**：严格 `pointer-events: none` 全程点击穿透；尊重系统 `prefers-reduced-motion: reduce` 设置自动静默。

## 性能与实现特点

为满足桌面端长时间驻留使用，插件采用**纯 CSS 硬件合成器架构**：

1. **零主线程动画循环**：三层粒子采用预烘焙的无缝平铺贴图（`512px` / `640px` / `768px`）配合 `transform: translate3d` 驱动，完全交由浏览器合成线程处理，跑满显示器原生刷新率（60Hz / 120Hz / 144Hz）且拖动窗口缩放时零 JS 重算卡顿。
2. **避免额外整屏离屏缓冲**：将透明度直接烘焙至粒子贴图与各自关键帧动画中，不在父容器叠加全局 `opacity`，减少不必要的整屏 RenderSurface 分配。
3. **缓存复用与后台休眠**：四芒星使用单份缓存 SVG 复用（避免重复渐变 ID 与节点克隆开销）；所有动态节点定时清理并回收引用；窗口不可见或最小化（`document.hidden`）时，粒子动画与星空生成器同步完全暂停。

## 安装与启用

### 方式一：通过 DSH 官方命令行安装

在 DeepSeek Harness 环境中安装到 `desktop` profile：

```powershell
# 从本地目录打包安装，或替换为仓库 / tgz 路径
npm pack
dsh plugin --profile desktop add "file:<绝对路径>/dsh-particles-starfield-1.2.2.tgz" --ignore-scripts
```

或直接从 GitHub 仓库安装：

```powershell
dsh plugin --profile desktop add "github:JP-Shi/particles-and-starfield" --ignore-scripts
```

安装完成后，按 `Ctrl + R` 刷新界面或重启 DeepSeek Harness 即可生效。

### 方式二：本地链接调试（适合二次开发）

在你的 DSH profile 目录（如 `C:\Users\<用户名>\.dsh\profiles\desktop`）中：

1. 将本插件作为依赖链接至 `package.json`（如 `"dsh-particles-starfield": "link:<本仓库路径>"`）并在 `dsh.profile.bundles` 中加入 `"dsh-particles-starfield"`；
2. 将 [cordis.patch.yml](cordis.patch.yml) 中的 `- insert` 条目合并至 profile 的 `cordis.patch.yml`（可通过 `disabled: false/true` 快速开关）。

### 卸载

```powershell
dsh plugin --profile desktop remove dsh-particles-starfield
```

## 目录结构

```text
.
├── client.js          # 客户端渲染实现（注入 shell.overlay 插槽）
├── index.js           # 宿主侧入口占位
├── cordis.patch.yml   # DSH Cordis 插件挂载配置片段
├── package.json       # 插件包清单与 DSH bundle 声明
├── icon.svg           # 插件图标
├── locale/
│   ├── zh.json        # 中文插件名称与描述
│   └── en.json        # 英文插件名称与描述
├── LICENSE            # 非商用开源协议
└── README.md
```

## 开源协议 / License

本项目采用**自定义非商用协议（Non-Commercial License）**发布，完整条款见 [LICENSE](LICENSE)：

- 允许个人学习、日常桌面美化及非商业场景下的使用、修改与再分发；
- **禁止任何未经授权的商业用途**；
- 任何形式的使用、转载或二次分发，均须保留版权声明并明确署名 **@JP-Shi**（JP-Alan，微电子学院最强大的畜生）及 GitHub 主页 **<https://github.com/JP-Shi>**。
