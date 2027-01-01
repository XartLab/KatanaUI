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
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, normalize, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
export const BASELINE_PATH = join(ROOT, 'scripts/arch-baseline.json')
export const KINDS = ['layer', 'props', 'bool', 'similar', 'appname']

export const LAYERS = {
  lib: 0,
  theme: 0,
  fonts: 0,
  primitives: 1,
  layout: 1,
  katana: 2,
  motion: 2,
  patterns: 2,
  quotes: 3,
  quant: 3,
  cn: 3,
  ai: 3,
  blocks: 3,
  scenarios: 3,
  a2ui: 4,
  labs: 4,
}
/** src 根下的文件：出口桶在最上层，其余（tokens-json.ts 这类工具）在最底层。 */
const ROOT_FILES = { 'index.ts': 4 }
/**
 * 同层与跨域定向禁边（只许降不许升，一并计入 layer）：
 * - a2ui 不得回引出口桶 src/index.ts（防止协议适配层拉入整包造成循环）
 * - motion 不引 katana（动效层独立于业务小件）
 * - quant 不引 motion / cn / blocks（量化层保持市场中立并仅依下层）
 * - blocks 不引 cn（通用区块保持市场中立，A 股特化留在 cn）
 */
export const FORBIDDEN_EDGES = [
  ['a2ui', 'index.ts'],
  ['motion', 'katana'],
  ['quant', 'motion'],
  ['quant', 'cn'],
  ['quant', 'blocks'],
  ['blocks', 'cn'],
]
/** 不进 props / bool / similar：a2ui 是给 Agent 用的包装层（属性跟着 A2UI 协议走），labs 是实验件。 */
const EXEMPT = ['src/a2ui/', 'src/labs/']
export const MAX_PROPS = 8
/** 行为类布尔：管状态与交互，不管长相。要加新的就加在这里，PR 里说明为什么是行为。default/allow/auto/enable/disable/is 开头的整类算行为（受控配对、开关能力、状态）；show/hide 开头的算外观。 */
export const BEHAVIOR = new Set([
  'disabled',
  'open',
  'loading',
  'required',
  'checked',
  'readOnly',
  'asChild',
  'pending',
  'modal',
  'selected',
  'active',
  'invalid',
  'busy',
  'paused',
  'playing',
  'hidden',
  'expanded',
  'live',
  'multiple',
  'pressed',
  'forceMount',
  'loop',
  'once',
  'closeOnScroll',
  'pauseOnHover',
  'collapsible',
  'collapsed',
  'interactive',
  'clearable',
  'searchable',
  'sortable',
  'resizable',
  'draggable',
  'dismissible',
  'editable',
  'virtualize',
  'focusable',
  'selectable',
  'keepOpen',
  'avoidCollisions',
  'hideWhenDetached',
  'sortRemovable',
  'collapseWhenDone',
])
export const SIMILAR = 0.45
/** 标签太少的件（几行的包装）指纹没有意义，不比。 */
const MIN_TAGS = 10

/** 文件（或目录，如 '../lib' 指向的 src/lib）的层；没登记的顶层目录直接报错，逼新目录先定层。 */
export const layerOf = (rel) => {
  const parts = rel.split('/')
  if (parts.length === 2 && !/\.\w+$/.test(parts[1])) parts.push('index.ts')
  if (parts.length === 2) return ROOT_FILES[parts[1]] ?? 0
  const layer = LAYERS[parts[1]]
  if (layer === undefined) throw new Error(`src/${parts[1]}/ 没在 arch-ratchet.mjs 的 LAYERS 里登记层`)
  return layer
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (/\.tsx?$/.test(name) && !/\.(test|spec)\.tsx?$/.test(name) && !name.endsWith('.d.ts')) out.push(path)
  }
  return out
}
const rel = (p) => relative(ROOT, p).split(sep).join('/')

const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

const domainOf = (rel) => {
  const parts = rel.split('/')
  if (parts.length === 2) return parts[1]
  return parts[1]
}

const isForbiddenEdge = (fromDomain, targetDomain) =>
  FORBIDDEN_EDGES.some(([a, b]) => a === fromDomain && b === targetDomain)

/** 低层引高层或命中定向禁边的次数：静态 import / export … from / import type / 动态 import() 都算。 */
export function layerViolations(file, text) {
  const from = layerOf(file)
  const fromDomain = domainOf(file)
  let n = 0
  for (const m of stripComments(text).matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const target = normalize(join(dirname(file), m[1]))
      .split(sep)
      .join('/')
    if (!target.startsWith('src/')) continue
    if (layerOf(target) > from || isForbiddenEdge(fromDomain, domainOf(target))) n++
  }
  return n
}

export function isAppearanceBool(prop) {
  const parts = prop.type
    .split('|')
    .map((s) => s.trim())
    .filter((s) => s !== 'undefined' && s !== 'null')
  if (!parts.length || !parts.every((s) => ['boolean', 'true', 'false'].includes(s))) return false
  return !BEHAVIOR.has(prop.name) && !/^(default|allow|auto|enable|disable|is)[A-Z]/.test(prop.name)
}

/** JSX 开标签：`<` 前一个非空字符是词字符、`)`、`]` 的是泛型或比较（useState<string>、a < b），不算。 */
function jsxTags(text) {
  const out = []
  for (const m of text.matchAll(/<([A-Za-z][\w.]*)/g)) {
    const before = text.slice(0, m.index).trimEnd().at(-1)
    if (before && /[\w)\]]/.test(before)) continue
    let i = m.index + m[0].length
    let depth = 0
    let attrs = ''
    for (; i < text.length; i++) {
      const c = text[i]
      if (c === '{') depth++
      else if (c === '}') depth--
      else if (depth === 0 && c === '>') break
      if (depth === 0) attrs += c
    }
    out.push({ tag: m[1], attrs: [...attrs.matchAll(/(?:^|\s)([a-zA-Z][\w-]*)=/g)].map((a) => a[1]) })
  }
  return out
}

/** 渲染树的指纹：JSX 标签按出现顺序三个一组成片，加上「标签@属性名」。按文件算（一个文件多个导出件时合在一起）。 */
export function shingles(text) {
  const tags = jsxTags(text)
  if (tags.length < MIN_TAGS) return null
  const set = new Set()
  for (let i = 0; i + 2 < tags.length; i++) set.add(`${tags[i].tag}>${tags[i + 1].tag}>${tags[i + 2].tag}`)
  for (const { tag, attrs } of tags) for (const a of attrs) set.add(`${tag}@${a}`)
  return set
}
export function jaccard(a, b) {
  let inter = 0
  for (const x of a) if (b.has(x)) inter++
  return inter / (a.size + b.size - inter)
}
const byCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0)

/** 包内不许出现应用名（#528 / #589 A5，取法 Tern just boundary）。 */
export const APP_NAME_RE = /(?<![A-Za-z0-9])katana[-_]?view(?![A-Za-z0-9])/gi

const APP_SKIP_ENTRIES = new Set(['lib', 'api', 'LICENSE', 'NOTICE'])
const APP_TEXT_EXT = /\.(?:[cm]?[jt]sx?|css|json|md|txt)$/
const SIBLING_PACKAGES = ['tokens', 'dots', 'logos']

/** 去掉 JS/TS 或 CSS 注释（保留字符串与模板字面量），用于区分运行时代码与历史出处注释。 */
export function stripAppComments(text, file = '') {
  if (file.endsWith('.css')) return text.replace(/\/\*[\s\S]*?\*\//g, (m) => '\n'.repeat(m.split('\n').length - 1))
  if (!/\.[cm]?[jt]sx?$/.test(file)) return text
  let out = ''
  let i = 0
  const n = text.length
  while (i < n) {
    const c = text[i]
    if (c === '"' || c === "'" || c === '`') {
      const q = c
      out += c
      i++
      while (i < n) {
        const ch = text[i]
        out += ch
        if (ch === '\\' && i + 1 < n) {
          out += text[i + 1]
          i += 2
          continue
        }
        i++
        if (ch === q) break
      }
    } else if (c === '/' && text[i + 1] === '/') {
      while (i < n && text[i] !== '\n') i++
    } else if (c === '/' && text[i + 1] === '*') {
      i += 2
      while (i + 1 < n && !(text[i] === '*' && text[i + 1] === '/')) {
        if (text[i] === '\n') out += '\n'
        i++
      }
      i += 2
    } else {
      out += c
      i++
    }
  }
  return out
}

/** 文本里出现应用名的总次数。 */
export function appNameViolations(text) {
  return [...text.matchAll(APP_NAME_RE)].length
}

/** 运行时代码、样式、清单、随包技能与顶层文档里的应用名次数（去掉代码注释；目前全库为 0，新增即红）。 */
export function appNameCodeViolations(text, file = '') {
  if (file.endsWith('.md') && file.startsWith('src/')) return 0
  return appNameViolations(stripAppComments(text, file))
}

function walkShippedText(dir, out = []) {
  for (const name of readdirSync(dir).toSorted(byCodePoint)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walkShippedText(path, out)
    else if (APP_TEXT_EXT.test(name) && !/\.(test|spec)\.[cm]?[jt]sx?$/.test(name) && !name.endsWith('.d.ts'))
      out.push(path)
  }
  return out
}

function shippedFilesOf(pkgDir) {
  const pkgPath = join(pkgDir, 'package.json')
  if (!existsSync(pkgPath)) return []
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  const entries = [...(pkg.files ?? []), 'package.json']
  const out = []
  for (const entry of entries) {
    if (APP_SKIP_ENTRIES.has(entry)) continue
    const target = join(pkgDir, entry)
    if (!existsSync(target)) continue
    if (statSync(target).isDirectory()) walkShippedText(target, out)
    else if (APP_TEXT_EXT.test(entry)) out.push(target)
  }
  return out
}

function scanAppName(out) {
  const targets = [{ dir: ROOT, prefix: '' }]
  const packagesDir = dirname(ROOT)
  for (const name of SIBLING_PACKAGES) {
    const dir = join(packagesDir, name)
    if (existsSync(join(dir, 'package.json'))) targets.push({ dir, prefix: `packages/${name}/` })
  }
  const rows = []
  for (const { dir, prefix } of targets) {
    for (const path of shippedFilesOf(dir)) {
      const relPath = relative(dir, path).split(sep).join('/')
      const key = `${prefix}${relPath}`
      const text = readFileSync(path, 'utf8')
      const total = appNameViolations(text)
      if (total > 0) rows.push([key, total])
      const code = appNameCodeViolations(text, relPath)
      if (code > 0) rows.push([`${key} (code)`, code])
    }
  }
  for (const [k, v] of rows.toSorted(([a], [b]) => byCodePoint(a, b))) out.appname[k] = v
}

/**
 * fast 要不要单跑棘轮（#466 Codex 审查）：棘轮靠 fs 读源码与属性表，vitest --changed 追踪不到。
 * 改了源码、属性表或生成它的脚本、棘轮自己的文件，都要跑。改动路径相对包根。
 */
export const archRatchetNeeded = (changed) =>
  changed.some((f) =>
    /^(src\/|skills\/|llms\.txt$|README\.md$|package\.json$|scripts\/arch-|scripts\/docs-props\.mjs$|gallery\/props\.generated\.json$)/.test(
      f,
    ),
  )

/** exports 不传就读已提交的 props.generated.json；fast 传现算的（--fresh-props），免得属性表过期时 props / bool 漏查。 */
export function scan({ exports } = {}) {
  const out = { layer: {}, props: {}, bool: {}, similar: {}, appname: {} }
  const files = walk(join(ROOT, 'src'))
  /** @type {{ file: string, set: Set<string> }[]} */
  const prints = []
  for (const path of files) {
    const f = rel(path)
    const text = readFileSync(path, 'utf8')
    const v = layerViolations(f, text)
    if (v) out.layer[f] = v
    if (f.endsWith('.tsx') && !EXEMPT.some((d) => f.startsWith(d))) {
      const s = shingles(text)
      if (s) prints.push({ file: f, set: s })
    }
  }
  for (let i = 0; i < prints.length; i++)
    for (let j = i + 1; j < prints.length; j++) {
      const a = prints[i]
      const b = prints[j]
      // Jaccard 不超过 小集合 / 大集合，先用它剪掉大多数对
      if (Math.min(a.set.size, b.set.size) / Math.max(a.set.size, b.set.size) < SIMILAR) continue
      if (jaccard(a.set, b.set) >= SIMILAR) out.similar[[a.file, b.file].toSorted().join(' ~ ')] = 1
    }
  exports ??= JSON.parse(readFileSync(join(ROOT, 'gallery/props.generated.json'), 'utf8')).exports
  for (const [name, e] of Object.entries(exports)) {
    if (e.kind !== 'component' || EXEMPT.some((d) => e.source.startsWith(d))) continue
    if (e.props.length > MAX_PROPS) out.props[name] = e.props.length
    const bools = e.props.filter(isAppearanceBool).length
    if (bools) out.bool[name] = bools
  }
  scanAppName(out)
  return out
}

export const readBaseline = () => JSON.parse(readFileSync(BASELINE_PATH, 'utf8'))

/** 登记过的例外（基线之外，审查看）：{ kind, key, why }，why 不能空。 */
export function allowed(base) {
  const list = base.allow ?? []
  for (const a of list)
    if (!a.why?.trim()) throw new Error(`arch-baseline.json 的 allow 里 ${a.kind} ${a.key} 没写原因`)
  return new Set(list.map((a) => `${a.kind} ${a.key}`))
}

export function compare(now, base) {
  const ok = allowed(base)
  const over = []
  const under = []
  for (const kind of KINDS) {
    const b = base[kind] ?? {}
    const n = now[kind] ?? {}
    for (const [k, v] of Object.entries(n))
      if (v > (b[k] ?? 0) && !ok.has(`${kind} ${k}`)) over.push({ kind, key: k, n: v, base: b[k] ?? 0 })
    for (const [k, v] of Object.entries(b)) if ((n[k] ?? 0) < v) under.push({ kind, key: k, n: n[k] ?? 0, base: v })
  }
  return { over, under }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const fresh = process.argv.includes('--fresh-props')
  const now = scan(fresh ? { exports: (await import('./docs-props.mjs')).generate() } : {})
  if (process.argv.includes('--lower')) {
    const base = readBaseline()
    const next = Object.fromEntries(
      KINDS.map((kind) => [
        kind,
        Object.fromEntries(
          Object.entries(base[kind] ?? {})
            .map(([k, v]) => [k, Math.min(v, now[kind][k] ?? 0)])
            .filter(([, v]) => v > 0)
            .toSorted(([a], [b]) => (a < b ? -1 : 1)),
        ),
      ]),
    )
    if (base.allow?.length) next.allow = base.allow
    writeFileSync(BASELINE_PATH, `${JSON.stringify(next, null, 2)}\n`)
  }
  const { over, under } = compare(now, readBaseline())
  for (const kind of KINDS) console.log(`${kind}: ${Object.keys(now[kind]).length} 项`)
  for (const o of over) console.log(`多了 ${o.kind} ${o.key}: 基线 ${o.base}，现在 ${o.n}`)
  for (const u of under) console.log(`少了 ${u.kind} ${u.key}: 基线 ${u.base}，现在 ${u.n}（跑 --lower 收紧）`)
  if (over.length) process.exitCode = 1
}
