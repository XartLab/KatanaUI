// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { HTMLAttributes, ReactNode } from "react";
import { ChartStatusProps } from "./series-geometry.js";
import { GaugeTone } from "./gauge-bar.js";
export type DistributionTone = GaugeTone;
export type DistributionBin = {
  key: string;
  /**
   * The bin name under the bar (e.g. "-3%"), written by the caller.
   * 档名（柱下面的字，如「-3%」「涨停」），由调用方写。
   * 窄柱放不下时自动换行（#260）：字符串档名带区间符（`~` `～` `–` `—` `至`）的，在区间符后断成上下两行，放得下就留在一行；最多两行，不再被省略号截成「-...」。
   */
  label: ReactNode;
  /**
   * Two stacked lines instead of label, e.g. the upper and lower edge of an interval; always two lines, however wide the bar.
   * 区间上下叠的两行档名（如上界、下界）：给了就总是两行，不看柱宽；label 仍是整句，给读屏与默认悬停用。
   */
  lines?: readonly [ReactNode, ReactNode];
  /**
   * Full bin name in the hover (title); defaults to label when it is a string, else the two lines joined.
   * 悬停（title）里的完整档名；不给就取字符串的 label，label 不是字符串时取 lines 两行拼起来。
   */
  title?: string;
  /**
   * The count in this bin; null means no number (no bar, a dash above).
   * 这一档的家数；null 是没有数（不画柱，柱顶写「—」）。
   */
  count: number | null;
  /**
   * Semantic tone of the bar; the totals line groups by it.
   * 柱的色调；汇总按它分组。
   */
  /** Bottom-up composition, normalized within the bin. Supply the breakdown in title. */
  segments?: readonly {
    value: number;
    color: string;
  }[];
  tone: DistributionTone;
};
/** 汇总行里涨 / 平 / 跌各叫什么（由调用方写）；没写的那一项不出现。数是各档按色调（up / muted / down）加起来的家数。 */
export type DistributionTotals = Partial<Record<'up' | 'muted' | 'down', ReactNode>>;
export type DistributionBarsProps = Omit<ChartStatusProps, 'emptyText'> & {
  /**
   * The bins in display order (9 or 11 are typical); edges and names are the caller's.
   * 各档，按显示次序（常见 9 或 11 档）；边界与档名由调用方定。
   */
  bins: readonly DistributionBin[] | {
    items: readonly DistributionBin[];
    /** Show counts above each bar or use a shared axis and inspect on hover or focus. */
    countPosition?: 'top' | 'axis';
    /** Bind useDistributionBrush for pointer and keyboard range selection. */
    brush?: (index: number) => HTMLAttributes<HTMLDivElement>;
  };
  /**
   * Screen-reader name of the whole chart (a full sentence).
   * 整张图的读屏名（整句）。
   */
  label: string;
  /**
   * Names for the totals line (up / muted / down); the numbers are the counts summed by tone. A missing name leaves that item out.
   * 汇总行里涨 / 平 / 跌各叫什么，数是按色调加起来的家数；没写的那一项不出现。
   */
  totals?: DistributionTotals;
  /**
   * How a count is written; thousands separators by default.
   * 家数写成什么；默认千分位。
   */
  formatCount?: (count: number) => string;
  /**
   * Text shown when there is no data; a dash by default.
   * 没有数据时写的字；默认「—」。
   */
  empty?: ReactNode;
  /**
   * Height of the bar area in px, including the count row; 96 by default. 'fill' takes the height of the container (give it a definite height) and drops parts as it gets short.
   * 柱区的高（px，含柱顶的家数那一行）；默认 96。'fill' 填满外框，变矮按档让位。
   */
  height?: number | 'fill';
  /** Extra class names on the root. */
  className?: string;
};
/** 各色调的家数之和（没有数的档不算）。纯函数。 */
export declare function distributionTotals(bins: readonly DistributionBin[]): Record<'up' | 'muted' | 'down', number>;
/** 柱高（px）：家数占最大档的比例乘以柱区高度（扣掉柱顶那一行）；有家数的至少 1px，没有的 0。纯函数。 */
export declare function distributionBarHeight(count: number | null, max: number, height: number): number;
export declare function DistributionBars({ bins: input, label, totals, formatCount, empty, height, loading, loadingText, error, emptyDescription, className }: DistributionBarsProps): import("react").JSX.Element;
