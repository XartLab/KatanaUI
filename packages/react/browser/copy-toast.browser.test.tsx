// SPDX-License-Identifier: MIT
// useCopyFeedback 的进出场顺序（#40 同一类问题）：进场「两帧再改成 open」的回调不能把已经点了关的那条改回 open。
import { useEffect } from 'react'
import { expect, test } from 'vite-plus/test'
import { CopyToast, useCopyFeedback } from '../src/index.ts'
import { mount } from './render.tsx'

const labels = {
  region: 'Copy results',
  copiedImage: 'Image copied',
  copiedText: 'Text copied',
  downloaded: 'Downloaded instead',
  failed: 'Copy failed',
  unsupported: 'Not supported',
  denied: 'Denied',
  render: 'Render failed',
  close: 'Dismiss',
}

const held: { api?: ReturnType<typeof useCopyFeedback> } = {}
function Probe() {
  const api = useCopyFeedback()
  useEffect(() => {
    held.api = api
  })
  return <CopyToast toast={api.toast} labels={labels} onDismiss={api.dismiss} />
}
const frames = (n: number) =>
  new Promise<void>((resolve) => {
    const step = (left: number) => (left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1)))
    step(n)
  })

test('copy-toast：进场的两帧还没到就关掉，两帧到了它仍是 closing，不被改回 open', async () => {
  await mount(<Probe />)
  const phase = () => document.querySelector('[data-slot="copy-toast"]')?.getAttribute('data-phase')
  await held.api!.report({ status: 'copied', kind: 'text' })
  await frames(1)
  expect(phase()).toBe('entering')
  held.api!.dismiss()
  // 进场的两帧到了、摘节点的 333ms 还没到。
  await frames(4)
  expect(phase()).toBe('closing')
  await expect.poll(phase, { timeout: 2000 }).toBeUndefined()
})
