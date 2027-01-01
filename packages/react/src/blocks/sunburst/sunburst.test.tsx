// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vite-plus/test'
import { Sunburst } from './sunburst.tsx'
import { interpolateArc, ring, sunburstLayout, type Branch } from './sunburst-geometry.ts'
const nodes = [
  {
    id: 'v',
    label: 'Venue',
    value: 999,
    children: [
      { id: 's', label: 'BTC', value: 4 },
      { id: 'bad', label: 'Bad', value: -3 },
    ],
  },
]
const props = { label: 'Total', empty: 'No data', nodes, onSelect: () => {}, selected: null }
it('按有效叶子合计，单支仍画整圆，选择后只列下层', () => {
  const html = renderToStaticMarkup(<Sunburst {...props} />)
  expect(html.match(/<path d=/g)).toHaveLength(2)
  expect(html).toContain('Venue · 4 · 100.0%')
  expect(html).not.toContain('Bad')
  expect(renderToStaticMarkup(<Sunburst {...props} selected="v" />).match(/<path d=/g)).toHaveLength(1)
  expect(renderToStaticMarkup(<Sunburst {...props} nodes={[]} />)).toContain('No data')
})

it('同屏紧凑布局保留键盘入口与完整读数，环上不重复文字', () => {
  const html = renderToStaticMarkup(<Sunburst {...props} variant="compact" />)
  expect(html).toContain('data-compact="true"')
  expect(html).toContain('Venue · 4 · 100.0%')
  expect(html).not.toContain('<textPath')
})

it('紧凑图中心始终显示名称和真实合计，按需在排得下的扇区显示弧形标签', () => {
  const html = renderToStaticMarkup(<Sunburst {...props} variant="compact" labels="auto" />)
  expect(html).toContain('title="Total">Total</span>')
  expect(html).toContain('<b title="4"')
  expect(html).toContain('<textPath')
  expect(html).not.toContain('title="999"')
  const hidden = renderToStaticMarkup(<Sunburst {...props} labels="none" />)
  expect(hidden).not.toContain('<textPath')
  const narrow = renderToStaticMarkup(
    <Sunburst
      {...props}
      nodes={[
        { id: 'n', value: 1, label: 'Tiny' },
        { id: 'full', value: 1000, label: 'Large' },
      ]}
      variant="compact"
      labels="auto"
    />,
  )
  expect(narrow.match(/<textPath/g)).toHaveLength(1)
})

it('下钻插值同步改变角度和半径，中途返回从当前帧接起，退出节点收拢到边界', () => {
  const leaf: Branch = { node: { id: 'leaf', label: 'BTC' }, weight: 1, depth: 1, children: [] }
  const market: Branch = { node: { id: 'market', label: 'A' }, weight: 1, depth: 2, children: [leaf] }
  const peer: Branch = { ...leaf, node: { id: 'peer', label: 'B' }, weight: 3 }
  const all = [peer, market]
  const root = sunburstLayout(all)
  const thin = sunburstLayout(all, undefined, 69)
  expect(thin.arcs.get('market')).toMatchObject({ inner: 69, outer: 84 })
  expect(thin.arcs.get('leaf')).toMatchObject({ inner: 84, outer: 99 })
  const zoom = sunburstLayout(all, market)
  const start = root.arcs.get('leaf')!
  const end = zoom.arcs.get('leaf')!
  expect(start.start).toBeCloseTo(1.5 * Math.PI)
  expect(end).toMatchObject({ inner: 37, outer: 99, start: 0, end: 2 * Math.PI })
  const live = interpolateArc(start, end, 0.5)
  expect(live.inner).toBeGreaterThan(37)
  expect(live.inner).toBeLessThan(start.inner)
  expect(live.start).toBeCloseTo(0.75 * Math.PI)
  expect(interpolateArc(live, start, 0)).toEqual(live)
  expect(interpolateArc(live, start, 1)).toEqual(start)
  const gone = zoom.arcs.get('peer')!
  expect(gone.start).toBe(gone.end)
  expect(ring(end).match(/A/g)).toHaveLength(4)
})
