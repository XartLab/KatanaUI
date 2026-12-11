// SPDX-License-Identifier: MIT
// 内存泄漏检查（#398，照 lightweight-charts 的 tests/e2e/memleaks）：一个件反复挂上、卸下，强制回收后堆与 DOM 节点、监听器不该跟着涨。
// 工作台的面板开开关关，这类泄漏别的测试抓不到。慢档：pnpm memleak，合并批次与 CI 跑，不进 fast。
// 「对照」那条故意泄漏，必须被判成泄漏：检测器自己能红，绿才有意义。
import '@katana-ui/tokens/tokens.css'
import '../src/ui.css'
import { useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { describe, expect, test } from 'vite-plus/test'
import { cdp } from 'vite-plus/test/browser'
import { DataGridUsage } from '../gallery/usage/DataGridUsage.tsx'
import { EquityCurveUsage } from '../gallery/usage/EquityCurveUsage.tsx'
import { OrderBookUsage } from '../gallery/usage/OrderBookUsage.tsx'
import { WhiteboardUsage } from '../gallery/usage/WhiteboardUsage.tsx'
import { judge, type Sample } from './judge.ts'

/** 先挂卸这么多次再取基线：模块级缓存、字体、懒加载在这之前都该就位。 */
const WARMUP = 15
/** 取完基线后挂卸两段，每段这么多次；只看第二段的增长（稳态斜率），第一段把一次性的开销（编译、缓存）摊掉。 */
const CYCLES = Number((import.meta.env as Record<string, string | undefined>).VITE_MEMLEAK_CYCLES ?? 120)

type CdpMethod =
  | 'HeapProfiler.enable'
  | 'HeapProfiler.collectGarbage'
  | 'Runtime.getHeapUsage'
  | 'Memory.getDOMCounters'
const send = (method: CdpMethod) => cdp().send(method) as Promise<Record<string, number>>

async function sample(): Promise<Sample> {
  for (let i = 0; i < 3; i++) await send('HeapProfiler.collectGarbage')
  const heap = await send('Runtime.getHeapUsage')
  const dom = await send('Memory.getDOMCounters')
  return { heap: heap.usedSize!, nodes: dom.nodes!, listeners: dom.jsEventListeners! }
}

const pause = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))

async function cycle(node: () => ReactNode, times: number) {
  const host = document.createElement('div')
  host.style.cssText = 'width:640px;height:420px'
  document.body.append(host)
  for (let i = 0; i < times; i++) {
    const root = createRoot(host)
    flushSync(() => root.render(node()))
    await pause()
    flushSync(() => root.unmount())
  }
  host.remove()
  await pause()
}

async function measure(node: () => ReactNode) {
  await send('HeapProfiler.enable')
  await cycle(node, WARMUP)
  await cycle(node, CYCLES)
  const before = await sample()
  await cycle(node, CYCLES)
  const after = await sample()
  return judge(before, after, CYCLES)
}

const hoard: unknown[] = []
function LeakyControl() {
  useEffect(() => {
    const el = document.createElement('div')
    el.append(...Array.from({ length: 20 }, () => document.createElement('span')))
    const onResize = () => el.textContent
    window.addEventListener('resize', onResize)
    hoard.push(el, new Array(20_000).fill(Math.random()))
  }, [])
  return <div>leak</div>
}

describe('内存泄漏', () => {
  test('对照：故意泄漏的件必须判成泄漏', async () => {
    const verdict = await measure(() => <LeakyControl />)
    console.info(`[memleak] control ${verdict.report}`)
    expect(verdict.leaked, verdict.report).toBe(true)
  })

  const cases: [string, () => ReactNode][] = [
    ['data-grid', () => <DataGridUsage />],
    ['equity-curve', () => <EquityCurveUsage />],
    ['order-book', () => <OrderBookUsage />],
    ['whiteboard', () => <WhiteboardUsage />],
  ]
  for (const [name, node] of cases)
    test(name, async () => {
      const verdict = await measure(node)
      console.info(`[memleak] ${name} ${verdict.report}`)
      expect(verdict.leaked, verdict.report).toBe(false)
    })
})
