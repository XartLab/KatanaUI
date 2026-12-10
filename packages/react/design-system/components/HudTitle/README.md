# HudTitle

「终末地左线终端」的页头：右对齐三行——12px 页名带 `//` 前缀（Lettering 画）、28px 600 的标题用 [ ] 包、12px 的 meta 行放连接灯 / 时钟 / 模式 pill。标题是标签的 2.3 倍（语法要求 ≤ 约 3 倍）；页名、括号、meta 用 secondary 字色，标题 primary。

## Provide

`*` marks a required prop.

### HudTitle

其余属性透传给外层 div；as 换标题层级（默认 h1）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `page` | `ReactNode` | — | Page name in small type above the title, drawn after a `//` mark. |
| `title` * | `ReactNode` | — | The title, shown between [ and ] (the brackets are hidden from screen readers). |
| `meta` | `ReactNode` | — | Right-aligned row under the title: connection light, clock, mode pill. |
| `as` | `'h1' \| 'h2' \| 'h3'` | `'h1'` | Heading element of the title. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { HudTitle, Led, Tag } from '@katana-ui/react'

export function HudTitleUsage() {
  return (
    <HudTitle
      page="Automation · overview"
      title="Run center"
      meta={
        <>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Led tone="ok" small label="Connected" />
            Connected
          </span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>14:27:03</span>
          <Tag outlined>SIM</Tag>
        </>
      }
    />
  )
}
```

## States

- 三行都给：页名、[ 标题 ]、meta，整块右对齐，右缘贴容器右缘。
- 没给 page 或 meta：那一行不出，不留空；title 是空串时标题行也不出（不留空 h1 与空括号）。
- 标题超长：在容器里右对齐换行（text-wrap: balance），] 跟在最后一行末尾；不截断。

## Don't

- 一页只放一个：它是页的标题，不是区块标题。
- 标题别塞读数或状态：状态放 meta 行，且灯旁边要写词。
- 不在标题上用强调色：强调色只表选中 / 焦点。

## Composition

```
HudTitle（div）
  页名（p，可选）
    Lettering「//」（装饰）
    页名
  标题（h1 | h2 | h3）
    [（aria-hidden）
    标题
    ]（aria-hidden）
  meta（div，可选）
```
