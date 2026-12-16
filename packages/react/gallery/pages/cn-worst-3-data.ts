// SPDX-License-Identifier: MIT
// A 股件「最坏情况」第 3 批（break-ui，#501）的示例数据：StreakBadge、LimitStatus、BoardMark、MarketPulse、LimitUpTimeline、SentimentGauge。
// 名字、代码、金额、时刻都是编的，不是行情。行情类最坏情况照 AGENTS.md「界面与动效」：超长中文简称与 *ST 名、8 位以上小数、负数与零（含 -0）、
// 涨跌停、停牌缺值、空列表、一万行。第 1、2 批的数据在 cn-worst-data.ts（#498、#500），这里不引它，免得两张 PR 撞同一个文件。
import type {
  LimitStatusValue,
  MarketPulseCounts,
  MarketPulseReadings,
  StreakValue,
  TimelineItem,
} from '../../src/cn/index.ts'

/** 带 *ST 前缀、长到一格放不下的简称。 */
export const ST_LONG_NAME = '*ST 示例退市整理控股集团股份有限公司'
/** 不带前缀、但比格子长得多的简称。 */
export const LONG_NAME = '示例半导体材料与精密装备制造股份有限公司'

/** 浮点累加出来的「应该是 0」：0.3 − 0.1 − 0.2 = −5.55e-17。写出来是 0 的，不能带负号、不能着色。 */
export const FLOAT_ZERO = 0.3 - 0.1 - 0.2
/** 100 减一个算出来的比率：100 − 100.00000000000001 = −1.4e-14（封率、占比一类的数常这么来）。 */
export const FLOAT_ZERO_RATE = 100 - (100 + 1e-14)

/** 固定种子的伪随机数（线性同余），每次打开都一样。 */
export function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

// —— StreakBadge ——
// 取不到（null、undefined、带原因）、板数 0、NaN、小数板数、超大连板数（27 板、999）、天数比板数多得多、晋级口径的大数、天数是 NaN。
type StreakCase = readonly [
  caption: string,
  streak: number | StreakValue | null | undefined,
  form?: 'boards' | 'promotion',
]
export const WORST_STREAKS: readonly StreakCase[] = [
  ['null', null],
  ['undefined', undefined],
  ['停牌（带原因）', { boards: null, reason: '示例：停牌，连板数取不到' }],
  ['0 板', 0],
  ['NaN', Number.NaN],
  ['2.7（小数）', 2.7],
  ['27 板', 27],
  ['999 板', 999],
  ['41 天 27 板', { boards: 27, days: 41 }],
  ['27 进 28', { boards: 28, promotedFrom: 27 }, 'promotion'],
  ['天数 NaN', { boards: 3, days: Number.NaN }],
  ['天数 Infinity', { boards: 3, days: Number.POSITIVE_INFINITY }],
]

// —— LimitStatus ——
// 取不到、未知状态（后端新加的状态名包里还不认识）、封单额 0 / -0 / 浮点 0 / NaN / 上万亿、连续跌停 27 天。
export const WORST_STATUSES: readonly (readonly [string, LimitStatusValue | null | undefined])[] = [
  ['null', null],
  ['undefined', undefined],
  ['取不到（带原因）', { status: null, reason: '示例：盘后快照缺这只' }],
  ['未知状态 halted', 'halted' as LimitStatusValue],
  ['未知状态（带原因）', { status: 'suspended', reason: '示例：临时停牌' } as unknown as LimitStatusValue],
  ['封单额 0', { status: 'sealed', sealAmount: 0 }],
  ['封单额 -0', { status: 'sealed', sealAmount: -0 }],
  ['封单额浮点 0', { status: 'sealed', sealAmount: FLOAT_ZERO }],
  ['封单额 NaN', { status: 'sealed', sealAmount: Number.NaN }],
  ['封单额 1.23456789 万亿', { status: 'oneWord', sealAmount: 1_234_567_890_123.457 }],
  ['跌停封单 8 位小数', { status: 'limitDown', sealAmount: 12_345.67891234 }],
  ['27 连跌', { status: 'limitDown', days: 27 }],
]

// —— BoardMark ——
// 代码交给 boardKindOf 判断（DataGrid 的 board 列、调用方都这么用）：港股五位、美股、八位的期权代码、带后缀的、*ST 名、全角星号。
export const WORST_BOARD_CODES: readonly (readonly [string, string | null, string?])[] = [
  ['港股 00700', '00700'],
  ['美股 AAPL', 'AAPL'],
  ['空字符串', ''],
  ['null', null],
  ['上证 50ETF 期权 10004568', '10004568'],
  ['深市期权 90001234', '90001234'],
  ['带后缀 300750.SZ', '300750.SZ'],
  ['*ST 长名', '600001', ST_LONG_NAME],
  ['全角星号 ＊ST', '600002', '＊ST示例'],
  ['ST 前有空格', '000003', ' ST示例'],
]

// —— MarketPulse ——
/** 负数与零：家数里有 -0（Math.round(-0.4) 这类算出来的），金额与涨跌幅是浮点 0、-0 与很小的负数，另带 8 位以上小数。 */
export const PULSE_ZERO_COUNTS: MarketPulseCounts = { rising: 0, falling: -0, limitUp: 0, limitDown: -0, flat: 5_312 }
export const PULSE_ZERO_READINGS: MarketPulseReadings = {
  nonStLimitUp: 0,
  broken: -0,
  highestBoard: 0,
  limitUpAmount: 0,
  sealEstimate: FLOAT_ZERO,
  yesterdayLimitUp: 0,
  yesterdayLimitDown: -0,
  yesterdayBroken: 0,
  turnover: 123_456_789.12345679,
  turnoverForecast: -0,
  mainNetInflow: FLOAT_ZERO,
  avgChange: -0.004,
  medianChange: -0,
}
/** 全涨：下跌与平盘都是 0。 */
export const PULSE_ALL_UP: MarketPulseCounts = { rising: 5_342, falling: 0, limitUp: 4_890, limitDown: 0, flat: 0 }
/** 全跌。 */
export const PULSE_ALL_DOWN: MarketPulseCounts = { rising: 0, falling: 5_342, limitUp: 0, limitDown: 4_890, flat: 0 }
/** 全平（整天停市的快照，或开盘前）。 */
export const PULSE_ALL_FLAT: MarketPulseCounts = { rising: 0, falling: 0, limitUp: 0, limitDown: 0, flat: 5_342 }
/** 全部取不到（行情断流）。 */
export const PULSE_MISSING: MarketPulseCounts = {
  rising: { value: null, reason: '示例：行情断流' },
  falling: null,
  limitUp: undefined,
  limitDown: Number.NaN,
  flat: { value: Number.POSITIVE_INFINITY, reason: '示例：除数为 0' },
}
/** 负的大数：主力净流入 -1234.56789 亿、平均涨跌 -9.87654321%。 */
export const PULSE_NEGATIVE_READINGS: MarketPulseReadings = {
  nonStLimitUp: 12,
  broken: 3,
  highestBoard: 27,
  limitUpAmount: 9.87654321e9,
  sealEstimate: 1.23456789e8,
  yesterdayLimitUp: 23,
  yesterdayLimitDown: 68,
  yesterdayBroken: 24,
  turnover: 1.234567891234e12,
  turnoverForecast: 1.5e12,
  mainNetInflow: -1.2345678912e11,
  avgChange: -9.87654321,
  medianChange: -0.00999,
}
/** 超长的口径说明（basis），放在昨日读数后面。 */
export const PULSE_LONG_BASIS =
  '基准日 2026-12-15（周二）同一时刻 · 口径：沪深京 A 股，不含 ST、上市不满五日的新股与停牌股'

// —— LimitUpTimeline ——
/** *ST 长名、时刻缺失（null、空串、写错、盘后）、成交额 0 / -0 / 取不到 / 上万亿、连板 999、板块 ST。 */
export const TIMELINE_WORST: readonly TimelineItem[] = [
  {
    code: '600001',
    name: ST_LONG_NAME,
    time: '09:25',
    streak: 999,
    themes: [LONG_NAME],
    amount: 1.23456789e12,
    board: 'st',
  },
  {
    code: '600002',
    name: LONG_NAME,
    time: '09:25:59',
    streak: { boards: 27, days: 41 },
    themes: ['示例题材'],
    amount: -0,
    board: 'gem',
  },
  { code: '600003', name: '甲', time: '14:59:59', streak: null, themes: [], amount: null, board: 'bj' },
  { code: '600004', name: '示例乙', time: '15:00', streak: 1, amount: 0 },
  { code: '600005', name: '示例缺时刻', time: null, streak: 2, themes: ['示例题材'] },
  { code: '600006', name: '示例空时刻', time: '', streak: 1 },
  { code: '600007', name: '示例写错', time: '9点31分', streak: 1 },
  { code: '600008', name: '示例盘后', time: '15:01', streak: 1 },
]
/** 全都没有封板时刻（数据源只给了名单）。 */
export const TIMELINE_ALL_UNTIMED: readonly TimelineItem[] = TIMELINE_WORST.slice(4)

/** 一万只：时刻在 09:15–15:00 之间（固定种子），题材 40 个、名字里每 97 只有一只 *ST 长名。 */
export function timelineTenThousand(count = 10_000): TimelineItem[] {
  const random = seeded(501)
  const minutes: number[] = []
  for (let m = 9 * 60 + 15; m < 9 * 60 + 25; m += 1) minutes.push(m)
  for (let m = 9 * 60 + 30; m < 11 * 60 + 30; m += 1) minutes.push(m)
  for (let m = 13 * 60; m < 15 * 60; m += 1) minutes.push(m)
  return Array.from({ length: count }, (_, i) => {
    const minute = minutes[Math.floor(random() * minutes.length)]!
    const second = Math.floor(random() * 60)
    return {
      code: String(100000 + i).padStart(6, '0'),
      name: i % 97 === 0 ? ST_LONG_NAME : `示例股${i + 1}`,
      time: `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}:${String(second).padStart(2, '0')}`,
      streak: 1 + Math.floor(random() ** 4 * 12),
      themes: [`示例题材${1 + Math.floor(random() * 40)}`],
      amount: random() * 5e9,
    }
  })
}

// —— SentimentGauge ——
/** 分数：-0、浮点 0、负数、越界、正好落在档边上舍入（19.6 写出来是 20，就是「低迷」）、NaN。 */
export const WORST_SCORES: readonly (readonly [string, number | null])[] = [
  ['-0', -0],
  ['浮点 0', FLOAT_ZERO],
  ['-12（越界）', -12],
  ['150（越界）', 150],
  ['19.6（舍入到档边）', 19.6],
  ['79.5（舍入到档边）', 79.5],
  ['NaN', Number.NaN],
]
/** 超长的口径说明。 */
export const SENTIMENT_LONG_BASIS =
  '示例口径：规则评分（涨停家数、封板率、连板高度、炸板率、跌停家数五项加权，权重 30 / 25 / 20 / 15 / 10），未经历史校准，仅供盘中参考，不构成任何投资建议'
