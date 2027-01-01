// SPDX-License-Identifier: MIT
import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test'
import { Toolbar } from '../src/blocks/toolbar/toolbar.tsx'

// KATANAview#3570：工具条跟着宿主一秒重画几十次，没变就不能再列按钮、读样式。
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})
const draw = (node: ReactNode) => act(async () => root.render(node))
const stops = () => [...host.querySelectorAll('button')].map((node) => node.getAttribute('tabindex'))

it('重新渲染、内容没变：不再列按钮、不读样式', async () => {
  const bar = (title: string) => (
    <Toolbar label="工具" title={title}>
      <button type="button">甲</button>
      <button type="button">乙</button>
    </Toolbar>
  )
  await draw(bar('开'))
  expect(stops()).toEqual(['0', '-1'])
  const read = vi.spyOn(window, 'getComputedStyle')
  for (let i = 0; i < 20; i++) await draw(bar(String(i)))
  expect(read).not.toHaveBeenCalled()
})

it('加一个按钮、禁用当前那个：自己重排，始终只有一个 Tab 站', async () => {
  const bar = (off: boolean, more: boolean) => (
    <Toolbar label="工具">
      <button type="button" disabled={off}>
        甲
      </button>
      <button type="button">乙</button>
      {more && <button type="button">丙</button>}
    </Toolbar>
  )
  await draw(bar(false, false))
  await draw(bar(false, true))
  expect(stops()).toEqual(['0', '-1', '-1'])
  await draw(bar(true, true))
  expect(stops().slice(1)).toEqual(['0', '-1'])
})
