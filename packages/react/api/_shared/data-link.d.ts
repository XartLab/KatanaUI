// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { ReactNode } from "react";
/** 一组共用的状态；没设过的字段是 undefined。 */
export type LinkGroupState = {
  account?: string;
  strategy?: string;
  venue?: string;
  order?: string;
  fill?: string;
  executionMethod?: string;
  sector?: string;
  tradeDate?: string;
  symbol?: string;
  /** 周期（调用方的写法：1、5、60、1D……）。 */
  interval?: string;
  /** 十字线所在的时刻（毫秒）；null 是指针不在任何一张图上。 */
  crosshairTime?: number | null;
  /** 可见的时间区间（毫秒）。 */
  range?: {
    from: number;
    to: number;
  } | null;
  /** 数值框选含两端；同一组一次只选一个指标。 */
  brush?: {
    field: string;
    from: number;
    to: number;
  } | null;
};
export type LinkField = keyof LinkGroupState;
/** 全部字段（订阅的默认值）。 */
export declare const LINK_FIELDS: readonly LinkField[];
export type LinkHub = {
  /** 一组现在的状态（没人设过是空对象）。 */
  get: (group: string) => LinkGroupState;
  /** 改一组的几个字段；值没变的字段不算改，什么都没变不通知。 */
  set: (group: string, patch: Partial<LinkGroupState>) => void;
  /** 只取几个字段：这几个字段没变时返回同一个对象（给 useSyncExternalStore）。 */
  select: (group: string, fields: readonly LinkField[]) => LinkGroupState;
  /** 订阅一组；回调拿到这次改了哪些字段。 */
  subscribe: (group: string, listener: (changed: readonly LinkField[]) => void) => () => void;
};
/** 建一张联动表（测试、多窗口、要隔开两套联动时用）。 */
export declare function createLinkHub(initial?: Readonly<Record<string, LinkGroupState>>): LinkHub;
/** 给子树一张联动表；不包也行，用默认的（整个应用一张）。 */
export declare function LinkGroupProvider({ hub, children }: {
  hub: LinkHub;
  children?: ReactNode;
}): import("react").JSX.Element;
/** 当前的联动表（没有 Provider 时是默认的那张）。 */
export declare const useLinkHub: () => LinkHub;
/**
 * 读写一个联动组：返回 [状态, 改]。group 为 null 时不联动，状态只在这个件里（initial 起头）。
 * 联动时组里没设过的字段取 initial（件自己的默认品种、周期）；fields 只订阅这几个字段，别的字段变了不重画。
 */
export declare function useLinkGroup(group: string | null, { fields, initial }?: {
  fields?: readonly LinkField[];
  initial?: LinkGroupState;
}): [LinkGroupState, (patch: Partial<LinkGroupState> | ((current: LinkGroupState) => Partial<LinkGroupState>)) => void];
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
declare const dimensions: readonly ["account", "strategy", "venue", "symbol", "order", "fill", "executionMethod", "sector", "tradeDate"];
declare const fields: readonly ["account", "strategy", "venue", "symbol", "order", "fill", "executionMethod", "sector", "tradeDate", "range", "brush"];
type Dimension = (typeof dimensions)[number];
export type DataSelection = Pick<LinkGroupState, (typeof fields)[number]>;
export type DataPoint = Pick<DataSelection, Dimension> & {
  time?: number | null;
};
/** 声明一次数据列与语义字段的对应关系，可随数据集以 JSON 传递。 */
export type DataFields = Partial<Record<keyof DataPoint, string>>;
/** 组件传同一组名即可联动。列名不一致时指定映射，不猜测 id 是委托号还是成交号。 */
export type DataLinkConfig = string | {
  group: string;
  fields?: DataFields;
};
export declare function dataField(rows: readonly object[], dimension: keyof DataPoint): string | undefined;
/** 一张表只解析一次列名。冲突列不按行猜；数据源可声明异名列，传空字符串关闭该维度。 */
export declare function bindData<T extends object>(rows: readonly T[], schema?: DataFields): {
  columns: Partial<Record<"account" | "executionMethod" | "fill" | "order" | "sector" | "strategy" | "symbol" | "time" | "tradeDate" | "venue", string>>;
  point: (row: T) => DataPoint;
  rows: (selection: DataSelection, except?: readonly (keyof DataSelection)[]) => T[];
};
export declare function dataPoint(row: object, schema?: DataFields): DataPoint;
/** 时间窗左闭右开，数值框选含两端。派生值由投影给出，与普通数据列共用筛选。 */
type Projection<T> = (row: T) => DataPoint & {
  metrics?: object;
};
export declare function linkedRows<T extends object>(rows: readonly T[], selection: DataSelection, source?: DataFields | Projection<T>, except?: readonly (keyof DataSelection)[]): T[];
export declare function nextDataSelection(current: DataSelection, patch: DataSelection): DataSelection;
/** 任意数量的视图只要给同一组名即共享筛选。没有组名时保留本地状态。 */
export declare function useDataLink(group: string | null): {
  state: LinkGroupState;
  select: (patch: DataSelection) => void;
  bind<T extends object>(rows: readonly T[], schema?: DataFields): {
    columns: Partial<Record<"account" | "executionMethod" | "fill" | "order" | "sector" | "strategy" | "symbol" | "time" | "tradeDate" | "venue", string>>;
    point: (row: T) => DataPoint;
    rows: (selection: DataSelection, except?: readonly (keyof DataSelection)[]) => T[];
    visible: (except?: readonly (keyof DataSelection)[]) => T[];
    onSelect: (row: T) => void;
  };
  pick(row: object, schema?: DataFields): void;
  rows<T extends object>(rows: readonly T[], source?: DataFields | Projection<T>, except?: readonly (keyof DataSelection)[]): T[];
  clear(): void;
};
export {};
