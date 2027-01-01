#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 发版前打包冒烟（#528 第 4 条 / #589 A5）：构建并 pnpm pack 全部包，解包到仓库外的隔离消费目录，
// 核对清单导出完整、包内无应用名泄漏、Node ESM 全出口可引入、React SSR 可渲染、消费方 tsc 对打包后的 .d.ts 通过。
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { appNameCodeViolations } from './arch-ratchet.mjs'
import { collectConsumerDeps, validatePackedManifest } from './package-gates-lib.mjs'
import { pnpmCommand } from './shot-coverage.mjs'

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const packagesDir = dirname(pkgDir)
const skipDepsBuild = process.argv.includes('--skip-deps-build')
const tscBin = resolve(pkgDir, 'node_modules/typescript/bin/tsc')
const pnpmSelf = pnpmCommand(process.env, process.platform, process.execPath)

if (!pnpmSelf) {
  process.stderr.write('Windows 上请用 `pnpm pack:smoke` 启动：直接 node 时拿不到 pnpm 路径（npm_execpath）。\n')
  process.exit(2)
}

function runOrThrow(label, cmd, args, cwd) {
  const res = spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
  if (res.status !== 0) {
    const detail = `${res.stdout ?? ''}${res.stderr ?? ''}${res.error?.message ?? ''}`.trim()
    throw new Error(`${label} 失败（退出码 ${res.status ?? 1}）\n${detail}`)
  }
  return res.stdout
}

function walkPackedCode(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walkPackedCode(p, out)
    else if (/\.(?:[cm]?js|css|json|md|txt)$/.test(name) && name !== 'NOTICE' && name !== 'LICENSE') out.push(p)
  }
  return out
}

function linkDep(name, searchDirs, targetNodeModules) {
  for (const dir of searchDirs) {
    const candidate = join(dir, 'node_modules', name)
    if (!existsSync(candidate)) continue
    const dest = join(targetNodeModules, name)
    if (existsSync(dest)) return true
    mkdirSync(dirname(dest), { recursive: true })
    symlinkSync(realpathSync(candidate), dest, process.platform === 'win32' ? 'junction' : 'dir')
    return true
  }
  return false
}

function buildSmokeScript(hasSiblings) {
  const lines = [
    "import { createElement } from 'react'",
    "import { renderToStaticMarkup } from 'react-dom/server'",
    'const t0 = performance.now()',
    'const [',
    '  reactRoot,',
    '  reactMotion,',
    '  reactDriver,',
    '  reactQuotes,',
    '  reactQuant,',
    '  reactFormat,',
    '  reactCn,',
    '  reactBlocks,',
    '  reactTokensJson,',
    '  reactScenarios,',
    '  reactA2ui,',
    '  reactLabs,',
  ]
  if (hasSiblings) {
    lines.push(
      '  tokensJson,',
      '  motionTokensJson,',
      '  dotsCore,',
      '  dotsReact,',
      '  logosCore,',
      '  logosReact,',
      '  logosWeb3,',
    )
  }
  lines.push(
    '] = await Promise.all([',
    "  import('@katana-ui/react'),",
    "  import('@katana-ui/react/motion'),",
    "  import('@katana-ui/react/motion-driver'),",
    "  import('@katana-ui/react/quotes'),",
    "  import('@katana-ui/react/quant'),",
    "  import('@katana-ui/react/quant/format'),",
    "  import('@katana-ui/react/cn'),",
    "  import('@katana-ui/react/blocks'),",
    "  import('@katana-ui/react/tokens.json'),",
    "  import('@katana-ui/react/scenarios'),",
    "  import('@katana-ui/react/a2ui'),",
    "  import('@katana-ui/react/labs'),",
  )
  if (hasSiblings) {
    lines.push(
      "  import('@katana-ui/tokens/tokens.json', { with: { type: 'json' } }),",
      "  import('@katana-ui/tokens/motion.tokens.json', { with: { type: 'json' } }),",
      "  import('@katana-ui/dots'),",
      "  import('@katana-ui/dots/react'),",
      "  import('@katana-ui/logos'),",
      "  import('@katana-ui/logos/react'),",
      "  import('@katana-ui/logos/web3icons'),",
    )
  }
  lines.push(
    '])',
    'const importMs = Math.round(performance.now() - t0)',
    "if (typeof reactRoot.Button !== 'function') throw new Error('@katana-ui/react 缺少 Button')",
    "if (!reactMotion.snappy) throw new Error('@katana-ui/react/motion 缺少 snappy')",
    "if (!(reactDriver.toGsap('settle').duration > 0)) throw new Error('@katana-ui/react/motion-driver 异常')",
    "if (typeof reactQuotes.ChangeText !== 'function') throw new Error('@katana-ui/react/quotes 缺少 ChangeText')",
    "if (typeof reactQuant.LimitLadder !== 'function') throw new Error('@katana-ui/react/quant 缺少 LimitLadder')",
    "if (reactFormat.formatPrice(97000.5, { tick: 0.01 }) !== '97,000.50') throw new Error('formatPrice 异常')",
    "if (typeof reactCn.TurnoverForecast !== 'function') throw new Error('@katana-ui/react/cn 缺少 TurnoverForecast')",
    "if (typeof reactBlocks.DataGrid !== 'function') throw new Error('@katana-ui/react/blocks 缺少 DataGrid')",
    "if (!reactTokensJson.default || typeof reactTokensJson.default !== 'object') throw new Error('tokens.json 异常')",
    "if (reactScenarios.scenario('cn-limit-up-seal', { seed: 7 }).bars.length === 0) throw new Error('scenarios 异常')",
    "if (!reactA2ui.KATANA_CATALOG_ID) throw new Error('@katana-ui/react/a2ui 异常')",
    "if (typeof reactLabs.sentimentOf !== 'function') throw new Error('@katana-ui/react/labs 异常')",
  )
  if (hasSiblings) {
    lines.push(
      "if (!tokensJson.default || typeof tokensJson.default !== 'object') throw new Error('tokens.json 异常')",
      "if (!motionTokensJson.default || typeof motionTokensJson.default !== 'object') throw new Error('motion')",
      "if (typeof dotsCore.hash01 !== 'function' || typeof dotsReact.DotField !== 'function') throw new Error('dots')",
      "if (logosCore.normalizeSymbol('AAPL.NASDAQ').code !== 'AAPL') throw new Error('logos 异常')",
      "if (typeof logosReact.LogoProvider !== 'function' || !logosWeb3.WEB3ICONS_VERSION) throw new Error('logos')",
    )
  }
  lines.push(
    'const t1 = performance.now()',
    'const children = [',
    "  createElement(reactRoot.Button, { key: 'btn', size: 'sm' }, 'Pack Smoke'),",
    "  createElement(reactQuotes.ChangeText, { key: 'chg', value: 1.25 }),",
  )
  if (hasSiblings) lines.push("  createElement(dotsReact.DotField, { key: 'dot', preset: 'loading' }),")
  lines.push(
    ']',
    "const tree = createElement('div', null, ...children)",
    hasSiblings
      ? 'const wrapped = createElement(logosReact.LogoProvider, { providers: [] }, tree)'
      : 'const wrapped = tree',
    'const html = renderToStaticMarkup(wrapped)',
    'const ssrMs = Math.round(performance.now() - t1)',
    "if (!html.includes('Pack Smoke') || !html.includes('<button') || !html.includes('+1.25%')) {",
    "  throw new Error('SSR 渲染结果不符合预期：' + html.slice(0, 200))",
    '}',
    `const count = ${hasSiblings ? 19 : 12}`,
    "process.stdout.write('ESM ' + count + ' 出口 ' + importMs + 'ms，SSR ' + html.length + 'B/' + ssrMs + 'ms\\n')",
  )
  return `${lines.join('\n')}\n`
}

function buildConsumerTsx(hasSiblings) {
  const lines = [
    "import { Button, type QuoteRow } from '@katana-ui/react'",
    "import { snappy } from '@katana-ui/react/motion'",
    "import { toGsap, type MotionTokenName } from '@katana-ui/react/motion-driver'",
    "import { ChangeText } from '@katana-ui/react/quotes'",
    "import { LimitLadder, type LimitLadderLabels } from '@katana-ui/react/quant'",
    "import { formatPrice } from '@katana-ui/react/quant/format'",
    "import { TurnoverForecast, type TurnoverForecastInput } from '@katana-ui/react/cn'",
    "import { DataGrid, type DataGridProps, type GridColumn } from '@katana-ui/react/blocks'",
    "import { scenario } from '@katana-ui/react/scenarios'",
    "import tokens from '@katana-ui/react/tokens.json'",
  ]
  if (hasSiblings) {
    lines.push(
      "import { hash01 } from '@katana-ui/dots'",
      "import { DotField } from '@katana-ui/dots/react'",
      "import { normalizeSymbol } from '@katana-ui/logos'",
      "import { LogoProvider } from '@katana-ui/logos/react'",
    )
  }
  lines.push(
    'declare const upLabels: LimitLadderLabels',
    'declare const forecastInput: TurnoverForecastInput',
    'declare const gridProps: DataGridProps<QuoteRow>',
    "const row: QuoteRow = { id: 'btc', symbol: 'BTCUSDT', last: 97000.5, change: 120, changePct: 0.12 }",
    "const cols: GridColumn<QuoteRow>[] = [{ id: 'symbol', type: 'symbol', value: (r) => r.symbol }]",
    "const token: MotionTokenName = 'settle'",
    'export const smokeVals = [',
    '  snappy,',
    '  toGsap(token).duration,',
    '  formatPrice(row.last, { tick: 0.01 }),',
    "  scenario('cn-limit-up-seal', { seed: 7 }),",
    '  tokens,',
    '  cols,',
  )
  if (hasSiblings) lines.push('  hash01(1, 2),', "  normalizeSymbol('AAPL.NASDAQ'),")
  lines.push(
    ']',
    'export const smokeUi = (',
    '  <>',
    '    <Button size="sm">ok</Button>',
    '    {/* @ts-expect-error Button 没有 outline 变体 */}',
    '    <Button variant="outline">bad</Button>',
    '    <ChangeText value={1.25} />',
    '    <LimitLadder levels={[]} labels={upLabels} />',
    '    <TurnoverForecast {...forecastInput} />',
    '    <DataGrid {...gridProps} />',
  )
  if (hasSiblings)
    lines.push('    <LogoProvider providers={[]}><DotField preset="loading" label="加载中" /></LogoProvider>')
  lines.push('  </>', ')', '// @ts-expect-error 价格要的是数，不是字符串', "formatPrice('97000', { tick: 0.01 })")
  return `${lines.join('\n')}\n`
}

const packageSpecs = [
  { name: 'tokens', dir: join(packagesDir, 'tokens'), build: false, required: ['LICENSE', 'README.md'] },
  { name: 'dots', dir: join(packagesDir, 'dots'), build: true, required: ['LICENSE', 'README.md'] },
  { name: 'logos', dir: join(packagesDir, 'logos'), build: true, required: ['LICENSE', 'README.md'] },
  {
    name: 'react',
    dir: pkgDir,
    build: true,
    required: ['LICENSE', 'README.md', 'llms.txt', 'skills/using-katana-ui/SKILL.md', 'api/index.d.ts'],
  },
].filter((spec) => existsSync(join(spec.dir, 'package.json')))

const startedAll = Date.now()
const workRoot = mkdtempSync(join(tmpdir(), 'katana-pack-smoke-'))

try {
  // 1. 构建可构建包（package-gates.mjs 之前已建好 dots / logos 时跳过重复构建，react 始终新鲜构建）
  for (const spec of packageSpecs) {
    if (!spec.build) continue
    if (skipDepsBuild && spec.name !== 'react' && existsSync(join(spec.dir, 'lib/index.js'))) continue
    runOrThrow(`构建 @katana-ui/${spec.name}`, process.execPath, [tscBin, '-p', 'tsconfig.build.json'], spec.dir)
  }

  // 2. 用真实 pnpm pack 打 tarball，再解包到仓库外的隔离消费目录
  const tarballsRoot = join(workRoot, 'tarballs')
  const consumerDir = join(workRoot, 'consumer')
  const consumerModules = join(consumerDir, 'node_modules')
  mkdirSync(tarballsRoot, { recursive: true })
  mkdirSync(consumerModules, { recursive: true })

  const unpackedPkgs = []
  for (const spec of packageSpecs) {
    const outDir = join(tarballsRoot, spec.name)
    mkdirSync(outDir, { recursive: true })
    const [cmd, ...pre] = pnpmSelf
    runOrThrow(`打包 @katana-ui/${spec.name}`, cmd, [...pre, 'pack', '--pack-destination', outDir], spec.dir)
    const tgz = readdirSync(outDir).find((f) => f.endsWith('.tgz'))
    if (!tgz) throw new Error(`@katana-ui/${spec.name} 未生成 .tgz 压缩包`)

    const dest = join(consumerModules, '@katana-ui', spec.name)
    mkdirSync(dest, { recursive: true })
    // 路径都写相对的：Git Bash 里的 GNU tar 把 D:/… 的冒号当成远程主机名。
    const from = (path) => relative(dest, path).split(sep).join('/')
    runOrThrow(`解包 ${tgz}`, 'tar', ['-xzf', from(join(outDir, tgz)), '--strip-components=1'], dest)

    const unpackedPkg = JSON.parse(readFileSync(join(dest, 'package.json'), 'utf8'))
    unpackedPkgs.push(unpackedPkg)

    // 3. 核对解包清单与包内无应用名代码泄漏
    const missing = validatePackedManifest({
      pkg: unpackedPkg,
      hasFile: (rel) => existsSync(join(dest, rel)),
      required: spec.required,
    })
    if (missing.length) throw new Error(`@katana-ui/${spec.name} 打包产物缺失：${missing.join(', ')}`)

    const leaks = []
    for (const file of walkPackedCode(dest)) {
      const rel = relative(dest, file).split(sep).join('/')
      if (rel.startsWith('src/') && !rel.endsWith('.css')) continue
      if (rel.startsWith('api/')) continue
      const hits = appNameCodeViolations(readFileSync(file, 'utf8'), rel)
      if (hits > 0) leaks.push(`${rel} (${hits})`)
    }
    if (leaks.length) throw new Error(`@katana-ui/${spec.name} 打包产物含应用名：${leaks.join(', ')}`)
  }

  // 4. 只链接声明在 dependencies / peerDependencies 里的外部依赖 + 消费方类型工具（绝不借 devDependencies）
  const searchDirs = [pkgDir, ...packageSpecs.map((s) => s.dir).filter((d) => d !== pkgDir)]
  const runtimeDeps = collectConsumerDeps(unpackedPkgs)
  const missingDeps = []
  for (const dep of [...runtimeDeps, 'typescript', '@types/react', '@types/react-dom']) {
    if (!linkDep(dep, searchDirs, consumerModules)) missingDeps.push(dep)
  }
  if (missingDeps.length) throw new Error(`隔离消费目录缺少已声明依赖：${missingDeps.join(', ')}`)

  writeFileSync(
    join(consumerDir, 'package.json'),
    `${JSON.stringify({ name: 'katana-pack-smoke-consumer', private: true, type: 'module' }, null, 2)}\n`,
  )

  const hasSiblings = packageSpecs.length === 4

  // 5. 运行时 ESM 引入 + React SSR 渲染冒烟（在隔离目录外进程中执行）
  writeFileSync(join(consumerDir, 'smoke.mjs'), buildSmokeScript(hasSiblings))
  const runtimeOut = runOrThrow('隔离消费方 ESM 引入与 SSR 渲染', process.execPath, ['smoke.mjs'], consumerDir).trim()

  // 6. 消费方 TypeScript 编译：零 paths 映射、零 katana-source 条件，直接检验打包产物里的 lib/**/*.d.ts
  writeFileSync(
    join(consumerDir, 'tsconfig.json'),
    `${JSON.stringify(
      {
        compilerOptions: {
          target: 'ESNext',
          lib: ['ESNext', 'DOM', 'DOM.Iterable'],
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          types: [],
        },
        include: ['consumer.tsx'],
      },
      null,
      2,
    )}\n`,
  )
  writeFileSync(join(consumerDir, 'consumer.tsx'), buildConsumerTsx(hasSiblings))
  const consumerTsc = join(consumerModules, 'typescript/bin/tsc')
  runOrThrow('隔离消费方类型检查（打包 .d.ts）', process.execPath, [consumerTsc, '-p', 'tsconfig.json'], consumerDir)

  const totalSecs = ((Date.now() - startedAll) / 1000).toFixed(1)
  process.stdout.write(
    `打包冒烟通过（${packageSpecs.length} 个 tarball；${runtimeOut}；消费方 tsc 通过；共 ${totalSecs}s）\n`,
  )
} finally {
  rmSync(workRoot, { recursive: true, force: true })
}
