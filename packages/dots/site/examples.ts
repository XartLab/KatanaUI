// SPDX-License-Identifier: MIT
// 例子：每个图案在七种布局上各一个（id = 图案-布局，Playground 用 ?example= 打开）；分类照图案的类别。
import {
  DOT_LAYOUTS,
  DOT_PATTERN_CATEGORY,
  DOT_PATTERN_NAMES,
  type DotLayout,
  type DotPattern,
  type DotPatternCategory,
  type DotShape,
} from '../src/index.ts'

export type Example = {
  id: string
  pattern: DotPattern
  layout: DotLayout
  shape: DotShape
  cols: number
  rows: number
  kind: DotPatternCategory
  value?: number
  text?: string
}

/** 每种布局的默认列行：圆、环、方类 11×11，条与胶囊扁一些。 */
export const LAYOUT_SIZE: Readonly<Record<DotLayout, readonly [number, number]>> = {
  square: [11, 11],
  rounded: [11, 11],
  circle: [11, 11],
  ring: [11, 11],
  hex: [11, 11],
  capsule: [17, 7],
  bar: [21, 7],
}

export const KIND_NAME: Readonly<Record<DotPatternCategory, string>> = {
  loaders: '加载',
  data: '数据',
  progress: '进度',
  results: '结果',
  effects: '特效',
  simulations: '模拟',
  text: '文字',
  agent: 'Agent',
}

export const EXAMPLES: readonly Example[] = DOT_PATTERN_NAMES.flatMap((pattern) =>
  DOT_LAYOUTS.map((layout) => {
    const [cols, rows] =
      pattern === 'text' ? ([layout === 'bar' || layout === 'capsule' ? 40 : 23, 9] as const) : LAYOUT_SIZE[layout]
    return {
      id: `${pattern}-${layout}`,
      pattern,
      layout,
      shape: 'square' as DotShape,
      cols,
      rows,
      kind: DOT_PATTERN_CATEGORY[pattern],
      text: pattern === 'text' ? 'DOTS 0.7' : undefined,
    }
  }),
)

export const findExample = (id: string | null) => EXAMPLES.find((example) => example.id === id)
