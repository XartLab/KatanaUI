// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { LimitUpWaterfall } from '../../src/cn'

export function LimitUpWaterfallUsage() {
  const [minute, setMinute] = useState<number | null>(null)
  return (
    <LimitUpWaterfall
      events={[
        { code: '600001', time: '09:25', kind: 'seal' },
        { code: '600002', time: '09:41', kind: 'seal' },
        { code: '600002', time: '10:12', kind: 'break' },
        { code: '600003', time: '13:30', kind: 'seal' },
        { code: '600002', time: '14:05', kind: 'seal' },
      ]}
      now="14:56"
      activeMinute={minute}
      onActiveMinuteChange={setMinute}
    />
  )
}
