// SPDX-License-Identifier: MIT
// 架构棘轮（#461 M2，取法 ELY NSH UI 的分层与相似度合并、PRD §6 §11；#528 / #589 A5 补包边界应用名检查）：五类违规逐项计数，跟 arch-baseline.json 比，只许少、不许多。
//   layer    低层引高层：L0 lib、theme、fonts、src 根下的工具文件 → L1 primitives、layout → L2 katana、motion、patterns
//            → L3 quotes、quant、cn、ai、blocks、scenarios → L4 a2ui、labs、出口桶 src/index.ts。import type 与动态 import() 也算。
//   props    件的 props 表（props.generated.json，含透传的 children、asChild 这类）超过 8 项；复杂件把细项收进分组对象（columns、format、labels、slots……）
//   bool     用布尔值管外观（bare、fill、show*/hide*……）：外观走 variant 枚举；行为类布尔见 BEHAVIOR
//   similar  两个件的渲染树指纹（JSX 标签三连片 + 「标签@属性名」）Jaccard ≥ 0.45：多半该合成同一个件的 variant，原名做别名。
//            NSH 用 80% 量渲染树结构，指标不同；全库最高一对 0.72，0.45 以上的人工看过都是同一类件
//   appname  随包发出的源码、样式、清单、随包技能里出现应用名（如 KATANAview；#528 / #589 A5）：运行时代码/CSS/公开文档基线为 0，历史出处注释只许降不许升；NOTICE 法律声明豁免。
// a2ui（跟着 A2UI 协议的包装层）与 labs（实验件）不进 props、bool、similar，分层照查。新件不在基线里，四类都必须是 0。
// 例外：确属不同的件、确属行为的布尔，在 arch-baseline.json 的 allow 里登记 { kind, key, why }，why 不能空，审查时看。
// 件改名或移动：同一个 PR 里把基线里的旧 key 原样改成新 key，数不变。除这两种外基线不手改。
// 用法：node scripts/arch-ratchet.mjs                打印比基线多 / 少的，多了退出 1
//       node scripts/arch-ratchet.mjs --fresh-props  props / bool 用现算的属性表（docs-props 的 generate），不读可能过期的 props.generated.json；fast 用这个
//       node scripts/arch-ratchet.mjs --lower        把基线降到当前（只降不升）
import { fileURLToPath } from 'node:url'
import { ratchet } from './rule-baselines.mjs'
export const { KINDS, BASELINE_PATH, scan, compare, readBaseline, run } = ratchet('arch')
if (process.argv[1] === fileURLToPath(import.meta.url)) await run()
export { allowed } from './rule-baselines.mjs'
export { BEHAVIOR, isAppearanceBool } from '../rules/bool.mjs'
export { MAX_PROPS } from '../rules/props.mjs'
export { LAYERS, layerOf, layerViolations } from '../rules/layer.mjs'
export { SIMILAR, jaccard, shingles } from '../rules/similar.mjs'
export { APP_NAME_RE, stripAppComments, appNameViolations, appNameCodeViolations } from '../rules/appname.mjs'
export const archRatchetNeeded = (changed) =>
  changed.some((f) =>
    /^(rules\/|scripts\/rule|src\/|skills\/|llms\.txt$|README\.md$|package\.json$|scripts\/arch-|scripts\/docs-props\.mjs$|gallery\/props\.generated\.json$)/.test(
      f,
    ),
  )
