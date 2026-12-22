# CandleChart

一只股票的日 K（#536，搬自 KATANAview #2986 个股预览的日 K 与 #2981 自选的日 K 小图）：蜡烛涨跌按收盘对开盘，一字板（开 = 收）按前一根收盘定；均线默认 5 / 10 / 20 日，按全部历史算；图上方一行写均线读数（悬停时写那一根的）；区间最高、最低价标在那一根的影线端外；底下量柱按蜡烛涨跌着色。整像素排：左沿取整、实体取奇数宽、影线在实体正中一列；根数多于放得下的（一万根）只画最后能放下的那些（每根至少 3px），count 可以再限。悬停或聚焦后 ← → 出竖线与读数框（日期、开高低收、相对前一根的涨跌幅、量）。variant="compact" 是表格行内的一档：只画蜡烛。蜡烛的纵轴映射复用 cn 的 candleShapes。数据与文字都由调用方传。

## Provide

`*` marks a required prop.

### CandleChart

candles 是 CandleBar[]：{ time, open, high, low, close, volume? }，从旧到新；价格取不到的那根丢掉、不占位（停牌）。averages 默认 [5, 10, 20]，给 [] 不画；labels 必填（chart、open、high、low、close、volume、average(period)，empty 可选）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `candles` * | `readonly CandleBar[]` | — | Candles from oldest to newest; ones with a missing or non-finite price are dropped. |
| `averages` | `readonly number[]` | `DEFAULT_AVERAGES` | Moving-average periods; [5, 10, 20] by default, [] for none. |
| `count` | `number` | — | Draw at most this many of the newest candles; by default as many as fit (at least 3px each). |
| `variant` | `CandleVariant` | `'default'` | default: averages, volume, high / low marks and the readout; compact: candles only, for a table row. |
| `height` | `number` | — | Total height in px, legend included; 240 by default, 28 for compact. |
| `format` | `CandleChartFormat` | — | Number formats. |
| `labels` * | `CandleChartLabels` | — | Texts. |
| `className` | `string` | — | Extra class names. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { CandleChart } from '@katana-ui/react/cn'
import { demoCandles } from './preview-chart-demo-data.ts'

// Example data: made up with a closed formula, not market data. Every text is passed in: the package ships none.
const candles = demoCandles({ count: 120, start: 12.34 })

export function CandleChartUsage() {
  return (
    <div style={{ width: 480 }}>
      <CandleChart
        candles={candles}
        count={60}
        height={220}
        labels={{
          chart: '示例股票近 60 个交易日的日 K',
          open: '开',
          high: '高',
          low: '低',
          close: '收',
          volume: '量',
          average: (period) => `MA${period}`,
        }}
      />
    </div>
  )
}
```

## States

- default 高 240：均线读数一行 16px；价格区上下各一条 14px 的带（区间最高最低价写在带里）；量柱区占绘图区 22%，与价格区隔 6px。
- 蜡烛：涨 --pnl-up、跌 --pnl-down、平（开收与前收都相等）平色，影线 1px 与实体同色；量柱同色 60%。
- 宽度：每格最宽 16px（compact 8px），实体是格宽七成取奇数、至少给相邻两根留 1px；根数不够铺满时靠右排（最新在右）。
- 均线颜色依次 series-2（蓝）、series-5（金）、series-4（紫），避开涨跌的红绿；读数行同色写「名字 值」，不够根数的写「—」。
- 区间最高最低：标在那一根的影线端外（最高往上、最低往下），那根在左半边往右写、在右半边往左写；字在影线端之外，不压任何一根蜡烛。
- 悬停 / 聚焦：竖线 chart-crosshair；读数框是共用的 LCD 窗，收盘一行写价与相对前一根的涨跌幅（着色），光标在右半边时框放左边；均线读数行跟着写那一根的值。
- 一万根：只排最后 floor(宽 ÷ 3) 根（480px 是 160 根），均线、窗口第一根的涨跌幅都用窗口外的历史算。
- 空：没有有效蜡烛时画上下两条网格线，default 中间写 labels.empty。
- compact（默认 28px）：只画蜡烛，上下各留 2px，不画均线、量柱、标注，不能悬停。
- 不加动效：数直接换。

## Don't

- 不要拿它当可缩放拖动的主图：那是图表包的活，它是预览与行内小图。
- 不要在包里算复权或补停牌的那根：数据由调用方给。

## Composition

```
CandleChart
  均线读数行（MA5 · MA10 · MA20）
  绘图区（svg：网格 · 蜡烛（影线 · 实体） · 均线 · 量柱 · 竖线；区间最高 / 最低价 · LCD 读数框）
```

## Keyboard

- `← / →`：读数走一根（没选中时先落到最新一根）
- `Shift + ← / →`：一次三根
- `Home / End`：到最早 / 最新一根
- `Esc`：收起读数
