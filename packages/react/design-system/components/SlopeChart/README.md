# SlopeChart

每项一条线连「前」「后」两列，看再平衡前后的权重、因子排名的变化。线与点是中性墨色，涨跌色只上变化后的那个数字（跟 data-updown 走），悬停与聚焦的线用强调色，两侧写名字与数，标签互相不重叠；rank 模式纵轴是名次，涨跌看名次升降。悬停或聚焦一条，其余变暗。功能参照 Arc Slope chart，实现原创。

## Provide

`*` marks a required prop.

### SlopeChart

文字全由 props 传：列头在 columns、每一项的整句在 describe 里。图是一个 role=group，每项一个带整句名的 role=img。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `loading / error / emptyText` | `ChartStatusProps` | — | 三种状态（图表契约）。 |
| `items` | `SlopeItem[]` | — | { id, label, before, after }。 |
| `label` | `string` | — | 整张图的读屏名。 |
| `columns` | `{ before: string; after: string }` | — | 两列的列头。 |
| `describe` | `(item, change) => string` | — | 一项的整句；change 在 value 模式是 after − before，rank 模式是名次升了几位。 |
| `mode` | `'value' \| 'rank'` | `'value'` | value：纵轴是数值，值大在上；rank：纵轴是名次，第 1 名在上、等距。 |
| `formatValue` | `(value: number) => string` | `String` | 两侧标签里的数怎么写。 |
| `height` | `number` | — | 图高（viewBox 单位）；默认按条数每条 18 高、至少 160。 |
| `onSelect` | `(item) => void` | — | 给了才可点（Enter 也触发）。 |
| `idle` | `ReactNode` | — | 没有悬停也没有聚焦时读数行写什么。 |

### slopeLayout(items, options) / spreadLabels(ys, gap, lo, hi) / ranks(values)

spreadLabels 让标签保持上下次序、相邻至少隔 gap、整体落在 [lo, hi] 里；装不下时均匀铺满。ranks 值大的排前、从 1 起、相同按输入顺序。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { SlopeChart, type SlopeItem } from '@katana-ui/react/quant'

const ACTIONS = { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }

const view = (tableHead: string[], tableLabel: string) => ({
  actionLabels: ACTIONS,
  tableLabel,
  tableHead,
  onExport: () => {},
  onFullscreen: () => {},
  source: '来源 / 演示数据 · 固定种子合成 · 非行情',
})

// #1918：分布与关系类的件的演示。下面所有数据都是演示用的示例（在这个展示页里写死或用固定种子构造，不是行情，也不是真实的连接状态），页上也写明了；应用里没有样本数据。

/** 固定种子的伪随机（mulberry32）：同样的种子永远同样的演示数据，e2e 的几何断言才稳。 */

const WEIGHTS: readonly SlopeItem[] = [
  { id: 'a', label: '示例 A', before: 24, after: 18 },
  { id: 'b', label: '示例 B', before: 12, after: 15.5 },
  { id: 'c', label: '示例 C', before: 12.4, after: 12.4 },
  { id: 'd', label: '示例 D', before: 8, after: 10 },
  { id: 'e', label: '示例 E', before: 8.3, after: 9.6 },
  { id: 'f', label: '示例 F', before: 15, after: 14 },
  { id: 'g', label: '示例 G', before: 10, after: 9.1 },
  { id: 'h', label: '示例 H', before: 10.3, after: 11.4 },
]

/** 同 8 个示例品种的因子得分，按得分排名看升降。 */

const SCORES: readonly SlopeItem[] = WEIGHTS.map((item, index) => ({
  ...item,
  before: [3.1, 2.4, 2.9, 0.5, 1.2, 1.8, -0.4, 0.9][index]!,
  after: [3.2, 3.3, 2.5, 1.9, 0.2, 2.8, 1.1, 0.1][index]!,
}))

export function SlopeChartUsage() {
  const [picked, setPicked] = useState('')
  return (
    <>
      <div className="gal-wide" data-gallery-slope="value">
        <SlopeChart
          {...view(['名称', '前', '后', '说明'], '前后对比表')}
          items={WEIGHTS}
          label="示例：再平衡前后权重"
          columns={{ before: '调整前', after: '调整后' }}
          formatValue={(value) => `${value} %`}
          describe={(item, change) =>
            `${item.label}：${item.before}% 到 ${item.after}%，${change > 0 ? '加仓' : change < 0 ? '减仓' : '不变'} ${Math.abs(change).toFixed(1)} 个百分点`
          }
          onSelect={(item) => setPicked(item.label)}
          idle="悬停或用上下键选一项，Enter 选中"
        />
        <p data-gallery-slope-picked>{picked}</p>
      </div>

      <div className="gal-wide" data-gallery-slope="rank">
        <SlopeChart
          {...view(['名称', '前', '后', '说明'], '前后对比表')}
          mode="rank"
          items={SCORES}
          label="示例：因子得分名次变化"
          columns={{ before: '上月', after: '本月' }}
          formatValue={(value) => value.toFixed(1)}
          describe={(item, change) =>
            `${item.label}：得分 ${item.before} 到 ${item.after}，名次${change > 0 ? `升 ${change} 位` : change < 0 ? `降 ${-change} 位` : '不变'}`
          }
        />
      </div>
    </>
  )
}

/** 两个示例策略各 8 个月的 (波动 %, 收益 %)：写死的数。甲一路往高波动高收益漂，乙往低波动漂。 */
```

## States

- 图表契约（#288）三种状态：loading 时网格照画、不画数据，超过 200ms 才出加载标记，根上 aria-busy；error 盖住一切，带说明、原始错误与重试钮；没数据时给了 emptyText 盖空态，不给照旧照旧画空图。外框尺寸三种状态都不变。
- 图表契约（#288）只接三种状态（没项时留 160px 的框）；两侧名字放不下时中间截断。图例、提示框模式、变矮三档、缺数据、联动都不适用。
- 涨：value 模式 after 大于 before，rank 模式名次升；跌相反；相等用中性色。
- 悬停或聚焦一条：其余变暗，这一条加粗并画在最上面，读数行写它的整句。
- 点挨得很近时线重叠，但标签被推开，各自对着自己的端点；端点旁的数仍是真值。

## Don't

- 不要放很多条（超过约二三十）：标签推开后离端点太远，读不出对应。
- 不要拿它画随时间的连续走势：那是折线图；斜率图只比两个时点。
- rank 模式下不要再把数值当纵轴理解：线的斜率只表示名次变化。

## Composition

```
SlopeChart
  svg role=group
    text（两个列头）
    g role=img（一项：命中线 · 线 · 两个端点 · 两侧标签）
    g aria-hidden（当前项的副本，画在最上）
  output（读数行）
```

## Keyboard

- `↑ / ↓`：焦点按左侧端点从上到下在项间移动，到头不绕回
- `Home / End`：跳到最上 / 最下一项
- `Enter`：给了 onSelect 时选中当前项
