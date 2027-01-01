// SPDX-License-Identifier: MIT
import { readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isCuviiSource } from './cuvii-source.mjs'
import scale from '../rules/scale.mjs'
import shadow from '../rules/shadow.mjs'
import literal from '../rules/literal.mjs'
import nudge from '../rules/nudge.mjs'
import stripe from '../rules/stripe.mjs'
import caps from '../rules/caps.mjs'
import control from '../rules/control.mjs'
import exit from '../rules/exit.mjs'
import scope from '../rules/scope.mjs'
import important from '../rules/important.mjs'
import css from '../rules/css.mjs'
import classRule from '../rules/class.mjs'
import js from '../rules/js.mjs'
import press from '../rules/press.mjs'
import engine from '../rules/engine.mjs'
import spring from '../rules/spring.mjs'
import clock from '../rules/clock.mjs'
import random from '../rules/random.mjs'
import layer from '../rules/layer.mjs'
import props from '../rules/props.mjs'
import bool from '../rules/bool.mjs'
import similar, { shingles } from '../rules/similar.mjs'
import appname, { shipped } from '../rules/appname.mjs'
import selectorCost from '../rules/selector-cost.mjs'
import scrollSnap from '../rules/scroll-snap.mjs'

export const ROOT = fileURLToPath(new URL('../', import.meta.url))
export const groups = {
  design: [scale, shadow, literal, nudge, stripe, caps, control, exit, scope, important],
  motion: [css, classRule, js, press, engine, spring, clock, random],
  arch: [layer, props, bool, similar, appname],
  selector: [selectorCost, scrollSnap],
}
export const rules = Object.values(groups).flat()
const motionSources = new Set(['src/lib/motion.ts', 'src/lib/spring.ts', 'src/lib/live.ts'])
const exempt = (file) => /^src\/(a2ui|labs)\//.test(file)

function files(dir) {
  return readdirSync(join(ROOT, dir), { recursive: true, encoding: 'utf8' })
    .filter((name) => /\.(css|tsx?)$/.test(name) && !/\.(test|spec|d)\.tsx?$/.test(name))
    .sort()
    .map((name) => {
      const file = dir + '/' + name.split(sep).join('/')
      const path = join(ROOT, file)
      return { file, path, text: readFileSync(path, 'utf8') }
    })
}

export function inputs(active = rules, exports) {
  const byRule = new Map()
  const src = files('src')
  const components = src.filter((x) => !x.file.endsWith('.css'))
  const style = src.filter((x) => !x.file.includes('.stories.') && !isCuviiSource(x.file, x.text))
  const sheets = style.filter((x) => x.file.endsWith('.css'))
  for (const sheet of sheets) sheet.sheets = sheets
  const moving = style.filter((x) => !motionSources.has(x.file) && !x.file.startsWith('src/lib/motion-driver/'))
  const ts = moving.filter((x) => !x.file.endsWith('.css'))
  // 参数源头文件里写数字是本分，但引擎、弹簧、时钟、随机源照样要查。
  const code = style.filter((x) => !x.file.endsWith('.css') && !x.file.startsWith('src/lib/motion-driver/'))
  for (const rule of active) {
    let rows
    if (groups.design.includes(rule)) rows = [scope, exit, important, control].includes(rule) ? sheets : style
    else if (groups.selector.includes(rule)) rows = src.filter((x) => x.file.endsWith('.css'))
    else if (groups.motion.includes(rule)) {
      if (rule === css) rows = moving.filter((x) => x.file.endsWith('.css'))
      else if (rule === spring) rows = [...code, ...files('gallery').filter((x) => !x.file.includes('.stories.'))]
      else if ([engine, clock, random].includes(rule)) rows = code
      else if (rule === press) rows = ts.filter((x) => x.file.endsWith('.tsx'))
      else rows = ts
    } else if (rule.domain === 'components') {
      exports ??= JSON.parse(readFileSync(join(ROOT, 'gallery/props.generated.json'), 'utf8')).exports
      rows = Object.entries(exports)
        .filter(([, e]) => e.kind === 'component' && !exempt(e.source))
        .map(([key, e]) => ({ file: e.source, key, props: e.props }))
    } else if (rule.domain === 'trees') {
      const trees = components
        .filter((x) => x.file.endsWith('.tsx') && !exempt(x.file))
        .map((x) => ({ ...x, set: shingles(x.text) }))
        .filter((x) => x.set)
      rows = trees.map((x, i) => ({ ...x, peers: trees.slice(i + 1) }))
    } else if (rule.domain === 'shipped') rows = shipped(ROOT)
    else rows = components
    byRule.set(rule, rows)
  }
  return byRule
}

export function inspect(active = rules, exports) {
  const counts = {}
  const rows = []
  for (const [rule, files] of inputs(active, exports)) {
    const bucket = (counts[rule.id] = {})
    for (const input of files) {
      const hits = rule.find(input)
      if (!hits.length) continue
      rows.push({ rule, input, hits })
      for (const hit of hits) {
        const key = hit.key ?? input.key ?? input.file
        bucket[key] = (bucket[key] ?? 0) + (hit.n ?? 1)
      }
    }
  }
  return { counts, rows }
}
