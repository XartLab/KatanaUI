// SPDX-License-Identifier: MIT
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { groups, inspect, ROOT } from './rules.mjs'

export const paths = Object.fromEntries(
  ['arch', 'motion', 'design'].map((group) => [
    group,
    join(ROOT, group === 'arch' ? 'scripts' : 'src', group + '-baseline.json'),
  ]),
)
export const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
export const serialize = (base) => JSON.stringify(base, null, 2) + '\n'

export function allowed(base) {
  const list = base.allow ?? []
  for (const a of list)
    if (!a.why?.trim()) throw new Error(`arch-baseline.json 的 allow 里 ${a.kind} ${a.key} 没写原因`)
  return new Set(list.map((a) => a.kind + ' ' + a.key))
}
export function compareCounts(now, base, kinds = Object.keys(now), field = 'key') {
  const ok = allowed(base)
  const over = []
  const under = []
  for (const kind of kinds) {
    const previous = base[kind] ?? {}
    const current = now[kind] ?? {}
    for (const key of new Set([...Object.keys(previous), ...Object.keys(current)])) {
      const n = current[key] ?? 0
      const b = previous[key] ?? 0
      const row = { kind, [field]: key, n, base: b }
      if (n > b && !ok.has(kind + ' ' + key)) over.push(row)
      if (n < b) under.push(row)
    }
  }
  return { over, under }
}
export function lower(base, counts) {
  const next = structuredClone(base)
  for (const { kind, key, n } of compareCounts(counts, base).under) {
    if (n) next[kind][key] = n
    else delete next[kind][key]
  }
  return next
}

export function ratchet(group, hints = {}) {
  const active = groups[group]
  const KINDS = active.map((r) => r.id)
  const BASELINE_PATH = paths[group]
  const scan = (options) => inspect(active, options?.exports).counts
  const readBaseline = () => read(BASELINE_PATH)
  const compare = (now, base) => compareCounts(now, base, KINDS, group === 'arch' ? 'key' : 'file')
  async function run() {
    const fresh = group === 'arch' && process.argv.includes('--fresh-props')
    const now = scan(fresh ? { exports: (await import('./docs-props.mjs')).generate() } : undefined)
    if (process.argv.includes('--init')) {
      if (existsSync(BASELINE_PATH) || group === 'arch') throw new Error('基线已存在，只能 --lower')
      writeFileSync(BASELINE_PATH, serialize(now), { flag: 'wx' })
    }
    if (process.argv.includes('--lower')) writeFileSync(BASELINE_PATH, serialize(lower(readBaseline(), now)))
    const { over, under } = compare(now, readBaseline())
    for (const kind of KINDS)
      console.log(
        kind,
        group === 'arch' ? Object.keys(now[kind]).length : Object.values(now[kind]).reduce((a, b) => a + b, 0),
      )
    for (const o of over)
      console.log(
        `多了 ${o.kind} ${o.file ?? o.key}: ${o.base} → ${o.n}` + (hints[o.kind] ? `（${hints[o.kind]}）` : ''),
      )
    for (const u of under) console.log(`少了 ${u.kind} ${u.file ?? u.key}: ${u.base} → ${u.n}（跑 --lower 收紧）`)
    if (over.length) process.exitCode = 1
  }
  return { KINDS, BASELINE_PATH, scan, compare, readBaseline, run }
}
