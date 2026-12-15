// SPDX-License-Identifier: MIT
import { MonitorLabel } from '../../../src/index.ts'
import { Replay, Row } from '../../pages/parts.tsx'

const ground = {
  background: 'var(--k-monitor-background)',
  padding: 16,
  display: 'flex',
  flexWrap: 'wrap',
  gap: 16,
  alignItems: 'flex-start',
} as const

export default function MonitorLabelDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="monitor-label" style={{ width: '100%', maxWidth: 760 }}>
      <Replay>
        <Row name="title · counter · status">
          <div style={ground}>
            <MonitorLabel caption="Phase 2 · Relay to ring C">Coolant loop</MonitorLabel>
            <MonitorLabel kind="counter" caption="Time remaining to purge">
              118,406.20
            </MonitorLabel>
            <MonitorLabel kind="status" tone="ok" caption="Status">
              Nominal
            </MonitorLabel>
          </div>
        </Row>
        <Row name="play：enter（默认，放一次）· loop（放完停 3 秒再来）· still（不动）">
          <div style={ground}>
            <MonitorLabel kind="counter" caption="Enter" play="enter">
              204,117.85
            </MonitorLabel>
            <MonitorLabel kind="counter" caption="Loop" play="loop">
              204,117.85
            </MonitorLabel>
            <MonitorLabel kind="counter" caption="Still" play="still">
              204,117.85
            </MonitorLabel>
          </div>
        </Row>
        <Row name="alert · 常亮 / blink（42ms 一亮一灭，30 帧一轮）">
          <div style={ground}>
            <MonitorLabel tone="alert">Pressure high</MonitorLabel>
            <MonitorLabel tone="alert" blink="blink">
              Converging
            </MonitorLabel>
            <MonitorLabel kind="counter" tone="alert" caption="Limit">
              0.00
            </MonitorLabel>
          </div>
        </Row>
        <Row name="最坏情况：很长的字、很长的小标题、空小标题">
          <div style={{ ...ground, width: 360 }}>
            <MonitorLabel caption="Secondary relay chain · outer ring · bay 04 · line B">
              Auxiliary coolant loop
            </MonitorLabel>
            <MonitorLabel kind="counter" caption="">
              99,999,999.99
            </MonitorLabel>
          </div>
        </Row>
      </Replay>
    </div>
  )
}
