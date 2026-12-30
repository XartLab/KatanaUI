// SPDX-License-Identifier: MIT
import { SheetFrame, sheetNumber } from '../../src/index'

export function SheetFrameUsage() {
  return (
    <div style={{ width: 360, padding: 8 }}>
      <SheetFrame
        title="Bracket · front view"
        subtitle="Scale 1:2 · mm"
        fields={[
          { label: 'DWG', value: 'KT-0460-02' },
          { label: 'Sheet', value: sheetNumber(2, 3) },
        ]}
      >
        <p>Drawing goes here.</p>
      </SheetFrame>
    </div>
  )
}
