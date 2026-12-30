// SPDX-License-Identifier: MIT
// 整组分段控件拆掉时不量滑块（量一次就逼浏览器把整页重算一遍）；换选中项照旧从旧位置滑过来，那时要量。
import { expect, test, vi } from 'vite-plus/test'
import { StrictMode, useLayoutEffect, useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../src/index.ts'
import { mount } from './render.tsx'

type Step = 'a' | 'b' | null

async function switchThenLeave(strict: boolean) {
  const handle: { set?: (step: Step) => void } = {}
  function Host() {
    const [value, setValue] = useState<Step>('a')
    useLayoutEffect(() => {
      handle.set = setValue
    }, [])
    if (value === null) return <p data-testid="gone">拆了</p>
    return (
      <ToggleGroup size="sm" value={value} onValueChange={() => {}}>
        <ToggleGroupItem value="a">盘前</ToggleGroupItem>
        <ToggleGroupItem value="b">盘中</ToggleGroupItem>
      </ToggleGroup>
    )
  }
  await mount(
    strict ? (
      <StrictMode>
        <Host />
      </StrictMode>
    ) : (
      <Host />
    ),
  )
  let measured = 0
  const real = Element.prototype.getBoundingClientRect
  const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if ((this as HTMLElement).dataset?.slot === 'toggle-group-pill') measured++
    return real.call(this)
  })
  try {
    handle.set!('b')
    await expect.poll(() => measured).toBeGreaterThan(0)
    await new Promise((resolve) => setTimeout(resolve, 600))
    measured = 0
    handle.set!(null)
    await expect.poll(() => document.querySelector('[data-testid="gone"]')).not.toBeNull()
    expect(measured).toBe(0)
  } finally {
    spy.mockRestore()
  }
}

test('拆掉整组不量滑块，换选中项量', () => switchThenLeave(false))
test('严格模式下也一样', () => switchThenLeave(true))
