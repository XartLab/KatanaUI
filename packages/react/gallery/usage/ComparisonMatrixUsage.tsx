// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ComparisonMatrix, type ComparisonColumn, type ComparisonGroup } from '../../src/blocks'

const columns: ComparisonColumn[] = [
  { id: 'personal', label: '个人版', hint: '单人研究' },
  { id: 'team', label: '团队版', hint: '小组协作', featured: true },
  { id: 'desk', label: '机构版', hint: '多交易台' },
]
const groups: ComparisonGroup[] = [
  {
    id: 'research',
    label: '策略研究',
    rows: [
      { id: 'projects', label: '研究项目', values: { personal: 3, team: '不限', desk: '不限' } },
      { id: 'charts', label: '分时、日线和多周期图表', values: { personal: true, team: true, desk: true } },
      {
        id: 'backtest',
        label: '批量回测',
        hint: '并行对比多组参数',
        values: { personal: false, team: true, desk: true },
      },
      { id: 'depth', label: '历史盘口回放', values: { personal: false, team: true, desk: true } },
    ],
  },
  {
    id: 'collaboration',
    label: '团队协作',
    rows: [
      { id: 'members', label: '协作成员', values: { personal: 1, team: 20, desk: '不限' } },
      { id: 'notes', label: '交易笔记', values: { personal: true, team: true, desk: true } },
      { id: 'templates', label: '共享策略模板', values: { personal: false, team: true, desk: true } },
    ],
  },
  {
    id: 'oversight',
    label: '账户与审计',
    rows: [
      { id: 'verify', label: '双重验证', values: { personal: true, team: true, desk: true } },
      { id: 'roles', label: '按交易台分配权限', values: { personal: false, team: false, desk: true } },
      { id: 'archive', label: '审计记录', values: { personal: false, team: '30 天', desk: '1 年' } },
    ],
  },
]

export function ComparisonMatrixUsage() {
  const [column, setColumn] = useState('team')
  const [row, setRow] = useState<string | null>(null)
  const feature = groups.flatMap((group) => group.rows).find((entry) => entry.id === row)
  const plan = columns.find((entry) => entry.id === column)
  return (
    <div className="gal-stack" style={{ width: '100%', marginInline: 'auto', maxWidth: 652 }}>
      <div style={{ maxHeight: 520, overflow: 'auto' }}>
        <ComparisonMatrix
          label="研究工具功能对比"
          labels={{
            feature: '功能',
            differences: '只看差异',
            empty: '各列内容相同',
            included: '包含',
            excluded: '不包含',
          }}
          columns={columns}
          groups={groups}
          selection={{ column, row, onColumnChange: setColumn }}
          onSelect={(id) => setRow(id)}
        />
      </div>
      <p className="gal-note">
        示例数据 · {plan?.label} · {feature?.label ?? '点击列头切换高亮，点击功能或单元格定位。'}
      </p>
    </div>
  )
}
