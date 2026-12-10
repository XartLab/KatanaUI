// SPDX-License-Identifier: MIT
// 功能地图 features/holo-depth.md：HoloDepth 画出来、指针视差按深度、移出收回、数据走一步、空态。
export default {
  title: 'HoloDepth 全息盘口深度：视差、收回、数据更新、空态',
  page: 'holo-depth',
  async run({ page, section, step, expect }) {
    const holo = section.locator('[data-slot="holo-depth"]').first()
    const huds = () =>
      holo.evaluate((root) => {
        const at = root.getBoundingClientRect()
        return [...root.querySelectorAll('[data-slot="holo-depth-hud"]')].map((el) => {
          const r = el.getBoundingClientRect()
          return { depth: el.dataset.depth, x: r.left - at.left, y: r.top - at.top }
        })
      })
    const lastText = () => holo.locator('text.hd-call').first().textContent()

    let before
    await step('打开页：第一个例子有 4 张 HUD 卡，读屏名是 HOLO · DEPTH', async () => {
      await expect(holo).toHaveAttribute('aria-label', 'HOLO · DEPTH')
      await expect(holo.locator('[data-slot="holo-depth-hud"]')).toHaveCount(4)
      await expect(holo.getByText('BOOK · 600519.XSHG')).toBeVisible()
      before = await huds()
      return { huds: before, last: await lastText() }
    })
    await step('鼠标移到右下：卡往左上平移，位移按深度递增，近层 ≤ 18px', async () => {
      const box = await holo.boundingBox()
      await page.mouse.move(box.x + box.width * 0.95, box.y + box.height * 0.95)
      await page.waitForTimeout(1500)
      const after = await huds()
      const shift = after.map((h, i) => ({ depth: h.depth, dx: h.x - before[i].x, dy: h.y - before[i].y }))
      const dx = (d) => Math.abs(shift.find((s) => s.depth === d).dx)
      for (const s of shift) expect(s.dx).toBeLessThan(0)
      expect(dx('far')).toBeLessThan(dx('mid'))
      expect(dx('mid')).toBeLessThan(dx('near'))
      expect(dx('near')).toBeLessThanOrEqual(18.5)
      return { shift }
    })
    await step('鼠标移出：卡回到原位', async () => {
      await page.mouse.move(0, 0)
      await page.waitForTimeout(1800)
      const after = await huds()
      after.forEach((h, i) => {
        expect(Math.abs(h.x - before[i].x)).toBeLessThan(0.5)
        expect(Math.abs(h.y - before[i].y)).toBeLessThan(0.5)
      })
      return { huds: after }
    })
    await step('数据走一步：LAST 换了，快照数仍是 46', async () => {
      const was = await lastText()
      await page.evaluate(() => window.__liveStep?.())
      await expect.poll(lastText).not.toBe(was)
      await expect(holo.getByText('46', { exact: true })).toBeVisible()
      return { was, now: await lastText() }
    })
    await step('最坏情况的三个空态：都有说明、没有 HUD 卡', async () => {
      const empties = section.locator('[data-slot="holo-depth"][data-empty]')
      await expect(empties).toHaveCount(3)
      for (const reason of ['empty', 'single', 'no-levels'])
        await expect(section.locator(`[data-slot="holo-depth"][data-empty="${reason}"] [data-slot="holo-depth-empty"]`)).toBeVisible()
      await expect(empties.locator('[data-slot="holo-depth-hud"]')).toHaveCount(0)
      return { reasons: await empties.evaluateAll((els) => els.map((el) => el.dataset.empty)) }
    })
  },
}
