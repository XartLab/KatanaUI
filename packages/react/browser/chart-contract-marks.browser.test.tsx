// SPDX-License-Identifier: MIT
// 图表契约 B（#283）的组件截图：阈值、标注轨道、十字线联动、缺数据的几何。测试名等于文件名（chart-threshold.tsx → 'chart-threshold'），快速模式靠它认。
// 每个都带最坏情况：整段 null、只有一个点、同一时刻 5 个事件（与 120 个事件）、4 条轨、阈值在可见范围之外、超长的轨名与事件文字。
// 数据都是固定的（不用随机数、不看今天的日期）。
import { beforeAll, describe, expect, test, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { AnnotationTrack } from '../src/lib/chart/chart-kit/annotation-track.tsx'
import type { AnnotationEvent } from '../src/lib/chart/chart-kit/annotation-track-model.ts'
import { ChartThresholdLabels, ChartThresholdMarks } from '../src/lib/chart/chart-kit/chart-threshold.tsx'
import { layoutThresholds, type ChartThresholdSpec } from '../src/lib/chart/chart-kit/chart-threshold-model.ts'
import { makePlot, PLOT_W } from '../src/lib/chart/series-geometry.ts'
import { EquityCurve, UnderwaterChart, type EquityCurveInputPoint } from '../src/quant'
import { mount } from './render.tsx'
import { settled } from './settle.ts'

beforeAll(async () => {
  await page.viewport(900, 2600)
})

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// —— 阈值 ——

/** 一块只有网格线与阈值的绘图区：纵轴 0..100，高 128。 */
function ThresholdPlot({ title, specs }: { title: string; specs: readonly ChartThresholdSpec[] }) {
  const height = 128
  const plot = makePlot(5, [0, 100], { height, exact: true, padTop: 8, padBottom: 8 })
  const items = layoutThresholds(specs, plot, height)
  return (
    <figure style={{ margin: 0 }} data-testid={title}>
      <figcaption
        style={{ font: 'var(--text-caption) var(--font-sans-small)', color: 'var(--k-content-secondary-foreground)' }}
      >
        {title}
      </figcaption>
      <div style={{ position: 'relative', height, marginLeft: 8 }}>
        <svg
          viewBox={`0 0 ${PLOT_W} ${height}`}
          preserveAspectRatio="none"
          style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible' }}
          aria-hidden="true"
        >
          {plot.ticks.map((tick) => (
            <line key={tick.value} className="k-ck-grid" x1={0} x2={PLOT_W} y1={tick.y} y2={tick.y} />
          ))}
          <ChartThresholdMarks items={items} />
        </svg>
        <ChartThresholdLabels items={items} />
      </div>
    </figure>
  )
}

const THRESHOLD_CASES: [string, ChartThresholdSpec[]][] = [
  [
    '四种状态色：点阈值（虚线）与区间阈值（点阵纹理带）',
    [
      { kind: 'point', key: 'n', value: 85, label: '85.0', tone: 'neutral' },
      { kind: 'point', key: 'w', value: 65, label: '65.0 警戒', tone: 'warn' },
      { kind: 'range', key: 'ok', from: 30, to: 50, label: '30–50 正常', tone: 'ok' },
      { kind: 'range', key: 'bad', from: 5, to: 18, label: '5–18 危险', tone: 'danger' },
    ],
  ],
  [
    '最坏：阈值在可见范围之外（上 3 个、下 2 个）、区间只有一半在里面、贴着上沿',
    [
      { kind: 'point', key: 'a1', value: 340, label: '340', tone: 'danger' },
      { kind: 'point', key: 'a2', value: 1_250_000, label: '1,250,000', tone: 'warn' },
      { kind: 'range', key: 'a3', from: 150, to: 400, label: '150–400', tone: 'neutral' },
      { kind: 'point', key: 'b1', value: -12, label: '-12', tone: 'ok' },
      { kind: 'range', key: 'b2', from: -300, to: -50, label: '-300–-50', tone: 'danger' },
      { kind: 'range', key: 'half', from: 55, to: 260, label: '55 以上', tone: 'warn' },
      { kind: 'point', key: 'top', value: 100, label: '100.0', tone: 'neutral' },
    ],
  ],
  [
    '最坏：没有任何阈值在范围里、数值很长、两条靠得很近',
    [
      { kind: 'point', key: 'p', value: 50, label: '50.000000', tone: 'ok' },
      { kind: 'point', key: 'q', value: 51, label: '51.000000', tone: 'danger' },
      { kind: 'point', key: 'r', value: 52, label: '一个特别长特别长特别长的阈值名字 52', tone: 'warn' },
    ],
  ],
]

// —— 标注轨道 ——

const NAMES = [
  { key: 'a', label: '发布' },
  { key: 'b', label: '告警' },
  { key: 'c', label: '维护' },
  { key: 'd', label: '一个特别长的轨名' },
]
const DOMAIN = [0, 1000] as const
const ev = (key: string, time: number, track: string, extra: Partial<AnnotationEvent> = {}): AnnotationEvent => ({
  key,
  time,
  track,
  label: key,
  ...extra,
})
const FIVE = [1, 2, 3, 4, 5].map((n) => ev(`e${n}`, 500, 'a', { label: `发布 ${n}` }))
const HUNDRED_TWENTY = Array.from({ length: 120 }, (_, n) =>
  ev(`h${n}`, 800, 'a', { label: `事件 ${n}`, tone: n === 7 ? 'danger' : 'neutral' }),
)
const FOUR_TRACKS: AnnotationEvent[] = [
  ev('a1', 100, 'a', { label: '发布' }),
  ev('b1', 300, 'b', { label: '回撤告警', tone: 'danger' }),
  ev('c1', 200, 'c', { end: 700, label: '数据源维护窗口，预计两小时，期间不出新数据', tone: 'warn' }),
  ev('d1', 900, 'd', { label: '备注' }),
]

function Track({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <figure style={{ margin: 0, ['--k-plot-gutter' as string]: '56px' }} data-testid={title}>
      <figcaption
        style={{ font: 'var(--text-caption) var(--font-sans-small)', color: 'var(--k-content-secondary-foreground)' }}
      >
        {title}
      </figcaption>
      {children}
    </figure>
  )
}

function TrackCases() {
  return (
    <>
      <Track title="同一时刻 5 个事件合并成「5」；单个事件是小圆点">
        <AnnotationTrack
          events={[...FIVE, ev('one', 150, 'a', { label: '单个' })]}
          domain={DOMAIN}
          tracks={NAMES}
          label="发布"
        />
      </Track>
      <Track title="4 条轨：显示 3 条加「+1」；时段是胶囊，文字放不下就截断；状态色">
        <AnnotationTrack events={FOUR_TRACKS} domain={DOMAIN} tracks={NAMES} label="事件" />
      </Track>
      <Track title="最坏：同一时刻 120 个事件写「99+」；时段在范围外一半（裁）、整个在范围外（不画）、时刻在范围外（不画）">
        <AnnotationTrack
          events={[
            ...HUNDRED_TWENTY,
            ev('clip', -300, 'b', { end: 200, label: '一半在外面' }),
            ev('gone', 2000, 'b', { end: 3000, label: '整个在外面' }),
            ev('out', -1, 'b', { label: '时刻在外面' }),
            ev('tiny', 600, 'b', { end: 601, label: '极短的时段' }),
          ]}
          domain={DOMAIN}
          tracks={NAMES}
          label="事件"
        />
      </Track>
      <Track title="最坏：只有一条事件、只有一个时刻的 domain、没有 tracks（轨名用键）">
        <AnnotationTrack events={[ev('solo', 5, 'only-track-key', { label: '孤零零' })]} domain={[5, 5]} label="事件" />
      </Track>
    </>
  )
}

// —— 缺数据与联动 ——

const T0 = Date.UTC(2026, 0, 5)
const DAY = 86_400_000
const eq = (
  i: number,
  equity: number | null,
  drawdown: number | null = equity === null ? null : 0,
): EquityCurveInputPoint => ({
  time: T0 + i * DAY,
  equity,
  drawdown,
  title: `第 ${i + 1} 天`,
  equityText: equity === null ? '—' : equity.toLocaleString('en-US'),
  drawdownText: drawdown === null ? '—' : String(drawdown),
})
// 缺口：长 4（第 8–11）、长 1（第 15）、长 2（第 20–21）；开头缺 2、结尾缺 2。
const GAPPED: EquityCurveInputPoint[] = Array.from({ length: 30 }, (_, i) => {
  const missing = i < 2 || (i >= 8 && i <= 11) || i === 15 || i === 20 || i === 21 || i >= 28
  return eq(i, missing ? null : 1000 + i * 8 + (i % 4) * 5)
})
const LABELS = {
  drawdown: '回撤',
  time: '时刻',
  scale: { group: '纵轴', linear: '线性', log: '对数' },
  brush: { start: '窗口起点', end: '窗口终点', window: '窗口位置' },
  actions: { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
}
const common = {
  name: '权益',
  axis: (v: number) => v.toLocaleString('en-US'),
  formatTime: (t: number) => new Date(t).toISOString().slice(5, 10),
  labels: LABELS,
}
const Curve = ({
  title,
  ...rest
}: Partial<React.ComponentProps<typeof EquityCurve>> & { title: string; points: readonly EquityCurveInputPoint[] }) => (
  <EquityCurve {...common} label={title} {...rest} title={title} />
)

function GapCases() {
  return (
    <>
      <Curve title="break（默认）：每个缺口断开，开头结尾的缺口不画" points={GAPPED} />
      <Curve title="connect：连过去" points={GAPPED} gaps="connect" />
      <Curve title="maxGap: 2：缺 1、2 个点的连，缺 4 个的断开" points={GAPPED} gaps={{ maxGap: 2 }} />
      <Curve
        title="最坏：隔一个缺一个（break 下每个有数的点都是孤点，补成圆点）"
        points={Array.from({ length: 16 }, (_, i) => eq(i, i % 2 === 0 ? 1000 + i * 10 : null))}
      />
      <Curve title="最坏：整段 null（不画线、不画末点）" points={Array.from({ length: 12 }, (_, i) => eq(i, null))} />
      <Curve
        title="最坏：只有一个有数的点（其余 null）"
        points={Array.from({ length: 12 }, (_, i) => eq(i, i === 6 ? 1000 : null))}
        gaps="connect"
      />
      <Curve
        title="最坏：只有一个点"
        points={[eq(0, 1000)]}
        thresholds={[{ kind: 'point', key: 't', value: 1000, label: '1,000', tone: 'warn' }]}
      />
      <Curve
        title="阈值：点、区间与范围之外的各一条"
        points={GAPPED}
        gaps="connect"
        thresholds={[
          { kind: 'point', key: 'p', value: 1150, label: '1,150', tone: 'ok' },
          { kind: 'range', key: 'r', from: 1000, to: 1040, label: '1,000–1,040', tone: 'danger' },
          { kind: 'point', key: 'far', value: 99_999, label: '99,999', tone: 'warn' },
        ]}
      />
    </>
  )
}

const frameStyle = { width: 720, display: 'flex', flexDirection: 'column', gap: 16 } as const

for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    test('chart-threshold', async () => {
      await mount(
        <div style={frameStyle}>
          {THRESHOLD_CASES.map(([title, specs]) => (
            <ThresholdPlot key={title} title={title} specs={specs} />
          ))}
        </div>,
        theme,
      )
      await settled()
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-chart-contract-chart-threshold`)
      if (theme !== 'graphite') return
      // 点阈值：虚线变实线（实线层在悬停时不透明）。
      const frame = page.getByTestId('frame').element()
      const solid = frame.querySelector<SVGLineElement>('[data-tone="warn"] .k-th-solid')!
      expect(getComputedStyle(solid).opacity).toBe('0')
      const plot = solid.closest('div')!
      const box = plot.getBoundingClientRect()
      // 65 在 0..100 里：y = 120 - 65 * 1.12 的位置（高 128，上下各留 8）。
      await userEvent.hover(plot, { position: { x: 200, y: 128 - 8 - (65 / 100) * 112 }, force: true })
      await sleep(250)
      expect(getComputedStyle(solid).opacity).toBe('1')
      await expect(page.getByTestId(THRESHOLD_CASES[0]![0])).toMatchScreenshot(
        `${theme}-chart-contract-chart-threshold-hover`,
      )
      await userEvent.hover(document.body, { position: { x: 0, y: 0 }, force: true })
      await sleep(250)
      expect(getComputedStyle(solid).opacity).toBe('0')
      // oxlint-disable-next-line typescript/no-meaningless-void-operator -- 读一下触发重排或标记已用，void 是有意写的
      void box
    })

    test('annotation-track', async () => {
      await mount(
        <div style={frameStyle}>
          <TrackCases />
        </div>,
        theme,
      )
      await settled()
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-chart-contract-annotation-track`)
      if (theme !== 'graphite') return
      // 判据 4：「5」「99+」「+1」。
      const frame = page.getByTestId('frame').element()
      expect(frame.querySelector('[data-count="5"]')?.textContent).toBe('5')
      expect(frame.querySelector('[data-count="120"]')?.textContent).toBe('99+')
      const second = frame.querySelectorAll('[data-testid]')[1]!
      expect(second.querySelectorAll('[data-slot="annotation-lane"]')).toHaveLength(3)
      const more = second.querySelector<HTMLButtonElement>('[data-slot="annotation-more"]')!
      expect(more.textContent).toBe('+1')
      more.click()
      await settled()
      expect(second.querySelectorAll('[data-slot="annotation-lane"]')).toHaveLength(4)
      await expect(
        page.getByTestId(NAMES.length ? '4 条轨：显示 3 条加「+1」；时段是胶囊，文字放不下就截断；状态色' : ''),
      ).toMatchScreenshot(`${theme}-chart-contract-annotation-track-expanded`)
    })

    test('series-geometry', async () => {
      await mount(
        <div style={frameStyle}>
          <GapCases />
        </div>,
        theme,
      )
      await sleep(250)
      await settled()
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-chart-contract-series-geometry`)
    })

    test('use-chart-crosshair', async () => {
      const group = `shot-${theme}`
      const points = Array.from({ length: 40 }, (_, i) => eq(i, 1000 + i * 10 + (i % 5) * 12, -(i % 7) * 3))
      await mount(
        <div style={frameStyle}>
          <EquityCurve {...common} title="权益曲线" label="权益曲线（联动）" points={points} linkGroup={group} />
          <UnderwaterChart
            points={points.map((p) => ({ time: p.time, drawdown: (p.drawdown ?? 0) / 1000 }))}
            title="水下回撤"
            label="水下回撤（联动）"
            formatTime={common.formatTime}
            formatPercent={(v) => `${(v * 100).toFixed(1)}%`}
            formatDuration={(ms) => `${Math.round(ms / DAY)} 天`}
            labels={{
              drawdown: '回撤',
              maxDrawdown: '最大回撤',
              fall: '前高到谷底',
              recovery: '恢复',
              notRecovered: '尚未恢复',
              noDrawdown: '没有回撤',
            }}
            actionLabels={LABELS.actions}
            tableLabel="回撤表"
            tableHead={['日期', '回撤']}
            linkGroup={group}
          />
        </div>,
        theme,
      )
      await settled()
      const frame = page.getByTestId('frame').element()
      const crosses = () => ({
        equity: frame.querySelectorAll('[data-slot="equity-cross"]').length,
        underwater: frame.querySelectorAll('[data-slot="underwater-cross"]').length,
      })
      expect(crosses()).toEqual({ equity: 0, underwater: 0 })
      // 判据 3：指针在权益曲线上移动，水下回撤的十字线同一时刻跟着走；离开两张都消失。
      const main = frame.querySelector<HTMLElement>('[data-slot="equity-main"]')!
      const box = main.getBoundingClientRect()
      // 40 个等距点落点在 i / 39：0.5 恰在 i=19 与 i=20 的精确中点，取 20 / 39 避免子像素舍入翻到相邻点。
      await userEvent.hover(main, { position: { x: box.width * (20 / 39), y: 40 }, force: true })
      await vi.waitFor(() => expect(crosses()).toEqual({ equity: 1, underwater: 1 }))
      const linked = frame.querySelector<HTMLElement>('[data-slot="underwater-cross"]')!
      const own = frame.querySelector<HTMLElement>('[data-slot="equity-cross"]')!
      expect(linked.hasAttribute('data-linked')).toBe(true)
      expect(own.hasAttribute('data-linked')).toBe(false)
      expect(linked.style.left).toBe(own.style.left)
      expect(frame.querySelectorAll('[data-slot="lcd-tooltip"]')).toHaveLength(1) // 联动的一方不出提示窗
      await settled() // 当前点要滑一段才停：等过渡真走完再截，不猜等多久够（#566）
      await vi.waitFor(() => {
        const dot = frame.querySelector<HTMLElement>('[data-slot="end-marker"]')!
        const delta = Math.abs(parseFloat(getComputedStyle(dot).left) - parseFloat(getComputedStyle(own).left))
        expect(delta).toBeLessThan(0.5)
      })
      // 十字线滑过后 Chromium 只补画它扫过的一块，补画处的折线边缘深浅每次不同。换到新合成层再换回来，整块重画一遍再拍。
      for (const layer of ['transform', '']) {
        ;(frame as HTMLElement).style.willChange = layer
        await settled()
      }
      await expect(page.getByTestId('frame')).toMatchScreenshot(`${theme}-chart-contract-use-chart-crosshair`)
      // 反过来：指针在水下回撤上，权益曲线跟着。
      await userEvent.hover(document.body, { position: { x: 0, y: 0 }, force: true })
      await vi.waitFor(() => expect(crosses()).toEqual({ equity: 0, underwater: 0 }))
      const uw = frame.querySelector<HTMLElement>('[data-slot="underwater-main"]')!
      await userEvent.hover(uw, { position: { x: uw.getBoundingClientRect().width * 0.25, y: 40 }, force: true })
      await vi.waitFor(() => expect(crosses()).toEqual({ equity: 1, underwater: 1 }))
      expect(frame.querySelector('[data-slot="equity-cross"]')!.hasAttribute('data-linked')).toBe(true)
      await userEvent.hover(document.body, { position: { x: 0, y: 0 }, force: true })
      await vi.waitFor(() => expect(crosses()).toEqual({ equity: 0, underwater: 0 }))
    })
  })
}
