# LimitUpSealChart

每只股票一行，横轴从 09:25 到 15:00，11:30 与 13:00 重合。空心点标首封，实线画已确认的封板段。开过板时，首封到末封之间用虚线表示时刻未知。功能参考 XartLab/KATANAview PR 2741。

## Provide

`*` marks a required prop.

### LimitUpSealChart

rows 按传入顺序展示，now 为数据截止时刻，默认收盘。小于 520px 时名字和板数另起一行。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `rows` * | `readonly LimitUpSealRow[]` | — | One entry per stock in display order, with first and last seal times. |
| `now` | `string` | — | Cutoff time in HH:mm format. |
| `labels` | `LimitUpSealChartLabels` | `cnLabelsZh.limitUpSealChart` | Text pack. |
| `loading` | `boolean` | — | Loading: a loading marker covers the body after 200ms (chart contract); the root gets aria-busy. |
| `loadingText` | `string` | — | Text next to the loading marker. |
| `error` | `ChartErrorInfo` | — | Error: wins over loading and empty; title, description, raw error and retry. |
| `className` | `string` | — | Extra class names. |

### LimitUpSealRow

code 唯一，name 为简称，status 取 sealed、broken 或 null。time 是首封，lastSeal 是末封，openCount 是开板次数。可带 theme、streak、sealAmount（元）和 reason。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `time` | `string \| null` | — | First seal time in HH:mm or HH:mm:ss; pass null when unknown and the row shows a dash. |
| `code` * | `string` | — | Unique stock code. |
| `mark` | `ReactNode` | — | Decorative mark before the name, for example the company logo. |
| `name` * | `string` | — | Stock display name. |
| `lastSeal` | `string \| null` | — | Last seal time, if known. |
| `openCount` | `number \| null` | — | Number of breaks. |
| `sealAmount` | `number \| null` | — | Outstanding limit-up bid amount in yuan. |
| `reason` | `string \| null` | — | Full reason for the limit-up move. |
| `streak` | `number \| StreakValue \| null` | — | Board count or streak details. |
| `status` * | `'sealed' \| 'broken' \| null` | — | Seal status at the cutoff time, or null if unknown. |
| `theme` | `string` | — | Theme shown in the stock details. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { LimitUpSealChart } from '@katana-ui/react/cn'

export function LimitUpSealChartUsage() {
  return (
    <LimitUpSealChart
      now="14:30"
      rows={[
        { code: '600001', name: '甲', time: '09:25', openCount: 0, status: 'sealed' },
        { code: '600002', name: '乙', time: '10:05', lastSeal: '13:20', openCount: 2, status: 'sealed' },
        { code: '600003', name: '丙', time: '11:12', status: 'broken' },
      ]}
    />
  )
}
```

## States

- 封住且开板零次画到截止时刻。开过且已回封从末封开始画实线。
- 炸板只留首封点。缺首封不上轴，回封缺末封或次数未知只标已知首封并写缺数据。

## Don't

- 不要根据开板次数推算开板时刻。每分钟在板家数用 LimitUpWaterfall。

## Composition

```
LimitUpSealChart
  折叠时轴
  股票行（名称 · 板数 · 封板段 · 状态）
```

## Keyboard

- `Tab`：逐行查看封板详情
