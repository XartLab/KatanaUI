// SPDX-License-Identifier: MIT
// #391 第三批 fx（B）：组件截图（测试名 = 文件名，减少动态效果下截，动的件给 still 定格帧）与浏览器里的几何、键盘。
// 拖拽用真鼠标（CDP Input.dispatchMouseEvent），不合成 pointer 事件。
import { afterAll, beforeAll, describe, expect, test } from 'vite-plus/test'
import { cdp, page, userEvent } from 'vite-plus/test/browser'
import { useState } from 'react'
import { DragRippleUsage } from '../gallery/usage/DragRippleUsage.tsx'
import { DragRipple } from '../src/motion/transition/drag-ripple.tsx'
import { ImageLoading } from '../src/motion/effect/image-loading.tsx'
import { LOADING_PATTERNS } from '../src/lib/image-loading-model.ts'
import { collapsedStarts, LIFT_SCALE, RIPPLE_CARD } from '../src/lib/drag-ripple-model.ts'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const PICTURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2033"/><stop offset=".6" stop-color="#c46a4a"/><stop offset="1" stop-color="#f2c47a"/></linearGradient></defs><rect width="320" height="200" fill="url(#s)"/><circle cx="214" cy="118" r="34" fill="#ffe6b0"/><path d="M0 150 L70 104 L130 140 L190 96 L260 146 L320 118 L320 200 L0 200Z" fill="#17131c"/></svg>',
  )
const settle = () => new Promise((r) => setTimeout(r, 400))
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const emulate = (value: 'reduce' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
const mouse = (type: 'mousePressed' | 'mouseReleased' | 'mouseMoved', x: number, y: number) =>
  cdp().send('Input.dispatchMouseEvent', {
    type,
    x,
    y,
    button: 'left',
    buttons: type === 'mouseReleased' ? 0 : 1,
    clickCount: 1,
  })

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const ITEM_H = 40
const GAP = 8
const cell = (s: string) => (
  <div
    style={{
      height: ITEM_H,
      padding: '0 12px',
      display: 'flex',
      alignItems: 'center',
      border: '1px solid var(--k-container-borderColor)',
      background: 'var(--k-container-primary-background)',
    }}
  >
    {s}
  </div>
)

function Live({
  orientation = 'vertical' as const,
  onOrder,
}: {
  orientation?: 'vertical' | 'horizontal'
  onOrder?: (o: string[]) => void
}) {
  const [items, setItems] = useState(LETTERS)
  return (
    <div style={{ width: orientation === 'vertical' ? 240 : undefined, padding: 40 }}>
      <DragRipple
        gap={GAP}
        getKey={(s) => s}
        label="letters"
        onValueChange={(next) => {
          setItems(next)
          onOrder?.(next)
        }}
        orientation={orientation}
        renderItem={(s) => (orientation === 'vertical' ? cell(s) : <div style={{ width: 44 }}>{cell(s)}</div>)}
        value={items}
      />
    </div>
  )
}

const itemsOf = () => [...document.querySelectorAll<HTMLElement>('.k-drag-ripple-item')]
const textOrder = () => itemsOf().map((el) => el.textContent)
const centre = (el: Element) => {
  const r = el.getBoundingClientRect()
  return [r.left + r.width / 2, r.top + r.height / 2] as const
}
/** 拖起 index，沿 y 挪 dy（分几步走，像手一样）；不松手。 */
async function lift(index: number, dy: number, dx = 0) {
  const [x, y] = centre(itemsOf()[index]!)
  await mouse('mouseMoved', x, y)
  await mouse('mousePressed', x, y)
  const steps = 8
  for (let s = 1; s <= steps; s += 1) await mouse('mouseMoved', x + (dx * s) / steps, y + (dy * s) / steps)
  return [x + dx, y + dy] as const
}

describe('fx3b 截图', () => {
  beforeAll(async () => {
    await page.viewport(900, 700)
    await emulate('reduce')
  })
  for (const theme of ['graphite', 'console'] as const) {
    const shot = async (name: string, node: React.ReactNode) => {
      await mount(<div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: 520 }}>{node}</div>, theme)
      await settle()
      await settled()
      await page.screenshot({ element: page.getByTestId('frame'), path: `../.vitest/fx3b/${theme}-${name}.png` })
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-${name}`)
    }
    describe(theme, () => {
      test('drag-ripple', async () => {
        // 定格帧要看到涟漪：先切回 full 再截。
        await emulate('no-preference')
        try {
          await shot(
            'drag-ripple',
            <>
              <DragRippleUsage />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <DragRipple
                  getKey={(s) => s}
                  label="still"
                  renderItem={cell}
                  still={{ from: 1, to: 4 }}
                  value={LETTERS}
                />
                <div style={{ paddingTop: 40 }}>
                  <DragRipple
                    getKey={(s) => s}
                    label="still row"
                    orientation="horizontal"
                    renderItem={(s) => <div style={{ width: 32 }}>{cell(s)}</div>}
                    still={{ from: 5, to: 1 }}
                    value={LETTERS}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, alignItems: 'start' }}>
                <DragRipple defaultValue={['only one']} getKey={(s) => s} label="one" renderItem={cell} />
                <DragRipple defaultValue={[]} getKey={(s: string) => s} label="empty" renderItem={cell} />
                <DragRipple
                  defaultValue={[
                    '一个特别特别长的名字，长到一行放不下时要自然换行',
                    'Supercalifragilistic-no-spaces-at-all',
                  ]}
                  getKey={(s) => s}
                  label="long"
                  renderItem={(s) => (
                    <div
                      style={{
                        padding: 8,
                        overflowWrap: 'anywhere',
                        border: '1px solid var(--k-container-borderColor)',
                      }}
                    >
                      {s}
                    </div>
                  )}
                />
              </div>
            </>,
          )
        } finally {
          await emulate('reduce')
        }
      })
      test('image-loading', () =>
        shot(
          'image-loading',
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {LOADING_PATTERNS.map((p) => (
              <div key={p} style={{ height: 90 }}>
                <ImageLoading alt={p} pattern={p} src={PICTURE} status="waiting" still={{ phase: 'wait', time: 3 }} />
              </div>
            ))}
            {[0.2, 0.5, 0.8].map((R) => (
              <div key={R} style={{ height: 90 }}>
                <ImageLoading alt="half" src={PICTURE} status="done" still={{ phase: 'reveal', progress: R }} />
              </div>
            ))}
            <div style={{ width: 24, height: 24 }}>
              <ImageLoading alt="tiny" src={PICTURE} status="waiting" still={{ phase: 'wait', time: 1 }} />
            </div>
          </div>,
        ))
    })
  }
})

describe('DragRipple（真实浏览器）', () => {
  beforeAll(async () => {
    await page.viewport(900, 700)
    await emulate('no-preference')
    delete document.documentElement.dataset.motion
  })
  afterAll(async () => {
    document.documentElement.dataset.motion = 'system'
    await emulate('reduce')
  })

  test('真鼠标拖第 2 项到第 4 项之后：DOM 顺序变了、只挪了它，各项落在新排布的位置', async () => {
    let committed: string[] | null = null
    await mount(<Live onOrder={(o) => (committed = o)} />)
    const before = itemsOf().map((el) => el.getBoundingClientRect().top)
    // 中心挪过 D 的中线（B 在 1，D 在 3：要往下走两个半格多一点）。
    const [x, y] = await lift(1, 2.6 * (ITEM_H + GAP))
    const moving = itemsOf()[1]!
    expect(moving.dataset.lifted).toBe('pointer')
    // 跟手：竖排缩到 0.9。
    await wait(500)
    expect(getComputedStyle(moving).scale).toBe(String(LIFT_SCALE))
    await mouse('mouseReleased', x, y)
    await expect.poll(() => committed).toEqual(['A', 'C', 'D', 'B', 'E', 'F'])
    expect(textOrder()).toEqual(['A', 'C', 'D', 'B', 'E', 'F'])
    await wait(700)
    const after = itemsOf().map((el) => el.getBoundingClientRect().top)
    after.forEach((top, i) => expect(top).toBeCloseTo(before[i]!, 0))
    expect(itemsOf().some((el) => el.dataset.lifted)).toBe(false)
  })

  test('涟漪中途：线前的邻居往上、线后的往下，挨着线的位移最大且不超过振幅', async () => {
    await mount(<Live />)
    const items = itemsOf()
    const tops = items.map((el) => el.offsetTop)
    const sizes = items.map((el) => el.offsetHeight)
    // 拖 A（0）到 C 与 D 之间：落点 k = 2（剩下的 B C | D E F）。
    const [x, y] = await lift(0, 2.6 * (ITEM_H + GAP))
    await wait(600)
    const collapsed = collapsedStarts({ starts: tops, sizes }, 0)
    const listTop = items[0]!.parentElement!.getBoundingClientRect().top
    const shift = (i: number) => items[i]!.getBoundingClientRect().top - listTop - collapsed[i]!
    // B、C 在线前（往上），D、E、F 在线后（往下）。
    expect(shift(1)).toBeLessThan(0)
    expect(shift(2)).toBeLessThan(0)
    for (const i of [3, 4, 5]) expect(shift(i)).toBeGreaterThan(0)
    expect(Math.abs(shift(2))).toBeGreaterThan(Math.abs(shift(1)))
    expect(shift(3)).toBeGreaterThan(shift(4))
    expect(shift(4)).toBeGreaterThan(shift(5))
    expect(Math.abs(shift(3))).toBeLessThanOrEqual(RIPPLE_CARD + 0.5)
    // 落点线在 C 与 D 之间。
    const line = document.querySelector<HTMLElement>('.k-drag-ripple-line')!
    expect(line.hasAttribute('data-shown')).toBe(true)
    const ly = line.getBoundingClientRect().top + 1
    expect(ly).toBeGreaterThan(items[2]!.getBoundingClientRect().bottom - 1)
    expect(ly).toBeLessThan(items[3]!.getBoundingClientRect().top + 1)
    // Esc 取消：顺序不变，全部弹回。
    await userEvent.keyboard('{Escape}')
    await mouse('mouseReleased', x, y)
    await wait(700)
    expect(textOrder()).toEqual(LETTERS)
    items.forEach((el, i) => expect(el.offsetTop).toBe(tops[i]))
    itemsOf().forEach((el) =>
      expect(Math.abs(el.getBoundingClientRect().top - listTop - el.offsetTop)).toBeLessThan(0.5),
    )
  })

  test('放到框外取消', async () => {
    let committed: string[] | null = null
    await mount(<Live onOrder={(o) => (committed = o)} />)
    const [x, y] = await lift(1, 2 * (ITEM_H + GAP), 400)
    await mouse('mouseReleased', x, y)
    await wait(300)
    expect(committed).toBeNull()
    expect(textOrder()).toEqual(LETTERS)
  })

  test('横排：拖第 1 项往右过两项，被拖项往上抬', async () => {
    let committed: string[] | null = null
    await mount(<Live onOrder={(o) => (committed = o)} orientation="horizontal" />)
    const first = itemsOf()[0]!
    const [x0, y0] = centre(first)
    await mouse('mouseMoved', x0, y0)
    await mouse('mousePressed', x0, y0)
    for (let s = 1; s <= 8; s += 1) await mouse('mouseMoved', x0 + (2.4 * (44 + GAP) * s) / 8, y0)
    await wait(400)
    expect(first.getBoundingClientRect().top).toBeLessThan(y0 - ITEM_H / 2 - 5)
    await mouse('mouseReleased', x0 + 2.4 * (44 + GAP), y0)
    await expect.poll(() => committed).toEqual(['B', 'C', 'A', 'D', 'E', 'F'])
  })

  test('键盘：空格拿起、↓↓ 挪、空格放下，有播报；Esc 取消', async () => {
    let committed: string[] | null = null
    await mount(<Live onOrder={(o) => (committed = o)} />)
    const status = document.querySelector('[role="status"]')!
    itemsOf()[0]!.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement?.textContent).toBe('B')
    await userEvent.keyboard(' ')
    expect(itemsOf()[1]!.dataset.lifted).toBe('keyboard')
    expect(status.textContent).toContain('position 2 of 6')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(status.textContent).toContain('position 4 of 6')
    expect(document.querySelector('.k-drag-ripple-line')!.hasAttribute('data-shown')).toBe(true)
    await userEvent.keyboard(' ')
    expect(committed).toEqual(['A', 'C', 'D', 'B', 'E', 'F'])
    expect(status.textContent).toContain('dropped')
    expect(document.activeElement?.textContent).toBe('B')
    // 再拿起 B 往上挪一格，Esc 取消。
    await userEvent.keyboard(' {ArrowUp}{Escape}')
    expect(textOrder()).toEqual(['A', 'C', 'D', 'B', 'E', 'F'])
    expect(status.textContent).toContain('cancelled')
    expect(itemsOf().some((el) => el.dataset.lifted)).toBe(false)
  })
})

describe('ImageLoading（真实浏览器）', () => {
  beforeAll(async () => {
    await emulate('no-preference')
    delete document.documentElement.dataset.motion
  })
  afterAll(async () => {
    document.documentElement.dataset.motion = 'system'
    await emulate('reduce')
  })

  test('等待后完成：走半调显影，完成后原图盖上、调 onRevealed', async () => {
    let revealed = false
    function Box() {
      const [status, setStatus] = useState<'waiting' | 'done'>('waiting')
      return (
        <div style={{ width: 240, height: 140 }}>
          <button onClick={() => setStatus('done')} type="button">
            done
          </button>
          <ImageLoading alt="pic" onRevealed={() => (revealed = true)} src={PICTURE} status={status} />
        </div>
      )
    }
    await mount(<Box />)
    await wait(600)
    const root = document.querySelector<HTMLElement>('[data-slot="image-loading"]')!
    expect(root.getAttribute('aria-busy')).toBe('true')
    document.querySelector('button')!.click()
    await expect.poll(() => revealed, { timeout: 5000 }).toBe(true)
    expect(root.hasAttribute('data-revealed')).toBe(true)
    expect(root.hasAttribute('data-fast')).toBe(false)
    expect(getComputedStyle(root.querySelector('img')!).opacity).toBe('1')
  })

  test('一开始就到：跳过点阵直接淡入', async () => {
    await mount(
      <div style={{ width: 200, height: 120 }}>
        <ImageLoading alt="pic" src={PICTURE} status="done" />
      </div>,
    )
    const root = document.querySelector<HTMLElement>('[data-slot="image-loading"]')!
    await expect.poll(() => root.hasAttribute('data-fast'), { timeout: 3000 }).toBe(true)
  })

  test('出错：点阵停住（两帧像素一样）', async () => {
    await mount(
      <div style={{ width: 200, height: 120 }}>
        <ImageLoading alt="pic" src={PICTURE} status="error" />
      </div>,
    )
    await wait(400)
    const canvas = document.querySelector('canvas')!
    const a = canvas.toDataURL()
    await wait(300)
    expect(canvas.toDataURL()).toBe(a)
  })
})
