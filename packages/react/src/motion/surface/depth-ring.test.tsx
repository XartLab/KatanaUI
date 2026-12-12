// SPDX-License-Identifier: MIT
// DepthRing：carousel 语义；只有正前方那张的内容可交互，其余 inert 且 aria-hidden。
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { DepthRing } from './depth-ring.tsx'

describe('DepthRing', () => {
  it('region + carousel，每张卡 slide；defaultIndex 那张在前', () => {
    const html = renderToStaticMarkup(
      <DepthRing aria-label="Cards" defaultIndex={2}>
        {['a', 'b', 'c', 'd', 'e'].map((name) => (
          <span key={name}>{name}</span>
        ))}
      </DepthRing>,
    )
    expect(html).toContain('role="region"')
    expect(html).toContain('aria-roledescription="carousel"')
    expect(html.match(/aria-roledescription="slide"/g)).toHaveLength(5)
    expect(html.match(/class="k-depth-ring-content" inert=""/g)).toHaveLength(4)
    expect(html).toContain('data-front="2"')
    expect(html).toMatch(/aria-label="3 \/ 5"[^>]*data-active=""/)
  })
})
