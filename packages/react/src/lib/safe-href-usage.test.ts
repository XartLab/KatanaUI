// SPDX-License-Identifier: MIT
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'

// 静态门禁：packages/react/src 下所有 <a ...> 渲染点必须经 safeHref() 校验，
// 防止外部数据驱动的组件引入 javascript: / data: XSS 注入面。
const SRC = fileURLToPath(new URL('..', import.meta.url))

const walk = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path, out)
    else if (entry.name.endsWith('.tsx') && !/\.(test|spec)\.tsx$/.test(entry.name)) out.push(path)
  }
  return out
}

const stripComments = (code: string): string =>
  code.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, '')).replace(/(^|\s)\/\/.*$/gm, '$1')

describe('safeHref usage across packages/react/src', () => {
  it('sanitizes every runtime <a> anchor with safeHref', () => {
    const violations: string[] = []
    for (const file of walk(SRC)) {
      const source = stripComments(readFileSync(file, 'utf8'))
      // 匹配 <a ...> 标签（排除 SVG <feImage href={...}> 等非 <a> 标签）
      const anchorRe = /<a\b[\s\S]*?>/g
      let match: RegExpExecArray | null
      while ((match = anchorRe.exec(source))) {
        const hasSanitizer = /\bsafeHref\s*\(/.test(source)
        if (!hasSanitizer) {
          const line = source.slice(0, match.index).split('\n').length
          violations.push(`${relative(SRC, file)}:${line}`)
        }
      }
    }
    expect(violations).toEqual([])
  })
})
