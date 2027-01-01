// SPDX-License-Identifier: MIT
// 纯函数与类型已下沉至 lib/regime-strip-model.ts（避免 cn/quant 反向依赖 blocks）；此处保留转出兼容现有调用方。
export {
  regimeAtTime,
  regimeSpans,
  type RegimeColor,
  type RegimeSegment,
  type RegimeState,
} from '../../lib/regime-strip-model.ts'
