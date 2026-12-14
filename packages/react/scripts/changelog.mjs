// SPDX-License-Identifier: MIT
// 发版时把 changes/*.md 并进 CHANGELOG.md（#461）：一个改动一个文件，PR 之间不再争 [Unreleased] 那一段。
// 用法：node scripts/changelog.mjs vX.Y.Z [--date YYYY-MM-DD]；node scripts/changelog.mjs --check 只查文件格式。
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

let rootDir
const root = () => (rootDir ??= execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim())
const SECTIONS = ['Added', 'Changed', 'Fixed']

export function parseChange(name, text) {
  const [head, ...rest] = text.replaceAll('\r\n', '\n').split('\n')
  const section = head.trim()
  if (!SECTIONS.includes(section))
    throw new Error(`changes/${name}：第一行要是 ${SECTIONS.join(' / ')}，现在是「${section}」`)
  const body = rest.join('\n').trim()
  if (!body) throw new Error(`changes/${name}：没有条目`)
  return { section, body }
}

/** 一段 markdown 按 `### 段名` 切开；段名以外的零散行（段前的）归到 Changed。 */
function sectionsOf(text) {
  const out = new Map()
  let current = 'Changed'
  for (const line of text.split('\n')) {
    const head = /^### (\w+)\s*$/.exec(line)
    if (head) {
      current = head[1]
      continue
    }
    out.set(current, [...(out.get(current) ?? []), line])
  }
  return out
}

export function fold(changelog, version, date, changes) {
  const mark = '## [Unreleased]'
  const at = changelog.indexOf(mark)
  if (at < 0) throw new Error('CHANGELOG.md 里找不到 ## [Unreleased]')
  const v = version.replace(/^v/, '')
  if (changelog.includes(`## [${v}]`)) throw new Error(`CHANGELOG.md 里已经有 ${v}`)
  const next = changelog.indexOf('\n## ', at + mark.length)
  const old = sectionsOf(changelog.slice(at + mark.length, next < 0 ? undefined : next))
  for (const c of changes) old.set(c.section, [...(old.get(c.section) ?? []), '', c.body])
  const order = [...SECTIONS, ...[...old.keys()].filter((k) => !SECTIONS.includes(k))]
  const block = order
    .flatMap((s) => {
      const body = (old.get(s) ?? [])
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
      return body ? [`### ${s}\n\n${body}`] : []
    })
    .join('\n\n')
  return `${changelog.slice(0, at)}${mark}\n\n## [${v}] - ${date}\n\n${block}\n${next < 0 ? '' : changelog.slice(next)}`
}

const read = () =>
  readdirSync(join(root(), 'changes'))
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .toSorted()
    .map((f) => ({ file: f, ...parseChange(f, readFileSync(join(root(), 'changes', f), 'utf8')) }))

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  if (args.includes('--check')) {
    console.log(`changes/：${read().length} 条，格式都对`)
  } else {
    const version = args.find((a) => /^v?\d+\.\d+\.\d+/.test(a))
    if (!version) throw new Error('用法：node scripts/changelog.mjs vX.Y.Z')
    const date = args.includes('--date') ? args[args.indexOf('--date') + 1] : new Date().toISOString().slice(0, 10)
    const changes = read()
    const path = join(root(), 'CHANGELOG.md')
    writeFileSync(path, fold(readFileSync(path, 'utf8'), version, date, changes))
    for (const c of changes) rmSync(join(root(), 'changes', c.file))
    console.log(`CHANGELOG.md：并进 ${changes.length} 条到 ${version}`)
  }
}
