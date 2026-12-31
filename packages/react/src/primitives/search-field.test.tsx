// SPDX-License-Identifier: MIT
// SearchField（#585）：两种变体（outline / ghost）、三种高度（sm / md / lg）、清除钮与禁用结构的服务端渲染检查。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { SearchField } from './search-field.tsx'

describe('SearchField', () => {
  it('默认 outline 与 md，带 searchbox 角色与读屏名；不传或传空白 labels.clear 时不画清除钮', () => {
    const html = renderToStaticMarkup(<SearchField label="搜索品种" />)
    expect(html).toContain('data-slot="input-group"')
    expect(html).toContain('data-variant="outline"')
    expect(html).toContain('data-size="md"')
    expect(html).toContain('type="search"')
    expect(html).toContain('aria-label="搜索品种"')
    expect(html).toContain('placeholder="搜索品种"')
    expect(html).not.toContain('data-slot="search-field-clear"')

    const blankClear = renderToStaticMarkup(<SearchField label="搜索品种" value="600519" labels={{ clear: '   ' }} />)
    expect(blankClear).not.toContain('data-slot="search-field-clear"')
  })

  it('ghost 变体画无圆角底部分隔线；三种高度写入 data-size 与对应高', () => {
    const ghost = renderToStaticMarkup(<SearchField label="筛选列表" variant="ghost" />)
    expect(ghost).toContain('data-variant="ghost"')
    expect(ghost).toContain('rounded-none')
    expect(ghost).toContain('border-b')
    expect(ghost).toContain('bg-transparent')

    const sm = renderToStaticMarkup(<SearchField label="小" size="sm" />)
    expect(sm).toContain('data-size="sm"')
    expect(sm).toContain('h-[26px]')

    const lg = renderToStaticMarkup(<SearchField label="大" size="lg" />)
    expect(lg).toContain('data-size="lg"')
    expect(lg).toContain('h-[36px]')
  })

  it('有字且给 labels.clear 时清除钮可见；禁用时输入保持不透明由外框统一变淡且清除钮 inert', () => {
    const active = renderToStaticMarkup(<SearchField label="搜索" defaultValue="茅台" labels={{ clear: '清空搜索' }} />)
    expect(active).toContain('value="茅台"')
    expect(active).toContain('data-slot="search-field-clear"')
    expect(active).toContain('aria-label="清空搜索"')
    expect(active).not.toContain('inert=""')

    const off = renderToStaticMarkup(
      <SearchField label="搜索" defaultValue="MACD" disabled labels={{ clear: '清空' }} />,
    )
    expect(off).toContain('disabled=""')
    expect(off).toContain('disabled:opacity-100')
    expect(off).toContain('inert=""')
  })
})
