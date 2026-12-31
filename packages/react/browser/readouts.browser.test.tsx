// SPDX-License-Identifier: MIT
import { describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { Code } from '../src/katana/code.tsx'
import { FlagMarkDemo } from '../gallery/pages/watchlist-order.tsx'
import { Button } from '../src/primitives/button.tsx'
import { FRESHNESS_STATES, FreshnessBadge } from '../src/katana/freshness-badge.tsx'
import { Kbd } from '../src/katana/kbd.tsx'
import { Led } from '../src/katana/led.tsx'
import { Tag } from '../src/katana/tag.tsx'
import { TierMark } from '../src/katana/tier-mark.tsx'
import { mount } from './render.tsx'

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    test('code', async () => {
      const command = 'git switch  main'
      const branch = 'feature/' + 'portfolio-execution-ref'.repeat(5)
      const frame = await mount(
        <div style={{ width: '18ch' }}>
          <Code text={command} />
          <div style={{ display: 'flex' }}>
            <span>id</span>
            <Code text={branch} variant="plain" />
          </div>
        </div>,
        theme,
      )
      const [muted, plain] = frame.querySelectorAll<HTMLElement>('code')
      const style = getComputedStyle(plain!)
      expect(style.textOverflow).toBe('ellipsis')
      expect(style.whiteSpace).toBe('pre')
      expect(style.paddingInlineStart).toBe('0px')
      expect(getComputedStyle(muted!).backgroundColor).not.toBe(style.backgroundColor)
      expect(plain!.scrollWidth).toBeGreaterThan(plain!.clientWidth)
      const row = plain!.parentElement!
      expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
      // 捕获浏览器实际复制的选择区，避免自动化改写使用者剪贴板。
      for (const code of [muted!, plain!]) {
        let selection = ''
        function copy(e: ClipboardEvent) {
          e.preventDefault()
          selection = window.getSelection()?.toString() ?? ''
        }
        document.addEventListener('copy', copy)
        try {
          await userEvent.click(code)
          await userEvent.keyboard('{Control>}c{/Control}')
          expect(selection).toBe(code === muted ? command : branch)
        } finally {
          document.removeEventListener('copy', copy)
          window.getSelection()?.removeAllRanges()
        }
      }
    })

    test('kbd', async () => {
      await mount(<Kbd parts={['⌘', 'Shift', 'K']} label="Command Shift K" />, theme)
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-kbd`)
    })
    test('flag-mark', async () => {
      await mount(<FlagMarkDemo />, theme)
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-flag-mark`)
    })
    test('tag', async () => {
      await mount(
        <>
          {(['neutral', 'ok', 'warn', 'danger', 'info', 'up', 'down'] as const).map((tone) => (
            <Tag key={tone} tone={tone}>
              {tone}
            </Tag>
          ))}
          <Tag tone="warn" outlined size="sm">
            est
          </Tag>
          <Tag tone="info" maxWidth="7em">
            Price alert triggered
          </Tag>
        </>,
        theme,
      )
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-tag`)
    })
    test('led', async () => {
      await mount(
        <>
          {(['off', 'accent', 'ok', 'warn', 'danger'] as const).map((tone) => (
            <Led key={tone} tone={tone} label={tone} />
          ))}
        </>,
        theme,
      )
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-led`)
    })
    test('freshness-badge', async () => {
      const reading = { live: '3s ago', delayed: '42s ago', stalled: '12 min ago' } as const
      await mount(
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, width: 420 }}>
          {FRESHNESS_STATES.map((state) => (
            <FreshnessBadge
              key={state}
              state={state}
              status={state}
              reading={state in reading ? reading[state as keyof typeof reading] : undefined}
              onReload={state === 'closed' ? undefined : () => {}}
            />
          ))}
          <FreshnessBadge state="stalled" status="stalled" reading="1234 h ago" />
          <span style={{ display: 'inline-flex', width: 52 }}>
            <FreshnessBadge state="delayed" status="delayed" reading="59s ago" compactText="59s" />
          </span>
          <span style={{ display: 'inline-flex', width: 24 }}>
            <FreshnessBadge state="delayed" status="delayed" reading="59s ago" compactText="59s" />
          </span>
        </div>,
        theme,
      )
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-freshness-badge`)
    })
    // #537 分档信号条：0–4 档、不分档（虚线）、自定颜色（按档的单色相明度）、12 格的极多档位。
    test('tier-mark', async () => {
      await mount(
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--k-content-secondary-foreground)' }}>
          {[4, 3, 2, 1, 0].map((level) => (
            <TierMark key={level} level={level} />
          ))}
          <TierMark level={null} />
          <TierMark level={3} color="var(--k-status-info-foreground)" />
          <TierMark level={7} steps={12} color="var(--k-chart-accent-foreground)" />
        </div>,
        theme,
      )
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-tier-mark`)
    })
    test('button', async () => {
      await mount(
        <>
          <Button variant="primary">Save</Button>
          <Button>Cancel</Button>
          <Button size="sm">Small</Button>
        </>,
        theme,
      )
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-button`)
    })
  })
}
