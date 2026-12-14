// SPDX-License-Identifier: MIT
// 汇总 gallery/docs/<group>/<id>.ts 成 gallery/docs/index.generated.ts（#461 M1）。生成物不提交：加页只新增一个文件，不改共享文件。
// 内容没变就不写，dev 的监听与任务缓存不会被白白触发。
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const docsDir = join(dirname(fileURLToPath(import.meta.url)), '../gallery/docs')
const out = join(docsDir, 'index.generated.ts')

export function genDocsIndex() {
  const files = readdirSync(docsDir, { recursive: true })
    .map(String)
    .filter((f) => f.endsWith('.ts') && f.includes('/') && !f.endsWith('.test.ts'))
    .map((f) => f.replaceAll('\\', '/'))
    .toSorted()
  const lines = [
    '// 生成文件（scripts/gen-docs-index.mjs），不提交，不手改。',
    "import type { DocPage } from '../registry.ts'",
    ...files.map((f, i) => `import p${i} from './${f}'`),
    '',
    `export const DOC_PAGES: readonly DocPage[] = [${files.map((_, i) => `p${i}`).join(', ')}]`,
    '',
  ]
  const text = lines.join('\n')
  if (!existsSync(out) || readFileSync(out, 'utf8') !== text) writeFileSync(out, text)
  return files.length
}

if (process.argv[1] && relative(process.argv[1], fileURLToPath(import.meta.url)) === '') genDocsIndex()
