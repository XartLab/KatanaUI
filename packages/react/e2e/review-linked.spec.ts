// SPDX-License-Identifier: MIT
import { test, expect, type Page } from '@playwright/test'

async function demo(page: Page, id: string, theme = 'graphite') {
  await page.goto('/?theme=' + theme + '&motion=reduce#/' + id)
  const area = page.locator('[data-gallery="' + id + '"]')
  await area.waitFor()
  await page.evaluate(() => document.fonts.ready)
  return area
}

test('3157 反拖放大保留同一秒成交、切表定位、空段还原', async ({ page }) => {
  const area = await demo(page, 'event-timeline')
  const tl = area.locator('.k-tl').first()
  const track = tl.locator('.k-tl-track')
  const drag = async (a: number, b: number) => {
    await track.scrollIntoViewIfNeeded()
    const box = (await track.boundingBox())!
    await page.mouse.move(box.x + a * box.width, box.y + 7)
    await page.mouse.down()
    await page.mouse.move(box.x + b * box.width, box.y + 7, { steps: 5 })
    const preview = tl.locator('[data-slot=brush-preview]')
    await expect(preview).toContainText(a > b ? '3 条' : '0 条')
    await expect(tl.locator('.k-tl-total')).toHaveText('11 条')
    await page.mouse.up()
    await expect(preview).toHaveCount(0)
  }
  await drag(0.072, 0.048)
  await expect(tl.locator('.k-tl-total')).toHaveText('3 条')
  await expect(tl.locator('[data-slot=review-window]')).toContainText('09:')
  await tl.getByText('表格', { exact: true }).click()
  await expect(tl.locator('tbody tr')).toHaveCount(3)
  await tl.getByText('买入 300 @ 201.35').click()
  await expect(tl.locator('tr[aria-current=true]')).toContainText('FILL-0232')
  await tl.getByText('下一条').click()
  await expect(tl.locator('tr[aria-current=true]')).toContainText('FILL-0233')
  await expect(tl.getByText('下一条')).toBeDisabled()
  await tl.getByText('还原时段').click()
  await tl.getByText('时间线', { exact: true }).click()
  await drag(0.1, 0.14)
  await expect(tl.locator('.k-tl-empty')).toBeVisible()
  await tl.getByText('还原时段').click()
  await expect(tl.locator('.k-tl-total')).toHaveText('11 条')
})

test('表头半选、全选、清空不挪动表体', async ({ page }) => {
  const area = await demo(page, 'data-grid')
  const grid = area.getByTestId('grid-selection')
  const rows = grid.locator('[data-row]')
  await rows.first().scrollIntoViewIfNeeded()
  await rows.first().click()
  const box = grid.getByRole('checkbox', { name: '全选当前委托' })
  await expect(box).toHaveAttribute('aria-checked', 'mixed')
  const body = grid.getByRole('grid')
  await body.press('Shift+ArrowDown')
  await expect(grid.locator('[data-row][aria-selected=true]')).toHaveCount(2)
  await body.press('Shift+End')
  await expect(box).toBeChecked()
  await body.press('Shift+Home')
  await expect(grid.locator('[data-row][aria-selected=true]')).toHaveCount(1)
  const y = await rows.first().evaluate((el) => el.getBoundingClientRect().top)
  await box.click()
  await expect(grid.locator('[data-row][aria-selected=true]')).toHaveCount(8)
  await expect(box).toBeChecked()
  expect(await rows.first().evaluate((el) => el.getBoundingClientRect().top)).toBeCloseTo(y, 0)
  await box.click()
  await expect(grid.locator('[data-row][aria-selected=true]')).toHaveCount(0)
})

test('高清缩放下拖列宽跟随指针', async ({ page }) => {
  const area = await demo(page, 'data-grid')
  const grid = area.getByTestId('grid-columns')
  await grid.evaluate((el) => {
    el.style.zoom = '1.5'
  })
  const handle = grid.locator('.k-grid-resize').first()
  await handle.scrollIntoViewIfNeeded()
  const box = (await handle.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 45, box.y + box.height / 2, { steps: 5 })
  await page.mouse.up()
  await expect.poll(async () => Math.round((await handle.boundingBox())!.x - box.x)).toBe(45)
})

for (const [width, height, scale, theme] of [
  [1280, 800, 1, 'graphite'],
  [1600, 900, 1.25, 'paper'],
  [2560, 1440, 1.5, 'graphite'],
  [3840, 2160, 2, 'paper'],
] as const) {
  test('3467 家数、档名与横轴分离 ' + width + ' ' + theme, async ({ browser, baseURL }) => {
    const page = await browser.newPage({
      baseURL,
      viewport: { width: Math.round(width / scale), height: Math.round(height / scale) },
      deviceScaleFactor: scale,
    })
    try {
      const area = await demo(page, 'distribution-bars', theme)
      const panel = area.getByTestId('dist-board')
      await expect(panel.locator('.k-dist-count')).toHaveCount(11)
      await expect
        .poll(() =>
          panel.evaluate((el) => {
            const plot = el.querySelector('.k-dist-plot')!.getBoundingClientRect()
            const axis = el.querySelector('.k-dist-axis')!.getBoundingClientRect()
            const boxes = [...el.querySelectorAll('.k-dist-count')].map((n) => {
              const r = document.createRange()
              r.selectNodeContents(n)
              return r.getBoundingClientRect()
            })
            return (
              Math.abs(plot.width - el.getBoundingClientRect().width) < 1 &&
              plot.bottom <= axis.top &&
              boxes.every(
                (r, i) =>
                  r.bottom <= plot.bottom &&
                  r.top >= plot.top - 1 &&
                  r.left >= plot.left - 1 &&
                  r.right <= plot.right + 1 &&
                  !boxes.some(
                    (s, j) => i !== j && s.left < r.right && r.left < s.right && r.top < s.bottom && s.top < r.bottom,
                  ),
              )
            )
          }),
        )
        .toBe(true)
      const narrow = area.getByTestId('dist-worst').locator('.k-dist').last()
      const first = narrow.locator('.k-dist-col').first()
      await first.focus()
      await page.keyboard.press('End')
      await expect(narrow.locator('.k-dist-col').last()).toBeFocused()
    } finally {
      await page.close()
    }
  })
}
