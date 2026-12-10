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
import { OrderTicket } from '../src/blocks'
import { ORDER_TICKET_LABELS } from '../gallery/usage/OrderTicketUsage.tsx'
import { mount } from './render.tsx'
// HUD 组件族 B（#376）：并行批次里 ui.css 还没引这两份，合并后可删。
import '../src/theme/runner-board.css'
import '../src/theme/hud-readout.css'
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
