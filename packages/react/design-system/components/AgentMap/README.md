# AgentMap

KATANA 24 小时自动化监控的一块面：像素场按 空闲 / 在跑 / 新改动 / 出错 给每格上色（lib/severity 的 neutral / ok / warn / danger），上面散着带名字的参与者（agent、策略、worker），下面 1 到 3 个滚动计数和最近几条动态，一眼看出谁在动、动了什么。参与者换位置用 settle 弹簧滑过去，名字标签自动避让（不出界、互不压住，挤不下的收进「+N」）。放进运行中心、首页。功能照 Dash 的 IconMCP 动效卡，样子与动法是我们的。

## Provide

`*` marks a required prop.

### AgentMap

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `cells` * | `AgentCells` | — | The pixel field: a row-major grid of states, or a list of `(x, y, state)` (unlisted cells are idle). |
| `cols` | `number` | — | Columns; required for the list form unless the largest x + 1 is right. |
| `rows` | `number` | — | Rows. |
| `agents` * | `readonly AgentMapAgent[]` | — | Participants, in priority order (earlier ones keep their label when space runs out). |
| `counters` | `readonly AgentMapCounter[]` | `[]` | One to three counters; extra ones are ignored. |
| `activity` | `readonly AgentMapActivity[]` | `[]` | Recent activity, newest first. |
| `maxActivity` | `number` | `3` | How many activity lines to show (default 3). |
| `pitch` | `number` | `DOT_PITCH` | Distance between cell centers in px (default 6, the dot-matrix pitch). |
| `formatValue` | `(value: number) => string` | `defaultFormat` | Formats counter values (default: en-US grouping). |
| `selected` | `string \| null` | — | Selected agent id (controlled). |
| `defaultSelected` | `string \| null` | `null` | Initially selected agent id (uncontrolled). |
| `onSelectedChange` | `(id: string \| null) => void` | — | Called when the selection changes. |
| `labels` * | `AgentMapLabels` | — | Every visible or spoken string. |
| `className` | `string` | — | Extra class name on the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { AgentMap, type AgentMapLabels } from '@katana-ui/react'

// A 12 × 8 field, row-major; unlisted rows are idle.
const I = 'idle' as const
const R = 'running' as const
const C = 'changed' as const
const E = 'error' as const
const cells = [
  [I, I, C, C, I, I, I, I, I, I, I, I],
  [I, R, R, R, I, I, I, C, I, I, I, I],
  [I, R, R, R, I, I, I, I, I, E, I, I],
  [I, R, R, R, I, I, C, I, I, I, I, I],
  [I, I, I, I, I, I, I, I, R, R, R, I],
  [I, I, C, I, I, I, I, I, R, R, R, I],
  [I, I, I, I, I, I, I, I, R, R, R, I],
]

// Every visible or spoken string comes from you; the package ships no language.
const labels: AgentMapLabels = {
  title: 'Automation map',
  activity: 'Recent activity',
  states: { idle: 'idle', running: 'running', changed: 'changed', error: 'error' },
  more: (count) => `+${count}`,
  empty: 'No cells to draw.',
}

export function AgentMapUsage() {
  return (
    <AgentMap
      cells={cells}
      rows={8}
      pitch={10}
      agents={[
        { id: 'grid', name: 'grid-mm', x: 2, y: 2, state: 'running' },
        { id: 'risk', name: 'risk-guard', x: 9, y: 2, state: 'error' },
        { id: 'basis', name: 'basis-arb', x: 9, y: 5, state: 'running' },
      ]}
      counters={[
        { id: 'fixes', value: 1896, label: 'fixes' },
        { id: 'additions', value: 2550, label: 'additions' },
      ]}
      activity={[
        { id: 'a2', who: 'basis-arb', verb: 'tuned', what: 'ETH basis curve', at: '02:15' },
        { id: 'a1', who: 'risk-guard', verb: 'halted at', what: 'risk limit v3', at: '02:14' },
      ]}
      labels={labels}
    />
  )
}
```

## States

- 像素场：方点 4px、点距 6px（点阵签名，同 DotMatrix）；空闲格不透明度 0.28，其余三态实色；格数 ≤ 4096（64 × 64）用 SVG（每种状态一条 path），超过用 canvas。
- 参与者：8px 圆点（状态色，外描一圈底色）加名字胶囊（高 18px，名字最宽 132px，超出省略号）；位置变化时圆点、胶囊、引线一起用 settle 弹簧滑过去。
- 标签避让：首选圆点右边；贴右边翻到左边；压住别人先上下错开 1 到 3 格（一格 21px）再换边，错开时画一条引线；全都压住就折叠，名字收进角上的「+N」。按 agents 的顺序放，前面的先占位。
- 悬停、聚焦或选中一个参与者：它的标签描边提亮、盖在最上面（折叠的也临时画出来），其余圆点与标签降到 35% 不透明度。
- 计数：RollingText 逐位滚动，tabular-nums；值的盒子右对齐、至少留 7 个字宽，999 → 1,000 时后面的说明不动。
- 最近动态：新的一条从上方 6px 处淡入落下、错峰 staggerDelay（30ms 一步，最多错 6 项）；超过 maxActivity 条的用 exit 令牌淡出，其余 layout 弹簧补位。
- 高频刷新（距上一次同类变化不到 1 秒）或减少动态效果（data-motion=reduce）：参与者直接到位、动态不进场不补位；RollingText 1 秒内也不重复滚。
- 空数据：没有格子时显示 labels.empty（role=status）；坐标不是有限数的参与者不画；计数不是有限数写「—」。

## Don't

- 不要拿它代替告警：出错格与出错参与者只是着色，要人处理的事走 Alert / Toast。
- 不要塞几百个参与者：标签放不下会折进「+N」，读不出谁是谁；分区或换表格。
- 不要每帧推数据：1 秒内的多次更新不播动效，直接到位，推得再快也看不到滑动。

## Composition

```
AgentMap（section，读屏名 = labels.title）
  div（像素场 + 参与者）
    svg 或 canvas（像素格，aria-hidden）
    svg（引线，aria-hidden）
    button × 参与者（圆点，aria-pressed）
    span × 标签（aria-hidden）
    span（+N）
  ul（计数）
    li：图标 + RollingText + 说明
  div（role=log，aria-live=polite）
    ul（最近动态）
```

## Keyboard

- `Tab / Shift+Tab`：在参与者之间移动（按 agents 的顺序），聚焦的那个提亮
- `Enter / 空格`：选中或取消选中聚焦的参与者
