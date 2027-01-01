// SPDX-License-Identifier: MIT
import { act, createElement, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { createClock, installClock, type FrameSource } from './motion-driver/clock.ts'
import { useClockFrame } from './use-clock-frame.ts'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const roots = new Set<Root>()

function mountHook() {
  const container = {
    nodeType: 1,
    nodeName: 'DIV',
    tagName: 'DIV',
    namespaceURI: 'http://www.w3.org/1999/xhtml',
    addEventListener() {},
    removeEventListener() {},
    ownerDocument: { nodeType: 9, addEventListener() {}, removeEventListener() {} },
  } as unknown as Element
  const root: Root = createRoot(container)
  roots.add(root)
  const out: { current: ReturnType<typeof useClockFrame> } = {
    current: undefined as unknown as ReturnType<typeof useClockFrame>,
  }
  const Probe = (): ReactNode => {
    out.current = useClockFrame()
    return null
  }
  act(() => root.render(createElement(Probe)))
  return {
    get api() {
      return out.current
    },
    unmount() {
      if (!roots.delete(root)) return
      act(() => root.unmount())
    },
  }
}

function fakeSource(start = 0) {
  let t = start
  let nextId = 0
  const pending = new Map<number, (time: number) => void>()
  const source: FrameSource = {
    now: () => t,
    request: (cb) => {
      const id = ++nextId
      pending.set(id, cb)
      return id
    },
    cancel: (id) => {
      pending.delete(id)
    },
  }
  return {
    source,
    flush(stepMs = 16) {
      t += stepMs
      const batch = [...pending.entries()]
      pending.clear()
      for (const [, cb] of batch) cb(t)
    },
  }
}

describe('useClockFrame', () => {
  const cleanups: (() => void)[] = []
  beforeEach(() => {
    vi.stubGlobal('window', { event: undefined, document: { activeElement: null }, HTMLIFrameElement: class {} })
  })
  afterEach(() => {
    for (const root of roots) {
      roots.delete(root)
      act(() => root.unmount())
    }
    while (cleanups.length) cleanups.pop()!()
    vi.unstubAllGlobals()
  })

  it('卸载时自动取消尚未触发的单帧与嵌套双帧回调', () => {
    const fake = fakeSource(100)
    const clock = createClock(fake.source)
    cleanups.push(installClock(clock))

    const spy1 = vi.fn()
    const spy2 = vi.fn()
    const mounted = mountHook()
    mounted.api(spy1)
    mounted.api(() => mounted.api(spy2))
    mounted.unmount()
    act(() => {
      fake.flush()
      fake.flush()
    })
    expect(spy1).not.toHaveBeenCalled()
    expect(spy2).not.toHaveBeenCalled()
  })

  it('未卸载时按统一时钟单帧触发，且支持手动取消', () => {
    const fake = fakeSource(100)
    const clock = createClock(fake.source)
    cleanups.push(installClock(clock))

    const fired = vi.fn()
    const cancelled = vi.fn()
    const mounted = mountHook()
    mounted.api(fired)
    const cancel = mounted.api(cancelled)
    cancel()
    act(() => {
      fake.flush()
    })
    expect(fired).toHaveBeenCalledTimes(1)
    expect(cancelled).not.toHaveBeenCalled()
  })
})
