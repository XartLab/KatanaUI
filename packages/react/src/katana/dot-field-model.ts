// SPDX-License-Identifier: MIT
// 点阵场的引擎在 @katana-ui/dots（2026-12-04 拆成单独的包）；这里转出组件库用得到的部分。
import { createDotField as baseCreateDotField } from '@katana-ui/dots'
import { wireDots } from './dots-wiring.ts'

/** 在一块 canvas 上起一个点阵场（经组件库调时接上动效驱动层的统一时钟）。 */
export const createDotField: typeof baseCreateDotField = (canvas, options) => {
  wireDots()
  return baseCreateDotField(canvas, options)
}
export {
  buildLattice,
  hash01,
  definePattern,
  ditherGrid,
  imageToGrid,
  pixelsToGray,
  resampleSeries,
  fromPresetJson,
  sampleField,
  toPresetJson,
  DOT_FIELD_PRESETS,
  DOT_FIELD_PRESET_NAMES,
  DOT_AGENT_STATES,
  DOT_AGENT_STATUSES,
  DOT_LAYOUTS,
  DOT_MORPHS,
  DOT_LOOK_NAMES,
  DOT_LOOKS,
  DOT_PATTERNS,
  DOT_PATTERN_NAMES,
  DOT_SHAPES,
  DOT_TONE_COLOR,
  type DotCell,
  type DotFieldConfig,
  type DotFieldPreset,
  type DotLattice,
  type DotAgentSpec,
  type DotAgentStatus,
  type DotLayout,
  type DotMorph,
  type DotLookName,
  type DotLookSpec,
  type DotPattern,
  type DotShape,
  type DotStatus,
  type DotStatusItem,
  type ImageToGridOptions,
  type DotTone,
  type DotFieldController,
  type DotFieldOptions,
  type DotPreset,
  type FieldInput,
  type PatternDef,
} from '@katana-ui/dots'
