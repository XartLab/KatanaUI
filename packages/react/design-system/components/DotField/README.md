# DotField

一个引擎画所有点阵动效：29 个图案（加载、雷达、蛇形、均衡器、心电、柱状 / 走势 / 矩阵 / 状态墙这类直接喂数据的、进度、完成 / 出错、站牌文字、生命游戏……）× 7 种布局 × 8 种点形，常用搭配收成 14 个按工作台状态起名的预设（connecting、syncing、thinking、streaming、live、progress、done、error、departures……）。全页共用一个动画循环，不在视口里的不画；点按设备像素取整，方点边缘不糊。引擎拆在 @katana-ui/dots 包里，有自己的文档站与 Playground（pnpm dev:dots）；这里转出，用法不变。思路学自 Dots Engine（dotsengine.dev），实现原创。

## Provide

`*` marks a required prop.

### DotField

画在 canvas 上；给了 value 是 role=progressbar（读百分比），否则 role=status 读 label。颜色取 tone 或 color，跟主题走。

### DotAgent

Agent 状态：14 种（待命、在听、在想、规划、搜索、读、跑工具、写、等确认、排队、重试、完成、出错、取消），图标 / 胶囊 / 卡片三种摆法；等确认与出错描边换状态色。DOT_AGENT_STATES / DOT_AGENT_STATUSES 是状态到图案与语义色的对照。

### DotNumber / DotIdenticon / DotCountdown / formatTimeLeft

读数与身份：点阵数字（只有变了的位先解码再按涨跌色亮 0.6 秒）、按 id 生成的对称身份图标、倒计时环（最后一成告警色、到点打勾）；日历热力是 DotField 的 calendar 图案。

### DOT_FIELD_PRESETS

常量：14 个预设（图案、布局、点形、列行、语义色）；显式属性盖掉预设里的同名项。

### DOT_PATTERN_NAMES / DOT_FIELD_PRESET_NAMES / DOT_LAYOUTS / DOT_SHAPES / DOT_TONE_COLOR

常量：图案、预设、布局、点形的名字表，语义色到 token 的对照；做选择器、文档时用。DOT_LOOKS / DOT_LOOK_NAMES 是 15 种外观（look 属性），DOT_MORPHS 是 6 种换场方式（morph 属性）。

### buildLattice / sampleField

纯函数：排格子、逐格取亮度；要在别的画布（白板、图表角标）上画同样的点阵时用。

### createDotField / definePattern / toPresetJson / fromPresetJson / useDotSequence / imageToGrid / ditherGrid / pixelsToGray / resampleSeries

引擎在 @katana-ui/dots（有自己的文档站与 Playground）：不依赖 React 的 canvas 控制器、自己写图案、预设存成 JSON 与读回、编排时间线、图片转点阵（含抖动）、序列重采样。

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
- 换图案时按 morph 换场 0.56 秒：wave（默认，从中间往外）、implode、sweep、dissolve、flow、none；enter 进场、active=false 退成全暗。
- 减少动态效果（MotionPreference 开到 reduce 或 system）：每个图案停在最能读出意思的一帧；进度、电平、文字照常跟着变。
- paused：停在当前一帧。
- 文字放得下就居中不动，放不下从右往左滚（每秒 8 格）。
- done 画勾后停住；error 画叉、左右抖约 0.4 秒后停住。

## Don't

- 数字、行情、表格里的读数不用它装饰：它只表达「在等、在连、在流、做完了、出错了」这类状态。
- 工作台里不换 look（默认 signature，跟主题走、不带底板）；LED、VFD、辉光管、CRT 这些外观留给待机页、晨报、营销页与文档插图。
- 有真实进度才给 value；没有就别假装（不给 value 的 fill 是循环）。
- 一屏里同时在动的不超过五六个：多了抢注意。
- 不要改点边与点距的默认值来「放大」：要大就加列行，4 / 6 是点阵签名。

## Composition

```
DotField
  span（role=status 或 progressbar）
    canvas（全页共用的 requestAnimationFrame 循环）
```
