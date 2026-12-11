// SPDX-License-Identifier: MIT
// 实验出口（@katana-ui/react/labs）：还在试的能力，接口随时会改，不承诺兼容；默认都是关着的。
export type { Better, ChartSemantics, MeasureKind, Sentiment } from '../lib/chart/adaptive/semantics.ts'
export { sentimentOf } from '../lib/chart/adaptive/semantics.ts'
export {
  collectFacts,
  DENSITIES,
  DENSITY_LIMIT,
  explain,
  EXPLAIN_LEVELS,
  headlineOf,
  type Density,
  type ExplainLevel,
  type Explanation,
  type Fact,
  type Headline,
} from '../lib/chart/adaptive/explain-model.ts'
export {
  constrain,
  DECAY,
  DEFAULT_DENSITY,
  DEFAULT_LEVEL,
  emptyPreference,
  learn,
  learned,
  type Preference,
  type Signal,
} from '../lib/chart/adaptive/learner.ts'
export {
  ADAPTIVE_STORE_VERSION,
  adaptiveStoreKey,
  useAdaptiveExplain,
  type AdaptiveExplain,
  type AdaptiveExplainOptions,
} from '../lib/chart/adaptive/use-adaptive-explain.ts'
// 设计师交付的矢量动画（#409）：dotLottie 播放件，由动效驱动层的时钟推；运行时选型待定（#405），所以在实验出口。
export { LottieAnimation, type LottieAnimationProps } from '../motion/media/lottie-animation.tsx'
export { setLottieWasmUrl } from '../lib/motion-driver/lottie.ts'
