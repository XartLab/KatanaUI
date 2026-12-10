// SPDX-License-Identifier: MIT
// 状态切换的几何不变量（#350，文档站「设计决策 · 状态切换」）：状态在原位变化、布局不跳；能算的先算，手感另做视觉验收。
// 这里只量几何（getBoundingClientRect 与逐帧采样），不截图。
// test.fails 的几条是已知违反、由子票修：修好后它会变红，把 test.fails 改回 test（不要删）。
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { useLayoutEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import {
  AgentMap,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DeleteButton,
  Field,
  FieldError,
  FieldLabel,
  InlineEdit,
  HoldToConfirm,
  HudBrackets,
  HudLayer,
  HudStage,
  Input,
  PowerOffSlide,
  RefreshControl,
  TOAST_EXIT_MS,
  Toast,
  ToastViewport,
} from '../src/index.ts'
import {
  DataGrid,
  OrderTicket,
  SwapPanel,
  type GridColumn,
  type GridColumnLayout,
  type SwapStatus,
} from '../src/blocks'
import { ToneText } from '../src/quotes/tone-text.tsx'
import { ORDER_TICKET_LABELS } from '../gallery/usage/OrderTicketUsage.tsx'
import { AgentRecapUsage } from '../gallery/usage/AgentRecapUsage.tsx'
import { AwaySummaryUsage } from '../gallery/usage/AwaySummaryUsage.tsx'
import { DataGridUsage } from '../gallery/usage/DataGridUsage.tsx'
import { HoloDepthUsage } from '../gallery/usage/HoloDepthUsage.tsx'
import { mount } from './render.tsx'
import { AGENT_MAP_LABELS } from '../gallery/pages/agent-map.tsx'
import type { AgentMapActivity, AgentMapAgent, AgentMapCounter } from '../src/index.ts'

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
  // #352 修好：FieldError 默认 expand（0fr → 1fr 撑开），以前直接挂载，下一个兄弟元素在一帧内被推下约 22px。
  test('FieldError 出现：下一个兄弟元素平滑撑开，不在一帧里跳（单帧 ≤ 总位移三分之一）', async () => {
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
    // 撑开走 snappy 弹簧（--dur-snappy 333ms）：22px 的错误最快的一帧约 3.4px，「单帧 ≤ 2px」对弹簧做不到；
    // 量的是「没在一帧里跳」：最大一帧不超过总位移的三分之一（直接挂载是一帧走完 100%），且最后确实撑开了。
    const total = tops.at(-1)! - tops[0]!
    expect(total, '最后撑开了').toBeGreaterThan(0)
    expect(maxStep(tops)).toBeLessThanOrEqual(Math.max(2, total / 3))
  })

  test('FieldError reserve=line 出现：下一个兄弟元素一动不动', async () => {
    const c = controlled(false, (invalid) => (
      <div style={{ display: 'grid', gap: 8, width: 240 }}>
        <Field invalid={invalid}>
          <FieldLabel>数量</FieldLabel>
          <Input defaultValue="0" />
          <FieldError reserve="line">低于最小下单量</FieldError>
        </Field>
        <div data-testid="next">下一项</div>
      </div>
    ))
    await mount(c.node)
    const next = q('[data-testid="next"]')
    const tops = [rect(next).top]
    c.set(true)
    tops.push(...(await sample(() => rect(next).top, 300)))
    expect(maxStep(tops)).toBe(0)
    expect(q('[data-slot="field-error"]').getAttribute('role')).toBe('alert')
  })

  // #352 修好：错误移到提交按钮下方撑开；以前挂在按钮上方，出错时按钮在光标底下被推走。
  test('OrderTicket 出现 issue：提交按钮的 top / left 不变', async () => {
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

describe('原位切换：进出编辑、出错，旁边的东西不挪', () => {
  test('InlineEdit 进入、退出编辑：后面兄弟元素的 left 不变', async () => {
    await mount(
      <div>
        <InlineEdit
          value="自选一组"
          label="分组名"
          onSave={() => undefined}
          labels={{ editHint: '点按改名', save: '保存', cancel: '取消', failed: (v) => `没存上：${v}`, retry: '重试' }}
        />
        <span data-testid="after">之后的字</span>
      </div>,
    )
    const after = q('[data-testid="after"]')
    const before = rect(after).left
    await userEvent.click(q('.k-inedit-display'))
    await frame()
    expect(document.querySelector('.k-inedit-input'), '进了编辑').not.toBeNull()
    expect(rect(after).left, '编辑中').toBe(before)
    await userEvent.keyboard('{Escape}')
    await frame()
    expect(document.querySelector('.k-inedit-input'), '退出了编辑').toBeNull()
    expect(rect(after).left, '退出后').toBe(before)
  })

  test('SwapPanel 出错前后：主按钮的 top / left 不变', async () => {
    const c = controlled<{ status: SwapStatus; error?: string }>({ status: 'ready' }, ({ status, error }) => (
      <div style={{ width: 360 }}>
        <SwapPanel
          amount="1000"
          onAmountChange={() => undefined}
          from={{ symbol: 'CNH', balance: 25000 }}
          to={{ symbol: 'USD' }}
          quote={{ output: 138.2, rate: 0.1382 }}
          status={status}
          error={error}
          labels={{
            pay: '卖出',
            receive: '买入',
            balance: '余额',
            max: '全部',
            flip: '对调两边',
            chooseAsset: '更换{side}币种，当前 {symbol}',
            rate: '汇率',
            fee: '手续费',
            impact: '冲击',
            slippage: '滑点',
            submit: '确认换汇',
            retry: '重新提交报价',
            expires: '报价有效期',
          }}
          onFlip={() => undefined}
          onSubmit={() => undefined}
        />
      </div>
    ))
    await mount(c.node)
    const submit = q('[data-slot="swap-submit"]')
    const before = rect(submit)
    c.set({ status: 'submitting' })
    await wait(400)
    expect(rect(submit), '提交中：宽高与位置不变').toEqual(before)
    c.set({ status: 'error', error: '报价已过期，请重新提交' })
    await wait(500)
    expect(q('[data-slot="swap-error"]').textContent).toContain('报价已过期')
    const after = rect(submit)
    expect({ top: after.top, left: after.left, width: after.width }).toEqual({
      top: before.top,
      left: before.left,
      width: before.width,
    })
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
    // 两次点击都用页内的 click()：userEvent 的往返在沙箱里要上百毫秒，等它落地时 snappy 可能已经走完，测的就不是「半途掉头」了（#367 查出的偶发红）。
    // 页内 click() 没有 pointerdown / keydown，不碰 data-instant，仍是鼠标那条有过渡的路。掉头点不按固定时刻，按量到的高度：走到 20%–80% 就掉头。
    trigger.click()
    const opening: number[] = []
    const deadline = performance.now() + 1000
    while (performance.now() < deadline) {
      await frame()
      const h = height()
      opening.push(h)
      if (h >= 40 && h <= 160) break
    }
    const atTurn = opening.at(-1)!
    expect(atTurn, '展开中途能停在 20%–80%').toBeGreaterThanOrEqual(40)
    expect(atTurn).toBeLessThanOrEqual(160)
    trigger.click()
    const closing = await sample(height, 500)
    // 量三件事：掉头后第一帧接着当前高度（没冲到满高、也没塌成 0）；此后单调回落；全程没有单帧跳变。
    expect(Math.abs(closing[0]! - atTurn), '掉头的第一帧接着当前高度').toBeLessThanOrEqual(40)
    expect(closing[0], '掉头后没冲到满高').toBeLessThan(200)
    expect(closing[0], '掉头后没直接塌成 0').toBeGreaterThan(0)
    expect(
      closing.every((h, i) => i === 0 || h <= closing[i - 1]! + 0.5),
      '掉头后单调回落',
    ).toBe(true)
    expect(maxStep([...opening, ...closing]), '没有单帧跳变').toBeLessThanOrEqual(60)
    expect(closing.at(-1)).toBe(0)
  })

  test('展开后不裁焦点环：面板 overflow 是 clip 且给 4px 余量（贴边输入框的 2px 描边 + 2px 偏移）', async () => {
    await mount(
      <Collapsible defaultOpen>
        <CollapsibleTrigger>详情</CollapsibleTrigger>
        <CollapsibleContent>
          <Input defaultValue="1" />
        </CollapsibleContent>
      </Collapsible>,
    )
    const panel = getComputedStyle(q('[data-slot="collapsible-content"]'))
    expect(panel.overflowY).toBe('clip')
    expect(parseFloat(panel.getPropertyValue('overflow-clip-margin'))).toBeGreaterThanOrEqual(4)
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

// HoloDepth（#371）：2.5D 视差只动 transform。三层 HUD 卡（远 0.35、中 0.7、近 1）按「深度 × 指针偏移」反向平移，件自己不动，指针离开归位。
describe('视差：HoloDepth 的 HUD 卡按深度反向平移，件自身不动', () => {
  /** 每张 HUD 卡相对件左上角的 left / top（外层 motion.div，只吃视差的 translate）；相对件量，指针移入时页面滚动不算位移。 */
  const huds = () => {
    const at = root().getBoundingClientRect()
    return [...document.querySelectorAll<HTMLElement>('[data-slot="holo-depth-hud"]')].map((el) => {
      const r = rect(el)
      return { depth: el.dataset.depth!, left: r.left - at.left, top: r.top - at.top, width: r.width, height: r.height }
    })
  }
  const root = () => q('[data-slot="holo-depth"]')
  const mountHolo = async () => {
    await mount(
      <div style={{ width: 640 }}>
        <HoloDepthUsage />
      </div>,
    )
    await wait(200)
  }
  const moveTo = (fx: number, fy: number) => {
    const box = root().getBoundingClientRect()
    return userEvent.hover(root(), { position: { x: box.width * fx, y: box.height * fy } })
  }

  test('指针移到右下：三层 HUD 卡的位移按深度递增、方向朝左上，与深度成比例', async () => {
    await mountHolo()
    const before = huds()
    expect(before.map((h) => h.depth).toSorted()).toEqual(['far', 'mid', 'mid', 'near'])
    await moveTo(0.95, 0.95)
    await wait(1500) // settle 弹簧 783ms，留余量
    const after = huds()
    const shift = after.map((h, i) => ({ depth: h.depth, dx: h.left - before[i]!.left, dy: h.top - before[i]!.top }))
    const by = (depth: string) => shift.find((s) => s.depth === depth)!
    const [far, mid, near] = [by('far'), by('mid'), by('near')]
    for (const s of [far, mid, near]) {
      expect(s.dx, `${s.depth} 往左（与指针相反）`).toBeLessThan(0)
      expect(s.dy, `${s.depth} 往上（与指针相反）`).toBeLessThan(0)
    }
    expect(Math.abs(far.dx)).toBeLessThan(Math.abs(mid.dx))
    expect(Math.abs(mid.dx)).toBeLessThan(Math.abs(near.dx))
    // 与深度成比例：位移 ÷ 深度在三层之间差不到 1px（指针在 0.95 处，近层位移约 16px）。
    const perDepth = [far.dx / 0.35, mid.dx / 0.7, near.dx / 1]
    expect(Math.max(...perDepth) - Math.min(...perDepth)).toBeLessThan(1)
    // 上限：最近一层不超过 18px。
    expect(Math.abs(near.dx)).toBeLessThanOrEqual(18.5)
  })

  test('指针移动前后：件自身的 rect 不变，线框按新相机重算', async () => {
    await mountHolo()
    // 相对外框量：指针移入时页面可能滚动，滚动不算件在动。
    const own = () => {
      const r = rect(root())
      const f = rect(q('[data-testid="frame"]'))
      return { top: r.top - f.top, left: r.left - f.left, width: r.width, height: r.height }
    }
    const box = own()
    const price = () => document.querySelector('[data-slot="holo-depth"] svg defs path.hd-ink')!.getAttribute('d')
    const pathBefore = price()
    await moveTo(0.1, 0.2)
    const during: string[] = []
    await sample(() => during.push(JSON.stringify(own())), 600)
    await wait(900)
    expect(new Set(during).size, '移动过程中每一帧 rect 都没变').toBe(1)
    expect(own()).toEqual(box)
    expect(price(), '相机转了，价格线换了一条').not.toBe(pathBefore)
  })

  test('减少动态效果（data-motion=reduce）：指针移动时 HUD 卡与线框都不动', async () => {
    document.documentElement.dataset.motion = 'reduce'
    await mountHolo()
    const before = huds()
    const price = () => document.querySelector('[data-slot="holo-depth"] svg defs path.hd-ink')!.getAttribute('d')
    const pathBefore = price()
    await moveTo(0.95, 0.95)
    await wait(900)
    expect(huds()).toEqual(before)
    expect(price()).toBe(pathBefore)
  })

  test('指针离开：HUD 卡与相机都回到正中', async () => {
    await mountHolo()
    const before = huds()
    const price = () => document.querySelector('[data-slot="holo-depth"] svg defs path.hd-ink')!.getAttribute('d')
    const pathBefore = price()
    await moveTo(0.9, 0.1)
    await wait(1200)
    expect(huds()).not.toEqual(before)
    await userEvent.hover(document.body, { position: { x: 0, y: 0 }, force: true })
    await wait(1800)
    const after = huds()
    after.forEach((h, i) => {
      expect(Math.abs(h.left - before[i]!.left), `${h.depth} 横向归位`).toBeLessThan(0.5)
      expect(Math.abs(h.top - before[i]!.top), `${h.depth} 纵向归位`).toBeLessThan(0.5)
    })
    expect(price(), '相机回到原位，价格线与初始一致').toBe(pathBefore)
  })
})

// HUD 套件（#373）：HudLayer 的视差只动 transform，位移 = 深度 × 指针偏移 × 18px、方向与指针相反；HudBrackets 收拢只动四个角的 translate，框自己不动。
describe('HUD 套件：视差按深度、取景框不挪自己', () => {
  const DEPTHS = [0.35, 0.7, 1] as const
  const stage = () => q('[data-slot="hud-stage"]')
  /** 每层相对舞台左上角的位置（指针移入时页面滚动不算位移）。 */
  const layers = () => {
    const at = stage().getBoundingClientRect()
    return [...document.querySelectorAll<HTMLElement>('[data-slot="hud-layer"]')].map((el) => {
      const r = el.getBoundingClientRect()
      return { depth: Number(el.dataset.depth), left: r.left - at.left, top: r.top - at.top }
    })
  }
  const mountStage = async () => {
    await mount(
      <HudStage style={{ position: 'relative', width: 600, height: 340 }}>
        {DEPTHS.map((d, i) => (
          <HudLayer
            key={d}
            data-depth={d}
            defocus={false}
            depth={d}
            style={{ position: 'absolute', left: 40 + i * 180, top: 120, width: 120, height: 60 }}
          />
        ))}
      </HudStage>,
    )
    await wait(100)
  }
  const moveTo = (fx: number, fy: number) => {
    const box = stage().getBoundingClientRect()
    return userEvent.hover(stage(), { position: { x: box.width * fx, y: box.height * fy } })
  }

  test('HudLayer 的位移按深度递增', async () => {
    await mountStage()
    const before = layers()
    await moveTo(0.95, 0.95)
    await wait(1500) // settle 弹簧 783ms，留余量
    const shift = layers().map((l, i) => ({ depth: l.depth, dx: l.left - before[i]!.left, dy: l.top - before[i]!.top }))
    for (const s of shift) {
      expect(s.dx, `深度 ${s.depth} 往左（与指针相反）`).toBeLessThan(0)
      expect(s.dy, `深度 ${s.depth} 往上（与指针相反）`).toBeLessThan(0)
      expect(Math.abs(s.dx), `深度 ${s.depth} 不超过 深度 × 18px`).toBeLessThanOrEqual(s.depth * 18 + 0.5)
    }
    for (let i = 1; i < shift.length; i += 1) {
      expect(Math.abs(shift[i]!.dx), '横向位移按深度递增').toBeGreaterThan(Math.abs(shift[i - 1]!.dx))
      expect(Math.abs(shift[i]!.dy), '纵向位移按深度递增').toBeGreaterThan(Math.abs(shift[i - 1]!.dy))
    }
    // 与深度成比例：位移 ÷ 深度在三层之间差不到 1px。
    const perDepth = shift.map((s) => s.dx / s.depth)
    expect(Math.max(...perDepth) - Math.min(...perDepth)).toBeLessThan(1)
    // 指针离开：收回原位。
    await userEvent.hover(document.body, { position: { x: 0, y: 0 }, force: true })
    await wait(1800)
    layers().forEach((l, i) => {
      expect(Math.abs(l.left - before[i]!.left), `深度 ${l.depth} 横向归位`).toBeLessThan(0.5)
      expect(Math.abs(l.top - before[i]!.top), `深度 ${l.depth} 纵向归位`).toBeLessThan(0.5)
    })
  })

  test('HudBrackets 收拢前后自身 rect 不变', async () => {
    const c = controlled('600519.XSHG', (code) => (
      <HudBrackets lockKey={code}>
        <span style={{ font: '400 24px / 1 var(--font-mono)' }}>1712.40</span>
      </HudBrackets>
    ))
    await mount(c.node)
    const box = () => {
      const r = rect(q('[data-slot="hud-brackets"]'))
      const f = rect(q('[data-testid="frame"]'))
      return { top: r.top - f.top, left: r.left - f.left, width: r.width, height: r.height }
    }
    const corner = () => rect(q('.k-hud-bracket[data-corner="tl"]'))
    const before = box()
    const cornerBefore = corner()
    c.set('000001.XSHE')
    const during: string[] = []
    const cornerLeft: number[] = []
    await sample(() => {
      during.push(JSON.stringify(box()))
      return cornerLeft.push(corner().left - cornerBefore.left)
    }, 600)
    expect(new Set(during).size, '收拢的每一帧框的 rect 都没变').toBe(1)
    expect(box()).toEqual(before)
    // 真的收拢过：左上角先在外侧（左边）最多 8px，最后回到原位。
    expect(Math.min(...cornerLeft), '左上角从外侧进来').toBeLessThan(-1)
    expect(Math.min(...cornerLeft)).toBeGreaterThanOrEqual(-8.5)
    expect(Math.abs(corner().left - cornerBefore.left), '锁定后回到原位').toBeLessThan(0.5)
  })
})

// AgentMap（#373）：计数变长不挤邻居；新动态进来时旧条目逐帧下移；参与者移动时标签逐帧滑过去（settle 弹簧，不瞬移）。
describe('AgentMap：计数不挤邻居、动态补位连续、参与者滑动连续', () => {
  const GRID = { cols: 30, rows: 12 }
  const mapOf = (agents: AgentMapAgent[], counters: AgentMapCounter[], activity: AgentMapActivity[]) => (
    <AgentMap
      cells={[]}
      cols={GRID.cols}
      rows={GRID.rows}
      agents={agents}
      counters={counters}
      activity={activity}
      labels={AGENT_MAP_LABELS}
    />
  )
  const AGENT: AgentMapAgent = { id: 'grid', name: 'grid-mm', x: 2, y: 5, state: 'running' }
  const item = (id: string): AgentMapActivity => ({ id, who: 'grid-mm', verb: 'tuned', what: id, at: '02:15' })

  test('计数从 999 变到 1,000：计数后面的兄弟元素（说明、下一个计数）left 不变', async () => {
    const counters = (v: number): AgentMapCounter[] => [
      { id: 'fixes', value: v, label: 'fixes' },
      { id: 'additions', value: 2550, label: 'additions' },
    ]
    const c = controlled(999, (v) => mapOf([AGENT], counters(v), []))
    await mount(c.node)
    const label = () => document.querySelectorAll<HTMLElement>('[data-slot="agent-map-counter-label"]')[0]!
    const next = () => document.querySelectorAll<HTMLElement>('[data-slot="agent-map-counter"]')[1]!
    const before = { label: rect(label()).left, next: rect(next()).left }
    c.set(1000)
    const lefts = await sample(() => rect(label()).left, 500)
    const nexts = await sample(() => rect(next()).left, 300)
    expect(q('[data-slot="agent-map-counter-value"]').textContent).toBe('1,000')
    expect(new Set(lefts), '说明的 left 每一帧都没变').toEqual(new Set([before.label]))
    expect(new Set(nexts), '下一个计数的 left 每一帧都没变').toEqual(new Set([before.next]))
  })

  test('新动态进来：已有条目逐帧连续下移一行，不在一帧里跳到位', async () => {
    const c = controlled([item('a1'), item('a0')], (activity) => mapOf([AGENT], [], activity))
    await mount(c.node)
    const list = q('[data-slot="agent-map-activity"] ul')
    const top = () => {
      const row = [...document.querySelectorAll<HTMLElement>('[data-slot="agent-map-activity-item"]')].find((el) =>
        el.textContent?.includes('a1'),
      )!
      return rect(row).top - rect(list).top
    }
    const start = top()
    c.set([item('a2'), item('a1'), item('a0')])
    const tops = await sample(top, 900)
    const end = tops.at(-1)!
    const distance = end - start
    expect(distance, '下移了一行').toBeGreaterThan(10)
    const between = tops.filter((t) => t > start + 0.5 && t < end - 0.5)
    expect(between.length, '中间至少经过 3 帧').toBeGreaterThanOrEqual(3)
    expect(maxStep([start, ...tops]), '相邻两帧最大跳变不到一半路程').toBeLessThan(distance / 2)
  })

  test('参与者移动：名字标签逐帧连续移动到新位置（settle 弹簧）', async () => {
    const c = controlled(2, (x) => mapOf([{ ...AGENT, x }], [], []))
    await mount(c.node)
    const field = q('[data-slot="agent-map-field"]')
    const left = () => rect(q('[data-slot="agent-map-label"]')).left - rect(field).left
    const dot = () => rect(q('[data-slot="agent-map-agent"]')).left - rect(field).left
    const start = { label: left(), dot: dot() }
    c.set(14)
    const lefts = await sample(left, 1200)
    const end = lefts.at(-1)!
    // 12 格 × 6px = 72px。
    expect(end - start.label).toBeCloseTo(72, 0)
    expect(dot() - start.dot).toBeCloseTo(72, 0)
    const between = lefts.filter((x) => x > start.label + 0.5 && x < end - 0.5)
    expect(between.length, '中间至少经过 5 帧').toBeGreaterThanOrEqual(5)
    expect(maxStep([start.label, ...lefts]), '相邻两帧最大跳变不到一半路程').toBeLessThan(36)
  })

  test('减少动态效果（data-motion=reduce）：参与者直接到位', async () => {
    document.documentElement.dataset.motion = 'reduce'
    const c = controlled(2, (x) => mapOf([{ ...AGENT, x }], [], []))
    await mount(c.node)
    const field = q('[data-slot="agent-map-field"]')
    const left = () => rect(q('[data-slot="agent-map-label"]')).left - rect(field).left
    const start = left()
    c.set(14)
    // 100ms：弹簧（settle 约 783ms）此时还在半路，直接到位的已经到了。
    await wait(100)
    expect(left() - start).toBeCloseTo(72, 0)
  })

  test('高频刷新（1 秒内第二次移动）：直接到位，不播弹簧', async () => {
    const c = controlled(2, (x) => mapOf([{ ...AGENT, x }], [], []))
    await mount(c.node)
    const field = q('[data-slot="agent-map-field"]')
    const left = () => rect(q('[data-slot="agent-map-label"]')).left - rect(field).left
    const start = left()
    c.set(8)
    await wait(200)
    c.set(14)
    // 100ms：弹簧（settle 约 783ms）此时还在半路，直接到位的已经到了。
    await wait(100)
    expect(left() - start).toBeCloseTo(72, 0)
  })
})
