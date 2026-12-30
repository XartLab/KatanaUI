// SPDX-License-Identifier: MIT
// #545：状态点、复制按钮、用户菜单、DragRipple 抓手的行为、几何与组件截图。
import axe from 'axe-core'
import { useState } from 'react'
import { afterEach, beforeAll, describe, expect, test, vi } from 'vite-plus/test'
import { cdp, page, userEvent } from 'vite-plus/test/browser'
import { CopyButtonStates, HandleListDemo, StatusDotStates, UserMenuWorst } from '../gallery/pages/arc-tools.tsx'
import { UserMenuUsage } from '../gallery/usage/UserMenuUsage.tsx'
import {
  CodeBlock,
  CopyButton,
  DragRipple,
  STATUS_DOT_MARKS,
  StatusDot,
  UserMenu,
  type CopyResult,
  type StatusDotStatus,
} from '../src/index.ts'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const COPY = { copy: '复制', copied: '已复制', failed: '复制失败了' }
const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

beforeAll(async () => {
  await page.viewport(900, 700)
})
afterEach(() => vi.restoreAllMocks())

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    const shot = async (name: string) => {
      await settled()
      await page.screenshot({ element: page.getByTestId('frame'), path: `../.vitest/arc-tools/${theme}-${name}.png` })
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-${name}`)
    }
    test('status-dot', async () => {
      await mount(<StatusDotStates />, theme)
      await shot('status-dot')
    })
    test('copy-button', async () => {
      await mount(<CopyButtonStates />, theme)
      await shot('copy-button')
    })
    test('drag-ripple-handle', async () => {
      await mount(<HandleListDemo />, theme)
      await shot('drag-ripple-handle')
    })
    const menuShot = async (name: string, node: React.ReactNode) => {
      await mount(<div style={{ width: 280, height: 400, textAlign: 'right' }}>{node}</div>, theme)
      await userEvent.click($('.k-usermenu-trigger'))
      await expect.poll(() => $('[role="menu"]')).toBeTruthy()
      await shot(name)
    }
    test('user-menu', () => menuShot('user-menu', <UserMenuUsage />))
    test('user-menu-worst', () => menuShot('user-menu-worst', <UserMenuWorst />))
  })
}

describe('StatusDot', () => {
  test('五种形状的计算样式', async () => {
    const statuses = Object.keys(STATUS_DOT_MARKS) as StatusDotStatus[]
    await mount(statuses.map((status) => <StatusDot key={status} status={status} label={status} />))
    const looks = Object.fromEntries(
      statuses.map((status) => {
        const css = getComputedStyle($(`[data-status="${status}"] .k-sdot-shape`))
        const filled = css.backgroundColor === css.borderTopColor
        return [
          STATUS_DOT_MARKS[status].shape,
          [css.maskSize.replaceAll('0px', '0'), css.rotate, css.scale, css.borderTopLeftRadius, filled],
        ]
      }),
    )
    const whole = '0 20%, 0 0, 100% 100%'
    expect(looks).toEqual({
      dot: [whole, 'none', 'none', '50%', true],
      bar: ['64% 20%, 0 0, 100% 100%', 'none', 'none', '50%', true],
      moon: ['0 20%, 78% 78%, 100% 100%', 'none', 'none', '50%', true],
      diamond: [whole, '45deg', '0.8', '1.33333px', true],
      ring: [whole, 'none', 'none', '50%', false],
    })
  })

  test('有 reserve 时换字不挪旁边，形状真的变了', async () => {
    let next = () => {}
    function Live() {
      const [down, setDown] = useState(false)
      next = () => setDown(true)
      return (
        <>
          <StatusDot
            status={down ? 'offline' : 'online'}
            label={down ? '断开，正在重连' : '已连接'}
            reserve={['已连接', '断开，正在重连']}
          />
          <span id="after">上交所</span>
        </>
      )
    }
    await mount(<Live />)
    const left = $('#after').getBoundingClientRect().left
    const fill = getComputedStyle($('.k-sdot-shape')).backgroundColor
    next()
    await wait(50)
    expect($('#after').getBoundingClientRect().left).toBe(left)
    await settled()
    expect($('#after').getBoundingClientRect().left).toBe(left)
    expect(getComputedStyle($('.k-sdot-shape')).backgroundColor).not.toBe(fill)
  })
})

describe('CopyButton', () => {
  test('成功：写进剪贴板、宽度不变、播报，随后复原', async () => {
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    const results: CopyResult[] = []
    await mount(<CopyButton value="600519" labels={COPY} onResult={(result) => results.push(result)} />)
    const button = $('button')
    const width = button.getBoundingClientRect().width
    await userEvent.click(button)
    await expect.poll(() => button.dataset.copyState).toBe('copied')
    expect(write).toHaveBeenCalledWith('600519')
    expect(results).toEqual([{ status: 'copied', kind: 'text' }])
    expect($('[role="status"]').textContent).toBe('已复制')
    expect(button.getBoundingClientRect().width).toBe(width)
    await expect.poll(() => button.dataset.copyState, { timeout: 3000 }).toBe('idle')
  })

  test('剪贴板被拒：显示失败并交回原因', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('no', 'NotAllowedError'))
    const results: CopyResult[] = []
    await mount(<CopyButton value="a" labels={COPY} onResult={(result) => results.push(result)} />)
    await userEvent.click($('button'))
    await expect.poll(() => $('[role="status"]').textContent).toBe('复制失败了')
    expect(results).toEqual([{ status: 'failed', kind: 'text', reason: 'denied' }])
  })
})

describe('CodeBlock 的复制钮', () => {
  test('勾态下再按：勾不重画，写失败也不变回', async () => {
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    await mount(<CodeBlock code="a" filename="a.ts" labels={{ copy: 'Copy', copied: 'Copied' }} />)
    const button = $('[data-slot="code-block-copy"]')
    await userEvent.click(button)
    await expect.poll(() => button.getAttribute('aria-label')).toBe('Copied')
    await settled()
    const glyph = button.querySelector('path')
    await userEvent.click(button)
    await wait(100)
    expect(write).toHaveBeenCalledTimes(2)
    expect(button.querySelector('path')).toBe(glyph)
    expect(button.querySelectorAll('svg')).toHaveLength(1)
    write.mockRejectedValue(new Error('no'))
    await userEvent.click(button)
    await wait(100)
    expect(write).toHaveBeenCalledTimes(3)
    expect(button.getAttribute('aria-label')).toBe('Copied')
    expect(button.querySelector('path')).toBe(glyph)
  })
})

describe('UserMenu', () => {
  const focusName = () => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent
  const isOpen = () => document.querySelector('[role="menu"][data-state="open"]') !== null

  test('键盘：一组开关只停一次，左右键换选项不收菜单，首尾相接', async () => {
    await mount(<UserMenuUsage />)
    $('.k-usermenu-trigger').focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(focusName).toContain('账户设置')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(focusName()).toBe('在线')
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => document.activeElement?.getAttribute('aria-checked')).toBe('true')
    expect(focusName()).toBe('忙碌')
    await userEvent.keyboard('{ArrowDown}')
    expect(focusName()).toBe('深色')
    await userEvent.keyboard('{ArrowUp}')
    expect(focusName()).toBe('忙碌')
    await userEvent.keyboard('{End}')
    expect(focusName()).toContain('退出登录')
    await userEvent.keyboard('{ArrowDown}')
    expect(focusName()).toContain('账户设置')
    expect(isOpen()).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.poll(isOpen).toBe(false)
    await expect.poll(() => document.activeElement === $('.k-usermenu-trigger')).toBe(true)
  })

  test('开着的菜单过 axe', async () => {
    await mount(<UserMenuUsage />)
    await userEvent.click($('.k-usermenu-trigger'))
    await expect.poll(isOpen).toBe(true)
    await settled()
    const { violations } = await axe.run('[role="menu"]')
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([])
  })

  test('触发钮上按 ↑ 停在最后一项', async () => {
    await mount(<UserMenuUsage />)
    $('.k-usermenu-trigger').focus()
    await userEvent.keyboard('{ArrowUp}')
    await expect.poll(focusName).toContain('退出登录')
  })

  const onOpenChange = vi.fn()
  const leaving = async () => {
    const gate = Promise.withResolvers<void>()
    const leave = vi.fn(() => gate.promise)
    onOpenChange.mockClear()
    await mount(
      <UserMenu
        user={{ name: 'Jo' }}
        labels={{ trigger: 'Jo', menu: '账户' }}
        signOut={{ label: '退出登录', pendingLabel: '正在退出', onSelect: leave }}
        onOpenChange={onOpenChange}
      />,
    )
    await userEvent.click($('.k-usermenu-trigger'))
    await userEvent.click(page.getByRole('menuitem'))
    expect(leave).toHaveBeenCalledTimes(1)
    return { gate, leave }
  }
  const calls = () => onOpenChange.mock.calls.map(([open]) => open as boolean)

  const closesOnce = async (settle: (gate: PromiseWithResolvers<void>) => void) => {
    const { gate, leave } = await leaving()
    expect($('[role="menuitem"]').getAttribute('aria-busy')).toBe('true')
    await expect.poll(() => $('[role="menuitem"]').textContent).toBe('正在退出')
    expect(document.querySelector('.k-status-spin')).not.toBeNull()
    await userEvent.click(page.getByRole('menuitem'))
    expect(leave).toHaveBeenCalledTimes(1)
    expect(isOpen()).toBe(true)
    settle(gate)
    await expect.poll(isOpen).toBe(false)
    expect(calls()).toEqual([true, false])
  }

  test('退出成功：菜单留着、再按无效，结束后收起一次', () => closesOnce((gate) => gate.resolve()))

  test('退出失败（reject）：同样只收起一次', () => closesOnce((gate) => gate.reject(new Error('no'))))

  test('很快就结束的退出：不出转圈，直接收起', async () => {
    const { gate } = await leaving()
    gate.resolve()
    await expect.poll(isOpen).toBe(false)
    expect(document.querySelector('.k-status-spin')).toBeNull()
    expect(calls()).toEqual([true, false])
  })

  test('退出中关掉再打开：结束时不收新开的菜单，也不多报一次', async () => {
    const { gate, leave } = await leaving()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull()
    await userEvent.click($('.k-usermenu-trigger'))
    await expect.poll(isOpen).toBe(true)
    expect($('[role="menuitem"]').getAttribute('aria-busy')).toBe('true')
    gate.resolve()
    await expect.poll(() => $('[role="menuitem"]').getAttribute('aria-busy')).toBeNull()
    await wait(100)
    expect(isOpen()).toBe(true)
    expect(calls()).toEqual([true, false, true])
    await userEvent.click(page.getByRole('menuitem'))
    expect(leave).toHaveBeenCalledTimes(2)
  })

  test('退出中关掉：结束时不再报一次关闭', async () => {
    const { gate } = await leaving()
    await userEvent.keyboard('{Escape}')
    await expect.poll(isOpen).toBe(false)
    gate.resolve()
    await wait(700)
    expect(calls()).toEqual([true, false])
  })
})

describe('DragRipple 抓手', () => {
  const order = () => [...document.querySelectorAll('.k-drag-ripple-body')].map((el) => el.textContent)
  const handles = () => [...document.querySelectorAll<HTMLElement>('[data-drag-handle]')]
  const onAdd = vi.fn()
  const onOrder = vi.fn()
  function List() {
    const [items, setItems] = useState(['A', 'B', 'C', 'D'])
    return (
      <div style={{ width: 240, padding: 40 }}>
        <DragRipple
          value={items}
          onValueChange={(next) => {
            onOrder(next)
            setItems(next)
          }}
          getKey={(item) => item}
          label="顺序"
          labels={{ handle: (item, p, n) => `挪动 ${item}，${p}/${n}` }}
          renderItem={(item) => <button onClick={onAdd}>{item}</button>}
        />
      </div>
    )
  }

  test('方向键直接挪一格，焦点跟着这一项，有播报；到头不动', async () => {
    await mount(<List />)
    handles()[1]!.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(order()).toEqual(['A', 'C', 'B', 'D'])
    expect(document.activeElement?.getAttribute('aria-label')).toBe('挪动 B，3/4')
    expect($('[role="status"]').textContent).toContain('position 3 of 4')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(order()).toEqual(['A', 'C', 'D', 'B'])
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}')
    expect(order()).toEqual(['B', 'A', 'C', 'D'])
    expect(document.activeElement?.getAttribute('aria-label')).toBe('挪动 B，1/4')
    await userEvent.keyboard('{End}')
    expect(order()).toEqual(['A', 'C', 'D', 'B'])
    await userEvent.keyboard('{Home}')
    expect(order()).toEqual(['B', 'A', 'C', 'D'])
    expect(document.activeElement?.getAttribute('aria-label')).toBe('挪动 B，1/4')
  })

  const mouse = (type: string, x: number, y: number) =>
    (cdp().send as (method: string, params: object) => Promise<unknown>)('Input.dispatchMouseEvent', {
      type,
      x,
      y,
      button: 'left',
      buttons: type === 'mouseReleased' ? 0 : 1,
      clickCount: 1,
    })
  const drag = async (el: Element, dy: number) => {
    const box = el.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    await mouse('mousePressed', x, y)
    for (let i = 1; i <= 8; i++) await mouse('mouseMoved', x, y + (dy * i) / 8)
    await mouse('mouseReleased', x, y + dy)
  }

  test('触屏从抓手能拖', async () => {
    await mount(<List />)
    const send = cdp().send as (method: string, params: object) => Promise<unknown>
    onOrder.mockClear()
    const box = handles()[0]!.getBoundingClientRect()
    const pitch = handles()[1]!.getBoundingClientRect().top - box.top
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    for (let i = 1; i <= 8; i++)
      await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (pitch * 1.6 * i) / 8 }] })
    expect($('.k-drag-ripple-item').dataset.lifted).toBe('pointer')
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(order).toEqual(['B', 'A', 'C', 'D'])
    expect(onOrder.mock.calls).toEqual([[['B', 'A', 'C', 'D']]])
  })

  test('从抓手能拖，从行里拖不动，行里的按钮照常点', async () => {
    await mount(<List />)
    const pitch = handles()[1]!.getBoundingClientRect().top - handles()[0]!.getBoundingClientRect().top
    onOrder.mockClear()
    await drag($('.k-drag-ripple-body'), pitch * 2)
    expect(order()).toEqual(['A', 'B', 'C', 'D'])
    expect(onOrder).not.toHaveBeenCalled()
    await drag(handles()[0]!, pitch * 1.6)
    await expect.poll(order).toEqual(['B', 'A', 'C', 'D'])
    expect(onOrder.mock.calls).toEqual([[['B', 'A', 'C', 'D']]])
    onAdd.mockClear()
    await userEvent.click($('.k-drag-ripple-body button'))
    expect(onAdd).toHaveBeenCalledTimes(1)
  })
})
