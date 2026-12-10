// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { HudReadout, type HudReadoutItem } from './hud-readout.tsx'

const render = (items: readonly HudReadoutItem[], extra: Partial<Parameters<typeof HudReadout>[0]> = {}) =>
  renderToStaticMarkup(<HudReadout items={items} label="指数" {...extra} />)

describe('HudReadout', () => {
  it('值两位小数加千分位、涨跌带号与涨跌色', () => {
    const html = render([{ key: 'a', label: '上证指数', value: 3412.58, delta: 0.42 }])
    expect(html).toContain('>3,412.58<')
    expect(html).toMatch(/data-tone="up"[^>]*>\+0\.42%</)
    expect(html).toContain('<dt')
  })
  it('reserve 画成看不见的占位（按值的写法格式化），读屏隐藏', () => {
    const html = render([{ key: 'a', label: 'x', value: 9.99, reserve: 10000 }])
    expect(html).toMatch(/class="k-hud-sizer" aria-hidden="true">10,000\.00</)
  })
  it('涨跌列默认按 -99.99% 预留', () => {
    expect(render([{ key: 'a', label: 'x', value: 1, delta: 1 }])).toContain('>-99.99%<')
  })
  it('缺值写 —，零涨跌是 flat', () => {
    const html = render([{ key: 'a', label: 'x', value: null, delta: 0 }])
    expect(html).toContain('>—<')
    expect(html).toMatch(/data-tone="flat"[^>]*>0\.00%</)
  })
  it('renderValue 槽画值与占位', () => {
    const html = render([{ key: 'a', label: 'x', value: 1, reserve: 99 }], {
      renderValue: (text) => <b className="lettering">{text}</b>,
    })
    expect(html.match(/class="lettering"/g)).toHaveLength(2)
  })
  it('列排时网格列数等于读数个数', () => {
    const html = render(
      [
        { key: 'a', label: 'x', value: 1 },
        { key: 'b', label: 'y', value: 2 },
      ],
      { layout: 'columns' },
    )
    expect(html).toContain('grid-template-columns:repeat(2, auto)')
  })
})
