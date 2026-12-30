// SPDX-License-Identifier: MIT
// #536 个股分时 IntradayChart 与日 K CandleChart：组件截图（测试名 = 文件名：intraday-chart、candle-chart，外加 worst 的最坏情况）与浏览器里的行为——
// 探用户真看到的：上涨面积的包围盒在昨收线以上、解析出的填充色是涨色，切 data-updown 后换成另一色；悬停左右半边读数框换边；容器变宽变窄时按新宽度重画；
// compact 放进 28px 的行里不溢出。
import type { ReactNode } from 'react'
import { describe, expect, test, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { CandleChartUsage } from '../gallery/usage/CandleChartUsage.tsx'
import { IntradayChartUsage } from '../gallery/usage/IntradayChartUsage.tsx'
import { CandleChartWorstDemo, IntradayChartWorstDemo, PreviewChartRows } from '../gallery/pages/cn-preview-charts.tsx'
import { demoCandles, demoMinutes } from '../gallery/usage/preview-chart-demo-data.ts'
import { CandleChart, IntradayChart } from '../src/cn/index.ts'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

const BASE = 12.34
const LABELS = { chart: '分时', price: '价', average: '均价', volume: '量' }
const K_LABELS = {
  chart: '日 K',
  open: '开',
  high: '高',
  low: '低',
  close: '收',
  volume: '量',
  average: (n: number) => `MA${n}`,
}

/** 颜色字符串里的 r g b（0–255）：rgb(…) 与 color(srgb …) 两种写法都认。 */
function rgbOf(color: string): [number, number, number] {
  const srgb = /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/.exec(color)
  if (srgb) return [Number(srgb[1]), Number(srgb[2]), Number(srgb[3])].map((v) => Math.round(v * 255)) as never
  const rgb = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(color)
  if (!rgb) throw new Error(`读不出颜色：${color}`)
  return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])]
}
/** 在某个元素下量一个 CSS 变量解析出的颜色。 */
function tokenColor(host: Element, token: string): [number, number, number] {
  const probe = document.createElement('i')
  probe.style.color = `var(${token})`
  host.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return rgbOf(color)
}
const near = (a: readonly number[], b: readonly number[]) => a.every((v, i) => Math.abs(v - b[i]!) <= 2)

describe('涨跌色（探解析后的颜色与位置）', () => {
  test('上涨的面积在昨收线以上、下跌的在以下，用涨色 / 跌色；切 data-updown 后跟着换', async () => {
    // 围着昨收上下摆的一天：上涨、下跌两块面积都有。
    const minutes = demoMinutes({ base: BASE, seed: 5, drift: 0, swing: 0.012 })
    const frame = await mount(
      <div data-testid="host" style={{ width: 480 }}>
        <IntradayChart minutes={minutes} base={BASE} labels={LABELS} />
      </div>,
    )
    const host = frame.querySelector<HTMLElement>('[data-testid="host"]')!
    const area = host.querySelector<SVGPathElement>('[data-slot="intraday-area-up"]')!
    const downArea = host.querySelector<SVGPathElement>('[data-slot="intraday-area-down"]')!
    const base = host.querySelector<SVGLineElement>('[data-slot="intraday-base"]')!
    const areaBox = area.getBoundingClientRect()
    const downBox = downArea.getBoundingClientRect()
    const baseBox = base.getBoundingClientRect()
    expect(areaBox.height).toBeGreaterThan(10)
    expect(downBox.height).toBeGreaterThan(10)
    expect(areaBox.bottom).toBeLessThanOrEqual(baseBox.top + 1)
    expect(downBox.top).toBeGreaterThanOrEqual(baseBox.bottom - 1)

    for (const mode of ['intl', 'cn'] as const) {
      host.dataset.updown = mode
      const fill = getComputedStyle(area).fill
      expect(near(rgbOf(fill), tokenColor(host, '--pnl-up')), `${mode}: ${fill}`).toBe(true)
      // 默认 / intl 是绿涨（铬绿），cn 是红涨（玫瑰茜红）：绿通道与红通道谁大正好对调。
      const [r, g] = rgbOf(fill)
      expect(mode === 'cn' ? r > g : g > r, `${mode}: ${fill}`).toBe(true)
      const downFill = getComputedStyle(downArea).fill
      expect(near(rgbOf(downFill), tokenColor(host, '--pnl-down')), `${mode}: ${downFill}`).toBe(true)
    }
    // 下跌的量柱也跟着换：cn 下跌柱是绿的。
    const downBar = host.querySelector<SVGRectElement>('.k-intra-vol[data-tone="down"]')
    if (downBar) {
      const [r, g] = rgbOf(getComputedStyle(downBar).fill)
      expect(g > r).toBe(true)
    }
  })

  test('日 K：涨的实体是涨色，切 data-updown 后互换', async () => {
    const frame = await mount(
      <div data-testid="host" style={{ width: 480 }}>
        <CandleChart candles={demoCandles({ count: 60 })} labels={K_LABELS} />
      </div>,
    )
    const host = frame.querySelector<HTMLElement>('[data-testid="host"]')!
    const up = host.querySelector('.k-candle-bar[data-tone="up"] rect')!
    const down = host.querySelector('.k-candle-bar[data-tone="down"] rect')!
    host.dataset.updown = 'intl'
    const intlUp = rgbOf(getComputedStyle(up).fill)
    const intlDown = rgbOf(getComputedStyle(down).fill)
    host.dataset.updown = 'cn'
    expect(near(rgbOf(getComputedStyle(up).fill), intlDown)).toBe(true)
    expect(near(rgbOf(getComputedStyle(down).fill), intlUp)).toBe(true)
  })
})

/** 在绘图区里横向 fx（0–1）处发一次指针移动（React 认冒泡的 pointermove）。 */
function hoverAt(plot: HTMLElement, fx: number) {
  const box = plot.getBoundingClientRect()
  plot.dispatchEvent(
    new PointerEvent('pointermove', {
      bubbles: true,
      clientX: box.left + box.width * fx,
      clientY: box.top + box.height / 2,
      pointerType: 'mouse',
    }),
  )
}

/** 光标在右半边框在左半边，光标在左半边框在右半边，都不盖住光标、不出件。 */
async function readoutSwaps(node: ReactNode, slot: string) {
  const frame = await mount(<div style={{ width: 480 }}>{node}</div>)
  const plot = frame.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!
  const box = plot.getBoundingClientRect()
  const middle = box.left + box.width / 2
  for (const fx of [0.85, 0.15]) {
    hoverAt(plot, fx)
    await vi.waitFor(() => {
      const tip = plot.querySelector<HTMLElement>('[data-slot="lcd-tooltip"]')
      expect(tip).not.toBeNull()
      const tipBox = tip!.getBoundingClientRect()
      const cursor = box.left + box.width * fx
      expect(tipBox.width).toBeGreaterThan(40)
      if (fx > 0.5) expect(tipBox.right).toBeLessThan(middle)
      else expect(tipBox.left).toBeGreaterThan(middle)
      expect(cursor < tipBox.left || cursor > tipBox.right).toBe(true)
      expect(tipBox.left).toBeGreaterThanOrEqual(box.left)
      expect(tipBox.right).toBeLessThanOrEqual(box.right)
    })
  }
  plot.dispatchEvent(new PointerEvent('pointerleave', { bubbles: false }))
}

describe('读数框换边', () => {
  test('分时：读数框在光标的另一半边', async () => {
    await readoutSwaps(
      <IntradayChart minutes={demoMinutes({ base: BASE })} base={BASE} labels={LABELS} />,
      'intraday-plot',
    )
  })
  test('日 K：读数框在光标的另一半边', async () => {
    await readoutSwaps(<CandleChart candles={demoCandles({ count: 120 })} labels={K_LABELS} />, 'candle-plot')
  })
})

describe('窄图里的读数框', () => {
  test('240px、超长读数名：框只占光标另一半边，名字截断、数写全', async () => {
    const long = {
      chart: '窄',
      price: '最新成交价（元）',
      average: '分时均价（成交额 ÷ 成交量）',
      volume: '成交量（手）',
    }
    const frame = await mount(
      <div style={{ width: 240 }}>
        <IntradayChart minutes={demoMinutes({ base: BASE })} base={BASE} labels={long} />
      </div>,
    )
    const plot = frame.querySelector<HTMLElement>('[data-slot="intraday-plot"]')!
    const box = plot.getBoundingClientRect()
    for (const fx of [0.85, 0.15]) {
      hoverAt(plot, fx)
      await vi.waitFor(() => {
        const tip = plot.querySelector<HTMLElement>('[data-slot="lcd-tooltip"]')!
        const tipBox = tip.getBoundingClientRect()
        const cursor = box.left + box.width * fx
        expect(cursor < tipBox.left || cursor > tipBox.right).toBe(true)
        for (const value of tip.querySelectorAll<HTMLElement>('.k-ck-tip-value'))
          expect(value.scrollWidth).toBeLessThanOrEqual(value.clientWidth + 1)
      })
    }
  })
})

/** 容器从 600 变 300：svg 的 width 跟着变（不靠 viewBox 拉伸），画出来的东西都在 300px 以内。 */
async function redrawsOnResize(node: ReactNode, svgClass: string) {
  const frame = await mount(
    <div data-testid="box" style={{ width: 600 }}>
      {node}
    </div>,
  )
  const box = frame.querySelector<HTMLElement>('[data-testid="box"]')!
  const svg = () => box.querySelector<SVGSVGElement>(`.${svgClass}`)!
  await vi.waitFor(() => expect(svg().getAttribute('width')).toBe('600'))
  expect(svg().hasAttribute('viewBox')).toBe(false)
  const before = svg().innerHTML
  box.style.width = '300px'
  await vi.waitFor(() => expect(svg().getAttribute('width')).toBe('300'))
  expect(svg().getBoundingClientRect().width).toBeCloseTo(300, 0)
  expect(svg().innerHTML).not.toBe(before)
  const right = Math.max(
    ...[...svg().querySelectorAll('path, rect, polyline')].map((el) => el.getBoundingClientRect().right),
  )
  expect(right).toBeLessThanOrEqual(svg().getBoundingClientRect().right + 1)
}

describe('按容器宽度重画', () => {
  test('分时：容器变窄按新宽度画', async () => {
    await redrawsOnResize(
      <IntradayChart minutes={demoMinutes({ base: BASE })} base={BASE} labels={LABELS} />,
      'k-intra-svg',
    )
  })
  test('日 K：容器变窄按新宽度画', async () => {
    await redrawsOnResize(<CandleChart candles={demoCandles({ count: 300 })} labels={K_LABELS} />, 'k-candle-svg')
  })
})

describe('compact 放进 28px 的行', () => {
  test('每格高 24、不溢出行；昨收线与涨跌停线都画出来', async () => {
    const frame = await mount(<PreviewChartRows width={560} />)
    await settled()
    const rows = [...frame.querySelectorAll<HTMLTableRowElement>('tr')]
    expect(rows).toHaveLength(4)
    for (const row of rows) {
      expect(row.getBoundingClientRect().height).toBeLessThanOrEqual(29)
      for (const chart of row.querySelectorAll<HTMLElement>('[data-variant="compact"]')) {
        expect(chart.getBoundingClientRect().height).toBe(24)
        expect(chart.getAttribute('tabindex')).toBeNull()
        expect(chart.querySelector('[tabindex]')).toBeNull()
      }
    }
    // 第一行不给 limits：没有涨跌停线；第二行给了：两条。昨收线横贯整格。
    const [first, second] = rows.map((row) => row.querySelector<HTMLElement>('[data-slot="intraday-chart"]')!)
    expect(first!.querySelectorAll('.k-intra-limit')).toHaveLength(0)
    expect(second!.querySelector('[data-slot="intraday-base"]')!.getBoundingClientRect().width).toBeGreaterThan(100)
    expect(second!.querySelectorAll('.k-intra-limit')).toHaveLength(2)
    expect(second!.querySelector('[data-slot="intraday-ticks"]')).toBeNull()
    // 价格线只描边、按末点涨跌着色，不填色（第 4 轮看图：compact 的涨色规则连 fill 一起给了线，整块涨色填满）。
    for (const chart of [first!, second!]) {
      const line = chart.querySelector<SVGPathElement>('[data-slot="intraday-line"]')!
      expect(getComputedStyle(line).fill).toBe('none')
      const tone = line.dataset.tone === 'down' ? '--pnl-down' : '--pnl-up'
      expect(near(rgbOf(getComputedStyle(line).stroke), tokenColor(chart, tone))).toBe(true)
    }
  })
})

// 组件截图：用法示例与最坏情况（文档页的最坏情况示例原样挂上），两个主题。测试名 = 文件名，快速模式认得出。
describe('shots', () => {
  for (const theme of ['graphite', 'console'] as const) {
    describe(theme, () => {
      test('intraday-chart', async () => {
        await page.viewport(960, 600)
        await mount(
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <IntradayChartUsage />
            <PreviewChartRows width={480} />
          </div>,
          theme,
        )
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-cn-intraday-chart`)
      })
      test('candle-chart', async () => {
        await page.viewport(960, 600)
        await mount(<CandleChartUsage />, theme)
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-cn-candle-chart`)
      })
    })
  }
})

describe('worst', () => {
  for (const theme of ['graphite', 'console'] as const) {
    describe(theme, () => {
      test('intraday-chart', async () => {
        await page.viewport(960, 1800)
        await mount(
          <div style={{ width: 560, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <IntradayChartWorstDemo />
          </div>,
          theme,
        )
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-cn-intraday-chart-worst`)
      })
      test('candle-chart', async () => {
        await page.viewport(960, 1800)
        await mount(
          <div style={{ width: 560, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <CandleChartWorstDemo />
          </div>,
          theme,
        )
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-cn-candle-chart-worst`)
      })
    })
  }
})
