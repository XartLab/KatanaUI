// SPDX-License-Identifier: MIT
import { LimitUpSealChart } from '../../src/cn'

export function LimitUpSealChartUsage() {
  return (
    <LimitUpSealChart
      now="14:30"
      rows={[
        { code: '600001', name: '甲', time: '09:25', openCount: 0, status: 'sealed' },
        { code: '600002', name: '乙', time: '10:05', lastSeal: '13:20', openCount: 2, status: 'sealed' },
        { code: '600003', name: '丙', time: '11:12', status: 'broken' },
      ]}
    />
  )
}
