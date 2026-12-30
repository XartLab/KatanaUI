// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vite-plus/test'
import { PeriodPicker } from './period-picker.tsx'

it('缺少财期时不造默认值，空态保留可用的其他频率', () => {
  const html = renderToStaticMarkup(
    <PeriodPicker
      periods={{ fy: [{ id: '2025FY', label: '2025 FY' }], q: [], ttm: [] }}
      value={{ frequency: 'q', start: '', end: '' }}
      onValueChange={() => {
        throw new Error('渲染不应写回')
      }}
      labels={{ fy: 'FY', q: 'Q', ttm: 'TTM', start: '开始', end: '结束', frequency: '频率', empty: '暂无财期' }}
    />,
  )
  expect(html).toContain('暂无财期')
  expect(html).toContain('FY')
  expect(html).not.toContain('combobox')
})
