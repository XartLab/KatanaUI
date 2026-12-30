// SPDX-License-Identifier: MIT
import { LineChart } from '../../src/quant'

// 示例数据：写死的归一化净值（起点 100），中间 3 天停牌没有数；不是行情。
const DAYS = Array.from({ length: 24 }, (_, i) => new Date(Date.UTC(2026, 10, 2 + i)).toISOString().slice(5, 10))
const wave = (drift: number, swing: number, phase: number) =>
  DAYS.map((_, i) => +(100 + drift * i + swing * Math.sin(i / 2.3 + phase) - swing * Math.sin(phase)).toFixed(2))
const strategy = wave(0.42, 2.1, 0.4)
const halted = wave(0.18, 2.6, 2).map((value, i) => (i >= 9 && i < 12 ? null : value))
const benchmark = wave(0.1, 1.2, 1.1)

export function LineChartUsage() {
  return (
    <div className="gal-wide" style={{ width: '100%', maxWidth: 640 }} data-gallery-line="main">
      <LineChart
        label="示例：三条净值走势"
        x={{ labels: DAYS, titles: DAYS.map((day) => `2026-${day}`) }}
        series={[
          { key: 'strategy', label: '策略', values: strategy, variant: 'area' },
          { key: 'halted', label: '停牌过的标的', values: halted },
          { key: 'benchmark', label: '基准', values: benchmark, variant: 'dashed' },
        ]}
        plot={{ height: 200, format: (value) => value.toFixed(1) }}
        legend={{ labels: { group: '序列', hint: 'Alt 加点只看这一条' } }}
        view={{
          actionLabels: { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
          tableLabel: '三条净值',
          tableXHead: '日期',
          source: '演示数据 · 起点 100 · 非行情',
        }}
      />
    </div>
  )
}
