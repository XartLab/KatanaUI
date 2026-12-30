// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { DonutChart } from './donut-chart.tsx'
import { arcAt, DONUT_OTHER, foldSlices, ringLayout, sectorPath, shareText } from './donut-model.ts'

const item = (key: string, value: number) => ({ key, label: key.toUpperCase(), value })
const FOLD = { groupBelow: 0.04, maxSegments: 6, otherLabel: 'Other' }

describe('donut-model', () => {
  it('小份折进「其他」，合计不变；只有一份会被折时不折', () => {
    const items = [item('a', 50), item('b', 45), item('c', 3), item('d', 2)]
    const slices = foldSlices(items, FOLD)
    expect(slices.map((slice) => slice.key)).toEqual(['a', 'b', DONUT_OTHER])
    expect(slices[2]!.value).toBe(5)
    expect(slices[2]!.members!.map((member) => member.key)).toEqual(['c', 'd'])
    expect(foldSlices([item('a', 50), item('b', 48), item('c', 2)], FOLD)).toHaveLength(3)
  })

  it('最多 maxSegments 份；没给「其他」的名字不折；0、负数与非数不进环', () => {
    const many = Array.from({ length: 20 }, (_, i) => item(`k${i}`, 10))
    expect(foldSlices(many, FOLD)).toHaveLength(6)
    expect(foldSlices(many, { ...FOLD, otherLabel: undefined })).toHaveLength(20)
    expect(foldSlices([item('a', 1), item('b', 0), item('c', -3), item('d', Number.NaN)], FOLD)).toHaveLength(1)
  })

  it('隐去的收成一点，其余首尾相接铺满一圈', () => {
    const arcs = [...ringLayout([item('a', 1), item('b', 2), item('c', 1)], ['b']).values()]
    expect(arcs[1]!.end).toBe(arcs[1]!.start)
    expect(arcs[0]!.end).toBe(0.5)
    expect(arcs[2]!.end).toBe(1)
  })

  it('一整圈、半圈与极窄的一份都画得出有限的数，缝都放不下的不画', () => {
    for (const end of [1, 0.5, 0.75, 0.02]) {
      const d = sectorPath(100, 94, 70, { start: 0, end }, 2)
      expect(d).toMatch(/^M.*Z$/)
      expect(d).not.toMatch(/NaN|Infinity/)
    }
    expect(sectorPath(100, 94, 70, { start: 0.2, end: 0.2001 }, 2)).toBe('')
  })

  it('按角度找份：正上方起顺时针；离开环是 null', () => {
    const arcs = ringLayout([item('a', 1), item('b', 1), item('c', 2)], [])
    expect(arcAt(arcs, 10, -80, 94, 70)).toBe('a')
    expect(arcAt(arcs, 10, 80, 94, 70)).toBe('b')
    expect(arcAt(arcs, -80, 0, 94, 70)).toBe('c')
    expect(arcAt(arcs, 0, 0, 94, 70)).toBeNull()
  })

  it('占比不到 0.1% 不写成 0.0%', () => {
    expect(shareText(0.0004)).toBe('<0.1%')
    expect(shareText(0)).toBe('0.0%')
    expect(shareText(0.9999)).toBe('>99.9%')
    expect(shareText(1)).toBe('100.0%')
    expect(shareText(0.1234)).toBe('12.3%')
  })
})

const base = {
  label: 'Holdings',
  labels: { total: 'Total', other: 'Other', legend: { group: 'Parts' } },
  view: {
    actionLabels: { group: 'actions', table: 'Table', exportCsv: 'CSV', fullscreen: 'Full' },
    tableLabel: 'table',
    tableHead: ['Name', 'Value', 'Share'],
  },
}

describe('DonutChart', () => {
  it('中心写合计；选中一份写它的名字、数与占比', () => {
    const items = [item('a', 30), item('b', 70)]
    const rest = renderToStaticMarkup(<DonutChart {...base} items={items} />)
    expect(rest).toContain('aria-valuetext="Total 100"')
    const picked = renderToStaticMarkup(<DonutChart {...base} items={items} selection={{ active: 'a' }} />)
    expect(picked).toContain('aria-valuetext="A 30 30.0%"')
    expect(picked).toContain('data-selected=""')
  })

  it('隐去一份：合计与占比按剩下的重算，颜色不变', () => {
    const items = [item('a', 20), item('b', 30), item('c', 50)]
    const html = renderToStaticMarkup(<DonutChart {...base} items={items} selection={{ hidden: ['a'] }} />)
    expect(html).toContain('aria-valuetext="Total 80"')
    expect(html).toContain('aria-label="B 30 · 37.5%"')
    expect(html).toMatch(/data-key="b"[^>]*fill="var\(--series-2\)"/)
  })

  it('颜色按完整列表定：别的份折进「其他」或变成 0 都不换色', () => {
    const fill = (values: number[]) => {
      const items = values.map((value, i) => item(`k${i}`, value))
      const html = renderToStaticMarkup(<DonutChart {...base} items={items} />)
      return /data-key="k3"[^>]*fill="([^"]+)"/.exec(html)![1]
    }
    expect(fill([30, 30, 30, 30])).toBe('var(--series-4)')
    expect(fill([30, 0, 1, 30])).toBe('var(--series-4)')
    expect(fill([1, 1, 60, 60])).toBe('var(--series-4)')
  })

  it('全是 0 盖空态，不画份', () => {
    const html = renderToStaticMarkup(
      <DonutChart {...base} items={[item('a', 0)]} status={{ emptyText: 'No holdings' }} />,
    )
    expect(html).toContain('No holdings')
    expect(html).not.toContain('donut-slice')
    expect(html).not.toContain('role="slider"')
  })
})
