// SPDX-License-Identifier: MIT
// 龙虎榜席位标签与按类别筛（#435）：点「机构」芯片，其余席位的净额字色真的退成三级灰、机构那行不退，表下多一行机构净额；再点取消。
import { describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { SeatTable, type Seat, type SeatTagTable } from '../src/cn/index.ts'
import { mount } from './render.tsx'

const TAGS: SeatTagTable = {
  营业部甲: { label: '示例游资', kind: 'hot-money' },
  机构专用: { label: '机构', kind: 'institution' },
}
const BUY: Seat[] = [
  { name: '营业部甲', buy: 1.2e8, sell: 2e6 },
  { name: '机构专用', buy: 9.52e7, sell: 0 },
]
const SELL: Seat[] = [{ name: '机构专用', buy: 0, sell: 1.082e8 }]

const net = (name: string) =>
  [...document.querySelectorAll('[data-slot="seat-row"]')]
    .find((row) => row.textContent?.includes(name))!
    .querySelector('[data-slot="seat-net"]')!

describe('SeatTable 类别筛', () => {
  test('筛中机构：别的行净额退灰，机构行保持涨跌色；再点取消', async () => {
    await mount(<SeatTable buy={BUY} sell={SELL} tags={TAGS} />)
    const before = getComputedStyle(net('营业部甲')).color
    await page.getByRole('button', { name: /机构\s*2/ }).click()
    const dimmed = getComputedStyle(net('营业部甲')).color
    const kept = getComputedStyle(net('机构专用')).color
    expect(dimmed).not.toBe(before)
    expect(kept).toBe(before) // 两行净额都为正，没退灰的应同色
    await expect.element(page.getByText('机构净额')).toBeVisible()
    await expect.element(page.getByText('-1,300万')).toBeVisible()
    await page.getByRole('button', { name: /机构/ }).click()
    expect(getComputedStyle(net('营业部甲')).color).toBe(before)
    expect(document.querySelector('[data-slot="seat-kind-net"]')).toBeNull()
  })
})
