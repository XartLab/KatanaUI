// SPDX-License-Identifier: MIT
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { Markdown, markdownSlot } from '../src/index.ts'

describe('Markdown annotations portal rendering', () => {
  let host: HTMLDivElement | null = null
  let root: ReturnType<typeof createRoot> | null = null

  afterEach(() => {
    if (root) {
      act(() => root!.unmount())
      root = null
    }
    host?.remove()
    host = null
  })

  it('mounts annotation pieces and footnote slots into portals while preserving inline markup', () => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)

    const find = (plain: string) => {
      const out: { start: number; end: number; label: string }[] = []
      for (const m of plain.matchAll(/建议买入|满仓跟进/g))
        out.push({ start: m.index!, end: m.index! + m[0].length, label: `触发:${m[0]}` })
      return out
    }

    act(() => {
      root!.render(
        <Markdown
          text={`请**建议**买入${markdownSlot(0)}，然后满仓跟进。`}
          slots={[<sup key="c">1</sup>]}
          annotations={{
            find,
            render: (piece) => (
              <mark data-head={piece.head ? 'true' : 'false'} data-label={piece.label}>
                {piece.text}
              </mark>
            ),
          }}
        />,
      )
    })

    const marks = [...host.querySelectorAll('mark')]
    expect(marks.map((el) => [el.textContent, el.dataset.head, el.dataset.label])).toEqual([
      ['建议', 'true', '触发:建议买入'],
      ['买入', 'false', '触发:建议买入'],
      ['满仓跟进', 'true', '触发:满仓跟进'],
    ])
    expect(host.querySelector('strong mark')?.textContent).toBe('建议')
    expect(host.querySelector('sup')?.textContent).toBe('1')
  })
})
