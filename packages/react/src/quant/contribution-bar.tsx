// SPDX-License-Identifier: MIT
// 分段贡献条（KatanaUI #484）：一根横条的全长对应满分，每段长 = 这一项贡献的分 ÷ 满分，颜色由调用方按项给（token）。
// 来自 KATANAview c094a44 的 src/analysis/adapters/ContributionBar.tsx 与 board-strength.css 的 .kc-cb*（同一作者，按 KatanaUI #316 的先例以 MIT 收进来）。
// 收进来时改了：
//   - 几何挪到 contribution-model.ts（纯函数，有单测）：超满分截在末端并记 data-overflow，负贡献画成从末端往回盖的斜纹（实心部分 = 净分）；
//   - 读屏名带上各段的数（原件只念整根的名字）；
//   - 键盘：原件只在焦点进出整根时回调；这里聚焦后 ← → 在段间走（Home / End 到头尾，Esc 回到整根），每步回调 onActive，
//     走到的段同时写进一个 aria-live 区域，读屏随键读出「项 分」；
//   - 指针：按横坐标找段（原件靠每段的 pointerenter，指针停在没画的那截轨道上时上一段一直亮着）；
//   - 颜色只读 characteristics（轨道 --k-container-track-background，段间 1px 用容器底色 --k-container-primary-background，可用 --k-cb-gap 换）。
// 不加动效：行情类的表会频繁刷新（AGENTS.md「数字、行情、表格这类高频刷新的面不加装饰动效」）。皮肤在 ../theme/contribution-bar.css。
import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { focusRing } from '../lib/focus.ts'
import {
  defaultContributionBarLabels,
  describeContribution,
  formatContribution,
  layoutContribution,
  type ContributionBarLabels,
  type ContributionPart,
} from './contribution-model.ts'

export type ContributionBarProps = {
  /** Items in drawing order; each segment's length is its value divided by `max`. */
  parts: readonly ContributionPart[]
  /** Full score: the whole bar's length in points. */
  max: number
  /** The bar's words: `label` is the accessible name (e.g. "Leader score 72, from 5 of 6 items"; the items and their points are appended), `labels` the words for the accessible name and the live readout (defaults are English), `formatValue` formats points in the accessible name (one decimal by default). */
  text: {
    label: string
    labels?: Partial<ContributionBarLabels>
    formatValue?: (value: number) => string
  }
  /** Key of the segment being looked at: it stays solid and the others dim. `null` or unknown keys dim nothing. */
  active?: string | null
  /** Called when the pointer moves onto a segment or off the bar, and on keyboard focus and arrow keys; the target is the segment or the bar (null when leaving). Giving it makes the bar focusable. */
  onActive?: (key: string | null, target: HTMLElement | null) => void
  /** Extra class on the root element. */
  className?: string
  /** Inline style on the root element. */
  style?: CSSProperties
}

const pct = (fraction: number) => `${fraction * 100}%`

export function ContributionBar({
  parts,
  max,
  text: { label, labels, formatValue = formatContribution },
  active = null,
  onActive,
  className,
  style,
}: ContributionBarProps) {
  const words = { ...defaultContributionBarLabels, ...labels }
  const layout = useMemo(() => layoutContribution(parts, max), [parts, max])
  const name = describeContribution(label, parts, words, formatValue)
  const bar = useRef<HTMLSpanElement>(null)
  // 指针上一次报给调用方的段：只在换段时回调，不每次 pointermove 都回调。
  const reported = useRef<string | null | undefined>(undefined)
  // 键盘走到的段（读屏的实时区域念它）；指针不写这里，免得读屏跟着鼠标念。
  const [spoken, setSpoken] = useState('')
  const segs = layout.segments
  const hasActive = active !== null && segs.some((seg) => seg.key === active)

  const segmentEl = (key: string) =>
    bar.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`) ?? bar.current
  const report = (key: string | null) => {
    if (reported.current === key) return
    reported.current = key
    onActive?.(key, key === null ? bar.current : segmentEl(key))
  }

  const onPointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const at = rect.width > 0 ? (event.clientX - rect.left) / rect.width : -1
    const hit = segs.find((seg) => at >= seg.start && at < seg.start + seg.width)
    report(hit?.key ?? null)
  }
  const leave = () => {
    reported.current = undefined
    onActive?.(null, null)
  }

  const step = (index: number) => {
    const seg = segs[index]
    if (!seg) return
    reported.current = seg.key
    setSpoken(words.part(seg.label, formatValue(seg.value)))
    onActive?.(seg.key, segmentEl(seg.key))
  }
  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (segs.length === 0 && event.key !== 'Escape') return
    const at = segs.findIndex((seg) => seg.key === (active ?? reported.current))
    const last = segs.length - 1
    let next: number | null = null
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = at < 0 ? 0 : Math.min(last, at + 1)
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = at < 0 ? last : Math.max(0, at - 1)
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = last
        break
      case 'Escape':
        event.preventDefault()
        reported.current = null
        setSpoken('')
        onActive?.(null, bar.current)
        return
      default:
        return
    }
    event.preventDefault()
    step(next)
  }

  const interactive = onActive !== undefined
  return (
    <>
      <span
        ref={bar}
        className={cn('k-cb', interactive && focusRing, className)}
        style={style}
        role="img"
        aria-label={name}
        data-slot="contribution-bar"
        data-active={hasActive ? active : undefined}
        data-overflow={layout.overflow || undefined}
        data-deducted={layout.deducted ? '' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onFocus={
          interactive
            ? () => {
                reported.current = null
                onActive(null, bar.current)
              }
            : undefined
        }
        onBlur={
          interactive
            ? () => {
                reported.current = undefined
                setSpoken('')
                onActive(null, null)
              }
            : undefined
        }
        onKeyDown={interactive ? onKeyDown : undefined}
        onPointerMove={interactive ? onPointerMove : undefined}
        onPointerLeave={interactive ? leave : undefined}
      >
        {segs.map((seg) => (
          <span
            key={seg.key}
            className="k-cb-seg"
            data-key={seg.key}
            data-state={hasActive ? (seg.key === active ? 'active' : 'dim') : undefined}
            data-clipped={seg.clipped || undefined}
            style={{ left: pct(seg.start), width: pct(seg.width), background: seg.color }}
          />
        ))}
        {layout.deducted && layout.deducted.width > 0 ? (
          <span
            className="k-cb-deduct"
            data-slot="contribution-deduction"
            style={{ left: pct(layout.deducted.start), width: pct(layout.deducted.width) }}
          />
        ) : null}
        {layout.overflow ? <span className="k-cb-over" data-slot="contribution-overflow" /> : null}
      </span>
      {interactive ? (
        <span className="sr-only" aria-live="polite" data-slot="contribution-live">
          {spoken}
        </span>
      ) : null}
    </>
  )
}
