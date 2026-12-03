// SPDX-License-Identifier: MIT
// 不依赖框架的点阵场控制器：给一个 <canvas>，它自己管缓冲大小（跟 devicePixelRatio）、动画（挂在共用帧时钟上）、
// 不在视口时停画、换图案的交叉淡化、prefers-reduced-motion 的静帧。React 的 DotField 只是它的一层壳；Vue、纯 JS 直接用它。
import { subscribeFrame } from './clock.ts'
import {
  buildLattice,
  hash01,
  DOT_PITCH,
  DOT_SIZE,
  patternColors,
  patternStill,
  sampleField,
  type DotStatusItem,
  type DotLattice,
  type DotLayout,
  type DotShape,
  type FieldInput,
  type PatternRuntime,
  type PatternSource,
} from './model.ts'
import { paintLattice } from './paint.ts'

/** 换图案时交叉淡化的时长（秒）。 */
export const CROSSFADE_SECONDS = 0.35
/** 每隔几帧重读一次颜色：主题切换后最多约 0.25 秒跟上，又不必每帧 getComputedStyle。 */
const COLOR_EVERY = 15

export type DotFieldOptions = {
  pattern: PatternSource
  layout: DotLayout
  shape: DotShape
  cols: number
  rows: number
  /** 点距（CSS 像素），默认 6。 */
  pitch?: number
  /** 点边（CSS 像素），默认 4。 */
  size?: number
  /** 进度 0 到 1。 */
  value?: number
  /** 电平 0 到 1。 */
  level?: number
  text?: string
  /** bars、line 的序列，或 matrix 的二维格子。 */
  data?: readonly number[] | readonly (readonly number[])[]
  /** data 的取值范围。 */
  range?: readonly [number, number]
  /** wall 的状态。 */
  items?: readonly DotStatusItem[]
  /** 按 hue 取的颜色（hue 1 起）；不给用图案自带的（涨跌、状态色）。 */
  colors?: readonly string[]
  /** 指针悬停、按下时在点阵上起波纹。 */
  interactive?: boolean
  /** 扫描线 0 到 1（CRT）。 */
  scanlines?: number
  /** 闪烁 0 到 1：每格亮度随机抖动（辉光管、霓虹）。 */
  flicker?: number
  /** 速度倍率，默认 1。 */
  speed?: number
  /** 两个以上颜色：按亮度从低到高取色（CSS 颜色或 var(token)）。不给就用 canvas 的 color。 */
  palette?: readonly string[]
  /** 不亮的点的不透明度，默认 0.12。 */
  ghost?: number
  /** 辉光 0 到 1，默认 0。 */
  glow?: number
  render?: 'alpha' | 'size'
  seed?: number
  paused?: boolean
}

export type DotFieldController = {
  /** 改设定；只改变了的部分（换布局重排格子、换图案交叉淡化）。 */
  update(next: Partial<DotFieldOptions>): void
  /** 当前的格子（文档站显示点数、尺寸用）。 */
  readonly lattice: DotLattice
  /** 已经走了多少秒（乘过速度）。 */
  readonly time: number
  destroy(): void
}

type Layer = {
  pattern: PatternSource
  start: number
  run: PatternRuntime
  values: Float32Array<ArrayBuffer>
  hues: Uint8Array<ArrayBuffer>
}

/** 指针波纹：从 (x, y)（CSS 像素）起，半径按每秒 18 个点距扩开，0.9 秒消失。 */
type Ripple = { x: number; y: number; start: number; strength: number }
const RIPPLE_LIFE = 0.9
const RIPPLE_SPEED = 18

const REDUCED = '(prefers-reduced-motion: reduce)'
const readRatio = () => Math.min(globalThis.devicePixelRatio || 1, 4)
const readReduced = () => globalThis.matchMedia?.(REDUCED).matches ?? false

export function createDotField(canvas: HTMLCanvasElement, initial: DotFieldOptions): DotFieldController {
  let opts: DotFieldOptions = { ...initial }
  let lattice = make(opts)
  let ratio = readRatio()
  let reduced = readReduced()
  let clock = 0
  let layers: Layer[] = [layer(opts.pattern, 0)]
  let ink = ''
  let palette: string[] = []
  let colors: string[] = []
  let colorsFrom: readonly string[] | undefined
  let ripples: Ripple[] = []
  let lastMove = -Infinity
  let frames = 0
  let visible = true
  let last = performance.now()
  let unsubscribe: (() => void) | null = null
  const ctx = canvas.getContext('2d')

  const size = () => {
    canvas.width = Math.max(1, Math.round(lattice.width * ratio))
    canvas.height = Math.max(1, Math.round(lattice.height * ratio))
    canvas.style.width = `${lattice.width}px`
    canvas.style.height = `${lattice.height}px`
  }
  const probe = (color: string) => {
    const before = canvas.style.color
    canvas.style.color = color
    const out = getComputedStyle(canvas).color
    canvas.style.color = before
    return out
  }
  const resolveColors = () => {
    ink = getComputedStyle(canvas).color
    palette = opts.palette && opts.palette.length > 1 ? opts.palette.map(probe) : []
    colorsFrom = opts.colors ?? patternColors(layers[layers.length - 1].pattern)
    colors = colorsFrom.map(probe)
  }

  const paint = (frozen: boolean) => {
    if (!ctx) return
    const wanted = opts.colors ?? patternColors(layers[layers.length - 1].pattern)
    if (frames++ % COLOR_EVERY === 0 || wanted !== colorsFrom) resolveColors()
    const input: FieldInput = {
      value: opts.value,
      level: opts.level,
      text: opts.text,
      data: opts.data,
      range: opts.range,
      items: opts.items,
      seed: opts.seed ?? 1,
    }
    for (const item of layers) {
      if (item.values.length !== lattice.cells.length) {
        item.values = new Float32Array(lattice.cells.length)
        item.hues = new Uint8Array(lattice.cells.length)
      }
      const t = frozen ? patternStill(item.pattern) : clock - item.start
      sampleField(item.pattern, lattice, t, input, item.run, item.values, item.hues)
    }
    ripples = ripples.filter((r) => clock - r.start < RIPPLE_LIFE)
    const pitch = opts.pitch ?? DOT_PITCH
    const flicker = Math.min(1, Math.max(0, opts.flicker ?? 0))
    const rippleAt = (i: number) => {
      let best = 0
      const cell = lattice.cells[i]
      for (const r of ripples) {
        const age = clock - r.start
        const radius = age * RIPPLE_SPEED * pitch
        const d = Math.hypot(cell.x - r.x, cell.y - r.y)
        const ring = Math.exp(-(((d - radius) / (pitch * 0.75)) ** 2)) * r.strength * (1 - age / RIPPLE_LIFE)
        if (ring > best) best = ring
      }
      return best
    }
    const top = layers[layers.length - 1]
    const mix = layers.length > 1 && !frozen ? Math.min(1, (clock - top.start) / CROSSFADE_SECONDS) : 1
    const bottom = layers[0]
    paintLattice(
      ctx,
      lattice,
      ratio,
      ink,
      {
        shape: opts.shape,
        ghost: opts.ghost ?? 0.12,
        render: opts.render ?? 'alpha',
        size: opts.size ?? DOT_SIZE,
        glow: opts.glow ?? 0,
        scanlines: opts.scanlines,
      },
      (i) => {
        let v = layers.length > 1 ? bottom.values[i] * (1 - mix) + top.values[i] * mix : top.values[i]
        if (ripples.length > 0) v = Math.max(v, rippleAt(i))
        // 闪烁：每秒换 12 次的随机数压暗一点；静帧时不闪，截图稳定。
        if (flicker > 0 && !frozen) v *= 1 - flicker * hash01(i, Math.floor(clock * 12), opts.seed ?? 1)
        return v
      },
      palette,
      (i) => (mix < 0.5 ? bottom.hues[i] : top.hues[i]),
      colors,
    )
    if (mix >= 1 && layers.length > 1) layers = [top]
  }

  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    // 不在视口里不推进也不画；回来时从停下的地方接着走，不跳。
    if (!visible) return
    clock += dt * (opts.speed ?? 1)
    paint(false)
  }

  const schedule = () => {
    const frozen = reduced || Boolean(opts.paused)
    if (frozen) {
      unsubscribe?.()
      unsubscribe = null
      paint(reduced)
    } else if (!unsubscribe) {
      last = performance.now()
      unsubscribe = subscribeFrame(frame)
    }
  }

  const observer =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver((entries) => {
          visible = entries.some((entry) => entry.isIntersecting)
        })
  observer?.observe(canvas)
  const onResize = () => {
    const next = readRatio()
    if (next === ratio) return
    ratio = next
    size()
    paint(reduced || Boolean(opts.paused))
  }
  globalThis.addEventListener?.('resize', onResize)
  // 指针波纹：移动时最多每 0.25 秒起一个弱的，按下起一个强的；减少动态时不起。
  const local = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }
  const onMove = (event: PointerEvent) => {
    if (!opts.interactive || reduced || clock - lastMove < 0.25) return
    lastMove = clock
    ripples.push({ ...local(event), start: clock, strength: 0.45 })
  }
  const onDown = (event: PointerEvent) => {
    if (!opts.interactive || reduced) return
    ripples.push({ ...local(event), start: clock, strength: 1 })
  }
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerdown', onDown)
  const query = globalThis.matchMedia?.(REDUCED)
  const onReduced = () => {
    reduced = readReduced()
    if (reduced) layers = layers.slice(-1)
    schedule()
  }
  query?.addEventListener('change', onReduced)

  size()
  schedule()
  if (!reduced && !opts.paused) paint(false)

  return {
    update(next) {
      const prev = opts
      opts = { ...opts, ...next }
      if (
        prev.layout !== opts.layout ||
        prev.cols !== opts.cols ||
        prev.rows !== opts.rows ||
        (prev.pitch ?? DOT_PITCH) !== (opts.pitch ?? DOT_PITCH)
      ) {
        lattice = make(opts)
        size()
      }
      if (prev.pattern !== opts.pattern) {
        const added = layer(opts.pattern, clock)
        layers = reduced ? [added] : [...layers.slice(-1), added]
      }
      if (prev.palette !== opts.palette) frames = 0
      schedule()
      if (reduced || opts.paused) paint(reduced)
    },
    get lattice() {
      return lattice
    },
    get time() {
      return clock
    },
    destroy() {
      unsubscribe?.()
      unsubscribe = null
      observer?.disconnect()
      globalThis.removeEventListener?.('resize', onResize)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      query?.removeEventListener('change', onReduced)
    },
  }
}

function make(opts: DotFieldOptions): DotLattice {
  return buildLattice(opts.layout, opts.cols, opts.rows, opts.pitch ?? DOT_PITCH)
}

function layer(pattern: PatternSource, start: number): Layer {
  return { pattern, start, run: {}, values: new Float32Array(0), hues: new Uint8Array(0) }
}
