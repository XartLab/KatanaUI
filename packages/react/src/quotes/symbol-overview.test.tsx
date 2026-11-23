// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { CompareBar, RangeBar } from './range-bar.tsx'
import { KeyStats } from './key-stats.tsx'
import { formatPerformance, PerformanceStrip } from './performance-strip.tsx'
import { SymbolOverview } from './symbol-overview.tsx'
import { changedTail, nextSort, sortRows } from './watchlist-model.ts'
import { Watchlist } from './watchlist.tsx'

describe('品种概览', () => {
  it('formatPerformance：千以上写 K%、M%，空值写「—」', () => {
    expect(formatPerformance(12.5)).toBe('+12.50%')
    expect(formatPerformance(-3)).toBe('-3.00%')
    expect(formatPerformance(1840.2)).toBe('+1.84K%')
    expect(formatPerformance(-2500000)).toBe('-2.50M%')
    expect(formatPerformance(null)).toBe('—')
  })

  it('PerformanceStrip：选中的格 aria-pressed，涨跌上色标记', () => {
    const out = renderToStaticMarkup(
      <PerformanceStrip
        label="p"
        value="b"
        items={[
          { key: 'a', label: 'A', change: 1 },
          { key: 'b', label: 'B', change: -1 },
        ]}
      />,
    )
    expect(out).toMatch(/data-key="b"[^>]*aria-pressed="true"/)
    expect(out).toContain('data-tone="down"')
  })

  it('changedTail：只取从第一位不同起的尾数', () => {
    expect(changedTail('212.40', '212.46')).toEqual({ head: '212.4', tail: '6' })
    expect(changedTail('1,044.10', '1,043.90')).toEqual({ head: '1,04', tail: '3.90' })
    expect(changedTail('99.99', '100.01').head).toBe('')
    expect(changedTail('5.00', '5.00').tail).toBe('')
  })

  it('nextSort 循环与 sortRows', () => {
    const asc = nextSort(null, 'last')
    expect(asc).toEqual({ key: 'last', dir: 'asc' })
    expect(nextSort(asc, 'last')).toEqual({ key: 'last', dir: 'desc' })
    expect(nextSort({ key: 'last', dir: 'desc' }, 'last')).toBeNull()
    const rows = [
      { code: 'B', last: 2, change: 0, changePct: 0 },
      { code: 'A', last: 3, change: 0, changePct: 0 },
      { code: 'C', last: 1, change: 0, changePct: 0 },
    ]
    expect(sortRows(rows, { key: 'last', dir: 'asc' }).map((r) => r.code)).toEqual(['C', 'B', 'A'])
    expect(sortRows(rows, { key: 'symbol', dir: 'asc' }).map((r) => r.code)).toEqual(['A', 'B', 'C'])
    expect(sortRows(rows, null).map((r) => r.code)).toEqual(['B', 'A', 'C'])
  })

  it('Watchlist / KeyStats / RangeBar / CompareBar 渲染结构', () => {
    const labels = {
      columns: { symbol: 'Symbol', last: 'Last', chg: 'Chg', chgPct: 'Chg%' },
      list: 'w',
      empty: 'none',
      flag: () => 'flag',
    }
    const w = renderToStaticMarkup(
      <Watchlist labels={labels} rows={[{ key: 'a', code: 'AAA', last: 1, change: 0.1, changePct: 1 }]} />,
    )
    expect(w).toContain('Chg%')
    expect(renderToStaticMarkup(<Watchlist labels={labels} rows={[]} />)).toContain('none')
    const k = renderToStaticMarkup(<KeyStats title="Key stats" items={[{ key: 'x', label: 'L', badge: 'Mega cap' }]} />)
    expect(k).toContain('Mega cap')
    expect(k).toContain('—')
    expect(
      renderToStaticMarkup(<RangeBar low={0} high={10} value={5} label="r" marker="triangle" title="T" />),
    ).toContain('data-marker="triangle"')
    expect(
      renderToStaticMarkup(
        <CompareBar a={{ label: 'a', value: 50, text: '50' }} b={{ label: 'b', value: 100, text: '100' }} label="c" />,
      ),
    ).toContain('width:50%')
  })
})

describe('SymbolOverview 多品种走势卡', () => {
  const items = [
    { id: 'a', symbol: 'AAA', last: 11.8, change: 0.2, changePct: 1.72, values: [10, 10.4, 11, 11.8] },
    { id: 'b', symbol: 'BBB', last: 20.4, change: -0.3, changePct: -1.45, values: [22, 21.6, 21.1, 20.4] },
    { id: 'c', symbol: 'CCC', last: 5, change: 0, changePct: 0, values: [5, null, null, null] },
  ]
  const labels = { card: 'card', symbols: 'syms', ranges: 'rng', chart: 'chart', percent: 'pct', empty: 'none' }
  const ranges = [
    { id: '1d', label: '1D' },
    { id: '1m', label: '1M' },
  ]
  const times = [0, 1, 2, 3].map((i) => Date.UTC(2026, 10, 17 + i))
  const day = (time: number) => new Date(time).toISOString().slice(0, 10)

  it('品种页签：tablist 里一只一个 tab，选中的 aria-selected、唯一的 Tab 停靠点；页签写代码、最新价与涨跌幅', () => {
    const out = renderToStaticMarkup(<SymbolOverview items={items} defaultValue="b" ranges={ranges} labels={labels} />)
    expect(out).toContain('role="tablist" aria-label="syms"')
    expect(out.match(/role="tab"/g)).toHaveLength(3)
    expect(out).toMatch(/aria-selected="true" tabindex="0"[^>]*data-id="b"/)
    expect(out.match(/tabindex="-1"/g)).toHaveLength(2)
    expect(out).toContain('20.40')
    expect(out).toContain('-1.45%')
    // 图是 tabpanel，名字取选中的页签。
    const tab = out.match(/id="([^"]+)" aria-selected="true"/)![1]
    expect(out).toContain(`role="tabpanel" aria-labelledby="${tab}"`)
  })

  it('价格模式：只画选中那只，线色跟区间涨跌；area 有面积、line 没有', () => {
    const area = renderToStaticMarkup(<SymbolOverview items={items} defaultValue="b" labels={labels} />)
    expect(area.match(/data-slot="symbol-overview-line"/g)).toHaveLength(1)
    expect(area).toContain('data-tone="down"')
    expect(area).toContain('data-slot="symbol-overview-area"')
    const line = renderToStaticMarkup(<SymbolOverview items={items} variant="line" labels={labels} />)
    expect(line).toContain('data-tone="up"')
    expect(line).not.toContain('data-slot="symbol-overview-area"')
  })

  it('百分比模式：有两个以上有效值的品种都叠上来，选中那只最后画；页签多一道序列色；0% 一道线', () => {
    const out = renderToStaticMarkup(<SymbolOverview items={items} defaultValue="a" defaultPercent labels={labels} />)
    const ids = [...out.matchAll(/data-slot="symbol-overview-line" data-id="(\w)" data-active="(\w+)"/g)].map(
      (m) => `${m[1]}:${m[2]}`,
    )
    expect(ids).toEqual(['b:false', 'a:true'])
    expect(out.match(/class="k-symov-swatch"/g)).toHaveLength(3)
    expect(out).toContain('var(--series-2)')
    expect(out).toContain('data-slot="symbol-overview-zero"')
    expect(out).not.toContain('data-slot="symbol-overview-area"')
    expect(out).toContain('aria-pressed="true"')
  })

  it('图是 slider：没悬停时读最新一格（时刻、代码与数）', () => {
    const price = renderToStaticMarkup(
      <SymbolOverview items={items} times={times} formatTime={day} formatTick={day} labels={labels} />,
    )
    expect(price).toContain('role="slider" aria-label="chart"')
    expect(price).toContain('aria-valuemax="3" aria-valuenow="3" aria-valuetext="2026-11-20, AAA 11.80"')
    expect(price.match(/data-slot="symbol-overview-xaxis"/g)).toHaveLength(1)
    const percent = renderToStaticMarkup(<SymbolOverview items={items} defaultPercent labels={labels} />)
    expect(percent).toContain('aria-valuetext="AAA +18.00%, BBB -7.27%"')
  })

  it('没有走势数据：图的位置只留「—」，读屏读 labels.empty；不给 percent 文字就没有「%」开关', () => {
    const { percent: _, ...plain } = labels
    const out = renderToStaticMarkup(<SymbolOverview items={items} defaultValue="c" labels={plain} />)
    expect(out).toContain('role="img" aria-label="none"')
    expect(out).not.toContain('role="slider"')
    expect(out).not.toContain('data-slot="toggle"')
  })

  it('区间页签：调用方给的区间，默认选第一个', () => {
    const out = renderToStaticMarkup(<SymbolOverview items={items} ranges={ranges} labels={labels} />)
    expect(out).toMatch(/aria-pressed="true"[^>]*data-range="1d"|data-range="1d"[^>]*aria-pressed="true"/)
    expect(out).toContain('aria-label="rng"')
    expect(renderToStaticMarkup(<SymbolOverview items={[]} labels={labels} />)).toBe('')
  })
})
