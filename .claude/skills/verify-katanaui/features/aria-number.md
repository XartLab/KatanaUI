# aria-value* 写十进制（#506）

滑条、数字框、刷选条、进度与量表这类件把当前值报给读屏时，`aria-valuenow` / `aria-valuemin` / `aria-valuemax` 一律是十进制数：
浮点残差（2.78e-17）写成 `0`，1e21 写成 1 后面 21 个 0，`-0` 写成 `0`，8 位小数的币价原样报出；NaN、±Infinity 不写这个属性。
读屏不会念出「1 e 负 17」，axe 不报 `aria-valid-attr-value`。

## Sub-features

- `decimal-only` 任何件的 `aria-valuenow/min/max` 都不含 `e`、不是 `NaN` / `Infinity`。
- `tiny-to-zero` 小于 1e-10 的残差写 `0`；8 位小数（如 `0.00000001`）原样。
- `huge-expanded` ≥ 1e21 的值写全十进制，不写 `1e+21`。
- `non-finite-omitted` NaN、±Infinity 时属性不出现（不是写成 `"NaN"`）。
- `values-unchanged` 普通数（整数、两三位小数）的输出跟修之前一样，按键改值后属性跟着变。

## How to get to it (user POV)

- 文档站的 `#/number-input`、`#/brush-chart`、`#/range-scrubber`、`#/range-histogram-slider`、`#/meter`：用法示例都是普通数，用来验 `values-unchanged` 与 `decimal-only`。
- 极值（1e-17、1e21、-0、NaN）文档站没有示例能喂进去（NumberInput 用法示例的 `min` 是 1），走浏览器测试 `packages/react/browser/aria-number.browser.test.tsx`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。

- **普通值。** 打开上面五页，等 `[data-gallery="<页 id>"]`。读页内所有 `[aria-valuenow]`、`[aria-valuemin]`、`[aria-valuemax]` 的属性值，每个都匹配 `^-?\d+(\.\d+)?$`。
- **按键改值。** 在 `#/number-input` 聚焦 `role="spinbutton"` 名为「Line width」的框，按 `ArrowUp` 两次：`aria-valuenow` 加 2，仍是十进制。在 `#/brush-chart` 聚焦名为「窗口位置」的 `role="slider"`，按 `ArrowRight`：`aria-valuenow` 加 1。
- **axe。** 每页跑 `axe.run(document.body, { runOnly: ['aria-valid-attr-value'] })`，违规为空。
- **极值。** `pnpm exec vp test run -c vitest.browser.config.ts browser/aria-number.browser.test.tsx`（在 `packages/react`）：五条全过；修之前这五条全红，属性里是 `1e-17`、`1e+21`、`NaN`。
- **证据。** 上面四页按键前后截图（2026-12-17 走过：number-input、brush-chart、range-scrubber、range-histogram-slider，属性全是十进制，没有页面报错）加浏览器测试的输出。

## Gotchas

- `role="slider"` / `meter` 必须带 `aria-valuenow`：喂 NaN 时属性不出现，axe 会改报 `aria-required-attr`。缺数时退成什么还没定（见 #507 正文），这条不算本功能失败。
- `Splitter` 拖动中直接改 DOM（`setAriaNumber`），要验它得真拖，不能只看首屏。
