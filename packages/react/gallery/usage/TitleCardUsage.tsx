// SPDX-License-Identifier: MIT
import { TitleCard } from '../../src/index'

export function TitleCardUsage() {
  return (
    <div style={{ width: 480 }}>
      <TitleCard variant="card" kicker="第七話" title={'静かな、\n雨の日'} caption="Episode:7  A quiet rainy day" />
    </div>
  )
}
