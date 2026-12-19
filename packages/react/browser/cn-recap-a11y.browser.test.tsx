// SPDX-License-Identifier: MIT
// #473 / #476：封板行、题材成员行在浏览器里算出来的可读名称非空；公式趋势线的名称是一句区间，不是整段历史。
// 另跑 axe 的命名与结构几条，这几个件以前就是在这里漏的。
import axe from 'axe-core'
import { expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { LimitUpSealChartDemo } from '../gallery/pages/cn-first-screen.tsx'
import { ThemeCardDemo } from '../gallery/pages/cn.tsx'
import { FormulaPanel } from '../src/cn/formula-panel.tsx'
import { mount } from './render.tsx'

const naming = ['aria-prohibited-attr', 'aria-required-children', 'aria-required-parent', 'listitem', 'list']

async function axeClean(root: Element) {
  const { violations } = await axe.run(root, { runOnly: naming })
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
}

test('逐股封板：每行有可读名称（简称 · 状态）', async () => {
  const frame = await mount(<LimitUpSealChartDemo />)
  const rows = page.elementLocator(frame).getByRole('listitem')
  const all = rows.elements()
  expect(all.length).toBeGreaterThan(3)
  for (const row of rows.all()) await expect.element(row).toHaveAccessibleName(/\S+ · \S+/)
  await axeClean(frame)
})

test('题材卡：不可点的成员行有可读名称', async () => {
  const frame = await mount(<ThemeCardDemo />)
  const rows = [...frame.querySelectorAll<HTMLElement>('[data-slot="theme-member"] > [tabindex]')]
  expect(rows.length).toBeGreaterThan(0)
  for (const row of rows) await expect.element(row).toHaveAccessibleName(/\S/)
  await axeClean(frame)
})

test('公式面板：趋势线名称是区间，不逐个念历史', async () => {
  const trend = Array.from({ length: 30 }, (_, i) => 10 + i)
  const frame = await mount(
    <FormulaPanel
      items={[{ id: 'a', name: '首板回封', group: '打板', count: 39, delta: 2, trend, conditions: [] }]}
      value="a"
      onValueChange={() => {}}
    />,
  )
  const spark = page.elementLocator(frame).getByRole('img').first()
  await expect.element(spark).toHaveAccessibleName('命中数 10–39')
})

test('公式面板出错时状态层铺满面板，不缩成一条（#474）', async () => {
  const frame = await mount(
    <div style={{ width: 600 }}>
      <FormulaPanel items={[]} value={null} onValueChange={() => {}} error={{ title: '公式加载失败' }} />
    </div>,
  )
  const box = frame.querySelector('.k-chart-frame')!.getBoundingClientRect()
  expect(box.width).toBeGreaterThan(500)
  await expect.element(page.elementLocator(frame).getByText('公式加载失败')).toBeVisible()
})
