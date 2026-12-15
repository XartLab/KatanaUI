// SPDX-License-Identifier: MIT
import type { CSSProperties } from 'react'
import { DistortionContours } from '../../../src/index.ts'
import { Replay, Row } from '../../pages/parts.tsx'

export default function DistortionContoursDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="distortion-contours" style={{ width: '100%', maxWidth: 760 }}>
      <Replay>
        <Row name="两个坑 · 22 条线（680 × 420）">
          <div style={{ width: 680, '--k-monitor-height': '420px' } as CSSProperties}>
            <DistortionContours seed={4} />
          </div>
        </Row>
        <Row name="没有坑：等距直线">
          <div style={{ width: '100%', '--k-monitor-height': '220px' } as CSSProperties}>
            <DistortionContours pits={0} />
          </div>
        </Row>
        <Row name="最坏情况：五个坑、40 条线、很小">
          <div style={{ width: 320, '--k-monitor-height': '200px' } as CSSProperties}>
            <DistortionContours pits={5} lines={40} seed={9} />
          </div>
        </Row>
      </Replay>
    </div>
  )
}
