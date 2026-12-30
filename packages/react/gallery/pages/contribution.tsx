// SPDX-License-Identifier: MIT
// 分段贡献条、拆解悬停卡、涨平跌三段条的文档页演示（KatanaUI #484）。数据都是编的（页上写明），文字由这里传（包里没有语言）。
// 涨跌约定在页内用一个开关切（外层 div 的 data-updown），默认红涨绿跌：分类色要在两种约定下都不被读成涨跌。
import { useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ToggleGroup, ToggleGroupItem } from '../../src/index.ts'
import {
  BreakdownCard,
  ContributionBar,
  TONE_SAFE_SERIES,
  UpFlatDownBar,
  type BreakdownRow,
  type ContributionPart,
} from '../../src/quant/index.ts'
import { contributionOf, FULL, scoreOf, STOCKS, usedOf, ZERO, type DemoStock } from '../usage/contribution-demo-data.ts'

// 版面用行内样式：组件截图（browser/contribution.browser.test.tsx）也渲染这里的最坏情况，那边不引文档站的 css。
const COL: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }
const ROW: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '9em minmax(0, 1fr) 4.5em',
  alignItems: 'center',
  gap: 8,
  color: 'var(--k-content-body-foreground)',
  font: 'var(--text-caption) var(--font-sans)',
}
const NAME: CSSProperties = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
const NUM: CSSProperties = { fontFamily: 'var(--font-num)', fontVariantNumeric: 'tabular-nums', textAlign: 'right' }
const H: CSSProperties = {
  margin: '8px 0 0',
  color: 'var(--k-content-secondary-foreground)',
  font: 'var(--text-caption) var(--font-sans)',
}

const HEADS = { raw: '原值', score: '分', weight: '权重', contribution: '贡献' }
const BAR_LABELS = {
  part: (label: string, value: string) => `${label} ${value}`,
  missing: (label: string) => `${label}缺`,
  join: (label: string, items: readonly string[]) => (items.length ? `${label}：${items.join('，')}` : label),
}
const UFD_LABELS = {
  summary: (c: { up: number; flat: number; down: number }, s: { up: number; flat: number; down: number }) =>
    `上涨 ${c.up} 家（${s.up}%），平盘 ${c.flat} 家（${s.flat}%），下跌 ${c.down} 家（${s.down}%）`,
  named: (label: string, summary: string) => `${label}：${summary}`,
}

/** 页内的涨跌约定开关：包住演示的 div 上写 data-updown。 */
function UpdownFrame({ children, testId }: { children: ReactNode; testId: string }) {
  const [updown, setUpdown] = useState<'cn' | 'intl'>('cn')
  return (
    <div style={{ ...COL, maxWidth: 720 }}>
      <ToggleGroup
        size="sm"
        aria-label="涨跌约定"
        value={updown}
        onValueChange={(next) => next && setUpdown(next as 'cn' | 'intl')}
        data-testid={`${testId}-updown`}
      >
        <ToggleGroupItem value="cn">红涨绿跌</ToggleGroupItem>
        <ToggleGroupItem value="intl">绿涨红跌</ToggleGroupItem>
      </ToggleGroup>
      <div data-updown={updown} data-testid={testId} style={COL}>
        {children}
      </div>
    </div>
  )
}

const summaryOf = (stock: DemoStock) => `龙头分 ${scoreOf(stock).toFixed(0)} · 按 ${usedOf(stock)}/6 项算`
const noteOf = (stock: DemoStock) =>
  usedOf(stock) < 6 ? `缺的项不进分，权重在有值的 ${usedOf(stock)} 项之间重新分配。` : undefined

/** 一行：名字、贡献条、总分。 */
function BarRow({
  name,
  parts,
  max = 100,
  score,
  label,
  active,
  onActive,
}: {
  name: string
  parts: readonly ContributionPart[]
  max?: number
  score: string
  label: string
  active?: string | null
  onActive?: (key: string | null, target: HTMLElement | null) => void
}) {
  return (
    <div style={ROW} data-testid="cb-row">
      <span style={NAME} title={name}>
        {name}
      </span>
      <ContributionBar
        parts={parts}
        max={max}
        text={{ label: label, labels: BAR_LABELS }}
        active={active}
        onActive={onActive}
      />
      <span style={NUM}>{score}</span>
    </div>
  )
}

/** 悬停联动：指到条上的一段，拆解卡里对应那一行高亮；卡贴着那一段放，避开视窗四边。 */
function LinkedRows({ stocks }: { stocks: readonly DemoStock[] }) {
  const [hover, setHover] = useState<{ name: string; key: string | null; target: HTMLElement | null } | null>(null)
  const current = stocks.find((stock) => stock.name === hover?.name)
  const rows: BreakdownRow[] = current ? contributionOf(current).map(({ row }) => row) : []
  return (
    <div style={COL} data-testid="cb-linked">
      {stocks.map((stock) => (
        <BarRow
          key={stock.name}
          name={stock.name}
          parts={contributionOf(stock).map(({ part }) => part)}
          score={scoreOf(stock).toFixed(0)}
          label={`${stock.name}的${summaryOf(stock)}`}
          active={hover?.name === stock.name ? hover.key : null}
          onActive={(key, target) => setHover(target ? { name: stock.name, key, target } : null)}
        />
      ))}
      {current && hover?.target
        ? createPortal(
            <BreakdownCard
              title={current.name}
              summary={summaryOf(current)}
              table={{ rows: rows, heads: HEADS }}
              active={hover.key}
              note={noteOf(current)}
              placement={{ anchor: hover.target }}
            />,
            document.body,
          )
        : null}
    </div>
  )
}

// —— 最坏情况（break-ui）：一份数据里把会出事的都放进去，配组件截图 ——
const SAFE = TONE_SAFE_SERIES
const worstPart = (key: string, label: string, value: number | null, i: number): ContributionPart => ({
  key,
  label,
  value,
  color: SAFE[i % SAFE.length]!,
})
export const WORST_BARS: { name: string; max: number; parts: ContributionPart[] }[] = [
  {
    name: '*ST 华铁（退市整理期）超长名称示例股份有限公司',
    max: 100,
    parts: [
      worstPart('a', '近二十个交易日主力资金净流入占流通市值比例', 34.5, 0),
      worstPart('b', '换手', 21, 1),
      worstPart('c', '情绪（负贡献）', -12.5, 2),
      worstPart('d', '市值', 8, 3),
    ],
  },
  {
    name: '超满分（合计 130 / 100）',
    max: 100,
    parts: [worstPart('a', '动量', 60, 0), worstPart('b', '换手', 45, 1), worstPart('c', '成交额', 25, 2)],
  },
  {
    name: 'NaN 与 0',
    max: 100,
    parts: [worstPart('a', '动量', Number.NaN, 0), worstPart('b', '换手', 0, 1), worstPart('c', '成交额', 40, 2)],
  },
  {
    name: '净分为负',
    max: 100,
    parts: [worstPart('a', '动量', 10, 0), worstPart('b', '风险扣分', -30, 1)],
  },
  { name: '0 项', max: 100, parts: [] },
  {
    name: '30 段',
    max: 100,
    parts: Array.from({ length: 30 }, (_, i) => worstPart(`p${i}`, `第 ${i + 1} 项`, 3.2, i)),
  },
]

const sum = (parts: readonly ContributionPart[]) =>
  parts.reduce((total, part) => total + (part.value !== null && Number.isFinite(part.value) ? part.value : 0), 0)

export function ContributionWorstCase() {
  return (
    <div style={COL} data-testid="cb-worst">
      {WORST_BARS.map((bar) => (
        <BarRow
          key={bar.name}
          name={bar.name}
          parts={bar.parts}
          max={bar.max}
          score={sum(bar.parts).toFixed(1)}
          label={bar.name}
        />
      ))}
    </div>
  )
}

/** 最坏情况的卡：超长项名、*ST 名字、负贡献、缺项原因很长。 */
export function BreakdownWorstCase() {
  return (
    <BreakdownCard
      title="*ST 华铁（退市整理期）超长名称示例股份有限公司"
      summary="龙头分 51.5 · 按 4/6 项算"
      table={{
        rows: [
          {
            key: 'a',
            label: '近二十个交易日主力资金净流入占流通市值比例',
            color: SAFE[0]!,
            value: { raw: '+12.34567891%', score: '100', weight: '35%', contribution: '34.5' },
          },
          {
            key: 'b',
            label: '换手',
            color: SAFE[1]!,
            value: { raw: '42.18%', score: '70', weight: '30%', contribution: '21.0' },
          },
          {
            key: 'c',
            label: '情绪',
            color: SAFE[2]!,
            value: { raw: '−3.2', score: '−50', weight: '25%', contribution: '−12.5' },
          },
          {
            key: 'd',
            label: '市值',
            color: SAFE[3]!,
            value: { raw: '1.2 万亿', score: '80', weight: '10%', contribution: '8.0' },
          },
          {
            key: 'e',
            label: '量比',
            color: SAFE[4]!,
            missing: '缺，不进分：数据源没有量比，停牌期间也取不到，复牌后第二个交易日才有',
          },
          { key: 'f', label: '连板', color: 'var(--series-other)', missing: '缺，不进分：涨停池没取到' },
        ],
        heads: HEADS,
      }}
      active="c"
      style={{ position: 'static' }}
      note="缺的项不进分，权重在有值的 4 项之间重新分配；负贡献照写负数，条上画成斜纹。"
    />
  )
}

// —— 页 ——

export function ContributionBarDemo() {
  const regular = STOCKS[0]!
  return (
    <UpdownFrame testId="contribution-bar">
      <p className="gal-note">
        示例数据：编出来的「龙头分」（满分 100，6 项因子），不是行情。每段长 = 这一项贡献的分 ÷
        满分；颜色按「不跟涨跌色撞色」的顺序取（蓝、黄、紫、浅灰、青，再多折进「其他」灰），切换上面的涨跌约定，分类色都不会被读成涨跌。
      </p>
      <h3 style={H}>常规与缺项</h3>
      <div style={COL} data-testid="cb-regular">
        {STOCKS.map((stock) => (
          <BarRow
            key={stock.name}
            name={stock.name}
            parts={contributionOf(stock).map(({ part }) => part)}
            score={scoreOf(stock).toFixed(0)}
            label={`${stock.name}的${summaryOf(stock)}`}
          />
        ))}
      </div>
      <p className="gal-note">
        {regular.name}缺量比，示例材料缺量比与连板：缺的项不画段、不占长度，条的总长就是总分；缺什么写在拆解卡里。
      </p>
      <h3 style={H}>全满 / 全空</h3>
      <div style={COL} data-testid="cb-extremes">
        {[FULL, ZERO].map((stock) => (
          <BarRow
            key={stock.name}
            name={stock.name}
            parts={contributionOf(stock).map(({ part }) => part)}
            score={scoreOf(stock).toFixed(0)}
            label={`${stock.name}：${summaryOf(stock)}`}
          />
        ))}
      </div>
      <h3 style={H}>悬停联动</h3>
      <p className="gal-note">
        指到一段上（或 Tab 聚焦后按 ← →）：那段照常、其余变淡，拆解卡贴着那一段出来，卡里对应那一行高亮；Esc
        回到整根，移开收起。
      </p>
      <LinkedRows stocks={STOCKS} />
      <h3 style={H}>窄宽度（160px）</h3>
      <div style={{ ...COL, width: 160 }} data-testid="cb-narrow">
        {STOCKS.map((stock) => (
          <ContributionBar
            key={stock.name}
            parts={contributionOf(stock).map(({ part }) => part)}
            max={100}
            text={{ label: `${stock.name}的${summaryOf(stock)}`, labels: BAR_LABELS }}
          />
        ))}
      </div>
      <h3 style={H}>最坏情况</h3>
      <p className="gal-note">
        超长中文名与 *ST 前缀（名字列省略号截断，读屏照样读全名）、负贡献（从正贡献末端往回盖斜纹，实心部分 =
        净分）、超满分（截在末端，右端一道 2px 亮竖线）、NaN（当缺）、0 项（只剩轨道）、30 段（每段至少还有 1px
        缝隔开）。
      </p>
      <ContributionWorstCase />
    </UpdownFrame>
  )
}

export function BreakdownCardDemo() {
  const [stock] = STOCKS
  const rows = contributionOf(stock!).map(({ row }) => row)
  return (
    <div style={{ ...COL, maxWidth: 720 }}>
      <p className="gal-note">
        示例数据：编出来的龙头分拆解，不是行情。这一页把卡摆在页面里（style 给 position: static）；实际用法是挂在 body
        上、给 anchor 让它贴着贡献条的那一段放（见 ContributionBar 页的「悬停联动」）。
      </p>
      <div className="gal-row" data-testid="breakdown-card" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <BreakdownCard
          title={stock!.name}
          summary={summaryOf(stock!)}
          table={{ rows: rows, heads: HEADS }}
          active="turnover"
          note={noteOf(stock!)}
          style={{ position: 'static' }}
        />
        <BreakdownCard
          title={STOCKS[2]!.name}
          summary={summaryOf(STOCKS[2]!)}
          table={{ rows: contributionOf(STOCKS[2]!).map(({ row }) => row), heads: HEADS }}
          note={noteOf(STOCKS[2]!)}
          style={{ position: 'static' }}
        />
      </div>
      <h3 style={H}>最坏情况</h3>
      <div data-testid="breakdown-card-worst">
        <BreakdownWorstCase />
      </div>
    </div>
  )
}

const BOARDS = [
  { name: '示例算力', up: 42, flat: 3, down: 5 },
  { name: '示例机器人', up: 18, flat: 6, down: 26 },
  { name: '示例券商', up: 0, flat: 49, down: 1 },
  { name: '示例停牌板块（全部停牌）', up: 0, flat: 0, down: 0 },
  { name: '示例全涨', up: 37, flat: 0, down: 0 },
]

export function UpFlatDownBarDemo() {
  return (
    <UpdownFrame testId="up-flat-down-bar">
      <p className="gal-note">
        示例家数，不是行情。左到右是涨、平、跌，按家数占比画；涨跌色跟着
        data-updown（切换上面的约定，红绿互换），平盘是中性灰；全部停牌（三个数都是
        0）只画空轨道。读屏名默认念三个数与占比。
      </p>
      <div style={COL} data-testid="ufd-rows">
        {BOARDS.map((board) => (
          <div key={board.name} style={ROW}>
            <span style={NAME} title={board.name}>
              {board.name}
            </span>
            <UpFlatDownBar up={board.up} flat={board.flat} down={board.down} label={board.name} labels={UFD_LABELS} />
            <span style={NUM}>
              {board.up}/{board.flat}/{board.down}
            </span>
          </div>
        ))}
      </div>
      <h3 style={H}>窄宽度（80px）</h3>
      <div style={{ ...COL, width: 80 }} data-testid="ufd-narrow">
        {BOARDS.slice(0, 3).map((board) => (
          <UpFlatDownBar key={board.name} up={board.up} flat={board.flat} down={board.down} labels={UFD_LABELS} />
        ))}
      </div>
    </UpdownFrame>
  )
}
