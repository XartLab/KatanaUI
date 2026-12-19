// SPDX-License-Identifier: MIT
// 汇总 gallery/docs/<group>/<id>.ts 成 gallery/docs/index.generated.ts（#461 M1）。生成物不提交：加页只新增一个文件，不改共享文件。
// 内容没变就不写，dev 的监听与任务缓存不会被白白触发。
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const docsDir = join(dirname(fileURLToPath(import.meta.url)), '../gallery/docs')
const out = join(docsDir, 'index.generated.ts')

/**
 * 从 readdirSync(recursive) 的结果里挑页文件。Windows 上返回的是 forms\button.ts，
 * 先统一成正斜杠再判断在不在子目录里，否则全部被滤掉、DOC_PAGES 为空（#462 Codex 审查）。
 */
export const pickDocPageFiles = (entries) =>
  entries
    .map((f) => String(f).replaceAll('\\', '/'))
    .filter((f) => f.endsWith('.ts') && f.includes('/') && !f.endsWith('.test.ts'))
    .toSorted()

/** 页文件，相对 gallery/docs，形如 cn/breadth-dial.ts；文件名就是页 id。 */
export const docPageFiles = () => pickDocPageFiles(readdirSync(docsDir, { recursive: true }))

export const docPageIds = () => docPageFiles().map((f) => f.slice(f.lastIndexOf('/') + 1, -3))

/**
 * fast 的 e2e 挑页：改动文件名（去掉 -model 后缀）就是页 id 的，算「件自己那页」。
 * 页 id 来自 gallery/docs 的文件名；以前正则扫 registry.ts 的 id 行，页搬走后恒为空（#462 Codex 审查）。
 */
export const ownDocPageIds = (changed, ids = docPageIds()) => {
  const pages = new Set(ids)
  const own = new Set(changed.map((f) => /([a-z0-9-]+?)(?:-model)?\.(?:tsx?|css)$/.exec(f)?.[1]).filter(Boolean))
  return [...own].filter((id) => pages.has(id))
}

export function genDocsIndex() {
  const files = docPageFiles()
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

/** 汇总表照写；属性表（props.generated.json，不提交）缺了才生成，约 7 秒，平时由 fast 与 docs-check 更新。 */
export function ensureGenerated() {
  genDocsIndex()
  if (!existsSync(join(dirname(docsDir), 'props.generated.json')))
    spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'docs-props.mjs')], { stdio: 'inherit' })
}

if (process.argv[1] && relative(process.argv[1], fileURLToPath(import.meta.url)) === '') ensureGenerated()
