// SPDX-License-Identifier: MIT
// 带出处的数字卡（KatanaUI #469）：表格里一个数的悬停卡——上面一行「名字 · 值」，下面几行「名：值」（报告期、公告日、单位、口径……），
// 再几句补充（为什么是空、还有哪些提醒），卡底一行小字（键盘怎么用）。
// 搬自 XartLab/KATANAview 提交 59f47056（PR #2854，#2851）的 src/ui/SourcedNumberCard.tsx 与 src/ui/ui.css 的 .kc-numcard*；
// 同一作者，照 KatanaUI #316 的先例以 MIT 收进来。收进来时改了：
//   - 名与值都进 dl / dt / dd（原件只有下面几行是 dl，头一行是两个 span），读屏按「名 值」成对念；没有行时不留空的 dl；
//   - 值可以带语气 tone（涨跌色跟 data-updown 走），不给就不染色：带方向的值染不染、怎么染由调用方定；
//   - 头一行的值不截不缩：值太宽时整块换到下一行、靠右；名字过长折行（overflow-wrap: anywhere）；
//   - 「名」一栏最宽 10em（窄卡上 40%），再长就在栏里折行，不再把「值」一栏挤没（原件是 max-content）；
//   - 实色底不再由应用写选择器去盖：PopoverContent / HoverCardContent 的 appearance.material="solid"（见 theme/materials.css）；
//     装着这张卡的弹层入场用 --dur-hover（theme/sourced-number-card.css 的 :has 规则），调用方不用再设 --k-in-dur；
//   - 字色只读 characteristics，两主题下对卡底的对比度都 ≥ 4.5（browser/sourced-number-card.browser.test.tsx 守着）。
// 只管样子，不管开关、定位与悬停延时：放在调用方的弹层里（KATANAview 用 Popover 锚在格上，一张表共用一张卡）。皮肤在 ../theme/sourced-number-card.css。
import type { CSSProperties, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import type { Tone } from '../lib/tone.ts'

/** One "label: value" line under the heading. `value` may hold line breaks ("\n"); each becomes its own line. */
export type SourcedNumberRow = readonly [label: string, value: string]

export type SourcedNumberCardProps = {
  /** What the number is, e.g. "P/E (TTM)". Wraps when long. */
  name: string
  /** The number as text the caller has formatted, e.g. "23.41" or "—" when missing. Never truncated. */
  value: string
  /** Colors the value as a price change (follows `data-updown`). Leave it out to keep the value uncolored. */
  tone?: Tone
  /** Everything under the heading: `rows` are "label: value" lines (report period, filing date, unit, basis…), `notes` sentences under the lines (why the value is missing, caveats), `footer` a small line at the bottom (e.g. how to move between cells with the keyboard). */
  details?: { rows?: readonly SourcedNumberRow[]; notes?: readonly string[]; footer?: ReactNode }
  /** Id for `aria-describedby` on the cell the card describes. */
  id?: string
  /** Extra class on the root element. */
  className?: string
  /** Inline style on the root element. */
  style?: CSSProperties
}

/** Hover card for one number in a table: name and value, where it comes from, and notes. Layout only; open it in your own popover. */
export function SourcedNumberCard({ name, value, tone, details, id, className, style }: SourcedNumberCardProps) {
  const { rows = [], notes = [], footer } = details ?? {}
  return (
    <div id={id} className={cn('k-numcard', className)} data-slot="sourced-number-card" style={style}>
      <dl className="k-numcard-head">
        <dt className="k-numcard-name">{name}</dt>
        <dd className="k-numcard-value" data-tone={tone}>
          {value}
        </dd>
      </dl>
      {rows.length > 0 && (
        <dl className="k-numcard-rows">
          {rows.map(([label, text], i) => (
            <div key={i} className="k-numcard-row">
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )}
      {notes.length > 0 && (
        <ul className="k-numcard-notes">
          {notes.map((note, i) => (
            <li key={i}>{note}</li>
          ))}
        </ul>
      )}
      {footer ? <div className="k-numcard-foot">{footer}</div> : null}
    </div>
  )
}
