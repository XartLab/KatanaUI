// SPDX-License-Identifier: MIT
import { BarChart } from '../../src/quant'

// 示例数据：写死的数，不是行情与回测。
const VIEW = {
  actionLabels: { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
  source: '演示数据 · 非行情',
}
const DAYS = ['周一', '周二', '周三', '周四', '周五']
const PNL = [1240, -380, 620, -1510, 2080, 0, 450, -260, 990, 1730, null, -720]

export function BarChartUsage() {
  return (
    <div
      className="gal-wide"
      style={{ width: '100%', maxWidth: 640, display: 'grid', gap: 24 }}
      data-gallery-bar="main"
    >
      <BarChart
        label="示例：本周与上周成交额，亿元"
        x={{ labels: DAYS }}
        series={[
          { key: 'now', label: '本周', values: [8420, 9130, 7680, 10240, 9560] },
          { key: 'last', label: '上周', values: [7900, 8210, 8840, 8020, 7450] },
        ]}
        plot={{ format: (value) => value.toLocaleString('en-US'), average: '均值' }}
        legend={{ labels: { group: '周' } }}
        view={{ ...VIEW, tableLabel: '成交额', tableXHead: '星期' }}
      />
      <BarChart
        label="示例：每日盈亏"
        x={{ labels: PNL.map((_, i) => `11-${String(i + 2).padStart(2, '0')}`) }}
        series={[{ key: 'pnl', label: '盈亏', values: PNL, tones: 'sign' }]}
        plot={{ format: (value) => value.toLocaleString('en-US', { signDisplay: 'exceptZero' }) }}
        view={{ ...VIEW, tableLabel: '每日盈亏', tableXHead: '日期' }}
      />
    </div>
  )
}
