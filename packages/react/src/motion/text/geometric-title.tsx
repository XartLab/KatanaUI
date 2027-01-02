// SPDX-License-Identifier: MIT
// 几何工业字标题：字形由 lib/lettering-engine.ts（移植自 XartLab/design-pipeline 的 lettering.cjs，MIT，NOTICE 第 18 条）按笔画骨架算出，
// 按笔画或逐字硬切进场，节奏是 --stagger：写成动效描述（GEOMETRIC_TITLE_MOTION）经驱动层（anime）解释执行；减少动态效果时整串一帧出现。画不出的字符整串交给 Lettering 回退成文字。
import { useLayoutEffect, useRef } from 'react'
import { Lettering } from '../../primitives/lettering-svg.tsx'
import { cn } from '../../lib/cn.ts'
import {
  KERN,
  formatCoord,
  glyphPaths,
  missingGlyphs,
  resolveParams,
  type ChamferMode,
  type LetteringParams,
  type LetteringPath,
} from '../../lib/lettering-engine.ts'
import type { MotionDescription } from '../../lib/motion-driver/description.ts'
import { playDescription } from '../../lib/motion-driver/play.ts'
import { useMotionReduced } from '../../lib/motion-preference.tsx'

export type GeometricTitleReveal = 'stroke' | 'char' | 'none'

export type GeometricTitleProps = {
  /** Title text: A–Z (lower case drawn as upper case), digits, space and the lettering punctuation. */
  text: string
  /** Cap height in px. */
  height?: number
  /** stroke cuts in one stroke at a time, char one glyph at a time, none shows it at once. */
  reveal?: GeometricTitleReveal
  /** Change this to play the entrance again (the text changing also replays it). */
  replayKey?: string | number
  /** Stroke width as a share of the cap height, 0.05–0.5. */
  stroke?: number
  /** Base glyph width as a share of the cap height, 0.25–1.2. */
  glyphWidth?: number
  /** Corner cut as a share of the cap height, 0–0.3. */
  chamfer?: number
  /** Which corners get the cut. */
  chamferMode?: ChamferMode
  /** Stencil gap as a share of the cap height, 0–0.2; 0 is off. */
  stencil?: number
  /** Extra advance in 1/1000 em, −200–1200. */
  tracking?: number
  /** Horizontal shear, tan(angle), −0.4–0.4. */
  slant?: number
  /** Extra class names; the letters are painted in currentColor. */
  className?: string
}

/** 标题的默认字形：比 Lettering 的 HUD 小字更重更紧（笔画 0.2、字距 0），切角 0.1 只切对角。 */
const TITLE_STROKE = 0.2
const TITLE_TRACKING = 0

export type TitleGlyph = { char: string; paths: LetteringPath[] }

/** 逐字排版：与 setText 同一套步进与成对字距，只是按字分组（setText 把所有 path 摊平）。 */
export function titleGlyphs(
  text: string,
  height: number,
  overrides: Partial<LetteringParams> = {},
): { glyphs: TitleGlyph[]; width: number } {
  const P = resolveParams(overrides)
  const chars = Array.from(text)
  const glyphs: TitleGlyph[] = []
  let cx = 0
  chars.forEach((ch, index) => {
    const glyph = glyphPaths(ch, height, cx + P.sidebearing * height, 0, P)
    glyphs.push({ char: ch, paths: glyph.paths })
    cx += glyph.advance + (P.tracking / 1000) * height
    if (index + 1 < chars.length)
      cx += ((KERN.get(`${ch.toUpperCase()}${chars[index + 1]!.toUpperCase()}`) ?? 0) / 1000) * height
  })
  return { glyphs, width: chars.length ? cx - (P.tracking / 1000) * height : 0 }
}

/** 逐笔 / 逐字硬切的动效描述：第 i 个单位晚 i 个 --stagger（不封顶）从不可见切到可见。 */
export const GEOMETRIC_TITLE_MOTION: MotionDescription = {
  version: 1,
  name: 'geometric-title',
  trigger: { kind: 'state', key: 'text|replayKey' },
  tracks: [
    {
      target: 'geometric-title-unit',
      property: 'opacity',
      from: 0,
      to: 1,
      curve: 'instant',
      stagger: { each: 1, max: null },
    },
  ],
}

export function GeometricTitle({
  text,
  height = 32,
  reveal = 'stroke',
  replayKey,
  stroke = TITLE_STROKE,
  glyphWidth,
  chamfer,
  chamferMode,
  stencil,
  tracking = TITLE_TRACKING,
  slant,
  className,
}: GeometricTitleProps) {
  const reduced = useMotionReduced()
  const svgRef = useRef<SVGSVGElement>(null)
  const animate = reveal !== 'none' && !reduced
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg || !animate) return
    return playDescription(svg, GEOMETRIC_TITLE_MOTION).stop
  }, [animate, text, replayKey, reveal])
  if (!text) return null
  const params = { stroke, width: glyphWidth, chamfer, chamfer_mode: chamferMode, stencil, tracking, slant }
  if (missingGlyphs(text).length)
    return (
      <Lettering
        className={className}
        glyphWidth={glyphWidth}
        height={height}
        stroke={stroke}
        text={text}
        tracking={tracking}
      />
    )
  const { glyphs, width } = titleGlyphs(text, height, params)
  const w = Number(formatCoord(width))
  const unit = animate ? { 'data-role': 'geometric-title-unit' } : {}

  return (
    <svg
      aria-label={text}
      className={cn('inline-block align-middle', className)}
      data-reveal={animate ? reveal : 'none'}
      data-slot="geometric-title"
      fill="currentColor"
      height={height}
      key={`${text}|${replayKey ?? ''}`}
      overflow="visible"
      ref={svgRef}
      role="img"
      style={{ flex: 'none' }}
      viewBox={`0 0 ${w} ${height}`}
      width={w}
    >
      {glyphs.map((glyph, g) =>
        glyph.paths.length ? (
          <g data-char={glyph.char} key={g} {...(reveal === 'char' ? unit : {})}>
            {glyph.paths.map((path, p) => (
              <path d={path.d} fillRule={path.rule} key={p} {...(reveal === 'stroke' ? unit : {})} />
            ))}
          </g>
        ) : null,
      )}
    </svg>
  )
}
