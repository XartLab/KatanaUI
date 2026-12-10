# Slogan

页脚那条宽字距的小标语：12px 等宽（DM Mono）、大写、字距 0.6em、secondary 字色，一行放不下直接截掉。纯装饰：aria-hidden、data-deco，一屏只放一条。

## Provide

`*` marks a required prop.

### Slogan

其余属性透传给 p；children 只收字符串。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` * | `string` | — | The slogan; shown upper-case with 0.6em tracking. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { Slogan } from '@katana-ui/react'

export function SloganUsage() {
  return <Slogan>Katana · precision instrument · simulated feed</Slogan>
}
```

## States

- 一行：不换行，超出容器的部分截掉（没有省略号）。
- 空串：只占一行高，不画东西。

## Don't

- 不放有用的信息：读屏读不到。
- 一屏只放一条。
- 不加动效（不滚动、不打字机）。

## Composition

```
Slogan（p，aria-hidden，data-deco）
```
