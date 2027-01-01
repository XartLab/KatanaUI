// SPDX-License-Identifier: MIT
// 架构棘轮（#461 M2）：分层、props 个数、布尔管外观、相似件，逐项只许比 arch-baseline.json 少。规则见 scripts/arch-ratchet.mjs 文件头。
import { describe, expect, it } from 'vite-plus/test'
import {
  appNameCodeViolations,
  appNameViolations,
  archRatchetNeeded,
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

describe('分层', () => {
  it('各处的层：src 根下的工具文件在最底层，出口桶在最上层，没登记的目录报错', () => {
    expect(layerOf('src/primitives/button.tsx')).toBe(1)
    expect(layerOf('src/blocks/x/y.tsx')).toBe(3)
    expect(layerOf('src/index.ts')).toBe(4)
    expect(layerOf('src/tokens-json.ts')).toBe(0)
    expect(layerOf('src/lib')).toBe(0)
    expect(() => layerOf('src/newdir/x.tsx')).toThrow(/LAYERS/)
  })

  it('静态、export from、import type、动态 import() 都算；同层、往下、注释里的不算', () => {
    const up = [
      "import { A } from '../blocks/a.tsx'",
      "export { B } from '../quant/b.ts'",
      "import type { C } from '../cn/c.ts'",
      "const D = await import('../ai/d.tsx')",
    ].join('\n')
    expect(layerViolations('src/primitives/x.tsx', up)).toBe(4)
    const fine = [
      "import { E } from '../lib/e.ts'",
      "import { F } from './f.tsx'",
      "import x from '../lib'",
      "import y from '../tokens-json.ts'",
      "// import { G } from '../blocks/g.tsx'",
      "/* from '../quant/h.ts' */",
    ].join('\n')
    expect(layerViolations('src/primitives/x.tsx', fine)).toBe(0)
  })

  it('同层与跨域定向禁边：a2ui 禁引根出口桶，motion 禁引 katana，quant 禁引 motion/cn/blocks，blocks 禁引 cn', () => {
    const up2 = ['..', '..'].join('/')
    expect(layerViolations('src/a2ui/components/x.tsx', `import { Button } from '${up2}/index.ts'`)).toBe(1)
    expect(layerViolations('src/a2ui/components/x.tsx', `import { Button } from '${up2}/primitives/button.tsx'`)).toBe(
      0,
    )
    expect(layerViolations('src/motion/x.tsx', "import { Tag } from '../katana/tag.tsx'")).toBe(1)
    expect(
      layerViolations(
        'src/quant/x.tsx',
        "import { A } from '../motion/shared.ts'\nimport { B } from '../cn/labels.ts'\nimport { C } from '../blocks/meter/meter.tsx'",
      ),
    ).toBe(3)
    expect(layerViolations('src/blocks/x/y.tsx', `import { L } from '${up2}/cn/labels.ts'`)).toBe(1)
    expect(layerViolations('src/cn/x.tsx', "import { DataGrid } from '../blocks/data-grid/data-grid.tsx'")).toBe(0)
  })
})

describe('外观布尔', () => {
  const p = (name: string, type = 'boolean | undefined') => ({ name, type })
  it('bare、fill、showCounts、reverse 算；disabled、defaultOpen、isStreaming、pressed 不算', () => {
    const names = ['bare', 'fill', 'showCounts', 'reverse', 'disabled', 'defaultOpen', 'isStreaming', 'pressed']
    expect(names.map((n) => isAppearanceBool(p(n)))).toEqual([true, true, true, true, false, false, false, false])
  })
  it('类型写法：boolean、true | false、boolean | null 都认；不是布尔的不算', () => {
    expect(
      [p('a', 'boolean'), p('b', 'true | false'), p('c', 'boolean | null'), p('d', "'x' | 'y'")].map(isAppearanceBool),
    ).toEqual([true, true, true, false])
  })
})

describe('相似件', () => {
  const tree = Array.from(
    { length: 6 },
    (_, i) => `<Row key={${i}}><Cell tone="a" onClick={() => x > 1} /><Label text="b" /></Row>`,
  ).join('\n')

  it('同一份渲染树是 1，换了结构的远低于阈值，太小的不比', () => {
    const a = shingles(tree)!
    expect(jaccard(a, shingles(tree)!)).toBe(1)
    const other = Array.from({ length: 6 }, () => '<svg><path d="" /><circle r="1" /><text x="1" /></svg>').join('\n')
    expect(jaccard(a, shingles(other)!)).toBeLessThan(0.45)
    expect(shingles('<div><span /></div>')).toBeNull()
  })

  it('泛型与比较不当标签；箭头函数里的 > 不截断属性', () => {
    const noise = `const [v] = useState<string>('')\nconst m = new Map<string, number>()\nif (a <b && c<d) f<T>()\n`
    expect(shingles(noise + tree)).toEqual(shingles(tree))
    expect(shingles(tree)!.has('Cell@onClick')).toBe(true)
    expect(shingles(tree)!.has('Cell@tone')).toBe(true)
  })
})

describe('对账', () => {
  const empty = { layer: {}, props: {}, bool: {}, similar: {}, appname: {} }

  it('新件不在基线里就算多；比基线少要收紧', () => {
    const { over, under } = compare({ ...empty, props: { Old: 10, New: 9 } }, { ...empty, props: { Old: 12 } })
    expect(over.map((o) => o.key)).toEqual(['New'])
    expect(under.map((u) => u.key)).toEqual(['Old'])
  })

  it('allow 登记的例外不算多；没写原因直接报错', () => {
    const now = { ...empty, similar: { 'a ~ b': 1 } }
    expect(
      compare(now, { ...empty, allow: [{ kind: 'similar', key: 'a ~ b', why: '一个画价格一个画时间' }] }).over,
    ).toEqual([])
    expect(() => compare(now, { ...empty, allow: [{ kind: 'similar', key: 'a ~ b', why: ' ' }] })).toThrow(/原因/)
  })
})

describe('接进快速模式（#466 Codex 审查）', () => {
  it('改了源码、属性表或生成它的脚本、棘轮自己就要单跑；只改文档站页、测试截图不跑', () => {
    expect(archRatchetNeeded(['src/quant/x.tsx'])).toBe(true)
    expect(archRatchetNeeded(['scripts/arch-baseline.json'])).toBe(true)
    expect(archRatchetNeeded(['gallery/props.generated.json'])).toBe(true)
    expect(archRatchetNeeded(['scripts/docs-props.mjs'])).toBe(true)
    expect(archRatchetNeeded(['skills/katana-ui/SKILL.md'])).toBe(true)
    expect(archRatchetNeeded(['llms.txt'])).toBe(true)
    expect(archRatchetNeeded(['package.json'])).toBe(true)
    expect(archRatchetNeeded(['gallery/pages/x.tsx', 'browser/x.browser.test.tsx', 'e2e/x.spec.ts'])).toBe(false)
  })

  it('props 与外观布尔按传进来的属性表算，不读已提交的 props.generated.json', () => {
    const props = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map((name) => ({ name, type: 'string' }))
    props.push({ name: 'bare', type: 'boolean' })
    const now = scan({ exports: { ZzFresh: { kind: 'component', source: 'src/quant/zz.tsx', props } } })
    expect(now.props).toEqual({ ZzFresh: 10 })
    expect(now.bool).toEqual({ ZzFresh: 1 })
  })
})

describe('包边界应用名（#528 / #589 A5）', () => {
  const app = ['KATANA', 'view'].join('')

  it('大小写、连字符与下划线写法都能抓到，无关单词不误报', () => {
    expect(appNameViolations(`// 搬自 ${app}`)).toBe(1)
    expect(appNameViolations(`${app.toLowerCase()} / katana-view / katana_view`)).toBe(3)
    expect(appNameViolations('KatanaUI @katana-ui/react k-view')).toBe(0)
  })

  it('代码/样式里的应用名与历史出处注释分开判：注释豁免代码检查，字符串/标识符/CSS/技能文档直接抓出', () => {
    expect(appNameCodeViolations(`// 搬自 ${app}\nexport const ok = 1`, 'src/x.ts')).toBe(0)
    expect(appNameCodeViolations(`/* 搬自 ${app} */\n.k-x { color: red; }`, 'src/x.css')).toBe(0)
    expect(appNameCodeViolations(`export const host = '${app}'`, 'src/x.ts')).toBe(1)
    expect(appNameCodeViolations(`.${app.toLowerCase()}-box { color: red; }`, 'src/x.css')).toBe(1)
    expect(appNameCodeViolations(`使用 ${app} 约定`, 'skills/demo/SKILL.md')).toBe(1)
    expect(appNameCodeViolations(`{"name": "${app.toLowerCase()}"}`, 'package.json')).toBe(1)
  })
})
