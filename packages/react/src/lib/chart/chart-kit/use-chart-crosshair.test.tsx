// SPDX-License-Identifier: MIT
// 十字线联动（#283 判据 3）：同一联动组的两张图，一张写时刻、另一张跟着画；离开两张都消失。单测在 node 里跑，没有 DOM：
// 挂几个只暴露钩子读数的探针组件，直接调 scrub.set 当作指针 / 键盘走到某一格（指针到格号的换算 useScrubber 自己的测试管）。
import { act, createElement, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { LinkGroupProvider, createLinkHub, type LinkHub } from '../../link-group.tsx'
import { nearestTimeIndex, useChartCrosshair, type ChartCrosshair } from './use-chart-crosshair.ts'
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

type Probe = { group: string | null; times: readonly number[] }

function mount(hub: LinkHub, probes: Probe[]) {
  const container = {
    nodeType: 1,
    nodeName: 'DIV',
    tagName: 'DIV',
    namespaceURI: 'http://www.w3.org/1999/xhtml',
    addEventListener() {},
    removeEventListener() {},
    ownerDocument: { nodeType: 9, addEventListener() {}, removeEventListener() {} },
  } as unknown as Element
  const root = createRoot(container)
  const slots = probes.map(() => ({ current: null as ChartCrosshair | null, renders: 0 }))
  const Chart = ({ index }: { index: number }): ReactNode => {
    const cross = useChartCrosshair(probes[index]!)
    useEffect(() => {
      slots[index]!.current = cross
      slots[index]!.renders++
    })
    return null
  }
  const render = (alive: boolean[]) =>
    act(() =>
      root.render(
        createElement(
          LinkGroupProvider,
          { hub },
          probes.flatMap((_, index) => (alive[index] ? [createElement(Chart, { key: index, index })] : [])),
        ),
      ),
    )
  render(probes.map(() => true))
  return {
    cross: (index: number) => slots[index]!.current!,
    renders: (index: number) => slots[index]!.renders,
    remove: (index: number) => render(probes.map((_, i) => i !== index)),
    rerender: () => render(probes.map(() => true)),
    unmount: () => act(() => root.unmount()),
  }
}

describe('useChartCrosshair', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { event: undefined, document: { activeElement: null }, HTMLIFrameElement: class {} })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const TIMES = [1000, 2000, 3000, 4000]

  it('一张图走到某一格：把那一格的时刻写进联动组，同组的另一张在同一时刻画线（只画线）', () => {
    const hub = createLinkHub()
    const view = mount(hub, [
      { group: 'A', times: TIMES },
      { group: 'A', times: [1000, 3000] },
    ])
    expect(view.cross(1).time).toBeNull()
    act(() => view.cross(0).scrub.set(2))
    expect(hub.get('A').crosshairTime).toBe(3000)
    expect(view.cross(0)).toMatchObject({ time: 3000, linked: false })
    expect(view.cross(1)).toMatchObject({ time: 3000, linked: true })
    act(() => view.cross(0).scrub.set(1))
    expect(view.cross(1).time).toBe(2000)
    view.unmount()
  })

  it('指针离开（选中格清掉）：两张都没有线', () => {
    const hub = createLinkHub()
    const view = mount(hub, [
      { group: 'A', times: TIMES },
      { group: 'A', times: TIMES },
    ])
    act(() => view.cross(0).scrub.set(1))
    act(() => view.cross(0).scrub.set(null))
    expect(hub.get('A').crosshairTime).toBeNull()
    expect(view.cross(0)).toMatchObject({ time: null, linked: false })
    expect(view.cross(1)).toMatchObject({ time: null, linked: false })
    view.unmount()
  })

  it('指针从一张移到另一张：先清再写，两张里始终只有一条线，线属于指针所在的那张', () => {
    const hub = createLinkHub()
    const view = mount(hub, [
      { group: 'A', times: TIMES },
      { group: 'A', times: TIMES },
    ])
    act(() => view.cross(0).scrub.set(1))
    act(() => view.cross(0).scrub.set(null))
    act(() => view.cross(1).scrub.set(3))
    expect(view.cross(1)).toMatchObject({ time: 4000, linked: false })
    expect(view.cross(0)).toMatchObject({ time: 4000, linked: true })
    view.unmount()
  })

  it('不同组、不联动的图互不影响', () => {
    const hub = createLinkHub()
    const view = mount(hub, [
      { group: 'A', times: TIMES },
      { group: 'B', times: TIMES },
      { group: null, times: TIMES },
    ])
    act(() => view.cross(0).scrub.set(1))
    expect(view.cross(1).time).toBeNull()
    expect(view.cross(2).time).toBeNull()
    // 不联动的图自己走：有自己的线，不写进任何组
    act(() => view.cross(2).scrub.set(3))
    expect(view.cross(2)).toMatchObject({ time: 4000, linked: false })
    expect(hub.get('A').crosshairTime).toBe(2000)
    expect(hub.get('B').crosshairTime).toBeUndefined()
    view.unmount()
  })

  it('只订阅 crosshairTime：品种、周期、区间变了不重画', () => {
    const hub = createLinkHub()
    const view = mount(hub, [{ group: 'A', times: TIMES }])
    const before = view.renders(0)
    act(() => hub.set('A', { symbol: 'NVDA', interval: '5', range: { from: 1, to: 2 } }))
    expect(view.renders(0)).toBe(before)
    act(() => hub.set('A', { crosshairTime: 1000 }))
    expect(view.renders(0)).toBeGreaterThan(before)
    view.unmount()
  })

  it('握着线的那张图卸载：线收掉，不在别的图上留残线', () => {
    const hub = createLinkHub()
    const view = mount(hub, [
      { group: 'A', times: TIMES },
      { group: 'A', times: TIMES },
    ])
    act(() => view.cross(0).scrub.set(2))
    expect(hub.get('A').crosshairTime).toBe(3000)
    view.remove(0)
    expect(hub.get('A').crosshairTime).toBeNull()
    expect(view.cross(1).time).toBeNull()
    view.unmount()
  })

  it('格数变少、选中格越界：线收掉', () => {
    const hub = createLinkHub()
    const probes: Probe[] = [
      { group: 'A', times: TIMES },
      { group: 'A', times: TIMES },
    ]
    const view = mount(hub, probes)
    act(() => view.cross(0).scrub.set(3))
    expect(hub.get('A').crosshairTime).toBe(4000)
    probes[0] = { group: 'A', times: [1000, 2000] }
    view.rerender()
    expect(hub.get('A').crosshairTime).toBeNull()
    expect(view.cross(1).time).toBeNull()
    view.unmount()
  })

  it('onIndexChange 照常通知，离开时写 null', () => {
    const hub = createLinkHub()
    const seen: (number | null)[] = []
    const view = mount(hub, [
      { group: 'A', times: TIMES, onIndexChange: (next: number | null) => seen.push(next) } as Probe,
    ])
    act(() => view.cross(0).scrub.set(1))
    act(() => view.cross(0).scrub.set(null))
    expect(seen).toEqual([1, null])
    expect(hub.get('A').crosshairTime).toBeNull()
    view.unmount()
  })

  it('卸载时只收自己写的线：别的图已经写了新的时刻，就不清掉它的', () => {
    const hub = createLinkHub()
    const view = mount(hub, [
      { group: 'A', times: TIMES },
      { group: 'A', times: TIMES },
    ])
    act(() => view.cross(0).scrub.set(2))
    act(() => view.cross(1).scrub.set(3))
    expect(hub.get('A').crosshairTime).toBe(4000)
    view.remove(0)
    expect(hub.get('A').crosshairTime).toBe(4000)
    view.unmount()
    expect(hub.get('A').crosshairTime).toBeNull()
  })

  it('联动的一方拿到 linkedIndex：自己里离那一刻最近的格，用来写读数；自己在走时没有', () => {
    const hub = createLinkHub()
    const view = mount(hub, [
      { group: 'A', times: TIMES },
      { group: 'A', times: [1000, 2600, 4000] },
    ])
    act(() => view.cross(0).scrub.set(2))
    expect(view.cross(0).linkedIndex).toBeNull()
    expect(view.cross(1)).toMatchObject({ linked: true, linkedIndex: 1 })
    act(() => view.cross(0).scrub.set(null))
    expect(view.cross(1).linkedIndex).toBeNull()
    view.unmount()
  })
})

describe('nearestTimeIndex', () => {
  it('取最近的一格，相等取前一格；首末之外、空、null 是 null', () => {
    const times = [10, 20, 40]
    expect(nearestTimeIndex(times, 10)).toBe(0)
    expect(nearestTimeIndex(times, 14)).toBe(0)
    expect(nearestTimeIndex(times, 15)).toBe(0)
    expect(nearestTimeIndex(times, 16)).toBe(1)
    expect(nearestTimeIndex(times, 31)).toBe(2)
    expect(nearestTimeIndex(times, 40)).toBe(2)
    expect(nearestTimeIndex(times, 9)).toBeNull()
    expect(nearestTimeIndex(times, 41)).toBeNull()
    expect(nearestTimeIndex([], 10)).toBeNull()
    expect(nearestTimeIndex(times, null)).toBeNull()
    expect(nearestTimeIndex(times, Number.NaN)).toBeNull()
    expect(nearestTimeIndex([5], 5)).toBe(0)
  })
})
