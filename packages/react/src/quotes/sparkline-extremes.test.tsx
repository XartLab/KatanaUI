// SPDX-License-Identifier: MIT
// #589 RC-9：末点即为极值且与 lastLabel 同时展示时，极值标签不得与末值标签重复叠画。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { Sparkline } from './sparkline.tsx'

describe('Sparkline extreme vs lastLabel overlap (RC-9)', () => {
  it('deduplicates extreme max text when last point is max with identical lastLabel', () => {
    const html = renderToStaticMarkup(
      <Sparkline
        values={[4512, 4590, 4665.71]}
        width={220}
        height={48}
        showExtremes
        extremeLabels={['4,665.71', '4,512.00']}
        lastLabel="4,665.71"
        label="指数走势"
      />,
    )
    const matches = html.match(/4,665\.71/g) ?? []
    expect(matches.length).toBe(1)
    expect(html).toContain('data-extreme="max"')
    expect(html).toContain('4,512.00')
  })

  it('keeps distinct extreme label placed to the left of lastLabel reservation', () => {
    const html = renderToStaticMarkup(
      <Sparkline
        values={[4512, 4590, 4665.71]}
        width={220}
        height={48}
        showExtremes
        extremeLabels={['H 4,665.71', 'L 4,512.00']}
        lastLabel="4,665.71"
        label="指数走势"
      />,
    )
    expect(html).toContain('H 4,665.71')
    expect(html).toContain('class="k-spark-text k-spark-last"')
    // Max extreme label must anchor to end (placed left of last point, not colliding with lastLabel at x=220)
    const maxBlock = html.match(/data-extreme="max">.*?<\/g>/)?.[0] ?? ''
    expect(maxBlock).toContain('text-anchor="end"')
  })
})
