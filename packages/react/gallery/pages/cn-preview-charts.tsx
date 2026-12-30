// SPDX-License-Identifier: MIT
import type { ReactNode } from 'react'
import { CandleChart, IntradayChart, type CandleChartLabels, type IntradayChartLabels } from '../../src/cn'
import {
  demoCandles,
  demoMinutes,
  limitBoardCandles,
  limitBoardMinutes,
  limitDownMinutes,
  tenThousandTicks,
} from '../usage/preview-chart-demo-data.ts'

// #536 个股分时与日 K 的演示（搬自 KATANAview #2986 的个股预览与 #2981 的自选小图）。价、量、名字都是编的，不是行情。

/** 示例的一行：说明写在件上方一行、跟件左对齐。 */
function Stacked({ name, width = 520, children }: { name: string; width?: number | string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6, width: '100%' }}>
      <span className="gal-cap" style={{ width: 'auto' }}>
        {name}
      </span>
      <div style={{ width, maxWidth: '100%' }}>{children}</div>
    </div>
  )
}

export const INTRADAY_LABELS: IntradayChartLabels = {
  chart: '分时',
  price: '价',
  average: '均价',
  volume: '量',
  empty: '暂无分时',
}
export const CANDLE_LABELS: CandleChartLabels = {
  chart: '日 K',
  open: '开',
  high: '高',
  low: '低',
  close: '收',
  volume: '量',
  average: (period) => `MA${period}`,
  empty: '暂无日 K',
}
const named = (chart: string, labels = INTRADAY_LABELS) => ({ ...labels, chart })
const namedK = (chart: string) => ({ ...CANDLE_LABELS, chart })
const wan = (value: number) => (value >= 10_000 ? `${(value / 10_000).toFixed(2)}万` : String(Math.round(value)))

const BASE = 12.34
const LIMITS = { up: 13.57, down: 11.11 }
const NORMAL = demoMinutes({ base: BASE, seed: 2 })
const LIVE = demoMinutes({ base: BASE, seed: 5, drift: -0.012, auction: true, until: '10:47' })
const HALT = demoMinutes({
  base: BASE,
  seed: 3,
  missing: Array.from({ length: 31 }, (_, i) => `10:${String(15 + i).padStart(2, '0')}`).filter((t) => t <= '10:45'),
})
const CANDLES = demoCandles({ count: 160, start: BASE })

function UpDown({ mode, children }: { mode: 'cn' | 'intl'; children: ReactNode }) {
  return <div data-updown={mode}>{children}</div>
}

/** 表格行内：28px 行高，紧凑档的分时与日 K 各一列（#2981 的自选「图」一组）。 */
export function PreviewChartRows({ width = 560 }: { width?: number }) {
  const rows = [
    { name: '示例银行', minutes: NORMAL, base: BASE, limits: null, candles: CANDLES },
    {
      name: '*ST 示例退市整理期超长名称股份有限公司',
      minutes: limitDownMinutes(BASE, LIMITS.down),
      base: BASE,
      limits: LIMITS,
      candles: demoCandles({ count: 60, start: 3.2, seed: 4 }),
    },
    {
      name: '一字涨停',
      minutes: limitBoardMinutes(BASE, LIMITS.up),
      base: BASE,
      limits: LIMITS,
      candles: limitBoardCandles(),
    },
    { name: '停牌', minutes: [], base: BASE, limits: LIMITS, candles: [] },
  ]
  return (
    <table
      className="gal-preview-rows"
      style={{ width, borderCollapse: 'collapse', tableLayout: 'fixed' }}
      data-testid="preview-rows"
    >
      <colgroup>
        <col style={{ width: '34%' }} />
        <col style={{ width: '33%' }} />
        <col style={{ width: '33%' }} />
      </colgroup>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name} style={{ height: 28, borderBottom: '1px solid var(--k-separable-tertiary-borderColor)' }}>
            <td style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 8 }}>
              {row.name}
            </td>
            <td style={{ padding: '2px 8px 2px 0' }}>
              <IntradayChart
                variant="compact"
                minutes={row.minutes}
                base={row.base}
                limits={row.limits}
                height={24}
                labels={named(`${row.name} 分时`)}
              />
            </td>
            <td style={{ padding: '2px 0' }}>
              <CandleChart
                variant="compact"
                candles={row.candles}
                count={20}
                height={24}
                labels={namedK(`${row.name} 日 K`)}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function IntradayChartStatesDemo() {
  return (
    <>
      <Stacked name="正常（悬停或聚焦后 ← → 看读数）">
        <IntradayChart minutes={NORMAL} base={BASE} labels={named('示例银行今天的分时')} format={{ volume: wan }} />
      </Stacked>
      <Stacked name="盘中 10:47：线只画到现在，带竞价段 09:15–09:25">
        <IntradayChart minutes={LIVE} base={BASE} labels={named('盘中分时')} format={{ volume: wan }} />
      </Stacked>
      <Stacked name="涨跌停对称轴（给了 limits）">
        <IntradayChart minutes={NORMAL} base={BASE} limits={LIMITS} labels={named('涨跌停对称轴')} />
      </Stacked>
      <Stacked name="涨停一字板：竞价封板，全天不开">
        <IntradayChart
          minutes={limitBoardMinutes(BASE, LIMITS.up)}
          base={BASE}
          limits={LIMITS}
          labels={named('一字涨停')}
          format={{ volume: wan }}
        />
      </Stacked>
      <Stacked name="跌停：10:40 前后封住">
        <IntradayChart
          minutes={limitDownMinutes(BASE, LIMITS.down)}
          base={BASE}
          limits={LIMITS}
          labels={named('跌停')}
          format={{ volume: wan }}
        />
      </Stacked>
      <Stacked name="临时停牌 10:15–10:45：线与面积断开、不连过去">
        <IntradayChart minutes={HALT} base={BASE} labels={named('临时停牌')} />
      </Stacked>
      <Stacked name="红涨绿跌（data-updown=cn）与绿涨红跌（data-updown=intl）">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <UpDown mode="cn">
            <IntradayChart minutes={NORMAL} base={BASE} height={160} labels={named('红涨绿跌')} />
          </UpDown>
          <UpDown mode="intl">
            <IntradayChart minutes={NORMAL} base={BASE} height={160} labels={named('绿涨红跌')} />
          </UpDown>
        </div>
      </Stacked>
      <Stacked name="compact：表格行内 28px 行（分时 · 日 K），不悬停、不写刻度；第一行不给 limits（按数据对称），其余给（涨跌停对称，行与行幅度可比）">
        <PreviewChartRows />
      </Stacked>
    </>
  )
}

/** 最坏情况：空、整天停牌、负价与零昨收、8 位小数、一万个秒级点、超长名字与读数名、240px 窄。组件截图直接挂它。 */
export function IntradayChartWorstDemo() {
  const negative = demoMinutes({ base: -2.5, seed: 7, drift: 0.3, swing: 0.08 })
  const zeroBase = demoMinutes({ base: 0.5, seed: 3 }).map((minute) => ({
    ...minute,
    close: minute.close === null ? null : Math.round((minute.close - 0.5) * 1000) / 1000,
    avg: minute.avg == null ? null : Math.round((minute.avg - 0.5) * 1000) / 1000,
  }))
  const tiny = demoMinutes({ base: 0.00001234, seed: 6, digits: 8 })
  const long = {
    chart: '*ST 示例退市整理期超长名称股份有限公司今天的分时',
    price: '最新成交价（元）',
    average: '分时均价（成交额 ÷ 成交量）',
    volume: '成交量（手）',
    empty: '暂无分时',
  }
  return (
    <>
      <Stacked name="空数据（minutes 为空）">
        <IntradayChart minutes={[]} base={BASE} height={120} labels={named('空数据')} />
      </Stacked>
      <Stacked name="整天停牌（每分钟都是 null）">
        <IntradayChart
          minutes={demoMinutes({ base: BASE }).map((m) => ({ ...m, close: null }))}
          base={BASE}
          height={120}
          labels={{ ...named('整天停牌'), empty: '停牌' }}
        />
      </Stacked>
      <Stacked name="负价（昨收 -2.50，期货负价）">
        <IntradayChart minutes={negative} base={-2.5} height={160} labels={named('负价')} />
      </Stacked>
      <Stacked name="昨收为 0：涨跌幅写「—」">
        <IntradayChart minutes={zeroBase} base={0} height={160} labels={named('昨收为零')} />
      </Stacked>
      <Stacked name="8 位小数（0.00001234）">
        <IntradayChart
          minutes={tiny}
          base={0.00001234}
          height={160}
          labels={named('8 位小数')}
          format={{ price: (value) => value.toFixed(8) }}
        />
      </Stacked>
      <Stacked name="一万个秒级点（按像素列 M4 降采样，量柱按列合并）">
        <IntradayChart
          minutes={tenThousandTicks(BASE)}
          base={BASE}
          height={160}
          labels={named('一万个点')}
          format={{ volume: wan }}
        />
      </Stacked>
      <Stacked name="超长名字与读数名，240px 窄" width={240}>
        <IntradayChart
          minutes={NORMAL}
          base={BASE}
          limits={LIMITS}
          height={160}
          labels={long}
          format={{ volume: wan }}
        />
      </Stacked>
    </>
  )
}

export function IntradayChartDemo() {
  return (
    <>
      <IntradayChartStatesDemo />
      <IntradayChartWorstDemo />
    </>
  )
}

export function CandleChartStatesDemo() {
  return (
    <>
      <Stacked name="正常（能放多少放多少，每根至少 3px；悬停或聚焦后 ← → 看读数）">
        <CandleChart candles={CANDLES} labels={namedK('示例银行的日 K')} format={{ volume: wan }} />
      </Stacked>
      <Stacked name="最近 40 根（count=40）">
        <CandleChart candles={CANDLES} count={40} labels={namedK('最近 40 根')} format={{ volume: wan }} />
      </Stacked>
      <Stacked name="涨停一字板连板，接两根跌停一字、放量开板">
        <CandleChart candles={limitBoardCandles()} labels={namedK('一字板')} format={{ volume: wan }} />
      </Stacked>
      <Stacked name="不画均线（averages=[]）">
        <CandleChart candles={CANDLES} count={60} averages={[]} height={180} labels={namedK('不画均线')} />
      </Stacked>
      <Stacked name="红涨绿跌（data-updown=cn）与绿涨红跌（data-updown=intl）">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <UpDown mode="cn">
            <CandleChart candles={CANDLES} count={40} height={160} labels={namedK('红涨绿跌')} />
          </UpDown>
          <UpDown mode="intl">
            <CandleChart candles={CANDLES} count={40} height={160} labels={namedK('绿涨红跌')} />
          </UpDown>
        </div>
      </Stacked>
      <Stacked name="compact：表格行内 28px 行（分时 · 日 K），只画蜡烛">
        <PreviewChartRows />
      </Stacked>
    </>
  )
}

/** 最坏情况：空、停牌缺值、负价与零、8 位小数、一万根、超长名字、240px 窄。组件截图直接挂它。 */
export function CandleChartWorstDemo() {
  const withHalts = demoCandles({ count: 60, start: BASE, seed: 3 }).map((candle, i) =>
    i >= 20 && i < 26
      ? { ...candle, open: Number.NaN, high: Number.NaN, low: Number.NaN, close: Number.NaN, volume: null }
      : candle,
  )
  const negative = demoCandles({ count: 60, start: -2.5, seed: 5, amplitude: 1.4 })
  const zero = demoCandles({ count: 60, start: 0.4, seed: 2, amplitude: 1 }).map((c) => ({
    ...c,
    open: Math.max(0, c.open - 0.4),
    high: Math.max(0, c.high - 0.4),
    low: Math.max(0, c.low - 0.4),
    close: Math.max(0, c.close - 0.4),
  }))
  const tiny = demoCandles({ count: 60, start: 0.00001234, seed: 6, digits: 8 })
  const long = {
    ...namedK('*ST 示例退市整理期超长名称股份有限公司的日 K'),
    close: '收盘价（前复权，元）',
    volume: '成交量（手）',
    average: (period: number) => `${period} 日简单移动平均`,
  }
  return (
    <>
      <Stacked name="空数据（candles 为空）">
        <CandleChart candles={[]} height={120} labels={namedK('空数据')} />
      </Stacked>
      <Stacked name="停牌缺值（中间 6 根取不到：丢掉、不占位）">
        <CandleChart candles={withHalts} height={180} labels={namedK('停牌缺值')} />
      </Stacked>
      <Stacked name="负价（期货负价）">
        <CandleChart candles={negative} height={180} labels={namedK('负价')} />
      </Stacked>
      <Stacked name="跌到零">
        <CandleChart candles={zero} height={180} labels={namedK('跌到零')} />
      </Stacked>
      <Stacked name="8 位小数（0.00001234）">
        <CandleChart
          candles={tiny}
          height={180}
          labels={namedK('8 位小数')}
          format={{ price: (value) => value.toFixed(8) }}
        />
      </Stacked>
      <Stacked name="一万根：只画最后能放下的（每根 ≥ 3px），均线按全部历史算">
        <CandleChart
          candles={demoCandles({ count: 10_000, start: BASE, seed: 8 })}
          height={180}
          labels={namedK('一万根')}
          format={{ volume: wan }}
        />
      </Stacked>
      <Stacked name="超长名字与均线名，240px 窄" width={240}>
        <CandleChart candles={CANDLES} height={180} labels={long} format={{ volume: wan }} />
      </Stacked>
    </>
  )
}

export function CandleChartDemo() {
  return (
    <>
      <CandleChartStatesDemo />
      <CandleChartWorstDemo />
    </>
  )
}
