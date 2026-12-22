// SPDX-License-Identifier: MIT
import { useState, type ReactNode } from 'react'
import { FactList, PeriodStrip, type FactItem, type PeriodStripCell } from '../../src/quotes'

// #534 时段条的演示（搬自 KATANAview #2980 的复盘四段条）。点位、涨跌幅、词与脚注都是演示用的，不是真实行情。

/** 示例的一行：说明写在件上方一行、跟件左对齐（这页的说明较长，放左侧 84px 的小标列会折成两三行、跟件顶边对不齐）。 */
function Stacked({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6, width: '100%' }}>
      <span className="gal-cap" style={{ width: 'auto' }}>
        {name}
      </span>
      {children}
    </div>
  )
}

const ramp = (from: number, steps: readonly number[]) => steps.map((step) => from + step)

export const DAY: readonly PeriodStripCell[] = [
  {
    id: 'open',
    label: '开盘',
    range: '09:30–10:00',
    values: ramp(3100, [0, 4, 9, 7, 12, 18]),
    baseline: 3100,
    value: '+0.58%',
    tone: 'up',
    word: '冲高',
    foot: '成交 31%',
    description: '开盘 09:30 到 10:00，涨 0.58%，冲高，成交占全天 31%',
  },
  {
    id: 'morning',
    label: '上午',
    range: '10:00–11:30',
    values: [3118, 3115, 3112, 3110, 3106, 3108],
    baseline: 3118,
    value: '-0.32%',
    tone: 'down',
    word: '回落',
    foot: '成交 27%',
    description: '上午 10:00 到 11:30，跌 0.32%，回落，成交占全天 27%',
  },
  {
    id: 'afternoon',
    label: '下午',
    range: '13:00–14:30',
    values: [3108, 3106, 3109, 3107, 3108],
    baseline: 3108,
    value: '0.00%',
    tone: 'flat',
    word: '横盘',
    foot: '成交 24%',
    description: '下午 13:00 到 14:30，平，横盘，成交占全天 24%',
  },
  {
    id: 'close',
    label: '尾盘',
    range: '14:30–15:00',
    values: [3108, 3111, 3115, 3121],
    baseline: 3108,
    value: '+0.42%',
    tone: 'up',
    word: '拉升',
    foot: '成交 18%',
    description: '尾盘 14:30 到 15:00，涨 0.42%，拉升，成交占全天 18%',
  },
]

/** 缺分钟（values 里有 null，线断开）与未到（muted）。 */
const LIVE: readonly PeriodStripCell[] = [
  DAY[0]!,
  {
    ...DAY[1]!,
    values: [3118, 3116, null, null, 3110, 3106, null, 3108],
    word: '回落（缺 3 分钟）',
    description: '上午，跌 0.32%，回落，缺 3 分钟的数据',
  },
  {
    id: 'afternoon',
    label: '下午',
    range: '13:00–14:30',
    value: '—',
    word: '未到',
    muted: true,
    description: '下午，未到',
  },
  {
    id: 'close',
    label: '尾盘',
    range: '14:30–15:00',
    value: '—',
    word: '未到',
    muted: true,
    description: '尾盘，未到',
  },
]

function Strip({
  cells,
  label,
  variant,
  start = null,
  width,
  testId,
}: {
  cells: readonly PeriodStripCell[]
  label: string
  variant?: 'full' | 'compact'
  start?: string | null
  width?: number
  testId?: string
}) {
  const [open, setOpen] = useState<string | null>(start)
  const cell = cells.find((item) => item.id === open)
  return (
    <div
      style={{ width: width ?? '100%', maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 6 }}
      data-testid={testId}
    >
      <PeriodStrip cells={cells} label={label} variant={variant} value={open} onValueChange={setOpen} />
      {cell ? <p className="gal-note">展开：{cell.description}（展开的内容由调用方画在这里）</p> : null}
      {cell && testId === 'period-main' ? <FactList items={FACTS} label={`${cell.label}明细`} /> : null}
    </div>
  )
}

function UpDown({ mode, children }: { mode: 'cn' | 'intl'; children: ReactNode }) {
  return (
    <div data-updown={mode} style={{ width: '100%', maxWidth: 640 }}>
      {children}
    </div>
  )
}

/** 几条并排比：表头写一次段名，每条 compact 只写读数与词。 */
function Compare() {
  const rows = [
    { name: '上证指数', cells: DAY },
    {
      name: '创业板指',
      cells: DAY.map((cell, index) => ({
        ...cell,
        id: `cy-${cell.id}`,
        value: ['+1.12%', '-0.85%', '+0.05%', '-0.20%'][index]!,
        tone: (['up', 'down', 'up', 'down'] as const)[index]!,
        word: ['冲高', '跳水', '横盘', '回落'][index]!,
      })),
    },
  ]
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'max-content minmax(0, 1fr)',
        gap: '4px 8px',
        width: '100%',
        maxWidth: 640,
      }}
    >
      <span />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 4 }}>
        {DAY.map((cell) => (
          <span key={cell.id} className="gal-note" style={{ paddingInline: 8 }}>
            {cell.label}
          </span>
        ))}
      </div>
      {rows.map((row) => (
        <div key={row.name} style={{ display: 'contents' }}>
          <span style={{ alignSelf: 'center' }}>{row.name}</span>
          <PeriodStrip cells={row.cells} label={`${row.name}分时段`} variant="compact" />
        </div>
      ))}
    </div>
  )
}

export function PeriodStripStatesDemo() {
  return (
    <>
      <Stacked name="正常（点一格展开，再点收起）">
        <Strip cells={DAY} label="上证指数分时段" start="open" testId="period-main" />
      </Stacked>
      <Stacked name="盘中：缺分钟、未到">
        <Strip cells={LIVE} label="盘中分时段" testId="period-live" />
      </Stacked>
      <Stacked name="compact：几条并排比">
        <Compare />
      </Stacked>
      <Stacked name="330px 窄格（收起时间范围、收紧内距）">
        <Strip cells={DAY} label="窄格分时段" width={330} testId="period-narrow" />
      </Stacked>
      <Stacked name="红涨绿跌（data-updown=cn）">
        <UpDown mode="cn">
          <PeriodStrip cells={DAY} label="红涨绿跌" />
        </UpDown>
      </Stacked>
      <Stacked name="绿涨红跌（data-updown=intl）">
        <UpDown mode="intl">
          <PeriodStrip cells={DAY} label="绿涨红跌" />
        </UpDown>
      </Stacked>
    </>
  )
}

const WORST: readonly PeriodStripCell[] = [
  {
    id: 'w1',
    label: '*ST 退市整理期集合竞价与开盘前三十分钟',
    range: '09:15–10:00',
    values: [1.23, null, null, null, null, 1.2],
    baseline: 1.23,
    value: '-99.99%',
    tone: 'down',
    word: '跌停后停牌缺值（全天无成交）',
    foot: '成交 0.00% · 封单 12345678 手',
    description: '*ST 退市整理期集合竞价与开盘前三十分钟，跌 99.99%，跌停后停牌缺值',
  },
  {
    id: 'w2',
    label: '零',
    range: '10:00–11:30',
    values: [0, 0, 0],
    baseline: 0,
    value: '0.00%',
    tone: 'flat',
    word: '',
    foot: '',
    description: '零，涨跌为零',
  },
  {
    id: 'w3',
    label: '只有一个点',
    values: [12.5],
    baseline: 12.5,
    value: '+1234.56%',
    tone: 'up',
    word: '涨停',
    foot: '',
    description: '只有一个点，涨 1234.56%',
  },
  { id: 'w4', label: '缺值', value: '—', muted: true, description: '缺值，没有数据' },
]

const MANY: readonly PeriodStripCell[] = Array.from({ length: 8 }, (_, index) => ({
  id: `m${index}`,
  label: `${index + 1} 段`,
  range: `${9 + Math.floor(index / 2)}:${index % 2 ? '30' : '00'}`,
  values: [10, 10 + Math.sin(index), 10 + Math.cos(index)],
  baseline: 10,
  value: `${index % 3 === 0 ? '-' : '+'}0.${index}0%`,
  tone: index % 3 === 0 ? ('down' as const) : ('up' as const),
  word: '震荡',
  foot: `成交 ${12 + index}%`,
  description: `第 ${index + 1} 段`,
}))

/** 最坏情况：超长中文段名与 *ST、跌 99.99%、零、只有一个点、缺值、8 段、240px。 */
export function PeriodStripWorstDemo() {
  return (
    <>
      <Stacked name="最坏情况">
        <Strip cells={WORST} label="最坏情况" testId="period-worst" />
      </Stacked>
      <Stacked name="8 段">
        <Strip cells={MANY} label="8 段" />
      </Stacked>
      <Stacked name="240px">
        <Strip cells={DAY} label="240px" width={240} />
      </Stacked>
      <Stacked name="空列表">
        <Strip cells={[]} label="空列表" />
      </Stacked>
    </>
  )
}

export function PeriodStripDemo() {
  return (
    <>
      <PeriodStripStatesDemo />
      <PeriodStripWorstDemo />
    </>
  )
}

const FACTS: readonly FactItem[] = [
  { label: '涨跌', value: '+0.58%', tone: 'up' },
  { label: '最高', value: '3118.42', note: '09:58' },
  { label: '最低', value: '3099.10', note: '09:31' },
  { label: '最大回撤', value: '-0.21%', tone: 'down', note: '09:44' },
  { label: '成交占比', value: '31%' },
  { label: '振幅', value: '0.62%' },
]

const WORST_FACTS: readonly FactItem[] = [
  { label: '*ST 退市整理期封单额占流通市值', value: '12345678901.23', tone: 'up', note: '14:59:59' },
  { label: '零', value: '0.00%', tone: 'flat' },
  { label: '负', value: '-99.99%', tone: 'down' },
  { label: '缺值', value: '—', note: '停牌' },
]

/** 事实表的最坏情况：超长标签、超长读数带时刻、零、负、缺值；窄容器里同一组数据每行一项。组件截图直接挂它。 */
export function FactListWorstDemo() {
  return (
    <>
      <Stacked name="最坏情况">
        <div style={{ width: '100%', maxWidth: 640 }} data-testid="fact-worst">
          <FactList label="最坏情况" items={WORST_FACTS} />
        </div>
      </Stacked>
      <Stacked name="窄 160px：长标签、长读数带时刻">
        <div style={{ width: 160 }} data-testid="fact-narrow-worst">
          <FactList label="窄的最坏情况" items={WORST_FACTS} />
        </div>
      </Stacked>
      <Stacked name="窄 160px：每行一项">
        <div style={{ width: 160 }}>
          <FactList items={FACTS.slice(0, 3)} label="窄" />
        </div>
      </Stacked>
    </>
  )
}

/** 事实表：时段条展开后的明细，再接最坏情况。 */
export function FactListDemo() {
  return (
    <>
      <Stacked name="展开的一段">
        <div style={{ width: '100%', maxWidth: 640 }}>
          <FactList items={FACTS} label="开盘 09:30–10:00 明细" />
        </div>
      </Stacked>
      <Stacked name="红涨绿跌（data-updown=cn）">
        <div data-updown="cn" style={{ width: '100%', maxWidth: 640 }}>
          <FactList items={FACTS} label="红涨绿跌" />
        </div>
      </Stacked>
      <FactListWorstDemo />
    </>
  )
}
