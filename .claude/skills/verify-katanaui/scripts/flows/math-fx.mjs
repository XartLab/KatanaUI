// SPDX-License-Identifier: MIT
// 功能地图 features/math-fx.md（#384）：段码变值只切差异段、几何标题逐笔进场、斜切转场盖满再换、两块画布背景暂停与减少动态效果时静止。
const go = async (page, id) => {
  await page.getByRole('navigation', { name: '文档目录' }).locator(`a.k-sidenav-link[href="#/${id}"]`).click()
  const section = page.locator(`[data-gallery="${id}"]`).first()
  await section.waitFor()
  return section
}
const litSets = (counter) =>
  counter.evaluate((root) =>
    [...root.querySelectorAll('path.k-seg')].map((p, i) => `${i}:${p.dataset.segment}:${p.hasAttribute('data-lit') ? 1 : 0}`),
  )
const canvasHash = (canvas) =>
  canvas.evaluate((c) => {
    const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let h = 0
    for (let i = 0; i < data.length; i += 97) h = (h * 31 + data[i]) | 0
    return { w: c.width, h: c.height, css: [c.clientWidth, c.clientHeight], dpr: devicePixelRatio, hash: h }
  })

export default {
  title: '数学质感 fx：段码差异段、几何标题进场、斜切转场、画布背景静止',
  page: 'segment-counter',
  async run({ page, section, step, expect, aria }) {
    const counters = section.locator('[data-slot="segment-counter"]')
    const cut = counters.nth(0)
    const sequential = counters.nth(1)
    const reduced = counters.nth(3)
    await step('点「8 ↔ 9」到 8，再点到 9：cut 只有 e 一段灭掉，sequential 只给这一段排步，减少动态效果的那个不排步', async () => {
      const toggle = section.getByRole('button', { name: /8 ↔ 9/ })
      await toggle.click()
      await expect(cut.locator('.sr-only')).toHaveText('8')
      const before = await litSets(cut)
      await toggle.click()
      await expect(cut.locator('.sr-only')).toHaveText('9')
      const after = await litSets(cut)
      const changed = after.filter((x, i) => x !== before[i])
      expect(changed.map((x) => x.split(':').slice(1).join(':'))).toEqual(['e:0'])
      const steps = await sequential.locator('path[data-step]').evaluateAll((ps) => ps.map((p) => p.dataset.segment))
      expect(steps).toEqual(['e'])
      expect(await reduced.locator('path[data-step]').count()).toBe(0)
      await aria(section, 'segment-counter.aria.yml')
      return { changed, sequentialSteps: steps }
    })

    const title = await go(page, 'geometric-title')
    await step('几何标题：role=img 读原文；点「重播」后逐笔硬切，最后全部不透明；减少动态效果那行没有进场', async () => {
      const first = title.getByRole('img', { name: 'NEW REGION' })
      await expect(first).toBeVisible()
      await title.getByRole('button', { name: '重播' }).click()
      const units = await first.locator('.k-cut-in').count()
      expect(units).toBeGreaterThan(10)
      await page.waitForTimeout(units * 30 + 400)
      const opacities = await first.locator('path').evaluateAll((ps) => [...new Set(ps.map((p) => getComputedStyle(p).opacity))])
      expect(opacities).toEqual(['1'])
      const still = title.getByRole('img', { name: 'ARCHIVE 2026' })
      expect(await still.locator('.k-cut-in').count()).toBe(0)
      return { units, opacities }
    })

    const wipe = await go(page, 'slash-wipe')
    await step('斜切转场：点「下一章」，先盖入（有斜带）再让开，内容换成 CHAPTER 02；减少动态效果那块直接换、不画斜带', async () => {
      const box = wipe.locator('[data-slot="slash-wipe"]').first()
      await wipe.getByRole('button', { name: '下一章' }).click()
      await expect(box).toHaveAttribute('data-transitioning', 'in')
      const bands = await box.locator('polygon').count()
      await expect(box.getByText('CHAPTER 02')).toBeVisible({ timeout: 3000 })
      await expect(box).not.toHaveAttribute('data-transitioning', /.+/, { timeout: 3000 })
      const instant = wipe.locator('[data-slot="slash-wipe"]').nth(2)
      await expect(instant.getByText('CHAPTER 02')).toBeVisible()
      expect(await instant.locator('polygon').count()).toBe(0)
      return { bands }
    })

    for (const id of ['contour-field', 'chart-ground']) {
      const scene = await go(page, id)
      await step(`${id}：画布像素 = CSS 尺寸 × DPR；暂停与减少动态效果的画布 600ms 内不变`, async () => {
        const canvases = scene.locator('canvas')
        const n = await canvases.count()
        const a = []
        for (let i = 0; i < n; i += 1) a.push(await canvasHash(canvases.nth(i)))
        await page.waitForTimeout(600)
        const b = []
        for (let i = 0; i < n; i += 1) b.push(await canvasHash(canvases.nth(i)))
        for (const c of a) {
          expect(c.w).toBe(Math.round(c.css[0] * Math.min(c.dpr, 2)))
          expect(c.h).toBe(Math.round(c.css[1] * Math.min(c.dpr, 2)))
        }
        // 第 3、4 块是 paused 与减少动态效果。
        expect(b[n - 1].hash).toBe(a[n - 1].hash)
        expect(b[n - 2].hash).toBe(a[n - 2].hash)
        return { canvases: n, sizes: a.map((c) => `${c.w}×${c.h}`) }
      })
    }
  },
}
