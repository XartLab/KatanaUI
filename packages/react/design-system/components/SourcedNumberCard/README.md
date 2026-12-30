# SourcedNumberCard

表格里一个数的悬停卡：上面一行名字（左）与值（右，等宽数字），下面几行「名：值」写报告期、公告日、单位、口径，再几句补充写为什么是空、还有哪些提醒，卡底一行小字写键盘怎么用。卡只管样子，开关、定位、悬停延时由调用方定；放进 PopoverContent（variant="bare"、material="solid"、className="k-mat-overlay"），一张表共用一张卡。搬自 KATANAview #2854（自选的财务列）。

## Provide

`*` marks a required prop.

### SourcedNumberCard

rows 的值里写 \n 就在格里换行；value 给格式化好的字，缺值写「—」并在 notes 里说为什么；tone 只给带方向的值（涨跌幅），不给就不染色。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `name` * | `string` | — | What the number is, e.g. |
| `value` * | `string` | — | The number as text the caller has formatted, e.g. |
| `tone` | `Tone` | — | Colors the value as a price change (follows `data-updown`). |
| `details` | `{ rows?: readonly SourcedNumberRow[]; notes?: readonly string[]; footer?: ReactNode }` | — | Everything under the heading: `rows` are "label: value" lines (report period, filing date, unit, basis…), `notes` sentences under the lines (why the value is missing, caveats), `footer` a small line at the bottom (e.g. |
| `id` | `string` | — | Id for `aria-describedby` on the cell the card describes. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `CSSProperties` | — | Inline style on the root element. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Popover, PopoverContent, PopoverTrigger, SourcedNumberCard } from '@katana-ui/react'

// The card only draws; opening, placement and hover delays are yours. A data card over a table uses the solid material,
// so the numbers underneath never show through Graphite's glass.
export function SourcedNumberCardUsage() {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className="k-text-data tabular-nums"
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={() => setOpen(false)}
        aria-describedby={open ? 'pe-card' : undefined}
      >
        23.41
      </PopoverTrigger>
      <PopoverContent
        appearance={{ variant: 'bare', material: 'solid' }}
        className="k-mat-overlay"
        role="tooltip"
        side="bottom"
        align="end"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <SourcedNumberCard
          id="pe-card"
          name="P/E (TTM)"
          value="23.41"
          details={{
            rows: [
              ['Period', '2026 Q3'],
              ['Filed', '2026-10-30'],
              ['Basis', 'Price ÷ trailing 12-month EPS\nexcluding one-off items'],
            ],
            notes: ['EPS comes from the latest quarterly report; the price is the last close.'],
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
```

## States

- 常规：卡宽 360（窄屏让出 16px），内边 8 / 12，块间 8；名字 caption 正文色（--k-content-body-foreground），值 data 600 主文字色等宽数字，「名：值」两栏 caption、行距 4、栏距 8。
- 空值：值照写调用方给的「—」，下面的补充说为什么空；没有行时不留空的 dl。
- 带补充：补充在一条细线（--hairline）下，caption 正文色，句与句隔 4。次一级的字都用正文色不用二级色：Console 的二级色 #898989 对浮层底 #232323 只有 4.49，不到 4.5。
- 长口径折行：值一格里的 \n 换行（pre-line）；名一栏最宽 10em（110px，窄卡上取 40%），再长在栏里折行，不把值一栏挤没；没有空格的长串（网址）任意处折行。
- 长名字与长值：名字至少留 12em、折行；值不截不缩，放不下时整块换到下一行、仍靠右。窄容器里卡跟着缩（max-width: min(100%, 100vw − 16px)）。
- 带语气：tone 为 up / down 时值读 --k-tone-up / down-foreground，跟外层 data-updown 换红绿（红涨绿跌、绿涨红跌两套都在本页）；flat 用正文色（Console 的 flat 色对卡底只有 4.49）；不给 tone 是主文字色。
- 材质：PopoverContent / HoverCardContent 的 material="solid" 把 Graphite 的玻璃换成浮层面的实色（--k-surface-overlay-background），去掉模糊，边、内高光、阴影不变；Console 本来就是实色。
- 入场：装着这张卡的弹层、悬停卡入场时长换成 --dur-hover（120ms），曲线不变；默认的 gentle 497ms 在悬停卡上太慢，淡入时下面的数会透上来。

## Don't

- 不要把卡放在玻璃材质的弹层里压在表格上：下面的数会透上来，用 material="solid"。
- 不要在应用里写选择器去盖主题的玻璃或入场时长：用 material 与件自带的入场规则。
- 不要截断值：数要能比，放不下就换行。
- 不要让卡自己给涨跌上色：方向和颜色约定由调用方用 tone 与 data-updown 定。
- 不要在卡里放能点的东西：它是 role="tooltip" 的说明，键盘焦点留在格上。

## Composition

```
PopoverContent（调用方的：variant="bare"、material="solid"、role="tooltip"）
  SourcedNumberCard
    dl 头一行（dt 名字 · dd 值）
    dl 几行（dt 名 · dd 值）
    ul 补充
    卡底小字
```
