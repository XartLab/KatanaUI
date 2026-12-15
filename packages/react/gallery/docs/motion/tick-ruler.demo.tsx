// SPDX-License-Identifier: MIT
import { TickRuler } from '../../../src/index.ts'
import { Row } from '../../pages/parts.tsx'

const ground = { background: 'var(--k-monitor-background)', padding: 12 }

export default function TickRulerDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="tick-ruler" style={{ width: '100%', maxWidth: 760 }}>
      <Row name="end（刻度往下挂）· 0–100 · 每 2 一格 · 每 10 一个数">
        <div style={{ ...ground, flex: 1 }}>
          <TickRuler />
        </div>
      </Row>
      <Row name="large · 5 到 105 · 数字落在整十上（原片 s/001 的底尺）">
        <div style={{ ...ground, flex: 1 }}>
          <TickRuler from={5} to={105} step={1} marks={{ major: 2, label: 10 }} scale="large" />
        </div>
      </Row>
      <Row name="start（刻度往上挂）· 不写数字">
        <div style={{ ...ground, flex: 1 }}>
          <TickRuler side="start" marks={{ label: 0 }} />
        </div>
      </Row>
      <Row name="竖向 · −50 到 +50 · 左右两边">
        <div style={{ ...ground, display: 'flex', gap: 40, height: 260 }}>
          <TickRuler orientation="vertical" from={-50} to={50} step={2} />
          <TickRuler orientation="vertical" from={-50} to={50} step={2} side="start" />
        </div>
      </Row>
      <Row name="最坏情况：小数步长、每 4 格一个数、很窄">
        <div style={{ ...ground, width: 260 }}>
          <TickRuler from={0} to={1} step={0.05} marks={{ major: 4, label: 4 }} />
        </div>
      </Row>
    </div>
  )
}
