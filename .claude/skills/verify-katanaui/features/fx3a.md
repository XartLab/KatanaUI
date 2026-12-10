# 拓展 fx 第三批 A（#391）：连续圆角、液态玻璃

两件泛用面材，数在 `packages/react/src/lib/`（continuous-corners-model、liquid-glass-model），性质测试在同名 `*.test.ts`，浏览器几何 `browser/fx3a.browser.test.tsx`。出处 vibedesign.tips 004 / 010。

## Sub-features

- `cc-native` 原生连续圆角：Chromium 139+ 里 `[data-slot="continuous-corners"][data-mode="native"]` 的计算样式 `corner-shape` 是 `superellipse(K)`，K = log2 n（默认 1.25）。
- `cc-path` 裁剪回退：`render="path"` 时根挂 `data-mode="path"` 与 `data-measured`，`clip-path` 是 `path(...)`；轮廓上 (w/2, 0) 在形内、(0, 0) 角尖在形外。
- `cc-stroke` 描边：`stroke > 0` 时有 `svg.k-cc-stroke path`，它的包围盒每边缩进半个线宽。
- `cc-nested` 嵌套：内层没写 radius 时 `--k-in-cc-radius` = max(0, 外层 R − 外层 padding)。
- `glass-lens` 折射：Chromium 里 `[data-slot="liquid-glass"][data-lens="on"]`，计算 `backdrop-filter` 含 `url(#k-lglass-…)`，页里有同 id 的 `filter`，里面 feDisplacementMap 的 scale = 255 × 最大位移 / 127。
- `glass-fallback` 退化：`lens="off"` → `data-lens="off"`；短边 < 32 → `data-lens="fallback"`；backdrop-filter 是 `blur(14px) saturate(1.6)`。
- `glass-legible` 可读性：`.k-lglass-tint` 的 opacity 让正文对纯黑与纯白背景的对比度都 ≥ 4.5。

## How to get to it (user POV)

- 接线后文档站「动效」下的 `#/continuous-corners`、`#/liquid-glass`。两页都是静态的，没有播放开关。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。

- **原生 vs 回退。** 读「原生 corner-shape」与「裁剪回退」两格里件的 `dataset.mode` 与 `getComputedStyle(el).cornerShape` / `clipPath`。
- **嵌套。** 读「嵌套」格里三层件的 `--k-in-cc-radius`：32px、20px、12px。
- **折射。** 读「默认」格里玻璃的 `dataset.lens`（Chromium 是 on），截一张图看边缘条纹弯折。
- **退化。** 「lens off」格是 off，「24×24」格是 fallback。

## Gotchas

- 折射要等位移图解码完才挂上，`data-lens` 先是 fallback 再变 on；断言要 poll。
- 裁剪模式会裁掉外投影与焦点环，这是 clip-path 的本性，不是 bug。
- headless 里 `prefers-reduced-transparency` 默认 no-preference；模拟 reduce 时玻璃没有背景滤镜。
