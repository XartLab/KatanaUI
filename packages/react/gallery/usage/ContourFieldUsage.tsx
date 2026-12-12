// SPDX-License-Identifier: MIT
import { ContourField } from '../../src/index'

export function ContourFieldUsage() {
  return (
    <div style={{ position: 'relative', height: 160, border: '1px solid var(--line-100)' }}>
      <ContourField accentLevel={7} className="h-full w-full" paused seed={7}>
        <div style={{ padding: 16 }}>Survey 07</div>
      </ContourField>
    </div>
  )
}
