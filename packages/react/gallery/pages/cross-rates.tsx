// SPDX-License-Identifier: MIT
// CrossRates 交叉汇率矩阵的文档站演示（#147）。八种主要货币的汇率与涨跌幅全是编的演示数据，不是行情：
// 先给每种货币一个「值多少美元」与当日涨跌，交叉汇率由两者相除得出，所以矩阵里 A/B 与 B/A 互为倒数、涨跌幅前后一致。
import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../../src/index'
import { CrossRates, type CrossRate, type CrossRatesLabels, type CrossRatesMode } from '../../src/quotes/index.ts'
import { ActionLog } from './parts'

const SAMPLE = '演示数据，不是行情'

/** 每种货币值多少美元、当日对美元涨跌了百分之几（编的）。 */
const USD_VALUE: Readonly<Record<string, readonly [number, number]>> = {
  EUR: [1.0845, 0.18],
  USD: [1, 0],
  JPY: [0.0066164, 0.52],
  GBP: [1.2712, -0.12],
  CHF: [1.1307, 0.31],
  AUD: [0.6583, -0.44],
  CAD: [0.7349, -0.07],
  NZD: [0.6021, -0.58],
}

export const CROSS_CURRENCIES = Object.keys(USD_VALUE)

export const CROSS_RATES: readonly CrossRate[] = CROSS_CURRENCIES.flatMap((base) =>
  CROSS_CURRENCIES.filter((quote) => quote !== base).map((quote) => {
    const [b, bc] = USD_VALUE[base]!
    const [q, qc] = USD_VALUE[quote]!
    return { base, quote, rate: b / q, changePct: ((1 + bc / 100) / (1 + qc / 100) - 1) * 100 }
  }),
)

export const CROSS_LABELS: CrossRatesLabels = {
  grid: 'Cross rates',
  corner: 'Base / Quote',
  cell: (base, quote, rate, change) => `${base}/${quote} ${rate}, ${change}`,
  empty: 'No currencies',
}

export function CrossRatesDemo() {
  const [mode, setMode] = useState<CrossRatesMode>('rate')
  const [log, setLog] = useState('')
  return (
    <>
      <ToggleGroup
        size="sm"
        aria-label="Mode"
        value={mode}
        onValueChange={(value) => value && setMode(value as CrossRatesMode)}
      >
        <ToggleGroupItem value="rate">Rates</ToggleGroupItem>
        <ToggleGroupItem value="heat">Heatmap</ToggleGroupItem>
      </ToggleGroup>
      <div className="gal-wide" data-gallery-cross-rates style={{ maxWidth: 760 }}>
        <CrossRates
          currencies={CROSS_CURRENCIES}
          rates={CROSS_RATES}
          mode={mode}
          labels={CROSS_LABELS}
          onSelect={(pair) => setLog(`Open chart · ${pair.base}/${pair.quote}`)}
        />
      </div>
      <ActionLog text={log} />
      <p className="gal-note">
        {SAMPLE}。行是基准货币、列是计价货币，一格是 1
        单位行货币值多少列货币。悬停或用方向键走格，所在行列与表头一起提亮；对角线留空、方向键跳过；点格子或按 Enter
        选中。热力模式默认 limit 0.6：分界 ±0.1%、±0.3%、±0.5%。
      </p>
    </>
  )
}
