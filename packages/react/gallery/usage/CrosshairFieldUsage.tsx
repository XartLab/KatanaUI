// SPDX-License-Identifier: MIT
import type { CSSProperties } from 'react'
import { CrosshairField } from '../../src/index'

export function CrosshairFieldUsage() {
  return (
    <div style={{ width: 574, '--k-monitor-height': '268px' } as CSSProperties}>
      <CrosshairField variant="double" layout={{ rows: 3, cols: 3 }} play="loop" />
    </div>
  )
}
