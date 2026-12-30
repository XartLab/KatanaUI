// SPDX-License-Identifier: MIT
// 文字对比度：能算的就算，算出来不过的自动改（#524）。
// 做法是设计系统的老办法：WCAG 公式 (L1+0.05)/(L2+0.05)，输入两个颜色就出数，不开浏览器。
//   令牌：正文类文字令牌（primary / secondary / body）落在每个主题的容器与表面背景上都要 ≥ 4.5；
//         不够的，把它指向的色阶在该主题里沿明度推到刚好够，写回 tokens.json 再同步 tokens.css。
//   用法：tertiary 是「非文字」档（点、线、底纹），不到 4.5，所以 CSS 里不许拿它当 `color:`；
//         改成 secondary。确属装饰的在那一行写 `contrast-ok: 原因`。
//   配对：实心强调底上的字 --accent-ink 对 --accent，每个主题里都要 ≥ 4.5（PAIRS）；底不是容器与表面，上面那条量不到它。
// 用法：node scripts/contrast.mjs（只查）｜ --fix（改完重算）。退出码 0 过 / 1 有违规。
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const TOKENS_CSS = join(root, 'packages/tokens/src/tokens.css')
const TOKENS_JSON = join(root, 'packages/tokens/src/tokens.json')
const CSS_DIR = join(root, 'packages/react/src')
const MIN = 4.5
const TEXT = ['primary', 'secondary', 'body']
const NON_TEXT = 'tertiary'

// ---- 颜色 ----
export const parseHex = (v) => {
  const m = v?.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (!m) return null
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1]
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const lum = ([r, g, b]) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
export const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
const toHsl = ([r, g, b]) => {
  ;[r, g, b] = [r / 255, g / 255, b / 255]
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min
  if (!d) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [(h * 60 + 360) % 360, s, l]
}
const fromHsl = ([h, s, l]) => {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return [r + m, g + m, b + m].map((v) => Math.round(v * 255))
}
const toHex = (rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`

/** 沿明度把 fg 推到对所有 bg 都 ≥ MIN（略留余量）；推不到返回 null。 */
export function nudge(fg, bgs) {
  const [h, s, l0] = toHsl(fg)
  const lighter = bgs.every((b) => lum(b) < lum(fg)) || bgs.some((b) => lum(b) < 0.2)
  for (let i = 0; i <= 400; i++) {
    const l = Math.min(1, Math.max(0, l0 + (lighter ? 1 : -1) * i * 0.0025))
    const rgb = fromHsl([h, s, l])
    if (bgs.every((b) => ratio(rgb, b) >= MIN + 0.03)) return toHex(rgb)
  }
  return null
}

// ---- 令牌 ----
export function loadCss(css = readFileSync(TOKENS_CSS, 'utf8')) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const base = {}, themes = {}
  for (const m of text.matchAll(/(?:^|\n)([^{}\n@][^{}]*)\{([^{}]*)\}/g)) {
    const sel = m[1].trim()
    const t = sel.match(/^:root\[data-theme='([a-z]+)'\]$/)
    const target = t ? (themes[t[1]] ??= {}) : sel === ':root' || sel === ":root, [data-density='medium']" ? base : null
    if (!target) continue
    for (const d of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) target[d[1]] = d[2].trim()
  }
  themes.graphite = {}
  return { base, themes }
}
/** 变量解析到最后一步：返回 { name: 最后停在的变量名, value } 。 */
export function resolve1(name, over, base) {
  let cur = name
  for (let i = 0; i < 12; i++) {
    const v = over[cur] ?? base[cur]
    if (v == null) return null
    const m = v.match(/^var\((--[\w-]+)\)$/)
    if (!m) return { name: cur, value: v }
    cur = m[1]
  }
  return null
}

/** 固定配对：[前景, 底]，每个主题里前景对底都要 ≥ MIN。 */
export const PAIRS = [['--accent-ink', '--accent']]

export function tokenProblems(css) {
  const { base, themes } = loadCss(css)
  const names = new Set([...Object.keys(base), ...Object.values(themes).flatMap((t) => Object.keys(t))])
  const bgs = [...names].filter((n) => (/^--k-(container|surface)-.*-background$/.test(n) && !/disabled/.test(n)) || /^--bg-\d+$/.test(n))
  const overlays = [...names].filter((n) => /^--alpha-(white|black)-\d+$/.test(n))
  const out = []
  for (const [theme, over] of Object.entries(themes)) {
    for (const kind of TEXT) {
      const fgName = `--k-content-${kind}-foreground`
      const fg = resolve1(fgName, over, base)
      const F = parseHex(fg?.value)
      if (!F) continue
      const plain = bgs.map((b) => parseHex(resolve1(b, over, base)?.value)).filter(Boolean)
      const B = [...plain]
      const surfaces = bgs.filter((b) => /^--k-container-(primary|secondary)-background$/.test(b)).map((b) => parseHex(resolve1(b, over, base)?.value)).filter(Boolean)
      for (const o of overlays) {
        const m = resolve1(o, over, base)?.value.match(/^rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/)
        if (!m) continue
        const [r, g, b, a] = [+m[1], +m[2], +m[3], +m[4]]
        if (a > 0.08) continue
        for (const under of surfaces) B.push(under.map((v, i) => Math.round([r, g, b][i] * a + v * (1 - a))))
      }
      const worst = Math.min(...B.map((b) => ratio(F, b)))
      if (worst < MIN) out.push({ theme, fgName, via: fg.name, value: fg.value, worst, bgs: B })
    }
    for (const [fgName, bgName] of PAIRS) {
      const fg = resolve1(fgName, over, base)
      const F = parseHex(fg?.value)
      const B = parseHex(resolve1(bgName, over, base)?.value)
      if (!F || !B) continue
      const worst = ratio(F, B)
      // via 写前景自己，不写它别名指向的色阶：--fix 不该为了字去推页面底色（accent-ink 多半是 bg-000 的别名），改不了就只报。
      if (worst < MIN) out.push({ theme, fgName, via: fgName, value: fg.value, worst, bgs: [B] })
    }
}
  return out
}

function fixTokens(problems) {
  let json = readFileSync(TOKENS_JSON, 'utf8')
  const done = []
  for (const p of problems) {
    const step = p.via.replace(/^--/, '')
    const re = new RegExp(`("name":\\s*"${step}"[\\s\\S]*?"${p.theme}":\\s*")(#[0-9a-fA-F]{3,6})(")`)
    const next = nudge(parseHex(p.value), p.bgs)
    if (!next || !re.test(json)) {
      done.push({ ...p, fixed: null })
      continue
    }
    json = json.replace(re, `$1${next}$3`)
    done.push({ ...p, fixed: next })
  }
  writeFileSync(TOKENS_JSON, json)
  execFileSync('node', ['packages/tokens/scripts/sync-tokens.mjs'], { cwd: root, stdio: 'inherit' })
  return done
}

// ---- 用法：tertiary 不能当文字色 ----
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.css') ? [p] : []
  })
const USE = new RegExp(`(^|[;{\\s])color:\\s*var\\(--k-content-${NON_TEXT}-foreground\\)`)

export function usageProblems() {
  const out = []
  for (const file of walk(CSS_DIR)) {
    readFileSync(file, 'utf8').split('\n').forEach((line, i, all) => {
      if (USE.test(line) && !/contrast-ok:/.test(line) && !/contrast-ok:/.test(all[i - 1] ?? '')) out.push({ file, line: i + 1 })
    })
  }
  return out
}
function fixUsage(problems) {
  const byFile = Map.groupBy(problems, (p) => p.file)
  for (const [file, rows] of byFile) {
    const lines = readFileSync(file, 'utf8').split('\n')
    for (const r of rows) lines[r.line - 1] = lines[r.line - 1].replace(`--k-content-${NON_TEXT}-foreground`, '--k-content-secondary-foreground')
    writeFileSync(file, lines.join('\n'))
  }
}

// ---- 入口 ----
function main() {
  const fix = process.argv.includes('--fix')
  let tp = tokenProblems()
  let up = usageProblems()
  if (fix && (tp.length || up.length)) {
    if (tp.length) for (const d of fixTokens(tp)) console.log(`${d.fixed ? '改' : '没法自动改'} ${d.theme} ${d.via}：${d.value}${d.fixed ? ` → ${d.fixed}` : ''}（最差 ${d.worst.toFixed(2)}）`)
    if (up.length) {
      fixUsage(up)
      console.log(`改 ${up.length} 处 color: tertiary → secondary`)
    }
    tp = tokenProblems()
    up = usageProblems()
  }
  for (const p of tp) console.log(`✗ ${p.theme} ${p.fgName}（${p.via} ${p.value}）最差 ${p.worst.toFixed(2)}，要 ${MIN}`)
  for (const p of up) console.log(`✗ ${p.file.replace(`${root}/`, '')}:${p.line} 用 tertiary 当文字色（不到 ${MIN}）：改 secondary，装饰的写 contrast-ok: 原因`)
  if (tp.length || up.length) {
    if (!fix) console.log('node scripts/contrast.mjs --fix 自动改')
    process.exit(1)
  }
  console.log('文字对比度都 ≥ 4.5，tertiary 没被当文字色用')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
