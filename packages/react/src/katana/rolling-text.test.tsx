// SPDX-License-Identifier: MIT
// #556：RollingText 挂载后动态切换 animate（false <-> true）不得因条件调用 Hook 抛错。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { RollingText } from './rolling-text.tsx'

describe('RollingText (#556)', () => {
  it('renders both animate=false and animate=true cleanly on SSR', () => {
    const a = renderToStaticMarkup(<RollingText text="1" value={1} animate={false} />)
    const b = renderToStaticMarkup(<RollingText text="2" value={2} animate={true} />)
    expect(a).toContain('1')
    expect(b).toContain('2')
  })
})
