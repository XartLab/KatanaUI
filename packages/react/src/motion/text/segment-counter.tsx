// SPDX-License-Identifier: MIT
// 段码计数：七段或十四段数码，不用字体，段是多边形。值变了只切换亮灭不同的段：cut 同一帧切完，sequential 经动效驱动层（anime）一段晚 30ms 地切；不做连续插值。
// 七段字形与段几何移植自 XartLab/design-pipeline 的 segments.cjs（MIT，见 lib/segment-glyphs.ts 与 NOTICE 第 18 条）；斜度、字宽、段厚、没亮段透明度取 type.ef-segment-counter 的 manifest。
import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { cn } from '../../lib/cn.ts'
import { STAGGER_S } from '../../lib/motion.ts'
import { animeAnimate } from '../../lib/motion-driver/anime.ts'
import { FRAME_MS } from '../../lib/motion-driver/clock.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'
import {
  layoutSegments,
  SEGMENT_PRESETS,
  segmentDiff,
  type SegmentMode,
  type SegmentPreset,
  type SegmentShape,
} from '../../lib/segment-glyphs.ts'

export type { SegmentPreset }
export type SegmentTransition = 'cut' | 'sequential'

export type SegmentCounterProps = {
  /** The value shown; numbers are drawn with String(value). Characters without a glyph stay blank. */
  value: string | number
  /** 7 draws digits, minus, underscore, colon and point; 14 adds A–Z and + / *. */
  segments?: SegmentMode
  /** Digit height in px. */
  height?: number
  /** cut switches every changed segment in one frame; sequential switches them one after another, 30 ms apart (through the motion driver). */
  transition?: SegmentTransition
  /** Opacity of the unlit segments, 0–1; 0 hides them. */
  ghost?: number
  /** Horizontal louvre slats across the digit height; 0 is none. */
  slats?: number
  /** Glyph shape overrides (shares of the digit height; slant is tan of the lean), or a measured preset: lcd (grey face, black segments) or emissive (green on black). */
  shape?: Partial<SegmentShape> | SegmentPreset
  /** Announce changes to screen readers: polite or assertive; off (default) keeps quiet. */
  live?: 'off' | 'polite' | 'assertive'
  /** Extra class names for the root. The segments are painted in currentColor. */
  className?: string
}

/** 七段：终末地计数器的字宽 0.63 与倾斜 tan 10°；段厚 0.2、字距 0.04 小字号下糊成一团（#384 审查），改为段厚 0.15、缝 0.04、字距 0.14。 */
const SEVEN_SHAPE: SegmentShape = { width: 0.6, stem: 0.15, bar: 0.14, gap: 0.04, slant: 0.176, space: 0.14, dot: 0.15 }
/** 十四段：段要给斜段让地方，比七段细、宽一点。 */
const FOURTEEN_SHAPE: SegmentShape = {
  width: 0.7,
  stem: 0.1,
  bar: 0.09,
  gap: 0.035,
  slant: 0.176,
  space: 0.14,
  dot: 0.14,
}
const DEFAULT_GHOST = 0.08
/** 百叶每条带被挡住的比例（manifest 0.35）。 */
const SLAT_COVER = 0.35

export function SegmentCounter({
  value,
  segments = 7,
  height = 32,
  transition = 'cut',
  ghost = DEFAULT_GHOST,
  slats = 0,
  shape,
  live = 'off',
  className,
}: SegmentCounterProps) {
  const text = String(value)
  const reduced = useMotionReduced()
  // 记住上一次的值，算这次要切的段（React 文档的「渲染中比较上一次的 props」写法）。
  const [history, setHistory] = useState({ current: text, previous: text })
  if (history.current !== text) setHistory({ current: text, previous: history.current })
  const preset = typeof shape === 'string' ? shape : undefined
  const overrides = typeof shape === 'string' ? SEGMENT_PRESETS[shape] : shape
  const merged = { ...(segments === 7 ? SEVEN_SHAPE : FOURTEEN_SHAPE), ...overrides }
  const { cells, width: inkWidth } = layoutSegments(text, segments, merged)
  // 差异按右对齐算（segmentDiff 的格号在补齐后的宽度里），这里换成从右数的格号，key 也从右数：位数变了个位不重挂。
  const padding = Math.max(history.previous.length, text.length) - text.length
  const steps = new Map<string, number>()
  if (transition === 'sequential' && !reduced)
    segmentDiff(history.previous, text, segments).forEach((change, index) =>
      steps.set(`${change.cell - padding}:${change.id}`, index),
    )
  // 倾斜把 x 推到 [min(0, slant), 宽 + max(0, slant)]。
  const viewX = Math.min(0, merged.slant)
  const viewWidth = inkWidth + Math.abs(merged.slant)
  const clipId = `${useId()}-slats`
  const band = 1 / Math.max(1, slats)
  const svgRef = useRef<SVGSVGElement>(null)
  const ghostValue = Math.min(1, Math.max(0, ghost))

  // sequential：差异段经驱动层的 anime 切（跟全局时钟，可定格步进）：第 i 段晚 i × 30ms，在一帧的末尾硬切，切完撤掉行内样式交回 CSS。
  useLayoutEffect(() => {
    const changed = [...(svgRef.current?.querySelectorAll<SVGPathElement>('path[data-step]') ?? [])]
    if (changed.length === 0) return
    const at = (target: unknown) => target as Element
    const driven = animeAnimate(changed, {
      opacity: (target?: unknown) => (at(target).hasAttribute('data-lit') ? [ghostValue, 1] : [1, ghostValue]),
      delay: (target?: unknown) => Number(at(target).getAttribute('data-step')) * STAGGER_S * 1000,
      duration: FRAME_MS,
      ease: (p: number) => (p >= 1 ? 1 : 0),
      onComplete: (self: { revert: () => unknown }) => self.revert(),
    })
    return driven.stop
  }, [text, ghostValue])

  return (
    <span
      className={cn('inline-flex align-middle', className)}
      data-slot="segment-counter"
      data-segments={segments}
      data-preset={preset}
      style={{ '--k-seg-ghost': Math.min(1, Math.max(0, ghost)) } as CSSProperties}
    >
      <span aria-live={live === 'off' ? undefined : live} aria-atomic="true" className="sr-only">
        {text}
      </span>
      <svg
        aria-hidden="true"
        fill="currentColor"
        height={height}
        ref={svgRef}
        viewBox={`${viewX} 0 ${viewWidth} 1`}
        width={viewWidth * height}
        style={{ overflow: 'visible', flex: 'none' }}
      >
        {slats > 0 ? (
          <defs>
            <clipPath id={clipId}>
              {Array.from({ length: slats }, (_, i) => (
                <rect
                  key={i}
                  x={viewX - 1}
                  y={i * band + (band * SLAT_COVER) / 2}
                  width={viewWidth + 2}
                  height={band * (1 - SLAT_COVER)}
                />
              ))}
            </clipPath>
          </defs>
        ) : null}
        <g clipPath={slats > 0 ? `url(#${clipId})` : undefined}>
          {cells.map((cell, cellIndex) =>
            cell.segments.map((segment) => {
              const step = steps.get(`${cellIndex}:${segment.id}`) ?? steps.get(`${cellIndex}:*`)
              return (
                <path
                  className="k-seg"
                  data-lit={segment.lit ? '' : undefined}
                  data-segment={segment.id}
                  data-step={step === undefined ? undefined : step}
                  d={`M${segment.points.map(([x, y]) => `${x.toFixed(4)} ${y.toFixed(4)}`).join('L')}Z`}
                  key={`${cells.length - cellIndex}-${segment.id}`}
                />
              )
            }),
          )}
        </g>
      </svg>
    </span>
  )
}
