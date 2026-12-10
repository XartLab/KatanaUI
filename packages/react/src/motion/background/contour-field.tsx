// SPDX-License-Identifier: MIT
// 等高线场：固定种子的地形高度场 + 行进方块等高线，等级相位随时间缓慢漂移（线像呼吸一样收放），可叠细方格、可把一条等级标成 --accent。
// 数学移植自 XartLab/design-pipeline 的 parts/contours.cjs 与 grid.cjs（MIT，见 lib/contour-math.ts、lib/ground-camera.ts 与 NOTICE 第 18 条）；默认数取 texture.ef-contour-field 的 manifest。
import { type ReactNode, useEffect, useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { contourLevels, heightField, sampleGrid, type ContourPoint, type HeightGrid } from '../../lib/contour-math.ts'
import { gridLines } from '../../lib/ground-camera.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { MAX_DPR, resolveCssColors, useOnScreen, type Rgb } from '../shared.ts'

export interface ContourFieldProps {
  /** Index of the one level drawn in the accent colour (0 = lowest); leave out for none. */
  accentLevel?: number
  /** Foreground content, painted above the field. */
  children?: ReactNode
  /** Extra classes for the positioned wrapper. */
  className?: string
  /** Draw the thin square grid above the lines (pitch 0.29 of the short side). */
  grid?: boolean
  /** Number of contour levels across the field's range, 2–60. */
  levels?: number
  /** Freezes the drift on the current frame. */
  paused?: boolean
  /** Feature size as a share of the short side, 0.1–2; smaller is busier. */
  scale?: number
  /** Terrain seed: the same seed always draws the same land. */
  seed?: number
  /** Drift speed multiplier; 1 moves the levels by one level spacing every 40 seconds. */
  speed?: number
}

/** 等级相位漂移：每秒移动的等级间距（1 / 40，四十秒走过一个间距）。 */
export const CONTOUR_DRIFT_PER_SECOND = 1 / 40
const DEFAULT_LEVELS = 13
const DEFAULT_SCALE = 0.4
const DEFAULT_SEED = 1
const WARP = 0.35
const ROUGHNESS = 0.5
const OCTAVES = 4
/** 采样步长（CSS px）：原版 4px@1080 短边。 */
const CELL_PX = 4
/** 线宽（CSS px）：原片 2px@1080 短边，界面尺寸上取 1px。 */
const LINE_PX = 1
const ACCENT_LINE_PX = 1.5
/** 方格格距：短边的 0.29（原片量出）。 */
const GRID_PITCH = 0.29
const MS_PER_SECOND = 1000

const COLORS = ['--k-content-tertiary-foreground', '--k-chart-grid-borderColor', '--accent']
const FALLBACK: Rgb[] = [
  [110, 110, 104],
  [60, 60, 60],
  [214, 165, 72],
]

const rgba = ([r, g, b]: Rgb, alpha = 1) => `rgba(${r}, ${g}, ${b}, ${alpha})`

/** 原版 smoothPath 的画法：过各段中点的二次曲线。 */
function tracePath(context: CanvasRenderingContext2D, points: ContourPoint[], closed: boolean) {
  if (points.length < 3) {
    context.moveTo(points[0]![0], points[0]![1])
    for (const [x, y] of points.slice(1)) context.lineTo(x, y)
    return
  }
  const mid = (p: ContourPoint, q: ContourPoint) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as const
  if (closed) {
    const start = mid(points.at(-1)!, points[0]!)
    context.moveTo(start[0], start[1])
    for (let k = 0; k < points.length; k += 1) {
      const m = mid(points[k]!, points[(k + 1) % points.length]!)
      context.quadraticCurveTo(points[k]![0], points[k]![1], m[0], m[1])
    }
    context.closePath()
    return
  }
  context.moveTo(points[0]![0], points[0]![1])
  for (let k = 1; k < points.length - 1; k += 1) {
    const m = mid(points[k]!, points[k + 1]!)
    context.quadraticCurveTo(points[k]![0], points[k]![1], m[0], m[1])
  }
  const last = points.at(-1)!
  context.lineTo(last[0], last[1])
}

export const ContourField = ({
  accentLevel,
  children,
  className,
  grid = true,
  levels = DEFAULT_LEVELS,
  paused = false,
  scale = DEFAULT_SCALE,
  seed = DEFAULT_SEED,
  speed = 1,
}: ContourFieldProps) => {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useMotionReduced()
  const onScreen = useOnScreen(hostRef)
  const phaseRef = useRef(0)
  const settings = useRef({ accentLevel, grid, levels: Math.round(Math.min(60, Math.max(2, levels))) })
  // oxlint-disable-next-line react/refs -- 画布循环读最新设置，不触发渲染
  settings.current = { accentLevel, grid, levels: Math.round(Math.min(60, Math.max(2, levels))) }
  const drawRef = useRef<() => void>(() => {})
  const running = onScreen && !paused && !reduced && speed > 0

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!(host && canvas && context)) return
    let colors = resolveCssColors(COLORS, host, FALLBACK)
    let sampled: HeightGrid | null = null
    let width = 0
    let height = 0
    let dpr = 1

    const draw = () => {
      if (!sampled) return
      const { accentLevel: accent, grid: showGrid, levels: count } = settings.current
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.lineJoin = 'round'
      context.lineCap = 'round'
      const all = contourLevels(sampled, count, phaseRef.current)
      context.strokeStyle = rgba(colors[0]!)
      context.lineWidth = LINE_PX
      context.beginPath()
      for (const level of all)
        if (level.level !== accent) for (const line of level.lines) tracePath(context, line.points, line.closed)
      context.stroke()
      const highlighted = accent === undefined ? undefined : all[accent]
      if (highlighted) {
        context.strokeStyle = rgba(colors[2]!)
        context.lineWidth = ACCENT_LINE_PX
        context.beginPath()
        for (const line of highlighted.lines) tracePath(context, line.points, line.closed)
        context.stroke()
      }
      if (showGrid) {
        const { columns, rows } = gridLines([0, 0, width, height], GRID_PITCH * Math.min(width, height))
        context.strokeStyle = rgba(colors[1]!)
        context.lineWidth = LINE_PX
        context.beginPath()
        for (const x of columns) {
          context.moveTo(Math.round(x) + 0.5, 0)
          context.lineTo(Math.round(x) + 0.5, height)
        }
        for (const y of rows) {
          context.moveTo(0, Math.round(y) + 0.5)
          context.lineTo(width, Math.round(y) + 0.5)
        }
        context.stroke()
      }
    }
    drawRef.current = draw

    // 尺寸或 DPR 变了：重设画布像素、重新采样高度场（特征尺寸跟短边走）。
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      const field = heightField({
        seed,
        scale,
        octaves: OCTAVES,
        roughness: ROUGHNESS,
        warp: WARP,
        stretch: 1,
        angle: 0,
        offset: [0, 0],
        short: Math.min(width, height),
      })
      sampled = sampleGrid([0, 0, width, height], CELL_PX, field)
      draw()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    const dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
    dprQuery.addEventListener('change', resize)
    // 换主题：重新取色。
    const themeObserver = new MutationObserver(() => {
      colors = resolveCssColors(COLORS, host, FALLBACK)
      draw()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    resize()
    return () => {
      observer.disconnect()
      themeObserver.disconnect()
      dprQuery.removeEventListener('change', resize)
      drawRef.current = () => {}
    }
  }, [seed, scale])

  useEffect(() => {
    if (reduced) phaseRef.current = 0
    drawRef.current()
  }, [accentLevel, grid, levels, reduced])

  useEffect(() => {
    if (!running) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      phaseRef.current += ((now - last) / MS_PER_SECOND) * CONTOUR_DRIFT_PER_SECOND * speed
      phaseRef.current -= Math.floor(phaseRef.current)
      last = now
      drawRef.current()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, speed])

  return (
    <div className={cn('relative isolate overflow-hidden', className)} data-slot="contour-field" ref={hostRef}>
      <canvas aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" ref={canvasRef} />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
