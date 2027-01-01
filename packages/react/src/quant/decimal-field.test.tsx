// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { DecimalField } from './decimal-field.tsx'

describe('DecimalField spinbutton 语义与读屏属性', () => {
  it('渲染 role="spinbutton"、十进制 aria-valuenow 与带单位的 aria-valuetext', () => {
    const html = renderToStaticMarkup(
      <DecimalField value="102.50" step="0.5" label="委托价" unit="USDT" onValueChange={() => {}} />,
    )
    expect(html).toContain('role="spinbutton"')
    expect(html).toContain('aria-valuenow="102.5"')
    expect(html).toContain('aria-valuetext="102.50 USDT"')
  })

  it('空值或非数值时不输出无效的 aria-valuenow 与 aria-valuetext', () => {
    const empty = renderToStaticMarkup(
      <DecimalField value="" step="0.1" label="数量" unit="BTC" onValueChange={() => {}} />,
    )
    expect(empty).toContain('role="spinbutton"')
    expect(empty).not.toContain('aria-valuenow=')
    expect(empty).not.toContain('aria-valuetext=')

    const bad = renderToStaticMarkup(
      <DecimalField value="abc" step="0.1" label="数量" onValueChange={() => {}} />,
    )
    expect(bad).not.toContain('aria-valuenow=')
  })
})
