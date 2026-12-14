// SPDX-License-Identifier: MIT
// #461 M1：文档页一页一个文件。文件名就是页 id、目录就是分组，order 不重复（重复了两页的先后就不定）。
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vite-plus/test'
import { PAGES } from './registry.ts'

const docsDir = join(import.meta.dirname, 'docs')
const files = readdirSync(docsDir, { recursive: true })
  .map((f) => String(f).replaceAll('\\', '/'))
  .filter((f) => f.endsWith('.ts') && f.includes('/'))

describe('gallery/docs', () => {
  test('每个页文件都进了 PAGES，没有多也没有少', () => {
    expect(PAGES.map((p) => `${p.group}/${p.id}.ts`).toSorted()).toEqual(files.toSorted())
  })

  test('order 不重复，PAGES 按 order 排好', () => {
    const orders = PAGES.map((p) => p.order)
    expect(new Set(orders).size).toBe(orders.length)
    expect(orders).toEqual(orders.toSorted((a, b) => a - b))
  })
})
