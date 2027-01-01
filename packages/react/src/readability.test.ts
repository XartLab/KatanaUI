// SPDX-License-Identifier: MIT
import { readFileSync, readdirSync } from 'node:fs'
import { createElement as h } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { createRequire } from 'node:module'
import { parseHex, ratio as contrastRatio } from '../scripts/ds-tokens.mjs'
import { AgentActivity } from './blocks/agent-drawer/agent-activity.tsx'
import { OptionsChain } from './blocks/options-chain/options-chain.tsx'
import { HeatStrip } from './quotes/heat-strip.tsx'
import { CalendarHeatmap } from './quant/calendar-heatmap.tsx'
import { ConnectedScatter } from './quant/connected-scatter.tsx'
import { FlowSankey } from './quant/flow-sankey.tsx'
import { QuantileLayers } from './quant/quantile-layers.tsx'
import { ParamSurfaceHeatmap } from './quant/param-surface-heatmap.tsx'
import { ValuationBand } from './quant/valuation-band.tsx'
import { SEQUENTIAL_GRADIENT, sequentialColor, heatInk, divergingColor } from './quant/research-color.ts'
import { RangeHistogramSlider } from './patterns/range-histogram-slider.tsx'
import { HEAT_STOPS, contourPaths, rasterPixels, type Rgba } from './patterns/marginal-plot-draw.ts'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const sheets = readdirSync(new URL('./theme/', import.meta.url)).filter((f) => f.endsWith('.css'))
const styles = sheets.map((f) => read('./theme/' + f))
const css = styles.join('\n').replace(/\/\*[\s\S]*?\*\//g, '')
const rules = [...css.matchAll(/([^{}]+)\{([^{}]+)\}/g)].map(([, selector, body]) => ({
  selector: selector!.trim(),
  body: body!.trim(),
}))
function property(selector: string, name: string) {
  for (const rule of rules.toReversed()) {
    if (
      rule.selector !== selector &&
      !rule.selector
        .replace(/^:where\((.*)\)$/s, '$1')
        .split(/,\s*/)
        .includes(selector)
    )
      continue
    const value = rule.body
      .split(';')
      .map((d) => d.trim())
      .find((d) => d.startsWith(name + ':'))
    if (value) return value.slice(name.length + 1).trim()
  }
  return ''
}
const tokens = readFileSync(createRequire(import.meta.url).resolve('@katana-ui/tokens/tokens.css'), 'utf8')
const themes: Record<string, Record<string, string>> = {}
for (const [, theme, block] of tokens.matchAll(/^:root(?:\[data-theme='([^']+)'\])?\s*\{([^}]+)\}/gm)) {
  themes[theme ?? 'graphite'] = Object.fromEntries(
    [...block!.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k!, v!.trim()]),
  )
}
const base = themes.graphite!
const ratio = (a: RGB, b: RGB) =>
  contrastRatio(
    a.map((x) => x / 255),
    b.map((x) => x / 255),
  )
type RGB = number[]
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => Math.round(v * t + b[i]! * (1 - t)))
const primary = 'var(--k-content-primary-foreground)'
const surface = 'var(--k-surface-base-background)'
const tags = (html: string, name: string) =>
  [...html.matchAll(/<[^/!][^>]*>/g)].map((m) => m[0]).filter((t) => t.includes('"' + name + '"'))
const style = (tag: string) => /style="([^"]+)"/.exec(tag)?.[1] ?? ''
const actions = { group: '操作', table: '表格', exportCsv: '导出', fullscreen: '全屏' }
const view = { actionLabels: actions, tableLabel: '表', tableHead: ['名称', '值'] }
const chart = { chart: '图', actions, table: '表', x: '日期' }
const levels = [1, 2, 3, 4, 5]

it('分档样式所在组件必须引入共用色阶', () => {
  const roots = rules
    .find(({ body }) => body.includes('--k-heat-0:'))!
    .selector.replace(/^:where\((.*)\)$/s, '$1')
    .split(/,\s*/)
  for (const [i, sheet] of styles.entries()) {
    if (!/\[data-(seq|level)='\d+'\][^{}]*\{[^{}]*var\(--k-heat-\d\)/.test(sheet)) continue
    expect(
      roots.some((root) => sheet.includes(root + ' {')),
      sheets[i],
    ).toBe(true)
  }
  for (const root of ['.k-ps', '.k-mplot']) expect(roots).toContain(root)
})

it('B02 库按钮不留原生底色', () => {
  const reset = rules
    .filter((r) => r.body.includes('background: transparent') && r.selector.includes('button'))
    .map((r) => r.selector)
    .join(' ')
  for (const selector of ["button[class^='k-']", "button[class*=' k-']"]) {
    expect(reset.includes(selector), selector + ' 未复位').toBe(true)
  }
})

it('B03 最小化与最大化指标按相反顺序取色', () => {
  const points = Array.from({ length: 101 }, (_, i) => ({ id: String(i), params: { x: i, y: 1 }, metrics: { v: i } }))
  for (const goal of ['min', 'max'] as const) {
    const html = render(
      h(ParamSurfaceHeatmap, {
        points,
        params: [
          { key: 'x', name: '横' },
          { key: 'y', name: '纵' },
        ],
        metrics: [{ key: 'v', name: '值', format: String, goal }],
        label: '参数',
        formatRatio: String,
        labels: {
          xAxis: '横',
          yAxis: '纵',
          metric: '指标',
          slice: '切片',
          best: '最优',
          spike: '孤峰',
          cell: '格',
          neighborhood: '邻域',
          neighbors: '邻格',
          mean: '均值',
          variance: '方差',
          retention: '保留',
          noValue: '空',
          missing: '缺',
          idle: '闲',
          empty: '空',
        },
      }),
    )
    const styles = tags(html, 'param-surface-cell').map(style)
    expect(styles).toHaveLength(101)
    for (const [i, css] of styles.entries()) {
      const t = goal === 'min' ? 1 - i / 100 : i / 100
      expect(css).toContain('background:' + sequentialColor(t))
      expect(css).toContain('color:' + heatInk(sequentialColor(t)))
    }
  }
})

it('B04 标的两侧各三档实值有边界', () => {
  const strikes = [97, 98, 99, 100, 101, 102, 103]
  const html = render(
    h(OptionsChain, {
      rows: strikes.map((strike) => ({ strike, call: { bid: 1 }, put: { bid: 1 } })),
      underlyingPrice: 100,
      fields: ['bid'],
      expiries: [],
      expiry: '',
      labels: {
        region: '期权',
        expiry: '到期',
        underlying: '标的',
        call: '购',
        put: '沽',
        strike: '行权价',
        atm: '平值',
        cell: String,
        empty: '空',
        fields: {
          bid: '买',
          ask: '卖',
          last: '现',
          iv: '波动',
          delta: '变化',
          openInterest: '持仓',
        },
      },
    }),
  )
  expect(tags(html, 'k-opt-cell').map((tag) => tag.includes('data-itm="true"'))).toEqual(
    strikes.flatMap((s) => [s < 100, s > 100]),
  )
  expect(property(".k-opt-cell[data-itm='true']", 'box-shadow'), '实值格缺少边界').toContain('inset')
})

it('B06 打开和批选的四种组合各自可见', () => {
  const marks = [false, true].flatMap((open) =>
    [false, true].map((selected) =>
      [
        open && property('.k-grid-row.is-opened', 'box-shadow'),
        selected && property('.k-grid-row.is-selected .is-fixed-first::before', 'content'),
      ]
        .filter(Boolean)
        .join(' '),
    ),
  )
  expect(new Set(marks).size).toBe(4)
})

it('B06 选中标记限在首列左内边距里，不能盖住 *ST', () => {
  const padding = parseFloat(property('.k-grid-cell', 'padding').split(' ')[1]!)
  for (const marker of [
    '.k-grid-row.is-selected:not(:has(.is-fixed-first))::before',
    '.k-grid-row.is-selected .is-fixed-first::before',
  ]) {
    expect(property(marker, 'content')).toBe("''")
    const start = parseFloat(property(marker, 'inset-inline-start'))
    const width = parseFloat(property(marker, 'width'))
    expect(start).toBeGreaterThanOrEqual(2)
    expect(width).toBeGreaterThan(0)
    expect(start + width).toBeLessThan(padding)
    expect(property(marker, 'background')).toBe('var(--series-2)')
  }
})

const activeRows = [
  "[cmdk-item][aria-selected='true']",
  '.k-tagcb-option[data-active]',
  "[data-slot='select-item'][data-highlighted][data-state]",
  "[data-slot='multi-select-option'][data-state]:hover",
  "[data-slot='multi-select-option']:focus-visible",
  '.k-pop-item[data-highlighted]',
  '.k-omnibox-list .k-proximity-highlight',
]

it('B09 换手缺值、零和低值分档', () => {
  const activity = render(
    h(AgentActivity, {
      label: '活动',
      describe: ({ count }) => String(count),
      legend: { less: '少', more: '多' },
      from: '2026-10-01',
      max: 5,
      days: [0, 1, 2, 3, 4, 5].map((count, i) => ({ date: '2026-10-0' + (i + 2), count })),
    }),
  )
  const grid = tags(activity, 'k-ad-cell')
  expect(grid.filter((tag) => tag.includes('data-missing'))).toHaveLength(1)
  const shades = (name: string) =>
    tags(activity, name)
      .map((tag) => Number(/data-level="(\d)"/.exec(tag)?.[1]))
      .toSorted((a, b) => a - b)
  expect(shades('k-ad-cell')).toEqual([0, 0, ...levels])
  expect(shades('k-ad-swatch')).toEqual([0, ...levels])
  const days = [null, 0, 1, 2, 4, 6, 10].map((value, i) => ({
    date: '2026-10-0' + (i + 1),
    value,
  }))
  for (const mode of ['year', 'month'] as const) {
    const html = render(
      h(CalendarHeatmap, {
        mode,
        days,
        month: '2026-10',
        view: 'turnover',
        weekdayLabels: Array(7).fill('日'),
        monthLabels: Array(12).fill('月'),
        weekLabel: String,
        closedLabel: '休',
        formatValue: String,
        describe: String,
        label: '换手',
        actionLabels: actions,
        tableHeads: { date: '日', value: '值' },
        legend: { down: '低', up: '高' },
      }),
    )
    expect(tags(html, 'k-cscale-swatch').map(style)).toEqual(
      [0, ...levels].map((i) => 'background:var(--k-heat-' + i + ')'),
    )
    const cells = tags(html, 'calendar-cell').slice(0, 7)
    if (mode === 'month') {
      expect(cells.map((tag) => tag.includes('data-missing'))).toEqual([true, false, false, false, false, false, false])
      expect(property('button.k-heat-cell[data-missing]', 'background-image')).toContain('gradient')
    }
    expect(cells.map((tag) => /data-seq="([^"]+)"/.exec(tag)?.[1])).toEqual([
      undefined,
      'zero',
      '0',
      '1',
      '2',
      '3',
      '4',
    ])
  }
})

it('B10 零箱无柱且非零箱不叠加透明度', () => {
  const html = render(
    h(RangeHistogramSlider, {
      counts: [0, 1, 100, 1, 0],
      min: 0,
      max: 5,
      value: [2, 4],
      label: '分布',
      labels: { low: '低', high: '高' },
    }),
  )
  const bars = tags(html, 'k-range-hist-bar')
  expect(bars.map((t) => t.includes('data-empty'))).toEqual([true, false, false, false, true])
  expect(property('.k-range-hist-bar[data-empty]', 'visibility')).toBe('hidden')
  expect(Number(property('.k-range-hist-bar', 'opacity') || 1)).toBe(1)
})

it('B13 十点交叉轨迹逐段指向下一点', () => {
  const points = Array.from({ length: 10 }, (_, i) => ({
    x: i % 2,
    y: i % 2 ? 10 - i : i,
    label: String(i),
  }))
  const html = render(
    h(ConnectedScatter, {
      ...view,
      series: [{ id: 'a', label: '甲', points }],
      label: '轨迹',
      axes: { x: '横', y: '纵' },
    }),
  )
  const arrows = tags(html, 'k-scatter-arrow')
  expect(arrows).toHaveLength(9)
  const coords = (tag: string) =>
    /points="([^"]+)"/
      .exec(tag)![1]!
      .split(' ')
      .map((pair) => pair.split(',').map(Number))
  const path = coords(tags(html, 'k-scatter-path')[0]!)
  for (const [i, arrow] of arrows.entries()) {
    const [tip, left, right] = coords(arrow)
    const dot = [0, 1].reduce(
      (sum, k) => sum + (tip![k]! - (left![k]! + right![k]!) / 2) * (path[i + 1]![k]! - path[i]![k]!),
      0,
    )
    expect(dot).toBeGreaterThan(0)
  }
  expect(new Set(tags(html, 'mid').map(style)).size).toBe(8)
})

for (const [theme, over] of Object.entries(themes))
  describe(theme, () => {
    const vars: Record<string, string> = { ...base, ...over }
    for (const i of [0, ...levels]) vars['--k-heat-' + i] = property('.k-hstrip', '--k-heat-' + i)
    const themed = (selector: string, key: string) =>
      property(`:root[data-theme='${theme}'] ${selector}`, key) || property(selector, key)
    for (const name of ['ground', 'blue', 'purple', 'cyan']) {
      const token = '--k-fsk-' + name
      vars[token] = themed('.k-fsk', token)
    }
    function rgb(expr: string, under?: RGB): RGB {
      const gray = /^color\(\s*from (.+) srgb g g g\s*\)$/.exec(expr)
      if (gray) return Array(3).fill(rgb(gray[1]!)[1])
      if (expr.startsWith('color(from ')) {
        const [fill, channels] = expr.slice(11, -1).split(' srgb-linear ')
        const [r, g, b] = rgb(fill!).map((x) => (x <= 10 ? x / 3294.6 : ((x / 255 + 0.055) / 1.055) ** 2.4))
        const ink = [...channels!.matchAll(/round\(up, ([\d.]+) - ([\d.]+) \* r - ([\d.]+) \* g - ([\d.]+) \* b, 1\)/g)]
        expect(ink).toHaveLength(3)
        return ink.map(
          ([, t, a, c, d]) => 255 * Math.ceil(Number(t) - Number(a) * r! - Number(c) * g! - Number(d) * b!),
        )
      }
      const ref = /^var\((--[\w-]+)\)$/.exec(expr)
      if (ref) return rgb(vars[ref[1]!], under)
      if (expr === 'transparent') return under ?? rgb(surface)
      const m = /^color-mix\(in srgb, (var\([^)]+\)) ([\d.]+)%, (.+)\)$/.exec(expr)
      if (m) return mix(rgb(m[1]!), rgb(m[3]!, under), Number(m[2]) / 100)
      const rgba = /^rgba\(([^)]+)\)$/.exec(expr)
      if (rgba) {
        const c = rgba[1]!.split(',').map(Number)
        return mix(c.slice(0, 3), under ?? rgb(surface), c[3]!)
      }
      const color = parseHex(expr)
      if (!color) throw new Error('未解析的颜色 ' + expr)
      return color.map((v: number) => Math.round(v * 255))
    }
    const bg = rgb(surface)
    function contrast(ink: RGB, fill: RGB, min: number, label: string) {
      expect(ratio(ink, fill), label).toBeGreaterThanOrEqual(min)
    }
    function ramp(colors: string[], name: string) {
      const fills = colors.map((c) => rgb(c))
      for (const [i, fill] of fills.entries()) {
        if (i > 0) {
          expect(ratio(fill, bg), name + ' 第' + i + '档').toBeGreaterThan(ratio(fills[i - 1], bg))
          contrast(fill, fills[i - 1]!, 1.25, name + ' 相邻档 ' + i)
        }
      }
    }
    it('自动检查所有分档格的底色、数字与选中标志', () => {
      const series = new Set<string>()
      for (const { selector, body } of rules) {
        if (!/(?:--k-cell|background):\s*var\(--k-heat-\d\)/.test(body)) continue
        for (const name of selector.split(/,\s*/)) {
          const match = /^(.+)\[data-(level|seq)='\d+'\]$/.exec(name)
          if (match) series.add(match[1] + '[data-' + match[2])
        }
      }
      expect(series.size).toBeGreaterThan(0)
      for (const prefix of series) {
        const cell = prefix.split('[')[0]!
        const attr = prefix.endsWith('seq') ? 'seq' : 'level'
        const get = (sel: string) => property(sel, '--k-cell') || property(sel, 'background')
        const zero = get(prefix + "='zero']") || get(cell)
        const colors = [zero, ...levels.map((i) => get(prefix + "='" + (attr === 'seq' ? i - 1 : i) + "']"))]
        ramp(colors, cell)
        const selected = property(cell + '.is-selected', 'box-shadow')
        const ink = property(cell, 'color') || property(prefix + ']', '--k-seq-on')
        for (const [i, fill] of colors.entries()) {
          if (ink) {
            const high = cell + ":is([data-seq='3'], [data-seq='4'])"
            const fg =
              i <= 3
                ? ink
                : property(high, 'color') ||
                  property(high + ':not([data-tone])', 'color') ||
                  property(high, '--k-seq-on')
            contrast(rgb(fg), rgb(fill), 4.5, cell + ' 数字 ' + i)
          }
          if (selected) {
            const markers = selected.match(/var\([^)]+\)/g) ?? []
            expect(
              Math.max(...markers.map((c) => ratio(rgb(c), rgb(fill)))),
              cell + ' 选中 ' + i,
            ).toBeGreaterThanOrEqual(3)
          }
        }
      }
      for (const { selector, body } of rules) {
        if (!body.includes('--k-cell: color-mix(in srgb, var(--pnl-')) continue
        const cell = selector.split(',')[0]!
        contrast(rgb(primary), rgb(property(cell, '--k-cell')), 4.5, cell)
      }
    })
    it('焦点、实值边界、区间内外柱与方向箭头达到3', () => {
      contrast(rgb('var(--k-focused-outlineColor)'), bg, 3, '键盘焦点')
      const itm = ".k-opt-cell[data-itm='true']"
      const border = property(itm, 'box-shadow').match(/var\([^)]+\)/)![0]
      contrast(rgb(border), rgb(property(itm, 'background')), 3, '实值边界')
      for (const sel of ['.k-range-hist-bar', ".k-range-hist-bar[data-in='true']"])
        contrast(rgb(property(sel, 'background')), bg, 3, sel)
      contrast(rgb(property('.k-scatter-arrow', 'fill')), bg, 3, '方向')
    })
    it('B01 热力条从零到五档单调', () => {
      const html = render(h(HeatStrip, { label: '热度', values: [null, 0, 1, 3, 5, 7, 10] }))
      expect(tags(html, 'k-hstrip-cell')[0]).toContain('data-missing')
      ramp(
        [
          property('.k-hstrip-cell', 'background'),
          ...levels.map((i) => property(".k-hstrip-cell[data-level='" + i + "']", 'background')),
        ],
        '热力条',
      )
    })
    it('B07 停留行只用中性灰底，普通行与停留行差到 1.3，文字达到 4.5', () => {
      for (const target of activeRows) {
        expect(property(target, 'outline'), target).toBe('none')
        const fill = rgb(property(target, '--k-selectable-subtle-background-hover'))
        expect(new Set(fill).size).toBe(1)
        for (const layer of ['base', 'raised', 'overlay']) {
          contrast(fill, rgb('var(--k-surface-' + layer + '-background)'), 1.3, target + layer)
        }
        const selected = rgb('var(--k-selectable-background-selected)', rgb('var(--k-surface-overlay-background)'))
        contrast(fill, selected, 1.3, target + ' 与已勾选但没停留的行')
        for (const prop of [
          'color',
          '--k-content-secondary-foreground',
          '--k-content-body-foreground',
          '--k-status-neutral-foreground',
        ])
          contrast(rgb(property(target, prop)), fill, 4.5, target + prop)
      }
    })
    it('B03 相邻色阶没有跳变，图例与格子沿同一组色标插值', () => {
      const stops = Array.from({ length: 6 }, (_, i) => 'var(--k-heat-' + i + ')')
      expect(SEQUENTIAL_GRADIENT).toBe('linear-gradient(90deg in srgb, ' + stops.join(', ') + ')')
      let prev = rgb(sequentialColor(0))
      for (let i = 0; i <= 1000; i++) {
        const fill = rgb(sequentialColor(i / 1000))
        if (i % 200 === 0) expect(fill).toEqual(rgb(stops[i / 200]!))
        expect(Math.max(...fill.map((c, j) => Math.abs(c - prev[j]!))), '相邻色差 ' + i).toBeLessThanOrEqual(1)
        prev = fill
      }
    })
    it('B03 正反色阶各101格数字达到4.5', () => {
      for (const reverse of [false, true])
        for (let i = 0; i <= 100; i++) {
          const share = (reverse ? 100 - i : i) / 100
          const fill = rgb(sequentialColor(share))
          const ink = rgb(heatInk(sequentialColor(share)))
          contrast(ink, fill, 4.5, '顺序 ' + share)
          expect(ratio(ink, fill)).toBe(Math.max(ratio([0, 0, 0], fill), ratio([255, 255, 255], fill)))
        }
      for (let i = -100; i <= 100; i++) {
        const fill = divergingColor(i / 100)
        contrast(rgb(primary), rgb(fill), 4.5, '正负 ' + i)
        contrast(rgb(heatInk(fill)), rgb(fill), 4.5, '正负数字 ' + i)
      }
    })
    it('B05 每档选中框可辨，缺值有纹理', () => {
      for (const cell of ['.k-mh-cell', '.k-theme-heat-cell']) {
        const selected = property(cell + '.is-selected', 'box-shadow')
        const outline = selected.match(/var\([^)]+\)/g) ?? []
        const fills = levels.map((i) => property(cell + "[data-seq='" + (i - 1) + "']", '--k-cell'))
        for (const fill of fills.toReversed()) {
          const color = rgb(fill)
          expect(Math.max(...outline.map((c) => ratio(rgb(c), color))), cell + ' ' + fill).toBeGreaterThanOrEqual(3)
        }
        expect(property(cell + '[data-empty]', 'background-image')).toContain('gradient')
        ramp([property(cell, '--k-cell'), ...fills], cell)
      }
    })
    it('B08 六层十层交叉线与图例一一对应', () => {
      for (const n of [6, 10]) {
        const layers = Array.from({ length: n }, (_, i) => ({
          rank: i + 1,
          label: '层' + i,
          points: [i, n - i, i],
        }))
        const html = render(
          h(QuantileLayers, {
            layers,
            stats: [],
            longShort: [0, 1, 3],
            longShortLabel: '多空',
            labels: {
              ...chart,
              layers: '分层',
              monotonicPass: '过',
              monotonicFail: '未过',
              monotonic: '单调性',
              tooMany: '过多',
            },
            formatX: String,
            formatValue: String,
          }),
        )
        const lines = tags(html, 'quantile-line').map(style)
        expect(new Set(lines).size).toBe(n)
        expect(tags(html, 'k-ql-swatch').map(style)).toEqual(lines)
        const keys = lines.map((line) => {
          const token = /stroke:var\((--[\w-]+)\)/.exec(line)![1]!
          const color = rgb(property('.k-ql', token))
          contrast(color, bg, 3, line)
          return color.join() + line.slice(line.indexOf(')') + 1)
        })
        expect(new Set(keys).size).toBe(n)
      }
    })
    it('B09 小格逐档可辨且色例同源', () => {
      const calendar = levels.map((i) => property(".k-heat-cell[data-seq='" + (i - 1) + "']", '--k-cell'))
      const activity = levels.map((i) => property(".k-ad-cell[data-level='" + i + "']", '--k-cell'))
      ramp([property('.k-ad-cell', '--k-cell'), ...activity], '活动')
      expect(calendar).toEqual(activity)
      expect(activity).toEqual(levels.map((i) => property(".k-ad-swatch[data-level='" + i + "']", '--k-cell')))
    })
    it('B11 估值带两侧不同且外围线达到3', () => {
      const html = render(
        h(ValuationBand, {
          prices: [10, 11, 12, 13],
          multiples: [10, 15, 18, 20],
          labels: {
            ...chart,
            price: '价',
            multiple: '倍',
            band: String,
            percentile: String,
            empty: '空',
          },
          formatPrice: String,
          formatMultiple: String,
          formatX: String,
        }),
      )
      const lines = tags(html, 'valuation-band-line').map(style)
      expect(new Set(lines).size).toBe(5)
      const inside = mix(rgb(property('.k-vb-fill', 'fill')), bg, Number(property('.k-vb-fill', 'fill-opacity')))
      for (const line of lines)
        for (const ground of [bg, inside]) contrast(rgb(line.split(';')[0]!.slice(7)), ground, 3, line)
    })
    it('B12 最低正值贴近底色，热力区从低到高单调远离底色', () => {
      const stops = HEAT_STOPS.map((c) => [...rgb(c), 255] as Rgba)
      const values = Float64Array.from({ length: 256 }, (_, i) => i + 1)
      const pixels = rasterPixels(values, { min: 1, max: 256 }, stops)
      let previous = 1
      for (const i of values.keys()) {
        const distance = ratio(Array.from(pixels.slice(i * 4, i * 4 + 3)), bg)
        if (i < 2) expect(distance).toBeLessThan(1.15)
        expect(distance, '密度 ' + i).toBeGreaterThanOrEqual(previous)
        previous = distance
      }
      expect(previous).toBeGreaterThan(4.5)
      const bars = rgb(property('.k-mplot-bars', 'fill'))
      expect(bars[2]).toBeGreaterThan(bars[0])
      expect(bars[2]! - bars[0]!).toBeLessThan(rgb('var(--series-2)')[2]! - rgb('var(--series-2)')[0]!)
      contrast(bars, bg, 3, '边缘密度')
    })
    it('B12 百与十双峰的次峰和外围轮廓可见', () => {
      const values = new Float64Array(35)
      values[16] = 100
      values[18] = 10
      const stops = HEAT_STOPS.map((c) => [...rgb(c), 255] as Rgba)
      const pixels = rasterPixels(values, { min: 0, max: 100 }, stops)
      const pixel = (i: number) => Array.from(pixels.slice(i * 4, i * 4 + 3))
      for (const i of [16, 18]) contrast(pixel(i), pixel(0), 3, '峰值 ' + values[i])
      expect(contourPaths(values, 7, 5, 140, 100)[0]!.d.split('M').length).toBe(3)
      contrast(rgb(property('.k-mplot-contour', 'stroke')), bg, 3, '等高线')
    })
    it('B14 三源汇合再分流仍可按来源辨认', () => {
      const nodes = ['甲', '乙', '丙', '中', '左', '右'].map((id, i) => ({
        id,
        label: id,
        column: i < 3 ? 0 : i === 3 ? 1 : 2,
      }))
      const links = [
        ...nodes.slice(0, 3).map((n) => ({ source: n.id, target: '中', value: 2 })),
        ...['左', '右'].map((target) => ({ source: '中', target, value: 3 })),
      ]
      const html = render(
        h(FlowSankey, {
          ...view,
          nodes,
          links,
          labels: {
            chart: '图',
            flow: '流量',
            revaluation: '重估',
            showRevaluation: '显示',
            amount: '额',
            shareOfSource: '源',
            shareOfTotal: '总',
            inflow: '入',
            outflow: '出',
            revalIn: '入',
            revalOut: '出',
            empty: '空',
            cycle: '环',
          },
        }),
      )
      const strokes = tags(html, 'k-fsk-link').map((tag) => {
        const series = /data-series="([^"]+)"/.exec(tag)?.[1]
        return property(".k-fsk-link[data-series='" + series + "']", 'stroke')
      })
      expect(new Set(strokes.slice(0, 3).map((c) => rgb(c).join())).size).toBe(3)
      expect(strokes[3]).toBe(strokes[4])
      expect(property('.k-fsk-label', 'stroke')).toBe('')
      expect(property('.k-fsk-amount', 'fill')).toBe('')
      expect(property('.k-fsk-label[data-dim]', 'fill')).toBe('')
      const label = rgb(themed('.k-fsk-label', 'fill'))
      for (const key of ['blue', 'purple', 'cyan']) {
        const amount = Number(/ ([0-9.]+)%/.exec(vars['--k-fsk-' + key]!)?.[1])
        expect(amount).toBeGreaterThanOrEqual(35)
        expect(amount).toBeLessThanOrEqual(50)
      }
      for (const stroke of strokes) {
        const fill = mix(rgb(stroke), bg, Number(property('.k-fsk-link', 'stroke-opacity') || 1))
        contrast(fill, bg, 3, stroke)
        contrast(label, fill, 4.5, stroke + ' 标签与金额')
        contrast(label, rgb(stroke), 4.5, stroke + ' 高亮时的标签与金额')
      }
    })
  })
