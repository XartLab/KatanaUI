// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import "./use-chart-tier.js";
/**
 * Status severity shared by alerts, progress bars, LEDs and meters.
 * 状态语气的唯一定义（G0，体检 §1：Led、StatusIcon、Alert、Progress、Meter 与 system-monitor / decision-queue / hypothesis-ledger 的手写映射各有一套）。
 * 现有件的 props 先不改（G1 / G3 / G6 改成 tone: Severity）；颜色走 characteristics 的 --k-status-*。
 */
/** Tone of a status: neutral (no judgement), ok, warn or danger. */
export type Severity = 'neutral' | 'ok' | 'warn' | 'danger';
/** Severity plus the two LED / meter-only states: off (unlit) and accent (lit in the accent color, e.g. pending). */
export type SeverityExt = Severity | 'off' | 'accent';
/** 出错时盖在绘图区上的内容：标题、说明、原始错误、重试钮（retryLabel 与 onRetry 都给才有）。 */
export type ChartErrorInfo = {
  title: string;
  description?: string;
  detail?: string;
  retryLabel?: string;
  onRetry?: () => void;
};
/** 各图共用的状态 props（图表契约「三种状态」）。文字全由调用方给。 */
export type ChartStatusProps = {
  /**
   * Loading: axes and grid stay, no data is drawn; the marker shows only after 200ms, so data that arrives sooner never flashes it.
   * 加载：轴与网格照画、不画数据；超过 200ms 才出标记。图的根同时设 aria-busy。
   */
  loading?: boolean;
  /** Text next to the loading marker. 加载标记旁的字。 */
  loadingText?: string;
  /** Title of the empty state; without it an empty chart draws nothing, as before. 空态的标题；不给就照旧什么都不画。 */
  emptyText?: string;
  /** Second line of the empty state. 空态的说明。 */
  emptyDescription?: string;
  /** Error: wins over loading and empty. 出错：盖住加载与空。 */
  error?: ChartErrorInfo;
};
export type Domain = readonly [number, number];
/**
 * 缺数据的画法（#283，图表契约「缺数据」）：序列里的值可以是 `null`。
 * `'break'` 断开（默认，不画假数据）；`'connect'` 连过去；`{ maxGap: n }` 连续缺的点数不超过 n 才连，更长的缺口断开。
 * 开头与结尾的缺口不画。柱不受影响（柱缺一根就是少一根）。
 */
export type GapMode = 'break' | 'connect' | {
  readonly maxGap: number;
};
/** 一个序列值：`null` 是缺数据。 */
export type SeriesValue = number | null;
