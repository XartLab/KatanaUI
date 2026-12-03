// SPDX-License-Identifier: MIT
// 例子：29 个图案 × 7 种布局，按分类和布局筛；点一个在 Playground 里打开。
import {
  DOT_LAYOUTS,
  DOT_LOOK_NAMES,
  DOT_LOOKS,
  type DotLayout,
  type DotLookName,
  type DotPatternCategory,
} from '../../src/index.ts'
import { DemoField } from '../demo-field.tsx'
import { EXAMPLES, KIND_NAME } from '../examples.ts'
import { Chips, href } from '../ui.tsx'

type Kind = DotPatternCategory | 'all'
const KINDS = ['all', ...Object.keys(KIND_NAME)] as Kind[]

export function Examples({
  kind,
  layout,
  look,
}: {
  kind: Kind
  layout: DotLayout | 'all'
  look: DotLookName | 'none'
}) {
  const go = (next: { kind?: Kind; layout?: DotLayout | 'all'; look?: DotLookName | 'none' }) => {
    const q: Record<string, string> = {}
    const k = next.kind ?? kind
    const l = next.layout ?? layout
    if (k !== 'all') q.kind = k
    if (l !== 'all') q.layout = l
    const lk = next.look ?? look
    if (lk !== 'none') q.look = lk
    location.hash = href('/examples', q)
  }
  const list = EXAMPLES.filter((e) => (kind === 'all' || e.kind === kind) && (layout === 'all' || e.layout === layout))
  return (
    <div className="dz-page">
      <section className="dz-hero" style={{ paddingBottom: 16 }}>
        <h1>例子</h1>
        <p>每个图案在七种布局上各一个，共 {EXAMPLES.length} 个。点开在 Playground 里调，再复制代码或预设 JSON。</p>
      </section>
      <Chips
        items={KINDS}
        value={kind}
        onChange={(k) => go({ kind: k })}
        label="分类"
        names={{ all: '全部', ...KIND_NAME }}
      />
      <div style={{ height: 8 }} />
      <Chips
        items={['all', ...DOT_LAYOUTS] as (DotLayout | 'all')[]}
        value={layout}
        onChange={(l) => go({ layout: l })}
        label="布局"
        names={{ all: '全部布局' }}
      />
      <div style={{ height: 8 }} />
      <Chips
        items={['none', ...DOT_LOOK_NAMES] as (DotLookName | 'none')[]}
        value={look}
        onChange={(lk) => go({ look: lk })}
        label="外观"
        names={{ none: '默认外观', ...Object.fromEntries(DOT_LOOK_NAMES.map((l) => [l, DOT_LOOKS[l].title])) }}
      />
      <p style={{ color: 'var(--k-content-tertiary-foreground)', fontSize: 12.5 }}>{list.length} 个</p>
      <div className="dz-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))' }}>
        {list.map((e) => (
          <a
            key={e.id}
            className="dz-card"
            href={href('/playground', { example: e.id })}
            style={{ gridTemplateRows: '130px auto' }}
          >
            <div className="dz-card-stage">
              <DemoField
                look={look === 'none' ? undefined : look}
                pattern={e.pattern}
                layout={e.layout}
                cols={e.cols}
                rows={e.rows}
                text={e.text}
                label={e.id}
              />
            </div>
            <div className="dz-card-meta">
              <strong>{e.id}</strong>
              <small>
                {KIND_NAME[e.kind]} · {e.cols}×{e.rows}
              </small>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
