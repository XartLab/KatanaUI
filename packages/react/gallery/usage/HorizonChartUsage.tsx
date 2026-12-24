// SPDX-License-Identifier: MIT
import { useState, type CSSProperties } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../../src/index'
import { HorizonChart, HorizonLegend, type HorizonRow } from '../../src/quant'

const HZ_POINTS = 48

const hz = (f: (i: number) => number) => Array.from({ length: HZ_POINTS }, (_, i) => +f(i).toFixed(3))

export const HORIZON_DEMO_ROWS: readonly HorizonRow[] = [
  { key: 'AAA', label: 'AAA', values: hz((i) => 3 * Math.sin(i / 3.8)) },
  { key: 'BBB', label: 'BBB', values: hz((i) => 1.2 * Math.sin(i / 3.8 + 1)) },
  { key: 'CCC', label: 'CCC', values: hz((i) => (i < HZ_POINTS / 2 ? 0.9 : -0.9)) },
  { key: 'DDD', label: 'DDD', values: hz((i) => -2 * Math.cos(i / 5)) },
]

const pctText = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`

/** 图右上三件的文字（表格视图必须有，dataviz §4）。 */
const ACTIONS = { group: '图工具', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }

const SESSION_NAMES = [
  '示例算力',
  '示例机器人',
  '示例消费电子',
  '示例银行',
  '示例医药',
  '超长名字的示例板块用来看截断效果',
]
const SESSION_STYLE = { maxWidth: 720, '--k-hz-label-w': '84px' } as CSSProperties
const SESSION_NOW = 176
const SESSION_MAX = 40

/** 六个编出来的板块，一天 241 格，画到 13:56；其中一个中间缺一段。 */
const SESSION_ROWS: readonly HorizonRow[] = SESSION_NAMES.map((label, k) => ({
  key: label,
  label,
  values: Array.from({ length: 241 }, (_, i) =>
    i > SESSION_NOW || (k === 3 && i > 70 && i < 95)
      ? null
      : +((i / SESSION_NOW) * 34 * Math.sin(i / (34 + 6 * k) + k * 1.1) + 4 * Math.cos(i / 9 + k)).toFixed(2),
  ),
}))

const clock = (i: number) => {
  const wall = i <= 120 ? 570 + i : 660 + i
  return `${String(Math.floor(wall / 60)).padStart(2, '0')}:${String(wall % 60).padStart(2, '0')}`
}
const yi = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(1)}亿`

/** A 股一天：午休断点、刻度、盘中没到的时段空着、点一行选中、换排序时行滑过去。 */
export function HorizonSessionUsage() {
  const [picked, setPicked] = useState<string | null>(null)
  const [peak, setPeak] = useState(false)
  const score = (row: HorizonRow) =>
    peak ? Math.max(...row.values.map((v) => Math.abs(v ?? 0))) : (row.values[SESSION_NOW] ?? 0)
  const rows = SESSION_ROWS.toSorted((a, b) => score(b) - score(a))
  return (
    <div className="gal-wide" data-gallery-horizon="session" style={SESSION_STYLE}>
      <ToggleGroup value={peak ? 'peak' : 'now'} onValueChange={(v) => setPeak(v === 'peak')} aria-label="行的排序">
        <ToggleGroupItem value="now">最新</ToggleGroupItem>
        <ToggleGroupItem value="peak">峰值</ToggleGroupItem>
      </ToggleGroup>
      <HorizonLegend max={SESSION_MAX} formatValue={yi} labels={{ negative: '流出', positive: '流入' }} />
      <HorizonChart
        rows={rows.map((row) => ({ ...row, selected: row.key === picked, onSelect: () => setPicked(row.key) }))}
        label="示例：六个板块一天的净流入"
        formatValue={yi}
        max={SESSION_MAX}
        tooltipMode="none"
        formatX={{
          format: clock,
          ticks: [
            { index: 0, label: '09:30' },
            { index: 120, label: '11:30/13:00' },
            { index: 240, label: '15:00' },
          ],
          breaks: [120],
          now: SESSION_NOW,
        }}
        actionLabels={ACTIONS}
        tableLabel="六个板块一天的净流入（表格视图）"
        tableXHead="时刻"
      />
    </div>
  )
}

export function HorizonChartUsage() {
  return (
    <>
      <div className="gal-wide" data-gallery-horizon="shared" style={{ maxWidth: 560 }}>
        <HorizonChart
          rows={HORIZON_DEMO_ROWS}
          label="示例：四个品种的日内收益（共用刻度）"
          formatValue={pctText}
          formatX={(i) => `第 ${i + 1} 点`}
          actionLabels={ACTIONS}
          tableLabel="四个品种的日内收益（表格视图）"
          tableXHead="时点"
        />
      </div>
      <div className="gal-wide" data-gallery-horizon="row" style={{ maxWidth: 560 }}>
        <HorizonChart
          rows={HORIZON_DEMO_ROWS}
          label="示例：四个品种的日内收益（各自刻度）"
          formatValue={pctText}
          scale="row"
          actionLabels={ACTIONS}
          tableLabel="四个品种的日内收益（各自刻度，表格视图）"
          tableXHead="序号"
        />
      </div>
    </>
  )
}

/** 演示用的六个品种的价格走势：闭式公式，一条 40 个点。 */
