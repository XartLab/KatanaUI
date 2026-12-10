// SPDX-License-Identifier: MIT
// HudPanel / HudReadout（#373）：切角卡片与标签数值行，从 HoloDepth（#371）的 HUD 卡里抽出来，样子照旧（theme/hud.css）。
// 卡是普通 HTML：标题是真标题、读数是 dl，读屏照读、可选中；顶边强调条是 ::before，不进读屏。件里不放任何文字，标题与读数都由调用方传。
// 标题与数值放不下时省略号，字符串的全文写进 title（悬停看得到）。
import { cn } from '../../lib/cn.ts'
import { memo, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from 'react'
import { useHudTone, type HudTone } from './hud-stage.tsx'

export type HudPanelProps = Omit<ComponentPropsWithoutRef<'div'>, 'title'> & {
  /** Heading at the top; omit for a panel without one. 卡的标题，不给就没有。 */
  title?: ReactNode
  /** Heading element for the title. 标题用哪一级（默认 h3）。 */
  titleAs?: 'h2' | 'h3' | 'h4' | 'p'
  /** Vertical skew in degrees (e.g. ±4 for a panel seen at an angle). 竖向斜切的角度，0 是不斜。 */
  skew?: number
  /** Colour scheme; defaults to the enclosing HudStage, else cyan. 色调，默认跟 HudStage。 */
  tone?: HudTone
}

/** A cut-corner HUD card with an accent bar on the top edge. 切角卡片，顶边一道强调条。 */
export function HudPanel({
  title,
  titleAs: Title = 'h3',
  skew = 0,
  tone,
  className,
  style,
  children,
  ...rest
}: HudPanelProps) {
  const t = useHudTone(tone)
  return (
    <div
      className={cn('k-hud k-hud-panel', className)}
      data-slot="hud-panel"
      data-tone={t}
      style={skew ? ({ ...style, '--hud-skew': `${skew}deg` } as CSSProperties) : style}
      {...rest}
    >
      <div className="k-hud-panel-body">
        {title !== undefined && title !== null ? (
          <Title className="k-hud-panel-title" title={typeof title === 'string' ? title : undefined}>
            {title}
          </Title>
        ) : null}
        {children}
      </div>
    </div>
  )
}

/** One readout row: label, then value. 一行读数：标签、数值。 */
export type HudReadoutRow = readonly [label: ReactNode, value: ReactNode]

export type HudReadoutProps = Omit<ComponentPropsWithoutRef<'dl'>, 'children'> & {
  /** Label and value per row; values use tabular figures and are right-aligned. 每行的标签与数值（等宽数字、右对齐）。 */
  rows: readonly HudReadoutRow[]
  /** Colour scheme; defaults to the enclosing HudStage, else cyan. 色调，默认跟 HudStage，都没有是青。 */
  tone?: HudTone
}

/** Label–value rows (a `<dl>`). memo: rows that did not change are not re-rendered when the stage moves. 标签与数值的行。 */
export const HudReadout = memo(function HudReadout({ rows, tone, className, ...rest }: HudReadoutProps) {
  const t = useHudTone(tone)
  return (
    <dl className={cn('k-hud k-hud-readout', className)} data-slot="hud-readout" data-tone={t} {...rest}>
      {rows.map(([k, v], i) => (
        <div key={i} style={{ display: 'contents' }}>
          <dt>{k}</dt>
          <dd title={typeof v === 'string' ? v : undefined}>{v}</dd>
        </div>
      ))}
    </dl>
  )
})
