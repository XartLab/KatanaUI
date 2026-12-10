// SPDX-License-Identifier: MIT
// SourceLine：平时只有来源；过期时「灯 + 词 · 时:分:秒 · 源」，色只在灯上，字是 body 色；缺值不留多余的分隔点。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { SourceLine, staleClock } from './source-line.tsx'

const text = (html: string) => html.replaceAll(/<[^>]+>/g, '')

describe('SourceLine', () => {
  it('平时：一行来源，body 字色，没有灯', () => {
    const html = renderToStaticMarkup(<SourceLine>Source / simulated L2</SourceLine>)
    expect(text(html)).toBe('Source / simulated L2')
    expect(html).toContain('text-ink-2')
    expect(html).not.toContain('status-warn')
  })

  it('过期：灯 + 词 · 时刻 · 源，role=status；颜色只上灯', () => {
    const html = renderToStaticMarkup(
      <SourceLine stale={{ since: new Date(2026, 11, 10, 14, 26, 40), source: 'L2-B' }} labels={{ stale: 'Stale' }}>
        Source / simulated L2
      </SourceLine>,
    )
    expect(text(html)).toBe('Stale · 14:26:40 · L2-BSource / simulated L2')
    expect(html).toContain('role="status"')
    expect(html.match(/status-warn/g)).toHaveLength(1)
    expect(html).toMatch(/<span aria-hidden="true" class="[^"]*bg-\(--k-status-warn-foreground\)/)
  })

  it('缺源、缺来源：不留多余的分隔点与空 span', () => {
    const html = renderToStaticMarkup(<SourceLine stale={{ since: '09:30:00' }} labels={{ stale: 'Stale' }} />)
    expect(text(html)).toBe('Stale · 09:30:00')
  })

  it('staleClock：Date 与毫秒数写本地时分秒，字符串原样，坏日期写 --:--:--', () => {
    expect(staleClock(new Date(2026, 0, 2, 3, 4, 5))).toBe('03:04:05')
    expect(staleClock(new Date(2026, 0, 2, 23, 59, 59).getTime())).toBe('23:59:59')
    expect(staleClock('盘后')).toBe('盘后')
    expect(staleClock(Number.NaN)).toBe('--:--:--')
  })
})
