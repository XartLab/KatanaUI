# PeriodStrip

一天切成几段，每段一小格：段名、时间范围、迷你走势（以段首为界上涨色下跌色）、主读数（涨跌色）、一个词、一行脚注；格子是按钮，点一格展开、再点收起，展开的内容由调用方画在条下面。不带数据与文案。搬自 KATANAview #2980（复盘四段条）。

## Provide

`*` marks a required prop.

### PeriodStrip

cells 的每格：id、label、value、description 必填；range、values、baseline、tone（默认 flat）、word、foot、muted 可选。展开的格受控（value / onValueChange）或不受控（defaultValue）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `cells` * | `readonly PeriodStripCell[]` | — | The periods, left to right; they share the width equally. |
| `value` | `string \| null` | — | The open cell's id (controlled); null when none is open. |
| `defaultValue` | `string \| null` | `null` | The open cell's id at first (uncontrolled). |
| `onValueChange` | `(value: string \| null) => void` | — | Called with the cell id when a cell is opened, or null when the open cell is clicked again. |
| `label` * | `string` | — | Accessible name of the whole strip (role=group). |
| `variant` | `PeriodStripVariant` | `'full'` | full (default) draws the name, range, mini trend, reading, word and footnote; compact only the reading and the word. |
| `className` | `string` | — | Extra class names on the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { PeriodStrip, type PeriodStripCell } from '@katana-ui/react/quotes'

// Readings, words and sentences come from the caller; the strip only draws them.
const CELLS: PeriodStripCell[] = [
  {
    id: 'open',
    label: 'Open',
    range: '09:30–10:00',
    values: [3100, 3104, 3109, 3107, 3112, 3118],
    baseline: 3100,
    value: '+0.58%',
    tone: 'up',
    word: 'Rally',
    foot: 'Volume 31%',
    description: 'Open, 09:30 to 10:00, up 0.58%, rally, 31% of the volume',
  },
  {
    id: 'morning',
    label: 'Morning',
    range: '10:00–11:30',
    values: [3118, 3115, null, 3110, 3106, 3108],
    baseline: 3118,
    value: '-0.32%',
    tone: 'down',
    word: 'Fade',
    foot: 'Volume 27%',
    description: 'Morning, 10:00 to 11:30, down 0.32%, fade, some minutes missing',
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    range: '13:00–14:30',
    values: [3108, 3108, 3109, 3108],
    baseline: 3108,
    value: '0.00%',
    tone: 'flat',
    word: 'Flat',
    foot: 'Volume 24%',
    description: 'Afternoon, 13:00 to 14:30, unchanged',
  },
  {
    id: 'close',
    label: 'Close',
    range: '14:30–15:00',
    value: '—',
    word: 'Not yet',
    muted: true,
    description: 'Close, 14:30 to 15:00, not reached yet',
  },
]

export function PeriodStripUsage() {
  const [open, setOpen] = useState<string | null>('open')
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <PeriodStrip cells={CELLS} value={open} onValueChange={setOpen} label="Today by period" />
      {open ? <p style={{ margin: 0 }}>Details of {CELLS.find((cell) => cell.id === open)?.label} go here.</p> : null}
    </div>
  )
}
```

## States

- 几格等宽（grid repeat(n, minmax(0, 1fr))），格间 4px；格子 1px 三级分隔线边、--radius-control 圆角、三级容器底。
- 悬停 selectable hover 底，按下 selectable active 底并下沉 2px（k-press-flat）；展开 selectable selected 底加一级分隔线边，aria-expanded=true。
- 没有读数（muted）：透明底、虚线边、默认箭头，读数改次级墨色，aria-disabled，点了不展开。
- 字号三级：段名、范围、词、脚注 caption 11px，读数 data 12px 等宽数字；涨跌色只上在读数上（--k-tone-*，跟 data-updown 走红涨或绿涨）。
- 迷你走势高 22px，宽跟格子；values 里的 null 让线断开不连；有效值不到两个或没有基准不画线，位置留空，读数不上移。
- 条宽 < 480px 收起时间范围（约 70px，不截半个时刻，读屏名里仍有）；< 360px 内距从 4px 8px 收到 4px（看板最窄格 330px）。
- compact：只画读数与词，几条并排比时用，段名由调用方在表头写一次。

## Don't

- 不要把读数做成动效（闪色、滚动数字）：复盘读数是定值。
- 词与段名不上涨跌色：颜色只表示读数的方向。
- 展开的内容不放在格子里：格子只是开关，明细画在条下面。

## Composition

```
PeriodStrip（div，容器查询的根）
  div role=group
    button.k-period-cell × n（aria-expanded / aria-disabled）
      段名 · 时间范围
      Sparkline（baseline）
      读数
      词
      脚注
```

## Keyboard

- `Tab`：在格子之间走（没读数的格也停，能读到「未到」）
- `Enter / Space`：展开或收起这一格
