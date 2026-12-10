// SPDX-License-Identifier: MIT
// 一句话导语（#376 HUD 组件族 B）：研读复盘「Tufte 小多图纸面」开头那一段——把当下说成一句话，数值嵌在句子里、旁边一根字高的迷你线（Tufte 的 word-sized graphics），
// 异常处一个上标注号链到 Sidenotes。语法取自方向样张 direction-previews/dir-2 顶部那段。
// 调用方给片段数组（文字 / 数值带色调 / 迷你线 / 上标注号），件只管排版：衬线正文栈（serif，默认开，可关）、20px / 行高 1.75、数字 tabular-nums。
// 颜色只上数字与异常（up / down 跟 data-updown 走，danger 是危险色）；迷你线是正文次要色，末点一个 2px 圆点。没有 warn 色调：Paper 下琥珀小字不到 4.5:1，
// 要提醒的事用上标链到旁注、在旁注里带灯与词。Paper 下放在 --k-container-primary-background（纸面）上，涨色才够 4.5:1（放在 surface-base 上只有 4.14）。
import { Fragment } from 'react'
import { cn } from '../../lib/cn.ts'
import { linePath, makePlot, PLOT_W, extent } from '../../lib/chart/series-geometry.ts'
import type { Tone } from '../../lib/tone.ts'
import { SidenoteRef } from '../sidenotes/sidenotes.tsx'

/** 迷你线的 viewBox 高；画出来的大小跟字号走（0.7em 高、2.6em 宽）。 */
const SPARK_H = 10

export type LedeSegment =
  | string
  | {
      kind: 'value'
      /** Formatted number text. 写好的数。 */
      text: string
      /** up / down follow data-updown; danger is the danger color; flat or omitted is the body color. 色调。 */
      tone?: Tone | 'danger'
    }
  | {
      kind: 'spark'
      /** Values oldest first; null breaks. 从旧到新的值。 */
      values: readonly (number | null)[]
      /** Accessible text of the line, e.g. "rose through the afternoon". 这根线的读屏文字。 */
      label: string
    }
  | {
      kind: 'ref'
      /** Sidenote id. 旁注 id。 */
      id: string
      /** Number shown. 编号。 */
      mark: string
    }

export type NarrativeLedeProps = {
  /** The sentence as segments: text, values, mini lines and note marks. 句子的片段。 */
  segments: readonly LedeSegment[]
  /**
   * Use the serif text stack ("Noto Serif CJK SC", "Source Han Serif SC", serif); false uses the sans body stack.
   * 用衬线正文栈（默认开）；关掉用无衬线正文栈。
   */
  serif?: boolean
  /** Extra class on the root. 根上加的类。 */
  className?: string
}

const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

function InlineSpark({ values, label }: { values: readonly (number | null)[]; label: string }) {
  const range = extent(values.filter(finite))
  const plot = makePlot(values.length, range[1] > range[0] ? range : [range[0] - 1, range[1] + 1], {
    height: SPARK_H,
    padTop: 1,
    padBottom: 1,
    exact: true,
  })
  const lastIndex = values.findLastIndex(finite)
  return (
    <span className="k-lede-spark" role="img" aria-label={label} data-slot="lede-spark">
      <svg viewBox={`0 0 ${PLOT_W} ${SPARK_H}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={linePath(values, plot)} />
      </svg>
      {lastIndex >= 0 && (
        <i
          className="k-lede-spark-end"
          style={{
            left: `${(plot.xAt(lastIndex) / PLOT_W) * 100}%`,
            top: `${(plot.yAt(values[lastIndex] as number) / SPARK_H) * 100}%`,
          }}
        />
      )}
    </span>
  )
}

export function NarrativeLede({ segments, serif = true, className }: NarrativeLedeProps) {
  return (
    <p className={cn('k-lede', className)} data-slot="narrative-lede" data-serif={serif || undefined}>
      {segments.map((segment, i) => {
        if (typeof segment === 'string') return <Fragment key={i}>{segment}</Fragment>
        if (segment.kind === 'value')
          return (
            <span key={i} className="k-lede-value" data-tone={segment.tone ?? 'flat'}>
              {segment.text}
            </span>
          )
        if (segment.kind === 'spark') return <InlineSpark key={i} values={segment.values} label={segment.label} />
        return <SidenoteRef key={i} id={segment.id} mark={segment.mark} />
      })}
    </p>
  )
}
