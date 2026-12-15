// SPDX-License-Identifier: MIT
// #461 M1：文档页一页一个文件。文件名就是页 id、目录就是分组，order 不重复（重复了两页的先后就不定）。
import { describe, expect, test } from 'vite-plus/test'
import { docPageFiles, docPageIds, ownDocPageIds, pickDocPageFiles } from '../scripts/gen-docs-index.mjs'
import { PAGES } from './registry.ts'

const files = docPageFiles()

describe('gallery/docs', () => {
  test('每个页文件都进了 PAGES，没有多也没有少', () => {
    expect(PAGES.map((p) => `${p.group}/${p.id}.ts`).toSorted()).toEqual(files.toSorted())
  })

  test('页 id 不重复；fast 按文件名认页（docPageIds）与 PAGES 的 id 一致', () => {
    const ids = PAGES.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(docPageIds().toSorted()).toEqual(ids.toSorted())
  })

  test('order 不重复，PAGES 按 order 排好', () => {
    const orders = PAGES.map((p) => p.order)
    expect(new Set(orders).size).toBe(orders.length)
    expect(orders).toEqual(orders.toSorted((a, b) => a - b))
  })
})

describe('gen-docs-index 的纯函数（#462 Codex 审查）', () => {
  test('Windows 的反斜杠路径照样认成子目录里的页', () => {
    const entries = [
      'forms',
      'forms\\button.ts',
      'readouts\\lcd.ts',
      'ai\\agent-avatar.demo.tsx',
      'index.generated.ts',
      'x.test.ts',
    ]
    expect(pickDocPageFiles(entries)).toEqual(['forms/button.ts', 'readouts/lcd.ts'])
  })

  test('fast 认得出改动的件自己那页（页 id 取 gallery/docs 的文件名）', () => {
    expect(ownDocPageIds(['packages/react/src/katana/lcd.tsx', 'packages/react/gallery/docs/readouts/lcd.ts'])).toEqual(
      ['lcd'],
    )
    expect(ownDocPageIds(['packages/react/src/primitives/button.tsx'])).toEqual(['button'])
    expect(ownDocPageIds(['packages/react/src/lib/motion.ts'])).toEqual([])
  })
})
