// SPDX-License-Identifier: MIT
// HUD 读数组（#376 HUD 组件族 B）：一组「标签 / 值 / 涨跌」，日常 HUD 的指数读数、关键数字；语法取自方向样张 direction-previews/dir-1（「行情 · 上证分时」三行指数）。
// 规则（主人 2026-12-10 选定「终末地左线终端」）：标签 12px 次要色；关键读数比标签大两档以上（md 15px、lg 28px 窄体），不超过标签的 3 倍（36px）；
// 涨跌色只上涨跌那一列，值本身是主前景色；数字一律走 lib/chart/format、tabular-nums。
// 列宽按「最大可能位数」预留：每个值格里叠一层看不见的占位（reserve 的格式化文字），格宽取占位与当前值的大者，所以值从 9.99 跳到 10,000.00 列不挪
// （几何不变量 browser/state-geometry）。数值变了原地换字，背后闪一次方向底色（共用 .k-live-flash，时长压到 --dur-reorder 240ms，≤300ms，不循环）。
// 值的拉丁窄体字先用 --font-display（Barlow Condensed）；renderValue 槽留给 Lettering（合并后主会话换）。
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { formatPercentChange, formatPrice, toneOf } from '../../lib/chart/format/index.ts'
import { useValueFlash } from '../../lib/live.ts'
import type { Tone } from '../../lib/tone.ts'
import { SidenoteRef } from '../sidenotes/sidenotes.tsx'

export type HudReadoutItem = {
  key: string
  /** Label text. 标签。 */
  label: string
  /** The value; null or not finite writes a dash. 值；没有写「—」。 */
  value: number | null
  /** Change, in percent by default (1.5 is 1.5%); omitted: no change column for this row. 涨跌（默认是百分数）；不给这一行没有涨跌。 */
  delta?: number | null
  /**
   * Widest value this readout can show (a number, formatted like the value, or ready text); its width is reserved so the column never moves.
   * 这个读数可能出现的最宽的值（数，按值的写法格式化；或现成的字）：按它预留宽度，列不挪。
   */
  reserve?: number | string
  /** Override the change color (defaults to the sign of delta). 盖掉涨跌色（默认按 delta 的正负）。 */
  tone?: Tone
  /** Superscript linking to a Sidenote. 链到旁注的上标。 */
  note?: { id: string; mark: string }
}

export type HudReadoutProps = {
  /** The readouts, in order. 读数，按顺序。 */
  items: readonly HudReadoutItem[]
  /** Accessible name of the group (required). 读屏名。 */
  label: string
  /** rows: label left, value and change right (one per line); columns: one readout per column. 行排或列排。 */
  layout?: 'rows' | 'columns'
  /** md: value 15px; lg (default): value 28px condensed. 值的字号档。 */
  size?: 'md' | 'lg'
  /** Value text; defaults to a price with 2 decimals. 值的写法，默认两位小数。 */
  formatValue?: (value: number, item: HudReadoutItem) => string
  /** Change text; defaults to formatPercentChange. 涨跌的写法。 */
  formatDelta?: (value: number, item: HudReadoutItem) => string
  /**
   * Draws the value text (for display lettering); receives the formatted text. Also used for the hidden width reserve.
   * 画值的槽（换显示字体，如 Lettering）：拿到写好的字。占位层也用它画，宽度才对得上。
   */
  renderValue?: (text: string, item: HudReadoutItem) => ReactNode
  /** Widest change text to reserve; defaults to formatDelta(-99.99). 涨跌列预留的最宽文字。 */
  deltaReserve?: string
  /** Extra class on the root. 根上加的类。 */
  className?: string
}

const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value)

const defaultValue = (value: number) => formatPrice(value, { precision: 2 })
const defaultDelta = (value: number) => formatPercentChange(value)

/** 一格：看不见的占位与当前值叠在同一个网格格子里，格宽取两者大者。 */
function Reserved({ text, reserve, className }: { text: ReactNode; reserve: ReactNode; className: string }) {
  return (
    <span className={cn('k-hud-cell', className)}>
      <span className="k-hud-sizer" aria-hidden="true">
        {reserve}
      </span>
      <span className="k-hud-text">{text}</span>
    </span>
  )
}

function Readout({
  item,
  formatValue,
  formatDelta,
  renderValue,
  deltaReserve,
}: {
  item: HudReadoutItem
  formatValue: NonNullable<HudReadoutProps['formatValue']>
  formatDelta: NonNullable<HudReadoutProps['formatDelta']>
  renderValue?: HudReadoutProps['renderValue']
  deltaReserve: string
}) {
  const flash = useValueFlash(item.value)
  const text = finite(item.value) ? formatValue(item.value, item) : '—'
  const reserveText =
    item.reserve === undefined ? '' : typeof item.reserve === 'number' ? formatValue(item.reserve, item) : item.reserve
  const draw = (t: string) => (renderValue ? renderValue(t, item) : t)
  const tone = item.tone ?? (finite(item.delta) ? toneOf(item.delta, 2) : 'flat')
  return (
    <div className="k-hud-item" data-slot="hud-readout-item" data-key={item.key}>
      <dt className="k-hud-label">
        {item.label}
        {item.note && <SidenoteRef id={item.note.id} mark={item.note.mark} />}
      </dt>
      <dd className="k-hud-value-dd">
        <Reserved
          className="k-hud-value"
          reserve={draw(reserveText)}
          text={
            <span key={flash.key} className="k-hud-value-text k-live-flash" data-flash={flash.flash ?? undefined}>
              {draw(text)}
            </span>
          }
        />
      </dd>
      {item.delta === undefined ? (
        <dd className="k-hud-delta-dd" aria-hidden="true" />
      ) : (
        <dd className="k-hud-delta-dd">
          <Reserved
            className="k-hud-delta"
            reserve={deltaReserve}
            text={
              <span data-tone={tone} data-slot="hud-readout-delta">
                {finite(item.delta) ? formatDelta(item.delta, item) : '—'}
              </span>
            }
          />
        </dd>
      )}
    </div>
  )
}

export function HudReadout({
  items,
  label,
  layout = 'rows',
  size = 'lg',
  formatValue = defaultValue,
  formatDelta = defaultDelta,
  renderValue,
  deltaReserve,
  className,
}: HudReadoutProps) {
  return (
    <dl
      className={cn('k-hud', className)}
      data-slot="hud-readout"
      data-layout={layout}
      data-size={size}
      aria-label={label}
      style={layout === 'columns' ? { gridTemplateColumns: `repeat(${Math.max(1, items.length)}, auto)` } : undefined}
    >
      {items.map((item) => (
        <Readout
          key={item.key}
          item={item}
          formatValue={formatValue}
          formatDelta={formatDelta}
          renderValue={renderValue}
          deltaReserve={deltaReserve ?? formatDelta(-99.99, item)}
        />
      ))}
    </dl>
  )
}
