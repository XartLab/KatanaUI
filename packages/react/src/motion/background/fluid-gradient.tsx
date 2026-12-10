// SPDX-License-Identifier: MIT
// 流体渐变：种子噪声两层域扭曲（lib/fluid-field.ts），颜色只取 2–4 个语义 token 做分段插值。
// canvas2d 画低分辨率（每 FLUID_CELL_PX 一个采样），再由浏览器双线性放大——渐变本来就软，省下 WebGL 也不需要回退。
// 屏外、标签页隐藏、paused 时停；减少动态效果画 t = 0（或 still.time）的一帧。
import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { fluidFrame, type FluidOptions } from '../../lib/fluid-field.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { resolveCssColors, useOnScreen, type Rgb } from '../shared.ts'

export type FluidToken = `--${string}`

/** 调色预设：都是语义 token，跟着主题走。 */
export const FLUID_PRESETS = {
  ember: ['--k-surface-sunken-background', '--accent', '--k-status-warn-foreground'],
  tide: ['--k-surface-sunken-background', '--k-status-ok-foreground', '--k-status-info-foreground'],
  dusk: ['--k-surface-sunken-background', '--k-status-danger-foreground', '--accent', '--k-status-info-foreground'],
  graphite: ['--k-surface-sunken-background', '--k-surface-raised-background', '--k-content-tertiary-foreground'],
} as const satisfies Record<string, readonly FluidToken[]>

export type FluidPreset = keyof typeof FLUID_PRESETS

export type FluidGradientProps = {
  /** A preset name, or 2–4 semantic colour tokens (custom property names) from low to high. */
  palette?: FluidPreset | readonly FluidToken[]
  /** Field seed: the same seed and time always draw the same frame. */
  seed?: number
  /** Warp strength, 0–4; 0 is plain noise, higher curls more. */
  warp?: number
  /** Noise periods across the short side, 0.3–4; higher is busier. */
  scale?: number
  /** Flow speed multiplier. */
  speed?: number
  /** Freezes the flow on the current frame. */
  paused?: boolean
  /** Foreground content, painted above the field. */
  children?: ReactNode
  /** Extra classes for the positioned wrapper. */
  className?: string
  /** Draw the frame at this field time instead of flowing: for docs and screenshots. */
  still?: { time: number }
}

/** 采样间距（CSS px）：每 6px 一个点，放大后看不出格。 */
export const FLUID_CELL_PX = 6
/** 场时间每秒前进多少（speed 1）。 */
export const FLUID_DRIFT_PER_SECOND = 0.12
/** 帧率上限：渐变慢，30 帧足够，省一半算力。 */
export const FLUID_MAX_FPS = 30
const MAX_SAMPLES = 160
const MS_PER_SECOND = 1000
const FALLBACK: Rgb[] = [
  [24, 24, 24],
  [214, 165, 72],
  [95, 174, 140],
  [242, 96, 124],
]

const paletteOf = (palette: FluidGradientProps['palette']): readonly FluidToken[] => {
  const list = typeof palette === 'string' ? FLUID_PRESETS[palette] : (palette ?? FLUID_PRESETS.ember)
  return list.length >= 2 ? list.slice(0, 4) : FLUID_PRESETS.ember
}

export function FluidGradient({
  palette = 'ember',
  seed = 1,
  warp = 1.6,
  scale = 0.9,
  speed = 1,
  paused = false,
  children,
  className,
  still,
}: FluidGradientProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useMotionReduced()
  const onScreen = useOnScreen(hostRef)
  const timeRef = useRef(still?.time ?? 0)
  const drawRef = useRef<() => void>(() => {})
  const tokens = paletteOf(palette)
  const tokenKey = tokens.join(' ')
  const options: FluidOptions = {
    seed,
    warp: Math.min(4, Math.max(0, warp)),
    frequency: Math.min(4, Math.max(0.3, scale)),
  }
  const optionsRef = useRef(options)
  optionsRef.current = options
  const running = onScreen && !paused && !reduced && !still && speed > 0

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!(host && canvas && context)) return
    let colors = resolveCssColors(tokens, host, FALLBACK)
    let image: ImageData | null = null
    const draw = () => {
      if (!image) return
      fluidFrame(image.width, image.height, timeRef.current, optionsRef.current, colors, image.data)
      context.putImageData(image, 0, 0)
    }
    drawRef.current = draw
    const resize = () => {
      const rect = host.getBoundingClientRect()
      const columns = Math.min(MAX_SAMPLES, Math.max(2, Math.ceil(rect.width / FLUID_CELL_PX)))
      const rows = Math.min(MAX_SAMPLES, Math.max(2, Math.ceil(rect.height / FLUID_CELL_PX)))
      canvas.width = columns
      canvas.height = rows
      image = context.createImageData(columns, rows)
      draw()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    const themeObserver = new MutationObserver(() => {
      colors = resolveCssColors(tokens, host, FALLBACK)
      draw()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    resize()
    return () => {
      observer.disconnect()
      themeObserver.disconnect()
      drawRef.current = () => {}
    }
    // oxlint-disable-next-line react/exhaustive-deps -- tokenKey 是 tokens 的值
  }, [tokenKey])

  const stillTime = still?.time
  useEffect(() => {
    if (stillTime !== undefined) timeRef.current = stillTime
    else if (reduced) timeRef.current = 0
    drawRef.current()
  }, [stillTime, reduced, seed, options.warp, options.frequency])

  useEffect(() => {
    if (!running) return
    let frame = 0
    let last = performance.now()
    let drawn = 0
    const tick = (now: number) => {
      timeRef.current += ((now - last) / MS_PER_SECOND) * FLUID_DRIFT_PER_SECOND * speed
      last = now
      if (now - drawn >= MS_PER_SECOND / FLUID_MAX_FPS) {
        drawn = now
        drawRef.current()
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, speed])

  return (
    <div className={cn('relative isolate overflow-hidden', className)} data-slot="fluid-gradient" ref={hostRef}>
      <canvas aria-hidden="true" className="k-fluid-gradient-canvas" ref={canvasRef} />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
