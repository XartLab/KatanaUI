// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { PeriodPicker, type FiscalRange } from '../../src/index'
import { StatementTable } from '../../src/blocks'

const periods = {
  fy: [
    { id: '2025FY', label: '2025 FY' },
    { id: '2026FY', label: '2026 FY' },
  ],
  q: ['2025Q3', '2025Q4', '2026Q1', '2026Q2'].map((id) => ({ id, label: id })),
  ttm: ['2026Q1', '2026Q2'].map((id) => ({ id, label: id + ' TTM' })),
}
const revenue = {
  fy: { '2025FY': 368, '2026FY': null },
  q: { '2025Q3': 98, '2025Q4': 102, '2026Q1': 107, '2026Q2': 115 },
  ttm: { '2026Q1': 395, '2026Q2': 422 },
}
const labels = {
  frequency: '报告频率',
  fy: '年度',
  q: '单季',
  ttm: 'TTM',
  start: '起始财期',
  end: '结束财期',
  empty: '暂无财期',
}

export function PeriodPickerUsage() {
  const [value, setValue] = useState<FiscalRange>({ frequency: 'q', start: '2025Q3', end: '2026Q2' })
  const list = periods[value.frequency]
  const visible = list.slice(
    list.findIndex((p) => p.id === value.start),
    list.findIndex((p) => p.id === value.end) + 1,
  )
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 740 }}>
      <PeriodPicker periods={periods} value={value} onValueChange={setValue} labels={labels} />
      <StatementTable
        items={[{ id: 'revenue', label: '营业收入' }]}
        periods={visible}
        values={{ revenue: revenue[value.frequency] }}
        periodsPerYear={value.frequency === 'fy' ? 1 : 4}
        labels={{
          table: '模拟利润表',
          item: '科目',
          modeGroup: '口径',
          value: '原值',
          yoy: '同比',
          qoq: '环比',
          collapse: (item) => '收起 ' + item.label,
          expand: (item) => '展开 ' + item.label,
          revised: (n) => '修订 ' + n,
          empty: '暂无科目',
        }}
        source="模拟数据 · 截至 2026-08-31 · 人民币百万元 · 原始披露 · 未披露用破折号表示"
      />
    </div>
  )
}
