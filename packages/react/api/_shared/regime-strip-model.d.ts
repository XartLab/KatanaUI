// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { Severity } from "./series-geometry.js";
/** 状态的色：series-1…7 之一（≤ 6 态，挑色距大的几个，如 1、2、4、7）。 */
export type RegimeColor = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type RegimeState = {
  id: string;
  name: string;
  color: RegimeColor;
  /** 有好坏之分的状态（情绪周期的冰点、过热这类）改用状态语气色（--k-status-*），给了就盖掉 color；类别状态不给。 */
  tone?: Severity;
  /**
   * Sentiment level 0–4: the state takes the SentimentGauge band colour of that level and wins over color and tone (#433; build the states with sentimentLevelStates).
   * 情绪档位 0–4：取 SentimentGauge 色带同一档的颜色，盖掉 color 与 tone（#433；可用 sentimentLevelStates 生成）。
   */
  level?: 0 | 1 | 2 | 3 | 4;
  /** 图例里名字后面的小字（如占比「47%」），已格式化。 */
  detail?: string;
};
export type RegimeSegment = {
  /** 起止时间（调用方的时间单位，毫秒、序号都行，只要跟 scale 一致）。 */
  from: number;
  to: number;
  /** 对应 RegimeState.id。 */
  state: string;
  /** 还没被后面的数据确认（最后一段常见）。 */
  estimated?: boolean;
};
