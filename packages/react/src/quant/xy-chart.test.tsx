// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { scrubKey } from '../lib/use-scrubber.ts'
import { makePlot, PLOT_W } from '../lib/chart/series-geometry.ts'
import { BarChart } from './bar-chart.tsx'
import { LineChart } from './line-chart.tsx'
import { barPaths, barRange, barSlot, fitAxisLabels, meanOf, sameHeight } from './xy-model.ts'

const VIEW = {
  actionLabels: { group: 'actions', table: 'Table', exportCsv: 'CSV', fullscreen: 'Full' },
  tableLabel: 'table',
  tableXHead: 'Day',
}
const x = { labels: ['a', 'b', 'c', 'd'] }
const count = (html: string, text: string) => html.split(text).length - 1

describe('xy-model', () => {
  it('柱的纵轴总从 0 起，正负都有时跨过 0', () => {
    expect(barRange([{ key: 'a', label: 'a', values: [5, 9, null] }])).toEqual([0, 9])
    expect(barRange([{ key: 'a', label: 'a', values: [-5, -9] }])).toEqual([-9, 0])
  })

  it('0 与缺数不画柱，极小的数至少 1px，正负按 tones 分开', () => {
    const plot = makePlot(4, [-1000, 1000], { height: 100, band: true })
    const paths = barPaths({ values: [0.001, null, 0, -500], tones: 'sign' }, plot, { offset: 0, size: 10 })
    expect([...paths.keys()]).toEqual(['up', 'down'])
    expect(count(paths.get('up')!, 'M')).toBe(1)
    const [, from, to] = /M[\d.]+,([\d.]+)V([\d.]+)h/.exec(paths.get('up')!)!
    expect(Number(from) - Number(to)).toBe(1)
  })

  it('并排的几组不重叠、不超出一格；宽格里单根最宽 28px', () => {
    const step = PLOT_W / 4
    const slots = [0, 1, 2].map((slot) => barSlot(step, slot, 3, 800))
    slots.slice(1).forEach((slot, i) => expect(slot.offset).toBeGreaterThanOrEqual(slots[i]!.offset + slots[i]!.size))
    expect(slots[2]!.offset + slots[2]!.size).toBeLessThanOrEqual(step / 2)
    expect((barSlot(step, 0, 1, 800).size / PLOT_W) * 800).toBeCloseTo(28)
  })

  it('横轴字放不下就隔几个写一个，最新一个总在，互不重叠、不出绘图区', () => {
    for (const [n, width] of [
      [7, 600],
      [60, 300],
      [10_000, 700],
    ] as const) {
      const labels = Array.from({ length: n }, (_, i) => `09-${i}`)
      const fitted = fitAxisLabels(
        labels,
        (i) => ((i + 0.5) / n) * width,
        width,
        () => 32,
      )
      expect(fitted.at(-1)!.index).toBe(n - 1)
      expect(fitted[0]!.left).toBeGreaterThanOrEqual(0)
      expect(fitted.at(-1)!.left).toBeLessThanOrEqual(width - 32)
      fitted.slice(1).forEach((label, i) => expect(label.left - fitted[i]!.left).toBeGreaterThanOrEqual(42))
      if (n === 7) expect(fitted).toHaveLength(7)
    }
    expect(
      fitAxisLabels(
        ['a'],
        () => 0,
        0,
        () => 1,
      ),
    ).toEqual([])
  })

  it('均值只算有数的点', () => {
    expect(meanOf([1, null, 3])).toBe(2)
    expect(meanOf([null])).toBeNull()
  })

  it('给了 page 才认 ↑↓ 与翻页键', () => {
    expect(scrubKey(5, 20, 'PageDown', false)).toBeUndefined()
    expect(scrubKey(5, 20, 'ArrowUp', false)).toBeUndefined()
    expect(scrubKey(5, 20, 'PageDown', false, 7)).toBe(0)
    expect(scrubKey(5, 20, 'PageUp', false, 7)).toBe(12)
    expect(scrubKey(5, 20, 'ArrowDown', false, 7)).toBe(4)
  })
})

describe('LineChart', () => {
  it('缺数断成两段，不当 0；虚线与面各有记号', () => {
    const html = renderToStaticMarkup(
      <LineChart
        label="l"
        x={x}
        view={VIEW}
        series={[
          { key: 'a', label: 'A', values: [100, 101, null, 103], variant: 'area' },
          { key: 'b', label: 'B', values: [99, 98, 97, 96], variant: 'dashed' },
        ]}
      />,
    )
    const d = /data-key="a"[^>]* d="([^"]+)"/.exec(html)![1]!
    expect(count(d, 'M')).toBe(2)
    expect(count(html, 'data-slot="xy-area"')).toBe(1)
    expect(count(html, 'data-dashed=""')).toBe(1)
    expect(html).toContain('aria-valuetext="d  A 103  B 96"')
  })

  it('隐去一条后其余不换色，提示与读屏里也没有它', () => {
    const series = ['a', 'b', 'c'].map((key, i) => ({ key, label: key.toUpperCase(), values: [i, i + 1, i, i] }))
    const html = renderToStaticMarkup(
      <LineChart label="l" x={x} view={VIEW} series={series} legend={{ labels: { group: 'g' }, hidden: ['a'] }} />,
    )
    expect(count(html, 'data-slot="xy-line"')).toBe(2)
    expect(html).toContain('stroke:var(--series-2)')
    expect(html).not.toMatch(/aria-valuetext="[^"]*A /)
  })

  it('加载、空、出错都不画线，网格照留', () => {
    const series = [{ key: 'a', label: 'A', values: [1, 2, 3, 4] }]
    for (const status of [{ loading: true }, { error: { title: 'boom' } }]) {
      const html = renderToStaticMarkup(<LineChart label="l" x={x} view={VIEW} series={series} status={status} />)
      expect(html).not.toContain('xy-line')
      expect(html).toContain('plot-grid')
    }
    const empty = renderToStaticMarkup(
      <LineChart label="l" x={{ labels: [] }} view={VIEW} series={[]} status={{ emptyText: 'none' }} />,
    )
    expect(empty).toContain('none')
    expect(empty).not.toContain('role="slider"')
  })
})

describe('两根轴', () => {
  const dual = [
    { key: 'l', label: 'L', values: [100, 200, 300, 400], unit: '元' },
    { key: 'r', label: 'R', values: [1, 2, 3, 6], unit: '%' },
  ]
  const thresholds = [{ kind: 'point' as const, key: 't', value: 250, label: 'T250' }]
  const draw = (hidden: string[]) =>
    renderToStaticMarkup(
      <LineChart
        label="l"
        x={x}
        view={VIEW}
        series={dual}
        plot={{ average: 'Mean', thresholds }}
        legend={{ labels: { group: 'g' }, hidden }}
      />,
    )
  const lineY = (html: string) =>
    [...html.matchAll(/class="k-th-dash"[^>]*y1="([\d.]+)"/g)].map((hit) => Number(hit[1]))

  it('左轴全隐：均值线在右轴序列的高度里，左轴刻度、单位与左轴的阈值都不画', () => {
    const html = draw(['l'])
    const ys = [...html.matchAll(/data-slot="xy-rtick" style="top:([\d.]+)px">([\d.]+)</g)]
    const at = (value: number) => {
      const [a, b] = [ys[0]!, ys.at(-1)!]
      const t = (value - Number(a[2])) / (Number(b[2]) - Number(a[2]))
      return Number(a[1]) + t * (Number(b[1]) - Number(a[1]))
    }
    expect(lineY(html)).toHaveLength(1)
    expect(lineY(html)[0]).toBeCloseTo(at(3), -0.5)
    expect(html).toContain('Mean 3')
    expect(html).not.toContain('T250')
    expect(html).not.toContain('plot-ytick')
    expect(html).not.toMatch(/data-side="left"[^>]*xy-unit|xy-unit[^>]*data-side="left"/)
  })

  it('左轴在时：均值与阈值都按左轴', () => {
    const html = draw([])
    expect(lineY(html)).toHaveLength(2)
    expect(lineY(html)[0]).toBeCloseTo(lineY(html)[1]!)
    expect(html).toContain('Mean 250')
  })

  it('sameHeight：换轴不换高度', () => {
    expect(sameHeight(3, [0, 6], [100, 300])).toBe(200)
    expect(sameHeight(6, [0, 6], [100, 300])).toBe(300)
  })
})

describe('BarChart', () => {
  it('每组一条路径，均值线写名字与数', () => {
    const html = renderToStaticMarkup(
      <BarChart
        label="b"
        x={x}
        view={VIEW}
        plot={{ average: 'Mean' }}
        series={[
          { key: 'a', label: 'A', values: [1, 2, 3, 6] },
          { key: 'b', label: 'B', values: [2, 2, 2, 2] },
        ]}
      />,
    )
    expect(count(html, 'data-slot="xy-bars"')).toBe(2)
    expect(html).toContain('Mean 3')
  })

  it('选中一格：整组变淡，那一格单独亮', () => {
    const html = renderToStaticMarkup(
      <BarChart
        label="b"
        x={{ ...x, index: 1 }}
        view={VIEW}
        series={[{ key: 'a', label: 'A', values: [1, -2, 3, 6], tones: 'sign' }]}
      />,
    )
    expect(html).toContain('data-dim=""')
    expect(count(html, 'data-slot="xy-bar-active"')).toBe(1)
    expect(html).toMatch(/data-slot="xy-bar-active"[^>]*data-tone="down"/)
  })
})
