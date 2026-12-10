// SPDX-License-Identifier: MIT
import { HudTitle, Led, Tag } from '../../src/index'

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
