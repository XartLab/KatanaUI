// SPDX-License-Identifier: MIT
// CI 影响面路由（#589 A3，思路参考 stencil-hq/tern MIT 17a8e81）：
// 1. main 分支与 workflow_dispatch 一律全量，检查项一项不少；
// 2. PR 上复用已有依赖图（工作区 package.json、packages/react/scripts/shot-coverage.mjs、vr-fast-map.ts），
//    按依赖关系只跑受影响组件的浏览器截图 / 视觉回归 / E2E / 内存泄漏；共用层、配置或无法判定的改动一律保守回退全量。
// 纯 Node 内置模块实现（不需先 pnpm install），在 CI 首个 scope job 中数秒完成。
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, posix, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { browserTestPlan, coveredBehaviorTests, shotPlan } from '../packages/react/scripts/shot-coverage.mjs'
import { parseDemoFiles, parseReexports, selectPages } from '../packages/react/scripts/vr-fast-map.ts'
import { PAGES } from '../packages/react/gallery/registry.ts'

export const FULL_E2E_SHARDS = [1, 2, 3, 4, 5, 6, 7, 8]
export const FULL_SHOTS_SHARDS = [1, 2]
const MAX_SCOPED_SHOT_FILES = 16
const MAX_SCOPED_E2E_PAGES = 12
const MAX_SCOPED_GALLERY_TITLES = 20

const PAPER_PAGES = new Set([
  'tooltip',
  'popover',
  'hover-card',
  'dropdown-menu',
  'select',
  'combobox',
  'multi-select',
  'dialog',
  'alert-dialog',
  'sheet',
  'toast',
  'switch',
])
const HIDPI_COMPONENT_PAGES = new Set(['button', 'sparkline', 'data-grid'])
const EXCLUDED_VISUAL_PAGES = new Set([
  'agent-avatar',
  'arcade-pixel',
  'border-beam',
  'grid-loader',
  'matrix-orb',
  'motion-loader',
  'ransom-note',
  'shine-text',
  'pixel-flow-field',
  'market-heatmap',
  'ai-status',
  'aurora-curtain',
  'wave-text',
])

const GLOBAL_FULL_PATTERNS = [
  /^\.github\/workflows\/ci\.yml$/,
  /^package\.json$/,
  /^pnpm-lock\.yaml$/,
  /^pnpm-workspace\.yaml$/,
  /^scripts\//,
  /^tsconfig.*\.json$/,
  /^packages\/tokens\/src\//,
  /^packages\/react\/package\.json$/,
  /^packages\/react\/tsconfig.*\.json$/,
  /^packages\/react\/vite\.config\.ts$/,
  /^packages\/react\/vitest.*\.config\.ts$/,
  /^packages\/react\/playwright\.config\.ts$/,
  /^packages\/react\/pixelgate.*\.ts$/,
  /^packages\/react\/shot\//,
  /^packages\/react\/src\/(?:ui|tokens|fonts)\.css$/,
  /^packages\/react\/src\/fonts\//,
  /^packages\/react\/src\/theme\/(?:theme|tokens)\.css$/,
]

const DOCS_ONLY_PATTERNS = [
  /\.md$/i,
  /^docs\//,
  /^design\//,
  /^\.claude\//,
  /^packages\/react\/skills\//,
  /^packages\/react\/llms\.txt$/,
  /^packages\/react\/design-system\//,
  /^packages\/dots\/site\//,
  /^packages\/logos\/(?:bin|scripts)\//,
  /^packages\/[^/]+\/(?:LICENSE|NOTICE|README.*\.md|CHANGELOG\.md)$/i,
]

const hasTestInBrowser = (text, name) =>
  new RegExp(
    `\\b(?:test|it)(?:\\.\\w+)?\\(\\s*['"\`]${name}['"\`]|^\\s*['"]?${name}['"]?\\s*:`,
    'm',
  ).test(text)

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** 读取 packages/* 的工作区包名与反向依赖图（packageName -> 依赖它的工作区包集合）。 */
export function loadWorkspaceGraph(repoRoot) {
  const packagesDir = join(repoRoot, 'packages')
  const pkgs = new Map()
  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    const manifestPath = join(packagesDir, entry.name, 'package.json')
    if (!existsSync(manifestPath)) continue
    const pkg = JSON.parse(readFileSync(manifestPath, 'utf8'))
    pkgs.set(pkg.name, {
      name: pkg.name,
      dir: `packages/${entry.name}`,
      deps: new Set([
        ...Object.keys(pkg.dependencies ?? {}),
        ...Object.keys(pkg.devDependencies ?? {}),
        ...Object.keys(pkg.peerDependencies ?? {}),
      ]),
    })
  }
  const dependents = new Map([...pkgs.keys()].map((name) => [name, new Set()]))
  for (const pkg of pkgs.values()) {
    for (const dep of pkg.deps) {
      if (dependents.has(dep)) dependents.get(dep).add(pkg.name)
    }
  }
  return { pkgs, dependents }
}

/** 给定改动文件，按工作区依赖图展开受影响的工作区包名。 */
export function affectedWorkspacePackages(changed, graph) {
  const direct = new Set()
  for (const file of changed) {
    for (const pkg of graph.pkgs.values()) {
      if (file.startsWith(`${pkg.dir}/`)) direct.add(pkg.name)
    }
  }
  const all = new Set(direct)
  const queue = [...direct]
  while (queue.length > 0) {
    const cur = queue.shift()
    for (const dep of graph.dependents.get(cur) ?? []) {
      if (!all.has(dep)) {
        all.add(dep)
        queue.push(dep)
      }
    }
  }
  return { direct: [...direct].sort(), all: [...all].sort() }
}

const walkTs = (pkgDir, relDir) => {
  const fullDir = join(pkgDir, relDir)
  if (!existsSync(fullDir)) return []
  return readdirSync(fullDir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? walkTs(pkgDir, `${relDir}/${entry.name}`)
      : /\.(?:ts|tsx)$/.test(entry.name) && !/\.test\./.test(entry.name)
        ? [`${relDir}/${entry.name}`]
        : [],
  )
}

/** 构建与 vr-fast.mjs 一致的反向引用图与导出表，用于依赖面计算。 */
function buildReactMapContext(pkgDir) {
  const exportFiles = new Map()
  const entries = ['src/index.ts']
  for (const dir of readdirSync(join(pkgDir, 'src'), { withFileTypes: true })) {
    if (!dir.isDirectory()) continue
    for (const sub of [
      `src/${dir.name}`,
      ...readdirSync(join(pkgDir, 'src', dir.name), { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => `src/${dir.name}/${d.name}`),
    ]) {
      if (existsSync(join(pkgDir, sub, 'index.ts'))) entries.push(`${sub}/index.ts`)
    }
  }
  for (const entry of entries) {
    const dir = `${posix.dirname(entry)}/`
    for (const [file, names] of parseReexports(dir, readFileSync(join(pkgDir, entry), 'utf8'))) {
      exportFiles.set(file, [...(exportFiles.get(file) ?? []), ...names])
    }
  }
  const resolveImport = (from, spec) => {
    const base = posix.normalize(posix.join(posix.dirname(from), spec))
    return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find(
      (candidate) => /\.tsx?$/.test(candidate) && existsSync(join(pkgDir, candidate)),
    )
  }
  const dependents = new Map()
  const addEdge = (target, importer) => dependents.set(target, [...(dependents.get(target) ?? []), importer])
  const fileOfName = new Map()
  for (const [file, names] of exportFiles) for (const name of names) fileOfName.set(name, file)
  const isBarrel = (file) => /(^|\/)index\.tsx?$/.test(file)
  const workspaceImporters = new Map([
    ['@katana-ui/dots', []],
    ['@katana-ui/logos', []],
  ])
  for (const file of [...walkTs(pkgDir, 'src'), ...walkTs(pkgDir, 'gallery')]) {
    const text = readFileSync(join(pkgDir, file), 'utf8')
    for (const pkgName of workspaceImporters.keys()) {
      if (text.includes(`'${pkgName}`) || text.includes(`"${pkgName}`)) {
        workspaceImporters.get(pkgName).push(file)
      }
    }
    if (isBarrel(file)) continue
    for (const match of text.matchAll(/(?:\{([^}]*)\}\s*)?from\s+['"](\.[^'"]*)['"]/g)) {
      const target = resolveImport(file, match[2])
      if (!target) continue
      if (!isBarrel(target)) addEdge(target, file)
      else {
        for (const raw of (match[1] ?? '').split(',')) {
          const name = raw
            .replace(/^\s*type\s+/, '')
            .split(/\s+as\s+/)[0]
            .trim()
          const source = fileOfName.get(name)
          if (source) addEdge(source, file)
        }
      }
    }
  }
  const demoFiles = parseDemoFiles(readFileSync(join(pkgDir, 'gallery/demos.tsx'), 'utf8'))
  return { ctx: { pages: PAGES, exportFiles, dependents, demoFiles }, workspaceImporters }
}

function loadShotCoveredIds(pkgDir) {
  const baseDir = join(pkgDir, '.pixelgate-unit/baseline/chromium-linux')
  if (!existsSync(baseDir)) return new Set()
  const names = new Set()
  for (const file of readdirSync(baseDir)) {
    const m = /_graphite-(.+)\.png$/.exec(file)
    if (!m) continue
    names.add(m[1])
    names.add(m[1].replace(/^(?:katana|blocks|quotes|quant|ai|gaps)-/, ''))
  }
  return new Set(PAGES.map((p) => p.id).filter((id) => names.has(id)))
}

function loadMemleakPageIds(pkgDir) {
  const file = join(pkgDir, 'memleak/leaks.memleak.test.tsx')
  if (!existsSync(file)) return new Set()
  const text = readFileSync(file, 'utf8')
  const ids = new Set()
  for (const m of text.matchAll(/gallery\/usage\/([A-Za-z0-9]+)Usage\.tsx/g)) {
    const kebab = m[1]
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .toLowerCase()
    ids.add(kebab)
  }
  return ids
}

function matchE2eForPages(pkgDir, pageIds) {
  const e2eDir = join(pkgDir, 'e2e')
  const specs = readdirSync(e2eDir)
    .filter((f) => f.endsWith('.spec.ts') && !/^ui-gallery-(?:a11y|happo)\./.test(f))
    .sort()
  const dedicatedFiles = new Set()
  const galleryTitles = new Set()
  const hasPage = (body) =>
    pageIds.some((id) => body.includes(`'${id}'`) || body.includes(`"${id}"`) || body.includes(`#/${id}`))

  for (const file of specs) {
    const text = readFileSync(join(e2eDir, file), 'utf8')
    if (file === 'ui-gallery.spec.ts') {
      const starts = [...text.matchAll(/\btest\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g)]
      starts.forEach((m, i) => {
        const body = text.slice(m.index, starts[i + 1]?.index ?? text.length)
        if (hasPage(body)) galleryTitles.add(m[2])
      })
    } else if (hasPage(text)) {
      dedicatedFiles.add(`e2e/${file}`)
    }
  }
  return {
    dedicatedFiles: [...dedicatedFiles].sort(),
    galleryTitles: [...galleryTitles].sort(),
  }
}

const fullScope = (event, reason, workspacePackages = ['all']) => ({
  mode: 'full',
  reason,
  workspacePackages,
  run_shots: true,
  shots_mode: 'full',
  shots_shards: FULL_SHOTS_SHARDS,
  shots_files: '',
  run_memleak: true,
  run_e2e: true,
  e2e_mode: 'full',
  e2e_shards: FULL_E2E_SHARDS,
  e2e_files: '',
  e2e_gallery_grep: '',
  e2e_a11y_grep: '',
  // main 上原有设计不重复跑 visual（PR 已过）；workflow_dispatch 与 pull_request 跑全量 visual。
  run_visual: event !== 'push',
  visual_mode: 'full',
  visual_main_only: '',
  visual_hidpi_only: '',
})

/** 核心纯计算函数：根据事件与改动文件清单，计算各 CI job 的运行范围。 */
export function computeCiScope({ repoRoot, event, changed, forceFull = false }) {
  const graph = loadWorkspaceGraph(repoRoot)
  if (forceFull || event !== 'pull_request') {
    return fullScope(event, `event=${event}（全量）`, [...graph.pkgs.keys()].sort())
  }
  const files = [...new Set(changed.map((f) => f.trim()).filter(Boolean))].sort()
  if (files.length === 0) {
    return fullScope(event, '未检测到改动文件，保守回退全量', [...graph.pkgs.keys()].sort())
  }
  const ws = affectedWorkspacePackages(files, graph)

  for (const file of files) {
    if (GLOBAL_FULL_PATTERNS.some((re) => re.test(file))) {
      return fullScope(event, `命中全局/底座文件：${file}`, ws.all)
    }
    if (/^packages\/react\/browser\/(?!.*\.browser\.test\.tsx$)/.test(file)) {
      return fullScope(event, `改动浏览器测试共用底座：${file}`, ws.all)
    }
    if (/^packages\/react\/e2e\/(?!.*\.spec\.ts$)/.test(file)) {
      return fullScope(event, `改动 E2E 共用辅助文件：${file}`, ws.all)
    }
  }

  // 纯文档 / 技能 / 说明文件：gate 照跑，浏览器类全部跳过。
  if (files.every((f) => DOCS_ONLY_PATTERNS.some((re) => re.test(f)))) {
    return {
      mode: 'scoped',
      reason: '仅文档/非运行期文件改动，跳过浏览器套件（gate 照跑）',
      workspacePackages: ws.all,
      run_shots: false,
      shots_mode: 'none',
      shots_shards: [1],
      shots_files: '',
      run_memleak: false,
      run_e2e: false,
      e2e_mode: 'none',
      e2e_shards: [1],
      e2e_files: '',
      e2e_gallery_grep: '',
      e2e_a11y_grep: '',
      run_visual: false,
      visual_mode: 'none',
      visual_main_only: '',
      visual_hidpi_only: '',
    }
  }

  const pkgDir = join(repoRoot, 'packages/react')
  const { ctx, workspaceImporters } = buildReactMapContext(pkgDir)

  // 将 @katana-ui/dots 与 @katana-ui/logos 的 src 改动投影到 packages/react 中直接引入它们的源文件。
  const effectiveChanged = [...files]
  const reactChanged = files
    .filter((f) => f.startsWith('packages/react/'))
    .map((f) => f.slice('packages/react/'.length))
  if (files.some((f) => f.startsWith('packages/dots/src/'))) {
    for (const imp of workspaceImporters.get('@katana-ui/dots') ?? []) {
      effectiveChanged.push(`packages/react/${imp}`)
      reactChanged.push(imp)
    }
  }
  if (files.some((f) => f.startsWith('packages/logos/src/'))) {
    for (const imp of workspaceImporters.get('@katana-ui/logos') ?? []) {
      effectiveChanged.push(`packages/react/${imp}`)
      reactChanged.push(imp)
    }
  }
  const uniqueEffective = [...new Set(effectiveChanged)]
  const uniqueReact = [...new Set(reactChanged)]

  // 1. 用 vr-fast-map 计算视觉与页面影响面
  const vrSel = selectPages(uniqueEffective, ctx)
  const isSharedRuntime = vrSel.shared || vrSel.foundation

  // 2. 计算 shots 范围（复用 shot-coverage.mjs）
  const browserTests = readdirSync(join(pkgDir, 'browser'))
    .filter((f) => f.endsWith('.browser.test.tsx'))
    .sort()
  const testTexts = new Map(browserTests.map((f) => [f, readFileSync(join(pkgDir, 'browser', f), 'utf8')]))
  const sPlan = shotPlan(pkgDir, uniqueReact)
  const bt = browserTestPlan(pkgDir, uniqueReact, () => '', false)
  const behaviorFiles = coveredBehaviorTests(uniqueReact)
  const shotFiles = new Set([...bt.files, ...bt.whole, ...behaviorFiles])
  for (const name of sPlan.names) {
    for (const f of browserTests) {
      if (hasTestInBrowser(testTexts.get(f), name)) shotFiles.add(`browser/${f}`)
    }
  }
  const existingShotFiles = [...shotFiles].filter((f) => existsSync(join(pkgDir, f))).sort()

  const touchedRuntimeSrc = uniqueReact.some(
    (f) =>
      (/^src\//.test(f) && !/\.test\.tsx?$/.test(f)) ||
      /^gallery\/(?:pages|usage)\//.test(f) ||
      /^browser\//.test(f),
  )

  let run_shots = false
  let shots_mode = 'none'
  let shots_shards = [1]
  let shots_files = ''
  if (bt.shared || isSharedRuntime || existingShotFiles.length > MAX_SCOPED_SHOT_FILES) {
    run_shots = true
    shots_mode = 'full'
    shots_shards = FULL_SHOTS_SHARDS
  } else if (existingShotFiles.length > 0) {
    run_shots = true
    shots_mode = 'scoped'
    shots_shards = [1]
    shots_files = existingShotFiles.join(' ')
  } else if (touchedRuntimeSrc && !sPlan.covered) {
    // 改到了未映射到组件截图的源码且没被上层排除：无需全量 shots，交给 visual/e2e。
    run_shots = false
  }

  // 3. 计算 visual（pixelgate）范围
  const shotCovered = loadShotCoveredIds(pkgDir)
  let run_visual = false
  let visual_mode = 'none'
  let visual_main_only = ''
  let visual_hidpi_only = ''
  if (isSharedRuntime || vrSel.ids.length > 24) {
    run_visual = true
    visual_mode = 'full'
  } else if (vrSel.ids.length > 0) {
    const mainPages = []
    const hidpiPages = []
    for (const id of vrSel.ids) {
      if (EXCLUDED_VISUAL_PAGES.has(id)) continue
      if (!shotCovered.has(id)) {
        mainPages.push(`graphite--${id}`, `console--${id}`)
      }
      if (PAPER_PAGES.has(id)) {
        mainPages.push(`paper--${id}`)
      }
      if (HIDPI_COMPONENT_PAGES.has(id)) {
        hidpiPages.push(`graphite--${id}`)
      }
    }
    const uniqMain = [...new Set(mainPages)].sort()
    const uniqHidpi = [...new Set(hidpiPages)].sort()
    if (uniqMain.length > 0 || uniqHidpi.length > 0) {
      run_visual = true
      visual_mode = 'scoped'
      visual_main_only = uniqMain.join(' ')
      visual_hidpi_only = uniqHidpi.join(' ')
    }
  }

  // 4. 计算 e2e 范围
  const directE2eSpecs = uniqueReact
    .filter((f) => /^e2e\/[^/]+\.spec\.ts$/.test(f) && !f.endsWith('ui-gallery-happo.spec.ts'))
    .filter((f) => existsSync(join(pkgDir, f)))
    .sort()
  const touchedMegaSpec = directE2eSpecs.some(
    (f) => f === 'e2e/ui-gallery.spec.ts' || f === 'e2e/ui-gallery-a11y.spec.ts',
  )
  const pageIdSet = new Set(PAGES.map((p) => p.id))
  const affectedPageIds = [...new Set([...vrSel.ids, ...[...sPlan.names].filter((n) => pageIdSet.has(n))])].sort()

  let run_e2e = false
  let e2e_mode = 'none'
  let e2e_shards = [1]
  let e2e_files = ''
  let e2e_gallery_grep = ''
  let e2e_a11y_grep = ''

  if (isSharedRuntime || touchedMegaSpec || affectedPageIds.length > MAX_SCOPED_E2E_PAGES) {
    run_e2e = true
    e2e_mode = 'full'
    e2e_shards = FULL_E2E_SHARDS
  } else {
    const matched =
      affectedPageIds.length > 0 ? matchE2eForPages(pkgDir, affectedPageIds) : { dedicatedFiles: [], galleryTitles: [] }
    const specFiles = [...new Set([...directE2eSpecs, ...matched.dedicatedFiles])].sort()
    const a11yGrep =
      affectedPageIds.length > 0 ? `文档站(?:外壳)? (?:${affectedPageIds.map(escapeRegex).join('|')})（` : ''
    if (matched.galleryTitles.length > MAX_SCOPED_GALLERY_TITLES) {
      run_e2e = true
      e2e_mode = 'full'
      e2e_shards = FULL_E2E_SHARDS
    } else if (specFiles.length > 0 || matched.galleryTitles.length > 0 || a11yGrep) {
      run_e2e = true
      e2e_mode = 'scoped'
      e2e_shards = [1]
      e2e_files = specFiles.join(' ')
      e2e_gallery_grep = matched.galleryTitles
        .map((title) => title.split(/\$\{[^}]*\}/).map(escapeRegex).join('.*'))
        .join('|')
      e2e_a11y_grep = a11yGrep
    }
  }

  // 5. 计算 memleak 范围
  const memleakIds = loadMemleakPageIds(pkgDir)
  const touchedMemleak =
    isSharedRuntime ||
    uniqueReact.some((f) => f.startsWith('memleak/')) ||
    affectedPageIds.some((id) => memleakIds.has(id))

  const mode =
    shots_mode === 'full' && e2e_mode === 'full' && visual_mode === 'full' && touchedMemleak ? 'full' : 'scoped'

  return {
    mode,
    reason:
      mode === 'full'
        ? '改动波及共用层或大面积组件，回退全量'
        : `按依赖关系裁剪（改动 ${files.length} 文件，受影响页 ${affectedPageIds.length} 个）`,
    workspacePackages: ws.all,
    run_shots,
    shots_mode,
    shots_shards,
    shots_files,
    run_memleak: touchedMemleak,
    run_e2e,
    e2e_mode,
    e2e_shards,
    e2e_files,
    e2e_gallery_grep,
    e2e_a11y_grep,
    run_visual,
    visual_mode,
    visual_main_only,
    visual_hidpi_only,
  }
}

function readChangedFiles(repoRoot, base) {
  if (!base) return []
  try {
    const out = execFileSync('git', ['-c', 'core.quotepath=false', 'diff', '--name-only', '--no-renames', `${base}...HEAD`], {
      cwd: repoRoot,
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    })
    return out.split('\n').map((s) => s.trim()).filter(Boolean)
  } catch {
    return []
  }
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url
if (isMain) {
  const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const args = process.argv.slice(2)
  const argOf = (flag) => {
    const idx = args.indexOf(flag)
    return idx >= 0 ? args[idx + 1] : undefined
  }
  const event = argOf('--event') ?? process.env.GITHUB_EVENT_NAME ?? 'pull_request'
  const base = argOf('--base')
  const filesArg = argOf('--files')
  const ghOut = argOf('--github-output') ?? process.env.GITHUB_OUTPUT
  const forceFull = args.includes('--full')
  const changed = filesArg !== undefined ? filesArg.split(',').filter(Boolean) : readChangedFiles(repoRoot, base)
  const scope = computeCiScope({ repoRoot, event, changed, forceFull })

  if (ghOut) {
    const lines = [
      `mode=${scope.mode}`,
      `run_shots=${scope.run_shots}`,
      `shots_mode=${scope.shots_mode}`,
      `shots_shards=${JSON.stringify(scope.shots_shards)}`,
      `shots_files=${scope.shots_files}`,
      `run_memleak=${scope.run_memleak}`,
      `run_e2e=${scope.run_e2e}`,
      `e2e_mode=${scope.e2e_mode}`,
      `e2e_shards=${JSON.stringify(scope.e2e_shards)}`,
      `e2e_files=${scope.e2e_files}`,
      `e2e_gallery_grep=${scope.e2e_gallery_grep}`,
      `e2e_a11y_grep=${scope.e2e_a11y_grep}`,
      `run_visual=${scope.run_visual}`,
      `visual_mode=${scope.visual_mode}`,
      `visual_main_only=${scope.visual_main_only}`,
      `visual_hidpi_only=${scope.visual_hidpi_only}`,
    ]
    appendFileSync(ghOut, `${lines.join('\n')}\n`)
  }
  process.stdout.write(`${JSON.stringify(scope, null, 2)}\n`)
}
