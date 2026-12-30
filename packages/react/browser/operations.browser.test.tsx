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
/**
 * 等到 DOM 真的变了：setState 之后 React 的提交不一定落在下一帧之前（慢机上 CI 实测读到上一态），
 * 所以按页面上看得见的结果等，不按帧数等。超时就抛错，带上说明。
 */
async function until(ok: () => boolean, what: string, ms = 2000) {
  const end = performance.now() + ms
  while (!ok()) {
    if (performance.now() > end) throw new Error(`等不到：${what}`)
    await frame()
  }
}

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
      await until(() => root.dataset.tone === tone, `语气变成 ${tone}`)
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
    await until(() => bar.closest<HTMLElement>('[data-slot="op-status"]')!.dataset.tone === 'ok', '语气变成 ok')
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
    const root = q('[data-slot="op-status"]')
    // 换语气颜色直接到位：没有颜色过渡（状态面不加装饰动效）。
    expect(
      getComputedStyle(text)
        .transitionDuration.split(',')
        .every((d) => parseFloat(d) === 0),
    ).toBe(true)
    expect(getComputedStyle(text).color).toBe(resolveColor('--k-status-danger-foreground'))
    c.set('warn')
    await until(() => root.dataset.tone === 'warn', '语气变成 warn')
    expect(getComputedStyle(text).color).toBe(resolveColor('--k-status-warn-foreground'))
    c.set('ok')
    await until(() => root.dataset.tone === 'ok', '语气变成 ok')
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
    await until(() => text.textContent === 'Done', '文字换成 Done')
    await frame()
    expect(text.hasAttribute('title')).toBe(false)
  })
})

describe('InlineConfirm', () => {
  const props = {
    content: {
      title: 'Clear dataset?',
      items: ['Deletes 41,280 bars'],
      note: 'This cannot be undone.',
    },
    labels: { confirmLabel: 'Clear 41,280 bars', cancelLabel: 'Cancel' },
  }

  test('展开时焦点落在「取消」上；读屏名取标题（标题是节点也行）', async () => {
    await mount(
      <div style={{ width: 300 }}>
        <InlineConfirm
          {...props}
          content={{
            title: (
              <>
                Clear <b>CSI 300</b>?
              </>
            ),
            items: ['Deletes 41,280 bars'],
            note: 'This cannot be undone.',
          }}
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
          slots={{ actions: <Button size="sm">Pause</Button> }}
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
      await until(() => q('.k-batch-progress-done > :last-child').textContent === String(done), `计数到 ${done}`)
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

  test('挤的时候进度条先缩到 80px，再轮到标题截断：临界宽由实测宽度算，不依赖具体字宽', async () => {
    const cell = (width: number | undefined, title: string) => (
      <div style={{ width }}>
        <BatchProgress
          title={title}
          done={120}
          total={120}
          tone="danger"
          progressLabel={title}
          slots={{ summary: '108 ok · 12 failed', actions: <Button size="sm">Retry 12</Button> }}
        />
      </div>
    )
    const parts = (root: ParentNode = document) => ({
      head: q('.k-batch-progress-head', root),
      title: q('.k-batch-progress-title', root),
      count: q('.k-batch-progress-count', root),
      actions: q('.k-batch-progress-actions', root),
      bar: q('[data-slot="progress"]', root),
    })
    for (const title of ['Re-fetch stale symbols', '重取过期的品种']) {
      // 先在放得下的宽度里量：标题自然宽（scrollWidth）、计数与按钮宽、列间隔。
      await mount(cell(1000, title))
      await frame()
      const m = parts()
      const gap = parseFloat(getComputedStyle(m.head).columnGap)
      // 全用带小数的包围盒宽：scrollWidth 取整，差 1px 时会被舍入吞掉。宽容器里标题是自然宽（max-content）。
      const titleWidth = m.title.getBoundingClientRect().width
      const natural =
        titleWidth + m.count.getBoundingClientRect().width + 80 + m.actions.getBoundingClientRect().width + 3 * gap
      // 临界宽低于一行布局的下限（窄于 320px 换两行，另一条测试管）：一行布局最窄时标题也完整，进度条不低于 80px。
      if (natural <= 321) {
        await mount(cell(321, title))
        await frame()
        const n = parts()
        expect(n.title.getBoundingClientRect().width, `${title}：321px 标题完整`).toBeCloseTo(titleWidth, 1)
        expect(n.bar.getBoundingClientRect().width).toBeGreaterThanOrEqual(80)
        continue
      }
      await mount(
        <div style={{ display: 'grid', gap: 8 }}>
          {cell(natural - 1, title)}
          {cell(natural + 8, title)}
        </div>,
      )
      await frame()
      const [tight, roomy] = [...document.querySelectorAll<HTMLElement>('[data-slot="batch-progress"]')].map((root) =>
        parts(root),
      )
      // 临界 − 1：放不下，进度条已经在下限 80px，这时才轮到标题截断。
      expect(tight!.title.getBoundingClientRect().width, `${title}：临界 − 1 标题被截`).toBeLessThan(titleWidth - 0.5)
      expect(tight!.bar.getBoundingClientRect().width, `${title}：标题被截时进度条正好在下限`).toBeCloseTo(80, 0)
      // 临界 + 8：放得下，标题完整，多出来的给进度条。
      expect(roomy!.title.getBoundingClientRect().width, `${title}：临界 + 8 标题完整`).toBeCloseTo(titleWidth, 1)
      expect(roomy!.bar.getBoundingClientRect().width).toBeGreaterThan(80)
    }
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
          slots={{ actions: <Button size="sm">Pause</Button> }}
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
