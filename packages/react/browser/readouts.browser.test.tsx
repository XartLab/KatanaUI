// SPDX-License-Identifier: MIT
import { describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { FlagMarkDemo } from '../gallery/pages/watchlist-order.tsx'
import { Button } from '../src/primitives/button.tsx'
import { FRESHNESS_STATES, FreshnessBadge } from '../src/katana/freshness-badge.tsx'
import { Kbd } from '../src/katana/kbd.tsx'
import { Led } from '../src/katana/led.tsx'
import { Tag } from '../src/katana/tag.tsx'
import { mount } from './render.tsx'

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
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
