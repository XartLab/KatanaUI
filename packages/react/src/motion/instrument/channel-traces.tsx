// SPDX-License-Identifier: MIT
// 通道迹线（#488）：N 条磷光迹线沿黑色的列往下走，列之间是暗红竖条；左边一条刻度尺，横贯一条红游标线，每条迹线旁边竖写通道名（原片 s/008）。
// 迹线形状是 traceOffset 的纯函数（抖动、突发、正弦三种），每 83ms 下移一步，不插值。canvas 画，屏外、暂停、减少动态效果时停。
import { useEffect, useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { MAX_DPR, resolveCssColors, type Rgb } from '../shared.ts'
import { FRAME_2S, traceKinds, traceOffset } from './instrument-geometry.ts'
import { useInstrumentPlay, type InstrumentPlay } from './instrument-hooks.ts'
import { sweepShare, SWEEP_FRAMES } from './instrument-sequence.ts'

export type ChannelTracesProps = {
  /** Channel names, one trace each, written vertically beside the trace (default four generic names). */
  channels?: readonly string[]
  /** Where the red cursor line crosses, 0 (top) – 1 (bottom); default 0.28. */
  cursor?: number
  /** Trace seed: the same seed draws the same signals. */
  seed?: number
  /** loop (default): the cursor sweeps in and the field keeps moving on the 2s; enter: sweep in once, then hold; still: no motion. */
  play?: InstrumentPlay
  /** Extra classes for the root; height comes from the inherited --k-monitor-height (default 320px) or a class. */
  className?: string
}

const DEFAULT_CHANNELS = ['INTAKE', 'CORE', 'RELAY', 'OUTFLOW']
/** 左边尺带的宽、尺线位置与粗细、刻度距（px，canvas-reference 的 traces 画板）。 */
const RULER_BAND = 40
const RULER_X = 24
const RULER_LINE = 3
const TICK_PITCH = 9
/** 暗红条宽占列宽的份数（原片 6–8% 屏宽，四列时约 0.22 列宽）。 */
const BAR_SHARE = 0.22
/** 每一步下移的像素。 */
const SCROLL_PX = 8

const COLORS = [
  '--k-monitor-background',
  '--k-monitor-alert-background',
  '--k-monitor-ruler-foreground',
  '--k-monitor-trace-foreground',
  '--k-monitor-alert-foreground',
  '--k-monitor-signal-foreground',
]
const FALLBACK: Rgb[] = [
  [0, 0, 0],
  [59, 2, 1],
  [248, 162, 21],
  [119, 182, 136],
  [228, 45, 39],
  [245, 153, 27],
]
const rgb = ([r, g, b]: Rgb) => `rgb(${r} ${g} ${b})`

export function ChannelTraces({
  channels = DEFAULT_CHANNELS,
  cursor = 0.28,
  seed = 1,
  play = 'loop',
  className,
}: ChannelTracesProps) {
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

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!(host && canvas && context)) return
    let colors = resolveCssColors(COLORS, host, FALLBACK)
    let width = 0
    let height = 0
    let dpr = 1
    const kinds = traceKinds(channels.length, seed)
    const style = getComputedStyle(host)
    const labelFont = style.getPropertyValue('--font-monitor').trim() || 'sans-serif'
    const dataFont = style.getPropertyValue('--font-monitor-data').trim() || 'sans-serif'

    const draw = (at: number) => {
      if (!width || !height) return
      const [ground, bar, ruler, trace, alert, signal] = colors.map(rgb)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.fillStyle = ground!
      context.fillRect(0, 0, width, height)
      const n = Math.max(1, channels.length)
      const col = (width - RULER_BAND) / n
      context.fillStyle = bar!
      for (let i = 1; i <= n; i += 1)
        context.fillRect(RULER_BAND + col * i - (col * BAR_SHARE) / 2, 0, col * BAR_SHARE, height)
      context.fillStyle = ruler!
      context.fillRect(RULER_X, 0, RULER_LINE, height)
      for (let y = 0, k = 0; y < height; y += TICK_PITCH, k += 1)
        context.fillRect(RULER_X + RULER_LINE, y, k % 5 === 0 ? 13 : 7, 1.3)
      const cy = Math.round(height * Math.min(1, Math.max(0, cursor)))
      const scroll = at * SCROLL_PX
      channels.forEach((name, i) => {
        const x0 = RULER_BAND + col * (i + 0.5)
        context.strokeStyle = trace!
        context.lineWidth = 1.6
        context.shadowColor = trace!
        context.shadowBlur = 5
        context.beginPath()
        for (let y = 0; y <= height; y += 2) {
          const x = x0 + traceOffset(kinds[i]!, (y - scroll) / height, seed + i * 13) * col
          if (y === 0) context.moveTo(x, y)
          else context.lineTo(x, y)
        }
        context.stroke()
        context.shadowBlur = 0
        context.fillStyle = signal!
        context.save()
        context.translate(x0 + col * 0.12 + 15, cy - 10)
        context.rotate(-Math.PI / 2)
        context.font = `700 15px ${labelFont}`
        context.fillText(name.toUpperCase(), 0, 0)
        context.restore()
        context.font = `600 15px ${dataFont}`
        const index = String(i + 1).padStart(2, '0')
        context.fillText(index, x0 + col * 0.12, cy + 22)
        context.fillText(`-${index}`, x0 + col * 0.12, height - 14)
      })
      context.fillStyle = alert!
      context.shadowColor = alert!
      context.shadowBlur = 8
      context.fillRect(0, Math.round(cy * sweepRef.current) - 1, width, 2.5)
      context.shadowBlur = 0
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
  }, [channels, cursor, seed])

  useEffect(() => drawRef.current(step), [step, frame])

  return (
    <div className={cn('k-channel-traces', className)} data-slot="channel-traces" ref={hostRef}>
      <canvas aria-hidden="true" ref={canvasRef} />
    </div>
  )
}
