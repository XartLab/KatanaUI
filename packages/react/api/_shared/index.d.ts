// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
export type CompactFormat = {
  /**
   * BCP 47 locale that picks the abbreviations (en-US: K/M/B/T, zh-CN: CJK myriad units); defaults to en-US.
   * 缩写字跟它走：en-US 是 K/M/B/T，zh-CN 是 万/亿。
   */
  locale?: string;
  /**
   * Decimal places of an abbreviated number; defaults to 2. Numbers below the first step keep at most this many places without trailing zeros.
   * zh 下传给 formatCnAmount；不给时用它的默认（亿两位、万不到 100 一位、其余取整）。
   */
  digits?: number;
};
/** 缩写好的两段：数字（带符号）与缩写字（K、亿；不到第一档是空字）。 */
export type CompactNumber = {
  number: string;
  suffix: string;
};
/** 把数缩写成数字与缩写字两段（纯函数）；不是有限数时 number 是「—」。zh 下两段拆自 formatCnAmount。 */
export declare function compactNumber(value: number, { locale, digits }?: CompactFormat): CompactNumber;
/** 缩写成一串字：K/M/B/T 与数字之间空一格（4.53 T）；zh 就是 formatCnAmount 的字（1.23亿）。 */
export declare function formatCompactNumber(value: number, format?: CompactFormat): string;
/**
 * Price-change direction shared by quote, change and calendar components.
 * 涨跌三态的唯一定义（G0，体检 §1：quant/format 的 Tone、katana 的 QuoteTone、event-calendar 的 EconomicTone 取值相同，合一放这里）。
 * 颜色走 characteristics 的 --k-tone-*（跟着主题与 data-updown 换红绿）；方向怎么从数里取由各自的函数定（toneOf 先舍入，quoteTone 不舍入）。
 */
/** Direction of a change: up, down or flat (zero, missing or not finite). */
export type Tone = 'up' | 'down' | 'flat';
/** 方向：舍入到 digits 位之后大于 0 是涨，小于 0 是跌，其余（含不是有限数）是平。字符串里的「−」（U+2212）当负号。 */
export declare function toneOf(value: number | string | null | undefined, digits?: number): Tone;
/** 涨跌幅（已经是百分数，1.5 就是 1.5%）：正数带 +，负数带 -，舍入成零不带号。 */
export declare function formatPercentChange(value: number, digits?: number): string;
/**
 * 按 step 走 direction 个方向的一格（multiplier 格，Shift 十格传 10）。
 * - value 为空框时从 base 起；两个都没有、或不是十进制写法，返回 null。
 * - step 为 0 按 1 走。
 * - value 不在 step 的整数倍上时，第一格先往走的方向对齐到格子上（multiplier 大于 1 时再多走 multiplier - 1 格）。
 * - 结果小于等于 0 返回 null（价格与数量没有零和负数，调用方不动）。
 * 返回 `toFixed()` 的规范字符串。
 */
export declare function stepDecimal(value: string, base: string | null, step: string, direction: 1 | -1, multiplier?: number): string | null;
/** 品种不知道价格精度时怎么写：最多几位小数，或几位有效数字。 */
export type PriceFallback = {
  maxFraction: number;
} | {
  significant: number;
};
export interface PriceFormat {
  /**
   * Decimal places (the symbol's price precision); null or omitted falls back to tick, then to fallback.
   * 小数位（品种的价格精度）。null 或不给：看 tick，tick 也没有就按 fallback。
   */
  precision?: number | null;
  /**
   * Minimum price increment (0.01 for A-shares, 1e-8 for crypto); sets the decimals when precision is missing.
   * 最小变动价位（A 股 0.01、期货自定、加密 1e-8）：没给 precision 时由它定小数位。
   */
  tick?: number;
  /** What to write when neither precision nor tick is given. */
  fallback?: PriceFallback;
}
/**
 * tick 需要几位小数：0.01 → 2，0.25 → 2，0.2 → 1，5 → 0，1e-8 → 8，2.5e-7 → 8。
 * 小的 tick 的 String() 是科学计数（"1e-8"），不能直接数小数点后的字符，所以拆开尾数与指数。
 */
export declare function decimalsOfTick(tick: number): number;
/** 价格写成字符串：定了小数位就恒写这么多位（0.1 在 2 位时写 0.10），没定按 fallback。不是有限数写 —。 */
export declare function formatPrice(value: number, { precision, tick, fallback }?: PriceFormat): string;
/** 数量的单位：币（合约）或美元金额。 */
export type QuantityUnits = 'base' | 'usd';
/**
 * - abbreviate：大数写成 K / M（美元从 1,000 起，币从 10,000 起，小一点的币量照写）；
 * - digits：小数位，null 按大小自动（K 留 1 位、M 留 2 位，币量不到 1 留 3 位有效数字）。
 */
export type SizeFormat = {
  /** Abbreviate large numbers with K, M or B. */
  abbreviate: boolean;
  /** Decimal places of the abbreviated number. */
  digits: number | null;
};
export declare const AUTO_SIZE: SizeFormat;
/** 数量：按写法缩写、留小数；美元带 $。负数（例：Delta）按绝对值写，前面加负号。 */
export declare function formatQuantity(value: number, units: QuantityUnits, { abbreviate, digits }?: SizeFormat): string;
/** 个数（例：笔数）：整数加千分位；缩写时跟币量一样从 10,000 起写成 K / M。 */
export declare function formatCount(value: number, abbreviate: boolean): string;
/**
 * 统计面板的大字（照 OpenMarket 的 Volume Stats、Liquidity Stats：$13.2B、$865.1M）：一位小数，K / M / B，
 * 拆成数字与单位两段，单位写淡。美元带 $。
 */
export declare function compactParts(value: number, units?: QuantityUnits): {
  number: string;
  suffix: string;
};
/** 统计面板的小读数（右上、比例条两头）：跟大字同一种写法，数字与单位连着写。 */
export declare function formatCompact(value: number, units?: QuantityUnits): string;
/**
 * 量与金额的列表写法（照 TradingView 涨幅榜页，2026-11-15 读自 tradingview.com/markets/stocks-usa/market-movers-gainers/：
 * 835.49 K、2.95 M、7.29 B）：两位小数，数字后空一格再写 K / M / B；不到 1,000 照写（取整，千分位不加）；不带币种符号。
 */
export declare function formatVolume(value: number): string;
