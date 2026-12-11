// SPDX-License-Identifier: MIT
// 连续圆角（#391，vibedesign.tips 004）：超椭圆角的面。支持 corner-shape 的浏览器用原生 superellipse(log2 n)，
// 其余量尺寸（ResizeObserver）后用 clip-path: path() 裁；边框是描边路径（缩进半个线宽），两种模式一样。
// 嵌套：放在另一个 ContinuousCorners 里、不给 radius 时，圆角 = max(0, 外层 R − 外层 padding)。
import {
  createContext,
  use,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
} from 'react'
import { cn } from '../../lib/cn.ts'
import {
  clampRadius,
  cssSuperellipseK,
  DEFAULT_EXPONENT,
  nestedRadius,
  strokeOutline,
  superellipseOutline,
  toPathData,
} from '../../lib/continuous-corners-model.ts'

export type ContinuousCornersRender = 'auto' | 'path'

export type ContinuousCornersProps = HTMLAttributes<HTMLDivElement> & {
  /** Corner radius in px; inside another ContinuousCorners it defaults to the parent's radius minus its padding (default 16 at top level). */
  radius?: number
  /** Superellipse exponent n in |x|^n + |y|^n = 1: 2 is a plain rounded rectangle, 4 a squircle (default 2^1.25, close to iOS). */
  n?: number
  /** Inner padding in px; nested ContinuousCorners use it to work out their own radius. */
  padding?: number
  /** Border width in px, drawn as a stroke along the same curve (default 0, no border). */
  stroke?: number
  /** 'auto' uses native corner-shape where supported; 'path' always clips with a measured clip-path. */
  render?: ContinuousCornersRender
}

type Frame = { radius: number; padding: number }
const FrameContext = createContext<Frame | null>(null)

const DEFAULT_RADIUS = 16
const noop = () => () => {}
const nativeSupported = () => typeof CSS !== 'undefined' && CSS.supports('corner-shape', 'superellipse(2)')

export function ContinuousCorners({
  radius,
  n = DEFAULT_EXPONENT,
  padding = 0,
  stroke = 0,
  render = 'auto',
  className,
  style,
  children,
  ...rest
}: ContinuousCornersProps) {
  const parent = use(FrameContext)
  const R = Math.max(0, radius ?? (parent ? nestedRadius(parent.radius, parent.padding) : DEFAULT_RADIUS))
  const native = useSyncExternalStore(noop, nativeSupported, () => false)
  const mode = render === 'auto' && native ? 'native' : 'path'
  const measure = mode === 'path' || stroke > 0
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !measure) return
    const observer = new ResizeObserver(([entry]) => {
      const box = entry?.borderBoxSize[0]
      if (box) setSize({ w: box.inlineSize, h: box.blockSize })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [measure])

  const { w, h } = size
  const measured = measure && w > 0 && h > 0
  const clip = mode === 'path' && measured ? `path('${toPathData(superellipseOutline(w, h, R, n))}')` : undefined
  const line = stroke > 0 && measured ? toPathData(strokeOutline(w, h, R, n, stroke)) : ''
  const inner = nestedRadius(measured ? clampRadius(w, h, R) : R, padding)

  return (
    <div
      {...rest}
      className={cn('k-cc', className)}
      data-measured={measured ? '' : undefined}
      data-mode={mode}
      data-slot="continuous-corners"
      ref={ref}
      style={
        {
          '--k-in-cc-radius': `${R}px`,
          '--k-in-cc-k': cssSuperellipseK(n),
          '--k-in-cc-inner-radius': `${inner}px`,
          padding: padding || undefined,
          clipPath: clip,
          ...style,
        } as CSSProperties
      }
    >
      <FrameContext value={{ radius: R, padding }}>{children}</FrameContext>
      {line ? (
        <svg aria-hidden="true" className="k-cc-stroke" viewBox={`0 0 ${w} ${h}`}>
          <path d={line} strokeWidth={stroke} />
        </svg>
      ) : null}
    </div>
  )
}
