// SPDX-License-Identifier: MIT
import { useRef, useState } from 'react'
import { cn } from '../lib/cn.ts'
import { ListBox, type ListBoxGroup } from '../patterns/list-box.tsx'
import { Input } from '../primitives/input.tsx'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { chartStatus, type ChartErrorInfo } from '../lib/chart/chart-kit/chart-status.ts'
import { ChartState } from '../lib/chart/chart-kit/chart-state.tsx'
import { useChartTier } from '../lib/chart/chart-kit/use-chart-tier.ts'
import { chartStatus, type ChartErrorInfo } from '../lib/chart/chart-kit/chart-status.ts'
import { Sparkline } from '../quotes/sparkline.tsx'
import { cnLabelsZh, type FormulaPanelLabels } from './labels.ts'
import { DASH } from './value.ts'

export type FormulaCondition = {
  /** Condition name. */
  name: string
  /** Observed value, formatted text with units, or null when missing. */
  actual: number | string | null
  /** Comparison operator as displayed. */
  operator: string
  /** Target value or formatted text with units. */
  threshold: number | string | null
  /** Caller-supplied result, distinguishing missing data from failure. */
  status: 'pass' | 'fail' | 'missing'
}

export type FormulaItem = {
  /** Unique identifier across all groups. */
  id: string
  /** Searchable display name. */
  name: string
  /** Searchable group name. */
  group: string
  /** Number of matching stocks, or null when unavailable. */
  count: number | null
  /** Change in match count since the previous day. */
  delta: number | null
  /** Historical counts from oldest to newest, with nulls for gaps. */
  trend: readonly (number | null)[]
  /** Description shown for the selected formula. */
  description?: string
  /** Evaluated conditions in display order. */
  conditions: readonly FormulaCondition[]
}

const zh = cnLabelsZh.formulaPanel

export type FormulaPanelProps = {
  /** Formulas grouped in order of first appearance. */
  items: readonly FormulaItem[]
  /** Selected formula ID, preserved when filtering the list. */
  value: string | null
  /** Called with the newly selected formula ID. */
  onValueChange: (id: string) => void
  /** Panel and condition labels, in Simplified Chinese by default. */
  labels?: FormulaPanelLabels
  /**
   * Loading: the body shows a loading marker after 200ms (chart contract); the root gets aria-busy.
   * 加载中：主体换成 160px 的框，200ms 后出加载标记（图表契约「三种状态」）。
   */
  loading?: boolean
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string
  /** Error: wins over loading and empty; title, description, raw error and retry. 出错：盖住加载与空。 */
  error?: ChartErrorInfo
  /**
   * Loading: a loading marker covers the body after 200ms (chart contract); the root gets aria-busy.
   * Keep passing the previous data while refreshing so the frame keeps its height.
   * 加载中：状态层盖住主体，200ms 后出加载标记（图表契约「三种状态」）；没有数据时主体高 160px，刷新时照传旧数据，外框不跳。
   */
  loading?: boolean
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string
  /** Error: wins over loading and empty; title, description, raw error and retry. 出错：盖住加载与空。 */
  error?: ChartErrorInfo
  /** Extra class names. */
  className?: string
}

function trendLabel(name: string, trend: readonly (number | null)[]) {
  const finite = trend.filter((value): value is number => value !== null && Number.isFinite(value))
  return finite.length === 0 ? `${name} ${DASH}` : `${name} ${Math.min(...finite)}–${Math.max(...finite)}`
}

function reading(value: number | string | null) {
  return value === null || (typeof value === 'number' && !Number.isFinite(value)) ? DASH : value
}

export type FormulaConditionsProps = {
  /** Conditions to display, including actual and threshold values. */
  conditions: readonly FormulaCondition[]
  /** Condition labels, in Simplified Chinese by default. */
  labels?: FormulaPanelLabels
}

export function FormulaConditions({ conditions, labels = zh }: FormulaConditionsProps) {
  if (!conditions.length) return <p role="status">{labels.noConditions}</p>
  return (
    <div className="k-formula-scroll">
      <table className="k-formula-conditions" data-slot="formula-conditions">
        <thead>
          <tr>
            <th>{labels.condition}</th>
            <th>{labels.actual}</th>
            <th>{labels.operator}</th>
            <th>{labels.threshold}</th>
            <th>{labels.result}</th>
          </tr>
        </thead>
        <tbody>
          {conditions.map((row, index) => (
            <tr key={index}>
              <th scope="row">{row.name}</th>
              <td>{reading(row.actual)}</td>
              <td>{row.operator}</td>
              <td>{reading(row.threshold)}</td>
              <td data-status={row.status}>{labels[row.status]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function FormulaPanel({
  items,
  value,
  onValueChange,
  labels = zh,
  loading,
  loadingText,
  error,
  className,
}: FormulaPanelProps) {
  const [query, setQuery] = useState('')
  // 状态层按盖住的那块的高度选档：有公式但搜不到时只剩「没有匹配」一行（约 40px），默认 full 档的标题与重试钮
  // 上下排会被裁掉，minimal 档把两者排成一行（Codex 审 #496）。
  const cover = useRef<HTMLDivElement>(null)
  const tier = useChartTier(cover)
  const term = query.trim().toLowerCase()
  const selected = items.find((item) => item.id === value)
  const groups = new Map<string, ListBoxGroup['options'][number][]>()
  for (const item of items) {
    const { id, name, group, count, delta, trend } = item
    if (term && ![name, group, id, item.description].some((text) => text?.toLowerCase().includes(term))) continue
    let options = groups.get(group)
    if (!options) {
      options = []
      groups.set(group, options)
    }
    options.push({
      id,
      label: name,
      trailing: (
        <span className="k-formula-readings">
          <strong title={labels.count}>{reading(count)}</strong>
          <span title={labels.delta}>
            {delta !== null && Number.isFinite(delta) && delta > 0 ? `+${delta}` : reading(delta)}
          </span>
          <span>
            {trend.length > 0 && (
              <Sparkline
                label={trendLabel(labels.count, trend)}
                values={trend}
                variant="line"
                tone="flat"
                width={54}
                height={18}
              />
            )}
          </span>
        </span>
      ),
    })
  }
  const status = chartStatus({ loading, loadingText, error }, true)
  if (status.covered) {
    return (
      <div className={cn('k-formula', className)} data-slot="formula-panel" aria-busy={loading || undefined}>
        <div className="k-chart-frame">
          <ChartState state={status.state} {...status.overlay} />
        </div>
      </div>
    )
  }
  // 空、加载与出错盖住搜索框以下（#474）：搜索框一直在原处，刷新时焦点与已输的字不丢（报错就地，不挪控件）。
  // 列表与详情照挂着、只是看不见，外框高度不变；一个公式都没有时列表区高 160px，空、加载、出错三态一样高。
  // 有公式但搜不到仍是列表自己的「没有匹配」。
  const status = chartStatus({ loading, loadingText, error, emptyText: labels.empty }, items.length > 0)
  return (
    <div
      className={cn('k-formula', className)}
      data-slot="formula-panel"
      data-covered={status.covered || undefined}
      aria-busy={loading || undefined}
    >
      <div className="k-formula-rail">
        <Input
          size="sm"
          type="search"
          aria-label={labels.search}
          placeholder={labels.search}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="k-formula-body" data-empty={items.length === 0 || undefined}>
          <ListBox
            label={labels.list}
            maxHeight={320}
            items={Array.from(groups, ([title, options]) => ({ id: title, title, options }))}
            value={value === null ? [] : [value]}
            onValueChange={([id]) => {
              if (id !== undefined) onValueChange(id)
            }}
            emptyLabel={items.length ? labels.noMatch : labels.empty}
          />
        </div>
      </div>
      {selected && (
        <section className="k-formula-detail" aria-label={selected.name}>
          <strong>{selected.name}</strong>
          {selected.description && <p>{selected.description}</p>}
          <FormulaConditions conditions={selected.conditions} labels={labels} />
        </section>
      )}
      <div className="k-formula-cover" ref={cover}>
        <ChartState state={status.state} tier={tier} {...status.overlay} />
      </div>
    </div>
  )
}
