// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { GapMode, SeriesValue, Severity, SeverityExt } from "./rating-text.js";
import { ChartStatusProps } from "./chart-status.js";
import { ChartActionsLabels, ChartViewProps } from "./chart-table.js";
import { CSSProperties, ReactNode } from "react";
export type ChartThresholdSpec = {
  kind: 'point';
  key: string;
  value: number;
  /** 右端标的数值文字（调用方按币种位数写）；不给就只有线。 */
  label?: string;
  /** 颜色：走 lib/severity 的状态色；默认 neutral。 */
  tone?: Severity;
} | {
  kind: 'range';
  key: string;
  from: number;
  to: number;
  label?: string;
  tone?: Severity;
};
export type BrushWindow = readonly [start: number, end: number];
export type BrushLabels = {
  /** 窗口左端手柄的读屏名。 */
  start: string;
  /** 窗口右端手柄的读屏名。 */
  end: string;
  /** 窗口整体（平移）的读屏名。 */
  window: string;
};
export type BrushStripProps = {
  /** null 是缺数据（按 gaps 画）。 */
  values: readonly SeriesValue[];
  /** 当前窗口 [起, 止)（受控）。 */
  value?: BrushWindow;
  onValueChange?: (window: BrushWindow) => void;
  /** @deprecated 用 `value`（G5 统一受控值的名字）；下一个版本删。 */
  window?: BrushWindow;
  /** @deprecated 用 `onValueChange`；下一个版本删。 */
  onWindowChange?: (window: BrushWindow) => void;
  formatX: (index: number) => string;
  labels: BrushLabels;
  minSpan?: number;
  height?: number;
  /** 缺数据怎么画（同主图）。 */
  gaps?: GapMode;
  className?: string;
};
/** 只有概览条：SeriesExplorer 这类自己画主图的件用它。 */
export declare function BrushStrip({ values, value, onValueChange, window: legacyWindow, onWindowChange: legacyChange, formatX, labels, minSpan, height, gaps, className }: BrushStripProps): import("react").JSX.Element;
export type BrushChartProps = ChartViewProps & ChartStatusProps & {
  /** 整段序列，从旧到新；主图画窗口里的那段，概览条画全部。null 是缺数据（按 gaps 画）。 */
  values: readonly SeriesValue[];
  /** 整张图的读屏名。 */
  label: string;
  /** 第几个点写成什么（时间轴刻度与读数都用它）；由调用方定格式。 */
  formatX: (index: number) => string;
  formatValue: (value: number) => string;
  labels: BrushLabels;
  /** 受控窗口 [起, 止)；不给就自己管，起点是 defaultValue 或整段。 */
  value?: BrushWindow;
  defaultValue?: BrushWindow;
  onValueChange?: (window: BrushWindow) => void;
  /** @deprecated 用 `value`（G5 统一受控值的名字）；下一个版本删。 */
  window?: BrushWindow;
  /** @deprecated 用 `defaultValue`；下一个版本删。 */
  defaultWindow?: BrushWindow;
  /** @deprecated 用 `onValueChange`；下一个版本删。 */
  onWindowChange?: (window: BrushWindow) => void;
  minSpan?: number;
  /** 主图高（px）；'fill' 填满外框（给外框定高），这时按外框高度三档让位。 */
  height?: number | 'fill';
  /** 概览条高（px）。 */
  brushHeight?: number;
  /** 缺数据（null）怎么画：'break'（默认）、'connect'、`{ maxGap: n }`。 */
  gaps?: GapMode;
  /** 联动组：同组的图共用十字线时刻。要 times。 */
  linkGroup?: string | null;
  /** 每个点的时刻（毫秒，升序，与 values 一样长）；联动要它。 */
  times?: readonly number[];
  className?: string;
};
export declare function BrushChart({ values, label, formatX, formatValue, labels, value: controlledValue, defaultValue, onValueChange, window: legacyWindow, defaultWindow, onWindowChange, minSpan, height, brushHeight, gaps, linkGroup, times, loading, loadingText, emptyText, emptyDescription, error, actionLabels, tableLabel, tableHead, source, onExport, onFullscreen, onCopyImage, className }: BrushChartProps): import("react").JSX.Element;
/** 状态的色：series-1…7 之一（≤ 6 态，挑色距大的几个，如 1、2、4、7）。 */
export type RegimeColor = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type RegimeState = {
  id: string;
  name: string;
  color: RegimeColor;
  /** 有好坏之分的状态（情绪周期的冰点、过热这类）改用状态语气色（--k-status-*），给了就盖掉 color；类别状态不给。 */
  tone?: Severity;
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
export type RegimeBandProps = {
  segments: readonly RegimeSegment[];
  states: readonly RegimeState[];
  /** 时间到 0 到 1 的位置（要跟上面的时间轴对齐时传）；不给就在 segments 的最早与最晚之间线性排。 */
  scale?: (time: number) => number;
  /** 高亮某个状态，别的状态变淡。 */
  activeState?: string | null;
  /** 读屏名（整句）。 */
  label: string;
  /** 每一段的悬停与读屏文字（区间、状态、持续多久……由调用方写）；不给就只写状态名。 */
  describe?: (segment: RegimeSegment, state: RegimeState) => string;
  /** 十字线落在带上的位置（0 到 1）；null 或不给不画。RegimeStrip 按 linkGroup 自己算，单用带时由调用方给。 */
  crossAt?: number | null;
  className?: string;
};
/** Texts of RegimeStrip. */
export type RegimeStripLabels = {
  /** 「当前」的字。给了 current 就要给。 */
  current?: string;
  /** 估算标记的字（有 estimated 的段时写在图例末尾），默认 est.。 */
  estimate?: string;
};
export type RegimeStripProps = RegimeBandProps & ChartStatusProps & {
  /**
   * Link group (lib/link-group): while another chart of the group moves its crosshair, the band draws the line at that time and the legend marks the state it falls in.
   * The time is in the unit of the segments (and of `scale`). 联动组：只跟随；时刻与段同单位。
   */
  linkGroup?: string | null;
  /** 当前所处的状态 id：图例里它后面加 labels.current 的标记。 */
  current?: string;
  labels?: RegimeStripLabels;
  /** @deprecated Use `labels.current`; kept for one version. */
  currentText?: string;
  /** @deprecated Use `labels.estimate`; kept for one version. */
  estimateText?: string;
  /** 给了图例的每项就是按钮：点选某状态（高亮由调用方回传 activeState），再点同一项传 null 取消。 */
  onSelect?: (state: RegimeState | null) => void;
  /** @deprecated Use `onSelect` (gets the state object); kept for one version. */
  onPickState?: (state: string | null) => void;
  /** 图例旁的标题（如 RUN 3d07 · HMM 4 态）。 */
  title?: ReactNode;
};
/** 只画带，不画图例：给时间轴组件叠在自己下面用。 */
export declare function RegimeBand({ segments, states, scale, activeState, label, describe, crossAt, className }: RegimeBandProps): import("react").JSX.Element;
export declare function RegimeStrip({ current, labels, currentText, estimateText, onSelect, onPickState, title, linkGroup, loading, loadingText, emptyText, emptyDescription, error, className, ...band }: RegimeStripProps): import("react").JSX.Element;
type AnnotationEvent = {
  key: string;
  /** 发生的时刻（毫秒）。 */
  time: number;
  /** 有这个且晚于 time：是时段（胶囊），否则是时刻（圆点）。 */
  end?: number;
  /** 轨的键；不给归到「默认轨」。 */
  track?: string;
  /** 文字由调用方写（悬停与读屏用；胶囊里也显示它）。 */
  label: string;
  tone?: Severity;
  /** 分类表的序号（从 0 起）：颜色取 --series-{category+1}，≥ 7 与负数取 --series-other。给了就按分类上色，不用 tone 的状态色。 */
  category?: number;
};
type AnnotationTrackInfo = {
  key: string;
  label: string;
};
export type AnnotationTrackProps = {
  events: readonly AnnotationEvent[];
  /** 横轴的起止时刻（毫秒），与上面那张图的一致。 */
  domain: readonly [number, number];
  /** 轨的次序与名字；不给就按事件里首次出现的次序、名字用键。 */
  tracks?: readonly AnnotationTrackInfo[];
  /** 整个轨道的读屏名。 */
  label: string;
  /** 折叠的轨数写成什么字；默认「+N」。 */
  moreLabel?: (hidden: number) => string;
  /** 展开后收起钮的字；默认「−」。 */
  lessLabel?: string;
  defaultExpanded?: boolean;
  /** 点圆点或胶囊：拿到这个标记里全部事件的键（合并的圆点是几个）。给了才可点。 */
  onSelect?: (keys: readonly string[]) => void;
  className?: string;
};
export type LcdTooltipRow = {
  key: string;
  label: string;
  value: ReactNode;
  /** 标记色块（序列的颜色）；不给就不画。 */
  swatch?: string;
};
export type ChartLegendPosition = 'auto' | 'right' | 'bottom';
export type ChartLegendLabels = {
  /** 这一组开关的读屏名（role=group）。 */
  group: string;
  /** 折叠项的名字，参数是被折的序列条数，如「其他（13）」；不给就不折叠。 */
  other?: (count: number) => string;
  /** 操作提示，如「Alt 加点或长按只看这一项」；给了就挂在每个按钮的读屏描述上。 */
  hint?: string;
};
/** nearest：只给离指针最近的一条；shared：同一时刻的全部序列。 */
export type TooltipMode = 'nearest' | 'shared';
export type EquityCurvePoint = {
  /** 这一点的时刻（毫秒）：横轴按它摆。 */
  time: number;
  equity: number;
  /** 离此前高点的距离，≤ 0。 */
  drawdown: number;
  /** 提示窗第一行（序号与时刻）。 */
  title: string;
  /** 已按币种位数格式化的文字；组件不格式化数值。 */
  equityText: string;
  drawdownText: string;
};
/** 传给 `points` 的点：比 EquityCurvePoint 多允许缺数据。`equity` 为 `null` 是这一刻没数（按 `gaps` 画：默认断开，不画假数据）；`drawdown` 为 `null` 时镜像回撤面在这里断开。EquityCurvePoint 仍然可以直接传。 */
export type EquityCurveInputPoint = Omit<EquityCurvePoint, 'equity' | 'drawdown'> & {
  equity: number | null;
  drawdown: number | null;
};
export type EquityCurveLabels = {
  /** 回撤的名字（图例、提示窗、表头）。 */
  drawdown: string;
  /** 表格视图的列头：时刻。 */
  time: string;
  scale: {
    group: string;
    linear: string;
    log: string;
  };
  brush: BrushLabels;
  actions: ChartActionsLabels;
};
/** 标注轨道（图表契约「标注轨道」）：放在回撤区与横轴之间；domain 由图按窗口给，不用传。 */
type EquityCurveAnnotations = Omit<AnnotationTrackProps, 'domain' | 'className'>;
export type EquityCurveProps = ChartStatusProps & {
  points: readonly EquityCurveInputPoint[];
  /** 标题：一行只写名字，后面跟图例。 */
  title: string;
  /** 口径与读法，放在标题的悬停提示里，不占一行。 */
  hint?: string;
  /** 上区那条线叫什么（图例与提示窗：权益 / 净盈亏）。 */
  name: string;
  /** 基准线：与 points 一一对应的数值；不给就不画。 */
  benchmark?: {
    name: string;
    values: readonly (number | null)[];
  };
  /** 整张图的读屏名。 */
  label: string;
  /** 纵轴刻度与基准读数的写法（按币种位数）。 */
  axis: (value: number) => string;
  /** 横轴刻度：宿主按自己的时区与密度给（整点、整日）；不给就在窗口里均分 5 个，用 formatTime 写。 */
  xTicks?: (start: number, end: number) => readonly {
    time: number;
    label: string;
  }[];
  formatTime: (time: number) => string;
  labels: EquityCurveLabels;
  /** 窗口变了（拖概览条）：给宿主把别的东西（成交表）跟着窗口筛。 */
  onValueChange?: (window: BrushWindow) => void;
  /** @deprecated 用 `onValueChange`（G5 统一回调名）；下一个版本删。 */
  onWindowChange?: (window: BrushWindow) => void;
  onExport?: () => void;
  onFullscreen?: () => void;
  /** Copy-image handler (camera button; also give labels.actions.copyImage); receives this chart's figure for copyImage. 参数交给 copyImage。 */
  onCopyImage?: (chart: HTMLElement) => void;
  /** 来源与口径行（读自哪里、几点的数）。 */
  source?: string;
  /** 缺数据（`null`）怎么画：'break' 断开（默认）、'connect' 连过去、`{ maxGap: n }` 缺口不超过 n 个点才连。权益线、基准线与回撤面都按它。 */
  gaps?: GapMode;
  /** 阈值线与阈值带（图表契约「阈值」）：点阈值是虚线、悬停变实线、右端标 label；区间阈值是纹理带。在纵轴范围之外的只在上沿或下沿留记号，不撑大纵轴。 */
  thresholds?: readonly ChartThresholdSpec[];
  /** 联动组（lib/link-group）：同组的图共用十字线时刻，指针在一张上走，另一张同一时刻画线；null 或不给是不联动。 */
  linkGroup?: string | null;
  /** 共用图例（图表契约「图例」）：给了文字就把头上的静态图例换成开关（点一项隐去基准或回撤，Alt 加点只看这一项，至少留一项）。 */
  legend?: ChartLegendLabels;
  /** 图例放哪：auto（默认）够宽放右侧、窄了在下方。 */
  legendPosition?: ChartLegendPosition;
  /** 提示窗的行：shared（默认）权益、基准、回撤都写；nearest 只写权益线与基准线里离指针近的那条。 */
  tooltipMode?: TooltipMode;
  /** 上区（权益）的高度（px），默认 128；'fill' 是填满外框（给外框定高），这时按外框高度三档让位。 */
  height?: number | 'fill';
  /** 事件轨道：放在回撤区与横轴之间（图表契约「标注轨道」）。矮档不画。 */
  annotations?: EquityCurveAnnotations;
  className?: string;
};
export declare function EquityCurve({ points, title, hint, name, benchmark, label, axis, xTicks, formatTime, labels, onValueChange, onWindowChange, onExport, onFullscreen, onCopyImage, source, gaps, thresholds, linkGroup, legend: legendLabels, legendPosition, tooltipMode, height, annotations, loading, loadingText, emptyText, emptyDescription, error, className }: EquityCurveProps): import("react").JSX.Element | null;
/** @deprecated Use `SeverityExt` from the severity helpers; kept for one version. */
export type MeterTone = 'accent' | 'ok' | 'warn' | 'danger' | 'off' | 'neutral';
export type MeterDisplay = 'bar' | 'sync' | 'gauge';
export type MeterProps = {
  /** 名字（左上，ink-300）。 */
  label: ReactNode;
  value: number;
  /**
   * 满量程；给了 warnAt / hardAt 时默认取已用与两条线里最大的（越限的部分看得见）。
   * @default 100
   */
  max?: number;
  /** 右边的数怎么写；不给就是四舍五入的百分数。 */
  valueText?: string;
  /** accent 进行中（橙）、ok 健康（绿）、warn 受限或越界（琥珀）、danger 弱势（红）、neutral 中性（有数、不表态，中性墨色）、off 停用。默认 accent。 */
  tone?: SeverityExt;
  /** 形态，默认 bar。 */
  display?: MeterDisplay;
  /** 刻度（跟 value 同一个单位）：bar 与 sync 画一根琥珀竖线，gauge 不用。sync 里它是评估点。 */
  mark?: number;
  /** 读屏用：刻度那根线是什么（如「评估点」「上限」）；有 mark 时要给。 */
  markLabel?: string;
  /** 预警线（软限，跟 value 同一个单位）：bar 与 sync 画一根半透明琥珀细线，gauge 不用；读数达到它 tone 换成 warn。 */
  warnAt?: number;
  /** 硬限（跟 value 同一个单位）：一根 2px 红线，gauge 不用；读数达到它 tone 换成 danger。 */
  hardAt?: number;
  /** 读屏用：两条线的说法，数与单位由调用方写（如「预警线 80%」「硬限 100%」），接在读数后面；有线时要给。 */
  limitLabels?: {
    warn?: string;
    hard?: string;
  };
  className?: string;
};
export declare function Meter({ label, value, max: maxProp, valueText, tone, display, mark, markLabel, warnAt, hardAt, limitLabels, className }: MeterProps): import("react").JSX.Element;
/** 零轴居中的两个量：Market Pressure 与 Price Change，−100…+100。 */
export type FlowSignedGauge = {
  kind: 'pressure' | 'priceChange';
  id: string;
  /** 点阵小标题（含周期，如 MARKET PRESSURE · 1m）。 */
  title: string;
  /** −100 到 +100；窗口不足传 null（显示 N/A，条不画）。 */
  value: number | null;
  /** 已格式化的数（如 +62、−18）。 */
  valueText: string;
  /** 一行说明（口径、窗口）。 */
  note?: ReactNode;
  /** 无逐笔方向、数是估出来的：灰显并标估算。 */
  estimated?: boolean;
};
/** 前 N 档挂单：从最优价往外，每档的量。 */
export type FlowDomGauge = {
  kind: 'dom';
  id: string;
  title: string;
  /** 买盘各档的量；两边都空就是 N/A。 */
  bids: readonly number[];
  asks: readonly number[];
  /** 读屏用的整句（如「买盘 71%，卖盘 29%」）：柱子本身对读屏是空的。 */
  summary: string;
  note?: ReactNode;
};
export type FlowCellState = 'off' | 'on' | 'ok' | 'warn';
/** 多周期 Delta 与价格背离：每行一个周期，一行若干格 LED；cells 为 null 是 N/A（数据不足）。 */
export type FlowDivergenceGauge = {
  kind: 'divergence';
  id: string;
  title: string;
  rows: readonly {
    /** 周期（5s、1m……）。 */
    window: string;
    cells: readonly FlowCellState[] | null;
    /** 读屏与悬停用的整句（这一行各格是什么意思，由调用方写）。 */
    summary: string;
  }[];
  note?: ReactNode;
};
export type FlowGaugeData = FlowSignedGauge | FlowDomGauge | FlowDivergenceGauge;
/** Texts of FlowGauges. */
export type FlowGaugesLabels = {
  /** 没有数的位置写什么，默认 N/A。 */
  na?: string;
  /** 估算标记的字，默认 est.。 */
  estimate?: string;
};
export type FlowGaugesProps = ChartStatusProps & {
  gauges: readonly FlowGaugeData[];
  /** 整行的读屏名。 */
  label: string;
  labels?: FlowGaugesLabels;
  /** @deprecated Use `labels.na`; kept for one version. */
  naText?: string;
  /** @deprecated Use `labels.estimate`; kept for one version. */
  estimateText?: string;
  className?: string;
};
export declare function FlowGauges({ gauges, label, labels, naText, estimateText, loading, loadingText, emptyText, emptyDescription, error, className }: FlowGaugesProps): import("react").JSX.Element;
/** pass 满足；warn 接近（不阻止，但提交前要列出）；blocked 未过；unknown 未返回；timeout 超时；stale 已失效要重检；pending 评估中。 */
export type ConsensusState = 'pass' | 'warn' | 'blocked' | 'unknown' | 'timeout' | 'stale' | 'pending';
/** 一方的标识：id（旧名 key 留一个版本）。 */
type ConsensusPartyId = {
  id: string; /** @deprecated Use `id`; kept for one version. */
  key?: string;
} | {
  key: string;
  id?: string;
};
export type ConsensusParty = ConsensusPartyId & {
  /** 点阵小标题（如 GATEWAY）。 */
  label: string;
  state: ConsensusState;
  /** 一句话（≤ 10 字为宜：可用 ✓ 整手 ✓ / 集中度 58 / 60）。 */
  message: string;
  /** 点开才看的详情（限额值、规则 id、预检原因）；有就整格是按钮。 */
  detail?: ReactNode;
};
/** ok 可提交；warn 可提交但确认框要列出警告；blocked 不可提交。 */
export type ConsensusVerdict = 'ok' | 'warn' | 'blocked';
export type ConsensusBlockProps = {
  /** 整块的读屏名。 */
  label: string;
  /** 要提交的是什么（如「下单 · 账户 A · 买 300750 × 2,000」），画在块的最上面。 */
  subject?: ReactNode;
  /** @deprecated Use `subject`; kept for one version. */
  intent?: ReactNode;
  parties: readonly ConsensusParty[];
  verdict: ConsensusVerdict;
  /** 结论的字（如「可提交」「不可提交」）。 */
  verdictText: string;
  /** 结论行左边的计数那句（如「2 通过 · 1 接近」），用 countConsensus 的结果拼。 */
  summary?: ReactNode;
  /** 参数 hash；还没就绪传 null，显示「—」。 */
  hash?: string | null;
  /** 点 hash（复制）；给了 hash 才是按钮。 */
  onHashClick?: () => void;
  /** 各状态的字，缺省是英文。 */
  stateLabels?: Partial<Record<ConsensusState, string>>;
  className?: string;
};
/** 各状态的个数：pass、warn（接近）、blocked（未过）、open（未返回、超时、失效、评估中，都不是「过」）。纯函数。 */
export declare function countConsensus(parties: readonly ConsensusParty[]): {
  pass: number;
  warn: number;
  blocked: number;
  open: number;
};
export declare function ConsensusBlock({ label, subject, intent, parties, verdict, verdictText, summary, hash, onHashClick, stateLabels, className }: ConsensusBlockProps): import("react").JSX.Element;
export {};
