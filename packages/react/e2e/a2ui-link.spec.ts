// SPDX-License-Identifier: MIT
import { expect, test } from '@playwright/test'

test('A2UI · 选择一笔成交，同组四个组件按成交身份同步', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 860 })
  await page.goto('/?theme=graphite&motion=reduce#/a2ui-catalog')
  await page.getByText(/^成交联动 · 蜂群图/).click()
  const root = page.getByTestId('a2ui-linked')
  const node = root.getByRole('option', { name: /SIM-B · F2/ })
  const driver = root.getByRole('button', { name: /SIM-B · F2/ })
  await node.click()
  await expect(driver).toHaveAttribute('aria-pressed', 'true')
  await expect(root.locator('[data-slot="beeswarm"] [data-id="F2"]')).toHaveAttribute('data-active', 'true')
  await expect(root.locator('[data-slot="agent-handoffs"] [data-selected]')).toHaveCount(1)
  await expect(page.getByTestId('a2ui-selection')).toContainText('"fill":"F2"')
  await root.getByRole('button', { name: /SIM-A · F3/ }).click()
  await expect(node).toHaveAttribute('aria-selected', 'false')
  await expect(root.getByRole('option', { name: /SIM-A · F3/ })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByTestId('a2ui-selection')).toContainText('"fill":"F3"')
  if (process.env.SHOTS) await root.screenshot({ path: process.env.SHOTS + '/a2ui-linked.png', animations: 'disabled' })
})
