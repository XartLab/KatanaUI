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
