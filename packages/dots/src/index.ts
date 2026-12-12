// SPDX-License-Identifier: MIT
// @katana-ui/dots：点阵动效引擎。核心不依赖框架；React 的 DotField 在 @katana-ui/dots/react。
export {
  buildLattice,
  definePattern,
  hash01,
  patternColors,
  morphOrder,
  DARK_PATTERN,
  DOT_MORPHS,
  patternStill,
  resampleSeries,
  stringHash,
  sampleField,
  DOT_FIELD_PRESETS,
  DOT_FIELD_PRESET_NAMES,
  DOT_LAYOUTS,
  DOT_PATTERNS,
  DOT_PATTERN_CATEGORY,
  DOT_PATTERN_NAMES,
  DOT_PITCH,
  DOT_SHAPES,
  DOT_SIZE,
  DOT_TONE_COLOR,
  type DotCell,
  type DotFieldConfig,
  type DotFieldPreset,
  type DotLattice,
  type DotLayout,
  type DotPattern,
  type DotPatternCategory,
  type DotShape,
  type DotMorph,
  type DotStatus,
  type DotStatusItem,
  type DotTone,
  type FieldInput,
  type PatternDef,
  type PatternRuntime,
  type PatternSource,
} from './model.ts'
export { createDotField, type DotFieldController, type DotFieldOptions } from './controller.ts'
export { paintLattice, drawDot, towardWhite, type DotLook } from './paint.ts'
export {
  subscribeFrame,
  activeFieldCount,
  configureDots,
  dotsMotion,
  DEFAULT_DOTS_MOTION,
  type FrameFn,
  type FrameSource,
  type DotsConfig,
  type DotsMotion,
} from './clock.ts'
export { fromPresetJson, toPresetJson, type DotPreset } from './preset.ts'
export { textToGrid, FONT_COLUMNS, FONT_ROWS } from './font.ts'
export { imageToGrid, pixelsToGray, ditherGrid, type ImageToGridOptions } from './image.ts'
export { DOT_LOOKS, DOT_LOOK_NAMES, type DotLookName, type DotLookSpec } from './looks.ts'
export { DOT_AGENT_STATES, DOT_AGENT_STATUSES, type DotAgentSpec, type DotAgentStatus } from './agent.ts'
