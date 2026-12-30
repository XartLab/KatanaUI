// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vite-plus/test'
import { Sunburst } from './sunburst.tsx'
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
  const html = renderToStaticMarkup(<Sunburst {...props} compact />)
  expect(html).toContain('data-compact="true"')
  expect(html).toContain('Venue · 4 · 100.0%')
  expect(html).not.toContain('<textPath')
})
