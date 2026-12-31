#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 视觉写法的棘轮（#518，取法 Tern 的 design-rulebook：把设计规则落成几秒跑完的检查，不靠人再看一遍）。
// 数六类「绕过令牌 / 靠像素碰运气」的写法，逐文件计数，跟 src/design-baseline.json 比：只许少、不许多。照 motion-ratchet 的做法。
//   scale    直接读色阶：var(--bg-N | --ink-N | --signal-* | --alpha-white-N)，或 Tailwind 的 bg-ink-2、text-signal-up、border-alpha-white-6 这类色阶类。
//            新代码读 characteristics（--k-*）与语义 token（AGENTS.md「Token」一节）。
//   shadow   阴影里写死颜色：box-shadow / drop-shadow / text-shadow / shadow-[…] 里的 rgba()、#hex、hsl()。阴影用 var(--shadow-*)。
//   literal  阴影之外的裸颜色字面量：#rrggbb、rgb()/rgba()/hsl()/hsla()。要的颜色去 tokens.json 里找或加。
//   nudge    像素微调对齐：top / margin-top / padding-top 写 1–3px、translateY(±1–2px)、vertical-align: ±Npx、Tailwind 的 mt-px、top-px、translate-y-[±1px]。
//            对齐用盒子与基线（flex / grid / align-items / text-box-trim）；一个像素对不齐是量错了，不是该再挪一像素（diagnose-layout-shift）。
//   stripe   圆角盒子上的彩色侧边条：border-left / right 2px 以上的实线、inset 2px 0 0 的阴影条（取自 Tern「Side stripes」一条；方角整行的标记与引用块竖线写 design-ok）。
//   caps     text-transform: uppercase / Tailwind 的 uppercase：不用全大写撑层次，层次靠字号与字重。
// 合理的例外（几何本身就是偏移：右上角的角标、复选框里的勾、第三方嵌入）在那一行或上一行写 `design-ok: 原因`，原因不能空；不计数。
// 令牌的源头文件（packages/tokens、src/theme/tokens 一类生成物）不在 src 里，不扫；测试与 stories 不扫。
// 用法：node scripts/design-ratchet.mjs          → 打印当前计数与基线的差
//       node scripts/design-ratchet.mjs --init   → 首次建基线（已有基线就拒绝，棘轮只降不升）
//       node scripts/design-ratchet.mjs --lower  → 把基线降到当前值（只降不升；新文件不进基线，必须为 0）
import { isCuviiSource } from './cuvii-source.mjs'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
const SRC = join(ROOT, 'src')
export const BASELINE_PATH = join(ROOT, 'src/design-baseline.json')
export const KINDS = ['scale', 'shadow', 'literal', 'nudge', 'stripe', 'caps']

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (
      /\.(css|tsx?)$/.test(name) &&
      !/\.(test|spec|stories|browser\.test)\.tsx?$/.test(name) &&
      !name.endsWith('.d.ts')
    )
      out.push(path)
  }
  return out
}

const OK = /design-ok:\s*\S/
/** 这一行或上一行写了 design-ok: 原因 → 豁免。 */
const exempt = (lines, i) => OK.test(lines[i]) || (i > 0 && OK.test(lines[i - 1]))
const isComment = (line) => /^\s*(\/\/|\*|\/\*)/.test(line)

export const SCALE = [
  /var\(\s*--(?:bg|ink|signal|alpha-white)-[\w-]+/g,
  /(?<![\w-])(?:bg|text|border|ring|outline|decoration|fill|stroke|divide|shadow|from|via|to|caret|accent)-(?:alpha-white-\d+(?:_\d)?|ink(?:-[1-4])?|surface-\d|signal-[a-z-]+)(?![\w-])/g,
]

// 颜色字面量：rgb()/rgba()/hsl()/hsla()、#rrggbb(aa)、#rgb(a)。color-mix(in …, var(--token) …) 是拿令牌派生色，不算。
// 3、4 位的 #xyz 要带 a–f 的字母或是同一个字符重复（#000、#fff），免得把「#353」这种 issue 号当颜色。
const COLOR_FN =
  /(?<![\w-])(?:rgba?|hsla?)\(|#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#(?=[0-9]*[a-fA-F])[0-9a-fA-F]{3,4}(?![\w-])|#([0-9a-fA-F])\1{2,3}(?![\w-])/g
/** 去掉行内注释再数（注释里常写 issue 号与旧值）：/* … *\/ 与前面有空白的 //。 */
const stripComments = (line) => line.replace(/\/\*.*?\*\//g, '').replace(/(^|\s)\/\/.*$/, '$1')
const SHADOW_DECL =
  /(?<![\w-])(?:box-shadow|text-shadow|filter|drop-shadow|backdrop-filter)\b|(?<![\w-])(?:drop-)?shadow-\[|\bboxShadow\b/
export const NUDGE = [
  /(?<![\w-])(?:top|margin-top|padding-top|bottom)\s*:\s*-?[123]px\b/g,
  /(?<![\w-])(?:mt|pt|top)-\[-?[123]px\]/g,
  /(?<![\w-])-?(?:mt|pt|top)-px(?![\w-])/g,
  /translateY\(\s*-?[12]px\s*\)/g,
  /(?<![\w-])-?translate-y-\[-?[12]px\]/g,
  /vertical-align\s*:\s*-?\d+px/g,
]

export const STRIPE = [
  /(?<![\w-])border-(?:left|right|inline-start|inline-end)\s*:\s*(?:[2-9]|\d{2,})px\s+solid/g,
  /inset\s+-?(?:[2-9]|\d{2,})px\s+0\s+0/g,
  /(?<![\w-])border-[lr]-(?:[2-9]|\[[2-9]px\])(?![\w-])/g,
]
export const CAPS = [/text-transform\s*:\s*uppercase/g, /(?<![\w-])uppercase(?![\w-])/g]

const hits = (line, re) => (line.match(re) ?? []).length

/** 一段源码在四类上的处数；单测用它证明检查器自己能红。 */
export function countText(text) {
  const lines = text.split('\n')
  const out = { scale: 0, shadow: 0, literal: 0, nudge: 0, stripe: 0, caps: 0 }
  lines.forEach((line, i) => {
    if (isComment(line) || exempt(lines, i)) return
    for (const re of SCALE) out.scale += hits(line, re)
    for (const re of NUDGE) out.nudge += hits(line, re)
    for (const re of STRIPE) out.stripe += hits(line, re)
    for (const re of CAPS) out.caps += hits(line, re)
    const colors = hits(stripComments(line), COLOR_FN)
    if (colors === 0) return
    // 阴影声明可能折行：本行没写属性名就看上一行；var(--shadow-*) 的后备色不算。
    const decl = SHADOW_DECL.test(line) || (i > 0 && SHADOW_DECL.test(lines[i - 1]) && !/;\s*$/.test(lines[i - 1]))
    out[decl ? 'shadow' : 'literal'] += colors
  })
  return out
}

/** 当前计数：{ scale: { 文件: n }, … }，只列 n > 0 的文件。 */
export function scan() {
  const counts = Object.fromEntries(KINDS.map((k) => [k, {}]))
  for (const path of walk(SRC)) {
    const file = relative(ROOT, path).replaceAll('\\', '/')
    const text = readFileSync(path, 'utf8')
    if (isCuviiSource(file, text)) continue
    const got = countText(text)
    for (const kind of KINDS) if (got[kind] > 0) counts[kind][file] = got[kind]
  }
  return counts
}

export const readBaseline = () => JSON.parse(readFileSync(BASELINE_PATH, 'utf8'))

/** 跟基线比：over = 比基线多（含新文件），under = 比基线少（该把基线降下来）。 */
export function compare(counts, baseline) {
  const over = []
  const under = []
  for (const kind of KINDS) {
    const base = baseline[kind] ?? {}
    for (const [file, n] of Object.entries(counts[kind]))
      if (n > (base[file] ?? 0)) over.push({ kind, file, n, base: base[file] ?? 0 })
    for (const [file, b] of Object.entries(base)) {
      const n = counts[kind][file] ?? 0
      if (n < b) under.push({ kind, file, n, base: b })
    }
  }
  return { over, under }
}

/** fast 里：改了源码或这套规则本身才单跑（读源码文本，vitest --changed 挑不到它）。 */
export const designRatchetNeeded = (changed) =>
  changed.some((f) => /^(src\/(?!.*\.test\.tsx?$)|scripts\/design-ratchet\.mjs$)/.test(f))

const total = (byFile) => Object.values(byFile).reduce((a, b) => a + b, 0)

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const counts = scan()
  let baseline
  try {
    baseline = readBaseline()
  } catch {
    baseline = null
  }
  if (process.argv.includes('--init')) {
    if (baseline) throw new Error('基线已存在：只能 --lower，不能重建（棘轮只降不升）')
    writeFileSync(BASELINE_PATH, `${JSON.stringify(counts, null, 2)}\n`)
    console.log('已建基线', Object.fromEntries(KINDS.map((k) => [k, total(counts[k])])))
  } else if (process.argv.includes('--lower')) {
    const next = Object.fromEntries(
      KINDS.map((kind) => [
        kind,
        Object.fromEntries(
          Object.entries(baseline[kind] ?? {})
            .map(([file, b]) => [file, Math.min(b, counts[kind][file] ?? 0)])
            .filter(([, n]) => n > 0),
        ),
      ]),
    )
    writeFileSync(BASELINE_PATH, `${JSON.stringify(next, null, 2)}\n`)
    console.log(
      '基线已下调',
      Object.fromEntries(KINDS.map((k) => [k, `${total(baseline[k] ?? {})} → ${total(next[k])}`])),
    )
  } else {
    const { over, under } = compare(counts, baseline ?? {})
    for (const k of KINDS) console.log(`${k}: 当前 ${total(counts[k])}，基线 ${total(baseline?.[k] ?? {})}`)
    for (const o of over) console.log(`多了  ${o.kind} ${o.file}: ${o.base} → ${o.n}`)
    for (const u of under) console.log(`少了  ${u.kind} ${u.file}: ${u.base} → ${u.n}（跑 --lower 收紧基线）`)
    process.exitCode = over.length ? 1 : 0
  }
}
