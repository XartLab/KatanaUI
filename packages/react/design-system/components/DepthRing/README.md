# DepthRing

N 张子卡绕 y 轴等角分布（第 i 张在 2π(i − pos)/N），环半径让相邻卡中心弦长等于卡宽 + gap；拖拽、滚轮、方向键转动，松手吸附到最近一张（snappy 令牌曲线）。景深 depth = (R − z)/2R：模糊 ∝ depth（正后方 6px），暗度 ∝ depth（正后方 0.6）。facing="ring" 卡随环转，"camera" 卡总朝向观者。灵感：vibedesign.tips 景深环形卡片。

## Provide

`*` marks a required prop.

### DepthRing

整体是 role=region、aria-roledescription=carousel；只有正前方那张可聚焦，其余 inert 且 aria-hidden。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` * | `ReactNode` | — | One child per card. |
| `aria-label` * | `string` | — | Accessible name of the carousel. |
| `cardWidth` | `number` | `DEFAULT_CARD.width` | Card width in px; the ring radius follows from it. |
| `cardHeight` | `number` | `DEFAULT_CARD.height` | Card height in px. |
| `gap` | `number` | `DEFAULT_CARD.gap` | Gap between neighbouring card centres beyond one card width, px. |
| `facing` | `DepthRingFacing` | `'ring'` | ring: cards turn with the ring; camera: cards always face the viewer. |
| `maxBlur` | `number` | `DEPTH_RING_MAX_BLUR` | Blur of the card straight behind, px; scales linearly with depth. |
| `maxDim` | `number` | `DEPTH_RING_MAX_DIM` | Darkening of the card straight behind, 0–1; scales linearly with depth. |
| `tilt` | `number` | `0` | Tilt the ring towards the viewer, degrees. |
| `perspective` | `number` | `900` | CSS perspective, px. |
| `index` | `number` | — | Controlled front card. |
| `defaultIndex` | `number` | `0` | Front card on first render. |
| `onIndexChange` | `(index: number) => void` | — | Called after the ring snaps to a new front card. |
| `className` | `string` | — | Extra classes for the root. |
| `still` | `{ position: number }` | — | Freeze the ring at a fractional position (in cards): for docs and screenshots. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { DepthRing } from '@katana-ui/react'

const CARDS = ['North', 'East', 'South', 'West', 'Zenith', 'Nadir']

export function DepthRingUsage() {
  return (
    <DepthRing aria-label="Compass cards" cardHeight={96} cardWidth={140}>
      {CARDS.map((name) => (
        <div key={name} style={{ padding: 12 }}>
          {name}
        </div>
      ))}
    </DepthRing>
  )
}
```

## States

- 静止：正前方一张清晰，越往后越糊越暗。
- 拖拽：转位跟手（每张卡宽 + gap 的像素转一张），超过 4px 才算拖；松手吸附最近一张。
- 滚轮：横纵都转，停下 140ms 后吸附。
- 点侧面的卡：转到那一张（最短路线，不超过半圈）。
- 减少动态效果：吸附直接到位，拖拽仍跟手。

## Don't

- 卡里不要放需要连续操作的控件：只有正前方那张能交互。
- 不要超过 12 张：后面的卡挤在一起，糊成一片。

## Composition

```
DepthRing（region）
  div（舞台，透视）
    div（转轴）
      div（卡 × N，role=group）
```

## Keyboard

- `← / →`：转到上一张 / 下一张
- `Home / End`：转到第一张 / 最后一张
