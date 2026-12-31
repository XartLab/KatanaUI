# Code

在句子中标出一条命令，在列表中显示分支名或提交编号。宽度不足时单行省略，复制得到全文。

## Provide

`*` marks a required prop.

### Code

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `text` * | `string` | — | Literal inline code, including repeated spaces. |
| `variant` | `CodeVariant` | `'muted'` | A subtle surface for commands, or unpadded text for identifiers. |
| `className` | `string` | — | Extra classes on the native code element. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Code } from '@katana-ui/react'

export function CodeUsage() {
  return (
    <div>
      <p>
        执行 <Code text="git switch  main" /> 切回主分支。
      </p>
      <div style={{ display: 'flex', gap: 'var(--space-2)', maxWidth: '24ch' }}>
        <span style={{ flexShrink: 0 }}>提交</span>
        <Code text="8a171ab" variant="plain" />
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-2)', maxWidth: '24ch' }}>
        <span style={{ flexShrink: 0 }}>分支</span>
        <Code text="feature/portfolio-execution-cost-reconciliation" variant="plain" />
      </div>
    </div>
  )
}
```

## States

- 默认 muted 使用浅底和左右间距，plain 只留等宽文字。
- 保留连续空格，长标识符截尾后仍可选取全文。

## Don't

- 多行脚本用 CodeBlock。
- 股票代码用 CodeChip，按键组合用 Kbd。

## Composition

```
Code
  code
```
