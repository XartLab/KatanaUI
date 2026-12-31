// SPDX-License-Identifier: MIT
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'
import { isImeKey } from './ime.ts'

describe('isImeKey', () => {
  it('原生事件：isComposing 或 keyCode 229 都算在组字', () => {
    expect(isImeKey({ isComposing: true })).toBe(true)
    expect(isImeKey({ isComposing: false, keyCode: 229 })).toBe(true)
    expect(isImeKey({ isComposing: false, keyCode: 13 })).toBe(false)
    expect(isImeKey({})).toBe(false)
  })
  it('React 合成事件：读 nativeEvent 的 isComposing，keyCode 在合成事件或 nativeEvent 上都认', () => {
    expect(isImeKey({ nativeEvent: { isComposing: true } })).toBe(true)
    expect(isImeKey({ nativeEvent: { isComposing: false }, keyCode: 229 })).toBe(true)
    expect(isImeKey({ nativeEvent: { isComposing: false, keyCode: 229 } })).toBe(true)
    expect(isImeKey({ nativeEvent: { isComposing: false }, keyCode: 13 })).toBe(false)
  })
})

// 守着：判断输入法只许走 isImeKey。手写 `isComposing || keyCode === 229` 的人会漏掉其中一半（Safari 上屏那一下 isComposing 已是 false）。
const SRC = fileURLToPath(new URL('..', import.meta.url))
const walk = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path, out)
    else if (
      /\.tsx?$/.test(entry.name) &&
      !/\.(test|spec|browser\.test)\.tsx?$/.test(entry.name) &&
      !entry.name.endsWith('.d.ts')
    )
      out.push(path)
  }
  return out
}
/** 判断写法：读 .isComposing、拿 keyCode 比较、出现 229。注释里提到的不算；确是别的意思（InputEvent 的组字、不是按键）在那一行或上一行写 `ime-ok: 原因`。 */
export const handWritten = (code: string): string[] => {
  const raw = code.split('\n')
  const bare = code
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ''))
    .replace(/\/\/.*$/gm, '')
    .split('\n')
  const ok = (i: number) => /ime-ok:\s*\S/.test(raw[i] ?? '') || /ime-ok:\s*\S/.test(raw[i - 1] ?? '')
  // 描边关键帧的起点可能是 229，只认整行都是数字帧数据的写法。
  const strokeFrame = /^\s*\{ at: \d+, start: \d+, length: \d+ \},\s*$/
  return bare.flatMap((line, i) =>
    /\.isComposing\b|\bkeyCode\s*[!=]==|[!=]==\s*229|\b229\b/.test(line) && !ok(i) && !strokeFrame.test(line)
      ? [`${i + 1}: ${line.trim()}`]
      : [],
  )
}

describe('不许再手写输入法判断', () => {
  it('能抓到手写的几种写法', () => {
    for (const bad of [
      'if (event.nativeEvent.isComposing || event.keyCode === 229) return',
      'if (event.keyCode !== 229) go()',
      'const c = key.isComposing',
      'if (e.nativeEvent.keyCode === 229) return',
      'if (229 === event.keyCode) return',
    ])
      expect(handWritten(bad), bad).not.toEqual([])
    expect(handWritten('if (isImeKey(event)) return\n// isComposing 或 keyCode 229 见 lib/ime.ts')).toEqual([])
    expect(handWritten('// ime-ok: InputEvent 的组字，不是按键\nif (!e.isComposing) x()')).toEqual([])
    expect(handWritten('  { at: 600, start: 229, length: 222 },')).toEqual([])
    expect(handWritten('type K = { isComposing?: boolean; keyCode?: number }')).toEqual([])
  })

  it('src 里除了 lib/ime.ts，没有手写的 isComposing / keyCode / 229', () => {
    const hits = walk(SRC)
      .filter((file) => relative(SRC, file) !== join('lib', 'ime.ts'))
      .flatMap((file) => handWritten(readFileSync(file, 'utf8')).map((hit) => `${relative(SRC, file)}:${hit}`))
    expect(hits, '改用 lib/ime.ts 的 isImeKey(event)').toEqual([])
  })
})
