// SPDX-License-Identifier: MIT
// 组件文档站的目录与每页的文字（#1860）：只有数据，不引组件，单测（registry.test.ts）拿它跟 src/index.ts 的出口对账。
// 版式照 kobra.systems/components/<件名> 的结构（2026-11-14 读）：左侧目录按类分组，右侧一个组件一页，页上依次是预览、属性、组成、键盘。
// 属性表不手写（#1902）：页上只记「哪几个部件、各一句说明」（propParts），每个部件的自有属性由 pnpm docs:props 从 TS 类型与 JSDoc 生成到 props.generated.json；
// 继承来的 DOM / Radix 属性不逐条列，note 里写透传给谁。每页的「用法」是 usage/<页 id>.tsx：真实可运行的最小例子，页上渲染它也展示它的源码（Vite ?raw）。

import { DOC_PAGES } from './docs/index.generated.ts'
import type { Guidance } from './guidance/types.ts'

export type GroupId =
  | 'forms'
  | 'overlays'
  | 'layout'
  | 'layout-primitives'
  | 'readouts'
  | 'feedback'
  | 'motion'
  | 'ai'
  | 'quotes'
  | 'quant'
  | 'cn'
  | 'blocks'
  | 'decisions'

export const GROUPS: readonly { id: GroupId; title: string }[] = [
  { id: 'forms', title: '表单控件' },
  { id: 'overlays', title: '浮层' },
  { id: 'layout', title: '布局与导航' },
  { id: 'layout-primitives', title: '排版原语' },
  { id: 'readouts', title: '读数与状态' },
  { id: 'feedback', title: '反馈' },
  // 动效：文字进场、切换过场、背景与特效（多数照 SmoothUI 改，MIT）；信息流不只靠闪烁。
  { id: 'motion', title: '动效' },
  // AI：对话、推理、工具调用、审批、来源（交易里 AI 建议要人审，审批件是关键）。
  { id: 'ai', title: 'AI' },
  { id: 'quotes', title: '报价与行情' },
  { id: 'quant', title: '量化' },
  { id: 'cn', title: 'A 股' },
  { id: 'blocks', title: '积木' },
  { id: 'decisions', title: '设计决策' },
]

/** 旧的手写属性表（#1902 过渡：页上有 propParts 就不读它；三个并行 PR 合完后删，见 PR 说明）。 */
export type PropRow = { name: string; type: string; default?: string; desc: string }
export type PropTable = { part: string; note?: string; rows: readonly PropRow[] }
/** 一个部件的属性表：属性行读 props.generated.json 里 symbol（缺省为 part）那条；symbol 不是导出名（几个部件并写的标题）就只显示 note。 */
export type PropPart = { part: string; symbol?: string; note?: string }

export type DocPage = {
  /** 目录里的先后，小的在前。按 10 递增留空位：新页取两页之间的数，不改别的页。 */
  order: number
  /** 地址 `#/<id>`，也是预览容器的 data-gallery。 */
  id: string
  group: GroupId
  /** 设计系统包里预览卡的高度（px）：按预览摆出来的实际高度留，不留空白（ds-build 读；用 pnpm ds:build 后在卡里量）。 */
  cardHeight: number
  title: string
  summary: string
  /** 这一页覆盖的 `@katana-ui/react` 出口名（量化组的页是 `@katana-ui/react/quant` 的出口）（部件、变体函数、类名常量、钩子）。registry.test.ts 要求：出口与页一一对应。 */
  exports: readonly string[]
  /** 新：生成的属性表（优先）。 */
  propParts?: readonly PropPart[]
  /** 旧：手写属性表，只在没有 propParts 时读。 */
  props?: readonly PropTable[]
  /** 状态：每个状态一句，何时出现、长什么样（设计系统包的 README 与文档站都读它）。 */
  states: readonly string[]
  /** 不要怎么用：每条一句。 */
  donts: readonly string[]
  /** 组成：由哪几个导出的部件拼出来，缩进表示嵌套。 */
  composition: string
  /** 键盘：[键, 做什么]；没有键盘交互的件留空。 */
  keys: readonly (readonly [string, string])[]
  /** 「怎么用 / 无障碍」两个页签（照 Salt 组件页）；没写的页显示「待补」。 */
  guidance?: Guidance
}

/** 不是组件的出口：样式合并与焦点环的类名工具，不单独成页。 */
export const NON_COMPONENT_EXPORTS: readonly string[] = [
  'cn',
  'focusRing',
  'focusRingInset',
  'InlineOverlays',
  'LOADING_TIMEOUT_MS',
  // 全局的小工具，不是件：说明在「基础 → 中英排版开关」页（#250）。
  'installTruncationTitles',
]

/** 每页一个文件 gallery/docs/<group>/<id>.ts（#461 M1）；汇总表由 scripts/gen-docs-index.mjs 生成，不提交。 */
export const PAGES: readonly DocPage[] = DOC_PAGES.toSorted((a, b) => a.order - b.order)

export const pageById = (id: string): DocPage | undefined => PAGES.find((page) => page.id === id)
