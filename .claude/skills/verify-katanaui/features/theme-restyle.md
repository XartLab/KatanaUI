# 换主题不闪（installThemeRestyle）

应用启动时调一次 `installThemeRestyle()`（文档站在 `gallery/main.tsx` 里调了）。之后根节点或任意子树上的 `data-theme`、`data-updown`、`data-density` 一变，颜色就在换的那一帧直接落到新主题，不会从旧色渐变过去；两帧后标记撤掉，悬停、按下这类交互照常有过渡；转圈、跑马灯这类关键帧动画不停、不重来。

## Sub-features

- `restyle-instant` 换主题的那一帧：根上有 `data-k-restyling`，件的计算色已经是新主题的值，`transition-duration` 是 `0s`；换之前已经起了的过渡直接跳到终点。
- `restyle-release` 两帧后：`data-k-restyling` 撤掉，`transition-duration` 回到原值（按钮是 `0.12s, 0.12s, 0.12s, 0.333s, 0.333s`）；再悬停按钮，`getAnimations()` 里有 120ms 的 `background-color` 过渡。
- `restyle-keyframes` 关键帧动画：换主题前后 `k-status-spin` 一样多、一直是 `running`，`currentTime` 往前走。

## How to get to it (user POV)

- 任意一页的页头右上角「主题」下拉（`combobox「主题」`），选 Console / Graphite 等。地图用 `#/status-icon` 那页：「换状态」一行有三个按钮（带颜色过渡），「pending」与「换状态」里的图标在转（关键帧动画）。
- 地址带 `?theme=console` 是刷新后直接以那个主题打开，不经过「换」，这条路径不验本功能。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。探针是预览区里第一个 `[data-slot="button"]`（「进行中」）。换主题前在页里装一个只读记录器：`MutationObserver` 盯根节点的 `data-theme`，在回调里（换的那一帧）、下一帧、两帧后、400ms 后各读一次探针的计算色、`transitionDuration`，以及 `document.getAnimations()` 里 `k-status-spin` 的个数、`playState`、`currentTime`。

- **打开。** `#/status-icon`，下拉显示 Graphite；根上没有 `data-k-restyling`，探针 `transitionDuration` 为 `0.12s, …`，转圈动画 3 个。
- **换到 Console。** 点 `combobox「主题」`，再点 `option「Console」`。换的那一帧：`data-k-restyling` 在、`transitionDuration` 为 `0s`、文字色已经是最终值（2026-12-15 实测 `rgb(205, 205, 205)` → `rgb(177, 177, 177)`，那一帧就是 177）；400ms 后标记已撤、时长回到原值；转圈 3 个，一直 running，`currentTime` 变大。
- **换回 Graphite。** 同上，文字色那一帧就是 `rgb(205, 205, 205)`。
- **过渡恢复。** 鼠标移开 300ms 再悬停探针：`getAnimations()` 里有 `background-color 120ms` 与 `color 120ms`。
- **证据。** `$KUI drive theme-restyle`：每步截图与读数在 `report.md`。仓库里的 `browser/theme-restyle.browser.test.tsx` 另有对照：不装监听时下一帧还是旧色；换主题后同一任务里有人同步读了样式，下一帧照样是新色；CSS 关键帧动画一直在跑。

## Gotchas

- 背景色量不出差别：这页按钮的底在 Graphite 与 Console 都是 `rgba(255, 255, 255, 0.04)`，判据看文字色。
- 别用 Playwright 换完再 `evaluate` 去读「那一帧」：一来一回早过了 120ms，过渡都播完了，看不出闪没闪。要在页里用 `MutationObserver` 回调与 `requestAnimationFrame` 读。
- 页头下拉换主题时，React 与下拉收起会在同一个任务里同步读样式。这种情况下过渡在监听回调之前就按旧时长起了，光把时长改成 0 停不下它（2026-12-15 走这份地图时发现，修法是把子树上正在跑的 `CSSTransition` 直接 `finish()`）。所以只用 `setAttribute` 换主题的单测测不到这条路径，验收要走页头下拉。
- 驱动用的 Chrome 不必是锁定的 1194：这里只读计算样式和动画状态，不比像素。
