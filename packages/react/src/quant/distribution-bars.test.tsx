// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import {
  DistributionBars,
  binTitle,
  splitRangeLabel,
  distributionBarHeight,
  distributionFill,
  distributionTotals,
  distributionCountLayout,
  nextDistributionCountLayout,
  staggerLifts,
  binCountTitle,
  type DistributionBin,
} from './distribution-bars.tsx'
import { useDistributionBrush } from '../blocks/use-distribution-brush.ts'
import { labelSpans } from '../lib/room.ts'

// #109：分档分布柱。9 档（跌停…涨停），柱顶家数、底部汇总；档名与汇总的名字由调用方传。
const BINS: DistributionBin[] = [
  { key: 'b0', label: 'L', count: 10, tone: 'down' },
  { key: 'b1', label: '-3', count: 400, tone: 'down' },
  { key: 'b2', label: '-1', count: 1200, tone: 'down' },
  { key: 'b3', label: '0', count: 300, tone: 'muted' },
  { key: 'b4', label: '+1', count: 900, tone: 'up' },
  { key: 'b5', label: '+3', count: 600, tone: 'up' },
  { key: 'b6', label: 'H', count: 50, tone: 'up' },
]

describe('DistributionBars', () => {
  it('每档一列：色调、柱顶家数（千分位）、柱高按最大档归一；档名在柱区下面', () => {
    expect(distributionBarHeight(1200, 1200, 96)).toBe(80)
    expect(distributionBarHeight(600, 1200, 96)).toBe(40)
    expect(distributionBarHeight(1, 1200, 96)).toBe(1)
    expect(distributionBarHeight(0, 1200, 96)).toBe(0)
    expect(distributionBarHeight(null, 1200, 96)).toBe(0)
    const html = renderToStaticMarkup(<DistributionBars bins={BINS} label="dist" />)
    expect(html.match(/data-slot="distribution-bin"/g)).toHaveLength(7)
    expect(html).toContain('data-key="b2" data-tone="down"')
    // 柱长写成 --fill（占柱区的比例，柱区 = 96 − 16），样式用 scaleY 画：80 / 80 与 40 / 80。
    expect(html).toContain('<span class="k-dist-count">1,200</span><i class="k-dist-fill"></i>')
    expect(html).toContain('style="--fill:1"')
    expect(html).toContain('style="--fill:0.5"')
    expect(distributionFill(600, 1200, 96)).toBe(0.5)
    expect(distributionFill(null, 1200, 96)).toBe(0)
    expect(html).toContain('<span class="k-dist-label" data-slot="distribution-label" title="-3">-3</span>')
    expect(html).toContain('aria-label="dist"')
  })

  it('底部汇总：按色调加家数，名字由调用方传，没传的那项不出现', () => {
    expect(distributionTotals(BINS)).toEqual({ up: 1550, muted: 300, down: 1610 })
    const html = renderToStaticMarkup(
      <DistributionBars bins={BINS} label="d" totals={{ up: 'U', muted: 'M', down: 'D' }} />,
    )
    expect(html).toContain('data-slot="distribution-totals"')
    expect(html).toContain('<span data-tone="up">U <b>1,550</b></span>')
    expect(html).toContain('<span data-tone="muted">M <b>300</b></span>')
    expect(html).toContain('<span data-tone="down">D <b>1,610</b></span>')
    const part = renderToStaticMarkup(<DistributionBars bins={BINS} label="d" totals={{ up: 'U' }} />)
    expect(part).not.toContain('data-tone="down">D')
    expect(renderToStaticMarkup(<DistributionBars bins={BINS} label="d" />)).not.toContain('distribution-totals')
  })

  it('没有数据显示空态，不画样本；没有数的档不画柱', () => {
    const empty = renderToStaticMarkup(<DistributionBars bins={[]} label="d" empty="没有数据" />)
    expect(empty).toContain('data-empty="true"')
    expect(empty).toContain('没有数据')
    expect(empty).not.toContain('k-dist-fill')
    const allNull = renderToStaticMarkup(
      <DistributionBars bins={[{ key: 'x', label: 'x', count: null, tone: 'up' }]} label="d" />,
    )
    expect(allNull).toContain('data-empty="true"')
    const some = renderToStaticMarkup(
      <DistributionBars
        bins={[
          { key: 'x', label: 'x', count: null, tone: 'up' },
          { key: 'y', label: 'y', count: 5, tone: 'up' },
        ]}
        label="d"
      />,
    )
    expect(some).toContain('style="--fill:0"')
    expect(some).toContain('<span class="k-dist-count">—</span><i class="k-dist-fill"></i>')
  })

  it('formatCount 换家数的写法', () => {
    const html = renderToStaticMarkup(<DistributionBars bins={BINS} label="d" formatCount={(n) => `${n}家`} />)
    expect(html).toContain('>1200家<')
  })

  it('窄档名（#260）：字符串区间在区间符后断成两段，完整名进 title；lines 总是上下两行', () => {
    expect(splitRangeLabel('-5%~-3%')).toEqual(['-5%~', '-3%'])
    expect(splitRangeLabel('3% 至 5%')).toEqual(['3% 至', '5%'])
    // 负号不是区间符；没有区间符、区间符在开头 / 结尾、不是字符串都不断。
    expect(splitRangeLabel('-3%')).toBeNull()
    expect(splitRangeLabel('~3%')).toBeNull()
    expect(splitRangeLabel('3%~')).toBeNull()
    expect(splitRangeLabel(42)).toBeNull()
    expect(binTitle({ label: '-5%~-3%' })).toBe('-5%~-3%')
    expect(binTitle({ label: <b>x</b>, lines: ['-3%', '-5%'] })).toBe('-3% ~ -5%')
    expect(binTitle({ label: <b>x</b>, lines: ['-3%', '-5%'], title: 'Down 3 to 5%' })).toBe('Down 3 to 5%')
    const html = renderToStaticMarkup(
      <DistributionBars
        label="dist"
        bins={[
          { key: 'r', label: '-5%~-3%', count: 5, tone: 'down' },
          { key: 'l', label: 'x', lines: ['-3%', '-1%'], count: 9, tone: 'down', title: 'Down 1 to 3%' },
        ]}
      />,
    )
    expect(html).toContain(
      '<span class="k-dist-label" data-slot="distribution-label" data-wrap="range" title="-5%~-3%"><span class="k-dist-part">-5%~</span><span class="k-dist-part">-3%</span></span>',
    )
    expect(html).toContain(
      'data-lines="2" title="Down 1 to 3%"><span class="k-dist-part">-3%</span><span class="k-dist-part">-1%</span>',
    )
    // 悬停整根柱也能看到完整名。
    expect(html).toContain('data-key="l" data-tone="down" title="Down 1 to 3%"')
  })

  // #512：窄柱下的家数。11 档、列间 4px；三位数家数在 caption 字号下实测约 20px（「1,180」约 29px）。
  it('家数按实测列宽分三档：放得下一行、隔一列放得下错开两行、再窄柱顶不写', () => {
    // 560px：列宽约 47px，一行。
    expect(distributionCountLayout(560, 11, 29)).toBe('row')
    // 210px：列宽约 15.5px，三位数放不进一列；错开后同一行隔一列（两头贴边），放得下。
    expect(distributionCountLayout(210, 11, 20)).toBe('stagger')
    // 120px：列宽约 7px，隔一列也放不下。
    expect(distributionCountLayout(120, 11, 20)).toBe('title')
    // 没量到（服务端、第一帧）当一行，跟服务端渲染一致。
    expect(distributionCountLayout(0, 11, 20)).toBe('row')
    expect(distributionCountLayout(210, 11, 0)).toBe('row')
  })

  it('换档不抖：往窄走照实算，往宽回要多空出 8px', () => {
    // 210px、11 档时一行的阈值是列宽 + 列间空 − 2 ≈ 17.45px。
    expect(distributionCountLayout(210, 11, 17)).toBe('row')
    expect(distributionCountLayout(210, 11, 18)).toBe('stagger')
    // 从 row 往窄走：一个 px 都不迁就。
    expect(nextDistributionCountLayout('row', 210, 11, 18)).toBe('stagger')
    // 从 stagger 往宽回：17px 刚好放得下，但加 8px 余量放不下，留在 stagger；家数在 999 与 1,000 之间来回也不翻。
    expect(nextDistributionCountLayout('stagger', 210, 11, 17)).toBe('stagger')
    expect(nextDistributionCountLayout('stagger', 210, 11, 9)).toBe('row')
    // 同理 title → stagger。
    expect(distributionCountLayout(150, 11, 20)).toBe('stagger')
    expect(nextDistributionCountLayout('title', 150, 11, 20)).toBe('title')
    // 一下子宽了很多：一行带余量也放得下就直接回一行；只够不带余量的一行，先停在错开。
    expect(nextDistributionCountLayout('title', 400, 11, 20)).toBe('row')
    expect(nextDistributionCountLayout('title', 300, 11, 20)).toBe('stagger')
    // 静止时等于直接算。
    for (const width of [120, 150, 210, 300, 560]) {
      const exact = distributionCountLayout(width, 11, 20)
      expect(nextDistributionCountLayout(exact, width, 11, 20)).toBe(exact)
    }
  })

  it('错开两行：家数不压在别档的柱上，远行家数高过它横跨的近行家数', () => {
    // 5 档、每列 20px、列间 4px、家数宽 30px：每个家数横跨本列和左右各 3px。柱满高 64px，一行字是 0.25。
    const spans = labelSpans({ width: 116, columns: 5, gap: 4, label: 30, rows: 2 })
    // 两头贴边：第一档从 0 起，最后一档到 116 止。
    expect(spans[0]!.labelStart).toBe(0)
    expect(spans[4]!.labelEnd).toBe(116)
    const lifts = staggerLifts([0.2, 0.5, 1, 0.1, 0.05], spans, 64).map((slot) => slot.lift)
    // 近行：第 0 档贴边、伸进第 1 档 → 取 0.5；第 2 档最高 → 1；第 4 档伸进第 3 档 → 0.1。
    expect(lifts[0]).toBe(0.5)
    expect(lifts[2]).toBe(1)
    expect(lifts[4]).toBe(0.1)
    // 远行：第 1、3 档都横跨第 2 档的近行家数（抬升 1）→ 1。
    expect(lifts[1]).toBe(1)
    expect(lifts[3]).toBe(1)
    // 本档最高、邻档矮：远行家数贴本档柱顶高出一行（0.9 − 0.25）。
    const solo = staggerLifts([0, 0.9, 0], labelSpans({ width: 68, columns: 3, gap: 4, label: 22, rows: 2 }), 64)
    expect(solo[1]!.lift).toBeCloseTo(0.65)
    expect(solo[1]!.row).toBe('far')
  })

  it('错开两行：没有柱的档（「—」、0）排近行贴基线，真撞上才往上挪，也不把邻档顶高', () => {
    // 奇数档的「—」夹在两根高柱中间：字窄（10px），不碰邻档的字 → 近行、抬升 0（贴基线）；邻档远行不因它抬高。
    const tall = staggerLifts(
      [0.2, 0.8, 0, 0.9, 0.3],
      labelSpans({ width: 116, columns: 5, gap: 4, label: 30, rows: 2 }),
      64,
      [30, 30, 10, 30, 30],
    )
    expect(tall[2]).toEqual({ lift: 0, row: 'near' })
    const withoutQuiet = staggerLifts(
      [0.2, 0.8, 0.01, 0.9, 0.3],
      labelSpans({ width: 116, columns: 5, gap: 4, label: 30, rows: 2 }),
      64,
      [30, 30, 10, 30, 30],
    )
    expect(tall[1]!.lift).toBeLessThanOrEqual(withoutQuiet[1]!.lift)
    // 两边的家数都贴着基线、横向伸到「—」头上：挪到左边那个字的顶上（字底 76.8px → 抬升 0.3）。
    const low = staggerLifts(
      [0.05, 0, 0.05],
      labelSpans({ width: 68, columns: 3, gap: 4, label: 30, rows: 2 }),
      64,
      [30, 10, 30],
    )
    expect(low[1]!.row).toBe('near')
    expect(low[1]!.lift).toBeCloseTo(0.3)
  })

  it('错开两行：横向覆盖按各档自己的实测宽算（#513 审查：「1万家」比「9999」字少却更宽）', () => {
    // 3 档、每列 20px、两边的字 20px：中间那档（远行）的字只有 10px 宽时碰不到左右两档的字，贴本档柱顶高一行；32px 宽时伸到两边，要高过它们。
    const spans = labelSpans({ width: 68, columns: 3, gap: 4, label: 32, rows: 2 })
    const fills = [0.9, 0.2, 0.9]
    const narrow = staggerLifts(fills, spans, 64, [20, 10, 20])
    const wide = staggerLifts(fills, spans, 64, [20, 32, 20])
    expect(narrow[1]!.lift).toBeCloseTo(0.2 - 0.25)
    expect(wide[1]!.lift).toBeCloseTo(0.9)
  })

  it('柱顶不写家数时，悬停与读屏写「档名 家数」', () => {
    expect(
      binCountTitle({ key: 'a', label: '跌停', count: 1234, tone: 'down' }, (n) => n.toLocaleString('en-US')),
    ).toBe('跌停 1,234')
    expect(binCountTitle({ key: 'a', label: '平', count: null, tone: 'muted' }, String)).toBe('平 —')
    expect(binCountTitle({ key: 'a', label: <b>x</b>, count: 3, tone: 'up' }, String)).toBe('3')
    // 服务端渲染（量不到宽）照一行画，家数在柱顶，悬停只写档名。
    const html = renderToStaticMarkup(<DistributionBars bins={BINS} label="d" />)
    expect(html).toContain('data-count-layout="row"')
    expect(html).not.toContain('k-dist-sr')
  })
})

it('分时成交柱按组成着色，忽略无效权重', () => {
  const html = renderToStaticMarkup(
    <DistributionBars
      label="Volume"
      bins={[
        {
          ...BINS[0]!,
          segments: [
            { value: 2, color: 'var(--series-2)' },
            { value: NaN, color: 'invalid' },
          ],
        },
      ]}
    />,
  )
  expect(html).toContain('flex-grow:2;background-color:var(--series-2)')
  expect(html).not.toContain('invalid')
})

it('侧轴显示刻度，受控的左闭右开区间同步列状态，不重复写柱顶数字', () => {
  function Example() {
    const brush = useDistributionBrush(BINS, [1, 3], () => {})
    return <DistributionBars bins={{ items: BINS, countPosition: 'axis', brush }} label="成交额" />
  }
  const html = renderToStaticMarkup(<Example />)
  expect(html).toContain('data-slot="distribution-scale"')
  expect(html).not.toContain('class="k-dist-count"')
  expect(html.match(/aria-pressed="true"/g)).toHaveLength(2)
  expect(html.match(/role="button"/g)).toHaveLength(BINS.length)
  expect(html.match(/tabindex="0"/gi)).toHaveLength(1)
  const passive = renderToStaticMarkup(<DistributionBars bins={BINS} label="成交额" />)
  expect(passive).not.toContain('aria-pressed=')
  expect(passive).not.toContain('data-slot="distribution-scale"')
})
