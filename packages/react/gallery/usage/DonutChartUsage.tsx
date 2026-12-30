// SPDX-License-Identifier: MIT
import { DonutChart } from '../../src/quant'

// 示例数据：写死的持仓市值，不是任何账户。
const HOLDINGS = [
  ['bank', '银行', 312_000],
  ['semi', '半导体', 268_500],
  ['power', '电力设备', 187_200],
  ['food', '食品饮料', 96_400],
  ['med', '医药生物', 71_300],
  ['metal', '有色金属', 22_800],
  ['media', '传媒', 9_600],
  ['cash', '现金', 5_100],
] as const

export function DonutChartUsage() {
  return (
    <div className="gal-wide" style={{ width: '100%', maxWidth: 560 }} data-gallery-donut="main">
      <DonutChart
        label="示例：持仓按行业占比"
        items={HOLDINGS.map(([key, label, value]) => ({ key, label, value }))}
        labels={{
          total: '总市值',
          other: '其他',
          legend: { group: '行业' },
          value: (value) => value.toLocaleString('en-US'),
        }}
        view={{
          actionLabels: { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
          tableLabel: '持仓占比',
          tableHead: ['行业', '市值', '占比'],
          source: '演示数据 · 非真实账户',
        }}
      />
    </div>
  )
}
