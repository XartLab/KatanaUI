// SPDX-License-Identifier: MIT
// 功能地图 features/theme-restyle.md（#460）：页头换主题，颜色在换的那一帧就落定、两帧后撤掉标记过渡恢复、关键帧动画照常转。
// 换主题走页头的「主题」下拉（用户路径）；页里只装一个只读的记录器，在 data-theme 变的那一刻和之后几帧读计算样式。
export default {
  title: '换主题不闪：颜色立即落定、过渡恢复、关键帧动画不受影响',
  page: 'status-icon',
  async run({ page, section, step, expect }) {
    const themeSelect = page.getByRole('combobox', { name: '主题' })
    const button = section.locator('[data-slot="button"]').first()
    await button.evaluate((el) => el.setAttribute('data-restyle-probe', ''))

    /** 装记录器：data-theme 变的那一刻（MutationObserver 回调里，同一帧）读一次，下一帧、两帧后、400ms 后各读一次。 */
    const arm = () =>
      page.evaluate(() => {
        const root = document.documentElement
        const probe = document.querySelector('[data-restyle-probe]')
        const spins = () => document.getAnimations().filter((a) => a.animationName === 'k-status-spin')
        const read = () => ({
          restyling: root.hasAttribute('data-k-restyling'),
          bg: getComputedStyle(probe).backgroundColor,
          color: getComputedStyle(probe).color,
          transition: getComputedStyle(probe).transitionDuration,
          spins: spins().length,
          spinRunning: spins().every((a) => a.playState === 'running'),
          spinTime: Math.round(Number(spins()[0]?.currentTime ?? -1)),
        })
        const before = read()
        window.__restyle = new Promise((done) => {
          const out = { before }
          const observer = new MutationObserver(() => {
            observer.disconnect()
            out.theme = root.dataset.theme
            out.atSwitch = read()
            requestAnimationFrame(() => {
              out.nextFrame = read()
              requestAnimationFrame(() =>
                requestAnimationFrame(() => {
                  out.afterTwoFrames = read()
                  setTimeout(() => {
                    out.settled = read()
                    done(out)
                  }, 400)
                }),
              )
            })
          })
          observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
        })
        return before
      })
    const pick = async (name) => {
      await arm()
      await themeSelect.click()
      await page.getByRole('option', { name, exact: true }).click()
      return page.evaluate(() => window.__restyle)
    }
    const check = (r) => {
      // 颜色在换的那一帧就是最终值，不是旧色渐变过去
      expect(r.atSwitch.restyling).toBe(true)
      expect(r.atSwitch.transition).toMatch(/^0s(, 0s)*$/)
      expect(r.atSwitch.bg).toBe(r.settled.bg)
      expect(r.atSwitch.color).toBe(r.settled.color)
      expect(r.nextFrame.bg).toBe(r.settled.bg)
      expect(r.settled.color).not.toBe(r.before.color)
      expect(r.nextFrame.color).toBe(r.settled.color)
      // 两帧后撤标记，过渡时长回到原值
      expect(r.settled.restyling).toBe(false)
      expect(r.settled.transition).toBe(r.before.transition)
      expect(r.settled.transition).not.toMatch(/^0s(, 0s)*$/)
      // 关键帧动画：数量不变、一直在转、时间在往前走
      expect(r.atSwitch.spins).toBe(r.before.spins)
      expect(r.settled.spins).toBe(r.before.spins)
      expect(r.before.spins).toBeGreaterThan(0)
      expect(r.atSwitch.spinRunning && r.settled.spinRunning).toBe(true)
      expect(r.settled.spinTime).toBeGreaterThan(r.atSwitch.spinTime)
    }

    await step('打开 status-icon 页：Graphite，按钮带 120ms 颜色过渡，三个转圈图标在转', async () => {
      await expect(themeSelect).toContainText('Graphite')
      const now = await page.evaluate(() => ({
        theme: document.documentElement.dataset.theme,
        restyling: document.documentElement.hasAttribute('data-k-restyling'),
        transition: getComputedStyle(document.querySelector('[data-restyle-probe]')).transitionDuration,
        spins: document.getAnimations().filter((a) => a.animationName === 'k-status-spin').length,
      }))
      expect(now.restyling).toBe(false)
      expect(now.spins).toBeGreaterThan(0)
      return now
    })
    await step('页头「主题」选 Console：换的那一帧按钮就是新颜色，两帧后标记撤掉、过渡回到原值，转圈不停', async () => {
      const r = await pick('Console')
      expect(r.theme).toBe('console')
      check(r)
      return r
    })
    await step('再选回 Graphite：同样立即落定、过渡恢复、转圈不停', async () => {
      const r = await pick('Graphite')
      expect(r.theme).toBe('graphite')
      check(r)
      return r
    })
    await step('换完以后悬停按钮：背景色走 120ms 过渡（过渡确实恢复了，不是一直被关着）', async () => {
      await page.mouse.move(0, 0)
      await page.waitForTimeout(300)
      await button.hover()
      const seen = await button.evaluate((el) =>
        el
          .getAnimations()
          .filter((a) => a.transitionProperty)
          .map((a) => `${a.transitionProperty} ${a.effect.getTiming().duration}ms`),
      )
      expect(seen.some((s) => s.startsWith('background-color'))).toBe(true)
      return { transitions: seen }
    })
  },
}
