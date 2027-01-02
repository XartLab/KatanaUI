// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { DecimalField } from './decimal-field.tsx'

describe('DecimalField 键盘步进、Esc 还原与输入法保护契约（改坏会红）', () => {
  it('保持原生 textbox 语义（不覆写 role="spinbutton"，不给 textbox 挂非法 aria-valuenow）', () => {
    const html = renderToStaticMarkup(
      <DecimalField value="102.50" step="0.5" label="委托价" unit="USDT" onValueChange={() => {}} />,
    )
    expect(html).toContain('inputMode="decimal"')
    expect(html).toContain('aria-label="委托价"')
    expect(html).not.toContain('role="spinbutton"')
    expect(html).not.toContain('aria-valuenow=')
    expect(html).not.toContain('aria-valuetext=')
  })

  it('源码中 isImeKey 保护排在 onKeyDown、Escape、PageUp/PageDown 与方向键之前，且 Esc 还原进框原文', () => {
    const src = readFileSync(new URL('./decimal-field.tsx', import.meta.url), 'utf8')
    const imePos = src.indexOf('if (isImeKey(event)) return')
    const keyDownPos = src.indexOf('onKeyDown?.(event)')
    const escPos = src.indexOf("event.key === 'Escape'")
    const pagePos = src.indexOf("event.key === 'PageUp'")
    expect(imePos).toBeGreaterThan(-1)
    expect(imePos).toBeLessThan(keyDownPos)
    expect(imePos).toBeLessThan(escPos)
    expect(imePos).toBeLessThan(pagePos)
    expect(src).toContain('focusBaseline.current = value')
    expect(src).toContain('onValue(focusBaseline.current)')
  })
})
