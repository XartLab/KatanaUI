// SPDX-License-Identifier: MIT
// Playground：左边预览（背景可换、点数尺寸时间），右边控件（图案、布局、点形、颜色、动效），下面代码（React / 预设 JSON / 安装）。
// 设定都存在链接里：改一项就换地址栏，复制链接就能分享；导入接受预设 JSON。
import { useEffect, useRef, useState } from 'react'
import {
  buildLattice,
  DOT_LAYOUTS,
  DOT_LOOK_NAMES,
  DOT_LOOKS,
  DOT_MORPHS,
  DOT_PATTERN_CATEGORY,
  DOT_PATTERN_NAMES,
  DOT_PITCH,
  DOT_SHAPES,
  DOT_SIZE,
  DOT_TONE_COLOR,
  fromPresetJson,
  toPresetJson,
  type DotLayout,
  type DotLookName,
  type DotMorph,
  type DotPattern,
  type DotShape,
  type DotTone,
} from '../../src/index.ts'
import { DemoField } from '../demo-field.tsx'
import { isDataPattern } from '../demo-data.ts'
import { findExample, KIND_NAME, LAYOUT_SIZE } from '../examples.ts'
import { Chips, Code } from '../ui.tsx'

type ColorMode = 'tone' | 'single' | 'palette' | 'look'
type State = {
  morph: DotMorph
  look: DotLookName | 'none'
  pattern: DotPattern
  layout: DotLayout
  shape: DotShape
  cols: number
  rows: number
  pitch: number
  size: number
  mode: ColorMode
  tone: DotTone
  color: string
  palette: [string, string, string]
  ghost: number
  glow: number
  render: 'alpha' | 'size'
  speed: number
  seed: number
  text: string
  value: number
  useValue: boolean
  interactive: boolean
}

const DEFAULT: State = {
  morph: 'wave',
  look: 'none',
  pattern: 'metaballs',
  layout: 'circle',
  shape: 'square',
  cols: 11,
  rows: 11,
  pitch: DOT_PITCH,
  size: DOT_SIZE,
  mode: 'tone',
  tone: 'accent',
  color: '#ffd36b',
  palette: ['#4a8ff0', '#5fae8c', '#d6a548'],
  ghost: 0.12,
  glow: 0,
  render: 'alpha',
  speed: 1,
  seed: 1,
  text: 'KATANA',
  value: 0.6,
  useValue: false,
  interactive: false,
}

const NUM_KEYS = ['cols', 'rows', 'pitch', 'size', 'ghost', 'glow', 'speed', 'seed', 'value'] as const

/** 选一个外观：把它的点形、点边、熄灭、辉光、亮度映射写进设定；带颜色的外观切到「外观色」。 */
function lookState(look: DotLookName, pitch: number): Partial<State> {
  const spec = DOT_LOOKS[look]
  return {
    look,
    shape: spec.shape,
    size: Math.max(1, Math.round(pitch * spec.fill)),
    ghost: spec.ghost,
    glow: spec.glow,
    render: 'render' in spec ? spec.render : 'alpha',
    mode: 'color' in spec || 'palette' in spec ? 'look' : 'tone',
  }
}

/** 从链接读设定：先套 example，再套各项。认不出的项忽略。 */
function fromQuery(query: URLSearchParams): State {
  const state: State = { ...DEFAULT, palette: [...DEFAULT.palette] }
  const example = findExample(query.get('example'))
  if (example)
    Object.assign(state, {
      pattern: example.pattern,
      layout: example.layout,
      cols: example.cols,
      rows: example.rows,
      text: example.text ?? state.text,
    })
  const pick = <T extends string>(key: string, names: readonly T[]) => {
    const v = query.get(key)
    return v && names.includes(v as T) ? (v as T) : undefined
  }
  state.pattern = pick('pattern', DOT_PATTERN_NAMES) ?? state.pattern
  state.layout = pick('layout', DOT_LAYOUTS) ?? state.layout
  state.shape = pick('shape', DOT_SHAPES) ?? state.shape
  const look = pick('look', DOT_LOOK_NAMES)
  if (look) Object.assign(state, lookState(look, state.pitch))
  state.mode = pick('mode', ['tone', 'single', 'palette', 'look'] as const) ?? state.mode
  state.tone = pick('tone', Object.keys(DOT_TONE_COLOR) as DotTone[]) ?? state.tone
  state.render = pick('render', ['alpha', 'size'] as const) ?? state.render
  state.morph = pick('morph', DOT_MORPHS) ?? state.morph
  for (const key of NUM_KEYS) {
    const v = Number(query.get(key))
    if (query.has(key) && Number.isFinite(v)) (state[key] as number) = v
  }
  state.color = query.get('color') ?? state.color
  const palette = query.get('palette')?.split(',')
  if (palette?.length === 3) state.palette = palette as State['palette']
  state.text = query.get('text') ?? state.text
  state.interactive = query.get('interactive') === '1'
  state.useValue = query.get('useValue') === '1' || (query.has('value') && query.get('useValue') !== '0')
  return state
}

/** 写回链接：只写跟默认不同的项，链接短。 */
function toQuery(state: State): string {
  const q = new URLSearchParams()
  for (const [key, value] of Object.entries(state)) {
    const def = DEFAULT[key as keyof State]
    if (key === 'palette') {
      if ((value as string[]).join(',') !== DEFAULT.palette.join(',')) q.set('palette', (value as string[]).join(','))
    } else if (key === 'useValue' || key === 'interactive') {
      if (value) q.set(key, '1')
    } else if (value !== def) q.set(key, String(value))
  }
  return q.toString()
}

function componentName(pattern: string) {
  return pattern.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase())
}

function reactCode(s: State): string {
  const spec = s.look === 'none' ? undefined : DOT_LOOKS[s.look]
  const props: string[] = []
  if (spec) props.push(`look="${s.look}"`)
  props.push(`pattern="${s.pattern}"`, `layout="${s.layout}"`)
  if (s.shape !== (spec?.shape ?? 'square')) props.push(`shape="${s.shape}"`)
  props.push(`cols={${s.cols}}`, `rows={${s.rows}}`)
  if (s.pitch !== DOT_PITCH) props.push(`pitch={${s.pitch}}`)
  if (s.size !== (spec ? Math.max(1, Math.round(s.pitch * spec.fill)) : DOT_SIZE)) props.push(`size={${s.size}}`)
  if (s.mode === 'tone' && (s.tone !== 'accent' || (spec && 'color' in spec))) props.push(`tone="${s.tone}"`)
  if (s.mode === 'single') props.push(`color="${s.color}"`)
  if (s.mode === 'palette') props.push(`palette={${JSON.stringify(s.palette)}}`)
  if (s.ghost !== (spec?.ghost ?? 0.12)) props.push(`ghost={${s.ghost}}`)
  if (s.glow !== (spec?.glow ?? 0)) props.push(`glow={${s.glow}}`)
  if (s.render !== ((spec && 'render' in spec ? spec.render : undefined) ?? 'alpha')) props.push(`render="${s.render}"`)
  if (s.speed !== 1) props.push(`speed={${s.speed}}`)
  if (s.seed !== 1) props.push(`seed={${s.seed}}`)
  if (s.pattern === 'text') props.push(`text=${JSON.stringify(s.text)}`)
  if (s.useValue) props.push(`value={${s.value}}`)
  if (s.interactive) props.push('interactive')
  if (s.morph !== 'wave') props.push(`morph="${s.morph}"`)
  if (s.pattern === 'wall') props.push('items={items} // 每格 { status, flash? }')
  else if (isDataPattern(s.pattern)) props.push(`data={data} // ${s.pattern === 'matrix' ? '二维数组' : '数字序列'}`)
  props.push(`label="${s.pattern}"`)
  return `import { DotField } from '@katana-ui/dots/react'

export function ${componentName(s.pattern)}() {
  return (
    <DotField
${props.map((p) => `      ${p}`).join('\n')}
    />
  )
}`
}

function presetJson(s: State): string {
  return toPresetJson({
    look: s.look === 'none' ? undefined : s.look,
    pattern: s.pattern,
    layout: s.layout,
    shape: s.shape,
    cols: s.cols,
    rows: s.rows,
    pitch: s.pitch !== DOT_PITCH ? s.pitch : undefined,
    size: s.size !== DOT_SIZE ? s.size : undefined,
    tone: s.mode === 'tone' && (s.tone !== 'accent' || s.look !== 'none') ? s.tone : undefined,
    color: s.mode === 'single' ? s.color : undefined,
    palette: s.mode === 'palette' ? s.palette : undefined,
    ghost: s.ghost !== 0.12 ? s.ghost : undefined,
    glow: s.glow || undefined,
    render: s.render !== 'alpha' ? s.render : undefined,
    speed: s.speed !== 1 ? s.speed : undefined,
    seed: s.seed !== 1 ? s.seed : undefined,
    text: s.pattern === 'text' ? s.text : undefined,
  })
}

function Range({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (n: number) => void
}) {
  return (
    <label className="dz-field">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <output>{value}</output>
    </label>
  )
}

export function Playground({ query }: { query: URLSearchParams }) {
  const [state, setState] = useState<State>(() => fromQuery(query))
  const [tab, setTab] = useState<'react' | 'json' | 'install'>('react')
  const [bg, setBg] = useState<'page' | 'dark' | 'light'>('page')
  const [zoom, setZoom] = useState<'auto' | '1' | '2' | '3'>('auto')
  const [copied, setCopied] = useState(false)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const set = (patch: Partial<State>) => setState((s) => ({ ...s, ...patch }))

  // 设定写进链接（replaceState，不堆历史）。
  useEffect(() => {
    const search = toQuery(state)
    history.replaceState(null, '', `#/playground${search ? `?${search}` : ''}`)
  }, [state])

  const lattice = buildLattice(state.layout, state.cols, state.rows, state.pitch)
  // 预览放大：按倍数加大点距与点边重画（不用 CSS 缩放，那样会糊）；代码里写的仍是原始点距。
  const scale =
    zoom === 'auto'
      ? Math.max(1, Math.min(4, Math.floor(Math.min(560 / lattice.width, 300 / lattice.height))))
      : Number(zoom)
  const progressLike = state.pattern === 'fill' || state.pattern === 'progress'

  return (
    <div className="dz-page" style={{ maxWidth: 1320 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <h1 style={{ margin: 0, fontSize: 22, marginRight: 'auto' }}>Playground</h1>
        <button
          type="button"
          className="dz-btn"
          onClick={() => {
            setImportError('')
            setImportText(presetJson(state))
            dialog.current?.showModal()
          }}
        >
          导入 JSON
        </button>
        <button
          type="button"
          className="dz-btn"
          onClick={() => {
            void navigator.clipboard?.writeText(location.href)
            setCopied(true)
            setTimeout(() => setCopied(false), 1200)
          }}
        >
          {copied ? '链接已复制' : '复制分享链接'}
        </button>
        <button
          type="button"
          className="dz-btn"
          onClick={() => setState({ ...DEFAULT, palette: [...DEFAULT.palette] })}
        >
          重置
        </button>
      </div>

      <div className="dz-play">
        <div style={{ display: 'grid', gap: 16, minWidth: 0 }}>
          <div className="dz-panel">
            <div className="dz-panel-head">
              <strong style={{ color: 'var(--k-content-primary-foreground)' }}>{state.pattern}</strong>
              <span>
                {state.cols} × {state.rows} · {state.layout} · {KIND_NAME[DOT_PATTERN_CATEGORY[state.pattern]]}
              </span>
              <span style={{ marginLeft: 'auto' }} />
              <Chips
                items={['auto', '1', '2', '3'] as const}
                value={zoom}
                onChange={setZoom}
                label="预览放大"
                names={{ auto: `适配 ×${scale}`, '1': '×1', '2': '×2', '3': '×3' }}
              />
              <Chips
                items={['page', 'dark', 'light'] as const}
                value={bg}
                onChange={setBg}
                label="背景"
                names={{ page: '页面', dark: '深', light: '浅' }}
              />
            </div>
            <div className="dz-stage" data-bg={bg}>
              <DemoField
                interactive={state.interactive}
                morph={state.morph}
                pattern={state.pattern}
                layout={state.layout}
                shape={state.shape}
                cols={state.cols}
                rows={state.rows}
                pitch={state.pitch * scale}
                size={state.size * scale}
                look={state.look === 'none' ? undefined : state.look}
                tone={state.mode === 'tone' ? state.tone : undefined}
                color={state.mode === 'single' ? state.color : undefined}
                palette={state.mode === 'palette' ? state.palette : undefined}
                ghost={state.ghost}
                glow={state.glow}
                render={state.render}
                speed={state.speed}
                seed={state.seed}
                text={state.text}
                value={state.useValue ? state.value : undefined}
                label={state.pattern}
              />
            </div>
            <div className="dz-stats">
              <span>canvas · {lattice.cells.length} 个点</span>
              <span>
                {Math.round(lattice.width)} × {Math.round(lattice.height)} px · 点距 {state.pitch} · 点边 {state.size}
              </span>
              <span>速度 ×{state.speed}</span>
            </div>
          </div>

          <div className="dz-panel">
            <div className="dz-tabs" role="tablist" aria-label="输出">
              {(
                [
                  ['react', 'React'],
                  ['json', '预设 JSON'],
                  ['install', '安装'],
                ] as const
              ).map(([id, name]) => (
                <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
                  {name}
                </button>
              ))}
            </div>
            <div style={{ padding: '0 10px 4px' }}>
              {tab === 'react' ? <Code file={`${state.pattern}.tsx`}>{reactCode(state)}</Code> : null}
              {tab === 'json' ? <Code file={`${state.pattern}.json`}>{presetJson(state)}</Code> : null}
              {tab === 'install' ? (
                <Code>{`pnpm add "git+https://github.com/XartLab/KatanaUI.git#vX.Y.Z&path:packages/dots"\n# 用 @katana-ui/react 的项目不用另装：import { DotField } from '@katana-ui/react'`}</Code>
              ) : null}
            </div>
          </div>
        </div>

        <div className="dz-panel dz-controls">
          <div className="dz-group">
            <h3>外观 · {DOT_LOOK_NAMES.length}</h3>
            <Chips
              items={['none', ...DOT_LOOK_NAMES] as (DotLookName | 'none')[]}
              value={state.look}
              onChange={(look) =>
                set(
                  look === 'none'
                    ? { look, shape: 'square', size: DOT_SIZE, ghost: 0.12, glow: 0, render: 'alpha', mode: 'tone' }
                    : lookState(look, state.pitch),
                )
              }
              label="外观"
              names={{ none: '默认', ...Object.fromEntries(DOT_LOOK_NAMES.map((l) => [l, DOT_LOOKS[l].title])) }}
            />
          </div>
          <div className="dz-group">
            <h3>图案 · {DOT_PATTERN_NAMES.length}</h3>
            <Chips
              items={DOT_PATTERN_NAMES}
              value={state.pattern}
              onChange={(pattern) => set({ pattern })}
              label="图案"
            />
          </div>
          <div className="dz-group">
            <h3>布局</h3>
            <Chips
              items={DOT_LAYOUTS}
              value={state.layout}
              onChange={(layout) => {
                const [cols, rows] = state.pattern === 'text' ? [state.cols, state.rows] : LAYOUT_SIZE[layout]
                set({ layout, cols, rows })
              }}
              label="布局"
            />
            <Range label="列" value={state.cols} min={1} max={80} step={1} onChange={(cols) => set({ cols })} />
            <Range label="行" value={state.rows} min={1} max={40} step={1} onChange={(rows) => set({ rows })} />
            <Range
              label="点距"
              value={state.pitch}
              min={3}
              max={20}
              step={1}
              onChange={(pitch) => set({ pitch, size: Math.min(state.size, pitch) })}
            />
          </div>
          <div className="dz-group">
            <h3>点</h3>
            <Chips items={DOT_SHAPES} value={state.shape} onChange={(shape) => set({ shape })} label="点形" />
            <Range
              label="点边"
              value={state.size}
              min={1}
              max={state.pitch}
              step={1}
              onChange={(size) => set({ size })}
            />
            <Range
              label="熄灭"
              value={state.ghost}
              min={0}
              max={0.6}
              step={0.02}
              onChange={(ghost) => set({ ghost })}
            />
            <Range label="辉光" value={state.glow} min={0} max={1} step={0.05} onChange={(glow) => set({ glow })} />
            <Chips
              items={['alpha', 'size'] as const}
              value={state.render}
              onChange={(render) => set({ render })}
              label="亮度映射"
              names={{ alpha: '亮度→透明度', size: '亮度→大小' }}
            />
          </div>
          <div className="dz-group">
            <h3>颜色</h3>
            <Chips
              items={
                (state.look !== 'none' && ('color' in DOT_LOOKS[state.look] || 'palette' in DOT_LOOKS[state.look])
                  ? ['look', 'tone', 'single', 'palette']
                  : ['tone', 'single', 'palette']) as ColorMode[]
              }
              value={state.mode}
              onChange={(mode) => set({ mode })}
              label="颜色方式"
              names={{ look: '外观色', tone: '语义色', single: '单色', palette: '调色板' }}
            />
            {state.mode === 'tone' ? (
              <Chips
                items={Object.keys(DOT_TONE_COLOR) as DotTone[]}
                value={state.tone}
                onChange={(tone) => set({ tone })}
                label="语义色"
              />
            ) : null}
            {state.mode === 'single' ? (
              <label className="dz-field">
                <span>颜色</span>
                <input type="color" value={state.color} onChange={(e) => set({ color: e.target.value })} />
                <output>{state.color}</output>
              </label>
            ) : null}
            {state.mode === 'palette'
              ? state.palette.map((c, i) => (
                  <label key={i} className="dz-field">
                    <span>{['暗', '中', '亮'][i]}</span>
                    <input
                      type="color"
                      value={c}
                      onChange={(e) => {
                        const palette = [...state.palette] as State['palette']
                        palette[i] = e.target.value
                        set({ palette })
                      }}
                    />
                    <output>{c}</output>
                  </label>
                ))
              : null}
          </div>
          <div className="dz-group">
            <h3>动效</h3>
            <Chips items={DOT_MORPHS} value={state.morph} onChange={(morph) => set({ morph })} label="换场方式" />
            <Range label="速度" value={state.speed} min={0} max={3} step={0.1} onChange={(speed) => set({ speed })} />
            <label className="dz-field">
              <span>指针波纹</span>
              <input
                type="checkbox"
                checked={state.interactive}
                onChange={(e) => set({ interactive: e.target.checked })}
                style={{ justifySelf: 'start' }}
              />
              <output>{state.interactive ? '开' : '关'}</output>
            </label>
            <Range label="种子" value={state.seed} min={1} max={99} step={1} onChange={(seed) => set({ seed })} />
            {progressLike ? (
              <>
                <label className="dz-field">
                  <span>定进度</span>
                  <input
                    type="checkbox"
                    checked={state.useValue}
                    onChange={(e) => set({ useValue: e.target.checked })}
                    style={{ justifySelf: 'start' }}
                  />
                  <output>{state.useValue ? '是' : '循环'}</output>
                </label>
                {state.useValue ? (
                  <Range
                    label="进度"
                    value={state.value}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(value) => set({ value })}
                  />
                ) : null}
              </>
            ) : null}
            {state.pattern === 'text' ? (
              <label className="dz-field">
                <span>文字</span>
                <input type="text" value={state.text} onChange={(e) => set({ text: e.target.value })} />
                <output>{state.text.length}</output>
              </label>
            ) : null}
          </div>
          <p style={{ margin: 0, padding: '10px 12px', fontSize: 12, color: 'var(--k-content-tertiary-foreground)' }}>
            设定存在链接里。
          </p>
        </div>
      </div>

      <dialog ref={dialog} className="dz-dialog" aria-label="导入预设 JSON">
        <div className="dz-panel-head">导入预设 JSON</div>
        <textarea
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          aria-label="预设 JSON"
          spellCheck={false}
        />
        {importError ? <p className="dz-error">{importError}</p> : null}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', padding: 10 }}>
          <button type="button" className="dz-btn" onClick={() => dialog.current?.close()}>
            取消
          </button>
          <button
            type="button"
            className="dz-btn"
            data-primary
            onClick={() => {
              try {
                const p = fromPresetJson(importText)
                setState((s) => ({
                  ...s,
                  pattern: p.pattern,
                  layout: p.layout,
                  shape: p.shape,
                  cols: p.cols,
                  rows: p.rows,
                  pitch: p.pitch ?? DOT_PITCH,
                  size: p.size ?? DOT_SIZE,
                  mode: p.palette ? 'palette' : p.color ? 'single' : 'tone',
                  tone: p.tone ?? 'accent',
                  color: p.color ?? s.color,
                  palette: p.palette?.length === 3 ? (p.palette as State['palette']) : s.palette,
                  ghost: p.ghost ?? 0.12,
                  glow: p.glow ?? 0,
                  render: p.render ?? 'alpha',
                  speed: p.speed ?? 1,
                  seed: p.seed ?? 1,
                  text: p.text ?? s.text,
                }))
                dialog.current?.close()
              } catch (error) {
                setImportError((error as Error).message)
              }
            }}
          >
            导入
          </button>
        </div>
      </dialog>
    </div>
  )
}
