// SPDX-License-Identifier: MIT
// 点阵等待 → 出图（#387，灵感 vibedesign.tips 的 AI 生图等待与出图）：status 为 waiting 时一片点阵按环形相位波明灭；
// 变成 done 且图载好后，按每格的亮度逐点显影：阈值随时间单调下降，默认从暗到亮（暗部先显、高光最后），最后全部显影，再把原图淡上来盖住点阵。
// 数在 lib/dot-reveal-model.ts（单测守着阈值单调、终点全亮）；格子用点阵场的 buildLattice。显影时长 = --dur-enter × REVEAL_ENTERS，
// 原图淡入走 --dur-gentle。减少动态效果时等待只画一帧、完成直接出图。
import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { cssSeconds } from '../../lib/css-duration.ts'
import {
  luminance,
  revealAmount,
  revealKey,
  revealThreshold,
  waitLevel,
  type RevealOrder,
} from '../../lib/dot-reveal-model.ts'
import { subscribeFrames } from '../../lib/motion-driver/ticker.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { buildLattice, type DotLattice } from '../../katana/dot-field-model.ts'
import { MAX_DPR, useOnScreen } from '../shared.ts'

export type DotRevealStill = { phase: 'wait'; time: number } | { phase: 'reveal'; progress: number }

export type DotRevealProps = {
  /** The finished picture (same-origin or data: URL, so its pixels can be read). */
  src: string
  /** Accessible description of the picture. */
  alt: string
  /** waiting: the dot field breathes; done: develop the picture dot by dot. */
  status: 'waiting' | 'done'
  /** dark-first (default): shadows develop first and highlights last; bright-first: the other way. */
  order?: RevealOrder
  /** Dot pitch in CSS px (default 8). */
  pitch?: number
  /** Called once the picture is fully developed. */
  onRevealed?: () => void
  /** Draw one fixed frame instead of playing: for docs and screenshots. */
  still?: DotRevealStill
  /** Extra class on the frame. */
  className?: string
}

const DEFAULT_PITCH = 8
/** 点占格子的比例。 */
const DOT_FILL = 0.62
/** 显影时长是 --dur-enter 的几倍。 */
export const REVEAL_ENTERS = 1.5
const FALLBACK_ENTER_S = 1.2
const MS_PER_SECOND = 1000

export type Sample = { rgb: Uint8ClampedArray; lum: Float32Array }

/** 按 cover 把图缩到 cols × rows，读每格的颜色与亮度。读不了（跨域）返回 null。 */
export function sampleImage(img: HTMLImageElement, cols: number, rows: number): Sample | null {
  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  const scale = Math.max(cols / img.naturalWidth, rows / img.naturalHeight)
  const w = img.naturalWidth * scale
  const h = img.naturalHeight * scale
  ctx.drawImage(img, (cols - w) / 2, (rows - h) / 2, w, h)
  try {
    const { data } = ctx.getImageData(0, 0, cols, rows)
    const lum = new Float32Array(cols * rows)
    for (let i = 0; i < lum.length; i += 1) lum[i] = luminance(data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!)
    return { rgb: data, lum }
  } catch {
    return null
  }
}

function paint(
  ctx: CanvasRenderingContext2D,
  lattice: DotLattice,
  pitch: number,
  ink: string,
  time: number,
  progress: number,
  sample: Sample | null,
  order: RevealOrder,
) {
  const { cols, rows } = lattice
  ctx.clearRect(0, 0, lattice.width, lattice.height)
  const dot = pitch * DOT_FILL
  const cx = (cols - 1) / 2
  const cy = (rows - 1) / 2
  const th = revealThreshold(progress)
  for (const cell of lattice.cells) {
    const k = cell.iy * cols + cell.ix
    const amount = sample && progress > 0 ? revealAmount(revealKey(sample.lum[k]!, order), th) : 0
    const x = cell.x - dot / 2
    const y = cell.y - dot / 2
    if (amount < 1) {
      ctx.globalAlpha = waitLevel(cell.ix, cell.iy, cx, cy, time) * (1 - amount)
      ctx.fillStyle = ink
      ctx.fillRect(x, y, dot, dot)
    }
    if (amount > 0 && sample) {
      ctx.globalAlpha = amount
      ctx.fillStyle = `rgb(${sample.rgb[k * 4]} ${sample.rgb[k * 4 + 1]} ${sample.rgb[k * 4 + 2]})`
      ctx.fillRect(x, y, dot, dot)
    }
  }
  ctx.globalAlpha = 1
}

export function DotReveal({
  src,
  alt,
  status,
  order = 'dark-first',
  pitch = DEFAULT_PITCH,
  onRevealed,
  still,
  className,
}: DotRevealProps) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const reduced = useMotionReduced()
  const onScreen = useOnScreen(host)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [sample, setSample] = useState<Sample | null>(null)
  const [revealed, setRevealed] = useState(false)
  const done = useRef(onRevealed)
  useEffect(() => {
    done.current = onRevealed
  })

  useEffect(() => {
    const el = host.current
    if (!el) return
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    measure()
    return () => observer.disconnect()
  }, [])

  const cols = Math.max(1, Math.floor(box.w / pitch))
  const rows = Math.max(1, Math.floor(box.h / pitch))

  useEffect(() => {
    if (box.w === 0) return
    let live = true
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (live) setSample(sampleImage(img, cols, rows))
    }
    img.src = src
    return () => {
      live = false
    }
  }, [src, cols, rows, box.w])

  // 回到等待就重新来一轮（渲染期按上一轮的 status 推导）。
  const [prevStatus, setPrevStatus] = useState(status)
  if (status !== prevStatus) {
    setPrevStatus(status)
    setRevealed(false)
  }
  // 减少动态效果时一完成就算显影完，不经过逐点。
  const isRevealed = revealed || (status === 'done' && sample !== null && reduced)
  const notified = useRef(false)
  useEffect(() => {
    if (status === 'waiting') notified.current = false
    else if (isRevealed && !notified.current) {
      notified.current = true
      done.current?.()
    }
  }, [status, isRevealed])

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx || box.w === 0) return
    const lattice = buildLattice('square', cols, rows, pitch)
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    el.width = Math.round(lattice.width * ratio)
    el.height = Math.round(lattice.height * ratio)
    el.style.width = `${lattice.width}px`
    el.style.height = `${lattice.height}px`
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const ink = getComputedStyle(el).color
    const draw = (time: number, progress: number) => paint(ctx, lattice, pitch, ink, time, progress, sample, order)

    if (still) {
      draw(still.phase === 'wait' ? still.time : 0, still.phase === 'reveal' ? still.progress : 0)
      return
    }
    if (isRevealed) {
      draw(0, 1)
      return
    }
    if (reduced || !onScreen) {
      draw(0, 0)
      return
    }
    const revealing = status === 'done' && sample !== null
    const seconds = cssSeconds(el, '--dur-enter', FALLBACK_ENTER_S) * REVEAL_ENTERS
    // 时间从时钟来：定格不动、单步按步长走、审核时间轴拖得动。
    let off = () => {}
    const tick = (elapsed: number) => {
      const t = elapsed / MS_PER_SECOND
      const progress = revealing ? Math.min(1, t / seconds) : 0
      draw(t, progress)
      if (progress >= 1) {
        off()
        setRevealed(true)
      }
    }
    tick(0)
    off = subscribeFrames(tick)
    return () => off()
  }, [box.w, cols, rows, pitch, sample, status, still, reduced, onScreen, isRevealed, order])

  const showImage = !still && status === 'done' && isRevealed
  return (
    <div
      aria-busy={status === 'waiting' || undefined}
      aria-label={alt}
      className={cn('k-dot-reveal', className)}
      data-slot="dot-reveal"
      data-status={status}
      data-revealed={showImage ? '' : undefined}
      ref={host}
      role="img"
    >
      <canvas aria-hidden="true" className="k-dot-reveal-canvas" ref={canvas} />
      <img alt="" className="k-dot-reveal-image" src={src} />
    </div>
  )
}
