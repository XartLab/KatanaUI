// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { SidenoteRef, Sidenotes, type Sidenote } from './sidenotes.tsx'

const labels = { levels: { neutral: '记录', ok: '正常', warn: '警告', danger: '异常' }, empty: '没有' } as const
const render = (notes: readonly Sidenote[]) =>
  renderToStaticMarkup(<Sidenotes notes={notes} label="旁注" labels={labels} title="旁注" />)

describe('Sidenotes', () => {
  it('每条注带 id、编号、时间、正文，可被聚焦', () => {
    const html = render([{ id: 'n1', mark: '1', time: '14:26:58', text: '拒单' }])
    expect(html).toContain('id="n1" tabindex="-1"')
    expect(html).toContain('>1<')
    expect(html).toContain('>14:26:58<')
    expect(html).toContain('>拒单<')
  })
  it('warn / danger 一定带词；neutral 不画灯；ok 只画灯', () => {
    expect(render([{ id: 'a', mark: '1', level: 'warn', text: 'x' }])).toContain('>警告<')
    expect(render([{ id: 'a', mark: '1', level: 'danger', text: 'x' }])).toContain('>异常<')
    expect(render([{ id: 'a', mark: '1', text: 'x' }])).not.toContain('k-led')
    const ok = render([{ id: 'a', mark: '1', level: 'ok', text: 'x' }])
    expect(ok).toContain('aria-label="正常"')
    expect(ok).not.toContain('k-sn-level')
  })
  it('没有注写 empty', () => {
    expect(render([])).toContain('>没有<')
  })
  it('SidenoteRef：链接与 aria-describedby 指同一个 id；plain 不画链接', () => {
    expect(renderToStaticMarkup(<SidenoteRef id="n1" mark="1" />)).toContain('href="#n1" aria-describedby="n1"')
    expect(renderToStaticMarkup(<SidenoteRef id="n1" mark="1" plain />)).not.toContain('<a')
  })
})
