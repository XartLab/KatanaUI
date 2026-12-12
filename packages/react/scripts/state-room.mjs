// SPDX-License-Identifier: MIT
// 通用「状态占位」检查（kubai 028 的验收做法，#319）：同一个件在几种状态下，外框与指定子元素的宽高要一样。
// 算得出的（占位 = 各状态最大值）靠 lib/room 的性质测试；这里管量得出的：真实浏览器里量 getBoundingClientRect。
// 只报「量到了什么」，不报好不好看。退出码：0 过，2 有状态量出了位移，1 用法错误（与 designer-pipeline 的约定一致）。
import { readFileSync } from 'node:fs'

/** 比较各状态的盒子，返回每个被量元素在各状态间的最大宽高差。 */
export function compareStates(samples, tolerance = 0.5) {
  const names = Object.keys(samples)
  const first = samples[names[0]]
  const problems = []
  for (const name of names.slice(1)) {
    const cur = samples[name]
    if (cur.length !== first.length) {
      problems.push({ state: name, target: '*', reason: `元素数 ${first.length} → ${cur.length}` })
      continue
    }
    cur.forEach((box, i) => {
      for (const k of ['width', 'height']) {
        const d = +(box[k] - first[i][k]).toFixed(2)
        if (Math.abs(d) > tolerance) problems.push({ state: name, target: box.label ?? `#${i}`, axis: k, delta: d })
      }
    })
  }
  return { ok: problems.length === 0, problems }
}

/** states: { 名字: async (page) => 把件切到这个状态 }；targets: CSS 选择器，量每个匹配元素。 */
export async function measureStates(page, { targets, states }) {
  const samples = {}
  for (const [name, apply] of Object.entries(states)) {
    await apply(page)
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    samples[name] = await page.evaluate((sels) => {
      const out = []
      for (const sel of sels) {
        document.querySelectorAll(sel).forEach((el, i) => {
          const r = el.getBoundingClientRect()
          out.push({ label: `${sel}[${i}]`, width: r.width, height: r.height })
        })
      }
      return out
    }, targets)
  }
  return { samples, ...compareStates(samples) }
}

// 命令行：node scripts/state-room.mjs spec.json
// spec: { url, targets: [选择器], states: { 名字: [ { click: 选择器 } | { set: [选择器, 属性, 值] } ... ] } }
const stepOf = (step) => async (page) => {
  if (step.click) await page.click(step.click)
  else if (step.set) await page.evaluate(([s, a, v]) => document.querySelector(s)?.setAttribute(a, v), step.set)
  else throw new Error(`不认识的步骤 ${JSON.stringify(step)}`)
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2]
  if (!file) {
    console.error('用法：node scripts/state-room.mjs spec.json')
    process.exit(1)
  }
  const spec = JSON.parse(readFileSync(file, 'utf8'))
  const { chromium } = await import('playwright')
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || undefined })
  try {
    const page = await browser.newPage()
    await page.goto(spec.url)
    const states = Object.fromEntries(
      Object.entries(spec.states).map(([n, steps]) => [
        n,
        async (p) => {
          for (const s of steps) await stepOf(s)(p)
        },
      ]),
    )
    const res = await measureStates(page, { targets: spec.targets, states })
    console.log(JSON.stringify(res.problems, null, 2))
    console.log(res.ok ? '占位：量到的各状态宽高一致（视觉未验）' : '占位：有状态量出了位移')
    process.exit(res.ok ? 0 : 2)
  } finally {
    await browser.close()
  }
}
