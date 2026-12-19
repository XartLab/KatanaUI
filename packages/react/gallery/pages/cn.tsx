// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { DataGrid, type GridColumn, type GridColumnLayout } from '../../src/blocks/index.ts'
import {
  BoardMark,
  LimitStatus,
  LimitUpTimeline,
  MarketPulse,
  SentimentGauge,
  StreakBadge,
  ThemeCards,
  CN_SESSIONS,
  cnAxisPosition,
  cnLabelsZh,
  cnPhaseOf,
  cnTradingMinutesBetween,
  formatClock,
  formatCnAmount,
  parseClock,
  type BoardKind,
  type LimitStatusValue,
  type StreakValue,
  type ThemeCardData,
  type TimelineItem,
} from '../../src/cn/index.ts'
import { EmphasisProvider } from '../../src/index.ts'
import { Cell, Row } from './parts.tsx'

// A 股件包（#110）的文档页演示。所有数据都是示例（页上写明），不是行情。

export function CnBasicsDemo() {
  const times = ['09:20', '09:25', '09:30', '11:30', '13:00', '14:49', '15:00']
  return (
    <>
      <p className="gal-note">示例数字与时刻：纯函数的输出，调用方自己传值。</p>
      <Row name="formatCnAmount">
        {[3_860, 12_500, 678_900, 123_456_789, 98_765_432_100, -5.4e7, null].map((value, index) => (
          <Cell key={index} name={String(value)}>
            <span data-testid={`cn-amount-${index}`}>{formatCnAmount(value)}</span>
          </Cell>
        ))}
      </Row>
      <Row name="时间轴位置（午休与 09:25–09:30 不占宽度）">
        {times.map((time) => (
          <Cell key={time} name={time}>
            <span data-testid={`cn-axis-${time}`}>{cnAxisPosition(parseClock(time))?.toFixed(3) ?? '—'}</span>
          </Cell>
        ))}
      </Row>
      <Row name="时段">
        {times.map((time) => (
          <Cell key={time} name={time}>
            <span>{cnPhaseOf(parseClock(time)) ?? '—'}</span>
          </Cell>
        ))}
      </Row>
      <Row name="交易分钟数">
        <Cell name="11:00 → 13:30">
          <span data-testid="cn-minutes">{cnTradingMinutesBetween(parseClock('11:00'), parseClock('13:30'))}</span>
        </Cell>
        <Cell name="时段表">
          <span>{CN_SESSIONS.map((s) => `${formatClock(s.from)}–${formatClock(s.to)}`).join(' · ')}</span>
        </Cell>
        <Cell name="默认文案（节选）">
          <span>{cnLabelsZh.streak.first}</span>
        </Cell>
      </Row>
      <p className="gal-note">DataGrid 的列类型 cnAmount（万 / 亿、靠右、按数排序；净流入 signed，按正负着涨跌色）：</p>
      <AmountGrid />
    </>
  )
}

// cnAmount 列（#148）的示例行：名称与金额都是虚构的，不是行情。
type AmountRow = { id: string; name: string; turnover: number | null; seal: number | null; net: number | null }
const AMOUNT_ROWS: readonly AmountRow[] = [
  { id: 'a1', name: '示例甲', turnover: 4.91e9, seal: 3.2e8, net: 5.4e7 },
  { id: 'a2', name: '示例乙', turnover: 8.6e8, seal: 4.6e7, net: -1.25e8 },
  { id: 'a3', name: '示例丙', turnover: 2.35e7, seal: 6.8e5, net: 3.1e6 },
  { id: 'a4', name: '示例丁', turnover: 1.02e11, seal: null, net: -8.8e8 },
]
const AMOUNT_COLUMNS: readonly GridColumn<AmountRow>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'turnover', type: 'cnAmount', value: (row) => row.turnover },
  { id: 'seal', type: 'cnAmount', value: (row) => row.seal },
  { id: 'net', type: 'cnAmount', value: (row) => row.net, format: { cnAmount: { signed: true } } },
]
const AMOUNT_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: '名称', width: 90, visible: true },
  { id: 'turnover', label: '成交额', width: 110, visible: true },
  { id: 'seal', label: '封单额', width: 100, visible: true },
  { id: 'net', label: '主力净流入', width: 120, visible: true },
]

function AmountGrid() {
  return (
    <div data-testid="cn-grid-amount" style={{ display: 'flex', width: '100%', maxWidth: 440, height: 140 }}>
      <DataGrid
        columns={AMOUNT_COLUMNS}
        layout={AMOUNT_LAYOUT}
        rows={AMOUNT_ROWS}
        rowId={(row) => row.id}
        label="Example amount table"
        sort={null}
        onSortChange={() => {}}
        interactive={false}
        fit
      />
    </div>
  )
}

const STREAKS: readonly (readonly [string, number | StreakValue | null, 'boards' | 'promotion'])[] = [
  ['首板', 1, 'boards'],
  ['2 板', 2, 'boards'],
  ['3 板', 3, 'boards'],
  ['5 天 3 板', { boards: 3, days: 5 }, 'boards'],
  ['4 板', 4, 'boards'],
  ['7 板', 7, 'boards'],
  ['一进二', { boards: 2, promotedFrom: 1 }, 'promotion'],
  ['二进三', { boards: 3, promotedFrom: 2 }, 'promotion'],
  ['取不到', { boards: null, reason: '示例：行情源没给连板数' }, 'boards'],
]

type CnGridRow = { id: string; name: string; streak: number | StreakValue; status: LimitStatusValue }
const CN_ROWS: readonly CnGridRow[] = [
  { id: 'r1', name: '示例甲', streak: { boards: 5, days: 6 }, status: { status: 'sealed', sealAmount: 3.2e8 } },
  { id: 'r2', name: '示例乙', streak: 2, status: 'resealed' },
  { id: 'r3', name: '示例丙', streak: 1, status: 'broken' },
  { id: 'r4', name: '示例丁', streak: 3, status: 'oneWord' },
  { id: 'r5', name: '示例戊', streak: 1, status: 'limitDown' },
  { id: 'r6', name: '示例己', streak: 1, status: { status: 'auctionLimit', sealAmount: 5.6e7 } },
]
const CN_COLUMNS: readonly GridColumn<CnGridRow>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'streak', type: 'streak', value: (row) => row.streak },
  { id: 'status', type: 'limitStatus', value: (row) => row.status },
]
const CN_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: '名称', width: 110, visible: true },
  { id: 'streak', label: '连板', width: 110, visible: true },
  { id: 'status', label: '状态', width: 150, visible: true },
]

function CnGrid({ testId }: { testId: string }) {
  return (
    <div data-testid={testId} style={{ display: 'flex', width: '100%', maxWidth: 420, height: 170 }}>
      <DataGrid
        columns={CN_COLUMNS}
        layout={CN_LAYOUT}
        rows={CN_ROWS}
        rowId={(row) => row.id}
        label="Example limit-up table"
        sort={null}
        onSortChange={() => {}}
        interactive={false}
        fit
      />
    </div>
  )
}

export function StreakBadgeDemo() {
  return (
    <>
      <p className="gal-note">示例数据。高度越高越醒目：只靠语义色调升档，涨色跟 data-updown。</p>
      <Row>
        {STREAKS.map(([name, streak, form]) => (
          <Cell key={name} name={name}>
            <StreakBadge streak={streak} form={form} />
          </Cell>
        ))}
      </Row>
      <p className="gal-note">DataGrid 的列类型 streak（可按板数排序）：</p>
      <CnGrid testId="cn-grid-streak" />
    </>
  )
}

const STATUSES: readonly (readonly [string, LimitStatusValue | null])[] = [
  ['封板', 'sealed'],
  ['封板 + 封单额', { status: 'sealed', sealAmount: 3.2e8 }],
  ['回封', 'resealed'],
  ['炸板', 'broken'],
  ['一字', 'oneWord'],
  ['竞价涨停', { status: 'auctionLimit', sealAmount: 5.6e7 }],
  ['跌停', 'limitDown'],
  ['连续跌停', { status: 'limitDown', days: 3 }],
  ['翘板', 'priedOpen'],
  ['止跌', 'stopped'],
  ['取不到', { status: null, reason: '示例：盘后快照缺这只' }],
]

export function LimitStatusDemo() {
  return (
    <>
      <p className="gal-note">演示数据。连续跌停天数、翘板和止跌由调用方给。封单额按万 / 亿写，悬停看「封单 x」。</p>
      <Row>
        {STATUSES.map(([name, status]) => (
          <Cell key={name} name={name}>
            <LimitStatus status={status} />
          </Cell>
        ))}
      </Row>
      <p className="gal-note">DataGrid 的列类型 limitStatus（可按状态排序）：</p>
      <CnGrid testId="cn-grid-status" />
    </>
  )
}

const BOARDS: readonly (readonly [string, BoardKind | null])[] = [
  ['主板（cm 模式不画）', 'main'],
  ['创业板', 'gem'],
  ['科创板', 'star'],
  ['北交所', 'bj'],
  ['ST', 'st'],
  ['取不到', null],
]

export function BoardMarkDemo() {
  return (
    <>
      <p className="gal-note">示例：默认写涨跌幅限制（20cm、30cm），主板不画。</p>
      <Row name="display=cm">
        {BOARDS.map(([name, kind]) => (
          <Cell key={name} name={name}>
            <BoardMark kind={kind} />
            {kind === 'main' && <span className="gal-note">（空）</span>}
          </Cell>
        ))}
      </Row>
      <Row name="display=name">
        {BOARDS.map(([name, kind]) => (
          <Cell key={name} name={name}>
            <BoardMark kind={kind} display="name" />
          </Cell>
        ))}
      </Row>
      <Row name="display=both">
        {BOARDS.map(([name, kind]) => (
          <Cell key={name} name={name}>
            <BoardMark kind={kind} display="both" />
          </Cell>
        ))}
      </Row>
      <p className="gal-note">
        DataGrid 的列类型 board（值给代码或 {'{ code, name }'}，由代码判断板块；按涨跌幅限制排序）：
      </p>
      <BoardGrid />
    </>
  )
}

// board 列（#148）的示例行：代码与名称都是虚构的，不是行情。
type BoardRow = { id: string; code: string; name: string }
const BOARD_ROWS: readonly BoardRow[] = [
  { id: 'b1', code: '300001', name: '示例甲' },
  { id: 'b2', code: '688001', name: '示例乙' },
  { id: 'b3', code: '830001', name: '示例丙' },
  { id: 'b4', code: '600001', name: '示例丁' },
  { id: 'b5', code: '000001', name: '*ST 示例戊' },
]
const BOARD_COLUMNS: readonly GridColumn<BoardRow>[] = [
  { id: 'name', type: 'text', value: (row) => row.name },
  { id: 'code', type: 'text', value: (row) => row.code },
  { id: 'board', type: 'board', value: (row) => ({ code: row.code, name: row.name }) },
  {
    id: 'boardName',
    type: 'board',
    value: (row) => ({ code: row.code, name: row.name }),
    format: { boardDisplay: 'both' },
  },
]
const BOARD_LAYOUT: readonly GridColumnLayout[] = [
  { id: 'name', label: '名称', width: 100, visible: true },
  { id: 'code', label: '代码', width: 80, visible: true },
  { id: 'board', label: '涨跌幅', width: 80, visible: true },
  { id: 'boardName', label: '板块', width: 120, visible: true },
]

function BoardGrid() {
  return (
    <div data-testid="cn-grid-board" style={{ display: 'flex', width: '100%', maxWidth: 400, height: 160 }}>
      <DataGrid
        columns={BOARD_COLUMNS}
        layout={BOARD_LAYOUT}
        rows={BOARD_ROWS}
        rowId={(row) => row.id}
        label="Example board table"
        sort={null}
        onSortChange={() => {}}
        interactive={false}
        fit
      />
    </div>
  )
}

// 题材卡（#110）：示例数据，题材、个股、催化都是虚构的，不是行情。
const THEME_DATA: readonly ThemeCardData[] = [
  {
    key: 't1',
    name: '示例题材甲',
    firstBoardCount: 3,
    brokenCount: 1,
    catalyst: { text: '示例催化：某行业协会发布面向全行业的供应链警报，上游价格联动上调', source: '示例来源' },
    amount: 14_083_300_000,
    members: [
      {
        code: '000001',
        name: '示例股一',
        time: '09:36',
        lastSeal: '10:12',
        openCount: 2,
        sealAmount: 1.56e8,
        reason: '上游原料涨价，供应收紧',
        streak: 2,
        spark: [0, 1.2, 2.8, 4.1, 6.5, 9.2, 10, 10],
      },
      { code: '000002', name: '示例股二', time: '09:36', streak: 1, spark: [0, 3.4, 6.1, 10, 8.2, 9.6, 10, 10] },
      { code: '000003', name: '示例股三', time: '10:00', streak: 1, spark: null },
      { code: '000004', name: '示例股四', time: '10:04', streak: 1 },
      { code: '000005', name: '示例股五', time: '11:20', streak: { boards: 3, days: 4 } },
    ],
  },
  {
    key: 't2',
    name: '示例题材乙',
    firstBoardCount: 3,
    brokenCount: 0,
    catalyst: { text: '示例催化：行业新品发布，规划年内量产', source: '示例来源' },
    amount: 3_610_200_000,
    members: [
      { code: '000011', name: '示例股六', time: '10:14', streak: 1 },
      { code: '000012', name: '示例股七', time: '10:34', streak: 1 },
      { code: '000013', name: '示例股八', time: '11:06', streak: 1 },
    ],
  },
  {
    key: 't3',
    name: '示例题材丙',
    catalyst: null,
    firstBoardCount: null,
    brokenCount: null,
    catalystReason: '示例：今日没有可核对的催化',
    amount: null,
    members: [
      { code: '000021', name: '示例股九', time: '09:42', streak: 1 },
      { code: '000022', name: '示例股十', time: '14:49', streak: 1 },
    ],
  },
  { key: 't4', name: '示例题材丁', limitUpCount: null, catalyst: null, members: [] },
]

export function ThemeCardDemo() {
  const [picked, setPicked] = useState<string | null>('t1')
  const [selection, setSelection] = useState('')
  return (
    <>
      <p className="gal-note">
        示例数据：多张卡横排，排序由调用方排；催化一行省略号，悬停看全文与来源。点卡头选中这张卡（再点取消），成交额条按这一排里最大的定满格，
        成员给了分时就多一列迷你线。悬停或聚焦看首末封、开板次数、封单额与原因。首板和炸板家数由调用方提供。
      </p>
      <div className="gal-wide" data-testid="theme-cards" style={{ maxWidth: 960 }}>
        <ThemeCards
          themes={THEME_DATA}
          selectedKey={picked}
          onSelect={(key) => setPicked((current) => (current === key ? null : key))}
          onOpen={(key) => setSelection(THEME_DATA.find((theme) => theme.key === key)!.name)}
          onSelectMember={(member) => setSelection(member.code)}
        />
      </div>
      <output>{selection}</output>
      <p className="gal-note">
        最坏情况 · 长名、未知首板数、炸板为零，无点击操作也能聚焦成员查看详情；成员行整块只占一个 Tab 站，↑ ↓ 走行。
      </p>
      <div className="gal-wide" style={{ maxWidth: 240 }}>
        <ThemeCards
          themes={[
            {
              key: 'long',
              name: '示例超长题材名称',
              firstBoardCount: null,
              brokenCount: 0,
              members: [
                { name: '*ST示例超长中文证券股份有限公司', code: '000099', time: null, reason: '停牌，暂无封板数据' },
                { name: '示例短名', code: '000098', time: '09:31', reason: '示例原因' },
              ],
            },
          ]}
        />
      </div>
    </>
  )
}

// 市场全景条（#110）：示例数据，不是行情。
const PULSE_BINS = [
  { key: 'b0', label: '<-10', count: 119, tone: 'down' },
  { key: 'b1', label: '-10', count: 946, tone: 'down' },
  { key: 'b2', label: '-7', count: 1761, tone: 'down' },
  { key: 'b3', label: '-5', count: 1381, tone: 'down' },
  { key: 'b4', label: '-3', count: 1032, tone: 'down' },
  { key: 'b5', label: '0', count: 31, tone: 'muted' },
  { key: 'b6', label: '0+', count: 211, tone: 'up' },
  { key: 'b7', label: '3', count: 37, tone: 'up' },
  { key: 'b8', label: '5', count: 8, tone: 'up' },
  { key: 'b9', label: '7', count: 28, tone: 'up' },
  { key: 'b10', label: '>10', count: 18, tone: 'up' },
] as const

// 窄格子最坏情况（#512）：11 档全是三位数家数，「平」那档没取到；大数里跌停没取到。示例数据，不是行情。
const PULSE_WORST_BINS = [
  { key: 'w0', label: '<-10', count: 130, tone: 'down' },
  { key: 'w1', label: '-10', count: 200, tone: 'down' },
  { key: 'w2', label: '-7', count: 418, tone: 'down' },
  { key: 'w3', label: '-5', count: 736, tone: 'down' },
  { key: 'w4', label: '-3', count: 989, tone: 'down' },
  { key: 'w5', label: '0', count: null, tone: 'muted' },
  { key: 'w6', label: '0+', count: 997, tone: 'up' },
  { key: 'w7', label: '3', count: 512, tone: 'up' },
  { key: 'w8', label: '5', count: 308, tone: 'up' },
  { key: 'w9', label: '7', count: 145, tone: 'up' },
  { key: 'w10', label: '>10', count: 101, tone: 'up' },
] as const
const PULSE_TOTALS = { up: '涨', muted: '平', down: '跌' }
const PULSE_WORST_COUNTS = {
  rising: 2063,
  falling: 2473,
  limitUp: 101,
  limitDown: { value: null, reason: '示例：跌停数还没给' },
  flat: 0,
}

export function MarketPulseDemo() {
  return (
    <>
      <p className="gal-note">示例数据：占比由三个家数算出；取不到的读数写「—」，悬停看原因。</p>
      <div className="gal-wide" data-testid="market-pulse" style={{ maxWidth: 1180 }}>
        <MarketPulse
          counts={{ rising: 302, falling: 5239, limitUp: 30, limitDown: 62, flat: 31 }}
          readings={{
            nonStLimitUp: 28,
            broken: 10,
            highestBoard: 4,
            limitUpAmount: { value: null, reason: '示例：日内未知' },
            sealEstimate: 2.283e9,
            yesterdayLimitUp: 23,
            yesterdayLimitDown: 68,
            yesterdayBroken: 24,
            turnover: { value: null, reason: '示例：成交额还没给' },
            turnoverForecast: null,
            mainNetInflow: null,
          }}
          basis="示例基准日"
          distribution={{ bins: PULSE_BINS }}
        />
      </div>
      <p className="gal-note">
        窄格子最坏情况（#512）：210px 宽、11 档、家数三位数且有一档没有数。左边是默认柱区高
        52px，柱顶家数奇偶档错开两行，多出的一行字加在上面、柱满高仍是 36px；右边是又高又窄的格子（210 ×
        460px），distHeight=&quot;fill&quot; 让分布柱吃掉剩余的高（最矮 36px），应用不用再盖样式：
      </p>
      <div
        className="gal-wide"
        data-testid="market-pulse-worst"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}
      >
        <div style={{ width: 210 }}>
          <MarketPulse counts={PULSE_WORST_COUNTS} distribution={{ bins: PULSE_WORST_BINS, totals: PULSE_TOTALS }} />
        </div>
        <div style={{ width: 210, height: 460 }}>
          <MarketPulse
            counts={PULSE_WORST_COUNTS}
            distribution={{ bins: PULSE_WORST_BINS, totals: PULSE_TOTALS }}
            distHeight="fill"
          />
        </div>
      </div>
    </>
  )
}

// 涨停时间线（#110）：示例数据，股票、题材与时刻都是虚构的，不是行情。
const TL_THEMES = ['示例题材甲', '示例题材乙', '示例题材丙', '示例题材丁']
const TL_TIMES = [
  '09:20',
  '09:31',
  '09:36',
  '09:36',
  '09:42',
  '09:56',
  '10:00',
  '10:04',
  '10:14',
  '10:17',
  '10:30',
  '10:34',
  '10:47',
  '11:06',
  '11:17',
  '11:20',
  '11:20',
  '13:00',
  '13:04',
  '13:11',
  '14:07',
  '14:40',
  '14:45',
  '14:49',
]
const TIMELINE_ITEMS: readonly TimelineItem[] = TL_TIMES.map((time, i) => ({
  code: String(600000 + i * 7),
  name: `示例股${i + 1}`,
  time,
  streak: i % 9 === 3 ? { boards: 4, days: 5 } : i % 5 === 1 ? 2 : 1,
  themes: [TL_THEMES[i % 4]!],
  amount: i % 7 === 6 ? null : (i + 1) * 3.7e7,
  board: i % 6 === 2 ? 'gem' : i % 11 === 5 ? 'star' : undefined,
}))

export function LimitUpTimelineDemo() {
  return (
    <>
      <p className="gal-note">
        示例数据：同一分钟封板的票并成一站，站点等距排（午休不占宽度），按时段着色；点排序、点题材 chip
        试试。没有封板时刻的票不上轴。
      </p>
      <div className="gal-wide" data-testid="limit-up-timeline" style={{ maxWidth: 1000 }}>
        <LimitUpTimeline items={TIMELINE_ITEMS} onSelect={() => {}} />
      </div>
    </>
  )
}

// 情绪温度（#110）：示例数据，评分与口径都是演示，不是行情。
export function SentimentGaugeDemo() {
  return (
    <>
      <p className="gal-note">示例数据：评分与口径由调用方给；取不到写「—」。</p>
      <Row>
        <div className="gal-wide" data-testid="sentiment" style={{ maxWidth: 300 }}>
          <SentimentGauge
            score={62}
            basis="示例口径 · 规则评分 · 未历史校准"
            today={{ limitUp: 30, limitDown: 62, sealRate: 62.5, broken: 10 }}
            yesterday={{
              limitUp: 23,
              limitDown: 68,
              sealRate: 48,
              broken: { value: null, reason: '示例：昨日未记录' },
            }}
          />
        </div>
        <div className="gal-wide" data-testid="sentiment-cold" style={{ maxWidth: 300 }}>
          <SentimentGauge score={12} basis="示例口径" />
        </div>
        <div className="gal-wide" data-testid="sentiment-none" style={{ maxWidth: 300 }}>
          <SentimentGauge score={null} reason="示例：评分数据没到" />
        </div>
      </Row>
      <p className="gal-note">
        hero 分量（EmphasisProvider value="hero"）、往日刻度（history，越早越淡）与小读数（readouts），A
        股分析格子模式页的用法：
      </p>
      <div className="gal-wide" data-testid="sentiment-hero" style={{ maxWidth: 320 }}>
        <EmphasisProvider value="hero">
          <SentimentGauge
            score={62}
            history={[
              { label: '11-29', score: 31 },
              { label: '12-02', score: 38 },
              { label: '12-03', score: 45 },
              { label: '12-04', score: 57 },
            ]}
            historyLabel="往日情绪分：11-29 31、12-02 38、12-03 45、12-04 57"
            readouts={[
              { id: 'loss', label: '大面', value: 12, unit: '家', tone: 'down' },
              { id: 'gain', label: '大肉', value: 47, unit: '家', tone: 'up' },
              { id: 'height', label: '压力高度', value: 5, unit: '板' },
            ]}
          />
        </EmphasisProvider>
      </div>
    </>
  )
}
