// SPDX-License-Identifier: MIT
// 图表地面：主次格、主格线上的刻度、主格交点的十字标；可选针孔相机透视（倾角、视角，焦距 f = 短边/2 ÷ tan(视角/2)），地面沿纵深缓慢平移、按主格距回绕。
// 相机、可见地面与方格位置移植自 XartLab/design-pipeline 的 camera.cjs、parts/terrain.cjs、parts/grid.cjs（MIT，见 lib/ground-camera.ts 与 NOTICE 第 18 条）；默认数取 texture.ef-chart-ground 的 manifest。
import { type ReactNode, useEffect, useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { groundBounds, projector, type Projector, type Vec3 } from '../../lib/ground-camera.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { MAX_DPR, resolveCssColors, useOnScreen, type Rgb } from '../shared.ts'

export interface ChartGroundProps {
  /** Foreground content, painted above the ground. */
  children?: ReactNode
  /** Extra classes for the positioned wrapper. */
  className?: string
  /** Lens angle over the short side in degrees, 0–110; 0 is an orthographic view. */
  fov?: number
  /** Freezes the drift on the current frame. */
  paused?: boolean
  /** Major grid pitch as a share of the short side, 0.08–1. */
  pitch?: number
  /** Drift speed multiplier; 1 moves the ground one major pitch every 20 seconds. */
  speed?: number
  /** Minor cells per major cell, 1–10. */
  subdivisions?: number
  /** How far the ground leans back in degrees, 0–80; 0 looks straight down. */
  tilt?: number
}

/** 地面沿纵深的漂移：每秒移动的主格距（1 / 20）。 */
export const GROUND_DRIFT_PER_SECOND = 1 / 20
/** 主格距：短边的 0.29（原片量出）。 */
const DEFAULT_PITCH = 0.29
const DEFAULT_SUBDIVISIONS = 4
/** 交点十字的半长（CSS px）：原片 9px@1080 短边，界面尺寸上取 4px。 */
const CROSS_PX = 4
/** 刻度长（CSS px），每个次格一根，垂直于主格线。 */
const TICK_PX = 2.5
const LINE_PX = 1
/** 透视时地平线下这一段（占高度）由透明渐到不透明，远处密集的线不出摩尔纹。 */
const HORIZON_FADE = 0.35
const MS_PER_SECOND = 1000

const COLORS = ['--k-chart-grid-borderColor', '--k-separable-bold-borderColor', '--k-content-tertiary-foreground']
const FALLBACK: Rgb[] = [
  [48, 48, 48],
  [80, 80, 80],
  [120, 120, 120],
]
const rgba = ([r, g, b]: Rgb, alpha = 1) => `rgba(${r}, ${g}, ${b}, ${alpha})`

/** 画一条地面上的线段（已切掉镜头后面的部分）。 */
function segment(context: CanvasRenderingContext2D, P: Projector, a: Vec3, b: Vec3) {
  for (const run of P.runs([a, b])) {
    context.moveTo(run[0]![0], run[0]![1])
    for (const [x, y] of run.slice(1)) context.lineTo(x, y)
  }
}

export const ChartGround = ({
  children,
  className,
  fov = 0,
  paused = false,
  pitch = DEFAULT_PITCH,
  speed = 1,
  subdivisions = DEFAULT_SUBDIVISIONS,
  tilt = 0,
}: ChartGroundProps) => {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useMotionReduced()
  const onScreen = useOnScreen(hostRef)
  const panRef = useRef(0)
  const drawRef = useRef<() => void>(() => {})
  const clampedTilt = Math.min(80, Math.max(0, tilt))
  const clampedFov = Math.min(110, Math.max(0, fov))
  const share = Math.min(1, Math.max(0.08, pitch))
  const minor = Math.round(Math.min(10, Math.max(1, subdivisions)))
  const running = onScreen && !paused && !reduced && speed > 0

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!(host && canvas && context)) return
    let colors = resolveCssColors(COLORS, host, FALLBACK)
    let width = 0
    let height = 0
    let dpr = 1

    const draw = () => {
      if (!width) return
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      const box = [0, 0, width, height] as const
      const P = projector({ cx: width / 2, cy: height / 2, tilt: clampedTilt, fov: clampedFov, box })
      const [u0, v0, u1, v1] = groundBounds(P, box, 0)
      const major = share * Math.min(width, height)
      const step = major / minor
      const pan = panRef.current * major
      const first = (lo: number, offset: number) => Math.floor((lo - offset) / step) * step + offset
      const isMajor = (value: number, offset: number) => Math.abs(Math.round((value - offset) / step)) % minor === 0
      const us: number[] = []
      const vs: number[] = []
      for (let u = first(u0, 0); u <= u1; u += step) us.push(u)
      for (let v = first(v0, pan); v <= v1; v += step) vs.push(v)
      context.lineWidth = LINE_PX
      for (const [pass, color] of [
        [false, colors[0]!],
        [true, colors[1]!],
      ] as const) {
        context.strokeStyle = rgba(color)
        context.beginPath()
        for (const u of us) if (isMajor(u, 0) === pass) segment(context, P, [u, v0, 0], [u, v1, 0])
        for (const v of vs) if (isMajor(v, pan) === pass) segment(context, P, [u0, v, 0], [u1, v, 0])
        context.stroke()
      }
      // 刻度（每个次格一根，跨在主格线上）与主格交点的十字。
      context.strokeStyle = rgba(colors[2]!)
      context.beginPath()
      const majorUs = us.filter((u) => isMajor(u, 0))
      const majorVs = vs.filter((v) => isMajor(v, pan))
      for (const u of majorUs) for (const v of vs) segment(context, P, [u - TICK_PX, v, 0], [u + TICK_PX, v, 0])
      for (const v of majorVs) for (const u of us) segment(context, P, [u, v - TICK_PX, 0], [u, v + TICK_PX, 0])
      for (const u of majorUs)
        for (const v of majorVs) {
          segment(context, P, [u - CROSS_PX, v, 0], [u + CROSS_PX, v, 0])
          segment(context, P, [u, v - CROSS_PX, 0], [u, v + CROSS_PX, 0])
        }
      context.stroke()
      if (P.focal > 0 && clampedTilt > 0) {
        const horizon = height / 2 - P.focal / Math.tan((clampedTilt * Math.PI) / 180)
        const fade = context.createLinearGradient(0, horizon, 0, horizon + HORIZON_FADE * height)
        fade.addColorStop(0, 'rgba(0, 0, 0, 0)')
        fade.addColorStop(1, 'rgba(0, 0, 0, 1)')
        context.globalCompositeOperation = 'destination-in'
        context.fillStyle = fade
        context.fillRect(0, 0, width, height)
        context.globalCompositeOperation = 'source-over'
      }
    }
    drawRef.current = draw

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      draw()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    const dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
    dprQuery.addEventListener('change', resize)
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
  }, [clampedTilt, clampedFov, share, minor])

  useEffect(() => {
    if (reduced) {
      panRef.current = 0
      drawRef.current()
    }
  }, [reduced])

  useEffect(() => {
    if (!running) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      panRef.current += ((now - last) / MS_PER_SECOND) * GROUND_DRIFT_PER_SECOND * speed
      panRef.current -= Math.floor(panRef.current)
      last = now
      drawRef.current()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, speed])

  return (
    <div className={cn('relative isolate overflow-hidden', className)} data-slot="chart-ground" ref={hostRef}>
      <canvas aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" ref={canvasRef} />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
