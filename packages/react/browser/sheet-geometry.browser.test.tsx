// SPDX-License-Identifier: MIT
// #460 图纸原语在真实浏览器里的几何：Dimension 的线不穿过读数（读数框两侧各留 4px）、放不下时挪到线外；
// Leaders 渲染出的标签框两两不相交、都在 bounds 里；ScaleBar 写出来的刻度字互不相交。量的是 getBBox / getBoundingClientRect，不读件内部的数。
import { describe, expect, test } from 'vite-plus/test'
import { DimensionWorstCase, LeaderWorstCase, ScaleBarWorstCase } from '../gallery/pages/sheet-primitives.tsx'
import { mount } from './render.tsx'

// 字体加载完件会重量一次文字（loadingdone），再等两帧让重排落地。
const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

type Box = { left: number; right: number; top: number; bottom: number }
const rect = (el: Element): Box => {
  const r = el.getBoundingClientRect()
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
}
const overlaps = (a: Box, b: Box, eps = 0.5) =>
  a.left < b.right - eps && b.left < a.right - eps && a.top < b.bottom - eps && b.top < a.bottom - eps

describe('Dimension', () => {
  test('读数在线内时，线段不进读数框（含两侧 4px）；在线外时线完整、读数在线段之外', async () => {
    await mount(<DimensionWorstCase />)
    await frames()
    const dims = [...document.querySelectorAll('[data-slot="dimension"]')]
    expect(dims.length).toBe(7)
    const places = dims.map((d) => d.getAttribute('data-label-place'))
    expect(places).toContain('inline')
    expect(places).toContain('outside')
    for (const dim of dims) {
      const label = rect(dim.querySelector('[data-slot="dimension-label"]')!)
      expect(label.right - label.left).toBeGreaterThan(0)
      const lines = [...dim.querySelectorAll('[data-slot="dimension-line"]')].map(rect)
      const vertical = dim.getAttribute('data-orientation') === 'vertical'
      const pad = 3.5
      const grown: Box = vertical
        ? { ...label, top: label.top - pad, bottom: label.bottom + pad }
        : { ...label, left: label.left - pad, right: label.right + pad }
      // 线是 1px 宽的盒子：横线高 0–1px，给它沿垂直方向撑开 1px 再比，避免「零高盒子永不相交」。
      for (const line of lines) {
        const thick = vertical
          ? { ...line, left: line.left - 1, right: line.right + 1 }
          : { ...line, top: line.top - 1, bottom: line.bottom + 1 }
        expect(overlaps(thick, grown, 0) ? dim.getAttribute('aria-label') : '').toBe('')
      }
      expect(lines.length).toBe(dim.getAttribute('data-label-place') === 'inline' ? 2 : 1)
    }
  })
})

describe('Leaders', () => {
  test('画出来的标签两两不相交、都在 bounds 里；放不下的记在 data-overflow', async () => {
    await mount(<LeaderWorstCase />)
    await frames()
    const group = document.querySelector('[data-slot="leaders"]')!
    const svg = group.closest('svg')!
    const bounds = rect(svg)
    const labels = [...group.querySelectorAll('[data-slot="leader-label"]')].map(rect)
    expect(labels.length).toBeGreaterThan(3)
    for (const label of labels) {
      expect(label.left).toBeGreaterThanOrEqual(bounds.left - 0.5)
      expect(label.right).toBeLessThanOrEqual(bounds.right + 0.5)
      expect(label.top).toBeGreaterThanOrEqual(bounds.top - 0.5)
      expect(label.bottom).toBeLessThanOrEqual(bounds.bottom + 0.5)
    }
    for (let i = 0; i < labels.length; i++)
      for (let j = i + 1; j < labels.length; j++) expect(overlaps(labels[i]!, labels[j]!)).toBe(false)
    expect(Number(group.getAttribute('data-overflow'))).toBe(12 - labels.length)
    expect(labels.length).toBeLessThan(12)
  })
})

describe('ScaleBar', () => {
  test('看得见的刻度字互不相交；每条都写了终点', async () => {
    await mount(<ScaleBarWorstCase />)
    await frames()
    const bars = [...document.querySelectorAll('[data-slot="scale-bar"]')]
    expect(bars.length).toBe(4)
    for (const bar of bars) {
      const all = [...bar.querySelectorAll('[data-slot="scale-bar-label"]')]
      expect(all.at(-1)!.getAttribute('visibility')).toBeNull()
      const shown = all.filter((t) => t.getAttribute('visibility') !== 'hidden').map(rect)
      for (let i = 0; i < shown.length; i++)
        for (let j = i + 1; j < shown.length; j++) expect(overlaps(shown[i]!, shown[j]!)).toBe(false)
    }
  })
})
