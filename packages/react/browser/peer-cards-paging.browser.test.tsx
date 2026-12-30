// SPDX-License-Identifier: MIT
// 同业卡连点翻页：上一次还没滚完就再点，要从上次要去的位置接着算，几下就到头。
// 只有开着平滑滚动的机器（CI 就是）才抓得住：系统关了滚动动画时滚动是瞬间的。
import { afterEach, beforeEach, expect, test } from 'vite-plus/test'
import { PeerCards } from '../src/quotes/peer-cards.tsx'
import { mount } from './render.tsx'

// 量的是默认的完整动效（平滑滚动）；render.tsx 在根上写了 system，先删、测完还原。
beforeEach(() => {
  delete document.documentElement.dataset.motion
})
afterEach(() => {
  document.documentElement.dataset.motion = 'system'
})

test('连点下一页，每下都算数，滚得到头', async () => {
  const items = Array.from({ length: 16 }, (_, i) => ({
    id: `s${i}`,
    symbol: `S${i}`,
    name: `示例 ${i}`,
    last: 10 + i,
    changePct: 1,
  }))
  await mount(
    <div style={{ width: 480 }}>
      <PeerCards
        items={items}
        labels={{ list: '同业', prev: '上一页', next: '下一页', compare: '对比', add: () => '加' }}
      />
    </div>,
  )
  const rail = document.querySelector<HTMLElement>('.k-peers-rail')!
  const next = document.querySelector<HTMLButtonElement>('[data-slot="peer-next"]')!
  await expect.poll(() => next.disabled).toBe(false)
  const max = rail.scrollWidth - rail.clientWidth
  const clicks = Math.ceil(max / (rail.clientWidth * 0.8))
  expect(clicks).toBeGreaterThan(2)
  for (let i = 0; i < clicks; i++) {
    next.click()
    await new Promise((resolve) => setTimeout(resolve, 30))
  }
  await expect.poll(() => rail.scrollLeft, { timeout: 3000 }).toBeGreaterThanOrEqual(max - 1)
  await expect.poll(() => next.disabled).toBe(true)
})
