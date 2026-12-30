# OpStatus

一个操作的就地状态行：一句话写进行到哪、做完的结果或失败原因；进行中且知道总数时下面一条 2px 细进度条。高 20px（caption 一行 16px + 2px 间隔 + 2px 条），五种语气一样高，空闲不给字也占着，按钮与下面的内容不跳。搬自 KATANAview 1083262 的 src/ui/OpStatus.tsx。

## Provide

`*` marks a required prop.

### OpStatus

文字由调用方写好整句（「正在扩展 · 第 3 / 12 个月」），件只管排版与语气；progress 只在 tone 为 busy 且 total > 0 时画条，负数与 NaN 当 0，done > total 画满。label 是进度条的读屏名。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `tone` * | `OpStatusTone` | — | Where the operation is: idle, busy, ok, warn or danger. |
| `text` | `string` | — | One sentence: how far it got, the result, or why it failed. |
| `progress` | `{ done: number; total: number }` | — | Steps done and total. |
| `label` * | `string` | — | Accessible name of the progress bar. |
| `className` | `string` | — | Extra class on the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, OpStatus, type OpStatusTone } from '@katana-ui/react'

// Keep OpStatus mounted: it holds its height while idle, so nothing below moves when a status appears.
export function OpStatusUsage() {
  const [status, setStatus] = useState<{ tone: OpStatusTone; text?: string; done: number }>({ tone: 'idle', done: 0 })
  const extend = async () => {
    for (let done = 0; done < 12; done += 1) {
      setStatus({ tone: 'busy', text: `Extending · ${done} / 12 months`, done })
      await new Promise((resolve) => setTimeout(resolve, 150))
    }
    setStatus({ tone: 'ok', text: 'Done · 41,280 bars added', done: 12 })
  }
  return (
    <div style={{ display: 'grid', gap: 6, width: 280 }}>
      <Button size="sm" pending={status.tone === 'busy'} onClick={extend}>
        Extend 12 months
      </Button>
      <OpStatus
        tone={status.tone}
        text={status.text}
        progress={{ done: status.done, total: 12 }}
        label="Extend progress"
      />
    </div>
  )
}
```

## States

- idle：次级墨色（--k-content-secondary-foreground）；不给 text 时是空行，照样占 20px。
- busy：主墨色；给了 progress 且 total > 0 时下面出 2px 条（neutral 填充，宽度变化走 Progress 的 --dur-snappy），没给就只有字。
- ok：主墨色，不染绿——A 股红涨绿跌（data-updown="cn"）下绿色是跌，成功又是常态，字写「完成」就够；状态色不随 data-updown 对调。
- warn：--k-status-warn-foreground，完成但有缺口这类。
- danger：--k-status-danger-foreground，写失败原因与下一步（「60 秒后再试」）；红色在 cn 下也是涨色，所以字里一定写「失败」。
- 长文本一行截断加省略号，真被截断时才补 title（全文），放得下不冒提示；读屏读的是全文（role=status 里是整句）。

## Don't

- 不要只靠颜色说好坏：每句都以「完成」「失败」这类词开头。
- 不要把它条件挂载（{msg && <OpStatus/>}）：挂着才占位，换语气才不挪位。
- 不要用它报要用户处理的错（填错的字段）：用 FieldError 放在出错的控件下面。
- 不要在里面放按钮：重试放在触发它的按钮旁边，状态行只说话。

## Composition

```
OpStatus（div[data-tone]）
  文字（span role=status，单行截断）
  Progress（2px，不在时 visibility: hidden）
```
