# TargetLock

包住任意元素：四角括号从外 18px 一格一格收拢（6 帧，落在 3px 像素格上）贴合目标盒 → 像素化光柱从底升到顶（8 帧，顶沿有锯齿像素块）→ 锁定；之后约 12% 的帧有偶发像素块与一条细线划过。全是 12 帧/秒的离散帧，不做连续插值。默认悬停或键盘聚焦时锁定，active 受控。灵感：designeer.xyz 上 spoony 的作品。

## Provide

`*` marks a required prop.

### TargetLock

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` * | `ReactNode` | — | The element to lock on. |
| `active` | `boolean` | — | Controlled: lock while true. |
| `replayKey` | `string \| number` | — | Changing this replays the lock while active. |
| `bracketSteps` | `number` | `LOCK_BRACKET_STEPS` | Frames the brackets take to close in. |
| `beamSteps` | `number` | `LOCK_BEAM_STEPS` | Frames the scan beam takes to rise. |
| `startGap` | `number` | `LOCK_START_GAP` | Bracket distance from the box at frame 0, px. |
| `pixel` | `number` | `LOCK_PIXEL` | Pixel grid, px: bracket positions, beam rows and glitch blocks snap to it. |
| `glitch` | `boolean` | `true` | Occasional pixel blocks and hairlines once locked. |
| `seed` | `number` | `1` | Seed for the beam edge and the glitches. |
| `color` | `string` | `'var(--accent)'` | Bracket and beam colour: any CSS colour or var(--token). |
| `tag` | `ReactNode` | — | Small tag shown above the top-left bracket once locked. |
| `onLock` | `() => void` | — | Called once the lock completes. |
| `className` | `string` | — | Extra classes for the wrapper. |
| `still` | `{ frame: number }` | — | Draw this frame instead of playing: for docs and screenshots. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { TargetLock } from '@katana-ui/react'

export function TargetLockUsage() {
  return (
    <TargetLock tag="LOCKED">
      <div style={{ padding: '24px 32px', border: '1px solid var(--k-container-border)' }}>Hover to lock</div>
    </TargetLock>
  )
}
```

## States

- 未锁定：只有被包住的元素。
- 收拢（data-phase=bracket）：括号离目标盒的距离逐帧减小，第 6 帧起为 0。
- 扫描（data-phase=beam）：第 j 帧亮 ceil(行数 × (j+1)/8) 行。
- 锁定（data-phase=locked）：括号贴合，tag 出现；glitch 开着时偶发干扰。
- 减少动态效果：直接画锁定帧，没有干扰。

## Don't

- 不要同时锁定好几个目标：括号与光柱抢注意力。
- 不要把它当选中态：它是瞬间的强调，读屏不播报。

## Composition

```
TargetLock
  children
  svg（aria-hidden，括号、光柱、干扰）
  span（tag）
```
