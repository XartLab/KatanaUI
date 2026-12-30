// SPDX-License-Identifier: MIT
// #484 三件在真实浏览器里的样子与行为：分段贡献条、拆解悬停卡、涨平跌三段条。
// 断言计算后的结果（AGENTS.md「探用户真看到的」）：段宽像素比例、主题里解析出的颜色（涨段在 data-updown 两种设置下互换）、包围盒、焦点与读屏区域的文字。
// 组件截图一件一张，测试名 = 文件名（contribution-bar、breakdown-card、up-flat-down-bar）；示例数据，不是行情。
import { useState } from 'react'
import { afterAll, beforeAll, describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { BreakdownWorstCase, ContributionWorstCase } from '../gallery/pages/contribution.tsx'
import { contributionOf, STOCKS } from '../gallery/usage/contribution-demo-data.ts'
import { BreakdownCardUsage } from '../gallery/usage/BreakdownCardUsage.tsx'
import { BreakdownCard, ContributionBar, UpFlatDownBar, type ContributionPart } from '../src/quant/index.ts'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const css = (el: Element) => getComputedStyle(el)
const box = (el: Element) => el.getBoundingClientRect()
/** 在 host 里放一个探针，读某个 CSS 值在那里解析出的颜色。 */
function resolved(host: Element, value: string): string {
  const probe = document.createElement('i')
  probe.style.color = value
  host.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

const parts = (values: (number | null)[]): ContributionPart[] =>
  values.map((value, i) => ({ key: `k${i}`, label: `Item ${i}`, value, color: `var(--series-${[2, 5, 4, 6][i % 4]})` }))

describe('ContributionBar', () => {
  test('段宽像素 = 分 ÷ 满分 × 条宽，缺项不占长，段首尾相接', async () => {
    await mount(
      <div style={{ width: 300 }}>
        <ContributionBar parts={parts([20, null, 30, 50])} max={200} text={{ label: 'Score' }} />
      </div>,
    )
    const bar = document.querySelector('[data-slot="contribution-bar"]')!
    const segs = [...bar.querySelectorAll<HTMLElement>('.k-cb-seg')]
    expect(segs.map((s) => s.dataset.key)).toEqual(['k0', 'k2', 'k3'])
    expect(box(bar).width).toBe(300)
    expect(box(bar).height).toBe(8)
    const widths = segs.map((s) => box(s).width)
    expect(widths[0]).toBeCloseTo(30, 0)
    expect(widths[1]).toBeCloseTo(45, 0)
    expect(widths[2]).toBeCloseTo(75, 0)
    expect(box(segs[1]!).left).toBeCloseTo(box(segs[0]!).right, 1)
    expect(box(segs[2]!).right - box(bar).left).toBeCloseTo(150, 0)
  })

  test('段的颜色在主题里解析成实色；第二段起左缘 1px 缝是容器底色', async () => {
    await mount(
      <div style={{ width: 200 }}>
        <ContributionBar parts={parts([40, 40])} max={100} text={{ label: 'Score' }} />
      </div>,
    )
    const [a, b] = [...document.querySelectorAll<HTMLElement>('.k-cb-seg')]
    expect(css(a!).backgroundColor).toBe(resolved(a!, 'var(--series-2)'))
    expect(css(a!).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    const gap = resolved(b!, 'var(--k-container-primary-background)')
    expect(css(b!).boxShadow).toContain(gap)
    expect(css(b!).boxShadow).toContain('inset')
    expect(css(a!).boxShadow).toBe('none')
  })

  test('active：其余段 opacity 0.35，那段不变', async () => {
    await mount(
      <div style={{ width: 200 }}>
        <ContributionBar parts={parts([20, 30, 10])} max={100} text={{ label: 'Score' }} active="k1" />
      </div>,
    )
    const opacity = [...document.querySelectorAll('.k-cb-seg')].map((s) => css(s).opacity)
    expect(opacity).toEqual(['0.35', '1', '0.35'])
  })

  test('超满分：段截在末端，右端竖线在条内可见；负贡献：斜纹盖在净分到正贡献末端之间', async () => {
    await mount(
      <div style={{ width: 200, display: 'grid', gap: 8 }}>
        <ContributionBar parts={parts([80, 60])} max={100} text={{ label: 'Over' }} />
        <ContributionBar parts={parts([50, -20, 10])} max={100} text={{ label: 'Neg' }} />
      </div>,
    )
    const [over, neg] = [...document.querySelectorAll('[data-slot="contribution-bar"]')]
    const last = [...over!.querySelectorAll('.k-cb-seg')].at(-1)!
    expect(box(last).right).toBeCloseTo(box(over!).right, 0)
    const mark = over!.querySelector('[data-slot="contribution-overflow"]')!
    expect(box(mark).width).toBe(2)
    expect(box(mark).right).toBeCloseTo(box(over!).right, 0)
    expect(css(mark).backgroundColor).toBe(resolved(mark, 'var(--k-content-primary-foreground)'))
    const hatch = neg!.querySelector('[data-slot="contribution-deduction"]')!
    expect(box(hatch).left - box(neg!).left).toBeCloseTo(80, 0) // 净分 40 → 80px
    expect(box(hatch).width).toBeCloseTo(40, 0) // 扣 20 → 40px
    expect(css(hatch).backgroundImage).toContain('repeating-linear-gradient')
  })

  test('键盘：← → 在段间走并回调段元素，Esc 回到整根；读屏区域念走到的段', async () => {
    const calls: [string | null, string | null][] = []
    function Probe() {
      const [active, setActive] = useState<string | null>(null)
      return (
        <div style={{ width: 240 }}>
          <ContributionBar
            parts={parts([20, null, 30, 10])}
            max={100}
            text={{ label: 'Score' }}
            active={active}
            onActive={(key, target) => {
              setActive(key)
              calls.push([key, target?.dataset.key ?? target?.dataset.slot ?? null])
            }}
          />
        </div>
      )
    }
    await mount(<Probe />)
    const bar = document.querySelector<HTMLElement>('[data-slot="contribution-bar"]')!
    expect(bar.getAttribute('aria-label')).toBe('Score: Item 0 20; Item 1 missing; Item 2 30; Item 3 10')
    await userEvent.tab()
    expect(document.activeElement).toBe(bar)
    expect(css(bar).outlineStyle).toBe('solid')
    await userEvent.keyboard('{ArrowRight}')
    await userEvent.keyboard('{ArrowRight}')
    const live = document.querySelector('[data-slot="contribution-live"]')!
    expect(live.textContent).toBe('Item 2 30')
    await userEvent.keyboard('{End}')
    await userEvent.keyboard('{ArrowLeft}')
    await userEvent.keyboard('{Escape}')
    expect(calls).toEqual([
      [null, 'contribution-bar'],
      ['k0', 'k0'],
      ['k2', 'k2'],
      ['k3', 'k3'],
      ['k2', 'k2'],
      [null, 'contribution-bar'],
    ])
    expect([...bar.querySelectorAll('.k-cb-seg')].map((s) => css(s).opacity)).toEqual(['1', '1', '1'])
  })

  test('指针：按横坐标找段；停在没画到的轨道上报 null（整根），离开报 null 且没有目标', async () => {
    const calls: [string | null, boolean][] = []
    await mount(
      <div style={{ width: 200 }}>
        <ContributionBar
          parts={parts([25, 25])}
          max={100}
          text={{ label: 'Score' }}
          onActive={(key, target) => calls.push([key, target !== null])}
        />
      </div>,
    )
    const bar = document.querySelector<HTMLElement>('[data-slot="contribution-bar"]')!
    await userEvent.hover(bar, { position: { x: 70, y: 4 } })
    await userEvent.hover(bar, { position: { x: 170, y: 4 } })
    await userEvent.hover(document.body, { position: { x: 0, y: 0 }, force: true })
    expect(calls).toEqual([
      ['k1', true],
      [null, true],
      [null, false],
    ])
  })
})

describe('BreakdownCard', () => {
  test('给 anchor：贴着锚点放在下方，靠右下时翻到上方并留在视窗 16px 以内', async () => {
    await page.viewport(800, 600)
    function Anchored({ at }: { at: { left: number; top: number } }) {
      const [anchor, setAnchor] = useState<HTMLElement | null>(null)
      return (
        <>
          <span ref={setAnchor} style={{ position: 'fixed', ...at, width: 40, height: 8, background: 'red' }} />
          {anchor ? <BreakdownCardUsageAnchored anchor={anchor} /> : null}
        </>
      )
    }
    await mount(<Anchored at={{ left: 300, top: 100 }} />)
    let card = document.querySelector<HTMLElement>('[data-slot="breakdown-card"]')!
    expect(card.dataset.side).toBe('bottom')
    expect(box(card).top).toBeCloseTo(116, 0)
    await mount(<Anchored at={{ left: 760, top: 570 }} />)
    card = document.querySelector<HTMLElement>('[data-slot="breakdown-card"]')!
    expect(card.dataset.side).toBe('top')
    expect(box(card).right).toBeLessThanOrEqual(800 - 16 + 0.5)
    expect(box(card).bottom).toBeLessThanOrEqual(570 - 8 + 0.5)
    expect(box(card).top).toBeGreaterThanOrEqual(16)
  })

  test('当前段那一行有高亮底色；缺项原因是告警色、跨四列；数字列等宽数字右对齐；表不漏出卡', async () => {
    await mount(<BreakdownWorstCase />)
    const card = document.querySelector<HTMLElement>('[data-slot="breakdown-card"]')!
    const active = card.querySelector('tr[data-state="active"]')!
    const plain = card.querySelector('tbody tr:not([data-state])')!
    expect(css(active).backgroundColor).toBe(resolved(active, 'var(--k-selectable-background-selected)'))
    expect(css(plain).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    const why = card.querySelector<HTMLTableCellElement>('td.k-bdc-why')!
    expect(why.colSpan).toBe(4)
    expect(css(why).color).toBe(resolved(why, 'var(--k-status-warn-foreground)'))
    const num = card.querySelector('tbody td')!
    expect(css(num).textAlign).toBe('right')
    expect(css(num).fontVariantNumeric).toContain('tabular-nums')
    const table = card.querySelector('table')!
    expect(box(table).right).toBeLessThanOrEqual(box(card).right)
    expect(box(table).width).toBeGreaterThan(0)
    // 超长项名截断在 10em 以内（字号 × 10），整张卡不因此撑宽到视窗
    const label = card.querySelector<HTMLElement>('.k-bdc-label')!
    expect(box(label).width).toBeLessThanOrEqual(parseFloat(css(label).fontSize) * 10 + 0.5)
    expect(label.scrollWidth).toBeGreaterThan(label.clientWidth)
  })
})

test('BreakdownCard 不被宿主页的全局表格样式带偏（下边线、内距、对齐）', async () => {
  const hostile = document.createElement('style')
  hostile.textContent =
    '.host th, .host td { padding: 6px 10px; border-bottom: 1px solid red; text-align: left; vertical-align: top }'
  document.head.append(hostile)
  try {
    await mount(
      <div className="host">
        <BreakdownCardUsage />
      </div>,
    )
    const td = document.querySelector('[data-slot="breakdown-card"] tbody td')!
    expect(css(td).borderBottomWidth).toBe('0px')
    expect(css(td).paddingLeft).toBe(css(td).paddingRight)
    expect(css(td).textAlign).toBe('right')
  } finally {
    hostile.remove()
  }
})

/** 计算色 rgb(a) 的相对亮度（WCAG）；半透明的按 over 底色混。 */
function luminance(color: string, over?: number[]): number {
  const [r, g, b, a = 1] = color.match(/[\d.]+/g)!.map(Number)
  const mix = [r!, g!, b!].map((c, i) => (over ? c * a + over[i]! * (1 - a) : c))
  const lin = mix.map((c) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * lin[0]! + 0.7152 * lin[1]! + 0.0722 * lin[2]!
}
const rgb = (color: string) =>
  color
    .match(/[\d.]+/g)!
    .slice(0, 3)
    .map(Number)

/** 卡里每段字对卡底（行高亮时按行底）的 WCAG 对比度，低于 4.5 的列出来。 */
async function lowContrast(theme: 'graphite' | 'console'): Promise<string[]> {
  await mount(<BreakdownWorstCase />, theme)
  const card = document.querySelector<HTMLElement>('[data-slot="breakdown-card"]')!
  const bg = rgb(css(card).backgroundColor)
  const low: string[] = []
  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue
    const el = node.parentElement!
    // 行高亮的底色叠在卡底上：按行的底色算
    const row = el.closest('tr')
    const rowBg = row ? css(row).backgroundColor : 'rgba(0, 0, 0, 0)'
    const under = rowBg.endsWith(', 0)')
      ? bg
      : rgb(rowBg).map(
          (c, i) =>
            c * Number(rowBg.match(/[\d.]+/g)![3] ?? 1) + bg[i]! * (1 - Number(rowBg.match(/[\d.]+/g)![3] ?? 1)),
        )
    const fg = luminance(css(el).color, under)
    const back = luminance(`rgb(${under.join(',')})`)
    const ratio = (Math.max(fg, back) + 0.05) / (Math.min(fg, back) + 0.05)
    if (ratio < 4.5) low.push(`${node.textContent.trim().slice(0, 12)} ${ratio.toFixed(2)}`)
  }
  return low
}
test('BreakdownCard 里每段字对卡底的对比度 ≥ 4.5（graphite）', async () => {
  expect(await lowContrast('graphite')).toEqual([])
})
test('BreakdownCard 里每段字对卡底的对比度 ≥ 4.5（console）', async () => {
  expect(await lowContrast('console')).toEqual([])
})

/** 带 anchor 的卡：内容取用法里的那张，只换成贴着锚点放。 */
function BreakdownCardUsageAnchored({ anchor }: { anchor: Element }) {
  const rows = contributionOf(STOCKS[0]!).map(({ row }) => row)
  return (
    <BreakdownCard
      title="Example"
      summary="Score 87"
      table={{ rows: rows, heads: { raw: 'Raw', score: 'Score', weight: 'Weight', contribution: 'Contrib' } }}
      placement={{ anchor: anchor }}
    />
  )
}

describe('UpFlatDownBar', () => {
  test('涨跌两段的颜色跟 data-updown 走：cn 与 intl 下互换，平盘不变', async () => {
    await mount(
      <div style={{ width: 200, display: 'grid', gap: 8 }}>
        <div data-updown="cn">
          <UpFlatDownBar up={5} flat={2} down={3} />
        </div>
        <div data-updown="intl">
          <UpFlatDownBar up={5} flat={2} down={3} />
        </div>
      </div>,
    )
    const [cn, intl] = [...document.querySelectorAll('[data-slot="up-flat-down-bar"]')]
    const color = (bar: Element, tone: string) => css(bar.querySelector(`[data-tone="${tone}"]`)!).backgroundColor
    expect(color(cn!, 'up')).toBe(color(intl!, 'down'))
    expect(color(cn!, 'down')).toBe(color(intl!, 'up'))
    expect(color(cn!, 'up')).not.toBe(color(cn!, 'down'))
    expect(color(cn!, 'flat')).toBe(color(intl!, 'flat'))
    expect(color(cn!, 'up')).toBe(resolved(cn!, 'var(--k-tone-up-foreground)'))
  })

  test('按占比画：段宽像素 5:2:3；全 0 只剩 4px 高的空轨道', async () => {
    await mount(
      <div style={{ width: 200, display: 'grid', gap: 8 }}>
        <UpFlatDownBar up={5} flat={2} down={3} />
        <UpFlatDownBar up={0} flat={0} down={0} />
      </div>,
    )
    const [bar, empty] = [...document.querySelectorAll('[data-slot="up-flat-down-bar"]')]
    expect([...bar!.querySelectorAll('.k-ufd-seg')].map((s) => Math.round(box(s).width))).toEqual([100, 40, 60])
    expect(box(empty!).height).toBe(4)
    expect(box(empty!).width).toBe(200)
    expect(empty!.querySelectorAll('.k-ufd-seg')).toHaveLength(0)
    expect(css(empty!).backgroundColor).toBe(resolved(empty!, 'var(--k-container-track-background)'))
    expect(empty!.getAttribute('aria-label')).toBe('Up 0 (0%), flat 0 (0%), down 0 (0%)')
  })
})

// —— 组件截图（A 股约定：根上 data-updown="cn"） ——
const BOARDS = [
  { up: 42, flat: 3, down: 5 },
  { up: 18, flat: 6, down: 26 },
  { up: 0, flat: 49, down: 1 },
  { up: 0, flat: 0, down: 0 },
]
const items: Record<string, React.ReactNode> = {
  'contribution-bar': (
    <div style={{ display: 'grid', gap: 8 }}>
      {STOCKS.map((stock, i) => (
        <ContributionBar
          key={stock.name}
          parts={contributionOf(stock).map(({ part }) => part)}
          max={100}
          text={{ label: stock.name }}
          active={i === 0 ? 'turnover' : null}
        />
      ))}
      <ContributionWorstCase />
    </div>
  ),
  'breakdown-card': (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <BreakdownCardUsage />
      <BreakdownWorstCase />
    </div>
  ),
  'up-flat-down-bar': (
    <div style={{ display: 'grid', gap: 8, width: 240 }}>
      {BOARDS.map((b, i) => (
        <UpFlatDownBar key={i} {...b} />
      ))}
    </div>
  ),
}

describe('组件截图', () => {
  beforeAll(() => {
    document.documentElement.dataset.updown = 'cn'
  })
  afterAll(() => {
    delete document.documentElement.dataset.updown
  })
  for (const theme of ['graphite', 'console'] as const) {
    describe(theme, () => {
      for (const [name, node] of Object.entries(items)) {
        test(name, async () => {
          await page.viewport(1100, 900)
          await mount(<div style={{ width: 960 }}>{node}</div>, theme)
          await settled()
          const prefix = name === 'up-flat-down-bar' ? 'quotes' : 'quant'
          await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-${prefix}-${name}`)
        })
      }
    })
  }
})
