// SPDX-License-Identifier: MIT
// AGENTS.md 只放常驻规则，细则在 docs/agents/（#520）：入口和各页里的 md 链接要通、每一页都要被入口链到、入口不许又长回去。
// 放在仓库根而不是 packages/react 里：包要能单独成仓库，不许写出包外的路径（packages/react/scripts/standalone.test.ts）。
// 用法：node scripts/check-agents-docs.mjs（根目录 pnpm test 会跑）
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const MAX_ENTRY_LINES = 70
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const entryText = readFileSync(resolve(root, 'AGENTS.md'), 'utf8')
const pagesDir = resolve(root, 'docs/agents')

const linksOf = (md) => [...md.matchAll(/\]\(([^)#\s]+\.md)\)/g)].map((m) => m[1])
const pages = readdirSync(pagesDir).filter((f) => f.endsWith('.md'))

const problems = []
for (const l of linksOf(entryText)) {
  if (!existsSync(resolve(root, l))) problems.push(`AGENTS.md 链到不存在的文件：${l}`)
}
const linked = new Set(linksOf(entryText).map((l) => l.replace('docs/agents/', '')))
for (const p of pages) {
  if (!linked.has(p)) problems.push(`docs/agents/${p} 没被 AGENTS.md 链到：加进「按任务读」的表，或删掉`)
}
// 入口只有根目录一份：别处再放一份 AGENTS.md，链接按它自己的目录解析就会断，内容也会跟根目录分叉（#521 评审）。
const copies = execFileSync('git', ['ls-files', '--', '*AGENTS.md'], { cwd: root, encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && f !== 'AGENTS.md')
for (const f of copies) problems.push(`${f} 是第二份入口：删掉，细则只写进 docs/agents/ 的页`)
const lines = entryText.split('\n').length
if (lines > MAX_ENTRY_LINES) {
  problems.push(`AGENTS.md ${lines} 行，超过 ${MAX_ENTRY_LINES}：新细则写进 docs/agents 的页，不往入口加`)
}
for (const p of pages) {
  for (const l of linksOf(readFileSync(resolve(pagesDir, p), 'utf8'))) {
    if (!existsSync(resolve(pagesDir, l))) problems.push(`docs/agents/${p} 链到不存在的文件：${l}`)
  }
}

if (problems.length) {
  console.error(problems.map((x) => `✗ ${x}`).join('\n'))
  process.exit(1)
}
console.log(`AGENTS.md 与 docs/agents 一致（入口 ${lines} 行，${pages.length} 页）`)
