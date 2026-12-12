// SPDX-License-Identifier: MIT
// 行情场景库（#347 S1）的生成器：每个场景一个函数，内部全用整数跳动单位算，最后 finish 换成数。
// 规则只做到「压组件够用」：涨跌停按 A 股主板的四舍五入算；节假日不排；期货的涨跌停没建模（limitPct 为 null）。

import {
  cnSessionMinutes,
  fromTicks,
  limitBand,
  makeRng,
  nextTradingDay,
  normalish,
  randInt,
  shanghai,
  tradingDays,
  type Rng,
} from './rules.ts'
import type {
  Scenario,
  ScenarioBar,
  ScenarioEvent,
  ScenarioId,
  ScenarioInstrument,
  ScenarioInterval,
  ScenarioPhase,
} from './types.ts'

/** 场景从这一天起（周一）。 */
const START = '2026-03-02'

type Band = readonly [down: number, up: number]
type Ohlc = { o: number; h: number; l: number; c: number }

/** 还没换成数的一根：价格是整数跳动单位，停牌是 null。 */
type Raw = {
  time: number
  tradingDay: string
  ohlc: Ohlc | null
  volume: number
  phase: ScenarioPhase
  band: Band | null
}

type Draft = {
  interval: ScenarioInterval
  instrument: ScenarioInstrument
  raws: Raw[]
  events: ScenarioEvent[]
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

/** 价格的下限与上限：有涨跌停按当天的板，没有就只拦「不能到 0 以下」（允许负价的除外）。 */
const bounds = (band: Band | null, instrument: ScenarioInstrument): Band =>
  band ?? [instrument.allowNegative ? -Infinity : 1, Infinity]

/** 随机走一根：开盘贴着前收，收盘按 vol 走，影线再各伸一点；drift 是每根的平均漂移。全部夹进 [lo, hi]，夹完 low ≤ open、close ≤ high 仍成立。 */
function walk(rng: Rng, prev: number, vol: number, [lo, hi]: Band, drift = 0): Ohlc {
  const o = clamp(prev + Math.round(normalish(rng) * vol * 0.3), lo, hi)
  const c = clamp(o + Math.round(normalish(rng) * vol + drift), lo, hi)
  const h = clamp(Math.max(o, c) + randInt(rng, 0, vol), lo, hi)
  const l = clamp(Math.min(o, c) - randInt(rng, 0, vol), lo, hi)
  return { o, h, l, c }
}

/** 一字：四个价一样。 */
const flat = (price: number): Ohlc => ({ o: price, h: price, l: price, c: price })

function finish(id: ScenarioId, title: string, note: string, seed: number, draft: Draft): Scenario {
  const { decimals } = draft.instrument
  const price = (t: number | undefined) => (t === undefined ? null : fromTicks(t, decimals))
  const bars: ScenarioBar[] = draft.raws.map((raw) => {
    const band =
      raw.band === null ? null : ([fromTicks(raw.band[0], decimals), fromTicks(raw.band[1], decimals)] as const)
    const c = raw.ohlc?.c
    return {
      time: raw.time,
      tradingDay: raw.tradingDay,
      open: price(raw.ohlc?.o),
      high: price(raw.ohlc?.h),
      low: price(raw.ohlc?.l),
      close: price(c),
      volume: raw.volume,
      phase: raw.phase,
      band,
      limit: raw.band === null || c === undefined ? null : c === raw.band[1] ? 'up' : c === raw.band[0] ? 'down' : null,
    }
  })
  return { id, title, note, seed, interval: draft.interval, instrument: draft.instrument, bars, events: draft.events }
}

const cnStock = (id: string, name: string, limitPct = 10): ScenarioInstrument => ({
  id,
  name,
  market: 'cn-a',
  decimals: 2,
  limitPct,
  allowNegative: false,
})

const crypto = (id: string, name: string, decimals: number): ScenarioInstrument => ({
  id,
  name,
  market: 'crypto',
  decimals,
  limitPct: null,
  allowNegative: false,
})

/** UTC 日期（加密货币按 UTC 切日）。 */
const utcDay = (time: number): string => new Date(time * 1000).toISOString().slice(0, 10)

// ———— A 股 ————

/** 涨停封板：上午拉到涨停，封住；午后炸板一次，再回封到收盘。 */
function cnLimitUpSeal(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument = cnStock('600001.XSHG', '示例科技')
  const prev = 1000
  const band = limitBand(prev, 10)
  const times = cnSessionMinutes(START)
  const raws: Raw[] = []
  const events: ScenarioEvent[] = []
  const sealAt = 80
  const breakAt = 151
  const resealAt = 161
  let last = prev
  times.forEach((time, i) => {
    let ohlc: Ohlc
    let volume = randInt(rng, 2_000, 30_000)
    if (i < sealAt) ohlc = walk(rng, last, 4, band, (band[1] - last) / (sealAt - i))
    else if (i === sealAt) {
      const o = clamp(last, band[0], band[1])
      ohlc = { o, h: band[1], l: Math.min(o, last), c: band[1] }
      volume *= 8
      events.push({ index: i, kind: 'limit-up' })
    } else if (i === breakAt) {
      const l = band[1] - randInt(rng, 6, 18)
      ohlc = { o: band[1], h: band[1], l, c: l + randInt(rng, 0, 3) }
      volume *= 20
      events.push({ index: i, kind: 'limit-break' })
    } else if (i > breakAt && i < resealAt) ohlc = walk(rng, last, 3, [band[0], band[1] - 1])
    else if (i === resealAt) {
      ohlc = { o: last, h: band[1], l: Math.max(band[0], last - randInt(rng, 0, 3)), c: band[1] }
      volume *= 10
      events.push({ index: i, kind: 'limit-reseal' })
    } else {
      ohlc = flat(band[1])
      volume = randInt(rng, 50, 800)
    }
    last = ohlc.c
    raws.push({ time, tradingDay: START, ohlc, volume, phase: 'continuous', band })
  })
  return { interval: '1m', instrument, raws, events }
}

/** 跌停开板：开盘一字跌停，封一个小时后被撬开，之后往上走。 */
function cnLimitDownOpen(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument = cnStock('000002.XSHE', '示例地产')
  const band = limitBand(2000, 10)
  const raws: Raw[] = []
  const events: ScenarioEvent[] = []
  const openAt = 60
  let last = band[0]
  cnSessionMinutes(START).forEach((time, i) => {
    let ohlc: Ohlc
    let volume = randInt(rng, 500, 5_000)
    if (i === 0) {
      ohlc = flat(band[0])
      volume = randInt(rng, 200_000, 400_000)
      events.push({ index: i, kind: 'limit-down' })
    } else if (i < openAt) ohlc = flat(band[0])
    else if (i === openAt) {
      const c = band[0] + randInt(rng, 5, 20)
      ohlc = { o: band[0], h: c + randInt(rng, 0, 5), l: band[0], c }
      volume = randInt(rng, 300_000, 600_000)
      events.push({ index: i, kind: 'limit-open' })
    } else {
      ohlc = walk(rng, last, 6, band, 0.8)
      volume = randInt(rng, 20_000, 120_000)
    }
    last = ohlc.c
    raws.push({ time, tradingDay: START, ohlc, volume, phase: 'continuous', band })
  })
  return { interval: '1m', instrument, raws, events }
}

/** 跳空：60 个交易日的日线，第 20 天向上跳空不回补，第 40 天向下跳空不回补。 */
function cnGap(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument = cnStock('300003.XSHE', '示例医药', 20)
  const raws: Raw[] = []
  const events: ScenarioEvent[] = []
  let prev: Ohlc = flat(1500)
  tradingDays(START, 60).forEach((day, i) => {
    const band = limitBand(prev.c, 20)
    let ohlc = walk(rng, prev.c, 25, band)
    if (i === 20 && band[1] - prev.h > 1) {
      const l = prev.h + Math.min(randInt(rng, 10, 30), band[1] - prev.h - 1)
      const o = clamp(l + randInt(rng, 0, 5), l, band[1])
      const c = clamp(o + randInt(rng, 0, 15), l, band[1])
      ohlc = { o, l, c, h: clamp(Math.max(o, c) + randInt(rng, 0, 5), l, band[1]) }
      events.push({ index: i, kind: 'gap-up' })
    }
    if (i === 40 && prev.l - band[0] > 1) {
      const h = prev.l - Math.min(randInt(rng, 10, 30), prev.l - band[0] - 1)
      const o = clamp(h - randInt(rng, 0, 5), band[0], h)
      const c = clamp(o - randInt(rng, 0, 15), band[0], h)
      ohlc = { o, h, c, l: clamp(Math.min(o, c) - randInt(rng, 0, 5), band[0], h) }
      events.push({ index: i, kind: 'gap-down' })
    }
    raws.push({
      time: shanghai(day, 9, 30),
      tradingDay: day,
      ohlc,
      volume: randInt(rng, 1e6, 8e6),
      phase: 'continuous',
      band,
    })
    prev = ohlc
  })
  return { interval: '1d', instrument, raws, events }
}

/** 停牌复牌：日线第 20–34 天停牌（价格缺值、量为 0），第 35 天复牌高开。 */
function cnHaltResume(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument = cnStock('600004.XSHG', '示例重组')
  const raws: Raw[] = []
  const events: ScenarioEvent[] = []
  let last = 820
  tradingDays(START, 60).forEach((day, i) => {
    const time = shanghai(day, 9, 30)
    if (i >= 20 && i < 35) {
      if (i === 20) events.push({ index: i, kind: 'halt' })
      raws.push({ time, tradingDay: day, ohlc: null, volume: 0, phase: 'halted', band: null })
      return
    }
    const band = limitBand(last, 10)
    let ohlc = walk(rng, last, 12, band)
    if (i === 35) {
      const o = clamp(Math.floor((last * 108) / 100), band[0], band[1])
      const c = clamp(o + randInt(rng, -5, 20), band[0], band[1])
      ohlc = { o, c, h: clamp(Math.max(o, c) + randInt(rng, 0, 6), band[0], band[1]), l: Math.min(o, c) }
      events.push({ index: i, kind: 'resume' }, { index: i, kind: 'gap-up' })
    }
    raws.push({ time, tradingDay: day, ohlc, volume: randInt(rng, 5e5, 3e6), phase: 'continuous', band })
    last = ohlc.c
  })
  return { interval: '1d', instrument, raws, events }
}

/** *ST 超长简称：±5% 的板、低价、波动大，一天里两头都碰板。 */
function cnStLongName(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument = cnStock('600005.XSHG', '*ST示例退市整理期超长简称股份有限公司A', 5)
  const band = limitBand(300, 5)
  const raws: Raw[] = []
  const events: ScenarioEvent[] = []
  let last = 300
  cnSessionMinutes(START).forEach((time, i) => {
    const drift = i < 100 ? 0.4 : i < 180 ? -0.6 : 0
    let ohlc = walk(rng, last, 3, band, drift)
    // 碰板那两根定死：随机游走大多数种子也会碰到，但「两头都碰」要每个种子都成立。
    if (i === 99) ohlc = { ...ohlc, h: band[1], c: band[1] }
    if (i === 179) ohlc = { ...ohlc, l: band[0], c: band[0] }
    if (i === 99 || i === 179) events.push({ index: i, kind: i === 99 ? 'limit-up' : 'limit-down' })
    raws.push({ time, tradingDay: START, ohlc, volume: randInt(rng, 1_000, 90_000), phase: 'continuous', band })
    last = ohlc.c
  })
  return { interval: '1m', instrument, raws, events }
}

/** 集合竞价：09:15–09:24 只有参考价、没有量；09:25 撮合出量；中间停五分钟，09:30 开始连续竞价。 */
function cnCallAuction(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument = cnStock('601006.XSHG', '示例银行')
  const band = limitBand(560, 10)
  const raws: Raw[] = []
  const events: ScenarioEvent[] = []
  let indicative = 560
  for (let m = 15; m <= 25; m += 1) {
    indicative = clamp(indicative + randInt(rng, -4, 4), band[0], band[1])
    const match = m === 25
    if (match) events.push({ index: raws.length, kind: 'auction-match' })
    raws.push({
      time: shanghai(START, 9, m),
      tradingDay: START,
      ohlc: flat(indicative),
      volume: match ? randInt(rng, 50_000, 200_000) : 0,
      phase: 'auction',
      band,
    })
  }
  let last = indicative
  cnSessionMinutes(START).forEach((time, i) => {
    if (i === 0 || i === 120) events.push({ index: raws.length, kind: 'session-break' })
    const ohlc = walk(rng, last, 2, band)
    raws.push({ time, tradingDay: START, ohlc, volume: randInt(rng, 3_000, 40_000), phase: 'continuous', band })
    last = ohlc.c
  })
  return { interval: '1m', instrument, raws, events }
}

// ———— 指数、期货 ————

/** 熔断：指数跌 5% 停 15 分钟，恢复后跌到 7% 停到收盘（2016 年 1 月 A 股那一套）。时间照走，停的那几根价格缺值。 */
function indexCircuitBreaker(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument: ScenarioInstrument = {
    id: '000300.XSHG',
    name: '示例 300 指数',
    market: 'index',
    decimals: 2,
    limitPct: null,
    allowNegative: false,
  }
  const prev = 400_000
  const l1 = Math.round(prev * 0.95)
  const l2 = Math.round(prev * 0.93)
  const raws: Raw[] = []
  const events: ScenarioEvent[] = []
  let last = prev
  let phase: 'falling' | 'halt1' | 'falling2' | 'closed' = 'falling'
  let haltLeft = 0
  cnSessionMinutes(START).forEach((time, i) => {
    if (phase === 'halt1' || phase === 'closed') {
      raws.push({ time, tradingDay: START, ohlc: null, volume: 0, phase: 'halted', band: null })
      if (phase === 'halt1' && (haltLeft -= 1) === 0) phase = 'falling2'
      return
    }
    if (phase === 'falling2' && raws.at(-1)?.phase === 'halted') events.push({ index: i, kind: 'resume' })
    const target = phase === 'falling' ? l1 : l2
    const leftBars = Math.max(1, (phase === 'falling' ? 60 : 100) - i)
    let ohlc = walk(rng, last, 300, [target, Infinity], (target - last) / leftBars)
    if (i === (phase === 'falling' ? 59 : 99)) ohlc = { ...ohlc, l: target, c: target }
    raws.push({ time, tradingDay: START, ohlc, volume: randInt(rng, 1e6, 5e6), phase: 'continuous', band: null })
    last = ohlc.c
    if (ohlc.c === target) {
      events.push({ index: i + 1, kind: 'halt' })
      if (phase === 'falling') {
        phase = 'halt1'
        haltLeft = 15
      } else phase = 'closed'
    }
  })
  return { interval: '1m', instrument, raws, events: events.filter((e) => e.index < raws.length) }
}

/** 期货夜盘跨日：5 分钟线，夜盘 21:00–次日 02:30 归下一个交易日；日盘 09:00–10:15、10:30–11:30、13:30–15:00。共两个交易日。 */
function futuresNightSession(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument: ScenarioInstrument = {
    id: 'rb2605.XSGE',
    name: '螺纹钢2605',
    market: 'cn-futures',
    decimals: 0,
    limitPct: null,
    allowNegative: false,
  }
  const sessions = (calPrev: string, day: string): Array<[number, number]> => [
    [shanghai(calPrev, 21, 0), shanghai(calPrev, 26, 30)],
    [shanghai(day, 9, 0), shanghai(day, 10, 15)],
    [shanghai(day, 10, 30), shanghai(day, 11, 30)],
    [shanghai(day, 13, 30), shanghai(day, 15, 0)],
  ]
  const raws: Raw[] = []
  const events: ScenarioEvent[] = []
  let last = 3_200
  let calPrev = START
  for (let d = 0; d < 2; d += 1) {
    const day = nextTradingDay(calPrev)
    for (const [from, to] of sessions(calPrev, day)) {
      if (raws.length > 0) events.push({ index: raws.length, kind: 'session-break' })
      for (let time = from; time < to; time += 300) {
        const ohlc = walk(rng, last, 4, bounds(null, instrument))
        raws.push({ time, tradingDay: day, ohlc, volume: randInt(rng, 200, 9_000), phase: 'continuous', band: null })
        last = ohlc.c
      }
    }
    calPrev = day
  }
  return { interval: '5m', instrument, raws, events }
}

/** 负价：原油期货式的日线，40 天从 15.00 跌穿 0 到 -37.00 附近（2020 年 4 月那一回）。 */
function futuresNegativePrice(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument: ScenarioInstrument = {
    id: 'CL2605.XNYM',
    name: '示例原油 2605',
    market: 'cn-futures',
    decimals: 2,
    limitPct: null,
    allowNegative: true,
  }
  const raws: Raw[] = []
  const events: ScenarioEvent[] = []
  let last = 1_500
  tradingDays(START, 40).forEach((day, i) => {
    const target = Math.round(1_500 + ((-3_700 - 1_500) * (i + 1)) / 40)
    const ohlc = walk(rng, last, 60, bounds(null, instrument), target - last)
    if (last >= 0 && ohlc.c < 0) events.push({ index: i, kind: 'zero-cross' })
    raws.push({
      time: shanghai(day, 9, 30),
      tradingDay: day,
      ohlc,
      volume: randInt(rng, 1e5, 9e5),
      phase: 'continuous',
      band: null,
    })
    last = ohlc.c
  })
  return { interval: '1d', instrument, raws, events }
}

// ———— 加密货币 ————

/** count 根 1 分钟线，从 start 起；shape 可以改每一根（返回 null 用默认的随机游走）。 */
function cryptoMinutes(
  rng: Rng,
  instrument: ScenarioInstrument,
  start: number,
  count: number,
  price: number,
  vol: number,
  shape?: (i: number, last: number) => { ohlc: Ohlc; volume: number } | null,
): Raw[] {
  const raws: Raw[] = []
  let last = price
  for (let i = 0; i < count; i += 1) {
    const time = start + i * 60
    const shaped = shape?.(i, last)
    const ohlc = shaped?.ohlc ?? walk(rng, last, vol, bounds(null, instrument))
    raws.push({
      time,
      tradingDay: utcDay(time),
      ohlc,
      volume: shaped?.volume ?? randInt(rng, 1, 5_000),
      phase: 'continuous',
      band: null,
    })
    last = ohlc.c
  }
  return raws
}

/** 长时间无成交：冷门币对，中间整整两小时没有一笔，K 线平在前收、量为 0（不是缺值：交易所照常开着）。 */
function cryptoNoTrades(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument = crypto('XYZ-USDT.OKX', 'XYZ/USDT', 4)
  const raws = cryptoMinutes(rng, instrument, shanghai(START, 10, 0), 300, 12_345, 6, (i, last) =>
    i >= 50 && i < 170 ? { ohlc: flat(last), volume: 0 } : null,
  )
  return { interval: '1m', instrument, raws, events: [] }
}

/** 成交暴量：第 150 根量是平时的两百倍、振幅是平时的十倍。 */
function cryptoVolumeBurst(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument = crypto('BTC-USDT.OKX', 'BTC/USDT', 1)
  const raws = cryptoMinutes(rng, instrument, shanghai(START, 20, 0), 300, 650_000, 120, (i, last) => {
    if (i !== 150) return null
    const ohlc = walk(rng, last, 1_200, bounds(null, instrument), -2_000)
    return { ohlc, volume: randInt(rng, 600_000, 1_000_000) }
  })
  return { interval: '1m', instrument, raws, events: [{ index: 150, kind: 'volume-burst' }] }
}

/** 8 位小数的低价币：0.00001234 上下，一天 1440 根，跨 UTC 零点。 */
function cryptoMicroPrice(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument = crypto('SHIBX-USDT.OKX', 'SHIBX/USDT', 8)
  const raws = cryptoMinutes(rng, instrument, shanghai(START, 20, 0), 1_440, 1_234, 6)
  return { interval: '1m', instrument, raws, events: [] }
}

/** 一万根：压列表虚拟化、图表抽稀、性能。 */
function tenThousandBars(seed: number): Draft {
  const rng = makeRng(seed)
  const instrument = crypto('ETH-USDT.OKX', 'ETH/USDT', 2)
  const raws = cryptoMinutes(rng, instrument, shanghai(START, 0, 0), 10_000, 350_000, 90)
  return { interval: '1m', instrument, raws, events: [] }
}

function empty(): Draft {
  return { interval: '1m', instrument: cnStock('600007.XSHG', '示例空表'), raws: [], events: [] }
}

type Entry = { title: string; note: string; build: (seed: number) => Draft }

/** 全部场景：顺序就是文档站下拉的顺序。 */
export const SCENARIOS: Record<ScenarioId, Entry> = {
  'cn-limit-up-seal': { title: '涨停封板、炸板、回封', note: '收盘价等于涨停价、一字段四价相同', build: cnLimitUpSeal },
  'cn-limit-down-open': { title: '一字跌停后开板', note: '开盘就在跌停价，一小时后被撬开', build: cnLimitDownOpen },
  'cn-gap': { title: '向上、向下跳空不回补', note: '当天最低高于前一天最高（反之亦然）', build: cnGap },
  'cn-halt-resume': { title: '停牌十五天后复牌', note: '停牌期价格是缺值、量为 0，复牌高开', build: cnHaltResume },
  'cn-st-long-name': {
    title: '*ST 超长简称、±5% 涨跌停',
    note: '名字很长且带前缀，一天两头碰板',
    build: cnStLongName,
  },
  'cn-call-auction': {
    title: '集合竞价到连续竞价',
    note: '撮合前只有参考价没有量，09:25–09:30 没有 K 线',
    build: cnCallAuction,
  },
  'index-circuit-breaker': {
    title: '指数熔断',
    note: '跌 5% 停 15 分钟，跌 7% 停到收盘；时间照走，价格缺值',
    build: indexCircuitBreaker,
  },
  'futures-night-session': {
    title: '期货夜盘跨日',
    note: '夜盘过零点，K 线的交易日不是日历日期',
    build: futuresNightSession,
  },
  'crypto-no-trades': {
    title: '两小时没有成交',
    note: '量为 0、价格平在前收（不是缺值）',
    build: cryptoNoTrades,
  },
  'crypto-volume-burst': { title: '成交暴量', note: '一根的量是平时两百倍、振幅十倍', build: cryptoVolumeBurst },
  'crypto-micro-price': { title: '8 位小数的低价币', note: '0.00001234 上下，跨 UTC 零点', build: cryptoMicroPrice },
  'futures-negative-price': { title: '价格跌穿零', note: '价格从正走到负', build: futuresNegativePrice },
  empty: { title: '空数据', note: '一根都没有', build: empty },
  'ten-thousand-bars': { title: '一万根 K 线', note: '压虚拟化、抽稀与性能', build: tenThousandBars },
}

/** 生成一个场景；同一个 id、同一个种子永远同一份数据。 */
export function scenario(id: ScenarioId, options: { seed?: number } = {}): Scenario {
  const seed = options.seed ?? 1
  const entry = SCENARIOS[id]
  return finish(id, entry.title, entry.note, seed, entry.build(seed))
}
