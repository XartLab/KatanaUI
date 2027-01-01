// SPDX-License-Identifier: MIT
import { cssRules, splitTop } from '../scripts/rule-find.mjs'
const CONTROL_SEL =
  /(^|[^\w-])button\b|\.btn\b|\.mthumb\b|\.[\w-]+-(btn|seg|chip|pill|tab|toggle|done|cancel|thumb)(?![\w-])|\[data-slot=['"]?(?:button|toggle|tabs-trigger)['"]?\]/
const CONTROL_EXEMPT =
  /(switch|slider|range|check|radio|avatar|badge|count|tag|branch|kernel|status|toast|tip|scroll|studio|rail|dock|ico|icon|latest|fold|composer|swatch|dot|knob|sld)/i
const CONTROL_THUMBNAIL = /\.(sf|ed|tp|sf-ed|sf-carousel)-thumb\b/
const CONTROL_STATE =
  /:(hover|active|focus[\w-]*|checked)|\.(on|sel|active|cur|selected|pressed)\b|\[aria-|\[data-(?:state|active|selected|checked|pressed|highlighted|over)/

function pxStrict(token) {
  const m = /^(-?[\d.]+)px$/.exec(token.trim())
  return m ? Number(m[1]) : null
}

function subjectOf(sel) {
  const parts = splitTop(sel.replace(/\s*([>+~])\s*/g, ' '), ' ')
  return parts.at(-1) ?? ''
}

/** Tern controls.ts：交互控件的胶囊圆角、静止态底色+1px内环、落影/渐变/毛玻璃。 */
function countControlsInRules(rules) {
  const out = []
  for (const rule of rules) {
    if (rule.allowed || !rule.decls.length) continue
    const sels = rule.selectors.filter((s) => !/\b(fold|latest|toast)\b/.test(s))
    const subjects = []
    for (const s of sels) {
      const sub = subjectOf(s)
      if (sub.includes('::')) continue
      const stripped = sub.replace(/:[\w-]+(\([^)]*\))?/g, '')
      if (CONTROL_SEL.test(sub) && !CONTROL_EXEMPT.test(stripped) && !CONTROL_THUMBNAIL.test(sub)) {
        subjects.push(sub)
      }
    }
    if (!subjects.length) continue
    const atRest = subjects.some((sub) => !CONTROL_STATE.test(sub))
    const heightDecl = rule.decls.findLast((d) => d.prop === 'height' || d.prop === 'min-height')
    const height = heightDecl ? pxStrict(heightDecl.value) : null
    for (const d of rule.decls) {
      if (d.allowed) continue
      const v = d.value.trim()
      if (d.prop === 'border-radius') {
        if (/\b(999|9999)px\b|\b(50|100)%/.test(v)) out.push({ line: d.line, value: d.prop + ' ' + v })
        else if (height) {
          const rmax = Math.max(...v.split(/\s+/).map((x) => pxStrict(x) ?? 0))
          if (rmax * 2 >= height) out.push({ line: d.line, value: d.prop + ' ' + v })
        }
      } else if (d.prop === 'box-shadow' && v !== 'none') {
        for (const layerText of splitTop(v, ',')) {
          if (
            !/\binset\b/.test(layerText) &&
            !/^\s*(none|0)\s*$/.test(layerText) &&
            !/^\s*0(px)?\s+0(px)?\s+0(px)?\s+[\d.]+px\b/.test(layerText) &&
            !/^\s*var\(/.test(layerText)
          ) {
            out.push({ line: d.line, value: d.prop + ' ' + v })
            break
          }
        }
      } else if (/^background(-image)?$/.test(d.prop) && v.includes('gradient(')) {
        out.push({ line: d.line, value: d.prop + ' ' + v })
      } else if (d.prop === 'backdrop-filter' && v !== 'none') {
        out.push({ line: d.line, value: d.prop + ' ' + v })
      }
    }
    if (atRest) {
      const fill = rule.decls.find(
        (d) =>
          !d.allowed &&
          /^background(-color)?$/.test(d.prop) &&
          !/^(none|transparent|unset|initial)$/.test(d.value.trim()),
      )
      const ring = rule.decls.find(
        (d) => !d.allowed && d.prop === 'box-shadow' && /inset\s+0(px)?\s+0(px)?\s+0(px)?\s+1px/.test(d.value),
      )
      if (fill && ring) out.push({ line: ring.line, value: ring.value })
    }
  }
  return out
}

export default {
  id: 'control',
  why: '交互控件保持扁平',
  manual: '改变圆角或装饰需要设计确认',
  find: (input) => countControlsInRules(cssRules(input)),
  bad: '.k-foo-btn{border-radius:999px}',
  good: '.k-foo-btn{border-radius:0}',
}
