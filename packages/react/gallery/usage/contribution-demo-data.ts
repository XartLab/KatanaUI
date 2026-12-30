// SPDX-License-Identifier: MIT
// 分段贡献条与拆解卡的演示数据（KatanaUI #484）：编出来的「龙头分」，6 项因子（照 KATANAview #2856 的口径：动量、换手、成交额、市值、量比、连板），
// 不是行情。颜色只用 TONE_SAFE_SERIES（不跟涨跌色撞色的分类色顺序）。文档站页、用法与组件截图共用这一份。
import { assignToneSafeSeries, type BreakdownRow, type ContributionPart } from '../../src/quant'

export const FACTORS = ['momentum', 'turnover', 'amount', 'cap', 'boards', 'volume'] as const
export type Factor = (typeof FACTORS)[number]
export const FACTOR_COLOR = assignToneSafeSeries(FACTORS)
export const FACTOR_LABEL: Record<Factor, string> = {
  momentum: '动量',
  turnover: '换手',
  amount: '成交额',
  cap: '市值',
  boards: '连板',
  volume: '量比',
}
export const FACTOR_WHY: Partial<Record<Factor, string>> = {
  volume: '数据源没有量比',
  boards: '涨停池没取到，不知道是不是连板',
}

export type FactorScore = {
  factor: Factor
  /** 原值的写法（调用方格式化好）。 */
  raw: string
  /** 0–100 的分；null 是缺。 */
  score: number | null
  /** 权重（缺项不进分，权重在有值的项之间重新分配）。 */
  weight: number
}

export type DemoStock = { name: string; factors: FactorScore[] }

/** 贡献 = 分 × 权重（权重已按有值的项重新分配）。 */
export function contributionOf(stock: DemoStock): { part: ContributionPart; row: BreakdownRow }[] {
  const used = stock.factors.filter((f) => f.score !== null)
  const weightSum = used.reduce((sum, f) => sum + f.weight, 0) || 1
  return stock.factors.map((f) => {
    const weight = f.score === null ? 0 : f.weight / weightSum
    const value = f.score === null ? null : f.score * weight
    return {
      part: { key: f.factor, label: FACTOR_LABEL[f.factor], value, color: FACTOR_COLOR[f.factor]! },
      row: {
        key: f.factor,
        label: FACTOR_LABEL[f.factor],
        color: FACTOR_COLOR[f.factor]!,
        ...(f.score === null
          ? { missing: `缺，不进分：${FACTOR_WHY[f.factor] ?? '数据源没给'}` }
          : {
              value: {
                raw: f.raw,
                score: f.score.toFixed(0),
                weight: `${(weight * 100).toFixed(0)}%`,
                contribution: (value ?? 0).toFixed(1),
              },
            }),
      },
    }
  })
}

export const scoreOf = (stock: DemoStock) => contributionOf(stock).reduce((sum, { part }) => sum + (part.value ?? 0), 0)
export const usedOf = (stock: DemoStock) => stock.factors.filter((f) => f.score !== null).length

const f = (factor: Factor, raw: string, score: number | null, weight: number): FactorScore => ({
  factor,
  raw,
  score,
  weight,
})

/** 常规：量比缺（数据源没有），其余五项都有。 */
export const STOCKS: DemoStock[] = [
  {
    name: '示例科技',
    factors: [
      f('momentum', '+9.98%', 96, 0.3),
      f('turnover', '18.42%', 82, 0.15),
      f('amount', '42.6 亿', 88, 0.2),
      f('cap', '312 亿', 64, 0.1),
      f('boards', '3 连板', 90, 0.15),
      f('volume', '—', null, 0.1),
    ],
  },
  {
    name: '示例电子',
    factors: [
      f('momentum', '+6.12%', 71, 0.3),
      f('turnover', '9.80%', 58, 0.15),
      f('amount', '18.3 亿', 66, 0.2),
      f('cap', '128 亿', 47, 0.1),
      f('boards', '首板', 40, 0.15),
      f('volume', '—', null, 0.1),
    ],
  },
  {
    name: '示例材料',
    factors: [
      f('momentum', '+3.05%', 44, 0.3),
      f('turnover', '4.21%', 31, 0.15),
      f('amount', '6.9 亿', 38, 0.2),
      f('cap', '76 亿', 29, 0.1),
      f('boards', '—', null, 0.15),
      f('volume', '—', null, 0.1),
    ],
  },
]

/** 六项都有值、都满分：条正好满。 */
export const FULL: DemoStock = {
  name: '全满示例',
  factors: FACTORS.map((factor) => f(factor, '—', 100, 1)),
}
/** 六项都有值、都是 0：只剩轨道。 */
export const ZERO: DemoStock = {
  name: '全空示例',
  factors: FACTORS.map((factor) => f(factor, '—', 0, 1)),
}
