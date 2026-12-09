// SPDX-License-Identifier: MIT
// 功能地图 features/motion-preference.md：按下下沉 2px、三档切换、system 跟系统设置、Portal 浮层拿到同一档。
export default {
  title: 'MotionPreference：按下、三档、跟系统、浮层',
  page: 'motion-preference',
  async run({ page, section, step, expect }) {
    const demo = section.getByTestId('motion-preference-demo')
    const mode = (name) => section.locator('[aria-label="减少动态效果"]').getByRole('radio').or(section.locator('[aria-label="减少动态效果"] button')).filter({ hasText: name }).first()
    const readout = () => demo.locator('p').first().innerText()
    const button = demo.getByRole('button', { name: '默认', exact: true })
    const press = async () => {
      const box = await button.boundingBox()
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      await page.waitForTimeout(250)
      const style = await button.evaluate((el) => `${getComputedStyle(el).translate} | ${getComputedStyle(el).boxShadow}`)
      await page.mouse.up()
      await page.waitForTimeout(500)
      return style
    }
    await step('默认 full：按住「默认」下沉 2px、高光消失', async () => {
      const style = await press()
      expect(style).toBe('0px 2px | none')
      return { readout: await readout(), pressed: style }
    })
    await step('切到 reduce：读数 true，按住不沉、高光照样消失', async () => {
      await mode('reduce').click()
      await expect.poll(readout).toContain('true')
      const style = await press()
      expect(style).toMatch(/^(0px|none) \| none$/)
      return { readout: await readout(), pressed: style }
    })
    await step('reduce 下开弹层：Portal 到 body 的内容 --k-motion 为 0、弹簧 120ms', async () => {
      await demo.getByRole('button', { name: '开弹层' }).click()
      const pop = page.locator('[data-slot="popover-content"]')
      await expect(pop).toBeVisible()
      const vars = await pop.evaluate((el) => ({
        inDemo: Boolean(el.closest('[data-testid="motion-preference-demo"]')),
        motion: getComputedStyle(el).getPropertyValue('--k-motion').trim(),
        snappy: getComputedStyle(el).getPropertyValue('--dur-snappy').trim(),
      }))
      expect(vars).toEqual({ inDemo: false, motion: '0', snappy: '120ms' })
      await page.keyboard.press('Escape')
      return vars
    })
    await step('切到 system：系统要求减少时读数 true、不沉；系统不要求时读数 false、沉 2px', async () => {
      await mode('system').click()
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await expect.poll(readout).toContain('true')
      const reduced = await press()
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await expect.poll(readout).toContain('false')
      const full = await press()
      expect(reduced).toMatch(/^(0px|none) \| none$/)
      expect(full).toBe('0px 2px | none')
      return { reduced, full }
    })
  },
}
