// SPDX-License-Identifier: MIT
// #387 拓展 fx 第二批（A）的组件截图：在 prefers-reduced-motion: reduce 下截，动的件用 still 帧或静止态。
// 合并前 fx2a.css 还没进 ui.css，这里临时自己引；合并接线后删掉这一行。
import '../src/theme/fx2a.css'
import { beforeAll, describe, expect, test } from 'vite-plus/test'
import { cdp, page } from 'vite-plus/test/browser'
import { BookCardUsage } from '../gallery/usage/BookCardUsage.tsx'
import { DepthRingUsage } from '../gallery/usage/DepthRingUsage.tsx'
import { FluidGradientUsage } from '../gallery/usage/FluidGradientUsage.tsx'
import { ShockwaveRingUsage } from '../gallery/usage/ShockwaveRingUsage.tsx'
import { TargetLockUsage } from '../gallery/usage/TargetLockUsage.tsx'
import { BookCard } from '../src/motion/surface/book-card.tsx'
import { DepthRing } from '../src/motion/surface/depth-ring.tsx'
import { ShockwaveRing } from '../src/motion/effect/shockwave-ring.tsx'
import { TargetLock } from '../src/motion/effect/target-lock.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

beforeAll(async () => {
  await page.viewport(900, 700)
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  })
})

const settle = () => new Promise((r) => setTimeout(r, 400))

for (const theme of ['graphite', 'console'] as const) {
  const shot = async (name: string, node: React.ReactNode) => {
    await mount(
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 460, padding: 24 }}>{node}</div>,
      theme,
    )
    await settle()
    await settled()
    await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-${name}`)
  }
  describe(theme, () => {
    test('shockwave-ring', () =>
      shot(
        'shockwave-ring',
        <>
          <ShockwaveRingUsage />
          <ShockwaveRing rings={3} still={{ progress: 0.35 }} thickness={20}>
            <div style={{ height: 140 }} />
          </ShockwaveRing>
        </>,
      ))
    test('depth-ring', () =>
      shot(
        'depth-ring',
        <>
          <DepthRingUsage />
          <DepthRing aria-label="Still ring" cardHeight={72} cardWidth={110} still={{ position: 2.5 }}>
            {['A', 'B', 'C', 'D', 'E', 'F'].map((name) => (
              <div key={name} style={{ padding: 8 }}>
                {name}
              </div>
            ))}
          </DepthRing>
        </>,
      ))
    test('fluid-gradient', () => shot('fluid-gradient', <FluidGradientUsage />))
    test('book-card', () =>
      shot(
        'book-card',
        <div style={{ display: 'flex', gap: 24 }}>
          <BookCardUsage />
          <BookCard cover={<div style={{ padding: 16 }}>Notes</div>} label="Still" still={{ angle: 70 }}>
            <div style={{ padding: 16 }}>Inside</div>
          </BookCard>
        </div>,
      ))
    test('target-lock', () =>
      shot(
        'target-lock',
        <div style={{ display: 'flex', gap: 48, padding: 24, alignItems: 'center' }}>
          <TargetLockUsage />
          <TargetLock active tag="LOCKED">
            <div style={{ padding: '18px 24px', border: '1px solid var(--k-container-border)' }}>Locked</div>
          </TargetLock>
          <TargetLock still={{ frame: 9 }}>
            <div style={{ padding: '18px 24px', border: '1px solid var(--k-container-border)' }}>Scan</div>
          </TargetLock>
        </div>,
      ))
  })
}
