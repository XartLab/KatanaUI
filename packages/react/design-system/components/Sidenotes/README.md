# Sidenotes

正文旁边的一列编号短注：编号、时间、正文、级别灯（warn / danger 带词）；与 NarrativeLede、RunnerBoard、HudReadout 的上标用同一个 id 互链。

## Provide

`*` marks a required prop.

### Sidenotes

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `notes` * | `readonly Sidenote[]` | — | Notes from top to bottom. |
| `label` * | `string` | — | Accessible name of the list (required). |
| `title` | `ReactNode` | — | Visible heading above the list, such as "Sidenotes · last four". |
| `labels` * | `SidenotesLabels` | — | Texts for levels and the empty state. |
| `className` | `string` | — |  |

### SidenoteRef

正文里的上标注号。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `id` * | `string` | — | The id of the Sidenote this points to. |
| `mark` * | `string` | — | The number shown, same as the note's mark. |
| `plain` | `boolean` | — | Render a plain superscript without a link, for use inside an interactive row (the row carries aria-describedby instead). |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Sidenotes } from '@katana-ui/react/blocks'

export function SidenotesUsage() {
  return (
    <div style={{ width: 320 }}>
      <Sidenotes
        label="旁注"
        title="旁注 · 最近三条"
        labels={{ levels: { neutral: '记录', ok: '正常', warn: '警告', danger: '异常' }, empty: '还没有旁注' }}
        notes={[
          {
            id: 'sn-usage-1',
            mark: '1',
            time: '14:26:58',
            level: 'danger',
            text: '跨市套利-γ 单笔超限额，拒单，已暂停',
          },
          {
            id: 'sn-usage-2',
            mark: '2',
            time: '14:26:40',
            level: 'warn',
            text: '行情源 L2-B 延迟 1.8 s，接近阈值 2 s',
          },
          { id: 'sn-usage-3', mark: '3', time: '14:21:40', text: '打板-α 成交 东方财富 3 200 股 @ 23.41' },
        ]}
      />
    </div>
  )
}
```

## States

- 默认：编号 · 灯 + 词 · 时间 / 正文。
- 从上标跳过来：注上 2px 焦点线。
- 没有注：写 labels.empty。

## Don't

- 不要让两个注用同一个 id。

## Composition

```
Sidenotes（section）
  标题（可选）
  ol：每条 li#id：编号 · 灯 + 词 + 时间 · 正文
```

## Keyboard

- `Enter（在上标上）`：跳到对应的注，焦点落在注上
