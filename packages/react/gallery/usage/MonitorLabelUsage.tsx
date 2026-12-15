// SPDX-License-Identifier: MIT
import { MonitorLabel } from '../../src/index'

export function MonitorLabelUsage() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, background: 'var(--k-monitor-background)', padding: 16 }}>
      <MonitorLabel caption="Phase 2 · Relay to ring C">Coolant loop</MonitorLabel>
      <MonitorLabel kind="counter" caption="Time remaining to purge">
        118,406.20
      </MonitorLabel>
      <MonitorLabel kind="status" tone="ok" caption="Status">
        Nominal
      </MonitorLabel>
      <MonitorLabel tone="alert" blink="blink">
        Pressure high
      </MonitorLabel>
    </div>
  )
}
