// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { ChartTierParts } from "./_shared/use-chart-tier.js";
import { StorageLike } from "./_shared/use-persisted-state.js";
/** 量的种类：水平（净值、价格）、变化（涨跌、盈亏）、比率（占比、胜率）、计数（家数、笔数）。 */
type MeasureKind = 'level' | 'change' | 'ratio' | 'count';
/** 越高越好、越低越好，还是没有好坏（价格本身）。 */
type Better = 'higher' | 'lower' | 'neutral';
type ChartSemantics = {
  /** 图的类别键：同一类图共用一份本地学习（'equity-curve'、'limit-ladder' 这类）。 */
  kind: string;
  measure: MeasureKind;
  better?: Better;
  /** 基准线（零轴、成本价、昨收）：越过它算一个事实。 */
  baseline?: number;
  /** 正常区间：落在外面算一个事实。 */
  normal?: {
    from: number;
    to: number;
  };
};
/** 一个数在这份语义下是好、坏还是中性。 */
export declare function sentimentOf(semantics: ChartSemantics, delta: number): Sentiment;
type Sentiment = 'good' | 'bad' | 'neutral';
type ExplainLevel = 0 | 1 | 2 | 3;
export declare const EXPLAIN_LEVELS: readonly ExplainLevel[];
type Density = 'low' | 'medium' | 'high';
export declare const DENSITIES: readonly Density[];
/** 每档密度最多画几个直接标注。low 只留最新值；high 的 6 是标注轨道 3 条轨各两个的量级。 */
export declare const DENSITY_LIMIT: Record<Density, number>;
type Fact = {
  type: 'latest';
  index: number;
  value: number;
  sentiment: Sentiment;
} | {
  type: 'extreme';
  which: 'max' | 'min';
  index: number;
  value: number;
  sentiment: Sentiment;
} | {
  type: 'cross';
  direction: 'up' | 'down';
  index: number;
  value: number;
  sentiment: Sentiment;
} | {
  type: 'outside';
  side: 'above' | 'below';
  index: number;
  value: number;
  run: number;
  sentiment: Sentiment;
};
/** 一句结论：从第一个有效点到最后一个有效点变了多少。 */
type Headline = {
  from: number;
  to: number;
  fromIndex: number;
  toIndex: number;
  delta: number;
  sentiment: Sentiment;
};
type Explanation = {
  level: ExplainLevel;
  annotations: readonly Fact[];
  headline: Headline | null;
  /** 层级 3：调用方画口径说明。 */
  method: boolean;
};
/** 全部候选事实，按重要性排好（越前越先画）。 */
export declare function collectFacts(semantics: ChartSemantics, values: readonly (number | null)[]): Fact[];
export declare function headlineOf(semantics: ChartSemantics, values: readonly (number | null)[]): Headline | null;
export declare function explain(semantics: ChartSemantics, values: readonly (number | null)[], level: ExplainLevel, density: Density): Explanation;
/** 每次反馈先把旧计数乘这个数：大约 35 次反馈后旧的一次只剩一半，近来的习惯说了算。 */
export declare const DECAY = 0.98;
/** 默认档：只有直接标注、中等密度（同图表契约 full 档的默认样子）。 */
export declare const DEFAULT_LEVEL: ExplainLevel;
export declare const DEFAULT_DENSITY: Density;
type Preference = {
  level: number[];
  density: number[];
  n: number;
};
export declare const emptyPreference: () => Preference;
/**
 * 用户的反馈：
 * - setLevel：自己把解释展开或收起到某一层（最强的信号）；
 * - dismiss：关掉一个标注（嫌多，往低一档推）；
 * - more：要更多标注（往高一档推）；
 * - keep：钉住或在标注上停留够久（认可现在这档，加半分）。
 */
type Signal = {
  type: 'setLevel';
  level: ExplainLevel;
} | {
  type: 'dismiss';
} | {
  type: 'more';
} | {
  type: 'keep';
};
/** 记一次反馈。current 是这次反馈发生时用户看到的档。 */
export declare function learn(pref: Preference, signal: Signal, current: {
  level: ExplainLevel;
  density: Density;
}): Preference;
/** 学到的档（还没压硬约束）。 */
export declare function learned(pref: Preference): {
  level: ExplainLevel;
  density: Density;
};
/** 压上硬约束：这一档不画标注就是 0 层。 */
export declare function constrain(choice: {
  level: ExplainLevel;
  density: Density;
}, parts: ChartTierParts): {
  level: ExplainLevel;
  density: Density;
};
/** 存档版本：偏好的形状变了就加一，旧的当没学过。 */
export declare const ADAPTIVE_STORE_VERSION = 1;
export declare const adaptiveStoreKey: (kind: string) => string;
type AdaptiveExplainOptions = {
  semantics: ChartSemantics;
  values: readonly (number | null)[];
  /** 这一档画哪几样（useChartTier 给的）。 */
  parts: ChartTierParts;
  /** 实验开关；关着时永远是默认档，反馈不记。 */
  enabled?: boolean;
  storage?: StorageLike;
};
type AdaptiveExplain = {
  explanation: Explanation;
  /** 压了硬约束、实际在画的档。 */
  level: ExplainLevel;
  density: Density;
  record: (signal: Signal) => void;
  /** 清掉这类图学到的东西。 */
  reset: () => void;
  /** 记过几次反馈（给设置页显示）。 */
  samples: number;
};
export declare function useAdaptiveExplain({ semantics, values, parts, enabled, storage }: AdaptiveExplainOptions): AdaptiveExplain;
type LottieAnimationProps = {
  /** The Lottie JSON (object or string) or dotLottie bytes to play. */
  data: Record<string, unknown> | string | ArrayBuffer;
  /** Accessible name of the animation; without it the canvas is hidden from assistive technology. */
  label?: string;
  /** Whether to start over when it reaches the end; otherwise it rests on the last frame. */
  loop?: boolean;
  /** Extra class names for the canvas; give it a size, the animation fits inside. */
  className?: string;
};
/** Plays a designer-made vector animation on a canvas, driven by the shared motion clock. */
export declare function LottieAnimation({ data, label, loop, className }: LottieAnimationProps): import("react").JSX.Element;
/** 设 dotLottie 播放器 wasm 的地址；要在第一个播放器建好之前调。 */
export declare const setLottieWasmUrl: (url: string) => void;
export type { AdaptiveExplain, AdaptiveExplainOptions, Better, ChartSemantics, Density, ExplainLevel, Explanation, Fact, Headline, LottieAnimationProps, MeasureKind, Preference, Sentiment, Signal };
