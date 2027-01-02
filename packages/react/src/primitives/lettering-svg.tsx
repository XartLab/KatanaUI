// SPDX-License-Identifier: MIT
// 几何工业字（#376，HUD 族「终末地左线终端」语法）：短拉丁串（`//`、K-03、SIM）画成内联 SVG，不用字体文件。
// 字形引擎是 lib/lettering-engine.ts（移植自 XartLab/design-pipeline 的 lettering.cjs，MIT，见 NOTICE）。
// - 整串是一个 role=img、aria-label=原文的 svg，填色 currentColor（跟着字色走，不读色阶）。
// - 有画不出的字符（中文、emoji、小写以外的拉丁扩展……）整串回退成普通文字，并 console.warn 一次（同一组字符只警告一次）。
// - decorative：纯装饰（如 HudTitle 的 `//`），对读屏隐藏。
import type { ComponentProps } from 'react'
import { formatCoord, missingGlyphs, setText, type ChamferMode } from '../lib/lettering-engine.ts'

export type LetteringProps = Omit<ComponentProps<'svg'>, 'children' | 'width' | 'height' | 'fill' | 'stroke'> & {
  /** Text to draw; letters A–Z (lower case is drawn as upper case), digits and // [ ] - . : # % ! ? < > | _ , ; " & € and space. */
  text: string
  /** Cap height in px; the SVG is this tall (a few glyphs such as , | Q reach slightly outside). Defaults to 12. */
  height?: number
  /** Stroke width as a share of the cap height, 0.05–0.5. Defaults to 0.17. */
  stroke?: number
  /** Base glyph width as a share of the cap height, 0.25–1.2 (0.45 is condensed); the engine calls it `width`. Defaults to 0.6. */
  glyphWidth?: number
  /** Corner cut on the centre line as a share of the cap height, 0–0.3; 0 is square. Defaults to 0.1. */
  chamfer?: number
  /** Which corners get the cut: all, diag (top-left and bottom-right only) or none. Defaults to diag. */
  chamferMode?: ChamferMode
  /** Stencil gap as a share of the cap height, 0–0.2; 0 is off. Defaults to 0. */
  stencil?: number
  /** Extra advance in 1/1000 em (em = cap height), −200–1200. Defaults to 40. */
  tracking?: number
  /** Horizontal shear, tan(angle), −0.4–0.4. Defaults to 0. */
  slant?: number
  /** Side bearing as a share of the cap height, 0–0.3. Defaults to 0.07. */
  sidebearing?: number
  /** Decoration only: hidden from screen readers (no role, no label). */
  decorative?: boolean
}

const warned = new Set<string>()
/** 同一组画不出的字符只警告一次（渲染里调用：去重后是幂等的，StrictMode 双渲染也只出一条）。 */
function warnOnce(text: string, missing: readonly string[]) {
  const key = missing.join('')
  if (warned.has(key)) return
  warned.add(key)
  console.warn(
    `[Lettering] no glyph for ${missing.map((ch) => JSON.stringify(ch)).join(', ')} in ${JSON.stringify(text)}; rendering plain text instead.`,
  )
}

/** Geometric industrial lettering: the text drawn as filled SVG paths in currentColor, no font file. */
export function Lettering({
  text,
  height = 12,
  stroke,
  glyphWidth,
  chamfer,
  chamferMode,
  stencil,
  tracking,
  slant,
  sidebearing,
  decorative,
  className,
  style,
  ...rest
}: LetteringProps) {
  if (!text) return null
  const missing = missingGlyphs(text)
  if (missing.length) {
    warnOnce(text, missing)
    // 回退：普通文字，字号按大写字高约 0.72em 折算，行高等于字高，跟 svg 占同样的高。
    return (
      <span
        data-slot="lettering"
        data-fallback=""
        aria-hidden={decorative || undefined}
        className={className}
        style={{ fontSize: Math.round(height / 0.72), lineHeight: `${height}px`, whiteSpace: 'nowrap', ...style }}
      >
        {text}
      </span>
    )
  }
  const set = setText(text, height, {
    stroke,
    width: glyphWidth,
    chamfer,
    chamfer_mode: chamferMode,
    stencil,
    tracking,
    slant,
    sidebearing,
  })
  const width = Number(formatCoord(set.width))
  return (
    <svg
      data-slot="lettering"
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': text })}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="currentColor"
      overflow="visible"
      className={className}
      style={{ flex: 'none', ...style }}
      {...rest}
    >
      {set.paths.map((path, index) => (
        <path key={index} d={path.d} fillRule={path.rule} />
      ))}
    </svg>
  )
}
