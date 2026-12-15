// SPDX-License-Identifier: MIT
import { TitleCard } from '../../../src/index.ts'
import { Replay, Row } from '../../pages/parts.tsx'

export default function TitleCardDemo() {
  return (
    <div className="gal-stack" data-gallery-motion="title-card" style={{ width: '100%', maxWidth: 760 }}>
      <Replay>
        <Row name="card · 640 宽（canvas-reference 原尺寸）">
          <div style={{ width: 640 }}>
            <TitleCard kicker="第七話" title={'静かな、\n雨の日'} caption="Episode:7  A quiet rainy day" />
          </div>
        </Row>
        <Row name="header">
          <div style={{ width: '100%' }}>
            <TitleCard variant="header" title="第三区画 封鎖中" caption="Section three sealed" />
          </div>
        </Row>
        <Row name="wide（剧场版拉宽 1.45）">
          <div style={{ width: 560 }}>
            <TitleCard variant="wide" title="起動準備完了" caption="Start-up ready" />
          </div>
        </Row>
        <Row name="最坏情况：320 宽的卡、三行、长英文">
          <div style={{ width: 320 }}>
            <TitleCard
              kicker="第十二話"
              title={'予備回路、\n主回路、\n第三区画'}
              caption="Episode:12  Auxiliary circuit, main circuit and the third section"
            />
          </div>
        </Row>
      </Replay>
    </div>
  )
}
