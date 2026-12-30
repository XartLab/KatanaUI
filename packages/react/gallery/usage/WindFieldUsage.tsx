// SPDX-License-Identifier: MIT
import { WindField } from '../../src/index'

export function WindFieldUsage() {
  return (
    <div style={{ position: 'relative', height: 200, border: '1px solid var(--line-100)' }}>
      <WindField className="h-full w-full" scene={{ seed: 3 }} still={{ time: 0.8 }}>
        <div style={{ padding: 16 }}>Downwash 02</div>
      </WindField>
    </div>
  )
}
