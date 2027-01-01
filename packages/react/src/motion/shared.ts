// SPDX-License-Identifier: MIT
// 画布与颜色工具已下沉至 lib/canvas-runtime.ts 供 quant/motion 共用；此处保留转出兼容现有调用方。
export { MAX_DPR, clamp, resolveCssColors, toCssColor, toUnit, useOnScreen, type Rgb } from '../lib/canvas-runtime.ts'

/** motion 的 useScroll 的 offset 元组类型，滚动驱动的特效件共用。 */
export type ScrollOffset = NonNullable<Parameters<typeof import('motion/react').useScroll>[0]>['offset']
