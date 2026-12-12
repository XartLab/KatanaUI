// SPDX-License-Identifier: MIT
// 文档：目录照 Dots Engine 的组织（开始 / 引擎 / 给 Agent / 参考），内容按本包写。每页一条一句，写数值和做法。
import { useEffect, useState, type ReactNode } from 'react'
import {
  activeFieldCount,
  definePattern,
  DOT_FIELD_PRESET_NAMES,
  DOT_FIELD_PRESETS,
  DOT_AGENT_STATES,
  DOT_AGENT_STATUSES,
  DOT_LAYOUTS,
  DOT_MORPHS,
  DOT_LOOK_NAMES,
  DOT_LOOKS,
  DOT_PATTERN_CATEGORY,
  DOT_PATTERN_NAMES,
  DOT_SHAPES,
  DOT_TONE_COLOR,
  toPresetJson,
  type DotFieldPreset,
  type DotAgentStatus,
  type DotLayout,
  type DotMorph,
  type DotLookName,
  type DotPattern,
  type DotPatternCategory,
} from '../../src/index.ts'
import {
  DotAgent,
  DotCountdown,
  DotField,
  DotIdenticon,
  DotNumber,
  useDotSequence,
  type DotAgentStep,
  type DotStep,
} from '../../src/react.tsx'
import { DemoField } from '../demo-field.tsx'
import { demoInput, useDemoStep } from '../demo-data.ts'
import { KIND_NAME, LAYOUT_SIZE } from '../examples.ts'
import { imageToGrid, type ImageToGridOptions } from '../../src/index.ts'
import { RECIPES } from '../recipes.tsx'
import { Chips, Code, Demo, Fig, href } from '../ui.tsx'

type DocPage = { slug: string; group: string; title: string; render: () => ReactNode }

const INSTALL = `pnpm add "git+https://github.com/XartLab/KatanaUI.git#vX.Y.Z&path:packages/dots"`

const FIRST = `import { DotField } from '@katana-ui/dots/react'

export function ExchangeStatus() {
  return <DotField preset="connecting" label="连接交易所" />
}`

const PRESET_NAME: Record<DotFieldPreset, string> = {
  loading: '加载',
  idle: '待命',
  connecting: '连交易所',
  syncing: '同步数据',
  thinking: 'Agent 在想',
  streaming: '行情在流',
  typing: '在输入',
  live: '实时心跳',
  progress: '进度条',
  'progress-ring': '进度环',
  done: '完成',
  error: '出错',
  departures: '站牌',
  life: '生命游戏',
}

function PatternCatalog() {
  const [layout, setLayout] = useState<DotLayout>('circle')
  const [kind, setKind] = useState<DotPatternCategory | 'all'>('all')
  const kinds = ['all', ...new Set(Object.values(DOT_PATTERN_CATEGORY))] as (DotPatternCategory | 'all')[]
  const [cols, rows] = LAYOUT_SIZE[layout]
  return (
    <>
      <Chips items={DOT_LAYOUTS} value={layout} onChange={setLayout} label="布局" />
      <div style={{ height: 8 }} />
      <Chips items={kinds} value={kind} onChange={setKind} label="分类" names={{ all: '全部', ...KIND_NAME }} />
      <Demo>
        {DOT_PATTERN_NAMES.filter((p) => kind === 'all' || DOT_PATTERN_CATEGORY[p] === kind).map((pattern) => (
          <a
            key={pattern}
            href={href('/playground', { example: `${pattern}-${layout}` })}
            style={{ textDecoration: 'none' }}
          >
            <Fig caption={pattern}>
              <DemoField
                pattern={pattern}
                layout={layout}
                cols={pattern === 'text' ? 23 : cols}
                rows={pattern === 'text' ? 9 : rows}
                text={pattern === 'text' ? 'OK' : undefined}
                label={`图案 ${pattern}`}
              />
            </Fig>
          </a>
        ))}
      </Demo>
    </>
  )
}

function LayoutMatrix() {
  const [pattern, setPattern] = useState<DotPattern>('orbit')
  return (
    <>
      <Chips
        items={['orbit', 'snake', 'fill', 'ripple', 'plasma'] as DotPattern[]}
        value={pattern}
        onChange={setPattern}
        label="图案"
      />
      <Demo>
        {DOT_LAYOUTS.map((layout) => (
          <Fig key={layout} caption={layout}>
            <DotField
              pattern={pattern}
              layout={layout}
              cols={LAYOUT_SIZE[layout][0]}
              rows={LAYOUT_SIZE[layout][1]}
              label={layout}
            />
          </Fig>
        ))}
      </Demo>
      <Demo>
        {DOT_SHAPES.map((shape) => (
          <Fig key={shape} caption={shape}>
            <DotField
              pattern={pattern}
              layout="circle"
              shape={shape}
              cols={9}
              rows={9}
              pitch={9}
              size={6}
              label={shape}
            />
          </Fig>
        ))}
      </Demo>
    </>
  )
}

function MorphDemo() {
  const [morph, setMorph] = useState<DotMorph>('wave')
  const [index, setIndex] = useState(0)
  const [active, setActive] = useState(true)
  const steps: DotPattern[] = ['spinner', 'metaballs', 'radar', 'check']
  return (
    <>
      <Chips items={DOT_MORPHS} value={morph} onChange={setMorph} label="换场方式" />
      <Demo>
        <DotField
          look="led-amber"
          morph={morph}
          active={active}
          pattern={steps[index]}
          layout="circle"
          cols={13}
          rows={13}
          label={steps[index]}
        />
        <DotField
          morph={morph}
          active={active}
          pattern={steps[index]}
          layout="square"
          cols={17}
          rows={11}
          label={steps[index]}
        />
        <button type="button" className="dz-btn" onClick={() => setIndex((i) => (i + 1) % steps.length)}>
          换成 {steps[(index + 1) % steps.length]}
        </button>
        <button type="button" className="dz-btn" onClick={() => setActive((a) => !a)}>
          {active ? '退场（active=false）' : '回来'}
        </button>
      </Demo>
    </>
  )
}

const STATES = ['connecting', 'syncing', 'done', 'error'] as const
function StateMachineDemo() {
  const [state, setState] = useState<(typeof STATES)[number]>('connecting')
  return (
    <Demo>
      <DotField preset={state} layout="rounded" cols={11} rows={11} label={PRESET_NAME[state]} />
      <Chips items={STATES} value={state} onChange={setState} label="状态" names={PRESET_NAME} />
    </Demo>
  )
}

const pulseRing = definePattern({
  still: 0.4,
  at: (cell, t) => {
    const ring = Math.abs(cell.r - ((t * 0.8) % 1.3))
    return ring < 0.12 ? 1 - ring / 0.12 : 0
  },
})
const PULSE_RING_CODE = `import { definePattern } from '@katana-ui/dots'
import { DotField } from '@katana-ui/dots/react'

// 定义在组件外：每次渲染新建一个对象，会被当成换了图案。
const pulseRing = definePattern({
  still: 0.4, // 减少动态时停在第 0.4 秒
  at: (cell, t) => {
    const ring = Math.abs(cell.r - ((t * 0.8) % 1.3))
    return ring < 0.12 ? 1 - ring / 0.12 : 0
  },
})

export const Ring = () => <DotField pattern={pulseRing} layout="circle" cols={13} rows={13} label="扩散" />`

function PerfDemo() {
  const [count, setCount] = useState(24)
  const [loops, setLoops] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setLoops(activeFieldCount()), 500)
    return () => clearInterval(id)
  }, [])
  return (
    <>
      <Chips
        items={['12', '24', '60', '120'] as const}
        value={String(count) as '24'}
        onChange={(n) => setCount(Number(n))}
        label="个数"
      />
      <p style={{ fontSize: 12.5 }}>挂在共用时钟上的点阵场：{loops} 个，requestAnimationFrame 循环：1 个。</p>
      <Demo>
        {Array.from({ length: count }, (_, i) => (
          <DotField
            key={i}
            pattern={DOT_PATTERN_NAMES[i % (DOT_PATTERN_NAMES.length - 1)]}
            layout="circle"
            cols={7}
            rows={7}
            pitch={5}
            size={3}
            seed={i + 1}
            label={`第 ${i + 1} 个`}
          />
        ))}
      </Demo>
    </>
  )
}

function DataDemo() {
  const d = demoInput(useDemoStep())
  return (
    <Demo>
      <Fig caption="bars · 每日盈亏（有正有负）">
        <DotField pattern="bars" layout="bar" cols={40} rows={13} data={d.pnl} label="每日盈亏" />
      </Fig>
      <Fig caption="line · 价格">
        <DotField pattern="line" layout="bar" cols={40} rows={13} data={d.prices} tone="neutral" label="价格走势" />
      </Fig>
      <Fig caption="matrix · 相关性 [-1, 1]">
        <DotField
          pattern="matrix"
          layout="square"
          cols={16}
          rows={16}
          data={d.corr}
          range={[-1, 1]}
          label="相关性矩阵"
        />
      </Fig>
    </Demo>
  )
}

function WallDemo() {
  const d = demoInput(useDemoStep())
  return (
    <Demo>
      <Fig caption="128 路：正常 / 信息 / 告警 / 出错 / 空闲">
        <DotField
          pattern="wall"
          layout="square"
          cols={16}
          rows={8}
          pitch={10}
          size={7}
          items={d.items}
          label="连接与 bot 状态墙"
        />
      </Fig>
      <Fig caption="同一份数据，圆点 + 蜂窝">
        <DotField
          pattern="wall"
          layout="hex"
          shape="round"
          cols={13}
          rows={11}
          pitch={10}
          size={7}
          items={d.items}
          label="状态墙"
        />
      </Fig>
    </Demo>
  )
}

const SEQUENCE: readonly DotStep[] = [
  { preset: 'connecting', duration: 1800, label: '连接交易所' },
  { preset: 'syncing', duration: 2200, label: '同步历史' },
  { preset: 'streaming', duration: 2000, label: '行情接入' },
  { preset: 'done', duration: 1600, label: '就绪' },
]
function SequenceDemo() {
  const { step, index } = useDotSequence(SEQUENCE)
  return (
    <Demo>
      <DotField {...step} layout="rounded" cols={11} rows={11} label={step.label ?? ''} />
      <span style={{ fontSize: 13 }}>
        {index + 1} / {SEQUENCE.length} · {step.label}
      </span>
    </Demo>
  )
}

/** 演示用的图：本站自己画的一个几何标记（不是任何品牌的标志）。 */
const SAMPLE_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx="40%" cy="35%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#222"/></radialGradient></defs><circle cx="32" cy="32" r="28" fill="url(#g)"/><path d="M20 18v28M20 32l16-14M24 30l14 16" stroke="#000" stroke-width="5" fill="none" stroke-linecap="square"/></svg>',
)}`

function ImageDemo() {
  const [src, setSrc] = useState(SAMPLE_SVG)
  const [grids, setGrids] = useState<Record<string, number[][]>>({})
  useEffect(() => {
    const img = new Image()
    img.src = src
    let alive = true
    void img.decode().then(() => {
      if (!alive) return
      const modes: NonNullable<ImageToGridOptions['dither']>[] = ['none', 'threshold', 'bayer', 'floyd']
      setGrids(Object.fromEntries(modes.map((mode) => [mode, imageToGrid(img, 32, 32, { dither: mode })])))
    })
    return () => {
      alive = false
    }
  }, [src])
  return (
    <>
      <Demo>
        {Object.entries(grids).map(([mode, grid]) => (
          <Fig key={mode} caption={`dither=${mode}`}>
            <DotField
              pattern="matrix"
              layout="square"
              cols={32}
              rows={32}
              pitch={5}
              size={4}
              data={grid}
              range={[0, 1]}
              label={mode}
            />
          </Fig>
        ))}
      </Demo>
      <label className="dz-btn" style={{ width: 'fit-content' }}>
        换成自己的图
        <input
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) setSrc(URL.createObjectURL(file))
          }}
        />
      </label>
    </>
  )
}

const LOOK_SUBJECTS = ['text', 'heartbeat', 'metaballs', 'bars', 'wall'] as const
function LookGallery() {
  const [subject, setSubject] = useState<(typeof LOOK_SUBJECTS)[number]>('text')
  const names = { text: '读数 88:88', heartbeat: '心跳', metaballs: 'Agent 在想', bars: '盈亏柱', wall: '状态墙' }
  const size =
    subject === 'text' ? ([29, 9] as const) : subject === 'metaballs' ? ([11, 11] as const) : ([24, 9] as const)
  return (
    <>
      <Chips items={LOOK_SUBJECTS} value={subject} onChange={setSubject} label="内容" names={names} />
      <Demo>
        {DOT_LOOK_NAMES.map((look: DotLookName) => (
          <Fig key={look} caption={`${look} · ${DOT_LOOKS[look].title}`}>
            <DemoField
              look={look}
              pattern={subject}
              layout={subject === 'metaballs' ? 'circle' : 'bar'}
              cols={size[0]}
              rows={size[1]}
              text={subject === 'text' ? '88:88' : undefined}
              label={`${DOT_LOOKS[look].title}：${names[subject]}`}
            />
          </Fig>
        ))}
      </Demo>
    </>
  )
}

const AGENT_LABEL: Record<DotAgentStatus, string> = {
  idle: '待命',
  listening: '在听',
  thinking: '在想',
  planning: '在规划',
  searching: '在搜索',
  reading: '在读',
  running: '在跑工具',
  writing: '在写',
  awaiting: '等你确认',
  queued: '排队中',
  retrying: '重试中',
  done: '完成',
  error: '出错了',
  cancelled: '已取消',
}

/** 一次任务的演示：规划 → 搜索 → 读 → 想 → 跑回测 → 写 → 等确认 → 完成。 */
const RUN: readonly { status: DotAgentStatus; detail: string; ms: number }[] = [
  { status: 'planning', detail: '拆成 5 步', ms: 1800 },
  { status: 'searching', detail: '资金费率历史 · OKX', ms: 1800 },
  { status: 'reading', detail: 'funding_2024.parquet', ms: 1600 },
  { status: 'thinking', detail: '比较三种入场条件', ms: 2400 },
  { status: 'running', detail: '回测 crypto_tsmom · 2,190 根 K 线', ms: 2200 },
  { status: 'writing', detail: '结论与参数', ms: 1800 },
  { status: 'awaiting', detail: '要用这组参数开纸面交易吗？', ms: 2600 },
  { status: 'done', detail: '已开纸面交易', ms: 2200 },
]
export function AgentRunDemo() {
  const { index } = useDotSequence(RUN.map((r) => ({ duration: r.ms })))
  const step = RUN[index]
  const plan: DotAgentStep[] = [0, 1, 2, 3, 4].map((i) => {
    const at = Math.min(4, Math.max(0, index - 1))
    return index === 0 ? 'pending' : i < at || step.status === 'done' ? 'done' : i === at ? 'active' : 'pending'
  })
  return (
    <DotAgent
      variant="card"
      status={step.status}
      label={AGENT_LABEL[step.status]}
      detail={step.detail}
      elapsed={`${(RUN.slice(0, index).reduce((s, r) => s + r.ms, 0) / 1000).toFixed(1)}s`}
      steps={plan}
      style={{ width: 360 }}
    />
  )
}

export function AgentBoardDemo() {
  const agents: readonly [string, DotAgentStatus, string][] = [
    ['研究员', 'thinking', '假说 #12：资金费率反转'],
    ['回测', 'running', 'sleeve B · 第 3/8 组'],
    ['盯盘', 'listening', 'BTC / ETH / SOL'],
    ['风控', 'awaiting', '仓位超限，要减仓吗？'],
    ['数据', 'queued', '等 OKX 限流'],
    ['执行', 'error', '下单被拒：余额不足'],
  ]
  return (
    <div
      style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10, width: '100%' }}
    >
      {agents.map(([name, status, detail], i) => (
        <DotAgent
          key={name}
          variant="card"
          status={status}
          label={`${name} · ${AGENT_LABEL[status]}`}
          detail={detail}
          seed={i + 1}
        />
      ))}
    </div>
  )
}

/** 演示用的价格：每 0.7 秒随机走一步（编的）。 */
export function useDemoPrice(start = 97420.5, ms = 700) {
  const step = useDemoStep(ms)
  let p = start
  for (let i = 0; i < step; i++) p += (((i * 7919) % 97) - 48) * 0.9
  return p
}
const money = (n: number, digits = 1) =>
  n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export function TickerDemo() {
  const btc = useDemoPrice()
  const eth = useDemoPrice(3412.18, 1100)
  const chg = ((btc - 97420.5) / 97420.5) * 100
  return (
    <Demo>
      <Fig caption="BTC-USDT · 默认">
        <DotNumber value={money(btc)} width={9} />
      </Fig>
      <Fig caption="涨跌幅 · signature">
        <DotNumber value={`${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%`} width={7} tone="accent" />
      </Fig>
      <Fig caption="ETH · led-amber">
        <DotNumber value={money(eth, 2)} width={8} look="led-amber" pitch={5} />
      </Fig>
      <Fig caption="ETH · vfd">
        <DotNumber value={money(eth, 2)} width={8} look="vfd" pitch={5} />
      </Fig>
    </Demo>
  )
}

const BOTS = [
  'crypto_tsmom',
  'funding_arb',
  'okx-grid-btc',
  'a-share-scan',
  'news-sentiment',
  'risk-guard',
  'exec-router',
  'backfill-1m',
]
export function IdenticonDemo() {
  return (
    <Demo>
      {BOTS.map((id) => (
        <Fig key={id} caption={id}>
          <DotIdenticon id={id} size={28} />
        </Fig>
      ))}
      <Fig caption="7×7 · led-green">
        <DotIdenticon id="crypto_tsmom" size={40} cells={7} look="led-green" />
      </Fig>
    </Demo>
  )
}

/** 一年的日盈亏（编的）：364 天，有正有负。 */
const YEAR = Array.from({ length: 364 }, (_, i) => Math.round(Math.sin(i / 9) * 120 + (((i * 7919) % 211) - 100)))
export function CalendarDemo() {
  return (
    <Demo>
      <Fig caption="52 周 × 7 天 · 每日盈亏">
        <DotField
          pattern="calendar"
          layout="square"
          cols={52}
          rows={7}
          pitch={9}
          size={7}
          data={YEAR}
          label="一年的日盈亏"
        />
      </Fig>
    </Demo>
  )
}

/** 下一个 UTC 0 / 8 / 16 点（资金费结算）。 */
const nextFunding = () => {
  const now = Date.now()
  const period = 8 * 3600_000
  return Math.ceil(now / period) * period
}
const nextMinute = () => Math.ceil(Date.now() / 60_000) * 60_000
export function CountdownDemo() {
  const [funding] = useState(nextFunding)
  const [minute, setMinute] = useState(nextMinute)
  useEffect(() => {
    const id = setInterval(() => setMinute(nextMinute()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <Demo>
      <Fig caption="资金费结算（8 小时一次）">
        <DotCountdown until={funding} total={8 * 3600_000} caption="资金费" label="资金费结算" />
      </Fig>
      <Fig caption="1 分钟 K 线收线">
        <DotCountdown until={minute} total={60_000} caption="收线" warnAt={0.2} label="1 分钟 K 线收线" />
      </Fig>
      <Fig caption="nixie">
        <DotCountdown until={minute} total={60_000} caption="收线" look="nixie" label="收线" />
      </Fig>
    </Demo>
  )
}

const PROPS: readonly (readonly [string, string, string, string])[] = [
  ['label', 'string', '—（必填）', '读屏名。'],
  ['preset', 'DotFieldPreset', 'loading', '预设；显式属性盖掉预设里的同名项。'],
  ['pattern', 'DotPattern | PatternDef', '预设的', '内置图案名，或 definePattern 写的图案。'],
  ['layout', 'DotLayout', '预设的', 'square / rounded / circle / ring / capsule / bar / hex。'],
  ['shape', 'DotShape', '预设的', 'square / round / diamond / plus / cross / ring / tick / dash。'],
  ['cols / rows', 'number', '预设的', '列数、行数。'],
  ['pitch', 'number', '6', '点距（CSS 像素）。'],
  ['height', 'number', '—', '按高度摆放：点距 = 高度 ÷ 行数；当图标用（按钮、胶囊、列表行）。给了就不看 pitch。'],
  ['size', 'number', '4', '点边（CSS 像素）。'],
  ['value', 'number', '—', '进度 0 到 1；给了就是 progressbar。'],
  ['level', 'number', '—', '电平 0 到 1（equalizer、pulse）。'],
  ['text', 'string', '—', 'text 图案的文字；5×7 字形，放不下就滚。'],
  ['speed', 'number', '1', '速度倍率。'],
  ['tone', 'DotTone', '预设的或 accent', 'neutral / accent / info / ok / warn / danger。'],
  ['color', 'string', '—', '任意 CSS 颜色或 var(token)；盖过 tone。'],
  ['palette', 'string[]', '—', '两个以上颜色，按亮度从低到高取。'],
  [
    'look',
    'DotLookName',
    '—（即 signature）',
    '外观：signature / led-red / led-amber / led-green / vfd / nixie / lcd / e-ink / crt / neon / stadium / blueprint / halftone / mosaic / braille。',
  ],
  ['ghost', 'number', '0.12', '不亮的点的不透明度；0 不画。'],
  ['glow', 'number', '0', '亮点的辉光 0 到 1。'],
  ['render', "'alpha' | 'size'", 'alpha', '亮度映射到不透明度还是点的大小。'],
  ['data', 'number[] | number[][]', '—', 'bars、line 的序列，matrix 的二维格子。'],
  ['range', '[number, number]', '数据自己的', 'data 的取值范围；有负数就分涨跌两色。'],
  ['items', 'DotStatusItem[]', '—', 'wall 每格的状态 { status, flash? }。'],
  ['colors', 'string[]', '图案自带', '按 hue 取的颜色（涨跌、状态）。'],
  ['interactive', 'boolean', 'false', '指针悬停、按下时起波纹。'],
  ['seed', 'number', '1', '随机图案的种子。'],
  ['paused', 'boolean', 'false', '停在当前一帧。'],
  ['morph', 'DotMorph', 'wave', '换场方式：wave / implode / sweep / dissolve / flow / none。'],
  ['active', 'boolean', 'true', 'false 时退成全暗（退场）；换场走完（约 0.5 秒）再卸载。'],
  ['enter', 'boolean', 'false', '第一次出现时从全暗进场。'],
]

export const DOCS: readonly DocPage[] = [
  {
    slug: 'intro',
    group: '开始',
    title: '介绍',
    render: () => (
      <>
        <p className="dz-lead">
          选一个图案，它按格子画成一盘点：加载、连接、同步、进度、完成 / 出错、站牌文字、模拟，都是同一个引擎。
        </p>
        <h2>装了什么</h2>
        <ul>
          <li>
            <code>@katana-ui/dots</code>：引擎（格子、图案、预设、JSON）、原生 canvas 控制器 <code>createDotField</code>
            、共用帧时钟。不依赖框架。
          </li>
          <li>
            <code>@katana-ui/dots/react</code>：<code>DotField</code> 组件。
          </li>
          <li>
            <code>@katana-ui/react</code> 转出同样的 <code>DotField</code>，用组件库的项目不用另装。
          </li>
        </ul>
        <h2>第一个</h2>
        <Code file="exchange-status.tsx">{FIRST}</Code>
        <Demo>
          <DotField preset="connecting" label="连接交易所" />
        </Demo>
        <p>
          下一步：<a href={href('/docs/installation')}>安装</a>、<a href={href('/docs/patterns')}>图案</a>、
          <a href={href('/playground')}>Playground</a>。
        </p>
      </>
    ),
  },
  {
    slug: 'installation',
    group: '开始',
    title: '安装',
    render: () => (
      <>
        <p className="dz-lead">还没发 npm；按 git 标签加子目录装（与 KatanaUI 其他包一样）。</p>
        <Code>{INSTALL}</Code>
        <ul>
          <li>
            React 是可选的同伴依赖：只用 <code>createDotField</code> 不需要 React。
          </li>
          <li>
            颜色默认读 <code>@katana-ui/tokens</code> 的 token（<code>var(--accent)</code> 等）；没引 tokens 时传{' '}
            <code>color</code>。
          </li>
          <li>
            同仓库开发读源码：exports 里有 <code>katana-source</code> 条件，跟 logos 包同一套。
          </li>
        </ul>
        <h2>不用 React</h2>
        <Code file="vanilla.ts">{`import { createDotField } from '@katana-ui/dots'

const canvas = document.querySelector('canvas')!
canvas.style.color = 'var(--accent)' // 点的颜色取 canvas 的 color
const field = createDotField(canvas, { pattern: 'radar', layout: 'ring', shape: 'square', cols: 11, rows: 11 })
field.update({ pattern: 'check' }) // 按 morph 换场过去（默认 wave）
field.destroy()`}</Code>
      </>
    ),
  },
  {
    slug: 'engine',
    group: '引擎',
    title: '引擎',
    render: () => (
      <>
        <p className="dz-lead">
          三样东西自由组合：图案（什么时候哪格亮）、布局（格子排成什么形）、点形（每个点画成什么）。常用的组合收成预设。
        </p>
        <ul>
          <li>布局先排出格子，每格带几套坐标：盒内 u / v、保持纵横比的 nx / ny、半径 r、角度 a、路径次序 k。</li>
          <li>
            图案是一个纯函数 <code>at(cell, t) → 0..1</code>；有状态的（生命游戏、文字）另有 <code>tick</code>。
          </li>
          <li>画法：点按设备像素取整，亮度映射到不透明度（默认）或大小；不亮的点留 12% 像熄灭的 LED。</li>
          <li>全页共用一个 requestAnimationFrame；不在视口里的不推进也不画，回来接着走。</li>
        </ul>
        <Demo>
          <Fig caption="pattern=orbit">
            <DotField pattern="orbit" layout="circle" cols={11} rows={11} label="orbit" />
          </Fig>
          <Fig caption="layout=hex">
            <DotField pattern="orbit" layout="hex" cols={11} rows={11} label="hex" />
          </Fig>
          <Fig caption="shape=round">
            <DotField pattern="orbit" layout="hex" shape="round" cols={11} rows={11} label="round" />
          </Fig>
          <Fig caption="render=size">
            <DotField pattern="orbit" layout="hex" shape="round" render="size" cols={11} rows={11} label="size" />
          </Fig>
        </Demo>
      </>
    ),
  },
  {
    slug: 'patterns',
    group: '引擎',
    title: '内置图案',
    render: () => (
      <>
        <p className="dz-lead">
          29 个，按表达的事分组：加载、数据、进度、结果、特效、模拟、文字。点一个在 Playground 里打开。
        </p>
        <PatternCatalog />
        <ul>
          <li>fill 按路径次序 k 填：圆、环按角度（就是进度环），条、胶囊从左到右，其余按行来回。</li>
          <li>fill、progress 不给 value 是循环；给了就停在那个进度。</li>
          <li>check、cross 从生效那一刻画起，画完停住；cross 先左右抖约 0.4 秒。</li>
          <li>text 用 5×7 字形，放得下居中不动，放不下每秒滚 8 格；行数至少 7。</li>
          <li>life 是环面上的生命游戏，每 0.14 秒一代；死光、卡住或满 160 代就换一盘。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'layouts',
    group: '引擎',
    title: '布局与点形',
    render: () => (
      <>
        <p className="dz-lead">7 种布局 × 8 种点形。默认 4px 方点、6px 点距，是 KatanaUI 的点阵签名。</p>
        <LayoutMatrix />
        <table>
          <thead>
            <tr>
              <th>布局</th>
              <th>形状</th>
              <th>路径次序 k</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>square</code>
              </td>
              <td>全部格子</td>
              <td>按行来回</td>
            </tr>
            <tr>
              <td>
                <code>rounded</code>
              </td>
              <td>角上切掉短边约 35%</td>
              <td>按行来回</td>
            </tr>
            <tr>
              <td>
                <code>circle</code>
              </td>
              <td>半径 ≤ 1.08</td>
              <td>角度（正上方起顺时针）</td>
            </tr>
            <tr>
              <td>
                <code>ring</code>
              </td>
              <td>0.56 ≤ 半径 ≤ 1.08</td>
              <td>角度</td>
            </tr>
            <tr>
              <td>
                <code>capsule</code>
              </td>
              <td>两头半圆的跑道</td>
              <td>从左到右</td>
            </tr>
            <tr>
              <td>
                <code>bar</code>
              </td>
              <td>全部格子（用在扁长的盘）</td>
              <td>从左到右</td>
            </tr>
            <tr>
              <td>
                <code>hex</code>
              </td>
              <td>蜂窝排列，奇数行错半格，行距 √3/2</td>
              <td>按行来回</td>
            </tr>
          </tbody>
        </table>
        <p>要大就加列行，不改点边与点距；文档站与 Playground 里调点距只为看清点形。</p>
      </>
    ),
  },
  {
    slug: 'colors',
    group: '引擎',
    title: '颜色',
    render: () => (
      <>
        <p className="dz-lead">
          颜色取根元素的 color：给 tone（语义色）、color（任意颜色），或 palette（按亮度取色）。都跟主题走。
        </p>
        <Demo>
          {(Object.keys(DOT_TONE_COLOR) as (keyof typeof DOT_TONE_COLOR)[]).map((tone) => (
            <Fig key={tone} caption={`tone=${tone}`}>
              <DotField pattern="ripple" layout="circle" cols={9} rows={9} tone={tone} label={tone} />
            </Fig>
          ))}
        </Demo>
        <Demo>
          <Fig caption="palette 三色">
            <DotField
              pattern="plasma"
              layout="hex"
              cols={13}
              rows={13}
              palette={['var(--k-status-info-foreground)', 'var(--accent)', 'var(--k-status-warn-foreground)']}
              label="palette"
            />
          </Fig>
          <Fig caption="glow=0.8">
            <DotField pattern="text" layout="bar" cols={23} rows={9} text="ON" tone="ok" glow={0.8} label="glow" />
          </Fig>
          <Fig caption="ghost=0">
            <DotField pattern="snake" layout="rounded" cols={11} rows={11} ghost={0} label="ghost 0" />
          </Fig>
          <Fig caption="ghost=0.3">
            <DotField pattern="snake" layout="rounded" cols={11} rows={11} ghost={0.3} label="ghost 0.3" />
          </Fig>
        </Demo>
        <table>
          <thead>
            <tr>
              <th>tone</th>
              <th>token</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(DOT_TONE_COLOR).map(([tone, token]) => (
              <tr key={tone}>
                <td>
                  <code>{tone}</code>
                </td>
                <td>
                  <code>{token}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul>
          <li>
            传 <code>var(--token)</code>，别写死颜色值：换主题才跟着换。颜色每 15 帧重读一次，切主题约 0.25 秒内跟上。
          </li>
          <li>状态不能只靠颜色：done 是勾、error 是叉，形状本身就读得出。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'looks',
    group: '引擎',
    title: '外观',
    render: () => (
      <>
        <p className="dz-lead">
          外观把点形、点边占点距的比例、熄灭点、辉光、颜色、底板、扫描线、闪烁打包成一种显示器风格：一行
          look=&quot;vfd&quot; 换掉。共 {DOT_LOOK_NAMES.length} 种。
        </p>
        <LookGallery />
        <Code>{`<DotField look="nixie" pattern="text" layout="bar" cols={29} rows={9} text="14:32" label="时钟" />
<DotField look="led-red" preset="error" tone="ok" label="…" /> // 显式属性盖掉外观：绿色的 LED`}</Code>
        <table>
          <thead>
            <tr>
              <th>look</th>
              <th>名字</th>
              <th>像什么、用在哪</th>
            </tr>
          </thead>
          <tbody>
            {DOT_LOOK_NAMES.map((look) => (
              <tr key={look}>
                <td>
                  <code>{look}</code>
                </td>
                <td>{DOT_LOOKS[look].title}</td>
                <td>{DOT_LOOKS[look].note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul>
          <li>
            工作台里一律用 signature（不写 look
            就是它）：跟主题走、不带底板，不抢数据的注意。其余外观给待机页、晨报、营销页、文档插图。
          </li>
          <li>
            signature、halftone、mosaic、braille 不带颜色，跟 tone / color 走；其余是实物显示器的颜色，写成{' '}
            <code>var(--k-dot-*, 兜底色)</code>，主题想调就定义这些变量。
          </li>
          <li>带底板的外观会给根元素加背景、内边距、圆角；排版时把内边距算进尺寸。</li>
          <li>扫描线和闪烁在静帧（减少动态、截图）时不闪，只剩扫描线。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'motion',
    group: '引擎',
    title: '动效',
    render: () => (
      <>
        <p className="dz-lead">
          时间从图案生效那一刻算起，乘上 speed。换图案、退场、进场都按 morph 换场，约 0.5 秒（gentle
          令牌的时长），不跳。
        </p>
        <MorphDemo />
        <table>
          <thead>
            <tr>
              <th>morph</th>
              <th>次序</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>wave</code>（默认）
              </td>
              <td>从中间一圈圈往外</td>
            </tr>
            <tr>
              <td>
                <code>implode</code>
              </td>
              <td>从边上往中间收</td>
            </tr>
            <tr>
              <td>
                <code>sweep</code>
              </td>
              <td>从左扫到右</td>
            </tr>
            <tr>
              <td>
                <code>dissolve</code>
              </td>
              <td>随机（按 seed，截图稳定）</td>
            </tr>
            <tr>
              <td>
                <code>flow</code>
              </td>
              <td>所有点一起淡过去</td>
            </tr>
            <tr>
              <td>
                <code>none</code>
              </td>
              <td>直接换</td>
            </tr>
          </tbody>
        </table>
        <ul>
          <li>
            每格自己用 120ms 变完，按次序错开在 497ms 里（flow 时每格用满 497ms）：497 是动效令牌 gentle 的时长、120 是
            hover 的时长；单独用本包时插值是 smoothstep，在组件库里时长与缓动直接取令牌（configureDots）。
          </li>
          <li>换布局或列行（格子对不上）、减少动态、停住时直接换。</li>
          <li>
            <code>enter</code>：第一次出现在视口时从全暗换场进来。<code>active={'{false}'}</code>：所有点退成全暗，等
            换场走完（约 0.5 秒）再卸载。
          </li>
        </ul>
        <ul>
          <li>
            <code>speed</code> 是倍率，改了从当前画面接着走，不重来。
          </li>
          <li>
            <code>paused</code> 停在当前一帧；输入（value、text）变了仍会重画。
          </li>
          <li>
            系统开了「减少动态效果」：每个图案停在最能读出意思的那一帧（图案的 <code>still</code>
            ），不交叉淡化，进度照常跟 value 变。
          </li>
          <li>数字、行情、表格这类高频刷新的面不拿它当装饰：它只表达状态。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'states',
    group: '引擎',
    title: '加载态',
    render: () => (
      <>
        <p className="dz-lead">把一个等待过程的各阶段映射到预设上，状态变了就换 preset，引擎负责过渡。</p>
        <StateMachineDemo />
        <Code file="exchange-connect.tsx">{`const PRESET = { connecting: 'connecting', syncing: 'syncing', ready: 'done', failed: 'error' } as const

<DotField preset={PRESET[status]} layout="rounded" cols={11} rows={11} label={statusText} />`}</Code>
        <ul>
          <li>同一个盘（布局、列行不变）只换图案，过渡最顺；换布局会重排格子，直接切。</li>
          <li>label 跟着状态改：读屏靠它知道变了。</li>
          <li>有真实百分比才给 value；不给的 fill 是循环，不要假装有进度。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'scenes',
    group: '引擎',
    title: '自己写图案',
    render: () => (
      <>
        <p className="dz-lead">
          图案就是一个函数：给一格和时间，返回 0 到 1。用 definePattern 包一下，直接传给 pattern。
        </p>
        <Code file="ring.tsx">{PULSE_RING_CODE}</Code>
        <Demo>
          <DotField pattern={pulseRing} layout="circle" cols={13} rows={13} label="扩散" />
          <DotField pattern={pulseRing} layout="hex" shape="round" cols={13} rows={13} tone="info" label="扩散" />
        </Demo>
        <ul>
          <li>
            能用的坐标见 <a href={href('/docs/scene-reference')}>图案参考</a>：u / v、nx / ny、r、a、k、ix / iy。
          </li>
          <li>
            要随机就用 <code>hash01(ix, iy, input.seed)</code>：同种子同画面，截图稳定。
          </li>
          <li>
            要状态（细胞、粒子）就写 <code>tick(t, input, lattice, run)</code>，状态放在 run 里，每个实例一份。
          </li>
          <li>自己写的图案存不进预设 JSON（JSON 只存名字）。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'presets',
    group: '引擎',
    title: '预设',
    render: () => (
      <>
        <p className="dz-lead">14 个，按工作台里真会出现的状态起名，不按长相。显式属性盖掉预设里的同名项。</p>
        <table>
          <thead>
            <tr>
              <th>预设</th>
              <th>样子</th>
              <th>图案 · 布局 · 列行</th>
              <th>语义色</th>
            </tr>
          </thead>
          <tbody>
            {DOT_FIELD_PRESET_NAMES.map((name) => {
              const p = DOT_FIELD_PRESETS[name]
              return (
                <tr key={name}>
                  <td>
                    <code>{name}</code>
                    <br />
                    {PRESET_NAME[name]}
                  </td>
                  <td>
                    <DotField
                      preset={name}
                      value={name.startsWith('progress') ? 0.62 : undefined}
                      text={name === 'departures' ? 'SYNC 14:32' : undefined}
                      label={PRESET_NAME[name]}
                    />
                  </td>
                  <td>
                    <code>{p.pattern}</code> · <code>{p.layout}</code> · {p.cols}×{p.rows}
                  </td>
                  <td>
                    <code>{p.tone}</code>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <h2>存成 JSON</h2>
        <p>设定能写成 JSON 存起来（应用的配置、Playground 的导出），读回时逐项校验，名字不认识或数超范围就报错。</p>
        <Code file="connecting.json">
          {toPresetJson({
            pattern: 'radar',
            layout: 'ring',
            shape: 'square',
            cols: 11,
            rows: 11,
            tone: 'info',
            glow: 0.3,
          })}
        </Code>
        <Code>{`import { fromPresetJson } from '@katana-ui/dots'

const preset = fromPresetJson(saved) // 不合规抛错，消息说哪一项
<DotField {...preset} label="连接交易所" />`}</Code>
      </>
    ),
  },
  {
    slug: 'performance',
    group: '引擎',
    title: '性能',
    render: () => (
      <>
        <p className="dz-lead">一屏放多少个都只有一个动画循环；每帧的活是逐格算亮度加 fillRect。</p>
        <PerfDemo />
        <ul>
          <li>不在视口里的不推进也不画（IntersectionObserver）；标签页切走时浏览器自己停 requestAnimationFrame。</li>
          <li>颜色每 15 帧才读一次 getComputedStyle。</li>
          <li>格子大小与列行成正比：64×9 的站牌是 576 格，一帧不到 0.2 毫秒。</li>
          <li>一屏同时在动的建议不超过五六个：不是因为慢，是因为抢注意。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'troubleshooting',
    group: '引擎',
    title: '排错',
    render: () => (
      <>
        <ul>
          <li>
            <strong>点是黑的或看不见</strong>：没引 tokens.css，var(--accent) 解析不出来。引{' '}
            <code>@katana-ui/tokens/tokens.css</code>，或直接传 color。
          </li>
          <li>
            <strong>图案一直从头开始</strong>：自己写的图案在组件里每次渲染新建了一个对象，被当成换图案。挪到组件外。
          </li>
          <li>
            <strong>文字是空的</strong>：rows 小于 7，或字符不在字形表里（支持 A–Z、0–9 与{' '}
            <code>{' -,:.!?*+%/$#()<>='}</code>）。
          </li>
          <li>
            <strong>缩放页面后发糊</strong>：不会；缓冲跟 devicePixelRatio 重建。如果仍糊，检查外层有没有 transform:
            scale。
          </li>
          <li>
            <strong>截图不稳</strong>：随机图案给固定 seed；用假时钟走固定帧数（KatanaUI 的组件截图就是这样）。
          </li>
          <li>
            <strong>不动</strong>：系统开了减少动态效果，或传了 paused，或不在视口里。
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: 'recipes',
    group: '玩法',
    title: '放进界面里',
    render: () => (
      <>
        <p className="dz-lead">
          点阵最常见的用法不是单独摆着，而是当图标放进胶囊、按钮、列表行和读数里。下面 {RECIPES.length}{' '}
          个是量化工作台、Agent、数据工具里会用到的；按 height 摆放，跟文字一起居中。
        </p>
        {RECIPES.map((recipe) => (
          <section key={recipe.id}>
            <h2>{recipe.title}</h2>
            <Demo>{recipe.render()}</Demo>
            <Code>{recipe.code}</Code>
          </section>
        ))}
        <h2>规矩</h2>
        <ul>
          <li>
            当图标用就给 height（14 左右，跟正文行高一致），点距按高度算；列行取奇数（5、7、9），中间那格落在正中。
          </li>
          <li>按钮里：等待用 scan 或 spinner，完成用 check，失败用 cross；字跟着状态换，aria-busy 跟着等待。</li>
          <li>状态色只给状态：等待用 neutral 或 info，完成 ok，告警 warn，失败 danger；不拿点阵当装饰色块。</li>
          <li>学自 Dots Engine 首页的展示墙；天气、骰子、抽奖、付款、密码强度这类消费场景没做。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'agent',
    group: '玩法',
    title: 'Agent 状态',
    render: () => (
      <>
        <p className="dz-lead">
          DotAgent 把 Agent 一次任务里会经历的 {DOT_AGENT_STATUSES.length} 种状态各给一个图案与语义色：传 status
          就行，同一个盘按 morph 换场。图标、胶囊、卡片三种摆法；文字由你给。
        </p>
        <h2>一次任务</h2>
        <Demo>
          <AgentRunDemo />
        </Demo>
        <Code file="agent-run.tsx">{`import { DotAgent } from '@katana-ui/dots/react'

<DotAgent variant="card" status={run.status} label={statusText} detail={run.detail}
  elapsed={formatElapsed(run.startedAt)} steps={run.plan.map((s) => s.state)} />`}</Code>
        <h2>{DOT_AGENT_STATUSES.length} 种状态</h2>
        <Demo>
          {DOT_AGENT_STATUSES.map((status) => (
            <DotAgent key={status} status={status} label={AGENT_LABEL[status]} detail={status} />
          ))}
        </Demo>
        <table>
          <thead>
            <tr>
              <th>status</th>
              <th>图案</th>
              <th>颜色</th>
              <th>什么时候用</th>
            </tr>
          </thead>
          <tbody>
            {DOT_AGENT_STATUSES.map((status) => {
              const spec = DOT_AGENT_STATES[status]
              return (
                <tr key={status}>
                  <td>
                    <code>{status}</code>
                  </td>
                  <td>
                    <DotAgent variant="icon" status={status} label={AGENT_LABEL[status]} /> <code>{spec.pattern}</code>
                  </td>
                  <td>
                    <code>{spec.tone}</code>
                  </td>
                  <td>{spec.note}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <h2>多个 Agent</h2>
        <AgentBoardDemo />
        <Code>{`agents.map((a, i) => <DotAgent key={a.id} variant="card" status={a.status} label={a.name} detail={a.detail} seed={i + 1} />)`}</Code>
        <h2>规矩</h2>
        <ul>
          <li>
            状态跟 Agent 真实在做的事走，不要为了好看停在 thinking：工具调用分开报 searching / reading /
            running，输出时报 writing。
          </li>
          <li>
            awaiting（等确认）和 error 是要人注意的两个：胶囊和卡片的描边换成状态色，文字也换色；其余状态描边不变。
          </li>
          <li>每个 Agent 给不同的 seed：thinking 的火花走法就不同，一排 Agent 一起在想时不会整齐划一。</li>
          <li>steps 是计划里每一步（done / active / pending / failed），卡片底下一排点，正在做的那步是信息色。</li>
          <li>
            前六个状态跟 KatanaUI 的 MatrixOrb、AiPromptInput 同名（streaming 在这里叫
            writing）；要表达语音电平与六态的大球用 MatrixOrb，要列表、卡片里的小状态用 DotAgent。
          </li>
        </ul>
      </>
    ),
  },
  {
    slug: 'readouts',
    group: '玩法',
    title: '读数与身份',
    render: () => (
      <>
        <p className="dz-lead">
          点阵补上「读数」和「身份」两类：会跳的数字、按 id 生成的身份图标、一年的日历热力、倒计时环。
        </p>
        <h2>点阵数字 DotNumber</h2>
        <TickerDemo />
        <Code>{`<DotNumber value={formatPrice(last)} width={9} />   // 只有变了的那几位先乱码一下，再按涨跌色亮 0.6 秒`}</Code>
        <ul>
          <li>靠右对齐；width 定成最长的字数，数字变长变短时格子不跳。</li>
          <li>
            涨跌按新旧两个值里的数比（去掉逗号与符号）；变了的那几位先乱码约 0.18 秒（解码），再按涨跌色亮 0.6 秒，回到
            tone。
          </li>
          <li>格式化（千分位、小数位、正负号）由调用方做，组件只管画。</li>
        </ul>
        <h2>身份图标 DotIdenticon</h2>
        <IdenticonDemo />
        <Code>{`<DotIdenticon id={bot.id} size={20} />`}</Code>
        <ul>
          <li>
            按 id 哈希出一个左右对称的图形，颜色在 accent / info / ok / warn 里按 id 挑；同一个 id 永远同一个样子。
          </li>
          <li>给 bot、策略、账户、数据源当头像：状态墙、日志、列表里一眼认出是谁。思路跟 GitHub 的默认头像一样。</li>
        </ul>
        <h2>日历热力 pattern=&quot;calendar&quot;</h2>
        <CalendarDemo />
        <Code>{`<DotField pattern="calendar" cols={52} rows={7} pitch={9} size={7} data={dailyPnl} label="一年的日盈亏" />`}</Code>
        <ul>
          <li>
            一列一周、一行一天，data 按天从旧到新；有正有负按涨跌两色，深浅按大小，最浅也有
            15%（有数据的天跟没数据的天分得开）。
          </li>
          <li>复盘、晨报里一眼看出连胜连亏、哪几周回撤。</li>
        </ul>
        <h2>倒计时环 DotCountdown</h2>
        <CountdownDemo />
        <Code>{`<DotCountdown until={nextFundingAt} total={8 * 3600_000} caption="资金费" label="资金费结算" />`}</Code>
        <ul>
          <li>外圈按剩余比例亮着，最后一成（warnAt）变告警色，到点打勾。</li>
          <li>资金费结算、K 线收线、开盘 / 收盘、限流冷却都能用；时间写成 h:mm:ss 或 mm:ss，等宽数字不抖。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'data',
    group: '玩法',
    title: '直接喂数据',
    render: () => (
      <>
        <p className="dz-lead">
          bars、line 接一串数，matrix 接一个二维格子。有负数就按正负分两种颜色（默认涨跌色），数据变了下一帧就变。
        </p>
        <DataDemo />
        <Code file="pnl.tsx">{`<DotField pattern="bars" layout="bar" cols={40} rows={13} data={dailyPnl} label="每日盈亏" />
<DotField pattern="line" layout="bar" cols={40} rows={13} data={closes} tone="neutral" label="价格" />
<DotField pattern="matrix" cols={16} rows={16} data={correlation} range={[-1, 1]} label="相关性" />`}</Code>
        <ul>
          <li>
            序列比列数长就按桶取平均，短就拉伸。没给 range 时：bars 按数据的最小、最大并把 0 包进去（要有零轴），line
            只看数据自己的高低。
          </li>
          <li>
            有正有负：零轴画一行淡点，正的用 colors[0]（默认 --k-tone-up-foreground），负的用
            colors[1]（--k-tone-down-foreground）。全是正数就用组件的主色。
          </li>
          <li>line 相邻两列之间竖着连上，陡的地方不断线；线和零轴之间铺一层 16% 的淡面。</li>
          <li>适合角标、卡片、晨报这种「一眼看趋势」的地方；要读数的图用图表，不用它。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'wall',
    group: '玩法',
    title: '状态墙',
    render: () => (
      <>
        <p className="dz-lead">
          一格一路：交易所连接、bot、数据源。正常常亮、告警慢呼吸、出错 2 Hz 闪、空闲暗；flash
          加一就闪一下（成交、重连）。
        </p>
        <WallDemo />
        <Code file="fleet.tsx">{`const items = bots.map((bot) => ({ status: bot.health, flash: bot.fills })) // fills 每成交一笔加一

<DotField pattern="wall" cols={16} rows={8} pitch={10} size={7} items={items} label={\`\${bots.length} 个 bot\`} />`}</Code>
        <table>
          <thead>
            <tr>
              <th>status</th>
              <th>亮法</th>
              <th>颜色</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>ok</code>
              </td>
              <td>常亮 60%</td>
              <td>
                <code>--k-status-ok-foreground</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>info</code>
              </td>
              <td>常亮 60%</td>
              <td>
                <code>--k-status-info-foreground</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>warn</code>
              </td>
              <td>慢呼吸 55%–100%</td>
              <td>
                <code>--k-status-warn-foreground</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>danger</code>
              </td>
              <td>2 Hz 闪</td>
              <td>
                <code>--k-status-danger-foreground</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>idle</code>
              </td>
              <td>25%</td>
              <td>
                <code>--k-content-tertiary-foreground</code>
              </td>
            </tr>
            <tr>
              <td>
                <code>off</code>
              </td>
              <td>只剩熄灭的点</td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
        <ul>
          <li>items 按留下的格子从左到右、从上到下对应；圆、环、蜂窝这类布局也一样。</li>
          <li>闪一下是 0.5 秒从满亮退回原来的亮度；同一格连着闪会重新开始。</li>
          <li>读屏读不到每一格：label 里写汇总（几路正常、几路出错），细节放在旁边的列表里。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'interactive',
    group: '玩法',
    title: '指针交互',
    render: () => (
      <>
        <p className="dz-lead">
          interactive 打开后，指针划过起弱波纹，按下起强波纹；叠在任何图案上面。把指针移到下面这块上试试。
        </p>
        <Demo>
          <DotField
            pattern="sparkle"
            layout="square"
            cols={48}
            rows={16}
            interactive
            ghost={0.14}
            tone="info"
            label="可交互的点阵"
          />
        </Demo>
        <ul>
          <li>波纹每秒扩 18 个点距，0.9 秒消失；划过时最多每 0.25 秒起一个。</li>
          <li>减少动态时不起波纹。只是装饰：别拿它当按钮的唯一反馈。</li>
          <li>适合待机页、登录页、空状态这种停留时间长、没有数据要读的地方。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'sequence',
    group: '玩法',
    title: '编排',
    render: () => (
      <>
        <p className="dz-lead">
          useDotSequence 把几个状态排成时间线，按 duration 自动往下走；同一个盘只换图案，过渡按 morph 换场。
        </p>
        <SequenceDemo />
        <Code file="boot.tsx">{`import { DotField, useDotSequence } from '@katana-ui/dots/react'

const STEPS = [
  { preset: 'connecting', duration: 1800, label: '连接交易所' },
  { preset: 'syncing', duration: 2200, label: '同步历史' },
  { preset: 'done', duration: 1600, label: '就绪' },
] as const

const { step } = useDotSequence(STEPS, { loop: false })
<DotField {...step} layout="rounded" cols={11} rows={11} label={step.label} />`}</Code>
        <ul>
          <li>演示、待机页、引导用它；真实流程按真实状态换 preset，不要用定时器假装进度。</li>
          <li>loop 默认开；playing=false 停在当前一步。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'image',
    group: '玩法',
    title: '图片转点阵',
    render: () => (
      <>
        <p className="dz-lead">
          imageToGrid 把图缩到列×行取亮度（或不透明度），可选抖动成 0/1，喂给 matrix。logo、头像、桌宠都能这样变成点阵。
        </p>
        <ImageDemo />
        <Code file="logo.tsx">{`import { imageToGrid } from '@katana-ui/dots'

await img.decode()
const grid = imageToGrid(img, 32, 32, { dither: 'floyd', channel: 'alpha' }) // 透明底的 logo 用 alpha
<DotField pattern="matrix" cols={32} rows={32} data={grid} range={[0, 1]} label="KATANA" />`}</Code>
        <ul>
          <li>
            dither：none 保留灰度（亮度映射成点的透明度），threshold 按阈值二值，bayer 是 4×4
            有序抖动（规则网点），floyd 是 Floyd–Steinberg 误差扩散（细节多）。
          </li>
          <li>白底黑字的图加 invert。跨域图片要服务器允许 CORS，否则读不到像素。</li>
          <li>不依赖浏览器的部分也导出了：pixelsToGray、ditherGrid，在 Node 或 Worker 里预先算好存起来。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'ai-agents',
    group: '给 Agent',
    title: '在 Agent 里用',
    render: () => (
      <>
        <p className="dz-lead">把下面这段交给 Claude Code、Codex 等，它就知道怎么装、怎么挑预设。</p>
        <Code>{`在项目里加上 @katana-ui/dots 的点阵动效：
1. 装：${INSTALL}（用 @katana-ui/react 的项目已经有 DotField，跳过这步）
2. 先读 node_modules/@katana-ui/dots/skills/dots/SKILL.md
3. 按状态挑预设：连交易所 connecting、同步 syncing、Agent 在想 thinking、行情在流 streaming、实时 live、有百分比 progress + value、完成 done、出错 error
4. label 必填；颜色用 tone 或 var(token)，不写死`}</Code>
      </>
    ),
  },
  {
    slug: 'agent-skill',
    group: '给 Agent',
    title: 'Agent 技能',
    render: () => (
      <>
        <p className="dz-lead">
          技能跟着包走：<code>packages/dots/skills/dots/SKILL.md</code>，装了包就有。文档站也放了一份。
        </p>
        <p>
          <a href="./.well-known/agent-skills/dots/SKILL.md">.well-known/agent-skills/dots/SKILL.md</a>
        </p>
        <ul>
          <li>写了：什么时候用哪个预设、哪些地方别用、怎么自己写图案、怎么存 JSON、怎么截图稳定。</li>
          <li>改了预设或图案，同一个 PR 里改技能。</li>
        </ul>
      </>
    ),
  },
  {
    slug: 'markdown',
    group: '给 Agent',
    title: 'llms.txt',
    render: () => (
      <>
        <p className="dz-lead">
          <a href="./llms.txt">llms.txt</a>{' '}
          是给模型读的一页纸：包是什么、怎么装、预设和图案的名字、属性表、文档各页的链接。
        </p>
      </>
    ),
  },
  {
    slug: 'api',
    group: '参考',
    title: 'DotField 属性',
    render: () => (
      <>
        <table>
          <thead>
            <tr>
              <th>属性</th>
              <th>类型</th>
              <th>默认</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            {PROPS.map(([name, type, def, note]) => (
              <tr key={name}>
                <td>
                  <code>{name}</code>
                </td>
                <td>
                  <code>{type}</code>
                </td>
                <td>{def}</td>
                <td>{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>无障碍</h2>
        <ul>
          <li>没有 value：根是 role=status，读屏名取 label。</li>
          <li>有 value：role=progressbar，aria-valuenow 0 到 100。</li>
          <li>canvas 对读屏隐藏；状态变了要播报，把 label 跟着改。</li>
        </ul>
        <h2>createDotField(canvas, options)</h2>
        <p>
          options 与上表相同（没有 label、preset、tone、color；颜色取 canvas 的 color）。返回 <code>update(next)</code>
          、<code>destroy()</code>、<code>lattice</code>、<code>time</code>。
        </p>
        <h2>其他导出</h2>
        <p>
          <code>buildLattice</code>、<code>sampleField</code>、<code>paintLattice</code>、<code>definePattern</code>、
          <code>toPresetJson</code> / <code>fromPresetJson</code>、<code>textToGrid</code>、<code>hash01</code>、
          <code>subscribeFrame</code>，以及名字表 <code>DOT_PATTERN_NAMES</code>、<code>DOT_LAYOUTS</code>、
          <code>DOT_SHAPES</code>、<code>DOT_FIELD_PRESETS</code>。
        </p>
      </>
    ),
  },
  {
    slug: 'scene-reference',
    group: '参考',
    title: '图案参考',
    render: () => (
      <>
        <h2>PatternDef</h2>
        <table>
          <thead>
            <tr>
              <th>字段</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>at(cell, t, input, lattice, run)</code>
              </td>
              <td>这一格在 t 秒（从生效起算、乘过速度）有多亮，0 到 1。</td>
            </tr>
            <tr>
              <td>
                <code>tick?(t, input, lattice, run)</code>
              </td>
              <td>每帧在逐格取值前调一次，有状态的图案在这里推进。</td>
            </tr>
            <tr>
              <td>
                <code>still</code>
              </td>
              <td>减少动态与截图停在第几秒。</td>
            </tr>
          </tbody>
        </table>
        <h2>DotCell</h2>
        <table>
          <thead>
            <tr>
              <th>字段</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>ix, iy</code>
              </td>
              <td>列号、行号。</td>
            </tr>
            <tr>
              <td>
                <code>x, y</code>
              </td>
              <td>中心位置（CSS 像素）。</td>
            </tr>
            <tr>
              <td>
                <code>u, v</code>
              </td>
              <td>盒内坐标：左上 (0, 0)，右下 (1, 1)。</td>
            </tr>
            <tr>
              <td>
                <code>nx, ny</code>
              </td>
              <td>保持纵横比：中心 0，短边的边缘 ±1。</td>
            </tr>
            <tr>
              <td>
                <code>r</code>
              </td>
              <td>到中心的距离（nx、ny 的单位）。</td>
            </tr>
            <tr>
              <td>
                <code>a</code>
              </td>
              <td>角度：正上方 0，顺时针到 1。</td>
            </tr>
            <tr>
              <td>
                <code>k</code>
              </td>
              <td>沿布局路径的次序，0 到 1。</td>
            </tr>
          </tbody>
        </table>
        <h2>FieldInput</h2>
        <p>
          <code>{'{ value?, level?, text?, seed }'}</code>：进度、电平、文字、种子，来自组件属性。
        </p>
      </>
    ),
  },
]

export function Docs({ slug }: { slug: string }) {
  const index = Math.max(
    0,
    DOCS.findIndex((page) => page.slug === slug),
  )
  const page = DOCS[index]
  const groups = [...new Set(DOCS.map((d) => d.group))]
  useEffect(() => {
    document.title = `${page.title} · Katana Dots`
    window.scrollTo(0, 0)
  }, [page])
  const prev = DOCS[index - 1]
  const next = DOCS[index + 1]
  return (
    <div className="dz-page dz-docs">
      <nav className="dz-side" aria-label="文档目录">
        {groups.map((group) => (
          <div key={group}>
            <h4>{group}</h4>
            {DOCS.filter((d) => d.group === group).map((d) => (
              <a key={d.slug} href={href(`/docs/${d.slug}`)} aria-current={d.slug === page.slug ? 'page' : undefined}>
                {d.title}
              </a>
            ))}
          </div>
        ))}
      </nav>
      <article className="dz-article">
        <h1>{page.title}</h1>
        {page.render()}
        <div className="dz-pager">
          {prev ? <a href={href(`/docs/${prev.slug}`)}>← {prev.title}</a> : <span />}
          {next ? <a href={href(`/docs/${next.slug}`)}>{next.title} →</a> : <span />}
        </div>
      </article>
    </div>
  )
}
