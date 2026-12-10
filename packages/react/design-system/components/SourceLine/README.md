# SourceLine

一行 12px 的来源与口径，字色 body（Graphite 下 ink-200 那一级）。数据过期不清空读数，而是在这一行前面加「● 过期 · 时:分:秒 · 源」：6px 灯用 status-warn 色，字不变色——异常永远带词。

## Provide

`*` marks a required prop.

### SourceLine

其余属性透传给 p。给了 stale 必须给 labels.stale（包里不带字）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Source and basis of the numbers on the page, one short line. |
| `stale` | `SourceLineStale \| null` | — | Data is stale: shows an amber light and "stale · HH:MM:SS · source" before the source line. |
| `labels` | `SourceLineLabels` | — | Texts; required with stale (the package ships no words). |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { SourceLine } from '@katana-ui/react'

export function SourceLineUsage() {
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <SourceLine>Source / simulated L2 · fixed seed 20261210</SourceLine>
      <SourceLine stale={{ since: '14:26:40', source: 'L2-B' }} labels={{ stale: 'Stale' }}>
        Source / simulated L2 · fixed seed 20261210
      </SourceLine>
    </div>
  )
}
```

## States

- 平时：只有来源一段。
- stale：前面多一段 role=status 的「灯 + 词 · 时刻 · 源」，后来才过期时读屏会读；Date / 毫秒数写本地时分秒，字符串原样，坏日期写 --:--:--。
- 缺源：不写最后那个「· 源」；不给 children：只有过期那段。
- 放不下：两段各自换行，长名字在任意处断开，不截断。

## Don't

- 过期时不要把读数清空或换成横线：保留最后的值，由这一行说它旧了。
- 不要把整行字染成琥珀色：颜色只上灯。
- 不放操作按钮：重连之类的动作放在页头的 meta 或面板工具条里。

## Composition

```
SourceLine（p）
  过期段（span role=status，可选）
    灯（aria-hidden）
    词 · 时刻 · 源
  来源（span，可选）
```
