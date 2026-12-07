// SPDX-License-Identifier: MIT
import { DotField } from '../../src/index'

export function DotFieldUsage() {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <DotField preset="connecting" label="Connecting to exchange" />
      <DotField preset="thinking" label="Agent is thinking" />
      <DotField preset="streaming" label="Receiving quotes" />
      <DotField preset="progress" value={0.62} label="Backfilling history" />
      <DotField preset="done" label="Synced" />
    </div>
  )
}
