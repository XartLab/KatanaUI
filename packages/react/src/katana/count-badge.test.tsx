// SPDX-License-Identifier: MIT
// 角标的三种新能力：行内跟随文字（inline 不绝对定位、不画占位）、中性色调（status=neutral）、纯装饰（不给 label 时 aria-hidden 且没有 role=status）。原有角标形态不变。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { CountBadge } from './count-badge.tsx'

describe('CountBadge 行内与纯装饰', () => {
  it('inline 不给 label：行内数字、无 role=status、aria-hidden，不画占位 span', () => {
    const html = renderToStaticMarkup(<CountBadge variant="inline" count={3} />)
    expect(html).toContain('data-variant="inline"')
    expect(html).toContain('>3<')
    expect(html).not.toContain('role="status"')
    expect(html).toContain('aria-hidden="true"')
    expect(html).not.toContain('size-4')
    expect(html).not.toContain('absolute')
  })

  it('inline 中性色调：status=neutral 用中性底与灰字，不是强调色', () => {
    const html = renderToStaticMarkup(<CountBadge variant="inline" count={12} status="neutral" />)
    expect(html).toContain('--k-status-neutral-background')
    expect(html).toContain('--k-content-secondary-foreground')
    expect(html).not.toContain('--accent')
  })

  it('inline 默认强调色，给 label 时照旧播报', () => {
    const html = renderToStaticMarkup(<CountBadge variant="inline" count={2} label="2 条未读" />)
    expect(html).toContain('role="status"')
    expect(html).toContain('aria-label="2 条未读"')
    expect(html).toContain('--accent')
  })

  it('inline 跟在子元素后面排：children 在前、角标在后，均在行内', () => {
    const html = renderToStaticMarkup(
      <CountBadge variant="inline" count={5}>
        <span>名字</span>
      </CountBadge>,
    )
    expect(html.indexOf('名字')).toBeLessThan(html.indexOf('>5<'))
  })

  it('原有 count 角标不变：绝对定位在角上，label 照旧必填播报', () => {
    const html = renderToStaticMarkup(
      <CountBadge variant="count" count={3} label="3 条未读提醒">
        <span>铃</span>
      </CountBadge>,
    )
    expect(html).toContain('role="status"')
    expect(html).toContain('absolute')
    expect(html).toContain('-top-1')
  })

  it('0 不画（inline 与 count 同规矩），showZero 才画 0', () => {
    expect(renderToStaticMarkup(<CountBadge variant="inline" count={0} />)).not.toContain('data-variant="inline"')
    expect(renderToStaticMarkup(<CountBadge variant="inline" count={0} showZero />)).toContain('>0<')
  })
})
