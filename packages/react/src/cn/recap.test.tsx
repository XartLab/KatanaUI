// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vite-plus/test'
import { LimitUpSealChart, sealSpan, type LimitUpSealRow } from './limit-up-seal-chart.tsx'
import { TurnoverForecast } from './turnover-forecast.tsx'
import { ThemeCard } from './theme-card.tsx'
import { cnLabelsZh } from './labels.ts'
import { FormulaPanel } from './formula-panel.tsx'

const row: LimitUpSealRow = { code: '1', name: '甲', time: '10:00', status: 'sealed', openCount: 2, lastSeal: '13:05' }

test('只有已知的末封能开始回封实段，炸板和缺失不能延伸', () => {
  expect(sealSpan(row, 900)).toEqual({ state: 'reopened', first: 600, solid: 785 })
  expect(sealSpan({ ...row, status: 'broken' }, 900)).toEqual({ state: 'broken', first: 600, solid: null })
  for (const patch of [
    { lastSeal: null },
    { lastSeal: '09:50' },
    { time: '12:01' },
    { time: null },
    { openCount: null },
    { openCount: -1 },
    { time: '13:00', lastSeal: '11:30' },
  ]) {
    expect(sealSpan({ ...row, ...patch }, 900)).toMatchObject({ state: 'missing', solid: null })
  }
  expect(sealSpan(row, 690).solid).toBeNull()
  expect(sealSpan(row, 590).first).toBeNull()
})

test('截止时刻之后的末封不进入封板详情', () => {
  const labels = { ...cnLabelsZh.limitUpSealChart, streak: { ...cnLabelsZh.streak, first: 'First' } }
  const html = renderToStaticMarkup(<LimitUpSealChart rows={[{ ...row, streak: 1 }]} now="11:30" labels={labels} />)
  expect(html).toContain('First')
  expect(html).toContain('首封 10:00')
  expect(html).not.toContain('13:05')
})

test('首板与炸板家数独立于展示的成员，区分零与未知', () => {
  const html = renderToStaticMarkup(
    <ThemeCard theme={{ key: 'a', name: '甲', firstBoardCount: null, brokenCount: 0, members: [] }} />,
  )
  expect(html).toContain('首板 — 家')
  expect(html).toContain('炸板 0 家')
})

test('外部空序列、最新快照无预测均不外推，不取较早非空值', () => {
  const first = { time: '10:00', today: 2e11, forecast: 1e12 }
  for (const series of [
    [],
    [{ ...first, time: '11:00', forecast: null }, first],
    [first, { ...first, forecast: -1 }],
  ]) {
    const html = renderToStaticMarkup(<TurnoverForecast today={6e11} time="10:30" series={series} />)
    expect(html).toMatch(/data-slot="turnover-forecast-value"[^>]*>—</)
  }
})

test('外部序列按时刻排序，同刻以最后一条为准，缺预测处断线', () => {
  const sample = { today: 1e11, forecast: 1.2e12 }
  const html = renderToStaticMarkup(
    <TurnoverForecast
      series={[
        { ...sample, time: '14:00' },
        { ...sample, time: '10:00' },
        { ...sample, time: '11:00', forecast: null },
        { ...sample, time: '14:00', forecast: 1.4e12 },
      ]}
    />,
  )
  expect(html).toContain('1.40万亿')
  expect(html).toMatch(/<path d="M[^"L]+M/)
})

test('封板时间轴与题材成员只占一个 Tab 站（roving），不是每行一个', () => {
  const rows = ['1', '2', '3'].map((code) => ({ ...row, code }))
  const seals = renderToStaticMarkup(<LimitUpSealChart rows={rows} />)
  expect(seals.match(/tabindex="0"/g)).toHaveLength(1)
  expect(seals.match(/tabindex="-1"/g)).toHaveLength(2)
  const members = rows.map(({ code, name }) => ({ code, name }))
  const card = renderToStaticMarkup(<ThemeCard theme={{ key: 'a', name: '甲', members }} />)
  expect(card.match(/data-roving-row=""[^>]*tabindex="0"|tabindex="0"[^>]*data-roving-row=""/g)).toHaveLength(1)
})

test('封板图与公式面板有加载与出错状态：出错盖住加载，标题留着', () => {
  const error = { title: '加载失败', detail: 'GET /x 502' }
  const sealLoading = renderToStaticMarkup(<LimitUpSealChart rows={[row]} loading />)
  expect(sealLoading).toContain('aria-busy="true"')
  expect(sealLoading).not.toContain('data-slot="seal-row"')
  expect(sealLoading).toContain(cnLabelsZh.limitUpSealChart.region)
  const sealError = renderToStaticMarkup(<LimitUpSealChart rows={[row]} loading error={error} />)
  expect(sealError).toContain('加载失败')
  expect(sealError).not.toContain('data-slot="seal-row"')
  const none = () => {}
  const panel = renderToStaticMarkup(<FormulaPanel items={[]} value={null} onValueChange={none} error={error} />)
  expect(panel).toContain('加载失败')
  expect(panel).not.toContain('type="search"')
  const busy = renderToStaticMarkup(<FormulaPanel items={[]} value={null} onValueChange={none} loading />)
  expect(busy).toContain('aria-busy="true"')
})

test('封板时间轴与题材成员只占一个 Tab 站（roving），不是每行一个', () => {
  const rows = ['1', '2', '3'].map((code) => ({ ...row, code }))
  const seals = renderToStaticMarkup(<LimitUpSealChart rows={rows} />)
  expect(seals.match(/tabindex="0"/g)).toHaveLength(1)
  expect(seals.match(/tabindex="-1"/g)).toHaveLength(2)
  const members = rows.map(({ code, name }) => ({ code, name }))
  const card = renderToStaticMarkup(<ThemeCard theme={{ key: 'a', name: '甲', members }} />)
  expect(card.match(/data-roving-row=""[^>]*tabindex="0"|tabindex="0"[^>]*data-roving-row=""/g)).toHaveLength(1)
})

test('封板图与公式面板有加载与出错状态：出错盖住加载，标题留着', () => {
  const error = { title: '加载失败', detail: 'GET /x 502' }
  const sealLoading = renderToStaticMarkup(<LimitUpSealChart rows={[row]} loading />)
  expect(sealLoading).toContain('aria-busy="true"')
  expect(sealLoading).toContain('data-covered="true"')
  expect(sealLoading).toContain(cnLabelsZh.limitUpSealChart.region)
  const sealError = renderToStaticMarkup(<LimitUpSealChart rows={[row]} loading error={error} />)
  expect(sealError).toContain('加载失败')
  expect(sealError).toContain('data-covered="true"')
  const none = () => {}
  const panel = renderToStaticMarkup(<FormulaPanel items={[]} value={null} onValueChange={none} error={error} />)
  expect(panel).toContain('加载失败')
  expect(panel).toContain('data-covered="true"')
  const busy = renderToStaticMarkup(<FormulaPanel items={[]} value={null} onValueChange={none} loading />)
  expect(busy).toContain('aria-busy="true"')
})

test('封板图与公式面板：空态走同一个状态层，出错带重试钮，刷新时旧行留着占位（#474）', () => {
  const none = () => {}
  const empty = renderToStaticMarkup(<LimitUpSealChart rows={[]} />)
  expect(empty).toContain('data-state="empty"')
  expect(empty).toContain(cnLabelsZh.limitUpSealChart.empty)
  expect(empty).toContain('data-empty="true"')
  const retry = { title: '加载失败', retryLabel: '重试', onRetry: none }
  expect(renderToStaticMarkup(<LimitUpSealChart rows={[]} error={retry} />)).toContain('data-slot="chart-state-retry"')
  expect(renderToStaticMarkup(<FormulaPanel items={[]} value={null} onValueChange={none} error={retry} />)).toContain(
    'data-slot="chart-state-retry"',
  )
  // 刷新：传着旧行加载，行照挂着（盖着、不可见），外框才不跳。
  const refresh = renderToStaticMarkup(<LimitUpSealChart rows={[row]} loading />)
  expect(refresh).toContain('data-covered="true"')
  expect(refresh).toContain('data-slot="seal-row"')
  const panelEmpty = renderToStaticMarkup(<FormulaPanel items={[]} value={null} onValueChange={none} />)
  expect(panelEmpty).toContain('data-state="empty"')
  expect(panelEmpty).toContain('type="search"')
  const panelBusy = renderToStaticMarkup(<FormulaPanel items={[]} value={null} onValueChange={none} loading />)
  expect(panelBusy).toContain('type="search"')
})
