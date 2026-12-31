// SPDX-License-Identifier: MIT
/**
 * Two ranked lists facing each other (outflow and inflow, sellers and buyers): bars grow outward from the middle on one shared scale.
 * 两边对着排的名次表：左边一份、右边一份（流出 / 流入、卖 / 买），各自从大到小，条从中间往两边长，两边同一个刻度，长短能直接比。
 * 跟 AttributionBars、NetBuyBar 的分工：那两个是一列一条零轴，一行一个；这里两边各是一份名次，同时看得见两头最大的，矮格子里不用滚到底。
 * 排版取 TradingView 列表的紧凑行；条垫在字下面，不另占宽，所以 200px 一边也写得下名字和数。次序、取前几名、数字写法都由调用方给。
 */
import { cn } from '../lib/cn.ts'
import { fillVar } from '../lib/fill.ts'

export type TwoWayRankItem = {
  id: string
  name: string
  /** Size of the bar; the sign is ignored because the side already says the direction. 条的长短；方向由在哪一边说，正负号不看。 */
  value: number
  /** Short second reading, such as the price change, with its own tone. 第二个短读数（如涨跌幅），窄时先收起。 */
  note?: { text: string; tone?: 'up' | 'down' }
  /** A remainder row ("12 others"): shown, not clickable, and left out of the scale. 合并行（「其他 12 个」）：照写，不能点，也不进刻度。 */
  rest?: boolean
}

export type TwoWayRankSide = { title: string; tone: 'up' | 'down'; items: readonly TwoWayRankItem[]; empty: string }

export type TwoWayRankProps = {
  /** Accessible name of the whole figure. 整块的读屏名。 */
  label: string
  /** The left side: title, tone and items in display order. 左边：标题、色调、按显示次序排好的行。 */
  left: TwoWayRankSide
  /** The right side. 右边。 */
  right: TwoWayRankSide
  /** Turns a value into its text. 数字的写法。 */
  formatValue: (value: number) => string
  /** The selected row id. 选中的那一行。 */
  selected?: string | null
  /** Called with the row and its side; rows are plain text without it. 点一行；不给就是普通文字。 */
  onSelect?: (item: TwoWayRankItem, side: 'left' | 'right') => void
  /** Extra class name on the root. */
  className?: string
}

/** 两边共用的满格：不算合并行，免得一条「其他」把别的都压短。都是合并行时才用它们自己。 */
export function twoWayMax(sides: readonly (readonly TwoWayRankItem[])[]): number {
  const all = sides.flat()
  const own = all.filter((item) => !item.rest)
  return Math.max(0, ...(own.length > 0 ? own : all).map((item) => Math.abs(item.value)).filter(Number.isFinite))
}

/** 条占这一边的几成（0–1）；有数但很小的留一丝看得见。 */
export function twoWayShare(value: number, max: number): number {
  const size = Math.abs(value)
  if (!(max > 0) || !Number.isFinite(size) || size === 0) return 0
  return Math.min(1, Math.max(0.01, size / max))
}

export function TwoWayRank({ label, left, right, formatValue, selected, onSelect, className }: TwoWayRankProps) {
  const max = twoWayMax([left.items, right.items])
  return (
    <div className={cn('k-twr', className)} data-slot="two-way-rank" role="group" aria-label={label}>
      {(['left', 'right'] as const).map((key) => {
        const side = key === 'left' ? left : right
        return (
          <section key={key} className="k-twr-side" data-side={key} data-tone={side.tone} aria-label={side.title}>
            <h4 className="k-twr-title">{side.title}</h4>
            {side.items.length === 0 ? (
              <p className="k-twr-empty">{side.empty}</p>
            ) : (
              <ul className="k-twr-list">
                {side.items.map((item) => {
                  const body = (
                    <>
                      <i className="k-twr-bar" aria-hidden="true" style={fillVar(twoWayShare(item.value, max))} />
                      <span className="k-twr-name">{item.name}</span>
                      {item.note && (
                        <span className="k-twr-note" data-tone={item.note.tone}>
                          {item.note.text}
                        </span>
                      )}
                      <b className="k-twr-value">{formatValue(item.value)}</b>
                    </>
                  )
                  return (
                    <li key={item.id} data-id={item.id}>
                      {onSelect && !item.rest ? (
                        <button /* motion-ok: 行里是价格金额，不给重量反馈，按下只换底色 */
                          type="button"
                          className="k-twr-row"
                          title={item.name}
                          aria-pressed={item.id === selected}
                          onClick={() => onSelect(item, key)}
                        >
                          {body}
                        </button>
                      ) : (
                        <div className="k-twr-row" data-rest={item.rest || undefined} title={item.name}>
                          {body}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}
