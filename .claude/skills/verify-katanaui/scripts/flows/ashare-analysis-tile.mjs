// SPDX-License-Identifier: MIT
// 功能地图 features/ashare-analysis-tile.md：主线展开 / 收起、页签、异动胶囊按下与筛选、涨跌配色切换。
export default {
  title: 'A 股分析格子：展开、页签、胶囊、配色',
  page: 'ashare-analysis-tile',
  async run({ page, section, step, expect, aria }) {
    const main = section.locator('section[aria-label="主线排行"]')
    const row = (id) => main.locator(`[data-board="${id}"]`)
    const detail = main.locator('[data-slot="board-detail"]')

    await step('点「机器人」一行：展开当日成员，下一行跟着下移', async () => {
      const before = (await row('compute').boundingBox()).y
      await row('robot').click()
      await expect(row('robot')).toHaveAttribute('aria-expanded', 'true')
      await expect.poll(async () => Math.round((await detail.boundingBox())?.height ?? 0)).toBeGreaterThan(60)
      const after = (await row('compute').boundingBox()).y
      return { expanded: 'true', detailHeight: Math.round((await detail.boundingBox()).height), compute: Math.round(after - before) }
    })
    await step('再点一次：收起，明细拆掉', async () => {
      await row('robot').click()
      await expect(detail).toHaveCount(0)
      return { expanded: await row('robot').getAttribute('aria-expanded') }
    })
    await step('点「近 5 日」页签：名次重排', async () => {
      await main.getByRole('tab', { name: '近 5 日' }).click()
      await expect(main.getByRole('tab', { name: '近 5 日' })).toHaveAttribute('aria-selected', 'true')
      return { first: (await main.locator('[data-rank="1"]').first().innerText()).replace(/\s+/g, ' ') }
    })
    await step('按住「封板 3」胶囊：下沉 1px、缩到 0.97；松开选中，列表剩 3 条', async () => {
      const chip = section.getByRole('button', { name: /^封板 3$/ })
      const box = await chip.boundingBox()
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      await expect.poll(() => chip.evaluate((e) => getComputedStyle(e).translate)).toBe('0px 1px')
      const pressed = await chip.evaluate((e) => `${getComputedStyle(e).translate} / ${getComputedStyle(e).scale}`)
      await page.mouse.up()
      await expect(chip).toHaveAttribute('aria-pressed', 'true')
      await expect(section.locator('[data-slot="move-row"]')).toHaveCount(3)
      return { pressed, summary: await section.locator('[data-slot="move-summary"]').innerText() }
    })
    await step('点「国际 · 绿涨红跌」：根上 data-updown 去掉', async () => {
      expect(await page.evaluate(() => document.documentElement.dataset.updown)).toBe('cn')
      await section.getByText('国际 · 绿涨红跌').click()
      await expect.poll(() => page.evaluate(() => document.documentElement.dataset.updown ?? 'none')).toBe('none')
      await aria(main, 'ashare-mainline.aria.yml')
      return { updown: 'none' }
    })
  },
}
