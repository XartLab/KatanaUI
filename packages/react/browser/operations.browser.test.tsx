// SPDX-License-Identifier: MIT
// #485 操作反馈三件：OpStatus、InlineConfirm、BatchProgress。组件截图（测试名 = 文件名：op-status、inline-confirm、batch-progress）
// 加每个能力一条「能力不在就会红」的检查：量计算后的高度、颜色、焦点、包围盒，不只看元素在不在。
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { useLayoutEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { BatchProgressDemo, InlineConfirmDemo, OpStatusDemo } from '../gallery/pages/operations.tsx'
import { BatchProgress } from '../src/patterns/batch-progress.tsx'
import { InlineConfirm } from '../src/patterns/inline-confirm.tsx'
import { OpStatus, type OpStatusTone } from '../src/patterns/op-status.tsx'
import { Button } from '../src/primitives/button.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    test('op-status', async () => {
      await mount(
        <div style={{ width: 1280 }}>
          <OpStatusDemo />
        </div>,
        theme,
      )
      await settled()
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-op-status`)
    })
    test('inline-confirm', async () => {
      await mount(
        <div style={{ width: 1280 }}>
          <InlineConfirmDemo />
        </div>,
        theme,
      )
      await settled()
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-inline-confirm`)
    })
    test('batch-progress', async () => {
      await mount(
        <div style={{ width: 1280 }}>
          <BatchProgressDemo />
        </div>,
        theme,
      )
      await settled()
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-batch-progress`)
    })
  })
}

// —— 能力检查 ——

const q = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => {
  const el = root.querySelector<T>(selector)
  if (!el) throw new Error(`没找到 ${selector}`)
  return el
}
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

/** 一个 CSS 变量在 host 下解析出的颜色（rgb 串），跟 getComputedStyle(el).color 同一种写法。 */
function resolveColor(name: string, host: Element = document.body) {
  const probe = document.createElement('span')
  probe.style.color = `var(${name})`
  host.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}
/** 一个时长变量解析成的毫秒数。 */
function resolveMs(name: string) {
  const probe = document.createElement('span')
  probe.style.transitionDuration = `var(${name})`
  document.body.append(probe)
  const value = getComputedStyle(probe).transitionDuration
  probe.remove()
  return parseFloat(value) * (value.endsWith('ms') ? 1 : 1000)
}

function controlled<T>(initial: T, render: (value: T) => ReactNode) {
  const handle: { set?: Dispatch<SetStateAction<T>> } = {}
  function Host() {
    const [value, setValue] = useState(initial)
    useLayoutEffect(() => {
      handle.set = setValue
    }, [])
    return <>{render(value)}</>
  }
  return {
    node: <Host />,
    set: (v: T) => {
      if (!handle.set) throw new Error('还没挂载')
      handle.set(() => v)
    },
  }
}

// 量默认的完整动效（render.tsx 写了 data-motion="system"）。
beforeEach(() => {
  delete document.documentElement.dataset.motion
})
afterEach(() => {
  document.documentElement.dataset.motion = 'system'
  document.documentElement.removeAttribute('data-updown')
})

describe('OpStatus', () => {
  const TONES: readonly OpStatusTone[] = ['idle', 'busy', 'ok', 'warn', 'danger']

  test('空闲不给字也占位：五种语气、有无进度条，外框高度相同且不为 0；下面的元素不挪', async () => {
    const c = controlled<{ tone: OpStatusTone; text?: string }>({ tone: 'idle' }, (s) => (
      <div style={{ width: 280 }}>
        <OpStatus tone={s.tone} text={s.text} progress={{ done: 3, total: 12 }} label="Progress" />
        <div data-testid="below">below</div>
      </div>
    ))
    await mount(c.node)
    const root = q('[data-slot="op-status"]')
    const below = page.getByTestId('below').element()
    const h0 = root.getBoundingClientRect().height
    const y0 = below.getBoundingClientRect().top
    expect(h0, '空闲时也有一行字加进度条的高度').toBeGreaterThanOrEqual(18)
    for (const tone of TONES) {
      c.set({ tone, text: `${tone} · 3 / 12` })
      await frame()
      expect(root.getBoundingClientRect().height, tone).toBe(h0)
      expect(below.getBoundingClientRect().top, `${tone}：下面的内容`).toBe(y0)
    }
  })

  test('进行中且知道总数：进度条看得见、有宽度，填充到 done / total；别的语气看不见', async () => {
    const c = controlled<OpStatusTone>('busy', (tone) => (
      <div style={{ width: 200 }}>
        <OpStatus tone={tone} text="x" progress={{ done: 3, total: 12 }} label="Extend progress" />
      </div>
    ))
    await mount(c.node)
    await wait(500)
    const bar = q('[data-slot="progress"]')
    expect(getComputedStyle(bar).visibility).toBe('visible')
    const box = bar.getBoundingClientRect()
    expect(box.width).toBeGreaterThan(100)
    expect(box.height).toBe(2)
    await expect.element(page.getByRole('progressbar', { name: 'Extend progress' })).toBeVisible()
    const fill = q('[data-slot="progress-indicator"]').getBoundingClientRect()
    expect((fill.right - box.left) / box.width, '填充 3 / 12').toBeCloseTo(0.25, 1)
    c.set('ok')
    await frame()
    expect(getComputedStyle(bar).visibility).toBe('hidden')
  })

  test('进度条宽度变化走令牌时长（--dur-snappy），不是瞬跳', async () => {
    await mount(
      <div style={{ width: 200 }}>
        <OpStatus tone="busy" text="x" progress={{ done: 3, total: 12 }} label="Progress" />
      </div>,
    )
    const style = getComputedStyle(q('[data-slot="progress-indicator"]'))
    const snappy = resolveMs('--dur-snappy')
    expect(snappy).toBeGreaterThan(0)
    expect(style.transitionProperty).toContain('translate')
    expect(parseFloat(style.transitionDuration) * 1000).toBeCloseTo(snappy, 0)
  })

  test('颜色：失败读 danger、警示读 warn；完成是主墨色、不是绿色，换成红涨绿跌也一样', async () => {
    const c = controlled<OpStatusTone>('danger', (tone) => <OpStatus tone={tone} text="text" label="Progress" />)
    await mount(c.node)
    const text = q('.k-op-status-text')
    // 颜色有 --dur-hover 的过渡：读之前把它关掉，量的是终态。
    text.style.transition = 'none'
    expect(getComputedStyle(text).color).toBe(resolveColor('--k-status-danger-foreground'))
    c.set('warn')
    await frame()
    expect(getComputedStyle(text).color).toBe(resolveColor('--k-status-warn-foreground'))
    c.set('ok')
    await frame()
    for (const updown of ['intl', 'cn']) {
      document.documentElement.setAttribute('data-updown', updown)
      expect(getComputedStyle(text).color, updown).toBe(resolveColor('--k-content-primary-foreground'))
      expect(getComputedStyle(text).color, `${updown}：不是绿`).not.toBe(resolveColor('--k-status-ok-foreground'))
      expect(getComputedStyle(text).color, `${updown}：不是跌色`).not.toBe(resolveColor('--k-tone-down-foreground'))
    }
  })

  test('长文本截断：真被截断时 title 是全文，放得下没有 title；读屏读的是全文', async () => {
    const long = 'Failed · upstream_timeout: wss://feed.example.invalid/level2/sz/stream?channel=3&retry=17'
    const c = controlled(long, (text) => (
      <div style={{ width: 160 }}>
        <OpStatus tone="danger" text={text} label="Progress" />
      </div>
    ))
    await mount(c.node)
    const text = q('.k-op-status-text')
    expect(text.scrollWidth).toBeGreaterThan(text.clientWidth)
    expect(text.title).toBe(long)
    expect(text.getAttribute('role')).toBe('status')
    expect(text.textContent).toBe(long)
    c.set('Done')
    await frame()
    expect(text.hasAttribute('title')).toBe(false)
  })
})

describe('InlineConfirm', () => {
  const props = {
    title: 'Clear dataset?',
    items: ['Deletes 41,280 bars'],
    note: 'This cannot be undone.',
    confirmLabel: 'Clear 41,280 bars',
    cancelLabel: 'Cancel',
  }

  test('展开时焦点落在「取消」上；读屏名取标题（标题是节点也行）', async () => {
    await mount(
      <div style={{ width: 300 }}>
        <InlineConfirm
          {...props}
          title={
            <>
              Clear <b>CSI 300</b>?
            </>
          }
          onConfirm={() => {}}
          onCancel={() => {}}
        />
      </div>,
    )
    await frame()
    expect(document.activeElement?.textContent).toBe('Cancel')
    await expect.element(page.getByRole('alertdialog', { name: 'Clear CSI 300?' })).toBeVisible()
  })

  test('Esc 等于取消，只调一次 onCancel，不往外冒', async () => {
    const onCancel = vi.fn()
    const outer = vi.fn()
    await mount(
      <div style={{ width: 300 }} onKeyDown={outer}>
        <InlineConfirm {...props} onConfirm={() => {}} onCancel={onCancel} />
      </div>,
    )
    await frame()
    await userEvent.keyboard('{Escape}')
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(outer).not.toHaveBeenCalled()
  })

  test('关上后焦点回到打开它的按钮', async () => {
    function Host() {
      const [open, setOpen] = useState(false)
      return (
        <div style={{ width: 300 }}>
          <Button onClick={() => setOpen(true)}>Clear dataset</Button>
          <InlineConfirm {...props} open={open} onConfirm={() => setOpen(false)} onCancel={() => setOpen(false)} />
        </div>
      )
    }
    await mount(<Host />)
    const trigger = page.getByRole('button', { name: 'Clear dataset' })
    await trigger.click()
    await frame()
    expect(document.activeElement?.textContent).toBe('Cancel')
    await userEvent.keyboard('{Escape}')
    await frame()
    expect(document.activeElement).toBe(trigger.element())
    // 用确认关上也一样。
    await trigger.click()
    await frame()
    await page.getByRole('button', { name: 'Clear 41,280 bars' }).click()
    await frame()
    expect(document.activeElement).toBe(trigger.element())
  })

  test('展开走测量高度：指针点开时高度逐帧从 0 长到内容高（--dur-snappy），不是一帧到位', async () => {
    function Host() {
      const [open, setOpen] = useState(false)
      return (
        <div style={{ width: 300 }}>
          <button type="button" onClick={() => setOpen(true)}>
            open
          </button>
          <InlineConfirm {...props} open={open} onConfirm={() => {}} onCancel={() => setOpen(false)} />
        </div>
      )
    }
    await mount(<Host />)
    await page.getByRole('button', { name: 'open' }).click()
    const panel = q('[data-slot="inline-confirm"] > [data-slot="collapsible-content"]')
    const heights: number[] = []
    // 量出来的目标高度等于内容的真高：入场位移不能让它少量几 px（少了过渡停在矮处、换成 auto 时尾巴再跳一下）。
    const measured = parseFloat(panel.style.getPropertyValue('--collapsible-panel-height'))
    expect(measured, '量出的面板高度').toBe((panel.firstElementChild as HTMLElement).offsetHeight)
    const end = performance.now() + resolveMs('--dur-snappy') + 150
    while (performance.now() < end) {
      heights.push(panel.getBoundingClientRect().height)
      await frame()
    }
    const final = heights.at(-1)!
    expect(final).toBeGreaterThan(60)
    expect(
      heights.some((h) => h > 1 && h < final - 1),
      `中间帧：${heights.map(Math.round).join(',')}`,
    ).toBe(true)
    expect(getComputedStyle(panel).transitionProperty).toContain('height')
  })

  test('左边细线是危险色、2px', async () => {
    await mount(
      <div style={{ width: 300 }}>
        <InlineConfirm {...props} focusOnOpen={false} onConfirm={() => {}} onCancel={() => {}} />
      </div>,
    )
    const block = q('[role="alertdialog"]')
    const style = getComputedStyle(block)
    expect(style.borderLeftWidth).toBe('2px')
    expect(style.borderLeftColor).toBe(resolveColor('--k-status-danger-foreground'))
  })
})

describe('BatchProgress', () => {
  test('读屏名：整组与进度条都叫 progressLabel，进度条的值是 done', async () => {
    await mount(
      <div style={{ width: 400 }}>
        <BatchProgress title="Re-fetch" done={37} total={120} progressLabel="Re-fetch progress" />
      </div>,
    )
    await expect.element(page.getByRole('group', { name: 'Re-fetch progress' })).toBeVisible()
    const bar = page.getByRole('progressbar', { name: 'Re-fetch progress' })
    await expect.element(bar).toBeVisible()
    expect(bar.element().getAttribute('aria-valuenow')).toBe('37')
  })

  test('计数用等宽数字并按总数位数占位：9 → 10 → 100 → 1000，进度条与按钮不挪', async () => {
    const c = controlled(9, (done) => (
      <div style={{ width: 420 }}>
        <BatchProgress
          title="Re-fetch"
          done={done}
          total={1000}
          progressLabel="Progress"
          actions={<Button size="sm">Pause</Button>}
        />
      </div>
    ))
    await mount(c.node)
    const bar = q('[data-slot="progress"]')
    const action = q('[data-slot="button"]')
    const x0 = { bar: bar.getBoundingClientRect().left, action: action.getBoundingClientRect().left }
    expect(getComputedStyle(q('.k-batch-progress-count')).fontVariantNumeric).toContain('tabular-nums')
    for (const done of [10, 100, 999, 1000]) {
      c.set(done)
      await frame()
      expect(bar.getBoundingClientRect().left, `${done}：进度条`).toBe(x0.bar)
      expect(action.getBoundingClientRect().left, `${done}：按钮`).toBe(x0.action)
    }
  })

  test('坏数据：done > total 夹到 total，负数与 NaN 当 0，total = 0 不报错', async () => {
    await mount(
      <div style={{ width: 400, display: 'grid', gap: 8 }}>
        <BatchProgress title="a" done={130} total={120} progressLabel="over" />
        <BatchProgress title="b" done={-5} total={-1} progressLabel="negative" />
        <BatchProgress title="c" done={Number.NaN} total={10} progressLabel="nan" />
      </div>,
    )
    const value = (name: string) => page.getByRole('progressbar', { name }).element().getAttribute('aria-valuenow')
    expect(value('over')).toBe('120')
    expect(value('negative')).toBe('0')
    expect(value('nan')).toBe('0')
    // 屏上的读数也夹过：「120 / 120」，不是「130 / 120」。
    expect(q('.k-batch-progress-done > :last-child').textContent).toBe('120')
  })

  test('挤的时候进度条先缩到 80px，再轮到标题截断：「完成 · 有失败」那格', async () => {
    const cell = (width: number, title: string) => (
      <div key={`${width}-${title}`} style={{ width }}>
        <BatchProgress
          title={title}
          done={120}
          total={120}
          tone="danger"
          progressLabel={title}
          summary="108 ok · 12 failed"
          actions={<Button size="sm">Retry 12</Button>}
        />
      </div>
    )
    await mount(
      <div style={{ display: 'grid', gap: 8 }}>
        {cell(360, '重取过期的品种')}
        {cell(360, 'Re-fetch stale symbols')}
        {cell(400, 'Re-fetch stale symbols')}
      </div>,
    )
    await frame()
    const [zh360, en360, en400] = [...document.querySelectorAll<HTMLElement>('[data-slot="batch-progress"]')].map(
      (root) => ({
        title: q('.k-batch-progress-title', root),
        bar: q('[data-slot="progress"]', root).getBoundingClientRect().width,
      }),
    )
    const full = (t: HTMLElement) => t.scrollWidth <= t.clientWidth
    // 360px：中文标题放得下，完整；英文标题（133px）连同计数、80px 的条、按钮与间隔共约 366px，放不下——这时条必须已经缩到 80px 才轮到标题截断。
    expect(full(zh360!.title), '360px 中文标题完整').toBe(true)
    expect(zh360!.bar).toBeGreaterThanOrEqual(80)
    expect(full(en360!.title)).toBe(false)
    expect(en360!.bar, '标题被截时进度条正好在下限').toBeCloseTo(80, 0)
    // 400px：放得下，英文标题完整，余下的才给条。
    expect(full(en400!.title), '400px 英文标题完整').toBe(true)
    expect(en400!.bar).toBeGreaterThanOrEqual(80)
  })

  test('窄（240px）：按钮跟进度条在同一行，不单独掉一行；标题截断时 title 是全文', async () => {
    const title = 'Re-fetch every stale symbol in the Shanghai STAR market'
    await mount(
      <div style={{ width: 240 }}>
        <BatchProgress
          title={title}
          done={37}
          total={120}
          progressLabel="Progress"
          actions={<Button size="sm">Pause</Button>}
        />
      </div>,
    )
    await frame()
    const bar = q('[data-slot="progress"]').getBoundingClientRect()
    const action = q('[data-slot="button"]').getBoundingClientRect()
    expect(action.top, '按钮在进度条那一行').toBeLessThan(bar.bottom)
    expect(action.bottom).toBeGreaterThan(bar.top)
    expect(action.right).toBeLessThanOrEqual(240 + 12 + 0.5)
    expect(bar.width).toBeGreaterThan(40)
    const titleBox = q('.k-batch-progress-title').getBoundingClientRect()
    expect(titleBox.bottom, '标题独占一行').toBeLessThanOrEqual(bar.top)
    expect(titleBox.width, '标题拿到整行宽').toBeGreaterThan(200)
    expect(q('.k-batch-progress-title').title).toBe(title)
  })
})
