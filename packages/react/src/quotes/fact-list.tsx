// SPDX-License-Identifier: MIT
// 事实表（#534）：展开明细里「标签 + 等宽读数 + 时刻」一行一项的 <dl>（每项 div > dt + dd），auto-fill 每项最窄 150px。
// 搬自 KATANAview #2980 的 recap-periods.css 的 .kc-rp-facts / .kc-rp-fact（应用里是手写的 dl，同一作者，按 KatanaUI #534 以 MIT 收进来）；
// 收进来时改了：做成件，读数的涨跌给 tone（lib/tone，跟 data-updown 走），标签与时刻从三级墨色改次级墨色（#524 对比度），层次靠字号。
// 跟 KeyStats 的分别：KeyStats 是带标题、大号数值的三列卡；这里是紧凑的一行一项，标签与读数同一行，读数旁可带时刻。皮肤在 ../theme/fact-list.css。
import { cn } from '../lib/cn.ts'
import type { Tone } from '../lib/tone.ts'

/** One fact: a label, a formatted reading and an optional note such as the time it happened. */
export type FactItem = {
  /** Stable id; defaults to the label. */
  id?: string
  /** Label before the reading, e.g. "High". 标签（「最高」）。 */
  label: string
  /** The reading, already formatted, e.g. "+1.25%". 读数（调用方格式化好）。 */
  value: string
  /** Direction of the reading; only the reading is colored. Defaults to flat. 读数的涨跌。 */
  tone?: Tone
  /** Small note after the reading, usually the time, e.g. "10:42". 读数后的小字，一般是时刻。 */
  note?: string
}

export type FactListProps = {
  /**
   * The facts in reading order.
   * 几项，按阅读次序。
   */
  items: readonly FactItem[]
  /**
   * Accessible name of the list; omit when a heading next to it already names it.
   * 读屏名；旁边已有标题时不用给。
   */
  label?: string
  /** Extra class names on the root. */
  className?: string
}

/** A compact definition list: label, monospace reading and an optional time, one fact per item. */
export function FactList({ items, label, className }: FactListProps) {
  return (
    <dl className={cn('k-facts', className)} data-slot="fact-list" aria-label={label}>
      {items.map((item) => (
        <div key={item.id ?? item.label} className="k-fact" data-tone={item.tone ?? 'flat'}>
          <dt>{item.label}</dt>
          <dd>
            <span className="k-fact-value">{item.value}</span>
            {item.note ? <span className="k-fact-note">{item.note}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  )
}
