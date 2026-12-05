// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { RadarChart } from './radar-chart.tsx'
import { radarLabelAnchor, radarAngle, radarPoint, radarRatio, radarShape } from './radar-model.ts'

const axes = (values: (number | null)[]) => values.map((value, i) => ({ key: `k${i}`, label: `轴${i}`, value }))

describe('radar-model', () => {
  it('第一根轴在正上方，顺时针排', () => {
    expect(radarAngle(0, 6)).toBeCloseTo(-Math.PI / 2)
    const top = radarPoint(0, 4, 1, 100, 100, 50)
    expect(top.x).toBeCloseTo(100)
    expect(top.y).toBeCloseTo(50)
    const right = radarPoint(1, 4, 1, 100, 100, 50)
    expect(right.x).toBeCloseTo(150)
    expect(right.y).toBeCloseTo(100)
  })
  it('越界按边算，max 不是正数取 0', () => {
    expect(radarRatio(-5, 100)).toBe(0)
    expect(radarRatio(150, 100)).toBe(1)
    expect(radarRatio(50, 0)).toBe(0)
  })
  it('全部有值是一个闭合多边形', () => {
    const shape = radarShape([10, 20, 30, 40, 50, 60], 100, 0, 0, 10)
    expect(shape.closed).toBe(true)
    expect(shape.runs).toHaveLength(1)
    expect(shape.runs[0]!.indexes).toEqual([0, 1, 2, 3, 4, 5])
  })
  it('缺数的轴把线断开，跨过末尾的那段接成一段', () => {
    const shape = radarShape([10, 20, null, 40, 50, 60], 100, 0, 0, 10)
    expect(shape.closed).toBe(false)
    expect(shape.runs.map((run) => run.indexes)).toEqual([[3, 4, 5, 0, 1]])
    const two = radarShape([10, null, 30, null, 50, 60], 100, 0, 0, 10)
    expect(two.runs.map((run) => run.indexes)).toEqual([[2], [4, 5, 0]])
  })
  it('全缺没有段；非有限数当缺数', () => {
    expect(radarShape([null, null, null], 100, 0, 0, 10).runs).toEqual([])
    expect(radarShape([Number.NaN, 1, 2], 100, 0, 0, 10).closed).toBe(false)
  })
  it('轴名对齐：上下居中，右边从左写，左边从右写', () => {
    expect([0, 1, 2, 3, 4, 5].map((i) => radarLabelAnchor(i, 6))).toEqual([
      'middle',
      'start',
      'start',
      'middle',
      'end',
      'end',
    ])
  })
})

describe('RadarChart', () => {
  it('每根轴一个带整句名的 role=img，读数写在轴名下；缺数写 missingText', () => {
    const html = renderToStaticMarkup(<RadarChart label="情绪" axes={axes([62, null, 40])} missingText="缺" />)
    expect(html.match(/role="img"/g)).toHaveLength(3)
    expect(html).toContain('aria-label="轴0 62"')
    expect(html).toContain('aria-label="轴1 缺"')
    expect(html).toContain('class="k-radar-line"')
    expect(html).not.toContain('class="k-radar-area"')
  })
  it('全部有值画填色的闭合多边形；叠对照多边形与图例', () => {
    const html = renderToStaticMarkup(
      <RadarChart
        label="情绪"
        seriesLabel="今日"
        axes={axes([62, 50, 40])}
        compare={{ label: '昨日', values: { k0: 55, k1: 48, k2: 30 } }}
      />,
    )
    expect(html).toContain('class="k-radar-area"')
    expect(html).toContain('class="k-radar-compare"')
    expect(html).toContain('data-slot="radar-legend"')
    expect(html).toContain('aria-label="轴0 62（昨日 55）"')
  })
  it('对照序列两侧都缺数的孤点画成可见的小圈，缺数两侧仍断开（不连线）', () => {
    const html = renderToStaticMarkup(
      <RadarChart
        label="情绪"
        axes={axes([62, 50, 40, 30, 20, 10])}
        compare={{ label: '昨日', values: { k0: null, k1: 50, k2: null, k3: 40, k4: null, k5: 60 } }}
      />,
    )
    expect(html.match(/class="k-radar-compare-dot"/g)).toHaveLength(3)
    expect(html).not.toContain('class="k-radar-compare"')
  })
  it('轴少于 3 根只画条形读数', () => {
    const html = renderToStaticMarkup(<RadarChart label="情绪" axes={axes([62, 50])} />)
    expect(html).toContain('data-form="bars"')
    expect(html).not.toContain('<svg')
    expect(html).toContain('data-slot="radar-bars"')
  })
  it('中心插槽与说明照写；没有数时给了 emptyText 盖空态', () => {
    const html = renderToStaticMarkup(
      <RadarChart label="情绪" axes={axes([62, 50, 40])} center={<b>62</b>} note="昨日没有存档" />,
    )
    expect(html).toContain('data-slot="radar-center"')
    expect(html).toContain('昨日没有存档')
    const empty = renderToStaticMarkup(<RadarChart label="情绪" axes={axes([null, null, null])} emptyText="还没有数" />)
    expect(empty).toContain('data-state="empty"')
    expect(empty).toContain('还没有数')
  })
})
