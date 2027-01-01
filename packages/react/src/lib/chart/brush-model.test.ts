// SPDX-License-Identifier: MIT
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vite-plus/test'
import { zoomWindow } from './brush-model.ts'

describe('brush-model zoomWindow（改坏会红）', () => {
  it('以窗口中点为锚点放大（factor < 1）与缩小（factor > 1）', () => {
    expect(zoomWindow([20, 60], 0.8, 100)).toEqual([24, 56])
    expect(zoomWindow([20, 60], 1.25, 100)).toEqual([15, 65])
  })

  it('遵守 minSpan 与 [0, count] 边界，小窗口继续缩放不卡住', () => {
    expect(zoomWindow([0, 2], 0.8, 20, 2)).toEqual([0, 2])
    expect(zoomWindow([0, 3], 0.95, 20, 2)).toEqual([1, 3])
    expect(zoomWindow([15, 20], 1.5, 20, 2)).toEqual([12, 20])
    expect(zoomWindow([0, 20], 1.25, 20, 2)).toEqual([0, 20])
    expect(zoomWindow([0, 0], 0.8, 0)).toEqual([0, 0])
  })

  it('非法倍率保持原窗口夹取结果不变', () => {
    expect(zoomWindow([10, 30], 0, 100)).toEqual([10, 30])
    expect(zoomWindow([10, 30], -1, 100)).toEqual([10, 30])
    expect(zoomWindow([10, 30], Number.NaN, 100)).toEqual([10, 30])
  })

  it('brush-chart.css 手柄反馈只用 transform scaleX 与 --k-motion 令牌，不改宽触发布局重排', () => {
    const css = readFileSync(new URL('../../theme/brush-chart.css', import.meta.url), 'utf8')
    expect(css).toContain('transition: transform calc(var(--dur-hover) * var(--k-motion)) var(--ease-hover);')
    expect(css).toContain('transform: scaleX(1.5);')
    expect(css).toContain('.k-brush-handle:focus-visible::after')
    expect(css).toContain(".k-brush-strip[data-dragging='start'] .k-brush-handle.is-start::after")
  })
})
