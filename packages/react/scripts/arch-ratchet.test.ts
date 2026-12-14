// SPDX-License-Identifier: MIT
// 架构棘轮（#461 M2）：分层、props 个数、布尔管外观、相似件，逐项只许比 arch-baseline.json 少。规则见 scripts/arch-ratchet.mjs 文件头。
import { describe, expect, it } from 'vite-plus/test'
import {
  compare,
  isAppearanceBool,
  jaccard,
  layerOf,
  layerViolations,
  readBaseline,
  scan,
  shingles,
} from './arch-ratchet.mjs'

describe('架构棘轮', () => {
  const { over, under } = compare(scan(), readBaseline())

  it('没有比基线多的：低层不引高层；新件 props ≤ 8、外观走 variant、不跟已有的件长得一样', () => {
    expect(
      over.map((o) => `${o.kind} ${o.key}: 基线 ${o.base}，现在 ${o.n}`),
      '复杂件的细项收进分组对象；外观布尔改成 variant 枚举；长得一样的件合成一个件的 variant（规则见 scripts/arch-ratchet.mjs）',
    ).toEqual([])
  })

  it('修掉的要收紧基线：跑 node scripts/arch-ratchet.mjs --lower', () => {
    expect(under.map((u) => `${u.kind} ${u.key}: 基线 ${u.base}，现在 ${u.n}`)).toEqual([])
  })
})

describe('各项检查自己会红', () => {
  it('分层：L1 引 L3 算一处，同层与往下引不算', () => {
    expect(layerOf('src/primitives/button.tsx')).toBe(1)
    expect(layerOf('src/blocks/x/y.tsx')).toBe(3)
    expect(layerOf('src/index.ts')).toBe(4)
    const text = "import { A } from '../blocks/a.tsx'\nimport { B } from '../lib/b.ts'\nimport { C } from './c.tsx'"
    expect(layerViolations('src/primitives/x.tsx', text)).toBe(1)
  })

  it('外观布尔：bare、fill 算；disabled、defaultOpen、onClose 不算；不是布尔的不算', () => {
    const p = (name: string, type = 'boolean') => ({ name, type })
    expect(
      [p('bare'), p('fill'), p('disabled'), p('defaultOpen'), p('variant', "'a' | 'b'")].map(isAppearanceBool),
    ).toEqual([true, true, false, false, false])
  })

  it('相似：同一份渲染树是 1，换了结构的远低于阈值', () => {
    const tree = Array.from({ length: 6 }, (_, i) => `<Row key={${i}}><Cell tone="a" /><Label text="b" /></Row>`).join(
      '',
    )
    const a = shingles(tree)!
    expect(jaccard(a, shingles(tree)!)).toBe(1)
    const other = Array.from({ length: 6 }, () => '<svg><path d="" /><circle r="1" /><text x="1" /></svg>').join('')
    expect(jaccard(a, shingles(other)!)).toBeLessThan(0.45)
    expect(shingles('<div><span /></div>')).toBeNull()
  })
  it('对账：新件不在基线里就算多；比基线少要收紧', () => {
    const base = { layer: {}, props: { Old: 12 }, bool: {}, similar: {} }
    const now = { layer: {}, props: { Old: 10, New: 9 }, bool: {}, similar: {} }
    const { over, under } = compare(now, base)
    expect(over.map((o) => o.key)).toEqual(['New'])
    expect(under.map((u) => u.key)).toEqual(['Old'])
  })
})
