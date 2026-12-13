// SPDX-License-Identifier: MIT
import { expect, test, type Locator } from '@playwright/test'

const color = (node: Locator) => node.evaluate((el) => getComputedStyle(el).color)

test('梯队五项分位、跌停汇总和键盘选择', async ({ page }) => {
  await page.goto('/#/limit-ladder')
  const main = page.locator('[data-gallery-ladder-breadth="main"]')
  await expect(main.locator('small[data-slot="ladder-percentile"]')).toHaveCount(5)
  await expect(main.locator('[data-key="firstBoard"] dd')).toHaveText('1P40')
  await expect(main.locator('[data-key="completeness"] dd')).toHaveText('75%P80')
  await expect(main.locator('[data-key="firstBoard"] small')).toBeVisible()
  await expect(main.locator('[data-key="completeness"] small')).toBeVisible()
  await expect(page.locator('[data-gallery-ladder-breadth="worst"] [data-slot="ladder-percentile"]')).toHaveCount(1)
  const down = page.locator('[data-gallery-ladder-down="main"]')
  await expect(down.locator('dd')).toHaveText(['2', '3', '1', '1', '1'])
  await expect(down.locator('[data-slot="ladder-head"]')).toHaveText(['3连跌1 只', '首跌3 只'])
  const code = down.getByText('000020', { exact: true })
  expect(await code.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  const row = down.getByRole('option', { name: /翘板/ })
  await row.click()
  await expect(row).toHaveAttribute('aria-selected', 'true')
  await row.press('ArrowDown')
  await page.keyboard.press('Enter')
  const stopped = down.getByRole('option', { name: /止跌/ })
  await expect(stopped).toBeFocused()
  await expect(stopped).toHaveAttribute('aria-selected', 'true')
  await expect(stopped).toBeVisible()
})

test('涨跌停胶囊的连跌天数和语义色', async ({ page }) => {
  await page.goto('/#/limit-status')
  const badge = (text: string) =>
    page
      .locator('[data-gallery="limit-status"] [data-slot="limit-status"]')
      .filter({ hasText: new RegExp(`^${text}$`) })
      .first()
  await expect(badge('3 连跌')).toBeVisible()
  await expect(badge('翘板')).toBeVisible()
  await expect(badge('止跌')).toBeVisible()
  expect(await color(badge('3 连跌'))).toBe(await color(badge('跌停')))
  expect(await color(badge('翘板'))).toBe(await color(badge('炸板')))
  expect(await color(badge('止跌'))).toBe(await color(badge('回封')))
  expect(new Set(await Promise.all(['3 连跌', '翘板', '止跌'].map((text) => color(badge(text))))).size).toBe(3)
})
