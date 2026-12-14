// SPDX-License-Identifier: MIT
// 出口桶按 from 的路径排序（#461）：新件的出口插在各自的位置，并行 PR 不再都往文件末尾加、在同一处冲突。
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'

const pkg = join(import.meta.dirname, '..')
const BARRELS = ['index', 'a2ui/index', 'blocks/index', 'cn/index', 'labs/index', 'quant/index', 'quotes/index']

export const sourcesOf = (text: string) => [...text.matchAll(/^export\b[^;]*?\bfrom '([^']+)'/gms)].map((m) => m[1]!)

describe('出口桶按路径排序', () => {
  it.each(BARRELS)('src/%s.ts', (name) => {
    const sources = sourcesOf(readFileSync(join(pkg, 'src', `${name}.ts`), 'utf8'))
    expect(sources.length).toBeGreaterThan(0)
    expect(sources).toEqual(sources.toSorted())
  })

  it('乱序能认出来', () => {
    const sources = sourcesOf("export { B } from './b.ts'\nexport {\n  A,\n} from './a.ts'\n")
    expect(sources).toEqual(['./b.ts', './a.ts'])
    expect(sources).not.toEqual(sources.toSorted())
  })
})
