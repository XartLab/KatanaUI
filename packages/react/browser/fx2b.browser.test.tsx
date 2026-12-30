// SPDX-License-Identifier: MIT
// #387 第二批 fx（B）：组件截图（测试名 = 文件名，减少动态效果下截，动的件给 still 定格帧）与浏览器里的几何不变量。
import { Layers, PenTool } from 'lucide-react'
import { afterAll, beforeAll, describe, expect, test } from 'vite-plus/test'
import { cdp, page, userEvent } from 'vite-plus/test/browser'
import { useState } from 'react'
import { MessageBubbleUsage } from '../gallery/usage/MessageBubbleUsage.tsx'
import { TactilePressUsage } from '../gallery/usage/TactilePressUsage.tsx'
import { Button } from '../src/index.ts'
import { MessageBubble } from '../src/motion/surface/message-bubble.tsx'
import { TactilePress } from '../src/motion/surface/tactile-press.tsx'
import { CardExit } from '../src/motion/transition/card-exit.tsx'
import { ScrollCards } from '../src/motion/effect/scroll-cards.tsx'
import { DotReveal } from '../src/motion/effect/dot-reveal.tsx'
import { IconMotionCard } from '../src/motion/surface/icon-motion-card.tsx'
import { PixelGrow, pixelGrowMotion } from '../src/motion/effect/pixel-grow.tsx'
import { trackDelayMs } from '../src/lib/motion-driver/description.ts'
import { growthOrder, parseArt } from '../src/lib/pixel-grow-model.ts'
import { DAISY, DAISY_PALETTE } from '../gallery/pages/motion-pixel-grow.tsx'
import { tactileFrame } from '../src/lib/tactile-light.ts'
import { TAIL_W } from '../src/lib/bubble-shape.ts'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const PICTURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2033"/><stop offset=".6" stop-color="#c46a4a"/><stop offset="1" stop-color="#f2c47a"/></linearGradient></defs><rect width="320" height="200" fill="url(#s)"/><circle cx="214" cy="118" r="34" fill="#ffe6b0"/><path d="M0 150 L70 104 L130 140 L190 96 L260 146 L320 118 L320 200 L0 200Z" fill="#17131c"/></svg>',
  )
const box = (w: number, h: number) => ({ width: w, height: h })
const card = (label: string) => (
  <div
    style={{
      height: 72,
      padding: 10,
      border: '1px solid var(--k-container-borderColor)',
      background: 'var(--k-container-primary-background)',
    }}
  >
    {label}
  </div>
)
const settle = () => new Promise((r) => setTimeout(r, 400))
const emulate = (value: 'reduce' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })

describe('fx2b 截图', () => {
  beforeAll(async () => {
    await page.viewport(900, 700)
    await emulate('reduce')
  })
  for (const theme of ['graphite', 'console'] as const) {
    const shot = async (name: string, node: React.ReactNode) => {
      await mount(<div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 460 }}>{node}</div>, theme)
      await settle()
      await settled()
      await page.screenshot({ element: page.getByTestId('frame'), path: `../.vitest/fx2b/${theme}-${name}.png` })
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-${name}`)
    }
    describe(theme, () => {
      test('message-bubble', () =>
        shot(
          'message-bubble',
          <>
            <MessageBubbleUsage />
            <div style={{ display: 'flex', gap: 20, padding: '0 8px' }}>
              <MessageBubble material="outline" still={0.5}>
                still 0.5
              </MessageBubble>
              <MessageBubble side="end" still={0.8}>
                still 0.8
              </MessageBubble>
            </div>
          </>,
        ))
      test('tactile-press', () =>
        shot(
          'tactile-press',
          <>
            <TactilePressUsage />
            <div style={{ display: 'flex', gap: 20, padding: 16 }}>
              {(['raised', 'keycap', 'soft'] as const).map((variant) => (
                <TactilePress key={variant} pressed variant={variant}>
                  <Button>Pressed</Button>
                </TactilePress>
              ))}
            </div>
          </>,
        ))
      test('card-exit', () =>
        shot(
          'card-exit',
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {(['shrink', 'slide', 'collapse', 'shatter'] as const).map((variant) => (
              <CardExit key={variant} still={{ itemKey: 'b', progress: 0.3 }} variant={variant}>
                <div key="a">{card(`${variant} A`)}</div>
                <div key="b">{card(`${variant} B`)}</div>
                <div key="c">{card(`${variant} C`)}</div>
              </CardExit>
            ))}
          </div>,
        ))
      test('scroll-cards', async () => {
        // 截图在减少动态效果下：still 也不映射，这里先切回 full 画定格帧。
        await emulate('no-preference')
        try {
          await shot(
            'scroll-cards',
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {/* 景深卡带模糊，又有 will-change:transform 时，字的栅格化结果随页面之前画过什么而变（#566）：截图时关掉。 */}
              <style>{'[data-mode="depth"] .k-scroll-card { will-change: auto }'}</style>
              {(['stack', 'fan', 'depth', 'carousel'] as const).map((mode) => (
                <ScrollCards cardWidth={120} height={150} key={mode} label={mode} mode={mode} still={0.5}>
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n}>{card(`${mode} ${n}`)}</div>
                  ))}
                </ScrollCards>
              ))}
            </div>,
          )
        } finally {
          await emulate('reduce')
        }
      })
      test('dot-reveal', () =>
        shot(
          'dot-reveal',
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div style={box(220, 140)}>
              <DotReveal alt="wait" src={PICTURE} status="waiting" still={{ phase: 'wait', time: 0.3 }} />
            </div>
            <div style={box(220, 140)}>
              <DotReveal alt="half" src={PICTURE} status="done" still={{ phase: 'reveal', progress: 0.55 }} />
            </div>
          </div>,
        ))
      test('icon-motion-card', () =>
        shot(
          'icon-motion-card',
          <div style={{ display: 'flex', gap: 12 }}>
            <IconMotionCard description="Pen and paths" icon={<PenTool />} label="Vector" still={0.4} />
            <IconMotionCard defaultSelected description="Groups" icon={<Layers />} label="Layers" variant="solid" />
          </div>,
        ))
      test('pixel-grow', () =>
        shot(
          'pixel-grow',
          <div style={{ display: 'flex', gap: 24, alignItems: 'start' }}>
            <PixelGrow art={DAISY} label="daisy" palette={DAISY_PALETTE} />
            <PixelGrow art={DAISY} cell={16} grid label="daisy half" palette={DAISY_PALETTE} showOrder still={0.4} />
          </div>,
        ))
    })
  }
})

describe('fx2b 几何（真实浏览器）', () => {
  beforeAll(async () => {
    await emulate('no-preference')
    delete document.documentElement.dataset.motion
  })
  afterAll(async () => {
    document.documentElement.dataset.motion = 'system'
    await emulate('reduce')
  })

  test('气泡的 transform-origin 落在尾尖：轮廓最外的点', async () => {
    await mount(
      <div style={{ padding: 20, display: 'flex', gap: 40 }}>
        <MessageBubble appear={false}>left</MessageBubble>
        <MessageBubble appear={false} side="end">
          right
        </MessageBubble>
      </div>,
    )
    await settle()
    for (const el of document.querySelectorAll<HTMLElement>('[data-slot="message-bubble"]')) {
      const [ox, oy] = getComputedStyle(el).transformOrigin.split(' ').map(Number.parseFloat)
      const { width, height } = el.getBoundingClientRect()
      const end = el.dataset.side === 'end'
      expect(ox).toBeCloseTo(end ? width + TAIL_W : -TAIL_W, 1)
      expect(oy).toBeCloseTo(height, 1)
      // 描边/填充的路径在 SVG 坐标里右移了 TAIL_W：尖点的 x 是 0（start）或 w + 2·TAIL_W（end）。
      const fill = el.querySelector<HTMLElement>('.k-bubble-fill')!
      const tip = end ? `${(width + 2 * TAIL_W).toFixed(2)} ${height.toFixed(2)}` : `0 ${height.toFixed(2)}`
      expect(fill.style.clipPath.replace(/(\d+(?:\.\d+)?)/g, (n) => Number(n).toFixed(2))).toContain(tip)
    }
  })

  test('按下位移 = 阴影高度差（指针与键盘）', async () => {
    await mount(
      <div style={{ padding: 40 }}>
        <TactilePress light={0} variant="raised">
          <Button>Press</Button>
        </TactilePress>
      </div>,
    )
    const shell = document.querySelector<HTMLElement>('[data-slot="tactile-press"]')!
    const button = shell.querySelector('button')!
    const frame = tactileFrame('raised', 0)
    const before = button.getBoundingClientRect().top
    button.focus()
    await userEvent.keyboard('{Enter>}')
    await new Promise((r) => setTimeout(r, 500))
    expect(shell.hasAttribute('data-pressed')).toBe(true)
    const moved = button.getBoundingClientRect().top - before
    expect(moved).toBeCloseTo(frame.press.y, 1)
    expect(moved).toBeCloseTo(frame.rest.y - frame.pressed.y, 1)
    await userEvent.keyboard('{/Enter}')
    expect(shell.hasAttribute('data-pressed')).toBe(false)
  })

  test('卡片离场：补位后总高度 = 去掉那张的列表', async () => {
    function List() {
      const [keys, setKeys] = useState(['a', 'b', 'c'])
      return (
        <div style={{ width: 300 }}>
          <button onClick={() => setKeys(['a', 'c'])} type="button">
            remove
          </button>
          <CardExit gap={8} variant="shrink">
            {keys.map((k) => (
              <div key={k}>{card(k)}</div>
            ))}
          </CardExit>
        </div>
      )
    }
    await mount(<List />)
    const list = document.querySelector<HTMLElement>('[data-slot="card-exit"]')!
    const slots = [...list.children] as HTMLElement[]
    const full = list.getBoundingClientRect().height
    const removed = slots[1]!.getBoundingClientRect().height
    document.querySelector<HTMLButtonElement>('button')!.click()
    await expect.poll(() => list.children.length, { timeout: 3000 }).toBe(2)
    expect(list.getBoundingClientRect().height).toBeCloseTo(full - removed - 8, 0)
  })

  test('描边：dasharray = getTotalLength()，绘完 offset 为 0', async () => {
    await mount(<IconMotionCard icon={<PenTool />} label="Vector" />)
    await new Promise((r) => setTimeout(r, 1500))
    const shapes = [...document.querySelectorAll<SVGGeometryElement>('.k-icon-card-icon :is(path, circle, line)')]
    expect(shapes.length).toBeGreaterThan(0)
    for (const el of shapes) {
      const style = getComputedStyle(el)
      expect(Number.parseFloat(style.strokeDasharray)).toBeCloseTo(el.getTotalLength(), 1)
      expect(Number.parseFloat(style.strokeDashoffset)).toBeCloseTo(0, 1)
    }
  })

  test('点阵出图：完成后原图盖上', async () => {
    let revealed = false
    await mount(
      <div style={box(200, 120)}>
        <DotReveal alt="pic" onRevealed={() => (revealed = true)} src={PICTURE} status="done" />
      </div>,
    )
    await expect.poll(() => revealed, { timeout: 5000 }).toBe(true)
    expect(document.querySelector('[data-slot="dot-reveal"]')!.hasAttribute('data-revealed')).toBe(true)
  })
})

describe('PixelGrow（真实浏览器）', () => {
  beforeAll(async () => {
    await emulate('no-preference')
    delete document.documentElement.dataset.motion
  })
  afterAll(async () => {
    document.documentElement.dataset.motion = 'system'
    await emulate('reduce')
  })

  test('第 i 格的起步延迟 = i × --stagger × pace（动效描述）；DOM 里的格子就是算出来的顺序，坐标对得上', async () => {
    await mount(<PixelGrow art={DAISY} label="daisy" pace={2} palette={DAISY_PALETTE} />)
    const host = document.querySelector<HTMLElement>('[data-slot="pixel-grow"]')!
    const stagger = Number.parseFloat(getComputedStyle(host).getPropertyValue('--stagger')) / 1000
    expect(stagger).toBeGreaterThan(0)
    const cells = [...host.querySelectorAll<HTMLElement>('.k-pixel-grow-cell')]
    const order = growthOrder(parseArt(DAISY), 'bottom')
    expect(cells.length).toBe(order.length)
    const origin = host.getBoundingClientRect()
    cells.forEach((el, i) => {
      for (const track of pixelGrowMotion(2).tracks)
        expect(trackDelayMs(track, i, cells.length) / 1000).toBeCloseTo(i * stagger * 2, 4)
      expect(el.dataset.role).toBe('pixel-grow-cell')
      const r = el.getBoundingClientRect()
      expect(Math.round((r.left - origin.left + r.width / 2) / 12 - 0.5)).toBe(order[i]!.x)
      expect(Math.round((r.top - origin.top + r.height / 2) / 12 - 0.5)).toBe(order[i]!.y)
    })
  })

  test('长完调 onGrown，时间不早于最后一格出场', async () => {
    const t0 = performance.now()
    const done = Promise.withResolvers<number>()
    await mount(
      <PixelGrow
        art={['aa', 'aa']}
        label="four"
        onGrown={() => done.resolve(performance.now())}
        palette={{ a: 'red' }}
      />,
    )
    const at = await done.promise
    const host = document.querySelector<HTMLElement>('[data-slot="pixel-grow"]')!
    const stagger = Number.parseFloat(getComputedStyle(host).getPropertyValue('--stagger'))
    expect(at - t0).toBeGreaterThanOrEqual(3 * stagger - 5)
  })
})
