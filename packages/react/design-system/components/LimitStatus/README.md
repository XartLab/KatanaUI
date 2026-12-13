# LimitStatus

封板、炸板、回封、一字、竞价涨停、跌停、翘板和止跌状态胶囊。连续跌停天数由调用方传。DataGrid 的 limitStatus 列按状态排序，复制时带上连跌天数。

## Provide

`*` marks a required prop.

### LimitStatus

渲染一个 span，不透传别的属性。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `status` * | `LimitStatusValue \| null \| undefined` | — | The status key, or an object with the seal amount (yuan) and a reason; null status means unavailable. |
| `labels` | `LimitStatusLabels` | `cnLabelsZh.limitStatus` | Text pack; the Simplified Chinese default is used when omitted. |
| `className` | `string` | — | Extra class names. |

### LimitStatusValue

状态名或 { status, days?, sealAmount?, reason? }。limitDown 的 days 大于 1 时用 labels.consecutiveDown 写连跌天数。priedOpen 为翘板，stopped 为止跌，null 表示取不到。

### limitStatusText(status, labels)

屏幕上的字：「封板」「封板 3.20亿」；取不到「—」。

### limitStatusTone(status)

up / warn / down。

### normalizeLimitStatus(status)

规整成 { status, sealAmount, reason }。炸板、翘板和止跌忽略封单额。

### LIMIT_STATUS_ORDER

排序次序为竞价涨停、一字、封板、回封、炸板、跌停、翘板、止跌。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { LimitStatus } from '@katana-ui/react/cn'

export function LimitStatusUsage() {
  return (
    <>
      <LimitStatus status="broken" />
      <LimitStatus status={{ status: 'sealed', sealAmount: 3.2e8 }} />
      <LimitStatus status={{ status: 'limitDown', days: 3 }} />
      <LimitStatus status="priedOpen" />
      <LimitStatus status="stopped" />
    </>
  )
}
```

## States

- 涨停一族与止跌用涨色，炸板与翘板用警示色，跌停用跌色。
- 带封单额：字后接「3.20亿」，悬停写「封单 3.20亿」；炸板不带封单额。
- 取不到：写「—」，悬停写 reason。

## Don't

- 不要只靠颜色区分状态：胶囊里的字就是状态名。
- 不要给炸板传封单额：件会忽略。

## Composition

```
LimitStatus
  状态名
  封单额（可选）
```
