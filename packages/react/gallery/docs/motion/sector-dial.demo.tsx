// SPDX-License-Identifier: MIT
import { SectorDialUsage } from '../../usage/SectorDialUsage.tsx'
import { MonitorLabel, SectorDial } from '../../../src/index.ts'
import { Replay, Row } from '../../pages/parts.tsx'

export default function SectorDialDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="sector-dial" style={{ width: '100%', maxWidth: 760 }}>
      <Replay>
        <Row name="三块扇区 · 四角计数（680 × 440）">
          <div style={{ width: 680 }}>
            <SectorDialUsage />
          </div>
        </Row>
        <Row name="最坏情况：六块、长名字、两行节点、没有角">
          <div style={{ width: 480 }}>
            <SectorDial
              sectors={['North relay · 01', 'East · 02', 'South lattice · 03', 'West · 04', 'Upper · 05', 'Lower · 06']}
              node={'HUB\n0001'}
              rings={6}
            />
          </div>
        </Row>
        <Row name="一个角也行">
          <div style={{ width: 360 }}>
            <SectorDial
              sectors={['A', 'B']}
              corners={{
                bottomRight: (
                  <MonitorLabel kind="counter" caption="Elapsed">
                    0.42
                  </MonitorLabel>
                ),
              }}
            />
          </div>
        </Row>
      </Replay>
    </div>
  )
}
