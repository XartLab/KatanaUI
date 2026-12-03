// SPDX-License-Identifier: MIT
// 不依赖框架的点阵场控制器：给一个 <canvas>，它自己管缓冲大小（跟 devicePixelRatio）、动画（挂在共用帧时钟上）、
// 不在视口时停画、换图案的交叉淡化、prefers-reduced-motion 的静帧。React 的 DotField 只是它的一层壳；Vue、纯 JS 直接用它。
import { subscribeFrame } from './clock.ts'
import {
  buildLattice,
  DOT_PITCH,
  DOT_SIZE,
  patternStill,
  sampleField,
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

type Layer = { pattern: PatternSource; start: number; run: PatternRuntime; values: Float32Array<ArrayBuffer> }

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
  }

  const paint = (frozen: boolean) => {
    if (!ctx) return
    if (frames++ % COLOR_EVERY === 0) resolveColors()
    const input: FieldInput = { value: opts.value, level: opts.level, text: opts.text, seed: opts.seed ?? 1 }
    for (const item of layers) {
      if (item.values.length !== lattice.cells.length) item.values = new Float32Array(lattice.cells.length)
      const t = frozen ? patternStill(item.pattern) : clock - item.start
      sampleField(item.pattern, lattice, t, input, item.run, item.values)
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
      },
      layers.length > 1 ? (i) => bottom.values[i] * (1 - mix) + top.values[i] * mix : (i) => top.values[i],
      palette,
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
      query?.removeEventListener('change', onReduced)
    },
  }
}

function make(opts: DotFieldOptions): DotLattice {
  return buildLattice(opts.layout, opts.cols, opts.rows, opts.pitch ?? DOT_PITCH)
}

function layer(pattern: PatternSource, start: number): Layer {
  return { pattern, start, run: {}, values: new Float32Array(0) }
}
