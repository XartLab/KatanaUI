# TimePicker

只选时分：逐段打字的框加一个时钟钮，点开是按步长列出的时刻，当前值居中。范围可跨零点（夜盘）。框与 DateTimeInput 的时间段是同一套，列表是 ListBox。行为改自 Arc 免费仓库的 time-picker。

## Provide

`*` marks a required prop.

### TimePicker

值是 HH:mm 字符串，空串是没填完；range 是 { min, max, step }，max 早于 min 就是跨零点；locale 传 zh-CN 或 en-CA。其余 span 属性透传到根上。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` * | `string` | — | Accessible name of the field. |
| `value` | `string` | — | The time as HH:mm, or an empty string while incomplete (controlled). |
| `defaultValue` | `string` | `''` | Starting time (uncontrolled). |
| `onValueChange` | `(value: string) => void` | — | Called with the new time, or an empty string when a segment is cleared. |
| `range` | `TimeRange` | — | Bounds and spacing of the listed times; typed times outside the bounds are marked invalid. |
| `size` | `'sm' \| 'md'` | `'md'` | Height: md is 30px (the default), sm is 26px. |
| `labels` * | `TimePickerLabels` | — | Texts: pick and list (required). |
| `locale` * | `string` | — | Locale for the segments: zh-CN or en-CA. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { TimePicker } from '@katana-ui/react'

export function TimePickerUsage() {
  const [time, setTime] = useState('09:30')
  return (
    <TimePicker
      label="Trigger time"
      value={time}
      onValueChange={setTime}
      range={{ min: '09:30', max: '15:00', step: 5 }}
      labels={{ pick: 'Pick a time', list: 'Times' }}
      locale="en-CA"
    />
  )
}
```

## States

- 没填：两段显示占位。
- 范围外：框边变危险色，值照样回调。
- 列表打开：当前值那一格选中并居中。

## Don't

- 不要拿它选时长：那是 DurationPicker。
- 不要省掉时区说明：件里不写时区。

## Composition

```
TimePicker
  TimeInput（时 分）
  Popover
    button（时钟）
    ListBox（时刻）
```

## Keyboard

- `0–9 / ↑ ↓`：在框里：当前段打字、加减
- `Alt + ↓`：在框里：打开列表
- `↑ ↓`：在列表里：上一格、下一格，首尾相接
- `Home / End`：在列表里：第一格、最后一格
- `Enter / Space`：选中并收起
- `Esc`：收起，不改值
