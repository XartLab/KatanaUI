// SPDX-License-Identifier: MIT
// 图表契约接入 4（#294）在各件文档页上的示例：行情类小图（迷你图、迷你行情卡、KPI 瓦片、矩形树图、区间条、评级仪表、进度条）与 quant 里剩下带图形的件（连板天梯、步进窗口矩阵）。
// 三种状态、缺数据、最坏情况（超长中文简称与 *ST、8 位以上小数的币价、负数与零、停牌缺值、空、单个点、一万个点）。全部是演示数据（固定种子合成或写死），不是行情。
import { useState, type ReactNode } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../../src'
import type { GapMode } from '../../src/lib/chart/series-geometry.ts'
import { DepthChart, type DepthMarker } from '../../src/blocks'
import { LimitLadder, WalkForwardMatrix } from '../../src/quant'
import {
  GaugeBar,
  layoutTreemap,
  MetricCard,
  MiniChart,
  RangeBar,
  RatingGauge,
  Sparkline,
  Treemap,
} from '../../src/quotes'
import { PhaseRow, type PhaseStatus } from '../chart-contract-kit'
import { DEMO_WALK_FORWARD, dateText, pct1, ratio0 } from '../research-data'
import { WALK_FORWARD_LABELS } from '../usage/WalkForwardMatrixUsage'
import { DEPTH_ASKS, DEPTH_BIDS, DEPTH_LABELS, MEME_ASKS, MEME_BIDS } from './chart-adopt-bl'
import { Row } from './parts'
import { LADDER_LABELS, LADDER_LEVELS } from './quant'

/** 固定种子的随机游走（演示数据）。 */
function walk(n: number, seed: number, start = 100, step = 1.2): number[] {
  let s = seed
  let v = start
  return Array.from({ length: n }, () => {
    s = (s * 16807) % 2147483647
    v += (s / 2147483647 - 0.5) * step
    return +v.toPrecision(8)
  })
}
const holed = (values: readonly (number | null)[], from: number, count: number): (number | null)[] =>
  values.map((v, i) => (i >= from && i < from + count ? null : v))

const TREND = walk(60, 7)
/** 停牌缺值：第 20 至 27 个点、第 40 个点没有数。 */
const SUSPENDED = holed(holed(TREND, 20, 8), 40, 1)
const COIN = walk(80, 11, 0.00001234, 0.0000004).map((v) => +v.toFixed(10))
const NEGATIVE = walk(40, 5, 0, 1.5).map((v) => +(v - 1).toFixed(2))
const TEN_K = walk(10_000, 3, 100, 0.6)
const ST_NAME = '*ST 示例超长中文简称控股集团股份有限公司'
const coin8 = (v: number) => v.toFixed(8)
const ERROR_NOTE = '演示数据。'

const Cap = ({ children }: { children: string }) => <span className="gal-cap">{children}</span>

/** 缺数据的画法开关：break / connect / maxGap 3。 */
function useGapPicker(): [GapMode, ReactNode] {
  const [gap, setGap] = useState('break')
  const mode: GapMode = gap === 'connect' ? 'connect' : gap === 'max3' ? { maxGap: 3 } : 'break'
  return [
    mode,
    <div key="gap" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <Cap>缺数据</Cap>
      <ToggleGroup size="sm" aria-label="缺数据的画法" value={gap} onValueChange={(v) => v && setGap(v)}>
        <ToggleGroupItem value="break">断开</ToggleGroupItem>
        <ToggleGroupItem value="connect">连过去</ToggleGroupItem>
        <ToggleGroupItem value="max3">缺 ≤ 3 才连</ToggleGroupItem>
      </ToggleGroup>
    </div>,
  ]
}

/** 一格最坏情况：小标题加件。 */
function Case({ name, width, children }: { name: string; width?: number; children: ReactNode }) {
  return (
    <div className="gal-stack" style={{ gap: 4, width: width ?? 240, maxWidth: '100%', minWidth: 0 }}>
      <Cap>{name}</Cap>
      {children}
    </div>
  )
}

const cases = { display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' } as const
const statusOf = (s: PhaseStatus) => ({ ...s, emptyText: '没有数据' })

// ———————————————————————— Sparkline

export function SparklineContract() {
  const [gaps, gapPicker] = useGapPicker()
  return (
    <>
      <Row name="图表契约：三种状态（小图按尺寸做）">
        <PhaseRow
          emptyDescription="这只票今天还没有成交"
          render={(status, empty) => (
            <div style={cases}>
              {[24, 36, 80].map((height) => (
                <Case key={height} name={`${height}px 高`}>
                  <Sparkline values={empty ? [] : TREND} label="示例走势" height={height} {...statusOf(status)} />
                </Case>
              ))}
            </div>
          )}
        />
      </Row>
      <p className="gal-note">
        {ERROR_NOTE}
        小图的状态不画盖层与胶囊：加载只是一个 8px 的转圈（200ms
        后才出），空与出错是一行小字，重试钮只有图标；说明与原始错误在悬停提示里。框跟图一样高，表格行不跳。
      </p>
      <Row name="缺数据（停牌）">
        <div className="gal-stack" style={{ width: '100%', maxWidth: 480 }}>
          {gapPicker}
          <Sparkline values={SUSPENDED} label="示例：停牌缺值" height={48} gaps={gaps} interactive />
        </div>
      </Row>
      <p className="gal-note">
        第 21 至 28 个点停牌（8 个）、第 41 个点缺 1 个；悬停在缺的点上没有读数，连过去的那段只是画线。
      </p>
      <Row name="最坏情况">
        <div style={cases}>
          <Case name="8 位小数的币价（悬停看读数）">
            <Sparkline
              values={COIN}
              label="示例币价"
              height={48}
              format={coin8}
              interactive
              lastLabel={coin8(COIN.at(-1)!)}
            />
          </Case>
          <Case name="负数与零（基准 0）">
            <Sparkline values={NEGATIVE} label="示例盈亏" height={36} variant="baseline" baseline={0} />
          </Case>
          <Case name="一万个点">
            <Sparkline values={TEN_K} label="示例：一万个点" height={36} />
          </Case>
          <Case name="单个点（老调用：「—」）">
            <Sparkline values={[101.5]} label="示例：只有一个点" height={24} />
          </Case>
          <Case name="单个点（给了 emptyText）">
            <Sparkline values={[101.5]} label="示例：只有一个点" height={24} emptyText="数据不足" />
          </Case>
          <Case name="全是 null">
            <Sparkline values={[null, null, null]} label="示例：全缺" height={24} emptyText="停牌" />
          </Case>
          <Case name="出错，24px 高、120px 宽" width={120}>
            <Sparkline
              values={[]}
              label="示例"
              height={24}
              error={{ title: '加载失败', detail: 'GET /api/spark 502', retryLabel: '重试', onRetry: () => {} }}
            />
          </Case>
        </div>
      </Row>
    </>
  )
}

// ———————————————————————— MiniChart

const MINI_LABELS = { card: '示例迷你行情卡', chart: '示例走势' }

export function MiniChartContract() {
  return (
    <>
      <Row name="图表契约：三种状态">
        <PhaseRow
          render={(status, empty) => (
            <div style={{ width: 260 }}>
              <MiniChart
                symbol="AAA"
                name="示例甲"
                price={TREND.at(-1)!}
                change={1.24}
                values={empty ? [] : TREND}
                labels={MINI_LABELS}
                {...statusOf(status)}
              />
            </div>
          )}
        />
      </Row>
      <p className="gal-note">
        {ERROR_NOTE}只盖走势那一块：代码、价格、涨跌幅照常显示。整张卡是按钮（给了
        onSelect）时出错不带重试钮——按钮里不再套按钮，重试交给点卡片。
      </p>
      <Row name="最坏情况">
        <div style={cases}>
          <Case name="*ST 与超长中文简称" width={200}>
            <MiniChart
              symbol={ST_NAME}
              name={ST_NAME}
              price={1.23}
              change={-5}
              values={SUSPENDED}
              labels={MINI_LABELS}
            />
          </Case>
          <Case name="8 位小数的币价" width={200}>
            <MiniChart
              symbol="SHIB"
              price={COIN.at(-1)!}
              formatPrice={coin8}
              unit="USDT"
              change={-0.0001}
              values={COIN}
              labels={MINI_LABELS}
            />
          </Case>
          <Case name="涨跌为零、走势缺一段（连过去）" width={200}>
            <MiniChart symbol="BBB" price={0} change={0} values={SUSPENDED} gaps="connect" labels={MINI_LABELS} />
          </Case>
        </div>
      </Row>
    </>
  )
}

// ———————————————————————— KPI 瓦片（MetricCard variant="tile" / SparkTile）

export function SparkTileContract() {
  return (
    <>
      <Row name="图表契约：三种状态">
        <PhaseRow
          render={(status, empty) => (
            <div style={{ width: 200 }}>
              <MetricCard
                variant="tile"
                label="NET ASSET"
                value={empty ? null : '1.18M'}
                series={empty ? [] : TREND}
                labels={{ spark: '示例净值走势' }}
                changePct={1.2}
                {...statusOf(status)}
              />
            </div>
          )}
        />
      </Row>
      <p className="gal-note">{ERROR_NOTE}状态只盖 24px 高的那条线；数值与变化照常。</p>
      <Row name="最坏情况">
        <div style={cases}>
          <Case name="停牌缺值（线断开）" width={200}>
            <MetricCard variant="tile" label="DRAWDOWN" value="-3.2%" series={SUSPENDED} labels={{ spark: '示例' }} />
          </Case>
          <Case name="超长标签、没有数值" width={200}>
            <MetricCard variant="tile" label={ST_NAME} value={null} series={[]} labels={{ spark: '示例' }} />
          </Case>
          <Case name="负数与零、带阈值" width={200}>
            <MetricCard
              variant="tile"
              label="PNL"
              value="0"
              series={NEGATIVE}
              threshold={0}
              status="near"
              note="贴近 0"
              labels={{ spark: '示例' }}
            />
          </Case>
        </div>
      </Row>
    </>
  )
}

// ———————————————————————— Treemap

type Tile = { name: string; change: number | null; size: number; group: string }
const TILES: Tile[] = [
  { name: ST_NAME, change: -0.05, size: 30, group: '银行' },
  { name: '示例乙', change: 0.1, size: 22, group: '银行' },
  { name: '示例丙', change: 0, size: 14, group: '电力' },
  { name: '停牌示例', change: null, size: 12, group: '电力' },
  { name: '示例丁', change: -0.1, size: 9, group: '电力' },
  ...Array.from({ length: 24 }, (_, i) => ({
    name: `小盘${i + 1}`,
    change: ((i % 7) - 3) / 100,
    size: 1 + (i % 4),
    group: '其他',
  })),
]
const treeDescribe = (tile: Tile) => ({
  name: tile.name,
  text: tile.change === null ? '停牌' : `${tile.change > 0 ? '+' : ''}${(tile.change * 100).toFixed(2)}%`,
  change: tile.change,
})
const treeItems = (tiles: readonly Tile[]) => tiles.map((data) => ({ data, size: data.size, group: data.group }))

export function TreemapContract() {
  return (
    <>
      <Row name="图表契约：三种状态">
        <PhaseRow
          render={(status, empty) => (
            <div className="gal-wide" style={{ maxWidth: 640 }}>
              <Treemap
                blocks={layoutTreemap(empty ? [] : treeItems(TILES), true)}
                heads
                describe={treeDescribe}
                legendText={(step) => `${step > 0 ? '+' : ''}${step}%`}
                {...statusOf(status)}
              />
            </div>
          )}
        />
      </Row>
      <p className="gal-note">
        {ERROR_NOTE}
        悬停或聚焦一格出提示框（LcdTooltip：名字、数），小到不写字的格子也读得到；以前是浏览器原生的
        title。状态盖在格子区上，色例照画。
      </p>
      <Row name="最坏情况">
        <div style={cases}>
          <Case name="只有一格" width={300}>
            <Treemap
              blocks={layoutTreemap(treeItems(TILES.slice(0, 1)), false)}
              describe={treeDescribe}
              legendText={(step) => `${step}`}
            />
          </Case>
          <Case name="停牌（没有涨跌数）的格子用中性色" width={300}>
            <Treemap
              blocks={layoutTreemap(treeItems(TILES.slice(2, 5)), false)}
              describe={treeDescribe}
              legendText={(step) => `${step}`}
            />
          </Case>
        </div>
      </Row>
    </>
  )
}

// ———————————————————————— RangeBar · RatingGauge · GaugeBar

export function RangeBarContract() {
  return (
    <Row name="图表契约：缺数据与最坏情况">
      <div className="gal-stack" style={{ width: '100%', maxWidth: 420 }}>
        <Cap>最高缺（NaN）：写「—」、不画标记</Cap>
        <RangeBar low={9.5} high={Number.NaN} value={11} label="示例：最高缺" lowLabel="最低" highLabel="最高" />
        <Cap>现价缺（null，停牌）</Cap>
        <RangeBar low={9.5} high={12.5} value={null} label="示例：停牌" lowLabel="最低" highLabel="最高" />
        <Cap>加载中</Cap>
        <RangeBar low={9.5} high={12.5} value={11} loading label="示例：加载中" lowLabel="最低" highLabel="最高" />
        <Cap>8 位小数的币价</Cap>
        <RangeBar low={0.00001102} high={0.00001398} value={0.00001234} format={coin8} label="示例币价区间" />
        <Cap>负数到零</Cap>
        <RangeBar low={-3.5} high={0} value={0} label="示例：负数到零" />
      </div>
    </Row>
  )
}

const ZONES = ['强烈卖出', '卖出', '中性', '买入', '强烈买入'] as const

export function RatingGaugeContract() {
  return (
    <Row name="图表契约：没有分数、加载中">
      <div style={cases}>
        <Case name="score = null" width={200}>
          <RatingGauge score={null} zones={ZONES} label="示例评级" emptyText="暂无评级" />
        </Case>
        <Case name="加载中" width={200}>
          <RatingGauge score={0.4} loading zones={ZONES} label="示例评级" />
        </Case>
      </div>
    </Row>
  )
}

export function GaugeBarContract() {
  return (
    <Row name="图表契约：缺数据与最坏情况">
      <div className="gal-stack" style={{ width: '100%', maxWidth: 360 }}>
        <GaugeBar label="估值分位" value="取不到：停牌" unavailable share={null} note="停牌期间不算分位" />
        <GaugeBar label="share 是 NaN" value="—" share={Number.NaN} note="NaN 当取不到，不画填充" />
        <GaugeBar label={ST_NAME} value="0%" share={0} note="零也照画（填充宽 0）" />
      </div>
    </Row>
  )
}

// ———————————————————————— quant：连板天梯、步进窗口矩阵

export function LimitLadderContract() {
  return (
    <Row name="图表契约：三种状态">
      <PhaseRow
        render={(status, empty) => (
          <div style={{ width: '100%', maxWidth: 560 }}>
            <LimitLadder levels={empty ? [] : LADDER_LEVELS} labels={LADDER_LABELS} {...status} />
          </div>
        )}
      />
    </Row>
  )
}

export function WalkForwardContract() {
  return (
    <Row name="图表契约：三种状态">
      <PhaseRow
        render={(status, empty) => (
          <div style={{ width: '100%', maxWidth: 900 }}>
            <WalkForwardMatrix
              modes={empty ? { anchored: [], rolling: [] } : DEMO_WALK_FORWARD}
              label="示例：步进窗口"
              formatDate={dateText}
              formatPercent={pct1}
              formatRatio={ratio0}
              labels={WALK_FORWARD_LABELS}
              {...status}
            />
          </div>
        )}
      />
    </Row>
  )
}

// ———————————————————————— DepthChart 价位竖线（#295 留下的一项）

const MARKERS: DepthMarker[] = [
  { price: 99.82, label: '买单', severity: 'neutral' },
  { price: 100.12, label: '止盈', severity: 'ok' },
  { price: 100.36, label: '强平价', severity: 'danger' },
]
const CLOSE_MARKERS: DepthMarker[] = [
  { price: 100.2, label: '挂单', severity: 'neutral' },
  { price: 100.21, label: '强平价', severity: 'danger' },
  { price: 100.215, label: '止损', severity: 'warn' },
]
const OUTSIDE_MARKERS: DepthMarker[] = [
  { price: 98.5, label: '强平价（多）', severity: 'danger' },
  { price: 101.6, label: '强平价（空）', severity: 'danger' },
  { price: 100.05, label: '挂单', severity: 'neutral' },
]

export function DepthMarkersContract() {
  const depth = (markers: readonly DepthMarker[], extra: object = {}) => (
    <DepthChart
      bids={DEPTH_BIDS}
      asks={DEPTH_ASKS}
      priceDecimals={2}
      sizeDecimals={3}
      height={200}
      labels={DEPTH_LABELS}
      markers={markers}
      {...extra}
    />
  )
  return (
    <>
      <Row name="价位竖线">
        <div style={{ width: '100%', maxWidth: 560 }}>{depth(MARKERS)}</div>
      </Row>
      <p className="gal-note">
        演示数据。强平价、挂单价这类由调用方传（price、label、severity）：1px
        虚线，悬停那条变实线；字在底边往上一行，不碰顶上的中间价字与右边的纵轴字；颜色走 severity。
      </p>
      <Row name="价位竖线：最坏情况">
        <div style={cases}>
          <Case name="三条线几乎重合（差 0.01）" width={360}>
            {depth(CLOSE_MARKERS)}
          </Case>
          <Case name="两条在横轴范围外（rangePct 0.3）" width={360}>
            {depth(OUTSIDE_MARKERS, { rangePct: 0.3 })}
          </Case>
          <Case name="8 位小数的币价" width={360}>
            <DepthChart
              bids={MEME_BIDS}
              asks={MEME_ASKS}
              priceDecimals={8}
              sizeDecimals={0}
              height={180}
              labels={DEPTH_LABELS}
              markers={[{ price: 0.00001231, label: '强平价', severity: 'danger' }]}
            />
          </Case>
        </div>
      </Row>
    </>
  )
}
