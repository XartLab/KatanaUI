// SPDX-License-Identifier: MIT
// #391 第三批 fx（A）：组件截图（测试名 = 文件名）与浏览器里的几何不变量。
import { beforeAll, describe, expect, test } from 'vite-plus/test'
import { cdp, page } from 'vite-plus/test/browser'
import type { CSSProperties, ReactNode } from 'react'
import { ContinuousCornersUsage } from '../gallery/usage/ContinuousCornersUsage.tsx'
import { LiquidGlassUsage } from '../gallery/usage/LiquidGlassUsage.tsx'
import { ContinuousCorners } from '../src/motion/surface/continuous-corners.tsx'
import { LiquidGlass } from '../src/motion/surface/liquid-glass.tsx'
import { defaultBezel, displacementScale, minTintAlpha, type Rgb } from '../src/lib/liquid-glass-model.ts'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const settle = () => new Promise((r) => setTimeout(r, 300))
const emulate = (value: 'reduce' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
const STRIPES: CSSProperties = {
  padding: 24,
  background:
    'repeating-linear-gradient(90deg, var(--k-content-primary-foreground) 0 2px, transparent 2px 14px), repeating-linear-gradient(0deg, var(--k-content-secondary-foreground) 0 2px, var(--k-surface-sunken-background) 2px 14px)',
}
const tile = { width: 120, height: 120 }
const slots = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)]
const lensOn = (el: HTMLElement) => expect.poll(() => el.dataset.lens, { timeout: 5000 }).toBe('on')

function rgbOf(color: string): Rgb {
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r! / 255, g! / 255, b! / 255]
}

describe('fx3a 截图', () => {
  beforeAll(async () => {
    await page.viewport(900, 700)
    await emulate('reduce')
  })
  for (const theme of ['graphite', 'console'] as const) {
    const shot = async (name: string, node: ReactNode, wait?: () => Promise<unknown>) => {
      await mount(<div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 520 }}>{node}</div>, theme)
      await settle()
      await wait?.()
      await settled()
      await page.screenshot({ element: page.getByTestId('frame'), path: `../.vitest/fx3a/${theme}-${name}.png` })
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-${name}`)
    }
    describe(theme, () => {
      test('continuous-corners', () =>
        shot(
          'continuous-corners',
          <>
            <ContinuousCornersUsage />
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              {[2, 2 ** 1.25, 4].map((n) => (
                <ContinuousCorners key={n} n={n} radius={36} stroke={1} style={{ width: 96, height: 96 }} />
              ))}
              <ContinuousCorners n={4} radius={36} render="path" stroke={2} style={{ width: 96, height: 96 }} />
              <ContinuousCorners radius={40} render="path" stroke={1} style={{ width: 8, height: 8 }} />
            </div>
            <ContinuousCorners padding={16} radius={8} stroke={1} style={{ width: 200 }}>
              <ContinuousCorners stroke={1} style={{ padding: 8 }}>
                R &lt; p → 0
              </ContinuousCorners>
            </ContinuousCorners>
          </>,
        ))
      test('liquid-glass', () =>
        shot(
          'liquid-glass',
          <>
            <LiquidGlassUsage />
            <div style={{ ...STRIPES, display: 'flex', gap: 12, alignItems: 'center' }}>
              <LiquidGlass legibility={0} style={{ width: 120, height: 90 }} />
              <LiquidGlass lens="off" style={{ width: 140 }}>
                lens off
              </LiquidGlass>
              <LiquidGlass padding={0} radius={8} style={{ width: 24, height: 24 }} />
            </div>
          </>,
          () => Promise.all(slots('liquid-glass').slice(0, 2).map(lensOn)),
        ))
    })
  }
})

describe('ContinuousCorners（真实浏览器）', () => {
  test('原生模式：corner-shape = superellipse(log2 n)', async () => {
    await mount(<ContinuousCorners radius={40} style={tile} />)
    const el = slots('continuous-corners')[0]!
    expect(el.dataset.mode).toBe('native')
    const shape = getComputedStyle(el).getPropertyValue('corner-shape')
    expect(shape.startsWith('superellipse(')).toBe(true)
    expect(Number.parseFloat(shape.slice('superellipse('.length))).toBeCloseTo(1.25, 6)
  })

  test('命中区域跟着超椭圆走：对角线上 (9, 9) 在 n = 4 里、在 n = 2 外（原生与裁剪一致），角尖都在外', async () => {
    await mount(
      <div style={{ display: 'flex', gap: 20 }}>
        {(['auto', 'path'] as const).flatMap((render) =>
          [2, 4].map((n) => (
            <ContinuousCorners data-n={n} key={`${render}${n}`} n={n} radius={40} render={render} style={tile} />
          )),
        )}
      </div>,
    )
    await settle()
    for (const el of slots('continuous-corners')) {
      const r = el.getBoundingClientRect()
      const hit = (x: number, y: number) => document.elementFromPoint(r.left + x, r.top + y) === el
      expect(hit(60, 60)).toBe(true)
      expect(hit(1, 1)).toBe(false)
      expect(hit(9, 9)).toBe(el.dataset.n === '4')
      expect(hit(120 - 9, 120 - 9)).toBe(el.dataset.n === '4')
      if (el.dataset.mode === 'path') expect(getComputedStyle(el).clipPath.startsWith('path(')).toBe(true)
    }
  })

  test('描边路径缩进半个线宽：包围盒 = 盒子每边各缩 sw/2', async () => {
    await mount(<ContinuousCorners radius={30} stroke={4} style={{ width: 160, height: 100 }} />)
    await settle()
    const path = document.querySelector<SVGPathElement>('.k-cc-stroke path')!
    const box = path.getBBox()
    expect(box.x).toBeCloseTo(2, 3)
    expect(box.y).toBeCloseTo(2, 3)
    expect(box.width).toBeCloseTo(156, 3)
    expect(box.height).toBeCloseTo(96, 3)
  })

  test('嵌套：内层圆角 = max(0, R − p)', async () => {
    await mount(
      <>
        <ContinuousCorners padding={12} radius={32}>
          <ContinuousCorners padding={8}>
            <ContinuousCorners>c</ContinuousCorners>
          </ContinuousCorners>
        </ContinuousCorners>
        <ContinuousCorners padding={16} radius={8}>
          <ContinuousCorners>d</ContinuousCorners>
        </ContinuousCorners>
      </>,
    )
    const radii = slots('continuous-corners').map((el) => getComputedStyle(el).borderTopLeftRadius)
    expect(radii).toEqual(['32px', '20px', '12px', '8px', '0px'])
  })
})

describe('LiquidGlass（真实浏览器）', () => {
  test('折射：backdrop-filter 接上位移滤镜，scale = 255 × 最大位移 / 127', async () => {
    await mount(
      <div style={STRIPES}>
        <LiquidGlass style={{ width: 210, height: 140 }}>glass</LiquidGlass>
      </div>,
    )
    const el = slots('liquid-glass')[0]!
    await lensOn(el)
    const filter = getComputedStyle(el).backdropFilter
    const id = filter.split('#')[1]?.replaceAll('"', '').split(')')[0]
    expect(id).toBeTruthy()
    const node = document.getElementById(id!)!
    expect(node.tagName.toLowerCase()).toBe('filter')
    const shift = 0.75 * defaultBezel(210, 140)
    expect(Number(node.querySelector('feDisplacementMap')!.getAttribute('scale'))).toBeCloseTo(
      displacementScale(shift),
      6,
    )
    expect(node.querySelector('feImage')!.getAttribute('width')).toBe('210')
  })

  test('退化：lens off 是 off，短边 < 32 是 fallback，都是普通模糊玻璃', async () => {
    await mount(
      <div style={STRIPES}>
        <LiquidGlass lens="off" style={{ width: 200, height: 100 }} />
        <LiquidGlass padding={0} style={{ width: 24, height: 24 }} />
      </div>,
    )
    await settle()
    const [off, small] = slots('liquid-glass')
    expect(off!.dataset.lens).toBe('off')
    expect(small!.dataset.lens).toBe('fallback')
    for (const el of [off!, small!]) expect(getComputedStyle(el).backdropFilter).toBe('blur(14px) saturate(1.6)')
  })

  test('可读性：着色层的不透明度让正文对纯黑与纯白背景都 ≥ 4.5:1', async () => {
    for (const theme of ['graphite', 'console'] as const) {
      await mount(<LiquidGlass style={{ width: 200 }}>text</LiquidGlass>, theme)
      await settle()
      const el = slots('liquid-glass')[0]!
      const tint = el.querySelector<HTMLElement>('.k-lglass-tint')!
      const text = rgbOf(getComputedStyle(el).color)
      const back = rgbOf(getComputedStyle(tint).backgroundColor)
      const want = minTintAlpha(text, back, 4.5)
      expect(want.reachable).toBe(true)
      expect(Number(getComputedStyle(tint).opacity)).toBeCloseTo(want.alpha, 4)
      expect(want.alpha).toBeGreaterThan(0)
    }
  })
})
