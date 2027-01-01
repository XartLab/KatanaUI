// SPDX-License-Identifier: MIT
// PR 2 交易高频交互与动效回归测试（改坏会红）：
// 5) SymbolSearch：有字时 Esc 先清空不关外层弹窗、二次 Esc 再关；Alt+←/→ 不离框切换市场分段；
// 6) ChartLegend：悬停淡化未悬停可见兄弟、离场恢复、减弱动效归零、方向键与 Home/End 漫游；
// 7) BrushStrip：+/- 键盘缩放、0 与双击复位全范围、拖拽中按 Esc 取消并回退原窗口、手柄 scaleX 反馈；
// 8) ChartThreshold & NotificationCenter：阈值 [data-active] 实线高亮与减弱动效归零；通知中心 ↑/↓/Home/End/m/Shift+A 与未读点 scale/opacity 退隐。
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { NotificationCenter, type NotificationItem } from '../src/blocks/notification-center/notification-center.tsx'
import { SymbolSearchDialog } from '../src/blocks/symbol-search/symbol-search.tsx'
import { ChartLegend } from '../src/lib/chart/chart-kit/chart-legend.tsx'
import { ChartThresholdMarks } from '../src/lib/chart/chart-kit/chart-threshold.tsx'
import { layoutThresholds } from '../src/lib/chart/chart-kit/chart-threshold-model.ts'
import { makePlot, PLOT_W } from '../src/lib/chart/series-geometry.ts'
import type { BrushWindow } from '../src/lib/chart/brush-model.ts'
import { BrushStrip } from '../src/quant/brush-chart.tsx'
import { mount } from './render.tsx'

beforeEach(() => {
  delete document.documentElement.dataset.motion
})

afterEach(() => {
  document.documentElement.dataset.motion = 'system'
})

describe('第 5 项：SymbolSearch 两段式 Esc 与 Alt+←/→ 切分段', () => {
  function DialogHost() {
    const [open, setOpen] = useState(true)
    const [segment, setSegment] = useState('all')
    return (
      <div data-testid="ss-host" data-open={String(open)} data-segment={segment}>
        <SymbolSearchDialog
          open={open}
          onOpenChange={setOpen}
          defaultQuery="BTC"
          debounceMs={0}
          segment={segment}
          onSegmentChange={setSegment}
          segments={[
            { id: 'all', label: 'All' },
            { id: 'stock', label: 'Stocks' },
            { id: 'crypto', label: 'Crypto' },
          ]}
          onQuery={() => [
            { id: 'BINANCE:BTCUSDT', symbol: 'BTCUSDT', name: 'Bitcoin', exchange: 'Binance', market: 'crypto' },
          ]}
          onSelect={() => {}}
          labels={{ title: '品种搜索', placeholder: '输入代码', segments: '市场' }}
        />
      </div>
    )
  }

  test('Alt+→/← 不离框切分段；有字时按 Esc 只清空不关弹窗，空词再按 Esc 关闭', async () => {
    await mount(<DialogHost />)
    const host = document.querySelector<HTMLElement>('[data-testid="ss-host"]')!
    const input = document.querySelector<HTMLInputElement>('[cmdk-input]')!
    input.focus()
    expect(input.value).toBe('BTC')
    expect(host.dataset.open).toBe('true')

    const segGroup = document.querySelector<HTMLElement>('[data-slot="symbol-search-segments"]')!
    const segButtons = () => [...segGroup.querySelectorAll<HTMLButtonElement>('button')]
    expect(segButtons()[0]!.getAttribute('aria-pressed')).toBe('true')
    expect(segButtons()[1]!.getAttribute('aria-pressed')).toBe('false')

    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}')
    expect(host.dataset.segment).toBe('stock')
    expect(segButtons()[0]!.getAttribute('aria-pressed')).toBe('false')
    expect(segButtons()[1]!.getAttribute('aria-pressed')).toBe('true')
    expect(document.activeElement).toBe(input)

    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}')
    expect(host.dataset.segment).toBe('all')
    expect(segButtons()[0]!.getAttribute('aria-pressed')).toBe('true')
    expect(segButtons()[1]!.getAttribute('aria-pressed')).toBe('false')
    expect(document.activeElement).toBe(input)

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => input.value).toBe('')
    expect(host.dataset.open).toBe('true')

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => host.dataset.open).toBe('false')
  })
})

describe('第 6 项：ChartLegend 悬停兄弟淡化与键盘漫游', () => {
  test('悬停某项淡化其余可见兄弟，离场恢复；减弱动效下过渡归零；方向键与 Home/End 移焦', async () => {
    await mount(
      <div style={{ width: 420 }}>
        <ChartLegend
          items={[
            { key: 'btc', label: 'BTC', color: 'var(--k-chart-series-1)' },
            { key: 'eth', label: 'ETH', color: 'var(--k-chart-series-2)' },
            { key: 'sol', label: 'SOL', color: 'var(--k-chart-series-3)' },
          ]}
          hidden={[]}
          onHiddenChange={() => {}}
          labels={{ group: '指标图例' }}
        />
      </div>,
    )
    const root = document.querySelector<HTMLElement>('[data-slot="chart-legend"]')!
    const btc = root.querySelector<HTMLButtonElement>('[data-key="btc"]')!
    const eth = root.querySelector<HTMLButtonElement>('[data-key="eth"]')!
    const sol = root.querySelector<HTMLButtonElement>('[data-key="sol"]')!

    document.documentElement.dataset.motion = 'reduce'
    expect(getComputedStyle(eth).transitionDuration).toBe('0s, 0s, 0s')

    await userEvent.hover(btc)
    expect(root.hasAttribute('data-hovering')).toBe(true)
    expect(btc.hasAttribute('data-hovered')).toBe(true)
    expect(getComputedStyle(btc).opacity).toBe('1')
    expect(getComputedStyle(eth).opacity).toBe('0.45')
    expect(getComputedStyle(sol).opacity).toBe('0.45')

    await userEvent.hover(document.body, { position: { x: 0, y: 0 }, force: true })
    await expect.poll(() => root.hasAttribute('data-hovering')).toBe(false)
    expect(root.hasAttribute('data-hovering')).toBe(false)
    expect(getComputedStyle(eth).opacity).toBe('1')

    btc.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(eth)
    await userEvent.keyboard('{End}')
    expect(document.activeElement).toBe(sol)
    await userEvent.keyboard('{Home}')
    expect(document.activeElement).toBe(btc)
    await userEvent.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(sol)
  })
})

describe('第 7 项：BrushStrip 键盘缩放、双击复位、拖拽 Esc 回退与手柄反馈', () => {
  function BrushHost() {
    const [win, setWin] = useState<BrushWindow>([20, 60])
    const values = Array.from({ length: 100 }, (_, i) => 100 + Math.sin(i / 5) * 10)
    return (
      <div style={{ width: 400 }} data-testid="brush-host" data-win={`${win[0]},${win[1]}`}>
        <BrushStrip
          values={values}
          value={win}
          onValueChange={setWin}
          formatX={(i) => `t${i}`}
          labels={{ start: '起点', end: '终点', window: '窗口' }}
        />
      </div>
    )
  }

  test('+/- 缩放、0 与双击复位、拖拽中按 Esc 回退原窗口，手柄拖拽态走 scaleX(1.5)', async () => {
    await mount(<BrushHost />)
    const host = document.querySelector<HTMLElement>('[data-testid="brush-host"]')!
    const strip = host.querySelector<HTMLElement>('[data-slot="brush-strip"]')!
    const winEl = host.querySelector<HTMLElement>('[data-slot="brush-window"]')!
    const startHandle = host.querySelector<HTMLElement>('[data-slot="brush-handle-start"]')!

    winEl.focus()
    await userEvent.keyboard('+')
    expect(host.dataset.win).toBe('24,56')

    await userEvent.keyboard('-')
    expect(host.dataset.win).toBe('20,60')

    await userEvent.keyboard('0')
    expect(host.dataset.win).toBe('0,100')

    await userEvent.keyboard('+')
    expect(host.dataset.win).toBe('10,90')

    await userEvent.dblClick(winEl)
    expect(host.dataset.win).toBe('0,100')

    // 缩窄后开始拖拽并在中途按 Esc 回退
    await userEvent.keyboard('+')
    expect(host.dataset.win).toBe('10,90')
    winEl.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 100, pointerId: 1 }))
    await expect.poll(() => strip.dataset.dragging).toBe('move')
    winEl.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 140, pointerId: 1 }))
    await expect.poll(() => host.dataset.win).not.toBe('10,90')

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => host.dataset.win).toBe('10,90')
    expect(strip.dataset.dragging).toBeUndefined()

    // 手柄拖拽反馈仅走 transform scaleX(1.5) 且减弱动效时长归零
    document.documentElement.dataset.motion = 'reduce'
    strip.dataset.dragging = 'start'
    const after = getComputedStyle(startHandle, '::after')
    expect(after.transform).toContain('matrix(1.5, 0, 0, 1')
    expect(after.transitionDuration).toBe('0s')
  })
})

describe('第 8 项：ChartThreshold 实线高亮与 NotificationCenter 键盘流及未读点退隐', () => {
  test('ChartThresholdMarks [data-active] 切换实线 opacity 0 -> 1 且减弱动效归零', async () => {
    const plot = makePlot(5, [0, 100], { height: 108, exact: true, padTop: 8, padBottom: 8 })
    const items = layoutThresholds([{ kind: 'point', key: 'alert', value: 60, label: '60', tone: 'warn' }], plot)
    await mount(
      <svg viewBox={`0 0 ${PLOT_W} 108`} width={240} height={108}>
        <ChartThresholdMarks items={items} />
      </svg>,
    )
    const group = document.querySelector<SVGGElement>('[data-slot="chart-threshold"][data-key="alert"]')!
    const solid = group.querySelector<SVGLineElement>('.k-th-solid')!
    document.documentElement.dataset.motion = 'reduce'
    expect(getComputedStyle(solid).transitionDuration).toBe('0s')
    expect(getComputedStyle(solid).opacity).toBe('0')

    group.setAttribute('data-active', '')
    expect(getComputedStyle(solid).opacity).toBe('1')
  })

  function NotifHost() {
    const [items, setItems] = useState<NotificationItem[]>([
      { id: 'a', title: '价格提醒 A', time: '09:30', read: false, detail: 'BTC 突破上限' },
      { id: 'b', title: '价格提醒 B', time: '09:20', read: false, detail: 'ETH 跌破下限' },
      { id: 'c', title: '系统消息 C', time: '09:00', read: true, detail: '连接已恢复' },
    ])
    return (
      <div style={{ width: 420 }}>
        <NotificationCenter
          groups={[{ id: 'g1', label: '今日', items }]}
          labels={{
            filter: '筛选',
            all: '全部',
            unread: '未读',
            readAll: '全部已读',
            markRead: '标已读',
            markUnread: '标未读',
            empty: '暂无',
            caughtUp: '已清空',
          }}
          onReadChange={(ids, read) =>
            setItems((prev) => prev.map((item) => (ids.includes(item.id) ? { ...item, read } : item)))
          }
        />
      </div>
    )
  }

  test('NotificationCenter 支持 ↑/↓/Home/End 漫游、m 切换已读（未读点 scale/opacity 退隐）与 Shift+A 全部已读', async () => {
    await mount(<NotifHost />)
    document.documentElement.dataset.motion = 'reduce'

    const rows = () => [...document.querySelectorAll<HTMLElement>('[data-slot="notification-item"]')]
    const triggers = () =>
      rows().map((row) => row.querySelector<HTMLButtonElement>('[data-slot="collapsible-trigger"]')!)

    triggers()[0]!.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(triggers()[1])
    await userEvent.keyboard('{End}')
    expect(document.activeElement).toBe(triggers()[2])
    await userEvent.keyboard('{Home}')
    expect(document.activeElement).toBe(triggers()[0])
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(triggers()[2])

    // 切回第一条按 m 标为已读，再按 m 恢复未读
    await userEvent.keyboard('{Home}')
    const dot0 = rows()[0]!.querySelector<HTMLElement>('[data-slot="notification-unread-dot"]')!
    expect(getComputedStyle(dot0).transitionDuration).toBe('0s, 0s')
    expect(getComputedStyle(dot0).opacity).toBe('1')

    await userEvent.keyboard('m')
    expect(rows()[0]!.dataset.read).toBe('true')
    expect(getComputedStyle(dot0).opacity).toBe('0')

    await userEvent.keyboard('m')
    expect(rows()[0]!.dataset.read).toBe('false')
    expect(getComputedStyle(dot0).opacity).toBe('1')

    // Shift+A 一键将所有未读标为已读
    await userEvent.keyboard('{Shift>}A{/Shift}')
    expect(rows().every((row) => row.dataset.read === 'true')).toBe(true)
  })
})
