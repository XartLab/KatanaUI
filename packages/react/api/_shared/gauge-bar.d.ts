// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { ReactNode } from "react";
export type GaugeBarClasses = Partial<Record<'root' | 'head' | 'label' | 'value' | 'track' | 'fill' | 'note' | 'segment' | 'legend', string>>;
/** 语义色调：涨 / 跌 / 弱 / 强调（Graphite 里强调是中性亮，不是橙）。调用方只选名字，色值由包里的 token 给。 */
export type GaugeTone = 'up' | 'down' | 'muted' | 'accent';
/** 分段占比条的一段：value 是这段的量（按各段之和归一，负数与非数当 0），label 由调用方写（含家数），画在条下面。 */
export type GaugeSegment = {
  value: number;
  tone: GaugeTone;
  label?: ReactNode;
};
export type GaugeBarProps = {
  /** The name. */
  label: ReactNode;
  /**
   * The already formatted number.
   * 已经格式化好的数。
   */
  value: ReactNode;
  /**
   * The number could not be fetched: write the reason where the number goes, in a muted color.
   * 数取不到：数那里写原因，换成弱色。
   */
  unavailable?: boolean;
  /**
   * Position of the number between the minimum and maximum (0 to 1, clamped to the ends); null draws no fill.
   * 数在最小到最大之间的位置（0 到 1，越界按边画）；null 不画填充。
   */
  share?: number | null;
  /**
   * Multi-segment proportion bar (up · flat · down; limit-up · broken · limit-down): the track is split by the segment values
   * and the labels are written under it. When given, `share` is ignored; without it the single-fill bar is unchanged.
   * 分段占比条：轨道按各段的量切开，标签写在条下面；给了它就不看 share，不给就是原来的单段。
   */
  segments?: readonly GaugeSegment[];
  /**
   * The level word (a whole node supplied by the caller, often a badge).
   * 档位词（整个节点由调用方给，常是一枚徽标）。
   */
  level?: ReactNode;
  /** A line of explanation underneath. */
  note?: ReactNode;
  /**
   * Extra class names per part, written after the package ones.
   * 每个部位额外的类名，写在包里的类名之后。
   */
  classes?: GaugeBarClasses;
};
export declare function GaugeBar({ label, value, unavailable, share, level, note, segments, classes }: GaugeBarProps): import("react").JSX.Element;
