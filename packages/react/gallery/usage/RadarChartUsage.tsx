// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { RadarChart, type RadarAxis } from '../../src/quant'

// 雷达图的演示与最坏情况（break-ui：缺一维、全 0、全 100、超长中文轴名、窄格、轴少于 3 根）。下面的数都是写死的示例，不是行情。

const NAMES = ['指数', '赚钱', '资金', '投机', '抗跌', '主线']
const KEYS = ['index', 'profit', 'money', 'speculation', 'resilience', 'mainline']
const axesOf = (values: (number | null)[], names = NAMES): RadarAxis[] =>
  values.map((value, i) => ({ key: KEYS[i] ?? `k${i}`, label: names[i] ?? `轴 ${i + 1}`, value }))

const TODAY = axesOf([58, 71, 46, 83, 39, 64])
const YESTERDAY = { index: 49, profit: 55, money: 52, speculation: 61, resilience: 47, mainline: 50 }

/** 中心插槽的示例：总分与档位（演示用的写法，件不管内容）。 */
export function DemoCenter({ score, level }: { score: string; level: string }) {
  return (
    <>
      <b style={{ font: '600 26px/28px var(--font-num)', color: 'var(--k-content-primary-foreground)' }}>{score}</b>
      <span
        style={{ font: 'var(--text-caption) var(--font-sans-small)', color: 'var(--k-content-secondary-foreground)' }}
      >
        {level}
      </span>
    </>
  )
}

const ACTIONS = { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }

export function RadarChartMain() {
  return (
    <div className="gal-wide" data-gallery-radar="main" style={{ maxWidth: 440 }}>
      <RadarChart
        label="示例：六个维度的情绪读数"
        axes={TODAY}
        seriesLabel="今日"
        compare={{ label: '昨日', values: YESTERDAY }}
        center={<DemoCenter score="60" level="偏强" />}
        idle="悬停或用方向键看一根轴"
        actionLabels={ACTIONS}
        tableLabel="六个维度"
        tableHead={['维度', '今日', '昨日']}
        source="演示数据 · 写死的示例 · 非行情"
      />
    </div>
  )
}

export function RadarChartWorst() {
  return (
    <div
      className="gal-grid"
      data-gallery-radar="worst"
      style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}
    >
      <RadarChart
        label="缺一维"
        axes={axesOf([58, 71, null, 83, 39, 64])}
        center={<DemoCenter score="—" level="缺资金" />}
        note="资金维度缺数：轴线虚线、读数写「—」，多边形在它两边断开、不填色"
      />
      <RadarChart label="全 0" axes={axesOf([0, 0, 0, 0, 0, 0])} center={<DemoCenter score="0" level="弱势" />} />
      <RadarChart
        label="全 100"
        axes={axesOf([100, 100, 100, 100, 100, 100])}
        compare={{
          label: '昨日',
          values: { index: 100, profit: 100, money: 0, speculation: 100, resilience: 100, mainline: 100 },
        }}
        seriesLabel="今日"
        center={<DemoCenter score="100" level="强势" />}
      />
      <RadarChart
        label="超长中文轴名"
        axes={axesOf(
          [12, 88, 47, 3, 99, 51],
          [
            '沪深京三市综合指数平均涨跌',
            '赚钱效应',
            '*ST 及风险警示板块资金流向',
            '投机',
            '抗跌',
            '主线题材覆盖率与强度',
          ],
        )}
        center={<DemoCenter score="50" level="震荡" />}
      />
    </div>
  )
}

export function RadarChartNarrow() {
  const [width, setWidth] = useState(200)
  return (
    <div data-gallery-radar="narrow">
      <label
        style={{ display: 'flex', gap: 8, alignItems: 'center', font: 'var(--text-caption) var(--font-sans-small)' }}
      >
        容器宽 {width}px
        <input
          type="range"
          min={160}
          max={440}
          step={10}
          value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
        />
      </label>
      <div style={{ width, outline: '1px dashed var(--chart-grid)' }}>
        <RadarChart
          label="窄格"
          axes={axesOf([58, 71, null, 83, 39, 64])}
          compare={{ label: '昨日', values: YESTERDAY }}
          center={<DemoCenter score="60" level="偏强" />}
        />
      </div>
      <div style={{ width: 300, marginTop: 12 }}>
        <RadarChart label="两根轴" axes={axesOf([40, 70], ['涨停家数', '封板率'])} />
      </div>
    </div>
  )
}

export function RadarChartUsage() {
  return (
    <>
      <RadarChartMain />
      <RadarChartWorst />
      <RadarChartNarrow />
    </>
  )
}
