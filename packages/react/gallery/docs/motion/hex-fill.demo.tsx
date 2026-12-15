// SPDX-License-Identifier: MIT
import type { CSSProperties } from 'react'
import { HexFill } from '../../../src/index.ts'
import { Replay, Row } from '../../pages/parts.tsx'

export default function HexFillDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="hex-fill" style={{ width: '100%', maxWidth: 760 }}>
      <Replay>
        <Row name="left · 半径 14（480 × 300）">
          <div style={{ width: 480, '--k-monitor-height': '300px' } as CSSProperties}>
            <HexFill />
          </div>
        </Row>
        <Row name="center · 半径 18">
          <div style={{ width: 480 }}>
            <HexFill origin="center" radius={18} seed={2} />
          </div>
        </Row>
        <Row name="最坏情况：半径 6、很窄">
          <div style={{ width: 200, '--k-monitor-height': '120px' } as CSSProperties}>
            <HexFill radius={6} />
          </div>
        </Row>
      </Replay>
    </div>
  )
}
