# A 股情绪与梯队件（#433）

情绪雷达、档位背景色带、档位日历、阶段规律、今昨对比、梯队五项。都是在现有件上加的可选 props，示例挂在各件文档页的末尾（`gallery/pages/ashare-sentiment.tsx`）。

## Sub-features

- `sentiment-radar` 情绪雷达：`#/radar-chart` 的 `[data-gallery-sentiment-radar="main"]`，根上 `data-sentiment-level="3"`，多边形描边的计算色等于同页 SentimentGauge 当前档（`.k-sentiment-seg[data-current=true]`）的背景色。
- `level-backdrop` 档位背景：`#/series-explorer` 的 `[data-gallery-level-series="main"]`，`.k-sx-backdrop` 满图高、计算 opacity 0.12，里面每段 `i[data-sentiment-level]` 有非空包围盒；第 34、35 天没有段。
- `level-calendar` 档位日历：`#/calendar-heatmap` 的 `[data-gallery-level-calendar="month"]`，格 `[data-sentiment-level]` 的背景不是格底色；`[data-slot=calendar-level-share]` 的条有段，图例百分比相加 100。
- `cycle-stats` 阶段规律：`#/sentiment-cycle` 的 `[data-gallery-cycle-stats="main"]`，`[data-slot=sentiment-stage-stats]` 写「第 6 天」「2 段 · 均 5.5 天 · 最长 6 天」与「本段已超过平均」，图例每项有百分比。
- `pulse-previous` 今昨对比：`#/market-pulse` 的 `[data-gallery-pulse-previous="main"]`，五个 `[data-slot=pulse-previous]`（涨停那格写「昨 41」「+31」）；读数里有平均涨跌、中位涨跌。
- `gauge-previous` 小读数昨日：`#/sentiment-gauge` 的 `[data-gallery-gauge-previous="main"]`，`[data-slot=sentiment-readout-change]` 写「+31」涨色、「−12」跌色。
- `#/limit-ladder` 的梯队五项示例有五枚分位，首板 1 为 P40，完整度 75% 为 P80，悬停显示 60 日。断档示例只有 2 板以上有分位。
- 跌停梯队按 3 连跌、首跌排列，汇总依次为 2、3、1、1、1，不显示晋级。点翘板行，按下箭头再按 Enter，止跌行选中。
- `#/limit-status` 看到跌停、3 连跌、翘板与止跌。连跌与跌停同色，翘板与炸板同色，止跌与回封同色。

## How to get to it (user POV)

文档站左侧目录里点对应件，滚到页尾 #433 的几组示例（常规一组、最坏情况一组）。

## Gotchas

- 档位色靠 `cn-sentiment.css` 里 `[data-sentiment-level]` 定的 `--seg-color`，所以挂色的元素自己要带这个属性，不能只在祖先上。
- 分位口径是 ≤ 当前值的往日占比，样本不足 20 不画（跟 TSP 一样）。
