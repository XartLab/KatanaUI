// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { FRESHNESS_STATES, FreshnessBadge, SequenceNav, useNow, type FreshnessState } from '../../src/index.ts'
import { Cell, Row } from './parts.tsx'

// #316 新鲜度徽标与序列导航的演示（搬自 KATANAview #2722）。数据源、时间、列表都是演示用的，不是真实行情。
// 阈值是演示里自己定的（5 秒内实时、60 秒内延迟、再久停更），件不内置秒数，真实的阈值由调用方按数据源定。

const STATUS: Readonly<Record<FreshnessState, string>> = {
  live: '实时',
  delayed: '延迟',
  stalled: '停更',
  closed: '收盘数据',
  waiting: '等待数据',
}
const AGE_S: Readonly<Record<FreshnessState, number | null>> = {
  live: 3,
  delayed: 42,
  stalled: 754,
  closed: null,
  waiting: null,
}
const ago = (seconds: number) =>
  seconds < 60
    ? `${seconds} 秒前`
    : seconds < 3600
      ? `${Math.floor(seconds / 60)} 分钟前`
      : `${Math.floor(seconds / 3600)} 小时前`

const detailsOf = (state: FreshnessState) => [
  { label: '数据', value: '自选行情快照' },
  { label: '来源', value: '演示行情源' },
  { label: '刷新周期', value: '每 3 秒' },
  { label: '最近成功', value: state === 'waiting' ? '还没取到' : '2026-12-06 14:59:57' },
  { label: '最近错误', value: state === 'stalled' ? '14:47:23 · 连接超时（演示）' : '无' },
]

/** 五种状态各一枚：读数写死，悬停或 Tab 到上面看详情。 */
export function FreshnessStatesDemo() {
  return (
    <Row name="五种状态">
      {FRESHNESS_STATES.map((state) => {
        const age = AGE_S[state]
        return (
          <Cell key={state} name={state}>
            <FreshnessBadge
              state={state}
              status={STATUS[state]}
              reading={age === null ? undefined : ago(age)}
              details={detailsOf(state)}
              onReload={state === 'closed' ? undefined : () => {}}
              reloadHint="点一下重新取数"
            />
          </Cell>
        )
      })}
    </Row>
  )
}

const LIVE_S = 5
const DELAYED_S = 60

/** 每秒走一格的那一枚：useNow 只让它重画；点一下（或 Enter）「重新取数」，读数回到 0 秒。 */
function TickingBadge() {
  const [fetchedAt, setFetchedAt] = useState(() => Date.now() - 2000)
  const [reloads, setReloads] = useState(0)
  const now = useNow()
  const age = Math.max(0, Math.floor((now - fetchedAt) / 1000))
  const state: FreshnessState = age < LIVE_S ? 'live' : age < DELAYED_S ? 'delayed' : 'stalled'
  return (
    <>
      <FreshnessBadge
        state={state}
        status={STATUS[state]}
        reading={ago(age)}
        details={[
          { label: '来源', value: '演示行情源' },
          { label: '阈值', value: `${LIVE_S} 秒内实时，${DELAYED_S} 秒内延迟，再久停更（演示里定的）` },
        ]}
        onReload={() => {
          setFetchedAt(Date.now())
          setReloads((n) => n + 1)
        }}
        reloadHint="点一下重新取数"
      />
      <output className="gal-cap" data-testid="freshness-reloads">
        已重取 {reloads} 次
      </output>
    </>
  )
}

const WORST_SOURCE = '中证全指成分股逐笔成交（深交所 Level-2 · 第三通道 · 备用线路）'

/** 最坏情况：很久的读数、超长的来源与错误、没有详情、只读。 */
export function FreshnessWorstDemo() {
  return (
    <Row name="最坏情况">
      <Cell name="很久没更新">
        <FreshnessBadge
          state="stalled"
          status="停更"
          reading="1234 小时前"
          details={[
            { label: '数据', value: WORST_SOURCE },
            {
              label: '最近错误',
              value:
                '2026-12-06 14:47:23 · upstream_timeout: wss://feed.example.invalid/level2/sz/stream?channel=3&retry=17 没有在 30000ms 内回应',
            },
          ]}
          onReload={() => {}}
          reloadHint="点一下重新取数"
        />
      </Cell>
      <Cell name="没有详情、只读">
        <FreshnessBadge state="closed" status="收盘数据" />
      </Cell>
      <Cell name="窄格里：短文案">
        <span style={{ display: 'inline-flex', width: 52 }} data-testid="fresh-narrow-compact">
          <FreshnessBadge state="delayed" status="延迟" reading="59 秒前" compactText="59s" />
        </span>
      </Cell>
      <Cell name="更窄：只留灯">
        <span style={{ display: 'inline-flex', width: 24 }} data-testid="fresh-narrow-light">
          <FreshnessBadge state="delayed" status="延迟" reading="59 秒前" compactText="59s" />
        </span>
      </Cell>
      <Cell name="窄格里：没给短文案">
        <span style={{ display: 'inline-flex', width: 52 }} data-testid="fresh-narrow-none">
          <FreshnessBadge state="stalled" status="停更" reading="12 分钟前" />
        </span>
      </Cell>
    </Row>
  )
}

export function FreshnessBadgeDemo() {
  return (
    <>
      <FreshnessStatesDemo />
      <Row name="每秒走">
        <TickingBadge />
      </Row>
      <FreshnessWorstDemo />
    </>
  )
}

const countLabel = (position: number | null, total: number) =>
  position === null ? `不在列表里（共 ${total} 只）` : `第 ${position} / ${total} 只`
const labelsFor = (name: string) => ({
  nav: `在「${name}」里切换品种`,
  previous: '上一只',
  next: '下一只',
  previousHint: '上一只（[）',
  nextHint: '下一只（]）',
  count: countLabel,
})

function Sequence({ name, total, start }: { name: string; total: number; start: number | null }) {
  const [position, setPosition] = useState(start)
  return <SequenceNav name={name} position={position} total={total} onChange={setPosition} labels={labelsFor(name)} />
}

const CASES: readonly { row: string; name: string; total: number; start: number | null; testId?: string }[] = [
  { row: '自选（48 只）', name: '自选', total: 48, start: 3, testId: 'sequence-main' },
  { row: '9 → 10 钮不动', name: '自选', total: 48, start: 9, testId: 'sequence-digits' },
  { row: '第一只', name: '自选', total: 48, start: 1, testId: 'sequence-first' },
  { row: '最后一只', name: '自选', total: 48, start: 48, testId: 'sequence-last' },
  {
    row: '超长列表名、一万只',
    name: '我的 A 股 · *ST 风险警示与退市整理板块观察（含北交所）',
    total: 10000,
    start: 9999,
  },
  { row: '只有一只', name: '*ST 观察', total: 1, start: 1 },
  { row: '空列表', name: '空列表', total: 0, start: null },
  { row: '位置越界', name: '自选', total: 3, start: 7 },
]

export function SequenceNavDemo() {
  return (
    <>
      {CASES.map((item) => (
        <Row key={item.row} name={item.row}>
          <div style={{ width: 300 }} data-testid={item.testId}>
            <Sequence name={item.name} total={item.total} start={item.start} />
          </div>
        </Row>
      ))}
    </>
  )
}
