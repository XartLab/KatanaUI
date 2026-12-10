// SPDX-License-Identifier: MIT
// Slogan：纯装饰（aria-hidden、data-deco），宽字距 0.6em、等宽、一行。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { Slogan } from './slogan.tsx'

describe('Slogan', () => {
  it('aria-hidden、data-deco，字距 0.6em、等宽字体、不换行', () => {
    const html = renderToStaticMarkup(<Slogan>Katana · precision instrument</Slogan>)
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('data-deco=""')
    expect(html).toContain('letter-spacing:0.6em')
    expect(html).toContain('var(--font-lcd)')
    expect(html).toContain('whitespace-nowrap')
  })
})
