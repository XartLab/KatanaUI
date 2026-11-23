// SPDX-License-Identifier: MIT
// 公司简介卡（#147）：标题、几项事实（行业、细分行业、员工数……两列网格，灰色小标签在上、数值在下）、简介正文；正文超过 lines 行折叠，末尾一个「展开 / 收起」按钮；没有事实也没有正文时画空态。
// 功能参照 TradingView 小组件 Company Profile（tradingview.com/widget-docs，2026-11-23 读：行业、细分行业与公司简介正文），
// 画法我们自己定：正文按行数折叠（-webkit-line-clamp，默认 4 行），真的放不下才出按钮（ResizeObserver 量 scrollHeight 与 clientHeight）；
// 折叠只是视觉裁切，全文一直在 DOM 里，读屏照读全文；按钮是原生 button，带 aria-expanded 与 aria-controls。不嵌、不抄其代码与样式。
// 事实、正文、按钮字与空态文字都由调用方传，包里不带语言。
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

export type CompanyProfileFact = {
  /** Stable id; the label when omitted. */
  id?: string
  /** Small grey label above the value, such as "Sector". */
  label: string
  /** The value, already written; an em dash is drawn when omitted. */
  value?: ReactNode
}

export type CompanyProfileLabels = {
  /** Text of the button that expands the description ("Show more"). */
  more: string
  /** Text of the button that collapses it again ("Show less"). */
  less: string
  /** Text of the empty state, shown when there are no facts and no description. */
  empty: string
}

export type CompanyProfileProps = {
  /**
   * Title above the card (also its accessible name); no title when omitted.
   * 标题（也是读屏名）；不给就不写。
   */
  title?: string
  /** Facts in reading order (sector, industry, employees…). */
  facts?: readonly CompanyProfileFact[]
  /**
   * Description text; collapsed to `lines` lines when it does not fit.
   * 简介正文；放不下 lines 行就折叠。
   */
  description?: ReactNode
  /** Lines shown while collapsed, 4 by default. */
  lines?: number
  /** Whether the description is expanded (controlled). */
  expanded?: boolean
  /** Initial expanded state when uncontrolled, false by default. */
  defaultExpanded?: boolean
  /** Called with the new state when the toggle is pressed. */
  onExpandedChange?: (expanded: boolean) => void
  /** Button and empty-state texts. */
  labels: CompanyProfileLabels
  /** Extra class name on the root. */
  className?: string
}

export function CompanyProfile({
  title,
  facts = [],
  description,
  lines = 4,
  expanded: controlled,
  defaultExpanded = false,
  onExpandedChange,
  labels,
  className,
}: CompanyProfileProps) {
  const [own, setOwn] = useState(defaultExpanded)
  const expanded = controlled ?? own
  const [overflows, setOverflows] = useState(false)
  const textRef = useRef<HTMLDivElement>(null)
  const textId = useId()
  const hasText = description !== undefined && description !== null && description !== ''
  const empty = facts.length === 0 && !hasText

  // 折叠时量一次（之后随宽度变化再量）：内容高过裁切的高度才出「展开」按钮；展开后按钮一直在（用来收起）。
  useLayoutEffect(() => {
    const el = textRef.current
    if (!el || expanded) return
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [expanded, description, lines])

  const toggle = () => {
    const next = !expanded
    if (controlled === undefined) setOwn(next)
    onExpandedChange?.(next)
  }

  return (
    <section
      className={cn('k-cprofile k-mat-card', className)}
      data-slot="company-profile"
      {...(title ? { 'aria-label': title } : {})}
    >
      {title && <h3 className="k-cprofile-title">{title}</h3>}
      {empty ? (
        <p className="k-cprofile-empty" role="status">
          {labels.empty}
        </p>
      ) : (
        <>
          {facts.length > 0 && (
            <dl className="k-cprofile-facts">
              {facts.map((fact) => (
                <div key={fact.id ?? fact.label} className="k-cprofile-fact" data-slot="company-fact">
                  <dt>{fact.label}</dt>
                  <dd>{fact.value ?? '—'}</dd>
                </div>
              ))}
            </dl>
          )}
          {hasText && (
            <div className="k-cprofile-about">
              <div
                ref={textRef}
                id={textId}
                className="k-cprofile-text"
                data-clamped={expanded ? undefined : ''}
                style={{ '--cprofile-lines': lines } as CSSProperties}
              >
                {description}
              </div>
              {(expanded || overflows) && (
                <button
                  type="button"
                  className="k-cprofile-toggle"
                  aria-expanded={expanded}
                  aria-controls={textId}
                  onClick={toggle}
                >
                  {expanded ? labels.less : labels.more}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}
