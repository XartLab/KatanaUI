// SPDX-License-Identifier: MIT
// 图上的阈值（#283 判据 5）：点阈值是虚线（悬停变实线的那一层在 CSS 里：实线叠在虚线上，hover 时 opacity 0 → 1，浏览器里的断言在 browser/chart-threshold.browser.test.tsx），
// 区间阈值用纹理不用实色面；在可见范围之外的不画线与带，留记号。
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { makePlot, PLOT_W } from '../series-geometry.ts'
import { ChartThresholdLabels, ChartThresholdMarks } from './chart-threshold.tsx'
import {
  THRESHOLD_LABEL_H,
  layoutThresholds,
  thresholdValues,
  type ChartThresholdSpec,
} from './chart-threshold-model.ts'

// 纵轴 0..100，图高 108、上下各留 8：yAt(0) = 100，yAt(100) = 8。
const plot = makePlot(5, [0, 100], { height: 108, exact: true, padTop: 8, padBottom: 8 })

describe('layoutThresholds', () => {
  it('点阈值落在 yAt(value)；区间取上下沿，from / to 次序随意', () => {
    const [point, band] = layoutThresholds(
      [
        { kind: 'point', key: 'p', value: 50, label: '50' },
        { kind: 'range', key: 'r', from: 80, to: 20 },
      ],
      plot,
    )
    expect(point).toMatchObject({
      placement: 'inside',
      top: plot.yAt(50),
      bottom: plot.yAt(50),
      tone: 'neutral',
      label: '50',
    })
    expect(band).toMatchObject({ placement: 'inside', top: plot.yAt(80), bottom: plot.yAt(20), clipped: false })
  })

  it('在可见范围之外：整个在上沿之上是 above，下沿之下是 below，不给位置', () => {
    const items = layoutThresholds(
      [
        { kind: 'point', key: 'hi', value: 250 },
        { kind: 'point', key: 'lo', value: -5 },
        { kind: 'range', key: 'rhi', from: 120, to: 300 },
        { kind: 'range', key: 'rlo', from: -30, to: -1 },
        { kind: 'point', key: 'edge', value: 100 },
      ],
      plot,
    )
    expect(items.map((item) => [item.key, item.placement])).toEqual([
      ['hi', 'above'],
      ['lo', 'below'],
      ['rhi', 'above'],
      ['rlo', 'below'],
      ['edge', 'inside'],
    ])
  })

  it('区间一部分在范围里：裁到绘图区边缘并标 clipped', () => {
    const [band] = layoutThresholds([{ kind: 'range', key: 'r', from: 60, to: 400 }], plot)
    expect(band).toMatchObject({ placement: 'inside', clipped: true, top: plot.yAt(100), bottom: plot.yAt(60) })
  })

  it('非有限数的阈值丢掉，不出 NaN 的位置', () => {
    const items = layoutThresholds(
      [
        { kind: 'point', key: 'a', value: Number.NaN },
        { kind: 'range', key: 'b', from: 1, to: Number.POSITIVE_INFINITY },
        { kind: 'point', key: 'c', value: 10 },
      ],
      plot,
    )
    expect(items.map((item) => item.key)).toEqual(['c'])
  })

  it('thresholdValues：想让阈值一定在范围里的调用方，用它把数并进纵轴', () => {
    expect(
      thresholdValues([
        { kind: 'point', key: 'a', value: 3 },
        { kind: 'range', key: 'b', from: 5, to: 9 },
      ]),
    ).toEqual([3, 5, 9])
  })
})

const specs: ChartThresholdSpec[] = [
  { kind: 'point', key: 'limit', value: 70, label: '70.0', tone: 'danger' },
  { kind: 'range', key: 'ok', from: 20, to: 40, label: '20–40', tone: 'ok' },
  { kind: 'point', key: 'far', value: 900, label: '900', tone: 'warn' },
]

describe('ChartThreshold 的画法', () => {
  const items = layoutThresholds(specs, plot)
  const marks = renderToStaticMarkup(
    <svg>
      <ChartThresholdMarks items={items} />
    </svg>,
  )

  it('点阈值：虚线 + 叠在上面的实线（默认透明）+ 命中区，横跨整宽', () => {
    expect(marks).toContain('data-kind="point"')
    expect(marks.match(/class="k-th-dash"/g)).toHaveLength(1)
    expect(marks.match(/class="k-th-solid"/g)).toHaveLength(1)
    expect(marks).toContain(`x2="${PLOT_W}"`)
  })

  it('区间阈值：填充是纹理（pattern），不是实色面；上下沿各一条细边', () => {
    expect(marks).toMatch(/<rect class="k-th-fill"[^>]*fill="url\(#th-[^"]+-ok\)"/)
    expect(marks).toContain('<pattern')
    expect(marks.match(/class="k-th-edge"/g)).toHaveLength(2)
    expect(marks).not.toMatch(/<rect class="k-th-fill"[^>]*fill="(var|#|rgb)/)
  })

  it('颜色走 lib/severity：状态色变量，不写色值', () => {
    expect(marks).toContain('--th-color:var(--k-status-danger-foreground)')
    expect(marks).toContain('--th-color:var(--k-status-ok-foreground)')
    expect(marks).not.toMatch(/#[0-9a-f]{3,6}\b/i)
  })

  it('可见范围之外的阈值不画线', () => {
    expect(marks.match(/data-slot="chart-threshold"/g)).toHaveLength(2)
  })

  it('数值标在右端；范围之外的留一个带方向的记号，同一边的往里排', () => {
    const html = renderToStaticMarkup(
      <ChartThresholdLabels
        items={layoutThresholds(
          [
            ...specs,
            { kind: 'point', key: 'far2', value: 1000, label: '1000' },
            { kind: 'point', key: 'lo', value: -9, label: '-9' },
          ],
          plot,
        )}
      />,
    )
    expect(html).toContain('>70.0<')
    expect(html).toContain('data-edge="above"')
    expect(html).toContain('data-edge="below"')
    expect(html).toContain('--th-slot:0')
    expect(html).toContain('--th-slot:1')
  })

  it('贴着上沿的点阈值：文字放到线的下面，不出图', () => {
    const [item] = layoutThresholds([{ kind: 'point', key: 'top', value: 100, label: '100' }], plot, 128)
    expect(item!.labelTop).toBeGreaterThanOrEqual(0)
    expect(item!.labelTop).toBe(Math.round(item!.top))
  })

  it('靠得很近的几条：数值文字一行一行错开，不叠在一起', () => {
    const items = layoutThresholds(
      [50, 51, 52, 53].map((value) => ({ kind: 'point' as const, key: `p${value}`, value, label: String(value) })),
      plot,
      128,
    )
    const tops = items.map((item) => item.labelTop).toSorted((a, b) => a - b)
    for (let i = 1; i < tops.length; i++) expect(tops[i]! - tops[i - 1]!).toBeGreaterThanOrEqual(THRESHOLD_LABEL_H)
  })

  it('上沿的边缘记号占住上面几行，区间的文字让开它们', () => {
    const items = layoutThresholds(
      [
        { kind: 'point', key: 'far1', value: 900, label: 'a' },
        { kind: 'point', key: 'far2', value: 901, label: 'b' },
        { kind: 'range', key: 'half', from: 60, to: 500, label: '60+' },
      ],
      plot,
      128,
    )
    expect(items.filter((item) => item.placement === 'above').map((item) => item.slot)).toEqual([0, 1])
    expect(items[2]!.labelTop).toBeGreaterThanOrEqual(2 * THRESHOLD_LABEL_H)
  })
})

describe('chart-threshold.css（判据 5 的静态一半）', () => {
  const css = readFileSync(new URL('../../../theme/chart-threshold.css', import.meta.url), 'utf8')
  it('虚线变实线：实线层 hover 时不透明，只在能悬停的设备上，过渡取 motion token', () => {
    expect(css).toMatch(
      /@media \(hover: hover\) and \(pointer: fine\)[\s\S]*\.k-th:hover \.k-th-solid[\s\S]*opacity: 1/,
    )
    expect(css).toContain('var(--dur-hover)')
    expect(css).toContain('var(--ease-hover)')
    expect(css).toContain('var(--k-motion)')
  })
  it('只读 --k-* 与语义 token，不直接读色阶', () => {
    expect(css).not.toMatch(/var\(--(bg|ink|signal|alpha-white)-/)
    expect(css).not.toMatch(/transition:\s*all/)
  })
})

describe('ChartThreshold 键盘聚焦与程序高亮契约（改坏会红）', () => {
  const items = layoutThresholds(specs, plot)

  it('点阈值、区间阈值与标签都透出 data-key 以便精确聚焦/联动', () => {
    const marks = renderToStaticMarkup(
      <svg>
        <ChartThresholdMarks items={items} />
      </svg>,
    )
    const labels = renderToStaticMarkup(<ChartThresholdLabels items={items} />)
    expect(marks).toContain('data-key="limit"')
    expect(marks).toContain('data-key="ok"')
    expect(labels).toContain('data-key="limit"')
    expect(labels).toContain('data-key="far"')
  })

  it('chart-threshold.css 支持 :focus-visible 与 [data-active] 实线高亮且过渡受 --k-motion 门控', () => {
    const css = readFileSync(new URL('../../../theme/chart-threshold.css', import.meta.url), 'utf8')
    expect(css).toContain('.k-th:focus-visible .k-th-solid')
    expect(css).toContain('.k-th[data-active] .k-th-solid')
    expect(css).toContain('transition: opacity calc(var(--dur-hover) * var(--k-motion)) var(--ease-hover);')
  })
})
