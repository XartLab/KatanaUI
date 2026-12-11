// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { RefObject } from "react";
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
