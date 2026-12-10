// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { RUNNER_ROW_HEIGHT, RUNNER_STATES, RunnerBoard, type RunnerRow } from './runner-board.tsx'

const labels = {
  states: { run: '运行', pause: '暂停', breach: '越限', standby: '待命' },
  noSeries: '尚未开始',
  empty: '还没有策略',
  capacity: (p: number) => `容量 ${p}%`,
} as const
const row = (over: Partial<RunnerRow> = {}): RunnerRow => ({
  id: 'a',
  code: 'S-01',
  name: '打板-α',
  state: 'run',
  series: [100, 101, 102],
  pnl: 1234.5,
  pct: 1.2,
  capacity: 40,
  ...over,
})
const render = (rows: readonly RunnerRow[], extra: Partial<Parameters<typeof RunnerBoard>[0]> = {}) =>
  renderToStaticMarkup(<RunnerBoard rows={rows} label="策略" labels={labels} {...extra} />)

describe('RunnerBoard', () => {
  it('四种状态各写自己的固定词，行高都是 RUNNER_ROW_HEIGHT', () => {
    for (const state of RUNNER_STATES) {
      const html = render([row({ state })])
      expect(html).toContain(`data-state="${state}"`)
      expect(html).toContain(`>${labels.states[state]}<`)
      expect(html).toContain(`height:${RUNNER_ROW_HEIGHT}px`)
    }
  })
  it('只有越限画左侧标记', () => {
    expect(render([row({ state: 'breach' })])).toContain('k-rb-breach')
    for (const state of ['run', 'pause', 'standby'] as const)
      expect(render([row({ state })])).not.toContain('k-rb-breach')
  })
  it('盈亏带符号、按正负上涨跌色；零是 flat；缺值写 —', () => {
    expect(render([row({ pnl: 18420.5 })])).toMatch(/data-tone="up"[^>]*>\+18,420\.50</)
    expect(render([row({ pnl: -3210 })])).toMatch(/data-tone="down"[^>]*>-3,210\.00</)
    expect(render([row({ pnl: 0, pct: 0 })])).toMatch(/k-rb-pnl" data-tone="flat">0\.00</)
    expect(render([row({ pnl: null, pct: null })]).match(/>—</g)).toHaveLength(2)
  })
  it('没有序列写 noSeries；没有行写 empty', () => {
    expect(render([row({ series: [] })])).toContain('尚未开始')
    expect(render([row({ series: null })])).toContain('尚未开始')
    expect(render([])).toContain('还没有策略')
  })
  it('容量条按 0–100 收、是 meter', () => {
    const html = render([row({ capacity: 140 })])
    expect(html).toContain('role="meter"')
    expect(html).toContain('aria-valuenow="100"')
    expect(html).toContain('width:100%')
    expect(render([row({ capacity: undefined })])).not.toContain('role="meter"')
  })
  it('同一时间轴：短的序列不拉满', () => {
    const html = render([row({ id: 'a', series: [1, 2, 3, 4] }), row({ id: 'b', series: [1, 2] })], { points: 4 })
    const paths = [...html.matchAll(/class="k-rb-line" d="([^"]+)"/g)].map((m) => m[1]!)
    const lastX = (d: string) => Number(/([\d.]+),[\d.]+$/.exec(d)![1])
    expect(lastX(paths[0]!)).toBeCloseTo(1000)
    expect(lastX(paths[1]!)).toBeCloseTo(1000 / 3)
  })
  it('给 onFocusChange 是 listbox，焦点行 aria-selected、activedescendant 指它；没给是 list', () => {
    const html = render([row({ id: 'a' }), row({ id: 'b' })], { focusedId: 'b', onFocusChange: () => {} })
    expect(html).toContain('role="listbox"')
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1)
    expect(html).toMatch(/aria-activedescendant="[^"]*-row-b"/)
    expect(render([row()])).toContain('role="list"')
  })
  it('给 height 只画视口里的行（一万行）', () => {
    const rows = Array.from({ length: 10_000 }, (_, i) => row({ id: `r${i}` }))
    const html = render(rows, { height: 336 })
    const drawn = html.match(/data-slot="runner-row"/g)!.length
    expect(drawn).toBeLessThan(20)
    expect(html).toContain(`height:${10_000 * RUNNER_ROW_HEIGHT}px`)
    expect(html).toContain('aria-setsize="10000"')
  })
  it('旁注上标：list 里是链接，listbox 里是纯上标、行挂 aria-describedby', () => {
    const note = { id: 'n1', mark: '1' }
    expect(render([row({ note })])).toContain('href="#n1"')
    const box = render([row({ note })], { onFocusChange: () => {} })
    expect(box).not.toContain('href="#n1"')
    expect(box).toContain('aria-describedby="n1"')
  })
})
