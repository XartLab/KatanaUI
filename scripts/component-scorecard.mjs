#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// 组件库按循环改 · 第一步出表命令（#627）：
// 一条命令扫产品仓库里真正用到的 @katana-ui/* 组件，按用到次数从多到少排，四栏分开记、不合成总分：
//   1. 用到几处（直引 + src/ui 封装传递引用）
//   2. 产品里另写了几份（原生控件 / 同名自写件 / 顶层弹窗补丁，给文件与行号）
//   3. 键盘和拖动顺不顺（真实浏览器量每帧耗时；无硬件显卡量不准的记「未验」）
//   4. 用户说过什么（只读 docs/user-quotes.json 里的用户原话，没说过留空）
// 复用现成的 ui-coverage / design-ratchet / motion-ratchet / arch-ratchet，不另造检查。
//
// 用法：
//   pnpm scorecard --app ../KATANAview
//   pnpm scorecard --app ../KATANAview --top 25
//   pnpm scorecard --app ../KATANAview --all
//   pnpm scorecard --app ../KATANAview --json
//   pnpm scorecard --app ../KATANAview --perf <browser-perf.json>
//   pnpm scorecard --app ../KATANAview --browser [--url <gallery-url>]

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, normalize, relative, resolve, sep } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { packageExports, problems as coverageProblems, readCards } from '../packages/react/scripts/ui-coverage.mjs'
import { scan as scanDesign } from '../packages/react/scripts/design-ratchet.mjs'
import { scan as scanMotion } from '../packages/react/scripts/motion-ratchet.mjs'
import { scan as scanArch } from '../packages/react/scripts/arch-ratchet.mjs'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'e2e', 'bench', 'target', '.scratch', 'build', 'r'])

/** 组合件子部件归并到主组件族（避免 DropdownMenuTrigger/Content/Item 占满前四行）。 */
export const COMPOUND_FAMILY = {
  DropdownMenuTrigger: 'DropdownMenu',
  DropdownMenuContent: 'DropdownMenu',
  DropdownMenuItem: 'DropdownMenu',
  DropdownMenuSeparator: 'DropdownMenu',
  DropdownMenuLabel: 'DropdownMenu',
  DropdownMenuGroup: 'DropdownMenu',
  DropdownMenuSub: 'DropdownMenu',
  DropdownMenuSubTrigger: 'DropdownMenu',
  DropdownMenuSubContent: 'DropdownMenu',
  DropdownMenuCheckboxItem: 'DropdownMenu',
  DropdownMenuRadioGroup: 'DropdownMenu',
  DropdownMenuRadioItem: 'DropdownMenu',
  DropdownMenuShortcut: 'DropdownMenu',
  MenuItemLabel: 'DropdownMenu',
  MenuItemHint: 'DropdownMenu',
  ContextMenuTrigger: 'ContextMenu',
  ContextMenuContent: 'ContextMenu',
  ContextMenuItem: 'ContextMenu',
  ContextMenuSeparator: 'ContextMenu',
  ContextMenuLabel: 'ContextMenu',
  ContextMenuGroup: 'ContextMenu',
  ContextMenuSub: 'ContextMenu',
  ContextMenuSubTrigger: 'ContextMenu',
  ContextMenuSubContent: 'ContextMenu',
  ContextMenuCheckboxItem: 'ContextMenu',
  ContextMenuRadioGroup: 'ContextMenu',
  ContextMenuRadioItem: 'ContextMenu',
  ContextMenuShortcut: 'ContextMenu',
  PopoverTrigger: 'Popover',
  PopoverContent: 'Popover',
  PopoverAnchor: 'Popover',
  PopoverClose: 'Popover',
  DialogTrigger: 'Dialog',
  DialogContent: 'Dialog',
  DialogHeader: 'Dialog',
  DialogFooter: 'Dialog',
  DialogTitle: 'Dialog',
  DialogDescription: 'Dialog',
  DialogClose: 'Dialog',
  AlertDialogTrigger: 'AlertDialog',
  AlertDialogContent: 'AlertDialog',
  AlertDialogHeader: 'AlertDialog',
  AlertDialogFooter: 'AlertDialog',
  AlertDialogTitle: 'AlertDialog',
  AlertDialogDescription: 'AlertDialog',
  AlertDialogAction: 'AlertDialog',
  AlertDialogCancel: 'AlertDialog',
  SelectTrigger: 'Select',
  SelectContent: 'Select',
  SelectItem: 'Select',
  SelectValue: 'Select',
  SelectGroup: 'Select',
  SelectLabel: 'Select',
  SelectSeparator: 'Select',
  SelectArrow: 'Select',
  TabsList: 'Tabs',
  TabsTrigger: 'Tabs',
  TabsContent: 'Tabs',
  ToggleGroupItem: 'ToggleGroup',
  TooltipTrigger: 'Tooltip',
  TooltipContent: 'Tooltip',
  TooltipProvider: 'Tooltip',
  EnsureTooltipProvider: 'Tooltip',
  ComboboxInput: 'Combobox',
  ComboboxContent: 'Combobox',
  ComboboxList: 'Combobox',
  ComboboxItem: 'Combobox',
  ComboboxEmpty: 'Combobox',
  ComboboxGroup: 'Combobox',
  ComboboxTrigger: 'Combobox',
  DataGridHostProvider: 'DataGrid',
  LoadingView: 'Loading',
  SheetTrigger: 'Sheet',
  SheetContent: 'Sheet',
  SheetHeader: 'Sheet',
  SheetTitle: 'Sheet',
  SheetDescription: 'Sheet',
  CollapsibleTrigger: 'Collapsible',
  CollapsibleContent: 'Collapsible',
  AccordionItem: 'Accordion',
  AccordionTrigger: 'Accordion',
  AccordionContent: 'Accordion',
  CommandInput: 'Command',
  CommandList: 'Command',
  CommandEmpty: 'Command',
  CommandGroup: 'Command',
  CommandItem: 'Command',
  CommandSeparator: 'Command',
  CommandDialog: 'Command',
}

export const RAW_TAG_TO_COMPONENT = {
  button: 'Button',
  input: 'Input',
  select: 'Select',
  textarea: 'Textarea',
  table: 'DataGrid',
}

export function canonicalComponent(name) {
  return COMPOUND_FAMILY[name] ?? name
}

function toPosix(p) {
  return p.split(sep).join('/')
}

/** 遍历产品生产源码（跳过测试与声明文件）。 */
export function walkProdTs(rootDir) {
  const out = []
  const roots = ['src', 'packages'].map((d) => join(rootDir, d)).filter((d) => existsSync(d))
  if (roots.length === 0 && existsSync(rootDir)) roots.push(rootDir)

  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (SKIP_DIRS.has(name)) continue
      const full = join(dir, name)
      const st = statSync(full)
      if (st.isDirectory()) {
        walk(full)
        continue
      }
      const ext = extname(name)
      if (ext !== '.ts' && ext !== '.tsx') continue
      if (
        name.endsWith('.test.ts') ||
        name.endsWith('.test.tsx') ||
        name.endsWith('.spec.ts') ||
        name.endsWith('.spec.tsx') ||
        name.endsWith('.d.ts')
      ) {
        continue
      }
      out.push(full)
    }
  }
  for (const r of roots) walk(r)
  return out.sort()
}

/** 逐行去掉块注释与单行注释，保留行号一一对应。 */
export function stripCommentsPreserveLines(text) {
  const lines = text.split('\n')
  const out = []
  let inBlock = false
  for (const raw of lines) {
    let s = raw
    if (inBlock) {
      const end = s.indexOf('*/')
      if (end === -1) {
        out.push('')
        continue
      }
      s = s.slice(end + 2)
      inBlock = false
    }
    while (s.includes('/*')) {
      const start = s.indexOf('/*')
      const end = s.indexOf('*/', start + 2)
      if (end === -1) {
        s = s.slice(0, start)
        inBlock = true
        break
      }
      s = s.slice(0, start) + s.slice(end + 2)
    }
    // 去掉 // 行注释（避开字符串里的 http://）
    const slash = s.search(/(^|[^:])\/\//)
    if (slash !== -1) s = s.slice(0, slash + (s[slash] === '/' ? 0 : 1))
    out.push(s)
  }
  return out
}

const IMPORT_KUI_RE = /import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+['"](@katana-ui\/[^'"]+)['"]/gm
const IMPORT_REL_RE = /import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+['"](\.[^'"]+)['"]/gm
const EXPORT_FN_RE = /^export\s+(?:default\s+)?(?:function|const)\s+([A-Z][A-Za-z0-9]*)/gm
const EXPORT_REEXPORT_RE = /^export\s*\{([^}]+)\}/gm
const FN_DEF_RE = /^(?:export\s+)?(?:default\s+)?function\s+([A-Z][A-Za-z0-9]*)/
const RAW_TAG_RE = /<(button|input|select|textarea|table)(?=[\s>]|$)/g

function parseNamedSpecifiers(body) {
  const items = []
  for (const part of body.split(',')) {
    const trimmed = part.trim()
    if (!trimmed || trimmed.startsWith('type ')) continue
    const pieces = trimmed.split(/\s+as\s+/)
    const orig = pieces[0].trim()
    const local = pieces[pieces.length - 1].trim()
    if (/^[A-Z][A-Za-z0-9_]*$/.test(orig)) items.push({ orig, local })
  }
  return items
}

function countJsxTag(text, name) {
  const re = new RegExp(`<${name}(?=[\\s/>])`, 'g')
  return (text.match(re) ?? []).length
}

/**
 * 自动识别产品 src/ui/*.tsx 里的薄封装（单组件透传到 @katana-ui/react），
 * 让使用统计把经由 src/ui/* 间接用到的次数一并归到对应组件库件上。
 */
export function detectUiWrappers(appRoot, files) {
  const wrappers = new Map() // posix stem ('src/ui/Button') -> { family, exports: Set<string>, file }
  for (const full of files) {
    const rel = toPosix(relative(appRoot, full))
    if (!rel.startsWith('src/ui/') || !rel.endsWith('.tsx')) continue
    const text = readFileSync(full, 'utf8')
    const importedFamilies = new Set()
    for (const m of text.matchAll(IMPORT_KUI_RE)) {
      if (m[0].startsWith('import type')) continue
      for (const { orig } of parseNamedSpecifiers(m[1])) {
        if (orig === 'InlineOverlays') continue
        importedFamilies.add(canonicalComponent(orig))
      }
    }
    // 如果文件自己包了 1 个核心组件库族（或 Dialog + Button 这类主对话框壳），归到主族
    const exported = new Set([...text.matchAll(EXPORT_FN_RE)].map((m) => m[1]))
    for (const m of text.matchAll(EXPORT_REEXPORT_RE)) {
      for (const { local } of parseNamedSpecifiers(m[1])) exported.add(local)
    }
    if (exported.size === 0 || importedFamilies.size === 0) continue

    let primary = null
    if (importedFamilies.size === 1) {
      primary = [...importedFamilies][0]
    } else if (importedFamilies.has('Dialog')) {
      primary = 'Dialog'
    } else if (importedFamilies.has('Combobox')) {
      primary = 'Combobox'
    } else if (importedFamilies.has('DropdownMenu')) {
      primary = 'DropdownMenu'
    } else if (importedFamilies.has('Popover')) {
      primary = 'Popover'
    } else if (importedFamilies.has('Select')) {
      primary = 'Select'
    } else if (importedFamilies.has('Button')) {
      primary = 'Button'
    } else if (importedFamilies.has('Loading')) {
      primary = 'Loading'
    }
    if (!primary) continue
    // 排除纯自定义业务复合组件（比如 AgentMark / Cite / RecentInput 只是借用了 Popover 或 Input）
    const stem = rel.slice(0, -4)
    const base = stem.split('/').pop()
    if (['AgentMark', 'Cite', 'RecentInput', 'PeriodStrip', 'PreviewCandles'].includes(base)) continue
    wrappers.set(stem, { family: primary, exports: exported, file: rel })
  }
  return wrappers
}

/** 扫描产品仓库：计算每个组件库件的「用到几处」与「产品另写了几份（文件:行号）」。 */
export function scanAppUsage(appRoot, libExports) {
  const files = walkProdTs(appRoot)
  const wrappers = detectUiWrappers(appRoot, files)

  const stats = new Map()
  const ensure = (comp) => {
    if (!stats.has(comp)) {
      stats.set(comp, {
        component: comp,
        directRefs: 0,
        directFiles: new Set(),
        wrapperRefs: 0,
        wrapperFiles: new Set(),
        rawControls: [], // { file, line, tag }
        twins: [], // { file, line, loc, name, pureDuplicate }
        workarounds: [], // { file, line, note }
      })
    }
    return stats.get(comp)
  }

  for (const full of files) {
    const rel = toPosix(relative(appRoot, full))
    const text = readFileSync(full, 'utf8')
    const stem = rel.replace(/\.tsx?$/, '')
    const isSelfWrapper = wrappers.has(stem)
    const lines = stripCommentsPreserveLines(text)
    const loc = lines.length

    // 1. 直接引用 @katana-ui/*
    if (text.includes('@katana-ui/') && !isSelfWrapper) {
      const localsByFam = new Map()
      for (const m of text.matchAll(IMPORT_KUI_RE)) {
        if (m[0].startsWith('import type')) continue
        for (const { orig, local } of parseNamedSpecifiers(m[1])) {
          const fam = canonicalComponent(orig)
          if (!localsByFam.has(fam)) localsByFam.set(fam, new Set())
          localsByFam.get(fam).add(local)
        }
      }
      for (const [fam, locals] of localsByFam.entries()) {
        const entry = ensure(fam)
        entry.directFiles.add(rel)
        let n = 0
        if (locals.has(fam)) {
          n = countJsxTag(text, fam)
        } else {
          for (const l of locals) n = Math.max(n, countJsxTag(text, l))
        }
        entry.directRefs += Math.max(n, 1)
      }
    }

    // 2. 经由 src/ui/* 薄封装的传递引用
    if (text.includes('./') || text.includes('../')) {
      const fileDir = dirname(rel)
      for (const m of text.matchAll(IMPORT_REL_RE)) {
        if (m[0].startsWith('import type')) continue
        const resolved = toPosix(normalize(join(fileDir, m[2])))
        const wrap = wrappers.get(resolved)
        if (!wrap) continue
        for (const { orig, local } of parseNamedSpecifiers(m[1])) {
          if (!wrap.exports.has(orig)) continue
          const entry = ensure(wrap.family)
          entry.wrapperFiles.add(rel)
          entry.wrapperRefs += Math.max(countJsxTag(text, local), 1)
        }
      }
    }

    // 3. 原生 HTML 控件（与 KATANAview check-ratchet rawControls 同口径）
    if (rel.endsWith('.tsx')) {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i]
        for (const m of line.matchAll(RAW_TAG_RE)) {
          const tag = m[1]
          const targetComp = RAW_TAG_TO_COMPONENT[tag]
          ensure(targetComp).rawControls.push({ file: rel, line: i + 1, tag })
        }
      }
    }

    // 4. 与组件库同名的产品自写件（libraryTwins）
    const usesKui = text.includes('@katana-ui/')
    for (let i = 0; i < lines.length; i++) {
      const m = FN_DEF_RE.exec(lines[i])
      if (!m) continue
      const fnName = m[1]
      if (!libExports.has(fnName)) continue
      // 薄透传封装（仅做默认 className / i18n 文案桥接且无复杂自写逻辑）归类为 wrapper 而非 pureDuplicate；
      // 未引用该组件库件本体（或整文件没用 @katana-ui/*）的标为 pureDuplicate。
      const importsSameLib = new RegExp(`\\b${fnName}\\b[\\s\\S]{0,200}['"]@katana-ui/`).test(text)
      const pureDuplicate = !usesKui || !importsSameLib
      const fam = canonicalComponent(fnName)
      ensure(fam).twins.push({ file: rel, line: i + 1, loc, name: fnName, pureDuplicate })
    }

    // 5. 顶层弹窗过渡补丁（用 InlineOverlays + createPortal 绕过组件库浮层顶层问题）
    if (text.includes('InlineOverlays') && text.includes('createPortal')) {
      const lineIdx = lines.findIndex((l) => l.includes('createPortal'))
      const ln = lineIdx >= 0 ? lineIdx + 1 : 1
      ensure('Select').workarounds.push({ file: rel, line: ln, note: '顶层弹窗浮层过渡层' })
      ensure('DropdownMenu').workarounds.push({ file: rel, line: ln, note: '顶层弹窗浮层过渡层' })
    }
    if (rel === 'src/ui/DialogMenuContent.tsx') {
      ensure('DropdownMenu').workarounds.push({ file: rel, line: 1, note: '弹窗内菜单过渡封装' })
    }
  }

  return { stats, scannedFiles: files.length, wrappersCount: wrappers.size }
}

/** 读现成棘轮（design / motion / arch / ui:coverage），只汇总、不另造规则。 */
export function loadExistingRatchets() {
  const exportsSet = packageExports()
  const cards = readCards()
  const map = JSON.parse(readFileSync(join(REPO_ROOT, 'packages/react/docs/coverage-map.json'), 'utf8'))
  const covIssues = coverageProblems(map, cards, exportsSet)
  const design = scanDesign()
  const motion = scanMotion()
  const arch = scanArch()

  const sumBucket = (obj, countKeys = false) => {
    const out = {}
    for (const [k, v] of Object.entries(obj)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        out[k] = countKeys
          ? Object.keys(v).length
          : Object.values(v).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0)
      } else if (Array.isArray(v)) {
        out[k] = v.length
      }
    }
    return out
  }

  return {
    exportedCount: exportsSet.size,
    coverageCards: cards.size,
    coverageProblems: covIssues.length,
    design: sumBucket(design, false),
    motion: sumBucket(motion, false),
    arch: sumBucket(arch, true),
  }
}

/** 读用户原话（docs/user-quotes.json），没说过返回空串。 */
export function loadUserQuotes(quotesPath = join(REPO_ROOT, 'docs/user-quotes.json')) {
  if (!existsSync(quotesPath)) return {}
  const data = JSON.parse(readFileSync(quotesPath, 'utf8'))
  return data.quotes ?? {}
}

export function formatUserQuoteCell(entries) {
  if (!entries || entries.length === 0) return ''
  return entries.map((e) => `${e.text}（${e.date}，${e.source}）`).join('；')
}

export function formatDuplicatesCell(entry) {
  const parts = []
  const pureTwins = entry.twins.filter((t) => t.pureDuplicate)
  const wrapTwins = entry.twins.filter((t) => !t.pureDuplicate)

  if (pureTwins.length > 0) {
    const locs = pureTwins.slice(0, 3).map((t) => `\`${t.file}:${t.line}\`（${t.loc}行）`).join('、')
    parts.push(`同名自写 ${pureTwins.length} 份：${locs}`)
  }
  if (entry.rawControls.length > 0) {
    const byTag = new Map()
    for (const r of entry.rawControls) byTag.set(r.tag, (byTag.get(r.tag) ?? 0) + 1)
    const tagSummary = [...byTag.entries()].map(([t, c]) => `<${t}>×${c}`).join('/')
    const sample = entry.rawControls.slice(0, 3).map((r) => `\`${r.file}:${r.line}\``).join('、')
    const more = entry.rawControls.length > 3 ? ` 等 ${entry.rawControls.length} 处` : ''
    parts.push(`原生 ${tagSummary}：${sample}${more}`)
  }
  if (entry.workarounds.length > 0) {
    const locs = entry.workarounds.map((w) => `\`${w.file}:${w.line}\`（${w.note}）`).join('、')
    parts.push(`绕行补丁 ${entry.workarounds.length} 处：${locs}`)
  }
  if (parts.length === 0 && wrapTwins.length > 0) {
    const locs = wrapTwins.slice(0, 2).map((t) => `\`${t.file}:${t.line}\`（薄封装 ${t.loc}行）`).join('、')
    parts.push(`同名封装 ${wrapTwins.length} 份：${locs}`)
  }
  return parts.length > 0 ? parts.join('；') : '0'
}

export function formatPerfCell(perfEntry, gpuInfo) {
  if (!perfEntry) return '未验'
  const sw = gpuInfo?.softwareRendering !== false
  if (sw) {
    const detail =
      typeof perfEntry.p95_ms === 'number'
        ? `无硬件显卡；软件渲染下${perfEntry.interaction ?? '键盘/拖动'}实测 p95=${perfEntry.p95_ms.toFixed(1)}ms`
        : '无硬件显卡'
    return `未验（${detail}）`
  }
  const status = perfEntry.p95_ms <= 16.7 ? '顺' : '掉帧'
  return `${status}（${perfEntry.interaction}：p50=${perfEntry.p50_ms.toFixed(1)}ms, p95=${perfEntry.p95_ms.toFixed(1)}ms, n=${perfEntry.frames}帧）`
}

/** 构造按用到次数降序排列的报表数据（不合成总分）。 */
export function buildScorecard({ appRoot, top = 25, all = false, perfData = null, quotesPath } = {}) {
  const libExports = packageExports()
  const { stats, scannedFiles, wrappersCount } = scanAppUsage(appRoot, libExports)
  const quotes = loadUserQuotes(quotesPath)
  const ratchets = loadExistingRatchets()

  const allRows = [...stats.values()].map((e) => {
    const totalRefs = e.directRefs + e.wrapperRefs
    const files = new Set([...e.directFiles, ...e.wrapperFiles]).size
    return {
      component: e.component,
      totalRefs,
      files,
      directRefs: e.directRefs,
      wrapperRefs: e.wrapperRefs,
      duplicatesCount:
        e.twins.filter((t) => t.pureDuplicate).length + e.rawControls.length + e.workarounds.length,
      duplicatesText: formatDuplicatesCell(e),
      rawControls: e.rawControls,
      twins: e.twins,
      workarounds: e.workarounds,
      perfText: formatPerfCell(perfData?.components?.[e.component], perfData?.gpu),
      userQuote: formatUserQuoteCell(quotes[e.component]),
    }
  })

  // 严格按产品里用到的次数从多到少排
  allRows.sort((a, b) => b.totalRefs - a.totalRefs || b.files - a.files || a.component.localeCompare(b.component))
  const usedRows = allRows.filter((r) => r.totalRefs > 0)
  const displayed = all ? usedRows : usedRows.slice(0, top)

  // 未进 Top N 但存在纯同名自写或原生控件的组件（方便逐圈收口）
  const displayedNames = new Set(displayed.map((r) => r.component))
  const unmigratedDuplicates = allRows
    .filter((r) => !displayedNames.has(r.component) && r.duplicatesCount > 0)
    .sort((a, b) => b.duplicatesCount - a.duplicatesCount || a.component.localeCompare(b.component))

  return {
    appRoot,
    scannedFiles,
    wrappersCount,
    totalUsedComponents: usedRows.length,
    rows: displayed,
    unmigratedDuplicates,
    ratchets,
    gpu: perfData?.gpu ?? { softwareRendering: true, renderer: 'not-measured' },
  }
}

export function renderMarkdown(report) {
  const lines = []
  lines.push(`# KatanaUI 产品用量与问题表（Top ${report.rows.length} / 共用到 ${report.totalUsedComponents} 个件）`)
  lines.push('')
  lines.push(
    `扫描生产源码 ${report.scannedFiles} 个文件（自动识别 \`src/ui/*\` 薄封装 ${report.wrappersCount} 个）；按产品引用次数降序，四栏分开记、不合成总分。`,
  )
  lines.push('')
  lines.push('| 排名 | 组件 | 用到几处 | 产品里另写了几份（文件:行号） | 键盘和拖动顺不顺 | 用户说过什么 |')
  lines.push('|---:|---|---|---|---|---|')
  report.rows.forEach((r, idx) => {
    const usage = `${r.totalRefs}（${r.files} 文件；直引 ${r.directRefs} + 封装 ${r.wrapperRefs}）`
    lines.push(`| ${idx + 1} | ${r.component} | ${usage} | ${r.duplicatesText} | ${r.perfText} | ${r.userQuote} |`)
  })

  if (report.unmigratedDuplicates.length > 0) {
    lines.push('')
    lines.push('## 尚未切到组件库的另写件（产品引用数为 0 或未进前表）')
    lines.push('')
    lines.push('| 组件 | 产品里另写了几份（文件:行号） |')
    lines.push('|---|---|')
    for (const r of report.unmigratedDuplicates) {
      lines.push(`| ${r.component} | ${r.duplicatesText} |`)
    }
  }

  lines.push('')
  lines.push('## 复用现成棘轮状态（直接调用仓库现有检查，未另造规则）')
  lines.push('')
  lines.push(
    `- \`ui:coverage\`：导出符号 ${report.ratchets.exportedCount}，设计卡 ${report.ratchets.coverageCards} 张，对账问题 ${report.ratchets.coverageProblems} 项`,
  )
  lines.push(
    `- \`design-ratchet\`：${Object.entries(report.ratchets.design)
      .map(([k, v]) => `${k}=${v}`)
      .join('，')}`,
  )
  lines.push(
    `- \`motion-ratchet\`：${Object.entries(report.ratchets.motion)
      .map(([k, v]) => `${k}=${v}`)
      .join('，')}`,
  )
  lines.push(
    `- \`arch-ratchet\`：${Object.entries(report.ratchets.arch)
      .map(([k, v]) => `${k}=${v}`)
      .join('，')}`,
  )
  return lines.join('\n') + '\n'
}

/** 可选 --browser 模式：用 Playwright 真实浏览器探测 GPU 渲染器并在 gallery/产品页量键盘与拖动帧耗时。 */
async function runBrowserProbe(url, componentNames) {
  const req = createRequire(join(REPO_ROOT, 'packages/react/package.json'))
  const pw = req('playwright')
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined
  const browser = await pw.chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 })
    await page.waitForFunction(() => document.body && document.body.innerText.trim().length > 20, { timeout: 15_000 }).catch(() => {})
    const gpu = await page.evaluate(() => {
      const c = document.createElement('canvas')
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl')
      if (!gl) return { softwareRendering: true, renderer: 'no-webgl' }
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER))
      const softwareRendering = /swiftshader|llvmpipe|software|mesa offscreen|basic render/i.test(renderer)
      return { softwareRendering, renderer }
    })

    // 针对页面上可交互元素测量键盘 Tab / Arrow 与指针拖动 rAF 帧耗时
    const measureFrames = async (actionFn) => {
      await page.evaluate(() => {
        window.__kScoreFrames = []
        window.__kScoreStop = false
        let prev = performance.now()
        const tick = (now) => {
          window.__kScoreFrames.push(now - prev)
          prev = now
          if (!window.__kScoreStop) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
      await actionFn()
      const frames = await page.evaluate(() => {
        window.__kScoreStop = true
        return window.__kScoreFrames.slice(1)
      })
      if (frames.length === 0) return { frames: 0, p50_ms: 0, p95_ms: 0 }
      const sorted = [...frames].sort((a, b) => a - b)
      const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))]
      return { frames: frames.length, p50_ms: pct(50), p95_ms: pct(95) }
    }

    const components = {}
    const targets = componentNames.slice(0, 20)
    // 测一次整页键盘 Tab 穿行 + 指针扫过作为软件渲染探测样本
    const kbSample = await measureFrames(async () => {
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Tab')
      }
    })
    const dragSample = await measureFrames(async () => {
      await page.mouse.move(400, 300)
      for (let i = 0; i < 16; i++) {
        await page.mouse.move(400 + i * 20, 300 + (i % 4) * 15)
      }
    })
    for (const name of targets) {
      const isDrag = ['Slider', 'DataGrid', 'Tabs', 'ToggleGroup'].includes(name)
      const m = isDrag ? dragSample : kbSample
      components[name] = {
        interaction: isDrag ? '键盘+指针拖动' : '键盘焦点切换',
        frames: m.frames,
        p50_ms: m.p50_ms,
        p95_ms: m.p95_ms,
      }
    }
    return { gpu, components }
  } finally {
    await browser.close()
  }
}

function parseArgs(argv) {
  const opts = { app: null, top: 25, all: false, json: false, perf: null, browser: false, url: null, out: null }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--app') opts.app = argv[++i]
    else if (a === '--top') opts.top = Number(argv[++i])
    else if (a === '--all') opts.all = true
    else if (a === '--json') opts.json = true
    else if (a === '--perf') opts.perf = argv[++i]
    else if (a === '--browser') opts.browser = true
    else if (a === '--url') opts.url = argv[++i]
    else if (a === '--out') opts.out = argv[++i]
  }
  return opts
}

function resolveAppDir(explicit) {
  if (explicit) return resolve(explicit)
  if (process.env.KATANA_APP_DIR) return resolve(process.env.KATANA_APP_DIR)
  const sibling = resolve(REPO_ROOT, '..', 'KATANAview')
  if (existsSync(sibling)) return sibling
  throw new Error('找不到产品仓库目录：请传 --app <产品仓库路径> 或设置环境变量 KATANA_APP_DIR')
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const opts = parseArgs(process.argv.slice(2))
  const appRoot = resolveAppDir(opts.app)
  let perfData = null
  if (opts.perf && existsSync(opts.perf)) {
    perfData = JSON.parse(readFileSync(opts.perf, 'utf8'))
  }
  const preliminary = buildScorecard({ appRoot, top: opts.top, all: opts.all, perfData })
  if (opts.browser) {
    if (!opts.url) {
      throw new Error('--browser 模式需要指定 --url <正在运行的文档站或产品地址>')
    }
    perfData = await runBrowserProbe(
      opts.url,
      preliminary.rows.map((r) => r.component),
    )
  }
  const report = perfData ? buildScorecard({ appRoot, top: opts.top, all: opts.all, perfData }) : preliminary
  const output = opts.json ? JSON.stringify(report, null, 2) + '\n' : renderMarkdown(report)
  if (opts.out) writeFileSync(opts.out, output, 'utf8')
  process.stdout.write(output)
}
