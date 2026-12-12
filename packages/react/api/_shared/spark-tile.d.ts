// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { AriaAttributes, ReactNode } from "react";
import { ChartStatusProps } from "./series-geometry.js";
import "./rating-text.js";
/** normal 平常；near 接近阈值（边框转暗橙，说明转琥珀）；over 越过阈值（同 near，另有一次脉冲在 CSS 里：状态一变就播一遍）。 */
export type SparkTileState = 'normal' | 'near' | 'over';
export type SparkTileProps = AriaAttributes & Partial<Record<`data-${string}`, string>> & ChartStatusProps & {
  /** Small dot-matrix label (NET ASSET). */
  label: string;
  /** Formatted value; null when there is no data. */
  value: string | null;
  /** Small text after the value (/mo, / 150%). */
  unit?: string;
  /** When given the changed digits roll like an odometer. */
  rollValue?: number;
  /** Values of the mini line, oldest to newest; null is a gap (the line breaks there); fewer than two values draws a dash. */
  series: readonly (number | null)[];
  /** Accessible name of the mini line (a whole sentence, including how to say no data). */
  sparkLabel: string;
  /** series is the normal line color; neutral is for lower-is-better metrics. */
  trendTone?: 'series' | 'neutral';
  /** Threshold in the series unit, drawn as an amber dashed line. */
  threshold?: number;
  /** normal, near or over the threshold; also write it in note. */
  state?: SparkTileState;
  /** Change as a percentage (1.5 means 1.5%). */
  delta?: number;
  /** Small text next to the change; near and over must say it here, not only by color. */
  note?: ReactNode;
  /** When given the whole tile is a button. */
  onClick?: () => void;
  /** Extra class name on the root. */
  className?: string;
};
/**
 * KPI tile; the same as MetricCard with variant="tile".
 * @deprecated Use `<MetricCard variant="tile" />` (delta → changePct, sparkLabel → labels.spark, state → status, onClick → onSelect).
 */
export declare function SparkTile({ delta, sparkLabel, state, onClick, label, ...rest }: SparkTileProps): import("react").JSX.Element;
