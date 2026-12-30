// SPDX-License-Identifier: MIT
// 功能地图 features/move-feed.md：看板监控格（#468）——合并计次、相对时间、未读点、点行标已读、三档宽度、涨跌配色只给主值、
// 筛选条渐隐与窄格折行、合并行再来一次时闪一下并移到顶上；最后看最坏情况两种宽度都没有越界。
export default {
  title: 'MoveFeed 监控格：合并、相对时间、未读、分档、渐隐',
  page: 'move-feed',
  async run({ page, section, step, expect, aria }) {
    const feed = section.getByTestId('move-feed-monitor')
    const rows = feed.locator('[data-slot="move-row"]')
    const row = (id) => feed.locator(`[data-slot="move-row"][data-id="${id}"]`)
    const width = (id) => section.getByTestId(`monitor-width-${id}`)
    const shown = (loc) =>
      loc.evaluate((el) => {
        const r = el.getBoundingClientRect()
        return getComputedStyle(el).display !== 'none' && r.width > 0 && r.height > 0
      })
    const color = (loc) => loc.evaluate((el) => getComputedStyle(el).color)

    await step('打开 move-feed 页，监控格默认宽 640、合并、相对时间：七行，示例甲封涨停板合成一行写 ×2', async () => {
      await feed.scrollIntoViewIfNeeded()
      await expect(rows).toHaveCount(7)
      const merged = row('p2')
      await expect(merged).toHaveAttribute('data-count', '2')
      await expect(merged.locator('[data-slot="move-count"]')).toContainText('×2')
      await expect(merged.locator('button')).toHaveAttribute('title', '09:40:12 起，最近一次 09:55:03，共 2 次')
      await expect(rows.first().locator('[data-slot="move-time"]')).toHaveText('刚刚')
      await expect(rows.first().locator('button')).toHaveAttribute('title', '10:10:30')
      await aria(feed, 'move-feed-monitor.aria.yml')
      return { rows: await rows.count(), top: await rows.first().getAttribute('data-id') }
    })

    await step('未读：四行有点（读屏名「未读」），名称加粗', async () => {
      await expect(feed.locator('[data-unread]')).toHaveCount(4)
      const dot = row('p4').getByRole('img', { name: '未读' })
      expect(await shown(dot)).toBe(true)
      const weight = await row('p4')
        .locator('[data-slot="move-name"] > span')
        .evaluate((el) => getComputedStyle(el).fontWeight)
      return { unread: await feed.locator('[data-unread]').count(), weight }
    })

    await step('点合并行：联动到示例甲，这一行的两条一起标已读，行高亮', async () => {
      await row('p2').locator('button').click()
      await expect(section.getByTestId('monitor-picked')).toHaveText('联动：示例甲')
      await expect(row('p2')).not.toHaveAttribute('data-unread', 'true')
      await expect(row('p2')).toHaveAttribute('data-selected', 'true')
      return { unread: await feed.locator('[data-unread]').count() }
    })

    await step('红涨绿跌与绿涨红跌：主值颜色互换，附值不上色', async () => {
      const main = row('p4').locator('[data-slot="move-main"]')
      const extra = row('p4').locator('[data-slot="move-extra"]')
      const cnMain = await color(main)
      const cnExtra = await color(extra)
      await section.getByTestId('monitor-updown').click()
      await expect(feed).toHaveAttribute('data-updown', 'intl')
      await expect.poll(() => color(main)).not.toBe(cnMain)
      expect(await color(extra)).toBe(cnExtra)
      const intlMain = await color(main)
      await section.getByTestId('monitor-updown').click()
      return { cnMain, intlMain, extra: cnExtra }
    })

    await step('筛选条：宽 640 放不下，右侧渐隐；滚到头换成左侧', async () => {
      const filter = feed.locator('.k-move-filter')
      await expect(filter).toHaveAttribute('data-fade-end', 'true')
      await filter.evaluate((el) => (el.scrollLeft = el.scrollWidth))
      await expect(filter).toHaveAttribute('data-fade-start', 'true')
      await expect(filter).not.toHaveAttribute('data-fade-end', 'true')
      return { mask: await filter.evaluate((el) => getComputedStyle(el).maskImage.slice(0, 40)) }
    })

    await step('中 380：价格（附值）收起，主值与代码在', async () => {
      await width('mid').click()
      await expect.poll(() => shown(row('p4').locator('[data-slot="move-extra"]'))).toBe(false)
      expect(await shown(row('p4').locator('[data-slot="move-main"]'))).toBe(true)
      expect(await shown(row('p4').locator('[data-slot="move-code"]'))).toBe(true)
      return { width: 380 }
    })

    await step('窄 280：一行折两行、代码收起、筛选折行最多两行', async () => {
      await width('narrow').click()
      const top = rows.first()
      await expect.poll(() => shown(top.locator('[data-slot="move-code"]'))).toBe(false)
      const type = await top.locator('[data-slot="move-type"]').boundingBox()
      const main = await top.locator('[data-slot="move-main"]').boundingBox()
      expect(main.y).toBeGreaterThanOrEqual(type.y + type.height - 1)
      const filter = feed.locator('.k-move-filter')
      const mask = await filter.evaluate((el) => getComputedStyle(el).maskImage)
      expect(mask).not.toContain('to right')
      const filterH = await filter.evaluate((el) => el.getBoundingClientRect().height)
      expect(filterH).toBeLessThanOrEqual(2 * 20 + 4 + 0.5)
      const tops = await feed.locator('.k-move-chip').evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size)
      expect(tops).toBeGreaterThan(1)
      await width('wide').click()
      return { chipLines: tops, rowHeight: Math.round((await top.boundingBox()).height) }
    })

    await step('示例乙再来一次：火箭发射那一行 ×2、移到顶上、标 data-fresh（底色闪一下）', async () => {
      await section.getByTestId('monitor-repeat').click()
      await expect(rows.first()).toHaveAttribute('data-count', '2')
      await expect(rows.first()).toHaveAttribute('data-fresh', 'true')
      return { top: await rows.first().getAttribute('data-id') }
    })

    await step('关掉合并、换回钟点：一条一行，时间写 HH:MM:SS', async () => {
      await section.getByTestId('monitor-merge').click()
      await section.getByTestId('monitor-relative').click()
      await expect(feed.locator('[data-count]')).toHaveCount(0)
      await expect(rows.first().locator('[data-slot="move-time"]')).toHaveText(/^\d\d:\d\d:\d\d$/)
      return { rows: await rows.count() }
    })

    await step('最坏情况：640 与 280 两份，行都不越出 feed，×999 看得见，空列表写空态', async () => {
      const worst = section.getByTestId('move-feed-worst')
      await worst.scrollIntoViewIfNeeded()
      for (const id of ['move-feed-worst-640', 'move-feed-worst-280']) {
        const box = await section.getByTestId(id).locator('[data-slot="move-feed"]').boundingBox()
        const rights = await section
          .getByTestId(id)
          .locator('.k-move-row')
          .evaluateAll((els) => Math.max(...els.map((el) => el.getBoundingClientRect().right)))
        expect(rights).toBeLessThanOrEqual(box.x + box.width + 0.5)
      }
      await expect(section.getByTestId('move-feed-worst-640').locator('[data-count="999"]')).toHaveCount(1)
      await expect(section.getByTestId('move-feed-worst-empty')).toContainText('No moves yet')
      return { ok: true }
    })
  },
}
