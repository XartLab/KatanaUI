// SPDX-License-Identifier: MIT
import { BatchProgress, Button } from '../../src/index'

// Write the outcome in `summary`; `tone` only colors the bar.
export function BatchProgressUsage() {
  return (
    <div style={{ width: 380 }}>
      <BatchProgress
        title="Re-fetch stale symbols"
        done={37}
        total={120}
        slots={{ summary: '35 ok · 2 failed', actions: <Button size="sm">Pause</Button> }}
        progressLabel="Re-fetch progress"
      />
    </div>
  )
}
