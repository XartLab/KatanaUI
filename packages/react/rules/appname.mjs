// SPDX-License-Identifier: MIT
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { applyEdits, visitTs, postcss } from '../scripts/rule-ast.mjs'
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

export function shipped(ROOT) {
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

      rows.push({ file: key, path, relPath, text: readFileSync(path, 'utf8') })
    }
  }
  return rows
}
function find({ text, file, relPath = file }) {
  const hits = [...text.matchAll(APP_NAME_RE)].map((m) => ({
    line: text.slice(0, m.index).split('\n').length,
    index: m.index,
    value: m[0],
  }))
  if (!hits.length) return hits
  const code = appNameCodeViolations(text, relPath)
  if (code) hits.push({ key: file + ' (code)', n: code, value: '运行时或公开文档' })
  return hits
}
export default {
  id: 'appname',
  domain: 'shipped',
  why: '随包代码不绑定宿主应用',
  file: 'src/x.ts',
  find,
  fix(input, hits = find(input)) {
    const { file, text } = input
    const ranges = new Map()
    const add = (start, end) => ranges.set(start, end)
    if (file.endsWith('.css'))
      postcss.parse(text).walkComments((c) => {
        add(c.source.start.offset, c.source.end.offset)
      })
    else if (/\.[cm]?[jt]sx?$/.test(file))
      visitTs(input, (node, ts) => {
        for (const range of [
          ...(ts.getLeadingCommentRanges(text, node.pos) ?? []),
          ...(ts.getTrailingCommentRanges(text, node.end) ?? []),
        ])
          add(range.pos, range.end)
      })
    else if (/\.(md|txt)$/.test(file)) add(0, text.length)
    const edits = []
    for (const hit of hits) {
      const start = hit.index
      if (start === undefined || ![...ranges].some(([a, b]) => start >= a && start < b)) continue
      const end = start + hit.value.length
      // 仓库名连着工单、提交或文件路径时是出处，不能改成无法追溯的泛称。
      if (/[:@]/.test(text[start - 1] ?? '') || /^\s*(?:#\d|提交|src\/|packages\/)/.test(text.slice(end))) continue
      if (text[start - 1] === '/' && text[start - 2] !== '/') continue
      if (/[./]/.test(text[end] ?? '') || (/`/.test(text.split('\n')[hit.line - 1]) && file.endsWith('.md'))) continue
      edits.push({ start, end, replacement: '宿主工作台' })
    }
    return applyEdits(text, edits)
  },
  bad: '// 来自 KATANAview 的数据',
  good: '// 来自 宿主工作台 的数据',
}
