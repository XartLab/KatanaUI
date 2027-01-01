// SPDX-License-Identifier: MIT
import { Component, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { expect, test } from 'vite-plus/test'
import { userEvent } from 'vite-plus/test/browser'
import { chainFor, EXPIRIES, OPTIONS_LABELS, UNDERLYING } from '../gallery/usage/OptionsChainUsage.tsx'
import { HEAT_DATES, HEAT_ROWS } from '../gallery/usage/ThemeHeatMatrixUsage.tsx'
import { OptionsChain } from '../src/blocks/options-chain/options-chain.tsx'
import { FileTree } from '../src/patterns/file-tree.tsx'
import {
  SlopeChart,
  Ridgeline,
  PeriodReturnsTable,
  MatrixHeat,
  ThemeHeatMatrix,
  ParamSurfaceHeatmap,
} from '../src/quant/index.ts'
import { mount } from './render.tsx'

class Boundary extends Component<{ children: ReactNode }, { error?: string }> {
  override state: { error?: string } = {}
  static getDerivedStateFromError(error: Error) {
    return { error: String(error) }
  }
  override render() {
    return this.state.error ? <output>{this.state.error}</output> : this.props.children
  }
}
async function changing(render: (n: number) => ReactNode) {
  let update: (n: number) => void
  function Demo() {
    const [n, setN] = useState(5)
    update = setN
    return (
      <div style={{ width: 850 }}>
        <button type="button">前一项</button>
        <Boundary>{render(n)}</Boundary>
      </div>
    )
  }
  const frame = await mount(<Demo />)
  return { frame, resize: (n: number) => flushSync(() => update(n)) }
}

async function updateChart(name: string) {
  const view = {
    label: name,
    actionLabels: { group: '操作', table: '表格', exportCsv: '导出', fullscreen: '全屏' },
    tableLabel: '表格',
    tableHead: ['名称', '值'],
    idle: '未选',
    emptyText: '空',
    describe: ({ id }: { id: string }) => '读数' + id,
  }
  const items = ['甲', '乙', '丙'].map((id, i) => ({
    id,
    label: id,
    before: i,
    after: i + 1,
    values: [i, i + 1, i + 2],
  }))
  const { frame, resize } = await changing((n) =>
    name.startsWith('斜率图') ? (
      <SlopeChart {...view} columns={{ before: '前', after: '后' }} items={items.slice(0, n)} />
    ) : (
      <Ridgeline {...view} groups={items.slice(0, n)} />
    ),
  )
  const last = frame.querySelectorAll<SVGGElement>('g[role="img"]')[2]!
  flushSync(() => {
    if (name.endsWith('悬停')) last.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
    else last.focus()
  })
  await expect.poll(() => frame.querySelector('output')?.textContent).toBe('读数丙')
  resize(1)
  expect(frame.querySelector('output')?.textContent).toBe('未选')
  resize(0)
  expect(frame.textContent).toContain('空')
  resize(3)
  expect(frame.querySelector('output')?.textContent).toBe('未选')
}

test('A05 斜率图悬停 缩减至一项再清空不读旧数据', () => updateChart('斜率图悬停'))
test('A05 山脊图聚焦 缩减至一项再清空不读旧数据', () => updateChart('山脊图聚焦'))
test('A05 斜率图聚焦 缩减至一项再清空不读旧数据', () => updateChart('斜率图聚焦'))
test('A05 山脊图悬停 缩减至一项再清空不读旧数据', () => updateChart('山脊图悬停'))

function sample(name: string, n: number) {
  const keys = ['甲', '乙', '丙', '丁', '戊'].slice(0, n)
  const axis = keys.map((id) => ({ id, label: id }))
  switch (name) {
    case '期权链':
      return (
        <OptionsChain
          rows={chainFor('1129').slice(0, n)}
          underlyingPrice={UNDERLYING}
          expiries={EXPIRIES}
          expiry={n === 5 ? '1129' : '1227'}
          onExpiryChange={() => {}}
          labels={OPTIONS_LABELS}
        />
      )
    case '收益表':
      return (
        <PeriodReturnsTable
          label={name}
          samples={keys.map((_, i) => ({ time: Date.UTC(2020 + i, 0, 1), value: 0.1 }))}
          formatPercent={String}
          formatPeriod={String}
          labels={{
            unitGroup: '周期',
            month: '月',
            quarter: '季',
            week: '周',
            year: '年',
            total: '全年',
            monthNames: Array.from({ length: 12 }, (_, i) => String(i + 1)),
            quarterNames: ['一', '二', '三', '四'],
            weekName: String,
            idle: '未选',
            empty: '空',
          }}
        />
      )
    case '题材矩阵':
      return (
        <ThemeHeatMatrix
          dates={HEAT_DATES.slice(0, n)}
          rows={HEAT_ROWS.slice(0, n)}
          labels={{
            grid: name,
            theme: '题材',
            rank: String,
            cell: (r) => r.name,
            legend: { low: '少', high: '多' },
            empty: '空',
          }}
        />
      )
    case '通用矩阵':
      return (
        <MatrixHeat
          sortable={false}
          columns={axis}
          rows={axis.map((row) => ({ ...row, cells: axis.map(() => ({ value: 1 })) }))}
        />
      )
    case '参数热力图':
      return (
        <ParamSurfaceHeatmap
          label={name}
          points={keys.map((id, i) => ({ id, params: { x: i, y: i }, metrics: { m: i } }))}
          params={[
            { key: 'x', name: '横' },
            { key: 'y', name: '纵' },
          ]}
          metrics={[{ key: 'm', name: '收益', goal: 'max', format: String }]}
          formatRatio={String}
          labels={{
            xAxis: '横轴',
            yAxis: '纵轴',
            metric: '值',
            slice: '切片',
            best: '最佳',
            spike: '孤峰',
            cell: '格子',
            neighborhood: '邻域',
            neighbors: '邻居',
            mean: '均值',
            variance: '方差',
            retention: '保留率',
            noValue: '无',
            missing: '缺失',
            idle: '未选',
            empty: '空',
          }}
        />
      )
    default:
      return (
        <FileTree
          label={name}
          expanded={n === 5 ? ['目录'] : []}
          selected="子项"
          items={[
            { type: 'file', id: '甲', name: '甲' },
            {
              type: 'folder',
              id: '目录',
              name: '目录',
              children: [{ type: 'file', id: '子项', name: '子项' }],
            },
          ]}
        />
      )
  }
}
async function keyboardEntry(name: string) {
  const { frame, resize } = await changing((n) => sample(name, n))
  const selector =
    name === '期权链'
      ? '[data-slot="option-quote"]'
      : name === '文件树'
        ? '[role="treeitem"]'
        : name === '收益表'
          ? '[data-slot="period-returns-cell"]'
          : '[role="gridcell"][tabindex]'
  const cells = () => Array.from(frame.querySelectorAll<HTMLElement>(selector))
  const last = cells().at(-1)!
  flushSync(() => {
    last.focus()
    last.click()
  })
  expect(last.tabIndex).toBe(0)
  resize(2)
  if (name === '文件树') await expect.poll(() => cells().length).toBe(2)
  const stops = cells().filter((el) => el.tabIndex === 0 && el.getBoundingClientRect().width > 0)
  expect(stops).toHaveLength(1)
  const stop = stops[0]!
  if (name === '文件树') expect(stop.textContent).toContain('目录')
  frame.querySelector('button')!.focus()
  for (let i = 0; i < 8 && document.activeElement !== stop; i++) await userEvent.keyboard('{Tab}')
  expect(document.activeElement).toBe(stop)
  await userEvent.keyboard(
    name === '文件树'
      ? '{ArrowUp}'
      : !cells().includes(stop.previousElementSibling as HTMLElement)
        ? '{ArrowRight}'
        : '{ArrowLeft}',
  )
  expect(document.activeElement).not.toBe(stop)
  expect(cells()).toContain(document.activeElement)
}

test('A10 期权链 缩减后仍有唯一键盘入口', () => keyboardEntry('期权链'))
test('A10 收益表 缩减后仍有唯一键盘入口', () => keyboardEntry('收益表'))
test('A10 题材矩阵 缩减后仍有唯一键盘入口', () => keyboardEntry('题材矩阵'))
test('A10 通用矩阵 缩减后仍有唯一键盘入口', () => keyboardEntry('通用矩阵'))
test('A10 参数热力图 缩减后仍有唯一键盘入口', () => keyboardEntry('参数热力图'))
test('A10 文件树 缩减后仍有唯一键盘入口', () => keyboardEntry('文件树'))
