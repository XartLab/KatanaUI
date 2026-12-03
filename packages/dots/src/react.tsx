// SPDX-License-Identifier: MIT
// React 的点阵场 DotField：createDotField 的一层壳。给了 value 是 progressbar（读屏读百分比），否则 role=status 读 label。
// 思路学自 Dots Engine（dotsengine.dev，2026-12-04 读公开页面：一个引擎、JSON 预设、多种格子与点形），实现为本仓库原创，未读未抄其代码。
import { useEffect, useRef, type CSSProperties } from 'react'
import { createDotField, type DotFieldController } from './controller.ts'
import {
  DOT_FIELD_PRESETS,
  DOT_PITCH,
  DOT_SIZE,
  DOT_TONE_COLOR,
  type DotFieldPreset,
  type DotLayout,
  type DotShape,
  type DotTone,
  type PatternSource,
} from './model.ts'

export type DotFieldProps = {
  /**
   * A ready-made combination named after a workbench state (loading, connecting, syncing, thinking, streaming, live, progress, done, error, departures…); explicit props override it.
   * 预设：按工作台里的状态起名；显式传的 pattern、layout 等盖掉预设里的同名项。
   */
  preset?: DotFieldPreset
  /** What lights up over time: a built-in name or a pattern made with definePattern. 图案：内置的名字，或 definePattern 写的（定义在组件外，别每次渲染新建）。 */
  pattern?: PatternSource
  /** How the cells are arranged. 格子排成什么形状。 */
  layout?: DotLayout
  /** What each dot looks like; square is the dot-matrix signature. 点形，默认方点。 */
  shape?: DotShape
  /** Columns of the lattice. 列数。 */
  cols?: number
  /** Rows of the lattice. 行数。 */
  rows?: number
  /** Distance between dot centers in CSS px (default 6). 点距，默认 6。 */
  pitch?: number
  /** Dot edge in CSS px (default 4). 点边，默认 4。 */
  size?: number
  /** Progress from 0 to 1 for fill / progress; when given the field is a progressbar. 进度 0 到 1；给了就是 progressbar。 */
  value?: number
  /** Input level from 0 to 1 for equalizer / pulse. 电平 0 到 1。 */
  level?: number
  /** Text for the text pattern (5×7 glyphs; scrolls when it does not fit). text 图案的文字，放不下就滚。 */
  text?: string
  /** Speed multiplier (default 1). 速度倍率。 */
  speed?: number
  /** Semantic color; ignored when color is given. 语义色，传了 color 就不用它。 */
  tone?: DotTone
  /** Any CSS color or var(token). 任意 CSS 颜色或 var(token)。 */
  color?: string
  /** Two or more colors picked by brightness, low to high. 两个以上颜色，按亮度从低到高取色。 */
  palette?: readonly string[]
  /** Opacity of unlit dots, 0 hides them (default 0.12). 不亮的点的不透明度，0 就不画。 */
  ghost?: number
  /** Glow around bright dots from 0 to 1 (default 0). 亮点的辉光 0 到 1。 */
  glow?: number
  /** Map brightness to opacity (alpha) or to dot size (size). 亮度映射到不透明度还是点的大小。 */
  render?: 'alpha' | 'size'
  /** Seed for the random patterns (rain, sparkle, life…). 随机图案的种子，同种子同画面。 */
  seed?: number
  /** Freeze the current frame. 停在当前一帧。 */
  paused?: boolean
  /** Accessible name (required). 读屏名（必填）。 */
  label: string
  /** Extra class name on the root. */
  className?: string
  /** Extra style on the root. */
  style?: CSSProperties
}

export function DotField({
  preset,
  pattern,
  layout,
  shape,
  cols,
  rows,
  pitch = DOT_PITCH,
  size = DOT_SIZE,
  value,
  level,
  text,
  speed,
  tone,
  color,
  palette,
  ghost = 0.12,
  glow = 0,
  render = 'alpha',
  seed = 1,
  paused = false,
  label,
  className,
  style,
}: DotFieldProps) {
  const base = DOT_FIELD_PRESETS[preset ?? 'loading']
  const options = {
    pattern: pattern ?? base.pattern,
    layout: layout ?? base.layout,
    shape: shape ?? base.shape,
    cols: cols ?? base.cols,
    rows: rows ?? base.rows,
    pitch,
    size,
    value,
    level,
    text,
    speed: speed ?? base.speed,
    palette,
    ghost,
    glow,
    render,
    seed,
    paused,
  }
  const resolvedTone = tone ?? (preset ? base.tone : 'accent')
  const canvas = useRef<HTMLCanvasElement>(null)
  const controller = useRef<DotFieldController | null>(null)
  const latest = useRef(options)

  // 每次渲染把最新设定交给控制器；它只处理变了的部分。
  useEffect(() => {
    latest.current = options
    controller.current?.update(options)
  })
  useEffect(() => {
    if (!canvas.current) return
    controller.current = createDotField(canvas.current, latest.current)
    return () => {
      controller.current?.destroy()
      controller.current = null
    }
  }, [])

  const progress = value !== undefined && Number.isFinite(value)
  const percent = progress ? Math.round(Math.min(1, Math.max(0, value)) * 100) : undefined
  const width = Math.max(1, Math.round(options.cols)) * pitch
  return (
    <span
      role={progress ? 'progressbar' : 'status'}
      aria-label={label}
      aria-valuemin={progress ? 0 : undefined}
      aria-valuemax={progress ? 100 : undefined}
      aria-valuenow={percent}
      data-slot="dot-field"
      data-pattern={typeof options.pattern === 'string' ? options.pattern : 'custom'}
      data-layout={options.layout}
      className={className}
      style={{
        display: 'inline-block',
        flex: 'none',
        verticalAlign: 'middle',
        lineHeight: 0,
        color: color ?? DOT_TONE_COLOR[resolvedTone],
        ...style,
      }}
    >
      {/* 首帧前先占位：宽度按列数估（hex 以控制器排出来的为准）。 */}
      <canvas ref={canvas} aria-hidden style={{ display: 'block', width }} />
    </span>
  )
}
