// SPDX-License-Identifier: MIT
import type { CSSProperties } from 'react'
import { ChannelTraces } from '../../../src/index.ts'
import { Replay, Row } from '../../pages/parts.tsx'

export default function ChannelTracesDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="channel-traces" style={{ width: '100%', maxWidth: 760 }}>
      <Replay>
        <Row name="四个通道 · 游标 0.28（640 × 420，canvas-reference 原尺寸）">
          <div style={{ width: 640, '--k-monitor-height': '420px' } as CSSProperties}>
            <ChannelTraces channels={['Intake', 'Core', 'Relay', 'Outflow']} seed={3} />
          </div>
        </Row>
        <Row name="六个通道 · 游标 0.6">
          <div style={{ width: '100%' }}>
            <ChannelTraces channels={['A1', 'A2', 'B1', 'B2', 'C1', 'C2']} cursor={0.6} seed={8} />
          </div>
        </Row>
        <Row name="最坏情况：一个通道、很长的名字、很窄">
          <div style={{ width: 220, '--k-monitor-height': '240px' } as CSSProperties}>
            <ChannelTraces channels={['Secondary auxiliary channel']} seed={2} />
          </div>
        </Row>
      </Replay>
    </div>
  )
}
