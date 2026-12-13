// SPDX-License-Identifier: MIT
// DataGrid 可交互、能滚、没有排序钮（#368）：axe 的 scrollable-region-focusable 不报；点行后焦点仍在 grid 上（不被内层的焦点停靠点抢走）；
// 键盘真能滚：↓ 走到底，滚动区的 scrollTop 真变了。修之前第一条是红的（滚动区里没有能聚焦的东西）。
import axe from 'axe-core'
import { describe, expect, test } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { DataGrid, type GridColumn, type GridColumnLayout } from '../src/blocks/index.ts'
import { mount } from './render.tsx'

type Row = { id: string; v: number }
const rows: Row[] = Array.from({ length: 60 }, (_, i) => ({ id: `r${i}`, v: i }))
const columns: GridColumn<Row>[] = [{ id: 'v', type: 'number', value: (row) => row.v }]
const layout: GridColumnLayout[] = [{ id: 'v', label: 'V', width: 80, visible: true }]
const frame = (interactive: boolean) => (
  <div style={{ display: 'flex', height: 200 }}>
    <DataGrid
      columns={columns}
      layout={layout}
      rows={rows}
      rowId={(row) => row.id}
      label="示例表"
      maxHeight={180}
      fit
      interactive={interactive}
    />
  </div>
)
const settle = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
const scrollRegion = () => document.querySelector<HTMLElement>('.k-grid-scroll')!

describe('DataGrid 滚动区的键盘可达（#368）', () => {
  const axeClean = async (interactive: boolean) => {
    await mount(frame(interactive))
    await settle()
    expect(scrollRegion().scrollHeight).toBeGreaterThan(scrollRegion().clientHeight)
    const result = await axe.run(document.body, { runOnly: ['scrollable-region-focusable', 'aria-required-children'] })
    expect(result.violations.map((v) => v.id)).toEqual([])
  }
  test('可交互：能滚、没有排序钮，axe 不报 scrollable-region-focusable', () => axeClean(true))
  test('只读：能滚，axe 不报 scrollable-region-focusable', () => axeClean(false))

  test('点一行，焦点在 grid 上；方向键往下，滚动区真的滚了', async () => {
    await mount(frame(true))
    await settle()
    await page.getByRole('row', { name: /^3$/ }).click()
    const grid = document.querySelector('[data-slot="data-grid-body"]')
    expect(document.activeElement).toBe(grid)
    for (let i = 0; i < 20; i++) await userEvent.keyboard('{ArrowDown}')
    await settle()
    expect(scrollRegion().scrollTop).toBeGreaterThan(0)
    expect(document.activeElement).toBe(grid)
  })
})
