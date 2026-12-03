// SPDX-License-Identifier: MIT
// 不依赖框架的点阵场控制器：给一个 <canvas>，它自己管缓冲大小（跟 devicePixelRatio）、动画（挂在共用帧时钟上）、
// 不在视口时停画、换图案的换场（wave / implode / sweep / dissolve / flow）、进场与退场、prefers-reduced-motion 的静帧。React 的 DotField 只是它的一层壳；Vue、纯 JS 直接用它。
import { subscribeFrame } from './clock.ts'
import {
  buildLattice,
  DARK_PATTERN,
  hash01,
  morphOrder,
  type DotMorph,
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

/** 换场的总时长（秒）：跟 Dots Engine 一样 0.56 秒。 */
export const CROSSFADE_SECONDS = 0.56
/** 每格自己变的时长（秒）；其余时间按次序错开。flow 时每格用满总时长。 */
const CELL_SECONDS = 0.22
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
  /** 换场方式，默认 wave。 */
  morph?: DotMorph
  /** false 时所有点按换场方式退成全暗（退场动画）；默认 true。 */
  active?: boolean
  /** 第一次出现在视口时从全暗换场进来。 */
  enter?: boolean
  /** 亮点芯偏白 0 到 1：亮着的点中间再画一个偏白的小芯，像真的在发光。 */
  core?: number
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
  /** 改设定；只改变了的部分（换布局重排格子、换图案按换场方式过渡）。 */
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
  const target = (o: DotFieldOptions): PatternSource => (o.active === false ? DARK_PATTERN : o.pattern)
  let pendingEnter = Boolean(initial.enter) && !readReduced()
  let layers: Layer[] = [layer(pendingEnter ? DARK_PATTERN : target(opts), 0)]
  let order = morphOrder(lattice, opts.morph ?? 'wave', opts.seed ?? 1)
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
    const bottom = layers[0]
    // 换场：每格按次序错开开始，自己用 CELL_SECONDS 变完（flow 时每格用满总时长）；平滑插值。
    const elapsed = clock - top.start
    const morphing = layers.length > 1 && !frozen && elapsed < CROSSFADE_SECONDS
    const flow = (opts.morph ?? 'wave') === 'flow'
    const cell = flow ? CROSSFADE_SECONDS : CELL_SECONDS
    const spread = CROSSFADE_SECONDS - cell
    const mixAt = (i: number) => {
      if (!morphing) return 1
      const k = Math.min(1, Math.max(0, (elapsed - order[i] * spread) / cell))
      return k * k * (3 - 2 * k)
    }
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
        core: opts.core,
      },
      (i) => {
        const mix = mixAt(i)
        let v = layers.length > 1 ? bottom.values[i] * (1 - mix) + top.values[i] * mix : top.values[i]
        if (ripples.length > 0) v = Math.max(v, rippleAt(i))
        // 闪烁：每秒换 12 次的随机数压暗一点；静帧时不闪，截图稳定。
        if (flicker > 0 && !frozen) v *= 1 - flicker * hash01(i, Math.floor(clock * 12), opts.seed ?? 1)
        return v
      },
      palette,
      (i) => (mixAt(i) < 0.5 ? bottom.hues[i] : top.hues[i]),
      colors,
    )
    if (!morphing && layers.length > 1) layers = [top]
  }

  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    // 不在视口里不推进也不画；回来时从停下的地方接着走，不跳。
    if (!visible) return
    clock += dt * (opts.speed ?? 1)
    if (pendingEnter) {
      pendingEnter = false
      layers = [...layers.slice(-1), layer(target(opts), clock)]
    }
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
  // 主题切换：<html> 的 class / style / data-theme / data-color-scheme 一变、或系统深浅色一变，下一帧就重读颜色（不等每 15 帧那次）。
  const onTheme = () => {
    frames = 0
    if (reduced || opts.paused) paint(reduced)
  }
  const themeObserver =
    typeof MutationObserver === 'undefined' || typeof document === 'undefined' ? null : new MutationObserver(onTheme)
  themeObserver?.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'style', 'data-theme', 'data-color-scheme'],
  })
  const scheme = globalThis.matchMedia?.('(prefers-color-scheme: dark)')
  scheme?.addEventListener('change', onTheme)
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
      const relayout =
        prev.layout !== opts.layout ||
        prev.cols !== opts.cols ||
        prev.rows !== opts.rows ||
        (prev.pitch ?? DOT_PITCH) !== (opts.pitch ?? DOT_PITCH)
      if (relayout) {
        lattice = make(opts)
        size()
      }
      if (relayout || prev.morph !== opts.morph) order = morphOrder(lattice, opts.morph ?? 'wave', opts.seed ?? 1)
      if (target(prev) !== target(opts)) {
        const added = layer(target(opts), clock)
        // 减少动态、morph="none"、换了格子（新旧格子对不上）时直接换。
        layers = reduced || opts.morph === 'none' || relayout ? [added] : [...layers.slice(-1), added]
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
      scheme?.removeEventListener('change', onTheme)
      themeObserver?.disconnect()
    },
  }
}

function make(opts: DotFieldOptions): DotLattice {
  return buildLattice(opts.layout, opts.cols, opts.rows, opts.pitch ?? DOT_PITCH)
}

function layer(pattern: PatternSource, start: number): Layer {
  return { pattern, start, run: {}, values: new Float32Array(0), hues: new Uint8Array(0) }
}
