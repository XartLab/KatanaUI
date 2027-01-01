// SPDX-License-Identifier: MIT
import { allowed } from './rule-baselines.mjs'
import { nearest } from './rule-tokens.mjs'
import { rules } from './rules.mjs'

function measured(id, hit, input) {
  const value = hit.current ?? hit.value
  if (id === 'nudge' || id === 'stripe') {
    const px = /-?\d+px/.exec(value)?.[0]
    if (px) return value.startsWith('-translate-') ? '-' + px : px
    if (value.endsWith('-px')) return value.startsWith('-') ? '-1px' : '1px'
    if (value.startsWith('border-')) return value.split('-').at(-1) + 'px'
  }
  if (id === 'js') {
    const v = value.split(':')[1]?.trim()
    if (v === '[') {
      const end = input.text.indexOf(']', hit.index)
      if (end > hit.index) return 'cubic-bezier(' + input.text.slice(input.text.indexOf('[', hit.index) + 1, end) + ')'
    }
    if (value.startsWith('easing:')) return v.slice(1, -1)
    if (/^(duration|delay|repeatDelay):/.test(value))
      return v + (/\.animate(?:\?\.)?\(/.test(input.text.split('\n')[hit.line - 1]) ? 'ms' : 's')
  }
  if (id === 'class' && /^(delay|duration)-/.test(value))
    return value.includes('[') ? value.slice(value.indexOf('[') + 1, -1) : value.split('-')[1] + 'ms'
  return value
}

export function summarize(scan, baseline) {
  const ok = allowed(baseline)
  const summary = {}
  for (const { id } of rules) {
    const items = Object.entries(scan.counts[id]).filter(([key]) => !ok.has(id + ' ' + key) && !key.endsWith(' (code)'))
    const hits = items.reduce((n, [, v]) => n + v, 0)
    summary[id] = { count: ['props', 'bool'].includes(id) ? items.length : hits, keys: items.length, hits }
  }
  return summary
}

export function pending(rows, baseline) {
  const ok = allowed(baseline)
  const groups = new Map()
  for (const { rule, input, hits } of rows) {
    const { id } = rule
    for (const hit of hits) {
      const key = hit.key ?? input.key ?? input.file
      if (ok.has(id + ' ' + key) || key.endsWith(' (code)')) continue
      const current = measured(id, hit, input)
      const cause = id === 'props' ? hit.n + ' 个顶层属性' : id === 'caps' ? 'uppercase' : current
      const name = id + ' ' + cause
      if (!groups.has(name)) {
        const match = nearest(current, id === 'nudge' || id === 'stripe' ? 'spacing' : '')
        const reason =
          rule.manual ??
          (id === 'appname' ? '保留工单、链接、源文件出处和运行时文本' : undefined) ??
          (match?.delta > 0 ? '替换后至少一种主题或模式会变样' : match ? '当前上下文无法保证替换等价' : rule.why)
        groups.set(name, {
          id,
          cause,
          reason,
          nearest: match?.name ?? null,
          delta: match?.delta ?? null,
          unit: match?.unit,
          mode: match?.mode,
          locations: [],
        })
      }
      groups.get(name).locations.push({
        file: input.file,
        component: input.key,
        line: hit.line,
        current: hit.value,
        other: hit.other,
        score: hit.score,
      })
    }
  }
  return [...groups.values()]
    .map((group) => ({
      ...group,
      count: group.locations.length,
      components: [...new Set(group.locations.flatMap((x) => [x.component ?? x.file, x.other].filter(Boolean)))],
    }))
    .sort((a, b) => b.count - a.count)
}

export function report(before, after, base, over, rollbacks, verification) {
  const manual = pending(after.rows, base)
  const from = summarize(before, base)
  const to = summarize(after, base)
  const summary = rules.map(({ id }) => ({
    id,
    before: from[id].count,
    after: to[id].count,
    fixed: from[id].count - to[id].count,
    pending: manual.filter((item) => item.id === id).length,
    reverted: rollbacks.find((r) => r.id === id)?.count ?? 0,
    originalKeys: from[id].keys,
    remainingKeys: to[id].keys,
  }))
  return { summary, over, rollbacks, verification, manual }
}
