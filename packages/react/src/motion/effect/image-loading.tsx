// SPDX-License-Identifier: MIT
// 生成图加载（#391，vibedesign.tips 024）：等图时一片方点阵按九种图案之一呼吸，图解码好后用半调显影出图。
// 呼吸：每点的亮度 v 由图案算（lib/image-loading-model.ts，对时间周期为 period），半径 0.55px → dotSize × 点距、不透明度 0.1 → 1，靠边变暗。
// 半调：每点取格内平均色（复用 DotReveal 的取样），半径前一半按显影键长到相切、后一半铺满；原图后一半从模糊对焦淡上来，同时从 1 + zoom 缩回原大。
// 显影时长 = --dur-enter × revealMs / 1200（024 的 1400ms 对 --dur-enter 1200ms），进度走 --ease-settle；点阵淡入 --dur-gentle。
// 300ms 内就好的图不放点阵直接淡入；出错时点阵停在当前帧。减少动态效果：图案不动、不放大，出图直接淡入。
// 024 的玻璃折边、色散、冲击波、光晕与状态行没做（只用 2D 画布）。
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { cn } from '../../lib/cn.ts'
import { cssSeconds } from '../../lib/css-duration.ts'
import type { RevealOrder } from '../../lib/dot-reveal-model.ts'
import {
  DEFAULT_PERIOD,
  dotAlpha,
  dotRadius,
  FOCUS_BLUR_PX,
  focusAmount,
  halftoneRadius,
  PATTERN_SETTINGS,
  patternValue,
  smoothstep,
  vignette,
  zoomScale,
  type Field,
  type LoadingPattern,
  type PatternSettings,
} from '../../lib/image-loading-model.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import { MAX_DPR, useOnScreen } from '../shared.ts'
import { sampleImage, type Sample } from './dot-reveal.tsx'

export type ImageLoadingStill = { phase: 'wait'; time: number } | { phase: 'reveal'; progress: number }

export type ImageLoadingProps = {
  /** The generated picture (same-origin or data: URL, so its pixels can be read). */
  src: string
  /** Accessible description of the picture. */
  alt: string
  /** waiting: the dots breathe; done: develop the picture once decoded; error: stop the dots where they are. */
  status: 'waiting' | 'done' | 'error'
  /** Which of the nine breathing patterns the dots follow (default fbm). */
  pattern?: LoadingPattern
  /** Overrides on the pattern's own defaults (pitch, dot size, noise scale, breathing, reveal time, zoom). */
  settings?: Partial<PatternSettings>
  /** Seconds after which the pattern repeats exactly, at 100% breathing (default 20). */
  period?: number
  /** Which dots swell first in the halftone: dark-first (default) or bright-first. */
  order?: RevealOrder
  /** Called once the picture is fully in. */
  onRevealed?: () => void
  /** Draw one fixed frame instead of playing: for docs and screenshots. */
  still?: ImageLoadingStill
  /** Extra class on the frame. */
  className?: string
}

/** 024 的显影时长是按 --dur-enter 1200ms 写的倍数。 */
export const REFERENCE_ENTER_MS = 1200
/** 这么快就好的图不放点阵。 */
export const FAST_SKIP_MS = 300
const FALLBACK_ENTER_S = 1.2
const MS_PER_SECOND = 1000

type Frame = { t: number; R: number }

function paint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: PatternSettings,
  pattern: LoadingPattern,
  period: number,
  ink: string,
  frame: Frame,
  sample: Sample | null,
  order: RevealOrder,
) {
  ctx.clearRect(0, 0, w, h)
  const { pitch } = s
  const cols = Math.max(1, Math.floor(w / pitch))
  const rows = Math.max(1, Math.floor(h / pitch))
  const ox = (w - cols * pitch) / 2
  const oy = (h - rows * pitch) / 2
  const field: Field = { width: w, height: h, pitch, scale: s.scale, period }
  const R = sample ? frame.R : 0
  const colour = smoothstep(0, 0.25, R)
  for (let iy = 0; iy < rows; iy += 1)
    for (let ix = 0; ix < cols; ix += 1) {
      const x = ox + (ix + 0.5) * pitch
      const y = oy + (iy + 0.5) * pitch
      const v = patternValue(pattern, x, y, frame.t, field)
      const edge = vignette(Math.min(x, y, w - x, h - y))
      const r0 = dotRadius(v, pitch, s.dotSize)
      const a0 = dotAlpha(v) * edge
      const k = iy * cols + ix
      if (R > 0 && sample) {
        const r = halftoneRadius(R, sample.lum[k]!, pitch, r0, order)
        ctx.globalAlpha = a0 + (1 - a0) * colour
        ctx.fillStyle = `rgb(${sample.rgb[k * 4]} ${sample.rgb[k * 4 + 1]} ${sample.rgb[k * 4 + 2]})`
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.globalAlpha = a0
        ctx.fillStyle = ink
        ctx.beginPath()
        ctx.arc(x, y, r0, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  ctx.globalAlpha = 1
}

export function ImageLoading({
  src,
  alt,
  status,
  pattern = 'fbm',
  settings,
  period = DEFAULT_PERIOD,
  order = 'dark-first',
  onRevealed,
  still,
  className,
}: ImageLoadingProps) {
  const s: PatternSettings = { ...PATTERN_SETTINGS[pattern], ...settings }
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const reduced = useMotionReduced()
  const onScreen = useOnScreen(host)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [decoded, setDecoded] = useState<{ src: string; sample: Sample | null; failed: boolean } | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [fast, setFast] = useState(false)
  const waitedAt = useRef(0)
  const clock = useRef({ t: 0 })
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

  const cols = Math.max(1, Math.floor(box.w / s.pitch))
  const rows = Math.max(1, Math.floor(box.h / s.pitch))

  // 图要解码完才算到：只看网络响应会在解码那一下卡住。
  useEffect(() => {
    if (box.w === 0) return
    let live = true
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = src
    img
      .decode()
      .then(() => {
        if (live) setDecoded({ src, sample: sampleImage(img, cols, rows), failed: false })
      })
      .catch(() => {
        if (live) setDecoded({ src, sample: null, failed: true })
      })
    return () => {
      live = false
    }
  }, [src, cols, rows, box.w])

  const [prev, setPrev] = useState({ status, src })
  if (prev.status !== status || prev.src !== src) {
    setPrev({ status, src })
    if (status === 'waiting' || prev.src !== src) {
      setRevealed(false)
      setFast(false)
    }
  }
  useEffect(() => {
    if (status === 'waiting' || waitedAt.current === 0) waitedAt.current = performance.now()
  }, [status, src])

  const ready = decoded !== null && decoded.src === src && !decoded.failed
  const failed = status === 'error' || (status === 'done' && decoded?.src === src && decoded.failed)
  const arriving = status === 'done' && ready
  // 到的那一刻离开始等不到 FAST_SKIP_MS：不放点阵，直接淡入（减少动态效果也走这条）。
  useEffect(() => {
    if (arriving && !still && (reduced || performance.now() - waitedAt.current < FAST_SKIP_MS)) setFast(true)
  }, [arriving, still, reduced])
  const quick = arriving && !still && (reduced || fast)
  const shown = !still && arriving && (revealed || quick)

  const notified = useRef(false)
  useEffect(() => {
    if (status === 'waiting') notified.current = false
    else if (shown && !notified.current) {
      notified.current = true
      done.current?.()
    }
  }, [status, shown])

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    const frame = host.current
    if (!el || !ctx || !frame || box.w === 0) return
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    el.width = Math.round(box.w * ratio)
    el.height = Math.round(box.h * ratio)
    el.style.width = `${box.w}px`
    el.style.height = `${box.h}px`
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const ink = getComputedStyle(el).color
    const sample = ready ? decoded.sample : null
    const img = image.current
    const draw = (f: Frame) => {
      paint(ctx, box.w, box.h, s, pattern, period, ink, f, sample, order)
      if (!img) return
      const focus = focusAmount(f.R)
      img.style.opacity = String(sample ? focus : 0)
      img.style.filter = focus < 1 ? `blur(${FOCUS_BLUR_PX * (1 - focus)}px)` : ''
      img.style.transform = `scale(${zoomScale(f.R, reduced ? 0 : s.zoom)})`
    }
    const clear = () => {
      if (!img) return
      img.style.opacity = ''
      img.style.filter = ''
      img.style.transform = ''
    }

    if (still) {
      draw(still.phase === 'wait' ? { t: still.time, R: 0 } : { t: 0, R: still.progress })
      return clear
    }
    if (shown) return clear
    if (failed || reduced || !onScreen) {
      draw({ t: reduced ? 0 : clock.current.t, R: 0 })
      return clear
    }
    let raf = 0
    let last = -1
    let anim: Animation | undefined
    if (arriving && sample) {
      const ms = cssSeconds(frame, '--dur-enter', FALLBACK_ENTER_S) * MS_PER_SECOND * (s.revealMs / REFERENCE_ENTER_MS)
      const easing = getComputedStyle(frame).getPropertyValue('--ease-settle').trim() || 'linear'
      anim = frame.animate([{}, {}], { duration: ms, easing, fill: 'forwards' })
    }
    const tick = (now: number) => {
      if (last >= 0 && !anim) clock.current.t += ((now - last) / MS_PER_SECOND) * s.breathing
      last = now
      const p = anim ? Math.min(1, Math.max(0, Number(anim.effect?.getComputedTiming().progress ?? 1))) : 0
      const finished = anim?.playState === 'finished'
      draw({ t: clock.current.t, R: finished ? 1 : p })
      if (finished) {
        setRevealed(true)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      anim?.cancel()
      clear()
    }
    // s 每次渲染是新对象：按它的几个数比。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    box.w,
    box.h,
    pattern,
    period,
    order,
    s.pitch,
    s.dotSize,
    s.scale,
    s.breathing,
    s.revealMs,
    s.zoom,
    still,
    shown,
    failed,
    reduced,
    onScreen,
    arriving,
    ready,
    decoded,
  ])

  return (
    <div
      aria-busy={status === 'waiting' || undefined}
      aria-label={alt}
      className={cn('k-image-loading', className)}
      data-fast={quick ? '' : undefined}
      data-revealed={shown ? '' : undefined}
      data-slot="image-loading"
      data-status={failed ? 'error' : status}
      ref={host}
      role="img"
      style={{ '--k-in-il-pitch': `${s.pitch}px` } as CSSProperties}
    >
      <canvas aria-hidden="true" className="k-image-loading-canvas" ref={canvas} />
      <img alt="" className="k-image-loading-image" ref={image} src={src} />
    </div>
  )
}
