// SPDX-License-Identifier: MIT
// BoardStrengthRank 可展开明细的行为（不截图）：键盘触发的展开不播动画；收起半路行离开排名时不留下「收起中」的残留。
// 用真键盘与真点击在浏览器里走（KatanaUI #318 审查的两条）。示例数据，不是行情。
import { useState } from 'react'
import { afterEach, describe, expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { BoardStrengthRank, type BoardStrength, type BoardStrengthRankLabels } from '../src/blocks/index.ts'
import { mount } from './render.tsx'

afterEach(() => document.body.replaceChildren())

const LABELS: BoardStrengthRankLabels = {
  list: 'Boards',
  columns: { rank: 'Rank', name: 'Board', strength: 'Strength', trend: 'Trend', limitUps: 'Ups', change: 'Chg' },
  move: { up: (n) => `+${n}`, down: (n) => `-${n}`, same: '=', new: 'new' },
  trend: (board) => `${board.name} trend`,
  empty: 'None',
}
const BOARDS: readonly BoardStrength[] = [
  { id: 'a', name: 'Alpha', strength: 9, series: [1, 2, 3] },
  { id: 'b', name: 'Beta', strength: 5, series: [3, 2, 1] },
]
const Detail = () => <div style={{ height: 80 }}>members</div>

const row = (id: string) => document.querySelector<HTMLElement>(`[data-board="${id}"]`)!
const detail = () => document.querySelector<HTMLElement>('[data-slot="board-detail"]')
const frame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe('BoardStrengthRank 明细', () => {
  test('键盘 Enter 展开：下一帧就是全高，▸ 不过渡；点按展开走弹簧（第一帧还没到全高）', async () => {
    await mount(
      <div style={{ width: 640 }}>
        <BoardStrengthRank boards={BOARDS} labels={LABELS} renderDetail={() => <Detail />} />
      </div>,
    )
    const body = document.querySelector<HTMLElement>('[role="treegrid"] .k-grid-body, [role="treegrid"]')!
    body.focus()
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')
    await frame()
    expect(row('a').getAttribute('aria-expanded')).toBe('true')
    expect(Math.round(detail()!.getBoundingClientRect().height)).toBeGreaterThanOrEqual(80)
    const caret = row('a').querySelector<HTMLElement>('[data-slot="board-caret"]')!
    expect(getComputedStyle(caret).transitionDuration).toBe('0s')
    // 收起，再用指针点开：这回要走弹簧。
    await userEvent.keyboard('{Enter}')
    await wait(50)
    expect(detail()).toBeNull()
    await userEvent.click(row('a'))
    await frame()
    expect(Math.round(detail()!.getBoundingClientRect().height)).toBeLessThan(80)
    expect(getComputedStyle(caret).transitionDuration).not.toBe('0s')
  })

  test('收起半路这一行离开排名再回来：没有空子行、aria-expanded 不是 true，→ 还能打开', async () => {
    function Host() {
      const [boards, setBoards] = useState(BOARDS)
      return (
        <div style={{ width: 640 }}>
          <button type="button" onClick={() => setBoards(BOARDS.slice(1))}>
            drop
          </button>
          <button type="button" onClick={() => setBoards(BOARDS)}>
            restore
          </button>
          <BoardStrengthRank boards={boards} labels={LABELS} renderDetail={() => <Detail />} />
        </div>
      )
    }
    await mount(<Host />)
    await userEvent.click(row('a'))
    await wait(600)
    expect(row('a').getAttribute('aria-expanded')).toBe('true')
    // 点按收起（弹簧在走），没播完就把这一行拿掉。
    await userEvent.click(row('a'))
    document.querySelector<HTMLButtonElement>('button')!.click()
    await wait(50)
    expect(document.querySelector('[data-board="a"]')).toBeNull()
    document.querySelectorAll<HTMLButtonElement>('button')[1]!.click()
    await frame()
    await wait(600)
    expect(row('a').getAttribute('aria-expanded')).toBe('false')
    expect(document.querySelector('[data-subrow="a"]')).toBeNull()
    // 键盘 → 能再打开（先 ↓ 再 ↑：不管光标原来在哪，都落到第一行）。
    const body = document.querySelector<HTMLElement>('[role="treegrid"] .k-grid-body, [role="treegrid"]')!
    body.focus()
    await userEvent.keyboard('{ArrowDown}{ArrowUp}')
    await userEvent.keyboard('{ArrowRight}')
    await frame()
    expect(row('a').getAttribute('aria-expanded')).toBe('true')
    expect(detail()).not.toBeNull()
  })
})
