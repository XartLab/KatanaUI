// SPDX-License-Identifier: MIT
// 图纸外框：四角十字对位标记、正文槽、底边的标题栏（标题与副标题在左，图号、页码、文件号这类字段在右，一格一项）。
// 外观只由 variant 定，尺寸三档；文字全由调用方传（字段的名字与值都是），包里不带语言。页码的写法用 sheetNumber。样式在 theme/sheet-frame.css。
import { useId, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

export type SheetFrameVariant = 'default' | 'double' | 'bare'
export type SheetFrameSize = 'default' | 'small' | 'large'

export type SheetFrameField = {
  /** 字段名（调用方的字，如「图号」）。 */
  label: string
  /** 字段值；数字按等宽 tabular 排。 */
  value: ReactNode
}

export type SheetFrameProps = {
  /** Sheet title; also the accessible name of the sheet. 标题（也是整张图纸的读屏名）。 */
  title: ReactNode
  /** Line under the title (scale, units). 标题下的一行（比例、单位）。 */
  subtitle?: ReactNode
  /** Fields on the right of the title block, one cell each, in display order. 标题栏右侧的字段，一格一项，次序即显示次序。 */
  fields?: readonly SheetFrameField[]
  /** Look: default one hairline border, double an extra inner line, bare no border. default 一道细边；double 外边内再一道（内缩 4px）；bare 不画边，只留对位标记与标题栏的分隔线。 */
  variant?: SheetFrameVariant
  /** Padding and mark size: small, default or large. 内距与标记大小：small 12px、default 16px、large 24px。 */
  size?: SheetFrameSize
  /** Body of the sheet. 正文。 */
  children?: ReactNode
  /** Extra class name on the root. */
  className?: string
}

/** 页码「02 / 03」：补零到总页数的位数（至少两位）。不是正整数时原样写。 */
export function sheetNumber(index: number, total: number): string {
  if (!Number.isInteger(index) || !Number.isInteger(total) || index < 1 || total < 1) return `${index} / ${total}`
  const digits = Math.max(2, String(total).length)
  return `${String(index).padStart(digits, '0')} / ${String(total).padStart(digits, '0')}`
}

const CORNERS = ['tl', 'tr', 'bl', 'br'] as const

function RegistrationMark({ corner }: { corner: (typeof CORNERS)[number] }) {
  return (
    <svg className="k-sheet-mark" data-corner={corner} viewBox="-6 -6 12 12" aria-hidden="true" focusable="false">
      <line x1={-6} y1={0} x2={6} y2={0} />
      <line x1={0} y1={-6} x2={0} y2={6} />
      <circle r={3} />
    </svg>
  )
}

export function SheetFrame({
  title,
  subtitle,
  fields = [],
  variant = 'default',
  size = 'default',
  children,
  className,
}: SheetFrameProps) {
  const titleId = useId()
  return (
    <section
      className={cn('k-sheet', className)}
      data-slot="sheet-frame"
      data-variant={variant}
      data-size={size}
      aria-labelledby={titleId}
    >
      {CORNERS.map((corner) => (
        <RegistrationMark key={corner} corner={corner} />
      ))}
      <div className="k-sheet-body" data-slot="sheet-body">
        {children}
      </div>
      <footer className="k-sheet-titleblock" data-slot="sheet-titleblock">
        <div className="k-sheet-heading">
          <p id={titleId} className="k-sheet-title">
            {title}
          </p>
          {subtitle !== undefined && subtitle !== null && <p className="k-sheet-subtitle">{subtitle}</p>}
        </div>
        {fields.length > 0 && (
          <dl className="k-sheet-fields">
            {fields.map((field, i) => (
              <div key={`${i}-${field.label}`} className="k-sheet-field" data-slot="sheet-field">
                <dt>{field.label}</dt>
                <dd>{field.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </footer>
    </section>
  )
}
