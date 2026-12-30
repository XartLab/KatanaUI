// SPDX-License-Identifier: MIT
import { Streamgraph } from '../../src/quant'

const ticks = Array.from(
  { length: 49 },
  (_, i) =>
    String(9 + Math.floor((30 + i * 5) / 60)).padStart(2, '0') + ':' + String((30 + i * 5) % 60).padStart(2, '0'),
)
const series = ['科技', '能源', '消费', '金融', '医药'].map((name, i) => ({
  name,
  values: ticks.map((_, x) =>
    Math.round(
      20 + 10 * Math.sin(x * 0.22 + i) + 55 * Math.exp(-((x - i * 9 - 5) ** 2) / 42) + 9 * Math.sin(x * 0.41 + i * 4),
    ),
  ),
}))
export function StreamgraphUsage() {
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 680 }}>
      <Streamgraph label="行业成交量 · 万股" ticks={ticks} series={series} empty="暂无成交" />
      <p className="gal-note">模拟数据 · 点图例切换行业，拖动滑条查看各时刻的成交量。</p>
    </div>
  )
}
