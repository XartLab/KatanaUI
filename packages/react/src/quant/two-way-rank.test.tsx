// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vite-plus/test'
import { TwoWayRank, twoWayMax, twoWayShare, type TwoWayRankItem, type TwoWayRankProps } from './two-way-rank.tsx'

const OUT: TwoWayRankItem[] = [
  { id: 'a', name: '白酒', value: -30, note: { text: '-1.20%', tone: 'down' } },
  { id: 'r', name: '其他 40 个', value: -900, rest: true },
]
const IN: TwoWayRankItem[] = [{ id: 'b', name: '网络安全', value: 60 }]
const draw = (left = OUT, right = IN, onSelect?: TwoWayRankProps['onSelect']) =>
  renderToStaticMarkup(
    <TwoWayRank
      label="资金"
      left={{ title: '流出', tone: 'down', items: left, empty: '没有流出' }}
      right={{ title: '流入', tone: 'up', items: right, empty: '没有流入' }}
      formatValue={(v) => `${Math.abs(v)} 亿`}
      selected="b"
      onSelect={onSelect}
    />,
  )

test('两边同一个刻度，合并行不进刻度', () => {
  expect(twoWayMax([OUT, IN])).toBe(60)
  expect(twoWayMax([[OUT[1]!], []])).toBe(900)
  expect(twoWayMax([[], []])).toBe(0)
  expect(twoWayShare(-30, 60)).toBe(0.5)
  expect(twoWayShare(900, 60)).toBe(1)
  expect(twoWayShare(0.001, 60)).toBe(0.01)
  expect(twoWayShare(Number.NaN, 60)).toBe(0)
  expect(twoWayShare(5, 0)).toBe(0)
})

test('板块行是按钮，合并行是文字；选中的有 aria-pressed；条长按共用刻度', () => {
  const html = draw(OUT, IN, () => {})
  expect(html.match(/<button/g)).toHaveLength(2)
  expect(html).toMatch(/<div class="k-twr-row" data-rest="true" title="其他 40 个"/)
  expect(html).toMatch(/title="网络安全" aria-pressed="true"/)
  expect(html).toContain('--fill:0.5')
})

test('空的一边写话，不给 onSelect 时没有按钮', () => {
  const html = draw([], IN)
  expect(html).toContain('没有流出')
  expect(html).not.toContain('<button')
})
