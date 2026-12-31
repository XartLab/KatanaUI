# SignalMotion

18 种一次性入场动效，最后合成一个方块。选一个名称预览，再点一次重播。

## Provide

`*` marks a required prop.

### SignalMotion

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `variant` | `keyof typeof signalEffects` | `'blinky'` | Signal sequence to play once on mount or change. |
| `className` | `string` | — | Class applied to the outer frame. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, SignalMotion, type SignalMotionProps } from '@katana-ui/react'

const variants = [
  'blinky',
  'glitch',
  'trail',
  'stroke-n-fill',
  'shuffle',
  'crash-n-blink',
  'slide-n-blink',
  'color-flash',
  'build-on',
  'scale-n-blink',
  'stroke-n-fade',
  'scanner',
  'total-recall',
  'slice-in',
  'voltron',
  'portal',
  'chroma-wipe',
  'blippity-on',
] as const

export function SignalMotionUsage() {
  const [variant, setVariant] = useState<SignalMotionProps['variant']>('glitch')
  const [run, setRun] = useState(0)
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 12, minWidth: 0, width: '100%' }}>
      <SignalMotion key={run} variant={variant} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center' }}>
        {variants.map((name) => (
          <Button
            key={name}
            aria-pressed={name === variant}
            onClick={() => {
              setVariant(name)
              setRun((n) => n + 1)
            }}
          >
            {name}
          </Button>
        ))}
      </div>
    </div>
  )
}
```

## States

- 挂载或切换 variant 时播放一次。
- 减少动效时直接显示方块。

## Don't

- 不用在高频行情更新或连续告警中。

## Composition

```
SignalMotion
  span（装饰层）
    svg（288 × 64）
```
