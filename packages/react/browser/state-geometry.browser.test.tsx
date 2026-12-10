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
  Field,
  FieldError,
  FieldLabel,
  Input,
} from '../src/index.ts'
import { DataGrid, OrderTicket, type GridColumn, type GridColumnLayout } from '../src/blocks'
import { ORDER_TICKET_LABELS } from '../gallery/usage/OrderTicketUsage.tsx'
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
    await userEvent.click(trigger)
    const closing = await sample(height, 500)
    // 点击本身要几十毫秒（Playwright 往返），掉头前展开还在继续；所以不量「第一帧等于掉头时」，量三件事：
    // 掉头后第一帧没冲到满高、也没塌成 0；此后单调回落；全程没有单帧跳变。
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

// 表格多选（#355）：表头原地换成选中栏，与表头同高、叠放切换，表体不下移、列宽不变。
type PickRow = { id: string; name: string; qty: number }
const PICK_ROWS: readonly PickRow[] = Array.from({ length: 12 }, (_, i) => ({
  id: `r${i}`,
  name: `Row ${i}`,
  qty: i * 10,
}))
const PICK_COLUMNS: readonly GridColumn<PickRow>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'qty', type: 'quantity', value: (row) => row.qty },
]
const PICK_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: 'Name', width: 160, visible: true },
  { id: 'qty', label: 'Qty', width: 100, visible: true },
]
function PickGrid() {
  return (
    <div style={{ display: 'flex', width: 420, height: 360 }}>
      <DataGrid
        columns={PICK_COLUMNS}
        layout={PICK_LAYOUT}
        rows={PICK_ROWS}
        rowId={(row) => row.id}
        label="Pick"
        selectionActions={() => (
          <button type="button" data-testid="bulk-delete">
            Delete
          </button>
        )}
      />
    </div>
  )
}
const row = (id: string) => q(`[data-row="${id}"]`)
const bar = () => document.querySelector<HTMLElement>('[data-slot="grid-selection-bar"]')
/** 栏打开且看得见（退场淡完前 data-open 已是 false）。 */
const barShown = () => bar()?.dataset.open === 'true' && getComputedStyle(bar()!).visibility === 'visible'

describe('多选：表头原地换成选中栏，表体不下移', () => {
  test('普通点一行、↑↓ 移动是导航：不出选中栏，表头一直在', async () => {
    await mount(<PickGrid />)
    await userEvent.click(row('r0'))
    await wait(300)
    expect(barShown()).toBe(false)
    await userEvent.keyboard('{ArrowDown}')
    await wait(300)
    expect(barShown()).toBe(false)
    expect(getComputedStyle(q('.k-grid-head')).opacity).toBe('1')
  })

  test('选中 1 行前后：第一行与表体的 top 不变，选中栏与表头同高', async () => {
    await mount(<PickGrid />)
    const head = q('.k-grid-head')
    const body = q('[role="rowgroup"]')
    const before = { row: rect(row('r0')).top, body: rect(body).top, head: rect(head) }
    expect(barShown()).toBe(false)
    await userEvent.click(row('r0'), { modifiers: ['Control'] })
    await wait(300)
    expect(barShown()).toBe(true)
    expect(rect(row('r0')).top).toBe(before.row)
    expect(rect(body).top).toBe(before.body)
    const shown = rect(bar()!)
    expect(shown.height).toBe(before.head.height)
    expect(shown.top).toBe(before.head.top)
    expect(rect(head)).toEqual(before.head)
  })

  test('计数从 9 到 10：批量操作按钮的 left 不变', async () => {
    await mount(<PickGrid />)
    await userEvent.click(row('r0'))
    await userEvent.click(row('r8'), { modifiers: ['Shift'] })
    await wait(300)
    expect(q('[data-slot="grid-selection-count"]').textContent).toBe('9 selected')
    const at9 = rect(q('[data-testid="bulk-delete"]'))
    await userEvent.click(row('r9'), { modifiers: ['Shift'] })
    await wait(300)
    expect(q('[data-slot="grid-selection-count"]').textContent).toBe('10 selected')
    const at10 = rect(q('[data-testid="bulk-delete"]'))
    expect(at10.left).toBe(at9.left)
    expect(at10.top).toBe(at9.top)
  })

  test('点选交叉淡入（有中间帧，表头淡到 0）；键盘选直接到位', async () => {
    await mount(<PickGrid />)
    const head = q('.k-grid-head')
    const opacity = (el: Element) => Number(getComputedStyle(el).opacity)
    await userEvent.click(row('r0'), { modifiers: ['Control'] })
    const fading = await sample(() => opacity(bar()!), 250)
    expect(
      fading.some((o) => o > 0 && o < 1),
      '点选：栏有淡入的中间帧',
    ).toBe(true)
    expect(fading.at(-1)).toBe(1)
    expect(opacity(head)).toBe(0)
    await userEvent.keyboard('{Escape}') // 焦点在表上：键盘清空
    await frame()
    expect(opacity(bar()!), 'Esc：栏直接收起').toBe(0)
    expect(opacity(head)).toBe(1)
    await userEvent.keyboard('{Control>}a{/Control}')
    await frame()
    expect(opacity(bar()!), 'Ctrl+A 全选：栏直接到位').toBe(1)
  })

  test('按 Esc：选中栏消失，表头恢复原位，焦点回到表格', async () => {
    await mount(<PickGrid />)
    const head = q('.k-grid-head')
    const before = rect(head)
    await userEvent.click(row('r0'), { modifiers: ['Control'] })
    await wait(300)
    expect(barShown()).toBe(true)
    q('[data-testid="bulk-delete"]').focus()
    await userEvent.keyboard('{Escape}')
    await wait(400)
    expect(barShown()).toBe(false)
    expect(getComputedStyle(head).opacity).toBe('1')
    expect(rect(head)).toEqual(before)
    expect(document.activeElement).toBe(q('[data-slot="data-grid-body"]'))
    expect(q('[role="status"]').textContent).toBe('')
  })
})
