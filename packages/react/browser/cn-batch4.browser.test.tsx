// SPDX-License-Identifier: MIT
// A-share pieces, third batch (#260): one screenshot per component, from the gallery usage demos (demo data). Test name = file name.
// A 股件按 A 股的涨跌约定截：根上 data-updown="cn"（红涨绿跌），这个文件跑完还原。
import { afterAll, beforeAll, describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { GroupedTableUsage } from '../gallery/usage/GroupedTableUsage.tsx'
import { IntradaySeriesUsage } from '../gallery/usage/IntradaySeriesUsage.tsx'
import { HeatTerrainUsage } from '../gallery/usage/HeatTerrainUsage.tsx'
import { MatrixHeatUsage } from '../gallery/usage/MatrixHeatUsage.tsx'
import { PercentileBandUsage } from '../gallery/usage/PercentileBandUsage.tsx'
import { DistributionBars, type DistributionBin } from '../src/quant/index.ts'
import { DIST_WORST_BINS } from '../gallery/pages/quant.tsx'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

// 窄柱下的档名（#260）：300px 里 11 档，区间档名在区间符后断成上下两行；最后三档用 lines 总是上下叠。示例家数，不是行情。
const NARROW_BINS: DistributionBin[] = [
  { key: 'd0', label: '跌停', count: 38, tone: 'down' },
  { key: 'd1', label: '<-7%', count: 120, tone: 'down' },
  { key: 'd2', label: '-7~-5', count: 210, tone: 'down' },
  { key: 'd3', label: '-5~-3', count: 480, tone: 'down' },
  { key: 'd4', label: '-3~-1', count: 920, tone: 'down' },
  { key: 'd5', label: '平', count: 260, tone: 'muted' },
  { key: 'd6', label: '1~3', count: 1180, tone: 'up' },
  { key: 'd7', label: '3~5', count: 640, tone: 'up' },
  { key: 'd8', label: 'x', lines: ['5%', '7%'], count: 310, tone: 'up', title: '5% ~ 7%' },
  { key: 'd9', label: '>7%', count: 140, tone: 'up' },
  { key: 'd10', label: '涨停', count: 62, tone: 'up' },
]

const items: Record<string, React.ReactNode> = {
  'distribution-bars': (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
      <div style={{ width: 300 }}>
        <DistributionBars bins={NARROW_BINS} label="示例涨跌幅分布（窄）" />
      </div>
      {/* 窄容器最坏情况（#512）：210px 错开两行、120px 柱顶不写家数。 */}
      <div style={{ width: 210 }}>
        <DistributionBars bins={DIST_WORST_BINS} label="最坏情况 210" totals={{ up: '涨', muted: '平', down: '跌' }} />
      </div>
      <div style={{ width: 120 }}>
        <DistributionBars bins={DIST_WORST_BINS} label="最坏情况 120" totals={{ up: '涨', muted: '平', down: '跌' }} />
      </div>
    </div>
  ),
  'intraday-series': <IntradaySeriesUsage />,
  'grouped-table': <GroupedTableUsage />,
  'matrix-heat': <MatrixHeatUsage />,
  'heat-terrain': <HeatTerrainUsage />,
  'percentile-band': <PercentileBandUsage />,
}

beforeAll(() => {
  document.documentElement.dataset.updown = 'cn'
})
afterAll(() => {
  delete document.documentElement.dataset.updown
})

// #512：探用户真看到的——210px 里 11 档三位数家数，任意两个家数的字框都不叠、不探出件外、不压在柱上。
// 120px 柱顶不写家数，每列的悬停与读屏都有「档名 家数」，柱区不再给家数留行。
describe('窄柱下的家数（#512）', () => {
  const boxes = (root: Element) =>
    [...root.querySelectorAll<HTMLElement>('[data-slot="distribution-bin"] .k-dist-count')].map((node) =>
      node.firstChild ? rangeBox(node) : node.getBoundingClientRect(),
    )
  // 量字本身（不含错开用的 padding）：Range 包住文字节点。
  const rangeBox = (node: HTMLElement) => {
    const range = document.createRange()
    range.selectNodeContents(node)
    return range.getBoundingClientRect()
  }
  const overlap = (a: DOMRect, b: DOMRect) =>
    a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

  test('210px：错开两行，家数两两不叠、不出件外', async () => {
    await page.viewport(960, 600)
    await mount(
      <div style={{ width: 210 }}>
        <DistributionBars bins={DIST_WORST_BINS} label="最坏情况 210" />
      </div>,
    )
    await new Promise((r) => setTimeout(r, 400))
    const root = document.querySelector<HTMLElement>('[data-slot="distribution-bars"]')!
    expect(root.dataset.countLayout).toBe('stagger')
    const outer = root.getBoundingClientRect()
    const texts = boxes(root)
    expect(texts).toHaveLength(11)
    for (const [i, a] of texts.entries()) {
      expect(a.width).toBeGreaterThan(0)
      expect(a.left).toBeGreaterThanOrEqual(outer.left - 0.5)
      expect(a.right).toBeLessThanOrEqual(outer.right + 0.5)
      for (const b of texts.slice(i + 1)) expect(overlap(a, b)).toBe(false)
    }
    // 家数不压在任何一根柱上（错开时家数比列宽，会伸到邻档上方）；近行家数在本档柱顶之上、离它不远于一行字。柱仍从同一条基线起。
    const cols = [...root.querySelectorAll<HTMLElement>('[data-slot="distribution-bin"]')]
    const bars = cols.map((col) => col.querySelector('.k-dist-fill')!.getBoundingClientRect())
    const bottoms = new Set(bars.map((bar) => Math.round(bar.bottom)))
    const inset = (r: DOMRect) => new DOMRect(r.x + 0.5, r.y + 0.5, Math.max(0, r.width - 1), Math.max(0, r.height - 1))
    for (const [index, text] of texts.entries()) {
      for (const bar of bars) if (bar.height > 1) expect(overlap(inset(text), bar)).toBe(false)
      if (index % 2 === 0 && bars[index]!.height > 1) {
        expect(text.bottom).toBeLessThanOrEqual(bars[index]!.top + 0.5)
        expect(bars[index]!.top - text.bottom).toBeLessThan(40)
      }
    }
    expect(bottoms.size).toBe(1)
    // 定高（默认 96）错开时多出的 16px 加在家数那一行、柱满高不减：最高的柱仍是 96 − 16 = 80px，柱区 112px。
    expect(Math.max(...bars.map((bar) => bar.height))).toBeCloseTo(80, 0)
    expect(root.querySelector('.k-dist-plot')!.getBoundingClientRect().height).toBeCloseTo(112, 0)
    // 取不到的那档（「平」，写「—」）贴着基线，不被顶到高处。
    const idle = cols.findIndex((col) => col.dataset.key === 'w5')
    expect(cols[idle]!.dataset.row).toBe('near')
    // 量件的盒子，不量字形：字形框的上下沿随系统字体变（托管机上离基线 2px，#566）。
    const idleCount = cols[idle]!.querySelector('.k-dist-count')!
    expect(Math.abs(idleCount.getBoundingClientRect().bottom - [...bottoms][0]!)).toBeLessThan(1)
  })

  // 审查 P2（#513）：formatCount 写出非等宽的字（「1万家」）时，字数多的（「9999」）不一定更宽。最宽家数要按实测宽挑，
  // 否则在一段宽度里低估家数宽，留在一行或错开，相邻家数又挨上。逐个宽度扫，任何一个宽度都不许叠字、挨字、出件外。
  test('「9999」与「1万家」混排：按实测宽分档，各宽度都不叠字', async () => {
    await page.viewport(960, 600)
    const format = (n: number) => (n >= 10000 ? `${Math.round(n / 10000)}万家` : String(n))
    const bins: DistributionBin[] = Array.from({ length: 11 }, (_, i) => ({
      key: `m${i}`,
      label: String(i),
      // 只有一档写「9999」（字数最多），其余都是「1万家」（字少却更宽）。
      count: i === 5 ? 9999 : 10000,
      tone: i < 5 ? 'down' : i === 5 ? 'muted' : 'up',
    }))
    for (let width = 160; width <= 520; width += 4) {
      await mount(
        <div style={{ width }}>
          <DistributionBars bins={bins} label="混排" formatCount={format} />
        </div>,
      )
      await new Promise((r) => setTimeout(r, 60))
      const root = document.querySelector<HTMLElement>('[data-slot="distribution-bars"]')!
      const outer = root.getBoundingClientRect()
      const texts = boxes(root)
      for (const [i, a] of texts.entries()) {
        expect(a.left, `${width}px`).toBeGreaterThanOrEqual(outer.left - 1.5)
        expect(a.right, `${width}px`).toBeLessThanOrEqual(outer.right + 1.5)
        // 不叠，同一高度的两个家数之间还要留出 1.5px 以上（贴在一起会读成「99991万家」）。
        const padded = new DOMRect(a.x - 1.5, a.y, a.width + 3, a.height)
        for (const b of texts.slice(i + 1))
          expect(overlap(padded, b), `${width}px ${root.dataset.countLayout}`).toBe(false)
      }
    }
  })

  test('120px：柱顶不写家数，悬停与读屏写「档名 家数」，柱占满柱区', async () => {
    await page.viewport(960, 600)
    await mount(
      <div style={{ width: 120 }}>
        <DistributionBars bins={DIST_WORST_BINS} label="最坏情况 120" />
      </div>,
    )
    await new Promise((r) => setTimeout(r, 400))
    const root = document.querySelector<HTMLElement>('[data-slot="distribution-bars"]')!
    expect(root.dataset.countLayout).toBe('title')
    expect(root.querySelector('[data-slot="distribution-bin"] .k-dist-count')).toBeNull()
    const first = root.querySelector<HTMLElement>('[data-slot="distribution-bin"]')!
    expect(first.title).toBe('跌停 130')
    expect(first.querySelector('.k-dist-sr')!.textContent).toBe('跌停 130')
    const idle = root.querySelector<HTMLElement>('[data-slot="distribution-bin"][data-key="w5"]')!
    expect(idle.title).toBe('平 —')
    // 最高那档（997）的柱顶贴着柱区顶：家数那一行不再占高。
    const plot = root.querySelector('.k-dist-plot')!.getBoundingClientRect()
    const top = root.querySelector('[data-key="w6"] .k-dist-fill')!.getBoundingClientRect()
    expect(Math.abs(top.top - plot.top)).toBeLessThan(1.5)
  })
})

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const [name, node] of Object.entries(items)) {
      test(name, async () => {
        await page.viewport(960, 900)
        await mount(<div style={{ width: 720, display: 'flex', flexDirection: 'column', gap: 8 }}>{node}</div>, theme)
        await new Promise((r) => setTimeout(r, 250)) // let measuring and transitions finish
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-cn-batch4-${name}`)
      })
    }
  })
}
