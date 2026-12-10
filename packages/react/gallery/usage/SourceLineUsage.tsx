// SPDX-License-Identifier: MIT
import { SourceLine } from '../../src/katana/source-line.tsx'

export function SourceLineUsage() {
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <SourceLine>Source / simulated L2 · fixed seed 20261210</SourceLine>
      <SourceLine stale={{ since: '14:26:40', source: 'L2-B' }} labels={{ stale: 'Stale' }}>
        Source / simulated L2 · fixed seed 20261210
      </SourceLine>
    </div>
  )
}
