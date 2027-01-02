// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vite-plus/test'
import { EmphasisProvider } from '../layout/emphasis.tsx'
import { Scrubber } from './scrubber.tsx'

it('分量 compact：名字只给读屏，读数写在条外；标准时名字和读数都在条里', () => {
  const bar = <Scrubber label="时刻" value={0.5} />
  const standard = renderToStaticMarkup(bar)
  expect(standard).not.toContain('data-emphasis')
  expect(standard).toContain('k-scrubber-label')
  const compact = renderToStaticMarkup(<EmphasisProvider value="compact">{bar}</EmphasisProvider>)
  expect(compact).toContain('data-emphasis="compact"')
  expect(compact).not.toContain('k-scrubber-label')
  expect(compact).toContain('aria-label="时刻"')
  expect(compact.indexOf('k-scrubber-value')).toBeLessThan(compact.indexOf('role="slider"'))
})

it('变体 ruler：无填充条、按 marks 渲染刻度字并输出 data-variant=ruler', () => {
  const html = renderToStaticMarkup(
    <Scrubber
      label="时段"
      min={-100}
      max={100}
      step={1}
      value={0}
      ticks={{
        variant: 'ruler',
        count: 19,
        resetValue: 0,
        marks: [
          { value: -100, label: '前半段', major: true },
          { value: 0, label: '整段', emphasis: true },
          { value: 100, label: '后半段', major: true },
        ],
      }}
      format={(v) => (v === 0 ? '整段' : v < 0 ? '前半段' : '后半段')}
    />,
  )
  expect(html).toContain('data-variant="ruler"')
  expect(html).not.toContain('k-scrubber-fill')
  expect(html).not.toContain('k-scrubber-label')
  expect(html).toContain('k-scrubber-marks')
  expect(html).toContain('前半段')
  expect(html).toContain('整段')
  expect(html).toContain('后半段')
  expect(html).toContain('data-emphasis=""')
  expect(html).toContain('aria-valuetext="整段"')
})
