// SPDX-License-Identifier: MIT
// 状态切换的几何不变量（#350，文档站「设计决策 · 状态切换」）：状态在原位变化、布局不跳；能算的先算，手感另做视觉验收。
// 这里只量几何（getBoundingClientRect 与逐帧采样），不截图。
// test.fails 的几条是已知违反、由子票修：修好后它会变红，把 test.fails 改回 test（不要删）。
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { useLayoutEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DeleteButton,
  Field,
  FieldError,
  FieldLabel,
  HoldToConfirm,
  Input,
  PowerOffSlide,
  RefreshControl,
  TOAST_EXIT_MS,
  Toast,
  ToastViewport,
} from '../src/index.ts'
import { ToneText } from '../src/quotes/tone-text.tsx'
import { OrderTicket } from '../src/blocks'
import { ORDER_TICKET_LABELS } from '../gallery/usage/OrderTicketUsage.tsx'
import { AgentRecapUsage } from '../gallery/usage/AgentRecapUsage.tsx'
import { AwaySummaryUsage } from '../gallery/usage/AwaySummaryUsage.tsx'
import { DataGridUsage } from '../gallery/usage/DataGridUsage.tsx'
import { mount } from './render.tsx'

// render.tsx 在根上写 data-motion="system"；量的是默认的完整动效，每条先删、测完还原。
beforeEach(() => {
  delete document.documentElement.dataset.motion
})
afterEach(() => {
  document.documentElement.dataset.motion = 'system'
})

const q = <T extends Element = HTMLElement>(selector: string) => {
  const el = document.querySelector<T>(selector)
  if (!el) throw new Error(`没找到 ${selector}`)
  return el
}
const rect = (el: Element) => {
  const { top, left, width, height } = el.getBoundingClientRect()
  return { top, left, width, height }
}
const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
/** 逐帧采样 read()，直到 ms 毫秒。 */
async function sample(read: () => number, ms: number) {
  const out: number[] = []
  const end = performance.now() + ms
  while (performance.now() < end) {
    out.push(read())
    await frame()
  }
  return out
}
/** 相邻两帧的最大跳变。 */
const maxStep = (xs: number[]) => xs.slice(1).reduce((m, x, i) => Math.max(m, Math.abs(x - xs[i]!)), 0)

/** 把组件内部的 setState 交给测试（一个 setter 一个用例）；在 effect 里交出去，渲染里不碰外面的变量。 */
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

/** 忙碌前、转圈中、结束后宽高差为 0，转圈在左内边距里。 */
async function busyKeepsGeometry(label: string) {
  const c = controlled(false, (pending) => <Button pending={pending}>{label}</Button>)
  await mount(c.node)
  const button = q('[data-slot="button"]')
  const before = rect(button)
  c.set(true)
  await wait(400) // 满 300ms 才出转圈
  const spinner = q('[data-slot="button-spinner"]')
  const during = rect(button)
  expect(during.width).toBe(before.width)
  expect(during.height).toBe(before.height)
  // 量布局盒（offset*），不量 getBoundingClientRect：转圈在转，旋转后的外接框会变大。
  expect(spinner.offsetParent, '转圈相对按钮定位').toBe(button)
  const pad = parseFloat(getComputedStyle(button).paddingLeft)
  expect(spinner.offsetLeft).toBeGreaterThanOrEqual(0)
  expect(spinner.offsetLeft + spinner.offsetWidth, '转圈落在左内边距里，不压字').toBeLessThanOrEqual(pad + 0.5)
  c.set(false)
  await wait(600) // 出了至少留 500ms
  expect(rect(button)).toEqual(before)
}

describe('忙碌：Button pending 在原位说，字与宽度不变', () => {
  test('短字：宽高差为 0，转圈在内边距里', () => busyKeepsGeometry('保存草稿'))
  test('长字：宽高差为 0，转圈在内边距里', () => busyKeepsGeometry('同步全部持仓与委托'))
})

// #353：忙碌态统一用 Button 的 pending / spinIcon，字不换、宽度不变；圆钮滑块的忙碌字叠在滑轨上。
describe('忙碌：各件进入 pending 前后宽高不变', () => {
  test('AwaySummary 动作进入 pending：按钮宽高不变', async () => {
    // 卡片是 inline-size 容器，宽度得由外面给。
    await mount(
      <div style={{ width: 520 }}>
        <AwaySummaryUsage />
      </div>,
    )
    const action = q('[data-slot="away-action"]')
    const before = rect(action)
    await userEvent.click(action)
    await wait(450) // 动作 600ms，300ms 后出转圈
    expect(action.getAttribute('aria-busy')).toBe('true')
    expect(document.querySelector('[data-slot="away-action"] [data-slot="button-spinner"]')).not.toBeNull()
    const during = rect(action)
    expect({ width: during.width, height: during.height }).toEqual({ width: before.width, height: before.height })
  })

  test('AgentRecap 动作进入 pending：按钮宽高不变', async () => {
    await mount(
      <div style={{ width: 900 }}>
        <AgentRecapUsage />
      </div>,
    )
    const action = q('[data-slot="recap-card"] [data-variant="primary"]')
    const before = rect(action)
    await userEvent.click(action)
    await wait(450)
    expect(action.getAttribute('aria-busy')).toBe('true')
    const during = rect(action)
    expect({ width: during.width, height: during.height }).toEqual({ width: before.width, height: before.height })
  })

  test('RefreshControl 进入 refreshing：刷新钮与整条宽高不变，倒计时常驻', async () => {
    const c = controlled(false, (refreshing) => (
      <RefreshControl
        options={[
          { value: 10_000, label: '10 秒' },
          { value: 0, label: '不刷新' },
        ]}
        interval={10_000}
        onIntervalChange={() => undefined}
        lastRefreshed={Date.now()}
        onRefresh={() => undefined}
        refreshing={refreshing}
        labels={{ interval: '自动刷新', refresh: '立即刷新', last: '上次', next: '下次' }}
      />
    ))
    await mount(c.node)
    const now = q('[data-slot="refresh-now"]')
    const bar = q('[data-slot="refresh-control"]')
    const before = { now: rect(now), bar: rect(bar) }
    c.set(true)
    await wait(100)
    expect(now.getAttribute('aria-busy')).toBe('true')
    expect(q('[data-slot="refresh-countdown"]').getAttribute('aria-hidden')).toBe('true')
    expect(rect(now)).toEqual(before.now)
    expect({ width: rect(bar).width, height: rect(bar).height }).toEqual({
      width: before.bar.width,
      height: before.bar.height,
    })
  })

  test('PowerOffSlide 进入忙碌：整件宽高不变，忙碌字叠在滑轨上', async () => {
    await mount(
      <PowerOffSlide label="滑动全部平仓" busyLabel="平仓中…" icon={<span>⏻</span>} onConfirm={() => undefined} />,
    )
    const root = q('[data-slot="power-off-slide"]')
    const before = rect(root)
    q('[data-slot="power-off-slide-knob"]').focus()
    await userEvent.keyboard('{Enter}')
    await wait(500)
    expect(root.dataset.busy).toBe('true')
    expect(q('[data-slot="power-off-slide-busy"]').textContent).toBe('平仓中…')
    const during = rect(root)
    expect({ width: during.width, height: during.height }).toEqual({ width: before.width, height: before.height })
  })

  test('HoldToConfirm 确认前后：宽度不变（两段字叠放）', async () => {
    await mount(
      <div style={{ display: 'flex', gap: 8 }}>
        <HoldToConfirm
          holdMs={150}
          labels={{ hint: '按住确认', confirmed: '已全部平仓并撤销挂单' }}
          onConfirm={() => undefined}
        >
          平仓
        </HoldToConfirm>
        <span data-testid="next">邻居</span>
      </div>,
    )
    const hold = q('.k-hold')
    const before = rect(hold)
    const nextBefore = rect(q('[data-testid="next"]'))
    hold.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }))
    await wait(400)
    expect(hold.dataset.phase).toBe('done')
    expect(rect(hold).width).toBe(before.width)
    expect(rect(q('[data-testid="next"]')).left).toBe(nextBefore.left)
    hold.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }))
  })
})

// #353：时有时无的记号常驻占位（visibility: hidden），切换时自己与邻居不挪。
describe('记号占位：涨跌箭头、排序箭头常驻', () => {
  test('ToneText 在 up、flat、down 之间切换：自身宽度不变', async () => {
    const c = controlled<'up' | 'flat' | 'down'>('up', (tone) => (
      <div>
        <ToneText tone={tone} arrow data-testid="tone">
          1.23%
        </ToneText>
      </div>
    ))
    await mount(c.node)
    const el = q('[data-testid="tone"]')
    const up = rect(el).width
    c.set('flat')
    await frame()
    const flat = rect(el).width
    c.set('down')
    await frame()
    const down = rect(el).width
    expect(flat).toBe(up)
    expect(down).toBe(up)
  })

  test('DataGrid 排序切换：列名的 left 不变', async () => {
    await mount(<DataGridUsage />)
    const name = () => q('[role="columnheader"] .k-grid-head-name')
    const before = rect(name()).left
    await userEvent.click(q('[role="columnheader"] button'))
    await frame()
    expect(
      document.querySelector(
        '[role="columnheader"][aria-sort="ascending"], [role="columnheader"][aria-sort="descending"]',
      ),
    ).not.toBeNull()
    expect(rect(name()).left).toBe(before)
  })
})

// #353：DeleteButton 的展开是浮层，原位只占 30px。
describe('原地确认：展开不推邻居', () => {
  test('DeleteButton 进入 armed：右边兄弟元素的 left 不变', async () => {
    await mount(
      <div style={{ display: 'flex', gap: 8, padding: '0 120px' }}>
        <DeleteButton label="删除工作区" labels={{ confirm: '确认删除', cancel: '取消' }} />
        <span data-testid="right">右邻</span>
      </div>,
    )
    const right = q('[data-testid="right"]')
    const before = rect(right).left
    await userEvent.click(q('[aria-label="删除工作区"]'))
    const lefts = await sample(() => rect(right).left, 500)
    expect(q('[data-slot="delete-button"]').dataset.phase).toBe('armed')
    expect(lefts.every((left) => left === before)).toBe(true)
  })
})

// #353：Toast 收起时高度一起折叠，剩下的连续补位，摘节点时不跳。
describe('列表补位：一条收起，剩下的平滑补上', () => {
  test('Toast 收起：剩下那条逐帧连续移动（单帧 ≤ 12px）', async () => {
    const c = controlled<'open' | 'closing' | 'gone'>('open', (state) => (
      <ToastViewport position="top-right">
        {state === 'gone' ? null : (
          <Toast phase={state === 'closing' ? 'closing' : 'open'} data-testid="first">
            第一条：已复制到剪贴板，可以粘贴到别处
          </Toast>
        )}
        <Toast data-testid="second">第二条：委托已提交</Toast>
      </ToastViewport>
    ))
    await mount(c.node)
    const second = q('[data-testid="second"]')
    const start = rect(second).top
    c.set('closing')
    setTimeout(() => c.set('gone'), TOAST_EXIT_MS)
    const tops = [start, ...(await sample(() => rect(second).top, TOAST_EXIT_MS + 300))]
    const end = tops.at(-1)!
    expect(start - end, '第二条补到第一条的位置').toBeGreaterThan(30)
    expect(maxStep(tops), '没有单帧跳变').toBeLessThanOrEqual(12)
  })
})

describe('报错：出现时不推挤，绝不挪动提交按钮', () => {
  // #352 修：FieldError 现在直接挂载，下一个兄弟元素在一帧内被推下约 22px。
  test.fails('FieldError 出现：下一个兄弟元素要么不动，要么平滑撑开（单帧 ≤ 2px）', async () => {
    const c = controlled(false, (invalid) => (
      <div style={{ display: 'grid', gap: 8, width: 240 }}>
        <Field invalid={invalid}>
          <FieldLabel>数量</FieldLabel>
          <Input defaultValue="0" />
          <FieldError>低于最小下单量</FieldError>
        </Field>
        <div data-testid="next">下一项</div>
      </div>
    ))
    await mount(c.node)
    const next = q('[data-testid="next"]')
    const tops = [rect(next).top]
    c.set(true)
    tops.push(...(await sample(() => rect(next).top, 400)))
    expect(maxStep(tops)).toBeLessThanOrEqual(2)
  })

  // #352 修：order-ticket 的错误挂在提交按钮上方，出错时按钮在光标底下被推走。
  test.fails('OrderTicket 出现 issue：提交按钮的 top / left 不变', async () => {
    const c = controlled(250, (available) => (
      <div style={{ width: 320 }}>
        <OrderTicket
          instrument={{
            symbol: 'BTC-USDT-SWAP',
            base: 'BTC',
            quote: 'USDT',
            contractValue: 0.01,
            lotSize: 0.01,
            minSize: 0.01,
            tickSize: 0.1,
            sizeUnit: 'Cont',
          }}
          account={{ available, fees: { open: 0.0005, close: 0.0005 }, maintenanceMarginRate: 0.004 }}
          market={{ last: 60000, bid: 59999.9, ask: 60000.1 }}
          maxLeverage={125}
          defaultLeverage={100}
          marginModes={['isolated', 'cross']}
          defaultAmount="10"
          labels={ORDER_TICKET_LABELS}
          locale="en-US"
          onSubmit={() => undefined}
        />
      </div>
    ))
    await mount(c.node)
    const submit = q('[data-slot="ticket-submit"]')
    expect(document.querySelector('[data-slot="ticket-issue"]')).toBeNull()
    const before = rect(submit)
    c.set(0.01) // 余额不够 → exceeds-available
    await wait(500)
    expect(document.querySelector('[data-slot="ticket-issue"]')).not.toBeNull()
    const after = rect(submit)
    expect({ top: after.top, left: after.left }).toEqual({ top: before.top, left: before.left })
  })
})

describe('展开：一套测量高度，可中途掉头', () => {
  test('Collapsible 展开到一半反向：高度从当前值连续回落，不先跳到满高或 0', async () => {
    await mount(
      <div style={{ width: 240 }}>
        <Collapsible>
          <CollapsibleTrigger>详情</CollapsibleTrigger>
          <CollapsibleContent>
            <div style={{ height: 200 }}>内容</div>
          </CollapsibleContent>
        </Collapsible>
      </div>,
    )
    const trigger = q('[data-slot="collapsible-trigger"]')
    const height = () =>
      document.querySelector('[data-slot="collapsible-content"]')?.getBoundingClientRect().height ?? 0
    await userEvent.click(trigger) // 鼠标触发才有过渡（键盘直接到位）
    const opening = await sample(height, 120)
    const atTurn = opening.at(-1)!
    expect(atTurn, '120ms 时应在半途').toBeGreaterThan(0)
    expect(atTurn).toBeLessThan(200)
    // 掉头用页内的 click()：userEvent 的往返在沙箱里要上百毫秒，等它落地时 snappy 已经冲过满高（过冲），测的就不是「半途掉头」了（#353 修这条的偶发红）。
    // 页内 click() 没有 pointerdown / keydown，不碰 data-instant，仍是鼠标那条有过渡的路。
    trigger.click()
    const closing = await sample(height, 500)
    // 量三件事：掉头后第一帧没冲到满高、也没塌成 0；此后单调回落；全程没有单帧跳变。
    expect(closing[0], '掉头后没冲到满高').toBeLessThan(200)
    expect(closing[0], '掉头后没直接塌成 0').toBeGreaterThan(0)
    expect(
      closing.every((h, i) => i === 0 || h <= closing[i - 1]! + 0.5),
      '掉头后单调回落',
    ).toBe(true)
    expect(maxStep([...opening, ...closing]), '没有单帧跳变').toBeLessThanOrEqual(60)
    expect(closing.at(-1)).toBe(0)
  })
})
