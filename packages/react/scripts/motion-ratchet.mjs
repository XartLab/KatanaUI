// SPDX-License-Identifier: MIT
// 动效统一的棘轮（#350，用户 2026-12-10 定：全库动画交互统一成一套，别家只参考功能）。
// 扫 src 下的源码（spring 一类连 gallery 一起扫），数几类「绕过令牌 / 没接统一手感」的写法，逐文件计数，跟 motion-baseline.json 比：只许少、不许多。
//   css    样式里 transition / animation 写死的时长或曲线（不经 var(--dur-*|--ease-*|--press-*|--stagger|--k-*)）
//   class  TSX 类名里的 duration-100 / duration-[120ms] / delay-* / ease-[…] / ease-in-out
//   js     motion/react 与 WAAPI 手写的 duration / delay / stiffness / damping / bounce / ease:[…]（只许从 lib/motion.ts 取）
//   press  原生 <button> 所在文件里没有任何 k-press*（按下没有第一帧反馈）
//   engine 绕过动效驱动层（#409）：直接 import anime.js / GSAP / dotLottie，碰 motion 的帧循环（MotionGlobalConfig、processFrame、frameData），
//          或写引擎自带的缓动名（GSAP 的 'power2.out'、anime 的 'outQuad' 这类）。只能经 src/lib/motion-driver/ 的适配文件与令牌导出；那个目录不扫。
//   spring motion 的物理弹簧（#415，用户 2026-12-12 定：全部走令牌曲线）：type: 'spring'、useSpring / springValue / attachSpring、
//          从 motion 引 spring 生成器、读令牌的 .stiffness / .damping / .mass。跟手、跟滚动的值用 useFollowValue(源, carry(名))。基线 0。
//   clock  直接调 setTimeout / setInterval / requestAnimationFrame / performance.now / Date.now / new Date()（#589 A1）：
//          绕过统一时钟，测试与截图里 freezeMotion 冻不住。改用 src/lib/motion-driver/timers.ts 的 clockTimeout / clockInterval / clockFrame / clockNow / clockWallNow。
//   random 直接调 Math.random()（#589 A1）：测试与截图里不能固定随机序列。改用 src/lib/motion-driver/random.ts 的 clockRandom。基线 0。
// 合理的例外（在「跑」的转圈、刻意的装饰节奏、指针跟随）在那一行或上一行写 `motion-ok: 原因`，原因不能空；不计数。
// 用法：node scripts/motion-ratchet.mjs          → 打印当前计数与基线的差
//       node scripts/motion-ratchet.mjs --lower  → 把基线降到当前值（只降不升；新文件不进基线，必须为 0）
import { isCuviiSource } from './cuvii-source.mjs'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
const SRC = join(ROOT, 'src')
/** 文档站：只数 spring 一类（演示也不许用物理弹簧）。 */
const GALLERY = join(ROOT, 'gallery')
export const BASELINE_PATH = join(ROOT, 'src/motion-baseline.json')
export const KINDS = ['css', 'class', 'js', 'press', 'engine', 'spring', 'clock', 'random']

/** 每类超标时的改法提示（CLI 与单测共用，报错里直接告诉怎么改）。 */
export const HINTS = {
  css: '改用 var(--dur-*|--ease-*|--press-*|--stagger|--k-*) 令牌',
  class: '改用令牌类或 var(--dur-*|--ease-*)，去掉手写 duration-* / delay-* / ease-*',
  js: '从 lib/motion.ts 取令牌曲线（snappy / gentle / settle / exit / hover / carry）',
  press: '给可点原生 <button> 补 k-press* 按下反馈类',
  engine: '经 src/lib/motion-driver/ 适配层调用动效引擎，不要直接引引擎或写引擎缓动名',
  spring: '改用 lib/motion.ts 的令牌曲线或 useFollowValue(源, carry(名))，不用物理弹簧',
  clock: '改用 src/lib/motion-driver/timers.ts 的 clockTimeout / clockInterval / clockFrame / clockNow / clockWallNow',
  random: '改用 src/lib/motion-driver/random.ts 的 clockRandom',
}

/** 参数的源头，本身就写数字，不扫。 */
const SOURCES = new Set(['src/lib/motion.ts', 'src/lib/spring.ts', 'src/lib/live.ts'])
/** 动效驱动层：引擎的接法都在这里，本身就要引引擎、碰帧循环。 */
const DRIVER_DIR = 'src/lib/motion-driver/'

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (
      /\.(css|tsx?)$/.test(name) &&
      !/\.(test|spec|stories|browser\.test)\.tsx?$/.test(name) &&
      !name.endsWith('.d.ts')
    )
      out.push(path)
  }
  return out
}

const OK = /motion-ok:\s*\S/
/** 这一行或上一行写了 motion-ok: 原因 → 豁免。 */
const exempt = (lines, i) => OK.test(lines[i]) || (i > 0 && OK.test(lines[i - 1]))

// 去掉令牌引用（连同后备值，后备值里写数字是兜底，不算绕过）：var(--x) 与 var(--x, 333ms)；嵌一层括号的后备值也去掉。
const stripVars = (s) => s.replace(/var\(--[\w-]+(?:\s*,\s*(?:[^()]|\([^()]*\))*)?\)/g, 'VAR')

const CSS_DECL =
  /\b(transition|transition-duration|transition-timing-function|transition-delay|animation|animation-duration|animation-timing-function|animation-delay)\s*:\s*([^;{}]*)/g
const CSS_TIME = /(?<![\w-])(?:\d*\.)?\d+m?s\b/g
const CSS_CURVE = /cubic-bezier\(|(?<![\w-])(?:ease|ease-in|ease-out|ease-in-out)(?![\w-])/g

function countCss(text) {
  const lines = text.split('\n')
  let n = 0
  // 声明可能跨行：按声明匹配，落点行号取声明开头那一行。
  for (const m of text.matchAll(CSS_DECL)) {
    const line = text.slice(0, m.index).split('\n').length - 1
    if (exempt(lines, line)) continue
    const value = stripVars(m[2].replace(/\/\*[\s\S]*?\*\//g, ''))
    const times = (value.match(CSS_TIME) ?? []).filter((t) => parseFloat(t) !== 0)
    n += times.length + (value.match(CSS_CURVE) ?? []).length
  }
  return n
}

const CLASS = /(?<![\w-])(?:duration-(?:\d+|\[[^\]]+\])|delay-(?:\d+|\[[^\]]+\])|ease-\[[^\]]+\]|ease-in-out)(?![\w-])/g
const JS = [
  // 写 0 是「直接到位」（键盘操作、减少动态效果），不算手写参数。
  /\b(?:duration|delay|repeatDelay):\s*(?!0(?![\d.]))(?:\d*\.)?\d/g,
  /\b(?:stiffness|damping|bounce|mass|velocity):\s*(?!0(?![\d.]))(?:\d*\.)?\d/g,
  /\bease:\s*\[/g,
  /\bease:\s*['"](?:easeIn|easeOut|easeInOut|circIn|circOut|circInOut|backIn|backOut|backInOut|anticipate)['"]/g,
  /\beasing:\s*['"](?:ease|ease-in|ease-out|ease-in-out|cubic-bezier\([^'"]*\))['"]/g,
]

function countLines(text, patterns) {
  const lines = text.split('\n')
  let n = 0
  lines.forEach((line, i) => {
    if (exempt(lines, i) || /^\s*(\/\/|\*|\/\*)/.test(line)) return
    for (const re of patterns) n += (line.match(re) ?? []).length
  })
  return n
}

export const ENGINE = [
  /\bfrom\s+['"](?:animejs|gsap|@lottiefiles\/dotlottie-web)(?:\/[^'"]*)?['"]/g,
  /\bimport\(\s*['"](?:animejs|gsap|@lottiefiles\/dotlottie-web)(?:\/[^'"]*)?['"]/g,
  /\b(?:MotionGlobalConfig|processFrame|useManualTiming|frameData)\b/g,
  /\bease:\s*['"](?:none|power[0-4]|back|bounce|circ|elastic|expo|sine|steps|quad|cubic|quart|quint|strong)(?:\.\w+)?(?:\([^'"]*\))?['"]/g,
  /\bease:\s*['"](?:in|out|inOut|outIn)(?:Quad|Cubic|Quart|Quint|Sine|Expo|Circ|Back|Elastic|Bounce)?(?:\([^'"]*\))?['"]/g,
]

/** 一段源码里绕过驱动层的处数（单测用来证明检查器自己能红）。 */
export const countEngine = (text) => countLines(text, ENGINE)

export const SPRING = [
  /\btype:\s*['"]spring['"]/g,
  /\b(?:useSpring|springValue|attachSpring)\b/g,
  /\bimport\s*\{[^}]*\bspring\b[^}]*\}\s*from\s*['"](?:motion|motion\/react|motion-dom|framer-motion)['"]/g,
  /\b(?:snappy|gentle|settle)\.(?:stiffness|damping|mass)\b/g,
]

/** 一段源码里 motion 物理弹簧的处数。 */
export const countSpring = (text) => countLines(text, SPRING)

export const CLOCK = [
  /(?<!\.)\b(?:setTimeout|setInterval|requestAnimationFrame)\s*\(/g,
  /\b(?:window|globalThis)\.(?:setTimeout|setInterval|requestAnimationFrame)\s*\(/g,
  /\b(?:Date|performance)\.now\b/g,
  /\bnew\s+Date\s*\(\s*\)/g,
]

/** 一段源码里绕过统一时钟（直接用浏览器定时器 / rAF / performance.now / Date.now）的处数。 */
export const countClock = (text) => countLines(text, CLOCK)

export const RANDOM = [/\bMath\.random\s*\(/g]

/** 一段源码里直接调 Math.random() 的处数。 */
export const countRandom = (text) => countLines(text, RANDOM)

function countPress(text) {
  if (/\bk-press/.test(text)) return 0
  const lines = text.split('\n')
  let n = 0
  lines.forEach((line, i) => {
    if (!exempt(lines, i) && /<button\b/.test(line)) n += 1
  })
  return n
}

/** 当前计数：{ css: { 文件: n }, class: …, js: …, press: … }，只列 n > 0 的文件。 */
export function scan() {
  const counts = Object.fromEntries(KINDS.map((k) => [k, {}]))
  for (const path of walk(SRC)) {
    const file = relative(ROOT, path).replaceAll('\\', '/')
    if (file.startsWith(DRIVER_DIR)) continue
    const text = readFileSync(path, 'utf8')
    if (isCuviiSource(file, text)) continue
    const add = (kind, n) => {
      if (n > 0) counts[kind][file] = n
    }
    const isSource = SOURCES.has(file)
    if (path.endsWith('.css')) {
      if (!isSource) add('css', countCss(text))
    } else {
      if (!isSource) {
        add('class', countLines(text, [CLASS]))
        add('js', countLines(text, JS))
        if (path.endsWith('.tsx')) add('press', countPress(text))
      }
      add('engine', countLines(text, ENGINE))
      add('spring', countLines(text, SPRING))
      add('clock', countLines(text, CLOCK))
      add('random', countLines(text, RANDOM))
    }
  }
  for (const path of walk(GALLERY)) {
    const n = countLines(readFileSync(path, 'utf8'), SPRING)
    if (n > 0) counts.spring[relative(ROOT, path).replaceAll('\\', '/')] = n
  }
  return counts
}

export const readBaseline = () => JSON.parse(readFileSync(BASELINE_PATH, 'utf8'))

/** 跟基线比：over = 比基线多（含新文件），under = 比基线少（该把基线降下来）。 */
export function compare(counts, baseline) {
  const over = []
  const under = []
  for (const kind of KINDS) {
    const base = baseline[kind] ?? {}
    for (const [file, n] of Object.entries(counts[kind]))
      if (n > (base[file] ?? 0)) over.push({ kind, file, n, base: base[file] ?? 0 })
    for (const [file, b] of Object.entries(base)) {
      const n = counts[kind][file] ?? 0
      if (n < b) under.push({ kind, file, n, base: b })
    }
  }
  return { over, under }
}

const total = (byFile) => Object.values(byFile).reduce((a, b) => a + b, 0)

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const counts = scan()
  let baseline
  try {
    baseline = readBaseline()
  } catch {
    baseline = null
  }
  if (process.argv.includes('--init')) {
    if (baseline) throw new Error('基线已存在：只能 --lower，不能重建（棘轮只降不升）')
    writeFileSync(BASELINE_PATH, `${JSON.stringify(counts, null, 2)}\n`)
    console.log('已建基线', Object.fromEntries(KINDS.map((k) => [k, total(counts[k])])))
  } else if (process.argv.includes('--lower')) {
    const next = Object.fromEntries(
      KINDS.map((kind) => [
        kind,
        Object.fromEntries(
          Object.entries(baseline[kind] ?? {})
            .map(([file, b]) => [file, Math.min(b, counts[kind][file] ?? 0)])
            .filter(([, n]) => n > 0),
        ),
      ]),
    )
    writeFileSync(BASELINE_PATH, `${JSON.stringify(next, null, 2)}\n`)
    console.log(
      '基线已下调',
      Object.fromEntries(KINDS.map((k) => [k, `${total(baseline[k] ?? {})} → ${total(next[k])}`])),
    )
  } else {
    const { over, under } = compare(counts, baseline ?? {})
    for (const k of KINDS) console.log(`${k}: 当前 ${total(counts[k])}，基线 ${total(baseline?.[k] ?? {})}`)
    for (const o of over) console.log(`多了  ${o.kind} ${o.file}: ${o.base} → ${o.n}（${HINTS[o.kind]}）`)
    for (const u of under) console.log(`少了  ${u.kind} ${u.file}: ${u.base} → ${u.n}（跑 --lower 收紧基线）`)
    process.exitCode = over.length ? 1 : 0
  }
}
