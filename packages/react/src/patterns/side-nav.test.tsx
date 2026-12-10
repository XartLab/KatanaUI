// SPDX-License-Identifier: MIT
// SideNav 的 rail 变体：没有轨迹、代号在标签前、aria-current 照旧；默认变体的结构不变（没有 data-variant、照旧有两条轨迹）。
// 出血到左缘与尖角的几何在 browser/state-geometry.browser.test.tsx 量，样子看组件截图。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { SideNav, type SideNavGroup } from './side-nav.tsx'

const GROUPS: SideNavGroup[] = [
  {
    id: 'g',
    title: 'Desk',
    items: [
      { id: 'overview', label: 'Overview', href: '#overview', code: 'K-01' },
      { id: 'run', label: 'Run center', href: '#run', code: 'K-03' },
      { id: 'log', label: 'Log', href: '#log' },
    ],
  },
]
const render = (variant?: 'default' | 'rail') =>
  renderToStaticMarkup(<SideNav groups={GROUPS} current="run" variant={variant} aria-label="Workspace" />)

describe('SideNav variant', () => {
  it('默认：没有 data-variant，两条轨迹都在', () => {
    const html = render()
    expect(html).not.toContain('data-variant')
    expect(html.match(/k-sidenav-trail/g)).toHaveLength(2)
  })

  it('rail：data-variant=rail，没有轨迹，代号在标签前，当前项 aria-current=page', () => {
    const html = render('rail')
    expect(html).toContain('data-variant="rail"')
    expect(html).not.toContain('k-sidenav-trail')
    expect(html).toMatch(
      /aria-current="page"[^>]*><span class="k-sidenav-code"[^>]*>K-03<\/span><span class="k-sidenav-label">Run center</,
    )
    // 同组有代号时，没有代号的项留一个同宽的空位（对读屏隐藏），标签对齐。
    expect(html).toMatch(
      /data-nav-id="log"[^>]*><span class="k-sidenav-code"[^>]*aria-hidden="true"><\/span><span class="k-sidenav-label">Log</,
    )
  })
})
