# BatchProgress

带进度的批量操作：左边标题与「第几条 / 共几条」，中间细进度条，右边按钮，下面一行小结。计数是等宽数字、按总数的位数占位，9 → 10、999 → 1000 时进度条与按钮不挪。窄了自动折成两行。搬自 KATANAview 1083262 的 src/ui/BatchProgress.tsx。

## Provide

`*` marks a required prop.

### BatchProgress

done 夹在 0 到 total，负数与 NaN 当 0；tone 只换进度条的填充色，好坏另写在 summary 里。progressLabel 同时是整组与进度条的读屏名。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `title` * | `ReactNode` | — | What the batch does, one short line. |
| `done` * | `number` | — | Items finished so far. |
| `total` * | `number` | — | Items in the batch. |
| `tone` | `Severity` | `'neutral'` | Fill color of the bar (default neutral). |
| `slots` | `{ summary?: ReactNode; actions?: ReactNode }` | — | Extra lines in the row: `summary` is one line under the bar (how many succeeded and failed, written by you), `actions` are the buttons at the end of the row (pause, cancel, retry). |
| `progressLabel` * | `string` | — | Accessible name of the group and of the progress bar. |
| `formatCount` | `(value: number) => string` | `String` | Writes a count (done and total), e.g. |
| `className` | `string` | — | Extra class on the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { BatchProgress, Button } from '@katana-ui/react'

// Write the outcome in `summary`; `tone` only colors the bar.
export function BatchProgressUsage() {
  return (
    <div style={{ width: 380 }}>
      <BatchProgress
        title="Re-fetch stale symbols"
        done={37}
        total={120}
        slots={{ summary: '35 ok · 2 failed', actions: <Button size="sm">Pause</Button> }}
        progressLabel="Re-fetch progress"
      />
    </div>
  )
}
```

## States

- 进行中：tone neutral（默认），计数「37 / 120」次级墨色、已完成那个数主墨色；进度条宽度变化走 Progress 的 --dur-snappy。
- 完成：默认留 neutral，小结写几条好了、几条没好（文档站的演示都这样）；tone ok 的绿条在 cn（红涨绿跌）下就是跌色，只在 intl 的界面里用。有失败时给 danger，小结写失败几条与原因。
- 计数占位：「第几条」与 n 个 0（n = total 的位数，lib/room 的 digitRoom）叠在同一格、右对齐，数字长一位时后面不动。
- 标题一行截断，真被截断时补 title；小结按字断行。
- 容器窄于 320px 时两行：标题独占一行，计数、条、按钮在下一行；按钮从不单独掉一行。宽时挤了先缩进度条（到 80px 为止），再轮到标题截断。

## Don't

- 不要拿它表示单个操作：一个按钮等一次请求用 Button 的 pending，一步一步的单个操作用 OpStatus。
- 不要只给颜色：失败几条写进 summary。
- 不要在 summary 里每条都列出来：几条好、几条没好、原因一句；明细另开列表。

## Composition

```
BatchProgress（div role=group）
  头一行
    标题（span，单行截断）
    计数（span：占位叠读数 / 总数）
    Progress
    actions（调用方的按钮）
  小结（div role=status）
```
