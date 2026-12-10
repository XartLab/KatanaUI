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
  InlineEdit,
  Input,
} from '../src/index.ts'
import { OrderTicket, SwapPanel, type SwapStatus } from '../src/blocks'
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
