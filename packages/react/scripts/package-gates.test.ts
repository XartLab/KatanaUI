// SPDX-License-Identifier: MIT
// 发包检查与内存泄漏判定的单测（#398）：检查器自己要能红，判定改坏了这里先红。
import { describe, expect, it } from 'vite-plus/test'
import { HEAP_PER_CYCLE, judge } from '../memleak/judge.ts'
import {
  budgetFor,
  collectConsumerDeps,
  collectExportTargets,
  compareSnapshots,
  ensureBuilt,
  entryFileName,
  exportedNames,
  judgeSize,
  logosTypesPath,
  minus,
  shapeLines,
  sourceEntries,
  validatePackedManifest,
} from './package-gates-lib.mjs'

describe('出口表', () => {
  it('只取有 TS 源码的出口，文件名把斜杠换成短横', () => {
    const pkg = {
      exports: {
        '.': { source: './src/index.ts' },
        './quant/format': { source: './src/lib/chart/format/index.ts' },
        './ui.css': './src/ui.css',
      },
    }
    expect(sourceEntries(pkg).map(([n]) => entryFileName(n))).toEqual(['index', 'quant-format'])
    expect(entryFileName('.', 'root')).toBe('root')
  })
})

describe('接口快照比对', () => {
  const entry = 'export { A, type B, c as D } from "./_shared/x.js";\n'
  const shared = (body: string) =>
    `import { Q } from "./y.js";\n/** 说明 */\nexport type B = {\n  ${body}\n};\nexport { B };\n`

  it('只改注释、或声明从一个共用块搬到另一个：形状不变，不红', () => {
    const before = { 'index.d.ts': entry, '_shared/x.d.ts': shared('a: number;') }
    const comment = { 'index.d.ts': entry, '_shared/x.d.ts': shared('a: number;').replace('说明', '改过的说明') }
    const moved = { 'index.d.ts': entry.replace('x.js', 'z.js'), '_shared/z.d.ts': shared('a: number;') }
    for (const after of [comment, moved]) {
      const r = compareSnapshots(before, after, ['index.d.ts'])
      expect(r.same).toBe(false)
      expect(r.shapeSame).toBe(true)
    }
  })

  it('字段从必填变可选：红，并列出删掉的那一行（同一行别处还有也照样列）', () => {
    const before = {
      'index.d.ts': entry,
      '_shared/x.d.ts': shared('a: number;') + 'type Other = {\n  a: number;\n};\n',
    }
    const after = {
      'index.d.ts': entry,
      '_shared/x.d.ts': shared('a?: number;') + 'type Other = {\n  a: number;\n};\n',
    }
    const r = compareSnapshots(before, after, ['index.d.ts'])
    expect(r.shapeSame).toBe(false)
    expect(r.removed).toEqual(['a: number;'])
    expect(r.added).toEqual(['a?: number;'])
  })

  it('出口不再给出某个名字：按出口报出来', () => {
    const before = { 'index.d.ts': entry }
    const after = { 'index.d.ts': 'export { A, type B } from "./_shared/x.js";\n' }
    const r = compareSnapshots(before, after, ['index.d.ts'])
    expect(r.exports).toEqual([{ file: 'index.d.ts', gone: ['D'], added: [] }])
  })

  it('形状只留声明：去掉注释、import 与导出列表', () => {
    expect(shapeLines('// x\nimport { A } from "a";\n/** doc */\nexport type T = 1;\nexport { T };\n')).toEqual([
      'export type T = 1;',
    ])
    expect([...exportedNames('export { A, type B, c as D };\nexport declare function f(): void;')]).toEqual([
      'A',
      'B',
      'D',
      'f',
    ])
    expect(minus(['x', 'x', 'y'], ['x'])).toEqual(['x', 'y'])
  })
})

describe('体积预算', () => {
  it('预算比量出来的大 2% 以上：余量跟大小成比例', () => {
    for (const size of [100, 4_700, 235_923, 449_880]) {
      expect(budgetFor(size)).toBeGreaterThanOrEqual(size * 1.02)
      expect(judgeSize(size, budgetFor(size))).toBe('ok')
    }
  })
  it('超了红、没预算红、变小到能收紧提示', () => {
    expect(judgeSize(1000, 999)).toBe('over')
    expect(judgeSize(1000, undefined)).toBe('missing')
    expect(judgeSize(1000, budgetFor(2000))).toBe('lowerable')
  })
})

describe('内存泄漏判定', () => {
  const base = { heap: 10_000_000, nodes: 500, listeners: 40 }
  it('稳态下每次漏一个节点、一个监听器、超过上限的堆，各自单独判成泄漏', () => {
    expect(judge(base, { ...base, nodes: base.nodes + 120 }, 120).by.nodes).toBe(true)
    expect(judge(base, { ...base, listeners: base.listeners + 120 }, 120).by.listeners).toBe(true)
    expect(judge(base, { ...base, heap: base.heap + (HEAP_PER_CYCLE + 1) * 120 }, 120).by.heap).toBe(true)
  })
  it('没涨、或只涨在上限以内：不算泄漏', () => {
    expect(judge(base, base, 120).leaked).toBe(false)
    expect(judge(base, { ...base, heap: base.heap + 1000 * 120, nodes: base.nodes + 5 }, 120).leaked).toBe(false)
  })
})

describe('使用方类型测试前的兄弟包产物（#420）', () => {
  it('类型入口取自 logos 的 types 出口，经安装好的依赖目录（不写出包路径）', () => {
    const pkg = {
      exports: { '.': { 'katana-source': './src/index.ts', types: './lib/index.d.ts', default: './lib/index.js' } },
    }
    expect(logosTypesPath(pkg)).toBe('node_modules/@katana-ui/logos/lib/index.d.ts')
    expect(logosTypesPath(pkg, 'node_modules/@katana-ui/dots')).toBe('node_modules/@katana-ui/dots/lib/index.d.ts')
  })
  it('产物缺了先构建，构建成功才往下跑', () => {
    const calls: string[] = []
    const code = ensureBuilt({ exists: () => false, build: () => (calls.push('build'), 0) })
    expect(calls).toEqual(['build'])
    expect(code).toBe(0)
  })
  it('产物在就不构建', () => {
    let built = false
    expect(ensureBuilt({ exists: () => true, build: () => ((built = true), 0) })).toBe(0)
    expect(built).toBe(false)
  })
  it('构建失败或拿不到退出码：非 0，调用方中止', () => {
    expect(ensureBuilt({ exists: () => false, build: () => 2 })).toBe(2)
    expect(ensureBuilt({ exists: () => false, build: () => null })).toBe(1)
  })
})

describe('发版前打包冒烟清单校验（#528 / #589 A5）', () => {
  const pkg = {
    exports: {
      '.': { 'katana-source': './src/index.ts', types: './lib/index.d.ts', default: './lib/index.js' },
      './ui.css': './src/ui.css',
    },
    bin: { 'katana-demo': './bin/cli.mjs' },
    dependencies: { 'radix-ui': '1.0.0', '@katana-ui/tokens': '0.9.0' },
    peerDependencies: { react: '^19.3.1', '@katana-ui/dots': '0.9.0' },
    devDependencies: { vitest: '4.0.0' },
  }

  it('只提取随包导出的构建产物与 bin，不把仅开发期条件当必选发布产物', () => {
    expect(collectExportTargets(pkg)).toEqual(['bin/cli.mjs', 'lib/index.d.ts', 'lib/index.js', 'src/ui.css'])
  })

  it('解包缺少任意导出文件或 LICENSE / README.md 时报出缺口', () => {
    const present = new Set(['bin/cli.mjs', 'lib/index.d.ts', 'lib/index.js', 'src/ui.css', 'LICENSE', 'README.md'])
    expect(validatePackedManifest({ pkg, hasFile: (rel) => present.has(rel) })).toEqual([])
    present.delete('lib/index.js')
    present.delete('LICENSE')
    expect(validatePackedManifest({ pkg, hasFile: (rel) => present.has(rel) })).toEqual(['lib/index.js', 'LICENSE'])
  })

  it('消费方依赖只收运行时与 peer 依赖，剔除 @katana-ui/* 与 devDependencies', () => {
    expect(collectConsumerDeps([pkg])).toEqual(['radix-ui', 'react'])
  })
})

describe('optional peerDependencies barrel isolation', () => {
  it('核心入口（. / ./blocks / ./quant / ./quotes / ./cn / ./motion / ./ui.css）不静态引入 optional peerDependencies', async () => {
    const { existsSync, readFileSync } = await import('node:fs')
    const { dirname, resolve } = await import('node:path')
    const pkgDir = resolve(import.meta.dirname, '..')
    const manifest = JSON.parse(readFileSync(resolve(pkgDir, 'package.json'), 'utf8')) as {
      peerDependenciesMeta?: Record<string, { optional?: boolean }>
    }
    const optionalPeers = Object.entries(manifest.peerDependenciesMeta ?? {})
      .filter(([, meta]) => meta.optional)
      .map(([name]) => name)

    const resolveRel = (from: string, spec: string): string | null => {
      const base = resolve(dirname(from), spec)
      for (const cand of [
        base,
        `${base}.ts`,
        `${base}.tsx`,
        `${base}.css`,
        resolve(base, 'index.ts'),
        resolve(base, 'index.tsx'),
      ]) {
        if (existsSync(cand)) return cand
      }
      return null
    }

    const leaks: string[] = []
    const visited = new Set<string>()
    const walk = (filePath: string) => {
      if (visited.has(filePath)) return
      visited.add(filePath)
      const content = readFileSync(filePath, 'utf8')
      const specs: string[] = []
      if (filePath.endsWith('.css')) {
        for (const m of content.matchAll(/@import\s+['"]([^'"]+)['"]/g)) specs.push(m[1])
      } else {
        // Ignore type-only imports; static value imports/re-exports break Rolldown when optional peer is absent
        for (const m of content.matchAll(
          /(?:^|\n)\s*(?:import|export)\s+(?!type\s)[\s\S]*?\bfrom\s+['"]([^'"]+)['"]/g,
        )) {
          specs.push(m[1])
        }
        for (const m of content.matchAll(/(?:^|\n)\s*import\s+['"]([^'"]+)['"]/g)) {
          specs.push(m[1])
        }
      }
      for (const spec of specs) {
        if (spec.startsWith('.')) {
          const next = resolveRel(filePath, spec)
          if (next) walk(next)
        } else if (optionalPeers.some((dep) => spec === dep || spec.startsWith(`${dep}/`))) {
          leaks.push(`${filePath.slice(pkgDir.length + 1)} -> ${spec}`)
        }
      }
    }

    for (const entry of [
      'src/index.ts',
      'src/blocks/index.ts',
      'src/quant/index.ts',
      'src/quotes/index.ts',
      'src/cn/index.ts',
      'src/lib/motion.ts',
      'src/ui.css',
    ]) {
      walk(resolve(pkgDir, entry))
    }
    expect(leaks).toEqual([])
  })
})
