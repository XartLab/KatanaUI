// SPDX-License-Identifier: MIT
// #534 事实表：服务端渲染查 dl 结构（div > dt + dd）、涨跌写在 data-tone、没有 note 不画小字。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { FactList } from './fact-list.tsx'

describe('FactList', () => {
  it('每项 div > dt + dd，读数与时刻在 dd 里，涨跌写在 data-tone', () => {
    const html = renderToStaticMarkup(
      <FactList
        label="Open details"
        items={[
          { label: 'High', value: '+1.25%', tone: 'up', note: '09:42' },
          { label: 'Low', value: '-0.30%', tone: 'down' },
          { label: 'Volume', value: '31%' },
        ]}
      />,
    )
    expect(html).toContain('<dl class="k-facts" data-slot="fact-list" aria-label="Open details">')
    expect(html).toContain(
      '<div class="k-fact" data-tone="up"><dt>High</dt><dd><span class="k-fact-value">+1.25%</span><span class="k-fact-note">09:42</span></dd></div>',
    )
    expect(html).toContain('data-tone="down"')
    expect(html).toContain('data-tone="flat"')
    expect(html.split('k-fact-note').length - 1).toBe(1)
  })

  it('没给 label 不写 aria-label；空列表是空的 dl', () => {
    const html = renderToStaticMarkup(<FactList items={[]} />)
    expect(html).toBe('<dl class="k-facts" data-slot="fact-list"></dl>')
  })
})
