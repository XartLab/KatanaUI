// SPDX-License-Identifier: MIT
// React 的点阵场 DotField：createDotField 的一层壳。给了 value 是 progressbar（读屏读百分比），否则 role=status 读 label。
// 思路学自 Dots Engine（dotsengine.dev，2026-12-04 读公开页面：一个引擎、JSON 预设、多种格子与点形），实现为本仓库原创，未读未抄其代码。
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { DOT_AGENT_STATES, type DotAgentStatus } from './agent.ts'
import { createDotField, type DotFieldController } from './controller.ts'
import { DOT_LOOKS, type DotLookName, type DotLookSpec } from './looks.ts'
import {
  DOT_FIELD_PRESETS,
  DOT_PITCH,
  DOT_SIZE,
  DOT_TONE_COLOR,
  type DotFieldPreset,
  type DotLayout,
  type DotMorph,
  type DotStatusItem,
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
  /**
   * A display style (signature, led-red, vfd, nixie, lcd, crt, neon…): dot shape, glow, plate and effects in one name; explicit props override it.
   * 外观：一种显示器风格（点形、辉光、底板、扫描线、闪烁打包），显式属性盖掉同名项。
   */
  look?: DotLookName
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
  /**
   * Fit the field to this height in CSS px (the pitch becomes height ÷ rows); for icons inside buttons, pills and rows.
   * 按高度摆放：点距 = 高度 ÷ 行数，按钮、胶囊、列表行里当图标用。给了就不看 pitch。
   */
  height?: number
  /** Dot edge in CSS px (default 4). 点边，默认 4。 */
  size?: number
  /** Progress from 0 to 1 for fill / progress; when given the field is a progressbar. 进度 0 到 1；给了就是 progressbar。 */
  value?: number
  /** Input level from 0 to 1 for equalizer / pulse. 电平 0 到 1。 */
  level?: number
  /** Text for the text pattern (5×7 glyphs; scrolls when it does not fit). text 图案的文字，放不下就滚。 */
  text?: string
  /** Series for bars / line, or a 2-D grid for matrix. bars、line 的序列，或 matrix 的二维格子。 */
  data?: readonly number[] | readonly (readonly number[])[]
  /** Value range [low, high] for data; defaults to the data's own (including 0). data 的取值范围。 */
  range?: readonly [number, number]
  /** One status per cell for the wall pattern. wall 图案每格的状态。 */
  items?: readonly DotStatusItem[]
  /** Colors picked by hue (up / down, statuses); defaults come from the pattern. 按 hue 取的颜色，默认用图案自带的。 */
  colors?: readonly string[]
  /** Ripples under the pointer on hover and press. 指针悬停、按下时起波纹。 */
  interactive?: boolean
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
  /** How cells move to a new pattern: wave (default), implode, sweep, dissolve, flow or none. 换场方式。 */
  morph?: DotMorph
  /** false fades every dot to dark (an exit); keep it mounted ~0.56s before unmounting. false 时退成全暗，退场后再卸载。 */
  active?: boolean
  /** Morph in from dark the first time it is on screen. 第一次出现时从全暗进场。 */
  enter?: boolean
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
  look,
  pitch: pitchProp = DOT_PITCH,
  height,
  size,
  value,
  level,
  text,
  data,
  range,
  items,
  colors,
  interactive = false,
  speed,
  tone,
  color,
  palette,
  ghost,
  glow,
  render,
  seed = 1,
  paused = false,
  morph,
  active,
  enter,
  label,
  className,
  style,
}: DotFieldProps) {
  const base = DOT_FIELD_PRESETS[preset ?? 'loading']
  const skin: DotLookSpec | undefined = look ? DOT_LOOKS[look] : undefined
  const rowCount = Math.max(1, Math.round(rows ?? base.rows))
  const pitch = height ? height / rowCount : pitchProp
  const options = {
    pattern: pattern ?? base.pattern,
    layout: layout ?? base.layout,
    shape: shape ?? skin?.shape ?? base.shape,
    cols: cols ?? base.cols,
    rows: rows ?? base.rows,
    pitch,
    size:
      size ??
      (skin
        ? Math.max(1, Math.round(pitch * skin.fill))
        : height
          ? Math.max(1, Math.round((pitch * 2) / 3))
          : DOT_SIZE),
    value,
    level,
    text,
    data,
    range,
    items,
    colors,
    interactive,
    speed: speed ?? base.speed,
    palette: palette ?? skin?.palette,
    ghost: ghost ?? skin?.ghost ?? 0.12,
    glow: glow ?? skin?.glow ?? 0,
    render: render ?? skin?.render ?? 'alpha',
    scanlines: skin?.scanlines,
    flicker: skin?.flicker,
    core: skin?.core,
    morph,
    active,
    enter,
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
      data-look={look}
      className={className}
      style={{
        display: 'inline-block',
        flex: 'none',
        verticalAlign: 'middle',
        lineHeight: 0,
        color: color ?? (tone || !skin?.color ? DOT_TONE_COLOR[resolvedTone] : skin.color),
        ...(skin?.plate
          ? {
              background: skin.plate.background,
              padding: skin.plate.padding,
              borderRadius: skin.plate.radius,
              border: skin.plate.border,
              boxShadow: skin.plate.shadow,
            }
          : null),
        ...style,
      }}
    >
      {/* 首帧前先占位：宽度按列数估（hex 以控制器排出来的为准）。 */}
      <canvas ref={canvas} aria-hidden style={{ display: 'block', width }} />
    </span>
  )
}

/** 编排的一步：DotField 的属性（不含 label 也行）加这一步停多久（毫秒）。 */
export type DotStep = Omit<Partial<DotFieldProps>, 'label'> & { duration: number; label?: string }

/**
 * 把几个状态排成时间线，按 duration 自动往下走（默认循环）。返回当前这一步与序号，展开给 DotField 就行；
 * 同一个盘只换图案，引擎按 morph 换场。
 */
export function useDotSequence(
  steps: readonly DotStep[],
  { loop = true, playing = true }: { loop?: boolean; playing?: boolean } = {},
): { step: DotStep; index: number } {
  const [index, setIndex] = useState(0)
  const count = steps.length
  const duration = steps[Math.min(index, count - 1)]?.duration ?? 0
  useEffect(() => {
    if (!playing || count < 2 || (!loop && index >= count - 1)) return
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), Math.max(16, duration))
    return () => clearTimeout(id)
  }, [index, count, duration, loop, playing])
  const safe = Math.min(index, Math.max(count - 1, 0))
  return { step: steps[safe] ?? { duration: 0 }, index: safe }
}

/** 计划里一步的状态。 */
export type DotAgentStep = 'done' | 'active' | 'pending' | 'failed'

export type DotAgentProps = {
  /** What the agent is doing (14 states). Agent 在做什么（14 种）。 */
  status: DotAgentStatus
  /** Visible text and accessible name, e.g. "Thinking". 显示的文字，也是读屏名。 */
  label: string
  /** Second line or trailing detail, e.g. "3 files". 补充说明，比如「3 个文件」。 */
  detail?: string
  /** Elapsed time, already formatted by the caller. 已用时，调用方格式化好。 */
  elapsed?: string
  /** Steps of the plan, shown as a row of dots (card only). 计划里每一步的状态，卡片下面一排点。 */
  steps?: readonly DotAgentStep[]
  /** icon: the dots only; pill: dots + text in a capsule; card: a larger panel. 图标、胶囊、卡片三种摆法。 */
  variant?: 'icon' | 'pill' | 'card'
  /** Display style. 外观。 */
  look?: DotLookName
  /** Input level from 0 to 1 while listening. 聆听时的电平。 */
  level?: number
  /** Seed for the thinking pattern; give each agent its own. 思考图案的种子，每个 Agent 给不同的，火花的走法就不同。 */
  seed?: number
  className?: string
  style?: CSSProperties
}

const STEP_STATUS = { done: 'ok', active: 'info', pending: 'idle', failed: 'danger' } as const

/**
 * Agent 状态：一个 status 换一种图案与语义色，同一个盘按 morph 换场。
 * 图标（只有点）、胶囊（点 + 文字）、卡片（大一点的盘 + 文字 + 计划步骤）三种摆法。文字由调用方给。
 */
export function DotAgent({
  status,
  label,
  detail,
  elapsed,
  steps,
  variant = 'pill',
  look,
  level,
  seed,
  className,
  style,
}: DotAgentProps) {
  const spec = DOT_AGENT_STATES[status]
  const tone = `var(--k-status-${spec.tone === 'accent' ? 'info' : spec.tone === 'neutral' ? 'neutral' : spec.tone}-foreground)`
  const icon = variant !== 'card'
  const field = (
    <DotField
      pattern={spec.pattern}
      layout={icon ? 'square' : 'circle'}
      cols={icon ? 7 : 13}
      rows={icon ? 7 : 13}
      height={icon ? 16 : undefined}
      size={icon ? 2 : undefined}
      tone={spec.tone}
      speed={spec.speed}
      level={level}
      seed={seed}
      look={look}
      ghost={0.18}
      label={detail ? `${label}：${detail}` : label}
    />
  )
  if (variant === 'icon')
    return (
      <span className={className} style={style}>
        {field}
      </span>
    )
  const muted: CSSProperties = { color: 'var(--k-content-tertiary-foreground, #888)' }
  const mono: CSSProperties = { fontFamily: 'var(--font-mono, ui-monospace, monospace)', fontSize: '0.92em', ...muted }
  if (variant === 'pill')
    return (
      <span
        data-slot="dot-agent"
        data-status={status}
        className={className}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '4px 12px 4px 8px',
          borderRadius: 999,
          fontSize: 13,
          lineHeight: '20px',
          background: 'var(--k-container-secondary-background, rgb(255 255 255 / 0.05))',
          border: `1px solid ${spec.attention ? tone : 'var(--k-separable-secondary-border, rgb(255 255 255 / 0.08))'}`,
          ...style,
        }}
      >
        {field}
        <span aria-hidden style={{ color: spec.attention ? tone : undefined }}>
          {label}
        </span>
        {detail ? (
          <span aria-hidden style={muted}>
            {detail}
          </span>
        ) : null}
        {elapsed ? (
          <span aria-hidden style={mono}>
            {elapsed}
          </span>
        ) : null}
      </span>
    )
  return (
    <div
      data-slot="dot-agent"
      data-status={status}
      className={className}
      style={{
        display: 'grid',
        gridTemplateColumns: 'auto 1fr',
        alignItems: 'center',
        gap: '6px 14px',
        padding: 14,
        borderRadius: 10,
        background: 'var(--k-container-secondary-background, rgb(255 255 255 / 0.05))',
        border: `1px solid ${spec.attention ? tone : 'var(--k-separable-secondary-border, rgb(255 255 255 / 0.08))'}`,
        fontSize: 13,
        ...style,
      }}
    >
      <span style={{ gridRow: 'span 3' }}>{field}</span>
      <span aria-hidden style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <strong style={{ color: spec.attention ? tone : undefined }}>{label}</strong>
        {elapsed ? <span style={mono}>{elapsed}</span> : null}
      </span>
      {detail ? (
        <span aria-hidden style={muted}>
          {detail}
        </span>
      ) : (
        <span />
      )}
      {steps && steps.length > 0 ? (
        <DotField
          pattern="wall"
          layout="bar"
          cols={steps.length}
          rows={1}
          pitch={10}
          size={6}
          ghost={0.25}
          items={steps.map((step) => ({ status: STEP_STATUS[step] }))}
          label={`${steps.filter((s) => s === 'done').length} / ${steps.length}`}
        />
      ) : (
        <span />
      )}
    </div>
  )
}
