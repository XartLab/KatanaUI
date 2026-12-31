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

test('3157 屏幕底部的事件提示能看到完整内容，缩小视口后重新避让', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  const area = await demo(page, 'event-timeline')
  const marker = area.locator('.k-tl-marker[data-kind="run"]').last()
  await marker.evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
  await marker.focus()
  const tip = area.locator('.k-tl-tip[role="tooltip"]')
  await expect(tip).toBeVisible()
  const inside = () =>
    tip.evaluate((el) => {
      const box = el.getBoundingClientRect()
      return (
        box.width > 0 &&
        box.height > 0 &&
        box.left >= 0 &&
        box.top >= 0 &&
        box.right <= document.documentElement.clientWidth + 1 &&
        box.bottom <= window.innerHeight + 1
      )
    })
  await expect.poll(inside).toBe(true)
  await page.setViewportSize({ width: 680, height: 360 })
  await marker.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect.poll(inside).toBe(true)
  await marker.blur()
  await expect(tip).toHaveCount(0)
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

test('联动回归 · 期权跨行悬停不覆盖键盘扩选，拖动仍可重新选区', async ({ page }) => {
  const area = await demo(page, 'options-surface')
  const cells = area.getByRole('gridcell')
  const note = area.locator('p.gal-note').first()
  await cells.nth(12).focus()
  await page.keyboard.press('Shift+ArrowRight')
  await cells.nth(30).hover()
  await page.keyboard.press('Enter')
  await expect(note).toContainText('12/31 · 190 / 195')
  await page.keyboard.press('Shift+ArrowRight')
  await page.keyboard.press('Space')
  await expect(note).toContainText('12/31 · 190 / 200')
  await cells.nth(14).dragTo(cells.nth(18))
  await expect(note).toContainText('12/31 · 200 / 220')
})

test('联动回归 · 分布柱鼠标停留时只显示键盘焦点所在柱的读数', async ({ page }) => {
  const area = await demo(page, 'distribution-bars')
  const cols = area.locator('.k-dist-col[tabindex]')
  await cols.first().hover()
  await cols.first().focus()
  await page.keyboard.press('ArrowRight')
  const readouts = await cols.evaluateAll((items) =>
    items.flatMap((item) => {
      const tip = item.querySelector('.k-dist-sr')
      return tip && getComputedStyle(tip).clipPath === 'none' && tip.getBoundingClientRect().width > 5
        ? [item.matches(':focus-visible')]
        : []
    }),
  )
  expect(readouts).toEqual([true])
})

test('联动回归 · 洞察图移出预览后回车仍定位键盘选中的时刻', async ({ page }) => {
  const area = await demo(page, 'ai-insight-card')
  const plot = area.locator('[data-slot=insight-plot]').first()
  const output = area.locator('div > output').last()
  await plot.press('End')
  await plot.press('Enter')
  const last = await output.innerText()
  await plot.press('Home')
  await plot.press('ArrowRight')
  await plot.press('Enter')
  const second = await output.innerText()
  expect(last).not.toBe(second)
  const box = (await plot.boundingBox())!
  await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2)
  await page.mouse.move(2, 2)
  await page.keyboard.press('Enter')
  await expect(output).toHaveText(second)
})

test('联动回归 · 表格的外层缩放叠加 CSS zoom 后列宽仍跟手', async ({ page }) => {
  for (const [zoom, transform] of [
    [1, 1.5],
    [1.25, 1.25],
  ] as const) {
    await page.goto('about:blank')
    const grid = (await demo(page, 'data-grid')).getByTestId('grid-columns')
    await grid.evaluate(
      (el, [z, t]) => {
        el.style.zoom = String(z)
        el.style.transform = 'scale(' + t + ')'
        el.style.transformOrigin = 'left top'
      },
      [zoom, transform],
    )
    const handle = grid.locator('.k-grid-resize').first()
    await handle.scrollIntoViewIfNeeded()
    const b = (await handle.boundingBox())!
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width / 2 + 48, b.y + b.height / 2, { steps: 6 })
    await page.mouse.up()
    await expect.poll(async () => Math.abs((await handle.boundingBox())!.x - b.x - 48)).toBeLessThan(1.5)
  }
})

test('联动回归 · 分支提示随页面缩放，始终贴近节点且不出屏', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  for (const zoom of [1.25, 1.75]) {
    const area = await demo(page, 'branch-graph')
    await page.evaluate((k) => {
      document.body.style.zoom = String(k)
    }, zoom)
    const row = area.locator('.k-branch-row').nth(1)
    await row.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const b = (await row.boundingBox())!
    await page.mouse.move(b.x + 35, b.y + b.height / 2)
    const card = page.locator('.k-branch-card').first()
    await expect(card).toBeVisible()
    await expect
      .poll(async () => {
        const q = (await card.boundingBox())!
        return (
          q.x >= 0 &&
          q.y >= 0 &&
          q.x + q.width <= 1281 &&
          q.y + q.height <= 901 &&
          Math.min(Math.abs(q.y - b.y - b.height), Math.abs(b.y - q.y - q.height)) < 22
        )
      })
      .toBe(true)
    await page.mouse.move(1, 1)
  }
})

test('联动回归 · 旭日图的读屏表不撑破可见区域', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 880 })
    const area = await demo(page, 'sunburst')
    const chart = area.locator('.k-sunburst').first()
    await expect(chart.getByRole('table')).toHaveCount(1)
    expect(await chart.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  }
})

test('联动回归 · 窄屏时间轴有时间刻度，按钮够大，同一分钟内可以逐笔定位', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const tl = (await demo(page, 'event-timeline')).locator('.k-tl').first()
  await expect(tl.locator('.k-tl-track')).toContainText('09:30')
  await expect(tl.locator('.k-tl-track')).toContainText('15:00')
  const sizes = await tl
    .locator('button:visible')
    .evaluateAll((items) => items.map((el) => el.getBoundingClientRect().height))
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(24)
  expect(await tl.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  await tl.getByText('下一条').click()
  await expect(tl).toContainText('回购进展公告')
  await tl.getByText('表格', { exact: true }).click()
  await expect(tl.locator('tbody tr')).toHaveCount(11)
  await tl.getByText('买入 200 @ 201.30').click()
  await tl.getByText('下一条').click()
  await expect(tl.locator('tr[aria-current=true]')).toContainText('FILL-0232')
})
