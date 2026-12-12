// SPDX-License-Identifier: MIT
// #316 新鲜度徽标、序列导航与 useNow：服务端渲染查结构与读屏名，纯函数查到头停住与跳点对齐（单测环境是 node，没有 DOM；悬停、点击在组件截图与文档站里走）。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { nextTickDelay, useNow } from '../lib/use-now.ts'
import { SequenceNav, sequenceAt, type SequenceNavLabels } from '../primitives/sequence-nav.tsx'
import { FRESHNESS_STATES, FreshnessBadge, freshnessTone } from './freshness-badge.tsx'

describe('FreshnessBadge', () => {
  it('五种状态的灯：实时绿、延迟黄、停更红，收盘与等待不亮', () => {
    expect(FRESHNESS_STATES.map(freshnessTone)).toEqual(['ok', 'warn', 'danger', 'off', 'off'])
    const lit = (state: (typeof FRESHNESS_STATES)[number]) =>
      renderToStaticMarkup(<FreshnessBadge state={state} status={state} />)
    expect(lit('live')).toContain('k-led ok sm')
    expect(lit('delayed')).toContain('k-led warn sm')
    expect(lit('stalled')).toContain('k-led danger sm')
    expect(lit('closed')).toMatch(/class="k-led sm"/)
    // 等待数据画空心灯：跟收盘数据的熄灭灯分得开。
    expect(lit('waiting')).toContain('k-led hollow sm')
  })

  it('有读数写读数，没有写状态；读屏名把状态、读数、提示连起来', () => {
    const html = renderToStaticMarkup(
      <FreshnessBadge state="delayed" status="Delayed" reading="12s ago" onReload={() => {}} reloadHint="Refetch" />,
    )
    expect(html).toContain('>12s ago</span>')
    expect(html).toContain('aria-label="Delayed, 12s ago, Refetch"')
    expect(html).toContain('data-freshness="delayed"')
    expect(html).not.toContain('aria-disabled')
    const waiting = renderToStaticMarkup(<FreshnessBadge state="waiting" status="Waiting" />)
    expect(waiting).toContain('>Waiting</span>')
    expect(waiting).toContain('aria-label="Waiting"')
  })

  it('不能重取：仍是可聚焦的按钮（能读悬停卡），但 aria-disabled，读屏名不带提示', () => {
    const html = renderToStaticMarkup(
      <FreshnessBadge state="live" status="Live" reading="1s ago" reloadHint="Refetch" />,
    )
    expect(html).toMatch(/<button type="button"[^>]*aria-disabled="true"/)
    expect(html).toContain('aria-label="Live, 1s ago"')
  })

  it('短文案一直在 DOM 里（窄时由皮肤切换），对读屏隐藏；读数仍在读屏名里；首帧写全', () => {
    const html = renderToStaticMarkup(
      <FreshnessBadge state="delayed" status="Delayed" reading="59s ago" compactText="59s" />,
    )
    expect(html).toContain('data-fit="full"')
    expect(html).toContain('<span class="k-fresh-compact" aria-hidden="true">59s</span>')
    expect(html).toContain('aria-label="Delayed, 59s ago"')
    expect(renderToStaticMarkup(<FreshnessBadge state="live" status="Live" reading="1s ago" />)).not.toContain(
      'k-fresh-compact',
    )
  })

  it('label 覆盖默认读屏名', () => {
    const html = renderToStaticMarkup(
      <FreshnessBadge state="stalled" status="停更" reading="2 分钟前" label="停更：2 分钟前" />,
    )
    expect(html).toContain('aria-label="停更：2 分钟前"')
  })
})

const labels: SequenceNavLabels = {
  nav: 'Switch symbols',
  previous: 'Previous',
  next: 'Next',
  count: (position, total) => (position === null ? `— / ${total}` : `${position} / ${total}`),
}

describe('SequenceNav', () => {
  it('位置只认 1..total 的整数，其余（含空序列）是 null', () => {
    expect(sequenceAt(1, 3)).toBe(1)
    expect(sequenceAt(3, 3)).toBe(3)
    expect(sequenceAt(0, 3)).toBeNull()
    expect(sequenceAt(4, 3)).toBeNull()
    expect(sequenceAt(1.5, 3)).toBeNull()
    expect(sequenceAt(1, 0)).toBeNull()
    expect(sequenceAt(null, 3)).toBeNull()
  })

  const render = (position: number | null, total: number) =>
    renderToStaticMarkup(
      <SequenceNav name="自选" position={position} total={total} onChange={() => {}} labels={labels} />,
    )
  const disabled = (html: string, name: string) =>
    new RegExp(`aria-label="${name}"[^>]*aria-disabled="true"|aria-disabled="true"[^>]*aria-label="${name}"`).test(html)

  it('到头停住：第一只禁用上一只，最后一只禁用下一只，中间两个都能点', () => {
    expect(disabled(render(1, 3), 'Previous')).toBe(true)
    expect(disabled(render(1, 3), 'Next')).toBe(false)
    expect(disabled(render(3, 3), 'Next')).toBe(true)
    expect(disabled(render(3, 3), 'Previous')).toBe(false)
    expect(disabled(render(2, 3), 'Previous')).toBe(false)
    expect(disabled(render(2, 3), 'Next')).toBe(false)
  })

  it('只有一只、空序列、位置越界：两个钮都禁用，计数交给 labels.count(null, total)', () => {
    for (const html of [render(1, 1), render(null, 0), render(7, 3)]) {
      expect(disabled(html, 'Previous')).toBe(true)
      expect(disabled(html, 'Next')).toBe(true)
    }
    expect(render(7, 3)).toContain('— / 3')
    expect(render(1, 1)).toContain('1 / 1')
  })

  it('计数格里叠一份隐形的最宽计数（count(total, total)）占位：9 → 10 时按钮不动', () => {
    const html = render(9, 48)
    expect(html).toMatch(/aria-live="polite"[^>]*>9 \/ 48</)
    expect(html).toMatch(/aria-hidden="true" class="invisible[^"]*">48 \/ 48</)
    expect(render(null, 0)).toMatch(/aria-hidden="true" class="invisible[^"]*">— \/ 0</)
  })

  it('列表名放不下时省略，title 带全名；计数是 polite 的读数', () => {
    const html = render(2, 10000)
    expect(html).toContain('title="自选"')
    expect(html).toMatch(/aria-live="polite"[^>]*>2 \/ 10000</)
    expect(html).toContain('aria-label="Switch symbols"')
  })
})

describe('useNow', () => {
  it('跳点对齐到整格：离下一个整数倍还有多久，正好在整数倍上是一整格', () => {
    expect(nextTickDelay(1_000_250, 1000)).toBe(750)
    expect(nextTickDelay(2_000, 1000)).toBe(1000)
    expect(nextTickDelay(-250, 1000)).toBe(250)
    expect(nextTickDelay(5, 0)).toBe(1)
  })

  it('首次渲染就读一次时钟', () => {
    function Clock() {
      return <span>{useNow(1000, () => 42)}</span>
    }
    expect(renderToStaticMarkup(<Clock />)).toBe('<span>42</span>')
  })
})
