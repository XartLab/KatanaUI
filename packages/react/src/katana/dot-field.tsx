// SPDX-License-Identifier: MIT
// 点阵场 DotField（2026-12-04）：一个引擎画所有点阵动效——加载、连接、同步、Agent 在想、行情在流、实时心跳、进度、完成 / 出错、站牌文字、生命游戏。
// 图案 × 布局 × 点形自由组合，常用的搭配收成预设（按工作台里的状态起名）。纯数学在 dot-field-model.ts。
// 思路学自 Dots Engine（dotsengine.dev，2026-12-04 读首页与 registry 目录：一个引擎、JSON 预设、多种格子与点形、几种渲染器），实现为本仓库原创，未读未抄其代码。
// 画法沿用 MatrixOrb 的做法：canvas、跟 devicePixelRatio 重建缓冲、颜色从元素的 color 读（跟主题走）。本件多做的：
// ① 全页所有 DotField 共用一个 requestAnimationFrame（一屏几十个也只有一个循环），不在视口里的不画；
// ② 点按设备像素取整画，方点边缘是整像素、不糊（用户 2026-11-17 提的字与屏幕像素对齐，同一个要求）；
// ③ 换图案时两层按权重交叉淡化约 0.35 秒，不跳；④ prefers-reduced-motion 时只画该图案最能读出意思的一帧（DOT_PATTERNS 的 still），进度照常跟 value 变；
// ⑤ 给了 value 就是 progressbar（读屏读百分比），否则 role=status 读 label。
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { cn } from '../lib/cn.ts'
import { DOT_PITCH, DOT_SIZE } from './dot-matrix.tsx'
import {
  buildLattice,
  DOT_FIELD_PRESETS,
  DOT_TONE_COLOR,
  patternStill,
  sampleField,
  type DotFieldPreset,
  type DotLattice,
  type DotLayout,
  type DotPattern,
  type DotShape,
  type DotTone,
  type FieldInput,
  type PatternRuntime,
} from './dot-field-model.ts'

/** 换图案时交叉淡化的时长（秒）。 */
const CROSSFADE = 0.35
/** 每隔几帧重读一次颜色：主题切换后最多约 0.25 秒跟上，又不必每帧 getComputedStyle。 */
const COLOR_EVERY = 15

// —— 全页共用的帧时钟 ——
type FrameFn = (now: number) => void
const subscribers = new Set<FrameFn>()
let raf = 0
const loop = (now: number) => {
  for (const fn of subscribers) fn(now)
  raf = subscribers.size > 0 ? requestAnimationFrame(loop) : 0
}
function subscribeFrame(fn: FrameFn) {
  subscribers.add(fn)
  if (!raf) raf = requestAnimationFrame(loop)
  return () => {
    subscribers.delete(fn)
    if (subscribers.size === 0 && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
}

const subscribeResize = (onChange: () => void) => {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}
const readRatio = () => Math.min(window.devicePixelRatio || 1, 4)

const REDUCED = '(prefers-reduced-motion: reduce)'
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia?.(REDUCED)
  query?.addEventListener('change', onChange)
  return () => query?.removeEventListener('change', onChange)
}
const readReduced = () => window.matchMedia?.(REDUCED).matches ?? false

export type DotFieldProps = {
  /**
   * A ready-made combination named after a workbench state (loading, connecting, syncing, thinking, streaming, live, progress, done, error, departures…); explicit props override it.
   * 预设：按工作台里的状态起名；显式传的 pattern、layout 等盖掉预设里的同名项。
   */
  preset?: DotFieldPreset
  /** What lights up over time. 图案（25 个，见 DOT_PATTERN_NAMES）。 */
  pattern?: DotPattern
  /** How the cells are arranged. 格子排成什么形状。 */
  layout?: DotLayout
  /** What each dot looks like; square is the system's dot-matrix signature. 点形，默认方点（点阵签名）。 */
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
  /** Opacity of unlit dots, 0 hides them (default 0.12). 不亮的点的不透明度，0 就不画（默认 0.12，像熄灭的 LED）。 */
  ghost?: number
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
}

type Layer = { pattern: DotPattern; start: number; run: PatternRuntime; values: Float32Array<ArrayBuffer> }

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
  ghost = 0.12,
  render = 'alpha',
  seed = 1,
  paused = false,
  label,
  className,
}: DotFieldProps) {
  const base = DOT_FIELD_PRESETS[preset ?? 'loading']
  const cfg = {
    pattern: pattern ?? base.pattern,
    layout: layout ?? base.layout,
    shape: shape ?? base.shape,
    cols: cols ?? base.cols,
    rows: rows ?? base.rows,
    tone: tone ?? (preset ? base.tone : 'accent'),
    speed: speed ?? base.speed,
  }
  const lattice = useMemo(
    () => buildLattice(cfg.layout, cfg.cols, cfg.rows, pitch),
    [cfg.layout, cfg.cols, cfg.rows, pitch],
  )
  const ratio = useSyncExternalStore(subscribeResize, readRatio, () => 1)
  const reduced = useSyncExternalStore(subscribeReduced, readReduced, () => false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const input = useRef<FieldInput>({ seed })
  const live = useRef({ shape: cfg.shape, ghost, render, size, speed: cfg.speed })
  const clock = useRef(0)
  const layers = useRef<Layer[]>([])
  const draw = useRef<() => void>(() => {})

  // 循环自己读最新的输入与外观：这些变了只改引用，不重启循环（effect 按声明顺序跑，先于下面的画）。
  useEffect(() => {
    input.current = { value, level, text, seed }
    live.current = { shape: cfg.shape, ghost, render, size, speed: cfg.speed }
  })

  // 换图案：新层从 0 开始，旧层在交叉淡化里退场；减少动态时直接换。
  useEffect(() => {
    const top = layers.current.at(-1)
    if (top?.pattern === cfg.pattern) return
    const next: Layer = { pattern: cfg.pattern, start: clock.current, run: {}, values: new Float32Array(0) }
    layers.current = reduced || !top ? [next] : [...layers.current.slice(-1), next]
  }, [cfg.pattern, reduced])

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const bufferW = Math.round(lattice.width * ratio)
    const bufferH = Math.round(lattice.height * ratio)
    el.width = bufferW
    el.height = bufferH
    let ink = getComputedStyle(el).color
    let frames = 0
    let visible = true
    let last = performance.now()

    const paint = (frozen: boolean) => {
      if (frames++ % COLOR_EVERY === 0) ink = getComputedStyle(el).color
      const stack = layers.current
      const now = clock.current
      for (const layer of stack) {
        if (layer.values.length !== lattice.cells.length) layer.values = new Float32Array(lattice.cells.length)
        const t = frozen ? patternStill(layer.pattern) : now - layer.start
        sampleField(layer.pattern, lattice, t, input.current, layer.run, layer.values)
      }
      // 交叉淡化：最上层的权重从 0 到 1，下面那层相应退场；淡完把旧层丢掉。
      const mix = stack.length > 1 && !frozen ? Math.min(1, (now - stack[stack.length - 1].start) / CROSSFADE) : 1
      if (mix >= 1 && stack.length > 1) layers.current = stack.slice(-1)
      paintLattice(ctx, lattice, ratio, ink, live.current, (i) =>
        stack.length > 1
          ? stack[0].values[i] * (1 - mix) + stack[stack.length - 1].values[i] * mix
          : stack[0].values[i],
      )
    }
    const frozen = reduced || paused
    draw.current = () => paint(reduced)
    paint(reduced)
    if (frozen) return

    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver((entries) => {
            visible = entries.some((entry) => entry.isIntersecting)
          })
    observer?.observe(el)
    const unsubscribe = subscribeFrame((now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      // 不在视口里不推进也不画；回来时从停下的地方接着走，不跳。
      if (!visible) return
      clock.current += dt * live.current.speed
      paint(false)
    })
    return () => {
      unsubscribe()
      observer?.disconnect()
    }
  }, [lattice, ratio, reduced, paused])

  // 停着（减少动态或 paused）时，输入与外观变了也要重画一帧。
  useEffect(() => {
    if (reduced || paused) draw.current()
  }, [reduced, paused, value, level, text, seed, cfg.pattern, cfg.shape, ghost, render, size])

  const progress = value !== undefined && Number.isFinite(value)
  const percent = progress ? Math.round(Math.min(1, Math.max(0, value)) * 100) : undefined
  return (
    <span
      role={progress ? 'progressbar' : 'status'}
      aria-label={label}
      aria-valuemin={progress ? 0 : undefined}
      aria-valuemax={progress ? 100 : undefined}
      aria-valuenow={percent}
      data-slot="dot-field"
      data-pattern={cfg.pattern}
      data-layout={cfg.layout}
      className={cn('inline-block flex-none align-middle leading-none', className)}
      style={{ color: color ?? DOT_TONE_COLOR[cfg.tone] }}
    >
      <canvas ref={canvas} aria-hidden className="block" style={{ width: lattice.width, height: lattice.height }} />
    </span>
  )
}

type Look = { shape: DotShape; ghost: number; render: 'alpha' | 'size'; size: number }

/** 画一帧：每个点按设备像素取整，方点边缘落在整像素上。 */
function paintLattice(
  ctx: CanvasRenderingContext2D,
  lattice: DotLattice,
  ratio: number,
  ink: string,
  look: Look,
  valueAt: (index: number) => number,
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.fillStyle = ink
  ctx.strokeStyle = ink
  const full = Math.max(1, Math.round(look.size * ratio))
  const ghost = Math.min(1, Math.max(0, look.ghost))
  for (let i = 0; i < lattice.cells.length; i++) {
    const cell = lattice.cells[i]
    const v = valueAt(i)
    const cx = cell.x * ratio
    const cy = cell.y * ratio
    if (look.render === 'size') {
      if (ghost > 0) {
        ctx.globalAlpha = ghost
        drawDot(ctx, look.shape, cx, cy, full)
      }
      const side = Math.round(full * v)
      // 不足一个设备像素的点不画：会变成一层雾。
      if (side < 1) continue
      ctx.globalAlpha = 1
      drawDot(ctx, look.shape, cx, cy, side)
    } else {
      const alpha = ghost + (1 - ghost) * v
      if (alpha < 0.02) continue
      ctx.globalAlpha = alpha
      drawDot(ctx, look.shape, cx, cy, full)
    }
  }
  ctx.globalAlpha = 1
}

function drawDot(ctx: CanvasRenderingContext2D, shape: DotShape, cx: number, cy: number, side: number) {
  const x0 = Math.round(cx - side / 2)
  const y0 = Math.round(cy - side / 2)
  const thin = Math.max(1, Math.round(side / 3))
  switch (shape) {
    case 'square':
      ctx.fillRect(x0, y0, side, side)
      return
    case 'round':
      ctx.beginPath()
      ctx.arc(x0 + side / 2, y0 + side / 2, side / 2, 0, Math.PI * 2)
      ctx.fill()
      return
    case 'diamond':
      ctx.beginPath()
      ctx.moveTo(x0 + side / 2, y0)
      ctx.lineTo(x0 + side, y0 + side / 2)
      ctx.lineTo(x0 + side / 2, y0 + side)
      ctx.lineTo(x0, y0 + side / 2)
      ctx.closePath()
      ctx.fill()
      return
    case 'plus': {
      const offset = Math.round((side - thin) / 2)
      ctx.fillRect(x0, y0 + offset, side, thin)
      ctx.fillRect(x0 + offset, y0, thin, side)
      return
    }
    case 'cross':
      ctx.lineWidth = thin
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.lineTo(x0 + side, y0 + side)
      ctx.moveTo(x0 + side, y0)
      ctx.lineTo(x0, y0 + side)
      ctx.stroke()
      return
    case 'ring': {
      const line = Math.max(1, Math.round(side / 4))
      ctx.fillRect(x0, y0, side, line)
      ctx.fillRect(x0, y0 + side - line, side, line)
      ctx.fillRect(x0, y0 + line, line, side - 2 * line)
      ctx.fillRect(x0 + side - line, y0 + line, line, side - 2 * line)
      return
    }
    case 'tick':
      ctx.fillRect(x0 + Math.round((side - thin) / 2), y0, thin, side)
      return
    case 'dash':
      ctx.fillRect(x0, y0 + Math.round((side - thin) / 2), side, thin)
      return
  }
}
