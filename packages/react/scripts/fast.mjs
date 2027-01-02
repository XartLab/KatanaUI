#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 快速模式（用户 2026-11-18：「速度太慢，得要 fast 模式」）：平时改完只查改动波及的那一圈，全量留到合并前（pnpm test、pnpm test:e2e、pnpm vr）。
// 步骤：改动文件的格式与 lint → 类型检查（全量，约 9 秒）→ 受影响的单测（vitest --changed）→ 受影响页的 e2e（按页 id 在用例源码里挑）→ vr:fast。
// 用法：pnpm fast [--base <ref>] [--no-e2e] [--no-vr] [--pages]（--pages：有组件截图也照跑整页 vr:fast）；任何一步失败就停，退出码非 0。
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  GRAPHITE_ALL,
  browserTestPlan,
  coveredBehaviorTests,
  declaredTestNames,
  gitDiffOf,
  packageChanges,
  pnpmCommand,
  prefixProblem,
  ranAnyShot,
  repoChanges,
  shotExternalChanged,
  shotNamePattern,
  shotPlan,
} from './shot-coverage.mjs'
import { archRatchetNeeded } from './arch-ratchet.mjs'
import { designRatchetNeeded } from './design-ratchet.mjs'
import { selectorCostNeeded } from './selector-cost-lint.mjs'

const pkgDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const has = (name) => args.includes(name)
const base = has('--base') ? args[args.indexOf('--base') + 1] : 'HEAD'
if (!base || base.startsWith('-')) {
  process.stdout.write('--base 后面要跟一个提交或分支，例：pnpm fast --base origin/main\n')
  process.exit(2)
}

// 预算：快速模式一分钟跑不完就是 bug（用户 2026-11-18）。超了照样报通过与否，但退出码非 0，并点名最慢的一步。
const BUDGET_S = 60
const startedAll = Date.now()
const timings = []
// 怎么调 pnpm 见 shot-coverage.mjs 的 pnpmCommand：不经 shell，Windows 上只认 pnpm 自己传进来的路径。
const pnpmSelf = pnpmCommand(process.env, process.platform, process.execPath)
const run = (label, rawCmd, rawArgs, extraEnv = {}, hint = '') => {
  const started = Date.now()
  process.stdout.write(`\n== ${label} ==\n`)
  if (rawCmd === 'pnpm' && !pnpmSelf) {
    process.stdout.write(
      'Windows 上请用 `pnpm fast` 启动：直接 node scripts/fast.mjs 时拿不到 pnpm 自己的路径（npm_execpath）。\n',
    )
    process.exit(2)
  }
  const [cmd, ...pre] = rawCmd === 'pnpm' ? pnpmSelf : [rawCmd]
  const result = spawnSync(cmd, [...pre, ...rawArgs], {
    cwd: pkgDir,
    stdio: 'inherit',
    env: { ...process.env, ...extraEnv },
  })
  const secs = ((Date.now() - started) / 1000).toFixed(1)
  if (result.status !== 0) {
    if (result.error) process.stdout.write(`起不来：${result.error.message}\n`)
    process.stdout.write(`✗ ${label} 失败（${secs}s）\n`)
    if (hint) process.stdout.write(`${hint}\n`)
    process.exit(result.status ?? 1)
  }
  timings.push([label, Number(secs)])
  process.stdout.write(`✓ ${label}（${secs}s）\n`)
}
// 互不依赖的几步并行跑（#401）：输出先攒着，跑完按原来的顺序打印；有一步失败就打出它的输出与提示并停。
// 计时：每步记自己的秒数，另记一行「并行组」的墙钟时间，超预算时点名的还是最慢的那一步。
const runGroup = async (steps) => {
  const started = Date.now()
  const results = await Promise.all(
    steps.map(
      ({ label, cmd: rawCmd, args: rawArgs, hint = '' }) =>
        new Promise((done) => {
          const t0 = Date.now()
          const [cmd, ...pre] = rawCmd === 'pnpm' ? pnpmSelf : [rawCmd]
          const child = spawn(cmd, [...pre, ...rawArgs], {
            cwd: pkgDir,
            env: { ...process.env, FORCE_COLOR: '0' },
          })
          let out = ''
          child.stdout.on('data', (d) => (out += d))
          child.stderr.on('data', (d) => (out += d))
          child.on('error', (e) => (out += `起不来：${e.message}\n`))
          child.on('close', (code) =>
            done({ label, code, out, hint, secs: Number(((Date.now() - t0) / 1000).toFixed(1)) }),
          )
        }),
    ),
  )
  for (const { label, code, out, hint, secs } of results) {
    process.stdout.write(`\n== ${label} ==\n`)
    if (code !== 0) {
      process.stdout.write(out)
      process.stdout.write(`✗ ${label} 失败（${secs}s）\n`)
      if (hint) process.stdout.write(`${hint}\n`)
      process.exit(code ?? 1)
    }
    timings.push([label, secs])
    process.stdout.write(`✓ ${label}（${secs}s）\n`)
  }
  process.stdout.write(`（以上 ${steps.length} 步并行，共 ${((Date.now() - started) / 1000).toFixed(1)}s）\n`)
}
// 命令失败（base 拼错、不在 git 仓库里……）就停：失败时 stdout 是空的，不停就成了「没有改动，跳过」的假绿（#345）。
const capture = (cmd, cmdArgs) => {
  const r = spawnSync(cmd, cmdArgs, { cwd: pkgDir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (r.status !== 0) {
    const why = (r.error?.message ?? r.stderr ?? '').trim().split('\n')[0]
    process.stdout.write(`✗ ${cmd} ${cmdArgs.join(' ')} 失败（退出码 ${r.status}）：${why}\n`)
    process.exit(2)
  }
  return r.stdout
}
const git = (gitArgs) => capture('git', ['-c', 'core.quotepath=false', ...gitArgs])

// 改动文件：相对 base 的已跟踪改动 + 未跟踪的新文件。allChanged 是整仓库的（仓库根相对），changed 只留本包（包内相对）。
const root = git(['rev-parse', '--show-toplevel']).trim()
// 包在仓库里的前缀问 git 要（总是正斜杠）：自己拿 pkgDir 去减 root，Windows 上一边反斜杠一边正斜杠，前缀永远对不上，什么都不查就报「没有改动」（#338）。
const prefix = git(['rev-parse', '--show-prefix']).trim()
const problem = prefixProblem({ root, prefix, pkgDir, platform: process.platform })
if (problem) {
  process.stdout.write(`✗ 改动检测自检失败：${problem}。这样认不出任何改动，先修 fast.mjs。\n`)
  process.exit(2)
}
const allChanged = repoChanges({
  // --no-renames：改名拆成「删旧名 + 加新名」，把文件挪出本包时旧名也算本包的改动（不然只剩包外的新名，本包报「没有改动」）。
  diff: git(['diff', '--name-only', '--no-renames', '-z', base]),
  // 在仓库根列未跟踪的：包外新加的文件（如 tokens）也要进 allChanged，算共用底座变了。
  untracked: git(['-C', root, 'ls-files', '--others', '--exclude-standard', '-z']),
})
const changed = packageChanges(allChanged, prefix)
if (changed.length === 0) {
  process.stdout.write('没有改动，跳过。\n')
  process.exit(0)
}
process.stdout.write(`改动 ${changed.length} 个文件\n`)

// 删掉的文件（含改名的旧名）不交给 lint：文件不在了。它的影响由类型检查和单测去查。
const lintable = changed.filter(
  (f) =>
    /\.(m?[jt]sx?|css|json)$/.test(f) &&
    !f.startsWith('.pixelgate/') &&
    // 生成物（接口快照、体积预算、设计系统产物、shadcn 清单，vite.config 的 fmt / lint 忽略了它们）：只改了它们时 vp check 拿不到文件会直接报错。
    !/^(api\/|size-budget\.json$|design-system\/|registry\.json$)/.test(f) &&
    existsSync(join(pkgDir, f)),
)
// 只改了 CSS / JSON 时没有 lint 能查的文件，vp check 会报 "Linting could not start"：这时只跑 fmt --check。
const scripts = lintable.filter((f) => /\.m?[jt]sx?$/.test(f))
if (scripts.length) run('格式与 lint（只查改动文件）', 'pnpm', ['exec', 'vp', 'check', ...lintable])
else if (lintable.length)
  run('格式（只改了 CSS / JSON，没有可 lint 的文件）', 'pnpm', ['exec', 'vp', 'fmt', '--check', ...lintable])
// 类型检查、发包检查、受影响的单测与组件截图互不依赖，并行跑（#401：原来依次跑约 80 秒）；先在这里列步骤，截图挑完件后一起起。
// 发包这一面（#398）：改到公开源码、发包配置或这几道检查自己的文件时才跑，四项在 package-gates.mjs 里再并行（约 10 秒）。
const packageGates = changed.some((f) =>
  /^(src\/(?!.*\.test\.tsx?$)|api\/|type-tests\/|skills\/|llms\.txt$|package\.json$|tsconfig(\.build)?\.json$|vite\.config\.ts$|size-budget\.json$|scripts\/(api-report|size|package-gates|package-gates-lib|pack-smoke|check-skills)\.mjs$)/.test(
    f,
  ),
)
const checkSteps = [
  {
    label: '类型检查（Vite+ 任务缓存，没改就秒过）',
    cmd: 'pnpm',
    args: ['exec', 'vp', 'run', 'tsc'],
  },
  ...(packageGates
    ? [
        {
          label: '发包检查（公开接口 · 使用方类型 · 体积 · 随包技能）',
          cmd: process.execPath,
          args: ['scripts/package-gates.mjs'],
          hint: '接口变了跑 pnpm api 更新快照并写 CHANGELOG；体积变小跑 node scripts/size.mjs --lower；超预算先查是不是误把大依赖打进来了。',
        },
      ]
    : []),
  {
    label: '文字对比度（算出来的，不开浏览器）',
    cmd: process.execPath,
    args: [join(root, 'scripts/contrast.mjs')],
    hint: '跑 node scripts/contrast.mjs --fix 自动改；规则见该脚本文件头。',
  },
  {
    label: '受影响的单测',
    cmd: 'pnpm',
    args: ['exec', 'vp', 'test', 'run', '--changed', base, '--passWithNoTests'],
  },
  // 架构棘轮读源码文本与属性表、不经 import 图，vitest --changed 挑不到它；改了源码或属性表就单跑（#461、#466）。
  // props / bool 用现算的属性表（--fresh-props，约 6 秒，与类型检查并行），不读可能没重新生成的 props.generated.json。
  ...(archRatchetNeeded(changed)
    ? [
        {
          label: '架构棘轮（分层 · props · 外观布尔 · 相似件）',
          cmd: process.execPath,
          args: ['scripts/arch-ratchet.mjs', '--fresh-props'],
          hint: '复杂件的细项收进分组对象，外观布尔改 variant，长得一样的件合成一个；规则见 scripts/arch-ratchet.mjs 文件头。',
        },
      ]
    : []),
  // 视觉棘轮也读源码文本（直读色阶、阴影里写死颜色、裸颜色、像素微调），不经 import 图；不到 1 秒，改了源码就跑。
  ...(designRatchetNeeded(changed)
    ? [
        {
          label: '视觉棘轮（色阶 · 阴影色 · 裸颜色 · 像素微调）',
          cmd: process.execPath,
          args: ['scripts/design-ratchet.mjs'],
          hint: '读 characteristics 与语义 token，阴影用 var(--shadow-*)，对齐靠盒子；几何本身的偏移在那一行写 design-ok: 原因。规则见 scripts/design-ratchet.mjs 文件头。',
        },
      ]
    : []),
  // 选择器代价也读样式文本，不到 1 秒，改了样式就跑。
  ...(selectorCostNeeded(changed)
    ? [
        {
          label: '选择器代价（整页重算 · 默认吸附）',
          cmd: process.execPath,
          args: ['scripts/selector-cost-lint.mjs'],
          hint: '跑 node scripts/selector-cost-lint.mjs --fix 自动改；剩下的给元素一个类名，写在选择器最后一段。规则见该脚本文件头。',
        },
      ]
    : []),
]
// 组件级截图（Vitest 浏览器模式 + pixelgate，browser/*.browser.test.tsx）：直接在浏览器里渲染件，不构建整站。
// 不用 vitest --changed：演示文件从 src/index 这类桶引件，桶一动所有截图都算「相关」。按件名挑：改动的件与（传递）引用它的件。
const plan = shotPlan(pkgDir, changed)
// 改了截图测试本身：只跑改动落到的那几个 test（落在 test 之外就是那个文件的全部）；底座（render、open-frame、浏览器配置）改了才退回代表件。#201：原来一改就整套，约 6 分钟。
// 本包之外会改像素的东西（tokens 包、pixelgate-cli / playwright 的版本）变了，也算共用底座。
const bt = browserTestPlan(pkgDir, changed, gitDiffOf(pkgDir, base), shotExternalChanged(root, base, allChanged))
const browserTests = readdirSync(join(pkgDir, 'browser')).filter((f) => f.endsWith('.browser.test.tsx'))
const shotArgs = ['exec', 'vp', 'test', 'run', '-c', 'vitest.browser.config.ts']
// 代表件（改了共用层时截它们）：只从五个截图文件里挑（原语、读数、积木、行情、量化图），每多开一个文件就多一次开页（#401：开页占这一步八成时间）。
const REPRESENTATIVE = [
  'button',
  'input',
  'select',
  'dialog',
  'tabs',
  'tag',
  'kbd',
  'led',
  'data-grid',
  'news-feed',
  'status-bar',
  'panel-frame',
  'sparkline',
  'metric-card',
  'quote-table',
  'watchlist',
  'treemap',
  'equity-curve',
  'market-heatmap',
]
// 复用 shot-coverage.mjs 的 parseTests 认出全部测试声明（含按表生成 `const items = { ... }` 的变量引用项，#450），
// 别处出现的同名字符串（role 'button'）不算，不然会多开不相干的文件（#401）。
const testTexts = new Map(browserTests.map((f) => [f, readFileSync(join(pkgDir, 'browser', f), 'utf8')]))
const testIndex = new Map(browserTests.map((f) => [f, declaredTestNames(testTexts.get(f))]))
const hasTest = (file, n) => testIndex.get(file.replace(/^browser\//, ''))?.has(n) ?? false
// 只查行为、没有截图的浏览器测试文件（ui-sdk-primitives、continuity）：改到它们时不当截图挑名字，整个文件当行为测试跑。
const hasShots = (f) => /graphite/.test(testTexts.get(f.replace(/^browser\//, '')) ?? '')
// 删掉或改名掉的测试文件（旧名）不跑：文件不在了，交给 vitest 只会报找不到测试。
const behaviorFiles = [...new Set([...bt.files, ...bt.whole, ...coveredBehaviorTests(changed)])].filter(
  (f) => !hasShots(f) && existsSync(join(pkgDir, f)),
)
const shotNames = new Set([...bt.names].filter((n) => bt.files.some((f) => hasShots(f) && hasTest(f, n))))
for (const n of bt.names) if (!shotNames.has(n)) bt.names.delete(n)
for (const n of bt.precise) if (!shotNames.has(n)) bt.precise.delete(n)
const wanted = new Set([...plan.names, ...bt.names])
if (bt.shared) for (const n of REPRESENTATIVE) if (browserTests.some((f) => hasTest(f, n))) wanted.add(n)
// 组件截图一步：写一份 JSON 报告，一张都没跑到算失败（非 0 退出并点名），免得名字对不上时假通过。
const shotReport = join(pkgDir, 'node_modules', '.cache', 'fast-shots.json')
// 截图本地也不写基线（#345）：本平台没有基线时这一步会整批红，先说清楚是缺基线，不是件坏了。
const noBaseline = (dir) => {
  if (!existsSync(join(pkgDir, dir)))
    process.stdout.write(`\n（本平台没有基线 ${dir}：下面的截图会整批报缺参考图。两个平台的基线见 #339）\n`)
}
// 截图测试（主截图那一步）不当场跑：挑好件后跟类型检查、单测并成一组（#401）。跑完再查是不是一张都没截到。
const shotChecks = []
const runShots = (label, shotFiles, pattern, what, defer = false) => {
  noBaseline(`.pixelgate-unit/baseline/chromium-${process.platform}`)
  const args = [
    ...shotArgs,
    ...shotFiles,
    '-t',
    pattern,
    '--reporter=default',
    '--reporter=json',
    `--outputFile.json=${shotReport}`,
  ]
  const hint =
    '缺参考图或像素变了：确认是预期改动后 pnpm exec pixelgate approve --out-dir .pixelgate-unit 收为基线（本地不自动写，#345）'
  const after = () => {
    if (!ranAnyShot(JSON.parse(readFileSync(shotReport, 'utf8')))) {
      process.stdout.write(`✗ ${label}：一张都没跑到（${what}）\n`)
      process.exit(1)
    }
  }
  if (defer) {
    checkSteps.push({ label, cmd: 'pnpm', args, hint })
    shotChecks.push(after)
    return
  }
  run(label, 'pnpm', args, {}, hint)
  after()
}
// 认不出的写法（test.each、多行声明、模板名……）、diff 取不到：这个截图测试文件整个跑（Graphite）。外层包 describe 也能匹配。
// 文件里根本没有截图测试（只查行为的浏览器测试，如 ui-sdk-primitives、continuity）：不算截图，整个文件当行为测试跑一遍（几秒）。
const wholeShots = [...bt.whole].filter(hasShots)
if (behaviorFiles.length)
  run(`浏览器行为测试（${behaviorFiles.join('、')}：没有截图，整个文件跑）`, 'pnpm', [...shotArgs, ...behaviorFiles])
if (wholeShots.length)
  runShots(
    `组件截图（${wholeShots.join('、')} 解析不确定：整个文件 · Graphite）`,
    wholeShots,
    GRAPHITE_ALL,
    `这些文件里没有 graphite 的测试：${wholeShots.join(', ')}`,
  )
// 改动只落在 skip / todo 的截图测试上：没有可截的，跳过这一步。
for (const f of bt.skippedOnly) process.stdout.write(`\n（${f}：只改了跳过的截图测试，不截）\n`)
if (wanted.size) {
  // 预算：一张约 0.6–1.2 秒，最多截 MAX_SHOTS 个件。波及更多（改了 lib、原语这类底层）就只截代表件（与波及的取交集，不再从波及的里补满：#401），
  // 其余留给合并前的整套。改动正好落到的 test 排最前，不会被代表件挤掉。
  const MAX_SHOTS = 30
  // 改到的件文件本身（测试名等于文件名）排在代表件前：新件同时动了 index.ts 这类共用文件时，波及面一大，它自己不能被挤掉（#470）。
  const direct = changed.map((f) => f.replace(/^.*\//, '').replace(/\.tsx?$/, '')).filter((n) => wanted.has(n))
  const all = [...wanted]
  const names =
    all.length <= MAX_SHOTS
      ? all
      : [...new Set([...bt.precise, ...direct, ...REPRESENTATIVE.filter((n) => wanted.has(n))])].slice(0, MAX_SHOTS)
  if (names.length < all.length)
    process.stdout.write(
      `\n（波及 ${all.length} 个件，快速模式截其中 ${names.length} 个代表件；合并前整套截图会全截）\n`,
    )
  if (bt.shared) process.stdout.write('\n（改了截图测试的共用底座：截代表件，不跑整套；合并前整套截图会全截）\n')
  const themed = changed.some((f) => /^src\/theme\/(theme|tokens)\.css$/.test(f) || f.includes('tokens'))
  const themes = themed ? 'graphite|console' : 'graphite'
  // 改动的测试文件里的名字只在改动的文件里找（别的文件里同名的件不拖进来）；波及的件按名字在所有文件里找。
  const files = browserTests.filter((f) =>
    names.some(
      (n) =>
        (bt.files.includes(`browser/${f}`) && bt.names.has(n)) || ((plan.names.has(n) || bt.shared) && hasTest(f, n)),
    ),
  )
  // 快速模式只截 Graphite；改了主题或令牌才两个主题都截（Console 留给合并前的整套）。
  // Vitest 拼全名用 ' > '（「graphite > lcd」）。
  runShots(
    `组件截图（${names.length} 个件 · ${themes.replace('|', ' + ')}）`,
    files.map((f) => `browser/${f}`),
    shotNamePattern(themes, names),
    `测试名对不上：${names.join(', ')}`,
    true,
  )
}
await runGroup(checkSteps)
for (const check of shotChecks) check()

// 受影响的页：复用 vr-fast 的映射（--dry 只打印页名，不截图）。
const dry = capture('node', ['scripts/vr-fast.mjs', '--dry', ...(has('--base') ? ['--base', base] : [])])
const pageIds = [...new Set([...dry.matchAll(/(?:graphite|console)--([a-z0-9-]+)/g)].map((m) => m[1]))].filter(
  (id) => !id.startsWith('shell-'),
)
// e2e 只跑改动的件自己那页（页 id = 文件名）：引用它的那些页，样子已由组件截图查过，行为留给合并前的全量 e2e。
// 认不出自己那页时（改的是 model、hook……）才退回波及的页，最多 3 页。
const own = new Set(changed.map((f) => /([a-z0-9-]+?)(?:-model)?\.(?:tsx?|css)$/.exec(f)?.[1]).filter(Boolean))
// 页 id 取文档站目录（registry.ts 里的 id: '…'），不经 vr-fast 的页单（共用层时它只列代表页）。
const registryIds = new Set(
  [...readFileSync(join(pkgDir, 'gallery', 'registry.ts'), 'utf8').matchAll(/^\s+id: '([a-z0-9-]+)',/gm)].map(
    (m) => m[1],
  ),
)
const ownIds = [...own].filter((id) => registryIds.has(id))
const ids = ownIds.length ? ownIds : pageIds.length <= 3 ? pageIds : []

// 共用层改动（vr-fast 提示「共用层」）波及面太大，快速模式不跑 e2e，提示合并前跑全量。
// 改动的件自己有页时照跑那页的 e2e（Lcd 被很多页用到也算共用层，但它自己那页的行为要查）。
const shared = dry.includes('共用层') && !ownIds.length
if (shared) process.stdout.write('\n（共用层改动：快速模式跳过 e2e，合并前请跑 pnpm test:e2e）\n')
if (!has('--no-e2e') && ids.length && !shared) {
  // e2e 用例名是中文，没法按页 id 过滤；在用例源码里找提到这些页 id 的 test(...)，取它们的标题拼成 -g。
  // 各页的专属用例分在 e2e/ 下几个 spec 里（ui-gallery.spec.ts 与按组拆出来的）；a11y 与 happo 是全站扫，不按页挑。
  const specs = readdirSync(join(pkgDir, 'e2e')).filter(
    (f) => f.endsWith('.spec.ts') && !/^ui-gallery-(a11y|happo)\./.test(f),
  )
  const titles = new Set()
  const files = new Set()
  for (const file of specs) {
    const spec = readFileSync(join(pkgDir, 'e2e', file), 'utf8')
    const starts = [...spec.matchAll(/\btest\(\s*(['`])((?:\\.|(?!\1).)*)\1/g)]
    starts.forEach((m, i) => {
      const body = spec.slice(m.index, starts[i + 1]?.index ?? spec.length)
      if (ids.some((id) => body.includes(`'${id}'`) || body.includes(`"${id}"`) || body.includes(`#/${id}`))) {
        titles.add(m[2])
        files.add(`e2e/${file}`)
      }
    })
  }
  if (titles.size === 0) process.stdout.write('\n（受影响的页没有专属 e2e 用例，跳过 e2e）\n')
  else if (titles.size > 15)
    process.stdout.write(`\n（波及 ${titles.size} 条 e2e，太多：快速模式跳过，合并前请跑 pnpm test:e2e）\n`)
  else {
    // 标题里的模板占位（如 ${theme}）当任意字符；其余字面量转义。
    const literal = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const grep = [...titles]
      .map((t) =>
        t
          .split(/\$\{[^}]*\}/)
          .map(literal)
          .join('.*'),
      )
      .join('|')
    run(
      `受影响的 e2e（${titles.size} 条，dpr-1）`,
      'pnpm',
      ['exec', 'playwright', 'test', ...files, '--project=dpr-1', '--workers=2', '-g', grep],
      {
        PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH ?? '/opt/pw-browsers',
      },
    )
  }
}
// 改动全落在有组件截图的件上：组件截图已经比过像素，整页 vr:fast（先构建整站，约 50 秒）留给合并前的全量。
if (!has('--no-vr') && !has('--pages') && plan.covered)
  process.stdout.write('\n改动都在有组件截图的件上：跳过整页 vr:fast（--pages 强制跑；合并前全量 pnpm vr 会跑）。\n')
else if (!has('--no-vr') && !has('--pages') && shared)
  process.stdout.write(
    '\n共用层改动：快速模式已截代表件，整页回归跳过（#401）。合并前照 AGENTS.md 跑一次全量 pnpm vr（--pages 强制跑 vr:fast）。\n',
  )
else if (!has('--no-vr')) {
  noBaseline(`.pixelgate/baseline/desktop-${process.platform}`)
  run(
    '视觉回归（vr:fast）',
    'node',
    ['scripts/vr-fast.mjs', ...(has('--base') ? ['--base', base] : [])],
    {},
    '缺基线或像素变了：看 .pixelgate/report/index.html，确认是预期改动后 pnpm vr:approve 收为基线（本地不自动写，#345）',
  )
}
const total = (Date.now() - startedAll) / 1000
if (total > BUDGET_S) {
  const [slowLabel, slowSecs] = timings.toSorted((a, b) => b[1] - a[1])[0] ?? ['?', 0]
  process.stdout.write(
    `\n✗ 快速模式用了 ${total.toFixed(1)} 秒，超过 ${BUDGET_S} 秒预算——这是 bug。最慢的一步：${slowLabel}（${slowSecs}s）。\n`,
  )
  process.exit(1)
}
process.stdout.write(
  `\n快速模式通过（${total.toFixed(1)} 秒，预算 ${BUDGET_S} 秒）。合并前再跑一次全量：pnpm test && pnpm test:e2e && pnpm vr\n`,
)

// 回执行（#347）：写明这次 fast 验的是哪份补丁，贴进 PR 正文。审查者对 PR 的 diff 算 git patch-id --stable，对不上就是改完没再验。
// 补丁身份不随 rebase 变（内容没变就是同一个），也不能拿旧补丁的验证去证明新补丁。做法借自 Mouriya-Emma/skills 的 gh-contract（只借思路，没拷代码）。
const sh = (cmd, cmdArgs, input) =>
  spawnSync(cmd, cmdArgs, { cwd: pkgDir, encoding: 'utf8', input, maxBuffer: 256 * 1024 * 1024 })
if (base === 'HEAD') process.stdout.write('回执：要贴进 PR 的回执，提交后用 pnpm fast --base origin/main 跑。\n')
else if (sh('git', ['status', '--porcelain']).stdout.trim())
  process.stdout.write('回执：工作区还有没提交的改动，这次通过不能当回执（先提交再跑）。\n')
else {
  const head = sh('git', ['rev-parse', 'HEAD']).stdout.trim()
  const patch = sh('git', ['patch-id', '--stable'], sh('git', ['diff', `${base}...HEAD`]).stdout).stdout.split(' ')[0]
  process.stdout.write(`回执：fast 通过 · patch ${patch || '（空 diff）'} · base ${base} · HEAD ${head.slice(0, 12)}\n`)
}
