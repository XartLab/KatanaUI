// SPDX-License-Identifier: MIT
// 发包检查共用的纯函数（#398）：出口表、接口快照的比对、体积预算。脚本只管读写与打印，判定都在这里，好写单测。

/** package.json 的 exports 里有 TS 源码的出口：[出口路径, 源码路径]。 */
export const sourceEntries = (pkg) =>
  Object.entries(pkg.exports)
    .filter(([, t]) => typeof t === 'object' && t.source?.endsWith('.ts'))
    .map(([name, t]) => [name, t.source])

/** 出口路径变文件名：'.' → fallback，'./quant/format' → 'quant-format'。 */
export const entryFileName = (name, root = 'index') => (name === '.' ? root : name.slice(2).replaceAll('/', '-'))

/**
 * 去掉注释、import 行、`export { … }` 列表与空行：只剩声明本身。注释、共用块的路径与各块的导出列表变了不算接口变了；
 * 对外给出哪些名字由 exportedNames 按出口单独比。
 */
export function shapeLines(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((l) => l.replace(/^\s*\/\/.*$/, '').trim())
    .filter((l) => l !== '' && !l.startsWith('import ') && !l.startsWith('export {'))
}

/** a 里有、b 里没有的行，按次数算（同一行在 a 里多出来的那几次也算）。 */
export function minus(a, b) {
  const left = new Map()
  for (const l of b) left.set(l, (left.get(l) ?? 0) + 1)
  return a.filter((l) => {
    const n = left.get(l) ?? 0
    if (n > 0) {
      left.set(l, n - 1)
      return false
    }
    return true
  })
}

/** 一个出口文件对外给出的名字（export { A, type B, c as D } 里取 B、D 这种对外名）。 */
export function exportedNames(text) {
  const names = new Set()
  for (const [, list] of text.matchAll(/export\s*\{([^}]*)\}/g))
    for (const part of list.split(',')) {
      const name = part
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)
        .at(-1)
        ?.trim()
      if (name) names.add(name)
    }
  for (const [, name] of text.matchAll(
    /export\s+(?:declare\s+)?(?:const|function|class|type|interface|enum)\s+([\w$]+)/g,
  ))
    names.add(name)
  return names
}

/**
 * 比对两份快照（{ 文件名: 内容 }）。entries 是出口文件名（不含 _shared/）。
 * 返回 { same: 文本完全一样, shapeSame: 形状没变, removed, added, exports: [{ file, gone, added }] }。
 * 形状按全部文件合起来比：声明在共用块之间搬家时两边抵消，不算变。
 */
export function compareSnapshots(before, after, entries) {
  const all = (snap) => Object.values(snap).flatMap(shapeLines)
  const removed = minus(all(before), all(after))
  const added = minus(all(after), all(before))
  const exports = []
  for (const file of entries) {
    const a = exportedNames(before[file] ?? '')
    const b = exportedNames(after[file] ?? '')
    const gone = [...a].filter((n) => !b.has(n))
    const extra = [...b].filter((n) => !a.has(n))
    if (gone.length || extra.length) exports.push({ file, gone, added: extra })
  }
  const keys = new Set([...Object.keys(before), ...Object.keys(after)])
  const same = [...keys].every((k) => before[k] === after[k])
  return {
    same,
    shapeSame: removed.length === 0 && added.length === 0 && exports.length === 0,
    removed,
    added,
    exports,
  }
}

/** 体积预算：量出来的数加 2% 余量，再向上取到 256 字节。余量跟大小成比例，不会出现只差几个字节的预算。 */
export const BUDGET_MARGIN = 0.02
export const BUDGET_STEP = 256
export const budgetFor = (size) => Math.ceil((size * (1 + BUDGET_MARGIN)) / BUDGET_STEP) * BUDGET_STEP

/** 量出来的体积对预算的判定：over 超了、missing 没预算、lowerable 变小到可以收紧（新预算比旧的小）。 */
export function judgeSize(size, limit) {
  if (limit === undefined) return 'missing'
  if (size > limit) return 'over'
  return budgetFor(size) < limit ? 'lowerable' : 'ok'
}

/** 使用方类型测试要的依赖包目录（相对 packages/react，经安装好的依赖走，包单独拿出来也成立，#1881）。 */
export const LOGOS_DIR = 'node_modules/@katana-ui/logos'

/**
 * @katana-ui/logos 的类型入口（相对 packages/react）：取它 package.json 里 "." 出口的 types 条件。
 * 指向构建产物 lib/，只在 install 的 prepare 里生成，门禁机器上可能没有（#420）。
 */
export const logosTypesPath = (pkg, dir = LOGOS_DIR) => `${dir}/${pkg.exports['.'].types.replace(/^\.\//, '')}`

/** @katana-ui/dots 同理：接口快照里引了它，类型出口也指向构建产物 lib/。 */
export const DOTS_DIR = 'node_modules/@katana-ui/dots'

/** 产物在就不动，返回 0；不在就构建一次，返回构建的退出码（拿不到退出码算 1），非 0 时调用方中止，不带着缺的产物往下跑。 */
export function ensureBuilt({ exists, build }) {
  if (exists()) return 0
  return build() ?? 1
}

/** 从 package.json 的 exports 与 bin 里收集所有随包发出的目标路径（跳过仅开发期用的 source / katana-source）。 */
export function collectExportTargets(pkg) {
  const targets = new Set()
  const visit = (val) => {
    if (typeof val === 'string') {
      targets.add(val.replace(/^\.\//, ''))
    } else if (val && typeof val === 'object') {
      for (const [cond, next] of Object.entries(val)) {
        if (cond === 'source' || cond === 'katana-source') continue
        visit(next)
      }
    }
  }
  if (pkg.exports) visit(pkg.exports)
  if (typeof pkg.bin === 'string') targets.add(pkg.bin.replace(/^\.\//, ''))
  else if (pkg.bin && typeof pkg.bin === 'object') {
    for (const p of Object.values(pkg.bin)) if (typeof p === 'string') targets.add(p.replace(/^\.\//, ''))
  }
  return [...targets].toSorted((a, b) => (a < b ? -1 : a > b ? 1 : 0))
}

/** 核对解包后的 tarball 是否把 exports / bin / LICENSE / README.md（及随包资产）都带齐了。 */
export function validatePackedManifest({ pkg, hasFile, required = ['LICENSE', 'README.md'] }) {
  const missing = []
  for (const rel of [...collectExportTargets(pkg), ...required]) {
    if (!hasFile(rel)) missing.push(rel)
  }
  return missing
}

/** 汇总所有已打进包的 dependencies 与 peerDependencies（剔除 @katana-ui/* 与 devDependencies），避免消费方借到开发依赖。 */
export function collectConsumerDeps(pkgs) {
  const deps = new Set()
  for (const pkg of pkgs) {
    for (const group of [pkg.dependencies, pkg.peerDependencies]) {
      if (!group) continue
      for (const name of Object.keys(group)) {
        if (!name.startsWith('@katana-ui/')) deps.add(name)
      }
    }
  }
  return [...deps].toSorted((a, b) => (a < b ? -1 : a > b ? 1 : 0))
}
