#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 视觉写法的棘轮（#518、#589 A4，取法 stencil-hq/tern MIT 17a8e81 tools/css/*.ts）：
// 把设计规则落成几秒跑完的检查，不靠人再看一遍；逐文件计数，跟 src/design-baseline.json 比：只许少、不许多。
//   scale      直接读色阶：var(--bg-N | --ink-N | --signal-* | --alpha-white-N)，或 Tailwind 的 bg-ink-2、text-signal-up 等色阶类。
//              新代码读 characteristics（--k-*）与语义 token（AGENTS.md「Token」一节）。
//   shadow     阴影里写死颜色（rgba()/#hex/hsl()）、非内阴影负扩展小于 -blur/3（spread 压扁阴影），或用带色相 token 投射彩晕。阴影用 var(--shadow-*)。
//   literal    阴影之外的裸颜色字面量：#rrggbb、rgb()/rgba()/hsl()/hsla()。要的颜色去 tokens.json 里找或加。
//   nudge      像素微调对齐：top / margin-top / padding-top 写 1–3px、translateY(±1–2px)、vertical-align: ±Npx、Tailwind 的 mt-px / top-px / translate-y-[±1px]。
//              对齐用盒子与基线（flex / grid / align-items / text-box-trim）。
//   stripe     圆角盒子上的彩色侧边条：border-left / right 2px 以上的实线、inset 2px 0 0 的阴影条（Tern stripes.ts）。
//   caps       text-transform: uppercase / Tailwind 的 uppercase：不用全大写撑层次，层次靠字号与字重。
//   control    交互控件违反扁平策略（Tern controls.ts）：胶囊圆角（999px/9999px/50%/100% 或 >= height/2）、静止态底色+1px内描边、或控件上落影/渐变/毛玻璃。
//   exit       入场 animation/animation-name 优先级压过退场规则（Tern exits.ts）：[data-state='closed'] / [data-closed] / [data-ending-style] / .closing / .leaving
//              会被同元素更高或同级更晚的入场规则覆盖，应降优先级或加 :not([data-closed]) / :not(.closing)，不要加 !important。
//   scope      裸类名跨样式表冲突（Tern scopes.ts）：某表定义了裸类 .foo，另一表以裸类或组合类定义同名类，易互相污染。
//   important  样式表中的 !important 声明（#589 A4）：用选择器优先级或 @layer 解决层叠，不堆 !important。
// 合理的例外（几何本身就是偏移、第三方嵌入等）在那一行或上一行写 `design-ok: 原因`，原因不能空；不计数。
// 令牌的源头文件（packages/tokens、src/theme/tokens 一类生成物）不在 src 里，不扫；测试与 stories 不扫。
// 用法：node scripts/design-ratchet.mjs          → 打印当前计数与基线的差
//       node scripts/design-ratchet.mjs --init   → 首次建基线（已有基线就拒绝，棘轮只降不升）
//       node scripts/design-ratchet.mjs --lower  → 把基线降到当前值（只降不升；新文件不进基线，必须为 0）

import { fileURLToPath } from 'node:url'
import { ratchet } from './rule-baselines.mjs'
export const { KINDS, BASELINE_PATH, scan, compare, readBaseline, run } = ratchet('design')
if (process.argv[1] === fileURLToPath(import.meta.url)) await run()
import { groups } from './rules.mjs'
import exit from '../rules/exit.mjs'
import scope from '../rules/scope.mjs'
export { SCALE } from '../rules/scale.mjs'
export { CAPS } from '../rules/caps.mjs'
export { NUDGE } from '../rules/nudge.mjs'
export { STRIPE } from '../rules/stripe.mjs'

function perSheet(rule, sheets) {
  return Object.fromEntries(
    sheets.map((sheet) => [sheet.file, rule.find({ ...sheet, sheets }).length]).filter(([, n]) => n),
  )
}
export const countCssScopes = (sheets) => perSheet(scope, sheets)
export const countCssExits = (sheets) => perSheet(exit, sheets)
export function countText(text, file = '') {
  const input = { text, file: file || 'inline.css' }
  return Object.fromEntries(groups.design.map((r) => [r.id, file && r === exit ? 0 : r.find(input).length]))
}
export const designRatchetNeeded = (changed) =>
  changed.some((f) => /^(rules\/|scripts\/rule|src\/(?!.*\.test\.tsx?$)|scripts\/design-ratchet\.mjs$)/.test(f))
