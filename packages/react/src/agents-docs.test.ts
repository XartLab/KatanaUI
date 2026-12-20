// SPDX-License-Identifier: MIT
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'

// AGENTS.md 只放常驻规则，细则在 docs/agents/（#520）：入口里的链接都要通、每一页都要被入口链到、入口不许又长回去。
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const entry = readFileSync(resolve(root, 'AGENTS.md'), 'utf8')
const MAX_ENTRY_LINES = 70

const linksOf = (md: string) => [...md.matchAll(/\]\(([^)#\s]+\.md)\)/g)].map((m) => m[1]!)

describe('AGENTS.md 渐进式披露', () => {
  it('入口里的 md 链接都指到存在的文件', () => {
    const missing = linksOf(entry).filter((l) => !existsSync(resolve(root, l)))
    expect(missing).toEqual([])
  })

  it('docs/agents 下每一页都被入口链到，不留没人读的页', () => {
    const pages = readdirSync(resolve(root, 'docs/agents')).filter((f) => f.endsWith('.md'))
    const linked = new Set(linksOf(entry).map((l) => l.replace('docs/agents/', '')))
    expect(pages.filter((p) => !linked.has(p))).toEqual([])
  })

  it(`入口不超过 ${MAX_ENTRY_LINES} 行：新细则写进 docs/agents 的页，不往入口加`, () => {
    expect(entry.split('\n').length).toBeLessThanOrEqual(MAX_ENTRY_LINES)
  })

  it('各页里的相对链接也都通', () => {
    const dir = resolve(root, 'docs/agents')
    const broken = readdirSync(dir)
      .filter((f) => f.endsWith('.md'))
      .flatMap((f) =>
        linksOf(readFileSync(resolve(dir, f), 'utf8'))
          .filter((l) => !existsSync(resolve(dir, l)))
          .map((l) => `${f}: ${l}`),
      )
    expect(broken).toEqual([])
  })
})
