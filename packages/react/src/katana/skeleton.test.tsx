// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { Skeleton } from './skeleton.tsx'

const html = (props: Partial<Parameters<typeof Skeleton>[0]>) =>
  renderToStaticMarkup(<Skeleton label="loading" {...props} />)
const count = (text: string, part: string) => text.split(part).length - 1

describe('Skeleton', () => {
  it('draws as many rows, cards or names as asked', () => {
    expect(count(html({ lines: 4 }), 'k-loading-line')).toBe(4)
    expect(count(html({ shape: 'cards', lines: 9 }), 'k-loading-card')).toBe(9)
    expect(count(html({ shape: 'strip', lines: 6 }), 'k-loading-card')).toBe(6)
  })
  it('draws a figure for curves, columns and points', () => {
    for (const shape of ['line', 'bars', 'dots'] as const) expect(html({ shape })).toContain('k-loading-figure')
  })
  it('always reads the label and can stand still', () => {
    for (const shape of ['rows', 'line', 'bars', 'dots', 'cards', 'strip', 'inline'] as const) {
      expect(html({ shape })).toContain('loading</span>')
      expect(html({ shape, motion: 'still' })).toContain('data-motion-state="still"')
    }
  })
})
