# SentimentCycle 情绪周期（fill 撑满格子）

A 股情绪周期件：大号情绪分、近 20 日走势线（可带阈值）、阶段带、分项小线图。传 `fill` 时放进定高的看板格子，件撑满父容器，走势区吃掉剩下的高，曲线、阈值文字、末点都按量出来的真高排；不传 `fill` 照旧，走势区固定 64px。

## Sub-features

- `fill-height` 传 `fill`：件的高等于定高的父容器，走势区比 64px 高，走势 SVG 的 viewBox 高等于走势区的实际高（取整）。
- `fill-late-data` 先是空态、数据后到：数据到了以后走势区仍量对高，阈值文字按真高排开；数据又撤回再到也一样（#310 的 P2：走势节点晚挂载）。
- `fill-metrics` 分项小线图在 `fill` 下横向铺满一行，不在右边留空轨道。
- `no-fill` 不传 `fill`：走势区 64px，件没有 `data-fill`，分项小线图保持原来的宽度。

## How to get to it (user POV)

- 文档站 SentimentCycle 页，地址 `#/sentiment-cycle`。
- 页上四个示例框：「情绪周期」（不传 `fill`）、「情绪周期 · 撑满 360px 的格子」、「情绪周期 · 数据晚到」（先空态，有按钮「数据到了」/「重新等」）、「情绪周期 · 空」。

## Driving it with kui.mjs

还没有流程脚本（手走）；同样的断言在 `e2e/cn-pack.spec.ts` 的「SentimentCycle fill」里。前置：`$KUI doctor` 全 OK，视口 1100×1500。示例框用 `getByLabel('<框名>')` 收。

- **撑满。** 收到「情绪周期 · 撑满 360px 的格子」，量里面 `[data-fill]` 的高与它父元素（那个 360px 的盒子）的高：都是 360。
- **走势区量对。** 同一框里 `.k-senti-plot` 高 > 64（2026-12-05 实测 86），它里面第一个 `svg` 的 `viewBox` 第四个数等于这个高（`0 0 1000 86`），不是 64；两条阈值文字 `[data-slot="chart-threshold-label"]`（25、75）的纵向间距 = (走势区高 − 12) / 2（实测 37，对 86）。
- **数据晚到。** 收到「情绪周期 · 数据晚到」：先是 `role="status"` 的「没有情绪数据」，页里没有 `.k-senti-plot`。点「数据到了」：走势区出现，高 86、`viewBox` 高 86、两条阈值文字间距 37。点「重新等」回到空态（`.k-senti-plot` 数量 0），再点「数据到了」：`viewBox` 高仍是 86。
- **分项铺满。** 在「撑满」框里，分项小线图那一组（`role="group"` 里最后一个）的 `grid-template-columns` 是四列等宽加一条 `0px`（实测 `163px 163px 163px 163px 0px`），四格的左右两端正好占满这一组的宽（676px），右边不留空位。
- **不传 fill。** 第一个示例框「情绪周期」：`[data-slot="sentiment-cycle"]` 里的 `.k-senti` 没有 `data-fill` 属性，`.k-senti-plot` 高 64。
- **证据。** 每步截图加量到的数字（框高、走势区高、viewBox、阈值间距、分项列宽）、控制台报错清单。

## Gotchas

- 要在打包产物（`vp build` 后 `vp preview`）或 `pnpm dev` 上走；改了件以后记得重新打包，否则量到的是旧产物。
- 「数据到了」前页里只有走势区不存在，不要等 `.k-senti-plot` 来判断「空态」，看 `role="status"`。
- 阈值文字的纵向间距跟走势区高绑定（量程 0–100、上下各留 6px），改了 `padTop` / `padBottom` 这条要跟着改。
- 页上有一个 favicon 的 404 控制台报错，不算失败。
