# AgentMap 动态地图

KATANA 24 小时自动化监控的一块面（#373 模块 B）：像素场按 空闲 / 在跑 / 新改动 / 出错 上色，上面散着带名字的参与者，下面 1 到 3 个滚动计数与最近几条动态。参与者换位置用 settle 弹簧滑过去，标签自动避让（不出界、互不压住，挤不下的收进「+N」）；Tab 在参与者之间走、回车选中；最近动态在 role=log 里。

## Sub-features

- `map-render` 模拟例子画出来：44 × 30 的方点、8 个参与者圆点、7 个名字标签与一个「+1」，两个计数（fixes、additions），3 条动态。
- `map-avoid` 名字标签都在地图里、两两不压住；挤的那个（vol-carry）折进「+N」；被上下错开的标签有一条引线连回圆点。
- `map-move` 实时开着（或 `window.__liveStep()`）：在跑的参与者走 1 到 3 格，圆点与名字一起滑过去（约 0.8 秒），身后留下土黄的新改动格。
- `map-select` Tab 聚焦一个参与者：它提亮，其余降到 35%；回车选中（aria-pressed=true），页上「选中：<名字>」跟着变；再回车取消。
- `map-counter` 计数逐位滚动；999 → 1,000 时后面的说明不挪。
- `map-log` 步进后新动态从上方落进来，旧的往下补位，最多 3 条，多的淡出。
- `map-worst` 最坏情况：20 个挤在左上 4 × 4 格（多数折进「+17」）、超长名字省略号、10 亿与负数的计数、9 条超长动态只显示 4 条；空数据显示「No cells to draw.」；坐标是 NaN 的参与者不画。
- `map-reduce` 根上 `data-motion="reduce"`：参与者直接到位、动态不进场。

## How to get to it (user POV)

- 文档站左侧目录「动效 → AgentMap 动态地图」，地址 `#/agent-map`。
- 页上从上到下：模拟（带「选中：」一行）、最坏情况（三个件一排）。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。第一个例子是 `section.getByRole('region', { name: 'Automation map' }).first()`；圆点按钮 `[data-slot="agent-map-agent"]`（`data-agent` 是 id），名字 `[data-slot="agent-map-label"]`，「+N」`[data-slot="agent-map-more"]`。

- **默认。** 打开页。第一个例子 8 个圆点按钮，读屏名是「名字, 状态」（如 `grid-mm, running`）。
- **避让。** 读每个 `[data-slot="agent-map-label"]` 相对 `[data-slot="agent-map-field"]` 的 rect：都在 264 × 180 里，两两不相交。
- **选中。** 聚焦第一个圆点按回车：`aria-pressed="true"`，「选中：grid-mm」；按 Tab 再回车：「选中：trend-15m」。
- **数据走一步。** `window.__liveStep()`：圆点与标签的 transform 在约 0.8 秒里逐帧变到新位置；role=log 里第一条换成新的。
- **证据。** 截图 + 上面几步的读数；浏览器几何测试在 `browser/state-geometry.browser.test.tsx` 的「AgentMap」一组。

## Gotchas

- 自动化浏览器里实时默认暂停（`navigator.webdriver`），要看数据动用 `window.__liveStep()` 或 `?live=1`。
- 1 秒内连续步进两次：第二次直接到位（高频不播），要看滑动，两步之间隔 1 秒以上。
- 折叠的参与者只在悬停 / 聚焦 / 选中时临时画名字（`data-collapsed`），平时没有标签元素。
