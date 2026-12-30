// SPDX-License-Identifier: MIT
// 分段贡献条、拆解悬停卡、涨平跌三段条的纯函数与服务端渲染结构（KatanaUI #484）。像素、颜色与键盘在 browser/contribution.browser.test.tsx。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { TONE_SAFE_SERIES, assignToneSafeSeries } from '../lib/chart/chart-kit/series-colors.ts'
import { UpFlatDownBar, upFlatDownShares } from '../quotes/up-flat-down-bar.tsx'
import { BreakdownCard } from './breakdown-card.tsx'
import { placeBreakdownCard } from './breakdown-card-model.ts'
import { ContributionBar } from './contribution-bar.tsx'
import { describeContribution, layoutContribution, type ContributionPart } from './contribution-model.ts'

const part = (key: string, value: number | null): ContributionPart => ({
  key,
  label: key.toUpperCase(),
  value,
  color: 'red',
})

describe('layoutContribution', () => {
  it('段首尾相接，长度 = 分 ÷ 满分；缺的不画也不占长', () => {
    const layout = layoutContribution([part('a', 20), part('b', null), part('c', 30)], 100)
    expect(layout.segments.map((s) => [s.key, s.start, s.width])).toEqual([
      ['a', 0, 0.2],
      ['c', 0.2, 0.3],
    ])
    expect(layout.missing).toEqual(['b'])
    expect(layout.net).toBe(50)
  })

  it('NaN、Infinity 算缺；0 不画', () => {
    const layout = layoutContribution([part('a', Number.NaN), part('b', Infinity), part('c', 0), part('d', 10)], 50)
    expect(layout.missing).toEqual(['a', 'b'])
    expect(layout.hidden).toEqual(['c'])
    expect(layout.segments.map((s) => s.key)).toEqual(['d'])
  })

  it('超满分：越过末端的那段截短，后面的不画，记 overflow', () => {
    const layout = layoutContribution([part('a', 60), part('b', 60), part('c', 10)], 100)
    expect(layout.overflow).toBe(true)
    expect(layout.segments.map((s) => [s.key, s.width, s.clipped])).toEqual([
      ['a', 0.6, false],
      ['b', 0.4, true],
    ])
    expect(layout.hidden).toEqual(['c'])
    const total = layout.segments.reduce((sum, s) => sum + s.width, 0)
    expect(total).toBe(1)
  })

  it('负贡献不画段，从正贡献末端往回盖一段：实心部分的长度 = 净分', () => {
    const layout = layoutContribution([part('a', 40), part('b', -15), part('c', 20)], 100)
    expect(layout.segments.map((s) => s.key)).toEqual(['a', 'c'])
    expect(layout.deduction).toBe(15)
    expect(layout.net).toBe(45)
    expect(layout.deducted!.start).toBeCloseTo(0.45)
    expect(layout.deducted!.width).toBeCloseTo(0.15)
  })

  it('净分为负：斜纹盖满全部正贡献，不越过 0', () => {
    const layout = layoutContribution([part('a', 10), part('b', -30)], 100)
    expect(layout.deducted).toEqual({ start: 0, width: 0.1 })
  })

  it('满分不是正的有限数：什么都不画', () => {
    for (const max of [0, -5, Number.NaN]) {
      const layout = layoutContribution([part('a', 10)], max)
      expect(layout.segments).toEqual([])
      expect(layout.overflow).toBe(false)
    }
  })

  it('30 段、0 项都不出错', () => {
    const many = Array.from({ length: 30 }, (_, i) => part(`p${i}`, 1))
    const layout = layoutContribution(many, 30)
    expect(layout.segments).toHaveLength(30)
    expect(layout.segments.at(-1)!.start + layout.segments.at(-1)!.width).toBeCloseTo(1)
    expect(layoutContribution([], 100).segments).toEqual([])
  })
})

describe('describeContribution', () => {
  it('读屏名带各段的数与缺项', () => {
    expect(describeContribution('Score 50', [part('a', 20), part('b', null), part('c', 30.04)])).toBe(
      'Score 50: A 20; B missing; C 30',
    )
  })
})

describe('ContributionBar 结构', () => {
  it('有 onActive 才可聚焦；role=img 的名字里有各段的数', () => {
    const html = renderToStaticMarkup(<ContributionBar parts={[part('a', 20)]} max={100} text={{ label: 'S' }} />)
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="S: A 20"')
    expect(html).not.toContain('tabindex')
    expect(html).not.toContain('aria-live')
    const live = renderToStaticMarkup(
      <ContributionBar parts={[part('a', 20)]} max={100} text={{ label: 'S' }} onActive={() => undefined} />,
    )
    expect(live).toContain('tabindex="0"')
    expect(live).toContain('aria-live="polite"')
  })

  it('active：那段 data-state=active，其余 dim；不认识的 key 不让谁变淡', () => {
    const parts = [part('a', 20), part('b', 30)]
    const html = renderToStaticMarkup(<ContributionBar parts={parts} max={100} text={{ label: 'S' }} active="b" />)
    expect(html).toMatch(/data-key="a" data-state="dim"/)
    expect(html).toMatch(/data-key="b" data-state="active"/)
    const none = renderToStaticMarkup(<ContributionBar parts={parts} max={100} text={{ label: 'S' }} active="zzz" />)
    expect(none).not.toContain('data-state')
  })

  it('超满分有末端标记，负贡献有斜纹', () => {
    const over = renderToStaticMarkup(<ContributionBar parts={[part('a', 120)]} max={100} text={{ label: 'S' }} />)
    expect(over).toContain('data-slot="contribution-overflow"')
    const neg = renderToStaticMarkup(
      <ContributionBar parts={[part('a', 50), part('b', -10)]} max={100} text={{ label: 'S' }} />,
    )
    expect(neg).toContain('data-slot="contribution-deduction"')
  })
})

describe('BreakdownCard 结构', () => {
  const heads = { raw: 'Raw', score: 'Score', weight: 'Weight', contribution: 'Contrib' }
  it('缺项整行写原因（跨四列），当前段那一行 active', () => {
    const html = renderToStaticMarkup(
      <BreakdownCard
        title="T"
        summary="S"
        table={{
          rows: [
            { key: 'a', label: 'A', color: 'red', value: { raw: '1', score: '2', weight: '3%', contribution: '4' } },
            { key: 'b', label: 'B', color: 'blue', missing: 'Missing: no data' },
          ],
          heads: heads,
        }}
        active="a"
        note="N"
      />,
    )
    expect(html).toContain('role="tooltip"')
    expect(html).toMatch(/<tr data-key="a" data-state="active">/)
    expect(html).toMatch(/<td colSpan="4" class="k-bdc-why"><div class="k-bdc-why-text">Missing: no data<\/div><\/td>/i)
    expect(html).toContain('<p class="k-bdc-note">N</p>')
  })
})

describe('placeBreakdownCard', () => {
  const viewport = { width: 800, height: 600 }
  const size = { width: 280, height: 200 }
  it('放得下就在锚点下方 8px，水平居中', () => {
    const at = placeBreakdownCard({ left: 300, right: 340, top: 100, bottom: 108 }, size, viewport)
    expect(at).toEqual({ left: 180, top: 116, side: 'bottom' })
  })
  it('靠底放不下翻到上方；靠右平移回视窗内 16px', () => {
    const at = placeBreakdownCard({ left: 760, right: 790, top: 560, bottom: 568 }, size, viewport)
    expect(at.side).toBe('top')
    expect(at.top).toBe(560 - 8 - 200)
    expect(at.left).toBe(800 - 16 - 280)
  })
  it('吸底的固定栏占去的高度也让开：放不下就翻到上方', () => {
    const anchor = { left: 300, right: 340, top: 300, bottom: 308 }
    expect(placeBreakdownCard(anchor, size, viewport).side).toBe('bottom')
    const at = placeBreakdownCard(anchor, size, viewport, 'bottom', { top: 0, bottom: 120 })
    expect(at.side).toBe('top')
    expect(at.top + size.height).toBeLessThanOrEqual(600 - 16 - 120)
  })
  it('视窗比卡还小：贴左上的 16px', () => {
    const at = placeBreakdownCard({ left: 10, right: 20, top: 10, bottom: 18 }, size, { width: 200, height: 150 })
    expect(at.left).toBe(16)
    expect(at.top).toBe(16)
  })
})

describe('UpFlatDownBar', () => {
  it('占比是整数、加起来 100（最大余数法）', () => {
    expect(upFlatDownShares({ up: 1, flat: 1, down: 1 })).toEqual({ up: 34, flat: 33, down: 33 })
    expect(upFlatDownShares({ up: 0, flat: 0, down: 0 })).toEqual({ up: 0, flat: 0, down: 0 })
    expect(upFlatDownShares({ up: Number.NaN, flat: -3, down: 5 })).toEqual({ up: 0, flat: 0, down: 100 })
  })
  it('读屏名默认含三个数与占比；全 0 只画空轨道', () => {
    const html = renderToStaticMarkup(<UpFlatDownBar up={6} flat={2} down={2} label="Board" />)
    expect(html).toContain('aria-label="Board: Up 6 (60%), flat 2 (20%), down 2 (20%)"')
    expect(html.match(/k-ufd-seg/g)).toHaveLength(3)
    const empty = renderToStaticMarkup(<UpFlatDownBar up={0} flat={0} down={0} />)
    expect(empty).toContain('data-empty="true"')
    expect(empty).not.toContain('k-ufd-seg')
  })
  it('decorative：对读屏隐藏', () => {
    const html = renderToStaticMarkup(<UpFlatDownBar up={1} flat={0} down={1} variant="decorative" />)
    expect(html).toContain('aria-hidden="true"')
    expect(html).not.toContain('role="img"')
  })
})

describe('TONE_SAFE_SERIES', () => {
  it('不含被读成涨跌的 series-1 / 3 / 7，也不含平盘色；第 6 个起折进 series-other', () => {
    for (const bad of ['series-1)', 'series-3)', 'series-7)', 'tone-']) {
      expect(TONE_SAFE_SERIES.some((color) => color.includes(bad))).toBe(false)
    }
    const colors = assignToneSafeSeries(['a', 'b', 'c', 'd', 'e', 'f', 'g'])
    expect(Object.values(colors).slice(0, 5)).toEqual([...TONE_SAFE_SERIES])
    expect(colors.f).toBe('var(--series-other)')
    expect(colors.g).toBe('var(--series-other)')
  })
})
