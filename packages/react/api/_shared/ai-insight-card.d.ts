// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { SeverityExt } from "./severity.js";
import { ChartValueText, ChartViewProps, DataPoint } from "./data-link.js";
import { ChartStatusProps } from "./rating-text.js";
import "./columns.js";
import { ReactNode } from "react";
/** One saved view: key identifies it (and is the value of the switcher), label is its name. */
export type ViewOption = {
  key: string;
  label: string;
};
/** Texts of ViewSwitcher (the package ships no text). */
export type ViewSwitcherLabels = {
  /** Accessible name of the dropdown trigger. 整个下拉的读屏名。 */
  trigger: string;
  /** Text of the "Save as…" item; shown only together with onSave. 「另存为」的字。 */
  save?: string;
};
export type ViewSwitcherProps = {
  views: readonly ViewOption[];
  /** Key of the current view. */
  value: string;
  /** Called with the chosen view's key. */
  onValueChange: (key: string) => void;
  /** 给了，列表底部多一项「另存为」（文字用 labels.save）。 */
  onSave?: () => void;
  labels: ViewSwitcherLabels;
  /** 触发器里放什么；不给就写当前视图的名。 */
  children?: ReactNode;
  className?: string;
};
/** Saved-view dropdown in a title position: lists the saved views, optionally "Save as…" at the bottom. */
export declare function ViewSwitcher({ views, value, onValueChange, onSave, labels, children, className }: ViewSwitcherProps): import("react").JSX.Element;
export type LedState = 'off' | 'on' | 'ok' | 'warn' | 'danger';
/** 联动组：同组的面板跟着同一个品种走。组的颜色在组件卡里（theme/led.css 的 link-a…d），所以组名定义在这里。 */
export type LinkGroup = 'A' | 'B' | 'C' | 'D';
export declare const LINK_GROUPS: readonly LinkGroup[];
export declare function Led({ tone, state, group, hollow, bare, small, label }: {
  /**
   * Tone of the light: neutral and off are unlit, accent glows in the accent color, ok, warn and danger in the status colors. Defaults to off.
   * 语气（Severity 加 off / accent）：neutral、off 熄灭，accent 亮强调色（进行中、在线），ok、warn、danger 是状态色。
   */
  tone?: SeverityExt;
  /**
   * Old name kept for one release.
   * @deprecated Use tone: off, on (accent), ok, warn, danger.
   */
  state?: LedState;
  /** Link group: panels in the same group follow the same symbol; the group color overrides state. */
  group?: LinkGroup | null;
  /** Hollow: transparent fill with a 1px border, no glow. */
  hollow?: boolean;
  /**
   * Set when no text next to the light names the state: the off state draws a 3:1 ring instead of a barely visible dark dot.
   * 旁边没有写出状态的文字：熄灭态画一圈 3:1 的环，不靠近乎看不见的暗点单独表示（WCAG 1.4.11，#477）。
   */
  bare?: boolean;
  /**
   * A 6px light for inline pieces such as pills.
   * 6px 的小灯：药丸这样的行内小件里用（来源角标，#1069）。
   */
  small?: boolean;
  /** Accessible name (required). */
  label: string;
}): import("react").JSX.Element;
/** 一个品种在运行表里的状态：运行 / 暂停 / 停新开 / 断流。 */
export type RunStatus = 'running' | 'paused' | 'noNewEntries' | 'disconnected';
/** 运行表的一行：一个品种。数值都是原始数，怎么写成文字由调用方的 format 定。 */
export type PortfolioRunRow = {
  /** 稳定 id（常是品种代码加策略实例）。 */
  id: string;
  /** 品种代码，演示与读屏用；按钮的回调把整行交回来，调用方据此找品种。 */
  symbol: string;
  /** 持仓数量，带符号：正多负空，0 空仓。 */
  position: number;
  /** 浮动盈亏。 */
  unrealizedPnl: number;
  /** 已实现盈亏。 */
  realizedPnl: number;
  /** 占用风险资金。 */
  riskAmount: number;
  /** 对组合权益的贡献（浮动加已实现，口径由调用方定）。 */
  equityContribution: number;
  status: RunStatus;
};
/** 组合汇总：每项给 null 表示还没有数据，写「—」。 */
export type PortfolioRunSummary = {
  equity: number | null;
  availableFunds: number | null;
  buyingPower: number | null;
  /** 当前回撤，小数，≤ 0（-0.034 是回撤 3.4%）。 */
  drawdown: number | null;
};
/** 数字怎么写成文字：件里没有语言与币种，调用方给。 */
export type PortfolioRunFormat = {
  /** 金额（权益、盈亏、风险资金）；盈亏带不带正号由它定。 */
  amount: (value: number) => string;
  /** 持仓数量，带符号的原始数，正多负空。 */
  quantity: (value: number) => string;
  /** 比例，小数（-0.034）。 */
  percent: (value: number) => string;
};
export type PortfolioRunLabels = {
  /** 整张表的读屏名。 */
  grid: string;
  /** 汇总一行的读屏名。 */
  summary: string;
  equity: string;
  availableFunds: string;
  buyingPower: string;
  drawdown: string;
  columns: {
    symbol: string;
    position: string;
    unrealizedPnl: string;
    realizedPnl: string;
    riskAmount: string;
    equityContribution: string;
    status: string;
    actions: string;
  };
  /** 四个状态各一个词。 */
  status: Readonly<Record<RunStatus, string>>;
  pause: string;
  resume: string;
  closePosition: string;
  /** 行内按钮的读屏名（要带上品种，读屏才分得清是哪一行）；省略时是「按钮文字 品种」。 */
  actionLabel?: (action: 'pause' | 'resume' | 'close', symbol: string) => string;
  /** 没有任何行时写什么。 */
  empty?: string;
};
export type PortfolioRunGridProps = {
  /**
   * One row per symbol.
   * 每个品种一行。
   */
  rows: readonly PortfolioRunRow[];
  /**
   * Portfolio totals shown above the table; a null item shows a dash.
   * 顶上的组合汇总。
   */
  summary: PortfolioRunSummary;
  /**
   * How numbers are written as text (amount, quantity, percent).
   * 数字写成文字的方式，由调用方给。
   */
  format: PortfolioRunFormat;
  /**
   * All text; the package has no language of its own.
   * 全部文字；包里没有语言。
   */
  labels: PortfolioRunLabels;
  /**
   * Called with the clicked row when its Pause button is clicked; without it the button is disabled.
   * 点「暂停」：收到被点的那一行。没给就没有可点的暂停。
   */
  onPause?: (row: PortfolioRunRow) => void;
  /**
   * Called with the clicked row when its Resume button is clicked.
   * 点「恢复」：收到被点的那一行。
   */
  onResume?: (row: PortfolioRunRow) => void;
  /**
   * Called with the clicked row when its Close button is clicked; confirming the close is the caller's job.
   * 点「平掉」：收到被点的那一行；平仓的确认由调用方做。
   */
  onClose?: (row: PortfolioRunRow) => void;
  /** Extra class name on the root. */
  className?: string;
};
export declare function PortfolioRunGrid({ rows, summary, format, labels, onPause, onResume, onClose, className }: PortfolioRunGridProps): import("react").JSX.Element;
export type ReplayTransportLabels = {
  /** 整条的读屏名。 */
  group: string;
  play: string;
  pause: string;
  /** 逐根：前进一根 K 线。 */
  step: string;
  /** 倍速组的读屏名。 */
  speed: string;
  /** 进度条的名字（写在条里，也是读屏名）。 */
  progress: string;
  /** 时刻读数的小标。 */
  time: string;
  /** 「跳到时刻」输入框的读屏名。 */
  jumpTo: string;
  /** 「跳到时刻」按钮。 */
  jump: string;
  /** 时刻读不出时的提示（也进读屏）。 */
  invalidTime: string;
  /** 「跳过 tick」输入框的读屏名。 */
  skipTicks: string;
  /** 「跳过 tick」按钮。 */
  skip: string;
  /** 多图共用一个时钟时的整句，如「同步中 · 3 个面板」。 */
  synced: (panels: number) => string;
};
export type ReplayTransportProps = {
  /**
   * Current replay time as a millisecond timestamp, supplied by the caller's clock.
   * 当前回放时刻（毫秒时间戳）；由调用方的时钟给。
   */
  time: number;
  /**
   * Start of the replay range as a millisecond timestamp (left end of the progress bar).
   * 回放区间的起点（毫秒时间戳），进度条左端。
   */
  start: number;
  /**
   * End of the replay range as a millisecond timestamp (right end of the progress bar).
   * 回放区间的终点（毫秒时间戳），进度条右端。
   */
  end: number;
  /**
   * Whether the replay clock is running; the main button shows Pause while it is.
   * 回放是否在走；在走时主按钮写「暂停」。
   */
  playing: boolean;
  /**
   * Current speed multiplier.
   * 当前倍速。
   */
  speed: number;
  /**
   * Speed multipliers to offer, in the order shown; the caller decides them, nothing is hard-coded.
   * 可选的倍速，由调用方传，件不写死（引擎支持几档是引擎的事）。
   */
  speeds: readonly number[];
  /**
   * Called when Play is clicked.
   * 点播放。
   */
  onPlay: () => void;
  /**
   * Called when Pause is clicked.
   * 点暂停。
   */
  onPause: () => void;
  /**
   * Called when Step is clicked: advance by one bar.
   * 逐根前进。
   */
  onStep: () => void;
  /**
   * Called with the chosen multiplier when a speed is picked.
   * 选了一档倍速。
   */
  onSpeedChange: (speed: number) => void;
  /**
   * Called with the target time in ms when the bar is dragged, moved by keyboard, or a time is jumped to; fires continuously while dragging, so throttle if needed.
   * 拖进度条、键盘移进度条、或「跳到时刻」：给出目标时刻（毫秒）。拖动时会连续触发，调用方按需节流。
   */
  onSeek: (time: number) => void;
  /**
   * Called with N when Skip is clicked: jump forward by N ticks.
   * 点「跳过」：往前跳 N 个 tick。
   */
  onSkipTicks: (ticks: number) => void;
  /**
   * Initial value of the skip-ticks input; defaults to 100.
   * 「跳过」输入框的初始值。
   */
  defaultSkipTicks?: number;
  /**
   * Number of chart panels sharing this clock; the synced hint shows only when it is greater than 1.
   * 共用这个时钟的图表面板数；大于 1 才显示「同步中」。
   */
  syncedPanels?: number;
  /**
   * Writes a time as text; defaults to UTC `YYYY-MM-DD HH:MM:SS`.
   * 时刻写成文字；省略是 UTC 的 `YYYY-MM-DD HH:MM:SS`。
   */
  formatTime?: (time: number) => string | null;
  /**
   * Reads the jump-to-time input into milliseconds, null when unreadable; defaults to `YYYY-MM-DD[ HH:MM[:SS]]` in UTC.
   * 「跳到时刻」输入读成毫秒；读不出返回 null；省略时认 `YYYY-MM-DD[ HH:MM[:SS]]`，按 UTC。
   */
  parseTime?: (text: string) => number | null;
  /**
   * Writes a speed multiplier as text; defaults to `2×`.
   * 倍速写成文字，省略是「2×」。
   */
  formatSpeed?: (speed: number) => string;
  /**
   * All text; the package has no language of its own.
   * 全部文字；包里没有语言。
   */
  labels: ReplayTransportLabels;
  /**
   * Disable every control and the key shortcuts.
   * 整条禁用，键位也不响应。
   */
  disabled?: boolean;
  /** Extra class name on the root. */
  className?: string;
};
export declare function ReplayTransport({ time, start, end, playing, speed, speeds, onPlay, onPause, onStep, onSpeedChange, onSeek, onSkipTicks, defaultSkipTicks, syncedPanels, formatTime, parseTime, formatSpeed, labels, disabled, className }: ReplayTransportProps): import("react").JSX.Element;
export type RunMode = 'paper' | 'replay' | 'forward' | 'live';
export type RunModeBadgeProps = {
  /**
   * Which mode to show: paper, replay, forward or live.
   * 现在是哪种模式。
   */
  mode: RunMode;
  /**
   * One word per mode, written by the caller (for example Paper, Replay, Forward, Live).
   * 四种模式各一个词，如「模拟」「回放」「前向测试」「实盘」。
   */
  labels: Readonly<Record<RunMode, string>>;
  /**
   * A short extra text after the word, such as the replay date.
   * 牌上词后面的一小段补充（如回放日期），可省。
   */
  detail?: string;
  /** Extra class name on the root. */
  className?: string;
};
export declare function RunModeBadge({ mode, labels, detail, className }: RunModeBadgeProps): import("react").JSX.Element;
export type UptimeStatus = 'up' | 'degraded' | 'down' | 'none';
export type UptimeCell = {
  id: string;
  status: UptimeStatus;
  /** 整句，读屏与悬停读数都用它（日期 / 小时、状态、断流次数由调用方按界面语言写）。 */
  label: string;
  /** 时长（毫秒）。同一条中只要有格子提供时长，可用率和宽度就按时长计算。缺失、非正数或非有限时长不计。 */
  durationMs?: number;
  /** 可选择的时间段是否已选中。 */
  selected?: boolean;
};
/** 可用（up）占有数据的时长或格数的比例（0 到 1）；degraded 与 down 都不算可用，不另给权重；没有数据的格（none）不进分母；全是 none 返回 null。 */
export declare function uptimeShare(cells: readonly UptimeCell[]): number | null;
export type UptimeBarsProps = ChartViewProps & ChartStatusProps & {
  /** 从旧到新，一格一项。 */
  cells: readonly UptimeCell[];
  /** 这一条的读屏名（整句），如「行情源 A 近 30 天」。 */
  label: string;
  /** 没有悬停也没有聚焦时读数行写什么（常是可用率）。 */
  idle?: ReactNode;
  /** 四种状态各一个词（灯加词，状态永不单靠颜色，precision-instrument §2.2、§2.5）；给了就在条上面画一行「灯 词 格数」。 */
  statusLabels?: Readonly<Record<UptimeStatus, string>>;
  /** 条上面一行右边的可用率读数（LCD 数字，口径由调用方写好，如「99.1 %」）。 */
  availability?: ChartValueText;
  /** 条两端的时间（ISO 次序，precision-instrument §2.2），如 ['2026-10-16', '2026-11-14']。 */
  range?: readonly [string, string];
  /** 点一格（给了才可点，格子上 cursor 变手形）。 */
  onSelect?: (cell: UptimeCell) => void;
  className?: string;
};
export declare function UptimeBars({ cells, label, statusLabels, availability, actionLabels, tableLabel, tableHead, onExport, onFullscreen, onCopyImage, source, range, idle, onSelect, loading, loadingText, emptyText, emptyDescription, error, className }: UptimeBarsProps): import("react").JSX.Element;
export type InsightMetric = {
  /** Include the account, period, filters and data revision. A change invalidates a pending answer. */
  id: string;
  label: string;
  period?: string;
  value: string;
  comparison?: {
    label: string;
    value: string;
    tone?: 'good' | 'bad' | 'neutral';
  };
  series: string;
  reference?: string;
  points: readonly {
    link?: DataPoint;
    label: string;
    value: number | null;
    reference?: number | null;
  }[];
  format?: (value: number) => string;
};
export type InsightDriver = {
  link?: DataPoint;
  id: string;
  label: string;
  value: string;
  amount: number;
  point?: number;
};
export type MetricInsight = {
  summary: string;
  drivers: readonly InsightDriver[];
  source?: string;
};
export type AiInsightCardProps = {
  /** Current metric with a stable data revision and optional comparison series. */
  metric: InsightMetric;
  /** Localized action, progress, error and empty labels. */
  labels: {
    explain: string;
    stop: string;
    retry: string;
    error: string;
    loading: string;
    empty: string;
  };
  /** Initial summary and ranked contributions for this revision. */
  insight?: MetricInsight;
  /** Generate an explanation for the selected metric. Observe the abort signal on stop or data change. */
  explain?: (request: {
    metric: InsightMetric;
    followUp?: string;
    signal: AbortSignal;
  }) => Promise<MetricInsight> | MetricInsight | AsyncIterable<MetricInsight>;
  /** Additional questions passed to the explanation provider by id. */
  followUps?: readonly {
    id: string;
    label: string;
  }[];
  /** Open the record behind a ranked contribution. */
  onSelect?: (driver: InsightDriver) => void;
  /** Select a non-empty point by its position in the series. */
  onPoint?: (index: number) => void;
  /** Additional class for the root element. */
  className?: string;
};
export declare function AiInsightCard(props: AiInsightCardProps): import("react").JSX.Element;
