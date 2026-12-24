# DonutChart

几份占一个整体：环、中心的合计、右边一行一份的图例（数与占比）。小份折进「其他」；隐去一份，环重新分。指到或用方向键走到一份，中心换成它的名字、数与占比；点一下选中。功能与键位改自 Arc 的 donut-chart（MIT）。

## Provide

`*` marks a required prop.

### DonutChart

细项收在分组对象里：labels（文字与写法）、layout（大小、粗细、折叠）、selection（选中与隐去，可受控）、status、view。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Accessible name of the chart. |
| `items` * | `readonly DonutItem[]` | — | Parts of the whole, in ring order from the top clockwise. |
| `labels` * | `DonutLabels` | — | Texts and number formats. |
| `layout` | `DonutLayout` | `{}` | Size, thickness and folding of small parts. |
| `selection` | `DonutSelection` | `{}` | Selected and hidden parts, controlled or not. |
| `status` | `ChartStatusProps` | `{}` | Loading, empty and error states. |
| `view` * | `ChartViewProps` | — | Table view (always present; tableHead is name, value, share), export, full screen and source line. |
| `className` | `string` | — | Extra class name on the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { DonutChart } from '@katana-ui/react/quant'

// 示例数据：写死的持仓市值，不是任何账户。
const HOLDINGS = [
  ['bank', '银行', 312_000],
  ['semi', '半导体', 268_500],
  ['power', '电力设备', 187_200],
  ['food', '食品饮料', 96_400],
  ['med', '医药生物', 71_300],
  ['metal', '有色金属', 22_800],
  ['media', '传媒', 9_600],
  ['cash', '现金', 5_100],
] as const

export function DonutChartUsage() {
  return (
    <div className="gal-wide" style={{ width: '100%', maxWidth: 560 }} data-gallery-donut="main">
      <DonutChart
        label="示例：持仓按行业占比"
        items={HOLDINGS.map(([key, label, value]) => ({ key, label, value }))}
        labels={{
          total: '总市值',
          other: '其他',
          legend: { group: '行业' },
          value: (value) => value.toLocaleString('en-US'),
        }}
        view={{
          actionLabels: { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
          tableLabel: '持仓占比',
          tableHead: ['行业', '市值', '占比'],
          source: '演示数据 · 非真实账户',
        }}
      />
    </div>
  )
}
```

## States

- 静止：中心写合计。
- 悬停或键盘走到一份：别的变淡，中心写这一份。
- 选中：这一份沿中线滑出 4px，再点一次或 Esc 取消。
- 隐去：这一份收成一点，合计与占比按剩下的重算；至少留一份。
- 中心的数按字宽缩字号（22 到 11px），再放不下出省略号。
- 内圆半径小于 44px 时中心只写数，不写名字与占比。
- 负数、0 与缺数不画；全都画不出来时盖空态。
- 图例左右还是上下照共用图例（容器 ≥ 560px 在右）；超过 7 项按 legend.other 折起，再长在自己框里滚；layout.size="fill" 时环跟外框高走，< 160px 只留环与中心。

## Don't

- 不要拿两个环并排比占比变化：用折线或并排柱。

## Composition

```
DonutChart
  ChartActions
  环（slider） · 中心读数 · 状态盖层
  ChartLegend
  表格视图（切换）
  来源
```

## Keyboard

- `→ / ↓`：下一份（顺时针，绕回）
- `← / ↑`：上一份
- `Home / End`：第一份 / 最后一份
- `Enter / 空格`：选中或取消
- `Esc`：清掉选中
