// SPDX-License-Identifier: MIT
// 标注轨道（#283 判据 4）：同一时刻 5 个事件合并显示「5」；4 条轨显示 3 条加「+1」；规则与模式页「图上事件标记」一致。
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { AnnotationTrack } from './annotation-track.tsx'
import {
  categoryColor,
  countText,
  dominantCategory,
  layoutAnnotations,
  worstTone,
  type AnnotationEvent,
} from './annotation-track-model.ts'

const DOMAIN = [0, 1000] as const
const at = (key: string, time: number, track = 'a', extra: Partial<AnnotationEvent> = {}): AnnotationEvent => ({
  key,
  time,
  track,
  label: key,
  ...extra,
})

describe('layoutAnnotations', () => {
  it('同一轨里同一时刻的事件合并成一个圆点，个数是事件数', () => {
    const events = [1, 2, 3, 4, 5].map((n) => at(`e${n}`, 500))
    const { shown } = layoutAnnotations(events, DOMAIN)
    expect(shown).toHaveLength(1)
    const [dot] = shown[0]!.items
    expect(dot).toMatchObject({ type: 'dot', at: 0.5 })
    expect(dot!.type === 'dot' && dot!.keys).toEqual(['e1', 'e2', 'e3', 'e4', 'e5'])
  })

  it('不同轨的同一时刻不合并；不同时刻不合并（差 1 毫秒也是两个点）', () => {
    const { shown } = layoutAnnotations([at('x', 100, 'a'), at('y', 100, 'b'), at('z', 101, 'b')], DOMAIN)
    expect(shown.map((lane) => lane.items.length)).toEqual([1, 2])
  })

  it('时段是胶囊，起止按 domain 的比例；超出 domain 的部分裁掉，整个在外面的不画', () => {
    const { shown } = layoutAnnotations(
      [at('in', 200, 'a', { end: 400 }), at('clip', -500, 'a', { end: 100 }), at('gone', 2000, 'a', { end: 3000 })],
      DOMAIN,
    )
    const caps = shown[0]!.items.filter((item) => item.type === 'capsule')
    expect(caps.map((c) => c.type === 'capsule' && [c.key, c.from, c.to])).toEqual([
      ['clip', 0, 0.1],
      ['in', 0.2, 0.4],
    ])
  })

  it('end 不晚于 time 的当时刻画；落在 domain 外面的时刻不画', () => {
    const { shown } = layoutAnnotations([at('a', 300, 'a', { end: 300 }), at('b', -1), at('c', 1001)], DOMAIN)
    expect(shown[0]!.items).toHaveLength(1)
    expect(shown[0]!.items[0]!.type).toBe('dot')
  })

  it('最多显示 3 条轨，多的折叠；展开显示全部', () => {
    const events = ['t1', 't2', 't3', 't4'].map((track, i) => at(`e${i}`, 100 * (i + 1), track))
    const folded = layoutAnnotations(events, DOMAIN)
    expect(folded.shown.map((lane) => lane.key)).toEqual(['t1', 't2', 't3'])
    expect(folded.hidden.map((lane) => lane.key)).toEqual(['t4'])
    expect(layoutAnnotations(events, DOMAIN, { expanded: true }).shown).toHaveLength(4)
    expect(layoutAnnotations(events.slice(0, 3), DOMAIN).hidden).toHaveLength(0)
  })

  it('tracks 定次序与名字；事件里 tracks 没有的键接在后面，不丢；没有可见事件的轨不占行', () => {
    const { shown } = layoutAnnotations([at('a', 1, 'b'), at('b', 2, 'z'), at('c', 3, 'a')], DOMAIN, {
      tracks: [
        { key: 'a', label: 'A 轨' },
        { key: 'b', label: 'B 轨' },
        { key: 'empty', label: '空' },
      ],
    })
    expect(shown.map((lane) => [lane.key, lane.label])).toEqual([
      ['a', 'A 轨'],
      ['b', 'B 轨'],
      ['z', 'z'],
    ])
  })

  it('合并的圆点取最重的状态；个数超过 99 写「99+」', () => {
    expect(worstTone(['neutral', 'warn', 'ok'])).toBe('warn')
    expect(worstTone(['danger', 'warn'])).toBe('danger')
    expect(worstTone([])).toBe('neutral')
    expect(countText(5)).toBe('5')
    expect(countText(99)).toBe('99')
    expect(countText(100)).toBe('99+')
  })

  it('domain 退化（起止同一时刻）时不出 NaN，放中间', () => {
    const { shown } = layoutAnnotations([at('a', 5)], [5, 5])
    expect(shown[0]!.items[0]).toMatchObject({ at: 0.5 })
  })
})

describe('AnnotationTrack 的画法', () => {
  const tracks = ['t1', 't2', 't3', 't4'].map((key) => ({ key, label: `轨 ${key}` }))
  const base = { domain: DOMAIN, label: '事件', tracks }

  it('同一时刻 5 个事件：一个圆点，里面写 5', () => {
    const html = renderToStaticMarkup(
      <AnnotationTrack {...base} events={[1, 2, 3, 4, 5].map((n) => at(`e${n}`, 500, 't1'))} />,
    )
    expect(html.match(/k-ann-dot/g)).toHaveLength(1)
    expect(html).toContain('data-count="5"')
    expect(html).toMatch(/data-count="5"[^>]*>5</)
  })

  it('4 条轨：显示 3 行，加一个「+1」按钮（aria-expanded=false）', () => {
    const html = renderToStaticMarkup(
      <AnnotationTrack {...base} events={tracks.map((t, i) => at(`e${i}`, 100 * (i + 1), t.key))} />,
    )
    expect(html.match(/data-slot="annotation-lane"/g)).toHaveLength(3)
    expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*>\+1<\/button>/)
    expect(html).not.toContain('轨 t4</span>')
    // 折叠的轨名放在按钮的提示里
    expect(html).toContain('title="轨 t4"')
  })

  it('3 条轨及以下没有「+N」；全部没有可见事件时什么都不画', () => {
    const three = renderToStaticMarkup(
      <AnnotationTrack {...base} events={tracks.slice(0, 3).map((t, i) => at(`e${i}`, 100, t.key))} />,
    )
    expect(three).not.toContain('annotation-more')
    expect(renderToStaticMarkup(<AnnotationTrack {...base} events={[]} />)).toBe('')
  })

  it('+N 与收起钮的字由调用方传', () => {
    const html = renderToStaticMarkup(
      <AnnotationTrack
        {...base}
        moreLabel={(n) => `另 ${n} 条`}
        events={tracks.map((t, i) => at(`e${i}`, 100, t.key))}
      />,
    )
    expect(html).toContain('另 1 条')
  })

  it('单个事件是圆点（不写个数）；时段是胶囊（里面写文字）；给了 onSelect 才有按钮', () => {
    const events = [at('d', 100, 't1', { label: '部署' }), at('c', 200, 't1', { end: 600, label: '维护窗口' })]
    const plain = renderToStaticMarkup(<AnnotationTrack {...base} events={events} />)
    expect(plain).toContain('annotation-capsule')
    expect(plain).toContain('>维护窗口<')
    expect(plain).not.toContain('data-count')
    expect(plain).not.toContain('k-ann-hit')
    expect(renderToStaticMarkup(<AnnotationTrack {...base} events={events} onSelect={() => {}} />)).toContain(
      'k-ann-hit',
    )
  })
})

describe('分类色（#288，同「图上事件标记」）', () => {
  it('序号 i 取 --series-{i+1}，第 7 类起与负数、小数取 --series-other', () => {
    expect(categoryColor(0)).toBe('var(--series-1)')
    expect(categoryColor(6)).toBe('var(--series-7)')
    expect(categoryColor(7)).toBe('var(--series-other)')
    expect(categoryColor(-1)).toBe('var(--series-other)')
    expect(categoryColor(1.5)).toBe('var(--series-other)')
  })

  it('合并取条数最多的那类，并列取序号小的；没有分类是 undefined', () => {
    expect(dominantCategory([2, 1, 2, 1, 3])).toBe(1)
    expect(dominantCategory([3, 3, 0])).toBe(3)
    expect(dominantCategory([undefined, undefined])).toBeUndefined()
  })

  it('同一时刻不止一类的圆点 mixed（细环）；只有一类不 mixed；分类写进 data-category 与 --k-ann-cat', () => {
    const events = [
      at('a', 500, 't', { category: 0 }),
      at('b', 500, 't', { category: 2 }),
      at('c', 500, 't', { category: 2 }),
      at('d', 700, 't', { category: 1 }),
    ]
    const [first, second] = layoutAnnotations(events, DOMAIN).shown[0]!.items
    expect(first).toMatchObject({ type: 'dot', category: 2, mixed: true })
    expect(second).toMatchObject({ type: 'dot', category: 1 })
    expect(second).not.toHaveProperty('mixed')
    const html = renderToStaticMarkup(<AnnotationTrack events={events} domain={DOMAIN} label="轨道" />)
    expect(html).toContain('data-category="2"')
    expect(html).toContain('data-mixed=""')
    expect(html).toContain('--k-ann-cat:var(--series-3)')
  })
})

describe('annotation-track.css 与模式页「图上事件标记」一致', () => {
  const css = readFileSync(new URL('../../../theme/annotation-track.css', import.meta.url), 'utf8')
  it('行高 18px、不画底色、圆里的字 9px；只读 --k-* 与语义 token', () => {
    expect(css).toContain('--k-ann-row: 18px')
    expect(css).toMatch(/\.k-ann-lane \{[^}]*height: var\(--k-ann-row\)/)
    expect(css).not.toMatch(/\.k-ann(-lane|-plot)? \{[^}]*background/)
    expect(css).toContain('600 9px')
    expect(css).not.toMatch(/var\(--(bg|ink|signal|alpha-white)-/)
  })
})
