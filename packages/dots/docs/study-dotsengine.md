# Dots Engine 对照（2026-12-04）

读的是 dotsengine.dev 的公开页面（首页、docs 的 motion / layouts / scenes / states / colors / performance / scene-reference、Playground 控件名、registry 目录）。只学做法，没读也没抄源码。

## 已经学进来的

| 它的做法 | 我们的落点 |
| --- | --- |
| 一个引擎、图案 × 格子 × 点形、预设 | DotField：29 图案 × 7 布局 × 8 点形，14 个按工作台状态起名的预设（#300） |
| 引擎、渲染器、例子分开装；文档站 + Playground（React / 预设 JSON / 安装、设定存在链接里） | `@katana-ui/dots` + `site/`（#303） |
| 跟 value 走的进度、play once 的结果（check / cross） | fill / progress 的 value，check / cross 画完停住 |
| look.colors 调色板、glow、floor（熄灭点） | palette、glow、ghost |
| look.morph：wave / implode / sweep / dissolve / flow / fly / none，560ms | morph：除 fly 外都做了，0.56 秒，每格 0.22 秒按次序错开（本 PR） |
| active={false} 退场、enter 进场 | active、enter（本 PR） |
| 亮点芯在深色页偏白 | 发光外观的 core（本 PR） |
| 主题切换时盯 `<html>` 的 class / style / data-theme / data-color-scheme 与系统深浅色 | MutationObserver + prefers-color-scheme（本 PR） |
| 只在视口里、标签页可见时跑 | IntersectionObserver + 共用 rAF |

## 还没学的（排进 #306）

- **fly 换场**：每个亮点飞到新位置。要在格点之外画移动中的点，等渲染层能画「格外的点」再做。
- **预先烘焙**：每个图案按 30 fps 采样成字节轨道，在 Worker 里算，同图案同格子共用一份；每帧只读字节。CSP 不让开 Worker 时在主线程空闲时分片算。
- **三种渲染器**：DOM（Web Animations，主线程忙时照样动）、SVG、WebGL（全页共用一个上下文；他们首页 5520 个点，canvas 每帧 11.1ms 掉帧，WebGL 0.44ms、120fps）。
- **JSON 场景语言**：数值节点（keys、spin、pulse、noise、ease、mix……）、形状节点（circle、box、segment、polyline、arc、star、union、smoothUnion、morph、place、repeat……）、场节点（paint、trail、sum、sequence、particles、text、image、frames、life、sand、flock、reaction）。好处是图案能存进 JSON、能让 AI 生成；decodePreset 报错带 JSON 路径。
- **按高度自动定点数**：size 是高度，点距至少 4px、点数取奇数、不超过 most（默认 9）。
- **服务端先画一帧**，烘焙完才开始动。
- **灯牌外的屏种**：3D 翻牌、翻点、段码、字符场（用户 2026-12-04 提，不一定给 KATANA 工作台用，组件开源给别人用，要有高级感，可以用 3D）。
