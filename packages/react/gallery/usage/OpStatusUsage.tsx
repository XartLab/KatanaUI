// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, OpStatus, type OpStatusTone } from '../../src/index'

// Keep OpStatus mounted: it holds its height while idle, so nothing below moves when a status appears.
export function OpStatusUsage() {
  const [status, setStatus] = useState<{ tone: OpStatusTone; text?: string; done: number }>({ tone: 'idle', done: 0 })
  const extend = async () => {
    for (let done = 0; done < 12; done += 1) {
      setStatus({ tone: 'busy', text: `Extending · ${done} / 12 months`, done })
      await new Promise((resolve) => setTimeout(resolve, 150))
    }
    setStatus({ tone: 'ok', text: 'Done · 41,280 bars added', done: 12 })
  }
  return (
    <div style={{ display: 'grid', gap: 6, width: 280 }}>
      <Button size="sm" pending={status.tone === 'busy'} onClick={extend}>
        Extend 12 months
      </Button>
      <OpStatus
        tone={status.tone}
        text={status.text}
        progress={{ done: status.done, total: 12 }}
        label="Extend progress"
      />
    </div>
  )
}
