// SPDX-License-Identifier: MIT
// 状态切换的几何不变量（#350，文档站「设计决策 · 状态切换」）：状态在原位变化、布局不跳；能算的先算，手感另做视觉验收。
// 这里只量几何（getBoundingClientRect 与逐帧采样），不截图。
// test.fails 的几条是已知违反、由子票修：修好后它会变红，把 test.fails 改回 test（不要删）。
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { useLayoutEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DeleteButton,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Field,
  FieldError,
  FieldLabel,
  InlineEdit,
  HoldToConfirm,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PowerOffSlide,
  RefreshControl,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  TOAST_EXIT_MS,
  Toast,
  ToastViewport,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../src/index.ts'
import { LcdTooltip } from '../src/lib/chart/chart-kit/lcd-tooltip.tsx'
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
import { mount } from './render.tsx'
import { settled } from './settle.ts'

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

// ---------------------------------------------------------------------------------------------------------------------
// #382 浮层避让（vibedesign 026）：能算的先算——几组视口 × 触发器贴四边 / 四角，浮层矩形离视窗四边 ≥ 16px、离触发器 8px（翻转后同样）、
// 超长时高 ≤ 可用高度且内部可滚；Dialog 超长时标题与操作行都在视窗内；跟随光标的气泡在换边线上有 24px 回差；固定栏、Toast、滚走即藏。
// 容差 ±1px（亚像素取整）。手感与视觉归用户验收，这里只量几何。
// 触发器贴边留 2px：mount 把鼠标停在 (0,0)，贴着 (0,0) 会让悬停类浮层在测试开始前就开了。
// ---------------------------------------------------------------------------------------------------------------------

const EDGE = 16
const OFFSET = 8
const TOL = 1
const VIEWPORTS: readonly (readonly [number, number])[] = [
  [480, 320],
  [1000, 700],
]
const TRIGGER = { width: 44, height: 28 } as const
/** 触发器的八个落脚处（贴四边、贴四角），inset 是离视窗边的距离。 */
function spots(vw: number, vh: number) {
  const inset = 2
  const right = vw - TRIGGER.width - inset
  const bottom = vh - TRIGGER.height - inset
  const midX = Math.round((vw - TRIGGER.width) / 2)
  const midY = Math.round((vh - TRIGGER.height) / 2)
  return {
    'top-left': { left: inset, top: inset },
    top: { left: midX, top: inset },
    'top-right': { left: right, top: inset },
    left: { left: inset, top: midY },
    right: { left: right, top: midY },
    'bottom-left': { left: inset, top: bottom },
    bottom: { left: midX, top: bottom },
    'bottom-right': { left: right, top: bottom },
  } as const
}
type Spot = keyof ReturnType<typeof spots>
const triggerStyle = (spot: { left: number; top: number }) =>
  ({ position: 'fixed', left: spot.left, top: spot.top, width: TRIGGER.width, height: TRIGGER.height }) as const

const viewportSize = () => ({
  width: document.documentElement.clientWidth,
  height: document.documentElement.clientHeight,
})
/** 矩形离视窗四边的距离。 */
function edgeGaps(r: DOMRect) {
  const { width, height } = viewportSize()
  return { top: r.top, left: r.left, right: width - r.right, bottom: height - r.bottom }
}
/** 浮层与触发器在主轴上的间隔（按 Radix 写在内容上的 data-side 判断浮层在哪一边）。 */
function gapToTrigger(content: Element, trigger: Element) {
  const c = content.getBoundingClientRect()
  const t = trigger.getBoundingClientRect()
  switch (content.getAttribute('data-side')) {
    case 'top':
      return t.top - c.bottom
    case 'bottom':
      return c.top - t.bottom
    case 'left':
      return t.left - c.right
    case 'right':
      return c.left - t.right
    default:
      throw new Error('内容上没有 data-side')
  }
}

/** 逐个视口、逐个落脚处：挂上、打开、等静止，再交给 check 量；失败信息带上视口与落脚处。 */
async function sweepOverlay(
  contentSelector: string,
  build: (spot: { left: number; top: number }) => ReactNode,
  open: (trigger: HTMLElement) => Promise<void>,
  check: (content: HTMLElement, trigger: HTMLElement, where: string) => void,
) {
  // 量的是落点，不是入场动画：减少动态效果（120ms 线性）让每一格几十个挂载快一些。
  document.documentElement.dataset.motion = 'reduce'
  for (const [vw, vh] of VIEWPORTS) {
    await page.viewport(vw, vh)
    for (const [name, spot] of Object.entries(spots(vw, vh))) {
      // 大视口里四边的落脚处与小视口里的同一类（贴边、居中），只留四个角：贴边的几何小视口里已经全量；快速模式一分钟的预算。
      if (vw > 600 && !name.includes('-')) continue
      const where = `${vw}x${vh} ${name as Spot}`
      await mount(build(spot))
      const trigger = q('[data-testid="anchor"]')
      await open(trigger)
      await settled({ frames: 1 })
      check(q(contentSelector), trigger, where)
    }
  }
}

/** 通用判定：四边 ≥ 16、离触发器 8、高度不超过可用高度。 */
function expectRoomAndOffset(content: HTMLElement, trigger: HTMLElement, where: string) {
  const r = content.getBoundingClientRect()
  const gaps = edgeGaps(r)
  for (const [edge, gap] of Object.entries(gaps)) {
    expect(gap, `${where}：浮层离视窗${edge}边 ${gap}px，要 ≥ 16`).toBeGreaterThanOrEqual(EDGE - TOL)
  }
  expect(
    Math.abs(gapToTrigger(content, trigger) - OFFSET),
    `${where}：离触发器 ${gapToTrigger(content, trigger)}px，要 8`,
  ).toBeLessThanOrEqual(TOL)
  expect(r.height, `${where}：高 ${r.height} 超过可用高度`).toBeLessThanOrEqual(viewportSize().height - 2 * EDGE + TOL)
}

const click = (trigger: HTMLElement) => userEvent.click(trigger)
const hover = (trigger: HTMLElement) => userEvent.hover(trigger)
const lines = (count: number) =>
  Array.from({ length: count }, (_, i) => <p key={i}>第 {i + 1} 行：浮层里的一行说明文字</p>)

describe('浮层避让：几组视口 × 触发器贴四边与四角，离视窗 ≥ 16px、离触发器 8px', () => {
  test('Popover：四边 ≥ 16，离触发器 8（翻转后同样）', () =>
    sweepOverlay(
      '[data-slot="popover-content"]',
      (spot) => (
        <Popover>
          <PopoverTrigger data-testid="anchor" style={triggerStyle(spot)}>
            开
          </PopoverTrigger>
          <PopoverContent>{lines(3)}</PopoverContent>
        </Popover>
      ),
      click,
      expectRoomAndOffset,
    ))

  test('DropdownMenu：四边 ≥ 16，离触发器 8（翻转后同样）', () =>
    sweepOverlay(
      '[data-slot="dropdown-menu-content"]',
      (spot) => (
        <DropdownMenu>
          <DropdownMenuTrigger data-testid="anchor" style={triggerStyle(spot)}>
            开
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {['一', '二', '三', '四', '五'].map((name) => (
              <DropdownMenuItem key={name}>菜单项{name}</DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      click,
      expectRoomAndOffset,
    ))

  test('Tooltip：四边 ≥ 16，离触发器 8（翻转后同样）', () =>
    sweepOverlay(
      '[data-slot="tooltip-content"]',
      (spot) => (
        <TooltipProvider delayDuration={0} skipDelayDuration={0}>
          <Tooltip>
            <TooltipTrigger data-testid="anchor" style={triggerStyle(spot)}>
              开
            </TooltipTrigger>
            <TooltipContent>这是一句比触发器宽得多的提示文字，用来逼出平移</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
      hover,
      expectRoomAndOffset,
    ))

  test('Select：四边 ≥ 16，离触发器 8（翻转后同样）', () =>
    sweepOverlay(
      '[data-slot="select-content"]',
      (spot) => (
        <Select>
          <SelectTrigger data-testid="anchor" style={{ ...triggerStyle(spot), minWidth: 0 }}>
            <SelectValue placeholder="选" />
          </SelectTrigger>
          <SelectContent>
            {['甲', '乙', '丙', '丁'].map((name) => (
              <SelectItem key={name} value={name}>
                选项{name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
      click,
      expectRoomAndOffset,
    ))

  test('HoverCard：四边 ≥ 16，离触发器 8（翻转后同样）', () =>
    sweepOverlay(
      '[data-slot="hover-card-content"]',
      (spot) => (
        <HoverCard openDelay={0} closeDelay={0}>
          <HoverCardTrigger data-testid="anchor" style={triggerStyle(spot)}>
            开
          </HoverCardTrigger>
          <HoverCardContent>{lines(2)}</HoverCardContent>
        </HoverCard>
      ),
      hover,
      expectRoomAndOffset,
    ))
})

describe('浮层避让：放不下时限高、内部滚动，截断边渐隐', () => {
  test('Popover 超长内容：高 ≤ 可用高度、能滚、底下渐隐，滚到底换成顶上渐隐', async () => {
    await page.viewport(480, 320)
    await mount(
      <Popover>
        <PopoverTrigger data-testid="anchor" style={triggerStyle({ left: 200, top: 140 })}>
          开
        </PopoverTrigger>
        <PopoverContent>{lines(60)}</PopoverContent>
      </Popover>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="popover-content"]')
    const r = content.getBoundingClientRect()
    expect(r.height).toBeLessThanOrEqual(320 - 2 * EDGE + TOL)
    expect(r.top).toBeGreaterThanOrEqual(EDGE - TOL)
    expect(r.bottom).toBeLessThanOrEqual(320 - EDGE + TOL)
    expect(content.scrollHeight, '内容比浮层高，要能滚').toBeGreaterThan(content.clientHeight + 100)
    expect(content.getAttribute('data-overlay-fade'), '在顶：只有底下渐隐').toBe('bottom')
    expect(getComputedStyle(content).maskImage).not.toBe('none')
    content.scrollTop = content.scrollHeight
    await frame()
    await frame()
    expect(content.getAttribute('data-overlay-fade'), '滚到底：只有顶上渐隐').toBe('top')
    content.scrollTop = 100
    await frame()
    await frame()
    expect(content.getAttribute('data-overlay-fade'), '在中间：两头渐隐').toBe('top bottom')
  })

  test('Popover 内容不溢出：没有渐隐属性、没有 mask', async () => {
    await page.viewport(1000, 700)
    await mount(
      <Popover>
        <PopoverTrigger data-testid="anchor" style={triggerStyle({ left: 200, top: 140 })}>
          开
        </PopoverTrigger>
        <PopoverContent>{lines(2)}</PopoverContent>
      </Popover>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="popover-content"]')
    expect(content.hasAttribute('data-overlay-fade')).toBe(false)
    expect(getComputedStyle(content).maskImage).toBe('none')
  })

  test('DropdownMenu 超长：高 ≤ 可用高度、内部可滚', async () => {
    await page.viewport(480, 320)
    await mount(
      <DropdownMenu>
        <DropdownMenuTrigger data-testid="anchor" style={triggerStyle({ left: 200, top: 140 })}>
          开
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {Array.from({ length: 40 }, (_, i) => (
            <DropdownMenuItem key={i}>菜单项 {i + 1}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="dropdown-menu-content"]')
    const r = content.getBoundingClientRect()
    expect(r.height).toBeLessThanOrEqual(320 - 2 * EDGE + TOL)
    expect(r.top).toBeGreaterThanOrEqual(EDGE - TOL)
    expect(r.bottom).toBeLessThanOrEqual(320 - EDGE + TOL)
    expect(content.scrollHeight).toBeGreaterThan(content.clientHeight + 100)
    expect(content.getAttribute('data-overlay-fade')).toBe('bottom')
    expect(Math.abs(gapToTrigger(content, q('[data-testid="anchor"]')) - OFFSET)).toBeLessThanOrEqual(TOL)
  })

  test('Select 超长：高 ≤ 可用高度、内部可滚', async () => {
    await page.viewport(480, 320)
    await mount(
      <Select>
        <SelectTrigger data-testid="anchor" style={{ ...triggerStyle({ left: 200, top: 140 }), minWidth: 0 }}>
          <SelectValue placeholder="选" />
        </SelectTrigger>
        <SelectContent>
          {Array.from({ length: 40 }, (_, i) => (
            <SelectItem key={i} value={String(i)}>
              选项 {i + 1}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="select-content"]')
    const r = content.getBoundingClientRect()
    expect(r.height).toBeLessThanOrEqual(320 - 2 * EDGE + TOL)
    expect(r.top).toBeGreaterThanOrEqual(EDGE - TOL)
    expect(r.bottom).toBeLessThanOrEqual(320 - EDGE + TOL)
    const viewport = q('[data-radix-select-viewport]')
    expect(viewport.scrollHeight, '内容比浮层高，视口里要能滚').toBeGreaterThan(viewport.clientHeight + 100)
    expect(viewport.getAttribute('data-overlay-fade')).toBe('bottom')
  })
})

describe('浮层避让：Tooltip 平移时箭头对准触发器中心', () => {
  test('Tooltip 开了 arrow：触发器贴右边把提示挤得平移，箭头中心仍在触发器中心 ±1px', async () => {
    await page.viewport(480, 320)
    const spot = { left: 480 - TRIGGER.width - 2, top: 140 }
    await mount(
      <TooltipProvider delayDuration={0} skipDelayDuration={0}>
        <Tooltip>
          <TooltipTrigger data-testid="anchor" style={triggerStyle(spot)}>
            开
          </TooltipTrigger>
          <TooltipContent arrow>这是一句比触发器宽得多的提示文字，用来逼出平移</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    await userEvent.hover(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="tooltip-content"]')
    const trigger = q('[data-testid="anchor"]').getBoundingClientRect()
    const arrow = q('[data-slot="tooltip-arrow"]').getBoundingClientRect()
    const c = content.getBoundingClientRect()
    expect(c.right, '提示被推回视窗内').toBeLessThanOrEqual(480 - EDGE + TOL)
    expect(c.left + c.width / 2, '提示确实被平移过（中心不在触发器中心）').toBeLessThan(
      trigger.left + trigger.width / 2 - 20,
    )
    expect(Math.abs(arrow.left + arrow.width / 2 - (trigger.left + trigger.width / 2))).toBeLessThanOrEqual(TOL + 0.5)
  })
})

describe('浮层避让：Dialog 弹窗上下各留 16px，标题与操作行固定', () => {
  function Tall({ count }: { count: number }) {
    return (
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>标题</DialogTitle>
            <DialogDescription className="sr-only">说明</DialogDescription>
          </DialogHeader>
          <DialogBody>{lines(count)}</DialogBody>
          <DialogFooter>
            <Button>取消</Button>
            <Button variant="primary">确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  test('Dialog 内容从 2 行到 200 行、视口 320 与 700 高：标题与操作行都在视窗内且离边 ≥ 16', async () => {
    for (const [vw, vh] of VIEWPORTS) {
      for (const count of [2, 30, 200]) {
        await page.viewport(vw, vh)
        await mount(<Tall count={count} />)
        await settled()
        const where = `${vw}x${vh} ${count} 行`
        const dialog = q('[data-slot="dialog-content"]').getBoundingClientRect()
        for (const [name, el] of [
          ['标题栏', q('[data-slot="dialog-header"]')],
          ['操作行', q('[data-slot="dialog-footer"]')],
          ['弹窗', q('[data-slot="dialog-content"]')],
        ] as const) {
          const gaps = edgeGaps(el.getBoundingClientRect())
          expect(gaps.top, `${where} ${name}离上沿`).toBeGreaterThanOrEqual(EDGE - TOL)
          expect(gaps.bottom, `${where} ${name}离下沿`).toBeGreaterThanOrEqual(EDGE - TOL)
          expect(gaps.left, `${where} ${name}离左沿`).toBeGreaterThanOrEqual(EDGE - TOL)
          expect(gaps.right, `${where} ${name}离右沿`).toBeGreaterThanOrEqual(EDGE - TOL)
        }
        expect(dialog.height, where).toBeLessThanOrEqual(vh - 2 * EDGE + TOL)
      }
    }
  })

  test('Dialog 正文滚进标题下：标题底下才出现 1px 分隔线，滚回顶又收掉', async () => {
    await page.viewport(1000, 400)
    await mount(<Tall count={80} />)
    await settled()
    const head = q('[data-slot="dialog-header"]')
    const body = q('[data-slot="dialog-body"]')
    const line = () => {
      const style = getComputedStyle(head)
      return { width: style.borderBottomWidth, color: style.borderBottomColor }
    }
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight)
    expect(line().width, '分隔线是 1px').toBe('1px')
    expect(line().color, '没滚：不画线').toMatch(/rgba\(0, 0, 0, 0\)|transparent/)
    body.scrollTop = 60
    await frame()
    await frame()
    expect(line().color, '滚进标题下：画线').not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/)
    body.scrollTop = 0
    await frame()
    await frame()
    expect(line().color, '滚回顶：收掉').toMatch(/rgba\(0, 0, 0, 0\)|transparent/)
  })
})

describe('浮层避让：跟随光标的气泡让出光标、靠右翻左、换回有 24px 回差', () => {
  const PLOT_W = 400
  const LINE = PLOT_W / 2
  const followHarness = () =>
    controlled(100, (x) => (
      <div data-testid="plot" style={{ position: 'relative', width: PLOT_W, height: 120 }}>
        <LcdTooltip
          side="auto"
          style={{ left: `${(x / PLOT_W) * 100}%`, top: 0 }}
          title="2026-12-10"
          rows={[{ key: 'a', label: '净值', value: '1.2345' }]}
        />
      </div>
    ))
  const sideAt = async (set: (x: number) => void, x: number) => {
    set(x)
    await frame()
    await frame()
    return q('[data-slot="lcd-tooltip"]').getAttribute('data-side')
  }

  test('气泡在换边线 ±24px 内来回不换边：线上翻到左，退不满 24px 不换回，再退才换回', async () => {
    const c = followHarness()
    await mount(c.node)
    const set = (x: number) => c.set(x)
    expect(await sideAt(set, 100)).toBe('right')
    expect(await sideAt(set, LINE - 1)).toBe('right')
    expect(await sideAt(set, LINE + 1)).toBe('left')
    // 翻到左以后，在 [线 - 24, 线 + 24] 里来回都不再换
    for (const x of [LINE + 24, LINE, LINE - 12, LINE - 24, LINE - 5, LINE + 10, LINE - 23]) {
      expect(await sideAt(set, x), `x=${x}`).toBe('left')
    }
    expect(await sideAt(set, LINE - 25), '退过了 24px 才换回').toBe('right')
    // 换回右边以后，在死区里来回也不再翻
    for (const x of [LINE - 24, LINE - 10, LINE, LINE - 1]) {
      expect(await sideAt(set, x), `x=${x}`).toBe('right')
    }
    expect(await sideAt(set, LINE + 1)).toBe('left')
  })

  test('气泡让出光标：在右边时整个框在锚点右边，在左边时整个框在锚点左边', async () => {
    const c = followHarness()
    await mount(c.node)
    const plotLeft = q('[data-testid="plot"]').getBoundingClientRect().left
    await sideAt((x) => c.set(x), 100)
    expect(q('[data-slot="lcd-tooltip"]').getBoundingClientRect().left).toBeGreaterThanOrEqual(plotLeft + 100)
    await sideAt((x) => c.set(x), 300)
    expect(q('[data-slot="lcd-tooltip"]').getBoundingClientRect().right).toBeLessThanOrEqual(plotLeft + 300)
  })
})

describe('浮层避让：固定栏、Toast、触发器滚走', () => {
  const Bar = ({ side, height }: { side: 'top' | 'bottom'; height: number }) => (
    <div
      data-overlay-inset={side}
      style={{ position: 'fixed', left: 0, right: 0, [side]: 0, height, background: 'var(--bg-300)', zIndex: 30 }}
    >
      <button type="button" data-testid={`${side}-bar-button`} style={{ margin: 6 }}>
        栏里的按钮
      </button>
    </div>
  )

  test('Toast 停在吸底栏上方 16px；没有栏时离窗口底 16px', async () => {
    await page.viewport(800, 500)
    await mount(
      <>
        <ToastViewport data-testid="toasts">
          <Toast>
            <p>已保存</p>
          </Toast>
        </ToastViewport>
      </>,
    )
    await settled()
    expect(500 - q('[data-testid="toasts"]').getBoundingClientRect().bottom, '没有栏').toBeCloseTo(16, 0)
    await mount(
      <>
        <Bar side="bottom" height={40} />
        <ToastViewport data-testid="toasts">
          <Toast>
            <p>已保存</p>
          </Toast>
        </ToastViewport>
      </>,
    )
    await settled()
    const toasts = q('[data-testid="toasts"]').getBoundingClientRect()
    const bar = q('[data-overlay-inset="bottom"]').getBoundingClientRect()
    expect(bar.top - toasts.bottom, '离吸底栏上沿').toBeCloseTo(16, 0)
  })

  test('吸顶栏：非模态浮层向下与向上的可用范围都扣掉栏高（离栏下沿 ≥ 16）', async () => {
    await page.viewport(480, 320)
    await mount(
      <>
        <Bar side="top" height={48} />
        <Popover>
          <PopoverTrigger data-testid="anchor" style={triggerStyle({ left: 200, top: 120 })}>
            开
          </PopoverTrigger>
          <PopoverContent>{lines(60)}</PopoverContent>
        </Popover>
      </>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const r = q('[data-slot="popover-content"]').getBoundingClientRect()
    expect(r.top, '离吸顶栏下沿 ≥ 16').toBeGreaterThanOrEqual(48 + EDGE - TOL)
    expect(r.bottom).toBeLessThanOrEqual(320 - EDGE + TOL)
  })

  test('触发器在吸顶栏里：那根栏不扣，浮层照常出现在触发器下面', async () => {
    await page.viewport(480, 320)
    await mount(
      <>
        <div
          data-overlay-inset="top"
          style={{ position: 'fixed', left: 0, right: 0, top: 0, height: 48, background: 'var(--bg-300)' }}
        >
          <Popover>
            <PopoverTrigger data-testid="anchor" style={{ margin: 8, height: 32 }}>
              栏里的开
            </PopoverTrigger>
            <PopoverContent>{lines(2)}</PopoverContent>
          </Popover>
        </div>
      </>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const content = q('[data-slot="popover-content"]')
    expect(getComputedStyle(content.parentElement!).visibility, '没有被藏掉').toBe('visible')
    const trigger = q('[data-testid="anchor"]').getBoundingClientRect()
    expect(content.getAttribute('data-side')).toBe('bottom')
    expect(Math.abs(content.getBoundingClientRect().top - trigger.bottom - OFFSET)).toBeLessThanOrEqual(TOL)
  })

  test('触发器滚进吸顶栏下面：关了滚动即关的 Popover 同步隐藏，滚回来又出现', async () => {
    await page.viewport(480, 400)
    await mount(
      <>
        <Bar side="top" height={48} />
        <div style={{ height: 1600, position: 'relative' }}>
          <Popover closeOnScroll={false}>
            <PopoverTrigger
              data-testid="anchor"
              style={{ position: 'absolute', left: 200, top: 300, height: 28, width: 44 }}
            >
              开
            </PopoverTrigger>
            <PopoverContent>{lines(2)}</PopoverContent>
          </Popover>
        </div>
      </>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    const wrapper = () => q('[data-slot="popover-content"]').parentElement!
    expect(getComputedStyle(wrapper()).visibility).toBe('visible')
    window.scrollTo(0, 292) // 触发器顶在 8，底在 36：整个被 48px 的吸顶栏盖住
    await wait(150)
    await frame()
    expect(getComputedStyle(wrapper()).visibility, '触发器在栏下面：浮层同步隐藏').toBe('hidden')
    window.scrollTo(0, 0)
    await wait(150)
    await frame()
    expect(getComputedStyle(wrapper()).visibility, '滚回来：又出现').toBe('visible')
  })

  test('菜单外滚动页面：非模态菜单即刻收起', async () => {
    await page.viewport(480, 400)
    await mount(
      <div style={{ height: 1600, position: 'relative' }}>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger
            data-testid="anchor"
            style={{ position: 'absolute', left: 200, top: 200, height: 28, width: 44 }}
          >
            开
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>一项</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>,
    )
    await userEvent.click(q('[data-testid="anchor"]'))
    await settled()
    expect(document.querySelector('[data-slot="dropdown-menu-content"]')).not.toBeNull()
    window.scrollTo(0, 120)
    await wait(600)
    expect(document.querySelector('[data-slot="dropdown-menu-content"]')).toBeNull()
    window.scrollTo(0, 0)
  })
})
