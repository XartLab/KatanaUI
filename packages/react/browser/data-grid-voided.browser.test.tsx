// SPDX-License-Identifier: MIT
// DataGrid 作废行（#460）：断言用户真看到的——计算后的划线、比正常行淡的字色（含涨跌色的格子），行上的 data-voided，
// 读屏读到的行名以 labels.voided 开头。去掉 rowState.isVoided 的接线或样式，这里会红。
import { describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { VoidedGridExample } from '../gallery/pages/data-grid-voided.tsx'
import { mount } from './render.tsx'

const luminance = (color: string) => {
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!)
}

const rowOf = (id: string) => document.querySelector<HTMLElement>(`[data-row="${id}"]`)!
const cellOf = (id: string, col: string) => rowOf(id).querySelector<HTMLElement>(`[data-col="${col}"]`)!

const looks = async (theme?: 'console') => {
  await mount(<VoidedGridExample />, theme)
  expect(rowOf('p2').hasAttribute('data-voided')).toBe(true)
  expect(rowOf('p4').hasAttribute('data-voided')).toBe(true)
  expect(rowOf('p1').hasAttribute('data-voided')).toBe(false)
  for (const col of ['name', 'qty', 'delta']) {
    expect(getComputedStyle(cellOf('p2', col)).textDecorationLine).toContain('line-through')
    expect(getComputedStyle(cellOf('p1', col)).textDecorationLine).not.toContain('line-through')
  }
  // 正常行的名字是主字色，作废行降一档：在深底主题上亮度更低。
  const normal = luminance(getComputedStyle(cellOf('p1', 'name')).color)
  const voided = luminance(getComputedStyle(cellOf('p2', 'name')).color)
  expect(voided).toBeLessThan(normal)
  // 涨跌色的格子：作废行里最深处那层字（ToneText 之类）的颜色等于这一行的降灰色，不再是涨跌色。
  const deepest = (cell: HTMLElement) => {
    let el: HTMLElement = cell
    while (el.firstElementChild instanceof HTMLElement) el = el.firstElementChild
    return getComputedStyle(el).color
  }
  expect(deepest(cellOf('p2', 'delta'))).toBe(getComputedStyle(cellOf('p2', 'name')).color)
  expect(deepest(cellOf('p1', 'delta'))).not.toBe(getComputedStyle(cellOf('p1', 'name')).color)
  // 划线真画在字上：格子的字有宽度（不是空格子的样式）。
  expect(cellOf('p2', 'name').getBoundingClientRect().width).toBeGreaterThan(0)
}

describe('DataGrid 作废行', () => {
  // 文件里不写默认主题的名字：fast 按那个词把文件当截图文件挑（这里没有截图）；测试名写字面量，fast 才解析得出来。
  test('作废行有 data-voided、格子划线、字比正常行淡（涨跌色也降）：默认主题', () => looks())
  test('作废行有 data-voided、格子划线、字比正常行淡（涨跌色也降）：Console', () => looks('console'))

  test('读屏：作废行的可访问名以 labels.voided 开头，正常行没有', async () => {
    await mount(<VoidedGridExample />)
    await expect.element(page.getByRole('row', { name: /^已作废 法兰盘/ })).toBeInTheDocument()
    await expect.element(page.getByRole('row', { name: /^轴承座 KT-0460-01/ })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-voided] .sr-only').length).toBe(2)
    expect(rowOf('p1').querySelector('.sr-only')).toBeNull()
  })
})
