// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { COMPACT_BOTTOM, COMPACT_TOP, frameAxisTitles, frameTicks, MINIMAL_PAD, tierFrame } from './chart-frame.ts'
import { ChartLegend } from './chart-legend.tsx'
import {
  expandLegend,
  LEGEND_LONG_PRESS_MS,
  LEGEND_LONG_PRESS_SLOP,
  LEGEND_RIGHT_MIN_PX,
  LEGEND_RIGHT_MIN_WIDTH,
  type LegendItem,
} from './chart-legend-model.ts'
import { ChartScaleLegend, STEP_LABELS_MIN_WIDTH } from './chart-scale-legend.tsx'
import { chartStateOf, chartStateProps } from './chart-state.tsx'

// 图表契约接入 2（XartLab/KatanaUI#289）补的底座：「其他」点开、长按的常数、色标图例、状态的小工具、定宽高比图的分档框。

const css = (name: string) => readFileSync(new URL(`../../../theme/${name}`, import.meta.url), 'utf8')
const items = (count: number): LegendItem[] =>
  Array.from({ length: count }, (_, i) => ({ key: `k${i + 1}`, label: `series-${i + 1}`, color: 'var(--series-1)' }))
const other = (n: number) => `Other (${n})`

describe('图例「其他」点开', () => {
  it('收着时同 foldLegend；点开后被折的每一条接在「其他」后面，各自是一项，标 folded', () => {
    expect(expandLegend(items(10), 7, other, false)).toHaveLength(8)
    const open = expandLegend(items(10), 7, other, true)
    expect(open).toHaveLength(11)
    expect(open[7]!.kind).toBe('other')
    expect(open.slice(8).map((entry) => entry.keys)).toEqual([['k8'], ['k9'], ['k10']])
    expect(open.slice(8).every((entry) => entry.folded && entry.kind === 'series')).toBe(true)
  })

  it('不需要折（不超过 7 条或没给「其他」的字）时点开也一样', () => {
    expect(expandLegend(items(5), 7, other, true)).toHaveLength(5)
    expect(expandLegend(items(10), 7, undefined, true)).toHaveLength(10)
  })

  it('结构：「其他」是 aria-expanded 的展开钮，不带 aria-pressed；点开后被折的项是普通开关', () => {
    const html = renderToStaticMarkup(
      <ChartLegend
        items={items(10)}
        hidden={['k9']}
        onHiddenChange={() => {}}
        labels={{ group: 'Series', other }}
        defaultExpanded
      />,
    )
    expect(html.match(/<button/g)).toHaveLength(11)
    expect(html).toMatch(/aria-expanded="true" aria-label="Other \(3\)"/)
    expect(html).not.toMatch(/aria-pressed="[^"]*" aria-expanded/)
    expect(html.match(/data-folded=""/g)).toHaveLength(3)
    expect(html).toMatch(/aria-pressed="false"[^>]*data-key="k9"/)
  })

  it('单项可以换色块形状（散点的圆、亏单的方）', () => {
    const html = renderToStaticMarkup(
      <ChartLegend
        items={[
          { key: 'win', label: 'Win', color: 'red', swatch: 'dot' },
          { key: 'loss', label: 'Loss', color: 'blue', swatch: 'square' },
        ]}
        hidden={[]}
        onHiddenChange={() => {}}
        labels={{ group: 'Kinds' }}
      />,
    )
    expect(html).toContain('data-swatch="dot"')
    expect(html).toContain('data-swatch="square"')
  })

  it('长按的常数取平台默认：500ms、移动 10px 作废', () => {
    expect(LEGEND_LONG_PRESS_MS).toBe(500)
    expect(LEGEND_LONG_PRESS_SLOP).toBe(10)
  })

  it('样式表与常数对账：切右侧的宽度、右侧最小宽、窄时取消缩进的分界', () => {
    const legendCss = css('chart-legend.css')
    expect(legendCss).toContain(`@container (min-width: ${LEGEND_RIGHT_MIN_WIDTH}px)`)
    expect(legendCss).toContain(`@container (max-width: ${LEGEND_RIGHT_MIN_WIDTH - 0.02}px)`)
    expect(legendCss).toContain(`max(25%, ${LEGEND_RIGHT_MIN_PX}px)`)
    expect(legendCss).toContain(`@container (max-width: ${STEP_LABELS_MIN_WIDTH - 0.02}px)`)
    expect(legendCss).not.toContain('@container (min-width: 480px)')
  })
})

describe('色标图例（ChartScaleLegend）', () => {
  it('连续色条：一根渐变，两端与中点三个数', () => {
    const html = renderToStaticMarkup(
      <ChartScaleLegend
        kind="diverging"
        gradient="linear-gradient(90deg, red, gray, green)"
        ticks={{ min: '-1.5', mid: '0', max: '+1.5' }}
        title="Sharpe"
      />,
    )
    expect(html).toContain('data-kind="diverging"')
    expect(html).toContain('data-part="bar"')
    expect(html).toMatch(/data-at="min">-1.5<.*data-at="mid">0<.*data-at="max">\+1.5</)
    // 没给读屏名就是纯装饰：整块对读屏隐藏。
    expect(html).toContain('aria-hidden="true"')
  })

  it('分档：每档一块色；给了逐档的数就逐档写，首、中、末三个标为锚点', () => {
    const steps = ['a', 'b', 'c', 'd', 'e'].map((key) => ({ key, color: `var(--${key})` }))
    const html = renderToStaticMarkup(
      <ChartScaleLegend
        kind="sequential"
        steps={steps}
        stepLabels={['1', '2', '3', '4', '5']}
        ticks={{ min: '1', mid: '3', max: '5' }}
      />,
    )
    expect(html.match(/data-slot="chart-scale-swatch"/g)).toHaveLength(5)
    expect(html).toContain('data-per-step=""')
    expect(html.match(/data-anchor="(min|mid|max)"/g)).toEqual([
      'data-anchor="min"',
      'data-anchor="mid"',
      'data-anchor="max"',
    ])
  })

  it('可点的分档：每档是 aria-pressed 的按钮，隐去的为真；旧的 data-slot 名能保留', () => {
    const html = renderToStaticMarkup(
      <ChartScaleLegend
        kind="diverging"
        label="Change"
        steps={[
          { key: '-1', color: 'red', range: '< 0' },
          { key: '1', color: 'green', range: '≥ 0', hidden: true },
        ]}
        ticks={{ min: '-1', max: '+1' }}
        onToggle={() => {}}
        stepLabel={(step) => `Hide ${step.range}`}
        slots={{ root: 'heatmap-legend', step: 'heatmap-segment', swatch: 'heatmap-swatch' }}
      />,
    )
    expect(html).toContain('data-slot="heatmap-legend"')
    expect(html).toContain('role="group"')
    expect(html.match(/data-slot="heatmap-segment"/g)).toHaveLength(2)
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('aria-label="Hide ≥ 0"')
  })
})

describe('状态的小工具', () => {
  it('出错 > 加载 > 空 > 无', () => {
    const error = { title: 'Failed' }
    expect(chartStateOf({ error, loading: true, empty: true })).toBe('error')
    expect(chartStateOf({ loading: true, empty: true })).toBe('loading')
    expect(chartStateOf({ empty: true })).toBe('empty')
    expect(chartStateOf({ empty: false })).toBeNull()
  })

  it('换成 ChartState 的 props：出错带原始错误与重试，空带说明', () => {
    const onRetry = () => {}
    expect(chartStateProps('error', { error: { title: 'F', detail: '502', onRetry }, emptyText: 'E' })).toMatchObject({
      state: 'error',
      title: 'F',
      detail: '502',
      onRetry,
    })
    expect(chartStateProps('empty', { emptyText: 'E', emptyDescription: 'D' })).toEqual({
      state: 'empty',
      title: 'E',
      description: 'D',
    })
    expect(chartStateProps('loading', { emptyText: 'E', loadingText: 'L' })).toEqual({ state: 'loading', title: 'L' })
  })
})

describe('定宽高比图的分档框（chart-frame）', () => {
  const base = { width: 640, height: 360, left: 52, top: 14, right: 18, bottom: 40 }

  it('不是 fill 时原样返回；fill 时按量到的像素画：full 边距照旧，compact 上下收窄、不画轴名，minimal 四边只留一点', () => {
    expect(tierFrame(base, null, 'full')).toBe(base)
    expect(tierFrame(base, { width: 300.4, height: 220.6 }, 'full')).toEqual({ ...base, width: 300, height: 221 })
    expect(tierFrame(base, { width: 300.4, height: 120.6 }, 'compact')).toEqual({
      ...base,
      width: 300,
      height: 121,
      top: COMPACT_TOP,
      bottom: COMPACT_BOTTOM,
    })
    expect([frameAxisTitles('full'), frameAxisTitles('compact'), frameAxisTitles('minimal')]).toEqual([
      true,
      false,
      false,
    ])
    expect(tierFrame(base, { width: 300, height: 40 }, 'minimal')).toEqual({
      width: 300,
      height: 40,
      left: MINIMAL_PAD,
      top: MINIMAL_PAD,
      right: MINIMAL_PAD,
      bottom: MINIMAL_PAD,
    })
  })

  it('刻度数：横向约每 90px 一个（2 到 6 个），纵向随绘图区高度（最多 5 个）', () => {
    expect(frameTicks({ ...base, width: 1200, height: 600 })).toEqual({ x: 6, y: 4 })
    expect(frameTicks({ ...base, width: 260, height: 130 })).toEqual({ x: 2, y: 2 })
  })
})
