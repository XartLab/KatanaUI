// SPDX-License-Identifier: MIT
// KeyStats 新能力：逐项可切换（pressed/disabled/onPress）、副行节点 sub、一行紧凑排法 layout=inline（标题只给读屏）;原有网格排法与顶层 onSelect 不变。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { KeyStats } from './key-stats.tsx'
import { PnlText } from './pnl-text.tsx'

const items = [
  { id: 'net', label: '净利润', value: '12.3万', sub: <PnlText value={12.3}>+12.30%</PnlText> },
  { id: 'dd', label: '最大回撤', value: '-8.20%', pressed: true, onPress: () => {} },
  { id: 'off', label: '夏普', value: '1.20', pressed: false, disabled: true },
]

describe('KeyStats 逐项可切换与副行', () => {
  it('网格排法：副行节点画在数值下一行（k-keystats-sub），可切换项带 aria-pressed，禁用项不可点', () => {
    const html = renderToStaticMarkup(<KeyStats title="关键指标" items={items} />)
    expect(html).toContain('k-keystats-sub')
    expect(html).toContain('+12.30%')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('data-pressed="true"')
    expect(html).toContain('aria-pressed="false"')
    expect(html).toMatch(/aria-pressed="false"[^>]*disabled=""/)
    expect(html).not.toContain('k-keystats-inline')
  })

  it('只有可切换项是钮：普通项没有 button，也没有 ›（不跟随顶层 onSelect 时）', () => {
    const html = renderToStaticMarkup(<KeyStats title="关键指标" items={items} />)
    const buttons = html.match(/<button/g) ?? []
    expect(buttons).toHaveLength(2)
    expect(html).not.toContain('k-keystats-chev')
  })

  it('行内排法：标题只给读屏（sr-only），一项一行、标签在数值左、副行跟在数值后', () => {
    const html = renderToStaticMarkup(<KeyStats title="关键指标" items={items} layout="inline" />)
    expect(html).toContain('data-layout="inline"')
    expect(html).toContain('k-keystats-inline')
    expect(html).toContain('sr-only')
    expect(html).toContain('k-keystats-row')
    expect(html).not.toContain('grid-template-columns')
    expect(html.indexOf('净利润')).toBeLessThan(html.indexOf('12.3万'))
    expect(html.indexOf('12.3万')).toBeLessThan(html.indexOf('+12.30%'))
  })

  it('原有用法不变：默认网格加可见标题，顶层 onSelect 让每项标签变成带 › 的钮', () => {
    const html = renderToStaticMarkup(
      <KeyStats
        title="Key stats"
        onSelect={() => {}}
        items={[{ id: 'cap', label: 'Market cap', value: '3.41T', unit: 'USD', badge: 'Mega cap' }]}
      />,
    )
    expect(html).toContain('k-keystats-title')
    expect(html).not.toContain('sr-only')
    expect(html).toContain('grid-template-columns:repeat(3')
    expect(html).toContain('k-keystats-chev')
    expect(html).toContain('Mega cap')
  })
})
