# 按下与减少动态效果（MotionPreference）

可按件按住时往下沉 2px，有底的件顶边 1px 高光同时消失，松开弹回；`MotionPreference` 的三档（full 默认 / reduce / system）决定动效减不减：减少时不沉、弹层只淡入、弹簧 120ms 线性、数据闪烁不播。浮层（Popover、Dialog…）Portal 到 body 也跟着同一档。

## Sub-features

- `press-sink` 按住按钮：`translate` 为 `0px 2px`，有底的件 `box-shadow` 变 `none`；松开回到 `none` / `0px`。ghost、页签、分段项只沉不画高光；icon、禁用的不沉。
- `motion-modes` 三档切换：full 与 system（系统没要求减少）下沉 2px；reduce 不沉，`useMotionReduced()` 读数变 true。
- `motion-system` system 档跟系统设置：把系统的「减少动态效果」打开，读数变 true、按下不再沉；关掉又回来，不用刷新。
- `motion-overlay` 浮层：reduce 档里打开的弹层，内容元素上 `--k-motion` 是 `0`、`--dur-snappy` 是 `120ms`（Portal 到 body 也一样），弹层只淡入不升起。

## How to get to it (user POV)

- 文档站左侧目录「动效 → MotionPreference 减少动态效果开关」，地址 `#/motion-preference`。
- 页上一组分段「full（默认）/ reduce / system」，下面是一块演示区 `data-testid="motion-preference-demo"`：读数行「useMotionReduced() = …」、按钮「默认」「主按钮」「ghost」「开弹层」、两颗芯片、两个页签。
- 别的页上的按钮、芯片、页签也能按住看下沉（`#/button`、`#/chip-group`、`#/tabs`）。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。分段是 `[aria-label="减少动态效果"]` 里的按钮，用 `filter({ hasText })` 选。

- **默认按下。** 按住「默认」按钮（`page.mouse.down()`，不是 `click`）。计算样式 `translate` 为 `0px 2px`、`box-shadow` 为 `none`；松开 500ms 后 `translate` 回到 `none` 或 `0px`（2026-12-06 实测 DPR 3：full 下默认、主按钮、ghost 都是 `0px 2px | none`）。
- **reduce。** 点分段「reduce」。读数行变成 `useMotionReduced() = true`；按住「默认」，`translate` 是 `0px`，`box-shadow` 仍变 `none`。
- **system。** 点分段「system」，`page.emulateMedia({ reducedMotion: 'reduce' })`：读数变 true、按下不沉；`emulateMedia({ reducedMotion: 'no-preference' })`：读数变 false、按下又沉 2px。
- **浮层。** 在 reduce 下点「开弹层」。`[data-slot="popover-content"]` 不在演示区里（Portal 到 body），它的 `--k-motion` 是 `0`、`--dur-snappy` 是 `120ms`。
- **证据。** `$KUI drive motion-preference`。仓库里的浏览器测试 `browser/motion-preference.browser.test.tsx` 覆盖同样几条，外加嵌套（reduce 里嵌 full / system 回到完整值）。

## Gotchas

- `:active` 只认真输入：Playwright 用 `page.mouse.down()`；Vitest 浏览器模式里用 CDP `Input.dispatchMouseEvent`，`userEvent.click` 读不到按住时的样子。
- 松开后有 snappy 回弹（约 333ms），连着按两个东西之间等 500ms，不然读到上一次回弹的残值（如 `0px 0.0099px`）。
- system 档的结果看浏览器的系统设置：先 `emulateMedia` 再判断，不要假设无头 Chrome 是哪一边。
- 不写 `data-motion` 也不包 `MotionPreference` 就是 full：系统要求减少也不减少（用户 2026-12-06 定，默认不减少）。
