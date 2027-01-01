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
import { isCuviiSource } from './cuvii-source.mjs'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
const SRC = join(ROOT, 'src')
export const BASELINE_PATH = join(ROOT, 'src/design-baseline.json')
export const KINDS = ['scale', 'shadow', 'literal', 'nudge', 'stripe', 'caps', 'control', 'exit', 'scope', 'important']

const byCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0)

function walk(dir, out = []) {
  for (const name of readdirSync(dir).toSorted(byCodePoint)) {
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
/** 去掉行内注释再数（注释里常写 issue 号与旧值）：块注释与前面有空白的 //。 */
const stripComments = (line) => line.replace(/\/\*.*?\*\//g, '').replace(/(^|\s)\/\/.*$/, '$1')
const SHADOW_DECL =
  /(?<![\w-])(?:box-shadow|text-shadow|filter|drop-shadow|backdrop-filter)\b|(?<![\w-])(?:drop-)?shadow-\[|\bboxShadow\b/
const HUE_SHADOW_TOKEN =
  /var\(\s*--(?:k-accent|k-status-(?:ok|warn|danger|up|down)|signal-(?:up|down|warn|danger|info|accent)|accent|ok|warn|danger)\b/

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

const CONTROL_SEL =
  /(^|[^\w-])button\b|\.btn\b|\.mthumb\b|\.[\w-]+-(btn|seg|chip|pill|tab|toggle|done|cancel|thumb)(?![\w-])|\[data-slot=['"]?(?:button|toggle|tabs-trigger)['"]?\]/
const CONTROL_EXEMPT =
  /(switch|slider|range|check|radio|avatar|badge|count|tag|branch|kernel|status|toast|tip|scroll|studio|rail|dock|ico|icon|latest|fold|composer|swatch|dot|knob|sld)/i
const CONTROL_THUMBNAIL = /\.(sf|ed|tp|sf-ed|sf-carousel)-thumb\b/
const CONTROL_STATE =
  /:(hover|active|focus[\w-]*|checked)|\.(on|sel|active|cur|selected|pressed)\b|\[aria-|\[data-(?:state|active|selected|checked|pressed|highlighted|over)/

const CLOSING_RE = /\.closing(?![\w-])|\[data-closed\]|\[data-state=['"]?closed['"]?\]|\[data-ending-style\]/
const EXIT_ANY_RE =
  /\.(?:closing|leaving)(?![\w-])|\[data-closed\]|\[data-state=['"]?closed['"]?\]|\[data-ending-style\]/

const hits = (line, re) => (line.match(re) ?? []).length

/** 按顶层分隔符切分字符串（忽略括号、方括号与引号内部）。 */
function splitTop(text, sep) {
  const out = []
  let depth = 0
  let quote = ''
  let cur = ''
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quote) {
      cur += ch
      if (ch === '\\' && i + 1 < text.length) cur += text[++i]
      else if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      cur += ch
      continue
    }
    if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1)
    const isSep = sep === ' ' ? /\s/.test(ch) : ch === sep
    if (depth === 0 && isSep) {
      const trimmed = cur.trim()
      if (trimmed) out.push(trimmed)
      cur = ''
      continue
    }
    cur += ch
  }
  const tail = cur.trim()
  if (tail) out.push(tail)
  return out
}

function nestSelectors(parents, sel) {
  const own = splitTop(sel, ',')
  if (!parents.length) return own
  const out = []
  for (const p of parents) for (const c of own) out.push(c.includes('&') ? c.replaceAll('&', p) : `${p} ${c}`)
  return out
}

function pxNumber(token) {
  const m = /^(-?(?:\d+\.?\d*|\.\d+))(px)?$/.exec(token.trim())
  if (!m) return null
  if (!m[2] && Number(m[1]) !== 0) return null
  return Number(m[1])
}

function pxStrict(token) {
  const m = /^(-?[\d.]+)px$/.exec(token.trim())
  return m ? Number(m[1]) : null
}

/** 解析 CSS 规则与声明（支持 CSS Nesting 与 @media/@supports/@layer/@container/@scope），跳过 keyframes 等。 */
function parseCssRules(file, text) {
  const rules = []
  const stack = []
  const lines = text.split('\n')
  let seg = ''
  let segLine = 1
  let line = 1
  let depth = 0
  let allow = false

  const lineOk = (ln) =>
    (ln >= 1 && ln <= lines.length && OK.test(lines[ln - 1])) ||
    (ln >= 2 && ln <= lines.length && OK.test(lines[ln - 2]))

  const flushDecl = () => {
    const s = seg.trim()
    seg = ''
    const top = stack.at(-1)
    if (!top || top.kind !== 'rule') {
      allow = false
      return
    }
    const colon = s.indexOf(':')
    if (colon > 0 && !s.startsWith('@')) {
      const raw = s.slice(colon + 1).trim()
      top.rule.decls.push({
        prop: s.slice(0, colon).trim().toLowerCase(),
        value: raw.replace(/!\s*important\s*$/i, '').trim(),
        raw,
        line: segLine,
        allowed: allow || lineOk(segLine),
      })
    }
    allow = false
  }

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2)
      const comment = text.slice(i, end < 0 ? text.length : end + 2)
      line += comment.split('\n').length - 1
      if (!seg.trim() && OK.test(comment)) allow = true
      i = end < 0 ? text.length : end + 1
      continue
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1
      while (j < text.length && text[j] !== ch) j += text[j] === '\\' ? 2 : 1
      const str = text.slice(i, Math.min(j + 1, text.length))
      line += str.split('\n').length - 1
      seg += str
      i = j
      continue
    }
    if (ch === '\n') line++
    if (depth === 0 && !seg.trim() && !/\s/.test(ch)) segLine = line
    if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1)
    if (depth > 0) {
      seg += ch
      continue
    }
    if (ch === '{') {
      const prelude = seg.trim()
      seg = ''
      const parent = stack.findLast((b) => b.kind === 'rule')
      if (stack.some((b) => b.kind === 'skip')) stack.push({ kind: 'skip' })
      else if (prelude.startsWith('@')) {
        const holds = /^@(media|supports|layer|container|scope|document)\b/i.test(prelude)
        stack.push({ kind: holds ? 'group' : 'skip' })
      } else {
        const rule = {
          file,
          line: segLine,
          selectors: nestSelectors(parent ? parent.rule.selectors : [], prelude.replace(/\s+/g, ' ')),
          decls: [],
          allowed: allow || lineOk(segLine),
        }
        rules.push(rule)
        stack.push({ kind: 'rule', rule })
      }
      allow = false
    } else if (ch === ';') {
      flushDecl()
    } else if (ch === '}') {
      flushDecl()
      stack.pop()
      allow = false
    } else {
      seg += ch
    }
  }
  return rules
}

function subjectOf(sel) {
  const parts = splitTop(sel.replace(/\s*([>+~])\s*/g, ' '), ' ')
  return parts.at(-1) ?? ''
}

/** Tern shadows.ts：非内阴影的负 spread (< -blur/3) 与带色相 token 的投射阴影（不含已由 COLOR_FN 计数的裸色字面量）。 */
function countShadowShapeInRules(rules) {
  let n = 0
  for (const rule of rules) {
    if (rule.allowed) continue
    for (const d of rule.decls) {
      if (d.allowed || d.prop !== 'box-shadow') continue
      for (const layerText of splitTop(d.value, ',')) {
        const tokens = splitTop(layerText, ' ')
        if (tokens.includes('inset')) continue
        const lengths = []
        const colors = []
        let skip = false
        for (const t of tokens) {
          const val = pxNumber(t)
          if (val !== null) lengths.push(val)
          else if (/^(calc|max|min|clamp)\(/.test(t)) {
            skip = true
            break
          } else colors.push(t)
        }
        if (skip || lengths.length < 2) continue
        const [x, y, blur = 0, spread = 0] = lengths
        if (blur > 0 && spread < -blur / 3 - 1e-6) {
          n++
        } else if ((x !== 0 || y !== 0 || blur !== 0) && HUE_SHADOW_TOKEN.test(colors.join(' '))) {
          n++
        }
      }
    }
  }
  return n
}

/** Tern controls.ts：交互控件的胶囊圆角、静止态底色+1px内环、落影/渐变/毛玻璃。 */
function countControlsInRules(rules) {
  let n = 0
  for (const rule of rules) {
    if (rule.allowed || !rule.decls.length) continue
    const sels = rule.selectors.filter((s) => !/\b(fold|latest|toast)\b/.test(s))
    const subjects = []
    for (const s of sels) {
      const sub = subjectOf(s)
      if (sub.includes('::')) continue
      const stripped = sub.replace(/:[\w-]+(\([^)]*\))?/g, '')
      if (CONTROL_SEL.test(sub) && !CONTROL_EXEMPT.test(stripped) && !CONTROL_THUMBNAIL.test(sub)) {
        subjects.push(sub)
      }
    }
    if (!subjects.length) continue
    const atRest = subjects.some((sub) => !CONTROL_STATE.test(sub))
    const heightDecl = rule.decls.findLast((d) => d.prop === 'height' || d.prop === 'min-height')
    const height = heightDecl ? pxStrict(heightDecl.value) : null
    for (const d of rule.decls) {
      if (d.allowed) continue
      const v = d.value.trim()
      if (d.prop === 'border-radius') {
        if (/\b(999|9999)px\b|\b(50|100)%/.test(v)) n++
        else if (height) {
          const rmax = Math.max(...v.split(/\s+/).map((x) => pxStrict(x) ?? 0))
          if (rmax * 2 >= height) n++
        }
      } else if (d.prop === 'box-shadow' && v !== 'none') {
        for (const layerText of splitTop(v, ',')) {
          if (
            !/\binset\b/.test(layerText) &&
            !/^\s*(none|0)\s*$/.test(layerText) &&
            !/^\s*0(px)?\s+0(px)?\s+0(px)?\s+[\d.]+px\b/.test(layerText) &&
            !/^\s*var\(/.test(layerText)
          ) {
            n++
            break
          }
        }
      } else if (/^background(-image)?$/.test(d.prop) && v.includes('gradient(')) {
        n++
      } else if (d.prop === 'backdrop-filter' && v !== 'none') {
        n++
      }
    }
    if (atRest) {
      const fill = rule.decls.find(
        (d) =>
          !d.allowed &&
          /^background(-color)?$/.test(d.prop) &&
          !/^(none|transparent|unset|initial)$/.test(d.value.trim()),
      )
      const ring = rule.decls.find(
        (d) => !d.allowed && d.prop === 'box-shadow' && /inset\s+0(px)?\s+0(px)?\s+0(px)?\s+1px/.test(d.value),
      )
      if (fill && ring) n++
    }
  }
  return n
}

function skipIdent(s, i) {
  let pos = i
  while (pos < s.length && (/[\w-]/.test(s[pos]) || s[pos] === '\\')) pos += s[pos] === '\\' ? 2 : 1
  return pos
}

function parenGroup(s, open) {
  let depth = 0
  for (let i = open; i < s.length; i++) {
    if (s[i] === '(') depth++
    else if (s[i] === ')' && --depth === 0) return [s.slice(open + 1, i), i + 1]
  }
  return [s.slice(open + 1), s.length]
}

const specVal = (a, b, c) => a * 1_000_000 + b * 1_000 + c

function specificity(sel) {
  let total = 0
  let i = 0
  while (i < sel.length) {
    const ch = sel[i]
    if (ch === '#') {
      total += specVal(1, 0, 0)
      i = skipIdent(sel, i + 1)
    } else if (ch === '.') {
      total += specVal(0, 1, 0)
      i = skipIdent(sel, i + 1)
    } else if (ch === '[') {
      total += specVal(0, 1, 0)
      const end = sel.indexOf(']', i)
      i = end >= 0 ? end + 1 : sel.length
    } else if (ch === ':') {
      const element = sel[i + 1] === ':'
      const start = i + (element ? 2 : 1)
      const end = skipIdent(sel, start)
      const name = sel.slice(start, end).toLowerCase()
      let args = null
      i = end
      if (sel[i] === '(') [args, i] = parenGroup(sel, i)
      if (element || ['before', 'after', 'first-line', 'first-letter'].includes(name)) total += specVal(0, 0, 1)
      else if (name === 'where') total += 0
      else if (['is', 'not', 'has', 'matches'].includes(name) && args !== null) {
        total += Math.max(0, ...splitTop(args, ',').map(specificity))
      } else total += specVal(0, 1, 0)
    } else if (/[a-zA-Z_-]/.test(ch) || ch.charCodeAt(0) > 127) {
      total += specVal(0, 0, 1)
      i = skipIdent(sel, i)
    } else {
      i++
    }
  }
  return total
}

function compounds(sel) {
  const out = []
  let depth = 0
  let cur = ''
  for (const ch of sel) {
    if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth--
    if (depth === 0 && /[\s>+~]/.test(ch)) {
      if (cur) out.push(cur)
      cur = ''
      continue
    }
    cur += ch
  }
  if (cur) out.push(cur)
  return out
}

const closesCompound = (comp) => CLOSING_RE.test(comp.replace(/:not\([^)]*\)/g, ''))

function subjectTokens(comp) {
  const out = []
  let i = 0
  while (i < comp.length) {
    const ch = comp[i]
    if (ch === '.' || ch === '#') {
      const end = skipIdent(comp, i + 1)
      const tok = comp.slice(i, end)
      if (tok !== '.closing' && tok !== '.leaving') out.push(tok)
      i = end
    } else if (ch === '[') {
      const end = comp.indexOf(']', i)
      const attr = comp.slice(i, end < 0 ? comp.length : end + 1)
      const m = /^\[data-slot=['"]?([^'"\]]+)['"]?\]$/.exec(attr)
      if (m) out.push(`[data-slot=${m[1]}]`)
      i = end >= 0 ? end + 1 : comp.length
    } else if (ch === ':') {
      const start = i + (comp[i + 1] === ':' ? 2 : 1)
      const end = skipIdent(comp, start)
      const name = comp.slice(start, end).toLowerCase()
      i = end
      if (comp[i] === '(') {
        const [args, next] = parenGroup(comp, i)
        if (name === 'is' || name === 'matches') {
          for (const alt of splitTop(args, ',')) out.push(...subjectTokens(alt))
        }
        i = next
      }
    } else {
      i++
    }
  }
  return out
}

const MUTEX_ATTR_PAIRS = [
  ['data-open', 'data-closed'],
  ['data-starting-style', 'data-ending-style'],
]

function normalizeAttr(raw) {
  const m = /^\[\s*([a-zA-Z0-9_-]+)(?:\s*=\s*(?:'([^']*)'|"([^"]*)"|([^\s\]]+))(?:\s+[is])?)?\s*\]$/.exec(raw)
  if (!m) return null
  return { name: m[1].toLowerCase(), value: m[2] ?? m[3] ?? m[4] ?? null }
}

function parseCompound(comp) {
  let tag = null
  const classes = new Set()
  const ids = new Set()
  const attrs = new Map()
  const negated = []
  let i = 0
  while (i < comp.length) {
    const ch = comp[i]
    if (ch === '.') {
      const end = skipIdent(comp, i + 1)
      classes.add(comp.slice(i, end))
      i = end
    } else if (ch === '#') {
      const end = skipIdent(comp, i + 1)
      ids.add(comp.slice(i, end))
      i = end
    } else if (ch === '[') {
      const end = comp.indexOf(']', i)
      const parsed = normalizeAttr(comp.slice(i, end < 0 ? comp.length : end + 1))
      if (parsed) {
        const set = attrs.get(parsed.name) ?? new Set()
        set.add(parsed.value)
        attrs.set(parsed.name, set)
      }
      i = end >= 0 ? end + 1 : comp.length
    } else if (ch === ':') {
      const start = i + (comp[i + 1] === ':' ? 2 : 1)
      const end = skipIdent(comp, start)
      const name = comp.slice(start, end).toLowerCase()
      i = end
      if (comp[i] === '(') {
        const [args, next] = parenGroup(comp, i)
        if (name === 'not') {
          for (const alt of splitTop(args, ',')) {
            const trimmed = alt.trim()
            if (/^\.[_a-zA-Z][\w-]*$/.test(trimmed)) negated.push({ kind: 'class', name: trimmed, value: null })
            else if (/^#[_a-zA-Z][\w-]*$/.test(trimmed)) negated.push({ kind: 'id', name: trimmed, value: null })
            else if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
              const parsed = normalizeAttr(trimmed)
              if (parsed) negated.push({ kind: 'attr', name: parsed.name, value: parsed.value })
            }
          }
        }
        i = next
      }
    } else if (i === 0 && /[a-zA-Z_-]/.test(ch)) {
      const end = skipIdent(comp, i)
      tag = comp.slice(i, end).toLowerCase()
      i = end
    } else {
      i++
    }
  }
  return { tag, classes, ids, attrs, negated }
}

function satisfiesNegation(neg, info) {
  if (neg.kind === 'class') return info.classes.has(neg.name)
  if (neg.kind === 'id') return info.ids.has(neg.name)
  const vals = info.attrs.get(neg.name)
  if (!vals) return false
  return neg.value === null ? true : vals.has(neg.value)
}

function compoundsCanCoMatch(a, b) {
  if (a.tag && b.tag && a.tag !== b.tag) return false
  for (const [x, y] of MUTEX_ATTR_PAIRS) {
    if ((a.attrs.has(x) && b.attrs.has(y)) || (a.attrs.has(y) && b.attrs.has(x))) return false
  }
  for (const [name, valsA] of a.attrs) {
    const valsB = b.attrs.get(name)
    if (!valsB) continue
    const exactA = [...valsA].filter((v) => v !== null)
    const exactB = [...valsB].filter((v) => v !== null)
    if (exactA.length && exactB.length && !exactA.some((v) => exactB.includes(v))) return false
  }
  for (const neg of a.negated) if (satisfiesNegation(neg, b)) return false
  for (const neg of b.negated) if (satisfiesNegation(neg, a)) return false
  return true
}

function coversExit(broader, target) {
  if (broader.sel === target.sel) return true
  if (broader.parts.length > 1) return false
  const b = broader.info
  const t = target.info
  if (b.tag && b.tag !== t.tag) return false
  for (const c of b.classes) if (!t.classes.has(c)) return false
  for (const id of b.ids) if (!t.ids.has(id)) return false
  for (const [name, vals] of b.attrs) {
    const tVals = t.attrs.get(name)
    if (!tVals) return false
    for (const v of vals) if (v !== null && !tVals.has(v)) return false
  }
  return b.negated.length === 0
}

/** Tern exits.ts：跨表检查入场 animation 是否压过同一元素的退场规则；返回 { [file]: count }。 */
export function countCssExits(sheets) {
  const rules = []
  for (const sheet of sheets) rules.push(...parseCssRules(sheet.file, sheet.text))
  const exitRules = []
  rules.forEach((rule, order) => {
    const animates = rule.decls.some((d) => d.prop === 'animation' || d.prop === 'animation-name')
    if (!animates) return
    for (const sel of rule.selectors) {
      const parts = compounds(sel)
      if (!parts.length || !parts.some(closesCompound)) continue
      const tail = parts.at(-1)
      const sub = new Set(subjectTokens(tail))
      if (sub.size) {
        exitRules.push({
          sel,
          parts,
          info: parseCompound(tail),
          subject: sub,
          spec: specificity(sel),
          file: rule.file,
          order,
        })
      }
    }
  })
  const counts = {}
  rules.forEach((rule, order) => {
    if (rule.allowed || !rule.decls.some((d) => !d.allowed && (d.prop === 'animation' || d.prop === 'animation-name')))
      return
    for (const sel of rule.selectors) {
      const parts = compounds(sel)
      if (!parts.length || parts.some(closesCompound)) continue
      const tail = parts.at(-1)
      const sub = subjectTokens(tail)
      if (!sub.length) continue
      const entryInfo = parseCompound(tail)
      const applies = exitRules.filter(
        (e) =>
          ([...e.subject].every((t) => sub.includes(t)) || sub.every((t) => e.subject.has(t))) &&
          compoundsCanCoMatch(e.info, entryInfo),
      )
      if (!applies.length) continue
      const s = specificity(sel)
      const safe = (e) => e.spec > s || (e.spec === s && e.file === rule.file && e.order > order)
      const beaten = applies.some((e) => !safe(e) && !applies.some((e2) => safe(e2) && coversExit(e2, e)))
      if (!beaten) continue
      counts[rule.file] = (counts[rule.file] ?? 0) + 1
      break
    }
  })
  return counts
}

/** Tern scopes.ts：跨样式表检查裸类名冲突；返回 { [file]: count }。 */
export function countCssScopes(sheets) {
  const uses = new Map()
  for (const sheet of sheets) {
    const owner = sheet.file.replace(/\.css$/, '')
    for (const rule of parseCssRules(sheet.file, sheet.text)) {
      if (rule.allowed || !rule.decls.length) continue
      for (const sel of rule.selectors) {
        const positive = sel.replace(/:not\([^()]*\)/g, '').replace(/\[[^\]]*\]/g, '')
        const classes = new Set([...positive.matchAll(/\.([_a-zA-Z][\w-]*)/g)].map((m) => m[1]))
        const bareMatch = /^\.([_a-zA-Z][\w-]*)(?::[\w-]+(?:\([^()]*\))?)*$/.exec(sel)
        const parts = positive.split(/[\s>+~]+/)
        for (const name of classes) {
          const compound = parts.some((part) => {
            const names = [...part.matchAll(/\.([_a-zA-Z][\w-]*)/g)].map((m) => m[1])
            return names.includes(name) && new Set(names).size > 1
          })
          const list = uses.get(name) ?? []
          list.push({ file: sheet.file, owner, bare: bareMatch?.[1] === name, compound })
          uses.set(name, list)
        }
      }
    }
  }
  const counts = {}
  for (const list of uses.values()) {
    const seen = new Set()
    for (const bare of list.filter((u) => u.bare)) {
      for (const other of list) {
        if (bare.owner === other.owner || (!other.bare && !other.compound)) continue
        const key = other.bare
          ? [bare.owner, other.owner].toSorted(byCodePoint).join(':')
          : `${bare.owner}:${other.owner}`
        if (seen.has(key)) continue
        seen.add(key)
        counts[bare.file] = (counts[bare.file] ?? 0) + 1
        if (other.bare) counts[other.file] = (counts[other.file] ?? 0) + 1
      }
    }
  }
  return counts
}

function countImportantInRules(rules) {
  let n = 0
  for (const rule of rules) {
    if (rule.allowed) continue
    for (const d of rule.decls) if (!d.allowed && /!\s*important\b/i.test(d.raw)) n++
  }
  return n
}

/** 一段源码在十类上的处数；单测用它证明检查器自己能红。 */
export function countText(text, file = '') {
  const lines = text.split('\n')
  const out = {
    scale: 0,
    shadow: 0,
    literal: 0,
    nudge: 0,
    stripe: 0,
    caps: 0,
    control: 0,
    exit: 0,
    scope: 0,
    important: 0,
  }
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
  if (!file || file.endsWith('.css')) {
    const cssFile = file || 'inline.css'
    const rules = parseCssRules(cssFile, text)
    out.shadow += countShadowShapeInRules(rules)
    out.control += countControlsInRules(rules)
    out.important += countImportantInRules(rules)
    if (!file) {
      const exits = countCssExits([{ file: cssFile, text }])
      out.exit += exits[cssFile] ?? 0
    }
  }
  return out
}

/** 当前计数：{ scale: { 文件: n }, … }，只列 n > 0 的文件。 */
export function scan() {
  const counts = Object.fromEntries(KINDS.map((k) => [k, {}]))
  const cssSheets = []
  for (const path of walk(SRC)) {
    const file = relative(ROOT, path).replaceAll('\\', '/')
    const text = readFileSync(path, 'utf8')
    if (isCuviiSource(file, text)) continue
    if (file.endsWith('.css')) cssSheets.push({ file, text })
    const got = countText(text, file)
    for (const kind of KINDS) if (got[kind] > 0) counts[kind][file] = got[kind]
  }
  const exits = countCssExits(cssSheets)
  for (const [file, n] of Object.entries(exits).toSorted(([a], [b]) => byCodePoint(a, b))) {
    if (n > 0) counts.exit[file] = n
  }
  const scopes = countCssScopes(cssSheets)
  for (const [file, n] of Object.entries(scopes).toSorted(([a], [b]) => byCodePoint(a, b))) {
    if (n > 0) counts.scope[file] = n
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
