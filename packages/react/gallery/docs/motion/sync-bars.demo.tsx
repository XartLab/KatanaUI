// SPDX-License-Identifier: MIT
import { SyncBars } from '../../../src/index.ts'
import { Replay, Row } from '../../pages/parts.tsx'

export default function SyncBarsDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="sync-bars" style={{ width: '100%', maxWidth: 760 }}>
      <Replay>
        <Row name="三列各 14 条 · 四块 SYNC">
          <div style={{ width: 420 }}>
            <SyncBars />
          </div>
        </Row>
        <Row name="最坏情况：参差的列、没有牌、一列空">
          <div style={{ width: 420 }}>
            <SyncBars columns={[6, 18, 0, 3]} tags={0} />
          </div>
        </Row>
      </Replay>
    </div>
  )
}
