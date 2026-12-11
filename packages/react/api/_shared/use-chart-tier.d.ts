// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { RefObject } from "react";
/** 一档里画哪几样。件只读这个，不自己比高度。 */
export type ChartTierParts = {
  /** 坐标轴与刻度字。 */
  axes: boolean;
  /** 标注轨道（事件、阈值标注，模块 B）。 */
  annotations: boolean;
  /** 图例。 */
  legend: boolean;
  /** 图右上角的按钮（表格视图、导出、全屏）。 */
  actions: boolean;
};
