// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { NarrativeLede, type LedeSegment } from './narrative-lede.tsx'

const segments: readonly LedeSegment[] = [
  '上证 ',
  { kind: 'value', text: '3 412.58' },
  { kind: 'spark', values: [1, 2, null, 3], label: '走高' },
  { kind: 'value', text: '+0.42%', tone: 'up' },
  '，一个',
  { kind: 'value', text: '越限', tone: 'danger' },
  { kind: 'ref', id: 'n1', mark: '1' },
]

describe('NarrativeLede', () => {
  it('片段按顺序排进一个 p：文字、数值带色调、迷你线、上标', () => {
    const html = renderToStaticMarkup(<NarrativeLede segments={segments} />)
    expect(html.startsWith('<p')).toBe(true)
    expect(html).toMatch(/上证 <span class="k-lede-value" data-tone="flat">3 412.58<\/span><span class="k-lede-spark"/)
    expect(html).toContain('data-tone="up">+0.42%')
    expect(html).toContain('data-tone="danger">越限')
    expect(html).toContain('role="img" aria-label="走高"')
    expect(html).toContain('href="#n1" aria-describedby="n1"')
  })
  it('serif 默认开，可关', () => {
    expect(renderToStaticMarkup(<NarrativeLede segments={['x']} />)).toContain('data-serif="true"')
    expect(renderToStaticMarkup(<NarrativeLede segments={['x']} serif={false} />)).not.toContain('data-serif')
  })
  it('迷你线末点落在最后一个有效值上；全缺不画末点', () => {
    expect(renderToStaticMarkup(<NarrativeLede segments={[segments[2]!]} />)).toContain('left:100%')
    expect(
      renderToStaticMarkup(<NarrativeLede segments={[{ kind: 'spark', values: [null, null], label: '空' }]} />),
    ).not.toContain('k-lede-spark-end')
  })
})
