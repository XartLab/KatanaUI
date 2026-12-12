// SPDX-License-Identifier: MIT
// 功能地图 features/tabs.md：点页签换内容、底块跟过去、禁用页签点不动、方向键切换；
// 连续性（#332）：线型底线是同一条线滑过去、内容按方向滑进来、方向键切换不播。
export default {
  title: 'Tabs 页签：点选、键盘、禁用、底线滑动与内容方向',
  page: 'tabs',
  async run({ page, section, step, expect, aria }) {
    // 页上不止一组页签（还有「日线 / 周线」那组）：只看第一组。
    const list = section.getByRole('tablist').first()
    const tab = (name) => list.getByRole('tab', { name, exact: true })
    const pill = list.locator('[data-slot="tabs-pill"]')
    const pillX = async () => Math.round((await pill.boundingBox()).x)
    const selected = async () => (await list.getByRole('tab', { selected: true }).innerText()).trim()
    const names = async () => (await list.getByRole('tab').allInnerTexts()).map((t) => t.trim())

    await step('打开 tabs 页：默认选中「涨幅榜」，底块在它下面', async () => {
      await expect(tab('涨幅榜')).toHaveAttribute('aria-selected', 'true')
      const x = Math.round((await tab('涨幅榜').boundingBox()).x)
      await expect.poll(pillX).toBe(x)
      await aria(list, 'tabs-default.aria.yml')
      return { tabs: await names(), selected: await selected(), tabX: x, pillX: await pillX() }
    })
    await step('点「换手榜」：内容换成换手榜的，底块滑过去', async () => {
      await tab('换手榜').click()
      await expect(tab('换手榜')).toHaveAttribute('aria-selected', 'true')
      await expect(section.getByText('换手榜的内容')).toBeVisible()
      await expect(section.getByText('涨幅榜的内容')).toHaveCount(0)
      const x = Math.round((await tab('换手榜').boundingBox()).x)
      await expect.poll(pillX).toBe(x)
      return { selected: await selected(), tabX: x, pillX: await pillX() }
    })
    await step('焦点在「换手榜」上按 ←：焦点与选中一起移到「成交额榜」，内容跟着换', async () => {
      await page.keyboard.press('ArrowLeft')
      await expect(tab('成交额榜')).toBeFocused()
      await expect(tab('成交额榜')).toHaveAttribute('aria-selected', 'true')
      await expect(section.getByText('换手榜的内容')).toHaveCount(0)
      return {
        selected: await selected(),
        focus: await page.evaluate(() => document.activeElement?.textContent?.trim()),
      }
    })
    await step('「已禁用」页签：禁用，点不动', async () => {
      await expect(tab('已禁用')).toBeDisabled()
      const before = await selected()
      await tab('已禁用').click({ force: true })
      expect(await selected()).toBe(before)
      return { disabled: await tab('已禁用').isDisabled(), selected: await selected() }
    })

    // 线型那组（日线 / 周线）：底线是一条量出来跟着滑的 tabs-line，不是每个页签各画一道。
    const line = section.getByRole('tablist', { name: '周期（下划线）' })
    const lineTab = (name) => line.getByRole('tab', { name, exact: true })
    const bar = line.locator('[data-slot="tabs-line"]')
    const barX = async () => Math.round((await bar.boundingBox()).x)
    const activePanel = () => line.locator('xpath=ancestor::*[@data-slot="tabs"][1]').locator('[data-slot="tabs-content"][data-state="active"]')
    await step('线型组：只有一条底线，在「日线」下面', async () => {
      await expect(bar).toHaveCount(1)
      const x = Math.round((await lineTab('日线').boundingBox()).x)
      await expect.poll(barX).toBe(x)
      return { bars: await bar.count(), tabX: x, barX: await barX() }
    })
    await step('点「周线」：底线滑过去（中途读得到两者之间的位置），新内容从右边 8px 滑进来', async () => {
      const from = await barX()
      const to = Math.round((await lineTab('周线').boundingBox()).x)
      await lineTab('周线').click()
      // 底线的过渡正在走：停在 40% 读一次位置。
      const mid = await bar.evaluate((el) => {
        const t = el.getAnimations()[0]
        if (!t) return null
        t.pause()
        t.currentTime = Number(t.effect.getComputedTiming().duration) * 0.4
        const x = Math.round(el.getBoundingClientRect().x)
        t.finish()
        return x
      })
      const panel = activePanel()
      const motion = await panel.evaluate((el) => ({
        name: getComputedStyle(el).animationName,
        dx: getComputedStyle(el).getPropertyValue('--k-tab-x').trim(),
      }))
      await expect.poll(barX).toBe(to)
      expect(mid).not.toBeNull()
      expect(mid).toBeGreaterThan(from)
      expect(mid).toBeLessThan(to)
      expect(motion).toEqual({ name: 'kc-tab-in', dx: '8px' })
      return { from, mid, to, content: motion }
    })
    await step('焦点在「周线」上按 ←：回到「日线」，内容不播入场（键盘即时）', async () => {
      await lineTab('周线').focus()
      await page.keyboard.press('ArrowLeft')
      await expect(lineTab('日线')).toHaveAttribute('aria-selected', 'true')
      const name = await activePanel().evaluate((el) => getComputedStyle(el).animationName)
      expect(name).toBe('none')
      return { selected: '日线', animation: name, instant: await line.locator('xpath=ancestor::*[@data-slot="tabs"][1]').getAttribute('data-instant') }
    })
  },
}
