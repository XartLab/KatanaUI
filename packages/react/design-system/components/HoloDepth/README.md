# HoloDepth

把一串 L2 快照（新的在后）排成 2.5D 全息线框盘口书：x 是档位、y 是累计量、z 是时间，投在一座投影台上，发光、扫描线、闪烁、底座虚线环在转；指针在台面上移动时相机绕物体小幅转（yaw ±0.14、pitch ±0.07 弧度，settle 弹簧），三层 HUD 卡按深度 0.35 / 0.7 / 1 反向平移最多 18px，最近一层虚焦。两套色调 cyan、amber，颜色只读 --k-holo-*。展示件：首页、大屏、营销页用，不进盯盘界面。改自 XartLab/design-pipeline 的 holo-depth.cjs / holo-space.cjs。

## Provide

`*` marks a required prop.

### HoloDepth

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `snapshots` * | `readonly HoloDepthSnapshot[]` | — | L2 snapshots, oldest first. |
| `levels` * | `number` | — | Levels drawn on each side (capped at 50). |
| `walls` | `readonly HoloDepthWall[]` | `NO_WALLS` | Levels to highlight as translucent prisms; the first one with a label gets a callout. |
| `feed` | `readonly (readonly [string, string])[]` | — | Rows for the far card (e.g. |
| `symbol` | `string` | — | Instrument shown in the book card title. |
| `labels` * | `HoloDepthLabels` | — | Every visible string (title, HUD readouts, empty state); required, the package carries no language. |
| `tone` | `HoloDepthTone` | `'cyan'` | Colour scheme. |
| `backdrop` | `'lab' \| 'space'` | — | Backdrop behind the projector: a lab floor, or deep space with a planet limb. |
| `formatPrice` | `(value: number) => string` | `defaultPrice` | Price formatter for the HUD and the LAST callout. |
| `formatSize` | `(value: number) => string` | `defaultSize` | Size formatter for the HUD. |
| `className` | `string` | — | Extra classes for the root. |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { HoloDepth, type HoloDepthLabels, type HoloDepthSnapshot } from '@katana-ui/react'

// Three made-up moments, oldest first; sizes are per level, not cumulative.
const snapshots: HoloDepthSnapshot[] = [
  { mid: 403.18, bid: [120, 90, 160, 80], ask: [110, 140, 70, 90] },
  { mid: 403.21, bid: [130, 100, 150, 90], ask: [100, 150, 260, 80] },
  { mid: 403.24, bid: [110, 120, 140, 70], ask: [90, 160, 310, 100] },
]

// Every visible string comes from you; the package ships no language.
export const HOLO_DEPTH_LABELS: HoloDepthLabels = {
  title: 'HOLO · DEPTH',
  simBadge: 'SIM',
  note: 'NOT MARKET DATA',
  feed: 'FEED',
  book: 'BOOK',
  bidSize: 'BID SIZE',
  askSize: 'ASK SIZE',
  imbalance: 'IMBALANCE',
  mid: 'MID',
  depth: 'DEPTH',
  levels: 'LEVELS',
  snapshots: 'SNAPSHOTS',
  wall: 'WALL',
  tape: 'TAPE',
  last: 'LAST',
  empty: 'No snapshots to draw.',
}

export function HoloDepthUsage() {
  return (
    <div style={{ width: '100%', maxWidth: 640 }}>
      <HoloDepth
        snapshots={snapshots}
        levels={4}
        walls={[{ side: 'ask', level: 3, label: 'ASK WALL · L3' }]}
        symbol="600519.XSHG"
        labels={HOLO_DEPTH_LABELS}
        feed={[['SOURCE', 'SIMULATED']]}
      />
    </div>
  )
}
```

## States

- 有数据：每个时刻一条帘线（新的在前、更亮，每 5 条加亮一次），每档一条沿时间的肋线，地面一条中间价线；walls 里的档位画成半透明棱柱墙。
- 数据更新：只在快照、档位、相机或容器尺寸变了时重算路径；尺寸跟随容器（ResizeObserver），默认宽 100%、16:9。
- 指针在台面上：相机跟手转、HUD 反向平移；指针离开回到正中（同一条 settle 弹簧）。触屏不跟。
- 减少动态效果（data-motion=reduce，或 system 且系统要求减少）：视差不跟、直接回正中；扫光、闪烁、底座旋转的幅度乘 --k-motion 归零，画面静止。
- 空态：快照为空、只有 1 个有效时刻、档位为 0 时，台面照画、正中显示 labels.empty；mid 不是有限数的快照整个丢掉，量里的 NaN、负数按 0。
- HUD：远层（深度 0.35，淡）右上一张 feed 卡（给了 feed 才出）；中层（0.7）左上盘口卡、右下深度卡；近层（1，虚焦）左下最近几刻的中间价。
- 窄容器（≤ 560px）：只留左上的盘口读数卡。

## Don't

- 不要放进盯盘界面：线框、发光与循环动效会抢走看盘的注意力，读数也不是精确的盘口（用 OrderBook、DepthChart）。
- 不要在一页放好几个同时在动：每个都有两层全屏高斯模糊的发光层，指针一动就要重算。
- 模拟数据要写 simBadge 与 note（SIM · NOT MARKET DATA），真实数据不写。

## Composition

```
HoloDepth（section，读屏名 = labels.title）
  svg（aria-hidden：网格、光锥、发光三层 use、色差残影、刻度字、LAST 与墙的引线、粒子）
  div（扫描线）
  div（扫光）
  div（标题与 SIM 说明）
  HUD × 4（远：feed 卡，可选；中：盘口卡、深度卡；近：最近几刻，虚焦）
  p（空态，role=status）
```
