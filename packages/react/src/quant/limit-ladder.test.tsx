// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vite-plus/test'
import { LimitLadder, type LadderItem, type LadderLevel, type LimitLadderLabels } from './limit-ladder.tsx'
import { ladderDownSummary } from './limit-ladder-model.ts'

const labels: LimitLadderLabels = {
  board: '板',
  promoted: (done, total) => `${done}/${total}`,
  count: String,
  status: { sealed: '封板', broken: '炸板', down: '跌停', none: '未封' },
  columns: { name: '名称', change: '涨跌幅', firstSeal: '首封', sealAmount: '封单额', opens: '开板', industry: '行业' },
  summary: {
    sealed: '涨停',
    highest: '最高板',
    promoteRate: '晋级率',
    firstBoard: '首板',
    twoPlus: '连板',
    completeness: '完整度',
  },
  list: '天梯',
  empty: '空',
}
const stock: LadderItem = { code: '001', name: '示例', change: -10, status: 'sealed' }
const levels: LadderLevel[] = [1, 2, 4].map((board) => ({
  board,
  items: [{ ...stock, code: String(board) }],
  promoted: [1, 3],
}))
const days = (n: number, value: number) => Array.from({ length: n }, () => value)

it('最高板与晋级率隐藏标题时保留读数与历史分位', () => {
  const summary = { ...labels.summary, highest: '', promoteRate: '' }
  const history = { highest: days(20, 4), promoteRate: days(20, 50) }
  const html = renderToStaticMarkup(<LimitLadder levels={levels} labels={{ ...labels, summary }} history={history} />)
  expect(html).toContain('P100 / 20')
  expect(html).toContain('P0 / 20')
  expect(html).toContain('33%')
})

it('五项都含并列，晋级率按整数百分数比较，完整度按未取整的 2/3 比较', () => {
  const history = {
    highest: days(20, 4),
    twoPlus: days(20, 2),
    promoteRate: [...days(5, 33), ...days(15, 33.1)],
    firstBoard: [null, NaN, ...days(4, 0), ...days(8, 1), ...days(8, 2)],
    completeness: [...days(10, 2 / 3), ...days(10, 0.67)],
  }
  const html = renderToStaticMarkup(<LimitLadder levels={levels} labels={labels} history={history} />)
  expect([...html.matchAll(/title="(P\d+ \/ \d+)"/g)].map((m) => m[1])).toEqual([
    'P100 / 20',
    'P25 / 20',
    'P60 / 20',
    'P100 / 20',
    'P50 / 20',
  ])
})

it('首板缺有效样本、完整度缺当天值时均不画分位', () => {
  const history = { firstBoard: [...days(19, 1), null, Infinity], completeness: days(20, 0) }
  expect(
    renderToStaticMarkup(<LimitLadder levels={levels.slice(0, 2)} labels={labels} history={history} />),
  ).not.toContain('ladder-percentile')
})

it('按状态分开数，撬开多次只计一家，翘板和止跌不抬高最高连跌', () => {
  const exits: LadderLevel = {
    board: 6,
    items: [
      { ...stock, status: 'priedOpen', opens: 2 },
      { ...stock, status: 'stopped' },
    ],
  }
  expect(ladderDownSummary([exits])).toEqual({ down: 0, highest: null, opened: 0, priedOpen: 1, stopped: 1 })
  expect(
    ladderDownSummary([
      exits,
      { board: 2, items: [{ ...stock, status: 'down', opens: 3 }, { ...stock, status: 'down' }, stock] },
    ]),
  ).toEqual({ down: 2, highest: 2, opened: 1, priedOpen: 1, stopped: 1 })
})
