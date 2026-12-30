// SPDX-License-Identifier: MIT
// 几个测试文件轮流用同一个页面，经 CDP 模拟的媒体特性（减少动态效果）会留给下一个文件：它里面的动画直接跳到终点，
// 红哪几条随文件分到哪一页而变（#566）。每个文件开头清掉模拟，要模拟的文件在自己的 beforeAll 里设。
import { beforeAll } from 'vite-plus/test'
import { cdp } from 'vite-plus/test/browser'

beforeAll(async () => {
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
  })
})
