// SPDX-License-Identifier: MIT
import type { CSSProperties } from 'react'
import { CrosshairField } from '../../../src/index.ts'
import { Replay, Row } from '../../pages/parts.tsx'

export default function CrosshairFieldDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="crosshair-field" style={{ width: '100%', maxWidth: 760 }}>
      <Replay>
        <Row name="double · 3 × 3 · 交错半格 · 上下两条尺（574 × 268，Ibelick 画板原尺寸）">
          <div style={{ width: 574, '--k-monitor-height': '268px' } as CSSProperties}>
            <CrosshairField />
          </div>
        </Row>
        <Row name="grid · 6 × 6 · 隔列高线 · 底尺带数字（原片 s/001）">
          <div style={{ width: '100%', '--k-monitor-height': '420px' } as CSSProperties}>
            <CrosshairField variant="grid" />
          </div>
        </Row>
        <Row name="最坏情况：窄、7 行 5 列、自定义编号、半格以外的交错">
          <div style={{ width: 320, '--k-monitor-height': '300px' } as CSSProperties}>
            <CrosshairField layout={{ rows: 7, cols: 5, stagger: 0.33 }} label={(row, column) => `R${row}C${column}`} />
          </div>
        </Row>
      </Replay>
    </div>
  )
}
