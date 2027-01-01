# IntradayChart

一只股票一天的价格分时（#536，搬自 KATANAview #2986 个股预览的分时与 #2981 自选的分时小图，两处合成一个件）：昨收虚线做基准，纵轴以昨收为轴心上下对称（给了 limits 时至少到涨跌停，数据跑出带外跟着放大，不裁线）；价格线到基准之间的面积，基准以上涨色、以下跌色；均价线；底下逐分钟量柱按前一分钟涨跌着色；上下沿各留一条带写上沿价与涨幅、下沿价与跌幅，线不进带。横轴是 A 股时段轴（复用 IntradaySeries 的 cn/session：午休压成细缝，09:15–09:25 有竞价点才画竞价段），首尾刻度贴边、午休写成「11:30/13:00」。悬停或聚焦后 ← → 出竖线、吸附点与读数框，读数框在光标的另一半边。variant="compact" 是表格行内的一档（24–32px）：不画刻度、量柱、上下沿的字，不能悬停，昨收线、涨跌停线、竞价段照画，价格线按末点相对昨收着色。按容器实际宽度出图（ResizeObserver），不拉伸 viewBox。数据与文字都由调用方传，包里没有文案。

## Provide

`*` marks a required prop.

### IntradayChart

minutes 是 IntradayMinute[]：{ time: "09:31", close: number | null, avg?, volume? }，close 为 null 的分钟线在那里断开；base 是昨收；limits 是 { up, down } 涨跌停价；labels 必填（chart、price、average、volume，empty 可选）；format 的 price / percent / volume / time 都有不带文字的默认。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `minutes` * | `readonly IntradayMinute[]` | — | Minutes of the day in any order; times not on the A-share session axis are dropped. |
| `base` * | `number \| null` | — | Previous close: the baseline and the centre of the symmetric price axis; pass null when unavailable. |
| `limits` | `IntradayLimits \| null` | — | Limit-up / limit-down prices: the axis then reaches at least to them and both lines are drawn. |
| `scale` | `IntradayScale` | `'symmetric'` | Price axis scaling when limits are omitted: symmetric around base (default) or auto-fitted to data and base. |
| `variant` | `IntradayVariant` | `'default'` | default: readout, volume, edge prices and time ticks; compact: a 24–32px in-row chart without them. |
| `height` | `number` | — | Total height in px, time ticks included; 240 by default, 28 for compact. |
| `format` | `IntradayChartFormat` | — | Number formats. |
| `labels` * | `IntradayChartLabels` | — | Texts. |
| `className` | `string` | — | Extra class names. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { IntradayChart } from '@katana-ui/react/cn'
import { demoMinutes } from './preview-chart-demo-data.ts'

// Example data: made up with a closed formula, not market data. Every text is passed in: the package ships none.
const minutes = demoMinutes({ base: 12.34, seed: 2 })

export function IntradayChartUsage() {
  return (
    <div style={{ width: 480 }}>
      <IntradayChart
        minutes={minutes}
        base={12.34}
        height={220}
        labels={{ chart: '示例股票今天的分时', price: '价', average: '均价', volume: '量' }}
      />
    </div>
  )
}
```

## States

- default 高 240：刻度行 16px；价格区上下各一条 14px 的带写字（上沿涨色、下沿跌色，字号 num-sm 10px）；量柱区占绘图区 22%，与价格区隔 6px；上下两条网格线 chart-grid。
- 颜色：价格线主文字色 1.25px，末端 2.5px 实心点；均价线 series-5（金）1px；昨收 chart-bench 3-3 虚线；面积是 --pnl-up / --pnl-down 的 14%，量柱 60%，涨跌停线 55% 的 2-3 虚线；跟 data-updown 换红涨或绿涨。
- 纵轴：半幅取价与均价离昨收最远的那一边；给了 limits 时至少到涨跌停（涨跌停对称轴）；全天压在昨收上（一字板）时给 ±1% 的带，线不贴边。
- 悬停 / 聚焦：竖线 chart-crosshair 2-2 虚线，吸附点 3px 带底色描边；读数框是图表共用的 LCD 窗，写时刻、价 + 涨跌幅（着色）、均价、量；光标在右半边时框放左边，反之放右边，不挡光标附近的线。
- 盘中：线只画到最后一分钟，右边留空；有 09:30 前的点时左边多一段竞价段（浅底），竞价段与 09:30 之后的线不连。
- 缺值：close 为 null 或缺分钟（隔一分钟以上），线、面积在那里断开；整天没有有价的点画空态：昨收位置一条虚线，default 中间写 labels.empty。
- 点比像素多（秒级一万个点）：价格线与均价线按像素列 M4 降采样，量柱按列合并，画出来跟不降采样一样。
- 横轴刻度：09:30 · 10:30 · 11:30/13:00 · 14:00 · 15:00，有竞价段时头上是 09:15；首尾贴边写；绘图区不到 360px 只留头、午休、尾三个。
- compact（默认 28px，行内建议 24–32px）：上下各留 2px，不画刻度、量柱、上下沿的字与网格，不能悬停、不进 Tab；读屏名是「名字 价 最新价 涨跌幅」整句。
- 不加动效：行情面一秒刷几次，线与数直接换。

## Don't

- 不要拿它画指数宽度、涨停家数这类多条序列：那是 IntradaySeries。
- 不要在包里取分钟线、算均价或判断交易日：数据由调用方给。
- 不要为了填满格子拉伸 SVG：件自己按容器宽度出图。

## Composition

```
IntradayChart
  绘图区（svg：竞价段 · 午休缝 · 网格 · 涨跌停线 · 昨收线 · 上涨 / 下跌面积 · 均价线 · 价格线 · 末点 · 量柱 · 竖线；上下沿的字 · LCD 读数框）
  刻度行（09:30 · 10:30 · 11:30/13:00 · 14:00 · 15:00）
```

## Keyboard

- `← / →`：读数走一分钟（没选中时先落到最后一分钟）
- `Shift + ← / →`：一次三分钟
- `Home / End`：到第一 / 最后一分钟
- `Esc`：收起读数
