# DotField

一个引擎画所有点阵动效：25 个图案（加载、雷达、蛇形、均衡器、心电、进度、完成 / 出错、站牌文字、生命游戏……）× 7 种布局 × 8 种点形，常用搭配收成 14 个按工作台状态起名的预设（connecting、syncing、thinking、streaming、live、progress、done、error、departures……）。全页共用一个动画循环，不在视口里的不画；点按设备像素取整，方点边缘不糊。思路学自 Dots Engine（dotsengine.dev），实现原创。

## Provide

`*` marks a required prop.

### DotField

画在 canvas 上；给了 value 是 role=progressbar（读百分比），否则 role=status 读 label。颜色取 tone 或 color，跟主题走。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `preset` | `DotFieldPreset` | — | A ready-made combination named after a workbench state (loading, connecting, syncing, thinking, streaming, live, progress, done, error, departures…); explicit props override it. |
| `pattern` | `DotPattern` | — | What lights up over time. |
| `layout` | `DotLayout` | — | How the cells are arranged. |
| `shape` | `DotShape` | — | What each dot looks like; square is the system's dot-matrix signature. |
| `cols` | `number` | — | Columns of the lattice. |
| `rows` | `number` | — | Rows of the lattice. |
| `pitch` | `number` | `DOT_PITCH` | Distance between dot centers in CSS px (default 6). |
| `size` | `number` | `DOT_SIZE` | Dot edge in CSS px (default 4). |
| `value` | `number` | — | Progress from 0 to 1 for fill / progress; when given the field is a progressbar. |
| `level` | `number` | — | Input level from 0 to 1 for equalizer / pulse. |
| `text` | `string` | — | Text for the text pattern (5×7 glyphs; scrolls when it does not fit). |
| `speed` | `number` | — | Speed multiplier (default 1). |
| `tone` | `DotTone` | — | Semantic color; ignored when color is given. |
| `color` | `string` | — | Any CSS color or var(token). |
| `ghost` | `number` | `0.12` | Opacity of unlit dots, 0 hides them (default 0.12). |
| `render` | `'alpha' \| 'size'` | `'alpha'` | Map brightness to opacity (alpha) or to dot size (size). |
| `seed` | `number` | `1` | Seed for the random patterns (rain, sparkle, life…). |
| `paused` | `boolean` | `false` | Freeze the current frame. |
| `label` * | `string` | — | Accessible name (required). |
| `className` | `string` | — | Extra class name on the root. |

### DOT_FIELD_PRESETS

常量：14 个预设（图案、布局、点形、列行、语义色）；显式属性盖掉预设里的同名项。

### DOT_PATTERN_NAMES / DOT_FIELD_PRESET_NAMES / DOT_LAYOUTS / DOT_SHAPES / DOT_TONE_COLOR

常量：图案、预设、布局、点形的名字表，语义色到 token 的对照；做选择器、文档时用。

### buildLattice / sampleField

纯函数：排格子、逐格取亮度；要在别的画布（白板、图表角标）上画同样的点阵时用。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { DotField } from '@katana-ui/react'

export function DotFieldUsage() {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <DotField preset="connecting" label="Connecting to exchange" />
      <DotField preset="thinking" label="Agent is thinking" />
      <DotField preset="streaming" label="Receiving quotes" />
      <DotField preset="progress" value={0.62} label="Backfilling history" />
      <DotField preset="done" label="Synced" />
    </div>
  )
}
```

## States

- 默认 4px 方点、6px 点距（点阵签名）；不亮的点留 12% 不透明度，像熄灭的 LED（ghost=0 不画）。
- 换图案时两层交叉淡化约 0.35 秒，不跳。
- prefers-reduced-motion：每个图案停在最能读出意思的一帧；进度、电平、文字照常跟着变。
- paused：停在当前一帧。
- 文字放得下就居中不动，放不下从右往左滚（每秒 8 格）。
- done 画勾后停住；error 画叉、左右抖约 0.4 秒后停住。

## Don't

- 数字、行情、表格里的读数不用它装饰：它只表达「在等、在连、在流、做完了、出错了」这类状态。
- 有真实进度才给 value；没有就别假装（不给 value 的 fill 是循环）。
- 一屏里同时在动的不超过五六个：多了抢注意。
- 不要改点边与点距的默认值来「放大」：要大就加列行，4 / 6 是点阵签名。

## Composition

```
DotField
  span（role=status 或 progressbar）
    canvas（全页共用的 requestAnimationFrame 循环）
```
