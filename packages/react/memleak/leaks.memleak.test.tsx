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
import { NotificationCenterUsage } from '../gallery/usage/NotificationCenterUsage.tsx'
import { WorkspaceLibraryUsage } from '../gallery/usage/WorkspaceLibraryUsage.tsx'
import { OptionsSurfaceUsage } from '../gallery/usage/OptionsSurfaceUsage.tsx'
import { CandleChartUsage } from '../gallery/usage/CandleChartUsage.tsx'
import { DataGridUsage } from '../gallery/usage/DataGridUsage.tsx'
import { EquityCurveUsage } from '../gallery/usage/EquityCurveUsage.tsx'
import { FormulaPanelUsage } from '../gallery/usage/FormulaPanelUsage.tsx'
import { IntradayChartUsage } from '../gallery/usage/IntradayChartUsage.tsx'
import { OrderBookUsage } from '../gallery/usage/OrderBookUsage.tsx'
import { WhiteboardUsage } from '../gallery/usage/WhiteboardUsage.tsx'
import { judge, type Sample } from './judge.ts'

/** 先挂卸这么多次再取基线：模块级缓存、字体、懒加载在这之前都该就位。 */
const WARMUP = 15
/** 取完基线后挂卸两段，每段这么多次；只看第二段的增长（稳态斜率），第一段把一次性的开销（编译、缓存）摊掉。 */
const CYCLES = Number((import.meta.env as unknown as Record<string, string | undefined>).VITE_MEMLEAK_CYCLES ?? 120)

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

// 异步清理尚未结束时，帧率差异会让两次采样各多算几棵刚卸下的树。只在卸载后等，仍按原阈值比较两段。
async function settledSample() {
  let previous = await sample()
  for (let i = 0; i < 8; i++) {
    const { promise, resolve } = Promise.withResolvers<void>()
    setTimeout(resolve, 100)
    await promise
    const current = await sample()
    if (current.nodes === previous.nodes && current.listeners === previous.listeners) return current
    previous = current
  }
  return previous
}

async function measure(node: () => ReactNode) {
  await send('HeapProfiler.enable')
  await cycle(node, WARMUP)
  await cycle(node, CYCLES)
  const before = await settledSample()
  await cycle(node, CYCLES)
  const after = await settledSample()
  return judge(before, after, CYCLES)
}

// 对照：每个只漏一种东西、量很小，三种判据各自要能单独红（只看堆的话，大漏把节点、监听器两条判据的失灵盖住了）。
const hoard: unknown[] = []
function LeakHeap() {
  useEffect(() => void hoard.push(new Array(2_000).fill(Math.random())), [])
  return <div>heap</div>
}
function LeakNode() {
  useEffect(() => void hoard.push(document.createElement('span')), [])
  return <div>node</div>
}
function LeakListener() {
  useEffect(() => window.addEventListener('resize', () => undefined), [])
  return <div>listener</div>
}

describe('内存泄漏', () => {
  const controls: [string, () => ReactNode, 'heap' | 'nodes' | 'listeners'][] = [
    ['对照：只漏堆（每次约 16KB）', () => <LeakHeap />, 'heap'],
    ['对照：只漏一个 DOM 节点', () => <LeakNode />, 'nodes'],
    ['对照：只漏一个监听器', () => <LeakListener />, 'listeners'],
  ]
  for (const [name, node, dimension] of controls)
    test(name, async () => {
      const verdict = await measure(node)
      console.info(`[memleak] ${name} ${verdict.report}`)
      expect(verdict.by[dimension], verdict.report).toBe(true)
    })

  const cases: [string, () => ReactNode][] = [
    ['notification-center', () => <NotificationCenterUsage />],
    ['workspace-library', () => <WorkspaceLibraryUsage />],
    ['options-surface', () => <OptionsSurfaceUsage />],
    ['data-grid', () => <DataGridUsage />],
    ['equity-curve', () => <EquityCurveUsage />],
    ['formula-panel', () => <FormulaPanelUsage />],
    ['order-book', () => <OrderBookUsage />],
    ['whiteboard', () => <WhiteboardUsage />],
    // #536：个股预览翻页、自选表格滚动时反复挂卸，每个都挂着 ResizeObserver 与指针监听。
    ['intraday-chart', () => <IntradayChartUsage />],
    ['candle-chart', () => <CandleChartUsage />],
  ]
  for (const [name, node] of cases)
    test(name, async () => {
      const verdict = await measure(node)
      console.info(`[memleak] ${name} ${verdict.report}`)
      expect(verdict.leaked, verdict.report).toBe(false)
    })
})
