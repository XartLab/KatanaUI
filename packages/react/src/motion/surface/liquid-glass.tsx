// SPDX-License-Identifier: MIT
// 液态玻璃（#391，vibedesign.tips 010）：背后取色的玻璃面板，边缘按厚玻璃折射。
// 位移图由 lib/liquid-glass-model.ts 按凸面高度场 → 法线 → 斯涅尔定律算出，经 SVG feImage + feDisplacementMap 接在 backdrop-filter 最后。
// 只有 Chromium 画 backdrop-filter 里的 url()：其余浏览器、短边 < 32px、lens="off" 都退成普通模糊玻璃（data-lens="fallback" / "off"）。
// 文字下的着色层：不透明度取「背后纯黑或纯白都达到 legibility 对比度」的最小值，颜色读 token 后在运行时算。
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
} from 'react'
import { cn } from '../../lib/cn.ts'
import { clampRadius, cssSuperellipseK, DEFAULT_EXPONENT } from '../../lib/continuous-corners-model.ts'
import {
  DEFAULT_IOR,
  defaultBezel,
  displacementMap,
  displacementScale,
  lensEnabled,
  minTintAlpha,
  type Rgb,
} from '../../lib/liquid-glass-model.ts'

export type LiquidGlassLens = 'auto' | 'off'

export type LiquidGlassProps = HTMLAttributes<HTMLDivElement> & {
  /** Corner radius in px (default 24). */
  radius?: number
  /** Superellipse exponent of the corners, shared by the CSS corner and the refraction map (default 2^1.25). */
  n?: number
  /** Inner padding in px (default 16). */
  padding?: number
  /** Width of the refracting rim in px (default min(44, short side / 3.5), at least 4). */
  bezel?: number
  /** Largest refraction shift in px, reached at the outer edge (default 0.75 × bezel). */
  refraction?: number
  /** Index of refraction of the glass (default 1.5). */
  ior?: number
  /** Backdrop blur in px under the lens (default 2; the plain-glass fallback adds 12). */
  blur?: number
  /** Minimum text contrast the tint layer guarantees on any backdrop (default 4.5; 0 turns the tint off). */
  legibility?: number
  /** 'auto' refracts where the browser can; 'off' always draws plain frosted glass. */
  lens?: LiquidGlassLens
}

const DEFAULT_RADIUS = 24
const DEFAULT_PADDING = 16
const DEFAULT_BLUR = 2
const SHIFT_PER_BEZEL = 0.75
const MAP_MAX_PIXELS = 1_500_000

const noop = () => () => {}
function refractionSupported(): boolean {
  if (typeof CSS === 'undefined' || !CSS.supports('backdrop-filter', 'url(#a)')) return false
  // Firefox 能解析但不画；只认 Chromium。
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands
  return brands?.some((b) => b.brand === 'Chromium') ?? false
}

let probe: CanvasRenderingContext2D | null | undefined
/** 任意 CSS 颜色（含 oklch、color-mix 的结果）→ sRGB 0–1，用 1×1 画布归一。 */
function toRgb(color: string): Rgb | null {
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probe) return null
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = '#000'
  probe.fillStyle = color
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
  return [r! / 255, g! / 255, b! / 255]
}

function mapUrl(w: number, h: number, data: Uint8ClampedArray<ArrayBuffer>): string {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.putImageData(new ImageData(data, w, h), 0, 0)
  return canvas.toDataURL('image/png')
}

type Lens = { url: string; w: number; h: number; scale: number }

export function LiquidGlass({
  radius = DEFAULT_RADIUS,
  n = DEFAULT_EXPONENT,
  padding = DEFAULT_PADDING,
  bezel,
  refraction,
  ior = DEFAULT_IOR,
  blur = DEFAULT_BLUR,
  legibility = 4.5,
  lens = 'auto',
  className,
  style,
  children,
  ...rest
}: LiquidGlassProps) {
  const filterId = `k-lglass-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const supported = useSyncExternalStore(noop, refractionSupported, () => false)
  const ref = useRef<HTMLDivElement>(null)
  const tintRef = useRef<HTMLSpanElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [map, setMap] = useState<Lens | null>(null)
  const [tint, setTint] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const box = entry?.borderBoxSize[0]
      if (box) setSize({ w: Math.round(box.inlineSize), h: Math.round(box.blockSize) })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { w, h } = size
  const wantLens = lens === 'auto' && supported && lensEnabled(w, h) && w * h <= MAP_MAX_PIXELS
  const rim = bezel ?? defaultBezel(w, h)
  const shift = refraction ?? SHIFT_PER_BEZEL * rim

  useEffect(() => {
    if (!wantLens) return
    let live = true
    const data = displacementMap(w, h, { radius: clampRadius(w, h, radius), n, bezel: rim, maxShift: shift, ior })
    const url = mapUrl(w, h, data)
    // 图解码完再接滤镜，否则 Chrome 先画一帧没有模糊的（tip 010）。
    const img = new Image()
    img.src = url
    void img
      .decode()
      .catch(() => {})
      .then(() => {
        if (live) setMap({ url, w, h, scale: displacementScale(shift) })
      })
    return () => {
      live = false
    }
  }, [wantLens, w, h, radius, n, rim, shift, ior])

  useEffect(() => {
    const el = ref.current
    const layer = tintRef.current
    if (!el || !layer || legibility <= 0) return
    const update = () => {
      const text = toRgb(getComputedStyle(el).color)
      const back = toRgb(getComputedStyle(layer).backgroundColor)
      if (text && back) setTint(minTintAlpha(text, back, legibility).alpha)
    }
    update()
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] })
    return () => observer.disconnect()
  }, [legibility])

  const lensOn = wantLens && map !== null && map.w === w && map.h === h
  const state = lens === 'off' ? 'off' : lensOn ? 'on' : 'fallback'

  return (
    <div
      {...rest}
      className={cn('k-lglass', className)}
      data-lens={state}
      data-slot="liquid-glass"
      ref={ref}
      style={
        {
          '--k-in-glass-radius': `${radius}px`,
          '--k-in-glass-k': cssSuperellipseK(n),
          '--k-in-glass-blur': `${blur}px`,
          '--k-in-glass-tint': legibility <= 0 ? 0 : (tint ?? undefined),
          backdropFilter: lensOn ? `blur(${blur}px) saturate(1.8) url(#${filterId})` : undefined,
          padding,
          ...style,
        } as CSSProperties
      }
    >
      {lensOn ? (
        <svg aria-hidden="true" className="k-lglass-defs" height="0" width="0">
          <filter
            colorInterpolationFilters="sRGB"
            filterUnits="userSpaceOnUse"
            height={map.h}
            id={filterId}
            width={map.w}
            x="0"
            y="0"
          >
            <feImage height={map.h} href={map.url} preserveAspectRatio="none" result="map" width={map.w} x="0" y="0" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={map.scale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      ) : null}
      <span aria-hidden="true" className="k-lglass-tint" ref={tintRef} />
      <span aria-hidden="true" className="k-lglass-rim" />
      <div className="k-lglass-body">{children}</div>
    </div>
  )
}
