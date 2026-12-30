// SPDX-License-Identifier: MIT
import { expect, test, type Page } from '@playwright/test'

// 账户四件（#104）：在文档站各自的页上真点、真按键，断言用户看得见的结果。演示数据见 gallery/usage/ 各文件。

test.use({ viewport: { width: 1200, height: 1400 } })

const open = async (page: Page, id: string) => {
  await page.goto(`/?theme=graphite#/${id}`)
  const area = page.locator(`[data-gallery="${id}"]`)
  await area.waitFor()
  return area
}

test('PositionsTable：强平距离过阈值出警示（图标、档位），改阈值跟着变；平仓回调', async ({ page }) => {
  const area = await open(page, 'positions-table')
  const table = area.locator('[data-slot="positions-table"]').first()
  // 默认阈值 10%：BTC 18.6% 安全，ETH 空头 7.3% 警告，SOL 3.5% 危险。
  await expect(table.locator('[data-position="btc-long"]')).toHaveAttribute('data-risk', 'safe')
  await expect(table.locator('[data-position="eth-short"]')).toHaveAttribute('data-risk', 'warn')
  await expect(table.locator('[data-position="sol-long"]')).toHaveAttribute('data-risk', 'danger')
  await expect(table.locator('[data-position="eth-short"] [data-slot="position-distance"] svg')).toBeVisible()
  await expect(table.locator('[data-position="btc-long"] [data-slot="position-distance"] svg')).toHaveCount(0)
  // 阈值调到 5%：ETH 变安全，SOL 变警告。
  await area.getByRole('button', { name: '警示阈值 5%' }).click()
  await expect(table.locator('[data-position="eth-short"]')).toHaveAttribute('data-risk', 'safe')
  await expect(table.locator('[data-position="sol-long"]')).toHaveAttribute('data-risk', 'warn')
  await table.locator('[data-position="eth-short"] button[data-action="close"]').click()
  await expect(area.getByTestId('pos-last')).toContainText('平仓 ETHUSDT')
  await table.locator('[data-position="btc-long"] button[data-action="tpsl"]').click()
  await expect(area.getByTestId('pos-last')).toContainText('止盈止损 BTCUSDT')
})

test('OrdersTable：改价回车回调收到新价，Esc 取消不回调；撤单与全部撤单回调', async ({ page }) => {
  const area = await open(page, 'orders-table')
  const table = area.locator('[data-slot="orders-table"]').first()
  const row = table.locator('[data-order="o-1001"]')
  await row.locator('button[data-action="amend"]').click()
  const input = row.getByRole('textbox')
  await expect(input).toBeFocused()
  await input.fill('63900')
  await input.press('Escape')
  await expect(row.getByRole('textbox')).toHaveCount(0)
  await expect(area.getByTestId('ord-last')).not.toContainText('改价')
  await row.locator('button[data-action="amend"]').click()
  await row.getByRole('textbox').fill('63,900.5')
  await row.getByRole('textbox').press('Enter')
  await expect(area.getByTestId('ord-last')).toContainText('改价 o-1001 → 63900.5')
  await expect(row.getByRole('textbox')).toHaveCount(0)
  // 非法价格留在框里，不回调。
  await row.locator('button[data-action="amend"]').click()
  await row.getByRole('textbox').fill('abc')
  await row.getByRole('textbox').press('Enter')
  await expect(row.getByRole('textbox')).toBeVisible()
  await expect(area.getByTestId('ord-last')).toContainText('改价 o-1001 → 63900.5')
  await row.getByRole('textbox').press('Escape')
  await table.locator('[data-order="o-1002"] button[data-action="cancel"]').click()
  await expect(area.getByTestId('ord-last')).toContainText('撤单 o-1002')
  await table.locator('button[data-action="cancel-all"]').click()
  await expect(area.getByTestId('ord-last')).toContainText('全部撤单')
})

test('AccountEquity：三档风险条按阈值落档，档位有文字', async ({ page }) => {
  const area = await open(page, 'account-equity')
  const levels = ['safe', 'warn', 'danger'] as const
  for (const level of levels) {
    const card = area.getByTestId(`equity-${level}`)
    await expect(card.locator('[data-slot="account-equity"]')).toBeVisible()
    await expect(card.locator('[data-level]').first()).toHaveAttribute('data-level', level)
  }
})

test('FundingRate：倒计时每秒走一格；传了 now 就不走', async ({ page }) => {
  const area = await open(page, 'funding-rate')
  const live = area.getByTestId('funding-live').locator('[data-slot="funding-countdown"]')
  const first = await live.innerText()
  await expect.poll(async () => live.innerText(), { timeout: 4000 }).not.toBe(first)
  const fixed = area.getByTestId('funding-fixed').locator('[data-slot="funding-countdown"]')
  await expect(fixed).toContainText('02:13:07')
  await page.waitForTimeout(1500)
  await expect(fixed).toContainText('02:13:07')
})

test('OptionsChain：平值行高亮，点格回调带行权价、方向与字段', async ({ page }) => {
  const area = await open(page, 'options-chain')
  const chain = area.locator('[data-slot="options-chain"]').first()
  await expect(chain.locator('[data-strike][data-atm="true"]')).toHaveCount(1)
  await expect(chain.locator('[data-strike][data-atm="true"]')).toContainText('平值')
  await expect(chain.locator('[data-itm="true"]').first()).toBeVisible()
  const atm = chain.locator('[data-strike][data-atm="true"]')
  const strike = await atm.getAttribute('data-strike')
  await atm.locator('[data-side="call"] [data-slot="option-quote"]').first().click()
  await expect(area.getByTestId('opt-picked')).toContainText(`${strike} 认购`)
  await atm.locator('[data-side="put"] [data-slot="option-quote"]').first().click()
  await expect(area.getByTestId('opt-picked')).toContainText(`${strike} 认沽`)
})

// 交易表最要紧的是盈亏与动作：容器 850 宽时这两列都在视野内、不出横向滚动；1200 宽时全部列都显示。
for (const [id, slot, cols] of [
  ['positions-table', 'positions-table', 10],
  ['orders-table', 'orders-table', 9],
] as const) {
  test(`${id}：窄容器先收次要列，动作与盈亏列不被藏；宽容器全显示`, async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1400 }) // 内容区要比 1200 宽，容器才有地方撑
    const area = await open(page, id)
    const table = area.locator(`[data-slot="${slot}"]`).first()
    const resize = (width: number) =>
      table.evaluate((el, w) => {
        ;(el as HTMLElement).style.width = `${w}px`
      }, width)
    await table.scrollIntoViewIfNeeded()
    await resize(850)
    const actions = table.locator('button[data-action="close"], button[data-action="cancel"]').first()
    await expect(actions).toBeInViewport({ ratio: 1 })
    if (id === 'positions-table') {
      await expect(table.locator('[data-slot="position-distance"]').first()).toBeInViewport()
    }
    const overflow = await table.evaluate((el) =>
      [...el.querySelectorAll('.k-grid-scroll')].map((node) => node.scrollWidth - node.clientWidth),
    )
    expect(Math.max(...overflow)).toBeLessThanOrEqual(0)
    // 1200 宽：全部列都在（没有「+N 列」胶囊）。文档站的内容区装不下 1200，所以只数表头，不看视野。
    await resize(1200)
    await expect(table.locator('[role="columnheader"]')).toHaveCount(cols)
    await expect(table.getByText(/^\+\d+ (cols|列)$/)).toHaveCount(0)
  })
}

test('期权曲面：扩选、确认、切换指标和缺值', async ({ page }) => {
  const area = await open(page, 'options-surface')
  const cells = area.getByRole('gridcell')
  await cells.nth(12).focus()
  await page.keyboard.press('Shift+ArrowRight')
  await expect(area.getByRole('gridcell', { selected: true })).toHaveCount(2)
  await page.keyboard.press('Enter')
  await expect(area).toContainText('已选 12/31 · 190 / 195')
  await area.getByText('变化', { exact: true }).click()
  await expect(cells.nth(12)).toHaveAccessibleName(/点/)
  await cells.nth(51).click()
  await expect(area).toContainText('已选 12/31 · 190 / 195')
  await cells.nth(14).dragTo(cells.nth(18))
  await expect(area).toContainText('已选 12/31 · 200 / 220')
})

test('流图：读数随时间与图例变化', async ({ page }) => {
  const area = await open(page, 'streamgraph')
  const slider = area.getByRole('slider')
  await slider.press('Home')
  await expect(slider).toHaveAttribute('aria-valuetext', /09:30.*科技/)
  const button = area.getByRole('button', { name: /科技/ })
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await expect(slider).not.toHaveAttribute('aria-valuetext', /科技/)
})

test('财报期间：换频率、缩短范围和交叉选择时同步报表列', async ({ page }) => {
  const area = await open(page, 'period-picker')
  const cells = area.locator('[data-slot="statement-cell"]')
  await expect(cells).toHaveCount(4)
  await area.getByText('年度', { exact: true }).click()
  await expect(cells).toHaveCount(2)
  await expect(cells.last()).toContainText('—')
  await area.getByText('TTM', { exact: true }).click()
  await expect(cells.last()).toContainText('422')
  await area.getByLabel('起始财期').click()
  await page.getByRole('option', { name: '2026Q2 TTM' }).click()
  await expect(cells).toHaveCount(1)
  await area.getByLabel('结束财期').click()
  await page.getByRole('option', { name: '2026Q1 TTM' }).click()
  await expect(cells).toHaveCount(1)
  await expect(cells.first()).toContainText('395')
})

test('工作区目录：工具名、收藏、清空、键盘与面板预览', async ({ page }) => {
  const area = await open(page, 'workspace-library')
  const input = area.getByRole('searchbox')
  await input.fill('龙虎榜')
  await expect(area.locator('[data-entry]')).toHaveCount(1)
  await area.getByRole('button', { name: '已收藏 · 席位复盘' }).click()
  await input.fill('')
  await area.getByRole('button', { name: '已收藏 1' }).click()
  await expect(area.locator('[data-entry]')).toHaveCount(1)
  await input.fill('无匹配数据')
  await area.getByText('清除筛选').click()
  await expect(input).toBeFocused()
  await input.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(area).toContainText('已选择 竞价观察')
  await area.getByText('添加面板').click()
  await area.locator('[data-entry=depth]').click()
  await expect(area).toContainText('尚未连接数据源')
  await expect(area).not.toContainText('已添加 深度盘口')
  await area.getByRole('button', { name: '加入工作区' }).click()
  await expect(area).toContainText('已添加 深度盘口')
  await expect(area.locator('[data-preview] button')).toBeDisabled()
})

test('通知中心：展开不改已读，筛选后单条和批量标记', async ({ page }) => {
  const area = await open(page, 'notification-center')
  await area.getByText('行情连接已恢复', { exact: true }).click()
  await expect(area.getByText(/增量快照/)).toBeVisible()
  await area.getByText('未读 2').click()
  await expect(area.getByText('昨天', { exact: false })).toHaveCount(0)
  await area.getByRole('button', { name: '标为已读 · 行情连接已恢复' }).click()
  await expect(area.getByText('未读 1')).toBeVisible()
  await area.getByText('全部标为已读').click()
  await expect(area.getByText('已读完所有通知')).toBeVisible()
  await expect(area.getByText('全部标为已读')).toBeDisabled()
})

test('旭日图：选交易所，下钻到品种，按 Esc 回到上层', async ({ page }) => {
  const area = await open(page, 'sunburst')
  const plot = area.locator('.k-sunburst-plot')
  await plot.focus()
  await plot.press('ArrowRight')
  await expect(area.locator('output')).toContainText('Binance')
  await plot.press('ArrowLeft')
  await plot.press('ArrowDown')
  await expect(area.locator('output')).toContainText('OKX / BTC')
  await plot.press('ArrowUp')
  await plot.press('Enter')
  const btc = area.getByRole('button', { name: /BTC 36,500/ })
  await btc.focus()
  await btc.press('Enter')
  await expect(btc).toHaveAttribute('aria-pressed', 'true')
  await btc.press('Escape')
  await expect(btc).toHaveAttribute('aria-pressed', 'false')
  await btc.press('Backspace')
  await expect(area.getByRole('button', { name: /Bybit 11,000/ })).toBeVisible()
})
