// SPDX-License-Identifier: MIT
// RC-3 回归（#589）：17 处共用源头满足 WCAG 2.5.3 label-content-name-mismatch，
// 可见文字包含在无障碍名中，退回覆盖可见文字的 aria-label 时 axe 立即变红。
import axe from 'axe-core'
import { describe, expect, test } from 'vite-plus/test'
import { MiniChart, SwitchboardCard, ViewSwitcher } from '../src/index.ts'
import { AgentTreeUsage } from '../gallery/usage/AgentTreeUsage.tsx'
import { AnimatedListUsage } from '../gallery/usage/AnimatedListUsage.tsx'
import { BranchGraphUsage } from '../gallery/usage/BranchGraphUsage.tsx'
import { CostWaterfallUsage } from '../gallery/usage/CostWaterfallUsage.tsx'
import { CrossRatesUsage } from '../gallery/usage/CrossRatesUsage.tsx'
import { DonutChartUsage } from '../gallery/usage/DonutChartUsage.tsx'
import { PinnedListUsage } from '../gallery/usage/PinnedListUsage.tsx'
import { RootCauseTreeUsage } from '../gallery/usage/RootCauseTreeUsage.tsx'
import { ShortcutRecorderUsage } from '../gallery/usage/ShortcutRecorderUsage.tsx'
import { SwapPanelUsage } from '../gallery/usage/SwapPanelUsage.tsx'
import { TraceWaterfallUsage } from '../gallery/usage/TraceWaterfallUsage.tsx'
import { TradingDatePickerUsage } from '../gallery/usage/TradingDatePickerUsage.tsx'
import { TransmissionChainUsage } from '../gallery/usage/TransmissionChainUsage.tsx'
import { UserMenuUsage } from '../gallery/usage/UserMenuUsage.tsx'
import { mount } from './render.tsx'

async function expectNoNameMismatch(label: string) {
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
  const { violations } = await axe.run(document.body, { runOnly: ['label-content-name-mismatch'] })
  const details = violations.flatMap((v) => v.nodes.map((n) => `${n.target.join(' ')}: ${n.failureSummary ?? ''}`))
  expect(details, `${label} 不应触发 WCAG 2.5.3 label-content-name-mismatch`).toEqual([])
}

describe('RC-3 WCAG 2.5.3 label-content-name-mismatch 回归', () => {
  test('触发器、卡片与行情网格类组件（11 个共用源头）零违规', async () => {
    await mount(
      <div className="flex w-[760px] flex-col gap-4 p-4">
        <ViewSwitcher
          views={[
            { key: 'all', label: '全部标的' },
            { key: 'hot', label: '热门异动' },
          ]}
          value="all"
          onValueChange={() => {}}
          labels={{ trigger: '切换视图', save: '保存视图' }}
        />
        <TradingDatePickerUsage />
        <CrossRatesUsage />
        <MiniChart
          symbol="600519"
          name="贵州茅台"
          price={1688}
          unit="CNY"
          change={2.35}
          values={[1640, 1652, 1660, 1675, 1688]}
          labels={{ card: '贵州茅台行情卡', chart: '贵州茅台走势' }}
          onSelect={() => {}}
        />
        <DonutChartUsage />
        <UserMenuUsage />
        <ShortcutRecorderUsage />
        <SwapPanelUsage />
        <PinnedListUsage />
        <AnimatedListUsage />
        <SwitchboardCard title="行情推送" subtitle="主节点已连通" random seed={7} onClick={() => {}} />
      </div>,
    )
    expect(document.querySelector('[data-slot="view-switcher"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="trading-date-trigger"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="cross-rate"]')).not.toBeNull()
    expect(document.querySelector('button[data-slot="mini-chart"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="chart-legend-item"]')).not.toBeNull()
    expect(document.querySelector('.k-usermenu-trigger')).not.toBeNull()
    expect(document.querySelector('.k-rec-field')).not.toBeNull()
    expect(document.querySelector('[data-slot="pinned-list-item"]')).not.toBeNull()
    await expectNoNameMismatch('触发器/卡片/网格组')
  })

  test('瀑布图、排查树与有向图类组件（6 个共用源头）零违规', async () => {
    await mount(
      <div className="flex w-[860px] flex-col gap-4 p-4">
        <CostWaterfallUsage />
        <TraceWaterfallUsage />
        <RootCauseTreeUsage />
        <AgentTreeUsage />
        <BranchGraphUsage />
        <TransmissionChainUsage />
      </div>,
    )
    expect(document.querySelector('[data-slot="cost-step"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="trace-span"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="root-cause-tree"]')).not.toBeNull()
    expect(document.querySelector('.k-org-item')).not.toBeNull()
    expect(document.querySelector('[data-slot="branch-graph"]')).not.toBeNull()
    expect(document.querySelector('[data-chain-item="edge"]')).not.toBeNull()
    await expectNoNameMismatch('瀑布/树/图组')
  })
})
