// SPDX-License-Identifier: MIT
// #473 / #476：封板行、题材成员行在浏览器里算出来的可读名称非空；公式趋势线的名称是一句区间，不是整段历史。
// 另跑 axe 的命名与结构几条，这几个件以前就是在这里漏的。
import axe from 'axe-core'
import type { ReactNode } from 'react'
import { expect, test, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { LimitUpSealChartDemo } from '../gallery/pages/cn-first-screen.tsx'
import { ThemeCardDemo } from '../gallery/pages/cn.tsx'
import { FormulaPanel, type FormulaItem } from '../src/cn/formula-panel.tsx'
import { LimitUpSealChart, type LimitUpSealRow } from '../src/cn/limit-up-seal-chart.tsx'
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

test('公式面板出错时状态层铺满搜索框以下，不缩成一条（#474）', async () => {
  const frame = await mount(
    <div style={{ width: 600 }}>
      <FormulaPanel items={[]} value={null} onValueChange={() => {}} error={{ title: '公式加载失败' }} />
    </div>,
  )
  const box = frame.querySelector('[data-slot="chart-state"]')!.getBoundingClientRect()
  expect(box.height).toBeGreaterThan(150)
  expect(box.width).toBeGreaterThan(500)
  await expect.element(page.elementLocator(frame).getByText('公式加载失败')).toBeVisible()
})

// #474：出错的重试钮真点得到、调用方的 onRetry 被调用；空、加载、出错三态外框一样高；刷新时照传旧数据，外框高度不变。
const sealRows: LimitUpSealRow[] = Array.from({ length: 8 }, (_, i) => ({
  code: `60000${i}`,
  name: `示例${i}`,
  time: '10:00',
  status: 'sealed',
}))
const formulas: FormulaItem[] = Array.from({ length: 6 }, (_, i) => ({
  id: `f${i}`,
  name: `公式${i}`,
  group: i % 2 ? '趋势' : '波段',
  count: i,
  delta: 0,
  trend: [],
  conditions: [],
}))

test('封板图与公式面板：出错点重试调用 onRetry', async () => {
  const seal = vi.fn()
  const panel = vi.fn()
  const frame = await mount(
    <div style={{ width: 400 }}>
      <LimitUpSealChart rows={[]} error={{ title: '封板失败', retryLabel: '重试封板', onRetry: seal }} />
      <FormulaPanel
        items={[]}
        value={null}
        onValueChange={() => {}}
        error={{ title: '公式失败', retryLabel: '重试公式', onRetry: panel }}
      />
    </div>,
  )
  const view = page.elementLocator(frame)
  await view.getByRole('button', { name: '重试封板' }).click()
  expect(seal).toHaveBeenCalledTimes(1)
  expect(panel).not.toHaveBeenCalled()
  await view.getByRole('button', { name: '重试公式' }).click()
  expect(panel).toHaveBeenCalledTimes(1)
})

async function heights(slot: string, ...nodes: ReactNode[]) {
  const frame = await mount(
    <div style={{ width: 400, display: 'grid', gap: 8 }}>
      {nodes.map((node, i) => (
        <div key={i}>{node}</div>
      ))}
    </div>,
  )
  return [...frame.querySelectorAll(`[data-slot="${slot}"]`)].map((el) => el.getBoundingClientRect().height)
}

test('封板图：空、加载、出错一样高；刷新时传着旧行，外框不跳', async () => {
  const error = { title: '封板失败', detail: 'GET /api/seals 504', retryLabel: '重试', onRetry: () => {} }
  const [empty, loading, failed] = await heights(
    'limit-up-seal-chart',
    <LimitUpSealChart rows={[]} />,
    <LimitUpSealChart rows={[]} loading />,
    <LimitUpSealChart rows={[]} error={error} />,
  )
  expect(empty).toBeGreaterThan(150)
  expect(Math.abs(loading - empty)).toBeLessThan(0.5)
  expect(Math.abs(failed - empty)).toBeLessThan(0.5)
  const [ready, refreshing, refreshFailed] = await heights(
    'limit-up-seal-chart',
    <LimitUpSealChart rows={sealRows} />,
    <LimitUpSealChart rows={sealRows} loading />,
    <LimitUpSealChart rows={sealRows} error={error} />,
  )
  expect(Math.abs(refreshing - ready)).toBeLessThan(0.5)
  expect(Math.abs(refreshFailed - ready)).toBeLessThan(0.5)
})

test('公式面板：空、加载、出错一样高；刷新时传着旧公式，外框不跳，搜索框留着', async () => {
  const none = () => {}
  const error = { title: '公式失败', detail: 'GET /api/formulas 502', retryLabel: '重试', onRetry: none }
  const [empty, loading, failed] = await heights(
    'formula-panel',
    <FormulaPanel items={[]} value={null} onValueChange={none} />,
    <FormulaPanel items={[]} value={null} onValueChange={none} loading />,
    <FormulaPanel items={[]} value={null} onValueChange={none} error={error} />,
  )
  expect(empty).toBeGreaterThan(150)
  expect(Math.abs(loading - empty)).toBeLessThan(0.5)
  expect(Math.abs(failed - empty)).toBeLessThan(0.5)
  // 选中了一条（详情在列表下或右边）也一样：盖着时列表与详情照占位。
  for (const value of [null, 'f0']) {
    const [ready, refreshing, refreshFailed] = await heights(
      'formula-panel',
      <FormulaPanel items={formulas} value={value} onValueChange={none} />,
      <FormulaPanel items={formulas} value={value} onValueChange={none} loading />,
      <FormulaPanel items={formulas} value={value} onValueChange={none} error={error} />,
    )
    expect(Math.abs(refreshing - ready)).toBeLessThan(0.5)
    expect(Math.abs(refreshFailed - ready)).toBeLessThan(0.5)
  }
  await expect.element(page.getByRole('searchbox').nth(1)).toBeVisible()
})
