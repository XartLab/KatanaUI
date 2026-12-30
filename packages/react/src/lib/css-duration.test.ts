// SPDX-License-Identifier: MIT
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'

// 守着：时长令牌只许用 cssSeconds 读。正式构建把 240ms 压成 .24s，手写 parseFloat 或只认 ms 的会播错或关不掉动效。
const SRC = fileURLToPath(new URL('..', import.meta.url))
const HAND_READ = /getPropertyValue\(\s*[`'"]--(?:dur|stagger)/

describe('不许手写读时长令牌', () => {
  it('能抓到手写的写法', () => {
    expect(HAND_READ.test("parseFloat(style.getPropertyValue('--dur-reorder'))")).toBe(true)
    expect(HAND_READ.test('cssMs(style.getPropertyValue(`--dur-${name}`), 333)')).toBe(true)
    expect(HAND_READ.test("style.getPropertyValue('--ease-snappy')")).toBe(false)
  })
  it('src 里除了 lib/css-duration.ts 没有手写的', () => {
    const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter(
      (path) => /\.tsx?$/.test(path) && !/\.(?:test|d)\.tsx?$/.test(path),
    )
    expect(files.length).toBeGreaterThan(100)
    const bad = files.filter((path) => HAND_READ.test(readFileSync(join(SRC, path), 'utf8')))
    expect(
      bad.map((path) => relative(SRC, join(SRC, path)).split(sep).join('/')),
      '改用 lib/css-duration.ts 的 cssSeconds(元素, 令牌名, 读不到时的秒数)',
    ).toEqual([])
  })
})
