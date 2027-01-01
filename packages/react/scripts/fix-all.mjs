// SPDX-License-Identifier: MIT
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { relative, join, sep, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { rules, inspect, ROOT, groups } from './rules.mjs'
import { read, lower, paths, serialize, compareCounts } from './rule-baselines.mjs'
import { report, summarize } from './rule-report.mjs'

const output = join(
  execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: ROOT, encoding: 'utf8' }).trim(),
  '.tmp',
  'fix-all',
)
const baseline = () => Object.assign({}, ...Object.values(paths).map(read))
const load = (path) => readFileSync(path, 'utf8')

export function plan(rule, rows) {
  const edits = new Map()
  if (rule.fix)
    for (const row of rows) {
      if (row.rule !== rule) continue
      const { input, hits } = row
      const next = rule.fix(input, hits)
      if (next !== input.text) edits.set(input.path, { before: input.text, next })
    }
  return edits
}

// 每条规则从上条通过后的文件开始，保留执行前已有的改动和前面规则的结果。
export function transaction(edits, verify) {
  const saved = new Map()
  function write(path, before, next) {
    if (load(path) !== before) throw new Error('扫描后文件有改动，重新运行即可：' + path)
    saved.set(path, before)
    writeFileSync(path, next)
  }
  try {
    for (const [path, { before, next }] of edits) write(path, before, next)
    return verify(write)
  } catch (error) {
    for (const [path, text] of saved) writeFileSync(path, text)
    throw error
  }
}

// 逐条验证时，后续规则可能仍有原先就超限的项。只有对应的全库计数断言可以暂时红。
export function pendingOnly(results, over) {
  const pending = new Set(
    over.map(({ kind }) => {
      const [group] = Object.entries(groups).find(([, list]) => list.some((r) => r.id === kind))
      return group === 'selector' ? 'selector-cost.test.ts' : group + '-ratchet.test.ts'
    }),
  )
  const failed = results.testResults.filter((suite) => suite.status === 'failed')
  return (
    failed.length > 0 &&
    !results.unhandledErrors?.length &&
    failed.every((suite) => {
      const name = suite.name.split(/[\\/]/).at(-1)
      const errors = suite.assertionResults.filter((a) => a.status === 'failed')
      if (!pending.has(name) || errors.length !== 1) return false
      return name === 'selector-cost.test.ts'
        ? errors[0].title === 'src 里一处都没有'
        : errors[0].title.startsWith('没有比基线多的：')
    })
  )
}

function gates(id, log, files = []) {
  const vp = join(ROOT, 'node_modules/vite-plus/bin/vp')
  const details = join(output, id + '-pending-' + process.pid + '.json')
  let pending = []
  const run = (step, cwd, bin, ...args) => {
    const result = spawnSync(process.execPath, [bin, ...args], {
      cwd,
      encoding: 'utf8',
      windowsHide: true,
      maxBuffer: 32 * 1024 * 1024,
    })
    const file = id + '-' + step + '.log'
    writeFileSync(join(output, file), (result.stdout ?? '') + (result.stderr ?? '') + (result.error?.message ?? ''))
    const entry = { id, step, file, status: result.status }
    log.push(entry)
    if (step === 'test' && pending.length && result.status === 1 && pendingOnly(read(details), pending)) {
      entry.pending = pending
      return
    }
    if (result.status !== 0) throw new Error(file + ' 校验失败')
  }
  const byPackage = Object.groupBy(files, (file) => (file.startsWith('..' + sep) ? file.split(sep)[1] : 'react'))
  function format(check) {
    for (const [pkg, paths] of Object.entries(byPackage)) {
      const cwd = pkg === 'react' ? ROOT : join(dirname(ROOT), pkg)
      const names = paths.map((path) => relative(cwd, join(ROOT, path)))
      run(pkg + (check ? '-format-check' : '-format'), cwd, vp, 'fmt', ...(check ? ['--check'] : []), ...names)
    }
  }
  return {
    format() {
      format(false)
    },
    verify(over = []) {
      pending = over
      format(true)
      run('check', ROOT, vp, 'check', 'scripts/fix-all.mjs', 'rules', ...(byPackage.react ?? []))
      run('test', ROOT, vp, 'test', 'run', ...(over.length ? ['--reporter=json', '--outputFile.json=' + details] : []))
      run('tsc', ROOT, 'node_modules/typescript/bin/tsc', '--noEmit', '-p', '.')
    },
  }
}

function tighten(counts, write) {
  for (const [group, path] of Object.entries(paths)) {
    const base = read(path)
    const selected = Object.fromEntries(groups[group].map(({ id }) => [id, counts[id]]))
    const next = lower(base, selected)
    if (serialize(next) !== serialize(base)) write(path, load(path), serialize(next))
  }
}

async function main() {
  mkdirSync(output, { recursive: true })
  const check = process.argv.includes('--check')
  const exports = (await import('./docs-props.mjs')).generate()
  const scan = () => inspect(rules, exports)
  const before = scan()
  let current = before
  const rollbacks = []
  const verification = []
  if (!check) {
    for (const rule of rules) {
      let files = []
      let count = 0
      try {
        const edits = plan(rule, current.rows)
        if (!edits.size) continue
        files = [...edits.keys()].map((path) => relative(ROOT, path))
        const gate = gates(rule.id, verification, files)
        count = [...edits].reduce((n, [path, { next }]) => {
          const row = current.rows.find((r) => r.rule === rule && r.input.path === path)
          return n + row.hits.length - rule.find({ ...row.input, text: next }).length
        }, 0)
        current = transaction(edits, (write) => {
          gate.format()
          const next = scan()
          count = summarize(current, baseline())[rule.id].count - summarize(next, baseline())[rule.id].count
          tighten(next.counts, write)
          const base = baseline()
          const { over } = compareCounts(next.counts, base)
          if (over.some(({ kind, key, n }) => n > (current.counts[kind][key] ?? 0)))
            throw new Error('本条改动新增了超基线项')
          gate.verify(over)
          return next
        })
      } catch (error) {
        rollbacks.push({ id: rule.id, count, error: error.message, files })
      }
    }
  }
  let failed = false
  if (!check && (!verification.length || rollbacks.at(-1)?.id === verification.at(-1)?.id)) {
    try {
      transaction(new Map(), (write) => {
        tighten(current.counts, write)
        gates('final', verification).verify()
      })
    } catch {
      failed = true
    }
  }
  const base = baseline()
  const { over } = compareCounts(current.counts, base)
  const result = report(before, current, base, over, rollbacks, verification)
  const path = join(output, check ? 'check.json' : verification[0]?.id === 'final' ? 'verify.json' : 'report.json')
  writeFileSync(path, serialize(result))
  console.log('规则                 原有  自动修  剩余  要人定(组)  退回')
  for (const row of result.summary)
    console.log(
      row.id.padEnd(19),
      ...[row.before, row.fixed, row.after, row.pending, row.reverted].map((n) => String(n).padStart(6)),
    )
  console.log(
    '超过基线',
    over.length,
    '校验失败',
    verification.filter((v) => v.status !== 0 && !v.pending).length,
    '明细',
    path,
  )
  if (failed || over.length || rollbacks.length) process.exitCode = 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
