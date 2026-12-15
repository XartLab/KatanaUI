// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
import { overflowEdges } from './use-overflow-edges.ts'

describe('overflowEdges', () => {
  it('没溢出两侧都不截；在起点只截尾；在中间两侧都截；到头只截头', () => {
    expect(overflowEdges(0, 300, 300)).toEqual({ start: false, end: false })
    expect(overflowEdges(0, 300, 500)).toEqual({ start: false, end: true })
    expect(overflowEdges(100, 300, 500)).toEqual({ start: true, end: true })
    expect(overflowEdges(200, 300, 500)).toEqual({ start: true, end: false })
  })

  it('一像素以内算到头（缩放下 scrollLeft 是小数）；从右往左排的负 scrollLeft 按绝对值', () => {
    expect(overflowEdges(0.6, 300, 500)).toEqual({ start: false, end: true })
    expect(overflowEdges(199.4, 300, 500)).toEqual({ start: true, end: false })
    expect(overflowEdges(-100, 300, 500)).toEqual({ start: true, end: true })
  })
})
