// SPDX-License-Identifier: MIT
import { HudTitle } from '../../src/katana/hud-title.tsx'
import { Led } from '../../src/katana/led.tsx'
import { Tag } from '../../src/katana/tag.tsx'

export function HudTitleUsage() {
  return (
    <HudTitle
      page="Automation · overview"
      title="Run center"
      meta={
        <>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Led tone="ok" small label="Connected" />
            Connected
          </span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>14:27:03</span>
          <Tag outlined>SIM</Tag>
        </>
      }
    />
  )
}
