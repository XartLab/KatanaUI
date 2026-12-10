// SPDX-License-Identifier: MIT
import { HudReadout } from '../../src/blocks/hud-readout/hud-readout.tsx'

export function HudReadoutUsage() {
  return (
    <div style={{ width: 400, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <HudReadout
        label="指数"
        items={[
          { key: 'sh', label: '上证指数', value: 3412.58, delta: 0.42, reserve: 99999.99 },
          { key: 'sz', label: '深证成指', value: 10986.31, delta: -0.18, reserve: 99999.99 },
          { key: 'cy', label: '创业板指', value: 2241.07, delta: 1.36, reserve: 99999.99 },
        ]}
      />
      <HudReadout
        label="账户"
        layout="columns"
        size="md"
        items={[
          { key: 'eq', label: '权益', value: 1024310.5, reserve: 9999999.99 },
          { key: 'pnl', label: '当日盈亏', value: 20628.9, delta: 2.05, reserve: -9999999.99 },
        ]}
      />
    </div>
  )
}
