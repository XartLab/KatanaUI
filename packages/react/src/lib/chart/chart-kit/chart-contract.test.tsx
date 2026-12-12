// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { ChartLegend, ChartLegendLayout } from './chart-legend.tsx'
import {
  entryState,
  foldLegend,
  LEGEND_MAX_ITEMS,
  LEGEND_RIGHT_MIN_WIDTH,
  soloEntry,
  splitLabel,
  toggleEntry,
  type LegendItem,
} from './chart-legend-model.ts'
import { ChartState } from './chart-state.tsx'
import { nearestKey, nearestRows, sharedRows, tooltipRows, type TooltipSeries } from './tooltip-rows.ts'
import {
  CHART_TIER_COMPACT_MIN,
  CHART_TIER_FULL_MIN,
  CHART_TIER_HYSTERESIS,
  chartTickCount,
  chartTierOf,
  chartTierParts,
  nextChartTier,
} from './use-chart-tier.ts'

// 图表契约 A（XartLab/KatanaUI#281 / #282）：变矮的三档、图例的折叠与显隐、提示框两种模式、三种状态的结构。

const css = (name: string) => readFileSync(new URL(`../../../theme/${name}`, import.meta.url), 'utf8')

const items = (count: number, name = (i: number) => `series-${i + 1}`): LegendItem[] =>
  Array.from({ length: count }, (_, i) => ({
    key: `k${i + 1}`,
    label: name(i),
    color: `var(--series-${Math.min(i + 1, 7)})`,
  }))

describe('变矮的三档（use-chart-tier）', () => {
  it('阈值是 160 与 50：≥160 全画，50–160 不画图例与右上角按钮，<50 只画数据', () => {
    expect([CHART_TIER_FULL_MIN, CHART_TIER_COMPACT_MIN]).toEqual([160, 50])
    expect(chartTierOf(300)).toBe('full')
    expect(chartTierOf(160)).toBe('full')
    expect(chartTierOf(159.9)).toBe('compact')
    expect(chartTierOf(50)).toBe('compact')
    expect(chartTierOf(49.9)).toBe('minimal')
    expect(chartTierOf(0)).toBe('full') // 还没排版
    expect(chartTierParts('full')).toEqual({ axes: true, annotations: true, legend: true, actions: true })
    expect(chartTierParts('compact')).toEqual({ axes: true, annotations: false, legend: false, actions: false })
    expect(chartTierParts('minimal')).toEqual({ axes: false, annotations: false, legend: false, actions: false })
  })

  it('从 300 拖到 40：每个高度的档只往低走，不回头；往矮走一个 px 都不迁就', () => {
    let tier = chartTierOf(300)
    const seen: string[] = [tier]
    for (let h = 300; h >= 40; h -= 1) {
      const next = nextChartTier(tier, h)
      if (next !== tier) seen.push(next)
      tier = next
    }
    expect(seen).toEqual(['full', 'compact', 'minimal'])
    expect(nextChartTier('full', 160)).toBe('full')
    expect(nextChartTier('full', 159)).toBe('compact')
    expect(nextChartTier('compact', 49)).toBe('minimal')
  })

  it('往高走要多越过余量；静止时（档与高度一致）等于 chartTierOf', () => {
    expect(nextChartTier('compact', 160)).toBe('compact')
    expect(nextChartTier('compact', 160 + CHART_TIER_HYSTERESIS)).toBe('full')
    expect(nextChartTier('minimal', 50)).toBe('minimal')
    expect(nextChartTier('minimal', 50 + CHART_TIER_HYSTERESIS)).toBe('compact')
    for (const h of [10, 49, 50, 100, 159, 160, 400]) expect(nextChartTier(chartTierOf(h), h)).toBe(chartTierOf(h))
  })
})

describe('纵轴刻度数随高度', () => {
  it('越矮刻度越少：<110 取 2，<150 取 3，否则 4（#289 按真实面板高度校过）', () => {
    expect([40, 109, 110, 149, 150, 300].map(chartTickCount)).toEqual([2, 2, 3, 3, 4, 4])
  })
})

describe('图例的纯逻辑（chart-legend-model）', () => {
  it('超过 7 条折进「其他」，7 条以内不折，没给「其他」的文字也不折', () => {
    const other = (n: number) => `Other (${n})`
    expect(foldLegend(items(7), LEGEND_MAX_ITEMS, other)).toHaveLength(7)
    const folded = foldLegend(items(20), LEGEND_MAX_ITEMS, other)
    expect(folded).toHaveLength(8)
    expect(folded.at(-1)).toMatchObject({ kind: 'other', label: 'Other (13)', color: 'var(--series-other)' })
    expect(folded.at(-1)!.keys).toEqual(
      items(20)
        .slice(7)
        .map((item) => item.key),
    )
    expect(foldLegend(items(20))).toHaveLength(20)
  })

  it('点一项：显示的变隐去，隐去的变显示；hidden 始终按完整列表的次序', () => {
    const all = ['a', 'b', 'c']
    expect(toggleEntry(all, [], ['b'])).toEqual(['b'])
    expect(toggleEntry(all, ['b'], ['b'])).toEqual([])
    expect(toggleEntry(all, ['c'], ['a'])).toEqual(['a', 'c'])
    // 折叠项管着几条：一半一半时点一下全部显示出来。
    expect(toggleEntry(all, ['b'], ['b', 'c'])).toEqual([])
    expect(toggleEntry(all, [], ['b', 'c'])).toEqual(['b', 'c'])
  })

  it('Alt 加点：只看这一项，再 Alt 加点一次全部回来', () => {
    const all = ['a', 'b', 'c']
    expect(soloEntry(all, [], ['b'])).toEqual(['a', 'c'])
    expect(soloEntry(all, ['a', 'c'], ['b'])).toEqual([])
    expect(soloEntry(all, ['b'], ['a'])).toEqual(['b', 'c'])
    expect(soloEntry(all, [], ['b', 'c'])).toEqual(['a'])
  })

  it('一项的状态：全显示 on、全隐去 off、一半一半 mixed', () => {
    expect(entryState({ keys: ['a', 'b'] }, [])).toBe('on')
    expect(entryState({ keys: ['a', 'b'] }, ['a', 'b'])).toBe('off')
    expect(entryState({ keys: ['a', 'b'] }, ['a'])).toBe('mixed')
  })

  it('中间截断：长名字拆成头与尾，短名字不拆；拆完拼回去还是原名', () => {
    const long = '量化策略-动量因子-十二个月回看-v3-最终版-2026'
    const { head, tail } = splitLabel(long)
    expect(head + tail).toBe(long)
    expect(Array.from(tail)).toHaveLength(8)
    expect(splitLabel('2024')).toEqual({ head: '2024', tail: '' })
    // 带肤色的 emoji 与组合字符按一个字形算，不会被劈开。
    const tricky = `${'a'.repeat(20)}👍🏽é`
    expect(splitLabel(tricky).tail.startsWith('́')).toBe(false)
    expect(splitLabel(tricky).head + splitLabel(tricky).tail).toBe(tricky)
  })

  it('自动位置的宽度阈值在样式表里是同一个数，右侧占 25%', () => {
    const legendCss = css('chart-legend.css')
    expect(legendCss).toContain(`@container (min-width: ${LEGEND_RIGHT_MIN_WIDTH}px)`)
    expect(legendCss).toContain('25%')
  })
})

describe('图例的结构（ChartLegend）', () => {
  const labels = { group: 'Series', other: (n: number) => `Other (${n})`, hint: 'Alt plus click shows only this one' }

  it('每项是 aria-pressed 的按钮，读屏名是全名，隐去的 aria-pressed 为假', () => {
    const html = renderToStaticMarkup(
      <ChartLegend items={items(3)} hidden={['k2']} onHiddenChange={() => {}} labels={labels} />,
    )
    expect(html.match(/<button/g)).toHaveLength(3)
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(2)
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(1)
    expect(html).toContain('aria-label="series-2"')
    expect(html).toContain('role="group"')
    expect(html).toContain('Alt plus click shows only this one')
  })

  it('20 条序列、每条名字 40 个字：只出 8 个按钮（7 + 其他），折叠项的提示里有被折的全部名字', () => {
    const names = (i: number) => `第${i + 1}条策略`.padEnd(40, '长')
    expect(Array.from(names(0))).toHaveLength(40)
    const html = renderToStaticMarkup(
      <ChartLegend items={items(20, names)} hidden={[]} onHiddenChange={() => {}} labels={labels} />,
    )
    expect(html.match(/<button/g)).toHaveLength(8)
    expect(html).toContain('aria-label="Other (13)"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain(names(19))
    expect(html).toContain('data-kind="other"')
  })

  it('没给「其他」的文字就不折，20 条各一个按钮', () => {
    const html = renderToStaticMarkup(
      <ChartLegend items={items(20)} hidden={[]} onHiddenChange={() => {}} labels={{ group: 'Series' }} />,
    )
    expect(html.match(/<button/g)).toHaveLength(20)
  })

  it('布局：图在前、图例在后（键盘先到图），position 写在属性上', () => {
    const html = renderToStaticMarkup(
      <ChartLegendLayout position="right" legend={<i data-mark="L" />}>
        <b data-mark="P" />
      </ChartLegendLayout>,
    )
    expect(html.indexOf('data-mark="P"')).toBeLessThan(html.indexOf('data-mark="L"'))
    expect(html).toContain('data-position="right"')
  })
})

describe('提示框的两种模式（tooltip-rows）', () => {
  const series: TooltipSeries[] = [
    { key: 'a', label: 'A', values: [1, 10, null], swatch: 'var(--series-1)' },
    { key: 'b', label: 'B', values: [2, 20, 5], swatch: 'var(--series-2)' },
    { key: 'c', label: 'C', values: [3, 12, Number.NaN] },
  ]

  it('shared：同一时刻全部序列，次序等于序列次序，没有值的写占位', () => {
    expect(sharedRows(series, 1).map((row) => [row.key, row.value])).toEqual([
      ['a', '10'],
      ['b', '20'],
      ['c', '12'],
    ])
    expect(sharedRows(series, 2).map((row) => row.value)).toEqual(['–', '5', '–'])
    expect(sharedRows(series, 1, { missing: 'n/a', format: (v) => `${v}%` })[0]!.value).toBe('10%')
  })

  it('shared：被图例隐去的序列不出现，其余次序不变；序列自己的 format 优先', () => {
    const rows = sharedRows([{ ...series[0]!, format: (v) => `#${v}` }, series[1]!, series[2]!], 1, { hidden: ['b'] })
    expect(rows.map((row) => row.key)).toEqual(['a', 'c'])
    expect(rows[0]!.value).toBe('#10')
    expect(rows[0]!.swatch).toBe('var(--series-1)')
    expect('swatch' in rows[1]!).toBe(false)
  })

  it('nearest：只给离指针最近的一条；距离相等取次序在前的；没有值的不参与', () => {
    expect(nearestRows(series, 1, 11).map((row) => row.key)).toEqual(['a'])
    expect(nearestRows(series, 1, 15).map((row) => row.key)).toEqual(['c'])
    expect(nearestKey(series, 0, 2.5)).toBe('b') // 2 与 3 离 2.5 一样近，次序在前的 b
    expect(nearestKey(series, 2, 0)).toBe('b') // a 与 c 没有值
    expect(nearestRows(series, 2, 0, { hidden: ['b'] })).toEqual([])
  })

  it('nearest：yOf 把各条线换到同一空间再比（normalized 的图）；按模式分派', () => {
    const yOf = (line: TooltipSeries, value: number) => (line.key === 'b' ? value / 10 : value)
    expect(nearestKey(series, 1, 2, { yOf })).toBe('b')
    expect(tooltipRows('shared', series, 1, 0)).toHaveLength(3)
    expect(tooltipRows('nearest', series, 1, 0)).toHaveLength(1)
  })
})

describe('三种状态（ChartState）', () => {
  it('空：一行标题加一行说明，是 role=status', () => {
    const html = renderToStaticMarkup(<ChartState state="empty" title="No data" description="Pick a longer range" />)
    expect(html).toContain('role="status"')
    expect(html).toContain('No data')
    expect(html).toContain('Pick a longer range')
    expect(html).toContain('data-state="empty"')
  })

  it('出错：role=alert，说明、原始错误与重试钮；没给 onRetry 就没有钮', () => {
    const html = renderToStaticMarkup(
      <ChartState
        state="error"
        title="Failed"
        description="Try again"
        detail="HTTP 502"
        retryLabel="Retry"
        onRetry={() => {}}
      />,
    )
    expect(html).toContain('role="alert"')
    expect(html).toContain('HTTP 502')
    expect(html).toContain('data-slot="chart-state-retry"')
    expect(renderToStaticMarkup(<ChartState state="error" title="Failed" retryLabel="Retry" />)).not.toContain(
      '<button',
    )
  })

  it('加载：第一帧不出标记（200ms 后才出）；没有状态什么也不画', () => {
    expect(renderToStaticMarkup(<ChartState state="loading" title="Loading" />)).toBe('')
    expect(renderToStaticMarkup(<ChartState state={null} title="x" />)).toBe('')
  })

  it('矮档少写几样：compact 不写原始错误，minimal 只留标题，重试钮挪到标题旁', () => {
    const props = {
      state: 'error',
      title: 'Failed',
      description: 'D',
      detail: 'E',
      retryLabel: 'Retry',
      onRetry: () => {},
    } as const
    const compact = renderToStaticMarkup(<ChartState {...props} tier="compact" />)
    expect(compact).toContain('D')
    expect(compact).not.toContain('k-cstate-detail')
    const minimal = renderToStaticMarkup(<ChartState {...props} tier="minimal" />)
    expect(minimal).not.toContain('k-cstate-desc')
    expect(minimal).toContain('chart-state-retry')
  })

  it('样式表盖在绘图区上：absolute inset 0，不占流内空间', () => {
    expect(css('chart-state.css')).toMatch(/\.k-cstate \{[^}]*position: absolute;[^}]*inset: 0;/)
  })
})
