// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { ReactNode } from "react";
export type ChartValueText = string | {
  value: string;
  unit: string;
};
export type ChartActionsLabels = {
  group: string;
  table: string;
  exportCsv: string;
  fullscreen: string;
  /** 复制图的读屏名与提示；没给（或没给 onCopyImage）就不画这个钮，包里不带兜底文案。 */
  copyImage?: string;
};
/** 每张图都带的「表格视图 / 导出 / 全屏」这一组 props：表格视图总有；导出与全屏的回调不给就不画那个按钮。 */
export type ChartViewProps = {
  /** 图右上三个按钮的名字。 */
  actionLabels: ChartActionsLabels;
  /** 表格视图的读屏名。 */
  tableLabel: string;
  /** 表头（第一项是行头那一列）。 */
  tableHead: readonly string[];
  /** 来源一行：每个数字能回答从哪来、什么时候（§2.2）。 */
  source?: ReactNode;
  onExport?: () => void;
  onFullscreen?: () => void;
  /** Copy-image handler (camera button; also give actionLabels.copyImage); receives this chart's figure for copyImage. */
  onCopyImage?: (chart: HTMLElement) => void;
};
/**
 * 一行一个横轴位置、一列一条序列的表格视图（HorizonChart、SmallMultiples，照 QuantileLayers 的表）：列头是横轴那一列的名字加各序列的名字，
 * 所以只给第一列的头，其余列头取序列的名字（KatanaUI #165）。
 */
export type SeriesTableViewProps = Omit<ChartViewProps, 'tableHead'> & {
  /** 表格视图第一列（横轴位置）的列头；其余列头是各序列的名字。 */
  tableXHead: string;
};
