// SPDX-License-Identifier: MIT
// 畸变等高线（#488）：零线上下各一排水平线（上绿下橙），一族竖线绕着会走的坑拐弯，坑深时收成 U 形；左边一条带数字的纵轴，四角是八位计数（原片 s/011–022）。
// 竖线是畸变场 distortionField 的等值线，用 ContourField 同一套行进方块（lib/contour-math 的 trace）切出来；坑与计数每 83ms 走一步。
import { useEffect, useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { sampleGrid, simplify, simplifyTolerance, trace, tracePath } from '../../lib/contour-math.ts'
import { MAX_DPR, resolveCssColors, type Rgb } from '../shared.ts'
import { counterAt, distortionField, eightDigits, FRAME_2S, pitsAt } from './instrument-geometry.ts'
import { useInstrumentPlay, type InstrumentPlay } from './instrument-hooks.ts'
import { sweepShare, SWEEP_FRAMES } from './instrument-sequence.ts'

export type DistortionContoursProps = {
  /** Number of warped vertical lines (default 22, 4–60). */
  lines?: number
  /** Number of moving pits the lines bend around (default 2, 0–5). */
  pits?: number
  /** Seed for the pits' paths and the counters. */
  seed?: number
  /** loop (default): the lines wipe in left to right, then the pits and counters keep moving on the 2s; enter: wipe in once; still: no motion. */
  play?: InstrumentPlay
  /** Extra classes for the root; height comes from the inherited --k-monitor-height (default 320px) or a class. */
  className?: string
}

/** 左边纵轴带宽（px）、上下各几条水平线、水平线占半高的份数。 */
const AXIS_BAND = 46
const LEVEL_ROWS = 9
const SPAN = 0.45
/** 采样步长（px）。 */
const CELL = 5
/** 水平线的两道缺口（宽的份数）与缺口宽（px），原片量的。 */
const GAPS = [0.5, 0.86]
const GAP_PX = 16
const SIGNS = ['+', '−', '−', '+']
/** 窄于它（px）只画左边一列计数。 */
const NARROW = 420

const COLORS = [
  '--k-monitor-background',
  '--k-monitor-level-up-foreground',
  '--k-monitor-level-down-foreground',
  '--k-monitor-contour-foreground',
  '--k-monitor-counter-foreground',
]
const FALLBACK: Rgb[] = [
  [0, 0, 0],
  [119, 182, 136],
  [224, 100, 58],
  [236, 228, 164],
  [236, 232, 238],
]
const rgb = ([r, g, b]: Rgb) => `rgb(${r} ${g} ${b})`

export function DistortionContours({
  lines = 22,
  pits = 2,
  seed = 1,
  play = 'loop',
  className,
}: DistortionContoursProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { frame, tick } = useInstrumentPlay(hostRef, play, {
    frames: SWEEP_FRAMES,
    frameMs: FRAME_2S,
    tickMs: FRAME_2S,
    repeat: false,
  })
  const step = tick
  const sweepRef = useRef(1)
  // oxlint-disable-next-line react/refs -- 画布回调读最新的入场进度
  sweepRef.current = sweepShare(frame)
  const drawRef = useRef<(step: number) => void>(() => {})
  const stepRef = useRef(step)
  // oxlint-disable-next-line react/refs -- 画布回调读最新的步数，不触发渲染
  stepRef.current = step
  const count = Math.round(Math.min(60, Math.max(4, lines)))
  const pitCount = Math.round(Math.min(5, Math.max(0, pits)))

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!(host && canvas && context)) return
    let colors = resolveCssColors(COLORS, host, FALLBACK)
    let width = 0
    let height = 0
    let dpr = 1
    const dataFont = getComputedStyle(host).getPropertyValue('--font-monitor-data').trim() || 'sans-serif'

    const draw = (at: number) => {
      if (!width || !height) return
      const [ground, up, down, contour, counter] = colors.map(rgb)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.fillStyle = ground!
      context.fillRect(0, 0, width, height)
      const mid = Math.round(height / 2)
      const half = height * SPAN
      const top = mid - half
      const right = width
      const gaps = GAPS.map((share) => AXIS_BAND + share * (right - AXIS_BAND))
      context.save()
      context.beginPath()
      context.rect(0, 0, AXIS_BAND + sweepRef.current * (right - AXIS_BAND), height)
      context.clip()
      context.lineWidth = 1.5
      for (let k = 1; k <= LEVEL_ROWS; k += 1)
        for (const side of [-1, 1]) {
          const y = Math.round(mid + (side * (k * half)) / LEVEL_ROWS) + 0.5
          context.strokeStyle = side < 0 ? up! : down!
          context.beginPath()
          let x = AXIS_BAND + 18
          for (const gap of [...gaps, right + GAP_PX]) {
            context.moveTo(x, y)
            context.lineTo(Math.min(right, gap - GAP_PX / 2), y)
            x = gap + GAP_PX / 2
          }
          context.stroke()
        }
      const field = distortionField(pitsAt(pitCount, seed, at))
      const boxW = right - AXIS_BAND
      const sampled = sampleGrid([AXIS_BAND, top, boxW, 2 * half], CELL, (x, y) =>
        field((x - AXIS_BAND) / boxW, (y - top) / (2 * half)),
      )
      context.strokeStyle = contour!
      context.lineWidth = 1.4
      context.lineJoin = 'round'
      context.beginPath()
      for (let k = 0; k < count; k += 1) {
        const value = (k + 0.5) / count
        for (const { line, closed } of trace(sampled.grid, sampled.nx, sampled.ny, CELL, AXIS_BAND, top, value)) {
          const points = simplify(line, simplifyTolerance(CELL))
          if (points.length >= 2) tracePath(context, points, closed)
        }
      }
      context.stroke()
      context.restore()
      context.strokeStyle = counter!
      context.fillStyle = counter!
      context.lineWidth = 1.5
      context.beginPath()
      context.moveTo(AXIS_BAND + 0.5, 6)
      context.lineTo(AXIS_BAND + 0.5, height - 6)
      context.moveTo(0, mid + 0.5)
      context.lineTo(right, mid + 0.5)
      context.stroke()
      context.font = `600 10px ${dataFont}`
      context.textAlign = 'right'
      context.textBaseline = 'middle'
      for (let i = -10; i <= 10; i += 1) {
        const y = Math.round(mid - (i * half) / 9)
        if (y < 4 || y > height - 4) continue
        context.fillRect(AXIS_BAND - 6, y, 6, 1)
        if (i) context.fillText(String(i * 10), AXIS_BAND - 10, y)
      }
      const size = Math.round(Math.min(28, Math.max(13, height * 0.055)))
      context.font = `600 ${size}px ${dataFont}`
      context.textAlign = 'left'
      context.textBaseline = 'alphabetic'
      const xs = [0.48, 0.75].map((share) => AXIS_BAND + share * boxW)
      const ys = [size + 8, height - 12]
      // 窄到两列计数会撞上时只留左边一列。
      const columns = boxW < NARROW ? 1 : 2
      SIGNS.forEach((sign, index) => {
        if (index % 2 >= columns) return
        const x = xs[index % 2]!
        const y = ys[index < 2 ? 0 : 1]!
        context.fillStyle = ground!
        const text = `${sign} ${eightDigits(counterAt(seed, index, at))}`
        context.fillRect(x - 3, y - size * 0.78, context.measureText(text).width + 6, size * 0.86)
        context.fillStyle = counter!
        context.fillText(text, x, y)
      })
    }
    drawRef.current = draw
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      draw(stepRef.current)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    const themeObserver = new MutationObserver(() => {
      colors = resolveCssColors(COLORS, host, FALLBACK)
      draw(stepRef.current)
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    void document.fonts?.ready.then(() => draw(stepRef.current))
    resize()
    return () => {
      observer.disconnect()
      themeObserver.disconnect()
      drawRef.current = () => {}
    }
  }, [count, pitCount, seed])

  useEffect(() => drawRef.current(step), [step, frame])

  return (
    <div className={cn('k-distortion-contours', className)} data-slot="distortion-contours" ref={hostRef}>
      <canvas aria-hidden="true" ref={canvasRef} />
    </div>
  )
}
