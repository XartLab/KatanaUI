// SPDX-License-Identifier: MIT
// HUD 组件族 B（#376）的文档站演示：RunnerBoard、HudReadout、BreadthStrip、NarrativeLede、Sidenotes 各一页（主会话把 HUD_B_DEMOS 并进 demos.tsx）。
// 每页：夹具（方向样张 content.json 的数）、Paper 纸面上的摆法（--k-container-primary-background）、最坏情况（break-ui，#279）。
import { useEffect, useState, type ReactNode } from 'react'
import { RunnerBoard } from '../../src/blocks/runner-board/runner-board.tsx'
import { HudReadout } from '../../src/blocks/hud-readout/hud-readout.tsx'
import { NarrativeLede } from '../../src/blocks/narrative-lede/narrative-lede.tsx'
import { Sidenotes } from '../../src/blocks/sidenotes/sidenotes.tsx'
import { BreadthStrip } from '../../src/quant/breadth-strip.tsx'
import {
  BREADTH,
  BREADTH_LABELS,
  HUD_INDICES,
  HUD_POINTS,
  HUD_WORST,
  LEDE,
  LEDE_WORST,
  RUNNER_LABELS,
  RUNNER_MANY,
  RUNNER_ROWS,
  RUNNER_WORST,
  SIDENOTE_LABELS,
  SIDENOTES,
  SIDENOTES_WORST,
} from './hud-b-data.ts'
import { Row } from './parts.tsx'

const NOTE = '演示数据：照方向样张夹具 content.json（种子 20261210）的数，序列按固定种子合成，不是行情、不是账户。'

/** 纸面：Paper 主题下涨色、次要字在 surface-base 上不够 4.5:1，研读面的件放在 container-primary 上。 */
export function Sheet({ children, width }: { children: ReactNode; width?: number }) {
  return (
    <div style={{ width, padding: 16, background: 'var(--k-container-primary-background)' }} data-gallery-sheet="">
      {children}
    </div>
  )
}

export function RunnerBoardWorst() {
  return (
    <>
      <div style={{ width: 600 }} data-gallery-worst="runner-board">
        <RunnerBoard
          rows={RUNNER_WORST}
          label="最坏情况"
          labels={RUNNER_LABELS}
          points={HUD_POINTS}
          baseline={100}
          focusedId="w1"
        />
      </div>
      <div style={{ width: 600 }}>
        <RunnerBoard rows={[]} label="空列表" labels={RUNNER_LABELS} />
      </div>
    </>
  )
}

export function RunnerBoardMany() {
  const [focused, setFocused] = useState<string | null>('m0')
  return (
    <div style={{ width: 600 }} data-gallery-many="runner-board">
      <RunnerBoard
        rows={RUNNER_MANY}
        label="一万行（虚拟滚动）"
        labels={RUNNER_LABELS}
        points={60}
        height={336}
        focusedId={focused}
        onFocusChange={setFocused}
      />
    </div>
  )
}

export function RunnerBoardDemo() {
  const [focused, setFocused] = useState<string | null>('s3')
  return (
    <>
      <div style={{ width: 640 }}>
        <RunnerBoard
          rows={RUNNER_ROWS}
          label="策略 · 5 个"
          labels={RUNNER_LABELS}
          points={HUD_POINTS}
          baseline={100}
          focusedId={focused}
          onFocusChange={setFocused}
        />
      </div>
      <p className="gal-note">{NOTE}点行或用上下键换焦点行（左边 2px 强调色条）；越限行另有一道 2px 危险色标记。</p>
      <Row name="最坏情况：超长中文简称 · *ST · 零 · 停牌缺值 · 涨停 · 容量超 100 · 空列表">
        <RunnerBoardWorst />
      </Row>
      <Row name="一万行：给 height 只画视口里的行（行高固定 56px）">
        <RunnerBoardMany />
      </Row>
    </>
  )
}

export function HudReadoutWorst() {
  return (
    <div style={{ width: 420 }} data-gallery-worst="hud-readout">
      <HudReadout items={HUD_WORST} label="最坏情况" />
      <HudReadout
        items={[{ key: 'btc', label: 'BTC 小数', value: 0.000012345678, delta: -0.004, reserve: '0.00000000000' }]}
        formatValue={(v) => v.toFixed(11)}
        size="md"
        label="八位以上小数"
      />
    </div>
  )
}

export function HudReadoutDemo() {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 2000)
    return () => clearInterval(timer)
  }, [])
  const items = HUD_INDICES.map((item, i) => (i === 0 ? { ...item, value: tick % 2 ? 9.99 : 10000 } : item))
  return (
    <>
      <div style={{ width: 420 }}>
        <HudReadout items={HUD_INDICES} label="指数" />
      </div>
      <Row name="值在 9.99 与 10,000.00 之间跳：列按 reserve 预留，不挪">
        <div style={{ width: 420 }}>
          <HudReadout items={items} label="跳位数" />
        </div>
      </Row>
      <Row name="列排 · md">
        <HudReadout items={HUD_INDICES} label="指数（列排）" layout="columns" size="md" />
      </Row>
      <Row name="最坏情况：停牌 — · 零 · 负数 · 涨停 · 超长名 · 八位以上小数">
        <HudReadoutWorst />
      </Row>
      <p className="gal-note">{NOTE}</p>
    </>
  )
}

export function BreadthStripWorst() {
  return (
    <div style={{ width: 400 }} data-gallery-worst="breadth-strip">
      <BreadthStrip
        up={null}
        down={0}
        limitUp={null}
        limitDown={0}
        halted={null}
        turnover={null}
        bar
        labels={{ ...BREADTH_LABELS, summary: '取不到上涨家数；下跌 0 家；成交额取不到' }}
      />
      <BreadthStrip
        up={5123}
        down={12}
        limitUp={1234}
        limitDown={0}
        halted={9876}
        turnover={1.234e13}
        bar
        labels={{ ...BREADTH_LABELS, summary: '极端：上涨 5123 家，下跌 12 家' }}
      />
    </div>
  )
}

export function BreadthStripDemo() {
  return (
    <>
      <div style={{ width: 420 }}>
        <BreadthStrip {...BREADTH} labels={BREADTH_LABELS} />
      </div>
      <Row name="带涨平跌比例条">
        <div style={{ width: 420 }}>
          <BreadthStrip {...BREADTH} labels={BREADTH_LABELS} bar />
        </div>
      </Row>
      <Row name="最坏情况：缺值 — · 零 · 极端家数与成交额">
        <BreadthStripWorst />
      </Row>
      <p className="gal-note">
        {NOTE}A 股面板在根上设 data-updown="cn"（红涨绿跌）；涨跌色只跟根上的这个属性走，包在 div 上不起作用。
      </p>
    </>
  )
}

export function NarrativeLedeWorst() {
  return (
    <Sheet width={600}>
      <div data-gallery-worst="narrative-lede">
        <NarrativeLede segments={LEDE_WORST} serif={false} />
      </div>
    </Sheet>
  )
}

export function NarrativeLedeDemo() {
  return (
    <>
      <Sheet width={680}>
        <NarrativeLede segments={LEDE} />
      </Sheet>
      <Row name="关掉衬线（serif={false}）">
        <Sheet width={680}>
          <NarrativeLede segments={LEDE} serif={false} />
        </Sheet>
      </Row>
      <Row name="最坏情况：*ST 停牌 — · 零 · 跌停 / 涨停 · 断开的迷你线 · 只有一个点 · 十二位小数">
        <NarrativeLedeWorst />
      </Row>
      <p className="gal-note">{NOTE}上标 1、4 链到「旁注」页同 id 的注。</p>
    </>
  )
}

export function SidenotesWorst() {
  return (
    <Sheet width={320}>
      <div data-gallery-worst="sidenotes">
        <Sidenotes notes={SIDENOTES_WORST} label="最坏情况" labels={SIDENOTE_LABELS} />
        <Sidenotes notes={[]} label="空" title="旁注" labels={SIDENOTE_LABELS} />
      </div>
    </Sheet>
  )
}

export function SidenotesDemo() {
  return (
    <>
      <Sheet width={340}>
        <Sidenotes notes={SIDENOTES} label="旁注" title="旁注 · 最近四条" labels={SIDENOTE_LABELS} />
      </Sheet>
      <Row name="最坏情况：超长正文与不断行串 · 长时间戳 · 两位编号 · 空">
        <SidenotesWorst />
      </Row>
      <p className="gal-note">{NOTE}</p>
    </>
  )
}

/** 主会话合并时并进 demos.tsx 的 DEMOS 表。 */
export const HUD_B_DEMOS = {
  'runner-board': RunnerBoardDemo,
  'hud-readout': HudReadoutDemo,
  'breadth-strip': BreadthStripDemo,
  'narrative-lede': NarrativeLedeDemo,
  sidenotes: SidenotesDemo,
} as const
