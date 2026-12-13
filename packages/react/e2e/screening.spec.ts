// SPDX-License-Identifier: MIT
import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 1280, height: 1100 } })

test('MiniKline：切换表格后均线、量柱和命中日与卡片对齐', async ({ page }) => {
  await page.goto('/?theme=graphite#/mini-k-card-grid')
  const views = page.getByTestId('mini-k-views')
  const chart = views.locator('[data-slot="mini-k-chart"][aria-label*="2026-11-25"]')
  const measure = () =>
    chart.evaluate((svg) => ({
      lines: Array.from(svg.querySelectorAll('polyline'), (line) => [
        line.points.numberOfItems,
        getComputedStyle(line).stroke,
        line.getTotalLength(),
      ]),
      bars: Array.from(svg.querySelectorAll('[data-slot="mini-k-volume"]'), (bar) => bar.getAttribute('height')),
      hit: svg.querySelector('[data-slot="mini-k-hit"]')?.getAttribute('x'),
    }))
  const card = await measure()
  await expect(views.getByRole('button', { name: /示例甲/ })).toHaveAccessibleDescription(/2026-11-25/)
  expect(card.lines.map((line) => line[0])).toEqual([26, 21, 11])
  expect(new Set(card.lines.map((line) => line[1])).size).toBe(3)
  expect(card.bars).toHaveLength(30)
  expect(Math.max(...card.bars.map(Number))).toBe(12)
  expect(card.hit).toBe('96')
  await views.getByRole('button', { name: '表格', exact: true }).click()
  await expect(chart).toBeVisible()
  expect(await measure()).toEqual(card)
  expect((await chart.boundingBox())!.height).toBe(18)
  await chart.click()
  await expect(views.getByTestId('mini-k-views-detail')).toContainText('示例甲')
  await views.getByRole('button', { name: '卡片', exact: true }).click()
  await expect(views.getByRole('button', { name: /示例甲/ })).toHaveAttribute('aria-pressed', 'true')
})

test('FormulaPanel：分组、搜索、选择和三态明细', async ({ page }) => {
  await page.goto('/?theme=graphite#/formula-panel')
  const panel = page.locator('[data-gallery="formula-panel"] [data-slot="formula-panel"]').first()
  const search = panel.getByRole('searchbox')
  const rows = panel.getByRole('table').getByRole('row')
  await expect(rows.nth(1)).toHaveText('DIF0.31上穿DEA 0.28通过')
  await expect(rows.nth(2)).toHaveText('量比1.2≥1.5失败')
  await expect(rows.nth(3)).toHaveText('前日成交额—>0缺数')
  await search.fill('趋势')
  await expect(panel.getByRole('option')).toHaveCount(2)
  await search.fill(' rsi ')
  await panel.getByRole('option', { name: /RSI/ }).click()
  await expect(rows.nth(1)).toHaveText('RSI1424<30通过')
  await expect(rows).toHaveCount(3)
  await search.fill('无此公式')
  await expect(panel.getByText('没有匹配的公式')).toBeVisible()
  await search.clear()
  await expect(panel.getByRole('option', { selected: true })).toContainText('RSI')
  await panel.getByRole('option', { name: /区间下沿/ }).press('Space')
  await expect(panel.getByText('暂无条件明细')).toBeVisible()
})
