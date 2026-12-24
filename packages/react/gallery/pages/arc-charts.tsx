// SPDX-License-Identifier: MIT
// #543 三件通用图（LineChart、BarChart、DonutChart）的文档页：三种状态、变矮三档、联动、最坏情况（break-ui）。数据全是写死或固定种子合成的。
import type { ReactNode } from 'react'
import { BarChart, DonutChart, LineChart } from '../../src/quant'
import { worstSeriesName, worstSeriesValues } from '../chart-worst-case'
import { BarChartUsage } from '../usage/BarChartUsage.tsx'
import { DonutChartUsage } from '../usage/DonutChartUsage.tsx'
import { LineChartUsage } from '../usage/LineChartUsage.tsx'
import { Controls, LEGEND, statusOf, usePhase, WIDE } from './chart-adopt-ts.tsx'
import { Row } from './parts.tsx'

const ACTIONS = { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' }
const XY_VIEW = { actionLabels: ACTIONS, tableLabel: '表格', tableXHead: '日期' }
const PART_VIEW = { actionLabels: ACTIONS, tableLabel: '表格', tableHead: ['名称', '市值', '占比'] }
const DAY = 86_400_000
const T0 = Date.UTC(2026, 0, 5)
const timesOf = (count: number) => Array.from({ length: count }, (_, i) => T0 + i * DAY)
const daysOf = (count: number) => timesOf(count).map((time) => new Date(time).toISOString().slice(5, 10))
const walk = worstSeriesValues(20, 60)

const Grid = ({ children }: { children: ReactNode }) => (
  <div className="gal-wide" style={{ ...WIDE, maxWidth: 640, display: 'grid', gap: 20 }}>
    {children}
  </div>
)

function Tiers({ render }: { render: (height: number) => ReactNode }) {
  return (
    <Grid>
      {[260, 120, 40].map((height) => (
        <div key={height} style={{ height, outline: '1px dashed var(--chart-grid)' }}>
          {render(height)}
        </div>
      ))}
    </Grid>
  )
}

export function LineChartWorst() {
  return (
    <Grid>
      <LineChart
        label="20 条、40 个字的名字"
        x={{ labels: daysOf(60) }}
        series={walk.map((values, i) => ({ key: `s${i}`, label: worstSeriesName(i), values }))}
        legend={{ labels: LEGEND }}
        view={XY_VIEW}
      />
      <LineChart
        label="一万个点"
        x={{ labels: daysOf(10_000) }}
        series={[{ key: 'a', label: '一万个点', values: worstSeriesValues(1, 10_000, 3)[0]! }]}
        view={XY_VIEW}
      />
      <LineChart
        label="8 位小数的币价，两头与中间缺数"
        x={{ labels: daysOf(8) }}
        series={[
          {
            key: 'a',
            label: '1000SATS/USDT',
            values: [null, 0.00002131, 0.00002144, null, 0.0000215, null, 0.00002139, null],
          },
        ]}
        plot={{ format: (value) => value.toFixed(8) }}
        view={XY_VIEW}
      />
      <LineChart
        label="只有一个点"
        x={{ labels: ['01-05'] }}
        series={[{ key: 'a', label: '*ST 示例', values: [3.21] }]}
        view={XY_VIEW}
      />
    </Grid>
  )
}

export function BarChartWorst() {
  const long = worstSeriesValues(1, 10_000, 5)[0]!
  return (
    <Grid>
      <BarChart
        label="一万根"
        x={{ labels: daysOf(10_000) }}
        series={[{ key: 'a', label: '一万根', values: long, tones: 'sign' }]}
        view={XY_VIEW}
      />
      <BarChart
        label="一根极大、其余很小，带 0、负数与缺数，超长类目名"
        x={{ labels: ['沪深京三市风险警示板块', '*ST 示例股份', '电力设备', '银行', '食品饮料', '传媒'] }}
        series={[
          { key: 'a', label: '净流入', values: [12_345_678_901, 3, 0, null, -5, -2_345_678_901], tones: 'sign' },
        ]}
        plot={{ format: (value) => value.toLocaleString('en-US', { notation: 'compact' }), average: '均值' }}
        view={XY_VIEW}
      />
      <BarChart
        label="只有一根"
        x={{ labels: ['01-05'] }}
        series={[{ key: 'a', label: '成交额', values: [320] }]}
        view={XY_VIEW}
      />
      <BarChart
        label="全是 0"
        x={{ labels: daysOf(5) }}
        series={[{ key: 'a', label: '成交额', values: [0, 0, 0, 0, 0] }]}
        view={XY_VIEW}
      />
    </Grid>
  )
}

export function DonutChartWorst() {
  const labels = {
    total: '总市值',
    other: '其他',
    legend: { group: '持仓' },
    value: (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 0 }),
  }
  return (
    <Grid>
      <DonutChart
        label="30 份、40 个字的名字、11 位数"
        items={walk
          .concat(walk.slice(0, 10))
          .map((_, i) => ({ key: `s${i}`, label: worstSeriesName(i), value: 12_345_678_901 / (i + 1) ** 1.4 }))}
        labels={labels}
        view={PART_VIEW}
      />
      <DonutChart
        label="只有一份"
        items={[{ key: 'a', label: '*ST 示例股份', value: 1 }]}
        labels={labels}
        view={PART_VIEW}
      />
      <DonutChart
        label="一份 99.99%，一份 0.01%，负数与 0 不画"
        items={[
          { key: 'a', label: '现金', value: 999_900 },
          { key: 'b', label: '碎股', value: 60 },
          { key: 'c', label: '空头持仓', value: -5000 },
          { key: 'd', label: '已清仓', value: 0 },
        ]}
        labels={{ ...labels, other: undefined }}
        view={PART_VIEW}
      />
    </Grid>
  )
}

export function LineChartDemo() {
  const [phase, picker] = usePhase()
  const linked = (key: string, line: number) => (
    <LineChart
      label={`联动 ${key}`}
      x={{ labels: daysOf(60), times: timesOf(60), linkGroup: 'arc-line' }}
      series={[{ key, label: key, values: walk[line]! }]}
      plot={{ height: 110 }}
      view={XY_VIEW}
    />
  )
  return (
    <>
      <p className="gal-note">演示数据：写死或固定种子合成，不是行情。</p>
      <Row name="三条线：面、实线（中间停牌断开）、虚线基准">
        <LineChartUsage />
      </Row>
      <Row name="三种状态：外框不跳">
        <Grid>
          <Controls>{picker}</Controls>
          <LineChart
            label="状态"
            x={{ labels: phase === 'empty' ? [] : daysOf(60) }}
            series={phase === 'empty' ? [] : [{ key: 'a', label: '甲', values: walk[0]! }]}
            status={statusOf(phase)}
            view={XY_VIEW}
          />
        </Grid>
      </Row>
      <Row name="同一联动组：一张走，另一张画线并写读数">
        <Grid>
          {linked('甲', 0)}
          {linked('乙', 1)}
        </Grid>
      </Row>
      <Row name="目标区间与止损线（thresholds）">
        <Grid>
          <LineChart
            label="阈值"
            x={{ labels: daysOf(60) }}
            series={[{ key: 'a', label: '净值变化', values: walk[2]! }]}
            plot={{
              thresholds: [
                { kind: 'range', key: 'target', from: 2, to: 4, label: '目标区', tone: 'ok' },
                { kind: 'point', key: 'stop', value: -1, label: '止损 -1', tone: 'danger' },
              ],
            }}
            view={XY_VIEW}
          />
        </Grid>
      </Row>
      <Row name="外框 260 / 120 / 40：矮了先收图例与按钮，再收轴">
        <Tiers
          render={(height) => (
            <LineChart
              label={`外框 ${height}`}
              x={{ labels: daysOf(60) }}
              series={[0, 1].map((i) => ({ key: `s${i}`, label: `序列 ${i + 1}`, values: walk[i]! }))}
              plot={{ height: 'fill' }}
              legend={{ labels: LEGEND }}
              view={XY_VIEW}
            />
          )}
        />
      </Row>
      <Row name="最坏情况">
        <LineChartWorst />
      </Row>
    </>
  )
}

export function BarChartDemo() {
  const [phase, picker] = usePhase()
  const bins = ['<-3%', '-3~-2%', '-2~-1%', '-1~0%', '0~1%', '1~2%', '2~3%', '>3%']
  return (
    <>
      <p className="gal-note">演示数据：写死或固定种子合成，不是行情。</p>
      <Row name="成交额两组并排，加本周均值线；每日盈亏按正负着色">
        <BarChartUsage />
      </Row>
      <Row name="盈亏分布：每根的色调由 tones 给">
        <Grid>
          <BarChart
            label="单笔盈亏分布"
            x={{ labels: bins }}
            series={[
              {
                key: 'n',
                label: '笔数',
                values: [4, 9, 22, 41, 47, 28, 12, 7],
                tones: bins.map((_, i) => (i < 4 ? 'down' : 'up')),
              },
            ]}
            view={{ ...XY_VIEW, tableXHead: '盈亏区间' }}
          />
        </Grid>
      </Row>
      <Row name="三种状态：外框不跳">
        <Grid>
          <Controls>{picker}</Controls>
          <BarChart
            label="状态"
            x={{ labels: phase === 'empty' ? [] : daysOf(12) }}
            series={phase === 'empty' ? [] : [{ key: 'a', label: '甲', values: walk[0]!.slice(0, 12) }]}
            status={statusOf(phase)}
            view={XY_VIEW}
          />
        </Grid>
      </Row>
      <Row name="外框 260 / 120 / 40">
        <Tiers
          render={(height) => (
            <BarChart
              label={`外框 ${height}`}
              x={{ labels: daysOf(24) }}
              series={[{ key: 'a', label: '甲', values: walk[3]!.slice(0, 24), tones: 'sign' }]}
              plot={{ height: 'fill' }}
              view={XY_VIEW}
            />
          )}
        />
      </Row>
      <Row name="最坏情况">
        <BarChartWorst />
      </Row>
    </>
  )
}

export function DonutChartDemo() {
  const [phase, picker] = usePhase()
  const items = [
    { key: 'btc', label: 'BTC', value: 52 },
    { key: 'eth', label: 'ETH', value: 31 },
    { key: 'cash', label: '现金', value: 17, color: 'var(--series-other)' },
  ]
  const labels = { total: '合计', legend: { group: '持仓' } }
  return (
    <>
      <p className="gal-note">演示数据：写死的示例，不是任何账户。</p>
      <Row name="持仓按行业：小份折进「其他」，点图例隐去一份，环重新分">
        <DonutChartUsage />
      </Row>
      <Row name="三种状态">
        <Grid>
          <Controls>{picker}</Controls>
          <DonutChart
            label="状态"
            items={phase === 'empty' ? [] : items}
            labels={labels}
            layout={{ size: 160 }}
            status={statusOf(phase)}
            view={PART_VIEW}
          />
        </Grid>
      </Row>
      <Row name="外框 260 / 120 / 40">
        <Tiers
          render={(height) => (
            <DonutChart
              label={`外框 ${height}`}
              items={items}
              labels={labels}
              layout={{ size: 'fill' }}
              view={PART_VIEW}
            />
          )}
        />
      </Row>
      <Row name="240px 窄面板：图例移到环下面">
        <div style={{ width: 240 }}>
          <DonutChart label="窄面板" items={items} labels={labels} view={PART_VIEW} />
        </div>
      </Row>
      <Row name="最坏情况">
        <DonutChartWorst />
      </Row>
    </>
  )
}
