// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { BoardStrengthRank, type BoardStrengthRankLabels } from './board-strength-rank.tsx'

// 热力条走势与可展开明细（A 股分析格子模式页）。示例数字，不是行情。
const LABELS: BoardStrengthRankLabels = {
  list: '排行',
  columns: { rank: '名次', name: '板块', strength: '强度', trend: '走势', limitUps: '涨停', change: '涨跌幅' },
  move: { up: (n) => `▲${n}`, down: (n) => `▼${n}`, same: '—', new: '新' },
  trend: (board) => `${board.name} 走势`,
  empty: '空',
}
const BOARDS = [
  { id: 'a', name: '甲', strength: 9, series: [0, 2, 4] },
  { id: 'b', name: '乙', strength: 5, series: [1, Number.NaN, 8] },
]

describe('BoardStrengthRank', () => {
  it('trend="heat"：走势列画 HeatStrip，所有行共用一个刻度上限（NaN 是缺的一期）', () => {
    const html = renderToStaticMarkup(<BoardStrengthRank boards={BOARDS} labels={LABELS} trend="heat" />)
    expect(html.match(/data-slot="heat-strip"/g)).toHaveLength(2)
    expect(html).not.toContain('k-bsr-spark')
    // 甲的 4 在共用上限 8 下是第 3 档（不共用就是满档 5）。
    expect(html).toMatch(/aria-label="甲 走势"(.(?!heat-strip))*data-level="3"/s)
    expect(html).toContain('data-missing="true"')
  })
  it('默认还是迷你线；没有 renderDetail 就没有 ▸ 列', () => {
    const html = renderToStaticMarkup(<BoardStrengthRank boards={BOARDS} labels={LABELS} />)
    expect(html).toContain('k-bsr-spark')
    expect(html).not.toContain('board-caret')
  })
  it('renderDetail：有明细的行画 ▸，返回 null 的行不画；表按 treegrid 读', () => {
    const html = renderToStaticMarkup(
      <BoardStrengthRank boards={BOARDS} labels={LABELS} renderDetail={(b) => (b.id === 'a' ? '明细' : null)} />,
    )
    expect(html.match(/data-slot="board-caret"/g)).toHaveLength(1)
    expect(html).toContain('role="treegrid"')
  })
})
