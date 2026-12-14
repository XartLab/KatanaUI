// SPDX-License-Identifier: MIT
// 架构棘轮（#461 M2，取法 ELY NSH UI 的分层与相似度合并、PRD §6 §11）：四类违规逐项计数，跟 arch-baseline.json 比，只许少、不许多。
//   layer    低层引高层：L0 lib → L1 primitives、layout → L2 katana、motion、patterns → L3 quotes、quant、cn、ai、blocks → L4 a2ui、labs、出口桶
//   props    组件自有 props 超过 8 个（复杂件把细项收进分组对象：columns、format、labels、slots……）；记的是个数，只许减少
//   bool     用布尔值管外观（bare、fill、grid……）：外观走 variant 枚举；行为类布尔（disabled、open、loop……）在 BEHAVIOR 里，不算
//   similar  两个件的渲染树指纹（JSX 标签三连片 + 标签上的属性名）Jaccard ≥ 0.45（NSH 用 80% 量渲染树，指标不同；0.45 以上实看都是同一类件）：多半该合成同一个件的 variant，原名做别名
// 新件不在基线里，四类都必须是 0。
// 用法：node scripts/arch-ratchet.mjs           打印比基线多 / 少的
//       node scripts/arch-ratchet.mjs --lower   把基线降到当前（只降不升）
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, normalize, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
export const BASELINE_PATH = join(ROOT, 'scripts/arch-baseline.json')
export const KINDS = ['layer', 'props', 'bool', 'similar']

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
  '': 4,
}
export const MAX_PROPS = 8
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
  'autoFocus',
  'invalid',
  'busy',
  'paused',
  'playing',
  'hidden',
  'expanded',
  'live',
  'multiple',
  'forceMount',
  'loop',
  'closeOnScroll',
  'pauseOnHover',
  'collapsible',
  'collapsed',
  'interactive',
  'reverse',
  'clearable',
  'searchable',
  'sortable',
  'resizable',
  'draggable',
  'dismissible',
  'editable',
  'virtualize',
  'trigger',
])
export const SIMILAR = 0.45
const MIN_TAGS = 10

export const layerOf = (rel) => {
  const parts = rel.split('/')
  return parts.length > 2 ? (LAYERS[parts[1]] ?? 3) : LAYERS['']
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

export function layerViolations(file, text) {
  const from = layerOf(file)
  let n = 0
  for (const m of text.matchAll(/(?:from|import)\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const target = normalize(join(dirname(file), m[1]))
      .split(sep)
      .join('/')
    if (target.startsWith('src/') && layerOf(target) > from) n++
  }
  return n
}

export function isAppearanceBool(prop) {
  const t = prop.type.replace(/\s/g, '')
  if (!['boolean', 'true', 'false', 'boolean|undefined'].includes(t)) return false
  return !BEHAVIOR.has(prop.name) && !/^(default|allow|auto|enable|disable|on)[A-Z]/.test(prop.name)
}

/** 渲染树的指纹：JSX 标签按出现顺序，三个一组成片，加上各标签带的属性名。 */
export function shingles(text) {
  const tags = [...text.matchAll(/<([A-Za-z][\w.]*)((?:\s+[\w-]+(?==))*)/g)].map((m) => m[1])
  if (tags.length < MIN_TAGS) return null
  const set = new Set()
  for (let i = 0; i + 2 < tags.length; i++) set.add(`${tags[i]}>${tags[i + 1]}>${tags[i + 2]}`)
  for (const m of text.matchAll(/<([A-Za-z][\w.]*)\s([^<>]*?)\/?>/g))
    for (const a of m[2].matchAll(/(?:^|\s)([a-zA-Z][\w-]*)=/g)) set.add(`${m[1]}@${a[1]}`)
  return set
}
export function jaccard(a, b) {
  let inter = 0
  for (const x of a) if (b.has(x)) inter++
  return inter / (a.size + b.size - inter)
}

export function scan() {
  const out = { layer: {}, props: {}, bool: {}, similar: {} }
  const files = walk(join(ROOT, 'src'))
  /** @type {{ file: string, set: Set<string> }[]} */
  const prints = []
  for (const path of files) {
    const f = rel(path)
    const text = readFileSync(path, 'utf8')
    const v = layerViolations(f, text)
    if (v) out.layer[f] = v
    if (f.endsWith('.tsx') && !f.startsWith('src/a2ui/') && !f.startsWith('src/labs/')) {
      const s = shingles(text)
      if (s) prints.push({ file: f, set: s })
    }
  }
  for (let i = 0; i < prints.length; i++)
    for (let j = i + 1; j < prints.length; j++) {
      const a = prints[i]
      const b = prints[j]
      if (Math.min(a.set.size, b.set.size) / Math.max(a.set.size, b.set.size) < SIMILAR) continue
      if (jaccard(a.set, b.set) >= SIMILAR) out.similar[`${a.file} ~ ${b.file}`] = 1
    }
  const exports = JSON.parse(readFileSync(join(ROOT, 'gallery/props.generated.json'), 'utf8')).exports
  for (const [name, e] of Object.entries(exports)) {
    if (e.kind !== 'component' || e.source.startsWith('src/a2ui/')) continue
    if (e.props.length > MAX_PROPS) out.props[name] = e.props.length
    const bools = e.props.filter(isAppearanceBool).length
    if (bools) out.bool[name] = bools
  }
  return out
}

export const readBaseline = () => JSON.parse(readFileSync(BASELINE_PATH, 'utf8'))

export function compare(now, base) {
  const over = []
  const under = []
  for (const kind of KINDS) {
    const b = base[kind] ?? {}
    const n = now[kind] ?? {}
    for (const [k, v] of Object.entries(n)) if (v > (b[k] ?? 0)) over.push({ kind, key: k, n: v, base: b[k] ?? 0 })
    for (const [k, v] of Object.entries(b)) if ((n[k] ?? 0) < v) under.push({ kind, key: k, n: n[k] ?? 0, base: v })
  }
  return { over, under }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const now = scan()
  if (process.argv.includes('--lower') || process.argv.includes('--init')) {
    const base = process.argv.includes('--init') ? now : readBaseline()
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
    writeFileSync(BASELINE_PATH, `${JSON.stringify(next, null, 2)}\n`)
  }
  const { over, under } = compare(now, readBaseline())
  for (const kind of KINDS) console.log(`${kind}: ${Object.keys(now[kind]).length} 项`)
  for (const o of over) console.log(`多了 ${o.kind} ${o.key}: 基线 ${o.base}，现在 ${o.n}`)
  for (const u of under) console.log(`少了 ${u.kind} ${u.key}: 基线 ${u.base}，现在 ${u.n}（跑 --lower 收紧）`)
  if (over.length) process.exitCode = 1
}
