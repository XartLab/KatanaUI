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
import { HudTitle } from '../src/katana/hud-title.tsx'
import { Lettering } from '../src/katana/lettering.tsx'
import { setText } from '../src/lib/lettering.ts'
import { SideNavRailDemo } from '../gallery/pages/hud.tsx'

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
