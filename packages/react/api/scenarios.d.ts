// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
/** 场景属于哪个市场：决定涨跌停、交易时段、价格精度这些规则。 */
type ScenarioMarket = 'cn-a' | 'cn-futures' | 'crypto' | 'index';
/** K 线周期。 */
type ScenarioInterval = '1m' | '5m' | '1d';
/**
 * 一根 K 线所在的阶段：continuous 连续竞价；auction 集合竞价（只有参考价，撮合那一根才有量）；
 * halted 停牌或熔断（价格全是 null，量是 0）。
 */
type ScenarioPhase = 'continuous' | 'auction' | 'halted';
type ScenarioInstrument = {
  /** 代码.场所，例如 600000.XSHG。 */
  id: string;
  /** 显示名；A 股按交易所的简称写，可以带 *ST、XD 这类前缀。 */
  name: string;
  market: ScenarioMarket;
  /** 价格的小数位数；最小变动价位是 10^-decimals。 */
  decimals: number;
  /** 涨跌停幅度（百分数，10 表示 ±10%）；没有涨跌停的市场是 null。 */
  limitPct: number | null;
  /** 价格能不能是负数（价差、2020 年的原油期货）。 */
  allowNegative: boolean;
};
type ScenarioBar = {
  /** 开始时间，Unix 秒。 */
  time: number;
  /** 交易日（YYYY-MM-DD）；夜盘的 K 线归下一个交易日，所以可能跟日历日期不一样。 */
  tradingDay: string;
  /** 价格；停牌、熔断的那几根全是 null（缺值，不是 0）。 */
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  /** 成交量（整数）；停牌、没成交、集合竞价撮合前都是 0。 */
  volume: number;
  phase: ScenarioPhase;
  /** 当天的跌停价与涨停价；没有涨跌停的市场是 null。 */
  band: readonly [down: number, up: number] | null;
  /** 收在涨停价是 up、收在跌停价是 down，否则 null。 */
  limit: 'up' | 'down' | null;
};
/** 场景里值得指给人看的时刻，下标指 bars。 */
type ScenarioEventKind = 'limit-up' | 'limit-break' | 'limit-reseal' | 'limit-down' | 'limit-open' | 'gap-up' | 'gap-down' | 'halt' | 'resume' | 'auction-match' | 'session-break' | 'volume-burst' | 'zero-cross';
type ScenarioEvent = {
  index: number;
  kind: ScenarioEventKind;
};
type Scenario = {
  id: ScenarioId;
  /** 中文标题，给文档站的下拉用。 */
  title: string;
  /** 这个场景压的是什么：一句话。 */
  note: string;
  seed: number;
  interval: ScenarioInterval;
  instrument: ScenarioInstrument;
  bars: ScenarioBar[];
  events: ScenarioEvent[];
};
type ScenarioId = 'cn-limit-up-seal' | 'cn-limit-down-open' | 'cn-gap' | 'cn-halt-resume' | 'cn-st-long-name' | 'cn-call-auction' | 'index-circuit-breaker' | 'futures-night-session' | 'crypto-no-trades' | 'crypto-volume-burst' | 'crypto-micro-price' | 'futures-negative-price' | 'empty' | 'ten-thousand-bars';
type ScenarioOptions = {
  /** 种子；同一个种子永远同一份数据。默认 1。 */
  seed?: number;
};
/** 生成一个场景；同一个 id、同一个种子永远同一份数据。 */
export declare function scenario(id: ScenarioId, options?: {
  seed?: number;
}): Scenario;
export declare function checkScenario(s: Scenario): string[];
type Rng = () => number;
/** mulberry32：32 位种子，同一个种子永远同一串（与文档站 live-sim 同一个算法）。 */
export declare function makeRng(seed: number): Rng;
/** 整数跳动单位换成价格：按小数位四舍五入，避免 0.30000000000000004。 */
export declare const fromTicks: (ticks: number, decimals: number) => number;
/** 价格换回整数跳动单位。 */
export declare const toTicks: (price: number, decimals: number) => number;
/**
 * A 股涨跌停价（以「分」这类整数单位算）：前收盘 × (1 ± 幅度) 四舍五入到最小变动价位。
 * 用整数算：prev × (100 ± pct) / 100，加 50 再整除，就是四舍五入，不经浮点。
 */
export declare function limitBand(prevClose: number, pct: number): readonly [down: number, up: number];
/** 全部场景的 id，顺序就是文档站下拉的顺序。 */
export declare const scenarioIds: ScenarioId[];
/** 场景目录：id、标题、一句话说明，给下拉与文档用（不生成数据）。 */
export declare const scenarioCatalog: {
  id: ScenarioId;
  title: string;
  note: string;
}[];
/** 换成小 K 线等件要的蜡烛：停牌的根丢掉（这些件把缺值当「不画」）。 */
export declare function toCandles(s: {
  bars: readonly ScenarioBar[];
}): {
  open: number;
  high: number;
  low: number;
  close: number;
  time: string;
}[];
export type { Rng, Scenario, ScenarioBar, ScenarioEvent, ScenarioEventKind, ScenarioId, ScenarioInstrument, ScenarioInterval, ScenarioMarket, ScenarioOptions, ScenarioPhase };
