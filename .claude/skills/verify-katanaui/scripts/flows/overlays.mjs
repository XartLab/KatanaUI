// SPDX-License-Identifier: MIT
// 功能地图 features/overlays.md：弹层（Popover）与对话框（Dialog）的开、关、Esc，焦点回到触发处；
// 外加「滚动即关」：页面或装着锚点的容器一滚就关，浮层自己里面滚、侧栏滚不关（#125）；
// 连续性（#332）：弹层朝向触发器、触发器开着时按住、菜单退场真的播、图标按钮展开成菜单（morph）、抽屉开着时舞台后退。
export default {
  title: '弹出层：Popover 与 Dialog 的开关、Esc、滚动即关与连续性',
  page: 'popover',
  async run({ page, section, step, expect, aria }) {
    const focused = () =>
      page.evaluate(() => {
        const el = document.activeElement
        return el ? `${el.tagName.toLowerCase()}「${(el.textContent ?? '').trim().slice(0, 20)}」` : null
      })
    const trigger = section.getByRole('button', { name: '弹层', exact: true })
    const popover = page.locator('[data-slot="popover-content"]')

    await step('点「弹层」：弹层打开，标题「取数口径」；位移起点朝向触发器，触发器停在按下档', async () => {
      const rest = await trigger.evaluate((el) => getComputedStyle(el).backgroundColor)
      await trigger.click()
      await expect(popover).toBeVisible()
      await expect(popover).toContainText('取数口径')
      await expect(trigger).toHaveAttribute('aria-expanded', 'true')
      await aria(popover, 'popover-open.aria.yml')
      // 开在下方从上面落下（--k-pop-y 负），开在上方从下面升起（正）。
      const side = await popover.evaluate((el) => ({
        side: el.dataset.side,
        popY: getComputedStyle(el).getPropertyValue('--k-pop-y').trim(),
      }))
      expect(side.popY).toBe(side.side === 'top' ? '4px' : side.side === 'bottom' ? '-4px' : '0px')
      const want = await page.evaluate(() => {
        const probe = document.createElement('div')
        probe.style.background = 'var(--k-actionable-background-active)'
        document.body.append(probe)
        const color = getComputedStyle(probe).backgroundColor
        probe.remove()
        return color
      })
      // 底色有 150ms 的颜色过渡：等它停下再比。
      const bg = () => trigger.evaluate((el) => getComputedStyle(el).backgroundColor)
      await expect.poll(bg).toBe(want)
      const held = { now: await bg(), want }
      expect(held.now).not.toBe(rest)
      return { expanded: await trigger.getAttribute('aria-expanded'), focus: await focused(), ...side, held: held.now, rest }
    })
    await step('按 Esc：弹层收起，焦点回到「弹层」钮', async () => {
      await page.keyboard.press('Escape')
      await expect(popover).toHaveCount(0)
      await expect(trigger).toBeFocused()
      return {
        popovers: await popover.count(),
        expanded: await trigger.getAttribute('aria-expanded'),
        focus: await focused(),
      }
    })
    await step('焦点在钮上按 Enter：键盘也能打开', async () => {
      await page.keyboard.press('Enter')
      await expect(popover).toBeVisible()
      return { popovers: await popover.count() }
    })
    await step('点弹层外的空白（触发钮右边 300px）：弹层收起', async () => {
      const box = await trigger.boundingBox()
      await page.mouse.click(box.x + box.width + 300, box.y + box.height / 2)
      await expect(popover).toHaveCount(0)
      return { popovers: await popover.count() }
    })

    // 同一个功能的第二个入口：对话框。单页应用里换页，点左侧目录，不重载。
    const nav = page.getByRole('navigation', { name: '文档目录' }).locator('a.k-sidenav-link[href="#/dialog"]')
    const dialogArea = page.locator('[data-gallery="dialog"]').first()
    const opener = dialogArea.getByRole('button', { name: '对话框', exact: true })
    const dialog = page.getByRole('dialog', { name: '恢复默认布局' })

    await step('目录里点 Dialog，点「对话框」：模态框「恢复默认布局」打开', async () => {
      await nav.click()
      await dialogArea.waitFor()
      await opener.click()
      await expect(dialog).toBeVisible()
      await aria(dialog, 'dialog-open.aria.yml')
      return { dialogs: await page.getByRole('dialog').count(), focus: await focused() }
    })
    await step('按 Esc：对话框关上，焦点回到「对话框」钮', async () => {
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
      await expect(opener).toBeFocused()
      return { dialogs: await page.getByRole('dialog').count(), focus: await focused() }
    })
    await step('再开，点「取消」：同样关上', async () => {
      await opener.click()
      await expect(dialog).toBeVisible()
      await dialog.getByRole('button', { name: '取消' }).click()
      await expect(page.getByRole('dialog')).toHaveCount(0)
      return { dialogs: await page.getByRole('dialog').count(), focus: await focused() }
    })

    // 连续性（#332）：菜单退场、morph、抽屉开着时舞台后退。
    const go = async (id) => {
      await page.getByRole('navigation', { name: '文档目录' }).locator(`a.k-sidenav-link[href="#/${id}"]`).click()
      await page.locator(`[data-gallery="${id}"]`).first().waitFor()
    }
    const menuArea = page.locator('[data-gallery="dropdown-menu"]').first()
    const menu = page.locator('[role="menu"]')
    await step('目录换到 DropdownMenu，点「菜单」再按 Esc：菜单留在页上放完 kc-pop-out 才消失', async () => {
      await go('dropdown-menu')
      await menuArea.getByRole('button', { name: '菜单', exact: true }).click()
      await expect(menu).toBeVisible()
      await page.waitForTimeout(400)
      await page.keyboard.press('Escape')
      const leaving = await page.evaluate(() => {
        const el = document.querySelector('[role="menu"]')
        return el ? { state: el.getAttribute('data-state'), animation: getComputedStyle(el).animationName } : null
      })
      expect(leaving).toEqual({ state: 'closed', animation: 'kc-pop-out' })
      await expect(menu).toHaveCount(0)
      return { leaving }
    })
    const more = menuArea.locator('[aria-label="更多操作"]')
    await step('点「更多操作」图标钮：菜单从钮本身长出来、盖住它（钮让位），第一帧是钮的大小', async () => {
      const at = await more.boundingBox()
      await more.click()
      await expect(menu).toBeVisible()
      const first = await menu.evaluate((el) => {
        for (const a of el.getAnimations()) {
          a.pause()
          a.currentTime = 0
        }
        const r = el.getBoundingClientRect()
        for (const a of el.getAnimations()) a.finish()
        return { w: Math.round(r.width), h: Math.round(r.height) }
      })
      const rest = await menu.boundingBox()
      expect(Math.abs(first.w - at.width)).toBeLessThan(2)
      expect(Math.abs(first.h - at.height)).toBeLessThan(2)
      expect(Math.abs(rest.x - at.x)).toBeLessThan(2)
      expect(Math.abs(rest.y - at.y)).toBeLessThan(2)
      const source = await more.evaluate((el) => ({ attr: el.hasAttribute('data-morph-source'), opacity: getComputedStyle(el).opacity }))
      expect(source).toEqual({ attr: true, opacity: '0' })
      return { trigger: { w: at.width, h: at.height }, firstFrame: first, menuAt: { x: rest.x, y: rest.y }, source }
    })
    await step('按 Esc：菜单缩回钮（kc-morph-out），放完钮回来', async () => {
      await page.keyboard.press('Escape')
      const animation = await page.evaluate(() => {
        const el = document.querySelector('[role="menu"]')
        return el ? getComputedStyle(el).animationName : null
      })
      expect(animation).toBe('kc-morph-out')
      await expect(menu).toHaveCount(0)
      const source = await more.evaluate((el) => ({ attr: el.hasAttribute('data-morph-source'), opacity: getComputedStyle(el).opacity }))
      expect(source).toEqual({ attr: false, opacity: '1' })
      return { animation, source }
    })
    const stageScale = () => page.locator('[data-overlay-stage]').first().evaluate((el) => getComputedStyle(el).scale)
    await step('目录换到 Sheet，开右侧抽屉：整站舞台退到 0.985', async () => {
      await go('sheet')
      await page.locator('[data-gallery="sheet"]').first().getByRole('button', { name: '右侧抽屉' }).click()
      await expect(page.locator('[data-slot="sheet-content"]')).toBeVisible()
      await expect.poll(stageScale).toBe('0.985')
      return { scale: await stageScale() }
    })
    await step('按 Esc：抽屉退场，舞台同时回到 1', async () => {
      await page.keyboard.press('Escape')
      await expect(page.locator('[data-slot="sheet-content"]')).toHaveCount(0)
      await expect.poll(stageScale).toMatch(/^(none|1)$/)
      return { scale: await stageScale() }
    })

    // 滚动即关（#125）：新闻流上的「添加过滤」是一处真的非模态浮层，锚点在长页面里，滚一下就该关。
    // 开浮层一律用 DOM 点击：Playwright 的 click 在目标被顶栏挡住时会自己再滚一次页面，那一下滚动本身就会关浮层。
    const openFacet = () =>
      page.evaluate(() => {
        const add = document.querySelector('[data-slot="news-facet-add"]')
        if (!add) return false
        add.scrollIntoView({ block: 'center' })
        add.click()
        return true
      })
    const openPop = page.locator('[data-slot="popover-content"][data-state="open"]')
    await step('换到 NewsFeed，DOM 点开「添加过滤」：浮层开着', async () => {
      await page.getByRole('navigation', { name: '文档目录' }).locator('a.k-sidenav-link[href="#/news-feed"]').click()
      await page.locator('[data-gallery="news-feed"]').first().waitFor()
      expect(await openFacet()).toBe(true)
      await expect(openPop).toHaveCount(1)
      return { popovers: await openPop.count() }
    })
    // 1100×1500 下侧栏与新闻列表都没长过一屏、滚不动；压到 1100×800 才有真的滚动容器（见 features/overlays.md）。
    await step('压到 1100×800：侧栏高过一屏，滚它不关浮层', async () => {
      await page.setViewportSize({ width: 1100, height: 800 })
      const side = page.locator('.k-sidenav-scroll')
      const before = await side.evaluate((el) => el.scrollTop)
      await side.evaluate((el) => el.scrollTop += 200)
      await page.waitForTimeout(200)
      const after = await side.evaluate((el) => el.scrollTop)
      expect(after).toBeGreaterThan(before)
      await expect(openPop).toHaveCount(1)
      return { sideScrollTop: { before, after }, popovers: await openPop.count() }
    })
    await step('页面滚一下：浮层关掉，不跟着锚点滚出屏幕', async () => {
      const before = await page.evaluate(() => window.scrollY)
      // 滚轮要落在没有自己滚动条的地方：移到正文右侧的空白处（左边 420 是面板，再往右是 .gal-main 的底色）。
      await page.mouse.move(900, 600)
      await page.mouse.wheel(0, 600)
      await expect(openPop).toHaveCount(0)
      const after = await page.evaluate(() => window.scrollY)
      expect(after).toBeGreaterThan(before)
      return { scrollY: { before, after } }
    })
    await step('滚过以后再开：浮层在，不会刚开就被上一次滚动关掉', async () => {
      expect(await openFacet()).toBe(true)
      await expect(openPop).toHaveCount(1)
      await page.waitForTimeout(300)
      await expect(openPop).toHaveCount(1)
      await page.keyboard.press('Escape')
      await expect(openPop).toHaveCount(0)
      return { popovers: await openPop.count() }
    })
  },
}