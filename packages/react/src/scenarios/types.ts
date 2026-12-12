// SPDX-License-Identifier: MIT
// 行情场景库（#347 S1）的类型。场景是编出来的、带种子的确定性数据，给文档站演示、组件截图、性质检查共用，不是行情。

/** 场景属于哪个市场：决定涨跌停、交易时段、价格精度这些规则。 */
export type ScenarioMarket = 'cn-a' | 'cn-futures' | 'crypto' | 'index'

/** K 线周期。 */
export type ScenarioInterval = '1m' | '5m' | '1d'

/**
 * 一根 K 线所在的阶段：continuous 连续竞价；auction 集合竞价（只有参考价，撮合那一根才有量）；
 * halted 停牌或熔断（价格全是 null，量是 0）。
 */
export type ScenarioPhase = 'continuous' | 'auction' | 'halted'

export type ScenarioInstrument = {
  /** 代码.场所，例如 600000.XSHG。 */
  id: string
  /** 显示名；A 股按交易所的简称写，可以带 *ST、XD 这类前缀。 */
  name: string
  market: ScenarioMarket
  /** 价格的小数位数；最小变动价位是 10^-decimals。 */
  decimals: number
  /** 涨跌停幅度（百分数，10 表示 ±10%）；没有涨跌停的市场是 null。 */
  limitPct: number | null
  /** 价格能不能是负数（价差、2020 年的原油期货）。 */
  allowNegative: boolean
}

export type ScenarioBar = {
  /** 开始时间，Unix 秒。 */
  time: number
  /** 交易日（YYYY-MM-DD）；夜盘的 K 线归下一个交易日，所以可能跟日历日期不一样。 */
  tradingDay: string
  /** 价格；停牌、熔断的那几根全是 null（缺值，不是 0）。 */
  open: number | null
  high: number | null
  low: number | null
  close: number | null
  /** 成交量（整数）；停牌、没成交、集合竞价撮合前都是 0。 */
  volume: number
  phase: ScenarioPhase
  /** 当天的跌停价与涨停价；没有涨跌停的市场是 null。 */
  band: readonly [down: number, up: number] | null
  /** 收在涨停价是 up、收在跌停价是 down，否则 null。 */
  limit: 'up' | 'down' | null
}

/** 场景里值得指给人看的时刻，下标指 bars。 */
export type ScenarioEventKind =
  | 'limit-up'
  | 'limit-break'
  | 'limit-reseal'
  | 'limit-down'
  | 'limit-open'
  | 'gap-up'
  | 'gap-down'
  | 'halt'
  | 'resume'
  | 'auction-match'
  | 'session-break'
  | 'volume-burst'
  | 'zero-cross'

export type ScenarioEvent = { index: number; kind: ScenarioEventKind }

export type Scenario = {
  id: ScenarioId
  /** 中文标题，给文档站的下拉用。 */
  title: string
  /** 这个场景压的是什么：一句话。 */
  note: string
  seed: number
  interval: ScenarioInterval
  instrument: ScenarioInstrument
  bars: ScenarioBar[]
  events: ScenarioEvent[]
}

export type ScenarioId =
  | 'cn-limit-up-seal'
  | 'cn-limit-down-open'
  | 'cn-gap'
  | 'cn-halt-resume'
  | 'cn-st-long-name'
  | 'cn-call-auction'
  | 'index-circuit-breaker'
  | 'futures-night-session'
  | 'crypto-no-trades'
  | 'crypto-volume-burst'
  | 'crypto-micro-price'
  | 'futures-negative-price'
  | 'empty'
  | 'ten-thousand-bars'

export type ScenarioOptions = {
  /** 种子；同一个种子永远同一份数据。默认 1。 */
  seed?: number
}
