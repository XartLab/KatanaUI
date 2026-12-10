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
  InlineEdit,
  HoldToConfirm,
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
import { mount } from './render.tsx'
import { HudTitle } from '../src/katana/hud-title.tsx'
import { Lettering } from '../src/katana/lettering.tsx'
import { setText } from '../src/lib/lettering-engine.ts'
import { SideNavRailDemo } from '../gallery/pages/hud.tsx'
import { RUNNER_ROW_HEIGHT, RUNNER_STATES, RunnerBoard } from '../src/blocks/runner-board/runner-board.tsx'
import { HudReadout, type HudReadoutItem } from '../src/blocks/hud-readout/hud-readout.tsx'
import { SmallMultiples } from '../src/blocks/small-multiples.tsx'
import { RUNNER_LABELS } from '../gallery/pages/hud-b-data.ts'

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

describe('HUD 族（#376）：出血、右对齐、字宽都是算得出的', () => {
  test('SideNav rail：当前项左缘 = 容器左缘，右缘 = 容器右缘（尖角在项内）', async () => {
    await mount(<SideNavRailDemo />)
    const host = q('[data-slot="side-nav"]')
    const current = q('[data-slot="side-nav"] [aria-current="page"]')
    expect(current.getBoundingClientRect().left).toBe(host.getBoundingClientRect().left)
    expect(Math.abs(current.getBoundingClientRect().right - host.getBoundingClientRect().right)).toBeLessThanOrEqual(1)
    // 换当前项：新当前项照样贴左缘，旧的没有底。
    await userEvent.click(q('[data-nav-id="positions"]'))
    const next = q('[data-slot="side-nav"] [aria-current="page"]')
    expect(next.dataset.navId).toBe('positions')
    expect(next.getBoundingClientRect().left).toBe(host.getBoundingClientRect().left)
    // 底色走 --dur-hover 的过渡，等它落定。
    await expect.poll(() => getComputedStyle(q('[data-nav-id="run"]')).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  })

  test('HudTitle：] 的右缘 = 容器右缘（±1px），短标题与超长换行的标题都是', async () => {
    for (const title of ['运行中心', '跨市场多因子统计套利组合实盘运行监控与风险敞口复核中心（含港股通与北交所）']) {
      await mount(
        <div data-testid="box" style={{ width: 360 }}>
          <HudTitle page="自动化运行 · 一屏总览" title={title} meta={<span>SIM</span>} />
        </div>,
      )
      const right = q('[data-testid="box"]').getBoundingClientRect().right
      expect(Math.abs(q('[data-slot="hud-title-close"]').getBoundingClientRect().right - right)).toBeLessThanOrEqual(1)
      expect(
        Math.abs(q('[data-slot="hud-title-meta"] > span').getBoundingClientRect().right - right),
      ).toBeLessThanOrEqual(1)
      expect(Math.abs(q('[data-slot="hud-title-page"]').getBoundingClientRect().right - right)).toBeLessThanOrEqual(1)
    }
  })

  test('Lettering：svg 的宽 = 纯函数 setText 算出的 width（±1px）', async () => {
    const cases = [
      ['K-03', 12, {}],
      ['KATANA', 24, {}],
      ['SIM', 16, { glyphWidth: 0.46, stroke: 0.15, chamfer: 0.12 }],
      ['//', 9, {}],
    ] as const
    await mount(
      <div style={{ display: 'flex', gap: 8 }}>
        {cases.map(([text, height, props]) => (
          <Lettering key={text} text={text} height={height} {...props} />
        ))}
      </div>,
    )
    const svgs = document.querySelectorAll<SVGSVGElement>('svg[data-slot="lettering"]')
    cases.forEach(([text, height, props], index) => {
      const p = props as { glyphWidth?: number; stroke?: number; chamfer?: number }
      const expected = setText(text, height, { width: p.glyphWidth, stroke: p.stroke, chamfer: p.chamfer }).width
      expect(Math.abs(svgs[index]!.getBoundingClientRect().width - expected), text).toBeLessThanOrEqual(1)
      expect(svgs[index]!.getBoundingClientRect().height).toBe(height)
    })
  })
})

describe('HUD 组件族 B（#376）：读数原地变，行与列不挪', () => {
  test('RunnerBoard 四态行高相等（等于 RUNNER_ROW_HEIGHT），越限原因再长也不换行', async () => {
    await mount(
      <div style={{ width: 560 }}>
        <RunnerBoard
          label="四态"
          labels={RUNNER_LABELS}
          rows={RUNNER_STATES.map((state, i) => ({
            id: state,
            code: `S-0${i + 1}`,
            name: state === 'breach' ? '*ST 金科地产集团股份有限公司超长简称跨市场统计套利增强版' : '网格-δ',
            state,
            reason:
              state === 'breach'
                ? '单笔 1 280 万超限额 1 000 万 · 已暂停 · 拒单 3 · 等待主人确认'.repeat(2)
                : undefined,
            series: state === 'standby' ? [] : [100, 101, 99, 102],
            pnl: state === 'standby' ? null : -1234567.89,
            pct: state === 'standby' ? null : -12.35,
            capacity: 50,
          }))}
        />
      </div>,
    )
    const heights = [...document.querySelectorAll('[data-slot="runner-row"]')].map((el) => rect(el).height)
    expect(heights).toHaveLength(4)
    for (const h of heights) expect(h).toBe(RUNNER_ROW_HEIGHT)
  })

  test('HudReadout 值从 9.99 变 10 000.00：各列 left / width 不变', async () => {
    const make = (value: number): HudReadoutItem[] => [
      { key: 'a', label: '上证指数', value, delta: 0.42, reserve: 99999.99 },
      { key: 'b', label: '深证成指', value: 10986.31, delta: -0.18, reserve: 99999.99 },
    ]
    for (const layout of ['rows', 'columns'] as const) {
      const c = controlled(9.99, (value) => (
        <div style={{ width: 420 }}>
          <HudReadout items={make(value)} label="跳位数" layout={layout} />
        </div>
      ))
      await mount(c.node)
      const cells = () =>
        [...document.querySelectorAll('.k-hud-label, .k-hud-value, .k-hud-delta')].map((el) => {
          const { left, width } = rect(el)
          return { left, width }
        })
      const before = cells()
      c.set(10000)
      await frame()
      await frame()
      expect(document.querySelector('.k-hud-value .k-hud-text')?.textContent).toBe('10,000.00')
      expect(cells(), layout).toEqual(before)
    }
  })

  test('SmallMultiples sharedY：各图同值同 y（基准线与末点）', async () => {
    await mount(
      <div style={{ width: 600 }}>
        <SmallMultiples
          label="同一纵轴"
          formatValue={(v) => v.toFixed(2)}
          sharedY
          baseline={100}
          minWidth={160}
          items={[
            { key: 'a', label: 'A', values: [100, 104, 102, 101] },
            { key: 'b', label: 'B', values: [97, 99, 101] },
            { key: 'c', label: 'C', values: [100, 96, 98, 101] },
          ]}
        />
      </div>,
    )
    const plots = [...document.querySelectorAll('.k-sm-plot')]
    expect(plots).toHaveLength(3)
    // 基准线：同值 100 在三张里离各自折线区顶边一样远。
    const baseY = plots.map((plot) => {
      const line = plot.querySelector('[data-slot="small-multiple-baseline"]')!
      return rect(line).top - rect(plot).top
    })
    for (const y of baseY) expect(y).toBeCloseTo(baseY[0]!, 1)
    // 末点：三张的最新值都是 101，末点同高。
    const endY = plots.map((plot) => {
      const marker = plot.querySelector('.k-end-marker, [data-slot="end-marker"]')
      if (!marker) throw new Error('没找到末点')
      const r = rect(marker)
      return r.top + r.height / 2 - rect(plot).top
    })
    for (const y of endY) expect(y).toBeCloseTo(endY[0]!, 1)
  })
})
