# HudKit

从 HoloDepth 抽出来的一套 HUD 件，用来拼展示用的全息界面：HudStage 是 2.5D 视差容器，里面的 HudLayer 按「深度 × 指针偏移 × 18px」反向平移（settle 弹簧，最近一层虚焦）；HudPanel 是切角卡片（顶边强调条、可选斜切与标题），HudReadout 是标签与数值的行（等宽数字）；HudCallout 从锚点拉引线到字，把读数钉在图上；HudRings 是底座同心环与刻度；HudScan 是扫描线与扫光叠层；HudBrackets 是四角取景框，换目标时从外侧 8px 收拢（snappy，gamefeel §8）。色调 cyan / amber，颜色只读 --k-holo-*；件里不放文字，全由调用方传。展示件：首页、大屏、营销页用，不进盯盘界面。

## Provide

`*` marks a required prop.

### HudStage

其余属性透传给根元素（div 或 section）。tone 传给里面所有件（件自己给了 tone 的以自己的为准）。

### HudLayer

其余属性透传给 motion.div；平移归视差，style 里不要写 transform。

### useHudParallax

钩子：舞台上弹簧后的指针（±0.5），自己的 2.5D 效果跟它走（HoloDepth 的相机就是）。

### HudPanel

其余属性透传给外层 div。

### HudReadout

其余属性透传给 dl。

### HudCallout

其余属性透传给 svg；父元素要 position: relative。

### HudCalloutMark

svg 片段，放进你自己的 <svg>（图表、HoloDepth）。

### HudRings

其余属性透传给 svg。

### HudRingsMark

svg 片段，接受 ringsGeometry 算好的几何（可以是你自己的投影）。

### HudScan

其余属性透传给叠层 div；父元素要 position: relative。

### HudBrackets

其余属性透传给外层 span。

### 纯函数

hudOffset(depth, pointer, shift?) 某层的平移；calloutGeometry(from, text, width) 引线路径与字的落点；ringsGeometry(project, spec?) 底座环的路径；HUD_SHIFT_PX、HUD_CALLOUT、HUD_RINGS 是默认数值。

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { HudBrackets, HudCallout, HudLayer, HudPanel, HudReadout, HudRings, HudScan, HudStage } from '@katana-ui/react'

// A stage with three layers: rings far back, a readout card in the middle, a framed price up front.
// Every string comes from you; the kit ships no language. The dark deck colours read the tone's --hud-* variables.
export function HudKitUsage() {
  return (
    <HudStage
      aria-label="Order book HUD"
      as="section"
      tone="cyan"
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        maxWidth: 560,
        aspectRatio: '16 / 9',
        background: 'radial-gradient(75% 75% at 55% 62%, var(--hud-deep), var(--hud-void))',
      }}
    >
      <HudLayer depth={0.35} style={{ position: 'absolute', left: '25%', right: '25%', bottom: '6%' }}>
        <HudRings />
      </HudLayer>
      <HudLayer depth={0.7} style={{ position: 'absolute', top: '10%', left: '6%', width: 220 }}>
        <HudPanel skew={4} title="BOOK · 600519.XSHG">
          <HudReadout
            rows={[
              ['BID SIZE', '1905'],
              ['ASK SIZE', '1723'],
              ['MID', '1712.40'],
            ]}
          />
        </HudPanel>
      </HudLayer>
      <HudLayer depth={0.7} style={{ position: 'absolute', right: '8%', top: '52%' }}>
        <HudBrackets lockKey="600519.XSHG">
          <span style={{ color: 'var(--hud-ink)', font: '400 24px / 1 var(--font-mono)' }}>1712.40</span>
        </HudBrackets>
      </HudLayer>
      <HudCallout label="LAST 1712.40" x={0.5} y={0.72} units="fraction" />
      <HudScan />
    </HudStage>
  )
}
```

## States

- 静止：指针不在舞台上时每层都在原位（位移 0）。
- 指针在舞台上：每层按深度反向平移，|位移| ≤ 深度 × 18px，深度 0 不动；settle 弹簧跟手。深度 1 的层默认虚焦（55% 不透明度、2–5px 模糊），defocus 可改。
- 指针离开：同一条 settle 弹簧收回 0（约 0.8 秒）。触屏不跟；键盘没有对应操作，键盘用户看到的就是正中。
- 减少动态效果（data-motion=reduce，或 system 且系统要求减少）：视差不跟、已偏的直接回 0；扫光、闪烁、转圈停下；取景框不收拢（位移乘 --k-motion 归零）。
- HudCallout：字会伸出父元素右边就整条往左翻（字右对齐）；units="fraction" 时锚点按父元素尺寸的比例算。
- HudBrackets：第一次出现直接在位；lockKey 变了才从外侧 8px 收拢一次（--dur-snappy / --ease-snappy），锁定后静止；框自己的尺寸不变。
- HudPanel / HudReadout：标题与数值放不下省略号，字符串全文在 title 里；数值等宽数字、右对齐；rows 为空时只剩标题。
- 色调：tone=cyan（默认）或 amber，件根上写 data-tone，颜色由 --hud-* 往下继承。

## Don't

- 不要放进盯盘界面：视差、扫光、闪烁会抢走看盘的注意力；盯盘的读数用 KeyStats、OrderBook 这些。
- 一屏只放一组 HudBrackets（gamefeel §8 的预算）：几组同时收拢就没有「锁定」的意思了。
- 不要在 HudLayer 的 style 里写 transform：平移归视差，写了会被盖掉。
- 不要把要点的东西放进虚焦层（深度 1）：看不清；要放就给 defocus={false}。

## Composition

```
HudStage（div / section，data-tone）
  HudLayer depth（motion.div，只吃视差的 transform）
    HudPanel（切角卡）
      标题（h3）
      HudReadout（dl）
    HudBrackets（span）
      children
      四角括号（aria-hidden）
    HudRings（svg，aria-hidden）
  HudCallout（svg role=img，读屏名 = label）
  HudScan（div，aria-hidden）
```
