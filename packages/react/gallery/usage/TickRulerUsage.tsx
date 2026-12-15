// SPDX-License-Identifier: MIT
import { TickRuler } from '../../src/index'

export function TickRulerUsage() {
  return (
    <div style={{ background: 'var(--k-monitor-background)', padding: 12 }}>
      <TickRuler from={0} to={100} step={2} marks={{ major: 5, label: 5 }} />
    </div>
  )
}
