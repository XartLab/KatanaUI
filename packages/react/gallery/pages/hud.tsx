// SPDX-License-Identifier: MIT
// HUD 族（#376）的文档站预览：每件先放用法，再放一块「最坏情况」（break-ui，#279：超长中文、空、缺值），组件截图（browser/hud.browser.test.tsx）截的就是这些。
// SideNav 的 rail 变体也在这里：SideNav 页的预览是默认变体的用法加 SideNavRailDemo。
import { useState } from 'react'
import { HudTitle } from '../../src/katana/hud-title.tsx'
import { Led } from '../../src/katana/led.tsx'
import { Lettering } from '../../src/katana/lettering.tsx'
import { Slogan } from '../../src/katana/slogan.tsx'
import { SourceLine } from '../../src/katana/source-line.tsx'
import { Tag } from '../../src/katana/tag.tsx'
import { SideNav, type SideNavGroup } from '../../src/patterns/side-nav.tsx'
import { HudTitleUsage } from '../usage/HudTitleUsage.tsx'
import { LetteringUsage } from '../usage/LetteringUsage.tsx'
import { SideNavUsage } from '../usage/SideNavUsage.tsx'
import { SloganUsage } from '../usage/SloganUsage.tsx'
import { SourceLineUsage } from '../usage/SourceLineUsage.tsx'

const LONG = '跨市场多因子统计套利组合实盘运行监控与风险敞口复核中心（含港股通与北交所）'

function Worst({ children }: { children: React.ReactNode }) {
  return (
    <section data-worst-case="" style={{ display: 'grid', gap: 12 }}>
      <p className="k-text-caption m-0 text-ink-3">最坏情况</p>
      {children}
    </section>
  )
}

/** 一个 360 宽、带细框的容器：最坏情况放在窄处看换行与截断。 */
const box = { width: 360, padding: 0, outline: '1px dashed var(--k-separable-secondary-borderColor)' } as const

export function LetteringWorstCase() {
  return (
    <Worst>
      <div style={{ ...box, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
        {/* 画不出的字符整串回退成文字（并 console.warn 一次）。 */}
        <Lettering text="运行中心 K-03" height={12} />
        <Lettering text="" height={12} />
        <Lettering text="0123456789 //[ ]+-.:#%!?<>|_" height={12} />
        <Lettering text="WWWWWWWWWWWWWWWWWWWW" height={16} />
      </div>
    </Worst>
  )
}

export function HudTitleWorstCase() {
  return (
    <Worst>
      <div style={box}>
        <HudTitle
          as="h2"
          page={`自动化运行 · ${LONG}`}
          title={LONG}
          meta={
            <>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Led tone="danger" small label="已断开" />
                已断开
              </span>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>--:--:--</span>
              <Tag outlined>SIM</Tag>
            </>
          }
        />
      </div>
      <div style={box}>
        <HudTitle as="h2" title="" />
      </div>
    </Worst>
  )
}

export function SourceLineWorstCase() {
  return (
    <Worst>
      <div style={box}>
        <SourceLine
          stale={{ since: new Date(2026, 11, 10, 9, 30, 0), source: `*ST ${LONG}` }}
          labels={{ stale: '过期' }}
        >
          来源 / {LONG} · 固定种子 20261210
        </SourceLine>
      </div>
      <div style={box}>
        <SourceLine stale={{ since: Number.NaN }} labels={{ stale: '过期' }} />
      </div>
      <div style={box}>
        <SourceLine />
      </div>
    </Worst>
  )
}

export function SloganWorstCase() {
  return (
    <Worst>
      <div style={box}>
        <Slogan>{`KATANA · ${LONG} · SIMULATED FEED`}</Slogan>
      </div>
      <div style={box}>
        <Slogan>{''}</Slogan>
      </div>
    </Worst>
  )
}

const RAIL: SideNavGroup[] = [
  {
    id: 'desk',
    title: 'Desk',
    items: [
      { id: 'overview', code: 'K-01', label: 'Overview', href: '#overview' },
      { id: 'markets', code: 'K-02', label: 'Markets', href: '#markets' },
      { id: 'run', code: 'K-03', label: 'Run center', href: '#run' },
      { id: 'positions', code: 'K-04', label: 'Positions', href: '#positions' },
      { id: 'orders', code: 'K-05', label: 'Orders', href: '#orders' },
    ],
  },
]
const RAIL_WORST: SideNavGroup[] = [
  {
    id: 'worst',
    title: '最坏情况',
    items: [
      { id: 'long', code: 'K-1024', label: LONG, href: '#long' },
      { id: 'nocode', label: '没有代号的项', href: '#nocode' },
      { id: 'st', code: 'K-07', label: '*ST 超长简称策略组合', href: '#st' },
    ],
  },
]

/** rail 变体：点击换当前项（件不管路由）。current 给初始当前项。 */
export function SideNavRailDemo({
  groups = RAIL,
  current: initial = 'run',
  label = 'Desk',
}: {
  groups?: SideNavGroup[]
  current?: string
  label?: string
}) {
  const [current, setCurrent] = useState(initial)
  return (
    <div
      data-testid="rail-host"
      style={{ width: 240 }}
      onClickCapture={(event) => {
        const id = (event.target as HTMLElement).closest('a')?.getAttribute('href')?.slice(1)
        if (id) {
          event.preventDefault()
          setCurrent(id)
        }
      }}
    >
      <SideNav variant="rail" groups={groups} current={current} aria-label={label} />
    </div>
  )
}

export function SideNavRailWorstCase() {
  return (
    <Worst>
      <SideNavRailDemo groups={RAIL_WORST} current="long" label="Desk (worst case)" />
    </Worst>
  )
}

const stack = { display: 'grid', gap: 24 } as const

export function LetteringDemo() {
  return (
    <div style={stack}>
      <LetteringUsage />
      <LetteringWorstCase />
    </div>
  )
}
export function HudTitleDemo() {
  return (
    <div style={stack}>
      <HudTitleUsage />
      <HudTitleWorstCase />
    </div>
  )
}
export function SourceLineDemo() {
  return (
    <div style={stack}>
      <SourceLineUsage />
      <SourceLineWorstCase />
    </div>
  )
}
export function SloganDemo() {
  return (
    <div style={stack}>
      <SloganUsage />
      <SloganWorstCase />
    </div>
  )
}
/** SideNav 页的预览：默认变体的用法，再加 rail 变体与它的最坏情况。 */
export function SideNavDemo() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'start' }}>
      <SideNavUsage />
      <SideNavRailDemo />
      <SideNavRailWorstCase />
    </div>
  )
}

/** 主会话合并时并进 demos.tsx 的 DEMOS（页数据在 ../hud-pages.ts）。 */
export const HUD_DEMOS = {
  lettering: LetteringDemo,
  'hud-title': HudTitleDemo,
  'source-line': SourceLineDemo,
  slogan: SloganDemo,
} as const
