// SPDX-License-Identifier: MIT
// BoardStrengthRank 可展开明细的行为（不截图）：键盘触发的展开不播动画；收起半路行离开排名时不留下「收起中」的残留。
// 用真键盘与真点击在浏览器里走（KatanaUI #318 审查的两条）。示例数据，不是行情。
import { frameData, MotionGlobalConfig, processFrame } from 'motion/react'
import { useState } from 'react'
import { afterEach, describe, expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { BoardStrengthRank, type BoardStrength, type BoardStrengthRankLabels } from '../src/blocks/index.ts'
import { MotionPreference } from '../src/index.ts'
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

/** 每帧记一次明细高度（页内 rAF，不受测试驱动的往返延迟影响），返回停止并取结果的函数；明细还没出现的帧不记。 */
function recordHeights() {
  const heights: number[] = []
  let on = true
  const tick = () => {
    const node = detail()
    if (node) heights.push(Math.round(node.getBoundingClientRect().height))
    if (on) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  return async () => {
    await wait(500)
    on = false
    return heights
  }
}

describe('BoardStrengthRank 明细', () => {
  test('键盘 Enter 展开：没有中间帧，▸ 不过渡；点按展开走弹簧（能采到中间帧）', async () => {
    // 钉成完整动效（full）：截图环境的根是 data-motion="system"，同一标签页里并行的 motion-preference 测试会用 CDP 把
    // prefers-reduced-motion 模拟成 reduce（CDP 的媒体模拟按标签页生效，跨文件的 iframe 一起受影响），这一条就会读到「减少」、
    // 高度直接到位，采不到中间帧（#362：CI 上采到的是 80、80、80…）。这条测的是完整动效下键盘与指针的差别，不该跟系统设置走。
    await mount(
      <MotionPreference value="full">
        <div style={{ width: 640 }}>
          <BoardStrengthRank boards={BOARDS} labels={LABELS} renderDetail={() => <Detail />} />
        </div>
      </MotionPreference>,
    )
    const body = document.querySelector<HTMLElement>('[role="treegrid"] .k-grid-body, [role="treegrid"]')!
    body.focus()
    await userEvent.keyboard('{ArrowDown}')
    let stop = recordHeights()
    await userEvent.keyboard('{Enter}')
    let heights = await stop()
    expect(row('a').getAttribute('aria-expanded')).toBe('true')
    // 键盘：没有 0 到全高之间的中间帧（挂上的那一帧可能是 0，下一帧就到位）。
    expect(heights.at(-1)).toBeGreaterThanOrEqual(79)
    expect(heights.filter((h) => h > 0 && h < 79)).toEqual([])
    const caret = row('a').querySelector<HTMLElement>('[data-slot="board-caret"]')!
    expect(getComputedStyle(caret).transitionDuration).toBe('0s')
    // 收起，再用指针点开：这回要走弹簧，能采到 0 到全高之间的帧。
    // 弹簧按真实时间走，CI 忙时两帧之间就跨过整段，靠采样会假红（main 上 4 次红 3 次）。
    // 这一半改用 motion 的手动计时：时钟停住，测试按 16ms 一步推进，每步量一次高度，跟机器忙不忙无关。
    await userEvent.keyboard('{Enter}')
    await wait(50)
    expect(detail()).toBeNull()
    MotionGlobalConfig.useManualTiming = true
    try {
      await userEvent.click(row('a'))
      await expect.poll(() => detail()).not.toBeNull()
      await frame()
      const stepped: number[] = []
      for (let step = 0; step < 120; step += 1) {
        processFrame(frameData.timestamp + 16)
        stepped.push(Math.round(detail()!.getBoundingClientRect().height))
      }
      expect(stepped.at(-1)).toBeGreaterThanOrEqual(79)
      // 失败信息带上采到的高度序列：CI 整套并发时间歇采不到中间帧（#362），要看它停在 0 还是一步到全高。
      expect(
        stepped.some((h) => h > 0 && h < 79),
        `heights ${JSON.stringify(stepped.slice(0, 16))}`,
      ).toBe(true)
    } finally {
      MotionGlobalConfig.useManualTiming = false
    }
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
